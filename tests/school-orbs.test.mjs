// Street capture and companion combat at the real Wenmiao polygon.
// No sockets, renderer, persistent saves or real accounts.
import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {room} from '../hosting/online/room.mjs';
import field from '../hosting/online/field.mjs';
import school,{onCampus} from '../hosting/online/school.mjs';
import orbs from '../hosting/online/orbs.mjs';
import motor from '../hosting/online/motor.mjs';
import zone from '../hosting/online/zone.mjs';
import {wildlife} from '../hosting/online/wildlife.mjs';

const site=(x,z,y=0)=>({x:-1644+Math.cos(.603)*x-Math.sin(.603)*z,
  z:-12325+Math.sin(.603)*x+Math.cos(.603)*z,y});
const outside=site(0,100),inside=site(0,96),safe=site(2,100);
const person={id:'walker',name:'街坊',key:'crowd:nwalker',color:0x28bf98,
  look:[4,0,0,5,0xf5b57e,0x36263c,0x18253c,0,'',0]};
const aim=(p,o)=>p.a=Math.atan2(o.x-p.x,p.z-o.z);

test('room clock and field routing block at 11:30, preserve the bag and release at 14:00',t=>{
 const start=1800000000000;let now=start;
 const store={enter:id=>({id,name:'街坊',avatar:1,cash:50,data:{},pos:{...outside,a:0}}),
   flush(){},clean(){},close(){},history:()=>[],loadWorld(){},saveWorld(){}};
 const r=room(store,{field,motor},{clock:()=>now});
 t.after(()=>r.close());
 const inbox=[],ws=Object.assign(new EventEmitter(),{readyState:1,bufferedAmount:0,
   send:s=>inbox.push(JSON.parse(s)),terminate(){this.close()},close(){this.readyState=3;this.emit('close')}});
 r.socket(ws);
 const write=m=>ws.emit('message',Buffer.from(JSON.stringify(m)),false);
 write({t:'join',ticket:'a',ver:1,zones:1,city:1,hits:1});
 write({t:'presence',playing:true});
 const p=ws.player,bag=p.data.field.orbs;
 const cast=(seq,body)=>{
   const before=inbox.length;
   write({t:'orbs.capture',seq,rev:bag.rev,...body});
   return inbox.slice(before)
 };
 const point={type:'miss',...inside};
 now=start+52020;assert.equal(cast(1,point).at(-1).result,'ground');
 now=start+52500;assert.equal(r.ctx.dayHour(),11.5);
 const patrol={...inside,kind:'pup',id:303,hp:88,until:now+60000};
 r.ctx.modules.field.creatures.set(patrol.id,patrol);aim(p,patrol);
 const saved=structuredClone(bag);
 for(const [i,body] of [{type:'enemy',id:303,...safe},{type:'person',person,...inside},point].entries()){
   const seq=2+i;
   assert.deepEqual(cast(seq,body),[{t:'orbs.result',seq,op:'capture',rev:saved.rev,result:'school'}])
 }
 assert.deepEqual(bag,saved);assert.equal(patrol.hp,88);
 Object.assign(p,inside);now=start+89999;
 assert.equal(cast(5,{type:'miss'}).at(-1).result,'school');
 now=start+90000;assert.equal(r.ctx.dayHour(),14);
 assert.equal(cast(6,{type:'miss'}).at(-1).result,'ground');
 assert.deepEqual([bag.count,bag.rev],[8,2])
});

function street(position=outside){
 let hour=12,now=1800000000000,seq=0,rolls=0,saves=0;
 const log=[],players=new Map(),creatures=new Map();
 const ctx={players,modules:{},clock:()=>now,dayHour:()=>hour,
   send:(p,m)=>log.push(structuredClone(m)),broadcast:m=>log.push(structuredClone(m)),
   notice:(_,text)=>log.push({t:'notice',text}),save(){saves++},
   teleport(p,x,y,z,a){Object.assign(p,{x,y,z,a});p.shift++}};
 const campus=ctx.school=school(ctx);
 const park=wildlife(ctx,{free:p=>p.started&&p.hp>0,creatures,kinds:{pup:[88,2,1.12]},
   street:{visible:()=>true,blocked:()=>false},damage(n,p,amount){n.hp-=amount},
   life:{shoot(){},protectedNow:()=>false,hurt(p,amount){p.hp-=amount}}});
 ctx.modules.field={...park,orbSync:ctx.save};
 const road=ctx.modules.zone=zone(ctx),cars=ctx.modules.motor=motor(ctx);
 const balls=ctx.modules.orbs=orbs(ctx,()=>{rolls++;return 0});
 const bag={count:10,slots:[],rev:0};
 const p={id:'local',slot:0,hp:100,shift:0,started:true,a:0,...position,data:{field:{ammo:{},orbs:bag}}};
 players.set(p.id,p);cars.join(p);balls.join(p);
 const {dens}=park.init(p);
 function capture(input){
   const msg={t:'orbs.capture',seq:++seq,rev:bag.rev,...input};
   balls.handle(p,msg);
   return log.findLast(m=>m.t==='orbs.result'&&m.seq===msg.seq)
 }
 function blocked(input){
   const first=log.length,prior=structuredClone(bag),saved=saves,count=rolls;
   const receipt=capture(input);
   assert.deepEqual(receipt,{t:'orbs.result',seq,op:'capture',rev:prior.rev,result:'school'});
   assert.deepEqual(log.slice(first),[receipt],'only the client shows the throttled notice');
   assert.deepEqual(bag,prior);assert.equal(rolls,count);assert.equal(saves,saved)
 }
 const mob=(at,id=73)=>{
   const n={id,...at,kind:'pup',hp:88,until:now+50000};
   creatures.set(id,n);return n
 };
 return {ctx,p,bag,campus,road,cars,park,dens,log,capture,blocked,mob,creatures,
   clock:ctx.clock,at:h=>hour=h,step:ms=>now+=ms}
}

test('unspent orbs at the gathering, including misses, a through-corner throw and a cancelled day',()=>{
 const w=street(inside);
 w.blocked({type:'miss'});w.blocked({type:'miss',...safe});
 w.blocked({type:'person',person,...safe});
 Object.assign(w.p,outside);w.blocked({type:'miss',...inside});
 w.blocked({type:'person',person,...inside});
 const from=site(127,64),to=site(127,81);
 for(const q of [from,to])assert.equal(onCampus(q.x,q.z),false);
 assert.ok(w.campus.hit(from,to));Object.assign(w.p,from);
 w.blocked({type:'person',person,...to});
 assert.equal(w.capture({type:'person',person,...site(127,63)}).result,'caught');
 assert.equal(w.bag.count,9);
 const absent=street(inside);
 absent.campus.observe({k:'a6915',end:absent.clock()+60000},inside,[0],absent.clock());
 assert.equal(absent.capture({type:'miss',...safe}).result,'ground');
 assert.equal(absent.bag.count,9)
});

test('a peer or a known pedestrian across the fence cannot be moved outside by a rounded hit report',()=>{
 const {ctx,p,blocked,at,capture}=street();
 const guest={id:'peer',hp:100,avatar:1,name:'同伴',...inside};
 ctx.players.set(guest.id,guest);
 const report={type:'person',person:{...person,echo:true},peer:guest.id,...site(0,99)};
 blocked(report);
 const road=ctx.modules.zone,get=road.get;
 road.get=id=>id==='nwalker'?[id,inside.x,inside.y,inside.z]:get(id);
 blocked({...report,person,peer:null});
 at(14);
 assert.equal(capture(report).result,'caught');
 assert.equal(p.data.field.orbs.slots[0].name,guest.name)
});

test('street and occupied-then-parked car addresses are authoritative, including offers from before opening',()=>{
 for(const live of [false,true]){
   const {p,cars,road,clock,at,capture,blocked}=street();
   const style=25,request={type:'vehicle',style,...safe};
   if(live){
     cars.handle(p,{t:'motor.claim',seq:1,style,...inside,a:0,hp:100});
     assert.ok(p.ride);request.motor=p.ride.id;
     cars.handle(p,{t:'motor.exit',seq:2,id:request.motor});
     assert.equal(p.ride,null);Object.assign(p,outside)
   }else{
     request.street='cp.school.25';
     assert.ok(road.park([request.street,inside.x,inside.y,inside.z,0,style,0x12ab34,81,44,0,0,0,0,0,0,0,0,1,0]))
   }
   at(11.499);const offer=cars.orbTarget(p,request,clock());assert.ok(offer);
   at(11.5);assert.equal(offer.take(),false);
   assert.equal(cars.orbTarget(p,request,clock()),null);blocked(request);
   at(14);assert.equal(capture(request).result,'caught')
 }
});

test('a patrol cannot be removed or damaged by a failed capture or an allied attack across campus',()=>{
 const {p,park,clock,step,at,blocked,mob,creatures,capture}=street();
 const target=mob(inside),message={type:'enemy',id:target.id,...safe};
 aim(p,target);at(11);const attempt=park.orbTarget(p,message,clock());assert.ok(attempt);
 at(12);attempt.fail();assert.equal(target.hp,88);blocked(message);
 assert.equal(park.orbTarget(p,message,clock()),null);assert.equal(creatures.get(target.id),target);
 const allyId=park.orbAlly(p,{group:'mob',kind:'moth'},outside,clock());
 const assist=seq=>park.action(p,{t:'field.wildAssist',type:'enemy',id:target.id,seq,allyId,
   ax:outside.x,ay:1.18,az:outside.z},clock());
 step(700);assist(1);assert.equal(target.hp,88);
 at(14);assist(2);assert.equal(target.hp,80);
 assert.equal(capture(message).result,'caught');assert.equal(creatures.has(target.id),false)
});

test('a pet inside the fence cannot strike a target and owner who are both outside',()=>{
 const {p,park,clock,step,at,mob}=street(),target=mob(safe);
 const allyId=park.orbAlly(p,{group:'mob',kind:'moth'},inside,clock());
 const assist=seq=>park.action(p,{t:'field.wildAssist',type:'enemy',id:target.id,seq,allyId,
   ax:inside.x,ay:1.18,az:inside.z},clock());
 step(700);assist(1);assert.equal(target.hp,88);
 at(14);assist(2);assert.equal(target.hp,80)
});

// All current dens are outside Wenmiao. Move the polygon's origin around
// an actual den to exercise the same rays and attack timer deterministically.
function den(edge=96){
 const w=street({x:542,y:0,z:-1445});
 const bee=w.dens.find(row=>row[1]===542&&row[2]===-1448)[3];
 const local=p=>site(p.x-542,p.z+1448+edge,p.y);
 w.ctx.school={inside:p=>w.campus.inside(local(p)),hit:(p,q)=>w.campus.hit(local(p),local(q))};
 const shot=(direct=true,dz=0)=>w.park.shot(w.p,{wild:[bee],mainWild:direct?bee:null,
   x:542,y:1.8,z:-1448+dz},'shell',5,4,w.clock());
 const row=()=>w.log.findLast(m=>m.t==='field.wild'&&m.a[0]===bee)?.a;
 return {...w,bee,shot,row}
}

test('wild shots, punches, ally requests, capture and a pending retaliation stop without another notice',()=>{
 const {p,bee,clock,step,at,park,blocked,shot,row,log}=den();
 blocked({type:'wild',id:bee});shot();shot(false,3);
 park.punch(p,{mainWild:bee,seq:1},clock());
 const allyId=park.orbAlly(p,{group:'mob',kind:'moth'},p,clock());
 step(700);park.action(p,{t:'field.wildAssist',type:'wild',id:bee,allyId,seq:2,ax:p.x,ay:1.18,az:p.z},clock());
 assert.equal(row(),undefined);assert.equal(log.some(m=>m.t==='notice'),false);
 at(11);shot();assert.equal(row()[5],36);
 step(400);park.tick(clock(),[p]);const swing=row()[8];assert.ok(swing);
 step(560);at(11.5);
 park.action(p,{t:'field.wildReply',id:bee,swing},clock());
 assert.equal(p.hp,100);assert.equal(log.some(m=>m.strike),false);
 at(14);step(2300);park.tick(clock(),[p]);const next=row()[8];assert.ok(next>swing);
 step(560);park.action(p,{t:'field.wildReply',id:bee,swing:next},clock());
 assert.equal(p.hp,93)
});

test('a blast from inside cannot splash a wild target outside even if the shooter has a clear line',()=>{
 const {shot,row}=den(98.3);
 shot(false,-1);assert.equal(row(),undefined);
 shot(false,1);assert.equal(row()[5],38)
});
