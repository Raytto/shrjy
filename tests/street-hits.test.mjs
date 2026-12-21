// Real room/socket routing with an in-memory account and a private clock.
// Only fixture positions, lease ownership and the first monster are seeded.
import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {readFileSync} from 'node:fs';
import {room} from '../hosting/online/room.mjs';
import zone from '../hosting/online/zone.mjs';
import field from '../hosting/online/field.mjs';
import motor from '../hosting/online/motor.mjs';

const spot=(x,z=4)=>({x,z,y:0,a:0});

import {runInNewContext} from 'node:vm';
import RaceWard from '../hosting/online/race-ward.mjs';
import {reporting} from './city-motion.mjs';
const client=readFileSync(new URL('../src/online/contacts.js',import.meta.url),'utf8');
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
 function login(id,x=0,z=4,hits=1,city=1){
   where.set(id,[x,z]);
   const w=new Tab(r).write('join',{ver:1,zones:1,city,hits,ticket:id});
   w.write('presence',{playing:true,input:true});
   assert.equal(w.player.id,id);
   assert.equal(!!w.last('welcome').city,!!city);assert.equal(w.player.meshCity,!!city);
   w.player.nextSpawn=Infinity;w.player.invuln=0;
   w.seq=w.last('motor.start').seq;
   return w
 }
 function step(n=1){while(n-->0){time+=100;r.tick()}}
 return {clock,r,modules,step,login}
}
function actors(t,{greeting=1,meshOn=true,melee=false}={}){
 const scene0=scene(t),{clock,login,step}=scene0;
 const a=login(1,4),b=login(2,melee?6:4,melee?4:-1,greeting);
 const cast=[],votes=[],traces=[];
 function node(h,q){
   const peer={id:q.player.id,slot:q.player.slot,x:q.player.x,y:q.player.y,z:q.player.z,a:q.player.a,
    hp:80,hits:q.player.nodeHits?1:0,warp:q.player.shift};
   const send=v=>{h.write(v.t,v);return true};
   const env=reporting(clock,send,(slot,d)=>{
     if(d[0]===5)cast.push(d);
     return true
   });
   Object.assign(env.player,spot(h.player.x,h.player.z));
   Object.assign(env,{me:{...env.player,hp:80,slot:h.player.slot},nodeHits:h.player.nodeHits,shift:h.player.shift,
     send:v=>{if(v.t==='field.decision'){votes.push(v);return true}return send(v)},
     bySlot:new Map([[peer.slot,peer]]),RaceWard,RaceProtection:{line:()=>false},obAt:()=>false,
     arsenal:{pulse:1,shell:1},max:Math.max,MotorNet:{}});
   env.mesh.active=meshOn;env.peers.set(peer.id,peer);env.FieldNet.receive=v=>traces.push(v);
   const c=runInNewContext(client+';contacts',env);
   env.position();return {env,c,peer}
 }
 const A=node(a,b),B=node(b,a);
 for(let i=0;i<10;i++){
   step();if(melee)A.env.player.a=Math.PI/2;else B.env.player.x+=.3;
   A.env.position();B.env.position()
 }
 Object.assign(A.peer,B.env.player,{lastN:B.env.movement});
 const strike=(coords={})=>{
   const {x,z}=B.env.player;
   const m={t:melee?'field.punch':'field.shot',gun:'pulse',seq:1,rival:b.player.id,x,y:1.12,z,...coords};
   A.env.actionPoint(m.t);A.c.cast(m);return m
 };
 const decide=()=>{const m=cast.at(-1);B.c.review(a.player.slot,m);return votes.at(-1)};
 const review=()=>{const q=b.last('field.review');assert(q);B.c.review(q.slot,q.d,true);return votes.at(-1)};
 return {...scene0,a,b,A,B,cast,votes,traces,strike,decide,review}
}
test('a peer has moved three metres since the room checkpoint. Either delivery order confirms once, no extra positions',t=>{
 for(const early of [true,false]){
   const {a,b,B,decide,strike,traces}=actors(t);
   assert.equal(b.player.x,4);assert.ok(Math.abs(B.env.player.x-7)<.01);
   const m=strike();
   if(!early)a.write(m.t,m);
   const v=decide();assert.equal(v.v[9],1000);
   b.write(v.t,v);if(early)a.write(m.t,m);
   b.write(v.t,v);a.write(m.t,m);
   assert.equal(b.player.hp,64);assert.equal(a.read('field.hit').length,1);
   assert.equal(a.last('field.ammo').left,19);
   assert.equal(b.player.x,4);
   assert.equal(traces.length,1);assert.equal(b.read('field.trace').length,0);assert.equal(b.read('field.review').length,0)
 }
});
test('a 90 degree turn and a punch use the rendering node facing',t=>{
 const {a,b,strike,decide}=actors(t,{melee:true});
 const m=strike();a.write(m.t,m);const v=decide();b.write(v.t,v);
 assert.equal(b.player.hp,67);assert.ok(Math.abs(a.player.a-Math.PI/2)<.001)
});
test('an absent RTC path or a dropped datagram requests the same calculation on the target, never a server hit',t=>{
 for(const meshOn of [true,false]){
   const {a,b,strike,review,step}=actors(t,{meshOn});
   const m=strike();a.write(m.t,m);
   assert.equal(b.read('field.review').length,meshOn?0:1);
   step(3);assert.equal(b.player.hp,80);
   const v=review();b.write(v.t,v);step(10);assert.equal(b.player.hp,64);
   assert.equal(b.read('field.review').length,1)
 }
});
test('clamped permissions, life epoch, expiry, a lost shot and negative answers never issue damage',t=>{
 for(const variant of ['outside','warp','late','invalid','shooter','shield','occluded','fakeId']){
   const {a,b,strike,decide,step,r}=actors(t);
   const m=strike(variant==='outside'?{x:12}:{});a.write(m.t,m);
   const v=decide();assert(v);
   if(variant==='warp')r.ctx.teleport(b.player,4,0,4,0);
   if(variant==='late')step(10);
   if(variant==='invalid')v.v[9]=1001;
   if(variant==='shield')b.player.invuln=Number.MAX_SAFE_INTEGER;
   if(variant==='fakeId')v.v[1]++;
   if(variant==='occluded')v.v[9]=0;
   (variant==='shooter'?a:b).write(v.t,v);
   assert.equal(b.player.hp,80,variant);
   assert.equal(a.read('field.hit').length,0)
 }
});
test('ordinary fire avoids the world scan and only visible monster IDs receive one hit each',t=>{
 const {login,step,modules}=scene(t),a=login(1,4);
 const mobs=modules.field.creatures;
 for(const [id,x] of [[9901,4],[9902,5000]])mobs.set(id,{id,kind:'web',...spot(x,-1),hp:55,hit:0,until:Infinity,stop:Infinity});
 step(3);assert(a.last('field.s').units.some(r=>r[0]===9901));
 const saved=mobs.values;mobs.values=()=>{throw Error('room scanned all monsters')};
 try{
   const m={seq:1,stroke:1,gun:'pulse',x:4,y:1,z:-1,hit:9901,splash:[9901,9902]};
   a.write('field.shot',m);a.write('field.shot',m);
   assert.equal(a.read('field.hit').length,1);
   assert(mobs.get(9901).hp<55);assert.equal(mobs.get(9902).hp,55);
   a.write('field.punch',{id:9902});assert.equal(mobs.get(9902).hp,55)
 }finally{mobs.values=saved}
});
test('a peer confirms blast falloff, on either channel, with no damage outside or behind cover',t=>{
 for(const path of ['direct','retry','blocked','edge','distant']){
   const {a,b,A,B,step,strike,decide,review,cast,votes}=actors(t);
   a.player.data.field.ammo.shell=4;
   const gap=path==='edge'?5:2.5;
   if(path==='blocked')B.env.obAt=()=>true;
   if(path==='distant')A.peer.x=238;
   const m=strike({gun:'shell',rival:null,z:B.env.player.z-gap});
   a.write(m.t,m);
   if(path==='edge'||path==='distant'){
     assert.equal(m.contacts,undefined);
     assert.equal(cast.length,path==='edge'?1:0);
     if(cast.length)decide();
     assert.equal(votes.length,0);step(3);assert.equal(b.read('field.review').length,0);
     assert.equal(b.player.hp,80);continue
   }
   const v=decide();
   assert.equal(v.v[7],2);assert.equal(v.v[9],path==='blocked'?0:385);
   if(path==='retry'){
     step(3);assert.deepEqual(review(),v);
     assert.equal(b.read('field.review').length,1)
   }
   b.write(v.t,v);b.write(v.t,v);step(12);
   assert.equal(b.player.hp,path==='blocked'?80:60);
   assert.equal(a.read('field.hit').length,path==='blocked'?0:1);
   assert.equal(a.last('field.ammo').left,3)
 }
});
test('an older opponent continues to use the previous contact path on mixed streets',t=>{
 const {a,b,strike}=actors(t,{greeting:0,melee:true});
 const m=strike();a.write(m.t,m);assert.equal(b.player.hp,67);assert.equal(b.read('field.review').length,0)
});
