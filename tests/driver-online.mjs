// SHRJY_FIXTURE=tests/driver-online.mjs node tests/online-game.mjs custom [mobile]
// On a local account only, seed the purchase balance and fix the delivery bay.
// All driver actions after delivery use normal UI, WASD and the real room.
import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
import {driverStops} from '../hosting/online/driver-stops.mjs';

export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit},controls=null){
 const {ctx,players}=srv.r,svc=ctx.modules.motor,handle=svc.handle,enter=svc.join,step=svc.tick;
 const small=process.argv.includes('mobile'),actions=[],samples=[];
 let before,after,paid=0;
 svc.join=p=>{enter(p);ctx.earn(p,260000,'测试购车')};
 svc.handle=(p,m)=>{
   if(m.t==='motor.buy')m={...m,...driverStops[0]};
   const out=handle(p,m);
   if(m.t==='motor.buy'){
     before=p.cash;
     ctx.teleport(p,m.x+2.25,m.y,m.z,m.a-Math.PI/2)
   }
   const name=m.t+(m.action?'.'+m.action:'');
   actions.push(name);console.log('action',name,p.x,p.z,p.cash,p.ride?.seat??'-');
   return out
 };
 svc.tick=(dt,t)=>{
   step(dt,t);const p=[...players.values()][0];if(!p?.ride)return;
   after=p.cash;
   if(after>before&&(!samples.length||samples.at(-1)[3]===before))paid++;
   samples.push([t,p.x,p.z,p.cash,p.ride.seat])
 };
 const up=c=>key(c).replace('keydown','keyup'),press=c=>[key(c),up(c)];
 const tap=(cmd,i)=>click('[data-mn="'+cmd+'"]'+(i==null?'':'[data-ref="'+i+'"]'));
 const has=s=>until('Boolean('+at(s)+')'),app=click('[data-app="driver"]');
 const order=has('[data-mn="accept"]'),bar=at('#streetTask'),hud=at('#mn-dash');
 const drive='(()=>{const press=c=>document.body.dispatchEvent(new KeyboardEvent("keydown",{code:"Key"+c,key:c.toLowerCase(),bubbles:true,cancelable:true})),up=c=>document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key"+c,key:c.toLowerCase(),bubbles:true,cancelable:true}));let w=false;window.doneDriving=false;const start=performance.now();const loop=setInterval(()=>{const txt=document.getElementById("streetProgress").textContent,v=parseFloat(document.querySelector("#speedBox").textContent)/3.6,d=+(txt.match(/(\\d+) m/)||[0,0])[1];if(d<Math.max(12,5+v*v/18)||performance.now()-start>30000){if(w)up("W");press("S");clearInterval(loop);setTimeout(()=>{up("S");window.doneDriving=true},1150);return}const go=v<12;if(go!==w){(go?press:up)("W");w=go}},55);return "started"})()';
 const script=[
   ...auth(3),...press('P'),has('[data-app="work"]'),wait(480),snap('cab-home'),
   click('[data-app="wallet"]'),sheet,click('#onHome'),click('[data-app="work"]'),app,order,sheet,snap('cab-offers'),
   tap('refresh'),order,tap('accept',0),until(bar+'.dataset.ride==="pickup"'),wait(550),
   bar+'.innerText',snap('cab-pickup'),click('#streetTask'),has('#atlasCanvas'),wait(500),
   at('#placeTitle')+'.textContent',snap('cab-map'),click('#atlasClose'),wait(330),
   ...press('P'),has('[data-app="work"]'),click('[data-app="work"]'),app,has('[data-mn="confirm"]'),
   tap('confirm'),tap('keep'),tap('confirm'),tap('cancel'),until(bar+'.hidden'),wait(560),
   ...press('P'),has('[data-app="garage"]'),click('[data-app="garage"]'),click('[data-mn="shop"]'),tap('inspect',28),
   tap('order'),wait(900),hud+'.innerText',snap('cab-ready'),...rideSteps(until,'驾驶'),wait(650),
   hud+'.innerText',...press('J'),order,sheet,wait(390),snap('cab-in-car'),tap('accept',0),
   until(bar+'.dataset.ride==="drop"'),wait(820),hud+'.innerText',bar+'.innerText',...(controls?.map||[snap('cab-rider')]),
   ...press('J'),has('[data-mn="locate"]'),wait(460),snap('cab-ontrip'),tap('locate'),has('#atlasCanvas'),
   at('#placeTitle')+'.textContent',snap('cab-destination'),click('#atlasClose'),wait(580),
   until(at('#mapTarget')+'.hidden'),controls?.drive||drive,wait(4800),at('#speedBox')+'.textContent',bar+'.innerText',snap('cab-drive'),
   wait(4300),at('#speedBox')+'.textContent',bar+'.innerText',until('window.doneDriving'),
   hud+'.innerText',bar+'.innerText',has('#receiptDone'),wait(400),until(hud+'.hidden'),sheet,snap('cab-paid'),
   click('#receiptDone'),wait(260),snap('cab-coins'),wait(940),hud+'.innerText',at('#onWalletHud')+'.innerText',
   ...(controls?[until('!!'+at('#mobBoard')+'?.offsetWidth'),click('#mobBoard')]:rideSteps(until,'下车')),wait(550),faults,...exit
 ];
 try{
   const log=await launch('driver',script,...(controls?.size||(small?[390,844]:[1280,720])));
   if(controls)controls.check(log);
   assert.match(log,/乘客已送达/);assert.match(log,/\+¥155/);assert.match(log,/2\/4/);
   assert(actions.includes('motor.driver.cancel')&&actions.filter(a=>a==='motor.driver.accept').length===2);
   assert(samples.length>70&&samples.every(s=>s[4]===0));
   assert.equal(after,before+155);assert.equal(paid,1);
   const end=samples.at(-1);
   assert(Math.hypot(end[1]-driverStops[1].x,end[2]-driverStops[1].z)<=12);
   console.log('Ride verified.',before,after,paid,'payment,',samples.length,'samples',end)
 }finally{
   console.log('last pose',samples.at(-1),'range',samples.length&&Math.min(...samples.map(s=>s[2])));
   writeFileSync(join(work,'cab.json'),JSON.stringify({actions,samples,before,after,paid}))
 }
}
