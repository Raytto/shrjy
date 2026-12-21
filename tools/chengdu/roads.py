"""Convert OSM road and water ways into the game's local coordinate frame."""
from collections import Counter
from dataclasses import dataclass
from gzip import open as gzopen
from json import load
from math import dist
import re

import shapely
from shapely.geometry import LineString, Polygon, box
from shapely.ops import linemerge

KINDS = ('motorway','trunk','primary','secondary','tertiary','unclassified',
         'residential','service','living_street','pedestrian')
WATER = ('river','canal','stream')
# Anchor the existing photo geometry at the Ring Road and Tianfu Avenue.
# Calibrated against intersections south to Huafu Avenue, not a survey CRS.
def project(point):
    return (round((point['lon'] - 104.073) * 95540, 3),
            round((30.5425 - point['lat']) * 109600, 3))


def fetch_cache(folder, key):
    with gzopen(folder / (key+'.json.gz')) as f:
        js=load(f)
    if js.get('remark'):
        raise ValueError(js['remark'])
    print(key, js['osm3s']['timestamp_osm_base'], len(js['elements']))
    return js['elements']


def geometry(way):
    return LineString([project(p) for p in way['geometry']])


def ring_bounds(main):
    curves = [geometry(w) for w in main if w['tags']['highway']=='motorway'
              and 'G4202' in w['tags'].get('ref','')]
    outer = max(linemerge(curves).geoms, key=lambda g:g.length)
    if not outer.is_ring or not 80000 < outer.length < 90000:
        raise ValueError("G4202 incomplete or no longer a ring. Review source bounds.")
    return Polygon(outer)


class Zones:
    def __init__(self, ring):
        self.ring = ring
        # Reserve the whole cloverleaf around the outer carriageway and
        # enough approach length to leave sufficient room to change grade.
        self.through = ring.buffer(900)
        self.outer = ring.buffer(450)
        # Widen on the east to reach Longquanyi. Keep the existing
        # southern leisure areas and the relocated mountain stages clear.
        east = Polygon([(8000,-14900),(21000,-13900),(21000,-360),
                        (15000,400),(10650,-1550),(8000,-4400)])
        self.east = east.union(self.through)
        self.east_local = east.union(self.outer)
        self.g318 = box(17000,-6100,21600,100)
        self.local = east.union(ring.buffer(210))
        self.walk = ring.buffer(515)
        self.water = self.east.union(ring.buffer(1770))
        for region in vars(self).values():
            shapely.prepare(region)

    def bounds(self, road, tags):
        if road.kind==9:
            return self.walk
        if road.kind>=5:
            return self.local
        if tags.get('ref')=='G318' and road.name=='沪聂线':
            return self.g318
        if road.kind<=3:
            return self.east
        return self.east_local


def line_parts(g):
    if g.is_empty:
        return
    if g.geom_type=='LineString':
        if g.length>0.5:
            yield g
    elif hasattr(g,'geoms'):
        for part in g.geoms:
            yield from line_parts(part)


def clip(path,area):
    if area.covers(path):
        yield path
    elif area.intersects(path):
        yield from line_parts(path.intersection(area))


@dataclass
class Road:
    oid:int
    name:str
    kind:int
    lanes:int
    width:float
    oneway:bool
    bridge:bool
    tunnel:bool
    link:bool
    layer:int
    coords:list

    def packed(self):
        return (self.kind | self.oneway<<4 | self.bridge<<5 |
                self.tunnel<<6 | self.link<<7)


def number(text, default=0):
    if not text:
        return default
    match = re.fullmatch(r'([0-9]+(?:\.[0-9]+)?)\s*m?',text)
    return float(match[1]) if match else default


def road_spec(way):
    tags=way['tags']
    typ=tags['highway']
    name=tags.get('name') or tags.get('ref','')
    # Only ways that can be represented by a drivable strip. A separate
    # BRT flyover is a physical deck even when tagged as restricted.
    brt='快速公交' in name or typ=='busway'
    restricted=tags.get('motor_vehicle',tags.get('vehicle',tags.get('access')))
    if tags.get('area')=='yes' or tags.get('bridge')=='abandoned' or (
            not brt and (restricted in ('private','no','military') or
            tags.get('service') in ('military','parking_aisle','driveway',
                                    'drive-through','parking'))):
        return
    if typ in ('pedestrian','cycleway','path','footway','steps'):
        if tags.get('motor_vehicle')=='yes':
            typ='living_street'
        else:
            if name in ('安顺廊桥','交子之环') or tags.get('indoor')=='yes':
                return
            elevated=tags.get('bridge','no')!='no'
            if not elevated and typ=='pedestrian' and not name:
                return
            depth=int(tags.get('layer',0))
            # A staircase at a footbridge becomes a short access ramp.
            width=number(tags.get('width'),7 if typ=='pedestrian' else
                         5.4 if typ=='cycleway' or '绿道' in name else 3.7)
            if elevated:
                depth=max(depth,1)
            if way['id']==458883911:
                # Short return ramps connect to street level directly
                # under the continuous elevated expressway.
                depth=1
            if tags.get('tunnel')=='yes':
                depth=min(depth,-1)
            return Road(way['id'],name,9,0,max(3.2,min(18,width)),False,
                        depth>0,depth<0,False,depth,[])
    if typ=='track':
        if tags.get('surface') not in ('paved','asphalt','concrete'):
            return
        typ='service'
    if typ in ('road','busway'):
        typ='unclassified'
    link=typ.endswith('_link')
    kind=KINDS.index(typ.removesuffix('_link'))
    oneway=tags.get('oneway','yes' if kind==0 or tags.get('junction')=='roundabout'
                    else 'no') in ('yes','true','1','-1')
    bridge=tags.get('bridge','no') not in ('no','abandoned')
    tunnel=tags.get('tunnel','no') not in ('no','building_passage')
    layer=int(tags.get('layer',0))
    if bridge:
        layer=max(1,layer)
    if tunnel:
        layer=min(-1,layer)
    bridge=layer>0
    tunnel=layer<0
    lanes=int(number(tags.get('lanes')))
    if not lanes:
        lanes=(1 if link and oneway else 2 if link else
               (3,3,3,2,2,1,1,1,1)[kind] if oneway else
               (4,4,4,4,2,2,2,1,2)[kind])
    lanes=max(1,min(lanes,8))
    width=number(tags.get('width'))
    if not 3 <= width <= 40:
        if link:
            width=5.2 if lanes==1 else lanes*3.4+1.3
        elif kind<3:
            width=lanes*3.55 + (2.6 if kind<=1 else 1.4)
        elif kind<5:
            width=lanes*3.35+1.2
        else:
            width=max((5.6,5.2,4.2,4.8)[kind-5],lanes*3.05+.5)

    # Cross sections of key routes. Model the two decks separately.
    if name=='二环高架路' and not link:
        lanes=3
        width=14.25
        layer=max(layer,1)
        bridge=True
    elif way['id'] in (170435835,229622976):
        lanes=2
        width=7.4
    elif way['id'] in (170435785,170435804):
        width=10.4
    elif way['id']==1577401006:
        width=4.5
    elif brt:
        lanes=1 if oneway else 2
        width=4.25 if oneway else 8
    elif '四环路' in name and kind==0 and not link:
        lanes=max(lanes,3)
        width=max(14.5,lanes*3.5+2.5)
    elif '三环路' in name and kind<=1 and not link and '辅' not in name:
        lanes=max(lanes,4)
        width=max(16,lanes*3.5+2)
    elif name in ('锦尚大桥','锦言大桥') and not oneway:
        lanes=4
        width=24
    elif name=='沪聂线' and tags.get('ref')=='G318' and not oneway:
        lanes=2
        width=8
    return Road(way['id'],name,kind,lanes,width,oneway,bridge,tunnel,link,layer,[])


def snapped(coords):
    result=[]
    for x,z in coords:
        p=(round(x,1),round(z,1))
        if not result or result[-1]!=p:
            result.append(p)
    return result


def build_roads(main,local,east,walk,zones):
    from dataclasses import replace
    ways={w['id']:w for w in [*east,*local,*main,*walk]}
    used=Counter()
    roads=[]
    for way in ways.values():
        r=road_spec(way)
        if not r:
            continue
        for path in clip(geometry(way),zones.bounds(r,way['tags'])):
            pts=snapped(path.coords)
            if len(pts)<2:
                continue
            if r.kind==9:
                # Three existing bespoke models supply their own deck.
                if (path.intersects(box(-1056,-12941,-794,-12787)) or
                        path.intersects(box(-1515,-4695,-1409,-4589))):
                    continue
                if r.bridge and path.intersects(box(966,-11178,1020,-11108)):
                    continue
            if way['tags'].get('oneway')=='-1':
                pts.reverse()
            roads.append(replace(r,coords=pts))
            used.update(pts)
    # Every shared point, including junctions inside other ways, is fixed
    # before simplification. Preserve high curvature on ramps and decks.
    for r in roads:
        tol=.45 if r.link or r.layer else 1 if r.kind<5 else .85
        points=r.coords
        out=points[:1]
        start=0
        for i,p in enumerate(points[1:],1):
            if i==len(points)-1 or used[p]>1:
                if i>start+1:
                    edge=LineString(points[start:i+1]).simplify(tol)
                    out.extend(list(edge.coords)[1:])
                else:
                    out.append(p)
                start=i
        r.coords=snapped(out)
    return [r for r in roads if len(r.coords)>1]


@dataclass
class Water:
    name:str
    kind:int
    width:float
    coords:list


def build_water(ways,zones):
    # Typical visible width in the game. Narrow buried canals and covered
    # sections are omitted, including waterways underground at junctions.
    widths={'锦江':85,'南河':51,'府河':56,'沙河':40,'江安河':38,
            '清水河':35,'走马河':18,'九道堰':30,'西江河':26,
            '东风渠':25,'肖家河':15,'浣花溪':15,'饮马河':15,
            '摸底河':12,'磨底河':12,'西郊河':15,'凤凰河':15,
            '小沙河':14,'苏坡排洪河':14,'黄堰河':12,'杨柳河':15}
    results=[]
    for way in ways:
        tags=way['tags']
        kind=WATER.index(tags['waterway'])
        name=tags.get('name','')
        if tags.get('tunnel','no')!='no' or (kind>0 and name not in widths):
            continue
        width=number(tags.get('width'),widths.get(name,26))
        for shape in clip(geometry(way),zones.water):
            pts=snapped(shape.simplify(1.55).coords)
            if len(pts)>1:
                results.append(Water(name,kind,width,pts))
    return results
