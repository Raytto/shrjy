"""Append the suburban network without renumbering the original CDR1 stream."""
from argparse import ArgumentParser
from math import dist
from pathlib import Path
import base64
import gzip
import hashlib
import json

from shapely import LineString

from make import encode, summary
from roads import KINDS, WATER, build_roads, build_water, project, snapped
from south_layout import (Addition, avenue, park_tie, mountain_access, southern_port,
                          boundary_turns, bypass, trim_network, zizhou, fit_approaches)


def read(path):
    text=path.read_bytes()
    return json.loads(gzip.decompress(text) if path.suffix=='.gz' else text)


def seed_survey(directory):
    old=read(directory/'old.json')
    zone=Addition(old)
    source=read(directory/'pbf'/'roads.json.gz')
    main=[]
    for w in source:
        t=w['tags']
        typ=t.get('highway','').removesuffix('_link')
        if typ not in KINDS[:5]:
            if typ not in ('unclassified','residential','living_street','service') or not t.get('name'):
                continue
            x,z=project(w['geometry'][0])
            if abs(x)>5500 and not (x>0 and z<4800):
                continue
        main.append(w)
    rows=build_roads(main,[],[],[],zone)
    clean=[]
    pins={}
    for r in rows:
        if avenue(r):
            r.width=15.2
            r.lanes=4
            r.kind=1
            # Level 3 on several surface mainlines represents their priority,
            # not a 21 m viaduct. Preserve the explicitly tagged bridges.
            if r.layer==3:
                r.layer=0 if r.oid not in (825468315,825468314) else 1
                r.bridge=bool(r.layer)
        for i in (0,-1):
            match=zone.match(r.coords[i],r)
            if match:
                r.coords[i]=match[:2]
                pins[match[:2]]=match[2]
        r.coords=snapped(r.coords)
        if len(r.coords)>1 and LineString(r.coords).length>1:
            clean.append(r)
    # Bring the short south U-turn on Shuzhou 8 m towards the underpass
    # centre so its retaining wall and the curved ramp have enough headroom.
    meet={p:(p[0],round(p[1]-8,1)) for w in clean if w.oid==948705562 for p in w.coords}
    for w in clean:
        w.coords=[meet.get(p,p) for p in w.coords]
        # Two co-located OSM vertices on Shuzhou are inside an explicitly
        # mapped bore. Do not treat them as turns to the surface roads.
        if w.oid in (840591294,840591295):
            w.coords=[p for p in w.coords if p not in ((86.,14582.5),(88.2,14567.3))]
        if w.oid in (816305383,816305399):
            w.layer=1
            w.bridge=True
    park_tie(clean)
    mountain_access(clean)
    southern_port(clean)
    bypass(clean)
    zizhou(clean)
    boundary_turns(clean)
    for r in clean:
        for x,z in (r.coords[0],r.coords[-1]):
            if (x==1080 and r.name=='梓州大道') or (z==1880 and x in (-557.3,-540.9,-521.4,-505.0)):
                pins[x,z]=0.
    trim_network(clean,pins)
    streams=read(directory/'pbf'/'flow.json.gz')
    rivers=build_water(streams,zone)
    for river in rivers:
        if river.name=='锦江' and river.coords[0][1]==1880:
            river.coords[0]=(-835.8,1880.)
            river.coords=[(*p,96 if i==0 else river.width) for i,p in enumerate(river.coords)]
            continue
        if river.name=='锦江' and river.coords[-1][1]>=18000:
            river.coords.extend([(-9740.,18230.),(-9795.,18434.),(-9830.,18880.)])
        river.coords=[(*p,river.width) for p in river.coords]
    print('survey',len(clean),'rivers',len(rivers),'tie-ins',len(pins))
    return clean, rivers, pins


def preview(directory,roads,water,filename='new-preview'):
    data={}
    for key,rows in [('roads',roads),('rivers',water)]:
        data[key]=[dict(id=40000+i if key=='roads' else 60000+i,oid=r.oid if key=='roads' else 0,
                        name=r.name,kind=KINDS[r.kind] if key=='roads' else WATER[r.kind],
                        width=r.width,oneway=getattr(r,'oneway',False),lanes=getattr(r,'lanes',0),
                        link=getattr(r,'link',False),layer=getattr(r,'layer',0),
                        pts=[(*p,0) if len(p)==2 else p for p in r.coords]) for i,r in enumerate(rows)]
    (directory/(filename+'.json')).write_text(json.dumps(data,separators=(',',':'),ensure_ascii=False),encoding='utf8')


if __name__=='__main__':
    p=ArgumentParser(description=__doc__)
    p.add_argument('directory',type=Path)
    p.add_argument('--out',type=Path)
    args=p.parse_args()
    root=args.directory
    roads, water, pins=seed_survey(root)
    preview(root,roads,water)
    if args.out:
        from grade import align_heights
        from lateral import optimize
        from audit import report
        align_heights(roads,water,root,[],pins)
        # Retain the exact seam planes, including the -1.3 km Zizhou cut.
        # Smoothing either side of a ramp can otherwise move its tip.
        for road in roads:
            road.coords=[(x,z,pins.get((x,z),y)) for x,z,y in road.coords]
        optimize(roads,pins)
        fit_approaches(roads)
        for road in roads:
            for x,z,y in road.coords:
                assert (x,z) not in pins or abs(pins[x,z]-y)<.003,(road.oid,x,z,y)
            for a,b in zip(road.coords,road.coords[1:]):
                assert abs(a[2]-b[2])<=.1*dist(a[:2],b[:2]),(road.oid,a,b)
        preview(root,roads,water,'height-preview')
        counts=summary(roads,water)
        check=report(read(root/'height-preview.json')['roads'])
        print(counts['all'],counts['link'],counts['water'],check)
        assert not check['shortfalls']
        data=encode(roads,water)
        zipped=gzip.compress(data,compresslevel=9,mtime=0)
        blob=base64.b64encode(zipped).decode('ascii')
        source=("// Generated by tools/chengdu/expand.py. Database © OpenStreetMap contributors. "
                "ODbL 1.0, openstreetmap.org/copyright.\nconst extension='"+blob+"';\n")
        args.out.write_text(source,encoding='utf8',newline='\n')
        print('CDR1 packed bytes',len(zipped),'sha256',hashlib.sha256(data).hexdigest())
