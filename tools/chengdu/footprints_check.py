"""Audit the round trip of the shipped geometry and the current gameplay exclusions."""
import argparse
import json
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import shapely as s

from footprints_pack import exclude_sites,HEIGHT_SOURCES


def audit(folder,output):
    game=json.loads((folder/'playable.json').read_text(encoding='utf8'))
    expected=pq.read_table(folder/'indexed.parquet')
    excluded={}
    keep=exclude_sites(expected,game,excluded)
    assert len(keep)==len(expected),excluded
    keys=expected['key'].to_pylist()
    index={key:i for i,key in enumerate(keys)}
    assert len(index)==len(expected)
    p=s.from_wkb(expected['geom'].to_numpy())
    areas=s.area(p)
    centroids=s.centroid(p)
    x,z,h,levels,styles,src=(expected[k].to_numpy() for k in ['x8','z8','cm','levels','style','source'])
    delta=0
    model=expected['model'].to_numpy()
    origin=expected['origin'].to_numpy() if 'origin' in expected.column_names else np.zeros(len(model),'u1')
    with output.open(encoding='utf8') as f:
        header=next(f)
        assert all(name in header for name in ('ODbL-1.0','OpenStreetMap','8174931'))
        if np.any(model):
            assert '27992417.v2' in header and '7923866' in header
        if np.isin(model,[3,4]).any() or (origin==2).any():
            assert all(v in header for v in ('CBMF','18595960','3D-gloBFP','11397014'))
        batch=[]
        for line in f:
            if line.startswith(']}'):
                break
            data=json.loads(line.lstrip(','))
            props=data['properties']
            i=index.pop(data['id'])
            assert x[i]==round(props['x']*8) and z[i]==round(props['z']*8)
            assert h[i]==round(props['height_game_m']*100),data['id']
            assert levels[i]==props['storeys_game'] and styles[i]==props['facade']
            shape=('Overture / Shi et al. 2023' if src[i]==3 else 'OpenStreetMap','CMAB','CBMF')[origin[i]]
            assert props['shape_source']==shape,(data['id'],shape)
            if origin[i]:
                assert src[i]==3 and model[i]>0
            basis='estimated / '+HEIGHT_SOURCES[model[i]-1] if model[i] else (
                  'height tag','level tag','estimated','estimated')[src[i]]
            assert basis==props['height_basis'],(i,basis,props['height_basis'])
            batch.append((i,line.lstrip(',')))
            if len(batch)<2048 and index:
                continue
            ids=np.asarray([k for k,_ in batch])
            q=s.from_geojson([v for _,v in batch])
            projected=s.transform(q,lambda c:(c-[104.073,30.5425])*[95540,-109600])
            errors=s.hausdorff_distance(p[ids],projected)
            delta=max(delta,float(errors.max()))
            assert delta<.00008,delta
            assert np.all(s.is_valid(projected))
            assert np.all(s.distance(centroids[ids],s.centroid(projected))<.004)
            assert np.all(abs(s.area(projected)/areas[ids]-1)<.002)
            batch=[]
    assert not index,len(index)
    report={'features':len(keys),'gameConflicts':sum(excluded.values()),'roundTripHausdorffM':delta,
            'surfaceKm2':float(areas.sum()/1e6),'medianArea':float(np.median(areas)),
            'cells32m':len({(a//256,b//256) for a,b in zip(x,z)})}
    print(json.dumps(report,indent=2))
    (folder/'audit.json').write_text(json.dumps(report,indent=2),encoding='utf8')


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('directory',type=Path)
    p.add_argument('geojson',type=Path)
    a=p.parse_args()
    audit(a.directory,a.geojson)
