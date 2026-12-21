// WebView2 fixture: set SHRJY_FIXTURE to the absolute path of this file
// before running node tests/online-game.mjs custom metro (or custom lift).
// The test server places each actor at the door. All subsequent choices
// and travel use normal buttons and the local WebSocket connection.
import {stationPath} from './metro-path.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {metro} from '../hosting/online/transit-map.mjs';
import {maxHp} from '../hosting/online/vitals.mjs';
export default async function test({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
 const mode=process.argv[3]||'metro';
 assert(mode==='metro'||mode==='lift');
 const ctx=srv.r.ctx,app=ctx.modules.transit,actors=new Map();
 const audit={mode,cut:false,lostExit:false,resumes:0,moves:[]};
 const {handle,resume}=app,{send}=ctx;
 const place=setInterval(()=>{
   for(const p of ctx.players.values()){
     if(!p.started||actors.has(p.id))continue;
     actors.set(p.id,p);
     if(mode==='metro')ctx.teleport(p,-538.75,.18,-722.42,-Math.PI);
     else if(p.name==='街坊4')ctx.teleport(p,-102,.065,-52.384,0);
     else ctx.teleport(p,-458.6526,.055,-70.3518,Math.PI-.2356)
   }
 },40);
 let expire;
 app.handle=(p,m)=>{
   handle(p,m);
   audit.moves.push([p.name,m.t,m.i,m.to,p.shift,p.x,p.y,p.z]);
   if(mode==='metro'&&m.t==='transit.enter'&&p.name==='街坊4'){
     expire=setTimeout(()=>{p.lastInput=ctx.clock()-3600000},1450)
   }
   if(mode==='metro'&&m.t==='transit.board'&&!audit.cut){
     const ws=p.ws;audit.cut=true;queueMicrotask(()=>ws.terminate())
   }
 };
 app.resume=p=>{audit.resumes++;resume(p)};
 ctx.send=(p,m,...args)=>{
   if(mode==='metro'&&m.t==='transit.surface'&&!m.resume&&!audit.lostExit){
     audit.lostExit=true;p.ws.terminate();return
   }
   return send(p,m,...args)
 };
 const station=until('document.body.classList.contains("underground")');
 const surface=until('!document.body.classList.contains("underground")&&document.getElementById("metroPanel")?.hidden');
 const {descend,ascend,toDoor}=stationPath({at,key,until,snap});
 const ride=[...auth(3),wait(760),key('E'),station,...descend,click('#metroNorth'),...toDoor('D'),click('#metroGo'),
   until(at('#metroExit')+'.hidden'),snap('boarded'),until(at('#metroName')+'.innerText.includes("世纪城")'),
   click('#metroGo'),until('!'+at('#metroExit')+'.hidden'),snap('century-city'),...ascend,
   surface,wait(1150),snap('destination'),faults,...exit];
 const idle=[...auth(4),wait(760),key('E'),station,until(at('#joinOnline')),surface,snap('expired'),
   until(at('#profileBadge')),click('#profileBadge'),snap('remembered'),click('[data-account=leave]'),until('!'+at('#profileBadge')),
   click('#joinOnline'),until(at('#onTel')),
   at('#onTel')+'.dispatchEvent(new KeyboardEvent("keydown",{code:"Digit2",key:"2",bubbles:true,cancelable:true}))?"number accepted":"number swallowed"',
   click('#onBack'),until(at('#joinOnline')),faults];
 const lift=i=>[...auth(i),wait(1050),key('E'),until(at('[data-elev]')),sheet,snap('lift-'+i),
   click('[data-elev="'+(i===4?4:7)+'"]'),until(at('#sheet')+'.hidden'),wait(1500),snap('floor-'+i),faults,...exit];
 try{
   const log=await Promise.all([launch('A',mode==='metro'?ride:lift(5),981,602),launch('B',mode==='metro'?idle:lift(4),996,624)]);
   assert.equal(actors.size,2);
   for(const p of actors.values()){
     assert(!p.transit&&!p.correction);
     if(mode==='metro'&&p.name==='街坊4')continue;
     assert.equal(p.shift,2);
     if(mode==='metro'){
       const [,,,x,,z]=metro[2][0];
       assert(Math.hypot(p.x-x,p.z-z)<.15);assert.equal(p.hp,maxHp)
     }else assert(Math.abs(p.y-(p.name==='街坊4'?16.5:27.2675))<.09)
   }
   if(mode==='metro'){
     assert(log[1].includes('number accepted'));
     assert(audit.cut&&audit.lostExit&&audit.resumes===2)
   }else{
     assert(log[0].includes('8F')&&log[1].includes('5F'));
     assert.equal(audit.moves.length,2)
   }
   assert.equal(srv.r.players.size,0)
 }finally{
   clearInterval(place);clearTimeout(expire);
   app.handle=handle;app.resume=resume;ctx.send=send;
   console.log('TRANSIT',JSON.stringify(audit));
   writeFileSync(join(work,'transit-'+mode+'.json'),JSON.stringify(audit))
 }
}
