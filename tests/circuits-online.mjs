// SHRJY_FIXTURE=tests/circuits-online.mjs node tests/online-game.mjs custom
// Local credit, stub SMS. Real rendered buttons, countdown, transfers,
// input, accepted checkpoint messages, withdrawal and balance log.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import tracks from '../hosting/online/race-tracks.mjs';
import {driveKart} from './activity-inputs.mjs';

export default async function circuits({srv,work,launch,auth,key,click,at,until,sheet,wait,snap,faults,exit}){
 const {ctx}=srv.r,club=ctx.modules.activity,motor=ctx.modules.motor;
 const {handle}=club,{join:enter}=motor,{send}=ctx,stats=[];
 let row;
 const xyz=p=>[p.x,p.y,p.z],dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 motor.join=p=>{enter(p);ctx.earn(p,500,'本地赛车场测试');p.nextSpawn=Date.now()+180000};
 club.handle=(p,m)=>{
   if(m.t==='activity.create'){
     row={venue:m.track,style:m.style,requested:m.laps,from:xyz(p),wallet:p.cash,drives:0,gates:0};
     stats.push(row)
   }
   if(m.t==='activity.drive')row.drives++;
   const result=handle(p,m);
   if(m.t==='activity.leave')Object.assign(row,{to:xyz(p),balance:p.cash,left:!p.activity});
   return result
 };
 ctx.send=(p,m,...args)=>{
   if(m.t==='activity.race')Object.assign(row,{track:m.track,grid:xyz(p),city:m.city===1,fee:m.fee,laps:m.laps,
     stations:m.stations,solo:m.solo,ai:m.members.filter(o=>o.ai).length,car:m.members[0].style});
   if(m.t==='activity.field'&&row){
     row.gates=Math.max(row.gates,m.rows[0][8]);
     if(m.rows[0][11]!=null)Object.assign(row,{finish:m.rows[0][11],gain:m.rows[0][12],splits:m.splits?.[0]})
   }
   return send(p,m,...args)
 };
 const hit=s=>[until(at(s)+'&&!'+at(s)+'.disabled'),click(s)],press=v=>hit('[data-act="'+v+'"]');
 const up=k=>key(k).replace('keydown','keyup'),tap=k=>[key(k),up(k)];
 const active=until(at('#cupView')+'&&!'+at('#cupView')+'.hidden');
 const street=until(at('#sheet')+'.hidden&&!document.querySelector(".quickCursor:not([hidden])")');
 const finish=process.argv.includes('--finish');
 const rounds=finish?[['gp',22,1,'天府国际赛道']]:[['gp',22,2,'天府国际赛道'],['kart',33,3,'超音速卡丁车场'],['gp',4,1,'天府国际赛道']];
 function race([track,id,laps,title]){
   const name=track+'-'+id;
   const site='[...document.querySelectorAll(".placeRow:not([hidden])")].find(e=>e.innerText.includes("'+title+'"))';
   const drive=finish?[
     '('+driveKart.toString().replace(/\r?\n/g,' ')+')(42,'+tracks.gp.length+',true)',
     ...Array.from({length:21},(_,i)=>[until('window._kart.done||Date.now()-window._kart.start>'+((i+1)*11000)),
       ...(i%3===0?['window._kart.hot.slice(-2)']:[]),...(i===1||i===5?[snap(name+'-turn'+i)]:[])]).flat(),
     'window._kart',until(at('#raceSplits'))
   ]:[wait(2550),key('W'),wait(track==='gp'?4190:4390),up('W'),snap(name+'-drive'),wait(1830),...tap('U')];
   return [...tap('M'),...hit('[data-kind="race"]'),until(site),site+'.click()',wait(210),snap(name+'-atlas'),
     ...hit('[data-race-signup="'+track+'"]'),...press('single'),...press('lap'+laps),...press('style'+id),sheet,snap(name+'-quote'),
     ...press('create'),active,wait(840),street,snap(name+'-grid'),...drive,until(at('#clubStandings')),sheet,snap(name+'-score'),
     ...hit('[data-netrace="leave"]'),wait(920),street,snap(name+'-home'),faults]
 }
 try{
   const log=await launch('circuit',[...auth(1),...rounds.flatMap(race),...exit],1280,720);
   assert.equal(stats.length,rounds.length);
   for(const [i,r] of stats.entries()){
     const [track,id,laps]=rounds[i],q=tracks[track];
     assert.deepEqual([r.track,r.venue,r.style,r.car,r.requested,r.laps],[track,track,id,id,laps,laps]);
     assert.ok(r.solo&&r.city&&r.ai===q.grid.length-1&&r.stations===q.stations.length);
     assert.ok(dist(r.grid,q.grid[0])<.1&&dist(r.from,r.grid)>12000);
     assert.ok(r.drives>=2&&r.gates>0);
     assert.ok(r.left&&dist(r.from,r.to)<.15);
     assert.equal(r.balance,r.wallet-r.fee+(r.gain||0));assert.equal(r.fee,120);
     if(finish){
       assert.equal(r.gates,q.stations.length);assert.ok(r.finish>50000&&r.finish<235000);
       assert.deepEqual(r.splits,[r.finish]);
       assert.ok(log.includes('比赛完成')&&log.includes('L1　')&&log.includes('"resets":0'))
     }
   }
   const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
   try{
     const charges=db.prepare('SELECT delta FROM balance_log ORDER BY seq').all().map(x=>x.delta);
     const gain=stats.at(-1).gain;
     assert.deepEqual(charges,finish?[500,-120,...(gain?[gain]:[])]:[500,-120,-120,-120]);
     const p=db.prepare('SELECT pos,cash,data FROM users').get();
     assert.equal(p.cash,stats.at(-1).balance);assert.ok(!JSON.parse(p.data).activity?.pending);
     assert.ok(dist(xyz(JSON.parse(p.pos)),stats.at(-1).from)<.25)
   }finally{db.close()}
   assert.equal(srv.r.players.size,0)
 }finally{
   motor.join=enter;club.handle=handle;ctx.send=send;
   console.log('CIRCUIT',JSON.stringify(stats));
   writeFileSync(join(work,'circuit.json'),JSON.stringify(stats,null,2))
 }
}
