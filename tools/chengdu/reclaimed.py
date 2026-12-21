"""Pack three restored areas without changing an existing survey address.

Inputs and licences are documented in tools/chengdu/footprints.md. All downloads are
outside the game. Heights from models, floors and tags stay distinguishable.
"""
from __future__ import annotations

import argparse
import collections
from dataclasses import dataclass
import gzip
import json
import math
from pathlib import Path
import struct
import zlib

import numpy as np
import pyarrow.parquet as pq
import shapefile
import shapely as s

from footprints_collect import (DOI, EXCLUDE, FLOOR, GREEN, LAND, BUSINESS, CAMPUS,
                                HOUSE, INDUSTRY, RETAIL, assignments, category,
                                number, rough_height, snap_polygons)
from footprints_pack import EIGHTHS, NEAR, TILE, compress, ring_payload, text64

# Engineering figures for OPPO's second operating base. The contractor
# identifies the commercial podium and tower separately (see the audit).
# Use the OSM footprint IDs, area and location as independent guards.
PROJECTS={
    'w1212154634':(484,2759,206.,42),
    'w1212154635':(390,2834,57.2,11)
}


def read(path):
    return json.loads(path.read_text(encoding='utf-8'))


def json1(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def local(points):
    return (points-[104.073, 30.5425])*[95540, -109600]


def cmab(file, scope):
    """CMAB v2 Sichuan / Chengdu, EPSG:3857. Never translate a model roof
    onto a street footprint solely because their centres are close.
    """
    proj=file.with_suffix('.prj').read_text()
    if 'Pseudo-Mercator' not in proj or '6378137.0' not in proj:
        raise ValueError('Expected Web Mercator for the Chengdu slice')
    def project(points):
        x,y=points.T/6378137
        return local(np.rad2deg(np.stack([x,np.arctan(np.sinh(y))],axis=1)))

    a,b,c,d=scope.bounds
    def back(x,z):
        lon,lat=math.radians(104.073+x/95540),math.radians(30.5425-z/109600)
        return 6378137*lon,6378137*math.asinh(math.tan(lat))

    with shapefile.Reader(str(file),encoding='iso-8859-1') as src:
        for entry in src.iterShapeRecords(bbox=(*back(a,d),*back(c,b))):
            tag=entry.record.as_dict()
            h=tag['Height']
            if not h or not 2.45<=h<=385 or not entry.shape.shapeType:
                continue
            p=s.transform(s.geometry.shape(entry.shape.__geo_interface__),project)
            if not (p.is_valid and p.geom_type=='Polygon' and 15<=p.area<=30000):
                continue
            if scope.contains(p.centroid):
                yield p,tag


def read_candidates(folder,scope):
    names,roofs,tags,parts,land=[],[],[],[],[]
    reserve=scope.buffer(140)
    a,b,c,d=reserve.bounds
    with gzip.open(folder/'features.ndjson.gz','rt',encoding='utf-8') as f:
        for line in f:
            identifier,i,tag,ext,holes=json.loads(line)
            if len(ext)<4:
                continue
            if not (a<ext[0][0]<c and b<ext[0][1]<d) and 'building' in tag:
                continue
            p=s.Polygon(ext,holes)
            if not p.is_valid or not p.intersects(reserve):
                continue
            if 'building' in tag:
                if tag['building'] in EXCLUDE or number(tag.get('min_height'))>=2.5:
                    continue
                if number(tag.get('building:min_level')) or p.area<9 or not scope.contains(p.centroid):
                    continue
                names.append(('r' if identifier&1 else 'w')+str(identifier//2)+('-'+str(i) if i else ''))
                roofs.append(p)
                tags.append(tag)
            elif 'building:part' in tag:
                parts.append((p,tag))
            else:
                k=tag.get('natural') or tag.get('leisure') or tag.get('landuse')
                if k in LAND|GREEN|{'wood','water','wetland'}:
                    land.append((p,k))
    osm=len(roofs)
    # The OSM rows in Overture duplicate the primary PBF. Retain Shi et al.
    # only. Both source groups are filtered in exactly the same projection.
    table=pq.ParquetFile(folder/'east-464.parquet').read(
        columns=['id','sources','geometry','is_underground'])
    for row in table.to_pylist():
        if row['is_underground'] or [v['dataset'] for v in row['sources']]!=[DOI]:
            continue
        for i,q in enumerate(s.get_parts(s.from_wkb(row['geometry']))):
            p=s.transform(q,local)
            if not p.is_valid or p.area<15 or not scope.contains(p.centroid):
                continue
            names.append(row['id']+('-'+str(i) if i else ''))
            roofs.append(p)
            tags.append({})
    shi=len(roofs)
    models=list(cmab(folder/'processed_chengdu20230308.shp',reserve))
    geom=np.asarray([p for p,_ in models])
    model_index=s.STRtree(geom)
    occupied=s.STRtree(roofs)
    use={'Residence':'residential','Office':'office','Business':'commercial',
         'Industry':'industrial','Public service':'public'}
    for p,tag in models:
        if tag['Function'] not in use or not scope.contains(p.centroid):
            continue
        if occupied.query(p,predicate='dwithin',distance=2.5).size:
            continue
        names.append('zcmab'+str(tag['merged_id']))
        roofs.append(p)
        tags.append({'building':use[tag['Function']]})
    print('Source candidates',osm,shi-osm,len(roofs)-shi,'model window',len(models),flush=True)
    uses=assignments(np.array(roofs),s.centroid(roofs),land,parts,tags)
    p,rect,xz,good=snap_polygons(np.asarray(roofs),np.arange(len(roofs))>=osm)
    forbidden=GREEN|{'wood','water','wetland','railway','grass','meadow','forest'}
    for polygon,box,position,i in zip(p,rect,xz,np.flatnonzero(good)):
        if uses[i] in forbidden and i>=osm:
            continue
        # Keep the communal court at the centre of the F block. The OSM
        # apartment buildings already describe its ring of eleven towers.
        if i>=osm and 350*8<position[0]<460*8 and 2004*8<position[1]<2170*8:
            continue
        if abs(polygon.area/roofs[i].area-1)>.18:
            continue
        # Match by overlap area alone. A nearby podium need not have the
        # height of the tower on its roof. Preserve the exact matched ID.
        best=None
        tag=tags[i]
        for j in model_index.query(roofs[i],predicate='intersects'):
            peer,meta=models[j]
            if not .47<=peer.area/roofs[i].area<=2.12:
                continue
            overlap=peer.intersection(roofs[i]).area
            iou=overlap/(peer.area+roofs[i].area-overlap)
            if iou<.38 or overlap<.62*min(peer.area,roofs[i].area):
                continue
            rank=(iou,overlap,-int(meta['merged_id']))
            if best is None or rank>best[0]:
                best=rank,meta
        reference=best[1] if best else None
        if i>=shi and not reference:
            continue
        row=parcel(names[i],polygon,int(box),position,tag,uses[i],
                   i>=osm,int(i>=shi),reference)
        if not row.origin or row.model:
            yield row


@dataclass
class Parcel:
    name: str
    shape: object
    rect: int
    x: int
    z: int
    group: str
    source: int
    origin: int
    model: int
    variant: int
    levels: int
    cm: int
    match: int|None
    slot: int=0


def parcel(name,p,box,position,tag,land,ml,origin,reference):
    x,z=(int(k) for k in position)
    u,v=x/8,z/8
    kind=category(tag,land)
    seed=zlib.crc32(name.encode('ascii'))
    height=number(tag.get('height')) or number(tag.get('building:height')) or number(tag.get('part_height'))
    if height<2:
        height=0
    levels=number(tag.get('building:levels'),125) or number(tag.get('levels'),125) or number(tag.get('part_levels'),125)
    if name in PROJECTS:
        X,Z,height,levels=PROJECTS[name]
        assert math.hypot(X-u,Z-v)<4 and not ml and p.area>1500
    source=3 if ml else 0 if height else 1 if levels else 2
    year=number((tag.get('start_date') or '')[:4],2035)
    style,n=rough_height(kind,land,p.area,u,v,seed,year,source,levels,height)
    model=0
    if source>=2:
        rural=u>4000
        warehouse=rural and (kind in INDUSTRY or land=='industrial' or p.area>1450)
        if warehouse:
            style,n=7,1+int(p.area>920)
        elif rural and kind not in BUSINESS|CAMPUS:
            # The former hill overlays a farm belt, logistics sheds and
            # scattered hamlets. Area alone would create urban towers here.
            style,n=(seed%3,1+int(p.area>65)+int(p.area>280))
        elif u<0 and v<2700 and kind not in BUSINESS|RETAIL|CAMPUS:
            # Yifeng and the adjoining terrace compounds are predominantly
            # walk-ups, distinct from the high-rise Xinchuan neighbourhood.
            style,n=seed%3,2 if kind in HOUSE or p.area<170 else 5+seed%2
        elif kind=='apartments' and 298<u<525 and 1950<v<2225:
            # Repeated point towers versus broad low-rise service blocks.
            # Exact storeys per address are unknown. Keep source=2 here.
            style,n=(3,28+seed%3) if 490<p.area<660 else (6,3)
        if reference:
            h=round(reference['Height'],1)
            # Suppress a false tower on a tiny canopy or in a low farm.
            # Measured tags and tagged levels never enter this branch.
            if h>=3 and not (h>23 and p.area<90 or rural and h>30 and kind not in CAMPUS):
                model=2
                if style!=7 and kind not in BUSINESS|CAMPUS|RETAIL:
                    style=seed%3 if h<=22.5 else 3
                n=max(1,min(127,round(h/FLOOR[style])))
                height=h
    cm=round((height or n*FLOOR[style])*100)
    return Parcel(name,p,box,x,z,kind,source,origin,model,style,n,cm,
                  int(reference['merged_id']) if model else None)


def paths(survey,nearby):
    # Gameplay radii include the original pedestrian, junction, river and
    # clinic clearances. Add a 4 m minimum gap to the live road edge here.
    for collection in (survey['lines'],nearby['streets']):
        for x,z,u,v,r,k in collection:
            if min(x,u)>6520 or max(x,u)<-1560 or min(z,v)>3910 or max(z,v)<-2160:
                continue
            radius=r+(4.05 if collection is nearby['streets'] else .05)
            yield (s.Point(x,z) if (x,z)==(u,v) else s.LineString([(x,z),(u,v)])),radius


def keep_out(survey,nearby):
    obstacles=[]
    for x,z,w,d,c,t,_ in survey['areas']:
        if x+w+d<-1380 or x-w-d>6400 or z-w-d>3790 or z+w+d<-2070:
            continue
        obstacles.append(s.Polygon([(x+c*i-t*j,z+t*i+c*j)
                                   for i,j in [(-w,-d),(w,-d),(w,d),(-w,d)]]))
    for x,z,w,d,*_ in survey['gardens']:
        obstacles.append(s.box(x-w-3,z-d-3,x+w+3,z+d+3))
    for rings in survey['lakes']:
        lake=s.Polygon()
        for ring in rings:
            lake=lake.symmetric_difference(s.make_valid(s.Polygon(ring)))
        obstacles.append(lake.buffer(8))
    # Keep the authored cemetery, its stairs, camera and approach open.
    obstacles.append(s.box(4318,-1454,4658,-948))
    for _,rings in nearby['existing']:
        obstacles.append(s.Polygon(rings[0],rings[1:]).buffer(2.6))
    return obstacles


def select(rows,scope,obstacles,edges,width):
    polys=np.array([row.shape for row in rows])
    index=s.STRtree(polys)
    mask=s.contains_properly(scope,polys)
    mask[index.query(obstacles,predicate='intersects')[1]]=False
    mask[index.query(edges,predicate='dwithin',distance=width)[1]]=False
    # When two detections overlap, privilege the tagged roof. Break ties
    # by feature ID so input stream order cannot change a unit address.
    def priority(k):
        r=rows[k]
        return r.source,r.origin,-r.shape.area,r.name
    for i in sorted(np.flatnonzero(mask),key=priority):
        if not mask[i]:
            continue
        row=rows[i]
        # Retain a gap for gate posts and wall trim, including from roofs
        # in neighbouring 448 m cells. Do not clip a measured footprint.
        mask[index.query(row.shape,predicate='dwithin',distance=.35)]=False
        yield row


def add_trees(roads,scope,clear,obstacles,edges,width):
    trunks=[]
    for x,z,u,v,half,lane in roads:
        if not lane:
            continue
        length=math.hypot(u-x,v-z)
        co,si=(u-x)/length,(v-z)/length
        for side in (-1,1):
            for k in range(9 if side<0 else 15,int(length)-6,21):
                r=(half+3.26)*side
                trunks.append((round((x+k*co-r*si)*8),round((z+k*si+r*co)*8)))
    if not trunks:
        return []
    pts=s.points(np.array(trunks)/8)
    target=s.STRtree(pts)
    mask=s.contains(scope,pts)
    mask[target.query(obstacles,predicate='dwithin',distance=2.5)[1]]=False
    mask[target.query(clear,predicate='dwithin',distance=2.6)[1]]=False
    # For tree trunks keep 2.6 m from the kerb. The gameplay streetSpace
    # and live prop registry do a second pass before creating colliders.
    mask[target.query(edges,predicate='dwithin',distance=np.maximum(.6,width-1.42))[1]]=False
    groups=collections.defaultdict(bytearray)
    for i in np.flatnonzero(mask):
        if not mask[i]:
            continue
        mask[target.query(pts[i],predicate='dwithin',distance=9)]=False
        a,x=divmod(trunks[i][0],EIGHTHS)
        b,z=divmod(trunks[i][1],EIGHTHS)
        groups[a,b].extend((x*EIGHTHS+z).to_bytes(3,'little'))
    return [[*k,text64(blob)] for k,blob in sorted(groups.items())]


def assign(rows,nearby):
    used=collections.defaultdict(set)
    for key,_ in nearby['existing']:
        i,j,c=key[1:].split('.')
        used[int(i),int(j)].add(int(c,36))
    for r in sorted(rows,key=lambda row:row.name):
        bucket=used[r.x//256,r.z//256]
        if len(bucket)>=256:
            raise ValueError('Local key space exhausted')
        slot=zlib.crc32(r.name.encode('ascii'))&255
        while slot in bucket:
            slot=(slot+1)&255
        bucket.add(slot)
        r.slot=slot


def encode(rows):
    bank=collections.defaultdict(bytearray)
    near=collections.Counter()
    sizes=collections.Counter()
    for r in sorted(rows,key=lambda row:(row.x,row.z,row.slot)):
        i,x=divmod(r.x,EIGHTHS)
        j,z=divmod(r.z,EIGHTHS)
        left,top,right,bottom=r.shape.bounds
        for a in range(math.floor((left-4)/TILE),math.floor((right+4)/TILE)+1):
            for b in range(math.floor((top-4)/TILE),math.floor((bottom+4)/TILE)+1):
                if (a,b)!=(i,j):
                    near[a,b]|=1<<NEAR.index((i-a,j-b))
        sizes[i,j]+=1
        n=len(r.shape.exterior.coords)-1
        k=0 if r.rect else 7 if r.shape.interiors or n>60 else n-3 if 4<=n<=8 else 6
        addr=x*EIGHTHS+z
        code=bank[i,j]
        code.extend(addr.to_bytes(3,'little'))
        code.extend((r.slot,(k<<5)|(r.source<<3)|r.variant,r.levels,r.model|(r.origin<<5)))
        if r.model:
            base=round(FLOOR[r.variant]*100)*r.levels
            residual=r.cm//10+32-(base+5)//10
            assert r.cm%10==0 and 0<=residual<64
            code.append(residual)
        elif r.source==0:
            code.extend(struct.pack('<H',r.cm))
        if not k:
            code.extend(struct.pack('<I',r.rect))
        else:
            ring_payload(code,r.shape,r.x,r.z,k)
    trees=compress(bank)
    result=[[*k,0,near[k],sizes[k],text64(bank.get(k,b''))] for k in sorted(bank.keys()|near.keys())]
    return trees,result


def run(folder,target):
    survey=read(folder/'playable.json')
    nearby=read(folder/'neighbours.json')
    zones=[s.box(*q) for q in nearby['districts']]
    scope=s.union_all(zones)
    s.prepare(scope)
    candidates=list(read_candidates(folder,scope))
    obstacles=keep_out(survey,nearby)
    edges,width=zip(*paths(survey,nearby))
    width=np.array(width)
    rows=list(select(candidates,scope,obstacles,edges,width))
    assert len(rows)==len({r.name for r in rows}) and all(r.levels<128 for r in rows)
    shade=add_trees(nearby['streets'],scope,[r.shape for r in rows],obstacles,edges,width)
    assign(rows,nearby)
    codes,tiles=encode(rows)
    for zone in zones:
        q=[r for r in rows if zone.contains(r.shape)]
        print('Area',zone.bounds,'kept',len(q),'source',dict(collections.Counter(r.source for r in q)),
              'CMAB',sum(bool(r.model) for r in q),'rectangles',sum(bool(r.rect) for r in q))
    text=('// Generated by tools/chengdu/reclaimed.py. ODbL 1.0 including modifications.\n'
          '// © OpenStreetMap contributors, Shi et al. via Overture Maps and CMAB v2.\n'
          '// See footprintCredits in footprints-data.js and tools/chengdu/footprints.md.\n'
          ' const reclaimedCodes='+json1(codes)+';\n'
          ' const reclaimedShade='+json1(shade)+';\n'
          ' const reclaimedTiles=[\n'+',\n'.join(json1(t) for t in tiles)+'\n ];\n')
    target.write_text(text,encoding='utf-8',newline='\n')
    with (folder/'audit.jsonl').open('w',encoding='utf-8') as out:
        for r in rows:
            doc={k:v for k,v in vars(r).items() if k!='shape'}
            doc['polygon']=s.geometry.mapping(r.shape)['coordinates']
            out.write(json1(doc)+'\n')
    print('Total',len(rows),'trees',sum(len(t[2])//4 for t in shade),'bytes',len(text.encode('utf-8')))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('staging',type=Path)
    parser.add_argument('output',type=Path)
    args=parser.parse_args()
    run(args.staging,args.output)
