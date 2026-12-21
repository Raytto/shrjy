"""Build continuous vertical profiles from relative layers, not survey heights."""
from collections import defaultdict
from bisect import bisect_left
from heapq import heappop, heappush, heapify
import json
from math import dist, ceil

from shapely import LineString, STRtree

# The game already contains these three bridge heads. The western and
# eastern pairs replace one broad legacy carriageway with two single decks.
JOINS = {300219753:(0,-2120,7.88),313183465:(0,-2120,7.88),
         37403624:(0,1080,8.10),313183431:(0,1080,8.10),
         170435835:(1,-4880,8.25),229622976:(1,-4880,8.25)}

# Where two actual bridges share the same relative layer tag, compare
# adjacent ways and maintain the continuity of their respective ramps.
UPPER = {92408255,572761599,313183476,890791701,655376484,37629420,
         1231036922,1547089283,1122240376,952043634,836142223,836142224}
LOW_DECK = {1272150786,838389467,1489693776,938329518,1547089277}


def points(g):
    if g.geom_type == 'Point':
        yield g
    elif hasattr(g,'geoms'):
        for a in g.geoms:
            yield from points(a)


def find_crossings(roads, curves):
    query=STRtree(curves)
    for a,b in zip(*query.query(curves,predicate='intersects')):
        if a>=b:
            continue
        r,s=roads[a],roads[b]
        if not (r.layer or s.layer):
            continue
        for p in points(curves[a].intersection(curves[b])):
            q=(p.x,p.y)
            if q in r.coords and q in s.coords:
                continue
            if r.layer==s.layer and r.oid not in UPPER and s.oid not in UPPER and r.kind!=9 and s.kind!=9:
                raise ValueError(f'Unresolved crossing: {r.oid} {s.oid} at {q}')
            def rank(road):
                return road.layer,road.oid in UPPER,road.kind!=9,road.oid not in LOW_DECK
            high,low=(a,b) if rank(r)>rank(s) else (b,a)
            yield int(high),int(low),p


def seam_height(road, x,z):
    join=JOINS.get(road.oid)
    if not join:
        return 0
    axis,pos,height=join
    offset=max(0,abs((x,z)[axis]-pos)-49)
    t=max(0,1-offset/193)
    return height*t*t*(3-2*t)


def nominal(road):
    """Signed deck height. Use more space over trunk routes and deep bores."""
    if road.tunnel:
        return -7.60*abs(road.layer)
    if not road.bridge:
        return 0
    if road.oid in UPPER and road.oid in (313183476,655376484,37629420):
        return 13.8
    if road.oid in (675418803,872162522,833446453,833456661):
        return 1.6
    # Yingmenkou has a separate fifth-storey connector over the two
    # old approaches and the modern Second Ring through decks.
    if road.oid in (611517565,691614423):
        return 28.
    if road.oid in (666038045,666038050,919971691):
        return 21.4
    if road.oid in LOW_DECK:
        return .65
    if road.kind==9:
        return 6.35*road.layer
    if road.name=='二环高架路':
        return (0,8.6,15.2,21.8,28.0)[min(road.layer,4)]
    if '快速公交' in road.name:
        if '成温立交' in road.name:
            return 32.
        return min(28,6.5*road.layer)
    if road.oid in (224498677,224498682):
        return 8.6
    if road.name=='人南立交':
        return 7.2*road.layer
    if road.name in ('天府立交','天府大道北段'):
        return 7.65*road.layer
    if road.kind==0 and not road.link:
        return 7.9*road.layer
    if road.kind>=5:
        return 3.2*road.layer
    return 7.2*road.layer


def grade(r):
    if r.oid in (458883911,1505739609,1505739610,1505739617,1505739618):
        return .36
    if r.link:
        return .084
    if r.kind>=5:
        return .083
    if r.tunnel:
        return .064
    if r.kind<=1:
        return .061
    return .067


class Network:
    def __init__(self):
        self.shared={}
        self.nodes=[]
        self.edges=[]
        self.hi=[]
        self.lo=[]
        self.base=[]
        self.along=[]
        self.pins={}
        self.joins={}
        self.lines=[]
        self.ties=defaultdict(list)

    def add(self,p,share):
        if share and p in self.shared:
            return self.shared[p]
        idx=len(self.nodes)
        self.nodes.append(p)
        self.hi.append(0.)
        self.lo.append(0.)
        self.edges.append([])
        self.base.append(False)
        if share:
            self.shared[p]=idx
        return idx

    def put(self,r,extra):
        """Insert independent samples at overpasses and across long ramps.

        Only the original shared nodes have a common grade. Two samples at
        the same plan coordinate on different decks stay independent.
        """
        coords=r.coords
        stations=[0]
        for a,b in zip(coords,coords[1:]):
            stations.append(stations[-1]+dist(a,b))
        knots=[(s,p,True) for s,p in zip(stations,coords)]
        level=nominal(r)
        special=JOINS.get(r.oid)
        linkgrade=grade(r)
        for j,(a,b) in enumerate(zip(coords,coords[1:])):
            d=stations[j+1]-stations[j]
            def insert(k):
                if not .22<k<d-.22:
                    return
                p=(round(a[0]+k*(b[0]-a[0])/d,1),round(a[1]+k*(b[1]-a[1])/d,1))
                knots.append((stations[j]+k,p,False))
            if special:
                axis,pos,_=special
                if b[axis]!=a[axis]:
                    for step in (-242,-49,-25,0,25,49,242):
                        insert((pos+step-a[axis])*d/(b[axis]-a[axis]))
            n=ceil(d/(12 if level or special or r.link else 26))
            for k in range(1,n):
                insert(k*d/n)
        for s in extra:
            if not .22<s<stations[-1]-.22:
                continue
            p=self.lines[-1].interpolate(s)
            knots.append((s,(round(p.x,1),round(p.y,1)),False))
        source=stations
        chain=[]
        stations=[]
        for s,p,share in sorted(knots,key=lambda a:a[0]):
            if not share:
                k=bisect_left(source,s)
                if min(s-source[k-1],source[k]-s)<.65 or s-stations[-1]<.65:
                    continue
            index=self.add(p,share)
            target=seam_height(r,*p) if special else level
            if r.oid in (693890118,871604773):
                # Separate BRT chord above the Chengwen interchange.
                dz=abs(p[1]+14272)
                target=8.6+23.4*min(1,max(0,(465-dz)/387))
            if special:
                self.joins[index]=target
            self.hi[index]=max(self.hi[index],target)
            self.lo[index]=max(self.lo[index],-target)
            if special and abs(p[special[0]]-special[1])<=49:
                self.pins[index]=target
            if target==0:
                self.base[index]=True
            chain.append(index)
            stations.append(s)
        for a,b in zip(chain,chain[1:]):
            cost=dist(self.nodes[a],self.nodes[b])*linkgrade
            self.edges[a].append((b,cost))
            self.edges[b].append((a,cost))
        self.along.append((stations,chain))

    def nearest(self,road,station):
        stations,chain=self.along[road]
        i=bisect_left(stations,station)
        if i and (i==len(chain) or abs(stations[i-1]-station)<abs(stations[i]-station)):
            i-=1
        return chain[i]

    def approach(self):
        # One multi-source distance field measured in metres of allowed
        # rise to the nearest ground segment, shared across all forks.
        budget=[99.]*len(self.nodes)
        heap=[]
        for i,flat in enumerate(self.base):
            if not flat:
                continue
            budget[i]=0.
            for j,c in self.edges[i]:
                if not self.base[j] and c<budget[j]:
                    budget[j]=c
                    heappush(heap,(c,j))
        while heap:
            d,i=heappop(heap)
            if d>budget[i]:
                continue
            for j,c in self.edges[i]:
                if d+c<budget[j]:
                    budget[j]=d+c
                    heappush(heap,(d+c,j))
        for i in range(len(self.nodes)):
            self.hi[i]=min(self.hi[i],budget[i]*.88)
            self.lo[i]=min(self.lo[i],budget[i]*.88)
        for i,h in self.joins.items():
            self.hi[i]=max(self.hi[i],h)

    def spread(self,y,links,signed=False):
        # A max envelope enforces grade limits on all adjoining ways. A
        # directed crossing propagates the lower deck + required clearance
        # only to the upper deck. Positive and negative systems are separate.
        heap=[(-v,i) for i,v in enumerate(y) if v or signed]
        heapify(heap)
        for src,items in links.items():
            for dst,clear in items:
                if y[dst]<y[src]+clear:
                    y[dst]=y[src]+clear
                    heappush(heap,(-y[dst],dst))
        while heap:
            d,i=heappop(heap)
            if -d<y[i]:
                continue
            for j,c in self.edges[i]+self.ties.get(i,[]):
                t=-d-c
                if t>y[j]+1e-6:
                    y[j]=t
                    heappush(heap,(-t,j))
            for j,h in links.get(i,()):
                t=-d+h
                if t>y[j]+1e-6:
                    if t>55:
                        raise ValueError(f'Infeasible grade at {self.nodes[i]} {self.nodes[j]} {t}')
                    y[j]=t
                    heappush(heap,(-t,j))


    def finish(self,up,down):
        """Ease grade discontinuities, retaining the fixed deck tie-ins.

        Solve the weighted 1-D smoothing operator simultaneously along
        every adjacent way. Edge conductance is 1 / distance so that an
        inserted point on a straight slope does not introduce a kink.
        Final monotone projection makes every grade and crossing auditable.
        """
        import numpy as np
        y0=np.array(self.hi)-np.array(self.lo)
        y=y0.copy()
        active={i for i,h in enumerate(y) if h}
        # Preserve flat streets. The initial grade envelope has already
        # spread the approach as far as needed along neighboring ways.
        nodes=np.array(sorted(active.difference(self.pins)),dtype=int)
        target=[];source=[];weights=[]
        center=np.zeros(len(nodes))
        for row,i in enumerate(nodes):
            for j,_ in self.edges[i]:
                d=dist(self.nodes[i],self.nodes[j])
                source.append(j)
                target.append(row)
                weights.append(1/d)
                center[row]+=d*.5
        target=np.array(target)
        source=np.array(source)
        weights=np.array(weights)
        center/=14**2
        div=np.bincount(target,weights,minlength=len(nodes))+center
        base=y0[nodes]*center
        for _ in range(100):
            avg=(np.bincount(target,weights*y[source],minlength=len(nodes))+base)/div
            y[nodes]+=(avg-y[nodes])*.82
        # Restore the exact clearance after smoothing. The graph uses
        # upper and lower envelopes to avoid moving an unaffected street
        # above or below the ground plane when the deck needs adjustment.
        upper=y.tolist()
        lower=(-y).tolist()
        all_up=defaultdict(list)
        all_down=defaultdict(list)
        for a,items in up.items():
            for b,h in items:
                all_up[a].append((b,h-.55))
                all_down[b].append((a,h-.55))
        for a,items in down.items():
            for b,h in items:
                all_up[b].append((a,h-.55))
                all_down[a].append((b,h-.55))
        self.spread(upper,all_up,signed=True)
        self.spread(lower,all_down,signed=True)
        combined=[min(a,max(-b,0)) for a,b in zip(upper,lower)]
        for i,h in self.pins.items():
            combined[i]=h
        for a,items in up.items():
            for b,h in items:
                combined[b]=max(combined[b],combined[a]+h-.55)
        for a,items in down.items():
            for b,h in items:
                combined[b]=min(combined[b],combined[a]-h+.55)
        upper=combined
        lower=[-h for h in upper]
        self.spread(upper,all_up,signed=True)
        self.spread(lower,all_down,signed=True)
        return [round((a-b)*100)/200 for a,b in zip(upper,lower)]


def make_knots(roads,curves):
    extra=defaultdict(set)
    crossings=[]
    for a,b,p in find_crossings(roads,curves):
        sa=curves[a].project(p)
        sb=curves[b].project(p)
        for i,s,w in ((a,sa,roads[b].width),(b,sb,roads[a].width)):
            side=min(12,.5*w+1)
            extra[i].update((s-side,s,s+side))
        crossings.append((a,b,sa,sb))
    return extra,crossings


def shared_tapers(roads,curves,extra):
    """Keep the overlapping part of a diverge at a common height.

    A motorway link leaving an elevated lane often has its own layer
    immediately after the fork. Its ribbon is still part of the main deck
    for the first tens of metres. Pair elevations only until the two
    cross sections no longer overlap.
    """
    head=defaultdict(list)
    forks={p for r in roads if r.link or '快速公交' in r.name or r.oid in (458737381,133486770)
           for p in (r.coords[0],r.coords[-1])}
    for i,r in enumerate(roads):
        station=0
        for m,p in enumerate(r.coords):
            if m:
                station+=dist(p,r.coords[m-1])
            if p not in forks:
                continue
            if m:
                head[p].append((i,station,-1))
            if m<len(r.coords)-1:
                head[p].append((i,station,1))
    ties=[]
    for ends in head.values():
        for k,(a,sa,da) in enumerate(ends):
            ra=roads[a]
            for b,sb,db in ends[k+1:]:
                rb=roads[b]
                if (a==b or not (ra.link or rb.link or '快速公交' in ra.name
                                 or '快速公交' in rb.name or ra.oid==458737381
                                 or rb.oid==458737381)):
                    continue
                if not (ra.layer or rb.layer or ra.oid in JOINS or rb.oid in JOINS
                        or (ra.link!=rb.link and max(ra.kind,rb.kind)<=2)):
                    continue
                if ra.layer*rb.layer<0:
                    continue
                w=(ra.width+rb.width)/2
                for delta in range(4,69 if (ra.oid in JOINS or rb.oid in JOINS)
                                       else 17 if (ra.oid==458737381 or rb.oid==458737381)
                                       else 81,4):
                    x,y=sa+delta*da,sb+delta*db
                    if not (0<x<curves[a].length and 0<y<curves[b].length):
                        break
                    d=curves[a].interpolate(x).distance(curves[b].interpolate(y))
                    if d>w+.45 or d>delta*(1.1 if delta<=12 else .7):
                        break
                    extra[a].add(x)
                    extra[b].add(y)
                    ties.append((a,b,x,y))
    return ties


def clearance_for_paths(roads,curves,paths,rivers,extra):
    """Assign non-traffic clearances below road bridges over paths and water."""
    trees=STRtree(curves)
    requirements=[]
    for group,watery in ((paths,False),(rivers,True)):
        if not group:
            continue
        edges=[LineString([p[:2] for p in r.coords]) for r in group]
        for i,j in zip(*trees.query(edges,predicate='intersects')):
            r=roads[j]
            path=group[i]
            if not r.layer or (watery and r.layer<0) or (not watery and path.layer):
                continue
            for p in points(edges[i].intersection(curves[j])):
                if (p.x,p.y) in path.coords and (p.x,p.y) in r.coords:
                    continue
                s=curves[j].project(p)
                if watery:
                    width=min(path.coords,key=lambda a:dist(a[:2],(p.x,p.y)))[2]
                    target=min(5.2,1.05+width*.038)
                    margin=min(35,width*.23)
                else:
                    target=4.75 if r.bridge else 6.4
                    margin=path.width*.55
                for station in (s-margin,s,s+margin):
                    extra[j].add(station)
                    requirements.append((j,station,target))
    return requirements


def align_heights(roads,water,directory,paths,anchors=None):
    curves=[LineString(r.coords) for r in roads]
    extra,crossings=make_knots(roads,curves)
    ties=shared_tapers(roads,curves,extra)
    support=clearance_for_paths(roads,curves,paths,water,extra)
    network=Network()
    for i,r in enumerate(roads):
        network.lines.append(curves[i])
        network.put(r,extra[i])
    for a,b,x,y in ties:
        i,j=network.nearest(a,x),network.nearest(b,y)
        network.ties[i].append((j,.045))
        network.ties[j].append((i,.045))
    network.approach()
    if anchors:
        for point,height in anchors.items():
            i=network.shared.get(point)
            if i is not None:
                network.hi[i]=max(0.,height)
                network.lo[i]=max(0.,-height)
                network.pins[i]=height
    for j,s,target in support:
        node=network.nearest(j,s)
        profile=network.hi if roads[j].layer>0 else network.lo
        profile[node]=max(profile[node],target)
    up=defaultdict(list)
    down=defaultdict(list)
    for a,b,sa,sb in crossings:
        clearance=7.05 if roads[b].kind<5 else 6.5
        for i in {network.nearest(a,sa+v) for v in (-min(12,.5*roads[b].width+1),0,min(12,.5*roads[b].width+1))}:
            for j in {network.nearest(b,sb+v) for v in (-min(12,.5*roads[a].width+1),0,min(12,.5*roads[a].width+1))}:
                if roads[b].tunnel:
                    down[i].append((j,clearance))
                else:
                    up[j].append((i,clearance))
    network.spread(network.hi,up)
    network.spread(network.lo,down)
    y=network.finish(up,down)
    print('nodes',len(y),'range',min(y),max(y))
    bad=[]
    for a,b,sa,sb in crossings:
        high,low=network.nearest(a,sa),network.nearest(b,sb)
        if y[high]-y[low]<5.7:
            bad.append((roads[a].oid,roads[b].oid,network.nodes[high],y[high],y[low]))
    print('crossings',len(crossings),'shortfall',len(bad))
    (directory/'clearance.json').write_text(json.dumps(bad),encoding='utf8')
    for node,h in network.pins.items():
        if abs(y[node]-h)>.05 and any(abs(network.nodes[node][axis]-pos)<=20 for axis,pos,height in JOINS.values()):
            print('seam',network.nodes[node],y[node],h)
    for r,(stations,chain) in zip(roads,network.along):
        original=set(r.coords)
        data=[(*network.nodes[i],y[i]) for i in chain]
        cuts=[i for i,p in enumerate(data) if p[:2] in original or
              (r.oid in JOINS and abs(p[JOINS[r.oid][0]]-JOINS[r.oid][1])<=26)]
        keep={*cuts}
        pending=list(zip(cuts,cuts[1:]))
        while pending:
            a,b=pending.pop()
            if b-a<2:
                continue
            slope=(data[b][2]-data[a][2])/(stations[b]-stations[a])
            err,i=max((abs(data[j][2]-data[a][2]-slope*(stations[j]-stations[a])),j)
                      for j in range(a+1,b))
            if err>.036:
                keep.add(i)
                pending.extend(((a,i),(i,b)))
        r.coords=[data[i] for i in sorted(keep)]
