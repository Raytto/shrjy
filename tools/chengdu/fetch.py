"""Fetch OSM way samples using the public Overpass API. Retain inputs outside git."""
from argparse import ArgumentParser
import time
import urllib.error
import gzip
import json
from pathlib import Path
import urllib.parse as parse
import urllib.request as request

QUERIES={
    'hubs':'(node["highway"="motorway_junction"](30.51,103.905,30.81,104.306);node["name"~"立交|跨线桥|高架|下穿"](30.51,103.905,30.81,104.306);relation["name"~"立交"](30.51,103.905,30.81,104.306););',
    'walk':'(way["highway"~"^(cycleway|footway|path)$"]["bridge"](30.55,103.912,30.801,104.22);way["highway"~"^(cycleway|footway|path)$"]["name"](30.55,103.912,30.801,104.22););',
    'suburb':'way["highway"~"^(unclassified|residential|service|living_street|road|track|busway|pedestrian)$"](30.53,104.15,30.68,104.303);',
    'banks':'(way["natural"="water"]["water"~"^(river|canal|stream)$"](30.55,103.912,30.801,104.22);way["waterway"="riverbank"](30.55,103.912,30.801,104.22);relation["natural"="water"]["water"~"^(river|canal|stream)$"](30.55,103.912,30.801,104.22);relation["waterway"="riverbank"](30.55,103.912,30.801,104.22););',
    'approaches':'way["highway"~"^(cycleway|footway|path)$"]["bridge"](30.55,103.912,30.801,104.22)->.decks;node(w.decks)->.n;(way(bn.n)["highway"~"^(cycleway|footway|path|pedestrian|steps)$"];way["highway"="cycleway"](30.55,103.912,30.801,104.22););',
    'east':'way["highway"~"^(motorway|trunk|primary|secondary|tertiary)(_link)?$"](30.509,104.15,30.689,104.352);',
    'water':'way["waterway"~"^(river|canal|stream)$"](30.51,103.905,30.81,104.306);',
    'anchors':'way["highway"]["name"~"天府|锦城|益州|四环|华府|桂溪|吉泰|锦悦|锦尚|绕城|科华"](30.515,104.043,30.595,104.086);',
    'main':'way["highway"~"^(motorway|trunk|primary|secondary|tertiary)(_link)?$"](30.51,103.87,30.81,104.27);',
    'local':'way["highway"~"^(unclassified|residential|service|living_street|road|track|busway|pedestrian)$"](30.55,103.912,30.801,104.22);',
}
def download(host, target, key):
    out=target / (key+'.json.gz')
    if out.exists():
        print('Already present:',out)
        return
    q='[out:json][timeout:105];'+QUERIES[key]+'out geom qt;'
    req=request.Request('https://'+host+'/api/interpreter?'+parse.urlencode({'data':q}),headers={
        'User-Agent':'ChengduRoads/1.0 (single-city map; https://shrjy.pangruitao.com/)',
        'Accept-Encoding':'gzip',
    })
    with request.urlopen(req,timeout=145) as r:
        response=r.read()
        data=gzip.decompress(response) if response[:2]==b'\x1f\x8b' else response
        result=json.loads(data)
        if result.get('remark') or not result['elements']:
            raise ValueError(result.get('remark','empty response'))
        out.write_bytes(gzip.compress(data,mtime=0))
        print(out.name,len(result['elements']),result['osm3s']['timestamp_osm_base'],flush=True)
if __name__=='__main__':
    arg=ArgumentParser(description=__doc__)
    arg.add_argument('directory',type=Path)
    arg.add_argument('groups',choices=list(QUERIES),nargs='+')
    arg.add_argument('--host',default='overpass-api.de')
    args=arg.parse_args()
    args.directory.mkdir(parents=True,exist_ok=True)
    for item in args.groups:
        for attempt in range(4):
            try:
                download(args.host,args.directory,item)
                break
            except (urllib.error.URLError, TimeoutError, ConnectionError, json.JSONDecodeError) as exc:
                print(item,attempt,str(exc),flush=True)
                if attempt==3 or isinstance(exc,urllib.error.HTTPError) and exc.code<500 and exc.code!=429:
                    raise
                time.sleep(6*(attempt+1))
