 // Corners are ordered NW, SW, SE, NE. Sampling and rendering use the same NW-SE split.
 function interp(y,u,v){return u<v?y[0]+(y[1]-y[0])*v+(y[2]-y[1])*u:y[0]+(y[3]-y[0])*u+(y[2]-y[3])*v}
 const capPoints=[0,0,0,0],rayCell={y:[0,0,0,0]};
 function capY(k,x,z){
  if(k%NX<mx)return interp(fourHeights(k,capPoints),(x-x0(k%NX))*.5,(z-z0(floor(k/NX)))*.5);
  const r=ramp[k];
  return !r?bedTop(k):interp(r.y,(x-x0(k%NX))*.5,(z-z0(floor(k/NX)))*.5)
 }
 function ground(x,z,y=1e4){
  if(!inWorld(x,z))return floorY;
  const k=ix(x)+iz(z)*NX,run=cuts.get(k);
  if(!run){
    const h=capY(k,x,z);
    return h<=y+1e-4?h:floorY
  }
  for(let q=run.length-1;q>=0;q-=2){
   const h=run[q]===bedCap(k)?capY(k,x,z):floorY+run[q];
   if(h<=y+1e-4)return h
  }
  return floorY
 }
 function occupied(x,y,z){
   if(y>=-4.19&&y<0&&D4Access.inside(x,z))return false;
  if(!inWorld(x,z))return false;
  if(y<floorY)return true;
  const k=ix(x)+iz(z)*NX;
  if(y>=capY(k,x,z)-1e-5)return false;
  const run=cuts.get(k);
  if(!run)return true;
  for(let q=0;q<run.length;q+=2){
    if(y<floorY+run[q])break;
    if(run[q+1]===bedCap(k)||y<floorY+run[q+1])return true
  }
  return false
 }
 function roadAt(x,z){
  if(x>=east)return Longquan.roadAt(x,z);
  if(!inWorld(x,z)||x>=seam)return false;
  const k=ix(x)+iz(z)*NX,r=ramp[k],run=cuts.get(k);
  if(run&&run[run.length-1]!==bedCap(k))return false;
  const kind=bedKind(k);
  return kind===BAY||kind===CROWN||kind===LOT||!!r&&abs(interp(r.d,(x-x0(k%NX))/2,(z-z0(floor(k/NX)))/2))<5.41
 }


 function hitKind(k,x,y,z){
  if(y<=floorY+.003)return ['bedrock',0x454557];
  const depth=capY(k,x,z)-y;
  if(depth<=.61&&roadAt(x,z))return ['road',0x64656d];
  if(depth<=.65&&x<seam&&y>=78)return ['rock',0xe0edf8];
  if(depth<=.5&&x<seam&&y<78)return ['grass',0x76954c];
  if(depth<2.71)return ['soil',0x976f53];
  return ['rock',0x78838a]
 }
 function ray(o,v,limit=150){
  if(!initial||limit<=.045||!(v.x||v.y||v.z))return null;
  if(!isFinite(limit))limit=2200;
  const end=o.x+v.x*limit,lo=min(o.x,end),hi=max(o.x,end);
  let near=null;
  if(lo<seam&&hi>=minX)near=rayGrid(o,v,limit,minX,seam,0,mx);
  if(lo<maxX&&hi>=west)return rayGrid(o,v,near?.d??limit,west,maxX,mx,NX)||near;
  return near
 }
 // Trace each rectangle independently. A ray aimed across the gap
 // must never walk straight from the urban edge onto a mountain cell.
 function rayGrid(o,v,limit,left,right,first,endCol){
  const dx=v.x,dy=v.y,dz=v.z,ox=o.x,oy=o.y,oz=o.z;
  const ymin=min(oy,oy+dy*limit);
  if(ymin>highest+.01||ymin>-.99&&first===mx&&(ymin>23||min(oz,oz+dz*limit)>-2320||max(oz,oz+dz*limit)<-2680))return null;
  const sx=Math.sign(dx),szr=Math.sign(dz),rx=dx?1/dx:0,rz=dz?1/dz:0;
  let lo=0,hi=limit,nx=0,nz=0;
  if(dx){
   const a=((sx>0?left:right)-ox)*rx,b=((sx>0?right:left)-ox)*rx;
   if(a>lo){lo=a;nx=-sx}hi=min(hi,b)
  }else if(ox<left||ox>=right)return null;
  if(dz){
   const a=((szr>0?minZ:maxZ)-oz)*rz,b=((szr>0?maxZ:minZ)-oz)*rz;
   if(a>lo){lo=a;nx=0;nz=-szr}hi=min(hi,b)
  }else if(oz<minZ||oz>=maxZ)return null;
  if(hi<lo)return null;
  let i=clamp(ix(ox+dx*(lo+1e-7)),first,endCol-1),j=clamp(iz(oz+dz*(lo+1e-7)),0,NZ-1);
  let tx=dx?(x0(i)+(sx>0?unit:0)-ox)*rx:Infinity,tz=dz?(z0(j+(szr>0?1:0))-oz)*rz:Infinity;
  while(lo<=hi&&i>=first&&i<endCol&&j>=0&&j<NZ){
   const k=i+NX*j,end=min(hi,tx,tz),y0=oy+lo*dy,y1=oy+end*dy;
   if((i>=mx||z0(j)>=CDTerrain.westJoin)&&min(y0,y1)<=(i<mx?cellHigh(k):bedTop(k)+(ramp[k]?.66:0))+.0001&&end>lo+1e-9){
    if(i<mx)fourHeights(k,rayCell.y);
    const run=cuts.get(k),rs=i<mx?rayCell:ramp[k],nr=run?run.length:2;
    let d=Infinity,kind=-1;
    if(y0>floorY&&y1<=floorY&&dy<0&&run&&run[0]!==0){d=(floorY-oy)/dy;kind=1}
    for(let q=0;q<nr;q+=2){
     const yb=floorY+(run?run[q]:0),up=(run?run[q+1]:bedCap(k));
     if(max(y0,y1)<yb-.00001)continue;
     const natural=up===bedCap(k),yt=natural?bedTop(k):floorY+up;
     if(y0<yb){
       if(dy>0){let b=(yb-oy)/dy;if(b<d&&b<=end+1e-7){d=b;kind=-1}}
       continue
     }
     if(!natural||!rs){
       if(y0<yt-1e-6){
         if(lo>.045&&!occupied(ox+dx*(lo-1e-5),y0-dy*1e-5,oz+dz*(lo-1e-5))){d=lo;kind=0;break}
         continue
       }
       if(dy<0&&y1<=yt){const a=max(lo,(yt-oy)/dy);if(a<d){d=a;kind=1}}
       continue
     }
     const y=rs.y,ax=(ox-x0(i))*.5,az=(oz-z0(j))*.5;
     const diagonal=dx!==dz?2*(az-ax)/(dx-dz):Infinity;
     let t=lo;
     for(let s=0;s<2;s++){
       const stop=diagonal>t&&diagonal<end?diagonal:end;
       const f=oy+t*dy-interp(y,ax+t*.5*dx,az+t*.5*dz);
       if(f<-.00001){
         if(t===lo&&lo>.045&&!occupied(ox+dx*(lo-1e-5),y0-dy*1e-5,oz+dz*(lo-1e-5))){d=lo;kind=0}
         break
       }
       const g=oy+stop*dy-interp(y,ax+stop*.5*dx,az+stop*.5*dz);
       if(g<=1e-7&&g<f){let a=t+max(0,f)*(stop-t)/(f-g);if(a<d){d=a;kind=2}break}
       if(stop===end)break;t=stop
     }
    }
    if(d>.045&&d<=hi+1e-7&&isFinite(d)&&!(oy+dy*d> -4.19&&D4Access.inside(ox+dx*d,oz+dz*d))){
      const x=ox+dx*d,y=oy+dy*d,z=oz+dz*d;
      let n;
      if(kind===2&&rs){
       const h=rs.y,b=(x-x0(i))<(z-z0(j));
       n=V((b?h[1]-h[2]:h[0]-h[3])*.5,1,(b?h[0]-h[1]:h[3]-h[2])*.5).normalize()
      }else n=kind===0?V(nx,0,nz):V(0,kind,0);
      const [mat,color]=hitKind(k,x-n.x*.0003,y,z-n.z*.0003);
      return {d,x,y,z,n,mat,color}
    }
   }
   if(tx<=tz){lo=tx;i+=sx;tx+=2*abs(rx);nx=-sx;nz=0}
   else{lo=tz;j+=szr;tz+=2*abs(rz);nx=0;nz=-szr}
  }
  return null
 }
 const dirty=new Set(),special=new Uint8Array(span);
 function changed(i,j){
   const tile=chunkID(i,j);
   dirty.add(tile);special[tile]=1;
   if(i%sz===0&&i>0&&i!==mx){dirty.add(tile-1);special[tile-1]=1}
   if(i%sz===sz-1&&i+1<NX&&i+1!==mx){dirty.add(tile+1);special[tile+1]=1}
   if(j%sz===0&&j>0){dirty.add(tile-nx);special[tile-nx]=1}
   if(j%sz===sz-1&&j+1<NZ){dirty.add(tile+nx);special[tile+nx]=1}
   const a=i%sz===0&&i>0&&i!==mx?-1:i%sz===sz-1&&i+1<NX&&i+1!==mx?1:0;
   const b=j%sz===0&&j>0?-nx:j%sz===sz-1&&j+1<NZ?nx:0;
   if(a&&b)special[tile+a+b]=1
 }
 function expose(x,z){
   if(!inWorld(x,z))return;
   const i=ix(x),j=iz(z);if(special[chunkID(i,j)])return;
   changed(i,j)
 }
 // Multiplayer works may remove only the exposed upper three courses
 // of the flat urban bed. The address is (2 m paving cell, depth), never
 // a free-form voxel command. Restoring a job returns the original cap.
 function bedLayer(x,z,depth){
   if(!initial||x<west||!inWorld(x,z)||depth<0||depth>3)return;
   const i=ix(x),j=iz(z),k=i+j*NX,n=bedCap(k),run=cuts.get(k);
   if(ramp[k]||n!==13||abs(bedTop(k)+1.11)>.001||run&&(run.length!==2||run[0]!==0))return;
   if(!depth){
     if(!run||run[1]<n-3)return;
     removed-=n-run[1];cuts.delete(k);changed(i,j);
     return
   }
   if((run?.[1]??n)!==n-depth+1||!paving.get(gkey(x,z))?.dead||
     D4Access.inside(x,z)||supports.has(k)||Arcades.inside(x,z)||EastCourt.inside(x,z)||
     portalSlot(x,z)||ParkRelief.get(x,z)||isRiver(x,z)||CDRoads.inTube(x,-3,z))return;
   const base=floorY+n-depth,above=depth===1?bedTop(k):base+1;
   cuts.set(k,[0,n-depth]);removed++;changed(i,j);BankFlow.deepen(x,z);
   return [above,base]
 }
 function dig(x,y,z,r=1.3,send=null){
   if(!initial||r<=0||!Number.isFinite(x+y+z+r)||y+r<=floorY||y-r>highest||x-r>=seam&&
      (x+r<west||y-r>-1.1&&!ParkRelief.near(x,z)))return 0;
   const a=max(0,ix(x-r)),b=min(NX-1,ix(x+r)),c=max(0,iz(z-r)),e=min(NZ-1,iz(z+r));
   let total=0;
   for(let j=c;j<=e;j++)for(let i=a;i<=b;i++){
    const k=i+NX*j;
    if(i<mx&&z0(j)<CDTerrain.westJoin)continue;
    if(y-r>(i<mx?cellHigh(k):bedTop(k)+.71))continue;
    const qx=clamp(x,x0(i),x0(i)+2),qz=clamp(z,z0(j),z0(j)+2);
    const rr=r*r-(x-qx)**2-(z-qz)**2;
    if(rr<=0)continue;
    if(typeof SchoolGuard!=='undefined'&&SchoolGuard.cell(x0(i)+1,z0(j)+1))continue;
    const h=sqrt(rr),low=y-h-floorY,high=y+h-floorY,n=bedCap(k);
    if(high<=0||low>capY(k,qx,qz)-floorY+1e-6)continue;
    const l=clamp(floor(low),0,n-1),u=clamp(ceil(high),0,n);
    if(u<=l)continue;
    const run=cuts.get(k)||[0,n],out=[];
    let taken=0;
    for(let m=0;m<run.length;m+=2){
      const p=run[m],q=run[m+1];
      if(q<=l||p>=u){out.push(p,q);continue}
      if(p<l)out.push(p,l);
      if(q>u)out.push(u,q);
      if(send){
        const roof=min(q,u),bottom=floorY+max(p,l),capTop=floorY+roof;
        const corners=roof===n&&i<mx?fourHeights(k,[]):roof===n&&ramp[k]?ramp[k].y:Array(4).fill(roof===n?bedTop(k):capTop);
        const kind=bedKind(k);
        send(x0(i),z0(j),2,corners,Array(4).fill(bottom),roof===n&&h>0,kind===ROAD||kind===BAY)
      }
      taken+=min(q,u)-max(p,l)
    }
    if(!taken)continue;
    total+=taken;cuts.set(k,out);changed(i,j);
    if(i>=mx){
      const x=x0(i)+1,z=z0(j)+1;
      if(l<15&&ParkRelief.get(x,z)&&!paving.has(gkey(x,z)))removePavement({x,z,dead:true});
      BankFlow.deepen(x,z)
    }
    if(u===n&&i>=mx)ParkRelief.cut(x0(i),z0(j));
    if(u===n&&supports.has(k)){
     for(const obj of supports.get(k))if(!obj.dead)setHidden(obj);
     supports.delete(k)
    }
   }
   removed+=total;
   return total
 }
