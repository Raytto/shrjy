"""Supplementary street trees on named, at-grade local streets in old Chengdu.
The coordinates are designed scenery, not a survey of individual trees.
"""
from __future__ import annotations

import base64
import collections
import math
import zlib

import numpy as np
import shapely as s


def shade(poly,survey):
    # Distances are from the outside of the *rendered* lane. Bake candidate
    # positions after sharp joins and the registered protection zones settle.
    # The runtime repeats the clearances against the current road/prop bins.
    coords=[]
    owner={}
    for x,z,c,t,length,radius,road,offset,token,_ in survey['lanes']:
        seed=zlib.crc32(f'{road} {round(offset*10)}'.encode('ascii'))
        stride=19+seed%7
        for side in [-1,1]:
            if side==1 and seed%5==3:
                continue
            u=8+(seed%stride+(stride//2 if side>0 else 0))%stride
            if u>=length-7 and side==-1:
                u=length/2
            while u<length-7:
                dist=(radius+2.62+.22*math.cos(seed+u))*side
                a=round((x+c*u-t*dist)*8)
                b=round((z+t*u+c*dist)*8)
                coords.append((a,b))
                owner[a,b]=token
                u+=stride
    if not coords:
        return [],0,[]
    pts=s.points(np.asarray(coords)/8)
    tree=s.STRtree(pts)
    ix=s.STRtree(poly)
    live=np.zeros(len(coords),dtype=bool)
    live[ix.query(pts,predicate='dwithin',distance=24)[0]]=True
    live[ix.query(pts,predicate='dwithin',distance=2.08)[0]]=False

    reserved=[s.box(*q) for q in [(4310,-1815,6153,3512),(3153,-11461,3489,-11157),
                                   (-3692,-16550,-3302,-16160),(-5306,-14435,-4994,-14115)]]
    for x,z,w,d,*extra in survey['gardens']:
        reserved.append(s.box(x-w-4,z-d-4,x+w+4,z+d+4))
    for x,z,w,d,c,t,kind in survey['areas']:
        reserved.append(s.Polygon([(x+c*i-t*j,z+t*i+c*j) for i,j in
                                   [(-w,-d),(w,-d),(w,d),(-w,d)]]))
    live[tree.query(reserved,predicate='dwithin',distance=2.2)[1]]=False
    # Survey radii already include road type dependent setbacks. The runtime
    # checks against the actual kerb and leaves 2.32 m to every trunk centre.
    lines=np.asarray([(x,z,X,Z,r+(.41 if k=='road' else 2))
                      for x,z,X,Z,r,k in survey['lines'] if min(z,Z)<-6400])
    paths=s.linestrings(lines[:,:4].reshape(-1,2,2))
    disc=np.all(lines[:,:2]==lines[:,2:4],axis=1)
    paths[disc]=s.points(lines[disc,:2])
    live[tree.query(paths,predicate='dwithin',distance=lines[:,4])[1]]=False

    grove=collections.defaultdict(list)
    data=collections.defaultdict(bytearray)
    count=0
    planted=set()
    for a,b in sorted(set(v for v,accept in zip(coords,live) if accept)):
        if any((a-x)**2+(b-z)**2<64**2 for i in range(a//64-1,a//64+2)
               for j in range(b//64-1,b//64+2) for x,z in grove.get((i,j),())):
            continue
        grove[a//64,b//64].append((a,b))
        i,x=divmod(a,3584)
        j,z=divmod(b,3584)
        data[i,j].extend((x*3584+z).to_bytes(3,'little'))
        planted.add(owner[a,b])
        count+=1
    trees=[[i,j,base64.b64encode(v).decode('ascii')] for (i,j),v in sorted(data.items())]
    # Test all mitred sidewalk polygons with the same geometry as the game.
    # Junction surfaces are clipped again at render time by groundWalk.
    bands=[(token,s.union_all([s.Polygon(q) for q in paths])) for *_,token,paths in survey['lanes']
           if token in planted and paths]
    if not bands:
        return trees,count,[]
    key,polys=zip(*bands)
    assert len(set(key))==len(key)
    keep=np.ones(len(key),dtype=bool)
    walk=s.STRtree(polys)
    keep[walk.query(reserved,predicate='dwithin',distance=.25)[1]]=False
    keep[ix.query(polys,predicate='dwithin',distance=.04)[0]]=False
    keep[walk.query(s.points([(a/8,b/8) for cells in grove.values() for a,b in cells]),
                    predicate='dwithin',distance=.29)[1]]=False
    nearby=np.asarray([k not in ('road','joint') for x,z,X,Z,_,k in survey['lines'] if min(z,Z)<-6400])
    keep[walk.query(paths[nearby],predicate='dwithin',distance=lines[nearby,4])[1]]=False
    return trees,count,sorted(token for token,ok in zip(key,keep) if ok)
