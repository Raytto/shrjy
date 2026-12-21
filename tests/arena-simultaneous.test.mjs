// SHR-ARENA-01. Real loopback clients and rating journal, synthetic identities
// and match clock. Advance the arena alone so transport timeouts stay real.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {DatabaseSync} from 'node:sqlite';
import {setTimeout as delay} from 'node:timers/promises';
import {WebSocket,WebSocketServer} from '../hosting/online/node_modules/ws/wrapper.mjs';
import {arenaPool} from '../hosting/online/arena-pool.mjs';
import {ranking} from '../hosting/online/arena-rating.mjs';

async function round(t,order,{strong='',botHp=0}={}){
 let time=1800000000000;
 const db=new DatabaseSync(':memory:'),ratings=ranking(db);
 const accounts={enter:id=>({id,name:id,avatar:0,device:'test-'+id}),arena:ratings};
 const pool=arenaPool(accounts,{clock:()=>time,matchWait:500});
 const server=new WebSocketServer({host:'127.0.0.1',port:0});
 server.on('connection',ws=>pool.socket(ws));
 t.after(async()=>{
   pool.close();db.close();
   const end=once(server,'close');server.close();await end
 });
 await once(server,'listening');
 async function login(id,play){
   const ws=new WebSocket('ws://127.0.0.1:'+server.address().port);
   const messages=[],send=m=>ws.send(JSON.stringify(m));
   ws.on('message',v=>{if(v[0]===123)messages.push(JSON.parse(v))});
   async function wait(type){
     for(let i=0;i<200;i++){
       const m=messages.find(v=>v.t===type);if(m)return m;
       await delay(10)
     }
     assert.fail('No '+type+' for '+id)
   }
   await once(ws,'open');
   send({t:'queue'});assert.ok((await wait('queue')).ready);
   send({t:'join',ticket:id,ver:1,zones:1});
   const {history}=await wait('arena.profile');
   if(!play)return history;
   send({t:'arena.match'});await wait('welcome');
   return {id,ws,wait,messages}
 }
 const clients=[];
 for(const id of order)clients.push(await login(id,true));
 const room=[...pool.rooms][0],game=room.ctx.modules.arena;
 function tick(second){time=1800000000500+second*1000;game.tick(.05,time)}
 tick(0);tick(80);
 assert.equal(game.stats.alive,30);
 const bot=game.bots.bots.values().next().value;
 for(const b of game.bots.bots.values())b.hp=b===bot?botHp:0;
 // Keep the finalists at the centre until even the centre is unsafe.
 for(const p of room.players.values())if(p.hp){
   const {x,z}=game.air.circle(time+1179000);
   Object.assign(p,{x,z,hp:p.id===strong?100:p.bot?botHp:strong||botHp?98:100});
   assert.ok(game.live(p))
 }
 tick(1259);
 assert.ok(game.air.circle(time).r>0);
 const hits=strong||botHp?49:50;
 for(let i=0;i<hits;i++)tick(1260+i);
 assert.equal(game.stats.phase,'done');
 assert.equal(game.stats.alive,strong||botHp===100?1:0);
 if(botHp){
   assert.equal(bot.hp,Math.max(0,botHp-hits*2));
   assert.equal(ratings.profile(bot.id).total,0)
 }
 tick(1310);game.retryResults();
 for(const {id,messages,wait,ws} of clients){
   const {row,history}=await wait('arena.result'),winner=id===strong;
   const hurt=messages.filter(m=>m.t==='field.hurt');
   assert.equal(hurt.length,hits);
   assert.ok(hurt.every(m=>m.hpLoss===2));
   assert.equal(hurt.at(-1).hp,winner?2:0);
   assert.equal(row.place,winner?1:2);assert.equal(row.won,winner);
   assert.equal(row.cause,winner?'最后生还':'圈外');
   assert.equal(row.seconds,1259+hits);
   assert.equal(history.wins,Number(winner));assert.equal(history.played,1);
   assert.equal(messages.filter(m=>m.t==='arena.result').length,1);
   const closed=once(ws,'close');ws.close();await closed;
   const profile=await login(id,false);
   assert.equal(profile.total,1);assert.equal(profile.played,1);
   assert.equal(profile.wins,Number(winner));assert.deepEqual(profile.rows,[row])
 }
}

for(const order of ['AB','BA','ABC','CBA']){
 test('all finalists take 50 circle hits, no winner: '+order,t=>round(t,order));
 test('A survives with 2 HP, including the last hit: '+order,t=>round(t,order,{strong:'A'}))
}
test('the final bot cannot escape simultaneous elimination',t=>round(t,'AB',{botHp:98}));
test('the surviving bot still takes the last hit',t=>round(t,'BA',{botHp:100}));
