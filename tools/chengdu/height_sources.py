"""Match open height estimates to the existing game parcels, without replacing
height/level tags. Optional input files are local copies of the data named in
tools/chengdu/height_sources.md. No game runtime fetches a building or a height tile.

Work in metres in the existing Chengdu projection. Raster samples are a
neighbourhood covariate, never a spot elevation. Vector matches use real
footprint overlap, not the nearest point alone.
"""
from __future__ import annotations

import argparse
import collections
import json
import math
from pathlib import Path
import time

import numpy as np
import pyarrow as pa
import pyarrow.parquet as pq
from scipy.spatial import cKDTree
import shapely as sh

from footprints_collect import BUSINESS, RETAIL, CAMPUS, HOUSE, INDUSTRY

X0,Z0,SX,SZ=104.073,30.5425,95540.,109600.


def geo(x,z):
    return X0+x/SX,Z0-z/SZ


def elapsed(*args):
    print(time.strftime('%H:%M:%S'), *args, flush=True)


def raster_profile(x,z,files):
    """Sample only a compact window of each CNBH 10 m tile (EPSG 32648).

    Pixels also have values between buildings. Never treat a non-zero pixel
    as proof of a building. Use the local median and a 9-point spread.
    """
    import rasterio
    import pyproj
    values=np.full((len(x),9),np.nan,dtype='f4')
    for path in files:
        with rasterio.open(path) as t:
            assert t.crs.to_epsg()==32648 and t.res==(10.,10.)
            proj=pyproj.Transformer.from_crs(4326,t.crs,always_xy=True)
            u,v=proj.transform(*geo(x,z))
            u=np.floor((u-t.transform.c)/10).astype('i4')
            v=np.floor((t.transform.f-v)/10).astype('i4')
            a,b=max(0,u.min()-2),max(0,v.min()-2)
            w,h=min(t.width,u.max()+3)-a,min(t.height,v.max()+3)-b
            if w<=0 or h<=0:
                continue
            block=t.read(1,window=rasterio.windows.Window(a,b,w,h))
            for i in range(9):
                p=u-a+i%3-1
                q=v-b+i//3-1
                m=(p>=0)&(q>=0)&(p<w)&(q<h)
                s=block[q[m],p[m]]
                values[m,i]=np.where((s>=1)&(s<=350),s,values[m,i])
    valid=np.isfinite(values).sum(axis=1)>=4
    result=np.full((len(x),2),np.nan,dtype='f4')
    result[valid,0]=np.nanmedian(values[valid],axis=1)
    result[valid,1]=np.nanstd(values[valid],axis=1)
    return result


def open_layer(path,field,layer=None):
    """Open only a Chengdu rectangle. Ignore attachments and personal fields."""
    import pyogrio as ogr
    import pyproj
    meta=ogr.read_info(path,layer=layer)
    if not meta['crs']:
        raise ValueError('Missing CRS in '+str(path))
    names=meta['fields']
    name=next(k for k in names if k.lower()==field.lower())
    reverse=pyproj.Transformer.from_crs(4326,meta['crs'],always_xy=True)
    project=pyproj.Transformer.from_crs(meta['crs'],4326,always_xy=True)
    box=reverse.transform_bounds(103.895,30.34,104.315,30.824)
    data=ogr.raw.read(path,layer=layer,bbox=box,columns=[name])
    shapes=sh.from_wkb(data[2],on_invalid='ignore')
    y=np.asarray(data[3][0],dtype='f8')

    def transform(lon,lat):
        x,z=project.transform(lon,lat)
        return (x-X0)*SX,(Z0-z)*SZ

    shapes=sh.transform(shapes,transform,interleaved=False)
    a=sh.area(shapes)
    ok=(y>=2.45)&(y<=385)&(a>9)&(a<250000)&np.isfinite(a)&np.isfinite(y)
    y,shapes=y[ok],shapes[ok]
    bad=~sh.is_valid(shapes)
    shapes[bad]=sh.make_valid(shapes[bad])
    elapsed(path.name,'features',len(shapes),'repaired topology',int(bad.sum()),meta['crs'][:55])
    return shapes,y


def registration(plots,others):
    """Measure residual translation against clear, isolated OSM footprints.
    No datum shift is applied implicitly. Reject obviously misaligned layers.
    """
    def sample(p):
        area=sh.area(p)
        ok=(area>=130)&(area<=3200)
        return sh.get_coordinates(sh.centroid(p[ok])),area[ok]
    a,area=sample(plots)
    b,area_b=sample(others)
    if not len(a) or not len(b):
        raise ValueError('Insufficient local coverage')
    ref=cKDTree(b)
    d,i=ref.query(a,k=2)
    ratio=area/area_b[i[:,0]]
    keep=(d[:,0]<16)&(d[:,1]>2*d[:,0])&(ratio>.65)&(ratio<1.5)
    residual=(a-b[i[:,0]])[keep]
    if len(residual)<200:
        raise ValueError('Too few unambiguous control points to compare layers')
    offset=np.median(residual,axis=0)
    summary={'controls':len(residual),'median_residual_xz_m':offset.round(2).tolist(),
             'median_distance_m':round(float(np.median(d[keep,0])),2)}
    if np.linalg.norm(offset)>5.5:
        raise ValueError('Check source datum before using this layer: '+str(summary))
    return summary


def overlap(plots,others,height):
    """Within each tile compare candidate polygons by IoU, overlap of the
    smaller footprint and area ratio. Reject a large shared podium containing
    several small unrelated towers. A missing match stays missing.
    """
    tree=sh.STRtree(others)
    area=sh.area(plots)
    area_b=sh.area(others)
    out=np.zeros((len(plots),3),dtype='f4')
    out[:,0]=np.nan
    for start in range(0,len(plots),3000):
        i,j=tree.query(plots[start:start+3000])
        i+=start
        ratio=area[i]/np.maximum(.01,area_b[j])
        good=(ratio>=.47)&(ratio<=2.12)
        i,j=i[good],j[good]
        if not len(i):
            continue
        common=sh.area(sh.intersection(plots[i],others[j]))
        iou=common/np.maximum(.01,area[i]+area_b[j]-common)
        small=common/np.minimum(area[i],area_b[j])
        keep=(iou>=.38)&(small>=.62)
        if not np.any(keep):
            continue
        i,j,iou,small=i[keep],j[keep],iou[keep],small[keep]
        # Geometric agreement only. Never prefer a roof because its
        # estimated height happens to resemble the target label.
        order=np.lexsort((j,-small,-iou,i))
        choose=order[np.r_[True,np.diff(i[order])!=0]]
        out[i[choose],:]=np.column_stack((height[j[choose]],iou[choose],small[choose]))
    return out


def classes(usage):
    use=np.asarray(usage,dtype=object)
    kind=np.zeros(len(use),np.int8)
    for code,pool in enumerate((HOUSE,{'residential','apartments','flats'},
                                BUSINESS,RETAIL,INDUSTRY,CAMPUS,
                                {'farmland','forest','grass','park','meadow'}),1):
        kind[np.isin(use,list(pool))]=code
    return kind


def analogues(x,z,area,ratio,kind,source,raw,training):
    """Weighted median of up to 8 peers. Limit distance, shape ratio,
    quantity and use mismatch independently. Geometry enters without a
    guessed floor count or a style chosen from the hidden test heights.
    """
    candidates=np.flatnonzero(training&(source<=1)&(raw>=2.45)&(raw<350))
    xy=np.column_stack((x,z))
    result=np.zeros((len(x),5),dtype='f4')
    result[:,0]=np.nan
    if not len(candidates):
        return result
    tree=cKDTree(xy[candidates])
    k=min(56,len(candidates))
    for start in range(0,len(x),10000):
        take=slice(start,start+10000)
        # Preserve the neighbour axis even in a tile with one known roof.
        d,index=tree.query(xy[take],k=[1] if k==1 else k)
        ids=candidates[index]
        a=kind[take,None];b=kind[ids]
        diff=np.abs(np.log(area[take,None]/area[ids]))
        shape=np.abs(np.log(ratio[take,None]/ratio[ids]))
        near=(a==b)|((a==0)|(b==0))
        comp=np.where(a==b,1.,np.where(near,.59,.1))
        score=comp*np.exp(-d/235-2.2*diff-1.27*shape)*np.where(source[ids]==0,1.,.63)
        score[(d>905)|(diff>.79)|(shape>.85)|(~near)]=0
        pick=np.argpartition(-score,min(k,8)-1,axis=1)[:,:8]
        w=np.take_along_axis(score,pick,axis=1)
        w[w<.019]=0
        values=np.take_along_axis(raw[ids],pick,axis=1)
        order=np.argsort(values,axis=1)
        sorted_w=np.take_along_axis(w,order,axis=1)
        weight=sorted_w.sum(axis=1)
        m=(np.cumsum(sorted_w,axis=1)<.5*weight[:,None]).sum(axis=1)
        median=np.take_along_axis(np.take_along_axis(values,order,axis=1),m[:,None],axis=1).ravel()
        count=(w>0).sum(axis=1)
        dist=np.min(np.where(w>0,np.take_along_axis(d,pick,axis=1),9999),axis=1)
        spread=np.sqrt(np.sum(w*(np.log(values/median[:,None])**2),axis=1)/np.maximum(.001,weight))
        # Two peers for a neighbourhood estimate, or a very close single
        # peer whose dimensions agree. Do not extrapolate over a district.
        ok=((count>=2)&(weight>=.087)&(dist<530))|((count==1)&(dist<95)&(weight>=.178))
        confidence=np.minimum(.96,weight/(weight+.5))*np.exp(-1.32*spread)
        result[take]=np.column_stack((np.where(ok,median,np.nan),confidence,dist,count,spread))
    return result


def measurements(path,args,work):
    data=pq.read_table(path)
    cols=lambda n:data[n].to_numpy()
    x,z=cols('x8')/8,cols('z8')/8
    tags=cols('source')
    base=cols('cm')/100.
    area=cols('raw_area')
    kind=classes(cols('use'))
    geometry=sh.from_wkb(cols('geom'))
    # Perimeter/area ratio is orientation invariant, including non-rectangular roofs.
    ratio=np.clip(np.square(sh.length(geometry))/(16*np.maximum(8,sh.area(geometry))),1,8)
    results={'cm':cols('cm'),'source':tags,'prop':cols('prop'),'x8':cols('x8'),'z8':cols('z8'),
             'kind':kind,'area':area,'ratio':ratio,'key':cols('key'),'id':cols('id')}
    report={'count':len(tags)}
    if args.raster:
        values=raster_profile(x,z,args.raster)
        results['cnbh'],results['texture']=values.T
        elapsed('CNBH medians',np.isfinite(values[:,0]).sum())
    for key,path,field in [('cmab',args.cmab,'Height'),('cbmf',args.cbmf,'height')]:
        if not path:
            continue
        shapes,h=open_layer(path,field,args.layer if key=='cbmf' else None)
        report[key]=registration(geometry[tags<3],shapes)
        elapsed(key,'alignment',report[key])
        values=overlap(geometry,shapes,h)
        results[key],results[key+'_iou'],results[key+'_smaller']=values.T
        elapsed(key,'traceable roof matches',np.isfinite(values[:,0]).sum())
        del shapes,h
    features=pa.table(results)
    pq.write_table(features,work/'matches.parquet',compression='zstd')
    (work/'alignment.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
    return features


def error_stats(prediction,known,mask):
    use=mask&np.isfinite(prediction)
    if not use.any():
        return {'n':0}
    err=prediction[use]-known[use]
    return {'n':int(use.sum()),'mae_m':round(float(np.mean(np.abs(err))),2),
            'median_absolute_m':round(float(np.median(np.abs(err))),2),
            'mean_bias_m':round(float(np.mean(err)),2),
            'p90_absolute_m':round(float(np.percentile(np.abs(err),90)),2)}


def bases(features):
    read=lambda n:features[n].to_numpy()
    x,z=read('x8')/8,read('z8')/8
    known=read('cm')/100.
    source=read('source')
    groups=read('kind')
    ratio=read('ratio')
    area=read('area')
    # Keep whole 240 m blocks out of training together. This avoids learning
    # a tower's height from the next tower in the same residential compound.
    withheld=((np.floor(x/240).astype('i4')*8191+np.floor(z/240).astype('i4')*131)%5)==2
    block=(source==0)&withheld
    analogous=lambda valid:analogues(x,z,area,ratio,groups,source,known,(source<=1)&valid)
    peers=analogous(~withheld)
    flags={'direct':int((source==0).sum()),'holdout':int(block.sum()),'floor_holdout':int(((source==1)&withheld).sum())}
    report={'counts':flags}
    idx={'analogue':peers[:,0]}
    for name in ['cmab','cbmf','cnbh']:
        if name in features.column_names:
            idx[name]=read(name)
    for name,values in idx.items():
        report[name]={k:error_stats(values,known,mask) for k,mask in [
          ('holdout',block),('holdout_low',block&(known<=26)),('holdout_high',block&(known>26)),
          ('all_tags',source==0),('levels',withheld&(source==1))] if not (name=='analogue' and k=='all_tags')}
    return report,analogous,withheld


def district_estimate(features,training):
    """Compare roofs in the same type of neighbourhood if local tags are
    sparse. Only use predictors available before estimating a height.

    Restrict the support by ground distance, geometry, comparable CNBH
    pixels and a minimum number of tags. Height is a weighted median,
    with a small interpolation for adjacent plausible floor counts.
    """
    read=lambda n:features[n].to_numpy()
    x,z=read('x8')/8,read('z8')/8
    kind=read('kind')
    area=read('area')
    height=read('cm')/100.
    source=read('source')
    missing=np.full(len(x),np.nan)
    raster=read('cnbh') if 'cnbh' in features.column_names else missing
    fit=training&(source<=1)&(height>=2.45)&(height<350)&np.isfinite(raster)&(area>=90)
    out=np.zeros((len(x),3),dtype='f4')
    out[:,0]=np.nan
    if fit.sum()<20:
        return out
    predictors=np.column_stack((x/2150,z/2150,np.log(area)*1.65,np.log(read('ratio'))*1.53,
             np.nan_to_num(raster)/5.5,np.eye(8)[kind]*1.08))
    xy=np.column_stack((x,z))
    ids=np.flatnonzero(fit)
    query=np.flatnonzero(np.isfinite(raster)&(area>=108)&(area<19000))
    tree=cKDTree(predictors[ids])
    for start in range(0,len(query),8000):
        i=query[start:start+8000]
        d,ix=tree.query(predictors[i],k=20)
        j=ids[ix]
        kt=kind[i,None];kp=kind[j]
        valid=((kt==kp)|((kt==0)|(kp==0)))&(d<=2.49)
        valid&=np.square(xy[i,None]-xy[j]).sum(axis=2)<3650**2
        valid&=np.abs(raster[i,None]-raster[j])<=7.2
        valid&=np.abs(np.log(area[i,None]/area[j]))<.77
        w=np.exp(-d*d*.72)*valid*np.where(source[j]==0,1.,.73)
        weight=w.sum(axis=1)
        hist=height[j]
        order=np.argsort(hist,axis=1)
        prefix=np.cumsum(np.take_along_axis(w,order,axis=1),axis=1)
        centre=(prefix<weight[:,None]*.5).sum(axis=1)
        median=np.take_along_axis(np.take_along_axis(hist,order,axis=1),centre[:,None],axis=1).ravel()
        # Limited influence for basements, connected podiums or distant high-rises.
        error=np.clip(np.log(hist/median[:,None]),-1.8,1.8)
        spread=np.sqrt((w*error**2).sum(axis=1)/np.maximum(.001,weight))
        support=(weight/(weight+1.8))*np.exp(-1.22*spread)
        use=((w>0).sum(axis=1)>=4)&(weight>.48)&(support>.115)
        offset=(w*np.clip(error,-.49,.49)).sum(axis=1)/np.maximum(.001,weight)
        calibrated=median*np.exp(offset*.86)
        out[i]=np.column_stack((np.where(use,calibrated,np.nan),support,spread))
    return out


def tower_analogues(features,training):
    """Only infer a tall roof from a repeated commercial tower or a clear
    consensus on compact towers. Nearby high-rise shapes of similar size,
    aspect ratio and raster context receive the greatest weight. Region
    evidence needs at least three neighbours and a mid-rise raster signal.
    Never train on a model estimate or on an excluded validation block.
    """
    get=lambda n:features[n].to_numpy()
    area,ratio=get('area'),get('ratio')
    x,z=get('x8')/8,get('z8')/8
    kind,tag,height=get('kind'),get('source'),get('cm')/100.
    ras=get('cnbh') if 'cnbh' in features.column_names else np.full(len(x),np.nan)
    query=np.isin(kind,[0,3])&(area>=920)&(area<=3100)&(ratio<1.51)
    known=training&(tag<=1)&(height<330)&(height>=2.45)&query
    out=np.zeros((len(x),3),dtype='f4')
    out[:,0]=np.nan
    ids=np.flatnonzero(known)
    if len(ids)<4:return out
    xy=np.column_stack((x,z))
    tree=cKDTree(xy[ids])
    test=np.flatnonzero(query)
    for start in range(0,len(test),1500):
        i=test[start:start+1500]
        d,j=tree.query(xy[i],k=min(len(ids),110))
        j=ids[j]
        h=height[j]
        a,b=kind[i,None],kind[j]
        same=(a==b)
        possible=same|((a==0)|(b==0))
        size=np.abs(np.log(area[i,None]/area[j]))
        shape=np.abs(np.log(ratio[i,None]/ratio[j]))
        delta=np.abs(ras[i,None]-ras[j])
        px=np.where(np.isfinite(delta),delta,4.)
        weight=np.exp(-d/2110.-4.8*size-5.7*shape-.13*px)*np.where(same,1.,.46)*np.where(tag[j]==0,1.,.6)
        weight*=possible&(size<.39)&(shape<.31)&(d<4900)&(px<9.)
        close=(size<.101)&(shape<.135)&(d<370)&same
        weights=weight+(.9*close+1.75*(close&(size<.05)&(shape<.055)))*np.exp(-d/245.)
        tower=(a==3)|((a==0)&(b==3))
        mask=(area[i,None]>=1420)&(ratio[i,None]<1.34)&tower
        repeated=(np.sum(close&(weight>.1),axis=1)>=1)&(area[i]>=1420)&(kind[i]==3)
        region=(np.sum((weights>.041)&mask,axis=1)>=3)&(ras[i]>=26.)
        fits=repeated|region
        ranks=np.argsort(h,axis=1)
        hist=np.take_along_axis(h,ranks,axis=1)
        weight=np.take_along_axis(weights,ranks,axis=1)
        w=weight.sum(axis=1)
        m=(np.cumsum(weight,axis=1)<w[:,None]*.5).sum(axis=1)
        median=np.take_along_axis(hist,np.minimum(m,h.shape[1]-1)[:,None],axis=1).ravel()
        align=(abs(np.log(h/median[:,None]))<.53)
        consensus=(weights*align).sum(axis=1)/np.maximum(w,1e-6)
        support=(w/(w+.62))*consensus
        reliable=(consensus>.62)&(w>.29)
        eligible=fits&reliable&(median>56)
        out[i]=np.column_stack((np.where(eligible,median,np.nan),support,repeated))
    return out


def fuse(features,peers,training):
    """Give the most similar nearby known buildings priority. Two 3-D
    predictions agreeing is not proof of height. This never writes an
    observed-source flag or uses an unknown building as a training tag.
    """
    read=lambda n:features[n].to_numpy()
    area,kind=read('area'),read('kind')
    classes=np.full(len(area),'',dtype='<U10')
    height=np.full(len(area),np.nan,dtype='f8')
    confidence=np.zeros(len(area),dtype='f4')
    def data(name):
        return read(name) if name in features.column_names else np.full(len(area),np.nan)
    cmab,cbmf=data('cmab'),data('cbmf')
    district,regional,spread=district_estimate(features,training).T
    local,quality,distance,count,dispersion=peers.T
    near=np.isfinite(local)&((quality>=.215)|((quality>.138)&(distance<122)))
    near&=(local<=135)|((quality>.53)&(distance<110)&(count>=2))
    near&=(local>=4.3)|(distance<85)|(area<232)|(kind==5)
    clear=near&(((distance<=125)&(quality>.315))|((quality>.421)&(dispersion<.325)))
    # Avoid assigning a slab tower's height to a narrow shed or kiosk.
    max_h=np.select([area<36,area<65,area<108,area<160,area<245,kind==7,
                       kind==5,kind==1,kind==4,kind==6,kind==2],
                      [5.6,8.4,11.7,16,33,19,52,62,66,105,153],275.)
    valid=np.isfinite(district)&(regional>.15)&(spread<.85)
    valid&=(area>=155)&(kind!=7)&(district<=max_h*1.25)&(district<=135)
    valid&=(district>=5)|(area<255)|(kind==5)
    height[valid]=district[valid]
    confidence[valid]=regional[valid]
    classes[valid]='district'
    # When two vectors cover the same building, use both only when
    # consistent. Prefer the better polygon overlap in a disagreement.
    a=np.isfinite(cmab);b=np.isfinite(cbmf)
    both=a&b&(np.abs(np.log(cmab/cbmf))<.42)
    bfirst=b&(~a|(data('cbmf_iou')+.08>=data('cmab_iou')))
    roof=np.where(bfirst,cbmf,cmab)
    roof[both]=np.sqrt(cmab[both]*cbmf[both])
    alignment=np.where(bfirst,data('cbmf_iou'),data('cmab_iou'))
    matched=(a|b)&(area>=49)&(roof<=max_h*1.23)&(kind!=7)
    matched&=(kind!=1)|(roof<=17)|near
    matched&=(kind!=5)|(roof<=30)|near
    # An urban 10 m pixel is substantially smoother than individual tower
    # heights. Its only role is finding other labelled examples above.
    # Vector estimates also compress the upper tail. Give similar labelled
    # neighbours greater weight for tall residential and office buildings.
    ref=np.where(near,local,district)
    q=np.where(near,quality,regional)
    similar=matched&(near|valid)&(ref<=max_h*1.25)
    w=np.where((ref>38)&np.isin(kind,[0,2,3])&(area>282),.51,.18)
    w=np.clip(w+q*.72-.15*both-.12*(alignment-.56),.08,.9)
    roof[similar]=np.exp((1-w[similar])*np.log(roof[similar])+w[similar]*np.log(ref[similar]))
    height[matched]=roof[matched]
    confidence[matched]=.17+.44*alignment[matched]+.1*both[matched]
    classes[matched]=np.where(both,'CMAB+CBMF',np.where(bfirst,'CBMF','CMAB'))[matched]
    # A reliable, very local analogue is stronger evidence of the height
    # of a repeated tower than a coarse neighbourhood model.
    accept=near&((~matched)|clear)&(local<=max_h*1.18)&(area>=46)
    accept&=(~valid)|(quality>=regional*.73)|(distance<163)
    height[accept]=local[accept]
    confidence[accept]=quality[accept]
    classes[accept]='peer'
    # Tower profiles are easily mistaken for podiums in low-resolution
    # imagery. Only correct a missing or substantially lower estimate.
    tower,support,repeat=tower_analogues(features,training).T
    use=np.isfinite(tower)&(~np.isfinite(height)|(height<tower*.82))
    height[use]=tower[use]
    classes[use]=np.where(repeat[use]>0,'peer','district')
    confidence[use]=support[use]
    return np.round(np.clip(height,2.6,max_h),1),classes,confidence


def export(features,peers,holdout,report,work):
    """Write a join table for the polygon packer. Coordinates guard
    against stale source IDs and changed component ordering."""
    tag=features['source'].to_numpy()
    observed=features['cm'].to_numpy()/100.
    tested,labels,q=fuse(features,peers(~holdout),~holdout)
    block=holdout&(tag==0)
    report['fusion']={k:error_stats(tested,observed,mask) for k,mask in [
        ('holdout',block),('holdout_low',block&(observed<=26)),
        ('holdout_high',block&(observed>26)),('levels',holdout&(tag==1))]}
    report['fusion']['by_method']={v:error_stats(tested,observed,block&(labels==v))
                                  for v in sorted(set(labels)) if v}
    valid=np.ones(len(tag),dtype=bool)
    height,labels,q=fuse(features,peers(valid),valid)
    use=(tag>1)&np.isfinite(height)
    stats={k:int(((labels==k)&use).sum()) for k in sorted(set(labels)) if k}
    stats['unmatched']=int(((tag>1)&~use).sum())
    report['counts']['estimation']=stats
    columns={k:features[k].filter(pa.array(use)) for k in ('key','id','x8','z8')}
    out=pa.table(dict(**columns,height_m=height[use],source_text=labels[use],
                      confidence=np.round(q[use],3)))
    pq.write_table(out,work/'heights.parquet',compression='zstd')
    elapsed('estimated roofs',stats)


def validate_blocks(features):
    """One out-of-block prediction per known building, including towers.
    Repeated values in a compound are correlated. Report missed predictions,
    named heights and level-derived targets separately, without extrapolating
    errors on this irregularly distributed sample to all of Chengdu.
    """
    data=features.filter(pa.array(features['source'].to_numpy()<=1))
    get=lambda k:data[k].to_numpy()
    sources,observed=get('source'),get('cm')/100.
    x,z=get('x8')/8,get('z8')/8
    folds=(np.floor(x/240).astype('i4')*8191+np.floor(z/240).astype('i4')*131)%5
    result=np.full(len(x),np.nan)
    tags=sources==0
    for f in range(5):
        test=folds==f
        peers=analogues(x,z,get('area'),get('ratio'),get('kind'),sources,observed,~test)
        y,_,_=fuse(data,peers,~test)
        result[test]=y[test]
    def metric(mask):
        return dict(total=int(mask.sum()),**error_stats(result,observed,mask))
    return {'height':metric(tags),'tag_over_26':metric(tags&(observed>26)),
            'tag_over_100':metric(tags&(observed>100)),'levels':metric(~tags)}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('indexed',type=Path)
    parser.add_argument('work',type=Path)
    parser.add_argument('--raster',type=Path,nargs='+')
    parser.add_argument('--cmab',type=Path)
    parser.add_argument('--cbmf',type=Path)
    parser.add_argument('--layer',type=str)
    parser.add_argument('--reuse',action='store_true')
    args=parser.parse_args()
    args.work.mkdir(exist_ok=True,parents=True)
    features=pq.read_table(args.work/'matches.parquet') if args.reuse else measurements(args.indexed,args,args.work)
    report,peers,holdout=bases(features)
    export(features,peers,holdout,report,args.work)
    report['fusion']['spatial_cross_validation']=validate_blocks(features)
    (args.work/'comparison.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
    elapsed('holdout',report['counts'],{k:v['holdout'] for k,v in report.items() if k!='counts'})


if __name__=='__main__':
    main()
