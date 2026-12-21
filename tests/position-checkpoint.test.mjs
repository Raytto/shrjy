// A temporary real WAL and clock. No phone/SMS, WebSocket listener or live data.
import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {spawnSync} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {room} from '../hosting/online/room.mjs';
import field from '../hosting/online/field.mjs';

const epoch=1800000000000;
function fresh(t){
 const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'position-beat-'));
 t.after(()=>rmSync(root,{recursive:true,force:true,maxRetries:3}));
 openAccounts(root,{},()=>epoch).close();
 const db=new DatabaseSync(join(root,'players.sqlite'));
 try{
   db.prepare('INSERT INTO users(id,identity,nick,name,avatar,cash,data,updated,pos) VALUES(?,?,?,?,0,120,?,?,?)')
    .run('a','a','a','a','{}',epoch,JSON.stringify({x:4,y:0,z:4,a:0,mapEpoch:1}))
 }finally{db.close()}
 return root
}
function fixture(root){
 let now=0;
 const clock=()=>epoch+now,db=openAccounts(root,{},clock),saves=[];
 const r=room({...db,enter:id=>db.load(id),flush(players,drops){
   db.flush(players,drops);
   if(players.length)saves.push([now,players[0].x])
 }},{field},{clock});
 const tab=new EventEmitter(),events=[];
 Object.assign(tab,{readyState:1,bufferedAmount:0,ping:()=>tab.emit('pong'),
   send:s=>events.push(JSON.parse(s)),close(){this.readyState=3;this.emit('close')},terminate(){this.close()}});
 r.socket(tab);
 const send=(t,args={})=>tab.emit('message',Buffer.from(JSON.stringify({t,...args})),false);
 send('join',{ticket:'a',ver:1,zones:1,city:1});send('presence',{playing:true});
 assert(tab.player?.meshCity);tab.player.nextSpawn=Infinity;
 function until(ms){while(now<ms){now+=50;r.tick()}}
 const pos=(n,x,extra={})=>send('pos',{x,y:0,z:4,a:0,n,shift:0,save:1,...extra});
 return {r,db,tab,events,saves,until,pos}
}

// Exit after a normal checkpoint with NO socket close, room close or final
// accounts.flush. The parent can only recover committed SQLite content.
if(process.argv[2]==='--checkpoint-child'){
 const {r,tab,saves,until,pos}=fixture(process.argv[3]);
 until(400);pos(1,4.18);
 until(3500);r.ctx.earn(tab.player,75,'job');
 until(5400);pos(2,22.18);
 until(7100);r.ctx.earn(tab.player,25,'bonus');
 until(10400);pos(3,40.18,{cash:999999,kills:14});
 until(10600);
 assert.deepEqual(saves,[[5450,22.18],[10450,40.18]]);
 until(10700);pos(4,40.6,{save:0});
 process.exit(0)
}

test('staggered 5 s reports persist the new legal pose, wallet and ledger before a fresh process joins',t=>{
 const root=fresh(t);
 const child=spawnSync(process.execPath,[fileURLToPath(import.meta.url),'--checkpoint-child',root],
   {encoding:'utf8',timeout:18000,windowsHide:true});
 assert.ifError(child.error);assert.equal(child.status,0,child.stderr);
 const {r,db,events}=fixture(root);
 try{
   const welcome=events.find(e=>e.t==='welcome'),bag=events.find(e=>e.t==='field.bag');
   assert.equal(welcome.me.x,40.18);assert.equal(welcome.me.cash,220);assert.equal(bag.kills,0);
   assert.deepEqual(db.history('a').map(row=>row[0]),[25,75]);
   assert.deepEqual(db.assetHistory('a').map(item=>item.cash),[220,195])
 }finally{r.close()}
});
test('repeating save flags never grants cash or bypasses the normal server interval',t=>{
 const {r,db,until,pos,saves}=fixture(fresh(t));
 try{
   for(let n=1;n<=301;n++){
     until(n*50);
     pos(n,4+n*.1,{at:epoch+n*100000,cash:90000});
     pos(n,6000)
   }
   assert.equal(saves.length,3);assert(saves[0][0]>=5000);
   for(let i=1;i<saves.length;i++)assert(saves[i][0]-saves[i-1][0]>=5000);
   assert.equal(db.load('a').cash,120);assert(db.load('a').pos.x<35);
   assert.equal(db.history('a').length,0)
 }finally{r.close()}
});
test('a missing beat expires, a rejected packet cannot turn it into a valid save, and disconnect still drains immediately',t=>{
 const {r,db,tab,until,pos,saves}=fixture(fresh(t));
 try{
   until(400);pos(1,5);
   until(5100);pos(1,6);pos(2,6000);pos(3,6,{shift:1});
   until(5300);assert.deepEqual(saves,[]);
   until(5900);assert.equal(saves.length,1);assert.equal(db.load('a').pos.x,5);
   until(6000);pos(4,8);tab.close();assert.equal(db.load('a').pos.x,8)
 }finally{r.close()}
});
test('longer character loading anchors the first play window only once; an earlier purchase keeps its original timer',t=>{
 const {r,tab,db,until,pos,saves}=fixture(fresh(t));
 try{
   until(2500);pos(1,4.2);
   until(2750);r.ctx.earn(tab.player,15,'pickup');
   until(7500);pos(2,22.2);
   until(7700);assert.deepEqual(saves,[[7650,22.2]]);assert.equal(db.load('a').cash,135);
   until(12500);pos(3,40.2);
   until(12700);assert.deepEqual(saves.at(-1),[12650,40.2])
 }finally{r.close()}
 const early=fixture(fresh(t));
 try{
   early.until(700);early.r.ctx.pay(early.tab.player,25,'purchase');
   early.until(2700);early.pos(1,7);
   early.until(5100);assert.deepEqual(early.saves,[[5050,7]]);assert.equal(early.db.load('a').cash,95)
 }finally{early.r.close()}
});
