"""Inspect the final decoded centre lines, including generated points and paths."""
from argparse import ArgumentParser
from collections import Counter
from pathlib import Path
import json
import numpy as np
import shapely as geo


def crossings(roads):
    """Count each pair of ways once per location, including untagged ramps."""
    segments=[]
    owners=[]
    for i,r in enumerate(roads):
        pts=r['pts']
        segments.extend(zip(pts,pts[1:]))
        owners.extend([i]*(len(pts)-1))
    owner=np.asarray(owners)
    xyz=np.asarray(segments,dtype=float)
    lines=geo.linestrings(xyz[:,:,:2])
    if (geo.length(lines)<.05).any():
        raise ValueError('Zero-length centre line')
    a,b=geo.STRtree(lines).query(lines,predicate='intersects')
    # Two consecutive segments in the same way meet at their common end.
    take=(a<b)&((owner[a]!=owner[b])|(b-a>1))
    a,b=a[take],b[take]
    geom=geo.intersection(lines[a],lines[b])
    # A shared edge is checked at both ends, plus the midpoint.
    overlaps=geo.get_type_id(geom)==1
    start=geom.copy()
    start[overlaps]=geo.get_point(geom[overlaps],0)
    points=np.concatenate([start,geo.get_point(geom[overlaps],-1),
                           geo.line_interpolate_point(geom[overlaps],.5,normalized=True)])
    a,b=(np.concatenate([i,i[overlaps],i[overlaps]]) for i in (a,b))
    def height(i):
        t=geo.line_locate_point(lines[i],points,normalized=True)
        return xyz[i,0,2]+t*(xyz[i,1,2]-xyz[i,0,2])
    left,right=height(a),height(b)
    if not np.isfinite(left+right).all():
        raise ValueError('Invalid crossing height')
    seen=set()
    for k in np.flatnonzero(abs(left-right)>.12):
        i,j=int(owner[a[k]]),int(owner[b[k]])
        x,z=round(points[k].x,2),round(points[k].y,2)
        key=i,j,x,z
        if key in seen:
            continue
        seen.add(key)
        yield (*key,float(left[k]),float(right[k]))


def report(roads):
    counts=Counter()
    issues=[]
    for i,j,x,z,h,k in crossings(roads):
        ped=roads[i]['kind']=='pedestrian'
        other=roads[j]['kind']=='pedestrian'
        underneath=ped if h<k else other
        minimum=3.3 if underneath else 5.5
        category='walk' if ped and other else 'mixed' if ped or other else 'motor'
        counts[category]+=1
        if abs(h-k)<minimum:
            issues.append(dict(pair=[i,j],category=category,x=x,z=z,
                               heights=[round(h,3),round(k,3)],gap=round(abs(h-k),3)))
    return dict(separated=dict(counts),shortfalls=issues)


if __name__=='__main__':
    parser=ArgumentParser(description=__doc__)
    parser.add_argument('database',type=Path,help='JSON created with extract.mjs')
    args=parser.parse_args()
    roads=json.loads(args.database.read_text(encoding='utf8'))['roads']
    stats=report(roads)
    print(json.dumps(stats,indent=2))
    if stats['shortfalls']:
        raise SystemExit(1)
