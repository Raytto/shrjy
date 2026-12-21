// Real loopback transport. Only SMS delivery and the initial walk are
// replaced. Closing a socket must release this exact court immediately.
import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {WebSocket} from '../hosting/online/node_modules/ws/wrapper.mjs';
import {createSite} from '../hosting/online/server.mjs';
import {racketRules} from '../hosting/online/racket-rules.mjs';
import field from '../hosting/online/field.mjs';
import motor from '../hosting/online/motor.mjs';
import activity from '../hosting/online/activity.mjs';
import rubble from '../hosting/online/rubble.mjs';
import transit from '../hosting/online/transit.mjs';

test('a lost WebSocket frees the court and the host can immediately play the local NPC',{timeout:18000},async t=>{
 const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'racket-local-'));
 const sms={async send(){},async verify(_,code){return code==='245876'}};
 const origin='http://127.0.0.1',site=createSite({origin,root,sms,factories:{field,motor,activity,rubble,transit}});
 const sockets=[];
 t.after(()=>{
   for(const s of sockets)if(s.readyState===1)s.terminate();
   site.close();
   rmSync(root,{recursive:true,force:true,maxRetries:3})
 });
 site.http.listen(0,'127.0.0.1');await once(site.http,'listening');
 const base=origin+':'+site.http.address().port;
 async function post(path,data){
   const res=await fetch(base+'/online/'+path,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)});
   assert.equal(res.status,200);return res.json()
 }
 const c=9,net=racketRules().sites[c];
 async function player(i){
   const phone='1391111110'+i,name='网球街坊'+i;
   await post('send',{phone});
   const {proof}=await post('verify',{phone,code:'245876'});
   const {ticket}=await post('register',{name,proof,avatar:i});
   const ws=new WebSocket(base.replace('http:','ws:')+'/online/ws',{origin});
   sockets.push(ws);await once(ws,'open');
   const send=(t,m)=>ws.send(JSON.stringify({t,c,...m}));
   const next=(t,ok=()=>true)=>new Promise((resolve,reject)=>{
     const seen=new Set();
     const timeout=setTimeout(()=>{
       ws.off('message',read);
       reject(Error('No '+t+' for player '+i+'. Received '+[...seen].join(', ')))
     },3500);
     function read(buf){
       const v=JSON.parse(buf);seen.add(v.t);
       if(v.t!==t||!ok(v))return;
       clearTimeout(timeout);ws.off('message',read);resolve(v)
     }
     ws.on('message',read)
   });
   send('join',{ticket,ver:1});await next('welcome');
   send('presence',{input:true,playing:true,ping:10});await next('pong');
   const p=[...site.r.players.values()].find(p=>p.name===name);
   assert.ok(site.r.ctx.teleport(p,net.x+i,0,net.z+9,0));
   p.nextSpawn=site.r.ctx.clock()+36000;
   return {ws,p,send,next}
 }
 const a=await player(1),b=await player(2);
 a.send('racket.wait',{n:3});
 const {key}=await a.next('racket.waiting');
 b.send('racket.watch');
 assert.equal((await b.next('racket.info')).mode,'join');
 b.send('racket.join',{key});
 const [me,you]=await Promise.all([a.next('racket.play'),b.next('racket.play')]);
 assert.equal(me.i,0);assert.equal(you.i,1);assert.equal(me.s.n,3);
 a.send('racket.swing',{key,x:0,y:1});
 await a.next('racket.sync',v=>v.s.phase==='toss');
 const ended=a.next('racket.exit');b.ws.terminate();
 assert.equal((await ended).why,'lost');
 assert.ok(!site.r.ctx.modules.racket.playing(a.p));
 a.send('racket.solo',{n:1});
 const restart=await a.next('racket.play');
 assert.ok(restart.s.cpu);assert.notEqual(restart.key,key);
 a.send('racket.leave',{key:restart.key});
 a.send('racket.watch');
 assert.equal((await a.next('racket.info')).mode,'open');
 assert.equal(a.p.cash,50);assert.equal(b.p.cash,50);
 a.send('quit');await once(a.ws,'close')
});
