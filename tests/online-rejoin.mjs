// In a real renderer: leave an otherwise empty city, come back using a
// matching device archive, and repeat after editing a LOCAL copy. All
// packet observers and fault injections are confined to this test.
import {strict as assert} from 'node:assert';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function({streetPhone,srv,work,auth,launch,wait,click,snap,at,until,exit}){
 const {r}=srv,zone=r.ctx.modules.zone,wire=r.socket,runs=[];
 const original=zone.handle;
 let run;
 r.socket=ws=>{
   run={reused:[],received:0,offered:0,bad:0,viewCount:0,start:null,end:null};
   runs.push(run);
   const stat=run,tx=ws.send.bind(ws);
   ws.send=text=>{
     if(typeof text!=='string')return tx(text);
     const msg=JSON.parse(text);
     if(msg.t==='zone.view'){
       stat.viewCount++;
       for(const row of msg.reuse||[])stat.reused.push(row[0])
     }
     if(msg.t==='welcome')stat.start=[msg.me.x,msg.me.y,msg.me.z,msg.me.cash];
     if(msg.t==='zone.rows'&&msg.initial)stat.received+=msg.d.length;
     return tx(text)
   };
   wire(ws);
   ws.once('close',()=>{stat.end=zone.stats()});
 };
 zone.handle=(p,m)=>{
   if(m.t==='zone.local')run.offered+=m.cells.length;
   if(m.t==='zone.push')for(const [, ,row] of m.d)if(Array.isArray(row)&&row[2]>4700)run.bad++;
   return original(p,m)
 };
 const probe=bad=>[
   '(()=>{window.probeDone=false;window.parkOnline.archive.read("traffic").then(async data=>{const views=data.views;window.report={cells:views.length,cars:0,people:0};for(const [k,t,rows] of views){for(const row of rows){if(row[0][0]==="c")report.cars++;else report.people++;'+(bad?'row[2]=4900;':'')+'}}'+(bad?'await window.parkOnline.archive.write("traffic",data);':'')+'window.probeDone=true});return true})()',
   until('window.probeDone'), 'window.report'
 ];
 const rejoin=n=>[click('#joinOnline'),until(at('#onGo')),wait(360),click('#onGo'),...streetPhone(),wait(1880),snap('return'+n),...exit,wait(520)];
 try{
   const result=await launch('return',[...auth(1),wait(2400),snap('first'),...exit,wait(600),
      ...probe(false),...rejoin(2),...probe(true),...rejoin(3)],1050,620);
   const stored=result.split(/\r?\n/).filter(s=>s.startsWith('{')&&s.includes('"cells"')).map(s=>JSON.parse(s));
   console.log('STORED',stored,'REJOIN',runs);
   assert.equal(stored.length,2);
   for(const row of stored)assert.ok(row.cells>0&&row.cars>1&&row.people>1);
   assert.equal(runs.length,3);assert.ok(runs[1].offered>0&&runs[1].reused.length>0);
   assert.ok(runs[2].offered>0&&runs[2].received>0);
   assert.deepEqual(runs[1].start,runs[2].start);
   assert.equal(runs[2].reused.length,0);assert.equal(runs[2].bad,0);
   assert.equal(runs[1].start[3],50);assert.equal(runs[2].start[3],50)
 }finally{writeFileSync(join(work,'return.json'),JSON.stringify(runs))}
}
