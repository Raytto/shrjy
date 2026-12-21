"""Ease ribbon overlaps on narrow parallel flyovers by shifting lane centres."""
from math import ceil,dist
import numpy as np
from shapely import linestrings, points, STRtree


def dense(roads):
    nodes={}
    owners=[];a=[];b=[];chains=[]
    for i,r in enumerate(roads):
        chain=[];original=[]
        for j,p in enumerate(r.coords):
            if j:
                q=r.coords[j-1]
                if abs(q[2])>.18 or abs(p[2])>.18:
                    n=ceil(dist(p[:2],q[:2])/9)
                    for k in range(1,n):
                        key=tuple(x+(y-x)*k/n for x,y in zip(q,p))
                        chain.append(nodes.setdefault(key,len(nodes)))
            original.append(len(chain))
            chain.append(nodes.setdefault(p,len(nodes)))
        a.extend(chain[:-1]);b.extend(chain[1:])
        owners.extend([i]*(len(chain)-1))
        chains.append((chain,original))
    return (np.array(list(nodes)),np.array(a),np.array(b),np.array(owners),chains)


def dot(a,b):
    return np.einsum('ij,ij->i',a,b)


def contacts(roads,nodes,a,b,owner):
    mid=(nodes[a]+nodes[b])*.5
    vector=nodes[b]-nodes[a]
    delta=vector[:,:2]
    length=np.maximum(.01,np.sqrt(dot(delta,delta)))
    tangent=delta/length[:,None]
    active=np.flatnonzero(np.abs(mid[:,2])>.26)
    tree=STRtree(linestrings(np.stack((nodes[a,:2],nodes[b,:2]),axis=1)))
    i,j=tree.query(points(mid[active,:2]),predicate='dwithin',distance=18)
    i=active[i]
    mask=(owner[i]!=owner[j])&(a[i]!=a[j])&(b[i]!=b[j])&(a[i]!=b[j])&(b[i]!=a[j])
    i,j=i[mask],j[mask]
    t=dot(mid[i,:2]-nodes[a[j],:2],tangent[j])/length[j]
    mask=(t>=0)&(t<=1)
    i,j,t=i[mask],j[mask],t[mask]
    diff=mid[i]-nodes[a[j]]-vector[j]*t[:,None]
    gap=np.sqrt(dot(diff[:,:2],diff[:,:2]))
    dh=np.abs(diff[:,2])
    angle=np.abs(dot(tangent[i],tangent[j]))
    hw=np.array([r.width/2 for r in roads])
    w1=hw[owner[i]]
    w2=hw[owner[j]]
    # Prefer a full lane-width gap. Prioritize the centre lanes over
    # slight shoulder overlap in constrained collector/distributor lanes.
    target=np.maximum(w1,w2)+np.minimum(w1,w2)*.78+.38
    mask=(dh>.34)&(dh<5.3)&(gap>.10)&(gap<target+4)&(angle>.4)
    i,j,t,diff,gap,dh,target=(x[mask] for x in (i,j,t,diff,gap,dh,target))
    normal=diff[:,:2]/gap[:,None]
    strength=np.minimum(1,np.minimum((dh-.3)/.55,(5.4-dh)/.8))
    mobility=np.array([1.25 if r.link else .65 if r.kind>=3 else .38 for r in roads])
    ratio=mobility[owner[i]]/(mobility[owner[i]]+mobility[owner[j]])
    return (a[i],b[i],a[j],b[j],t,normal,target,gap,strength,ratio)


def optimize(roads,anchors=None):
    nodes,a,b,owner,chains=dense(roads)
    aa,ab,ba,bb,t,norm,goal,gap,strength,ratio=contacts(roads,nodes,a,b,owner)
    vertices=np.concatenate([aa,ab,ba,bb])
    weights=np.concatenate([strength*.5,strength*.5,strength*(1-t),strength*t])
    size=len(nodes)
    mass=np.bincount(vertices,weights,minlength=size)
    radial=np.zeros((size,2))
    active=mass>0
    for _ in range(9):
        adjacent=active[a]|active[b]
        active[a[adjacent]]=True
        active[b[adjacent]]=True
    selected=np.flatnonzero(active)
    src=np.concatenate([a[adjacent],b[adjacent]])
    dst=np.concatenate([b[adjacent],a[adjacent]])
    ix=np.zeros(size,dtype=int)
    ix[selected]=np.arange(len(selected))
    local=ix[src]
    coords=nodes[selected,:2]
    length=np.maximum(.05,np.linalg.norm(nodes[src,:2]-nodes[dst,:2],axis=1))
    conduct=1/length
    confidence=np.where(mass[selected]>.01,1.,.052)
    center=np.bincount(local,length*.5)*confidence/20**2
    div=np.bincount(local,conduct)+center
    mx=np.where(np.abs(nodes[selected,2])>.45,6.1,3.3)
    x,z=coords[:,0],coords[:,1]
    fixed=(((np.abs(x+2120)<62)|(np.abs(x-1080)<62))&(np.abs(z+3000)<190))
    fixed|=(np.abs(z+4880)<118)&(x>-2200)&(x<1150)
    fixed|=(x>21200)
    if anchors:
        fixed|=np.array([tuple(point) in anchors for point in coords])
    mx[fixed]=0.
    def solve(target):
        base=target[selected]*center[:,None]
        result=radial.copy()
        for _ in range(24):
            neighbor=result[dst]
            for axis in range(2):
                avg=(base[:,axis]+np.bincount(local,conduct*neighbor[:,axis]))/div
                result[selected,axis]+=(avg-result[selected,axis])*.83
        return result[selected]
    count=[]
    for epoch in range(10):
        rel=(radial[aa]+radial[ab])*.5-radial[ba]*(1-t[:,None])-radial[bb]*t[:,None]
        miss=np.maximum(0,goal-gap-dot(norm,rel))
        count.append(int((miss>.5).sum()))
        up=norm*(miss*ratio)[:,None]
        down=-norm*(miss*(1-ratio))[:,None]
        force=np.concatenate([up,up,down,down])
        goal_pos=radial.copy()
        for k in range(2):
            net=np.bincount(vertices,force[:,k]*weights,minlength=size)
            goal_pos[:,k]+=net/np.maximum(.01,mass)*1.4
        proposed=solve(goal_pos)
        scale=np.minimum(1,mx/np.maximum(.01,np.linalg.norm(proposed,axis=1)))
        radial[selected]=proposed*scale[:,None]
    print('Lateral constraints',len(gap),'short by > 0.5m',count[0],'to',count[-1])
    # Limit variation in offsets to protect the original tangent and grade.
    for _ in range(20):
        diff=radial[dst]-radial[src]
        mag=np.linalg.norm(diff,axis=1)
        excess=np.maximum(0,mag-np.maximum(0,length-1)*.15)
        if not np.any(excess>.006):
            break
        balance=excess/np.maximum(.001,mag)
        for k in range(2):
            adjust=np.bincount(local,diff[:,k]*balance)/np.maximum(2,np.bincount(local))
            radial[selected,k]+=adjust*.85
    radial[selected[fixed]]=0
    positions=nodes.copy()
    positions[:,:2]=np.round(nodes[:,:2]+radial,1)
    for r,(chain,original) in zip(roads,chains):
        moved=radial[chain]
        if np.max(np.abs(moved))<.05:
            continue
        keep=set(original)
        pending=list(zip(original,original[1:]))
        while pending:
            s,e=pending.pop()
            if e-s<=1:
                continue
            deviations=moved[s+1:e]-np.linspace(moved[s],moved[e],e-s+1)[1:-1]
            norms=dot(deviations,deviations)
            idx=norms.argmax()
            if norms[idx]>.13**2:
                j=s+1+int(idx)
                keep.add(j)
                pending.extend(((s,j),(j,e)))
        r.coords=[tuple(positions[chain[j]]) for j in sorted(keep)]
