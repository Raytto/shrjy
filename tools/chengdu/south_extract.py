"""Select map features for the Chengdu extensions from an OSM region file.

Run against the Sichuan extract, outside the repository. No edit metadata,
account information or personal contacts are retained in the survey cache.
"""
import argparse
import gzip
import hashlib
import json
from pathlib import Path

import osmium

from roads import project, KINDS, WATER

BOUND = (103.965, 30.347, 104.337, 30.602)
CARS = set(KINDS[:-1]).union({'road', 'track', 'busway'})
INTEREST = {'highway', 'name', 'name:zh', 'waterway', 'water', 'natural', 'railway',
            'station', 'subway', 'amenity', 'leisure', 'tourism', 'railway:ref',
            'access', 'area', 'bridge', 'motor_vehicle', 'service', 'vehicle', 'ref',
            'lanes', 'tunnel', 'layer', 'width', 'oneway', 'junction', 'surface',
            'building', 'landuse', 'public_transport', 'network', 'operator', 'brand',
            'addr:street', 'addr:housenumber', 'shop', 'man_made', 'historic'}
NEARBY = {'amenity', 'name', 'railway', 'shop', 'tourism', 'leisure', 'historic'}


def inside(p):
    x1, z1, x2, z2 = BOUND
    return p.valid() and x1 < p.lon < x2 and z1 < p.lat < z2


def unpack(nodes):
    return [{'lon': p.lon, 'lat': p.lat} for p in nodes if p.location.valid()]


def xy(coords):
    return [list(map(lambda a: round(a, 1), project(pt))) for pt in coords]


def feature(kind, id_, tags, coords, holes=None):
    x, z = zip(*coords)
    point = [round((min(x)+max(x))*.5, 1), round((min(z)+max(z))*.5, 1)]
    return {'type': kind, 'id': id_, 'tags': tags, 'center': point, 'pts': coords, 'holes': holes or []}


def read_extract(source, folder):
    ways, streams, lakes, services, sites = [], [], [], [], []
    osm = (osmium.FileProcessor(source).with_locations().with_areas(
        osmium.filter.KeyFilter('natural', 'water', *NEARBY))
        .with_filter(osmium.filter.KeyFilter('highway', 'natural', 'water', 'waterway', *NEARBY)))
    timestamp = osm.header.get('osmosis_replication_timestamp')
    print('input', timestamp, source.stat().st_size)
    for o in osm:
        if o.is_relation():
            continue
        if o.is_node():
            if not inside(o.location):
                continue
            point = xy([{'lon': o.lon, 'lat': o.lat}])
            tag = {k: v for k, v in o.tags if k in INTEREST}
            place = feature('node', o.id, tag, point)
        elif o.is_way():
            if not any(inside(p.location) for p in o.nodes):
                continue
            tag = {k: v for k, v in o.tags if k in INTEREST}
            typ = tag.get('highway', '').removesuffix('_link')
            road, river = typ in CARS, tag.get('waterway') in WATER
            coords = unpack(o.nodes)
            if len(coords) < 2:
                continue
            if road or river:
                target = ways if road else streams
                target.append(dict(id=o.id, tags=tag, geometry=coords))
            if o.is_closed() or road or river:
                continue
            place = feature('way', o.id, tag, xy(coords))
        else:
            tag = {k: v for k, v in o.tags if k in INTEREST}
            if NEARBY.isdisjoint(tag) and tag.get('natural') != 'water':
                continue
            place = None
            for ring in o.outer_rings():
                if not any(inside(p.location) for p in ring):
                    continue
                coords = xy(unpack(ring))
                if len(coords)<4:
                    continue
                holes = [xy(unpack(r)) for r in o.inner_rings(ring)]
                place = feature('way' if o.from_way() else 'relation', o.orig_id(), tag, coords, holes)
                if tag.get('natural') == 'water' or tag.get('water'):
                    lakes.append(place)
            if not place:
                continue
        if (tag.get('amenity') in ('hospital', 'fuel', 'charging_station', 'clinic') or
                tag.get('railway') in ('station', 'subway_entrance', 'halt')):
            services.append(place)
        if tag.get('name'):
            sites.append(place)
    folder.mkdir(exist_ok=True, parents=True)
    for key, data in [('roads',ways),('flow',streams),('lakes',lakes),('services',services),('sites',sites)]:
        print(key,len(data))
        txt = json.dumps(data, ensure_ascii=False, separators=(',', ':')).encode()
        if key in ('roads','flow','sites'):
            (folder / (key+'.json.gz')).write_bytes(gzip.compress(txt, mtime=0))
        else:
            (folder / (key+'.json')).write_bytes(txt)
    print('input SHA-256', hashlib.sha256(source.read_bytes()).hexdigest())


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('source',type=Path)
    p.add_argument('directory',type=Path)
    args = p.parse_args()
    read_extract(args.source, args.directory)
