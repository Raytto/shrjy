// Four isolated browsers play a complete public game. The local site and
// accounts are discarded by the fixture. No generated message or forced hand.
// $env:SHRJY_FIXTURE=(Resolve-Path 'tests/activity-party.mjs').Path
// node tests/online-game.mjs custom
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {playHand} from './activity-inputs.mjs';

export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
 const screens=[[850,502],[368,642],[730,390],[530,460]];
 const ctx=srv.r.ctx,mod=ctx.modules.activity,{send}=ctx,{handle}=mod;
 const tables=new Set(),seats=new Set(),acks=new Set(),rounds=new Set(),moves={},finish={},deals={};
 const log={hidden:true,bots:0,pov:true,frames:0,actions:0,serial:0,moves,finish};
 ctx.send=(p,m,...args)=>{
   if(m.t==='activity.tiles'){
     const {s}=m;
     tables.add(m.room);seats.add(p.id);rounds.add(s.phase);
     log.frames++;log.serial=Math.max(log.serial,s.serial);
     if(s.ps.length!==4||!Array.isArray(s.ps[0].hand)||s.ps[0].name!==p.name)log.pov=false;
     if(s.ps.some(q=>q.bot))log.bots++;
     if(s.phase==='swap'&&!deals[p.name])deals[p.name]=s.ps[0].hand.slice();
     if(s.phase!=='end'&&(
        s.ps.slice(1).some(q=>!q.win&&Array.isArray(q.hand))||
        s.events.some(e=>e.name==='摸牌'&&e.who!==0&&e.id!=null)))log.hidden=false;
     if(s.phase==='end')finish[p.name]={cash:p.cash,gain:m.gain,score:s.ps[0].delta}
   }
   return send(p,m,...args)
 };
 mod.handle=(p,m)=>{
   if(m.t==='activity.play'){moves[p.name]=(moves[p.name]||0)+1;log.actions++}
   if(m.t==='activity.received')acks.add(p.id);
   return handle(p,m)
 };
 const act=k=>'[data-act="'+k+'"]',end=at('[data-ma="leave"]');
 const hit=k=>[until(at(k)),click(k)];
 const play='('+playHand.toString().replace(/\r?\n/g,' ')+')()';
 const waiting=Array.from({length:8},(_,i)=>until('_qaTea.done||Date.now()-_qaTea.start>'+(i+1)*11000));
 const route=i=>[...auth(i),wait(i*230),key('P'),...hit('[data-app="mahjong"]'),...hit(act('table1')),
   ...hit(act(i===1?'create':'join')),...hit(act('ready')),
   ...(i===1?[until('document.querySelectorAll(".clubSeats i.ready").length===4&&'+at(act('start'))+'&&!'+at(act('start'))+'.disabled'),sheet,snap('full-room'),click(act('start'))]:[]),
   until(at('#teaRoom')),play,waiting[0],sheet,snap('table-'+i),...waiting.slice(1),'window._qaTea',
   until(at('[data-ma="again"]')),sheet,snap('result-'+i),
   '(()=>{const e='+end+',r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))?"can leave":"hidden action"})()',
   click('[data-ma="leave"]'),until(at('#sheet')+'.hidden'),wait(740),faults,...exit];
 try{
   const logs=await Promise.all(screens.map(([w,h],i)=>launch('seat-'+(i+1),route(i+1),w,h)));
   for(const page of logs)assert(page.includes('实际收支')&&page.includes('can leave')&&page.includes('再来一局'));
   assert.equal(tables.size,1);assert.equal(seats.size,4);assert.equal(acks.size,4);
   assert.equal(log.bots,0);assert(log.hidden&&log.pov);
   assert(['swap','missing','turn','end'].every(x=>rounds.has(x)));
   assert.equal(Object.keys(moves).length,4);
   assert(Object.values(moves).every(n=>n>=2));
   assert.equal(Object.keys(deals).length,4);
   const all=Object.values(deals).flat();assert.equal(all.length,53);assert.equal(new Set(all).size,53);
   assert.equal(Object.keys(finish).length,4);
   assert.equal(Object.values(finish).reduce((s,v)=>s+v.cash,0),200);
   const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
   try{
     const ledger=db.prepare('SELECT name,cash,delta,balance FROM users JOIN balance_log ON users.id=balance_log.player ORDER BY seq').all();
     for(const [name,{cash,gain}] of Object.entries(finish)){
       const rows=ledger.filter(r=>r.name===name);
       assert.equal(cash,50+gain);assert(Math.abs(gain)<=20);
       assert.deepEqual(rows.map(r=>r.delta),[-20,...(gain===-20?[]:[20+gain])]);
       assert.equal(rows.at(-1).cash,cash);assert.equal(rows.at(-1).balance,cash)
     }
   }finally{db.close()}
   assert.equal(srv.r.players.size,0)
 }finally{
   ctx.send=send;mod.handle=handle;
   console.log('four seats',JSON.stringify({...log,ack:acks.size,phases:[...rounds]}))
 }
}
