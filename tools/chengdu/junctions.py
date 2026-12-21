"""Local cross sections and interchange tie-ins for the December 2026 extract."""
from collections import defaultdict
from math import dist
from statistics import median

from shapely import Point,LineString,STRtree
from roads import project,snapped


def insert_joint(road,point):
    """Share the exact same node at a modeled BRT transition."""
    line=LineString(road.coords)
    q=Point(point)
    offset=line.project(q)
    if q.distance(line)>18:
        raise ValueError(f'Review merge into {road.oid}')
    p=snapped(line.interpolate(offset).coords)[0]
    d=0
    for i,(a,b) in enumerate(zip(road.coords,road.coords[1:])):
        d+=dist(a,b)
        if d>=offset:
            if dist(p,a)<.5:
                return a
            if dist(p,b)<.5:
                return b
            road.coords.insert(i+1,p)
            return p
    return road.coords[-1]


def bus_bridges(roads):
    # The normal Second Ring already includes the central BRT lanes. Keep
    # only independent flyovers, and join them where they leave the median.
    duplicate={890791695,655376613,771843608,958186321,824892398,824892397}
    roads[:]=[r for r in roads if r.oid not in duplicate]
    by={r.oid:r for r in roads}
    # At Shuangqiaozi the bus flyover loops to the southeast instead of
    # running on the upper through deck. Pin both ends to the through route.
    for oid,index,main in ((612804135,0,655376632),(655376609,-1,669637580)):
        r=by[oid]
        r.coords[index]=insert_joint(by[main],r.coords[index])
    # At Shanbanqiao only the eastern branch needs its own ramp.
    spur=by[771843607]
    spur.coords=[insert_joint(by[824892395],(3876,-13478)),
                 *spur.coords[:-1],(3721,-13435),(3687,-13421),
                 insert_joint(by[771843611],(3652,-13401))]
    # Chengwen: keep the separate bidirectional upper bridge. The raw map
    # stops both approaches in midair. Extend each to the BRT lane using
    # the arc of the ring as the guide for a continuous climb.
    south=by[693890118]
    south.coords=[insert_joint(by[693890116],(-5148,-13805)),
                  (-5144,-13848),(-5141.7,-13930),*south.coords]
    north=by[871604773]
    north.coords.extend([(-5152.6,-14458),(-5151.6,-14508),
                         (-5145,-14553),(-5130,-14605),
                         (-5114.8,-14654),(-5094,-14700),
                         insert_joint(by[937284385],(-5083,-14761))])
    for oid in (693890118,871604773,871604774,654841636,669638761):
        by[oid].name='成温立交 · 快速公交专用道'


def fit_pairs(roads):
    # OSM lane counts are often missing. Cap widths on divided streets
    # at the measured separation from the opposite carriageway. Parallel
    # slip lanes on the same side are not counted as an opposite deck.
    by=defaultdict(list)
    for r in roads:
        if r.oneway and r.name and not r.link and r.kind<=5:
            by[(r.name,r.kind,r.tunnel)].append(r)
    for key,group in by.items():
        if len(group)<2:
            continue
        lines=[LineString(r.coords) for r in group]
        tree=STRtree(lines)
        for i,r in enumerate(group):
            if lines[i].length<13:
                continue
            gaps=[]
            for t in (.22,.5,.78):
                s=lines[i].length*t
                p=lines[i].interpolate(s)
                q=lines[i].interpolate(s+2)
                gap=99.
                for j in tree.query(p,predicate='dwithin',distance=22):
                    if i==j:
                        continue
                    l=lines[j]
                    s2=l.project(p)
                    if s2<1 or s2>l.length-1:
                        continue
                    a=l.interpolate(s2-1)
                    b=l.interpolate(s2+1)
                    if (q.x-p.x)*(b.x-a.x)+(q.y-p.y)*(b.y-a.y)>-3.4:
                        continue
                    gap=min(gap,l.distance(p))
                if gap<99:
                    gaps.append(gap)
            if not gaps:
                continue
            gap=median(gaps)
            if gap>=r.width+.18:
                continue
            lower=3.15*r.lanes if r.kind<2 else 2.85*r.lanes
            if r.name=='二环高架路':
                lower=10.7
            r.width=round(max(lower,min(gap-.14,r.width))*20)/20


def name_ramps(roads,nodes):
    # Signage aid for ramps without an individual OSM name. Use a node
    # cluster only as a label, never for moving the mapped road geometry.
    groups=defaultdict(list)
    for p in nodes:
        name=p['tags'].get('name','')
        if (p['type']=='node' and name.endswith('立交')
                and p['tags'].get('highway')!='bus_stop'):
            groups[name].append(project(p))
    hubs={n:tuple(sum(c[i] for c in coords)/len(coords) for i in (0,1))
          for n,coords in groups.items()}
    hubs.update({'营门口立交':(-3500,-16342),'永丰立交':(-2515,-9250),
                 '天府立交':(-753,-6350),'濯锦立交':(-260,-2820)})
    for r in roads:
        if r.name or not r.link or r.kind>2:
            continue
        m=LineString(r.coords).interpolate(.5,normalized=True)
        d,n=min((dist((m.x,m.y),p),n) for n,p in hubs.items())
        if d<350:
            r.name=n


def clear_merges(roads):
    for r in roads:
        if r.oid==1231036869:
            # A turning pocket in front of the two Hu'an South Road
            # portals shares a stray OSM node with a tunnel 7 m below.
            r.coords=[(x+1.1,z) if z==-5114.4 else (x,z) for x,z in r.coords]
        if r.oid in (441574380,221951480):
            # Open the central gap for the two south-Renmin ramps. Taper
            # at both ends, preserving the real merge and split vertices.
            side=-1 if r.oid==441574380 else 1
            line=LineString(r.coords)
            for x in (-1590,-1560,-1535,-1480,-1420,-1350,-1260,-1215,-1160):
                p=line.intersection(LineString([(x,-8850),(x,-8700)]))
                if p.geom_type=='Point' and not p.is_empty:
                    insert_joint(r,(p.x,p.y))
            def move(x,z):
                v=min(1,max(0,(x+1604)/72),max(0,(-1150-x)/110))
                return (x,round(z+side*5.2*v*v*(3-2*v),1))
            r.coords=[move(*p) for p in r.coords]
        if r.oid in (1347245866,1347245867):
            # The 20m tag includes both sides of the street, separated
            # by the XJH underpass. Model the individual collector lane.
            r.width=5.0
            r.lanes=1
        if r.oid==458737381:
            r.coords.insert(1,(5304.4,-6281.5))
            r.coords.insert(2,(5284.4,-6294.1))
        if r.oid==1577401006:
            # Keep the auxiliary bore west of the southbound Kehuanan
            # carriageway. Preserve the shared merge at both ends.
            a,b=r.coords[0],r.coords[-1]
            r.coords=[(round(x-4.8*min(1,dist((x,z),a)/80,dist((x,z),b)/45),1),z)
                      for x,z in r.coords]


def refine(roads,hubs):
    clear_merges(roads)
    bus_bridges(roads)
    fit_pairs(roads)
    name_ramps(roads,hubs)
