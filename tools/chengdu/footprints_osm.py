"""Filter OSM France's Sichuan regional PBF in game coordinates, without metadata."""
import argparse
import collections
import gzip
import hashlib
import json
from pathlib import Path

import osmium

KEYS=('building','building:part','landuse','leisure','natural')
TAGS=set(KEYS)|{'height','min_height','building:height','building:levels','levels',
                'building:min_level','roof:height','roof:levels','roof:shape',
                'amenity','office','shop','tourism','building:material',
                'building:colour','start_date','building:use'}


def coords(nodes):
    return [[round((p.lon-104.073)*95540,2), round((30.5425-p.lat)*109600,2)]
            for p in nodes if p.location.valid()]


def extract(source,folder):
    f=(osmium.FileProcessor(source).with_locations().with_areas(osmium.filter.KeyFilter(*KEYS))
       .with_filter(osmium.filter.EntityFilter(osmium.osm.AREA))
       .with_filter(osmium.filter.KeyFilter(*KEYS)))
    print('snapshot',f.header.get('osmosis_replication_timestamp'))
    count=collections.Counter()
    folder.mkdir(exist_ok=True,parents=True)
    with gzip.open(folder/'features.ndjson.gz','wt',compresslevel=1,encoding='utf8') as out:
        for o in f:
            for i,r in enumerate(o.outer_rings()):
                if not any(p.location.valid() and 103.89 < p.lon < 104.303 and
                           30.355 < p.lat < 30.819 for p in r):
                    continue
                tg={k:v for k,v in o.tags if k in TAGS}
                category='building' if 'building' in tg else 'part' if 'building:part' in tg else 'other'
                count[category]+=1
                # pyosmium area IDs encode a way as 2*id, a relation as 2*id+1.
                feature=[o.id,i,tg,coords(r),[coords(q) for q in o.inner_rings(r)]]
                out.write(json.dumps(feature,ensure_ascii=False,separators=(',',':'))+'\n')
    print(count,'input SHA-256',hashlib.sha256(source.read_bytes()).hexdigest())


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('source',type=Path)
    p.add_argument('directory',type=Path)
    a=p.parse_args()
    extract(a.source,a.directory)
