// Distinguish the low, load-bearing planter from its leaves. Test only the
// original oriented footprint, never a whole vegetation tile or a nearby post.
const Kerbs=(()=>{
 function classify(o){
   if(o.dead||!o.draw.length||o.b&&!o.flowerBase)return;
   const hedge=o.roadLow||o.type==='hedge',curb=o.roadPiece==='curb';
   if(!hedge&&!curb&&!o.flowerBase)return;
   const v=o.draw[0].m.elements;
   const width=hypot(v[0],v[2]),depth=hypot(v[8],v[10]);
   if(width<.025||depth<.025||abs(v[5])<.047)return;
   const h=abs(v[5])+(hedge?.064:0);
   const tiltX=v[1]/width,tiltZ=v[9]/depth;
   o.stepBase={x:v[12],z:v[14],bottom:v[13]-abs(v[5])*.5,co:v[0]/width,si:v[2]/width,
     half:width*.5,span:depth*.5,tiltX,tiltZ,h}
 }
 function allowed(c,o){
   if(!c?.def?.trail||!o.stepBase||o.dead||!c.grounded)return false;
   const b=o.stepBase,cap=c.style===4||c.style===26?.562:c.style===7?.37:.453;
   if(b.h>cap||abs(c.y-b.bottom)>cap+.09)return false;
   // Once an axle is on top, a burst of throttle should not shatter the
   // object from underneath. Fast initial contacts remain real impacts.
   return c.kerbSupport?.includes(o)||hypot(c.sp,c.slip,c.vx,c.vz)<(c.style===7?12.7:16.5)
 }
 function wheel(c,x,z,y,idx=-1){
   if(!c.def.trail||c!==vehicle||!c.grounded)return y;
   const R=c.def.r;
   let best=y,hit=null;
   region(x,z,R+.19,o=>{
     if(!allowed(c,o))return;
     const b=o.stepBase,dx=x-b.x,dz=z-b.z,u=dx*b.co+dz*b.si,v=dz*b.co-dx*b.si;
     const gap=hypot(max(0,abs(u)-b.half),max(0,abs(v)-b.span));
     const height=b.bottom+b.h+u*b.tiltX+v*b.tiltZ-y;
     if(height<=.02||height>.61||gap>R+.1)return;
     // Sweep a round tyre onto the lip. The last centimetres of contact
     // model sidewall compliance and leave a continuous step on departure.
     const span=.09+sqrt(max(.001,R*R-max(0,R-height)**2));
     const t=clamp(1-gap/span),top=y+height*t*t*(3-2*t);
     if(top>best){best=top;hit=o}
   });
   if(idx>=0){(c.nextKerb||(c.nextKerb=[null,null,null,null]))[idx]=hit}
   return best
 }
 function settle(c,t,heights){
   if(!c.nextKerb)return;
   const f=c.def;
   let rise=0,stroke=0;
   if(!c.tyreHeights)c.tyreHeights=new Float64Array(heights);
   for(let i=0;i<4;i++){
     const delta=heights[i]-c.tyreHeights[i];
     if(c.nextKerb[i]||c.kerbSupport?.[i]){
       rise+=max(0,delta)*.25;stroke=max(stroke,abs(delta))
     }
     c.tyreHeights[i]=heights[i]
   }
   if(rise>.0001){
     // Work against gravity is paid for by forward kinetic energy. A tyre
     // at a crawl can still climb with engine torque in the following step.
     const v=abs(c.sp);
     c.sp=Math.sign(c.sp)*max(v*.84,sqrt(max(0,v*v-19.62*rise)));
   }
   if(stroke>.018&&abs(c.sp)>.85){
     c.kerbKick=max(c.kerbKick||0,min(.098,stroke*.44));
     const j=clamp(stroke/max(.003,t)*.084);
     shaking=max(shaking,.009+.039*j);
     if(j>.138&&sim>(c.kerbNoise??-1)){sfx('bonk',.09+.17*j);c.kerbNoise=sim+.188}
   }
   const swap=c.kerbSupport;c.kerbSupport=c.nextKerb;c.nextKerb=swap||[null,null,null,null]
 }
 return {classify,allowed,wheel,settle}
})();
