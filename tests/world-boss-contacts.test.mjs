// Real room handlers, boss casts, local collision ray and per-receiver
// settlement. In-memory accounts and sockets keep this independent of SMS.
import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {room} from '../hosting/online/room.mjs';
import field from '../hosting/online/field.mjs';
const source=file=>readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
const script=source('destruction/raycast')+'\n'+source('online/world-boss')+'\nBossView';
const start=1800000000000;
function V(x,y,z){
 return {x,y,z,clone(){return V(this.x,this.y,this.z)},
   sub(v){return this.addScaledVector(v,-1)},length(){return Math.hypot(this.x,this.y,this.z)},
   normalize(){const len=this.length()||1;this.x/=len;this.y/=len;this.z/=len;return this},
   addScaledVector(v,k){this.x+=v.x*k;this.y+=v.y*k;this.z+=v.z*k;return this}}
}
function browser(origin={},options={}){
 const sent=[],player={x:0,y:0,z:0,...origin};
 const Online={nodeHits:true,arena:false,me:{hp:80},connected:true,serverNow:start,...options,
   send(m){sent.push(JSON.parse(JSON.stringify(m)));return true}};
 const grid=new Map(),empty={ray(){}},walls={inside:()=>false,line:()=>false};
 const env={...Object.fromEntries(['PI','abs','floor','min','max','hypot','ceil'].map(k=>[k,Math[k]])),
   M:()=>({}),V,mix:(a,b,t)=>a+(b-a)*t,clamp:(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),
   obAt:()=>false,Online,player,grid,cellID:(x,z)=>x*8192+z,rayEpoch:0,cascades:[],
   RaceProtection:walls,CDTerrain:empty,CDRoads:empty,Longquan:empty,Peak:empty};
 const view=runInNewContext(script,env);
 const blast=m=>view.blast(undefined,m);
 function pose(t,x,z=0){Online.serverNow=t;player.x=x;player.z=z;view.animate({cast:{until:t+20}},.016,0)}
 return {sent,player,Online,env,walls,blast,pose,view}
}
function footprint(overrides){
 return {t:'field.blast',at:start,unit:8,event:1,x:0,y:0,z:0,r:2,origin:[-10,0,0],...overrides}
}
class Client extends EventEmitter{
 constructor(r){super();this.readyState=1;this.bufferedAmount=0;this.events=[];r.socket(this)}
 send(s){this.events.push(JSON.parse(s))}
 write(m){this.emit('message',Buffer.from(JSON.stringify(m)),false);return this}
 last(type){return this.events.findLast(m=>m.t===type)}
 ping(){this.emit('pong')}
 close(){if(this.readyState!==3){this.readyState=3;this.emit('close')}}
 terminate(){this.close()}
}
function rig(t){
 let now=start;
 const accounts={enter:id=>({id,cash:0,name:'游客'+id,avatar:0,data:{}}),
   clean(){},flush(){},close(){},history:()=>[]};
 const r=room(accounts,{field},{clock:()=>now});
 t.after(()=>r.close());
 function join(id,hits=1,resume){
   const w=new Client(r).write({t:'join',ver:1,city:1,zones:1,hits,...(resume?{resume}:{ticket:id})});
   w.write({t:'presence',playing:true,input:true});
   assert.equal(w.last('welcome').hits,hits||undefined);
   w.player.invuln=0;w.player.nextSpawn=Infinity;
   return w
 }
 const game=r.ctx.modules.field;
 const near=(w,site,d=2)=>{
   const len=Math.hypot(site.a-site.x,site.b-site.z);
   assert(r.ctx.teleport(w.player,site.x+d*(site.a-site.x)/len,.09,site.z+d*(site.b-site.z)/len))
 };
 const step=(ms=100)=>{now+=ms;r.tick()};
 const find=s=>[...game.creatures.values()].filter(n=>n.camp===s.id);
 function engage(who,index=0){
   const site=who[0].last('field.init').bounties[index];
   for(const w of who)near(w,site);
   step();
   const units=find(site),boss=units.find(n=>n.role);
   assert(boss);
   for(const n of units)if(!n.role)n.swing=Infinity;
   step(1050);
   assert(boss.cast);
   return {site,boss,units,cast:boss.cast}
 }
 return {r,join,engage,step,near,now:()=>now}
}

test('circle, capsule, point segment, overlapping volleys and elevation have inclusive boundaries',()=>{
 for(const [x,y,z,shape,expected] of [
   [2,0,0,{},1],[2.001,0,0,{},0],[0,3.6,0,{},1],[0,3.601,0,{},0],
   [7,0,2,{line:[-8,0,8,0]},1],[7,0,2.001,{line:[-8,0,8,0]},0],
   [10,0,0,{line:[-8,0,8,0]},1],[10.001,0,0,{line:[-8,0,8,0]},0],
   [3,0,0,{line:[1,0,1,0]},1],[1,0,0,{aims:[[0,0],[2,0],[3,0]]},1],
   [0,0,0,{aims:[[3,0],[5,0]]},0]
 ]){
   const b=browser({x,y,z});b.blast(footprint(shape));
   assert.deepEqual(b.sent,[{t:'field.blastAck',event:1,hit:expected}])
 }
});
test('walls, protected courses and stale positions are evaluated on the receiving side',()=>{
 const b=browser();
 const wall={type:'wall',solid:true,x:-5,y:1,z:0,w:.2,h:3,d:4};
 b.env.grid.set(b.env.cellID(-2,0),[wall]);
 b.blast(footprint());wall.dead=true;
 b.blast(footprint({event:2}));b.walls.line=()=>true;b.blast(footprint({event:3}));
 b.walls.line=()=>false;b.env.obAt=()=>true;b.blast(footprint({event:4}));
 assert.deepEqual(b.sent.map(v=>v.hit),[0,1,0,0]);
 const q=browser();
 q.pose(start,0);q.pose(start+100,1.5);q.pose(start+200,3);
 q.blast(footprint({at:start+125}));q.blast(footprint({event:2,at:start+150}));
 assert.deepEqual(q.sent.map(v=>v.hit),[1,0]);
 const f=browser();
 f.pose(start,3);f.pose(start+100,2.5);f.pose(start+200,0);
 f.blast(footprint({at:start+75}));
 assert.equal(f.sent[0].hit,0)
});
test('cached decisions retry once without rechecking a dodge, and never leak across sessions or modes',()=>{
 const b=browser(),m=footprint(),again={event:m.event,unit:m.unit,retry:1};
 b.blast(m);b.player.x=7;b.blast(m);b.blast(again);b.blast(again);
 assert.deepEqual(b.sent.map(v=>v.hit),[1,1]);
 b.Online.me={hp:80};b.blast(again);assert.equal(b.sent.length,2);
 b.blast(m);assert.equal(b.sent.at(-1).hit,0);
 for(const config of [{arena:true},{nodeHits:false},{connected:false}]){
   const c=browser({},config);c.blast(footprint());assert.equal(c.sent.length,0)
 }
});
test('new and legacy sockets share wind-up and impact for all six bosses and all three city roamers',t=>{
 for(const [index,damage,wind] of [[0,12,900],[1,15,1050],[2,18,1140],[3,20,1280],[4,27,1570],[5,32,1470],[6,12,520],[7,12,520],[8,12,520]]){
   const {join,engage,step}=rig(t),a=join(1),b=join(2,0);
   const {cast,boss}=engage([a,b],index);
   assert.equal(cast.wind,wind);assert.equal(cast.damage,damage);
   step(wind-100);assert(!a.last('field.blast'));assert(!b.last('field.blast'));
   step();
   const offer=a.last('field.blast'),legacy=b.last('field.blast');
   assert(offer?.event);assert.equal(offer.unit,boss.id);assert.equal(legacy.event,undefined);
   assert.equal(b.player.hp,80-damage);assert.equal(a.player.hp,80);
   const local=browser({x:a.player.x,y:a.player.y,z:a.player.z},{serverNow:offer.at});
   local.blast(offer);
   const reply=local.sent[0];
   assert.equal(reply.hit,1);a.write({...reply,damage:99999,slot:b.player.slot});a.write(reply);
   assert.equal(a.player.hp,80-damage);assert.equal(b.player.hp,80-damage);
   assert.equal(a.player.mobGrace,b.player.mobGrace);
   assert.equal(a.events.filter(m=>m.t==='field.hurt').length,1)
 }
});

test('a fresh local dodge beats the room checkpoint and a stale checkpoint cannot cancel a local hit',t=>{
 const {join,engage,step}=rig(t),a=join(1),b=join(2);
 const {cast}=engage([a,b],5);
 b.player.x+=11; // stale coarse checkpoint; do not change the warp generation
 step(cast.wind);
 const offer=a.last('field.blast'),other=b.last('field.blast');
 assert.notEqual(offer.event,other.event);
 const d=browser({x:cast.x+12,z:cast.z},{serverNow:offer.at}),v=browser({x:cast.x,z:cast.z},{serverNow:other.at});
 d.blast(offer);v.blast(other);
 a.write(v.sent[0]);b.write(d.sent[0]); // cannot spend the other player's event
 assert.equal(a.player.hp,80);assert.equal(b.player.hp,80);
 a.write(d.sent[0]);a.write({...d.sent[0],hit:1});
 b.write(v.sent[0]);
 assert.equal(a.player.hp,80);assert.equal(b.player.hp,48)
});
test('one reliable retry reuses the first decision, and expiry never falls back to an old coordinate',t=>{
 for(const answer of [false,true]){
   const {join,engage,step}=rig(t),a=join(1);
   const {cast}=engage([a]);step(cast.wind);
   const m=a.last('field.blast'),d=browser({x:cast.x,z:cast.z},{serverNow:m.at});
   d.blast(m);d.player.x+=10;
   const blasts=()=>a.events.filter(e=>e.t==='field.blast');
   step(300);assert.equal(blasts().length,1);
   step(120);assert.equal(blasts().length,2);
   const retry=a.last('field.blast');
   assert.equal(retry.event,m.event);assert.equal(retry.retry,1);
   d.blast(retry);assert.deepEqual(d.sent,[d.sent[0],d.sent[0]]);
   if(answer)a.write(d.sent[1]);
   step(430);step(350);
   assert.equal(blasts().length,2);
   a.write(d.sent[0]);assert.equal(a.player.hp,answer?68:80)
 }
});
test('claims are discarded on reconnect, teleport, changed mode, riding, death or protection',t=>{
 for(const cause of ['resume','warp','activity','riding','hidden','transit','death','shield','mobGrace','legacy']){
   const {join,engage,step,near,now}=rig(t);
   let a=join(1);
   const {site,cast}=engage([a]);step(cast.wind);
   const {event}=a.last('field.blast'),p=a.player;
   if(cause==='resume'){
     const resume=p.resume;a.close();a=join(1,1,resume);assert.equal(a.player,p)
   }
   if(cause==='warp')near(a,site,2);
   if(cause==='legacy')p.nodeHits=false;
   if(cause==='activity')p.activity='race';
   if(cause==='riding')p.ride={id:7,seat:0};
   if(cause==='transit')p.transit=true;
   if(cause==='hidden')p.hidden=now();
   if(cause==='death')p.hp=0;
   if(cause==='shield')p.invuln=now()+200;
   if(cause==='mobGrace')p.mobGrace=now()+200;
   a.write({t:'field.blastAck',event,hit:1});step(100);
   assert(!a.last('field.hurt'),cause)
 }
});
test('overlapping enemy casts settle in release order, one dose per grace interval',t=>{
 for(const dodge of [false,true]){
   const {join,engage,step}=rig(t),a=join(1),{units,cast}=engage([a]);
   units[1].cast={...cast,damage:8};
   step(cast.wind);
   const events=a.events.filter(m=>m.t==='field.blast');
   assert.equal(events.length,2);
   const ack=(i,hit)=>a.write({t:'field.blastAck',event:events[i].event,hit});
   ack(0,2);ack(0,'1');ack(1,1);assert.equal(a.player.hp,80);
   ack(0,dodge?0:1);ack(0,1);ack(1,1);
   assert.equal(a.player.hp,dodge?72:68);
   assert.equal(a.events.filter(m=>m.t==='field.hurt').length,1)
 }
});
test('enraged elites keep shortened wind-up and bonus damage; a cancelled cast grants no event',t=>{
 for(const [index,wind,damage] of [[4,1470,37],[5,1370,42]]){
   const {join,engage,step,now}=rig(t),a=join(1);
   const {boss}=engage([a],index);
   boss.stop=now()+1000;
   step(100);assert.equal(boss.cast,null);assert(!a.last('field.blast'));
   boss.raging=true;boss.hp=Math.floor(boss.top*.4);boss.swing=now();step(900);
   assert.equal(boss.cast.wind,wind);
   step(wind);
   const {event}=a.last('field.blast');
   a.write({t:'field.blastAck',event,hit:1,damage:1});
   assert.equal(a.player.hp,80-damage)
 }
});
