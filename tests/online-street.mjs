// Find an actual shared, unoccupied four-seat street car. Place the two
// players at opposite doors; all boarding, driving, seat takeover and
// parking then use production controls. Cut only the driver's room link.
import {rideSteps} from './side-parking-online.mjs';
import {strict as assert} from 'node:assert';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
import {byStyle} from '../hosting/online/motor-market.mjs';
export default async function({srv,work,auth,launch,wait,key,until,at,click,snap,exit}){
 const {r}=srv,{ctx,players}=r,{zone,motor}=ctx.modules;
 const records=[],rows=new Set(),a0=zone.handle,turn=motor.handle,initial=Date.now();
 let a,b,seed,together=0,gap=0,start=0,lostAt=0,offer=0,claimed=0,arrived=0,before=0,moves=0,rolling=0;
 const log=(...values)=>{records.push([Date.now()-initial,...values]);console.log('STREET',...values)};
 zone.handle=(p,m)=>{
   const result=a0(p,m);
   if(m.t==='zone.push')for(const v of m.d){
     const row=v[2];
     if(Array.isArray(row)&&row[0].startsWith('cs')&&byStyle.get(row[5])?.seats===4&&!(row[10]&1)&&row[8]>=10)rows.add(row[0])
   }
   return result
 };
 motor.handle=(p,m)=>{
   const result=turn(p,m);
   if(m.t!=='motor.wear')log(p.name,m.t,p.ride?.id||null,p.ride?.seat??-1);
   if(m.t==='motor.wheel'&&p.ride?.seat===0)claimed=Date.now();
   return result
 };
 const socket=r.socket;
 r.socket=w=>{if(lostAt&&Date.now()-lostAt<2350){w.terminate();return}socket(w)};
 const watcher=setInterval(()=>{
   if(!a)a=[...players.values()].find(p=>p.name==='街坊1');
   if(!b)b=[...players.values()].find(p=>p.name==='街坊2');
   if(!a?.started||!b?.started)return;
   a.nextSpawn=b.nextSpawn=Date.now()+60000;
   if(!start)start=Date.now();
   if(!seed&&Date.now()-start>1700){
      const best=[...rows].map(id=>zone.get(id)).filter(o=>o&&Math.abs(o[2])<1.9).sort((u,v)=>Math.hypot(a.x-u[1],a.z-u[3])-Math.hypot(a.x-v[1],a.z-v[3]))[0];
      if(!best)return;
      seed=best;
      const [id,x,y,z,angle]=seed;log('parked',id,x,y,z,angle,rows.size);
      for(const p of [a,b]){
        const d=p===a?-1.97:1.97;
        ctx.teleport(p,x+Math.cos(angle)*d,y+.09,z+Math.sin(angle)*d,angle-Math.sign(d)*Math.PI/2);
        ctx.notice(p,'试驾位就绪')
      }
   }
   if(!seed)return;
   if(a.ride?.id===seed[0]&&b.ride?.id===seed[0]){
      if(!before)before=Date.now();
      together++;
      gap=Math.max(gap,Math.hypot(a.x-b.x,a.z-b.z));
      moves=Math.max(moves,Math.hypot(a.x-seed[1],a.z-seed[3]));
      // Seat acknowledgement precedes input and WebView capture. Start the
      // driving interval on the first moving sample, not on the seat event.
      // A stuck vehicle must still fail within a bounded time.
      if(!rolling&&moves>.10){rolling=Date.now();log('moving after',rolling-before)}
      if(!lostAt&&((rolling&&Date.now()-rolling>1680)||Date.now()-before>5200)){
        lostAt=Date.now();log('disconnected',moves,rolling?lostAt-rolling:0);a.ws.terminate()
      }
   }
   if(lostAt&&!a.ride&&!offer){offer=Date.now();log('released after',offer-lostAt)}
   if(lostAt&&!a.disconnected&&offer&&!arrived&&a.ws){arrived=Date.now();log('rejoined after',arrived-lostAt,a.ride)}
 },40);
 const hud=at('#mn-dash')+'.innerText';
 const up=k=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))';
 const next=until('document.body.innerText.includes("试驾位就绪")');
 const driver=[...auth(1),next,wait(620),snap('curb'),...rideSteps(until,'驾驶'),wait(450),hud,
    until(hud+'.includes("2/4")'),snap('together'),key('W'),wait(2320),up('W'),wait(660),snap('cut'),
    wait(4800),snap('return'),wait(1800),...exit];
 const friend=[...auth(2),next,until(hud+'.includes("同乘")'),snap('approach'),...rideSteps(until,'坐车'),wait(500),hud,snap('aboard'),
    until(at('[data-mn="wheel"]')),snap('takeover'),click('[data-mn="wheel"]'),wait(570),hud,snap('wheel'),
    key('W'),wait(1500),up('W'),wait(610),...rideSteps(until,'下车'),wait(1900),snap('parked'),...exit];
 try{
   await Promise.all([launch('driver',driver,1024,600),launch('friend',friend,1024,600)]);
   const final=zone.get(seed?.[0]);
   log('report',together,gap,moves,final?.[0],final?.[8]);
   assert.ok(rolling>0&&lostAt-rolling>=1680&&together>12&&gap<2&&moves>1.2);
   assert.ok(offer-lostAt>=1550&&offer-lostAt<2000&&claimed>=offer&&arrived>0&&!a.ride);
   assert.equal(final?.[0],seed[0]);assert.ok(final[8]<=seed[8]&&final[8]>=0);
   assert.deepEqual([a.cash,b.cash],[50,50])
 }finally{
   clearInterval(watcher);writeFileSync(join(work,'street.json'),JSON.stringify({records,together,gap,moves,seed,offer,lostAt,claimed,arrived,before,rolling}))
 }
}
