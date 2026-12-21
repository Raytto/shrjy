import {loopbackPost} from './loopback-post.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {WebSocket} from '../hosting/online/node_modules/ws/wrapper.mjs';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {createSite} from '../hosting/online/server.mjs';
import {award,rank} from '../hosting/online/arena-rating.mjs';
import {makeItem} from '../hosting/online/arena-kit.mjs';

const tick=async pred=>{
 for(let i=0;i<180;i++){if(pred())return;await delay(9)}
 throw Error('timeout '+pred)
};
async function setup(t){
 const dir=mkdtempSync(join(tmpdir(),'arena-check-'));
 let time=1800000000000,origin;
 const clock=()=>time;
 const sms={send:async()=>{},verify:async()=>true};
 const server=createSite({root:dir,origin:'https://game.example',sms,options:{clock,requireZones:true},factories:{}});
 const {http,arena}=server;
 http.listen(0,'127.0.0.1');await once(http,'listening');
 origin='http://127.0.0.1:'+http.address().port;
 let closed=false;
 const close=async()=>{if(closed)return;closed=true;const end=once(http,'close');server.close();await end};
 t.after(async()=>{await close();rmSync(dir,{recursive:true,force:true,maxRetries:4})});
 const api=async(key,body,no)=>{
   const res=await loopbackPost(origin,key,body,no,'https://game.example');
   assert.equal(res.status,200);
   return res.json()
 };
 async function client(){
   const ws=new WebSocket(origin.replace('http','ws')+'/online/ws?arena=1',{origin:'https://game.example'});
   const messages=[];
   ws.on('message',v=>{if(v[0]===123)messages.push(JSON.parse(v))});
   await once(ws,'open');
   const send=o=>ws.send(JSON.stringify(o)),last=name=>messages.findLast(o=>o.t===name);
   return {ws,messages,send,last}
 }
 async function enter(no,match=true){
   const c=await client();c.send({t:'queue'});await tick(()=>c.last('queue'));
   const phone='1391042'+String(no).padStart(4,'0'),line=c.last('queue').key;
   const m=await api('send',{phone,arena:1,line},no);assert.ok(m.cooldown);
   const u=await api('verify',{phone,code:'123456'},no);
   const ticket=u.ticket||(await api('register',{name:'参赛者'+no,proof:u.proof,avatar:no%8},no)).ticket;
   c.send({t:'join',ticket,ver:1,zones:1});
   await tick(()=>c.last('arena.profile'));
   c.match=async(outfit={weapon:'chair',hat:'sport',shirt:'#386ed2'})=>{
     c.send({t:'arena.match',outfit});
     await tick(()=>c.last('welcome'));
     c.send({t:'presence',input:true,playing:true});
     c.id=c.last('welcome').me.id
   };
   if(match)await c.match();
   return c
 }
 const advance=async(ms,quick=false)=>{
   while(ms>0){
     const d=Math.min(2000,ms);ms-=d;time+=d;arena.tick();
     if(!quick&&ms%10000<2000)await delay(3)
   }
   if(!quick)await delay(22);else if(time%10000===0)await delay(0)
 };
 return {dir,sms,clock,server,client,enter,advance,arena,close,room:()=>[...arena.rooms][0]}
}
test('top fifteen, newcomer, permanent low-tier floor and promotion shield',()=>{
 const x={score:890,played:50,wins:11,peak:890,shield:0};
 const rows=Array.from({length:30},(_,i)=>award(x,i+1,30).delta);
 assert.ok(rows.slice(0,15).every((n,i)=>n>0&&(!i||n<rows[i-1])));
 assert.ok(rows.slice(15).every(n=>n<0));
 assert.equal(award({...x,played:3},30,30).delta,0);
 assert.equal(award({...x,score:390},30,30).delta,0);
 const v=award({...x,score:742,peak:742},15,30);
 assert.equal(v.shield,1);assert.equal(rank(v.score).tier,3);
 const next=award(v,30,30);assert.equal(next.shield,0);assert.equal(next.delta,0);
 assert.ok(award(next,30,30).delta<0)
});
test('a single human waits, two start a 120 second clock, reset on disconnect, resume, 28 bots and no overwrites',async t=>{
 const {dir,sms,clock,advance,client,enter,room,arena,close}=await setup(t);
 const a=await enter(1),r=room(),g=r.ctx.modules.arena;
 await advance(2000);assert.equal(g.stats.phase,'lobby');
 const b=await enter(2,false);
 assert.equal(g.stats.phase,'lobby');
 await b.match();const start=clock();
 assert.equal(g.stats.until,start+120000);
 const p=r.players.get(a.id);assert.equal(p.kit.slots[0].id,'chair');
 assert.equal(p.y,20.685);
 assert.equal(a.last('welcome').sunriseAt,b.last('welcome').sunriseAt);
 assert.deepEqual(a.last('welcome').me.medal,[0,1]);
 assert.equal(a.last('arena.profile').history.score,undefined);
 a.send({t:'pos',x:p.x+.4,y:20.695,z:p.z,a:0,shift:p.shift});
 await tick(()=>p.y===20.695);
 a.send({t:'arena.kit',action:'drop',index:0});
 a.send({t:'pos',x:2000,y:0,z:1000,a:0,shift:p.shift});
 await advance(4500);
 assert.equal(p.y,20.685);assert.equal(p.kit.slots[0].id,'chair');
 b.ws.terminate();await tick(()=>g.stats.until===0);
 const c=await client();
 c.send({t:'join',ver:1,zones:1,resume:b.last('welcome').resume});
 await tick(()=>c.last('welcome'));
 assert.equal(a.last('welcome').sunriseAt,c.last('welcome').sunriseAt);
 assert.equal(g.stats.until,clock()+120000);
 await advance(119950);assert.equal(g.stats.phase,'countdown');
 await advance(50);assert.equal(g.stats.phase,'playing');assert.equal(r.players.size,30);
 assert.equal(g.bots.bots.size,28);assert.equal(g.stats.alive,30);
 assert.ok(a.last('arena.flight.sync'));
 const line=await enter(3);assert.equal(arena.rooms.size,2);
 assert.ok(!r.players.has(line.id));assert.equal(arena.players.size,3);
 await advance(62000);assert.ok(!p.arenaPlane);
 const q=r.players.get(b.id);assert.ok(!q.arenaPlane);
 p.kit.slots[0]=makeItem('pulse');q.kit.gear.helmet=makeItem('helmet',4);
 Object.assign(q,{x:p.x+1,y:p.y,z:p.z});
 const hit={t:'arena.shot',seq:1,gun:'pulse',x:q.x,y:q.y+1.65,z:q.z,rival:q.id};
 a.send(hit);a.send(hit);await tick(()=>q.hp<100);await delay(12);
 assert.equal(p.kit.slots[0].loaded,11);assert.ok(q.hp>65);
 assert.ok(q.kit.gear.helmet.hp<85);
 const receipt=a.last('field.hit');
 assert.deepEqual([receipt.id,receipt.hpLoss,receipt.armorLoss,receipt.amount,receipt.helmet],
   [q.id,100-q.hp,85-q.kit.gear.helmet.hp,36,true]);
 assert.equal(a.messages.filter(m=>m.t==='field.hit'&&m.id===q.id).length,1);
 for(const bot of g.bots.bots.values())bot.hp=0;
 c.send({t:'quit'});await tick(()=>a.last('arena.result'));
 assert.equal(a.last('arena.result').row.score,undefined);
 assert.equal(a.last('arena.result').history.rows[0].score,undefined);
 assert.equal(a.last('arena.result').history.stars,4);
 assert.equal(a.last('arena.result').row.place,1);assert.equal(a.last('arena.result').row.total,30);
 await close();
 const db=openAccounts(dir,sms,clock);
 try{
   const profile=db.arena.profile(a.id);
   assert.equal(profile.total,1);assert.equal(profile.wins,1);assert.equal(profile.score,98);
   assert.equal(profile.outfit.weapon,'chair');
   assert.equal(db.load(a.id).cash,50);assert.equal(db.load(a.id).pos,null);assert.deepEqual(db.load(a.id).data,{});
 }finally{db.close()}
});
test('the fifth player does not accelerate the lobby, thirty authenticated humans take off immediately',async t=>{
 const {advance,enter,room}=await setup(t);
 const all=[];
 for(let i=1;i<=30;i++){
   all.push(await enter(i));
   if(i===2)await advance(4900);
   if(i===5)assert.equal(room().ctx.modules.arena.stats.until,1800000120000);
   if(i===29)assert.equal(room().ctx.modules.arena.stats.phase,'countdown');
 }
 const game=room().ctx.modules.arena;
 assert.equal(game.stats.phase,'playing');assert.equal(game.bots.bots.size,0);
 assert.ok(all.every(c=>room().players.get(c.id).arenaPlane));
 await tick(()=>all.every(c=>c.last('arena.flight.sync')));
 assert.equal(new Set(all.map(c=>c.last('welcome').me.slot)).size,30);
});
test('full match clock: 2 HP each second, medkit and fish, final 20 m circle and one saved winner',async t=>{
 const {clock,advance,enter,room}=await setup(t);
 const a=await enter(11),b=await enter(12);
 await advance(120000);
 const r=room(),g=r.ctx.modules.arena,p=r.players.get(a.id),q=r.players.get(b.id);
 const start=g.stats.start;
 assert.equal(start,clock());assert.equal(r.players.size,30);
 await advance(80000);
 assert.ok(!p.arenaPlane&&!q.arenaPlane);
 const centre=ms=>{
   const {x,z}=g.air.circle(clock()+ms);
   Object.assign(p,{x,z});Object.assign(q,{x,z})
 };
 centre(0);
 q.x+=900;
 q.kit.gear.vest=makeItem('vest',4);
 q.kit.slots[1]=makeItem('med');
 q.kit.slots[2]=makeItem('fish');
 b.send({t:'arena.kit',index:1,action:'use'});
 await tick(()=>b.last('notice')?.text==='生命已满');
 assert.ok(q.kit.slots[1]);
 for(let i=1;i<=21;i++){
   await advance(1000);assert.equal(q.hp,100-2*i);assert.equal(p.hp,100)
 }
 assert.equal(q.kit.gear.vest.hp,110);
 b.send({t:'arena.kit',index:1,action:'use'});
 await tick(()=>q.hp===98);assert.equal(q.kit.slots[1],null);
 b.send({t:'arena.kit',index:2,action:'use'});
 await tick(()=>q.hp===100);assert.equal(q.kit.slots[2],null);
 // Move the two humans with the centre. Uncontrolled bot positions remain
 // where they landed, so the shrinking ring will remove distant bots.
 for(let s=102;s<=1200;s++){
   if(s%20===0)for(const u of [a,b])u.send({t:'presence',input:true,playing:true});
   centre(1000);
   // Drive the same tick with a virtual second without sleeping.
   const at=clock();
   await advance(1000,true);assert.equal(clock()-at,1000)
 }
 assert.equal(clock()-start,1200000);
 assert.equal(g.air.circle(clock()).r,20);
 assert.equal(p.hp,100);assert.equal(q.hp,100);
 // Pin any bot that happened to land within the last few metres outside.
 for(const n of g.bots.bots.values())if(n.hp)n.x=p.x+100;
 for(let i=1;i<=60;i++){
   if(i%20===0)for(const u of [a,b])u.send({t:'presence',input:true,playing:true});
   centre(1000);q.z+=80;
   await advance(1000);
   assert.equal(q.hp,Math.max(0,100-2*i));
   if(g.stats.phase==='done')break
 }
 assert.equal(g.stats.phase,'done');assert.equal(p.hp,100);
 await tick(()=>a.last('arena.result')&&b.last('arena.result'));
 assert.equal(a.last('arena.result').row.won,true);
 assert.equal(b.last('arena.result').row.won,false);
 assert.equal(b.last('arena.result').row.cause,'圈外');
 assert.equal(b.last('arena.result').row.seconds,1250);
 assert.equal(a.last('arena.result').history.total,1)
});
test('moving target, lost last shot, replacement authority and out of order replay',async t=>{
 const {clock,advance,enter,client,room}=await setup(t);
 const a=await enter(1),b=await enter(2);
 await advance(120000+80000);
 const r=room(),g=r.ctx.modules.arena,p=r.players.get(a.id),q=r.players.get(b.id);
 assert.ok(!p.arenaPlane&&!q.arenaPlane);
 p.kit.slots[0]=makeItem('pulse');
 Object.assign(q,{x:p.x+1,y:p.y,z:p.z-6});
 const hit={t:'arena.shot',seq:1,gun:'pulse',x:q.x,y:q.y+1,z:q.z,rival:q.id,cast:1000};
 await advance(50);
 for(let i=1;i<=7;i++){q.x+=.465;await advance(50)}
 assert.ok(q.x-hit.x>3.1);
 a.send(hit);a.send(hit);await tick(()=>a.last('field.hit'));
 assert.equal(q.hp,75);assert.equal(p.kit.slots[0].loaded,11);
 assert.deepEqual([a.last('field.hit').hpLoss,a.last('field.hit').armorLoss],[25,0]);
 await advance(95);
 // Two shots, 230 ms apart locally, arrived 95 ms apart.
 const h={...hit,x:q.x,seq:2,cast:1230};
 a.send(h);a.send({...h,seq:3,cast:1231});
 await tick(()=>a.last('arena.kit')?.ack===3);
 assert.equal(q.hp,50);assert.equal(p.kit.slots[0].loaded,10);
 await advance(470);
 a.send({...hit,seq:4,cast:1750});
 await tick(()=>a.last('arena.kit')?.ack===4);assert.equal(q.hp,50);
 const before=[...g.bots.bots.values()].find(n=>n.botOwner===p&&n.hp>0);
 assert.ok(before);const epoch=before.botEpoch;
 p.moveN=43;p.zSeq=18;
 const key=a.last('welcome').resume;
 a.ws.terminate();await tick(()=>p.ws==null);
 const back=await client();back.send({t:'join',zones:1,ver:1,resume:key});
 await tick(()=>back.last('arena.kit'));
 assert.equal(back.last('arena.kit').ack,4);
 assert.equal(back.last('welcome').moveN,43);
 assert.equal(back.last('zone.hello').seq,18);
 back.send(h);await advance(80);
 assert.equal(q.hp,50);assert.equal(p.kit.slots[0].loaded,9);
 assert.ok(before.botEpoch>epoch);
 assert.ok(before.botOwner);assert.equal(before.botSeq,0);
 assert.ok(clock()>g.stats.start)
});
test('confirmed impacts use left-over vest and HP, including AI and lethal overkill',async t=>{
 const {advance,enter,room}=await setup(t);
 const a=await enter(1),b=await enter(2);
 await advance(200000);
 const r=room(),g=r.ctx.modules.arena,p=r.players.get(a.id),q=r.players.get(b.id);
 const bot=[...g.bots.bots.values()].find(n=>g.live(n));
 assert.ok(bot&&g.live(q)&&g.live(p));
 p.kit.slots[0]=makeItem('pulse');
 for(const [i,target] of [bot,q].entries()){
   Object.assign(target,{x:p.x+1,y:p.y,z:p.z-6,hp:7});
   target.kit.gear.vest=makeItem('vest',4);target.kit.gear.vest.hp=3;
   const hit={t:'arena.shot',seq:i+1,gun:'pulse',x:target.x,y:target.y+1,z:target.z,rival:target.id};
   a.send(hit);a.send(hit);
   await tick(()=>a.last('field.hit')?.id===target.id);
   const m=a.last('field.hit');
   assert.deepEqual([m.impactId,m.hpLoss,m.armorLoss,m.amount,m.down],[i+1,7,3,10,true]);
   assert.equal(target.hp,0);assert.equal(target.kit.gear.vest,null);
   assert.equal(a.messages.filter(n=>n.t==='field.hit'&&n.id===target.id).length,1);
   if(!i)await advance(450)
 }
 assert.equal(p.kills,2);assert.equal(p.humanKills,1)
});

test('lethal patrol hit carries the actual species and damage through the result and logbook',async t=>{
 const {advance,enter,clock,room}=await setup(t);
 const a=await enter(11),b=await enter(12);
 await advance(120000);await advance(80000);
 const r=room(),g=r.ctx.modules.arena,p=r.players.get(a.id),q=r.players.get(b.id);
 const now=clock(),id=98765,x=-166.86,y=.07,z=191;
 Object.assign(q,{hp:6,x,y,z,mobGrace:0});q.kit.gear.vest=null;
 r.ctx.modules.zone.authority=()=>({owner:p,epoch:22});
 g.creatures.set(id,{id,kind:'web',x,y,z,hp:55,swing:0,at:now});
 g.handle(p,{t:'field.move',seq:1,list:[[id,22,x,y,z,0,q.slot]]},now);
 await tick(()=>b.last('arena.result'));
 const result=b.last('arena.result');
 assert.match(result.row.cause,/斑点蛛击败 · 最后一击 14/);
 assert.equal(result.history.rows[0].cause,result.row.cause)
});
