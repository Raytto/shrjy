// One real city traffic update straddling every directed, drivable
// transition. Isolate steering from other drivers, signal cycles and
// buildings. chengdu-drive.mjs 'flow' tests those in the actual game.
import assert from 'node:assert/strict';
import {onlineRoads,report} from './chengdu-fixture.mjs';
const trace=process.argv.includes('--trace');
const R=await onlineRoads(raw=>raw
 .replace('function signalSpeed(c,f,next,phase=cityPhase()){','function signalSpeed(c,f,next,phase=cityPhase()){return Infinity;')
 .replace('const CDRoads=',`const Takeover={hold:()=>false},Online={active:false},sim=0,
   vehicle=true,cars=[],obAt=()=>false,ang=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));const CDRoads=`)
 .replace('return {reset,tick,owns,tour,restore,untrack,','return {qa:{through,next,advance,offset},reset,tick,owns,tour,restore,untrack,'));
const {through,next,advance,offset}=R.traffic.qa;
const {strip,across,widthAt}=R.qa;
const {abs,hypot,atan2,cos,sin,max,min,round,ceil,PI}=Math;
const n=t=>round(t*1000)/1000;
const count={lanes:0,joins:0,turns:0,wide:0,roads:0,trials:0,step:0,snap:0,angle:0,yaw:0,air:0,blocked:0};
const rows=[],roads=new Set(),routes=[];
const smooth={tests:0,frames:0,maxStep:0,trajectories:0,yaw:0,air:0,hits:0,drift:0,stops:0,far:0};
function follow(s,b,side,speed,dt){
 const u=max(0,s.len-28),a=atan2(s.co,-s.si);
 const [x,y,z]=strip(s,u,offset(s,side),s.y+s.dy*u/s.len);
 const c={x,y,z,a,sp:speed,def:{d:4.48,r:.42,h:1.6},brake:0,stop:0,door:0,trip:0,tyrePhase:0,
   driver:{},metroLane:{s,u,side,speed,serial:1,idle:0}};
 smooth.tests++;
 const seen=new Set();
 for(let j=0;j<=ceil((s.len-u+32)/speed/dt);j++){
   const {x,y,z,a}=c;
   advance(c,dt);
   const t=c.metroLane.s,d=hypot(c.x-x,c.z-z),turn=abs(atan2(sin(c.a-a),cos(c.a-a)))*180/PI;
   smooth.maxStep=max(smooth.maxStep,d);
   smooth.frames++;
   const drift=abs(across(t,c.x,c.z))-widthAt(t,c.metroLane.u);
   const far=hypot(c.x-t.a[0]-c.metroLane.u*t.co,c.z-t.a[1]-c.metroLane.u*t.si)-t.half;
   const blocks=R.blocked(c.x,c.y+.053,c.z,.93,c.def.h,.55);
   const h=R.support(c.x,c.z,c.y,1.34);
   const bad={trajectories:d>speed*dt*1.75+.036,yaw:turn>7,hits:blocks,air:abs((h??0)-c.y)>.39,far:far>5,drift:drift>1.2,stops:c.sp===0&&next(t)};
   for(const tag in bad)if(bad[tag]&&!seen.has(tag)){
     smooth[tag]++;seen.add(tag);
     routes.push({from:s.netIndex,to:b.netIndex,name:s.r.name,j,t:t.netIndex,tag,side:n(side),u:n(c.metroLane.u),
        pos:[x,y,z].map(n),next:[c.x,c.y,c.z].map(n),h:n(h),drift:n(drift),d:n(d),angle:n(turn)})
   }
   if(c.sp<.1)break
 }
}
for(const s of R.segments){
 if(!through(s))continue;
 const b=next(s);if(!b)continue;
 count.joins++;
 if(s.r!==b.r)count.turns++;
 if(s.half!==b.half)count.wide++;
 roads.add(s.r.id);
 const lanes=min(5,max(s.r.lanes,1)),speed=s.k<2?14.8:9.37,dt=1/60;
 for(let k=lanes>2?1:0;k<lanes;k++){
   const side=(k+.5)/lanes;
   count.lanes++;
   const u=s.len-min(speed*dt*.5,s.len*.75);
   const [x,y,z]=strip(s,u,offset(s,side),s.y+s.dy*u/s.len);
   const a=atan2(s.co,-s.si);
   const c={x,y,z,a,sp:speed,def:{d:4.48,r:.42,h:1.6},brake:0,stop:0,door:0,trip:0,tyrePhase:0,
    driver:{},metroLane:{s,u,side,speed,serial:1,idle:0}};
   advance(c,dt);
   const d=hypot(c.x-x,c.z-z),turn=abs(atan2(sin(c.a-a),cos(c.a-a)))*180/PI;
   count.trials++;
   count.step=max(count.step,d);count.angle=max(count.angle,turn);
   if(d>speed*dt*1.75+.036)count.snap++;
   if(turn>12)count.yaw++;
   const air=abs(R.support(c.x,c.z,c.y,1.34)-c.y)>.39;
   const blocked=R.blocked(c.x,c.y+.053,c.z,.93,c.def.h,.55);
   if(air)count.air++;
   if(blocked)count.blocked++;
   if(trace&&(s.half!==b.half||s.co*b.co+s.si*b.si<.94||s.taper||s.r.id===16981))follow(s,b,side,speed,dt);
   if(d>speed*dt*1.75+.036||turn>12||air||blocked){
     rows.push({from:s.netIndex,to:b.netIndex,road:s.r.name,into:b.r.name,side:n(side),w:[s.half,b.half],
      pos:[x,y,z].map(n),next:[c.x,c.y,c.z].map(n),d:n(d),angle:n(turn),air,blocked})
   }
 }
}
count.roads=roads.size;
rows.sort((a,b)=>b.d-a.d);
console.log(count,rows[0]||'');
if(trace)console.log(smooth);
report('drivers',{count,rows,smooth,routes});
assert(count.joins>10000&&count.roads>1000);
assert.equal(count.snap+count.yaw+count.air+count.blocked,0,'Traffic steering discontinuity at a road seam');
if(trace){
 assert(smooth.tests>=6000&&smooth.frames>1.7e6);
 for(const k of ['trajectories','yaw','air','hits','drift','stops','far'])assert.equal(smooth[k],0,k)
}
