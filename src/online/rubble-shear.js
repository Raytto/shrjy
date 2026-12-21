// Disposable, nearby-only falling walls. Reuse the plot's window shader,
// tint, UVs and footprint. The city batch itself is restored byte-for-byte.
// No panel is a replicated entity or a persistent physics body.
const Shear=(()=>{
 const live=new Set(),thickness=.193;
 const indices=[0,1,2,0,2,3,4,6,5,4,7,6,0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0];
 function release(v){
   const s=v.panels;
   if(!s)return;
   s.mesh.parent?.remove(s.mesh);s.mesh.geometry.dispose();
   live.delete(s);v.panels=null
 }
 function make(t,b){
   // All outer/inner wall quads precede the roof and decorative strips.
   // Preserve facade UVs and bound the triangle count on complex parcels.
   const g=t.mesh.geometry,base=g.attributes.position,privateSpan=b.collapse;
   const source=privateSpan?.id===g.id?privateSpan.points:base.array.subarray(b.begin,b.end);
   const xy=[],profile=[],index=[],panels=[],step=b.office?3.85:3.14;
   const low=budget.tier<2,walls=b.wallCount||4,limit=low?480:1280;
   const unit=b.survey?max(2.82,sqrt(b.area/limit)):step;
   const rows=b.survey?clamp(round(b.h/unit),1,min(low?14:36,max(1,floor(limit/walls)))):
     min(low?14:34,max(3,round(b.h/step)));
   let n=(round(53*b.x)-round(171*b.z))>>>0;
   const rand=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296);
   for(let side=0;side<walls;side++){
     const i=side*12,X=source[i],Z=source[i+2],dx=source[i+3]-X,dz=source[i+5]-Z;
     const width=hypot(dx,dz),cols=b.survey?clamp(round(width/unit),1,min(10,max(1,floor(limit/(walls*rows))))):
       clamp(round(width/(low?4.92:b.office?2.68:3.22)),2,8);
     if(width<.03)continue;
     const profileStart=(b.begin/3+side*4)*4;
     const baySpan=b.survey?g.attributes.profile.array[profileStart+4]:width;
     const style=b.survey?g.attributes.profile.array[profileStart+3]:b.office?-1:-2;
     // Both neighbours use the same displaced sheet corners. They meet
     // exactly until the shearing wave arrives and tear across some panes.
     const cuts=[];
     for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++)
       cuts.push([(c+(c&&c<cols?(rand()-.5)*.61:0))*width/cols,
                  (r+(r&&r<rows?(rand()-.5)*.51:0))*b.h/rows]);
     const ux=dx/width,uz=dz/width,nx=-uz,nz=ux,ww=width/cols,hh=b.h/rows;
     for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
       const k=xy.length/3,x=X+(c+.5)*ww*ux,z=Z+(c+.5)*ww*uz,y=(r+.5)*hh;
       const group=sin(side*5.1+c*2.76+floor(r/3)*4.56);
       const face=(cols+1)*r+c;
       const corners=[cuts[face],cuts[face+1],cuts[face+cols+2],cuts[face+cols+1]];
       const offsets=[];
       for(const [u,v] of corners)offsets.push(u-(c+.5)*ww,v-(r+.5)*hh);
       panels.push({x,y,z,ux,uz,nx,nz,offsets,
          start:.045+.265*y/b.h+.043*group+.066*rand(),rate:2.36+rand()*1.59,
          speed:.927+.245*rand(),kick:.52+rand()*1.57,drift:rand()*1.64-.82,
          tilt:(rand()-.41)*2.77,roll:(rand()-.5)*1.54});
       for(let v=0;v<8;v++){
         const [u,h]=corners[v&3];
         xy.push(0,0,0);
         profile.push(u*baySpan/width,b.survey?h*b.levels/b.h:h,b.c,v>=4?0:style)
       }
       for(const n of indices)index.push(k+n)
     }
   }
   const geo=new T.BufferGeometry();
   const pos=new T.BufferAttribute(new Float32Array(xy),3).setUsage(T.DynamicDrawUsage);
   geo.setAttribute('position',pos);geo.setAttribute('profile',new T.BufferAttribute(new Float32Array(profile),4));geo.setIndex(index);
   const mesh=new T.Mesh(geo,t.mesh.material);
   mesh.matrixAutoUpdate=false;mesh.frustumCulled=false;
   t.mesh.add(mesh);
   const s={panels,pos,mesh,bytes:pos.array.byteLength+geo.attributes.profile.array.byteLength+geo.index.array.byteLength};
   live.add(s);return s
 }
 // The avenue meshes contain angled returns and sloping top edges.
 // Cut directly in each captured quad's (span, height) coordinates.
 function makeWing(t,b){
   const panels=[],ink=[],uv=[],index=[],xy=[];
   // A lakeside facade can continue below grade. Clamping its first
   // frame to the sidewalk would crush every panel below the waterline.
   let floorY=-.245;
   let seed=(round(b.x*778)-round(b.z*538))>>>0;
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   // Narrow freestanding signs and small glass kiosks would shed just
   // one intact sheet per wall at the normal tower panel size.
   const small=b.skins.length<=4&&b.area<90&&b.skins[0]?.stepX!==undefined;
   const unit=small?1.54:max(2.81,sqrt(b.area/(budget.tier<2?304:816)));
   for(const q of b.skins){
     floorY=min(floorY,q.y+min(0,q.dy)-.245);
     const cols=clamp(round(q.w/unit),1,15),rows=clamp(round((q.h0+q.h1)*.5/unit),1,38),cuts=[];
     for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
       const u=(j+(!j||j===cols?0:(rand()-.5)*.56))/cols;
       const v=(i+(!i||i===rows?0:(rand()-.5)*.47))/rows;
       cuts.push([q.w*u,q.y+q.dy*u+mix(q.h0,q.h1,u)*v])
     }
     for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
       const k=xy.length/3,s=i*(cols+1)+j,ids=[s,s+cols+1,s+cols+2,s+1];
       const along=ids.reduce((a,id)=>a+cuts[id][0],0)*.25,y=ids.reduce((a,id)=>a+cuts[id][1],0)*.25;
       const offsets=[];
       for(const id of ids)offsets.push(cuts[id][0]-along,cuts[id][1]-y);
       const u=along/q.w,up=y-q.y-q.dy*u;
       const v=up<=u*q.h1?up/q.h1:u+(up-u*q.h1)/q.h0,bias=2*min(u,v)-v;
       panels.push({x:q.x+along*q.ux+(q.stepX||0)*v+(q.skewX||0)*bias,y,
         z:q.z+along*q.uz+(q.stepZ||0)*v+(q.skewZ||0)*bias,ux:q.ux,uz:q.uz,nx:q.nx,nz:q.nz,offsets,
         start:.052+.21*clamp(y/b.h)+.056*rand(),rate:2.26+rand()*1.42,
         speed:.935+.13*rand(),kick:.81+rand()*2.43,drift:rand()*1.52-.76,
         tilt:(rand()-.42)*2.23,roll:(rand()-.5)*1.23});
       for(let f=0;f<8;f++){
         const color=f<4?q.tint:0x988f87;
         xy.push(0,0,0);uv.push(0,0);
         ink.push((color>>16)&255,(color>>8)&255,color&255,f<4?q.m:0)
       }
       for(const n of indices)index.push(k+n)
     }
   }
   const geo=new T.BufferGeometry();
   const pos=new T.BufferAttribute(new Float32Array(xy),3).setUsage(T.DynamicDrawUsage);
   geo.setAttribute('position',pos);
   geo.setAttribute('ink',new T.BufferAttribute(new Uint8Array(ink),4));
   geo.setAttribute('uv',new T.BufferAttribute(new Uint8Array(uv),2,true));
   geo.setIndex(index);
   const mesh=new T.Mesh(geo,t.mesh.material);
   mesh.matrixAutoUpdate=false;mesh.frustumCulled=false;
   t.mesh.add(mesh);
   const s={panels,pos,mesh,floorY,bytes:pos.array.byteLength+ink.length+uv.length+geo.index.array.byteLength};
   live.add(s);return s
 }
 function move(s,b,u){
   const a=s.pos.array,floorY=s.floorY??-.245,tilt=sin(u*PI)*.071;
   const rx=sin(b.x+b.z)*tilt,rz=cos(2*b.x-b.z)*tilt;
   const fall=(b.h+11.28)*u*u;
   let i=0;
   for(const p of s.panels){
     const t=clamp((u-p.start)*p.rate),v=t*t*(3-2*t);
     const turn=v*p.roll,bank=v*p.tilt,sa=sin(turn),ca=cos(turn),sb=sin(bank),cb=cos(bank);
     const x=p.x+rx*p.y+(p.nx*p.kick+p.ux*p.drift)*v;
     const z=p.z+rz*p.y+(p.nz*p.kick+p.uz*p.drift)*v;
     const y=p.y-fall*(1+(p.speed-1)*v)-(p.x-b.x)*rx-(p.z-b.z)*rz;
     // Rotate each thick panel about its own centre, preserving window UVs.
     for(let k=0;k<8;k++){
       const j=(k&3)*2,w=p.offsets[j],h=p.offsets[j+1];
       const c=w*ca-h*sa,d=w*sa+h*ca,r=k<4?0:-thickness;
       const out=d*sb+r*cb,up=d*cb-r*sb;
       a[i++]=x+p.ux*c+p.nx*out+rx*up;
       a[i++]=max(floorY,y+up);
       a[i++]=z+p.uz*c+p.nz*out+rz*up
     }
   }
   s.pos.needsUpdate=true
 }
 function update(v,t,b,u){
   if(v.panels&&(v.panels.mesh.parent!==t.mesh||u>=1))release(v);
   if(!u||u>=1||!t.mesh||b.end-b.begin<60)return false;
   if(!v.panels){
     // A 440 m hall can be struck from right beside its far entrance.
     // Use the same impact focus as the collapse and dust passes, while
     // retaining the centre check and the original live/distance budgets.
     const eye=camera.position,focus=v.focus||v.hits?.at(-1)?.at;
     const d=min((eye.x-b.x)**2+(eye.z-b.z)**2,
       focus?(eye.x-focus.x)**2+(eye.z-focus.z)**2:Infinity);
     if(u>.35||d>min(165,budget.liveDistance)**2||live.size>=1+floor(budget.tier*.66))return false;
     v.panels=b.skins?makeWing(t,b):make(t,b)
   }
   if(!v.panels)return false;
   move(v.panels,b,u);return true
 }
 function stats(){
   let sheets=0,bytes=0;
   for(const s of live){sheets+=s.panels.length;bytes+=s.bytes}
   return {sheets,animationBytes:bytes}
 }
 return {update,release,stats,thickness}
})();
