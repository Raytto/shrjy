import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openAccounts,full} from '../hosting/online/accounts.mjs';
import {room,cap} from '../hosting/online/room.mjs';

// Only SMS, time and the transport are simulated. Each street seat must receive
// a real welcome using a distinct SQLite profile and an actual one-use ticket.
async function street(t){
 let now=1800000000000,r;
 const root=mkdtempSync(join(tmpdir(),'shrjy-queue-rank-'));
 const db=openAccounts(root,{async send(){},async verify(_,code){return code==='675924'}},()=>now);
 t.after(()=>{try{if(r)r.close();else db.close()}finally{rmSync(root,{recursive:true,force:true,maxRetries:3})}});
 const devices=[];
 for(let i=0;i<66;i++){
   if(i===60)now+=3600001; // Register the second batch outside the first hour's SMS quota.
   const phone='1391111'+String(i).padStart(4,'0'),ip='local'+Math.floor(i/10);
   await db.auth('send',{phone},ip);
   const {proof}=await db.auth('verify',{phone,code:'675924'},ip);
   const {ticket}=await db.auth('register',{proof,name:'排队'+i,avatar:i%8},ip);
   devices.push(db.bind(ticket))
 }
 r=room(db,{},{clock:()=>now,requireZones:true});
 class Tab extends EventEmitter{
   constructor(){super();this.readyState=1;this.bufferedAmount=0;this.messages=[];r.socket(this)}
   ping(){this.emit('pong')}
   send(text){
     const m=JSON.parse(text);
     if(['welcome','bye','queue','queue.alive','notice'].includes(m.t))this.messages.push(m)
   }
   last(kind='queue'){return this.messages.findLast(m=>m.t===kind)}
   write(t,data={}){
     assert.equal(this.readyState,1);
     this.emit('message',Buffer.from(JSON.stringify({t,...data})),false);
     return this
   }
   close(code=1000){if(this.readyState!==3){this.readyState=3;this.emit('close',code)}}
   terminate(){this.close(1006)}
   queue(key){return this.write('queue',{key})}
   join(index,extra={}){return this.write('join',{ver:1,zones:1,ticket:db.recall(devices[index]),...extra})}
   resume(resume){return this.write('join',{ver:1,zones:1,resume})}
 }
 function check(count=60){
   assert.equal(r.players.size,count);
   assert.equal(new Set([...r.players.values()].map(p=>p.slot)).size,count);
   for(const p of r.players.values())assert.ok(!p.bot&&p.slot>=0&&p.slot<60)
 }
 function advance(ms){
   do{
     const dt=Math.min(ms,5000);now+=dt;ms-=dt;r.tick();
     assert.ok(r.players.size<=60)
   }while(ms>0)
 }
 assert.equal(cap,60);
 const seated=Array.from({length:60},(_,i)=>{
   const tab=new Tab().join(i);
   assert.equal(tab.last('welcome')?.me.slot,i);
   return tab.write('presence',{playing:true,input:true})
 });
 check();
 return {r,Tab,seated,advance,check}
}

function rank(tab,position,waiting){
 const m=tab.last();
 assert.equal(m.cap,60);
 assert.equal(m.key.length,43);
 assert.equal(m.ready,position===0);
 assert.equal(m.position,position);
 assert.equal(m.waiting,waiting);
 // Older clients only distinguish "next" from "admitted" by ready.
 assert.equal(m.ahead,Math.max(0,position-1));
 assert.equal(m.ready?0:m.ahead+1,position)
}

test('第 61 人排第 1，队尾加入和取消同步总人数，登录保留席不计入等待',async t=>{
 const {r,Tab,seated,advance,check}=await street(t);
 const a=new Tab().queue();rank(a,1,1);
 const b=new Tab().queue(),c=new Tab().queue();
 rank(a,1,3);rank(b,2,3);rank(c,3,3);
 b.write('quit');rank(a,1,2);rank(c,2,2);
 seated[17].write('quit');advance(510);
 rank(a,0,1);rank(c,1,1);check(59);
 const key=a.last().key;
 assert.ok(r.queue.open(key));assert.ok(!r.queue.open(c.last().key));
 assert.ok(!r.queue.open());
 const denied=new Tab().join(64,{line:key,key,position:1,ready:true});
 assert.equal(denied.last('bye')?.why,full);assert.ok(!denied.last('welcome'));
 const d=new Tab().queue();rank(c,1,2);rank(d,2,2);
 assert.equal(a.messages.filter(m=>m.t==='queue'&&m.ready).length,1);
 assert.equal(d.join(63).last('bye')?.why,full);rank(c,1,1);
 assert.equal(a.join(60).last('welcome')?.me.slot,17);
 assert.ok(!r.queue.open(key));assert.equal(r.queue.count,1);check();
 assert.ok(new Tab().queue(key).last('bye'));
 seated[33].write('quit');advance(510);rank(c,0,0);
 assert.equal(c.join(62).last('welcome')?.me.slot,33);
 assert.equal(r.queue.count,0);check()
});

test('已登录角色重连和同账号换页只恢复原席，排队断线保号，恢复后旧连接不影响排名',async t=>{
 const {r,Tab,seated,advance,check}=await street(t);
 const a=new Tab().queue(),b=new Tab().queue(),key=a.last().key;
 const old=seated[8].last('welcome');
 seated[8].terminate();advance(9000);rank(a,1,2);check();
 const back=new Tab().resume(old.resume),welcome=back.last('welcome');
 assert.ok(welcome.rejoin);assert.equal(welcome.me.id,old.me.id);assert.equal(welcome.me.slot,8);
 assert.ok(!new Tab().resume(old.resume).last('welcome'));
 const next=new Tab().join(8);
 assert.equal(next.last('welcome')?.me.id,old.me.id);assert.equal(back.readyState,3);check();
 a.terminate();advance(12000);rank(b,2,2);
 const replacement=new Tab().queue(key);rank(replacement,1,2);
 const latest=new Tab().queue(key);assert.equal(replacement.readyState,3);
 rank(latest,1,2);rank(b,2,2);assert.equal(r.queue.count,2);
 next.terminate();advance(30000);check();rank(latest,1,2);
 advance(510);rank(latest,0,1);rank(b,1,1);check(59);
 latest.terminate();advance(16500);rank(b,0,0);
 assert.ok(new Tab().queue(key).last('bye'));
 assert.equal(b.join(61).last('welcome')?.me.slot,8);check()
});

test('后台排队持续两分钟释放，前台返回保留，多个保留席取消与乱序登录不超额',async t=>{
 const {r,Tab,seated,advance,check}=await street(t);
 const [a,b,c,d,e]=Array.from({length:5},()=>new Tab().queue());
 a.write('queue.pulse',{hidden:true});b.write('queue.pulse',{hidden:true});
 assert.ok(a.last('queue.alive'));advance(59000);
 a.write('queue.pulse',{hidden:true});b.write('queue.pulse',{hidden:false});
 advance(60000);rank(a,1,5);rank(b,2,5);
 advance(1500);assert.match(a.last('bye')?.why,/后台/);
 rank(b,1,4);rank(e,4,4);
 seated[3].write('quit');seated[4].write('quit');advance(510);
 rank(b,0,2);rank(c,0,2);rank(d,1,2);rank(e,2,2);check(58);
 b.write('quit');rank(d,0,1);rank(e,1,1);
 assert.ok(d.join(63).last('welcome'));assert.ok(c.join(62).last('welcome'));
 check();assert.equal(r.queue.count,1);assert.ok(!r.queue.open(e.last().key));
 seated[7].write('presence',{hidden:true});advance(120500);
 assert.match(seated[7].last('bye')?.why,/后台/);rank(e,0,0);
 assert.equal(e.join(64).last('welcome')?.me.slot,7);check();assert.equal(r.queue.count,0)
});

test('短信延长登录期限也不能延长后台保号，刷新间隙满 120 秒即拒绝占用席位',async t=>{
 const {r,Tab,seated,advance,check}=await street(t);
 seated[12].write('quit');
 const a=new Tab().queue(),b=new Tab().queue(),key=a.last().key;
 rank(a,0,0);rank(b,1,1);
 r.queue.extend(key,300);
 a.write('queue.pulse',{hidden:true});
 advance(119910);assert.ok(r.queue.open(key));
 // The 500 ms queue sweep is still 410 ms away at the exact deadline.
 advance(90);assert.equal(r.queue.open(key),false);
 if(a.readyState===1)a.join(60);
 assert.ok(!a.last('welcome'));check(59);
 advance(510);rank(b,0,0);
 assert.equal(b.join(61).last('welcome')?.me.slot,12);check()
});
