import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {driverStops} from '../hosting/online/driver-stops.mjs';
import {foodMenu} from '../hosting/online/river-menu.mjs';
import {officeStops} from '../hosting/online/life.mjs';
import {callMS} from '../hosting/online/company-calls.mjs';
import {fare} from '../hosting/online/motor-market.mjs';
const source=readFileSync(new URL('../src/online/solo-work.js',import.meta.url),'utf8');
const json=o=>JSON.parse(JSON.stringify(o));
function context(){
 const user={hp:80,cash:100},payments=[],out=[],task={addEventListener(){},removeEventListener(){}};
 let now=100;
 const x={player:{x:-169.6,z:191.8,y:0},vehicle:null,shootout:null,race:null,gate:'phone',title:'',house:null,
   guard:{touring:false},hazards:[],houses:[],playing:()=>false,Subway:{active:()=>false},
   companyCalls:Array.from({length:100},(_,i)=>['role'+i]),netNow:()=>now,
   performance:{now:()=>now},abs:Math.abs,max:Math.max,min:Math.min,hypot:Math.hypot,round:Math.round,ceil:Math.ceil,floor:Math.floor,
   clamp:(a,b,c)=>Math.max(b,Math.min(c,a)),blip:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),
   spendSolo(n,label){if(!Number.isSafeInteger(n)||user.cash<n)return false;payments.push([n,label]);user.cash-=n;return true},
   soloUser:()=>user,soloMotorMenu:()=>({fare}),soloWorkMap:()=>({stops:driverStops,meals:foodMenu.map(([x,z,,,name])=>[x,z,name])}),
   salesList(){},calling(){},salesPaid(){},notice(){},sfx(){},close(){},$:()=>task,
   MotorNet:{driver:{passenger(c,id){c.rider=id},tick(){},canCarry:()=>x.vehicle?.seats>1,
     goals(){const j=x.api.w().job;return j.stage==='ride'?j.to:j.from},update(){}}},
   receipts:{push:q=>out.push(q),clearSolo(){out.length=0}},
   FieldNet:{parcelGoal(j,r){const i=j.started?4:1;return {x:r[i+1],z:r[i+2]}}},
   CityLife:{delivered(){}},MapLanding:{mark:()=>null}
 };
 const api=x.api=runInNewContext(source+'\n;({soloWork,soloCall,soloStart,soloPaid,soloDrive,soloDriver,soloCourier,soloRideQuote,soloWorkReset,soloStop,w:()=>workShift})',x);
 assert.equal(api.soloWork('garage'),false);assert(api.soloWork('sell'));
 return {x,u:user,w:api.w(),api,payments,out,advance:n=>{now+=n}}
}
test('single-player calls require all dialogue, resume each contact and pay once per batch slot',()=>{
 const {u,api,advance,payments}=context();
 const dial=(i)=>assert(api.soloCall('call',{i}));
 const finish=i=>api.soloCall('finish',{i});
 dial(0);advance(4100);assert(api.soloCall('hang',{}));advance(50000);
 dial(2);advance(100);assert(api.soloCall('hang',{}));dial(0);
 advance(callMS-4101);assert(!finish(0));advance(1);assert(finish(0));
 assert(!finish(0));assert(!api.soloCall('call',{i:0}));assert(!api.soloCall('batch',{}));
 for(let i=1;i<10;i++){dial(i);advance(callMS);assert(finish(i))}
 assert(api.soloCall('batch',{}));assert.equal(u.sales.called,0);
 assert.deepEqual([...u.sales.callList],[10,11,12,13,14,15,16,17,18,19]);
 assert.equal(u.cash,150);assert.equal(payments.length,10)
});
test('all D4 workstations match the actual third-floor chair plan, commute uses the same fare',()=>{
 const {api}=context(),q=api.soloRideQuote();
 assert.equal(q.fee,fare(0,q.distance));assert.equal(6*q.layout.length,officeStops.length);
 q.layout.forEach(([x,z,a],i)=>{
   for(let j=0;j<6;j++){
     const [u,y,v,angle]=officeStops[i*6+j];assert.equal(y,8.293);
     assert.equal(v,z-a*((j>>1)-1)*1.875);
     assert(Math.abs(Math.abs(u-x)-1.23)<.12);assert.equal(angle,-(a+(j%2?0:2))*Math.PI/2)
   }
 })
});
test('all 21 handoff routes, food models and stamp values match public room catalog',()=>{
 const {w}=context(),server=readFileSync(new URL('../hosting/online/field.mjs',import.meta.url),'utf8');
 const rows=runInNewContext(server.slice(server.indexOf('const routes=['),server.indexOf('const legacyEstate'))+';routes',{foodMenu});
 assert.equal(rows.length,21);assert.deepEqual(json(w.routes),json(rows))
});
test('driver waits for a real stop, preserves seats and rejects movement, loss of vehicle and duplicate charges',()=>{
 const {w,x,api,out,u}=context();
 const take=()=>{
   const offers=api.soloDriver('list').offers;assert.equal(offers.length,3);
   w.job=api.soloDriver('accept',offers[0].id).job;assert(w.job);
   return w.job
 };
 const j=take();assert.equal(j.fee,155);
 const c=x.vehicle={...j.from,seats:1,sp:0};
 api.soloDrive(w,.7);assert(!w.c);c.seats=2;c.sp=2;api.soloDrive(w,.7);assert(!w.c);
 c.sp=0;c.y=6;api.soloDrive(w,.7);assert(!w.c);c.y=0;
 api.soloDrive(w,.47);assert(!w.c);api.soloDrive(w,.04);assert.equal(w.c,c);assert.equal(c.rider,j.avatar);
 x.vehicle=null;api.soloDrive(w,.1);assert.equal(c.rider,null);assert.equal(u.cash,100);
 x.vehicle=c;const second=take();api.soloDrive(w,.51);Object.assign(c,second.to);api.soloDrive(w,.51);
 assert.equal(c.rider,null);assert.equal(u.cash,255);assert(!w.kind);assert.equal(out.length,1)
});
test('a delivery has two ordered ground checks and receipt delay, stamps pay once, cancelled jobs never pay',()=>{
 const {w,x,api,out,u,advance}=context();
 function start(i){
   assert(api.soloStart(w,'jobs'));w.job={id:i};
   assert(!api.soloStart(w,'driver'));return w.routes[i]
 }
 start(0);api.soloStop(w);assert.equal(out.length,0);
 let total=100;
 for(const i of [0,15,6,7,8,9,10,11,12,13,13,13]){
   const r=start(i);Object.assign(x.player,{x:r[2],y:12,z:r[3]});
   api.soloCourier(w);assert(!w.job.started);x.player.y=0;api.soloCourier(w);assert(w.job.started);
   Object.assign(x.player,{x:r[5],z:r[6]});advance(4999);api.soloCourier(w);assert(w.job);
   advance(120000);api.soloCourier(w);assert(!w.job);total+=r[7]
 }
 assert.equal(out.length,12);assert.equal(w.cityStamps,255);assert.equal(u.cash,total+3000+8000);
 api.soloWorkReset();assert(!api.w());assert(!u.workTarget);assert.equal(out.length,0)
});
test('cancelling the bell boss after its real half-health transition retires only that encounter',()=>{
 const {w,x,api,u}=context(),noop=()=>{};
 const boss={kind:'king',id:31,top:4600,hp:4600,phase:1,x:0,y:0,z:0};
 const existing={kind:'moth',id:14},statue={kind:'ram',id:25};
 Object.assign(x,{now:2,hitTick:0,enemyCenter:noop,impactNumber:noop,spark:noop,rr:noop,V:noop,ring:noop,
   monsterStrike:()=>0,sfx:noop,warnAt:n=>x.hazards.push({n}),monsters:[existing,statue,boss],
   spawnMob(kind,x0,z){const a={kind,id:29+x.monsters.length,x:x0,z};x.monsters.push(a);return a}});
 const src=readFileSync(new URL('../src/gameplay/combat/hit-detection.js',import.meta.url),'utf8');
 const wound=runInNewContext(src.slice(src.indexOf('function wound('),src.indexOf('function blastAt('))+';wound',x);
 assert(api.soloStart(w,'boss'));w.enemies=[boss];x.guard.boss=boss;
 wound(boss,3200);assert.equal(boss.phase,2);assert.equal(x.monsters.length,5);
 const adds=x.monsters.slice(3);x.hazards.push({n:adds[0]},{n:existing});
 api.soloStop(w);assert(boss.dead&&adds.every(n=>n.dead));
 assert(!existing.dead&&!statue.dead);assert(x.hazards.every(h=>h.n===existing||h.dead));
 assert.equal(u.cash,100);assert.equal(x.guard.boss,null)
});
