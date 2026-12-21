// Compact X,Y,Z cell IDs fit the original 65-address stride. Depth
// slicing is only added to solid blocks that used to have no cells.
function volumeBands(x,y,z){
 const span=[x,y,z],limit=span.map(d=>d>2.2?2:1);
 const n=span.map((d,i)=>clamp(round(d/2.05),limit[i],8));
 while(n[0]*n[1]*n[2]>64){
   let k=-1,best=Infinity;
   for(let i=0;i<3;i++)if(n[i]>limit[i]&&span[i]/(n[i]-1)<best){
     best=span[i]/(n[i]-1);k=i
   }
   n[k]--
 }
 return n
}
// Material 6 adds a diagonal reflection in the unscaled UV domain.
// Store both endpoints per axis in exactly 24 bits of a float. A negative
// value is reserved for the sliced window, regular glass keeps its scale.
function glassSpan(a,b){
 return -1-round(clamp(a,0,1)*4095)*4096-round(clamp(b,0,1)*4095)
}
// Cut the long strips that would otherwise bridge a new opening. Split
// a row in its own coordinates so every retained piece has the original
// pitch, grain and thickness. Only generated slots are freed on repair.
function panelBands(row,cells,idx,cx,cy,cz,co,si,W,H,D,nx,ny,nz,cap){
 const B=row.B;
 if(B!==stat||row.film||row.detail||row.range||row.t!==floor(row.t)||row.t<0)return 0;
 const e=row.m.elements;
 if(abs(e[1])+abs(e[4])+abs(e[6])+abs(e[9])>.003)return 0;
 const x=e[0]*co-e[2]*si,z=e[0]*si+e[2]*co;
 const dx=e[8]*co-e[10]*si,dz=e[8]*si+e[10]*co;
 const along=abs(x)>=abs(z);
 function cuts(at,span,length,count){
   if(count===1||abs(span)<.12)return null;
   const a=[];
   for(let i=1;i<count;i++){
     const t=(length*(i/count-.5)-at)/span;
     if(abs(t)<.4999&&(.5-abs(t))*abs(span)>.006)a.push(t)
   }
   if(!a.length)return null;
   if(span<0)a.reverse();
   return [-.5,...a,.5]
 }
 const X=along?cuts(cx,x,W,nx):cuts(cz,z,D,nz);
 const Y=cuts(cy,e[5],H,ny);
 const Z=along?cuts(cz,dz,D,nz):cuts(cx,dx,W,nx);
 if(!(X||Y||Z))return 0;
 const a=X||[-.5,.5],b=Y||[-.5,.5],c=Z||[-.5,.5];
 const total=(a.length-1)*(b.length-1)*(c.length-1);
 if(total>cap||B.mesh.count-(B.returned?.length||0)+total>=B.cap)return 0;
 const id=row.t,u=B.a.getY(row.k),v=B.a.getZ(row.k),ao=B.a.getW(row.k);
 const slab=abs(e[5])<min(hypot(e[0],e[2]),hypot(e[8],e[10]));
 B.mesh.setMatrixAt(row.k,m1.makeScale(0,0,0));B.dirty=true;
 for(let k=1;k<c.length;k++)for(let j=1;j<b.length;j++)for(let i=1;i<a.length;i++){
   const x=(a[i]+a[i-1])*.5,y=(b[j]+b[j-1])*.5,z=(c[k]+c[k-1])*.5;
   const w=a[i]-a[i-1],h=b[j]-b[j-1],d=c[k]-c[k-1];
   const m=row.m.clone(),r=m.elements;
   for(let l=0;l<3;l++){
     r[12+l]+=e[l]*x+e[4+l]*y+e[8+l]*z;
     r[l]*=w;r[4+l]*=h;r[8+l]*=d
   }
   const cell=cells[idx(r[12],r[13],r[14])];
   const glass=id===6&&u===1&&v===1;
   const t=glass?6:id+(64*(i-1)+(slab?c.length-k-1:j-1))/8192;
   const U=glass?glassSpan(.5+a[i-1],.5+a[i]):u*w;
   const V=glass?slab?glassSpan(.5-c[k],.5-c[k-1]):glassSpan(.5+b[j-1],.5+b[j]):v*(slab?d:h);
   const slot=B.add(m,row.c,t,U,V,ao);
   cell.draw.push({B,k:slot,m,c:row.c,t,panelBand:true})
 }
 return total
}
// Split a facade, slab or pavement only after the first small hit.
// Each section inherits its share of support and its original UV rectangle.
function chipPanel(o,p,data=null,shot=null){
 if(!o||o.dead||o.falling||o.partial||!o.draw.length||(RubbleNet.active||shot)&&(o.footRails||o.openingParent))return o;
 // Addressable, plain room dividers and fascia strips have the same
 // contact model as a wall. Fixtures and on-demand rooms use other IDs.
 if(o.b&&!o.interior&&!o.fixture&&!o.member&&!o.footRails&&!o.openingParent&&
    (!data||data.replay)&&o.type==='wall'&&o.draw[0].film&&o.draw.length>1&&o.draw.length<=64)return Members.glazing(o,p);
 const panel=o.b&&!o.interior&&!o.fixture&&o.draw.length===1&&
   (o.type==='wallInner'||o.type==='lintel'||o.type==='trim');
 const beam=o.b&&!o.interior&&!o.fixture&&o.type==='core'&&max(o.w,o.d)>5.2;
 if(!panel&&!beam&&o.type!=='wall'&&o.type!=='floor'&&o.type!=='pave')return o;
 const ref=o.draw[0],m=ref.m.elements,B=ref.B;
 if(B!==stat&&B!==street||abs(m[1])+abs(m[9])+abs(m[4])+abs(m[6])>.002||ref.t<64&&ref.t!==floor(ref.t)||ref.t>=80&&ref.t<144)return o;
 const ground=o.type==='pave',slab=o.type==='floor'||ground;
 const sx=hypot(m[0],m[2]),height=abs(m[5]),sz=hypot(m[8],m[10]);
 // Side returns of old shops use Z as the width of their facade. Keep
 // original cell order on all previously splittable walls. A quarter turn
 // maps -Z to local X and preserves the front-face texture direction.
 const turn=!slab&&o.b&&!o.interior&&sx<=1.23&&sz>1.23;
 const width=turn?sz:sx,depth=turn?sx:sz;
 const volume=!slab&&depth>1.23;
 if(!width||!height||!depth||volume&&(!o.b||!beam&&!panel&&o.type!=='wall'||o.interior||o.fixture||o.footRails||o.openingParent))return o;
 const side=ground?2:slab?2.08:1.49;
 const [nx,ny,nz]=volume?volumeBands(width,height,depth):
   [clamp(round(width/side),1,8),clamp(round((slab?depth:height)/side),1,8),1];
 const count=nx*ny*nz;
 const used=B.mesh.count-(B.returned?.length||0);
 if(count<=1||used+count+1>=B.cap||B===stat&&used>B.cap-6400&&!data?.replay)return o;
 const id=floor(ref.t),off=round((ref.t-id)*8192),i0=floor(off/64)*nx,j0=(off%64)*ny;
 if(i0+nx>64||j0+ny>64)return o;
 const rot=atan2(m[8],m[10])+(turn?HPI:0),co=cos(rot),si=sin(rot);
 const X=m[12],Y=m[13],Z=m[14],q=B.a;
 const hx=(x,z)=>(x-X)*co-(z-Z)*si;
 const hz=(x,z)=>(x-X)*si+(z-Z)*co;
 const uvX=q.getY(ref.k)/nx,uvY=q.getZ(ref.k)/ny,tag=q.getW(ref.k);
 const glass=ref.t===6&&q.getY(ref.k)===1&&q.getZ(ref.k)===1;
 const ao=turn&&tag>=32&&tag<40?tag-16:tag;
 const idx=(x,y,z)=>{
   const a=clamp(floor((hx(x,z)/width+.5)*nx),0,nx-1);
   const b=clamp(floor(((slab?-hz(x,z)/depth:(y-Y)/height)+.5)*ny),0,ny-1);
   const layer=nz===1?0:clamp(floor((hz(x,z)/depth+.5)*nz),0,nz-1);
   return (layer*ny+b)*nx+a
 };
 const meta=o.draw.splice(1),cells=[];setHidden(o);
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const a=width*((i+.5)/nx-.5),d=(j+.5)/ny-.5;
   const h=slab?height:height/ny,b=slab?-d*depth:depth*((k+.5)/nz-.5);
   const x=X+a*co+b*si,y=slab?Y:Y+height*d,z=Z-a*si+b*co;
   const t=glass?6:id+(64*(i0+i)+j0+j)/8192;
   const w=width/nx,l=slab?depth/ny:depth/nz;
   const child=anchor(o.b,o.type,x,y,z,abs(co)*w+abs(si)*l,h,abs(co)*l+abs(si)*w,ref.c,o.l);
   form(child,x,y,z,w,h,l,ref.c,t,rot,0,0,
     glass?glassSpan(i/nx,(i+1)/nx):uvX,glass?glassSpan(j/ny,(j+1)/ny):uvY,ao,B);
   child.test=pass;child.partial=true;child.color=o.color;child.weight=(o.weight||hitTypes[o.type]||0)/count;
   child.solid=o.solid;
   if(o.fracture)child.fracture=o.fracture;
   child.oc=co;child.os=si;child.ow=w;child.od=l;
   if(ground)paving.set(gkey(x,z),child);
   cells.push(child)
 }
 let cap=o.b&&!o.interior&&!o.fixture?128:0;
 for(const g of meta){
   const m=g.m.elements;
   const split=cap>0?panelBands(g,cells,idx,hx(m[12],m[14]),m[13]-Y,hz(m[12],m[14]),
     co,si,width,height,depth,nx,slab?1:ny,slab?ny:nz,cap):0;
   if(split)cap-=split;
   else cells[idx(m[12],m[13],m[14])].draw.push(g)
 }
 if(o.multi)for(const child of cells)if(child.draw.length>1)Members.register(child);
 RubbleNet.split(o,cells,meta);
 if(data)Object.assign(data,{nx,ny,nz,slab,rot,width,height,depth,cells,o});
 return cells[idx(p.x,p.y,p.z)]
}
function smallHit(o,p,r=1,shot=null){
 if(RaceProtection.absorb(p,r)||RaceProtection.part(o)||SchoolGuard.target(o,p))return 0;
 if(Online.arena&&!Arena.live)return 0;
 if(!o||o.dead)return 0;
 if(o.parcel)return RubbleNet.lotHit(o.parcel,p,1,shot);
 // Registered landmark trim, shop signs and galleries carry ordinary
 // building addresses. Keep scratch-only feedback for unowned service
 // entrances and plain landmark proxies, never for those structural parts.
 if(o.landmark&&(!o.b||!o.draw?.length))return RubbleNet.scratch(p);
 if(o.terrain)return cutStone(p,clamp(r,.33,1.11),3.04,true,!!shot);
 if(o.virtual){if(!removePavement(o))return 0;explodePiece(o,p,3.64,false,true);bedDirty=reflectDirty=shadowDirty=true;return 1}
 if(!o.draw?.length)return 0;
 if(o.b?.framePlan)Interior.prime(p,2);
 // Keep a fired weapon on the same panel boundaries as the room.
 if(!shot)o=Members.detach(o,p);
 const s=chipPanel(o,p,null,shot);
 explodePiece(s,p,3.647,!!s.falling,true);
 if(s.b&&!s.b.fall)testSupport(s.b,p);
 if(s.type==='span'||s.type==='girder')for(const a of track)if(!a.dead&&a.supports?.length&&a.supports.every(k=>k.dead))explodePiece(a,p,4);
 shadowDirty=reflectDirty=bedDirty=true;return 1
}

// At the boundary of a large impact split a neighbouring cell along a real
// diagonal. One triangular prism stays in the wall and its complementary
// volume becomes rubble. Both use the parent tile's texture coordinates.
const BrokenRim=(()=>{
 const sides=[];
 function cutCell(o,p,slab){
   if(RubbleNet.active)return null;
   if(o.draw.length!==1||o.draw[0].B!==stat)return null;
   const q=o.draw[0],m=q.m,u=q.B.a.getY(q.k),v=q.B.a.getZ(q.k);
   const target=p.clone().applyMatrix4(M().copy(m).invert());
   const X=target.x,Y=slab?-target.z:target.y;
   if(max(abs(X),abs(Y))<.22)return null;
   const flip=X*Y>0?1:0,first=flip?-X>Y:X>Y;
   if(!sides[flip]){
     const pair=sides[flip]=[faceBatch(0),faceBatch(1)];
     // Reverse the local X and normal together to keep the prism right handed.
     if(flip)for(const B of pair){
       const a=B.g.attributes.uv;
       for(let i=0;i<a.count;i++)a.setX(i,1-a.getX(i))
     }
   }
   if(sides[flip].some(b=>b.mesh.count>=b.cap))return null;
   const x=V().setFromMatrixColumn(m,0),y=V().setFromMatrixColumn(m,slab?2:1),n=V().setFromMatrixColumn(m,slab?1:2);
   if(slab)y.negate();
   if(flip){x.negate();n.negate()}
   const origin=V().setFromMatrixPosition(m);
   setHidden(o);
   const pair=sides[flip].map((B,i)=>{
     const e=i?-1:1,start=origin.clone().addScaledVector(x,-.5*e).addScaledVector(y,-.5*e);
     const a=M().makeBasis(x.clone().multiplyScalar(e),y.clone().addScaledVector(x,.5).multiplyScalar(e),n).setPosition(start);
     const k=B.add(a,q.c,q.t,u,v,16+q.B.a.getW(q.k)%16);
     const c=anchor(o.b,o.type,o.x,o.y,o.z,o.w,o.h,o.d,o.color,o.l,o.solid);
     c.draw.push({B,k,m:a,c:q.c,t:q.t});
     c.partial=true;c.weight=o.weight*.5;c.test=pass;c.edgeHalf=true;
     Members.register(c);
     return c
   });
   return pair[first?0:1]
 }
 function hit(o,p,r,out,shot=null){
   if(o.b&&o.draw[0]?.film&&!o.partial&&!o.falling&&!o.dead&&r<3.6){
     const before=o.b.all.length,glass=chipPanel(o,p,null,shot);
     if(glass!==o){
       for(let i=before;i<o.b.all.length;i++){
         const c=o.b.all[i];
         if(c===glass||pointGap(p,c)<r&&Members.touches(c,p.x,p.y-r,p.z,r,r*2+.04,0))out.push(c)
       }
       return true
     }
   }
   const span=max(o.w,o.h,o.d),local=span>15&&r<=min(6,span*.32);
   if(o.partial||o.falling||o.dead||!o.b||o.type!=='wall'&&o.type!=='floor'||o.draw.length>28||o.footRails||
      stat.mesh.count-(stat.returned?.length||0)>stat.cap-14500||span<2.68||
      !local&&(span>15||pointGap(p,o)<r-3.64))return false;
   const front=o.draw[0];if(!front||front.B!==stat||abs(front.m.elements[12]-o.x)+abs(front.m.elements[13]-o.y)+abs(front.m.elements[14]-o.z)>.178)return false;
   const d={},t=chipPanel(o,p,d,shot);
   if(t===o)return false;
   for(const k of d.cells){
      const noise=sin(k.x*71.957+k.y*151.381+k.z*28.846);
      const overlap=r+.48+.48*noise-pointGap(p,k);
      if(k!==t&&overlap<0)continue;
      const half=!shot&&k!==t&&overlap<.76?cutCell(k,p,d.slab):null;
      out.push(half||k)
   }
   return true
 }
 return {hit,cutCell}
})();
