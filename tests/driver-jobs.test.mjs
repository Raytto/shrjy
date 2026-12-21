// Exercise the real room and SQLite ledger with a controlled clock. The client
// can ask for a ride, but never supplies a valid fee, passenger or completion.
import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {room} from '../hosting/online/room.mjs';
import motor from '../hosting/online/motor.mjs';
import {byStyle} from '../hosting/online/motor-market.mjs';
import field from '../hosting/online/field.mjs';
import activity from '../hosting/online/activity.mjs';
import {driverStops} from '../hosting/online/driver-stops.mjs';
import {foodMenu} from '../hosting/online/river-menu.mjs';

class Tab extends EventEmitter{
 constructor(r,access){
   super();this.readyState=1;this.bufferedAmount=0;this.seq=0;this.events=[];
   r.socket(this);this.write('join',{ver:1,...access});assert(this.player);
   this.write('presence',{playing:true,input:true});this.player.nextSpawn=Infinity
 }
 send(raw){this.events.push(JSON.parse(raw))}
 write(t,data={}){this.emit('message',Buffer.from(JSON.stringify({t,...data})),false)}
 last(t){return this.events.findLast(e=>e.t===t)}
 order(action,id,extra){this.write('motor.driver',{action,id,...extra});return this.last('motor.driver')}
 get job(){return this.last('motor.driver')?.job}
 get seats(){return this.last('motor.car').car.people}
 get receipts(){return this.events.filter(e=>e.t==='receipt'&&e.item.kind==='driver')}
 accept(){
   const q=this.order('list').offers[0];assert(q);
   this.order('accept',q.id);assert.equal(this.job?.stage,'pickup');return q
 }
 claim(style=0,spot=driverStops[0]){
   this.write('motor.claim',{style,hp:100,...spot});
   assert.equal(this.player.ride?.seat,0);return this.player.ride.id
 }
 board(id){this.write('motor.board',{id,seq:++this.seq})}
 move(at){this.write('pos',{...at,shift:this.player.shift})}
 ping(){this.emit('pong')}
 close(){if(this.readyState===1){this.readyState=3;this.emit('close')}}
 terminate(){this.close()}
}
function setup(t){
 let now=1800000000000;
 const clock=()=>now,dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'driver-room-'));
 const accounts=openAccounts(dir,{async send(){},async verify(_,code){return code==='803165'}},clock);
 const r=room(accounts,{motor,field,activity},{clock});
 t.after(()=>{r.close();rmSync(dir,{force:true,recursive:true,maxRetries:3})});
 async function login(n=1){
   const phone='1392100000'+n;
   await accounts.auth('send',{phone},'mock');
   let access=await accounts.auth('verify',{phone,code:'803165'},'mock');
   if(access.proof)access=await accounts.auth('register',{proof:access.proof,name:'车友'+n,avatar:n},'mock');
   return new Tab(r,{ticket:access.ticket})
 }
 function step(ms=100){now+=ms;r.tick()}
 function idle(ms){while(ms>0){step(Math.min(100,ms));ms-=100}}
 function drive(tab,to=driverStops[1]){
   const {x,z}=tab.player;
   for(let i=1;i<=16;i++){
     step(200);tab.move({...to,x:x+(to.x-x)*i/16,z:z+(to.z-z)*i/16});
   }
   step();assert.equal(tab.player.z,to.z)
 }
 return {clock,r,step,idle,login,drive}
}

test('D4 jobs start short, quotes are private, idempotent, time limited and rate limited',async t=>{
 const w=setup(t),a=await w.login(),b=await w.login(2);
 assert.deepEqual(a.last('motor.start').driver,{offers:[],job:null});
 const offers=a.order('list').offers;
 assert.equal(offers.length,3);
 const [short,medium,long]=offers;
 assert.deepEqual(short.from,driverStops[0]);assert.deepEqual(short.to,driverStops[1]);
 assert(short.fee>0&&short.fee<medium.fee&&medium.fee<long.fee);
 assert.equal(new Set(offers.map(o=>o.id)).size,3);
 for(const o of offers){
   assert(driverStops.some(s=>s.name===o.from.name));
   assert(Number.isSafeInteger(o.fee)&&o.fee<=2400&&o.avatar>=0&&o.avatar<6&&o.name);
 }
 assert.deepEqual(a.order('list').offers,offers);
 b.order('list');assert(b.order('accept',short.id).error);assert.equal(b.job,null);
 a.order('accept',short.id,{fee:9999999,to:short.from,stage:'ride',started:w.clock()});
 assert.deepEqual(a.job,{...short,accepted:w.clock(),stage:'pickup',started:0});
 assert.equal(a.order('accept',short.id).job.accepted,w.clock());
 assert(a.order('cancel',medium.id).error);assert.equal(a.job.id,short.id);
 a.order('cancel',short.id);a.order('cancel',short.id);
 assert(a.order('accept',short.id).error);assert.equal(a.job,null);
 assert.match(a.order('list').error,/频繁/);
 w.step(1100);const expired=a.order('list').offers[0];
 for(let i=0;i<6;i++)w.step(21000);
 assert(a.order('accept',expired.id).error);assert.equal(a.job,null);
 assert.equal(a.player.cash,50)
});

test('street pickup waits for a stop, keeps a human passenger, pays and restores exactly one receipt',async t=>{
 const w=setup(t),a=await w.login(),b=await w.login(2);
 const q=a.accept(),start=w.clock(),p=a.player;
 w.idle(800);assert.equal(a.job.stage,'pickup'); // on foot
 const car=a.claim();b.move({...q.from,x:q.from.x+2});b.board(car);
 assert.equal(b.player.ride.seat,1);w.idle(500);assert.equal(a.job.stage,'pickup');
 w.step();assert.equal(a.job.stage,'ride');assert.equal(a.job.started,w.clock());
 assert.deepEqual(b.seats,[p.id,b.player.id,'rider:'+q.avatar,null]);
 w.r.ctx.modules.motor.resume(p);assert.deepEqual(a.last('motor.start').driver,{offers:[],job:a.job});
 assert.equal(a.order('list').offers.length,0);
 w.drive(a);w.idle(500);assert.equal(a.job.stage,'ride'); // braking
 const elapsed=w.clock()-start;w.idle(1700);
 assert.equal(a.job,null);assert.deepEqual(b.seats,[p.id,b.player.id,null,null]);
 assert.equal(p.cash,50+q.fee);assert.equal(b.player.cash,50);
 assert.equal(a.receipts.length,1);const {item}=a.receipts[0];
 assert.equal(item.amount,q.fee);assert(item.elapsed>=elapsed);
 assert.equal(item.title,q.from.name+' → '+q.to.name);
 a.order('accept',q.id);a.order('cancel',q.id);w.idle(1200);
 assert.equal(p.cash,50+q.fee);assert.equal(a.receipts.length,1);
 a.write('quit');b.write('quit');w.step(65000);const back=await w.login();
 assert.equal(back.player.cash,50+q.fee);
 assert.deepEqual(back.last('welcome').receipts,[item]);
 back.write('received',{id:item.id});back.write('received',{id:item.id});
 assert.equal(back.player.cash,50+q.fee);assert.deepEqual(back.player.data.receipts,[])
});

test('changing cars before pickup works; bikes and occupied seats do not board a rider',async t=>{
 const w=setup(t),a=await w.login(),b=await w.login(2);
 const bike=a.claim(15),q=a.order('list').offers[0];
 assert(a.order('accept',q.id).error);assert.equal(a.job,null);
 a.write('motor.exit',{id:bike});a.order('accept',q.id);a.board(bike);w.idle(900);
 assert.equal(a.job.stage,'pickup');
 a.write('motor.exit',{id:bike});
 const car=a.claim(3,{...q.from,z:q.from.z+4});b.board(car);w.idle(900);
 assert.equal(a.job.stage,'pickup');assert.equal(b.player.ride.seat,1);
 b.write('motor.exit',{id:car});w.idle(900);
 assert.equal(a.job.stage,'ride');b.board(car);
 assert.equal(b.player.ride,null);assert.match(b.last('motor.error').text,/空座/);
 a.order('cancel',q.id);b.board(car);assert.equal(b.player.ride.seat,1);
 assert.equal(a.job,null);assert.equal(a.receipts.length,0)
});

test('pickup and arrival ignore pass-throughs, the wrong floor, and stops outside 12m',async t=>{
 const w=setup(t),a=await w.login(),q=a.accept();
 a.claim();w.step(180);a.move({...q.from,x:q.from.x+13});w.idle(2300);
 assert.equal(a.job.stage,'pickup');
 a.move({...q.from,y:7});w.idle(2000);assert.equal(a.job.stage,'pickup');
 a.move(q.from);w.idle(100);a.move({...q.from,z:q.from.z-4});w.idle(200);
 assert.equal(a.job.stage,'pickup');w.idle(1700);assert.equal(a.job.stage,'ride');
 w.drive(a,{...q.to,x:q.to.x+13});w.idle(1900);assert.equal(a.receipts.length,0);
 a.move(q.to);w.idle(2000);assert.equal(a.receipts.length,1)
});

for(const gap of [1071,4900]){
 test('driver resumes 25 m before drop-off with the same rider and settles once: '+gap+' ms',async t=>{
   const w=setup(t),a=await w.login(),b=await w.login(2);
   const q=a.accept(),p=a.player;w.idle(800);const id=a.claim();
   b.move({...q.from,x:q.from.x+2});b.board(id);assert.equal(b.player.ride?.seat,1);w.idle(800);
   assert.equal(a.job.stage,'ride');const seats=[p.id,b.player.id,'rider:'+q.avatar,null];
   assert.deepEqual(b.seats,seats);
   w.drive(a,{...q.to,z:q.to.z+25});
   a.close();w.idle(gap);
   assert.equal(p.cash,50);assert.deepEqual(b.seats,seats);
   const back=new Tab(w.r,{resume:p.resume}),snapshot=back.last('motor.start');
   assert.equal(back.player,p);assert.deepEqual(snapshot.ride,{id,seat:0,style:0});
   assert.deepEqual(snapshot.driver.job,a.job);assert.equal(snapshot.driver.error,undefined);
   assert.deepEqual(snapshot.cars.find(c=>c.id===id).people,seats);
   w.drive(back,q.to);w.idle(2000);
   assert.equal(back.receipts.length,1);assert.equal(back.receipts[0].item.amount,q.fee);
   assert.equal(p.cash,50+q.fee);assert.equal(b.player.cash,50);
   assert.deepEqual(b.seats,[p.id,b.player.id,null,null]);
   back.close();w.idle(500);
   const again=new Tab(w.r,{resume:p.resume});
   assert.deepEqual(again.last('welcome').receipts,[back.receipts[0].item]);
   assert.equal(again.last('motor.start').driver.job,null);
   again.order('accept',q.id);w.idle(1000);
   assert.equal(again.receipts.length,0);assert.equal(p.cash,50+q.fee)
 })
}

test('while offline the driver cannot board a rider or collect at a stop',async t=>{
 const w=setup(t),a=await w.login(),p=a.player,q=a.accept();
 a.claim();w.idle(450);assert.equal(a.job.stage,'pickup');
 a.close();w.idle(1200);const back=new Tab(w.r,{resume:p.resume});
 assert.equal(back.last('motor.start').driver.job.stage,'pickup');
 w.idle(400);assert.equal(back.job,undefined);
 w.idle(400);assert.equal(back.job.stage,'ride');
 w.drive(back,q.to);w.idle(900);assert.equal(p.cash,50);
 back.close();w.idle(1500);assert.equal(p.cash,50);
 const resumed=new Tab(w.r,{resume:p.resume});
 assert.equal(resumed.last('motor.start').driver.job.id,q.id);
 w.idle(400);assert.equal(p.cash,50);
 w.idle(600);assert.equal(p.cash,50+q.fee);assert.equal(resumed.receipts.length,1)
});

test('disconnect timeout releases the driver seat to a human passenger, not the fare',async t=>{
 const w=setup(t),a=await w.login(),b=await w.login(2),q=a.accept(),p=a.player;
 w.idle(800);const id=a.claim();
 b.move({...q.from,x:q.from.x+2});b.board(id);assert.equal(b.player.ride?.seat,1);w.idle(800);
 a.close();w.idle(5200);assert.deepEqual(b.seats,[null,b.player.id,null,null]);
 const resumed=new Tab(w.r,{resume:p.resume}),snapshot=resumed.last('motor.start');
 assert.equal(snapshot.ride,null);assert.equal(snapshot.driver.job,null);
 assert.equal(snapshot.driver.expiredFare,q.fee);assert.match(snapshot.driver.error,/断线超时/);
 assert.equal(p.cash,50);assert.equal(b.player.cash,50);
 resumed.close();w.idle(100);
 const again=new Tab(w.r,{resume:p.resume});
 assert.equal(again.last('motor.start').driver.error,undefined)
});

for(const reason of ['warp','jump','exit','wreck','down','socket','quit']){
 test('cancelled rides free the reserved seat without a payment: '+reason,async t=>{
   const w=setup(t),a=await w.login(),b=await w.login(2);
   const p=a.player,id=a.claim(),q=a.accept();w.idle(800);
   assert.equal(a.job.stage,'ride');assert.equal(b.seats[1],'rider:'+q.avatar);
   if(reason==='warp')w.r.ctx.teleport(p,q.to.x,q.to.y,q.to.z,q.to.a);
   if(reason==='jump'){w.step(1800);a.move(q.to)}
   if(reason==='exit')a.write('motor.exit',{id});
   if(reason==='wreck')a.write('motor.wear',{id,hp:0});
   if(reason==='down'){p.hp=0;w.r.ctx.modules.motor.down(p)}
   if(reason==='socket')a.close();
   if(reason==='quit')a.write('quit');
   w.idle(reason==='socket'?5000:2100);
   assert.equal(w.r.ctx.modules.motor.driving(p),false);
   assert.equal(b.seats[1],null);
   assert.equal(p.cash,50);assert.equal(a.receipts.length,0);
   if(reason==='socket'){
     const tab=new Tab(w.r,{resume:p.resume});
     assert.equal(tab.last('motor.start').driver.job,null);
     assert.equal(tab.last('motor.start').driver.expiredFare,q.fee);
     assert.match(tab.last('motor.start').driver.error,/未结算/);
     assert.equal(tab.last('motor.start').cars.find(c=>c.id===id).people[1],null)
   }
 })
}

test('a driver cannot combine passenger, race, parcel, restaurant or transit jobs',async t=>{
 const w=setup(t),a=await w.login(),b=await w.login(2),p=a.player;
 let q=a.accept();
 a.write('field.job',{id:0});assert.equal(p.data.field.job,null);
 a.write('motor.plan',{});assert.match(a.last('motor.error').text,/网约车/);
 a.write('motor.book',{seq:1});assert.match(a.last('motor.error').text,/网约车/);
 a.write('activity.create',{kind:'race'});assert.equal(p.activity,null);
 a.write('transit.enter');assert.match(a.last('notice').text,/网约车/);
 const car=b.claim(0,{...driverStops[0],x:p.x});a.board(car);
 assert.equal(p.ride,null);assert.match(a.last('motor.error').text,/驾驶位/);
 a.order('cancel',q.id);
 a.board(car);assert.equal(p.ride?.seat,1);assert.match(a.order('list').error,/驾驶位/);
 a.write('motor.exit',{id:car});
 a.write('field.job',{id:0});assert(p.data.field.job);assert.match(a.order('list').error,/跑腿/);
 a.write('field.job',{cancel:true});
 w.step(1000);
 const [x,z]=foodMenu[0];w.r.ctx.teleport(p,x,0,z);p.hp=30;
 const meal=()=>a.write('field.buy',{kind:'meal',id:0,order:p.data.field.order});
 q=a.accept();meal();assert.match(a.last('notice').text,/网约车/);
 a.order('cancel',q.id);w.step(450);meal();assert(w.r.ctx.modules.field.eating(p));
 assert.match(a.order('list').error,/吃完/);
 a.write('field.mealAction',{order:p.data.field.order,cancel:true});
 assert.equal(a.order('list').offers.length,3)
});

test('a private car can take consecutive orders; delayed cancellation cannot affect the next trip',async t=>{
 const w=setup(t),a=await w.login(),p=a.player;
 w.r.ctx.earn(p,byStyle.get(0).price,'购车测试');
 const first=a.accept();
 a.write('motor.buy',{...first.from,style:0,seq:++a.seq});
 const cash=p.cash,car=a.last('motor.ok').id;assert.equal(cash,50);a.board(car);
 assert.equal(a.last('motor.car').car.owner,p.id);
 w.idle(700);w.drive(a);w.idle(1600);
 assert.equal(a.receipts.length,1);assert.equal(p.cash,cash+first.fee);
 const second=a.accept();assert.notEqual(second.id,first.id);
 a.order('cancel',first.id);assert.equal(a.job.id,second.id);
 w.idle(700);assert.equal(a.job.stage,'ride');
 a.order('cancel',second.id);assert.equal(a.job,null);
 assert.equal(a.receipts.length,1);assert.equal(p.cash,cash+first.fee)
});

test('two simultaneous orders keep seats, cancellation and earnings isolated',async t=>{
 const w=setup(t),a=await w.login(),b=await w.login(2);
 const q=a.accept(),other=b.accept();
 const west={...q.from,x:q.from.x+6};
 b.claim(3,west);a.claim();w.idle(700);
 assert.equal(a.job.stage,'ride');assert.equal(b.job.stage,'ride');
 assert.notEqual(q.id,other.id);assert(b.order('cancel',q.id).error);
 b.order('cancel',other.id);assert.equal(a.job.stage,'ride');
 w.drive(a);w.idle(1700);
 assert.equal(a.receipts.length,1);assert.equal(a.player.cash,50+q.fee);
 assert.equal(b.receipts.length,0);assert.equal(b.player.cash,50)
});

test('an outstanding passenger reservation is exclusive and old taxi quotes are invalidated',async t=>{
 const w=setup(t),a=await w.login(),route=driverStops.slice(0,2).map(s=>[s.x,s.y,s.z]);
 a.write('motor.plan',{route});const token=a.last('motor.fares').token;
 const q=a.accept();a.order('cancel',q.id);
 a.write('motor.book',{token,tier:0,seq:++a.seq});
 assert.match(a.last('motor.error').text,/失效/);w.step(600);
 a.write('motor.plan',{route});
 a.write('motor.book',{token:a.last('motor.fares').token,tier:0,seq:++a.seq});
 assert(a.last('motor.ok').id);
 assert.match(a.order('list').error,/叫车/);
 a.write('motor.cancel');a.accept()
});
