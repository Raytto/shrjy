"""The city seams, playable boundary and hand-designed interchange approaches."""
from collections import defaultdict
from dataclasses import replace
from math import dist, sin, cos, pi, hypot

from shapely import box, LineString, Polygon, Point
from shapely.ops import linemerge

from roads import Zones, Road, snapped

# +X east, +Z south. The mountain's west turn-in meets the exact route start.
PARK_END = 1880.
PASS = (4336.,928.)
MOUNTAIN = box(4008,-1815,6153,3512)
DAM = box(169,1880,1725,2890)
PROTECTED = box(-2608,-2030,1080,PARK_END).union(box(-2120,-5200,1080,PARK_END)).union(DAM)
BOUNDARY=Polygon([(-9650,-5500),(21000,-5500),(21000,4580),(16300,5260),
                  (15150,6150),(15500,10800),(13500,12600),(10000,17800),
                  (5400,18120),(-9650,18080)])


class Addition:
    def __init__(self, old):
        ring=[LineString([p[:2] for p in r['pts']]) for r in old['roads']
              if r['kind']=='motorway' and r['name'].startswith('四环路') and not r['link']]
        boundary=max(linemerge(ring).geoms, key=lambda s:s.length)
        assert boundary.is_ring and 80000<boundary.length<90000
        zones=Zones(Polygon(boundary))
        common=BOUNDARY.difference(PROTECTED).difference(MOUNTAIN)
        self.through=common.difference(zones.east)
        self.branch=common.difference(zones.east_local)
        self.local=common.difference(zones.local)
        self.water=common.difference(zones.water)
        self.family={'trunk':1,'motorway':0,'primary':2,'secondary':3,'tertiary':4}
        self.edges=[]
        for row in old['roads']:
            k=self.family.get(row['kind'],5)
            if k==5:
                continue
            for p in [row['pts'][0],row['pts'][-1]]:
                x,z,y=p
                if z<-4600 or z>1600 or x<-9700 or -2120<x<1080:
                    continue
                self.edges.append((x,z,y,k,row['name'],row['id'],row['link']))

    def bounds(self, r, tags):
        # Existing custom connections occupy the rest of Jiannan's first
        # underpass and the west approach to Tianfu First Street.
        if r.oid in (337846641,337846702,885562617,815660291):
            return box(0,0,0,0)
        if r.oid in (337846644,573146710):
            return self.through.intersection(box(-2900,-1945,-2690,-1100))
        if r.oid in (337846675,337846680):
            return self.through.intersection(box(-2900,-2149,-2650,1100))
        if r.name=='天府一街':
            return self.through.intersection(box(-4200,-2900,-3235,-2000))
        if r.name=='四环路南段' or r.name=='六环路南段':
            return box(0,0,0,0)
        return self.through if r.kind<4 else self.branch if r.kind==4 else self.local

    def match(self, p, r):
        x,z=p
        if z>1100:
            return
        if r.oid in (337846644,573146710) and abs(z+1945)<1:
            return (-2782.,-1945.5,0.) if r.oid==337846644 else (-2793.6,-1944.7,0.)
        if r.oid in (337846675,337846680) and abs(z+2149)<1:
            return (-2809.2,-2149.7,0.) if r.oid==337846675 else (-2768.6,-2148.8,0.)
        if r.name=='天府一街' and abs(x+3235)<2:
            return (-3234.,-2340.8,0.) if z<-2335 else (-3236.7,-2325.4,0.)
        if z>600 or r.kind>4:
            return
        possible=[(hypot(x-i,z-j),i,j,h) for i,j,h,k,name,idx,link in self.edges
                  if k==r.kind and r.link==link and abs(x-i)<8 and abs(z-j)<8 and
                  (name==r.name or not r.name or not name)]
        if possible:
            d,x,z,h=min(possible)
            if d<8:
                return x,z,h


def avenue(r):
    return r.name.startswith('天府大道南') and r.kind<=2 and not r.link


def park_tie(roads):
    """Align all four carriageways at 1880, preserving shared turns."""
    move={}
    for road in roads:
        for x,z in road.coords:
            if z==1880 and (avenue(road) or road.name=='天府大道辅道'):
                oldx=-531.14+(-1 if road.coords[0][1]<road.coords[-1][1] else 1)*(9.72 if avenue(road) else 26.14)
                # Ease the difference over the next two intersections.
                for X,Z in road.coords:
                    if 1880<=Z<2390:
                        t=(Z-1880)/510
                        move[X,Z]=round(X+(oldx-x)*(1-t*t*(3-2*t)),1),Z
    for road in roads:
        road.coords=[move.get(p,p) for p in road.coords]


def road(oid,name,kind,lanes,width,pts,oneway=False,link=False,layer=0):
    return Road(oid,name,kind,lanes,width,oneway,layer>0,layer<0,link,layer,snapped(pts))


def hairpin(a,b,da,db,radius=38,lead=160):
    """Ease each approach from its own tangent onto a circular return."""
    def unit(p):
        d=hypot(*p)
        return p[0]/d,p[1]/d
    u,v=unit(da)
    w,t=unit(db)
    dx,dz=unit((u-w,v-t))
    x,z=a
    along=(b[0]-x)*dx+(b[1]-z)*dz
    gap=(b[0]-x)*dz-(b[1]-z)*dx
    side=1 if gap>=0 else -1
    radius=max(radius,abs(gap)/2+5)
    spread=side*radius-gap/2
    length=max(0,along)+lead
    path=[]
    def append(d,k):
        path.append((x+dx*d+dz*k,z+dz*d-dx*k))
    n=10
    for j in range(n):
        f=j/n
        append(length*f,-spread*f*f*(3-2*f)+(u*dz-v*dx)*length*f*(1-f)**2)
    for j in range(25):
        angle=pi*j/24
        append(length+radius*sin(angle),gap/2-side*radius*cos(angle))
    for j in range(n-1,-1,-1):
        f=j/n
        append(along+(length-along)*f,gap+spread*f*f*(3-2*f)+(t*dx-w*dz)*(length-along)*f*(1-f)**2)
    path[0],path[-1]=a,b
    return path


def split(r,x,z):
    """Make a real shared node on a straight segment, not just a crossing."""
    line=LineString(r.coords)
    p=line.interpolate(line.project(Point(x,z)))
    pt=(round(p.x,1),round(p.y,1))
    i=min(range(1,len(r.coords)), key=lambda i:LineString(r.coords[i-1:i+1]).distance(p))
    for q in r.coords[i-1:i+1]:
        if dist(q,pt)<1.15:
            return q
    r.coords.insert(i,pt)
    return pt


def lane(rows,x,z,allowed):
    pt=Point(x,z)
    return min((r for r in rows if allowed(r)),key=lambda r:LineString(r.coords).distance(pt))


def southern_port(rows):
    # A new seafront shares the old bay's geometry and docks, outside the
    # downloaded network. Only the final 867 metres bend to the flying ramp.
    front=[(-2113,18790),(-1984,18789),(-1844,18774),(-1726,18778),
           (-1550,18817),(-1350,18819),(-1150,18819),(-625,18819),
           (-606,18812),(-589,18780),(-570,18766),(-473,18766),
           (-380,18776),(-184,18794),(18,18794),(50,18794),(172,18780),
           (305,18780),(435,18796),(540,18800),(639,18804),
           (793,18785),(923,18781),(1069,18806)]
    quay=road(-1,'南湾滨海路',3,4,13.6,front)
    rows.extend([quay,road(-2,'灯塔港路',4,2,8.0,[(18,18794),(18,18870)])])
    # Stop the service roads at their final cross street. Leaving the
    # downloaded stubs live would cut diagonally across the motorway.
    by_id={r.oid:r for r in rows}
    west,east=by_id[835550430],by_id[835550427]
    street=by_id[1256423662]
    west.coords[-1]=(-338.4,17899.)
    east.coords[0]=(-270.7,17899.)
    street.coords=[west.coords[-1],*street.coords,east.coords[0]]
    ends=[]
    for south,X in ((True,-532.7),(False,-511.0)):
        entry=lane(rows,-305,17900,lambda r:avenue(r) and (r.coords[-1][1]>r.coords[0][1])==south)
        u=entry.coords[-1 if south else 0]
        assert u[1]>17500,(entry.oid,u)
        # Retain the final junction at grade then ease toward the bay.
        axes=entry.coords if south else entry.coords[::-1]
        x,z=axes[-2]
        here=[(x,z)]
        end=(X,18766.)
        split(quay,*end)
        for j in range(1,24):
            t=j/24
            here.append((x+(X-x)*t*t*(3-2*t),z+(18766-z)*t))
        here.extend([end,(X,18791.)])
        entry.coords=snapped(axes[:-1]+here[1:])
        if not south:
            entry.coords.reverse()
        ends.append((X,18791.))
    a,b=ends
    turn=[(a[0]+10.85*(1-cos(pi*j/14)),a[1]+10.85*sin(pi*j/14)) for j in range(15)]
    rows.append(road(-3,'回转车道',3,1,6.4,turn,True,True))
    rows.append(road(-4,'海风之门',3,2,9.7,[a,(-532.7,18839)]))


def mountain_access(rows):
    # The western connector meets both carriageways of 利州大道 and passes
    # below G4215 before reaching the mountain road.
    belt=[r for r in rows if r.name=='利州大道' and r.kind<=2 and
          min(p[1] for p in r.coords)<928<max(p[1] for p in r.coords)]
    mouths=sorted(split(r,3370,928) for r in belt)
    assert len(mouths)==2,mouths
    rows.append(road(-5,'龙泉山西路 · Y006',2,4,14.8,[*mouths,(3733,925),(4032,928),PASS]))
    east=lane(rows,6400,900,lambda r:r.name=='恒城中街')
    center=split(east,6392.6,911.7)
    print('Y006',mouths,center)


def zizhou(rows):
    # Use the existing auxiliary U at the foot of the dam rather than
    # sending drivers into the wall of the old tunnel at the map cut.
    rows[:]=[r for r in rows if r.oid not in (458749020,458749025)]
    by_id={r.oid:r for r in rows}
    for side,i,axis in [(0,458748946,825463500),(1,458748969,458748963)]:
        ramp=by_id[i]
        ramp.name='梓州大道'
        ramp.link=True
        ramp.lanes=2
        ramp.width=7.6
        p=split(by_id[axis],ramp.coords[-side][0],2949)
        q=ramp.coords[-1+side]
        path=[]
        for j in range(10):
            t=j/9
            path.append((p[0]+(q[0]-p[0])*t*t*(3-2*t),p[1]+(q[1]-p[1])*t))
        ramp.coords=snapped(path[::-1] if side else path)
    # Meet the two ends of the surveyed street. The centre of the street
    # in the photographic survey is displaced from the raw WGS84 cut.
    for r in rows:
        if r.name!='梓州大道' or r.coords[0][1]>150:
            continue
        pts=[]
        for x,z in r.coords:
            if x<=1240 and z< -1200:
                t=min(1,(x-1080)/160)
                z+=83*(1-t*t*(3-2*t))
            elif x<=1240 and z> -150:
                t=min(1,(x-1080)/160)
                z-=88*(1-t*t*(3-2*t))
            pts.append((x,z))
        r.coords=snapped(pts)



def boundary_turns(rows):
    """Close the cropped expressways with a tangent, driveable U-turn."""
    pairs=[
        (227890598,360741204), (170481272,170481261), (170474061,170472100),
        (458737376,458737432), (672964215,422246875), (831119605,672964210),
        (458737444,692977026), (260798758,172051139), (383497164,198960739),
        (817959753,817959751), (347729560,347729565), (1174176106,795215531)
    ]
    def direction(p,q):
        return q[0]-p[0],q[1]-p[1]
    for i,(first,second) in enumerate(pairs):
        a,b=min(((a,b) for a in rows if a.oid==first for b in rows if b.oid==second),
                key=lambda p:dist(p[0].coords[-1],p[1].coords[0]))
        p,q=a.coords[-2:]
        u,v=b.coords[:2]
        assert a.oneway and b.oneway and dist(q,u)<60
        route=hairpin(q,u,direction(p,q),direction(u,v),48 if a.kind==0 else 37)
        rows.append(road(-10-i,'回转车道',a.kind,2,7.6,route,True,True))
    # G318 used to terminate on the former mountain. Its existing two-way
    # carriageway now has a turning circle at the east overlook.
    p=(21600.,-1198.2)
    loop=hairpin(p,p,(28.7,2.6),(-28.7,-2.6),30,105)
    rows.append(road(-24,'沪聂线观景回转道',1,2,8,loop,True))


def bypass(rows):
    """Move the interrupted Shuangjian pair around the new southern toe."""
    ends={r.oid:r for r in rows}
    for j,(w,e) in enumerate([(832933521,326198719),(318397456,832933516)]):
        fw,bw=ends[w],ends[e]
        left=fw.coords[-2 if not j else 1]
        right=bw.coords[1 if not j else -2]
        # Cubic corners allow the road to stay right of the expressway
        # and just outside the protected terrain on the south side.
        route=[left]
        def curve(b,c,d,n=14):
            a=route[-1]
            for k in range(1,n+1):
                t=k/n
                route.append(tuple((1-t)**3*a[i]+3*(1-t)**2*t*b[i]+
                                  3*(1-t)*t*t*c[i]+t**3*d[i] for i in range(2)))
        x=3970+18*j
        z=3650-18*j
        X=6212-18*j
        curve((x-28,1910),(x,1950),(x,2060))
        route.append((x,3100))
        curve((x,3530),(4075,z),(4460,z))
        route.append((5710,z))
        curve((6090,z),(X,3530),(X,3100))
        route.append((X,2290))
        curve((X,2040),(6260,right[1]),right)
        del fw.coords[0 if j else -1]
        del bw.coords[-1 if j else 0]
        rows.append(road(-30-j,'双简路',1,3,11.25,route[::-1] if j else route,True))


def trim_network(rows,pins):
    """Only retain directed edges reachable from and back to the city."""
    up,down=defaultdict(set),defaultdict(set)
    entry={*pins}
    entry.add((21600.,-1198.2))
    for r in rows:
        for a,b in zip(r.coords,r.coords[1:]):
            up[a].add(b)
            down[b].add(a)
            if not r.oneway:
                up[b].add(a)
                down[a].add(b)
        for p in (r.coords[0],r.coords[-1]):
            if (p[1]==1880 and p[0] in (-557.3,-540.9,-521.4,-505.0)) or (p[0]==1080 and r.name=='梓州大道'):
                entry.add(p)
    def visit(mapping):
        active=list(entry)
        closed=set(entry)
        for v in active:
            for t in mapping.get(v,()):
                if t not in closed:
                    active.append(t)
                    closed.add(t)
        return closed
    fwd,back=visit(up),visit(down)
    kept=[]
    for r in rows:
        clean=[]
        for a,b in zip(r.coords,r.coords[1:]):
            if a in fwd and b in back:
                if not clean:
                    clean.append(a)
                clean.append(b)
            elif clean:
                kept.append(replace(r,coords=clean))
                clean=[]
        if clean:
            kept.append(replace(r,coords=clean))
    print('retained',len(kept),'of',len(rows),'roads, entrances',len(entry))
    # Two triangular islands have one OSM way for both legs. Separating
    # them at the receiving two-way street avoids forcing an immediate
    # 165-degree turn in either the car-following or route solver.
    for r in [r for r in kept if r.oid in (899858692,899858702)]:
        assert len(r.coords)==9
        kept.append(replace(r,coords=r.coords[4:]))
        r.coords=r.coords[:5]
    rows[:]=kept


def fit_approaches(roads):
    # The hot spots have three-lane decks next to converging auxiliary
    # roads. Fit 3.6 m lanes at the constrained sections and introduce a
    # short taper before their shared node. Keep all seam heights fixed.
    widths={815737220:7.2,815737221:7.2,503103329:7.2,503103328:7.2,
            458749009:10.8,492726151:10.8,863833893:7.2,672946585:10.8,
            692976999:10.8,692976998:10.8}
    for r in roads:
        if r.oid in widths:
            r.width=widths[r.oid]
        if r.oid==484339171:
            # Preserve the intermediate point where the city renderer
            # divides long spans, even after a shoulder offset.
            a,b=r.coords[14:16]
            r.coords.insert(15,tuple(round((i+j)*.5,1) for i,j in zip(a,b)))
        elif r.oid==692976998:
            r.coords[-1:-1]=[(2847.9,15325.,0.),(2846.9,15309.,0.),
                             (2843.8,15298.,0.)]
        elif r.oid==863833893:
            r.coords[-1:-1]=[(605.3,7093.,0.),(606.,7071.,0.),
                             (604.2,7052.,0.)]
        elif r.oid==1057786603:
            for i,delta in ((2,-.4),(3,-.9),(4,-1.6),(5,-2.2),(6,-2.7),(7,-1.5)):
                x,z,y=r.coords[i]
                r.coords[i]=(round(x+delta,1),z,y)
        elif r.oid==1361697231:
            for i,delta in ((1,1.2),(2,2.4),(3,2.6),(4,2.4),(5,1.9),(6,1.3),(7,.7)):
                x,z,y=r.coords[i]
                r.coords[i]=(round(x+delta,1),z,y)
