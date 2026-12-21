"""Connect public paths and greenways without changing motor-vehicle elevations."""
from collections import Counter,defaultdict
from math import dist
import json

from shapely import LineString,STRtree
from grade import Network,points


def grade_at(road,s):
    for a,b in zip(road.coords,road.coords[1:]):
        d=dist(a[:2],b[:2])
        if s<=d:
            return a[2]+(b[2]-a[2])*s/d
        s-=d
    return road.coords[-1][2]


def ground_obstacles(motor,walk,lines):
    vehicle=[LineString([p[:2] for p in r.coords]) for r in motor]
    tree=STRtree(vehicle)
    controls=defaultdict(list)
    extra=defaultdict(set)
    crossings=[]
    for i,j in zip(*tree.query(lines,predicate='intersects')):
        r,other=walk[i],motor[j]
        for p in points(lines[i].intersection(vehicle[j])):
            station=lines[i].project(p)
            height=grade_at(other,vehicle[j].project(p))
            if not r.layer:
                crossings.append((i,station,height))
                extra[i].add(station)
            if not r.layer and (abs(height)<.14 or height>3.6 or height<-5.8):
                continue
            radius=min(10,other.width/2)
            extra[i].update([station,station-radius,station+radius])
            controls[i].append((station,height,radius,other.layer))
    footpairs=[]
    walking=STRtree(lines)
    for i,j in zip(*walking.query(lines,predicate='intersects')):
        if i>=j:
            continue
        if walk[i].layer==walk[j].layer and walk[i].oid not in (1547089277,1547089283):
            continue
        a,b=(i,j) if walk[i].layer>walk[j].layer else (j,i)
        if not walk[a].bridge and not walk[b].tunnel:
            continue
        for p in points(lines[i].intersection(lines[j])):
            if (p.x,p.y) in walk[i].coords and (p.x,p.y) in walk[j].coords:
                continue
            s=lines[a].project(p)
            t=lines[b].project(p)
            footpairs.append((a,b,s,t))
            extra[b].add(t)
            if walk[b].tunnel:
                controls[b].append((t,0,2,0))
            elif walk[a].layer!=walk[b].layer:
                controls[a].append((s,-2.1,2,0))
            extra[a].update((s-2,s,s+2))
    return controls,extra,crossings,footpairs


def walk_heights(motor,walk,source,directory,water):
    kinds={w['id']:w['tags']['highway'] for w in source}
    lines=[LineString(r.coords) for r in walk]
    controls,extra,crossings,footpairs=ground_obstacles(motor,walk,lines)
    net=Network()
    for i,r in enumerate(walk):
        net.lines.append(lines[i])
        net.put(r,extra[i])
    for i,h in enumerate(net.hi):
        net.hi[i]=min(h,1.7)
        net.lo[i]=min(net.lo[i],5.4)
        if len(net.edges[i])==1:
            net.base[i]=True
    for i,r in enumerate(walk):
        # A stair entry is swept as a short slope. Cycleways and normal
        # pavement use substantially gentler approaches where continuous.
        kind=kinds.get(r.oid,'pedestrian')
        limit=.45 if kind=='steps' else .17 if kind in ('footway','path') else .102
        if r.oid in (1493653647,1071185377):
            # Short cycle ramp to signalised level crossings.
            limit=.17
        if r.oid in (458883911,1505739609,1505739610,1505739617,1505739618):
            limit=.35
        _,chain=net.along[i]
        for a,b in zip(chain,chain[1:]):
            budget=dist(net.nodes[a],net.nodes[b])*limit
            for u,v in ((a,b),(b,a)):
                net.edges[u]=[(j,budget if j==v else d) for j,d in net.edges[u]]
    net.approach()
    overhead=[]
    below=[]
    for i,r in enumerate(walk):
        for s,h,radius,layer in controls[i]:
            ids={net.nearest(i,x) for x in (s-radius,s,s+radius)}
            if not r.layer:
                # A street-connected crossing belongs to the same ground
                # ramp. Match the local surface instead of cutting through it.
                if h<0:
                    for j in ids:
                        net.lo[j]=max(net.lo[j],-h if h>-2.9 else 0)
                        net.hi[j]=max(net.hi[j],5.95+h if h<=-2.9 else 0)
                else:
                    for j in ids:
                        net.hi[j]=max(net.hi[j],h)
            elif r.tunnel:
                below.append((ids,h))
                for j in ids:
                    net.lo[j]=max(net.lo[j],3.8-h)
            elif r.bridge:
                if h>4 and r.layer<=layer:
                    overhead.append((ids,h))
                else:
                    for j in ids:
                        net.hi[j]=max(net.hi[j],h+6.1)
    net.spread(net.hi,{})
    net.spread(net.lo,{})
    while True:
        changed=False
        for ids,h in overhead:
            if any(h-3.55<net.hi[j]<h+5.9 for j in ids):
                changed=True
                for j in ids:
                    net.hi[j]=max(net.hi[j],h+6.1)
        if not changed:
            break
        net.spread(net.hi,{})
    for ids,h in below:
        for j in ids:
            net.lo[j]=max(net.lo[j],3.85-h+net.hi[j])
    net.spread(net.lo,{})
    # At the feet of crossings, allow short stair-like descents where a
    # gentle ramp would continue into the traffic lane above the pavement.
    up=[-1000.]*len(net.nodes)
    down=up.copy()
    for i,s,h in crossings:
        j=net.nearest(i,s)
        y=net.hi[j]-net.lo[j]
        if -.1<y-h<.1 or y>=h+5.6 or y<=h-3.5:
            continue
        if h>3.6 and y<h:
            down[j]=max(down[j],3.65-h)
        elif h<-5.8 and y>h:
            up[j]=max(up[j],5.9+h)
        else:
            up[j]=max(up[j],h)
            down[j]=max(down[j],-h)
    for a,b,s,t in footpairs:
        i,j=net.nearest(a,s),net.nearest(b,t)
        hi=net.hi[i]-net.lo[i]
        lo=net.hi[j]-net.lo[j]
        if walk[a].layer==walk[b].layer:
            up[i]=up[j]=max(up[i],up[j],hi,lo)
        elif .085<hi-lo<3.45:
            up[i]=max(up[i],lo+3.8)
    for i,edges in enumerate(net.edges):
        net.edges[i]=[(j,dist(net.nodes[i],net.nodes[j])*.45) for j,_ in edges]
    net.spread(up,{},True)
    net.spread(down,{},True)
    y=[round(max(lo,min(-hi,a-b)),2)
       for lo,hi,a,b in zip(up,down,net.hi,net.lo)]
    uncovered=[]
    for i,r in enumerate(walk):
        source_pts=set(r.coords)
        s,chain=net.along[i]
        pts=[(*net.nodes[j],y[j]) for j in chain]
        out=[pts[0]]
        for j,p in enumerate(pts[1:-1],1):
            if p[:2] not in source_pts and p[2]==out[-1][2]==pts[j+1][2]:
                continue
            out.append(p)
        out.append(pts[-1])
        r.coords=out
        for j in (chain[0],chain[-1]):
            if len(net.edges[j])==1 and abs(y[j])>1:
                uncovered.append((r.oid,r.name,net.nodes[j],y[j],round(lines[i].length,1)))
    print('Walk ways',len(walk),'declared grade separations',sum(len(v) for v in controls.values()),
          'range',min(y),max(y),'stub ends',len(uncovered))
    print('Footbridge landings',landings(walk,motor,water))
    (directory/'walk-ends.json').write_text(json.dumps(uncovered,ensure_ascii=False),encoding='utf8')


def landings(walk,motor,water):
    """Continue incomplete bridge stairheads down to nearby clear paving."""
    from math import atan2,cos,sin
    from shapely import Point
    count=Counter(p for r in walk for p in r.coords)
    # A walkway ending on an elevated roadway already has a landing.
    for r in motor:
        for x,z,h in r.coords:
            key=(x,z,round(h,2))
            if key in count:
                count[key]+=1
    solid=motor+water
    paths=[LineString([p[:2] for p in r.coords]) for r in solid]
    tree=STRtree(paths)
    added=0
    stairs=[LineString([p[:2] for p in r.coords]) for r in walk]
    connected=STRtree(stairs)
    arrivals=[]
    for index,r in enumerate(walk):
        for start in (False,True):
            pts=r.coords
            if start:
                pts.reverse()
            x,z,h=p=pts[-1]
            if count[p]==1 and abs(h)>.16:
                prior=pts[-2]
                angle=atan2(z-prior[1],x-prior[0])
                run=max(4,abs(h)/.31)
                origin=Point(x,z)
                nearby=tree.query(origin,predicate='dwithin',distance=run+55)
                obstacles=[]
                for j in nearby:
                    m=solid[j]
                    # Underground pedestrian entrances can emerge into
                    # plazas but must not rise under the traffic lanes.
                    if j<len(motor):
                        y=grade_at(m,paths[j].project(origin))
                        if abs(y)>4 and h*y<=0:
                            continue
                    obstacles.append((paths[j],m.width/2+r.width/2+.65,j))
                avoid=[stairs[j] for j in connected.query(origin,predicate='dwithin',distance=run+34) if j!=index]
                avoid.extend(l for l in arrivals if origin.distance(l)<run+34)
                best=None
                for n in (0,1,-1,2,-2,3,-3,4,-4,5,-5):
                    a=angle+n*.465
                    dx,dz=cos(a),sin(a)
                    for extra in (0,7,16,29):
                        length=run+extra
                        cx=x+dx*extra
                        cz=z+dz*extra
                        end=(round(x+dx*length,1),round(z+dz*length,1),0.)
                        path=LineString([(cx,cz),end[:2]])
                        value=abs(n)*1.8+extra*.55
                        full=LineString([(x,z),end[:2]])
                        if full.crosses(stairs[index]):
                            continue
                        value+=95*sum(full.intersects(l) for l in avoid)
                        lead=LineString([(x,z),(cx,cz)]) if extra else None
                        for l,w,j in obstacles:
                            if j<len(motor) and lead and l.intersects(lead):
                                for pt in points(lead.intersection(l)):
                                    y=grade_at(motor[j],l.project(pt))
                                    if .12<abs(h-y)<(3.5 if h<y else 5.6):
                                        value+=500
                            if l.intersects(path):
                                value+=350
                            if l.distance(path)<w:
                                value+=40+w-l.distance(path)
                            if l.distance(Point(end[:2]))<w:
                                value+=80
                        if not best or value<best[0]:
                            best=(value,end,(round(cx,1),round(cz,1),h) if extra else None)
                        if not value:
                            break
                    if best and not best[0]:
                        break
                if not best:
                    raise ValueError(f'No safe landing at {p}')
                if best[2]:
                    pts.append(best[2])
                arrivals.append(LineString([(x,z),best[1][:2]]))
                pts.append(best[1])
                added+=1
            if start:
                pts.reverse()
    return added
