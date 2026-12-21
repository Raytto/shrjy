"""Prepare reproducible game footprints. Separate measured-tag, level and missing heights."""
from __future__ import annotations

import argparse
import collections
import gzip
import json
import math
from pathlib import Path
import re
import zlib

import numpy as np
import pyarrow as pa
import pyarrow.parquet as pq
import shapely as s

from south_layout import BOUNDARY

DOI='doi:10.5281/zenodo.8174931'
FLOOR=[3.04,3.16,3.12,3.20,3.96,3.84,3.72,5.25]
INDUSTRY={'industrial','warehouse','factory','hangar','barn','storage_tank'}
RETAIL={'supermarket','retail','mall','kiosk'}
BUSINESS={'office','commercial','hotel','financial','government','public','civic','bank'}
HOUSE={'house','detached','bungalow','hut','semidetached_house','terrace','gatehouse','shed'}
CAMPUS={'school','university','college','dormitory','hospital','kindergarten','clinic','library'}
EXCLUDE={'no','roof','greenhouse','carport','bridge','tunnel','grandstand','stadium'}
LAND={'residential','commercial','industrial','retail','farmland','forest','grass','meadow','railway'}
GREEN={'park','garden','pitch','golf_course','stadium','playground','track'}


def number(value,maxval=600):
    if not value:
        return 0
    match=re.fullmatch(r'(\d+(?:[.,]\d+)?)\s*(?:m|米)?',value.strip(),re.I)
    if match:
        n=float(match[1].replace(',','.'))
        if 0<n<=maxval:
            return n
    return 0


def category(tags,land):
    t=tags.get('building:use') or tags.get('building')
    if t in INDUSTRY or t in BUSINESS or t in HOUSE or t in CAMPUS or t in RETAIL:
        return t
    if tags.get('office') and tags['office']!='no':
        return 'office'
    if tags.get('shop') and tags['shop']!='no':
        return 'retail'
    if tags.get('amenity') in CAMPUS or tags.get('amenity') in BUSINESS:
        return tags['amenity']
    if t in (None,'yes','construction','residential'):
        return land or t or 'unknown'
    return t


def rough_height(t,land,area,x,z,seed,year,source,levels,height):
    """Visual archetypes. These numbers are game assumptions, not surveyed storeys."""
    old=math.hypot(x+931,z+12910)<6270 or (z<-9000 and land=='residential')
    new=z>-8030 and abs(x+360)<6360
    # Consistent massing within each group of blocks. Stable variety within a group.
    block=((x//213)*81401+(z//181)*2273)%113
    low=area<135 or t in HOUSE or land=='farmland' and area<250
    clear=height or levels*3.2
    if t in INDUSTRY or (area>5800 and (not old and not new or land=='industrial')):
        sty=7
        guess=1+(area>1900)+(seed%8==1)
    elif t in RETAIL or (area>4300 and t not in BUSINESS and t not in CAMPUS):
        sty=6
        guess=1 if area<420 else 2+seed%3
    elif t in BUSINESS and not low or clear>132:
        sty=4+int(block%3==0)
        if area>5500:
            guess=6+seed%8
        elif new and abs(x+420)<2300 or old and area>900:
            guess=10+block%15+seed%4
        else:
            guess=5+block%9+seed%4
    elif t in CAMPUS:
        sty=2 if old else 5 if t in {'hospital','university'} and area>1000 else 3
        guess=(3 if t=='kindergarten' else 4+seed%3 if area>180 else 2)
    elif low:
        sty=int(block%3)
        guess=(1 if area<68 or t in {'bungalow','shed','gatehouse'} else 2+int(seed%5==0))
    else:
        flat=(t=='apartments' or land=='residential')
        if flat and new and area>350:
            guess=13+block%16+seed%3
        elif flat and area>380 and (not old or block%7==0):
            guess=9+block%12+seed%3
        elif flat:
            guess=5+block%3+int(seed%6==0)
        elif old:
            guess=3+block%4+int(seed%4==0)
        elif new and area>480:
            guess=7+block%10+seed%3
        else:
            guess=2+block%3+int(area>520)
        sty=int(block%3) if old else 3
    if not levels:
        levels=round(height/FLOOR[sty]) if height else guess
    levels=max(1,min(156,int(round(levels))))
    if sty<=3 and (levels>=10 or year>=2007 or new and levels>3):
        sty=3
    elif sty==3 and (0<year<1998 or levels<=2):
        sty=int(block%3)
    return sty,levels


def ring_boundary(survey):
    ring=max(s.line_merge(s.MultiLineString(survey['ring'])).geoms,key=lambda l:l.length)
    assert ring.is_ring and 80000<ring.length<90000
    return s.Polygon(ring)


def read_data(folder,scope):
    shapes,tags,ident,parts,land=[],[],[],[],[]
    with gzip.open(folder/'features.ndjson.gz','rt',encoding='utf8') as f:
        for line in f:
            id_,i,t,r,holes=json.loads(line)
            if len(r)<4:
                continue
            p=s.Polygon(r,holes)
            if 'building' in t:
                shapes.append(p)
                tags.append(t)
                ident.append(('r' if id_&1 else 'w')+str(id_//2)+(f'-{i}' if i else ''))
            elif 'building:part' in t and (t.get('height') or t.get('building:levels')):
                parts.append((p,t))
            elif t.get('landuse') in LAND or t.get('leisure') in GREEN or t.get('natural') in {'water','wood','wetland'}:
                land.append((p,t.get('landuse') or t.get('leisure') or t.get('natural')))
    osm_count=len(shapes)
    for key in [464,465]:
        table=pq.read_table(folder/f'east-{key}.parquet')
        src=table.column('sources').combine_chunks()
        assert np.all(src.value_lengths().to_numpy()==1)
        index=src.values.field('dataset').to_numpy(zero_copy_only=False)==DOI
        table=table.filter(index)
        ps=s.from_wkb(table.column('geometry').to_numpy())
        ps,ix=s.get_parts(ps,return_index=True)
        ps=s.transform(ps,lambda c:(c-[104.073,30.5425])*[95540,-109600])
        ids=np.asarray(table['id'].to_pylist(),dtype=object)[ix]
        shapes.extend(ps)
        ident.extend(ids)
        tags.extend([{}]*len(ps))
    polys=np.asarray(shapes,dtype=object)
    points=s.centroid(polys)
    hit=s.contains_xy(scope,s.get_x(points),s.get_y(points))
    return (polys[hit],np.asarray(tags,dtype=object)[hit],np.asarray(ident,dtype=object)[hit],
            np.arange(len(shapes))[hit]>=osm_count,parts,land)


def assignments(polys,centres,land,parts,tags):
    """Use the most specific enclosing land use. A roof part is not another building."""
    kinds=np.full(len(polys),'',dtype=object)
    p=np.asarray([g for g,t in land]);types=np.asarray([t for g,t in land],dtype=object)
    valid=s.is_valid(p)
    p,types=p[valid],types[valid]
    a,b=s.STRtree(p).query(centres,predicate='within')
    order=np.argsort(-s.area(p)[b],kind='stable')
    kinds[a[order]]=types[b[order]]
    # Only consider a near-coincident building:part, never a chimney or a tall
    # tower on a wide shopping mall podium. Keep inherited data distinguishable.
    p=np.asarray([g for g,t in parts]);ptags=[t for g,t in parts]
    a,b=s.STRtree(p).query(polys,predicate='intersects')
    pairs=[]
    for i,j in zip(a,b):
        if not tags[i] or not p[j].is_valid or not polys[i].is_valid:
            continue
        ratio=p[j].intersection(polys[i]).area/max(polys[i].area,p[j].area,1)
        if ratio>=.85:
            pairs.append((ratio,i,j))
    for ratio,i,j in sorted(pairs):
        t,u=tags[i],ptags[j]
        if not t.get('height') and u.get('height'):
            t['part_height']=u['height']
        if not t.get('building:levels') and u.get('building:levels'):
            t['part_levels']=u['building:levels']
    return kinds


def snap_polygons(polys,ml):
    # Preserve arbitrary concave outlines and courtyards. The 4-corner codec
    # is used only when all four sides pass a geometry/deviation test.
    p=s.simplify(polys,np.where(ml,.39,.16),preserve_topology=True)
    p=s.set_precision(p,.125)
    keep=(s.get_type_id(p)==3)&~s.is_empty(p)&(s.get_num_coordinates(p)<249)&(s.area(p)>=7.5)
    p=p[keep]
    result=s.orient_polygons(p,exterior_cw=False)
    ext=s.bounds(result)
    xz=np.rint((ext[:,:2]+ext[:,2:])*4).astype(np.int64)
    rect=np.zeros(len(p),dtype=np.uint32)
    q=np.flatnonzero(s.get_num_coordinates(p)==5)
    u=s.get_coordinates(p[q]).reshape(-1,5,2)[:,:4]
    # Use the mean of opposite edges. Reject trapezoids and skew quads.
    e=np.roll(u,-1,axis=1)-u
    wide=np.square(e[:,0]-e[:,2]).sum(axis=1)<np.square(e[:,1]-e[:,3]).sum(axis=1)
    u[wide]=np.roll(u[wide],-1,axis=1)
    a=(u[:,1]-u[:,0]+u[:,2]-u[:,3])/2
    b=(u[:,2]-u[:,1]+u[:,3]-u[:,0])/2
    w=np.rint(np.linalg.norm(a,axis=1)*8).astype(np.int64)
    d=np.rint(np.linalg.norm(b,axis=1)*8).astype(np.int64)
    code=np.rint((np.arctan2(a[:,1],a[:,0])%np.pi)*2048/np.pi).astype(np.int64)%2048
    direction=np.column_stack((np.cos(code*np.pi/2048),np.sin(code*np.pi/2048)))
    U=direction*w[:,None]/16
    V=np.column_stack((-direction[:,1],direction[:,0]))*d[:,None]/16
    center=xz[q]/8
    vertices=np.stack((center-U-V,center+U-V,center+U+V,center-U+V),axis=1)
    diff=np.linalg.norm(u[:,:,None,:]-vertices[:,None,:,:],axis=-1).min(axis=2).max(axis=1)
    fit=(w>0)&(w<=2047)&(d>0)&(d<=1023)&(diff<=np.where(ml[keep][q],.46,.20))
    result[q[fit]]=s.polygons(vertices[fit])
    rect[q[fit]]=(w[fit]|(d[fit]<<11)|(code[fit]<<21)).astype(np.uint32)
    return result,rect,xz,keep

def collect(folder):
    def status(*a): print(*a,flush=True)
    with (folder/'playable.json').open(encoding='utf8') as f:
        survey=json.load(f)
    ring=ring_boundary(survey)
    scope=ring.union(BOUNDARY)
    s.prepare(scope);s.prepare(ring)
    p,tags,ids,ml,parts,land=read_data(folder,scope)
    centers=s.centroid(p)
    ring_zone=s.contains_xy(ring,s.get_x(centers),s.get_y(centers))
    south=np.flatnonzero(~ring_zone)
    lanes=np.asarray([q[:4] for q in survey['lines'] if q[5]=='road' and max(q[1],q[3])>-5900])
    road=s.linestrings(lanes.reshape(-1,2,2))
    nearby=s.STRtree(road).query(centers[south],predicate='dwithin',distance=163)[0]
    selected=ring_zone.copy()
    selected[south[nearby]]=True
    # Include continuous infill within the actual southern avenue sector.
    selected|=(np.abs(s.get_x(centers)+136)<2670)&(s.get_y(centers)>2070)&(s.get_y(centers)<16640)
    p,tags,ids,ml,ring_zone=[a[selected] for a in (p,tags,ids,ml,ring_zone)]
    total=len(p)
    stats={'total':total,'osm':int((~ml).sum()),'ml':int(ml.sum()),'ring':int(ring_zone.sum()),
           'rawHeight':sum(bool(number(t.get('height'))) for t in tags),
           'rawLevelsOnly':sum(not number(t.get('height')) and bool(number(t.get('building:levels'),156)) for t in tags)}
    status('Requested area',stats)
    areas=s.area(p)
    valid=s.is_valid(p)&(areas>=np.where(ml,12,8))
    valid&=np.asarray([t.get('building') not in EXCLUDE and number(t.get('min_height'))<2.5
                       and not number(t.get('building:min_level')) for t in tags])
    invalid=int((~valid).sum())
    p,tags,ids,ml,ring_zone=[a[valid] for a in (p,tags,ids,ml,ring_zone)]
    centers=s.centroid(p)
    kinds=assignments(p,centers,land,parts,tags)
    # Do not turn lawns, basketball courts or a railway platform into houses
    # just because the satellite extraction contains a rectangular patch.
    skip=ml&np.isin(kinds,list(GREEN|{'water','wood','wetland','railway','forest','grass','meadow'}))
    p,tags,ids,ml,ring_zone,kinds=[a[~skip] for a in (p,tags,ids,ml,ring_zone,kinds)]
    status('Discarded ancillary, non-ground, invalid or tiny features',invalid,'park false-positive screen',int(skip.sum()))
    original=s.area(p)
    p,rect,xz,valid=snap_polygons(p,ml)
    tags,ids,ml,ring_zone,kinds,original=[a[valid] for a in (tags,ids,ml,ring_zone,kinds,original)]
    a=s.area(p)
    ext=s.bounds(p)
    keep=(np.hypot(ext[:,2]-ext[:,0],ext[:,3]-ext[:,1])<690)&(np.abs(1-a/original)<.18)
    p,tags,ids,ml,ring_zone,kinds,a,rect,xz,original=[q[keep] for q in (p,tags,ids,ml,ring_zone,kinds,a,rect,xz,original)]
    status('Polygons',len(p),'short rectangles',int((rect!=0).sum()))
    source=np.zeros(len(p),dtype='u1')
    prop=np.zeros(len(p),dtype='u1')
    look=np.zeros(len(p),dtype='u1')
    floors=np.zeros(len(p),dtype='u1')
    cm=np.zeros(len(p),dtype='u2')
    seeds=np.zeros(len(p),dtype='u4')
    usage=[]
    for j,t in enumerate(tags):
        x,z=xz[j]/8
        landuse=kinds[j]
        use=category(t,landuse)
        usage.append(use)
        n=zlib.crc32(ids[j].encode('ascii'))
        seeds[j]=n
        height=number(t.get('height')) or number(t.get('building:height'))
        levels=number(t.get('building:levels'),156) or number(t.get('levels'),156)
        if height<2:
            height=number(t.get('part_height'))
            if height>=2: prop[j]=1
        if not levels:
            levels=number(t.get('part_levels'),156)
            if levels and not height: prop[j]=1
        if height<2: height=0
        c=3 if ml[j] else 0 if height else 1 if levels else 2
        source[j]=c
        yr=number((t.get('start_date') or '')[:4],2035)
        style,count=rough_height(use,landuse,a[j],x,z,n,yr,c,levels,height)
        look[j]=style
        floors[j]=count
        cm[j]=round(height*100) if height else round(count*FLOOR[style]*100)
    # Borrow typical heights from nearby, comparable mapped buildings.
    # This is still source 2/3 (inference), never counted as observed floors.
    known=np.flatnonzero((source<=1)&(cm>270))
    refs=collections.defaultdict(list)
    for i in known:
        x,z=xz[i]//1800
        refs[x,z].append(i)
    nearest=0
    for i in np.flatnonzero((source>1)&(a>120)):
        x,z=xz[i]//1800
        matches=[]
        for u in range(x-1,x+2):
            for v in range(z-1,z+2):
                for j in refs.get((u,v),()):
                    if a[j]<a[i]*.61 or a[j]>a[i]*1.64: continue
                    if look[i]!=look[j] and not (look[i]<=3 and look[j]<=3): continue
                    d=(xz[j,0]-xz[i,0])**2+(xz[j,1]-xz[i,1])**2
                    if d<=1650**2: matches.append((d,j))
        if not matches: continue
        matches.sort()
        if len(matches)<2 and matches[0][0]>520**2: continue
        chosen=[int(floors[j]) for _,j in matches[:5]]
        count=sorted(chosen)[len(chosen)//2]
        if count>53: continue
        if count>9 and look[i]<3: look[i]=3
        floors[i]=count
        cm[i]=round(count*FLOOR[look[i]]*100)
        prop[i]=2
        nearest+=1
    stats.update({'geometryRejected':invalid,'parkScreen':int(skip.sum()),'valid':len(p),
                  'simplificationRejected':total-invalid-int(skip.sum())-len(p),'nearest':nearest})
    status('Classified',stats)
    data=pa.table({'id':pa.array(ids),'ring':ring_zone,'source':source,'prop':prop,'seed':seeds,
                   'use':pa.array(usage),'style':look,'levels':floors,'cm':cm,
                   'x8':xz[:,0].astype('i4'),'z8':xz[:,1].astype('i4'),'rect':rect,
                   'raw_area':original,'geom':pa.array(s.to_wkb(p),type=pa.binary())})
    pq.write_table(data,folder/'candidates.parquet',compression='zstd')
    (folder/'source-counts.json').write_text(json.dumps(stats,indent=2),encoding='utf8')


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('directory',type=Path)
    collect(p.parse_args().directory)
