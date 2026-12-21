// SHRJY_FIXTURE=tests/motor-walk.mjs node tests/online-game.mjs custom
// A new account walks to a local taxi then rides the full route. No test funds or manual warps.
import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
 const {ctx,players}=srv.r,svc=ctx.modules.motor;
 const orig=svc.handle,step=svc.tick,records=[],samples=[];
 let route=null;
 svc.handle=(p,m)=>{
   if(m.t==='motor.plan')route=m.route;
   const out=orig(p,m);
   const rec={t:m.t,id:m.id,x:p.x,y:p.y,z:p.z,ride:p.ride,cash:p.cash};
   console.log('action',JSON.stringify(rec));records.push(rec);return out
 };
 svc.tick=(dt,t)=>{
   step(dt,t);
   const p=[...players.values()][0];
   if(p&&route)samples.push([t,p.x,p.y,p.z,p.ride?.seat??-1,p.cash])
 };
 const up=c=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+c+'",key:"'+c.toLowerCase()+'",bubbles:true,cancelable:true}))';
 const press=c=>[key(c),up(c)];
 const tap=(cmd,id)=>click('[data-mn="'+cmd+'"]'+(id==null?'':'[data-ref="'+id+'"]'));
 const hud=at('#mn-dash')+'.innerText';
 const has=(sel)=>until('Boolean('+at(sel)+')');
 const tests=[
    ...auth(3),...press('P'),has('#onContent'),click('[data-app="taxi"]'),tap('map'),has('#atlasCanvas'),click('[data-site="86005"]'),wait(290),
    has('#atlasFare[data-state="ready"]:not([hidden])'),sheet,snap('fare'),
    '(()=>{const b=document.querySelector("#atlasFare"),r=b.getBoundingClientRect();if(!b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)))throw Error("hidden fare");const price=+b.querySelector("[data-cost-state]").dataset.cost;b.click();b.click();return {quoted:price}})()',
    wait(780),snap('arrival'),hud,key('W'),rideSteps(until,'坐车')[0],up('W'),wait(150),
    hud,snap('walked'),...rideSteps(until,'坐车'),wait(680),hud,snap('aboard'),
    wait(5900),snap('trip'),wait(5200),hud,snap('arrived'),faults,...exit ];
 try{
   const log=await launch('walkin',tests);
   const price=JSON.parse(log.split(/\r?\n/).find(line=>line.startsWith('{"quoted":'))).quoted;
   assert.equal(records.filter(m=>m.t==='motor.book').length,1);
   const mounted=samples.filter(t=>t[4]===1),end=samples.at(-1);
   assert.equal(50-end[5],price);
   assert(mounted.length>30);assert(end[4]===-1);assert(end[5]>=35&&end[5]<50);
   const d=Math.hypot(end[1]-mounted[0][1],end[3]-mounted[0][3]);
   assert(d>26);
   console.log('Verified uninterrupted route',d,'metres',end[5],'remaining',route);
 }finally{writeFileSync(join(work,'walk.json'),JSON.stringify({records,samples,route}));console.log('end',samples.at(-1))}
}
