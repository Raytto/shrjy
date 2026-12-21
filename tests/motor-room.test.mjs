// Repro: node --test tests/motor-room.test.mjs. Uses the actual room clock,
// SQLite profile, WAL and message handlers. No external service or production data.
import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {mkdtempSync,mkdirSync,rmSync} from 'node:fs';
import {join,dirname,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {room} from '../hosting/online/room.mjs';
import motor from '../hosting/online/motor.mjs';
import sites from '../hosting/online/motor-stops.mjs';
import {byStyle} from '../hosting/online/motor-market.mjs';

class GameClient extends EventEmitter{
 constructor(r){
   super();this.readyState=1;this.bufferedAmount=0;this.seq=0;this.last={};r.socket(this)
 }
 send(raw){const m=JSON.parse(raw);this.last[m.t]=m}
 sendToRoom(t,o={}){this.emit('message',Buffer.from(JSON.stringify({t,...o})),false)}
 request(action,o={}){this.sendToRoom('motor.'+action,{seq:++this.seq,...o})}
 ping(){this.emit('pong')}
 presence(hidden=false){this.sendToRoom('presence',{playing:true,input:false,hidden})}
 close(){if(this.readyState!==3){this.readyState=3;this.emit('close')}}
 terminate(){this.close()}
}
function setup(t){
 const dir=resolve(process.env.CWW_JOB_RUNTIME||tmpdir(),'motor');
 mkdirSync(dir,{recursive:true});
 const store=mkdtempSync(join(dir,'room-'));
 let now=1800000000000,accounts,r;
 const clock=()=>now;
 function boot(){
   accounts=openAccounts(store,{async send(){},async verify(_,code){return code==='803165'}},clock);
   assert.equal(accounts.journal,'wal');
   r=room(accounts,{motor},{clock});
 }
 function restart(){r.close();now+=65000;boot()}
 boot();
 t.after(()=>{
   r.close();
   assert.equal(dirname(resolve(store)),dir);
   rmSync(store,{force:true,recursive:true,maxRetries:3});
 });
 async function login(n){
   const phone='1392000000'+n;
   await accounts.auth('send',{phone},'mock');
   let access=await accounts.auth('verify',{phone,code:'803165'},'mock');
   if(access.proof)access=await accounts.auth('register',{proof:access.proof,name:'车友'+n,avatar:n},'mock');
   const tab=new GameClient(r);
   tab.sendToRoom('join',{ticket:access.ticket,ver:1});tab.presence();
   assert(tab.player);return tab
 }
 function tick(ms=250){now+=ms;r.tick()}
 return {tick,clock,login,restart,get r(){return r}}
}
test('private car, shared ride, repair and energy survive SQLite close and reopen',async t=>{
 const w=setup(t),a=await w.login(1),b=await w.login(2);
 const charger=sites.find(s=>s.kind==='charge'&&s.name==='软件园快充');
 const spec=byStyle.get(28),p=a.player,q=b.player;
 w.r.ctx.earn(p,260000,'本地测试补助');
 const delivery={x:p.x-4,y:p.y,z:p.z,a:0,style:spec.style};
 a.request('buy',delivery);const id=a.last['motor.ok'].id;
 a.request('board',{id});b.request('board',{id});assert.equal(q.ride.seat,1);
 a.request('wear',{id,hp:61.75});
 for(let i=1;i<=4;i++){
   w.tick();
   a.sendToRoom('pos',{x:delivery.x,y:delivery.y,z:delivery.z+(charger.z-delivery.z)*i/4,a:0,shift:p.shift});
   b.sendToRoom('pos',{x:0,y:0,z:0,a:0,shift:q.shift});
   w.tick();
   assert.equal(p.x,q.x);assert.equal(p.z,q.z);
 }
 assert.equal(p.z,charger.z);
 b.request('exit',{id});a.request('exit',{id,hp:61.75});
 const before=structuredClone(p.data.motor.garage[28]);
 assert.equal(before.hp,61.75);assert(before.fuel<100);
 assert.equal(p.cash,260050-spec.price);
 w.restart();
 const back=await w.login(1),profile=back.player;
 assert.deepEqual(profile.data.motor.garage[28],before);
 assert.equal(profile.z,charger.z);assert.equal(profile.cash,260050-spec.price);
 back.request('deliver',{...delivery,x:profile.x+4,z:profile.z});
 const returned=back.last['motor.car'].car;
 assert.equal(returned.hp,before.hp);assert.equal(returned.fuel,before.fuel);
 back.request('board',{id:returned.id});
 const at={id:returned.id,style:28,site:charger.id};
 back.request('rates',at);
 const {repair,fill}=back.last['motor.rates'];
 assert(repair>0&&repair<=5000&&fill>0);
 back.request('service',{...at,action:'repair',price:repair});
 back.request('service',{...at,action:'fill',price:fill});
 const money=260050-spec.price-spec.delivery-repair-fill;
 assert.equal(profile.cash,money);
 w.restart();const saved=(await w.login(1)).player;
 assert.equal(saved.cash,money);
 assert.deepEqual(saved.data.motor.garage[28],{hp:100,fuel:100,color:spec.color});
});
test('owner comes back beside the overturned car in a tunnel after SQLite close and reopen',async t=>{
 const w=setup(t),a=await w.login(4),p=a.player;
 const loc={x:-661.8,y:-8.2,z:-3320,a:-.018};
 assert(w.r.ctx.teleport(p,loc.x+2,loc.y,loc.z,loc.a));
 w.r.ctx.earn(p,260000,'购车测试');a.request('buy',{...loc,style:28});
 const id=a.last['motor.ok'].id;
 a.request('board',{id});
 a.sendToRoom('pos',{...loc,roll:1.571,shift:p.shift});
 a.request('exit',{id,hp:73});w.tick(1400);
 const cash=p.cash;w.restart();
 const b=await w.login(4),car=b.last['motor.start'].cars[0];
 assert.equal(car.owner,b.player.id);assert.equal(car.hp,73);assert.equal(car.roll,1.571);
 assert.equal(car.y,loc.y);assert.equal(car.x,loc.x);assert.equal(car.z,loc.z);
 assert.equal(b.player.cash,cash);assert(!b.player.data.motor.tipped);
 b.request('board',{id:car.id});
 b.sendToRoom('pos',{...loc,shift:b.player.shift});
 b.request('exit',{id:car.id});w.restart();
 const c=await w.login(4);
 assert.equal(c.last['motor.start'].cars.length,0);assert.equal(c.player.data.motor.garage[28].hp,73)
});
function charter(tab,km){
 // Synthetic straight road in bounds; one-kilometre links exercise segment crossings.
 const p=tab.player;
 const route=Array.from({length:km+1},(_,i)=>[p.x-3,0,p.z-1000*i]);
 tab.request('plan',{route,name:'跨城检验'});
 const offer=tab.last['motor.fares'];
 assert(offer.eta>600);
 tab.request('book',{token:offer.token,tier:0});
 const id=tab.last['motor.ok'].id;tab.request('board',{id});
 assert.equal(p.ride.seat,1);return id
}
test('long paid trip stays connected in foreground; ordinary idle and background still expire',async t=>{
 const w=setup(t),a=await w.login(1),b=await w.login(2),c=await w.login(3);
 w.r.ctx.earn(a.player,1000,'本地测试补助');
 const start=a.player.z,id=charter(a,25);
 b.request('board',{id});assert.equal(b.player.ride.seat,2);
 for(let i=0;i<5000;i++){
   if(i%12===0){
     a.presence();if(b.player)b.presence(true);if(c.player)c.presence();
   }
   w.tick();
   if(i===510){assert.equal(b.player,null);assert.match(b.last.bye.why,/后台/)}
   if(i===2500){assert.equal(c.player,null);assert.match(c.last.bye.why,/操作/);assert(a.player.ride)}
   if(!a.player?.ride)break
 }
 assert(a.player);assert.equal(a.player.ride,null);
 assert.equal(a.player.z,start-25000);
 assert.equal(a.player.cash,1050-a.last['motor.fares'].fares[0]);
});
test('taxi grace excludes waiting, stale sockets, hidden tabs, and trips beyond 30 minutes',async t=>{
 const w=setup(t),a=await w.login(1),p=a.player;
 w.r.ctx.earn(p,1000,'本地测试补助');
 const init=p.lastInput;charter(a,26);
 w.tick(2000);assert.equal(p.lastInput,init);
 a.presence();w.tick(3000);assert(p.lastInput>init);
 const live=p.lastInput;
 // Step the server clock without omitting transport heartbeats. Simulation
 // catch-up is bounded; the time limit is based on wall time, not distance.
 a.presence(true);w.tick(2000);assert.equal(p.lastInput,live);
 a.presence(false);w.tick(13000);assert.equal(p.lastInput,live);
 for(let i=0;i<185;i++){a.presence(false);w.tick(10000)}
 assert(p.ride);assert(p.lastInput<init+1805000);
 const frozen=p.lastInput;a.presence();w.tick();assert.equal(p.lastInput,frozen)
});

test('after driver knockout, late car and movement packets cannot undo the hospital warp or drain fuel',async t=>{
 const w=setup(t),a=await w.login(1),b=await w.login(2);
 const p=a.player,q=b.player,{ctx}=w.r,svc=ctx.modules.motor;
 ctx.earn(p,260000,'本机车辆测试');
 a.request('buy',{x:p.x-4,y:p.y,z:p.z,a:0,style:28});
 const id=a.last['motor.ok'].id;
 a.request('board',{id});b.request('board',{id});a.request('wear',{id,hp:63});
 w.tick();const accepted={x:p.x-12,y:p.y,z:p.z,a:0,shift:p.shift};
 a.sendToRoom('pos',accepted);
 assert.equal(p.x,accepted.x);
 p.hp=0;svc.down(p);
 assert.equal(p.ride,null);assert.equal(q.ride,null);assert.equal(q.x,accepted.x);
 const expected=structuredClone(p.data.motor.garage[28]);
 assert.equal(expected.hp,63);assert(expected.fuel<100&&expected.fuel>99);
 const wrong={...accepted,x:accepted.x+1};
 a.sendToRoom('pos',wrong);a.request('exit',{id,hp:1});a.request('wear',{id,hp:0});a.request('board',{id});
 w.tick();assert.equal(p.x,accepted.x);assert.equal(p.ride,null);
 const hospital={x:-744.7,y:.08,z:-3167.3,a:1.58};
 ctx.teleport(p,hospital.x,hospital.y,hospital.z,hospital.a);p.hp=100;
 a.sendToRoom('pos',{...hospital,x:hospital.x+1,shift:accepted.shift});
 a.request('exit',{id,hp:0});w.tick();
 assert.equal(p.x,hospital.x);assert.equal(p.z,hospital.z);
 assert.deepEqual(p.data.motor.garage[28],expected);
 svc.resume(q);const parked=b.last['motor.start'].cars.find(c=>c.id===id);
 assert.equal(parked.x,accepted.x);assert.equal(parked.z,accepted.z);
 assert(parked.people.every(x=>!x));
 w.restart();const restored=(await w.login(1)).player;
 assert.equal(restored.x,hospital.x);assert.equal(restored.z,hospital.z);
 assert.deepEqual(restored.data.motor.garage[28],expected)
});
