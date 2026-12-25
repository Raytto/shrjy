// Detached props share the rubble pool. Only large, nearby pieces pay for oriented
// contacts. The source matrices survive setHidden, including trees on slopes.
const PropDebris=(()=>{
 const rot=M(),turn=new T.Quaternion(),up=V(),normal=V(),local=V();
 const timber=new Set(['log','stump','branch']);
 const props=new Set(['bench','chair','desk','wood','pole','hydrant','meter','bin','barrier','cone','hedge','sign']);
 const woods=new Set(['bench','chair','desk','wood','block']);
 const eye=()=>director?camera.position:vehicle||player||camera.position;
 function distance(x,z){
   const p=eye();
   return (x-p.x)**2+(z-p.z)**2
 }
 function far(x,z){return distance(x,z)>(budget.liveDistance+26)**2}
 function material(o){
   if(o.fracture)return o.fracture;
   const k=o.streetTag?.kind||o.type,t=o.draw[0]?.t;
   if(k==='hedge'||t===52)return 'foliage';
   if(woods.has(k)||t===51||k==='tree'&&o.draw.some(r=>r.t===51))return 'wood';
   if(t===624)return 'stone';
   if(t===617)return 'metal';
   if(t===615||t===616||t===625)return 'glass';
   if(t===6||k==='glass'||k==='stop'||k==='wall'&&(t>=8&&t<24||t>=62&&t<80||t>=145&&t<147||t>=180&&t<250||t>=390))return 'glass';
   if(o.streetTag||props.has(k)||t===4||t===5)return 'metal';
   return 'stone'
 }
 function support(b){return SourceCut.support(b,rot.makeRotationFromQuaternion(b.q).elements)}
 function flat(b){
   const pose=SourceCut.restPose(b);
   if(pose)return pose;
   if(b.kind==='crown'||b.kind==='splinter')return b.q.clone();
   const e=rot.makeRotationFromQuaternion(b.q).elements;
   if(timber.has(b.kind)&&b.kind!=='stump'){
     up.set(e[4],e[5],e[6]);normal.set(up.x,0,up.z);
     if(normal.lengthSq()<.0001)normal.set(1,0,0);else normal.normalize()
   }else{
     const wx=abs(e[1])/b.w,wy=abs(e[5])/b.h,wz=abs(e[9])/b.d;
     const i=wy>=max(wx,wz)?4:wx>=wz?0:8;
     up.set(e[i],e[i+1],e[i+2]);normal.set(0,up.y>0?1:-1,0)
   }
   return turn.setFromUnitVectors(up,normal).multiply(b.q).normalize().clone()
 }
 function contact(b,dt){
   const x=b.rx,z=b.rz,h=b.extent,I=b.invI;
   const incoming=max(0,b.wx*z-b.wz*x-b.vy);
   const J=incoming*(incoming>1.38?1+b.rebound:1)/(1+I*(x*x+z*z));
   b.vy+=J;b.wx-=z*I*J;b.wz+=x*I*J;
   const ux=b.vx+b.wy*z+b.wz*h,uz=b.vz-b.wx*h-b.wy*x;
   const mu=min(b.grip*J/max(.001,sqrt(ux*ux+uz*uz)),1/(1+I*(h*h+x*x+z*z)));
   b.vx-=mu*ux;b.vz-=mu*uz;
   b.wx+=h*mu*uz*I;b.wz-=h*mu*ux*I;b.wy+=(x*uz-z*ux)*mu*I;
   if(!b.bounce||incoming>1.38){
     if(!b.bounce&&incoming>2.14&&b.size>.28&&b.kind!=='splinter')TownSound.debris?.(b,incoming);
     b.bounce++
   }
   const friction=exp(-dt*(b.kind==='crown'?5.4:2.85));
   b.vx*=friction;b.vz*=friction;
   b.wx*=friction;b.wy*=friction;b.wz*=friction;
   b.contact+=dt
 }
 // Falling fragments make thousands of queries in the same handful of cells.
 // Keep a temporary list for the current physics pass. Never retain the grid
 // (including streamed lots) after a pass, or assume a whole building fits
 // its old bounds after a wall is split. The final tests still go through obAt.
 const cells=new Map(),pool=[];
 let hot=false;
 function column(k){
   let col=cells.get(k);
   if(col)return col;
   col=pool[cells.size]??={decks:[],solid:[],low:[],high:[]};
   cells.set(k,col);
   const a=grid.read?grid.read(k):grid.get(k);
   if(a)for(const o of a){
     if(o.dead||o.falling)continue;
     if(o.type==='hedge'||o.roadLow||o.solid&&o.type==='floor')col.decks.push(o);
     if(!o.solid&&!o.roadLow&&!o.lowSolid||o.type==='pave')continue;
     let lo,hi;
     if(o.multi&&o.type!=='floor'&&o.type!=='trim'||o.member||o.faceted||o.oriented){
       // Only cull vertical extrusions. A skew, moving or sloped member
       // needs the original expanded prism planes, including projections.
       lo=Infinity;hi=-Infinity;
       for(const row of o.draw){
         const e=row.m.elements;
         if(o.bay?.matrix||row.B.prism||e[1]||e[9]){lo=-Infinity;hi=Infinity;break}
         const half=abs(e[5])*.5;
         lo=min(lo,e[13]-half);hi=max(hi,e[13]+half)
       }
     }else if(o.roadBounds){
       const b=o.roadBounds;
       lo=b.y-b.h;hi=b.y+b.h
     }else{
       const half=(o.roadHeight||o.h)*.5+(o.roadGrade?abs(o.roadGrade*o.ow)*.5:0);
       lo=o.y-half;hi=o.y+half
     }
     col.solid.push(o);col.low.push(lo);col.high.push(hi)
   }
   return col
 }
 // The exact capsule tests expand each member's local clipping planes.
 // Enclose that expansion with a conservative box for the biggest fragment
 // radius (.41). A fixed world margin would miss skewed window corners.
 const inv=M(),margins=new Map(),limits=[];
 function footprint(o,x,y,z){
   if(o.bay?.matrix)return true;
   let b=margins.get(o);
   if(!b){
     b=limits[margins.size]??=new Float64Array(6);
     b[0]=b[1]=b[2]=Infinity;b[3]=b[4]=b[5]=-Infinity;
     margins.set(o,b);
     for(const row of o.draw){
       const e=row.m.elements,q=inv.copy(row.m).invert().elements;
       if(!q[15])continue;
       let u=.41*(sqrt(q[0]*q[0]+q[8]*q[8])+abs(q[4]));
       let v=.41*(sqrt(q[1]*q[1]+q[9]*q[9])+abs(q[5]));
       const w=.5+.41*(sqrt(q[2]*q[2]+q[10]*q[10])+abs(q[6]));
       const tri=row.B.prism;
       if(tri){const t=u;u+=v;v+=2*t}
       for(let j=0;j<3;j++){
         const a=e[12+j]+(tri?.5*(e[j]+e[4+j]):0);
         const h=abs(e[j])*(u+.5)+abs(e[4+j])*(v+.5)+abs(e[8+j])*w;
         b[j]=min(b[j],a-h-.001);b[3+j]=max(b[3+j],a+h+.001)
       }
     }
   }
   return x>=b[0]&&x<=b[3]&&z>=b[2]&&z<=b[5]&&y>=b[1]&&y<=b[4]
 }
 function nearby(x,z,r,visit,y){
   const token=++pass,ix=floor((x+r)/4),iz=floor((z+r)/4);
   // y is the bottom. Diameter <= .82 m for loose fragments.
   for(let i=floor((x-r)/4);i<=ix;i++)for(let j=floor((z-r)/4);j<=iz;j++){
     const c=column(cellID(i,j));
     for(let k=0;k<c.solid.length;k++){
       if(c.low[k]>y+.83||c.high[k]<y-.01)continue;
       const o=c.solid[k];
       if(o.test===token)continue;
       o.test=token;
       if((o.multi&&o.type!=='floor'&&o.type!=='trim'||o.member||o.faceted||o.oriented)&&!footprint(o,x,y+r-.2,z))continue;
       visit(o)
     }
   }
 }
 function endFrame(){
   if(!hot)return;
   for(const c of cells.values())c.solid.length=c.low.length=c.high.length=c.decks.length=0;
   cells.clear();margins.clear();hot=false
 }
 // Low planters and verges are deliberately passable. They still catch wood,
 // even when the curb is too short to count as a vehicle obstacle.
 function surface(b){
   let base=groundAt(b.x,b.z,b.y+.43);
   // Settle into the exposed bed only. Decks and other fragments still
   // support the full hull, including when a pit is repaired.
   if(b.soilInset&&base<0)base-=b.soilInset;
   if(b.y>.23){
     const deck=bridgeTop(b.x,b.z,b.y+.43);
     if(deck>0)base=max(base,deck)
   }
   if(RubbleNet.any)base=RubbleNet.surface(b.x,b.z,b.y,base);
   if(!b.indoor&&(b.size<.2||b.y-base>b.extent+1.45))return base;
   const k=cellID(floor(b.x/4),floor(b.z/4));
   const deck=hot?column(k).decks:grid.read?grid.read(k):grid.get(k);
   if(deck)for(const o of deck){
     if(o.dead||o.falling||o.type!=='hedge'&&!o.roadLow&&!(b.indoor&&o.solid&&o.type==='floor'))continue;
     const y=o.y+o.h*.5;
     if(y<=base||y>b.y-min(.43,b.extent)+.43)continue;
     if(abs(o.x-b.x)>o.w*.5||abs(o.z-b.z)>o.d*.5)continue;
     if(o.faceted&&o.draw[0].B.prism){
       base=Members.deck(o,b.x,b.y,b.z,0,base);
       continue
     }
     if(o.ow&&pointGap(local.set(b.x,o.y,b.z),o)>.01)continue;
     base=y
   }
   return base
 }
 // Only settled bodies can support another piece. Index their centres in
 // the existing sparse table, then intersect the *actual* top triangles.
 const sleepers=new Array(16385);
 let epoch=0,asleep=false;
 function release(i){sleepers[i]=null}
 function piles(){
   epoch++;hot=rubble.length>=52;asleep=false;
   for(const o of rubble){
     if(!o.rest||!o.rigid||o.kind==='crown'||o.size<.12||o.life<1)continue;
     const i=pileAt(o.x,o.z,true);
     o.below=sleepers[i]?.epoch===epoch?sleepers[i]:null;
     sleepers[i]=o;o.epoch=epoch;asleep=true
   }
 }
 const world=M(),va=V(),vb=V(),vc=V();
 // Resting geometry doesn't change between contacts. Cache its projected
 // triangles in world space until a kick, gust or a sinking support moves it.
 function cap(o){
   const {q,part}=o,c=o.cap;
   if(c&&c.x===o.x&&c.y===o.y&&c.z===o.z&&c.u===q.x&&c.v===q.y&&c.w===q.z&&c.s===q.w)return c;
   const mesh=part.g,a=mesh.attributes.position,index=mesh.index?.array,n=index?index.length:a.count;
   SourceCut.transform(o,1,world);
   const data=c?.data||new Float64Array(n/3*10);
   let off=0,x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
   for(let i=0;i<n;i+=3){
     va.fromBufferAttribute(a,index?index[i]:i).applyMatrix4(world);
     vb.fromBufferAttribute(a,index?index[i+1]:i+1).applyMatrix4(world);
     vc.fromBufferAttribute(a,index?index[i+2]:i+2).applyMatrix4(world);
     x0=min(x0,va.x,vb.x,vc.x);x1=max(x1,va.x,vb.x,vc.x);
     z0=min(z0,va.z,vb.z,vc.z);z1=max(z1,va.z,vb.z,vc.z);
     vb.sub(va);vc.sub(va);
     const det=vb.x*vc.z-vb.z*vc.x;
     if(abs(det)<1e-7)continue;
     va.toArray(data,off);vb.toArray(data,off+3);vc.toArray(data,off+6);data[off+9]=det;off+=10
   }
   return o.cap={x:o.x,y:o.y,z:o.z,u:q.x,v:q.y,w:q.z,s:q.w,x0,z0,x1,z1,data,off}
 }
 function roof(o,x,z,top){
   if(o.vehiclePart&&o.part.g.index)return VehiclePieces.roof(o.part,SourceCut.transform(o,1,world),x,z,top);
   const c=cap(o);
   if(x<c.x0||x>c.x1||z<c.z0||z>c.z1)return top;
   const a=c.data;
   for(let i=0;i<c.off;i+=10){
     const dx=x-a[i],dz=z-a[i+2],det=a[i+9];
     const u=(dx*a[i+8]-dz*a[i+6])/det;
     if(u<0||u>1)continue;
     const v=(dz*a[i+3]-dx*a[i+5])/det;
     if(v<0||v+u>1)continue;
     top=max(top,a[i+1]+a[i+4]*u+a[i+7]*v)
   }
   return top
 }
 function stacked(b,base){
   if(b.rest){
     const o=b.on;
     return o&&o.rest&&o.epoch===epoch?max(b.seat,base):base
   }
   b.on=null;
   if(!asleep||b.size<.105||b.kind==='crown'||b.y-b.extent>base+4.5||b.vy>1.1)return base;
   const limit=b.y-b.extent+.26,upper=base+3.5;
   if(base>limit)return base;
   // Live fragments are culled at least 22 m inside the hash border.
   const start=pileKey(b.x,b.z);
   for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
     const slot=lookupPile(start+j+k*pileN);
     if(!slot)continue;
     for(let o=sleepers[slot];o?.epoch===epoch;o=o.below){
       if(o===b||!o.rest||o.y+o.top<base+.016||o.y-o.extent>limit)continue;
       const x=o.x-b.x,z=o.z-b.z;
       if(x*x+z*z>o.size*o.size*2.35)continue;
       const y=roof(o,b.x,b.z,base);
       if(y<=base+.01||y>limit||y>upper)continue;
       base=y;b.on=o;b.seat=base
     }
   }
   return base
 }
 function nudge(b){
   const c=vehicle;
   if(!c||!c.def||b.kind==='stump'||abs(c.sp)<2.7||sim-b.born<.61||sim<b.clear)return;
   // A vehicle must actually move back into contact before kicking the
   // same body again. A stopped animation can retain the last wheel speed.
   if(b.lastCar===c&&abs(c.x-b.kickX)+abs(c.z-b.kickZ)<1.24)return;
   const x=b.x-c.x,z=b.z-c.z;
   if(abs(x)+abs(z)>c.def.d+2||b.y-b.extent>c.y+c.def.h||b.y+b.extent<c.y)return;
   const u=sin(c.a),v=cos(c.a),side=x*v+z*u,front=(x*u-z*v)*Math.sign(c.sp);
   if(abs(side)>c.def.w*.5+min(.46,b.size*.5)||front<.13||front>c.def.d*.52+.26)return;
   const speed=clamp(abs(c.sp)*.48,2.2,13),kick=clamp(side*3.1,-4.7,4.7);
   b.vx=u*Math.sign(c.sp)*speed+v*kick;b.vz=-v*Math.sign(c.sp)*speed+u*kick;
   b.vy=speed*.4;b.wx=-v*speed;b.wz=-u*speed;b.clear=sim+.57;b.lastCar=c;b.kickX=c.x;b.kickZ=c.z;
   b.bounce=0;b.rest=false
 }
 function step(b,dt){
   if(b.hinge){SourceCut.tip(b,dt);return}
   if(b.rest)nudge(b);
   const floats=b.material==='wood'||b.material==='foliage';
   if(b.rest){
     if(sim<b.check)return;
     b.check=sim+.32;
     const base=stacked(b,surface(b));
     if(RubbleNet.any&&base>b.y+b.extent+.02&&RubbleNet.surface(b.x,b.z,b.y,-1e4)>b.y+b.extent){
       b.life=min(b.life,.32);return
     }
     if(base>=b.y-b.extent-.018){
       if(!floats)return;
       // Dry streets report h=0. A basement below street level is not water.
       const level=currentAt(b.x,b.z).h;
       if((level<=.11&&!overWater(b.x,b.z))||level<b.y+.04)return
     }
     b.rest=false;b.bounce=0
   }
   if(b.delay>0){b.delay-=dt;return}
   if(!b.bounce){b.contact=0;b.settle=null}
   const fluid=currentAt(b.x,b.z),sub=b.y-b.extent<fluid.h&&(fluid.h>.11||overWater(b.x,b.z));
   b.vy-=dt*19;
   if(sub){
     b.vx=damp(b.vx,fluid.vx,4,dt);b.vz=damp(b.vz,fluid.vz,4,dt);
     if(floats)b.vy=damp(b.vy,clamp((fluid.h-b.y)*7+2.39,-5,7),8,dt);
     else b.vy=damp(b.vy,-1.1,6,dt)
   }
   const drag=exp(-dt*(b.drag+(sub?1:0)));
   b.vx*=drag;b.vz*=drag;b.wx*=drag;b.wy*=drag;b.wz*=drag;
   const x=b.x+b.vx*dt,z=b.z+b.vz*dt;
   const r=min(.41,max(.083,min(b.w,b.d)*.44));
   const query=hot?nearby:region;
   if(b.size>.34&&abs(b.vx)+abs(b.vz)>1&&obAt(x,b.y-r,z,r,2*r,.04,null,query)){
     if(obAt(x,b.y-r,b.z,r,2*r,.04,null,query))b.vx*=-.4;else b.x=x;
     if(obAt(b.x,b.y-r,z,r,2*r,.04,null,query))b.vz*=-.4;else b.z=z
   }else{b.x=x;b.z=z}
   const base=stacked(b,surface(b));
   b.y+=b.vy*dt;
   if(!b.settle){
     const half=.5*dt;
     b.q.premultiply(turn.set(b.wx*half,b.wy*half,b.wz*half,1)).normalize()
   }else b.q.slerp(b.settle,1-exp(-dt*14));
   const floorY=base+support(b);
   if(b.y>floorY+.004)return;
   b.y=floorY;
   contact(b,dt);
   if(b.contact>.27&&abs(b.vy)<.81&&!b.settle)b.settle=flat(b);
   if(!b.settle)return;
   b.vy=0;
   if(b.contact>.76&&abs(b.vx)+abs(b.vz)<.11||b.contact>1.62){
     b.rest=true;b.vx=b.vy=b.vz=b.wx=b.wy=b.wz=0;b.check=sim+.26;
     b.q.copy(b.settle);b.y=base+support(b)
   }
 }
 return {material,step,far,piles,release,endFrame}
})();
