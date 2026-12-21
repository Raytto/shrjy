'''Rebuild the Second Ring landmark list from archived OSM route and stop queries.'''
from argparse import ArgumentParser
import gzip
import json
from pathlib import Path

def elements(source):
    with gzip.open(source, 'rt', encoding='utf-8') as data:
        return json.load(data)['elements']

def rows(route_cache, stop_cache):
    routes = {r['id']: r for r in elements(route_cache) if r['type']=='relation'}
    stops = {n['id']: n['tags']['name'] for n in elements(stop_cache)
             if n['type']=='node' and 'name' in n.get('tags', {})}
    seen = set()
    for key in (6651692,11890815):
        for node in routes[key]['members']:
            ref = node['ref']
            if node['type'] != 'node' or node['role'] != 'stop' or ref in seen:
                continue
            seen.add(ref)
            x = round((node['lon']-104.073)*95540, 1)
            z = round((30.5425-node['lat'])*109600, 1)
            yield [ref, x, z, stops[ref]]

def build(routes, stops):
    values = list(rows(routes, stops))
    if not (1 <= len(values) <= 32):
        raise ValueError('Check route membership or expand the station sign atlas')
    for _, _, _, name in values:
        if '<' in name or '>' in name or not name.strip():
            raise ValueError('Review station name before embedding')
    label = (' // © OpenStreetMap contributors, ODbL 1.0. '
             'Relations 6651692, 11890815. See tools/chengdu/README.md.\n')
    data = ',\n'.join('   '+json.dumps(row, ensure_ascii=False) for row in values)
    return label+' const brtNodes=[\n'+data+'\n ];\n'

if __name__=='__main__':
    parser = ArgumentParser(description=__doc__)
    for name in ('routes','stops','destination'):
        parser.add_argument(name,type=Path)
    args=parser.parse_args()
    result=build(args.routes,args.stops)
    with args.destination.open('xb') as target:
        target.write(result.encode('utf-8'))
