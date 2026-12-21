import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import field from '../hosting/online/field.mjs';
import {motionCodec} from '../hosting/online/motion.mjs';
const src=readFileSync(new URL('../src/gameplay/jinjiang-boats.js',import.meta.url),'utf8');
function rig(){
 const draws=[];
 const g={
  ...Object.fromEntries(['sin','cos','abs','atan2','max','min','PI','hypot'].map(k=>[k,Math[k]])),
  clamp:(v,a=0,b=1)=>Math.max(a,Math.min(v,b)),ang:(u,v)=>Math.atan2(Math.sin(v-u),Math.cos(v-u)),
  damp:(v,w,r,t)=>v+(w-v)*(1-Math.exp(-r*t)),player:{a:0},driveCam:0,
  CDTerrain:{inBounds:()=>true},CDRoads:{inTube:()=>false},overWater:(x,z)=>z<0,
  currentAt:()=>({h:-.9}),Online:{connected:true},JinjiangShapes:{draw:c=>draws.push(c)}
 };
 return {g,j:vm.runInNewContext(src+';JinjiangBoats',g),draws}
}
test('one tap finishes one paddle stroke and glides, independent of step size',()=>{
 for(const hz of [30,60,120]){
   const {j}=rig(),s={slide:0,turn:0},c={jinjiang:'kayak',sp:0,stroke:0,a:0};
   for(let i=0;i<hz;i++)j.input(c,s,1/hz,i===0?1:0,0,false,false);
   assert.ok(Math.abs(c.stroke-Math.PI)<1e-6&&c.sp>1&&c.sp<2);
   assert.equal(c.paddle,0);
   for(let i=0;i<hz;i++)j.input(c,s,1/hz,0,0,true,false);
   assert.equal(c.sp,0)
 }
});
test('boat pose is cosmetic, water-only and distinct from all hand, phone and swim bits',()=>{
 const {g,j,draws}=rig(),look={id:12};
 for(let i=0;i<=8192;i++)assert.equal(j.peerKind(i),'');
 for(const [code,kind] of [[8208,'kayak'],[8224,'speed'],[8240,'yacht']]){
   const c={x:2,y:-.84,z:-12,a:0,jinjiang:kind,hull:12};
   assert.equal(j.pose(c),code);assert.equal(j.peerKind(code),kind);
   for(const bad of [{dead:true},{y:0},{x:3,z:3},{hull:0}])assert.equal(j.pose({...c,...bad}),0);
   const p={x:2,y:-.84,z:-12,a:0,pose:code,hp:63,at:1000};
   const v=j.drawPeer(p,look,1100);
   assert.equal(v.motorPeople[0],look);assert.equal(v.jinjiang,kind);
   for(const bad of [{hp:0},{struck:998},{z:5},{ride:{id:4}},{activity:1},{y:0},{at:-2800},{pose:8192}])
     assert.equal(j.drawPeer({...p,...bad},look,1100),false);
   g.Online.connected=false;assert.equal(j.drawPeer(p,look,1101),false);g.Online.connected=true;
   g.Online.arena=true;assert.equal(j.drawPeer(p,look,1102),false);g.Online.arena=false
 }
 assert.equal(draws.length,3)
});
test('the real room accepts three wet poses without granting a seat or changing assets',()=>{
 const svc=field({modules:{},players:new Map(),clock:()=>4000});
 const base={x:-93.41,y:-.84,z:394.35,a:1.3,ride:null,hp:100,activity:null,cash:50,data:{}};
 const markers=[8208,8224,8240];
 for(const pose of markers){
   const actor=structuredClone(base);
   svc.stance(actor,pose);
   assert.deepEqual(actor,{...base,stance:pose});
   svc.stance(actor,0);assert.equal(actor.stance,0);
   for(const bad of [{y:0},{y:-3},{hp:0},{activity:'race'},{ride:{id:8}},{y:NaN}]){
     const p={...base,...bad};svc.stance(p,pose);assert.equal(p.stance,0)
   }
 }
 for(const pose of [8192,8193,8209,8241,8303,8322,8400,8440,-1,Infinity,NaN,'8224']){
   const p={...base,stance:16};svc.stance(p,pose);assert.equal(p.stance,16)
 }
 for(const pose of [8312,8404,8405,8439]){
   const p={...base,stance:16};svc.stance(p,pose);assert.equal(p.stance,0)
 }
 const codec=motionCodec();
 const msg={t:'frame',at:1800000000001,n:4097,list:Array.from({length:60},(_,i)=>[
    i,i/.5,-.84,394.35,1.3,100,0,0,i*5,[...markers,8192,16,4096][i%6],i+40])};
 const bytes=codec.packet(msg,2);
 assert.ok(bytes&&bytes.length);
 assert.deepEqual(motionCodec().readPacket(bytes),msg)
});
test('a warp starts a fresh cosmetic hull and a stopped link drops the old one',()=>{
 const {j}=rig(),p={x:-31,y:-.84,z:-10,a:1.3,hp:100,pose:8240,at:1100,warp:1},look={id:130};
 const first=j.drawPeer(p,look,1100);
 p.x+=.2;
 assert.equal(first,j.drawPeer(p,look,1120));
 assert.ok(first.sp>0);
 Object.assign(p,{x:215,warp:2,at:1250});
 const next=j.drawPeer(p,look,1250);
 assert.notEqual(first,next);assert.equal(next.sp,0);
 assert.equal(j.drawPeer(p,look,3000),false)
});
// Use the production water solver against deterministic shoreline and
// bridge fixtures. No navigation or boat collision routine is stubbed.
const dispatch=file=>readFileSync(new URL('../src/vehicles/dispatch/'+file+'.js',import.meta.url),'utf8');
function channel(x,z,a,roof=100){
 const {g,j}=rig();
 const c={rig:true,support:1,jinjiang:'yacht',x,y:-.84,z,a,w:3.35,d:8.6,h:3.97,
   sp:0,hull:195,trip:0,pitch:0,roll:0};
 const s={turn:0,slide:0,thrust:0,load:0,spray:0,blocked:0,bump:0,guard:0};
 Object.assign(g.CDTerrain,{left:-500,right:500,top:-500,bottom:500});
 Object.assign(g,{player:{a},driveCam:a,sim:0,seaStart:501,parkedRigs:[],cars:[],vehicle:c,
   currentAt:()=>({h:-.9,vx:0,vz:0}),obAt:(x,y,z,r,h)=>y+h>roof,heel:()=>.059,toast:()=>{}});
 const nav=dispatch('navigation'),near=dispatch('traffic-and-landing');
 const body=near.slice(0,near.indexOf(' const radius='));
 const water=nav.slice(nav.indexOf(' function water('),nav.indexOf(' function touchdown('));
 const feedback=nav.slice(nav.indexOf(' function feedback('),nav.indexOf(' function update('));
 const tick=vm.runInNewContext('(()=>{'+body+feedback+water+';return water})()',g);
 function hold(n,gas,steer=0){
   for(let i=0;i<n;i++){
     g.sim+=1/60;tick(c,s,1/60,gas,steer,false,false);
     assert.ok(j.clear(c.x,c.z,c.a,c))
   }
 }
 return {g,j,c,s,hold}
}
test('stationary yaw never sweeps the bow onto the bank and can unwind',()=>{
 const {g,c,s,hold}=channel(0,-2,Math.PI*.5);
 hold(120,0,1);
 assert.ok(s.blocked>.2&&c.a>Math.PI*.5&&c.a<Math.PI*.5+.14);
 assert.ok(Math.abs(g.driveCam-c.a)<1e-8&&Math.abs(g.player.a-c.a)<1e-8);
 hold(30,0,-1);assert.equal(s.blocked,0);assert.ok(c.a<Math.PI*.5+.08)
});
test('a parked long yacht blocks the propeller lane but still allows reversal',()=>{
 const {g,c,s,hold}=channel(0,-5,0);
 g.parkedRigs.push({...c,z:-15});c.sp=1.44;
 let minZ=c.z,blocking=0;
 for(let i=0;i<120;i++){hold(1,0);minZ=Math.min(minZ,c.z);blocking=Math.max(blocking,s.blocked)}
 assert.ok(minZ>=-6.58&&minZ<-6.50&&blocking>0,JSON.stringify({minZ,blocking,z:c.z}));
 const edge=c.z;hold(90,-1);
 assert.ok(c.z>edge+1&&c.sp<0);assert.equal(s.blocked,0)
});
test('the radar arch, unlike a low speedboat, stops before a low bridge',()=>{
 const {j,c}=channel(0,-12,0,2.75);
 assert.equal(j.clear(c.x,c.z,c.a,c),false);
 assert.equal(j.clear(c.x,c.z,c.a,{w:2.6,d:5.7,h:1.74}),true)
});
test('the quay has riverside banter while slow and fast cars retain their road cues',()=>{
 const speech=readFileSync(new URL('../src/gameplay/city-life/speech.js',import.meta.url),'utf8');
 const topic=speech.slice(speech.indexOf('function topic(n)'),speech.indexOf('function nearbySun'));
 function eligible(support,sp){
   const state={vehicle:{support,sp},abs:Math.abs,floor:Math.floor,inGameTime:()=>14,
     season:'sun',guixi:()=>false,nearbySun:()=>true,MetroMap:{stops:[]},lastTopics:[],
     fresh:()=>true,topicSeed:0,unit:n=>n%97/97};
   const choose=vm.runInNewContext(topic+';topic',state);
   return new Set(Array.from({length:97},()=>choose({x:342,z:399})))
 }
 for(const speed of [0,4,-7,23]){
   const pool=eligible(1,speed);
   assert.ok(pool.has('river')&&!pool.has('stoplight')&&!pool.has('road'))
 }
 assert.ok(eligible(-1,0).has('stoplight'));assert.ok(eligible(-1,17).has('road'))
});
