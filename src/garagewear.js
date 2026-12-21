// GARAGEWEAR START
// Original voxel vehicle effects for Tianfu. Geometry changes are local to the
// current vehicle's draw span. Detached geometry is owned by VehiclePieces.
const GarageWear=(()=>{
 const dark=0x14212b,ink=0x202932,ash=0x393a3f,ash2=0x534843,rust=0x714935,
       steel=0x869bad,edge=0xc2d8d6,warm=0xffde83,gold=0xffad32,hot=0xff632e,
       glass=0x74a2b1,ice=0xc7eff6,night=0x23354a;
 const root=M(),inv=M(),l=M(),r=M(),basis=M(),scratch=M(),lift=M(),tmp=M(),panel=M(),joint=M();
 const points=[-1,1],spot=V(),accent=new T.Color();
 let eventID=0,strikes=new WeakMap(),retired=new WeakSet();
 // Rim, lid, rear trim, glass-side landmarks. Local -Z is ahead.
 const hoods=[
   [-1.43,.91,1.34],[-1.43,.91,1.34],[-1.43,.91,1.34],[-1.43,.91,1.34],
   [-1.45,1.14,1.30],[-1.36,.624,1.734],[-1.437,.781,1.45],[-1.66,1.15,1.369],
   null,null,null,null,[-1.53,.862,1.59],[-2.252,1.142,1.10],null
 ];
 const sideMark=[1.014,1.028,1.014,1.014,.985,1.029,1.03,1.033,1.228,1.229,1.261,1.347,.998,1.111,1.25,.078,.253];
 const sideY=[.743,.684,.66,.726,.968,.602,.674,.971,1.029,1.596,1.546,1.113,.763,1.454,1.645,.629,.431];
 const rearMark=[2.166,2.166,2.183,2.193,2.146,2.339,2.347,2.403,4.027,1.942,2.974,2.638,2.424,2.861,3.527,.733,.928];
 const rimY=[.489,.489,.479,.512,.593,.387,.36,.461,.564,1.126,.703,.739,.424,.417,.548];
 const rimZ=[2.211,2.211,2.218,2.208,2.145,2.297,2.243,2.403,4.011,1.786,2.81,2.563,2.34,2.823,3.43];
 const rearY=[.769,.769,.769,.878,1.056,.729,.675,.958,1.127,1.647,1.372,1.113,.791,1.171,1.271,.625,.677];
 const rigSize=[null,{w:2.42,h:1.66,d:5.19,r:.36},{w:2.832,h:2.52,d:6.5,r:.37},{w:6.93,h:1.81,d:6.31,r:.38}];
 let id=0,def=null,hp=1,wear=0,stage=0,tag=0,force=0,level=0,shake=0,glassBudget=0,vehicleColor=0;
 let close=false,veryClose=false,spin=0,wobble=0,speed=0,wing=0;
 const darken=(color,k)=>(((color>>16)*k|0)<<16)|(((color>>8&255)*k|0)<<8)|((color&255)*k|0);
 const approx=(a,b,t=.048)=>abs(a-b)<t;
 const stepNo=h=>h<.29?3:h<.53?2:h<=.77?1:0;
 function part(m,x,y,z,w,h,d,c,t=5,a=0,p=0,b=0,B=dyn){model(m,x,y,z,w,h,d,c,t,a,p,b,B)}
 function bar(m,x,y,u,v,z,width,depth,c,t=5){
   part(m,(x+u)*.5,(y+v)*.5,z,hypot(u-x,v-y)+.002,width,depth,c,t,0,0,atan2(v-y,u-x))
 }
 function pose(c){trs(root,c.x,c.y,c.z,1,1,1,-(c.a||0),c.pitch||0,c.roll||0)}
 function pivot(m,x,y,z,a,p,b,dx=0,dy=0,dz=0){
   trs(m,x+dx,y+dy,z+dz,1,1,1,a,p,b);
   const e=m.elements;
   e[12]-=x*e[0]+y*e[4]+z*e[8];
   e[13]-=x*e[1]+y*e[5]+z*e[9];
   e[14]-=x*e[2]+y*e[6]+z*e[10]
 }
 function tint(B,i,k){
   const a=B.mesh.instanceColor.array,j=i*3;
   a[j]*=k;a[j+1]*=k;a[j+2]*=k
 }
 function paint(B,i,c,t=4){
   B.a.setX(i,t);B.mesh.setColorAt(i,accent.setHex(c,T.LinearSRGBColorSpace))
 }
 function localAt(m,e,j){
   const i=4*j;
   return sqrt(e[i]*e[i]+e[i+1]*e[i+1]+e[i+2]*e[i+2])
 }
 function copyInstance(B,i,j){
   if(i===j)return;
   B.mesh.instanceColor.array.copyWithin(j*3,i*3,i*3+3);
   B.a.array.copyWithin(j*4,i*4,i*4+4)
 }
 function compact(B,a,b){
   if(a===b)return;
   const q=B.mesh.count;
   if(q>b){
     B.mesh.instanceColor.array.copyWithin(a*3,b*3,q*3);
     B.a.array.copyWithin(a*4,b*4,q*4);
     B.mesh.instanceMatrix.array.copyWithin(a*16,b*16,q*16)
   }
   B.mesh.count=q-b+a;B.dirty=true
 }

 /* @include vehicles/damage/glass.js */
 /* @include vehicles/damage/body-deformation.js */

 /* @include vehicles/damage/marks.js */
 function car(c,base){
    if(!c||c.dead||!c.def||!(c.hull<c.hullMax)||c.rig||StreetDamage.mask(c))return base(c);
    const eye=camera.position,d=(c.x-eye.x)**2+(c.y-eye.y)**2+(c.z-eye.z)**2;
    const near=c===vehicle||d<152*152;
    if(!near)return base(c);
    const start=dyn.mesh.count,startW=wheel.mesh.count;
    const result=base(c);
    const end=dyn.mesh.count,endW=wheel.mesh.count;
    if(start===end&&startW===endW||end>dyn.cap-192||endW>wheel.cap-12)return result;
    id=c.style;def=c.def;
    if(id<0||id>16)return result;
    hp=clamp(c.hull/c.hullMax);
    const D=1-hp;stage=stepNo(hp);wear=clamp((D-.026)*1.219);
    close=c===vehicle||d<78*78;veryClose=c===vehicle||d<42*42;
    level=veryClose?0:close?1:2;
    tag=(id*7+(c.color||0)%3)%7;vehicleColor=c.color??def.color??steel;
    const hit=strikes.get(c.breakSource||c);
    force=hit?hit.k*clamp(1-(sim-hit.t)*3.482):0;
    speed=clamp(abs(c.sp||0)/11);
    shake=force*.131+speed*.072;
    spin=c.tyrePhase??(c.trip||0)/.43;
    wobble=sin(spin*1.13)*speed+.41*force;
    glassBudget=close?(veryClose?2:1):0;
    wing=(.127+shake*.244)*wear+speed*wear*.044*sin(sim*19.317);
    pose(c);inv.copy(root).invert();
    const front=hoods[id];
    if(front){
       const q=front,h=clamp((D-.152)*1.178);
       const a=h*(.391+shake*.62+speed*.054*sin(sim*18.83+tag));
       pivot(panelHinge,0,q[1],q[0]+q[2]*.438,.025*h,a,-.058*h,0,.052*h,0)
    }
    if(id===4&&stage===2)pivot(lift,-.207,1.318,2.154,.147*wear,.087+wobble*.03,-.417,-.097,-.102,.033);
    work(dyn,start,end);
    work(wheel,startW,endW);
    marks(c);
    return result
 }

 // Sparks inherit the carrier's motion without consuming gameplay randomness.
 let random=37;
 function noise(){
    random=(Math.imul(random,1664525)+1013904223)>>>0;
    return random/4294967296
 }
 function jitter(v){return (noise()*2-1)*v}
 function wake(c){
    random=(Math.imul(++eventID,2654435761)^(floor(c.x*71)+floor(c.z*37))^(c.color||0))>>>0;
    pose(c)
 }
 function far(c){
    if(c===vehicle)return false;
    // A chase camera can lag a teleport or a cut. Always keep a contact
    // involving the currently driven car within the nearby wear budget.
    if(vehicle&&(vehicle.x-c.x)**2+(vehicle.y-c.y)**2+(vehicle.z-c.z)**2<12*12)return false;
    const p=camera.position;return (p.x-c.x)**2+(p.y-c.y)**2+(p.z-c.z)**2>128*128
 }
 /* @include vehicles/damage/contact-zones.js */
 /* @include vehicles/damage/impact.js */
 function wreck(c){
    if(!c||retired.has(c)||far(c))return;
    retired.add(c);
    VehiclePieces.wreck(c)
 }
 function step(t){if(t>0)VehiclePieces.step()}
 function draw(){VehiclePieces.draw()}
 function clear(){
    eventID=0;strikes=new WeakMap();retired=new WeakSet();VehiclePieces.reset()
 }
 // The global rubble counter already owns every released vehicle part.
 const debrisCount=()=>0;
 return {car,impact,shunt,roof,compression,wreck,step,draw,clear,stamp,lamps,debrisCount}
})();
// GARAGEWEAR END
