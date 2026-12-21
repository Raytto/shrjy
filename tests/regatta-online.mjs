// Set SHRJY_FIXTURE=tests/regatta-online.mjs and SHRJY_REAL_WAIT=1, then
// node tests/online-game.mjs custom. Two distinct local accounts and WebViews.
// Optional SHRJY_REGATTA_EXTEND=1 waits the whole additional minute.
// SHRJY_REGATTA_WITHDRAW=1 exercises withdrawal after one gate instead.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {regattaTracks} from '../hosting/online/regatta-tracks.mjs';
import {regattaRules} from '../hosting/online/regatta-rules.mjs';
import {helm,notes,onlineRun} from './regatta-pilot.mjs';
const asCode=f=>f.toString().replaceAll('\r','').split('\n').filter(v=>!v.trim().startsWith('//')).join(' ');
// Optional low-load QA on the two disposable software WebViews only. A
// seven-millisecond clock tick is still a seven-millisecond tick. Keep
// every simulation, submission to the server, HTTP response and HUD update.
// Only disable the actual 3D submissions between requested captures.
function frameSampler(){
 const p=WebGL2RenderingContext.prototype;
 const original={};
 for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])original[k]=p[k];
 const blank=()=>{};
 window.regattaDraw=active=>{
   for(const k of Object.keys(original))p[k]=active?original[k]:blank;
   return active?'3D':'HUD-only'
 };
 return window.regattaDraw(false)
}
function invoice(){
 const card=document.querySelector('.heatMain .onCard'),dock=document.querySelector('.heatDock');
 const box=card?.getBoundingClientRect();
 const view=dock?.getBoundingClientRect();
 const visible=!!box&&!!view&&box.height>0&&box.top>=0&&box.bottom<=view.top+1&&box.left>=0&&box.right<=innerWidth;
 return {invoice:true,labels:card?.textContent,visible,
   size:box?[box.top,box.bottom,view?.top]:null}
}
export default async function play({srv,work,launch,auth,at,until,click,wait,snap,sheet,key,faults,exit}){
 const ctx=srv.r.ctx,{motor,activity}=ctx.modules;
 const q=regattaTracks().find(v=>v.id===(process.env.SHRJY_REGATTA_COURSE||'river1'));
 const rules=regattaRules(),[x,y,z]=q.zones[0],heading=q.booth;
 const X=x-Math.sin(heading)*2.2,Z=z+Math.cos(heading)*2.2;
 const extended=process.env.SHRJY_REGATTA_EXTEND==='1';
 const withdraw=process.env.SHRJY_REGATTA_WITHDRAW==='1';
 // For slow software rasterisers, keep the full clock, physics, network
 // and DOM HUD. Skip 3D draw submissions only after the grid photo.
 const sampled=process.env.SHRJY_REGATTA_HUD_ONLY==='1';
 const {join:enter}=motor,{handle}=activity,{send,teleport,receipt}=ctx;
 const stages=new Map();
 const info=p=>stages.get(p.id);
 motor.join=p=>{
   enter(p);
   if(info(p))return;
   ctx.earn(p,500,'本地锦江赛艇测试');
   const stage={name:p.name,rendering:sampled?'sampled':'continuous',initial:p.cash,
     drives:0,gates:[],resets:0,receipts:[],roomCount:0};
   stages.set(p.id,stage);
   assert(ctx.teleport(p,X+(stages.size===1?-.45:.45),y+.05,Z,heading))
 };
 activity.handle=(p,m)=>{
   const a=info(p);
   if(a){
     if(m.t==='activity.drive')a.drives++;
     if(m.t==='activity.create'||m.t==='activity.join')a.register={near:m.local,scheduled:m.scheduled,at:[p.x,p.y,p.z],time:Date.now()};
     if(m.t==='activity.extend')a.extended=true;
     if(m.t==='activity.leave')a.left=true
   }
   return handle(p,m)
 };
 ctx.teleport=(p,X,Y,Z,A,...args)=>{
   const ok=teleport(p,X,Y,Z,A,...args);
   if(info(p)?.left)info(p).exit=[X,Y,Z,A];
   return ok
 };
 ctx.send=(p,m,...args)=>{
   const a=info(p);
   if(a){
     if(m.t==='activity.rooms'){
       const room=m.rooms.find(v=>v.track===q.id);
       if(room){
         a.roomCount=Math.max(a.roomCount,room.members.length);
         if(room.extended){a.waitBonus=true;a.extendedLeft??=room.left}
       }
     }
     if(m.t==='activity.race'){
       Object.assign(a,{index:m.members.findIndex(v=>v.id===p.id),room:m.room,track:m.track,
         grid:m.members.length,ai:m.members.filter(v=>v.ai).length,fee:m.fee,balance:p.cash,
         start:Date.now()-m.elapsed})
     }
     if(m.t==='activity.reset')a.resets++;
     if(m.t==='activity.field'&&m.room===a.room){
       const row=m.rows[a.index];
       if(row[8]!==a.gates.at(-1))a.gates.push(row[8]);
       if(row[11]!=null&&!a.result)a.result={raceMS:row[11],place:row[10],award:row[12],cash:p.cash,
         wallMS:Date.now()-a.start,final:[row[0],row[1],row[2]]}
     }
   }
   return send(p,m,...args)
 };
 ctx.receipt=(p,...v)=>{
   if(v[0]==='race'&&info(p))info(p).receipts.push(v);
   return receipt(p,...v)
 };
 const steering='('+asCode(onlineRun)+')(window.testHelm=('+asCode(helm)+')('+JSON.stringify(notes(q))+'))';
 const commands=i=>{
   const tag='crew'+i;
   const race=[];
   for(let j=1;j<=17;j++){
     race.push(until('window.waterReport.done||window.waterReport.ms>='+j*10000));
     if(j%3===1)race.push('window.waterReport');
     if((i===1?[1,5,8]:[2,4,7]).includes(j)){
       if(sampled)race.push('window.regattaDraw(true)',wait(670));
       race.push(snap(tag+'-race'+j));
       if(sampled)race.push('window.regattaDraw(false)')
     }
   }
   const signup='[data-act="scheduled"],[data-act="join"]';
   const waitAdded=extended?[...(i===1?[click('[data-heatextend]')]:[]),
     until(at('#heatCountdown .heatAdded:not([hidden])')),snap(tag+'-extended'),
     ...Array.from({length:6},()=>[wait(10000),at('#heatCountdown')+'.innerText']).flat()]:[];
   return [...auth(i).filter(s=>!s.startsWith(':grab ')),
     until(at('#cupInvite:not([hidden])')),until(at('#onNames')+'.textContent.includes("街坊'+(3-i)+'")'),
     snap(tag+'-bank'),click('#cupInvite'),until(at(signup)+'&&!'+at(signup)+'.disabled'),sheet,
     wait(240),'('+asCode(invoice)+')()',snap(tag+'-offer'),
     click(signup),until(at('#heatCountdown:not([hidden])')),
     until('/2\\s*\\/\\s*5/.test('+at('#heatCountdown .heatBoard span')+'.textContent)'),snap(tag+'-queue'),...waitAdded,
     until(at('#cupView:not([hidden])')),until(at('#sheet')+'.hidden'),
     steering,wait(600),snap(tag+'-start'),...(sampled?['('+asCode(frameSampler)+')()']:[]),...(withdraw?[
      until('window.waterReport.gates>=1'),'window.testHelm.release()',key('U'),until(at('[data-netrace="leave"]')),sheet
     ]:[...race,'window.waterReport',until(at('#racePaid')),sheet,
     '({display:true,rank:Number('+at('#clubStandings .mine b')+'.innerText),prize:'+at('#racePaid')+'.innerText})']),
     ...(sampled?['window.regattaDraw(true)',wait(580)]:[]),
     snap(tag+'-finish'),click('[data-netrace="leave"]'),wait(950),until(at('#sheet')+'.hidden'),
     snap(tag+'-exit'),faults,...exit]
 };
 try{
   const results=await Promise.allSettled([launch('crew1',commands(1),844,390),launch('crew2',commands(2),844,390)]);
   for(const v of results)if(v.status==='rejected')throw v.reason;
   assert.equal(stages.size,2);
   const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
   try{
     for(const [id,a] of stages){
       const i=a.name==='街坊1'?0:1;
       const records=results[i].value.split(/\r?\n/).filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
       a.display=records.find(r=>r.display);
       a.invoice=records.find(r=>r.invoice);
       a.pilot=records.filter(r=>r.done&&r.travel>0).at(-1);
       a.saved=db.prepare('SELECT cash FROM users WHERE id=?').get(id).cash;
       a.history=db.prepare('SELECT delta,balance FROM balance_log WHERE player=? ORDER BY seq').all(id)
     }
   }finally{db.close()}
   const [a,b]=stages.values();assert.equal(a.room,b.room);assert.notEqual(a.index,b.index);
   const first=Math.min(a.register.time,b.register.time);
   if(extended)assert.equal(Number(!!a.extended)+Number(!!b.extended),1);
   for(const u of stages.values()){
     assert(u.register.near&&u.register.scheduled);
     u.waitMS=u.start-3000-first;
     assert(Math.abs(u.waitMS-(extended?70000:10000))<1600);
     if(extended)assert(u.waitBonus&&u.extendedLeft>59000);
     assert.equal(u.track,q.id);assert.equal(u.grid,5);assert.equal(u.ai,3);assert.equal(u.roomCount,2);
     for(const n of [rules.entry,rules.rental,rules.fee,...rules.prizes])assert(u.invoice.labels.includes('¥'+n));
     assert(u.invoice.visible,JSON.stringify(u.invoice));
     assert.equal(u.fee,rules.fee);assert.equal(u.balance,u.initial-u.fee);
     if(withdraw){
       assert(u.gates.includes(1));assert.equal(u.receipts.length,0);
       assert.equal(u.saved,u.balance);assert(u.left&&Math.hypot(u.exit[0]-X,u.exit[2]-Z)<2);
       console.log('withdraw',u.name,u.drives,u.gates,u.saved);continue
     }
     assert(u.drives>100&&u.pilot?.done&&u.pilot.events>20);
     assert.deepEqual(u.gates,Array.from({length:q.stations.length+1},(_,i)=>i));
     assert(u.result&&Math.abs(u.result.wallMS-u.result.raceMS)<800);
     const award=rules.prizes[u.result.place-1]||0;
     assert.equal(u.result.award,award);assert.equal(u.receipts.length,1);
     assert.equal(u.display.rank,u.result.place);
     assert.equal(Number(u.display.prize.replace(/[^0-9]/g,'')),award);
     assert.equal(u.saved,u.initial-rules.fee+award);
     assert.equal(u.history.filter(v=>v.delta===-rules.fee).length,1);
     const startDebit=u.history.findIndex(v=>v.delta===-rules.fee);
     assert.deepEqual(u.history.slice(startDebit).map(v=>v.delta),award?[-rules.fee,award]:[-rules.fee]);
     assert(u.exit&&Math.hypot(u.exit[0]-q.exit[0],u.exit[2]-q.exit[2])<.15);
     console.log('regatta',u.name,u.result,'saved',u.saved,'resets',u.resets)
   }
   if(!withdraw)assert.notEqual(a.result.place,b.result.place)
 }finally{
   motor.join=enter;activity.handle=handle;ctx.send=send;ctx.receipt=receipt;ctx.teleport=teleport;
   writeFileSync(join(work,'regatta-online.json'),JSON.stringify([...stages.values()],null,2))
 }
}
