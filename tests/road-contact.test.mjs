// Drive real city roads and the tyre solver on a flat instrumented test pad.
// Only unrelated presentation, the broadphase lookup and input are replaced.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {onlineRoads} from './chengdu-fixture.mjs';
const source=n=>readFileSync(new URL('../src/'+n+'.js',import.meta.url),'utf8');
function rig(){
 const traffic=source('traffic');
 const code=[
 'const {abs,sin,cos,exp,sqrt,hypot,min,max,round,ceil,floor,atan2,PI}=Math;',
 'const west=-100,east=100,modeCam=0,stats={meters:0,maxSpeed:0,drift:0,crash:0},player={};',
 'const Controller={drive:{x:0,y:0}},touchUI=false,guard=true,viewer=false,director=false;',
 'let padActive=false,vehicle,wetness=0,rush=0,sim=0,shaking=0;',
 'const rainPower=()=>wetness,Kerbs={wheel:()=>0},CDRoads={onRoad:()=>true,inTube:()=>false};',
 'const carWater=()=>false,rnd=()=>1,roadSmoke=()=>{},tyreTrack=()=>{},sfx=()=>{},award=()=>{};',
 'const contactY=()=>0,bridgeTop=()=>0,overWater=()=>false;',
 source('core').split(/\r?\n/).find(x=>x.startsWith('const clamp=')),
 source('motion').split('let jumps=')[0],
 source('garage').split(' const P=-1,')[0]+'return {spec}})()',
 source('cycleworks').split('const CycleWorks=')[0],
 source('motorbikes').split(' function park()')[0]+'return {register}})()',
 source('roadkit').split('const roadTreads')[0],
 source('vehicles/dynamics'),
 source('destruction/raycast').split('function scanRay')[0],
 source('vehicles/damage/contact-impulse'),source('vehicles/damage/obstacle-impact'),
 'let obstacle,collisions=0,sparks=0,city=null;',
 'const V=(x,y,z)=>({x,y,z}),Peak={roadAt:()=>false},Circuits={practice:()=>false,surface:()=>false},race=true;',
 'const GarageWear={shunt(){}},TownSound={material(){}},spark=()=>sparks++;',
 'const currentAt=()=>({h:0,vx:0,vz:0}),vortices=[],cars=[],parkedRigs=[],crowd=[],CDTerrain={left:-5e4,right:5e4,top:-5e4,bottom:5e4};',
 'const carBottom=()=>{},hitCar=(c,d)=>{c.hull-=d;collisions++},groundAt=()=>0;',
 'const obAt=(x,y,z,r,h,step)=>{if(city){const w=city.blocked(x,y,z,r,h,step,2);return w?.roadFace?w:w?{terrain:true}:null}return obstacle&&pointGap({x,y,z},obstacle)<r?obstacle:null};',
 traffic.slice(traffic.indexOf('function roadImpact('),traffic.indexOf('function carMotion(')),
 traffic.slice(traffic.indexOf('function chassisContact('),traffic.indexOf('function renderTown(')),
 'function car(id,speed,a=0,x=0,z=0,y=0){',
 'pressed.clear();sim=0;collisions=0;sparks=0;',
 'const c=vehicle={style:id,def:drivingProfiles[id],sp:speed,slip:0,grounded:true,x,y,z,roadAngle:0,a,brakePitch:0,steer:0,hull:100,hullMax:100,brake:0,heave:0,locked:0,spin:0,vx:0,vy:0,vz:0,light:0,door:0,pitch:0,roll:0,action:0,trip:0};Tyres.reset(c);return c}',
 'return {car,profile:drivingProfiles,wall:w=>obstacle=w,city:m=>city=m,I:RoadImpulse,contact:RoadLoad.contact,probe:chassisContact,read:()=>({collisions,sparks}),',
 'step:(c,t=1/60)=>{stepRoadCar(c,t,true,0);sim+=t}}'
 ];
 return Function(code.join('\n'))()
}
const {sin,cos,hypot,abs,PI}=Math;
const rail=(side=1,x=0,z=0)=>({type:'rail',raceRail:true,x:x+.075*side,y:1,z,w:.15,d:1000,h:2});
const simulate=(id,side,kph,degrees,fps,ms=340)=>{
 const s=rig(),angle=side*degrees*PI/180,f=s.profile[id],width=abs(cos(angle))*f.w*.5+abs(sin(angle))*f.d*.5;
 s.wall(rail(side));const c=s.car(id,kph/3.6,angle,-side*(width+.37));
 let yaw=0,rub=0,maxInset=-100,contactSpeed=null;
 for(let i=0;i<fps*ms/1000;i++){
   s.step(c,1/fps);
   const w=abs(cos(c.a))*f.w*.5+abs(sin(c.a))*f.d*.5;
   maxInset=Math.max(maxInset,c.x*side+w);rub=Math.max(rub,c.railRub);
   if(s.read().collisions&&contactSpeed===null)contactSpeed=hypot(c.sp,c.slip);
   if(abs(c.dynamics.yaw)>abs(yaw))yaw=c.dynamics.yaw
 }
 return {kph,degrees,fps,id,travel:-c.z,side:c.x,yaw,rub,inset:maxInset,speed:hypot(c.sp,c.slip),contactSpeed,...s.read()}
};
test('high speed right and left rail scrapes preserve tangent speed, mirrored yaw and finite contact sound',t=>{
 for(const [id,kph] of [[22,253],[3,154],[33,98],[36,42],[37,46]]){
   const measures=[];
   for(const fps of [30,60,120]){
     const a=simulate(id,1,kph,9,fps),b=simulate(id,-1,kph,9,fps);
     assert(a.travel>kph/3.6*.235,JSON.stringify(a));
     assert(a.contactSpeed>kph/3.6*.71,JSON.stringify(a));assert(abs(a.yaw)>.13,JSON.stringify(a));
     assert(a.inset<.17,JSON.stringify(a));assert(a.rub>0&&a.sparks>0,JSON.stringify(a));
     assert(abs(a.yaw+b.yaw)<.12&&abs(a.travel-b.travel)<.16,JSON.stringify({a,b}));
     measures.push(a.travel);if(fps===60)t.diagnostic(JSON.stringify(a))
   }
   assert(Math.max(...measures)/Math.min(...measures)<1.24)
 }
});
test('centred head-on stop, offset bumper yaw, a separating contact and glancing impact of two vehicles',()=>{
 const r=rig(),a=simulate(22,1,202,90,60,140);
 assert(a.contactSpeed<8,JSON.stringify(a));assert(abs(a.yaw)<.01,JSON.stringify(a));
 const c=r.car(22,48),b=r.car(22,0);b.z=-c.def.d+.12;b.x=1.3;
 const p=r.I.pair(c,b,0,0);assert(p.closing>42&&p.wx>0);b.x=-1.3;
 const q=r.I.pair(c,b,0,0);assert(abs(q.wx+p.wx)<1e-7);
 b.sp=70;assert.equal(r.I.pair(c,b,0,0).jn,0);
 b.sp=45;b.x=1.9;b.z=-2;c.slip=2.5;
 const g=r.I.pair(c,b,0,0);
 assert(g.jn>0&&g.closing<3&&-g.Z>46);
 assert(abs(g.X+g.bx-c.slip)<1e-7&&abs(g.Z+g.bz+48)<1e-7)
});
test('stationary rail touch and driving away do not cost speed or create a new yaw impulse',()=>{
 const s=rig(),c=s.car(22,53),f=c.def;
 s.wall(rail());c.x=-f.w*.5;
 for(let i=0;i<25;i++)s.step(c,1/60);
 assert(!s.read().collisions&&c.sp>46&&abs(c.dynamics.yaw)<.002);
 c.a=-.15;const start=c.x;for(let i=0;i<25;i++)s.step(c,1/60);
 assert(c.x<start-1)
});
test('real elevated and tunnel spans report their own contact normals, not the opposite velocity',async t=>{
 const map=await onlineRoads(),r=rig();r.city(map);
 for(const [key,kind] of [[125000,'guardrail'],[105414,'guardrail'],[106743,'lining'],[107164,'lining']]){
   const s=map.segments.find(s=>s.netIndex===key);assert(s);
   const m=s.len*.43,w=s.half-.23,x=s.a[0]+s.co*m-s.si*w,z=s.a[1]+s.si*m+s.co*w,y=s.y+s.dy*m/s.len;
   const face=map.blocked(x,y,z,.48,1.4,.61,2);
   assert.equal(face?.type,kind);assert.equal(map.blocked(x,y,z,.48,1.4,.61),true);
   assert(abs(face.nx*s.co+face.nz*s.si)<.02);
   const speed=54,angle=Math.atan2(s.co,-s.si)+.121;
   const c=r.car(22,speed,angle,x+1.53*s.si,z-1.53*s.co,y),start={x:c.x,z:c.z};
   for(let i=0;i<24;i++)r.step(c);
   const travel=(c.x-start.x)*s.co+(c.z-start.z)*s.si;
   t.diagnostic(s.r.name+' · '+travel.toFixed(2)+' m, '+(3.6*hypot(c.sp,c.slip)).toFixed(1)+' km/h');
   assert(r.read().collisions>0&&travel>14&&hypot(c.sp,c.slip)>30);
   assert((c.z-s.a[1])*s.co-(c.x-s.a[0])*s.si<s.half-.78)
 }
});
test('five thousand repeatable stationary and moving contacts conserve or dissipate kinetic energy',()=>{
 const s=rig(),A=s.car(22,70),B=s.car(37,0);
 let seed=17;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const energy=(c,x,z,w)=>c.def.kg*(x*x+z*z)+c.def.inertia*w*w;
 for(let i=0;i<5000;i++){
   const b=i%2===0?B:null;
   A.dynamics.yaw=rand()*6-3;if(b)b.dynamics.yaw=rand()*6-3;
   const rx=rand()*2-1,rz=rand()*5.5-2.75,px=rand()*1.3-.65,pz=rand()*2.6-1.3;
   const vx=rand()*50-25,vz=rand()*-86,ux=b?rand()*20-10:0,uz=b?rand()*60-40:0;
   const before=energy(A,vx,vz,A.dynamics.yaw)+(b?energy(b,ux,uz,b.dynamics.yaw):0);
   const h=s.I.solve(A,b,0,1,rx,rz,px,pz,vx,vz,ux,uz,.3,.15);
   const after=energy(A,h.X,h.Z,h.wx)+(b?energy(b,ux+h.bx,uz+h.bz,h.wx2):0);
   assert(after<=before+.001);
   assert(abs(h.jt)<=.3*h.jn+1e-7);
   if(h.closing>.01)assert(h.Z-uz-h.bz+rx*h.wx-px*h.wx2>=-1e-7)
 }
});
