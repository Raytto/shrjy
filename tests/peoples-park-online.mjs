// SHRJY_FIXTURE=tests/peoples-park-online.mjs node tests/online-game.mjs custom
// Two fresh loopback accounts use the regular room and walk-up interaction.
// Each starts beside the loading apron. No rider state or clock is injected.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function({srv,origin,work,auth,launch,wait,snap,until,at,faults,exit,key}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const ctx=srv.r.ctx,motor=ctx.modules.motor;
 const {join:enter,tick}=motor,rows=[],visitors=[],initial=[];
 const state=p=>[p.cash,p.hp,p.ledger.length,p.ride?.id||0,p.activity||''];
 const asSeat=n=>n>=8304&&n<8322;
 const atGate=i=>[-1849.32+i*2.64,-12808,.05,Math.PI];
 motor.join=p=>{
   enter(p);p.nextSpawn=ctx.clock()+130000;
   const i=p.name==='街坊2'?1:0;visitors[i]=p;initial[i]=state(p);
   const [x,z,y,a]=atGate(i);assert(ctx.teleport(p,x,y,z,a))
 };
 motor.tick=(dt,t)=>{
   tick(dt,t);
   if(visitors.length===2&&visitors[0]?.started&&visitors[1]?.started){
      const row=[t,...visitors.map(p=>[p.x,p.y,p.z,p.stance||0,p.hp,p.ride?.id||0])];
      if(!rows.length||JSON.stringify(rows.at(-1).slice(1))!==JSON.stringify(row.slice(1)))rows.push(row)
   }
 };
 function play(i){
   const a=auth(i).filter(s=>!s.startsWith(':grab ')),buddy=i===1?2:1;
   a.push(until(at('#onNames')+'.textContent.includes("街坊'+buddy+'")'),wait(810),snap('station-'+i),
     key('E'),key('E').replace('keydown','keyup'),wait(400),snap('board-'+i));
   if(i===1)a.push(key('X'),key('X').replace('keydown','keyup'),wait(280));
   for(let j=0;j<18;j++){
     a.push(wait(3100),'({at:Date.now(),label:'+at('#leisureValue')+'.textContent,active:!'+at('#leisureCard')+'.hidden})');
     if(i===1||j%2===0)a.push(snap('ride-'+i+'-'+j))
   }
   a.push(faults,snap('exit-'+i),...exit);
   return a
 }
 let summary;
 try{
   const r=await Promise.allSettled([launch('first',play(1),968,552),launch('second',play(2),940,530)]);
   for(const v of r)if(v.status==='rejected')throw v.reason;
   const live=rows.filter(row=>asSeat(row[1][3])&&asSeat(row[2][3]));
   const minY=Math.min(...live.flatMap(r=>[r[1][1],r[2][1]])),maxY=Math.max(...live.flatMap(r=>[r[1][1],r[2][1]]));
   const both=live.filter(row=>row[1][3]!==row[2][3]);
   summary={samples:rows.length,together:live.length,both:both.length,minY,maxY,start:live[0],finish:rows.at(-1)};
   console.log('TRAIN',JSON.stringify(summary));
   assert(live.length>4&&live.length===both.length);
   assert(minY<1.4&&maxY>7.31);
   for(const [i,p] of visitors.entries()){
     const [x,z]=atGate(i);
     assert(!asSeat(p.stance));assert(Math.hypot(x-p.x,z-p.z)<.51);
     assert.deepEqual(state(p),initial[i])
   }
   assert.equal(srv.r.players.size,0)
 }finally{
   motor.join=enter;motor.tick=tick;
   writeFileSync(join(work,'rail.json'),JSON.stringify({summary,rows},null,2))
 }
}
