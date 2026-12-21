// Real campus outline, weapon accounting and room handlers. All sockets,
// accounts and clocks stay in memory.
import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {room} from '../hosting/online/room.mjs';
import field from '../hosting/online/field.mjs';
import school from '../hosting/online/school.mjs';
import {patrol} from '../hosting/online/patrol.mjs';
import {streetHits} from '../hosting/online/street-hits.mjs';
import {vitals} from '../hosting/online/vitals.mjs';
import {worldBoss} from '../hosting/online/world-boss.mjs';

const start=1800000000000;
const local=(u,v)=>({x:-1644+Math.cos(.603)*u-Math.sin(.603)*v,
 z:-12325+Math.sin(.603)*u+Math.cos(.603)*v,y:0});
// A and B are outside the southeast corner, but AB enters the campus.
// C is also outside and can reach both of them without entering it.
const A=local(111,98.1),B=local(112.6,97.3),C=local(112.7,98.5),D=local(111,97);
const street={visible:()=>true,blocked:()=>false,move(){}};
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const kinds={web:[60,3,2],ram:[80,3,3],moth:[50,4,2]};
const free=p=>p.started&&p.hp>0&&!p.activity;
function fixture(nodeHits=true){
 const events=[],creatures=new Map(),players=new Map();
 const ctx={clock:()=>start,dayHour:()=>12,players,modules:{},save(){},broadcast(){},
   send:(p,m)=>events.push([p,m]),notice:()=>assert.fail('silent protection expected')};
 ctx.school=school(ctx);
 const life=vitals(ctx,{field:p=>p.data,street,free});
 function add(slot,pos){
   const actor={id:slot+1,slot,started:true,nodeHits,ws:{},shift:1,a:0,data:{},...pos};
   players.set(actor.id,actor);life.prepare(actor);return actor
 }
 const p=add(0,C),q=add(1,B);
 ctx.modules.zone={authority:()=>({epoch:1,owner:p})};
 ctx.modules.field={huntTarget:()=>true};
 return {p,q,events,ctx,life,creatures}
}
test('real corner and same-vehicle occupants are protected only during an intact event',()=>{
 const {ctx,q,life}=fixture(),guard=ctx.school;
 for(const x of [A,B,C])assert.equal(guard.inside(x),false);
 assert(guard.inside(D));assert(guard.hit(A,B));assert(guard.hit(B,A));
 assert.equal(guard.hit(C,A),null);assert.equal(guard.hit(C,B),null);
 ctx.modules.motor={rideInside:(p,here)=>here(p.ride.car)};
 q.ride={car:D};
 assert(life.protectedNow(q,start));
 ctx.dayHour=()=>14;
 assert(!life.protectedNow(q,start));
 ctx.dayHour=()=>12;
 guard.observe({k:'a6901',end:start+1000},null,[],start);
 assert(!life.protectedNow(q,start))
});
test('a vehicle entering campus between the shot and receipt protects either occupant',()=>{
 for(const who of ['p','q']){
   const game=fixture(),{ctx,p,q,life}=game;
   ctx.modules.motor={rideInside:(actor,here)=>here(actor.ride.car)};
   const ride=game[who].ride={id:9,car:D};
   life.accept(p,q,'shell',.5,start,C,C);
   assert.equal(q.hp,80);
   ride.car=C;
   life.accept(p,q,'shell',.5,start+1,C,C);
   assert.equal(q.hp,54)
 }
});
test('patrol checks the live contact before spending a swing, also on a previously granted lease',()=>{
 for(const node of [true,false])for(const [from,to] of [[A,B],[C,D],[D,C]]){
   const {p,q,events,ctx,life,creatures}=fixture(node);
   const n={id:1,kind:'web',...from,huntEpoch:1,huntLo:2,huntHi:0,swing:0,at:start};
   creatures.set(n.id,n);Object.assign(q,to);
   const api=patrol(ctx,{city:true,kinds,creatures,life,street,free});
   const move=seq=>api.update(p,{seq,list:[[n.id,1,n.x,n.y,n.z,0,q.slot]]},start+seq);
   move(1);
   assert.equal(q.hp,80);assert(!q.mobGrace);assert.equal(n.swing,0);assert.equal(events.length,0);
   ctx.dayHour=()=>14;
   move(2);move(3);
   assert.equal(q.hp,66);assert.equal(events.length,1);assert.equal(n.swing,start+1702)
 }
});
test('both monster protocols block splash and stun across either leg, but allow a nearby street hit',()=>{
 for(const node of [true,false])for(const [from,impact] of [[C,A],[A,C],[C,C]]){
   const {p,ctx,life,creatures}=fixture(node),n={id:7,kind:'web',...B};
   Object.assign(p,from);creatures.set(n.id,n);
   const damage=[],hits=streetHits(ctx,{free,creatures,life,kinds,distance,street,
     views:new Map([[p,{ids:new Set([n.id])}]]),damage:(n,p,v)=>damage.push(v),camps:{scale:()=>1}});
   const m={...impact,splash:[n.id,n.id]};
   assert(!ctx.school.hit(p,m));
   const attack=node?hits.monsters:hits.legacy;
   attack(p,m,'glaze',100,3.8,start);
   if(from===C&&impact===C){
     assert.deepEqual(damage,[58]);assert.equal(n.stop,start+700)
   }else{
     assert.deepEqual(damage,[]);assert(!n.stop);
     ctx.dayHour=()=>14;attack(p,m,'glaze',100,3.8,start+1);
     assert.deepEqual(damage,[58]);assert.equal(n.stop,start+701)
   }
 }
});
test('legacy rewind cannot put a historical contact on the clear side of the fence',()=>{
 const {p,q,ctx,life}=fixture(false);
 q.trail=[{...A,at:start-20,shift:q.shift}];
 const shot={...A,rival:q.id};
 assert.deepEqual(life.rivals(p,shot,'shell',5,start),[]);
 ctx.dayHour=()=>14;
 assert.deepEqual(life.rivals(p,shot,'shell',5,start),[{other:q,n:52}])
});

class Guest extends EventEmitter{
 constructor(r,id,spot){
   super();this.readyState=1;this.bufferedAmount=0;this.events=[];
   r.socket(this);
   this.write({t:'join',ver:1,city:1,zones:1,hits:1,ticket:id});
   this.write({t:'presence',playing:true,input:true});
   assert(this.player.nodeHits);
   Object.assign(this.player,spot,{invuln:0,nextSpawn:Infinity})
 }
 send(s){this.events.push(JSON.parse(s))}
 write(m){this.emit('message',Buffer.from(JSON.stringify(m)),false)}
 last(t){return this.events.findLast(m=>m.t===t)}
 ping(){this.emit('pong')}
 close(){if(this.readyState===3)return;this.readyState=3;this.emit('close')}
 terminate(){this.close()}
}
function duel(t,from,to,impact,initial=52500){
 let now=start;
 const accounts={enter:id=>({id,name:'游客'+id,cash:0,avatar:0,data:{}}),history:()=>[],clean(){},flush(){},close(){}};
 const r=room(accounts,{field},{clock:()=>now});t.after(()=>r.close());
 const a=new Guest(r,1,from),b=new Guest(r,2,to),p=a.player,q=b.player;
 now+=initial;
 assert.equal(r.ctx.dayHour(),8+initial/15000);
 p.data.field.ammo.shell=1;
 const shot={t:'field.shot',gun:'shell',stroke:1,seq:1,...impact,contacts:[[q.id,q.shift,2,0]]};
 const receipt={t:'field.decision',v:[p.id,1,'shell',impact.x,impact.y,impact.z,p.shift,2,q.shift,500]};
 const fire=()=>{a.write(shot);assert.equal(a.last('field.ammo').left,0);assert.equal(p.absorbed,false)};
 const ack=()=>b.write(receipt);
 return {a,b,p,q,ctx:r.ctx,fire,ack,step:ms=>{now+=ms}}
}
test('the same shot before and after protection still costs one round and hurts once',t=>{
 for(const time of [52490,90000]){
   const {q,fire,ack}=duel(t,C,B,A,time);
   fire();ack();ack();assert.equal(q.hp,54)
 }
});
test('campus attack protection leaves a fall and its normal armour accounting alone',t=>{
 const {ctx,q,b}=duel(t,C,D,A);
 assert(ctx.school.inside(q));
 q.data.field.armor=3;
 ctx.modules.field.estateFall(q,7,ctx.clock());
 assert.equal(q.hp,73);assert.equal(q.data.field.armor,0);
 assert.equal(b.last('field.hurt').armorLoss,3)
});
test('a confirmed node blast cannot cross the fence in either delivery order',t=>{
 for(const early of [false,true])for(const [from,impact] of [[C,A],[A,C],[C,C]]){
   const {a,b,p,q,fire,ack}=duel(t,from,B,impact);
   if(early)ack();
   fire();ack();ack();
   const allowed=from===C&&impact===C;
   assert.equal(q.hp,allowed?54:80);
   assert.equal(!!a.last('field.hit'),allowed);assert.equal(!!b.last('field.hurt'),allowed);
   assert.equal(p.impactId||0,allowed?1:0)
 }
});
test('the receipt rechecks the original muzzle and impact after movement or the bell',t=>{
 for(const [from,to,impact,before] of [[C,B,A,52490],[C,C,A,52500],[A,C,C,52500],[A,C,B,52490]]){
   const {b,p,q,fire,ack,step}=duel(t,from,to,impact,before);
   fire();assert(b.last('field.review'));
   Object.assign(p,C);Object.assign(q,impact===B?C:B);
   step(20);ack();assert.equal(q.hp,80);assert(!b.last('field.hurt'))
 }
});
test('an unprotected late receipt cannot revive a blast already blocked at release',t=>{
 const {b,q,fire,ack,step}=duel(t,C,B,A,89990);
 fire();step(20);ack();
 assert.equal(q.hp,80);assert(!b.last('field.review'))
});

// Camps currently sit far from the campus. Translate a fixture's guard
// around a real camp without changing the shared catalog or its spells.
function encounter(node,origin=C,index=0){
 const base=fixture(node),{ctx,creatures,events,life}=base;
 let id=0;
 const api=worldBoss(ctx,{kinds,creatures,life,street,serial:()=>++id});
 const s=api.catalog[index],dx=s.x-origin.x,dz=s.z-origin.z,guard=ctx.school;
 const here=p=>({x:p.x+dx,z:p.z+dz,y:p.y});
 const there=p=>({x:p.x-dx,z:p.z-dz,y:p.y});
 ctx.school={inside:p=>guard.inside(there(p)),hit:(a,b)=>guard.hit(there(a),there(b))};
 function arm(a,b){
   Object.assign(base.p,here(a));Object.assign(base.q,here(b??B));
   const active=b?[base.p,base.q]:[base.p];
   api.tick(active,start);
   const n=[...creatures.values()].find(n=>n.role&&n.camp===index);
   assert(n);
   for(const m of creatures.values())if(m!==n)m.swing=Infinity;
   api.tick(active,start+1050);
   return n
 }
 const blast=p=>events.findLast(([who,e])=>who===p&&e.t==='field.blast')?.[1];
 return {...base,api,arm,here,blast}
}
test('a boss cannot begin a wind-up across the corner, including an elite volley',()=>{
 for(const camp of [0,4]){
   const {arm}=encounter(true,A,camp),n=arm(B);
   assert(!n.cast)
 }
});
test('a legal boss cast hits its street target but cannot splash through the corner',()=>{
 for(const node of [true,false]){
   const {api,p,q,arm,blast}=encounter(node);
   const {cast}=arm(A);assert(cast);
   api.tick([p,q],cast.at);
   if(node){
     assert(!blast(q)?.event);assert(blast(p).event);
     api.ack(p,{event:blast(p).event,hit:1},cast.at+10)
   }
   assert.equal(p.hp,68);assert.equal(q.hp,80);assert(!q.mobGrace)
 }
});
test('the opening bell cancels blocked marks, preserving other marks of the same volley',()=>{
 for(const camp of [0,4]){
   const {api,ctx,p,q,arm,blast,here}=encounter(true,A,camp);
   ctx.dayHour=()=>11;
   const {cast}=arm(B,camp?C:null);assert(cast);
   ctx.dayHour=()=>12;
   api.tick([p,q],cast.at);
   assert(!blast(p)?.event);
   if(camp){
     const c=here(C);
     assert.deepEqual(blast(q).aims,[[c.x,c.z]]);
     api.ack(q,{event:blast(q).event,hit:1},cast.at+5);assert.equal(q.hp,53)
   }else assert(!blast(q)?.event)
 }
});
test('overlapping elite marks on opposite sides still hit each exposed target once',()=>{
 const {api,ctx,p,q,arm,blast}=encounter(true,C,4);
 const {cast}=arm(A,B);
 assert.equal(cast.aims.length,2);assert(ctx.school.hit(p,q));
 api.tick([p,q],cast.at);
 for(const a of [p,q]){
   const {event}=blast(a);assert(event);
   api.ack(a,{event,hit:1},cast.at+10);api.ack(a,{event,hit:1},cast.at+20);
   assert.equal(a.hp,53)
 }
});
test('a lateral moth strike cannot carry a contact through the campus along its line',()=>{
 for(const node of [true,false]){
   const {api,ctx,p,q,arm,blast,here}=encounter(node,local(111.8,99.7),1);
   const boss=arm(A),{cast}=boss;
   Object.assign(q,here(C));
   assert(cast.line);assert(!ctx.school.hit(p,q));assert(!ctx.school.hit(boss,q));
   api.tick([p,q],cast.at);
   if(node){assert(blast(p).event);assert(!blast(q)?.event)}
   else assert.equal(p.hp,65);
   assert.equal(q.hp,80);assert(!q.mobGrace)
 }
});
test('the boss receipt rechecks frozen source and blast against live protection before granting grace',()=>{
 for(const [origin,target] of [[A,C],[C,A]]){
   const {api,ctx,p,q,arm,blast,here}=encounter(true,origin);
   ctx.dayHour=()=>11;
   const boss=arm(target),{cast}=boss;
   api.tick([p,q],cast.at);
   const {event}=blast(q);assert(event);
   Object.assign(boss,here(C));ctx.dayHour=()=>12;
   api.ack(q,{event,hit:1},cast.at+10);
   assert.equal(q.hp,80);assert(!q.mobGrace);
   ctx.dayHour=()=>14;api.ack(q,{event,hit:1},cast.at+20);assert.equal(q.hp,80)
 }
});
