"""Remove conflicts with live roads, gameplay, authored sites and other footprints.
Encode the remaining rings in little-endian 448 m streaming tiles; no image tiles.
"""
from __future__ import annotations

import argparse
import base64
import collections
import gzip
import json
import math
from pathlib import Path
import struct

import numpy as np
import pyarrow as pa
import pyarrow.parquet as pq
import shapely as s

from footprints_collect import FLOOR,ring_boundary
from south_layout import BOUNDARY
from footprints_shade import shade

ROOT=Path(__file__).resolve().parents[2]
TILE=448
EIGHTHS=TILE*8
NEAR=tuple((a,b) for a in (-1,0,1) for b in (-1,0,1) if a or b)


def sightlines(table,p,survey):
    # The old game intentionally leaves sight wedges for the postcard
    # cameras. Omit a conflicting building; never truncate a measured height.
    x=table['x8'].to_numpy()/8
    z=table['z8'].to_numpy()/8
    r=np.linalg.norm(s.bounds(p)[:,:2]-np.stack([x,z],axis=-1),axis=1)+.3
    h=table['cm'].to_numpy()/100
    reject=np.zeros(len(p),dtype=bool)
    for _,u,v,eye,X,Z,Y,*rest in survey['shots']:
        dx=X-u;dz=Z-v
        length=math.hypot(dx,dz)
        if not length:
            continue
        part=np.flatnonzero((abs(x-u)<=length+r+85)&(abs(z-v)<=length+r+85))
        x0=x[part]-u;z0=z[part]-v
        t=(x0*dx+z0*dz)/(length*length)
        off=abs(x0*dz-z0*dx)/length
        reject[part]|=(t>=-.12)&(t<=.97)&(off<=r[part]+13+63*t)&(eye+(Y-eye)*t-29<h[part]+2)
    part=np.flatnonzero((z>=-13250)&(z<=-4880)&(x>=-1235)&(x<=-310)&(h>=10))
    u=x[part];v=z[part];rad=r[part]
    a=u+597-.02475*v
    for X,Z,W,D,H in survey['avenue']:
        edge=X+597-.02475*Z
        d=abs(v-Z)-D-rad
        reach=1-(abs(a)-W-rad)/max(38,abs(edge))
        lower=8.81+min(17,H*.083)+np.maximum(0,d-271)*.041+abs(np.sin(u+v))*2.7
        reject[part]|=(a*edge>=0)&(abs(a)<=abs(edge)+W+rad)&(d<=np.minimum(483,reach*455+18))&(h[part]>lower)
    return reject


def exclude_sites(table,survey,stats):
    p=s.from_wkb(table['geom'].to_numpy())
    ix=s.STRtree(p)
    keep=np.ones(len(p),dtype=bool)
    def drop(reason,idx):
        remaining=keep.sum()
        keep[idx]=False
        num=int(remaining-keep.sum())
        stats[reason]=stats.get(reason,0)+num
        print('Excluding',reason,num,flush=True)

    # CDTerrain.plain, seam protection, spillway, hills and authored interchanges.
    legacy=[s.box(*q) for q in [
      (-2149,-4909,1109,1909),(-2607,-2037,1109,1909),(169,1870,1725,2890),
      (4310,-1815,6153,3512),(-1205,1880,10,2930),(-2180,18630,1100,20500),
      (-185,-5140,185,-4875),(3153,-11461,3489,-11157),
      (-3692,-16550,-3302,-16160),(-5306,-14435,-4994,-14115)
    ]]
    legacy.append(s.Polygon([(-1110,-6280),(-738,-6564),(-366,-6280),(-738,-5996)]))
    drop('legacyZones',ix.query(legacy,predicate='intersects')[1])
    reject=sightlines(table,p,survey)
    areas=collections.defaultdict(list)
    for X,Z,w,d,c,t,kind in survey['areas']:
        areas[kind].append(s.Polygon([(X+c*i-t*j,Z+t*i+c*j) for i,j in
                                    [(-w,-d),(w,-d),(w,d),(-w,d)]]))
    for kind,polys in areas.items():
        drop(kind,ix.query(polys,predicate='intersects')[1])
    drop('sightline',reject)
    protected=[]
    for rings in survey['lakes']:
        lake=s.Polygon()
        for ring in rings:
            lake=lake.symmetric_difference(s.make_valid(s.Polygon(ring)))
        protected.append(lake.buffer(8))
    for X,Z,w,d,*extra in survey['gardens']:
        protected.append(s.Polygon([(X+(w+2)*math.cos(t),Z+(d+2)*math.sin(t)) for t in np.arange(0,2*math.pi,.16)]))
    drop('parksAndLakes',ix.query(protected,predicate='intersects')[1])
    paths=collections.defaultdict(list)
    for row in survey['lines']:
        paths[row[-1]].append(row[:5])
    for kind in sorted(paths,key=lambda k:k in ('road','joint')):
        values=np.asarray(paths[kind])
        shapes=s.linestrings(values[:,:4].reshape(-1,2,2))
        disc=np.all(values[:,:2]==values[:,2:4],axis=1)
        shapes[disc]=s.points(values[disc,:2])
        drop(kind,ix.query(shapes,predicate='dwithin',distance=values[:,4])[1])

    # Prefer tagged heights, then levels, then tagged footprints, then
    # supplementary ML outlines. A touching wall is allowed; no visible overlap.
    selected=np.flatnonzero(keep)
    i,j=ix.query(p[selected],predicate='intersects')
    i=selected[i]
    use=(i<j)&keep[j]
    i=i[use];j=j[use]
    inter=s.area(s.intersection(p[i],p[j]))
    area=s.area(p)
    overlap=inter>np.minimum(.5,.008*np.minimum(area[i],area[j]))
    neighbors=collections.defaultdict(list)
    for a,b in zip(i[overlap],j[overlap]):
        neighbors[a].append(b)
        neighbors[b].append(a)
    src=table['source'].to_numpy()
    seed=table['seed'].to_numpy()
    selected=sorted(neighbors,key=lambda k:(src[k],-area[k],seed[k]))
    occluded=np.zeros(len(p),dtype=bool)
    for k in selected:
        if not occluded[k]:
            occluded[neighbors[k]]=True
    drop('duplicate',occluded)
    return table.filter(keep)

HEIGHT_SOURCES=['peer','CMAB','CBMF','CMAB+CBMF','district']


def apply_heights(table,path,survey,stats):
    """Apply validated external estimates only to records without source heights/levels.

    Keep each previous address stable. The same authored approach and postcard
    checks veto a taller estimate that would mask a protected landmark.
    """
    marker=np.zeros(len(table),dtype='u1')
    origin=table['origin'].to_numpy()
    # A matched vector can be recalibrated later. Keep the vector's source
    # height as an explicit estimate if the join is missing or vetoed.
    defaults=np.zeros_like(marker)
    for layer,name in enumerate(('CMAB','CBMF'),1):
        defaults[origin==layer]=HEIGHT_SOURCES.index(name)+1
    if not path:
        return table.append_column('model',pa.array(defaults))
    estimates=pq.read_table(path)
    fields=['key','id','x8','z8','height_m','source_text','confidence']
    data={k:estimates[k].to_pylist() for k in fields}
    original={k:table[k].to_numpy() for k in ['key','id','x8','z8','source','style','cm','levels']}
    style,cm,levels=[original[k].copy() for k in ['style','cm','levels']]
    address={k:i for i,k in enumerate(original['key'])}
    fallback={(q,int(u),int(v)):i for i,(q,u,v) in enumerate(zip(original['id'],original['x8'],original['z8']))}
    assert len(fallback)==len(table)
    issues=collections.Counter()
    for key,id_,x,z,m,source,_ in zip(*(data[k] for k in fields)):
        j=address.get(key)
        if j is None or original['id'][j]!=id_ or original['x8'][j]!=x or original['z8'][j]!=z:
            j=fallback.get((id_,x,z))
            if j is None:
                issues['removedEarlier']+=1
                continue
            issues['rekeyed']+=1
        if original['source'][j]<2:
            issues['alreadyMapped']+=1
            continue
        if m is None or not math.isfinite(m) or m<2.2 or m>380:
            issues['invalid']+=1
            continue
        assert source in HEIGHT_SOURCES,source
        assert marker[j]==0,key
        variant=int(style[j])
        dm=int(math.floor(m*10+.5))
        if variant<3 and dm>=313:
            variant=3
        if variant==3 and dm>=1320:
            variant=4
        unit=round(FLOOR[variant]*100)
        floors=max(1,int(math.floor(dm*10/unit+.5)))
        residual=dm-(floors*unit+5)//10
        assert 1<=floors<=127 and -32<=residual<=31
        marker[j]=HEIGHT_SOURCES.index(source)+1
        style[j]=variant
        cm[j]=dm*10
        levels[j]=floors
    columns={'style':style,'levels':levels,'cm':cm}
    candidate=table
    for name,v in columns.items():
        candidate=candidate.set_column(table.schema.get_field_index(name),name,pa.array(v))
    changed=np.flatnonzero(marker>0)
    matched=np.bincount(origin[changed],minlength=3)
    if len(changed):
        part=candidate.take(changed)
        conflicts=changed[sightlines(part,s.from_wkb(part['geom'].to_numpy()),survey)]
        issues['vetoedByView']=int(len(conflicts))
        marker[conflicts]=0
        for name,v in columns.items():
            v[conflicts]=original[name][conflicts]
            table=table.set_column(table.schema.get_field_index(name),name,pa.array(v))
    assert not np.any((marker>0)&(original['source']<2))
    stats['externalHeights']={'rows':len(estimates),'accepted':int((marker>0).sum()),'other':dict(issues),
                              'matchedByOrigin':matched.tolist(),
                              'acceptedByOrigin':np.bincount(origin[marker>0],minlength=3).tolist()}
    print('Height model',stats['externalHeights'],flush=True)
    fallback=(marker==0)&(defaults>0)
    marker[fallback]=defaults[fallback]
    stats['vectorDefaults']=int(fallback.sum())
    return table.append_column('model',pa.array(marker))


# Split the predictable portions of five fields into distinct static prefix
# trees. Low bits remain verbatim. This fits the offline pack with no further
# quantisation, async dependencies or whole-city decompression at startup.
def symbols(code):
    k=x=0
    def byte():
        nonlocal k
        k+=1
        return code[k-1]

    def number():
        v=byte()
        return v if v<128 else v%128+128*number()

    while k<len(code):
        address=byte()|(byte()<<8)|(byte()<<16)
        u,v=divmod(address,EIGHTHS)
        dx=u-x
        x=u
        yield 0,dx>>4
        yield -4,dx&15
        yield -12,v
        yield -8,byte()
        flags=byte()
        floors=byte()
        model=byte()
        yield 1,(model<<16)|(flags<<8)|floors
        kind=flags>>5
        if model:
            yield -6,byte()
        elif not(flags&24):
            yield -16,byte()|(byte()<<8)
        if not kind:
            w=byte()|(byte()<<8)|(byte()<<16)|(byte()<<24)
            yield 2,(w>>1)&1023
            yield -1,w&1
            yield 3,(w>>12)&511
            yield -1,(w>>11)&1
            yield -11,w>>21
            continue
        rings=number() if kind==7 else 1
        if kind==7:
            yield -8,rings
        for _ in range(rings):
            n=number() if kind>=6 else kind+3
            if kind>=6:
                yield -8,n
            for _ in range(n*2):
                d=number()
                yield 4,d>>4
                yield -4,d&15
        if kind==7:
            triangles=number()
            yield -9,triangles
            for _ in range(3*triangles):
                yield -8,byte()


def prefix_codes(freq):
    import heapq
    codes={}
    tree=[]
    heap=[(v,i,k) for i,(k,v) in enumerate(sorted(freq.items()))]
    heapq.heapify(heap)
    rank=len(heap)
    while len(heap)>1:
        a,_,i=heapq.heappop(heap)
        b,_,j=heapq.heappop(heap)
        heapq.heappush(heap,(a+b,rank,(i,j)))
        rank+=1

    def encode(node,bits,size):
        if isinstance(node,int):
            codes[node]=(bits,size)
            return ~node
        k=len(tree)
        tree.extend((0,0))
        tree[k]=encode(node[0],bits*2,size+1)
        tree[k+1]=encode(node[1],bits*2+1,size+1)
        return k
    assert len(freq)>1
    encode(heap[0][2],0,0)
    assert max(n for _,n in codes.values())<=24
    return codes,tree


def compress(bank):
    freq=[collections.Counter() for _ in range(5)]
    for blob in bank.values():
        for g,v in symbols(blob):
            if g>=0:
                freq[g][v]+=1
    books,trees=zip(*(prefix_codes(f) for f in freq))
    for key,blob in bank.items():
        result=bytearray()
        bits=left=0
        for g,v in symbols(blob):
            if g>=0:
                value,n=books[g][v]
            else:
                value,n=v,-g
                assert 0<=value<(1<<n)
            bits=(bits<<n)|value
            left+=n
            while left>=8:
                left-=8
                result.append(bits>>left)
                bits&=(1<<left)-1
        if left:
            result.append(bits<<(8-left))
        bank[key]=result
    return trees

def text64(data):
    return base64.b64encode(data).decode('ascii')


def uint(code,n):
    while n>127:
        code.append(128|(n&127))
        n>>=7
    code.append(n)


def delta(code,a,b):
    diff=a-b
    uint(code,diff*2 if diff>=0 else -diff*2-1)


def ring_payload(code,p,x,z,kind):
    rings=[p.exterior,*p.interiors]
    if kind==7:
        uint(code,len(rings))
    points={}
    position=0
    for ring in rings:
        if kind>=6:
            uint(code,len(ring.coords)-1)
        for u,v in list(ring.coords)[:-1]:
            a,b=int(u*8),int(v*8)
            delta(code,a,x)
            delta(code,b,z)
            x,z=a,b
            # A courtyard can touch the exterior at a single vertex. The
            # flattened vertex array includes both occurrences of that point.
            points.setdefault((u,v),position)
            position+=1
    if kind==7:
        # Constrained triangles respect courtyards and highly complex rings.
        # The simple polygons use a much smaller deterministic runtime ear clip.
        triangles=s.constrained_delaunay_triangles(p).geoms
        assert abs(p.area-sum(t.area for t in triangles))<1e-5
        uint(code,len(triangles))
        for triangle in triangles:
            for q in list(triangle.exterior.coords)[:3]:
                code.append(points[q])


def coverage(scope,p):
    """Mask the previous 32 m random lots, with clearance across the boundary."""
    cells={}
    padded=scope.buffer(42)
    s.prepare(padded)
    left,north,right,bottom=padded.bounds
    coords=(np.arange(14)+.5)*32
    xx,zz=np.meshgrid(coords,coords,indexing='ij')
    for i in range(math.floor(left/TILE),math.floor(right/TILE)+1):
        for j in range(math.floor(north/TILE),math.floor(bottom/TILE)+1):
            mask=s.contains_xy(padded,xx+i*TILE,zz+j*TILE)
            if mask.any():
                cells[i,j]=mask
    # One large polygon may extend beyond the 42 m perimeter. Clear only
    # old cells within reach, including the original +/-2 m centre jitter.
    strict=scope.buffer(20)
    s.prepare(strict)
    for q in p[~s.contains_properly(strict,p)]:
        left,north,right,bottom=q.bounds
        for i in range(math.floor((left-18)/TILE),math.floor((right+18)/TILE)+1):
            for j in range(math.floor((north-18)/TILE),math.floor((bottom+18)/TILE)+1):
                mask=cells.setdefault((i,j),np.zeros((14,14),dtype=bool))
                mask|=s.contains_xy(q.buffer(18),xx+i*TILE,zz+j*TILE)
    return {k:1 if m.all() else text64(np.packbits(m,bitorder='little')) for k,m in cells.items() if m.any()}


def assign_keys(ids,xs,zs,seeds):
    reserved=collections.defaultdict(set)
    keys=[None]*len(ids)
    # The first byte of the stable feature hash is the local suffix. Resolve
    # the uncommon collision in lexicographic feature-ID order before packing.
    suffix=np.zeros(len(ids),dtype=np.uint8)
    clashes=0
    for row in np.argsort(ids,kind='stable'):
        grid=int(xs[row])//256,int(zs[row])//256
        used=reserved[grid]
        assert len(used)<256
        slot=int(seeds[row])%256
        if slot in used: clashes+=1
        while slot in used:
            slot=(slot+1)%256
        used.add(slot)
        suffix[row]=slot
        keys[row]=f'l{grid[0]}.{grid[1]}.{np.base_repr(slot,base=36).lower():0>2}'
    assert len(set(keys))==len(keys)
    return keys,suffix,clashes


def encode(table,survey,folder,stats,heights,baseline,expected,cbmf_credit):
    p=s.from_wkb(table['geom'].to_numpy())
    bounds=s.bounds(p)
    n=s.get_num_coordinates(p)-1
    holes=s.get_num_interior_rings(p)
    allcols={k:table[k].to_numpy() for k in table.column_names if k!='geom'}
    xs,zs,rect,style,levels,source,seeds,cm,prop,ring,usage,ids=[allcols[k] for k in
        ['x8','z8','rect','style','levels','source','seed','cm','prop','ring','use','id']]
    construction=usage=='construction'
    assert np.max(levels)<128
    assert np.all(n<255)
    full=ring_boundary(survey).union(BOUNDARY)
    masks=coverage(full,p)
    bank=collections.defaultdict(bytearray)
    count=collections.Counter()
    near=collections.defaultdict(int)
    keys,suffix,clashes=assign_keys(ids,xs,zs,seeds)
    if expected:
        assert keys[-len(expected):]==expected,'A supplemental parcel was rekeyed'
    if baseline:
        names=['id','x8','z8','rect','geom']
        prior=pq.read_table(baseline,columns=names+['key'])
        assert len(prior)<=len(table)
        for name in names:
            assert prior[name].equals(table[name][:len(prior)]),name+' changed for an older parcel'
        assert keys[:len(prior)]==prior['key'].to_pylist(),'An older address changed'
        stats['preservedAddresses']=len(prior)
    table=apply_heights(table.append_column('key',pa.array(keys)),heights,survey,stats)
    style,levels,cm,models=[table[k].to_numpy() for k in ['style','levels','cm','model']]
    origin=allcols['origin']
    assert np.all((origin==0)|((source==3)&(models>0)))
    assert np.all(models<32) and np.all(origin<3)
    if np.any((origin==2)|(models==3)|(models==4)) and not cbmf_credit:
        raise ValueError('Supply the edition and attribution of the CBMF source')
    credits=('© OpenStreetMap contributors. Supplementary outlines from Overture Maps, '
             'Shi et al. (2023), doi:10.5281/zenodo.8174931 (CC BY 4.0). '
             'Modified polygons and game height estimates. CMAB outlines and model estimates '
             'by Yecheng Zhang, Huimin Zhao and Ying Long (doi:10.6084/m9.figshare.27992417.v2) '
             'and CNBH-10 m by Wanben Wu (doi:10.5281/zenodo.7923866), both CC BY 4.0.')
    if cbmf_credit:
        credits+=' '+' '.join(cbmf_credit.split())
    if ';' in credits or '<' in credits:
        raise ValueError('Use plain-text credits without semicolons or angle brackets')
    pq.write_table(table,folder/'indexed.parquet',compression='zstd')

    for row in np.lexsort((seeds,zs,xs)):
        x,z=int(xs[row]),int(zs[row])
        i,j=x//EIGHTHS,z//EIGHTHS
        l,t,r,b=bounds[row]
        # A caller touching a corner, even before the adjacent mesh streams,
        # must discover that owner. 4 m matches the contact broad-phase margin.
        for a in range(math.floor((l-4)/TILE), math.floor((r+4)/TILE)+1):
            for c in range(math.floor((t-4)/TILE), math.floor((b+4)/TILE)+1):
                if (i,j)!=(a,c):
                    near[a,c]|=1<<NEAR.index((i-a,j-c))
        count[i,j]+=1
        code=bank[i,j]
        kind=0 if rect[row] else 7 if holes[row] or n[row]>60 else int(n[row])-3 if 4<=n[row]<=8 else 6
        flags=(kind<<5)|(int(source[row])<<3)|int(style[row])
        addr=(x%EIGHTHS)*EIGHTHS+(z%EIGHTHS)
        code.extend((addr&255,(addr>>8)&255,addr>>16,int(suffix[row]),flags,int(levels[row])+128*int(construction[row])))
        code.append(int(models[row])|(int(origin[row])<<5))
        if models[row]:
            base=round(FLOOR[style[row]]*100)*int(levels[row])
            code.append(int(cm[row])//10+32-(base+5)//10)
        elif source[row]==0:
            code.extend(struct.pack('<H',cm[row]))
        if not kind:
            code.extend(struct.pack('<I',rect[row]))
        else:
            ring_payload(code,p[row],x,z,kind)
    trees=compress(bank)
    payload=[]
    for key in sorted(bank.keys()|near.keys()|masks.keys()):
        payload.append([*key,masks.get(key,0),near[key],count[key],text64(bank.get(key,b''))])
    # Keep the trees and walkways from the original layer in place.
    shade_rows,stats['laneTrees'],lane_walk=shade(p[origin==0],survey)
    stats['laneWalks']=len(lane_walk)
    text=('// Generated by tools/chengdu/footprints_pack.py. ODbL 1.0, including modifications.\n'
          '// Data credits below. See tools/chengdu/footprints.md.\n'
          ' const footprintCredits='+json.dumps(credits,ensure_ascii=False)+';\n'
          ' const footprintWalk='+json.dumps(lane_walk,separators=(',',':'))+';\n'
          ' const footprintShade='+json.dumps(shade_rows,separators=(',',':'))+';\n'
          ' const footprintModels='+json.dumps(HEIGHT_SOURCES,separators=(',',':'))+';\n'
          ' const footprintCodes='+json.dumps(trees,separators=(',',':'))+';\n'
          ' const footprintTiles=[\n'+',\n'.join(json.dumps(v,separators=(',',':')) for v in payload)+'\n ];\n')
    path=ROOT/'src/chengdu-map/footprints-data.js'
    path.write_text(text,encoding='utf8',newline='\n')
    def totals(mask):
        return dict(total=int(mask.sum()),sources=np.bincount(source[mask],minlength=4).tolist(),
                    shapeLayer=np.bincount(origin[mask],minlength=3).tolist(),
                    styles=np.bincount(style[mask],minlength=8).tolist(),
                    matchedPartHeight=int(((prop==1)&(source==0)&mask).sum()),
                    matchedPartLevels=int(((prop==1)&(source==1)&mask).sum()),
                    nearest=int(((prop==2)&mask&(models==0)).sum()),
                    modelHeights={name:int(((models==j+1)&mask).sum()) for j,name in enumerate(HEIGHT_SOURCES)},
                    construction=int((construction&mask).sum()),
                    polygons=int(((rect==0)&mask).sum()),courtyards=int(((holes>0)&mask).sum()))
    stats.update({'retained':totals(np.ones(len(p),dtype=bool)),'inside':totals(ring),'south':totals(~ring),
                  'tiles':len(count),'maxPerTile':max(count.values()),'clashes':clashes,
                  'bytes':sum(len(v) for v in bank.values()),'jsBytes':path.stat().st_size,
                  'packedEstimate':4*len(gzip.compress(text.encode('utf8')))//3})
    print(json.dumps(stats,indent=1))
    (folder/'stats.json').write_text(json.dumps(stats,indent=2),encoding='utf8')


def prepare(folder,retain,heights,extra,baseline,cbmf_credit):
    stats=json.loads((folder/'source-counts.json').read_text(encoding='utf8'))
    survey=json.loads((folder/'playable.json').read_text(encoding='utf8'))
    target=folder/'eligible.parquet'
    if not retain:
        exclusions={}
        table=exclude_sites(pq.read_table(folder/'candidates.parquet'),survey,exclusions)
        pq.write_table(table,target,compression='zstd')
        (folder/'exclusions.json').write_text(json.dumps(exclusions,indent=2),encoding='utf8')
    stats['excluded']=json.loads((folder/'exclusions.json').read_text(encoding='utf8'))
    table=pq.read_table(target)
    assert stats['valid']-sum(stats['excluded'].values())==len(table)
    print('Eligible',len(table),flush=True)
    table=table.append_column('origin',pa.array(np.zeros(len(table),dtype='u1')))
    expected=[]
    if extra and not baseline:
        raise ValueError('Supply the previous indexed.parquet when adding roofs')
    for layer,path in enumerate(extra,1):
        supplement=pq.read_table(path)
        if not len(supplement) or not np.all(supplement['origin'].to_numpy()==layer):
            raise ValueError('Supply each layer once, in CMAB, CBMF order')
        assert max(table['id'].to_pylist())<min(supplement['id'].to_pylist())
        expected.extend(supplement['key'].to_pylist())
        table=pa.concat_tables([table,supplement.select(table.column_names)])
    stats['added']=len(expected)
    encode(table,survey,folder,stats,heights,baseline,expected,cbmf_credit)


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('directory',type=Path)
    p.add_argument('--repack-only',action='store_true',help='Reuse exclusions for unchanged game data')
    p.add_argument('--heights',type=Path,help='Verified per-feature height estimates as Parquet')
    p.add_argument('--supplement',type=Path,action='append',default=[],help='Additional CMAB and CBMF parcels, in order')
    p.add_argument('--baseline',type=Path,help='Verify all previous keys, geometry and coordinates')
    p.add_argument('--cbmf-credit',help='Full source, licence and edition when a CBMF layer is used')
    args=p.parse_args()
    prepare(args.directory,args.repack_only,args.heights,args.supplement,args.baseline,args.cbmf_credit)
