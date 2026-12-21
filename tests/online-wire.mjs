// Two real rendering clients on the same block. Measure only the Node
// process hosting the room, never the GPU or WebView2 renderer processes.
// Compare steady-state WebSocket bytes for ordinary movement with both
// peers on the server route, and then through a verified host pair.
import {strict as assert} from 'node:assert';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function({srv,work,auth,launch,wait,key,click,snap,at,until,sheet,exit}){
 const {r}=srv,zone=r.ctx.modules.zone,handle=zone.handle,joinPlayer=zone.join,stats=[],claims=[],contacts=[];
 let began=0,switched=0,current=null;
 // In this room only, one device initially reports no RTC capability.
 // Restoring its signalling grant leaves route selection to the real clients.
 zone.join=p=>{
   if(!switched&&p.name==='街坊1')p.mesh=false;
   joinPlayer(p)
 };
 const bytes=k=>[...r.clients].reduce((v,w)=>v+w._socket[k],0);
 function begin(phase){
   current={phase,start:performance.now(),up:bytes('bytesRead'),down:bytes('bytesWritten'),cpu:process.cpuUsage(),
     cars:0,people:0,refs:0,transmitted:0,peak:0,push:0,direct:0};
 }
 function finish(){
   const c=current,dt=(performance.now()-c.start)/1000,cpu=process.cpuUsage(c.cpu);
   stats.push({phase:c.phase,seconds:+dt.toFixed(2),rx:Math.round((bytes('bytesRead')-c.up)/dt),
     tx:Math.round((bytes('bytesWritten')-c.down)/dt),cpu:+((cpu.user+cpu.system)/(dt*1e4)).toFixed(2),
     rss:+(c.peak/1048576).toFixed(1),cars:c.cars,walkers:c.people,push:c.push,fast:c.direct,
     sharedRows:c.refs,serverRows:c.transmitted});
   current=null
 }
 const table=new Map();
 zone.handle=(p,m)=>{
   if(m.t==='zone.push'){
     for(const [k,e,row] of m.d){
       if(typeof row==='string')table.delete(row);else table.set(row[0],row)
     }
     if(current){
       current.push++;current.direct+=Number(!!m.fast);
       current.transmitted+=m.d.length;
     }
   }
   const ret=handle(p,m);
   if(m.t==='zone.local')claims.push(m.cells.length);
   return ret;
 };
 const watcher=setInterval(()=>{
   const players=[...r.players.values()];
   if(players.length!==2||!players.every(p=>p.started))return;
   for(const p of players)p.nextSpawn=Date.now()+60000;
   const t=performance.now();
   if(!began)began=t;
   if(!current&&stats.length===0&&t-began>=2100&&!switched)begin('server');
   if(!current&&stats.length===1&&!switched){
     switched=t;
     handle(players.find(p=>p.name==='街坊1'),{t:'zone.mesh',on:true})
   }
   if(!current&&stats.length===1&&switched&&t-switched>=4200)begin('direct');
   if(current){
     current.peak=Math.max(current.peak,process.memoryUsage.rss());
     const list=[...table.values()].filter(v=>!!zone.get(v[0]));
     current.cars=Math.max(current.cars,list.filter(a=>a[0][0]==='c').length);
     current.people=Math.max(current.people,list.filter(a=>a[0][0]==='n').length);
     current.refs=Math.max(current.refs,zone.stats().objects);
     if(t-current.start>=7300)finish()
   }
 },40);
 const status='window.parkOnline.mesh.report()';
 try{
   const logs=await Promise.all([
    launch('buyer',[...auth(1),wait(3400),status,snap('before'),wait(8500),key('P'),until(at('#onContent')),
      click('[data-app="friends"]'),wait(400),sheet,click('#onHang'),
      wait(7200),status,snap('after'),wait(7900),status,...exit],1050,620),
    launch('neighbour',[...auth(2),wait(6000),status,wait(14400),status,wait(8900),status,...exit],1050,620)
   ]);
   for(const log of logs)for(const line of log.split(/\r?\n/))if(line.startsWith('{"active"'))contacts.push(JSON.parse(line));
   const results={stats,contacts,claims};
   writeFileSync(join(work,'wire.json'),JSON.stringify(results));
   for(const row of stats)console.log('WIRE',JSON.stringify(row));
   assert.equal(stats.length,2);
   assert.ok(stats[0].fast===0&&stats[1].fast>10&&stats.every(a=>a.cars>1&&a.walkers>5));
   assert.ok(contacts.some(c=>c.paths.some(p=>p.mode==='direct')&&c.sent>20000));
   assert.ok(stats[1].tx<stats[0].tx*.60&&stats[1].rx<stats[0].rx*.73);
 }finally{clearInterval(watcher)}
}
