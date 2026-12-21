// $env:SHRJY_FIXTURE='tests/street-kick-online.mjs';node tests/online-game.mjs custom
// Two stock hosted clients. Fixture controls initial position and presses
// the displayed key. It never fabricates object state or player packets.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
function observe(){
 const send=WebSocket.prototype.send;
 const log=window.ballLog={events:[],hits:0,starts:[],armed:0,keys:0};
 window.kickOnce=()=>{
   const letter=document.querySelector('#streetKick kbd')?.innerText;
   if(!/^[EFRTG]$/.test(letter))throw Error('No active football key: '+letter);
   for(const type of ['keydown','keyup'])document.body.dispatchEvent(new KeyboardEvent(type,
     {code:'Key'+letter,key:letter.toLowerCase(),bubbles:true,cancelable:true}));
   return ++log.keys
 };
 window.followBall=rev=>{
   log.armed=rev;
   function wait(){
     if(!log.armed)return;
     const q=document.querySelector('#streetKick');
     if(log.starts.length>=rev&&q&&!q.hidden&&q.innerText.match(/足球|补踢/)){
       log.armed=0;window.kickOnce()
     }else requestAnimationFrame(wait)
   }
   wait();return true
 };
 WebSocket.prototype.send=function(value,...args){
   if(!log.registered){
     this.addEventListener('message',e=>{
       if(typeof e.data!=='string'||e.data[0]!=='{')return;
       const m=JSON.parse(e.data);
       if(!m.t?.startsWith('kick.')||m.t==='kick.watch')return;
       if(m.t==='kick.start')log.starts.push([m.rev,m.owner,...m.body.slice(0,6)]);
       if(log.events.length<60)log.events.push([m.t,m.id,m.rev,m.owner])
     });
     log.registered=true
   }
   if(typeof value==='string'&&value[0]==='{'){
     const m=JSON.parse(value);
     if(m.t==='pos')log.at=[m.x,m.y,m.z,m.a];
     if(m.t==='kick.hit')log.hits++
   }
   return send.call(this,value,...args)
 };
 window.ballSummary=()=>({ball:true,keys:log.keys,count:log.hits,at:log.at,
   status:document.querySelector('#streetKick')?.innerText||'',starts:log.starts,events:log.events.slice(-5)});
 return true
}
export default async function football({srv,work,launch,auth,wait,snap,until,at,faults,exit}){
 const {ctx}=srv.r,{motor,kick}=ctx.modules;
 const begin=motor.join,handle=kick.handle;
 // Pass 'school' after custom for a second pair of clients on the track.
 const school=process.argv.includes('school');
 const x=school?-1644+85.45*Math.cos(.603)-15.89*Math.sin(.603):(104.0758846-104.073)*95540;
 const z=school?-12325+15.89*Math.cos(.603)+85.45*Math.sin(.603):(30.5425-30.7691333)*109600;
 const record={school,starts:[],hits:[],frames:[0,0]},t0=Date.now();
 motor.join=p=>{
   begin(p);p.nextSpawn=ctx.clock()+285000;
   const first=p.name==='街坊1';
   assert(ctx.teleport(p,x,.135,z+(first?1.3:-8.9),first?0:Math.PI));
   record.starts.push([p.name,p.id,p.x,p.y,p.z,p.a])
 };
 kick.handle=(p,m)=>{
   if(m.t==='kick.hit')record.hits.push([p.name,m.id,m.rev,...m.body.slice(0,6),Date.now()-t0]);
   if(m.t==='kick.frame')record.frames[p.name==='街坊1'?0:1]++;
   return handle(p,m)
 };
 const install='('+observe.toString().replace(/\r?\n/g,' ')+')()';
 const both=until(at('#roundLabel')+'.textContent.includes("2 人在线")');
 const prep=i=>[install,...auth(i),both,wait(320),'ballSummary()'];
 const done=[wait(3300),'ballSummary()',faults,...exit];
 const A=[...prep(1),wait(1550),snap('pass-kickoff'),'kickOnce()','followBall(2)',wait(1050),snap('pass-volley'),...done];
 const B=[...prep(2),'followBall(1)',wait(2500),snap('pass-return'),...done];
 try{
   const logs=await Promise.all([launch('red',A,1280,720),launch('blue',B,1152,664)]);
   verifyPasses(record,logs)
 }finally{writeFileSync(join(work,'passes.json'),JSON.stringify(record,null,2))}
}
export function verifyPasses(record,logs){
   const rows=record.clients=logs.map(log=>log.split(/\r?\n/).filter(s=>s.startsWith('{')&&s.includes('"ball":true')).map(s=>JSON.parse(s)).at(-1));
   assert(logs.every(s=>s.includes('Check [[],')),'cleanly closed both clients');
   assert(rows.every(v=>v&&Array.isArray(v.starts)),'missing observed pass summary');
   const id=record.school?'pitch/69/1':'pitch/9/0';
   assert.deepEqual(record.hits.slice(0,2).map(v=>v.slice(0,3)),[['街坊1',id,0],['街坊2',id,1]]);
   assert(record.frames.every(n=>n>0),'both send movement frames');
   assert(rows[0].starts.length>=2&&rows[1].starts.length>=2,'both see second contact');
   assert.deepEqual(rows[0].starts.slice(0,2),rows[1].starts.slice(0,2));
   assert(rows[0].starts[0].at(-1)<0&&rows[0].starts[1].at(-1)>0,'opposite directions');
   assert(rows[0].starts[0][1]!==rows[0].starts[1][1],'changed owner');
   assert.deepEqual(rows[0].starts,rows[1].starts,'all observed passes agree');
   console.log('verified passes',record.hits.length,record.frames)
}
