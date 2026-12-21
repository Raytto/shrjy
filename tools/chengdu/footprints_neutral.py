"""Check ordinary, text-free facades for urban public facilities.

This is a local QA join against the same PBF used for streets. No new web
queries, POI labels or facility categories are added to the game or public data.
Only the internal audit directory receives source IDs and coarse match codes.
"""
import argparse
import collections
import json
from pathlib import Path
import re

import numpy as np
import osmium as osm
import pyarrow.parquet as pq
import shapely as s

from footprints_osm import coords

NAMES=('name','name:zh','name:zh-Hans','name:en','alt_name','short_name','official_name')
FIELDS=('building','building:use','office','amenity','landuse','military','government',
        'public_building','emergency','diplomatic')
# Facilities, with transport stops/roads and administrative boundaries excluded.
RULES=[
    (6,r'军区|军队|军分区|军委|军检|陆军|海军|空军|武警|解放军|兵营|军营|军械|部队|国防动员|人武部|人民武装|军事|警备区|\b(?:military|army|armed police|barracks)\b'),
    (5,r'消防|应急救援|救援大队|\bfire (?:station|brigade|department)\b'),
    (4,r'法院|法庭|检察|司法|监狱|看守所|拘留所|强制隔离|戒毒|监所|\b(?:court|courthouse|prison|procuratorate)\b'),
    (3,r'公安|派出所|交警|交通警察|交通管理局|警务|警察|警署|特警|巡警|民警|治安|刑侦|刑警|警校|车管所|车辆管理所|警卫|\bpolice\b'),
    (2,r'中共|共产党|党委|党工委|党政|党校|党群|党支部|党组|党建|团委|共青团|纪委|纪检|监察委员会|政协|人大常委|人民代表大会|统战部|组织部|宣传部|省委|区委|县委|镇委|市委|\bcommunist party\b'),
    (1,r'机关|政府|政务|行政|市政|管委会|管理委员会|人民大会堂|人民公社|街道办|办事处|村委会|居委会|居民委员会|村民委员会|社区委员会|市民中心|政法|税务|国税|地税|海关|使馆|领馆|执法|城管|国土|民政|省厅|保密局|信访|市场监督|工商所|分局|财政|审计|管理局|管理所|服务局|发改委|统计局|气象局|应急管理|外事办|国家安全|政务服务|不动产登记|人力资源和社会保障|住房和城乡建设|卫健委|(?:市|区|县|镇|省|街道).{0,16}(?:委办|委员会|局|厅|管理处|规划所|办公厅|办公室|指挥部)(?:$|机关|大楼|大院|办公楼|住宅区|宿舍)|\b(?:government|town hall|city hall|public administration|municipal|customs|embassy|consulate|district office)\b')
]
RULES=[(k,re.compile(expr,re.I)) for k,expr in RULES]


def category(tags):
    kinds={tags.get(k,'') for k in FIELDS}
    if tags.get('military') not in ('','no',None) or 'military' in kinds:
        return 6
    if kinds&{'fire_station','fire_brigade','rescue_station'}:
        return 5
    if kinds&{'courthouse','prison','detention_centre','judicial','prosecutor'}:
        return 4
    if kinds&{'police','police_station','police_office','police_box','border_control'}:
        return 3
    if tags.get('office')=='political_party':
        return 2
    if any(tags.get(k) for k in ('highway','railway','public_transport','boundary','waterway')):
        return 0
    for key in NAMES:
        text=tags.get(key)
        if not text:
            continue
        for code,pattern in RULES:
            if pattern.search(text):
                return code
    if tags.get('government') or tags.get('diplomatic') or kinds&{'government','townhall','embassy','consulate','customs','diplomatic'}:
        return 1
    if kinds&{'public','civic','community_centre','public_building'}:
        return 7
    return 0


def facilities(source):
    ways=osm.filter.KeyFilter(*(FIELDS+NAMES))
    stream=(osm.FileProcessor(source).with_locations().with_areas(ways)
            .with_filter(osm.filter.EntityFilter(osm.osm.AREA|osm.osm.NODE))
            .with_filter(osm.filter.KeyFilter(*(FIELDS+NAMES))))
    for o in stream:
        if o.is_node():
            pos=o.location
            if not pos.valid() or not (103.88<pos.lon<104.32 and 30.345<pos.lat<30.83):
                continue
            code=category(o.tags)
            if code:
                yield code,'n'+str(o.id),s.Point((pos.lon-104.073)*95540,(30.5425-pos.lat)*109600)
        else:
            code=category(o.tags)
            if not code:
                continue
            for j,ring in enumerate(o.outer_rings()):
                if not any(q.location.valid() and 103.88<q.lon<104.32 and 30.345<q.lat<30.83 for q in ring):
                    continue
                p=s.Polygon(coords(ring),[coords(q) for q in o.inner_rings(ring)])
                if not p.is_valid:
                    p=s.make_valid(p)
                if p.is_empty:
                    continue
                yield code,('r' if o.id&1 else 'w')+str(o.id//2)+(f'-{j}' if j else ''),p


def broad(layer):
    for block in pq.ParquetFile(layer).iter_batches(batch_size=4096,columns=['id','geom','Function']):
        ids,geom,usage=[block.column(k).to_numpy(zero_copy_only=False) for k in ('id','geom','Function')]
        for i in np.flatnonzero(usage=='Public service'):
            yield 8,ids[i],s.from_wkb(geom[i])


def predictions(layer):
    # Coarse model predictions, kept separate from confirmed OSM tags.
    for block in pq.ParquetFile(layer).iter_batches(batch_size=4096,columns=['id','geom','review_code']):
        ids,geom,codes=[block.column(k).to_numpy(zero_copy_only=False) for k in ('id','geom','review_code')]
        for i in np.flatnonzero(codes):
            assert codes[i] in (9,10)
            yield int(codes[i]),ids[i],s.from_wkb(geom[i])


def row(code,rec,p):
    c=p.centroid
    return dict(code=code,id=rec,x=round(c.x,2),z=round(c.y,2),bounds=[round(v,2) for v in p.bounds])


def records(items,path):
    with path.open('w',encoding='utf8',newline='\n') as f:
        for code,rec,p in items:
            f.write(json.dumps(row(code,rec,p),separators=(',',':'))+'\n')


def collect(args):
    args.work.mkdir(parents=True,exist_ok=True)
    pool=list(facilities(args.pbf))
    records(pool,args.work/'areas.ndjson')
    if args.cmab:
        extra=list(broad(args.cmab))
        records(extra,args.work/'cmab-public.ndjson')
        pool+=extra
    if args.cbmf:
        extra=list(predictions(args.cbmf))
        records(extra,args.work/'cbmf-public.ndjson')
        pool+=extra
    print('Source features',dict(sorted(collections.Counter(k for k,_,_ in pool).items())),flush=True)
    fields=['key','id','origin','source','style','geom']
    table=pq.read_table(args.index,columns=fields)
    c={k:table[k].to_numpy() for k in fields}
    polys=s.from_wkb(c['geom'])
    index=s.STRtree(polys)
    joined=collections.defaultdict(list)
    for code,rec,p in pool:
        if p.geom_type=='Point':
            ids=index.query(p,predicate='intersects')
            if not len(ids):
                nearest=index.nearest(p)
                if p.distance(polys[nearest])<=25:
                    joined[int(nearest)].append((code,rec,2))
                continue
        else:
            ids=index.query(p,predicate='intersects')
            if len(ids):
                share=s.area(s.intersection(polys[ids],p))/np.maximum(1,s.area(polys[ids]))
                ids=ids[(share>=.2)|s.covers(p,s.centroid(polys[ids]))]
        for i in ids:
            joined[int(i)].append((code,rec,1))
    stats=collections.Counter()
    counts=collections.Counter()
    with (args.work/'buildings.ndjson').open('w',encoding='utf8',newline='\n') as f:
        for i,refs in sorted(joined.items()):
            code,rec,certainty=min(refs,key=lambda q:(q[0]>=7,q[2],q[0]))
            q=row(code,c['id'][i],polys[i])
            q.update(game_key=c['key'][i],area_id=rec,match=certainty)
            f.write(json.dumps(q,separators=(',',':'))+'\n')
            layer=('CMAB' if c['origin'][i]==1 else 'CBMF' if c['origin'][i]==2 else
                   'Shi' if c['source'][i]==3 else 'OSM')
            counts[code]+=1
            stats[layer]+=1
            stats['direct' if certainty==1 else 'nearPoint']+=1
            assert 0<=c['style'][i]<=7
    report={'source':dict(sorted(collections.Counter(k for k,_,_ in pool).items())),
            'matchedBuildings':len(joined),'codes':dict(sorted(counts.items())),'layers':dict(stats)}
    (args.work/'counts.json').write_text(json.dumps(report,indent=2),encoding='utf8')
    print(json.dumps(report))


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pbf',type=Path)
    parser.add_argument('index',type=Path)
    parser.add_argument('work',type=Path)
    parser.add_argument('--cmab',type=Path,help='Local roofs.parquet from footprints_supplement.py')
    parser.add_argument('--cbmf',type=Path,help='Local CBMF roofs.parquet with coarse QA codes')
    collect(parser.parse_args())
