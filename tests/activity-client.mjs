// Each case gets a separate WebView2 pair, HTTP server, and SQLite database.
// $env:SHRJY_FIXTURE=(Resolve-Path 'tests/activity-client.mjs').Path
// node tests/online-game.mjs custom tea   # also 'lobby' and 'kart'
// $env:SHRJY_REAL_WAIT='1' for kart, including the reconnect run.
// node tests/online-game.mjs custom kart --interrupt
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import tracks from '../hosting/online/race-tracks.mjs';
import {playHand,driveKart} from './activity-inputs.mjs';

export default async function run({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
 // Local fixture funds one full rental. The production starter wallet stays at ¥50.
 const activityFixture=srv.r.ctx.modules.activity,joinFixture=activityFixture.join;
 activityFixture.join=p=>{if(mode!=='tea')srv.r.ctx.earn(p,100,'本地租车测试');joinFixture(p)};

 const mode=process.argv[3]||'lobby';
 const interrupt=mode==='kart'&&process.argv.includes('--interrupt');
 assert(['tea','kart','lobby'].includes(mode));
 const ids=mode==='tea'?[7,3]:mode==='kart'?[4,5]:[5,6];
 const compact=process.argv.includes('--small');
 const sizes=mode==='tea'?(compact?[[364,640],[730,390]]:[[1024,608],[952,574]]):mode==='kart'?[[940,552],[936,548]]:[[1040,520],[411,812]];
 const players=new Set(),tables=new Set(),races=new Set(),tickets=new Set();
 const a={mode,motion:0,gates:[0,0],finish:[null,null],swaps:0,discards:0,takeover:false,hidden:true,
   serial:0,frames:0,cut:false,lostResult:false,resumed:0,moved:{},results:[],exits:[]};
 const ctx=srv.r.ctx,mod=ctx.modules.activity;
 const {send,teleport}=ctx,{handle,resume}=mod;
 // Start the guest a district away. A round trip must return each person
 // to their own street, even after a lost settlement message and reconnect.
 const guest='街坊'+ids[1],subjects=new Map(),homes=new Map();
 a.transfers=[];
 const place=setInterval(()=>{
   for(const p of ctx.players.values()){
     if(!p.started||subjects.has(p.name))continue;
     subjects.set(p.name,p);
     if(p.name===guest)teleport(p,-685.26,.08,-2203.2,Math.PI);
     homes.set(p.name,[p.x,p.y,p.z])
   }
 },25);
 ctx.teleport=(p,x,y,z,...rest)=>{
   a.transfers.push([p.name,p.activity,x,y,z]);
   return teleport(p,x,y,z,...rest)
 };
 ctx.send=(p,m,...args)=>{
   if(m.t==='activity.race')races.add(p.id);
   if(m.t==='activity.field'){
     if(interrupt&&p.name==='街坊5'&&p.ws){
       const me=m.rows[1];
       if(me[8]>=7&&!a.cut){a.cut=true;const w=p.ws;queueMicrotask(()=>w.terminate())}
       if(me[11]&&!a.lostResult){a.lostResult=true;p.ws.terminate();return}
     }
     if(m.rows.length===2&&m.rows.every(x=>Math.abs(x[4])>.1))a.motion++;
     for(const [i,row] of m.rows.entries()){
       a.gates[i]=Math.max(a.gates[i],row[8]);
       if(row[11])a.finish[i]=[row[10],row[11],row[12]]
     }
   }
   if(m.t==='activity.tiles'){
     const {s}=m;
     players.add(p.id);tables.add(m.room);a.serial=Math.max(a.serial,s.serial);a.frames++;
     if(s.ps.filter(q=>q.bot).length===3)a.takeover=true;
     if(s.phase==='missing')a.swaps++;
     if(s.last)a.discards++;
     if(s.phase!=='end'&&s.ps.slice(1).some(q=>!q.win&&Array.isArray(q.hand)))a.hidden=false;
     if(mode==='tea'&&p.name==='街坊3'){
       if(s.phase==='turn'&&!a.cut&&s.serial>=5){
         // Simulate ordinary network loss in the middle of a hand.
         a.cut=true;const w=p.ws;queueMicrotask(()=>w.terminate())
       }
       if(s.phase==='end'&&!a.lostResult){
         // Suppress the first delivery after settlement, then reconnect.
         a.lostResult=true;p.ws.terminate();return
       }
     }
     if(s.phase==='end')a.results.push({name:p.name,gain:m.gain,delta:s.ps[0].delta,cash:p.cash})
   }
   if(m.t==='activity.exit')a.exits.push([p.name,p.cash]);
   return send(p,m,...args)
 };
 mod.handle=(p,m)=>{
   if(m.t==='activity.play')a.moved[p.name]=(a.moved[p.name]||0)+1;
   if(m.t==='activity.received')tickets.add(p.id);
   return handle(p,m)
 };
 mod.resume=p=>{a.resumed++;return resume(p)};

 const act=k=>'[data-act="'+k+'"]',ma=k=>'[data-ma="'+k+'"]';
 const hit=k=>[until(at(k)),click(k)];
 const enter=k=>[key('P'),...hit('[data-app="'+k+'"]')];
 const close=until(at('#sheet')+'.hidden');
 const start=until(at('#cupView')+'&&!'+at('#cupView')+'.hidden');
 const play=(fn,args='')=>'('+fn.toString().replace(/\r?\n/g,' ')+')('+args+')';
 const watch=(id,n)=>Array.from({length:n},(_,i)=>until(id+'.done||Date.now()-'+id+'.start>'+(i+1)*11000));
 const wallet=i=>[wait(620),...enter('wallet'),sheet,snap('wallet-'+i),click('#onHang'),wait(390),faults,...exit];
 function queue(h,k){
   const invite='[data-act^="invite"]';
   const hostReady=until('document.querySelectorAll(".clubNet .tag").length===1');
   const remember='(()=>{const p=document.getElementById("onContent");'+at(act('ready'))+'.focus();p.scrollTop=p.scrollHeight;return p.scrollTop})()';
   const verify='document.activeElement?.dataset?.act==="ready"&&document.getElementById("onContent").scrollTop>0';
   return [...(h?[...(mode==='lobby'?hit(act('pals')):k==='race'?hit(act('all')):[]),...hit(act('create')),
     ...(mode==='lobby'?[until(at(invite)),sheet,snap('invite-'+k),click(invite)]:[])]:hit(act('join'))),
     ...(mode==='lobby'?(h?[until('document.querySelectorAll(".clubSeats i.full,.clubSeats i.ready").length===2')]:[hostReady,wait(850)]):[]),
     ...hit(act('ready')),...(h?[...(mode==='lobby'?[hostReady,remember]:[]),
       until(at(act('start'))+'&&!'+at(act('start'))+'.disabled&&document.querySelectorAll(".clubSeats i.ready").length===2'),
       sheet,snap('lobby-'+k),...(mode==='lobby'?[until(verify)]:[]),click(act('start'))]:[sheet])]
 }
 function plan(i){
   const h=i===ids[0];
   const race=()=>[...enter('race'),...hit(act('team')),snap('courses'+i),...hit(act('trackkart')),
     ...(h?hit(act('lap1')):[]),...queue(h,'race'),start];
   const tea=k=>[...enter('mahjong'),...hit(act('table'+k)),...queue(h,'tea')];
   if(mode==='tea'){
     const [first,...rest]=watch('window._qaTea',8);
     return [...auth(i),...tea(2),until(at('#teaRoom')),play(playHand),first,sheet,snap('tea-'+i),...rest,
       'window._qaTea',until(at(ma('again'))),sheet,snap('complete-'+i),
       '(()=>{const e=document.querySelector("[data-ma=again]"),r=e.getBoundingClientRect(),m=document.querySelector("#onToasts");return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))&&(!m.childElementCount||m.getBoundingClientRect().top>r.bottom)?"visible rematch":"blocked rematch"})()',click(ma('again')),
       until('document.querySelectorAll(".clubSeats i.full,.clubSeats i.ready").length===2&&'+at(act('ready'))),sheet,snap('again-'+i),
       click(act('ready')),until('document.querySelectorAll(".clubNet .tag").length===2'),wait(h?1150:610),
       click(act('leave')),wait(390),click('#onHang'),close,...wallet(i)]
   }
   if(mode==='kart'){
     const [first,...rest]=watch('window._kart',19);
     return [...auth(i),...race(),play(driveKart,[h?13.5:12.3,tracks.kart.length]),first,snap('kart-'+i),...rest.flatMap((step,j)=>[step,...(j%3===2?['window._kart.hot.slice(-2)']:[])]),
       'window._kart',until(at('#clubStandings')),sheet,snap('rank-'+i),click('[data-netrace="leave"]'),close,...wallet(i)]
   }
   return [...auth(i),...race(),snap('count'+i),wait(4400),key('W'),wait(1450),key('W').replace('keydown','keyup'),wait(350),
     snap('race'+i),key('U'),until(at('#clubStandings')),sheet,snap('rank'+i),wait(h?500:200),click('[data-netrace="leave"]'),close,wait(480),
     ...tea(0),wait(2400),sheet,until(at(ma('suggest'))),sheet,snap('tea'+i),click(ma('suggest')),...hit(ma('swap')),
     ...hit(ma('lack0')),wait(650),sheet,...(h?[...hit('[data-tile]:not(:disabled)'),...hit(ma('out')),wait(2200)]:[wait(1400)]),
     sheet,snap('hand'+i),...(h?[until('[...document.querySelectorAll(".teaSeat b")].filter(x=>x.textContent.includes("AI")).length===3'),sheet,snap('ai'+i)]:[]),
     ...hit(ma('exit')),...hit(ma('settle')),close,wait(440),faults,...exit]
 }
 try{
   const logs=await Promise.all(ids.map((id,i)=>launch(i?'guest':'host',plan(id),...sizes[i])));
   const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
   try{
     a.balance=db.prepare('SELECT name,cash,delta,balance FROM users JOIN balance_log ON users.id=balance_log.player ORDER BY seq').all();
     assert.equal(homes.size,2);
     for(const {name,pos,data} of db.prepare('SELECT name,pos,data FROM users').all()){
       const [x,y,z]=homes.get(name),saved=JSON.parse(pos),p=subjects.get(name);
       const shifts=a.transfers.filter(row=>row[0]===name);
       assert.deepEqual(shifts.map(row=>row[1]),mode==='lobby'?['race',null,'mahjong',null]:[mode==='tea'?'mahjong':'race',null]);
       for(const [,activity,dx,dy,dz] of shifts){
         if(activity)assert(Math.hypot(dx-x,dz-z)>50);
         else assert(Math.hypot(dx-x,dz-z,dy-y)<.4)
       }
       assert(!p.activity&&!p.correction&&!JSON.parse(data).activity?.pending);
       assert(Math.hypot(saved.x-x,saved.z-z,saved.y-y)<.4)
     }
   }
   finally{db.close()}
   if(mode!=='tea'){assert.equal(races.size,2);assert(a.motion>0)}
   if(mode!=='kart'){
     assert.equal(players.size,2);assert.equal(tables.size,1);
     assert(a.hidden&&a.swaps>=2&&a.discards>=2)
   }
   if(mode==='lobby'){
     for(const log of logs)assert(log.includes('街坊5')&&log.includes('街坊6')&&log.includes('换三张'));
     assert(a.takeover);assert.deepEqual(a.exits.map(row=>row[1]),[30,30,10,10]);
     assert.deepEqual(a.balance.map(q=>q.delta),[100,100,-120,-120,-20,-20])
   }else if(mode==='tea'){
     for(const log of logs)assert(log.includes('再来一局')&&log.includes('实际收支')&&log.includes('好友局')&&log.includes('visible rematch'));
     assert(a.cut&&a.lostResult&&a.resumed>=2);assert.equal(tickets.size,2);
     assert.equal(Object.keys(a.moved).length,2);assert.equal(a.results.length,2);
     for(const {name,cash,gain} of a.results){
       const rows=a.balance.filter(r=>r.name===name);
       assert.equal(cash,50+gain);assert.deepEqual(rows.map(r=>r.delta),[-20,...(gain===-20?[]:[20+gain])]);
       assert.equal(rows.at(-1).balance,cash);assert.equal(rows.at(-1).cash,cash)
     }
   }else{
     for(const log of logs)assert.match(log,/比赛完成[\s\S]*\+¥(?:300|500)[\s\S]*实际收支/);
     if(interrupt)assert(a.cut&&a.lostResult&&a.resumed>=2);
     assert.deepEqual(a.gates,Array(2).fill(tracks.kart.stations.length));assert.deepEqual(a.finish.map(row=>row[2]).sort(),[300,500]);
     assert.deepEqual(a.balance.map(q=>q.delta),[100,100,-120,-120,500,300]);assert.deepEqual(a.balance.map(q=>q.cash).sort(),[330,330,330,530,530,530])
   }
   assert.equal(srv.r.players.size,0)
 }finally{
   clearInterval(place);ctx.send=send;ctx.teleport=teleport;mod.handle=handle;mod.resume=resume;
   const result={...a,players:players.size,tables:tables.size,racers:races.size,ack:tickets.size};
   console.log('ACTIVITY',JSON.stringify(result));
   writeFileSync(join(work,'activity-'+mode+'.json'),JSON.stringify(result))
 }
}
