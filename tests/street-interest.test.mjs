// Real room/socket routing with an in-memory account and a private clock.
// Only fixture positions, lease ownership and the first monster are seeded.
import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {readFileSync} from 'node:fs';
import {room} from '../hosting/online/room.mjs';
import zone,{zoneKey} from '../hosting/online/zone.mjs';
import field from '../hosting/online/field.mjs';
import motor from '../hosting/online/motor.mjs';

const spot=(x,z=4)=>({x,z,y:0,a:0});
const types=['motor.car','motor.remove','motor.frame'];
class Tab extends EventEmitter{
 constructor(r){super();this.readyState=1;this.bufferedAmount=0;this.events=[];this.seq=0;r.socket(this)}
 send(s){this.events.push(JSON.parse(s))}
 write(t,args={}){this.emit('message',Buffer.from(JSON.stringify({t,...args})),false);return this}
 request(t,args){return this.write('motor.'+t,{...args,seq:++this.seq})}
 read(t){return this.events.filter(e=>e.t===t)}
 last(t){return this.events.findLast(e=>e.t===t)}
 clear(){this.events.length=0}
 ping(){this.emit('pong')}
 close(){if(this.readyState!==3){this.readyState=3;this.emit('close')}}
 terminate(){this.close()}
}
function scene(t){
 let time=1800000000000;
 const accounts={enter:id=>({id,cash:7000000,name:'邻居'+id,avatar:0,data:{},pos:spot(...where.get(id))}),
   history:()=>[],clean(){},flush(){},close(){}};
 const where=new Map(),clock=()=>time;
 const r=room(accounts,{zone,field,motor},{clock}),{modules}=r.ctx;
 t.after(()=>r.close());
 function login(id,x=0,z=4,resume,city=1){
   where.set(id,[x,z]);
   const w=new Tab(r).write('join',{ver:1,zones:1,city,...(resume?{resume}:{ticket:id})});
   w.write('presence',{playing:true,input:true});
   assert.equal(w.player.id,id);
   assert.equal(!!w.last('welcome').city,!!city);assert.equal(w.player.meshCity,!!city);
   w.player.nextSpawn=Infinity;w.player.invuln=0;
   w.seq=w.last('motor.start').seq;
   return w
 }
 function reconnect(w){
   const {id,resume}=w.player;
   w.close();return login(id,0,0,resume)
 }
 function step(n=1){while(n-->0){time+=100;r.tick()}}
 function warp(w,x,z=4){assert(r.ctx.teleport(w.player,x,0,z))}
 function mob(x=4,z=4,id=9200){
   const n={id,kind:'web',...spot(x,z),hp:55,hit:0,at:clock(),until:time+120000,swing:time+5000};
   modules.field.creatures.set(id,n);return n
 }
 function trio(){
   const a=login(1,4),b=login(2,-2),c=login(3,245,242);
   assert.equal(zoneKey(4,4),zoneKey(245,242));
   assert.notEqual(zoneKey(4,4),zoneKey(-2,4));
   return [a,b,c]
 }
 function buy(w){
   w.request('buy',{...spot(4),style:28});
   const id=w.last('motor.ok')?.id;assert(id,w.last('motor.error')?.text);return id
 }
 return {r,modules,clock,login,reconnect,step,warp,mob,trio,buy}
}
test('vehicle entry precedes motion, same-cell far does not get a full record; stationary re-entry works',t=>{
 const {trio,buy,warp,step,login}=scene(t),[a,b,c]=trio(),id=buy(a);
 assert.equal(b.last('motor.car').car.id,id);
 assert.equal(c.last('motor.car'),undefined);
 assert.equal(login(4,245,242).last('motor.start').cars.length,0);
 a.request('board',{id});step();
 assert.equal(b.last('motor.frame').list[0][0],id);
 assert(!c.last('motor.frame'));
 warp(c,268.9);a.player.x+=1;step();
 assert.deepEqual(c.events.filter(m=>types.includes(m.t)).map(m=>m.t),['motor.car','motor.frame']);
 assert.equal(c.last('motor.car').car.people[0],a.player.id);
 c.clear();warp(c,270);step(14);
 assert.deepEqual(c.events.filter(m=>types.includes(m.t)),[{t:'motor.remove',id}]);
 a.request('exit',{id});c.clear();step(5);assert(!c.last('motor.car'));
 warp(c,3);step();
 assert.equal(c.last('motor.car').car.people[0],null);
 assert(!c.last('motor.frame'));
 c.request('board',{id});assert.match(c.last('motor.error').text,/私人/);
 // A parked car remains available to its distant owner for the map and garage.
 const cash=a.player.cash;warp(a,1700);step(5);
 assert(!a.last('motor.remove'));
 assert.equal(a.player.cash,cash);assert(a.player.data.motor.garage[28])
});
test('monster snapshots cover actual range, expire reliably and never reappear while the observer is distant',t=>{
 const {trio,warp,step,mob,modules,clock}=scene(t),[a,b,c]=trio(),n=mob();
 modules.field.loot.set(34,{id:34,...spot(4),qty:2,key:'pulse',until:clock()+12000});
 step();
 assert.equal(a.last('field.s').units[0][0],n.id);
 assert.equal(b.last('field.s').drops[0].id,34);
 assert(!c.last('field.s'));
 warp(c,163.9);step(2);
 assert.equal(c.last('field.s').units[0][0],n.id);assert(!c.last('field.s').drops.length);
 warp(c,133.9);step(2);assert.equal(c.last('field.s').drops.length,1);
 c.bufferedAmount=90000;warp(c,164);step(2);
 assert.deepEqual(c.last('field.s'),{t:'field.s',units:[],targets:0,drops:[]});
 c.clear();c.bufferedAmount=0;step(24);assert(!c.last('field.s'));
 warp(c,-3);step(2);assert.equal(c.last('field.s').units.length,1)
});
test('a distant caretaker only receives the single live street-AI duty, including a high-slot target',t=>{
 const {trio,warp,step,mob,modules}=scene(t),[a,b,c]=trio(),n=mob();
 mob(80,4,9201);
 a.player.slot=42;b.player.ride={id:'ride',seat:1};
 modules.zone.authority=()=>({owner:c.player,epoch:74});
 step();
 assert.deepEqual(c.last('field.s').units.map(row=>row[0]),[n.id]);
 assert.equal(c.last('field.s').targetsHi,1<<12);
 assert.equal(c.last('field.s').targets,0);
 assert.equal(modules.field.huntTarget(c.player,a.player),true);
 assert.equal(modules.field.huntTarget(c.player,b.player),false);
 assert.equal(modules.field.huntTarget(a.player,c.player),false);
 warp(a,50);step(2);assert(!modules.field.huntTarget(c.player,a.player));
 assert.deepEqual(c.last('field.s').units,[]);
 c.clear();step(12);assert(!c.last('field.s'));
 warp(a,7);a.player.y=8;step(2);assert(!c.last('field.s'));
 a.player.y=0;step(2);assert.equal(c.last('field.s').units.length,1);
 modules.zone.authority=()=>({owner:b.player,epoch:75});step(2);
 assert.equal(c.last('field.s').units.length,0);
 assert.equal(b.last('field.s').units[0][9],75)
});
test('activity, subway and background suspend street state. Returning or resuming rebuilds without waiting for movement',t=>{
 const {trio,step,buy,mob,reconnect,warp}=scene(t),[a,b]=trio(),id=buy(a),n=mob();
 step();
 for(const [key,value] of [['activity','mahjong'],['transit',{line:1}],['hidden',1800000000000]]){
   b.clear();b.player[key]=value;step(13);
   assert.deepEqual(b.read('motor.remove').map(m=>m.id),[id]);
   assert.deepEqual(b.read('field.s').map(m=>m.units),[[]]);
   b.clear();b.player[key]=null;step(2);
   assert.equal(b.last('field.s').units[0][0],n.id);assert.equal(b.last('motor.car').car.id,id)
 }
 const resumed=reconnect(b);
 assert.equal(resumed.last('motor.start').cars[0].id,id);step(2);
 assert.equal(resumed.last('field.s').units[0][0],n.id);
 warp(resumed,650);const far=reconnect(resumed);
 assert(!far.last('motor.start').cars.length);step(2);assert(!far.last('field.s').units.length);
 warp(a,1500);const owner=reconnect(a);assert.equal(owner.last('motor.start').cars[0].id,id)
});

test('a stationary tunnel rollover survives driver exit, passenger handoff, lease return and immediate reboard',t=>{
 const {r,trio,step,modules,reconnect}=scene(t);
 let [a,b,c]=trio();
 const id='cp.ocean.car',point={...spot(4),y:-8.2},claim={...point,street:id,style:0,hp:100};
 for(const w of [a,b])assert(r.ctx.teleport(w.player,point.x,point.y,point.z));
 assert(modules.zone.park([id,4,point.y,4,0,0,6130,100,83,0,0,0,0,0,0,0,0,0,0]));
 a.request('claim',claim);assert.equal(a.player.ride.id,id);
 b.request('board',{id});assert.equal(b.player.ride.seat,1);
 // Last position arrives in the same tick as the exit. Passengers cannot
 // substitute their own roll, and the driver cannot forge one in exit.
 a.write('pos',{...point,roll:-1.571,n:1,shift:a.player.shift});
 b.write('pos',{...point,roll:2.92,n:1,shift:b.player.shift});
 a.request('exit',{id,hp:88,roll:0,pitch:.043});
 let car=b.last('motor.car').car;
 assert.equal(car.roll,-1.571);assert.equal(car.y,point.y);assert.equal(car.hp,88);
 assert.equal(car.pitch,.043);assert.equal(car.people[0],null);
 b.request('wheel',{id});assert.equal(b.player.ride.seat,0);step(2);
 assert.equal(b.player.driveRoll,-1.571);
 b.request('exit',{id,hp:88,pitch:.043});step(8);
 const row=modules.zone.get(id);
 assert.deepEqual(row,[id,4,point.y,4,0,0,6130,88,83,0,0,.043,-1.571,0,0,0,0,0,0]);
 assert(!c.last('motor.car'));
 a.request('claim',{...claim,y:-7.2,x:5});
 assert.equal(a.player.ride?.id,id,a.last('motor.error')?.text);
 assert.equal(a.player.y,point.y);assert.equal(a.player.x,point.x);
 assert.equal(a.player.driveRoll,-1.571);
 a=reconnect(a);car=a.last('motor.start').cars.find(q=>q.id===id);
 assert.equal(car.roll,-1.571);assert.equal(car.pitch,.043);assert.equal(car.y,point.y);
 // Manual recovery is an ordinary upright pose. Even a malicious exit
 // packet cannot put the chassis back on its side.
 a.write('pos',{...point,n:20,shift:a.player.shift});
 a.request('exit',{id,roll:3.14,pitch:.37});step(8);
 assert.deepEqual(modules.zone.get(id).slice(11,13),[0,0])
});

test('private rollover retains the nearby car at fresh sign-in only when the bay is free',t=>{
 const {trio,buy,modules,step}=scene(t),[a]=trio(),id=buy(a),p=a.player;
 a.request('board',{id});
 a.write('pos',{...spot(4),n:1,shift:p.shift,roll:3.142});
 a.request('exit',{id,pitch:.01});step(8);
 const svc=modules.motor;
 svc.leave(p);assert.equal(p.data.motor.tipped.roll,3.142);
 const saved=JSON.stringify(p.data);
 p.data=JSON.parse(saved);svc.join(p);
 const active=a.last('motor.start').cars.find(c=>c.owner===p.id);
 assert.equal(active?.style,28);assert.equal(active.roll,3.142);assert.equal(active.x,4);
 assert(!p.data.motor.tipped);
 a.request('deliver',{...spot(6),style:28});
 assert.equal(a.last('motor.car').car.roll,0);assert.equal(a.last('motor.car').car.x,6);
 svc.leave(p);assert(!p.data.motor.tipped);
 svc.join(p);assert(!a.last('motor.start').cars.length);
 svc.leave(p);
 assert(modules.zone.park(['cp.neighbour',4,0,4,0,0,33,100,50,0,0,0,0,0,0,0,0,0,0]));
 p.data=JSON.parse(saved);svc.join(p);
 assert(!a.last('motor.start').cars.length);assert(p.data.motor.garage[28]);
 assert.equal(modules.zone.get('cp.neighbour')[6],33);
 svc.leave(p);p.data=JSON.parse(saved);p.x=60;svc.join(p);
 assert(!a.last('motor.start').cars.length)
});

test('a driver flushes the final pose before a city dismount even with no movement or first checkpoint',()=>{
 const source=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
 const body=source('online/session');
 const action=body.slice(body.indexOf(' function actionPoint('),body.indexOf(' function position('));
 const driver=source('online/motor-cars');
 const run=new Function('cityLink','seatIndex','roomPoint',`
   let vehicle={motorId:'cp.car',x:3,z:8,y:-8.2,a:0,roll:1.571,hull:65,hullMax:100,roadAngle:.032};
   const me={ride:{id:vehicle.motorId,seat:seatIndex},hp:100},connected=true,shift=0,log=[];
   const abs=Math.abs,hypot=Math.hypot,clamp=f=>f;
   const position=force=>log.push({force,roll:vehicle.roll});
   ${action}
   const Online={me,cityLink,position,send(m){if(cityLink)actionPoint(m.t);log.push(m)}};
   const Tyres={park(){}};
   ${driver}
   rideInfo=me.ride;exit(vehicle);return log
 `);
 for(const city of [true,false])for(const old of [null,{...spot(3,8),y:-8.2,shift:0}]){
   const [pos,cmd]=run(city,0,old);
   assert.deepEqual(pos,{force:true,roll:1.571});assert.equal(cmd.t,'motor.exit');
   assert.equal(cmd.pitch,.032);assert.equal(cmd.hp,65);
   const passenger=run(city,1,old);
   assert.equal(passenger.length,1);assert.equal(passenger[0].pitch,undefined)
 }
});

test('market and passenger trikes transfer to a street driver without a duplicate, with only real seats available',t=>{
 for(const [style,id] of [[36,'ctv.2.6a'],[37,'ctq.4.1']]){
   const {step,modules,login}=scene(t);
   const a=login(1,4),b=login(2,5),c=login(3,6),d=login(4,7);
   const row=[id,4,0,4,0,style,0xa43131,91,82,0,1,0,0,0,0,0,0,3,style===36?2:4,100,8,8,75892,85872,3,3285,0];
   assert(modules.zone.park(row));
   a.request('claim',{...spot(4),street:id,style,hp:98});
   assert.equal(a.player.ride?.id,id);assert.equal(a.player.ride?.seat,0);
   assert.equal(b.last('motor.car').car.id,id);assert.equal(b.last('motor.car').car.style,style);
   assert(!modules.zone.get(id));assert.equal(b.last('motor.car').car.hp,91);
   for(const w of [b,c,d])w.request('board',{id});
   assert.equal(b.player.ride?.seat,style===37?1:undefined);
   assert.equal(c.player.ride?.seat,style===37?2:undefined);assert(!d.player.ride);
   for(const w of [b,c,a])if(w.player.ride)w.request('exit',{id});
   step(12);
   const parked=modules.zone.get(id);
   assert.equal(parked?.[0],id);assert.equal(parked[5],style);assert.equal(parked[17],0)
 }
});

test('street-bike custody uses only an id at a distance, survives view changes and retires on actual return',t=>{
 const {trio,warp,step,modules,reconnect,login}=scene(t),[a,b,c]=trio(),id='cb.18.one';
 assert(modules.zone.park([id,4,0,4,0,15,6130,100,100,0,0,0,0,0,0,0,0,0,0]));
 c.clear();
 a.request('claim',{...spot(4),street:id,style:15,hp:100});
 assert.equal(a.player.ride.id,id);assert.equal(b.last('motor.car').car.id,id);
 assert.deepEqual(c.last('motor.held'),{t:'motor.held',id});assert(!c.last('motor.car'));
 const resumed=reconnect(c);
 const init=resumed.last('motor.start');
 assert.deepEqual(init.held,[id]);assert(!init.cars.length);
 const far=login(4,1400);assert.deepEqual(far.last('motor.start').held,[id]);
 warp(resumed,0);step();assert.equal(resumed.last('motor.car').car.id,id);
 warp(resumed,580);step();assert.deepEqual(resumed.last('motor.remove'),{t:'motor.remove',id,held:true});
 resumed.clear();a.request('exit',{id});step(8);
 assert.equal(modules.zone.get(id)[0],id);
 assert.deepEqual(resumed.read('motor.remove'),[{t:'motor.remove',id}]);
 assert(!resumed.last('motor.frame'));assert(!resumed.last('motor.car'));
 // Exercise the actual browser message handlers, with no WebGL scene or DOM.
 let now=1000;
 const fleet=readFileSync(new URL('../src/fleetNet.js',import.meta.url),'utf8');
 const driver=['motor-cars','motor-orb'].map(n=>readFileSync(new URL('../src/online/'+n+'.js',import.meta.url),'utf8')).join('\n');
 const ui=new Function('performance',`
 const ZoneNet={has(){return false}},max=Math.max,Online={me:{}},DriverDesk={update(){}},Curb={enable(){}};
 ${fleet}
 ${driver}
 return {receive,open:FleetNet.bayOpen}
 `)({now:()=>now});
 assert(ui.open(id));ui.receive(init);assert(!ui.open(id));
 ui.receive({t:'motor.remove',id,held:true});now+=4000;assert(!ui.open(id));
 ui.receive(resumed.last('motor.remove'));assert(!ui.open(id));
 now+=4000;assert(ui.open(id));
 ui.receive({t:'motor.held',id});assert(!ui.open(id));
 ui.receive({...init,held:[]});assert(ui.open(id))
});
test('paid cab stays booked off-screen, shares real passenger seats and resumes without charging twice',t=>{
 const {trio,step,warp,reconnect}=scene(t),[a,b,c]=trio();
 a.request('plan',{route:[[4,0,4],[4,0,-100],[120,0,-100],[120,0,-150]],name:'天府三街'});
 const fare=a.last('motor.fares');
 a.request('book',{token:fare.token,tier:1});
 const id=a.last('motor.ok').id;
 assert(!c.last('motor.car'));
 warp(a,1150);step();assert(!a.last('motor.remove'));
 const buyer=reconnect(a);assert.equal(buyer.last('motor.start').cars[0].cab.for,buyer.player.id);
 const cash=buyer.player.cash;warp(buyer,4);buyer.request('board',{id});b.request('board',{id});
 assert.equal(buyer.player.cash,cash-fare.fares[1]);assert.equal(b.player.ride.id,id);
 step(48);
 const ride=reconnect(buyer);assert.equal(ride.last('motor.start').ride.id,id);
 assert.equal(ride.player.cash,cash-fare.fares[1]);step(4);
 assert.equal(ride.last('motor.frame').list[0][0],id);
 assert.equal(b.last('motor.frame').list[0][0],id);
 assert(!c.last('motor.frame'));
 b.request('exit',{id});assert.equal(b.player.ride,null);
 assert.equal(ride.last('motor.car').car.people.filter(Boolean).length,1);
 ride.request('exit',{id});assert.equal(ride.player.ride,null);
 assert.equal(ride.last('motor.car').car.cab,null)
});
test('ordinary kill is local; the server still awards the shooter and helper and sends public boss changes',t=>{
 const {trio,warp,step,mob,modules}=scene(t),[a,b,c]=trio();
 const n=mob(16);n.hp=26;
 step();const ca=a.player.cash,cb=b.player.cash;
 for(const w of [b,a])w.write('field.shot',{gun:'pulse',seq:1,hit:n.id,x:n.x,y:.47,z:n.z});
 assert(!modules.field.creatures.has(n.id));
 assert.equal(b.last('field.kill').id,n.id);assert.equal(a.last('field.kill').id,n.id);
 assert(!c.last('field.kill'));assert(!c.last('field.trace'));
 assert.equal(a.player.data.field.kills,1);assert.equal(a.last('field.bag').kills,0);
 assert(a.player.cash>ca&&b.player.cash>cb);
 assert.equal(a.last('field.hit').down,true);
 assert.equal(a.last('field.ammo').left,19);
 step(2);assert.equal(a.last('field.s').drops.length,1);
 step(47);
 assert.equal(a.last('asset.sync').field.kills,1);
 assert.equal(a.last('asset.sync').field.ammo.pulse,19);
 assert.equal(b.last('asset.sync').field.kills,undefined);
 assert.equal(c.last('asset.sync'),undefined);
 const site=a.last('field.init').bounties[0];
 warp(a,(site.a+site.x)/2,(site.b+site.z)/2);step(3);
 assert(a.last('field.s').units.some(row=>row[12]?.[0]===site.id));
 assert(c.last('field.boss').states.some(row=>row[0]===site.id));assert(!c.last('field.s'))
});
test('a hotspot delivers complete changing rows while idle frames and distant movement stop',t=>{
 const {trio,step,buy,mob}=scene(t),[a,b,c]=trio(),id=buy(a),n=mob(42);
 a.request('board',{id});a.clear();b.clear();c.clear();
 step(100);
 const bytes=rows=>rows.reduce((s,m)=>s+Buffer.byteLength(JSON.stringify(m)),0);
 const cars=b.read('motor.frame'),creatures=b.read('field.s');
 const prior=bytes([cars[0]])*100+bytes([creatures[0]])*50;
 const actual=bytes(cars)+bytes(creatures);
 assert(cars.length>=10&&cars.length<=16);assert.equal(creatures.length,10);
 assert(actual<prior*.2);assert(!c.last('field.s')&&!c.last('motor.frame'));
 t.diagnostic('10s, one occupied idle car and one still mob, nearby observer JSON payload '+actual+' B vs '+prior+' B at prior cadence. Distant observer 0 B.');
 b.clear();
 for(let i=0;i<20;i++){n.x+=.2;a.player.x+=.35;step()}
 assert.equal(b.read('motor.frame').length,20);assert.equal(b.read('field.s').length,10);
 assert.equal(b.last('motor.frame').list[0][1],11);
 assert(b.last('field.s').units[0][2]>45);
 assert(!c.last('field.s')&&!c.last('motor.frame'))
});

test('a 5 s driver checkpoint burns the verified curved distance exactly once and reports bounded speed to the passenger',t=>{
 const {trio,buy,step,reconnect,warp}=scene(t),[a,b]=trio(),id=buy(a);
 a.player.driveTravel=1800;
 a.request('board',{id});b.request('board',{id});
 assert.equal(a.player.driveTravel,0);
 step(50);a.clear();b.clear();
 const pos=(x,n,trip)=>a.write('pos',{...spot(x),n,trip,shift:a.player.shift});
 pos(354,41,430);
 const credit=a.player.allow;
 pos(354,41,430);
 assert.equal(a.player.allow,credit);
 assert.equal(a.player.driveTravel,430);
 step();assert.equal(a.player.driveTravel,0);
 const first=b.last('motor.frame').list[0];
 assert.equal(first[5],70);assert.equal(first[9],41);assert.equal(first[6],98.51);
 assert.equal(b.player.x,354);assert.equal(a.player.data.motor.garage[28].fuel,98.51);
 step(47);pos(354,41,430);pos(44,40,430);
 assert.equal(a.player.driveTravel,0);assert.equal(a.player.x,354);
 step(2);assert.equal(a.player.data.motor.garage[28].fuel,98.51);
 // A closed loop cannot be measured from the endpoint. Exit before tick.
 pos(354,42,280);pos(354,42,280);
 assert.equal(a.player.driveTravel,280);
 a.request('exit',{id});
 assert.equal(a.player.driveTravel,0);assert.equal(a.player.data.motor.garage[28].fuel,97.53);
 assert.equal(b.last('motor.car').car.fuel,97.53);
 a.request('board',{id});assert.equal(a.player.driveTravel,0);
 a.player.driveTravel=290;warp(a,354);assert.equal(a.player.driveTravel,0);
 step(2);assert.equal(a.player.data.motor.garage[28].fuel,97.53);
 const resumed=reconnect(a);
 assert.equal(resumed.last('motor.start').cars[0].fuel,97.53);
 assert.equal(resumed.last('motor.start').garage[28].fuel,97.53)
});
test('coarse driver focus prefetches vehicles for both seats without moving the account, burning fuel or changing ownership',t=>{
 const {trio,buy,step}=scene(t),[a,b,c]=trio(),id=buy(a);
 a.request('board',{id});b.request('board',{id});
 c.request('buy',{...spot(245,242),style:28});const other=c.last('motor.ok').id;
 step(21);for(const tab of [a,b,c])tab.clear();
 a.write('zone.focus',{x:5,z:0,shift:a.player.shift});step();
 assert.deepEqual(a.player.zView,{x:352,z:32});
 assert.equal(a.last('motor.car').car.id,other);assert.equal(b.last('motor.car').car.id,other);
 assert.equal(c.last('motor.car').car.id,id);
 assert.equal(c.last('motor.car').car.x,4);assert.equal(a.player.x,4);assert.equal(b.player.x,4);
 assert.equal(a.player.data.motor.garage[28].fuel,100);
 a.write('pos',{...spot(4),n:3,shift:a.player.shift});step();
 assert.equal(a.last('motor.remove').id,other);assert.equal(b.last('motor.remove').id,other);
 assert.equal(c.last('motor.remove').id,id);
 assert.equal(a.player.ride.id,id);assert.equal(b.player.ride.id,id)
});
test('old pose echoes cannot pull a passenger back between checkpoints; new seats, repairs, warp and link recovery still apply',()=>{
 const text=readFileSync(new URL('../src/online/motor-cars.js',import.meta.url),'utf8');
 let now=0;
 const ui=Function('performance',`
   const Online={cityLink:true,me:{id:2}},vehicle=null,player={},clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),
     {min,max,hypot,sin,cos,atan2,abs}=Math;
   ${text}
   return {fleet,receive,peerMove}
 `)({now:()=>now});
 const raw={id:17,x:0,y:0,z:0,a:0,speed:0,hp:100,fuel:94,people:[1,2],shift:0,moveN:1};
 ui.receive({t:'motor.car',car:{...raw}});
 const state=()=>ui.fleet.get(17).data;
 const direct=(n,x)=>ui.peerMove({id:1,ride:{id:17}},n,x,0,0,0,20,0);
 const relay=(n,x,fuel=70,hp=63)=>ui.receive({t:'motor.frame',list:[[17,x,0,0,0,10,fuel,hp,0,n]]});
 now=200;assert(direct(20,4));
 now=270;assert(direct(21,5.4));
 now=3200;relay(1,0);
 assert.deepEqual([state().x,state().fuel,state().hp],[5.4,70,63]);
 now=4600;ui.receive({t:'motor.car',car:{...raw,hp:81,people:[1,2,3]}});
 assert.equal(state().x,5.4);assert.equal(state().hp,81);assert.deepEqual(state().people,[1,2,3]);
 now=5010;relay(22,8);assert.equal(state().x,8);assert(!direct(21,6));
 now=5040;assert(direct(23,9));
 now=5100;ui.receive({t:'motor.car',car:{...raw,x:110,shift:1,moveN:22}});
 assert.equal(state().x,110);
 now=5300;assert(direct(24,112));now=5500;relay(23,110,0);
 assert.equal(state().fuel,0);assert.equal(state().x,110);
 now=5800;ui.receive({t:'motor.car',car:{...raw,x:110,shift:1,moveN:25}});
 assert(direct(26,112));now=11900;relay(2,115);assert.equal(state().x,115);
 assert(direct(3,117))
});

test('mesh bags stay private and coalesce repeated kills; pickups patch at once, join and legacy remain complete',t=>{
 const {login,step,mob,reconnect,modules}=scene(t),a=login(1,4),b=login(2,90);
 const initial=a.last('field.bag');assert.equal(initial.patch,undefined);assert.equal(initial.kills,0);
 a.clear();b.clear();step();
 for(let i=0;i<4;i++){
   const n=mob(5,4,9200+i);n.hp=10;
   a.write('field.punch',{id:n.id});step(6)
 }
 assert.equal(a.player.data.field.kills,4);
 assert.equal(a.read('field.hit').length,4);
 assert.equal(a.read('field.kill').length,4);
 assert.equal(a.read('field.bag').length,0);
 const id=modules.field.loot.keys().next().value;
 a.write('field.take',{id});
 const pickup=a.last('field.bag');
 assert.equal(a.last('field.taken').id,id);
 assert.equal(pickup.patch,1);assert.equal(pickup.kills,undefined);
 assert(pickup.ammo);assert(!('home' in pickup));
 // A newly unlocked gun also increments kit.rev. Extra pistol rounds do not.
 assert.equal(!!pickup.kit,a.last('field.taken').key!=='pulse');
 step(24);assert.equal(a.read('asset.sync').length,0);
 step();const packet=a.last('asset.sync');
 assert.deepEqual(packet.field,{kills:4});assert.equal(packet.count,4);
 assert.equal(a.read('asset.sync').length,1);assert(!b.last('asset.sync'));assert(!b.last('field.bag'));
 step(52);assert.equal(a.read('asset.sync').length,1);
 const n=mob(5,4,9242);n.hp=10;
 a.write('field.punch',{id:n.id});
 const resumed=reconnect(a);assert.equal(resumed.last('field.bag').kills,5);
 assert.equal(resumed.last('field.bag').patch,undefined);
 step(51);assert(!resumed.last('asset.sync'));
 const old=login(3,7,4,null,0),m=mob(8,4,9250);m.hp=10;
 old.write('field.punch',{id:m.id});
 assert.equal(old.last('field.bag').kills,1);assert.equal(old.last('field.bag').patch,undefined);
 assert(old.last('balance'));step(51);assert(!old.last('asset.sync'))
});
test('non-cash combat never needs a ledger entry: health and ammo reconcile once and visual hits remain immediate',t=>{
 const {login,step}=scene(t),a=login(1,4,4),b=login(2,4,2);
 step(2);a.clear();b.clear();
 for(let i=1;i<=2;i++){
   a.write('field.shot',{seq:i,gun:'pulse',rival:b.player.id,x:4,y:1.12,z:2});step(6)
 }
 assert.equal(a.read('field.hit').length,2);assert.equal(b.read('field.hurt').length,2);
 assert.equal(a.last('field.ammo').left,18);assert.equal(b.last('field.hurt').hp,48);
 assert(!a.last('field.bag')&&!b.last('field.bag'));
 step(35);assert(!a.last('asset.sync')&&!b.last('asset.sync'));
 step();
 for(const peer of [a,b])assert.equal(peer.last('asset.sync').changes.length,0);
 assert.deepEqual(a.last('asset.sync').field,{ammo:{pulse:18},ack:2});
 assert.deepEqual(b.last('asset.sync').field,{hp:48});
 step(51);
 assert.equal(a.read('asset.sync').length,1);assert.equal(b.read('asset.sync').length,1)
});

test('a same-window heal and exact ammo refill reconcile even with zero change from the preceding baseline',t=>{
 const {login,step,modules,clock}=scene(t),a=login(1,4,4),b=login(2,4,2);
 step(3);a.clear();b.clear();
 a.write('field.shot',{seq:1,gun:'pulse',rival:b.player.id,x:4,y:1.12,z:2});
 assert.equal(a.last('field.ammo').left,19);
 assert.equal(b.last('field.hurt').hp,64);
 b.write('field.buy',{order:0,gun:'aid'});
 assert.equal(b.last('field.bag').hp,80);assert.equal(b.last('field.bag').patch,1);
 modules.field.loot.set(734,{...spot(4),id:734,key:'pulse',qty:1,until:clock()+5000});
 a.write('field.take',{id:734});
 assert.equal(a.last('field.bag').ammo.pulse,20);assert.equal(a.last('field.bag').ack,1);
 step(49);assert(!a.last('asset.sync'));
 assert.equal(b.last('asset.sync').count,1);assert.equal(b.last('asset.sync').field,undefined)
});
