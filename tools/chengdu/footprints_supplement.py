"""Select additional urban roofs without displacing the OSM/Overture layer.

All I/O besides the supplied local data is under the staging folder. Run after
the first footprint pack, then pass the resulting parcels.parquet to the packer.
See footprints.md for editions, licences and the exact coordinate conversion.
"""
from __future__ import annotations

import argparse
import base64
import collections
import gzip
import json
from pathlib import Path
import zlib

import numpy as np
import pyarrow as pa
import pyarrow.parquet as pq
import pyogrio as ogr
import pyproj
from scipy.spatial import cKDTree
import shapely as s

from footprints_collect import (BOUNDARY, DOI, FLOOR, GREEN, LAND, ring_boundary,
                                rough_height, snap_polygons)
from footprints_pack import assign_keys, exclude_sites, sightlines
from footprints_shade import shade

USE={'Residence':'residential','Office':'office','Business':'commercial',
     'Industry':'industrial','Public service':'public'}


def source(args,survey):
    """Select by centre, exactly as for the original two layers."""
    layer=args.layer
    path=args.vector
    cmab=args.kind=='cmab'
    info=ogr.read_info(path,layer=layer)
    crs=info['crs']
    if not crs or pyproj.CRS(crs).to_epsg()!=(3857 if cmab else 4326):
        raise ValueError('Unexpected source CRS: '+str(crs))
    field=next(k for k in info['fields'] if k.lower()=='height')
    back=pyproj.Transformer.from_crs(4326,crs,always_xy=True)
    project=pyproj.Transformer.from_crs(crs,4326,always_xy=True)
    def project_game(u,v):
        lon,lat=project.transform(u,v)
        return (lon-104.073)*95540,(30.5425-lat)*109600

    cols=[field,'merged_id','Function','Age'] if cmab else [field,'ID','class_pred']
    bbox=back.transform_bounds(103.895,30.34,104.315,30.824)
    data=ogr.raw.read(path,layer=layer,bbox=bbox,columns=cols)
    attrs=dict(zip(data[0]['fields'],data[3]))
    h=np.asarray(attrs[field],dtype='f8')
    p=s.from_wkb(data[2],on_invalid='ignore')
    del data
    # The provincial FileGDB declares all features as MultiPolygon. Unwrap
    # single shells only; a multipart roof still fails the single-body rule.
    single=(s.get_type_id(p)==6)&(s.get_num_geometries(p)==1)
    if not cmab and single.any():
        p[single]=s.get_geometry(p[single],0)
    p=s.transform(p,project_game,interleaved=False)
    area=s.area(p)
    valid=(h>=2.45)&(h<=385)&(area>9)&(area<250000)&s.is_valid(p)
    ring=ring_boundary(survey)
    scope=ring.union(BOUNDARY)
    s.prepare(scope)
    s.prepare(ring)
    centers=s.centroid(p)
    x,z=s.get_x(centers),s.get_y(centers)
    inside=s.contains_xy(scope,x,z)&valid
    core=s.contains_xy(ring,x,z)&inside
    south=np.flatnonzero(inside&~core)
    lanes=np.asarray([q[:4] for q in survey['lines'] if q[5]=='road' and max(q[1],q[3])>-5900])
    lines=s.linestrings(lanes.reshape(-1,2,2))
    near=s.STRtree(lines).query(centers[south],predicate='dwithin',distance=163)[0]
    take=core.copy()
    take[south[near]]=True
    take|=inside&(np.abs(x+136)<2670)&(z>2070)&(z<16640)
    axis=np.where(z<0,-597+.02475*z,np.minimum(-304,-578+.02585*z))
    wkb=s.to_wkb(p[take],byte_order=1)
    print('Valid in source window',int(valid.sum()),'in game',int(take.sum()),flush=True)
    if cmab:
        ids=np.asarray(['zcmab'+str(i) for i in attrs['merged_id'][take]])
        kind=attrs['Function'][take]
        age=attrs['Age'][take]
        assert len(set(ids))==len(ids)
        keep=np.arange(len(ids))
    else:
        # Use the release's integral source ID, not the mutable GDAL row number.
        refs=attrs['ID'][take]
        assert np.isfinite(refs).all() and np.all(np.floor(refs)==refs)
        ids=np.asarray(['zzcbmf'+str(int(i)) for i in refs])
        assert len(set(ids))==len(ids)
        labels={'Residential':'Residence','Industrial':'Industry','Commercial':'Business',
                'Education':'Public service','Medical':'Public service',
                'Public':'Public service','Government':'Public service'}
        kind=np.asarray([labels.get(k,'') for k in attrs['class_pred'][take]],dtype=object)
        age=np.full(len(ids),'',dtype=object)
        keep=np.arange(len(ids))
    table=pa.table({'id':ids,'geom':wkb,'Height':h[take],'Function':kind,'Age':age,
                    'raw_area':area[take],'ring':core[take],'x':x[take],'z':z[take],
                    'offset':np.abs(x[take]-axis[take])})
    if not cmab:
        # Local quality review only. This field is never encoded or exported.
        codes=np.asarray([{'Government':9,'Public':10}.get(k,0)
                          for k in attrs['class_pred'][take]],dtype='u1')
        table=table.append_column('review_code',pa.array(codes))
    pq.write_table(table.take(keep),args.work/'roofs.parquet',compression='zstd')


def original_features(folder):
    """All available raw roofs, including ones that failed game exclusions."""
    shapes,land,kinds=[],[],[]
    with gzip.open(folder/'features.ndjson.gz','rt',encoding='utf8') as f:
        for line in f:
            _,_,t,rings,holes=json.loads(line)
            if len(rings)<4:
                continue
            if t.get('building') or t.get('building:part'):
                shapes.append(s.Polygon(rings,holes))
            elif (t.get('landuse') in LAND or t.get('leisure') in GREEN or
                  t.get('natural') in {'water','wood','wetland'}):
                land.append(s.Polygon(rings,holes))
                kinds.append(t.get('landuse') or t.get('leisure') or t.get('natural'))
    for key in [464,465]:
        path=folder/f'east-{key}.parquet'
        for block in pq.ParquetFile(path).iter_batches(batch_size=16384,columns=['sources','geometry']):
            src=block.column('sources')
            assert np.all(src.value_lengths().to_numpy()==1)
            selected=src.values.field('dataset').to_numpy(zero_copy_only=False)==DOI
            p=s.from_wkb(block.column('geometry').to_numpy(zero_copy_only=False)[selected])
            p=s.transform(s.get_parts(p),lambda c:(c-[104.073,30.5425])*[95540,-109600])
            shapes.extend(p)
    def checked(v):
        p=np.asarray(v,dtype=object)
        bad=~s.is_valid(p)
        p[bad]=s.make_valid(p[bad])
        return p
    return checked(shapes),checked(land),np.asarray(kinds,dtype=object)


def match(args):
    """Calculate clearances and unique, unambiguous local control parcels."""
    raw,land,kinds=original_features(args.directory)
    roofs=s.STRtree(raw)
    areas=s.area(raw)
    centers=s.get_coordinates(s.centroid(raw))
    assert len(areas)==len(centers)
    land_index=s.STRtree(land)
    land_area=s.area(land)
    green=s.STRtree(land[~np.isin(kinds,['residential','commercial','retail','industrial'])])
    tables,controls=[],[]
    for block in pq.ParquetFile(args.work/'roofs.parquet').iter_batches(batch_size=4096):
        table=pa.Table.from_batches([block])
        p=s.from_wkb(table['geom'].to_numpy())
        a=s.area(p)
        xz=np.column_stack([table[k].to_numpy() for k in ['x','z']])
        i,j=roofs.query(p)
        dxy=centers[j]-xz[i]
        use=(np.linalg.norm(dxy,axis=1)<20)&(areas[j]>130)&(areas[j]<4100)
        use&=(a[i]>.58*areas[j])&(a[i]<1.75*areas[j])&(s.get_type_id(p[i])==3)
        i,j,dxy=i[use],j[use],dxy[use]
        common=s.area(s.intersection(p[i],raw[j]))
        iou=common/np.maximum(1,a[i]+areas[j]-common)
        good=(iou>.45)&(common/np.minimum(a[i],areas[j])>.65)
        if good.any():
            i,j,dxy,iou=[col[good] for col in (i,j,dxy,iou)]
            order=np.lexsort((j,-iou,i))
            first=order[np.r_[True,np.diff(i[order])!=0]]
            controls.append(np.column_stack([xz[i],dxy,iou,j])[first])
        gap=np.full(len(p),10,dtype='f4')
        (i,_),d=roofs.query_nearest(p,max_distance=10,return_distance=True,all_matches=False)
        gap[i]=d
        i,j=land_index.query(s.centroid(p),predicate='within')
        order=np.argsort(-land_area[j],kind='stable')
        landuse=np.full(len(p),'',dtype=object)
        landuse[i[order]]=kinds[j[order]]
        reserve=np.zeros(len(p),bool)
        reserve[green.query(p,predicate='dwithin',distance=1.25)[0]]=True
        table=table.drop(['geom'])
        for k,v in [('raw_gap_m',gap),('land',landuse),('green',reserve)]:
            table=table.append_column(k,pa.array(v))
        tables.append(table)
    if not controls:
        raise ValueError('No geometric controls')
    points=np.vstack(controls)
    order=np.lexsort((-points[:,4],points[:,5]))
    controls=points[order[np.r_[True,np.diff(points[order,5])!=0]]]
    if len(controls)<200 or np.linalg.norm(np.median(controls[:,2:4],axis=0))>5.5:
        raise ValueError('Check source registration')
    print('Checked',len(raw),'raw outlines, control pairs',len(controls),flush=True)
    np.save(args.work/'controls.npy',controls)
    return pa.concat_tables(tables)


def original_walks(polys,survey):
    trees,_,walk=shade(polys,survey)
    cells=[]
    for i,j,b64 in trees:
        data=base64.b64decode(b64)
        for k in range(0,len(data),3):
            x,z=divmod(int.from_bytes(data[k:k+3],'little'),3584)
            cells.append((448*i+x/8,448*j+z/8))
    tokens=set(walk)
    paths=[s.Polygon(p) for *_,token,polys in survey['lanes'] if token in tokens for p in polys]
    return s.STRtree(paths),s.STRtree(s.points(cells))


def screen(args,survey,meta,prior,stats):
    """Respect raw, game and local control geometry, before adding addresses."""
    a={k:meta[k].to_numpy() for k in meta.column_names}
    n=len(meta)
    def count(name,m):
        stats[name]=int(np.count_nonzero(m))

    ok=a['raw_gap_m']>0
    stats['scope']=n
    count('noOverlap',ok)
    ok&=(a['raw_gap_m']>=2.5)&~a['green']
    count('bufferAndLand',ok)
    ok&=np.isin(a['Function'],list(USE))
    ok&=~((a['land']=='industrial')&(a['Function']=='Residence'))
    ok&=~((a['land']=='residential')&(a['Function']=='Industry'))
    if args.kind=='cbmf':
        # A public-use prediction alone does not establish vacant infill land.
        urban=np.isin(a['land'],['residential','commercial','retail','industrial'])
        private=np.isin(a['Function'],['Residence','Industry','Business'])
        ok&=urban|((a['land']=='')&private)
    ok&=(a['Height']>=3.5)&(a['Height']<150)&(a['raw_area']>=80)&(a['raw_area']<=6800)
    count('functionAndSize',ok)
    source=np.flatnonzero(ok)
    raw=s.from_wkb(pq.read_table(args.work/'roofs.parquet',columns=['geom']).take(source)['geom'].to_numpy())
    single=s.get_type_id(raw)==3
    raw,source=raw[single],source[single]
    p,rect,xz,keep=snap_polygons(raw,np.ones(len(raw),bool))
    raw,source=raw[keep],source[keep]
    if args.kind=='cmab':
        # Street 13483, shared-bicycle rack cb.-2p.-2s. An inward return at
        # one corner gives the wheel room without moving a single slot.
        # The surveyed extrema, runtime centre, collision radius and parcel
        # key stay fixed. Reapply every geometry and clearance test below.
        for i in np.flatnonzero(a['id'][source]=='zcmab48564'):
            coords=list(p[i].exterior.coords)
            j=coords.index((-12353.5,-12747.5))
            coords[j]=(-12353.5,-12747.125)
            cleared=s.Polygon(coords)
            assert cleared.is_valid and cleared.bounds==p[i].bounds and not rect[i]
            assert s.hausdorff_distance(raw[i],cleared)<.39
            p[i]=cleared
    box=s.minimum_rotated_rectangle(p)
    corners=s.get_coordinates(box).reshape(-1,5,2)
    sides=np.linalg.norm(np.diff(corners,axis=1),axis=2)[:,:2]
    area=s.area(p)
    keep=(np.abs(1-area/a['raw_area'][source])<.045)&(s.get_num_coordinates(p)<=44)
    keep&=(s.get_num_interior_rings(p)==0)&(s.hausdorff_distance(raw,p)<.85)
    keep&=(sides.min(axis=1)>6.6)&(sides.max(axis=1)<172)&(area/s.area(box)>.51)
    keep&=(sides.max(axis=1)/sides.min(axis=1)<7.5)
    p,rect,xz,source=[v[keep] for v in (p,rect,xz,source)]
    stats['geometry']=len(p)

    # The existing centreline and shade layer are kept byte-for-byte stable.
    old=s.from_wkb(prior['geom'].to_numpy())
    old_index=s.STRtree(old)
    original=old[prior['origin'].to_numpy()==0] if 'origin' in prior.column_names else old
    paths,trees=original_walks(original,survey)
    keep=~s.intersects(p,s.box(-1233,-7353,-466,-7220))  # Chengdu South station track reserve
    keep[old_index.query(p,predicate='dwithin',distance=2.25)[0]]=False
    keep[paths.query(p,predicate='dwithin',distance=.4)[0]]=False
    keep[trees.query(p,predicate='dwithin',distance=2.5)[0]]=False
    count('oldAndTrees',keep)
    if args.bike_slots:
        # See the bikes scenario in tests/footprints-play.mjs. Round the
        # clearance outwards to cover millimetre and angular quantisation.
        data=np.fromfile(args.bike_slots,dtype='<i4').reshape((-1,3))
        x,z,angle=data[:,0]/1000,data[:,1]/1000,data[:,2]/1e6
        roofs=s.STRtree(p)
        for d in (-.63,0,.63):
            wheels=s.points(x+d*np.sin(angle),z-d*np.cos(angle))
            keep[roofs.query(wheels,predicate='dwithin',distance=.407)[1]]=False
        count('bikeClear',keep)
    subset=meta.take(source).drop(['x','z','green'])
    for k,v in [('geom',s.to_wkb(p)),('x8',xz[:,0].astype('i4')),('z8',xz[:,1].astype('i4')),
                ('rect',rect),('source',np.full(len(p),3,dtype='u1')),
                ('seed',np.array([zlib.crc32(k.encode('ascii')) for k in a['id'][source]],dtype='u4')),
                ('cm',np.rint(a['Height'][source]*100).astype('u2'))]:
        subset=subset.append_column(k,pa.array(v))
    safe=dict(survey)
    safe['lines']=[[x,z,u,v,r+(.7 if k in ('road','joint') else 0),k]
                   for x,z,u,v,r,k in survey['lines']]
    stats['vetoes']={}
    subset=exclude_sites(subset.filter(keep),safe,stats['vetoes'])
    stats['protected']=len(subset)

    b={k:subset[k].to_numpy() for k in subset.column_names}
    xz=np.column_stack([b['x8'],b['z8']])/8
    p=s.from_wkb(b['geom'])
    controls=np.load(args.work/'controls.npy')
    d,j=cKDTree(controls[:,:2]).query(xz,k=6)
    delta=controls[j,2:4]
    shift=np.median(delta,axis=1)
    offset=np.linalg.norm(shift,axis=1)
    dev=np.median(np.linalg.norm(delta-shift[:,None,:],axis=2),axis=1)
    iou=np.median(controls[j,4],axis=1)
    eligible=(d[:,2]<330)&(d[:,5]<510)&(offset<=4.5)&(dev<=5.9)&(iou>=.55)
    count('local',eligible)
    strict=(d[:,2]<240)&(d[:,5]<390)&(offset<3.4)&(dev<4.8)&(iou>=.58)
    eligible&=b['raw_gap_m']>(1.5+np.maximum(offset,dev*.73))
    eligible&=~((b['Height']>45)&(b['raw_area']<240))
    eligible&=~((b['Height']>24)&(b['raw_area']<120))
    eligible&=~((b['land']=='industrial')&~np.isin(b['Function'],['Industry','Office']))
    if args.kind=='cbmf':
        # For unknown land use, require an even closer cross-source match.
        extra=(b['land']=='')
        eligible&=~extra|(strict&(b['raw_gap_m']>3.5)&(d[:,5]<300)&(iou>=.62))
    # Also reject buildings which would hit the old layer after local alignment.
    # A warped neighbourhood never moves a building off its source outline.
    aligned=np.array([s.transform(q,lambda c:c+vec) for q,vec in zip(p,shift)])
    eligible[old_index.query(aligned,predicate='dwithin',distance=1.8)[0]]=False
    ordering=b['id'] if args.kind!='cmab' else np.asarray([int(k[5:]) for k in b['id']])
    order=np.lexsort((ordering,offset+dev,-iou,~strict))
    chosen=np.zeros(len(p),bool)
    index=s.STRtree(p)
    for i in order:
        if eligible[i] and not np.any(chosen[index.query(p[i],predicate='dwithin',distance=2.4)]):
            chosen[i]=True
    if not chosen.any():
        raise ValueError('No reliable new roofs after protection and local checks')
    for k,v in [('control3',d[:,2]),('control6',d[:,5]),('median_offset_m',offset),
                ('median_dev_m',dev),('median_iou',iou),('strict',strict)]:
        subset=subset.append_column(k,pa.array(v))
    return subset.filter(chosen)


def ready(args,prior,table,survey,stats):
    """Add stable IDs, compact provenance and a fallback vector estimate."""
    v={k:table[k].to_numpy() for k in table.column_names}
    n=len(table)
    usage=[]
    style=np.zeros(n,dtype='u1')
    floors=np.zeros(n,dtype='u1')
    dm=np.floor(v['Height']*10+.5).astype('u2')
    origin=1 if args.kind=='cmab' else 2
    for i,name in enumerate(v['Function']):
        age=v['Age'][i] or ''
        year=2019 if age=='AF2018' else int(age) if age.isdigit() else 0
        land=v['land'][i]
        use=USE.get(name,land or 'unknown')
        usage.append(use)
        h=float(dm[i])/10
        choice,_=rough_height(use,land,v['raw_area'][i],v['x8'][i]/8,v['z8'][i]/8,
                              int(v['seed'][i]),year,3,0,h)
        if choice<3 and h>=31.3:
            choice=3
        if choice==3 and h>=132:
            choice=4
        style[i]=choice
        floors[i]=max(1,int(h/FLOOR[choice]+.5))
        assert 0<floors[i]<128
    table=table.set_column(table.schema.get_field_index('cm'),'cm',pa.array(dm*10))
    for k,col in [('origin',np.full(n,origin,dtype='u1')),('prop',np.zeros(n,dtype='u1')),
                  ('use',usage),('style',style),('levels',floors)]:
        table=table.append_column(k,pa.array(col))
    checks=sightlines(table,s.from_wkb(v['geom']),survey)
    if checks.any():
        stats['roundedHeightVeto']=int(checks.sum())
        table=table.filter(~checks)
    names=['id','x8','z8','seed']
    assert max(prior['id'].to_pylist())<min(table['id'].to_pylist())
    keys,_,clashes=assign_keys(*(np.concatenate([prior[k].to_numpy(),table[k].to_numpy()]) for k in names))
    assert keys[:len(prior)]==prior['key'].to_pylist()
    assert len(set(keys))==len(keys)
    table=table.append_column('key',pa.array(keys[len(prior):]))
    stats['allAddressClashes']=clashes
    stats['preservedKeys']=len(prior)
    stats['retained']=len(table)
    stats['ring']=int(table['ring'].to_numpy().sum())
    stats['land']=dict(collections.Counter(table['land'].to_pylist()))
    stats['usage']=dict(collections.Counter(table['use'].to_pylist()))
    stats['area_m2']=round(float(s.area(s.from_wkb(table['geom'].to_numpy())).sum()),2)
    pq.write_table(table,args.work/'parcels.parquet',compression='zstd')
    (args.work/'selection.json').write_text(json.dumps(stats,indent=2),encoding='utf8')
    print(json.dumps(stats,indent=2),flush=True)


def run(args):
    args.work.mkdir(parents=True,exist_ok=True)
    survey=json.loads((args.directory/'playable.json').read_text(encoding='utf8'))
    source(args,survey)
    meta=match(args)
    stats={'layer':args.kind}
    prior=pq.read_table(args.baseline)
    table=screen(args,survey,meta,prior,stats)
    ready(args,prior,table,survey,stats)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory',type=Path)
    parser.add_argument('kind',choices=['cmab','cbmf'])
    parser.add_argument('vector',type=Path)
    parser.add_argument('baseline',type=Path,help='Latest indexed.parquet in layer order')
    parser.add_argument('work',type=Path)
    parser.add_argument('--layer',help='Named input layer for a multi-layer dataset')
    parser.add_argument('--bike-slots',type=Path,help='Current bike-slots.bin exported by the local game test')
    run(parser.parse_args())
