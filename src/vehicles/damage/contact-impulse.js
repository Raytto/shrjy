// Units here are metres, seconds and radians. With heading a the vehicle
// points along (sin a,-cos a), so a point r moves by yaw * (-rz,rx).
// Impulses are divided by the first vehicle's mass. A fixed surface has
// zero inverse mass, and a second vehicle takes the opposite impulse.
const RoadImpulse=(()=>{
 const omega=c=>(c.dynamics?.yaw||0)+(c.spin||0);
 const invI=f=>f.inertia>0?f.kg/f.inertia:12/(f.w*f.w+f.d*f.d);
 function writeYaw(c,w){
   const value=clamp(w,-3.5,3.5);
   if(c.dynamics){c.dynamics.yaw=value;c.spinSteer=value;c.spin=0}
   else c.spin=value
 }
 function solve(c,b,nx,nz,rx,rz,sx,sz,vx,vz,ux,uz,mu,restitution,keep=0){
   const ar=rx*nz-rz*nx,at=rx*nx+rz*nz,br=sx*nz-sz*nx,bt=sx*nx+sz*nz;
   const ratio=b?c.def.kg/b.def.kg:0,ia=invI(c.def),ib=b?ratio*invI(b.def):0;
   const wa=omega(c),wb=b?omega(b):0;
   const vn=(vx-ux)*nx+(vz-uz)*nz+ar*wa-br*wb;
   const vt=(vz-uz)*nx-(vx-ux)*nz+at*wa-bt*wb;
   if(vn>=-.00001)return {X:vx,Z:vz,wx:wa,wx2:wb,bx:0,bz:0,jn:0,jt:0,closing:0,vt};
   const normal=1+ratio+ar*ar*ia+br*br*ib,tangent=1+ratio+at*at*ia+bt*bt*ib;
   const target=keep?vn*keep:vn< -1?min(5.75,-vn*restitution):0;
   let jn=0,jt=0,w=wa,v=wb;
   // Contact-space normal and tangent are coupled by the lever arm.
   // Clamp the *total* tangent impulse to the Coulomb cone, not a fixed
   // portion of the car's speed on each frame that the rail is touching.
   const update=()=>{
     w=clamp(wa+(ar*jn+at*jt)*ia,-3.5,3.5);
     v=clamp(wb-(br*jn+bt*jt)*ib,-3.5,3.5)
   };
   for(let i=0;i<5;i++){
     const gap=vn+jn*(1+ratio)+ar*(w-wa)-br*(v-wb);
     jn=max(0,jn+(target-gap)/normal);
     update();
     const slip=vt+jt*(1+ratio)+at*(w-wa)-bt*(v-wb);
     jt=clamp(jt-slip/tangent,-mu*jn,mu*jn);
     update()
   }
   // Once yaw reaches the tyre solver limit, further closing must be
   // removed by translation rather than turning through a solid surface.
   const residual=target-vn-jn*(1+ratio)-ar*(w-wa)+br*(v-wb);
   if(residual>0){jn+=residual/(1+ratio);update()}
   const dx=nx*jn-nz*jt,dz=nz*jn+nx*jt;
   return {X:vx+dx,Z:vz+dz,wx:w,wx2:v,bx:-ratio*dx,bz:-ratio*dz,jn,jt,closing:-vn,vt}
 }
 // Some procedural hills and shop interiors only expose a boolean overlap.
 // Probe that exact predicate at the time of contact so open doorways and
 // excavated terrain continue to use the same rule as the original query.
 function terrain(c,q,vx,vz){
   const o=q.o;
   if(o.roadFace)return {nx:o.nx,nz:o.nz,p:V(o.x,q.y+min(c.def.h*.5,.69),o.z)};
   let nx=0,nz=0;
   const r=q.radius,h=c.def.h*.94,step=clamp(r*.32,.065,.24);
   for(let i=0;i<12;i++){
     const x=cos(i*PI/6),z=sin(i*PI/6);
     if(!obAt(q.u+x*step,q.y,q.v+z*step,r,h,.61,c)){nx+=x;nz+=z}
   }
   let l=hypot(nx,nz);
   if(l<.1){nx=-vx;nz=-vz;l=hypot(nx,nz)||1}
   nx/=l;nz/=l;
   return {nx,nz,p:V(q.u-r*nx,q.y+c.def.h*.5,q.v-r*nz)}
 }
 function wall(c,q,h,vx,vz){
   const {p,nx,nz,mat,stopped,retain}=h,o=q.o;
   const metal=o.raceRail||o.type==='guardrail'||o.roadPiece==='rail'||mat==='metal';
   const mu=metal?.236:mat==='glass'?.16:mat==='wood'?.39:o.terrain&&!o.roadFace?.51:.438;
   const friction=mu*(1-.34*clamp(typeof rainPower==='function'?rainPower():0));
   const rebound=c.def.bumper?.64:o.raceRail?.148:metal?.115:mat==='wood'?.17:.092;
   const solveX=p.x-q.cx,solveZ=p.z-q.cz;
   const hit=solve(c,null,nx,nz,solveX,solveZ,0,0,vx,vz,0,0,friction,stopped?rebound:0,stopped?0:retain);
   if(hit.jn>.00001)writeYaw(c,hit.wx);
   return hit
 }
 function velocity(c){
   const s=sin(c.a),a=cos(c.a);
   return {x:s*c.sp+a*c.slip+c.vx,z:-a*c.sp+s*c.slip+c.vz}
 }
 function setVelocity(c,x,z,w){
   const s=sin(c.a),a=cos(c.a);
   c.sp=x*s-z*a;c.slip=x*a+z*s;c.vx=c.vz=0;
   if(w!=null)writeYaw(c,w)
 }
 // The contact manifold of two oriented car footprints is clipped to the
 // common length of their faces. An aligned impact acts at the centre.
 // A clipped bumper or a nose hitting a door has a real yaw lever.
 function pair(c,b,x,z,fixed=false){
   const A=c.def,B=fixed?RigRide.body(b):b.def;
   const rx=cos(c.a),rz=sin(c.a),sx=cos(b.a),sz=sin(b.a),a=x-b.x,d=z-b.z;
   const span=(f,u,v,p,q)=>.5*(abs(u*p+v*q)*f.w+abs(u*q-v*p)*f.d);
   let depth=Infinity,nx=0,nz=0;
   function axis(u,v){
     const center=u*a+v*d;
     const gap=span(A,u,v,rx,rz)+span(B,u,v,sx,sz)-abs(center);
     if(gap>=depth)return;
     depth=gap;const side=center>=0?1:-1;nx=side*u;nz=side*v
   }
   axis(rx,rz);axis(-rz,rx);axis(sx,sz);axis(-sz,sx);
   const tx=-nz,tz=nx;
   const an=span(A,nx,nz,rx,rz),bn=span(B,nx,nz,sx,sz);
   const at=span(A,tx,tz,rx,rz),bt=span(B,tx,tz,sx,sz);
   const offset=(b.x-x)*tx+(b.z-z)*tz,lo=max(-at,offset-bt),hi=min(at,offset+bt);
   const vertex=(f,u,v)=>{
     const right=nx*u+nz*v,front=nx*v-nz*u;
     if(min(abs(right),abs(front))<.039)return null;
     return .5*(Math.sign(right)*f.w*(tx*u+tz*v)+Math.sign(front)*f.d*(tx*v-tz*u))
   };
   const ca=vertex(A,rx,rz),cb=vertex(B,sx,sz);
   const t=clamp(ca!=null?-ca:cb!=null?offset+cb:(lo+hi)*.5,lo,hi);
   const u=-an+max(0,depth)*.5;
   const px=u*nx+t*tx,pz=u*nz+t*tz;
   const v=velocity(c),w=fixed?{x:0,z:0}:velocity(b);
   const hit=solve(c,fixed?null:b,nx,nz,px,pz,px+a,pz+d,v.x,v.z,w.x,w.z,fixed?.37:.31,(c.def.bumper||b.def?.bumper)?.7:.14);
   return {...hit,nx,nz,depth,px:x+px,pz:z+pz}
 }
 function push(c,h,other=false){
   if(!h.jn)return;
   if(other){
     if(!c.dynamics){c.vx+=h.bx;c.vz+=h.bz;writeYaw(c,h.wx2);return}
     const v=velocity(c);setVelocity(c,v.x+h.bx,v.z+h.bz,h.wx2)
   }else setVelocity(c,h.X,h.Z,h.wx)
 }
 function scrub(c,p,h,metal){
   const v=abs(h.vt);
   if(h.jn<.035||v<3.1||!h.jt)return;
   const force=clamp((v-3.1)/18)*clamp(sqrt(abs(h.jt))+.12);
   c.railRub=max(c.railRub||0,force);
   if(metal&&v>8&&!(c.sparkWait>0)&&typeof spark==='function'){
     c.sparkWait=.075;
     for(let i=0;i<min(4,ceil(force*3.8));i++)spark(p,2+force*4,i%2?0xffc95a:0xffeebd)
   }
 }
 return {solve,terrain,wall,omega,velocity,setVelocity,pair,push,scrub}
})();
