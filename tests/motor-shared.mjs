// SHRJY_FIXTURE=tests/motor-shared.mjs node tests/online-game.mjs custom (local WebView2).
// Seed one demo account and place two players beside the purchased car. Movement and seats use real clients.
import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
 const {ctx,players}=srv.r,svc=ctx.modules.motor;
 const orig=svc.handle,joinPlayer=svc.join,step=svc.tick,log=[],n=[];
 const record=(m,p)=>{const r={m,p:p.name,x:p.x,z:p.z,y:p.y,ride:p.ride,cash:p.cash};log.push(r);console.log(JSON.stringify(r))};
 svc.join=p=>{joinPlayer(p);if(p.name==='街坊6')ctx.earn(p,260000,'测试购车');record('join',p)};
 svc.handle=(p,m)=>{
   const out=orig(p,m);
   if(m.t==='motor.buy'){
     for(const q of players.values()){
       const d=p===q?-1.9:1.9;
       ctx.teleport(q,m.x+Math.cos(m.a)*d,m.y,m.z+Math.sin(m.a)*d,m.a-Math.sign(d)*Math.PI/2);
     }
   }
   record(m.t,p);return out
 };
 svc.tick=(dt,t)=>{
   step(dt,t);
   const list=[...players.values()].filter(p=>p.ride);
   if(list.length===2){
     const [a,b]=list;
     n.push([t,a.x,a.z,a.ride.id,a.ride.seat,b.ride.id,b.ride.seat,Math.hypot(a.x-b.x,a.z-b.z)]);
   }
 };
 const up=code=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+code+'",key:"'+code.toLowerCase()+'",bubbles:true,cancelable:true}))';
 const press=code=>[key(code),up(code)];
 const tap=(cmd,id)=>click('[data-mn="'+cmd+'"]'+(id==null?'':'[data-ref="'+id+'"]'));
 const has=(sel)=>until('Boolean('+at(sel)+')');
 const hud=at('#mn-dash')+'.innerText';
 const start=[...auth(6),until('/2\\s*人在线/.test(document.querySelector("#roundLabel").textContent)'),...press('P'),has('#onContent'),click('[data-app="garage"]'),click('[data-mn="shop"]'),tap('inspect',28),
   tap('order'),wait(790),snap('ready-car'),...rideSteps(until,'驾驶'),wait(500),hud,snap('first-ride'),
   until(hud+'.includes("2/4")'),snap('sharing'),key('W'),wait(2400),up('W'),hud,snap('driving'),
   wait(1600),...rideSteps(until,'下车'),wait(700),faults,...exit];
 const rider=[...auth(7),until(hud+'.includes("同乘")'),snap('friend'),...rideSteps(until,'坐车'),wait(870),hud,snap('passenger'),
   ...press('X'),wait(1300),snap('car-outside'),wait(1000),...rideSteps(until,'下车'),wait(800),faults,...exit];
 try{
   await Promise.all([launch('driver',start,1100,680),launch('companion',rider,1024,630)]);
   const d=n.reduce((r,q)=>Math.max(r,Math.hypot(n[0][1]-q[1],n[0][2]-q[2])),0);
   console.log('Shared samples',n.length,'distance',d,'max discrepancy',Math.max(...n.map(q=>q[7])));
   assert(n.length>8);assert(d>1);assert(n.every(a=>a[3]===a[5]&&a[4]!==a[6]&&a[7]<.01));
   assert(log.some(r=>r.p==='街坊6'&&r.m==='motor.board'&&r.ride?.seat===0));
   assert(log.some(r=>r.p==='街坊7'&&r.m==='motor.board'&&r.ride?.seat===1));
   assert(log.some(r=>r.p==='街坊7'&&r.m==='motor.exit'&&r.ride===null));
   console.log('Verified synchronized rides.')
 }finally{writeFileSync(join(work,'shared.json'),JSON.stringify({log,n}))}
}
