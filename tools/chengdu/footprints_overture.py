"""Read only Chengdu row groups from the Overture 2026-12-16 building release."""
from pathlib import Path
import argparse, concurrent.futures, json, time, urllib.request
import pyarrow as pa
import pyarrow.compute as pc
import pyarrow.parquet as pq

BASE="https://stac.overturemaps.org/2026-12-16.0/buildings/building/"
BBOX=(103.89,30.355,104.306,30.82)
def get(url,start=None,end=None):
    for attempt in range(3):
        try:
            q=urllib.request.Request(url,headers={} if start is None else {"Range":f"bytes={start}-{end}"})
            with urllib.request.urlopen(q,timeout=55) as r:
                if start is not None and (r.status!=206 or not r.headers.get('Content-Range','').startswith(f"bytes {start}-{end}/")):
                    raise ValueError('server rejected requested byte interval')
                return r.read()
        except (OSError,ValueError):
            if attempt==2: raise

def source(directory,i):
    key=f"{i:05d}"
    def cache(filename,downloader):
        path=directory/filename
        if not path.is_file():
            data=downloader()
            path.write_bytes(data)
            return data
        return path.read_bytes()
    item=json.loads(cache(f'item-{key}.json',lambda:get(f'{BASE}{key}/{key}.json')))
    asset=item['assets']['aws']
    size=asset['file:size']
    url=asset['href']
    print(key,url,size,flush=True)
    footer=cache(f'meta-{i}.bin',lambda:get(url,size-1048576,size-1))
    m=pq.read_metadata(pa.BufferReader(footer))
    groups=[]
    for j in range(m.num_row_groups):
        row=m.row_group(j)
        fields={row.column(n).path_in_schema:row.column(n).statistics for n in range(row.num_columns)}
        x,y,X,Y=BBOX
        if fields['bbox.xmin'].min<X and fields['bbox.xmax'].max>x and fields['bbox.ymin'].min<Y and fields['bbox.ymax'].max>y:
            groups.append(j)
    source=bytearray(size)
    source[:4]=b'PAR1'
    source[-len(footer):]=footer
    def block(j):
        row=m.row_group(j)
        columns=[row.column(k) for k in range(m.num_columns)]
        def start(c): return c.dictionary_page_offset if c.has_dictionary_page else c.data_page_offset
        a=min(map(start,columns))
        b=max(start(c)+c.total_compressed_size for c in columns)
        data=cache(f'rg-{i}-{j}.bin',lambda:get(url,a,b-1))
        assert len(data)==b-a
        source[a:b]=data
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        list(pool.map(block,groups))
    reader=pq.ParquetFile(pa.BufferReader(source))
    out=None
    total=0
    try:
        for j in groups:
            table=reader.read_row_group(j,columns=['id','sources','height','num_floors','subtype','class','geometry','bbox','is_underground'])
            bbox=table.column('bbox').combine_chunks()
            mask=pc.and_(pc.and_(pc.less(bbox.field('xmin'),X),pc.greater(bbox.field('xmax'),x)),
                         pc.and_(pc.less(bbox.field('ymin'),Y),pc.greater(bbox.field('ymax'),y)))
            subset=table.filter(mask)
            total+=len(subset)
            if not out:
                out=pq.ParquetWriter(directory/f'east-{i}.parquet',subset.schema,compression='zstd')
            out.write_table(subset)
    finally:
        if out:out.close()
    print('groups',len(groups),'selected',total,flush=True)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('directory',type=Path)
    directory=p.parse_args().directory
    directory.mkdir(exist_ok=True,parents=True)
    for i in (464,465):source(directory,i)
