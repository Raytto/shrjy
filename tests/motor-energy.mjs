// SHRJY_FIXTURE=tests/motor-energy.mjs node tests/online-game.mjs custom
// A tiny tank in a private localhost garage. Drive, coast and refill through
// the regular WebView client and room, with the fake SMS provider in online-game.
import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';

export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,faults,exit}){
 const {ctx}=srv.r,svc=ctx.modules.motor,handle=svc.handle,enter=svc.join,step=svc.tick;
 const origin={x:-734.7,z:-6112.6,y:10.05,a:-.025};
 const samples=[],events=[];
 let actor,style,boarded=false;
 svc.join=p=>{
   actor=p;p.data.motor={garage:{[style]:{hp:100,fuel:.05}}};
   enter(p);p.nextSpawn=Date.now()+120000;ctx.earn(p,5000,'本机补能测试');
   ctx.teleport(p,origin.x,origin.y,origin.z,origin.a)
 };
 svc.handle=(p,m)=>{
   if(m.t==='motor.deliver')Object.assign(m,origin);
   const out=handle(p,m);
   if(m.t==='motor.deliver')ctx.teleport(p,m.x-1.9*Math.cos(m.a),m.y,m.z-1.9*Math.sin(m.a),m.a+Math.PI/2);
   if(m.t==='motor.board'&&p.ride?.seat===0)boarded=true;
   events.push([style,m.t,m.action,p.cash,p.data.motor.garage[style].fuel]);return out
 };
 svc.tick=(dt,t)=>{
   step(dt,t);
   const p=actor;
   if(boarded&&p?.ride?.seat===0)samples.push({t,style,x:p.x,z:p.z,fuel:p.data.motor.garage[style].fuel,shift:p.shift})
 };
 const up=k=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))';
 const press=k=>[key(k),up(k)];
 const warning=at('#energyWarning'),hud=at('#mn-dash')+'.innerText';
 const mn=(op,id)=>click('[data-mn="'+op+'"]'+(id?'[data-ref="'+id+'"]':''));
 async function drive(id,k,mode){
   style=id;boarded=false;
   const label=mode==='ev'?'电量':'油量';
   const actions=[...auth(k),wait(460),...press('P'),until(at('#onContent')),click('[data-app="garage"]'),mn('inspect',id),mn('order'),
     wait(840),...rideSteps(until,'驾驶'),until(hud+'.includes("驾驶")'),until(warning+'.innerText.includes("'+label+'过低")'),
     snap(mode+'-low'),key('W'),until(warning+'.innerText.includes("'+label+'耗尽")'),
     snap(mode+'-coasting'),wait(3600),up('W'),snap(mode+'-empty'),...press('X'),wait(1850),snap(mode+'-parked'),
     '({blocked:document.body.innerText.includes("车辆受困"),state:'+warning+'.innerText})',
     ...press('P'),until(at('#onContent')),click('[data-app="garage"]'),mn('rates',id),until(at('[data-mn="top"]')),mn('top'),
     until(warning+'.hidden'),key('W'),wait(1450),up('W'),snap(mode+'-running'),faults,...exit];
   const log=await launch('fuel-'+mode,actions,1420,814);
   assert(log.includes('"blocked":false'),'stuck prompt obscured the warning');
   const path=samples.filter(p=>p.style===id),dry=path.filter(p=>p.fuel===0);
   const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
   const running=path.find(p=>p.fuel>=24);
   assert(dry.length>10&&running,'missing empty tank or paid top-up');
   assert.equal(dry[0].shift,path[0].shift,'fuel exhaustion forced teleport');
   assert.equal(dry.at(-1).shift,dry[0].shift,'rolled position was reset');
   const drift=dist(dry[0],dry.at(-1)),revived=dist(running,path.at(-1));
   console.log('Energy',mode,{drift,revived});
   assert(drift>.15&&drift<25,'no natural coast or unbounded drive');
   assert(dist(dry.at(-5),dry.at(-1))<.1,'empty car continued to move');
   assert(revived>.35,'no propulsion after refill');
   assert.equal(events.filter(e=>e[0]===id&&e[1]==='motor.service'&&e[2]==='top').length,1);
 }
 try{
   await drive(24,5,'gas');await drive(28,6,'ev')
 }finally{writeFileSync(join(work,'energy.json'),JSON.stringify({events,samples},null,2))}
}
