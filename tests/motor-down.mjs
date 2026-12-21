// SHRJY_FIXTURE=tests/motor-down.mjs node tests/online-game.mjs custom
// Local test only. Seed a car, deliver a knockout at a known instant and
// replay the room's hospital warp so the real client must clear its seat.
import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import sites from '../hosting/online/motor-stops.mjs';
export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,faults,exit}){
 const {ctx}=srv.r,svc=ctx.modules.motor,handle=svc.handle,joinPlayer=svc.join,step=svc.tick;
 const records=[],events=[];
 const landing=sites.find(s=>s.name==='环球中心 E5');
 let actor,boardAt=0,downAt=0,revivedAt=0,garageX;
 svc.join=p=>{joinPlayer(p);ctx.earn(p,260000,'本机车辆测试');actor=p};
 svc.handle=(p,m)=>{
   events.push({t:m.t,alive:p.hp>0});
   const out=handle(p,m);
   if(m.t==='motor.buy'){
     garageX=m.x;
     ctx.teleport(p,m.x+1.9*Math.cos(m.a),m.y,m.z+1.9*Math.sin(m.a),m.a-Math.PI*.5)
   }
   if(m.t==='motor.board'&&p.ride?.seat===0)boardAt=ctx.clock();
   return out
 };
 svc.tick=(dt,t)=>{
   step(dt,t);
   const p=actor;
   if(!p||!boardAt)return;
   if(t>=boardAt+1300&&!downAt){
     downAt=t;p.hp=0;p.revive=Infinity;p.lastHit=t;svc.down(p);
     ctx.send(p,{t:'field.hurt',hp:0,x:p.x+1,y:p.y,z:p.z})
   }
   if(downAt&&t>=downAt+1800&&!revivedAt){
     revivedAt=t;p.hp=100;p.revive=0;
     ctx.teleport(p,landing.x,.08,landing.z,1.58);
     p.lastSafe={x:p.x,y:p.y,z:p.z,a:p.a};
   }
   records.push([t,p.hp,p.ride?.seat??-1,p.x,p.z])
 };
 const up=c=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+c+'",key:"'+c.toLowerCase()+'",bubbles:true,cancelable:true}))';
 const press=c=>[key(c),up(c)];
 const hud=at('#mn-dash');
 const play=[...auth(5),...press('P'),until(at('#onContent')),click('[data-app="garage"]'),click('[data-mn="shop"]'),
  click('[data-mn="inspect"][data-ref="28"]'),click('[data-mn="order"]'),wait(860),...rideSteps(until,'驾驶'),
  until(hud+'.innerText.includes("驾驶")'),snap('driving'),until(hud+'.hidden'),snap('down'),
  // Neither the primary action nor the old boarding key may claim a car while down.
  ...press('E'),...press('F'),wait(2500),snap('returned'),key('W'),wait(620),up('W'),wait(420),faults,...exit];
 try{
   await launch('motor-down',play);
   const fainted=records.filter(row=>row[0]>=downAt&&row[0]<revivedAt);
   const awake=records.filter(row=>row[0]>revivedAt);
   assert(boardAt&&downAt&&revivedAt&&fainted.length>=5&&awake.length>=5);
   assert(fainted.every(([,hp,seat])=>hp===0&&seat===-1));
   assert(awake.every(([,hp,seat,x,z])=>hp>0&&seat===-1&&Math.hypot(x-landing.x,z-landing.z)<15));
   assert(!events.some(q=>!q.alive));
   assert(events.filter(q=>q.t==='motor.board').length===1);
   const distance=Math.hypot(awake.at(-1)[3]-landing.x,awake.at(-1)[4]-landing.z);
   assert(distance>.35);
   console.log('Verified seat release and walking after a remote warp',{downSamples:fainted.length,awakeSamples:awake.length,distance})
 }finally{writeFileSync(join(work,'motor-down.json'),JSON.stringify({records,events,garageX,boardAt,downAt,revivedAt}))}
}
