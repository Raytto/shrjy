"""Width estimates perpendicular to mapped OSM river centre lines."""
from statistics import median
from math import dist
import json

import shapely
from shapely import LineString,Polygon,Point
from shapely.ops import polygonize,unary_union

from roads import project,line_parts,snapped


def water_area(element):
    if element['type']=='way':
        coords=[project(pt) for pt in element['geometry']]
        if coords[0]==coords[-1]:
            return Polygon(coords).buffer(0)
        return Polygon()
    def polygons(role):
        edges=[]
        for m in element['members']:
            if (m['type']=='way' and (m.get('role') or 'outer')==role
                    and m.get('geometry')):
                edges.append(LineString([project(pt) for pt in m['geometry']]))
        return unary_union(list(polygonize(edges)))
    return polygons('outer').difference(polygons('inner'))


def cross_section(line,station,area,default):
    """Measure the wet chord through the centre line, without side branches."""
    p=line.interpolate(station)
    a=line.interpolate(max(0,station-18))
    b=line.interpolate(min(line.length,station+18))
    d=max(.01,a.distance(b))/180
    u,v=(b.y-a.y)/d,(a.x-b.x)/d
    transect=LineString([(p.x-u,p.y-v),(p.x+u,p.y+v)])
    if not area.intersects(transect):
        return default
    widths=[segment.length for segment in line_parts(area.intersection(transect))
            if p.distance(segment)<=1.2]
    return max(widths) if widths else default


def align_jinjiang(points):
    """Meet the north edge of the existing D4 game's water mesh exactly."""
    if not any(abs(x-270)<28 and abs(z+4950)<100 for x,z in points):
        return points
    # The old bank trace at z=-4880 gives x=226.62. Ease it back into
    # the actual centre near the two bridges at z=-5000.
    p=sorted([q for q in points if 170<q[0]<360 and -5130<q[1]<-4760],
             key=lambda q:q[1])
    if not p:
        return points
    i=points.index(p[0])
    j=points.index(p[-1])
    if i>=j:
        return points
    curve=[(270,-5050),(266,-5016),(256,-4987),(241,-4954),
           (230,-4932),(224,-4908),(224,-4892),(226.6,-4880),
           (243,-4858),(302,-4818)]
    return points[:i]+[q for q in p if q[1]<-5050]+curve+points[j+1:]


def measure(rivers,bank_data,directory):
    bank_shapes=[water_area(row) for row in bank_data]
    bank_shapes=[g for g in bank_shapes if not g.is_empty]
    tree=shapely.STRtree(bank_shapes)
    exact=0
    capped=[]
    for river in rivers:
        shape=LineString(river.coords)
        wet=unary_union([bank_shapes[i] for i in tree.query(shape,predicate='intersects')])
        shapely.prepare(wet)
        pts=snapped(shape.segmentize(58).coords)
        if river.name=='锦江':
            pts=align_jinjiang(pts)
        raw=[]
        for x,z in pts:
            value=cross_section(shape,shape.project(Point(x,z)),wet,river.width)
            exact+=value!=river.width
            raw.append(value)
        widths=[]
        for i,(x,z) in enumerate(pts):
            w=median(raw[max(0,i-1):i+2])
            if river.name=='锦江' and abs(x-245)<110 and -5060<z<-4770:
                w+=max(0,1-abs(z+4880)/160)*(146-w)
            if dist((x,z),(993.1,-11142.5))<90:
                w=72
            if w>146:
                capped.append((river.name,x,z,round(w,1)))
            widths.append(round(min(146,max(4,w))*2)/2)
        river.coords=[(*p,w) for p,w in zip(pts,widths)]
        river.width=round(median(widths)*2)/2
    print('Water chord samples',exact,'capped',len(capped))
    (directory/'wide-water.json').write_text(json.dumps(capped,ensure_ascii=False),encoding='utf8')
