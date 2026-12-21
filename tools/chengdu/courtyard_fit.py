"""Refit only repeat-kit houses in the author-designated base-grid yards.

Unlike streamed footprints, each of these houses already has a persistent
building ID and addressable walls and floor spaces. Fit its existing modules
towards the observed roof without changing their topology. Never use these
results to imply a surveyed wall or position.
"""
from __future__ import annotations

import argparse
import collections
import gzip
import json
import math
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import shapely as sh
from shapely.affinity import rotate
from scipy.optimize import linear_sum_assignment

C=('南苑 A 区','天悦府','华润凤凰城','复地 · 雍湖湾','绿水康城')
BC=('三利宅院','蜀郡','伏龙','新怡花园','龙腾苑')
EXCLUDED={'no','greenhouse','roof','canopy','carport','ruins','construction','bridge','tunnel'}


def raw_features(root):
    """Same WGS84 source snapshots and game projection as footprints_collect."""
    for name in ['features.ndjson.gz']:
        for line in gzip.open(root/name,'rb'):
            key,part,t,ring,holes=json.loads(line)
            if 'building' not in t or t['building'] in EXCLUDED or not ring or len(ring)<4:
                continue
            x,z=ring[0]
            if x< -2250 or x>1250 or z< -5010 or z>1980:
                continue
            polygon=sh.Polygon(ring,holes).buffer(0)
            if not 28<polygon.area<9600:
                continue
            osm=isinstance(key,int)
            id_=(('r' if key&1 else 'w')+str(key//2)+(f'-{part}' if part else '')) if osm else key
            yield id_,t,polygon,osm
    for index in (464,465):
        data=pq.read_table(root/f'east-{index}.parquet')
        sources=data.column('sources').combine_chunks()
        assert np.all(sources.value_lengths().to_numpy()==1)
        source=sources.values.field('dataset').to_numpy(zero_copy_only=False)
        box=data.column('bbox').combine_chunks()
        get=lambda k:box.field(k).to_numpy(zero_copy_only=False)
        keep=(source=='doi:10.5281/zenodo.8174931')&(get('xmin')<104.086)&(get('xmax')>104.044)
        data=data.filter(keep&(get('ymin')<30.589)&(get('ymax')>30.524))
        geom=sh.from_wkb(data.column('geometry').to_numpy())
        geom=sh.transform(geom,lambda c:np.round((c-[104.073,30.5425])*[95540,-109600],2))
        for id_,poly in zip(data.column('id').to_pylist(),geom):
            for j,part in enumerate(sh.get_parts(poly)):
                if 28<part.area<9600:
                    yield id_+(f'-{j}' if j else ''),{'building':'yes'},part.buffer(0),False


def corners(x,z,w,d,angle):
    return rotate(sh.box(x-w*.5,z-d*.5,x+w*.5,z+d*.5),-angle,origin=(x,z),use_radians=True)


def dimensions(p,rot):
    hull=p.minimum_rotated_rectangle
    v=list(hull.exterior.coords)
    edges=[]
    for i in (0,1):
        x,z=v[i]
        u,t=v[i+1]
        angle=math.atan2(z-t,u-x)
        turn=(angle-rot+math.pi*.5)%math.pi-math.pi*.5
        edges.append((turn,math.hypot(x-u,z-t)))
    edges.sort(key=lambda a:abs(a[0]))
    return hull.centroid.x,hull.centroid.y,edges[0][1],edges[1][1],rot+edges[0][0]


def houses(snapshot):
    """Exclude stores, inside stops, connecting bridges and hand-built homes."""
    return [r for r in snapshot['grid'] if r[1].startswith(C+BC) and not r[15] and
            not r[19] and r[13] in ('outer','suburb','house') and r[12]]


def modules(d0,value,urban,width):
    # Remain inside the same room grid, wall count, edge-trim and roof bands.
    n=max(1,math.floor((d0-.94)/9.15+.5))
    lo,hi=max(6.2,(n-.5)*9.15+.94+.06),(n+.5)*9.15+.94-.06
    thresholds=[10.6,13,20,21,26,34,35]
    thresholds.extend([(27.42*i-.21 if urban else 27.3*i-.3) for i in range(1,6)])
    if urban:
        thresholds.extend([31.88,63.76,95.64])
    for t in thresholds:
        if d0>t:
            lo=max(lo,t+.018)
        else:
            hi=min(hi,t-.018)
    if not lo<=d0<=hi:
        return d0
    return min(hi,max(lo,value))


def overlap(a,b):
    common=a.intersection(b).area
    return common/(a.area+b.area-common)


def reserve(snapshot,root):
    streets=[corners(x,z,w,d,math.atan2(si,co)) for x,z,w,d,co,si in snapshot['streets']]
    points=[sh.Point(x,z).buffer(r) for x,z,r in snapshot['safe']]
    guide=json.loads((root/'playable.json').read_text('utf8'))
    # The repeated interior shafts move with their parent walls. Their
    # building, shaft, floor count and number of room slots remain fixed.
    # Static entrance stops and every non-target lift stay protected.
    ids={a[0] for a in houses(snapshot)}
    moving={(x,z) for i,x,z in snapshot['lifts'] if i in ids}
    x0,z0,x1,z1=snapshot['bounds']
    for x,z,u,v,r,kind in guide['lines']:
        if kind not in ('metro','camp','service','clinic','race','access','piers'):
            continue
        if kind=='access' and r==5 and (x,z) in moving and x==u and z==v:
            continue
        if min(x,u)>x1+42 or max(x,u)<x0-42 or min(z,v)>z1+42 or max(z,v)<z0-42:
            continue
        points.append(sh.LineString([(x,z),(u,v)]).buffer(r+1.25))
    # RLE capture uses integer two-metre squares. Keep a reserve beyond the
    # mask for the edge of a wheel, steps and the movement of the camera.
    runs=np.asarray(snapshot['cells'])
    mask=np.repeat(runs%4,runs//4).reshape((z1-z0)//2,(x1-x0)//2)
    return sh.STRtree(streets),sh.STRtree(points),mask


def fit(snapshot,root):
    grid=snapshot['grid']
    targets=houses(snapshot)
    original=np.asarray([corners(*a[2:6],a[8]) for a in grid])
    prior=sh.STRtree(original)
    streets,stops,mask=reserve(snapshot,root)
    x0,z0,x1,z1=snapshot['bounds']
    data=list(raw_features(root))
    shapes=np.asarray([f[2] for f in data])
    idx=sh.STRtree(shapes)
    choices={}
    for row in targets:
        i,name,x,z,w,d,_,_,a=row[:9]
        p=original[i]
        urban=row[13]=='outer'
        # Restrict shifts to within the original plot. Exclude adjacent
        # commercial and protected uses even when the nearest roof is larger.
        reach=min(38.,math.hypot(w,d)*.77)
        for j in idx.query(p.buffer(reach)):
            tag,props,g,osm=data[j]
            if props.get('building') not in ('apartments','house','yes','residential','terrace',
                                              'detached','semidetached_house','flats','dormitory'):
                continue
            gap=p.centroid.distance(g.centroid)
            if gap>reach or not .22<g.area/p.area<3.8:
                continue
            bx,bz,bw,bd,ba=dimensions(g,a)
            if abs(ba-a)>.59 or gap>min(16+g.length/5,reach):
                continue
            area=overlap(p,g)
            shift=math.hypot(bx-x,bz-z)
            scale=abs(math.log(bw/w))+abs(math.log(bd/d))
            score=area*2.25+(.19 if osm else 0)+.72*(1-shift/reach)-.24*scale-.38*abs(ba-a)
            if score<.055:
                continue
            tw=modules(w,bw,urban,True)
            td=modules(d,bd,urban,False)
            limit=min(w*.5,d*.93,19)
            factor=min(1,limit/max(.01,shift))
            trial=[x+(bx-x)*factor,z+(bz-z)*factor,tw,td,ba]
            choices[i,j]=(score,trial,area)
    # Global one-to-one assignment. Do not use the same label for multiple
    # buildings when a combined roof spans neighbouring units.
    rows=[r[0] for r in targets]
    matrix=np.zeros((len(rows),len(data)+len(rows)))
    for (i,j),(cost,*_) in choices.items():
        matrix[rows.index(i),j]=cost
    ii,jj=linear_sum_assignment(matrix,maximize=True)
    pairs=sorted([(matrix[k,j],rows[k],j) for k,j in zip(ii,jj) if matrix[k,j]>0],reverse=True)
    result={}
    chosen=[]
    record=[]
    for _,i,j in pairs:
        name,x,z,w,d,_,_,a=grid[i][1:9]
        base=np.array([x,z,w,d,a])
        start=original[i]
        value,target,before=choices[i,j]
        id_,tags,shape,osm=data[j]
        if any(shape.intersection(old).area>.6*min(shape.area,old.area) for old in chosen):
            continue
        # Keep both its previous and its new location clear for neighbours.
        # A player in an old passage should have a route into the courtyard.
        gap=4.07 if grid[i][12]>=8 else 2.98
        nearby=prior.query(start.buffer(49))
        fixed=list(original[nearby[nearby!=i]])
        fixed.extend(v[1] for v in result.values() if start.distance(v[1])<48)
        routes=streets.geometries[streets.query(start.buffer(48))]
        reserved=stops.geometries[stops.query(start.buffer(48))]
        best=None
        # A U- or L-shaped apartment block can have its rectangle centre
        # outside the building. Test a partial movement or a one-axis fit
        # against the real polygon before accepting the change.
        for ratio in (1,.83,.62,.47,.32,.21,.105):
            for dx,dz,turns in ((1,1,1),(1,1,.3),(1,1,0),(0,1,1),(1,0,1),(0,0,1)):
                t=base+(target-base)*np.array([ratio*dx,ratio*dz,ratio,ratio,ratio*turns])
                t=np.round(t,5)
                t[:4]=np.round(t[:4],3)
                # A 0.001 m change at a trim threshold can renumber pieces.
                if t[2]==round(w,3):t[2]=w
                if t[3]==round(d,3):t[3]=d
                x2,z2,w2,d2,a2=t
                p=corners(*t)
                after=overlap(p,shape)
                if after<=before+.016 or after<.096:
                    continue
                if best and after<=best[0]:
                    continue
                left,top,right,bottom=p.bounds
                if left<x0+5 or right>x1-5 or top<z0+5 or bottom>z1-5:
                    continue
                if (np.any(sh.distance(p,routes)<gap) or np.any(sh.distance(p,reserved)<1.25) or
                    np.any(sh.distance(p,fixed)<gap)):
                    continue
                xi,zi=math.floor((left-5-x0)/2),math.floor((top-5-z0)/2)
                u,v=math.ceil((right+5-x0)/2),math.ceil((bottom+5-z0)/2)
                mz,mx=np.where(mask[zi:v,xi:u])
                if len(mx) and np.any(sh.contains_xy(p.buffer(3.8),x0+(mx+xi)*2+1,z0+(mz+zi)*2+1)):
                    continue
                best=after,t,p
        if best is None:
            continue
        after,t,p=best
        chosen.append(shape)
        # Keep storeys. No direct evidence for changing existing household
        # addresses. The fitted shell shares the old structural part count.
        result[i]=t.tolist(),p
        record.append({'i':i,'name':name,'feature':id_,'osm':bool(osm),'xzwdAngle':t.tolist(),
                       'iou_before':round(before,4),'iou_after':round(after,4),
                       'shift':round(math.hypot(x-t[0],z-t[1]),3)})
    record.sort(key=lambda e:e['i'])
    return record


def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('geo',type=Path)
    cli.add_argument('work',type=Path)
    cli.add_argument('--write',action='store_true')
    args=cli.parse_args()
    snapshot=json.loads((args.work/'baseline.json').read_text('utf-8'))
    snapshot['lifts']=json.loads((args.work/'lifts.json').read_text('utf-8'))
    result=fit(snapshot,args.geo)
    (args.work/'fit.json').write_text(json.dumps(result,ensure_ascii=False,indent=1),encoding='utf-8')
    print('Candidates',len(houses(snapshot)),'improved',len(result),'OSM',sum(e['osm'] for e in result))
    for name in C+BC:
        rows=[e for e in result if e['name'].startswith(name)]
        if rows:
            summary=np.mean([[e['iou_before'],e['iou_after'],e['shift']] for e in rows],axis=0)
            print(name,len(rows),summary.round(3))
    if args.write:
        dest=Path(__file__).resolve().parents[2]/'src/city/courtyard-data.js'
        head='// Generated via tools/chengdu/courtyard_fit.py. See tools/chengdu/footprints.md.\n'
        body=[]
        for e in result:
            old=snapshot['grid'][e['i']]
            # Require both the address and the exact old footprint before applying.
            packed=[e['i'],e['name'],round(old[2]*100),round(old[3]*100),*e['xzwdAngle'],e['feature']]
            body.append(' '+json.dumps(packed,ensure_ascii=False,separators=(',',':')))
        dest.write_text(head+'const courtyardData=[\n'+',\n'.join(body)+'\n];\n',encoding='utf-8')


if __name__=='__main__':
    main()
