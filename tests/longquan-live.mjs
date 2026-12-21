// SHRJY_FIXTURE=tests/longquan-live.mjs node tests/online-game.mjs custom
// Optional SHRJY_DIRECTION=up or down. Each launch has a separate account
// and profile. Real game, local WebSocket room, full real-time drive using
// ordinary keyboard events. Only the SMS adapter and seed cash are fixtures.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import tracks from '../hosting/online/race-tracks.mjs';
import {keyboardPilot,roadbook} from './longquan-pilot.mjs';

function run(pilot){
 const get=k=>document.querySelector('#cupView [data-ref="'+k+'"]');
 const icon=get('arrow'),speed=get('speed'),gate=get('lap');
 const state=window.driveReport=pilot.state;
 state.started=performance.now();
 let passed=-1,at=state.started,stop=0;
 function update(t){
   const ms=t-state.started;
   state.elapsed=Math.round(ms);
   if(document.querySelector('#racePaid')||ms>416000||!icon.isConnected){
     pilot.release();state.done=true;return
   }
   const marker=icon.getAttribute('transform');
   if(marker){
     pilot.read(marker,Number(speed.textContent),Number(gate.textContent));
     if(passed!==state.gate){passed=state.gate;at=t}
     if(t-at>14500&&state.recoveries<3&&t>stop){
       pilot.reset();stop=t+1500;at=t
     }
   }
   requestAnimationFrame(update)
 }
 requestAnimationFrame(update);
 return 'following'
}
const script=f=>f.toString().split('\n').filter(v=>!v.trim().startsWith('//')).join(' ');

export default async function drive({srv,work,launch,auth,key,click,at,until,sheet,wait,snap,faults,exit}){
 const {ctx}=srv.r,activity=ctx.modules.activity,motor=ctx.modules.motor;
 const {handle}=activity,{join:enter}=motor,{send,receipt}=ctx;
 const stats=[];
 let stage,account;
 const pos=p=>[p.x,p.y,p.z],near=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))<.1;
 motor.join=p=>{enter(p);ctx.earn(p,500,'本地山路测试')};
 activity.handle=(p,m)=>{
   if(m.t==='activity.create'){
     account=p.id;
     stage={track:m.track,solo:m.solo,from:pos(p),wallet:p.cash,drives:0,proofs:0,recoveries:0,accepted:0};
     stats.push(stage)
   }
   if(m.t==='activity.recover')stage.recoveries++;
   if(m.t==='activity.drive'){
     stage.drives++;stage.proofs+=m.gates.length;
     if(m.ticket)stage.ticket=m.ticket
   }
   const value=handle(p,m);
   if(m.t==='activity.leave'){
     stage.to=pos(p);stage.remaining=p.cash;stage.left=!p.activity
   }
   return value
 };
 ctx.send=(p,m,...args)=>{
   if(m.t==='activity.race')Object.assign(stage,{grid:pos(p),city:m.city===1,fee:m.fee,stations:m.stations,
     roster:m.members.length,style:m.members[0].style,prices:m.prizes,start:Date.now()-m.elapsed});
   if(m.t==='activity.field'&&stage){
     const row=m.rows[0];
     stage.accepted=row[8];
     if(m.over)Object.assign(stage,{place:row[10],finish:row[11],gain:row[12],verified:m.verified?.[0],
       balance:p.cash,wall:Date.now()-stage.start})
   }
   return send(p,m,...args)
 };
 ctx.receipt=(p,...args)=>{
   const result=receipt(p,...args);
   if(args[0]==='race'){
     const {title,fee,amount,elapsed}=p.data.receipts.at(-1);
     stage.receipt={title,fee,amount,elapsed}
   }
   return result
 };
 const hit=s=>[until(at(s)+'&&!'+at(s)+'.disabled'),click(s)];
 const act=v=>hit('[data-act="'+v+'"]');
 const chart=[key('M'),key('M').replace('keydown','keyup'),...hit('[data-kind="race"]')];
 const one=process.env.SHRJY_DIRECTION;
 const rounds=one?[one]:['up','down'];
 try{
   for(const track of rounds){
     const q=tracks[track];
     assert.ok(['up','down'].includes(track));
     const title=track==='up'?'欧鹏大道山口':'山泉镇折返场';
     const row='[...document.querySelectorAll(".placeRow")].find(e=>e.innerText.includes("'+title+'"))';
     const controls='('+script(run)+')(('+script(keyboardPilot)+')('+JSON.stringify(roadbook(q))+'))';
     const race=[];
     for(let i=1;i<=42;i++){
       race.push(until('window.driveReport.done||performance.now()-window.driveReport.started>='+i*10000));
       if(i===1||i%4===0)race.push('window.driveReport');
       if([1,11,22].includes(i))race.push(snap(track+'-km'+i))
     }
     const readout='({roadFinish:true,rank:Number('+at('#clubStandings .mine b')+'.innerText),'+
       'time:'+at('#clubStandings .mine em')+'.innerText,paid:'+at('#racePaid')+'.innerText})';
     const actions=[...auth(track==='up'?1:2),...chart,until(row),row+'.click()',wait(170),snap(track+'-entry'),
       ...hit('[data-race-signup="'+track+'"]'),...act('single'),sheet,...act('create'),
       until(at('#cupView')+'&&!'+at('#cupView')+'.hidden'),wait(520),until(at('#sheet')+'.hidden'),
       controls,...race,'window.driveReport',until(at('#racePaid')),sheet,readout,snap(track+'-finish'),
       ...hit('[data-netrace="leave"]'),wait(800),until(at('#sheet')+'.hidden'),wait(550),snap(track+'-return'),faults,...exit];
     const log=await launch('shanquan-'+track,actions,1366,768);
     const objects=log.split(/\r?\n/).filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
     stage.display=objects.find(v=>v.roadFinish);
     stage.controls=objects.filter(v=>v.done&&v.travel>0).at(-1);
     const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
     try{
       stage.saved=db.prepare('SELECT cash FROM users WHERE id=?').get(account).cash;
       stage.ledger=db.prepare('SELECT delta,balance FROM balance_log WHERE player=? ORDER BY seq').all(account)
     }finally{db.close()}
     console.log('FINISH',track,JSON.stringify(stage));
     assert.equal(stage.track,track);
     assert.ok(stage.solo&&stage.city&&stage.roster===5&&stage.style===2);
     assert.ok(near(stage.grid,q.grid[0])&&!near(stage.grid,stage.from));
     assert.ok(stage.drives>20&&stage.proofs>=q.stations.length);
     assert.equal(stage.stations,q.stations.length);assert.equal(stage.accepted,stage.stations);
     assert.ok(stage.verified&&stage.finish>0&&Math.abs(stage.wall-stage.finish)<600);
     assert.equal(stage.gain,stage.prices[stage.place-1]||0);
     assert.equal(stage.display.rank,stage.place);
     assert.equal(Number(stage.display.paid.replace(/\D/g,'')),stage.gain);
     const [minutes,seconds,cs]=stage.display.time.match(/\d+/g).map(Number);
     assert.equal((minutes*60+seconds)*100+cs,Math.round(stage.finish/10));
     assert.equal(stage.balance,stage.wallet-stage.fee+stage.gain);
     assert.equal(stage.saved,stage.balance);
     assert.equal(stage.ledger.filter(v=>v.delta===-stage.fee).length,1);
     assert.equal(stage.ledger.at(-1).balance,stage.saved);
     assert.ok(stage.controls?.done&&stage.controls.events>1000&&stage.controls.top>=60);
     assert.equal(stage.receipt.amount,stage.gain);assert.equal(stage.receipt.elapsed,stage.finish);
     assert.ok(stage.left&&near(stage.from,stage.to)&&stage.remaining===stage.balance);
     assert.equal(srv.r.players.size,0)
   }
 }finally{
   motor.join=enter;activity.handle=handle;ctx.send=send;ctx.receipt=receipt;
   writeFileSync(join(work,'shanquan-live.json'),JSON.stringify(stats,null,2))
 }
}
