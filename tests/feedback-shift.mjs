// Natural day rollover on the loopback room clock. No accelerated tick or forced seats.
import {writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,exit}){
 const {players,ctx}=srv.r, samples=[];
 const sampling=setInterval(()=>{
   const row=[Date.now(),ctx.dayHour()];
   for(const p of players.values())row.push([p.name,p.x,p.y,p.z,p.hp,p.cash,!!p.ws]);
   samples.push(row)
 },500);
 const step=(k,i=0)=>{const q='[data-pc="'+k+'"][data-i="'+i+'"]:not(:disabled)';return [until(at(q)),click(q)]};
 function run(i,w,h){
   return launch('shift'+i,[...auth(i),wait(309000+i*2100),key('P'),until(at('#onContent')),click('[data-app="work"]'),click('[data-app="dev"]'),until(at('#workRide')),wait(600),click('#workRide'),until(at('#pcMonitor')),
    ...step('order',2),...step('inbox'),until(at('.pc-new')),...step('side'),until(at('.pc-sent')),...step('agent'),...step('order'),until(at('.pc-wait')),...step('order',1),
    until(at('[data-pc="wage"]')),snap('sign'+i),wait(45000),snap('later'+i),
    ...step('wage'),until(at('.pc-wage')),...step('leave'),wait(600),...exit],w,h)
 }
 try{
   await Promise.all([run(1,1366,768),run(2,393,852),run(3,844,390)]);
   const period=samples.filter(r=>r[0]-samples[0][0]>360000&&r[1]>=8.5&&r[1]<8.9&&r.length===5);
   assert.ok(period.length);
   assert.equal(new Set(period.map(r=>JSON.stringify(r.slice(2)))).size,1);
   console.log('Stationary over rollover',period.length,period[0])
 }finally{clearInterval(sampling);writeFileSync(work+'/positions.json',JSON.stringify(samples))}
}
