// Short IFS → Taikoo Li leg. Test harness controls the start and the
// destination only. Actual room rules govern pickup, time, credit and stamps.
import {strict as assert} from 'node:assert';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function({srv,launch,auth,exit,work,wait,key,until,at,click,sheet,snap}){
 const {ctx,players}=srv.r;
 let p,placedAt=0,arrivedAt=0,credited=0;
 const marker=setInterval(()=>{
   p??=Array.from(players.values())[0];
   if(!p?.started||p.disconnected||!p.ws)return;
   p.nextSpawn=Date.now()+120000;
   if(!placedAt){
     ctx.teleport(p,509.24,.11,-12625.98);
     ctx.notice(p,'春熙路试送点已到达');placedAt=Date.now()
   }
   if(!arrivedAt&&p.data.field.job?.started&&Date.now()-p.data.field.job.started>1700){
     ctx.teleport(p,718.27,.12,-12463.02);arrivedAt=Date.now()
   }
   if(p.data.field.cityStamps===128&&!credited)credited=Date.now()
 },60);
 const show=[key('P'),until(at('#onContent')),click('[data-app="work"]'),click('[data-app="jobs"]'),wait(460)];
 const label='document.getElementById("onContent").innerText.slice(0,300)';
 try{
   const log=await launch('tour',[...auth(1),
    until('document.body.innerText.includes("春熙路试送点已到达")'),wait(700),
    ...show,label,snap('tour'),click('[data-field="job-13"]'),wait(550),snap('marked'),
    wait(5550),...show,label,snap('stamped'),click('#onHang'),wait(380),...exit],1100,668);
   assert.ok(log.includes('成都 IFS')&&log.includes('太古里')&&log.includes('1 / 8')&&log.includes('0 / 8'));
   assert.ok(placedAt&&credited-arrivedAt>2400);
   assert.equal(p.data.field.cityStamps,128);assert.equal(p.data.field.job,null);
   assert.equal(p.cash,470);
   console.log('CITY',credited-arrivedAt,p.cash,p.data.field.cityStamps)
 }finally{
   clearInterval(marker);writeFileSync(join(work,'city.json'),JSON.stringify({placedAt,arrivedAt,credited,cash:p?.cash,stamps:p?.data?.field?.cityStamps}))
 }
}
