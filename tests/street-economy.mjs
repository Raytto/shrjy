// WebView2 fixture. Start from an empty database, with no credit or stock
// injected. Shoot the starter pack, forfeit two AI tables, use the emergency
// supply, deliver on foot, buy ammunition and a vest, then resume the
// saved character. Only the SMS provider and the NPC spawn clock are stubbed.
// Server notices mark real coordinates for the test driver's turns.
// $env:SHRJY_FIXTURE=(Resolve-Path 'tests/street-economy.mjs').Path
// node tests/online-game.mjs custom
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
export default async function({streetPhone,srv,work,auth,launch,wait,snap,until,at,key,sheet,faults,exit}){
 const ctx=srv.r.ctx;
 const audit={shots:[],changes:[],wallet:[],jobs:[],moves:[],visits:0};
 let player,first=0;
 const {handle}=ctx.modules.field;
 const firstLogin=setInterval(()=>{
   for(const p of ctx.players.values())if(p.started&&p!==player){
     player=p;p.nextSpawn=Date.now()+110000;
     audit.visits++;
     audit.changes.push(['arrive',p.cash,p.data.field.ammo.pulse]);
     if(!first)first=Date.now()
   }
   const p=player;
   // Take the open strip west of the new solid hedge at x=-158, z=211.5.
   if(p?.data.field.job&&!audit.side&&p.x>=-162.6){audit.side=true;ctx.notice(p,'沿小径向南')}
   if(p?.data.field.job&&!audit.jump&&p.z>218){audit.jump=true;ctx.notice(p,'跨过路沿')}
   // Cross the footpath south of the new two-lane D4 ramp, clear of its retaining wall.
   if(p?.data.field.job&&!audit.crossing&&p.z>243.55){audit.crossing=true;ctx.notice(p,'右转进入支路')}
   if(audit.crossing&&!audit.bend&&p.x>=-150){audit.bend=true;ctx.notice(p,'绕过花坛')}
   if(audit.bend&&!audit.straight&&p.z>246.15){audit.straight=true;ctx.notice(p,'沿小路直行')}
   if(p?.data.field.job&&audit.moves.length<680)audit.moves.push([Date.now()-first,Math.round(p.x),Math.round(p.z),Math.round(p.a*100)]);
 },65);
 ctx.modules.field.handle=(p,m)=>{
   handle(p,m);
   const f=p.data.field;
   if(m.t==='field.shot')audit.shots.push([m.seq,f.ammo.pulse]);
   if(m.t==='field.buy')audit.changes.push([m.gun||m.kind,p.cash,f.ammo.pulse,f.armor]);
   if(m.t==='field.job')audit.jobs.push([m.id,!!f.job?.started]);
 };
 const tap=s=>'(()=>{const e='+at(s)+';if(!e)return "missing:'+s.replaceAll('"',"'")+'";e.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"});const r=e.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(!h||!e.contains(h)||e.disabled)return "blocked:"+e.outerHTML.slice(0,84)+" by "+(h?.outerHTML.slice(0,80)||"off screen");const label=e.innerText.slice(0,18);e.click();return "tap:"+label})()';
 const hit=s=>[until(at(s)),tap(s)];
 const ma=v=>hit('[data-ma="'+v+'"]'),act=v=>hit('[data-act="'+v+'"]'),field=v=>hit('[data-field="'+v+'"]');
 const app=v=>[...(v==='jobs'?hit('[data-app="work"]'):v==='kit'?hit('[data-app="mall"]'):[]),...hit('[data-app="'+v+'"]')];
 const touch='(()=>{for(const type of ["pointerdown","pointercancel"])document.querySelector("#world").dispatchEvent(new PointerEvent(type,{pointerType:"touch",pointerId:9,isPrimary:true,clientX:innerWidth/2,clientY:innerHeight/2,bubbles:true,cancelable:true}));return true})()';
 const phone=[until('!'+at('#onMobile')+'.hidden'),tap('#onMobile'),until(at('#onContent')),wait(520)];
 const up=k=>key(k).replace('keydown','keyup');
 const close=until(at('#sheet')+'.hidden');
 const jump=(down=true)=>key('F').replace('KeyF','Space').replace('keydown',down?'keydown':'keyup');
 const paid=n=>[...phone,...app('mahjong'),...act('table0'),...act('ai'),until(at('#teaRoom:not(.onIntro)')),...ma('exit'),snap('forfeit-'+n),...ma('settle'),close,wait(1150)];
 const start=auth(3).map(s=>{
   const m=/^document\.querySelector\((.+)\)\.click\(\)$/.exec(s);
   return m?tap(JSON.parse(m[1])):s
 });
 const street=[...start,touch,wait(580),snap('fresh'),...phone,sheet,snap('apps'),
   ...app('kit'),sheet,snap('starter'),...field('tab-guns'),sheet,snap('guns'),...field('tab-armor'),sheet,snap('armor'),tap('#onHang'),close,
   ...paid(1),...paid(2),snap('low'),key('K'),wait(9600),up('K'),wait(400),snap('empty'),
   ...phone,until(at('#onAlert')+'.textContent.includes("弹药用尽")'),
   'getComputedStyle(document.querySelector("#onToasts")).opacity==="0"&&document.querySelector("#onAlert").getBoundingClientRect().y>=document.querySelector("#onContent").getBoundingClientRect().bottom?"clear notice":"overlap"',
   snap('emergency-link'),...app('emergency'),sheet,snap('emergency'),...field('buy-pulse'),wait(650),sheet,snap('refilled'),
   tap('#onHome'),until(at('#onEmergency')+'.hidden'),...app('jobs'),sheet,snap('jobs'),
   '[...document.querySelectorAll("#onContent .onCard")].every(c=>c.scrollWidth<=c.clientWidth+1)?"jobs fit":"jobs overflow"',
   'document.querySelector("[data-field=job-10]").scrollIntoView({block:"center",behavior:"instant"})',wait(100),snap('stamps'),
   ...field('job-0'),close,wait(400),snap('job'),
   key('X').replace('KeyX','ShiftLeft'),key('W'),key('D'),until(at('#onToasts')+'.innerText.includes("沿小径向南")'),up('W'),until(at('#onToasts')+'.innerText.includes("跨过路沿")'),jump(),wait(620),jump(false),snap('curb'),until(at('#onToasts')+'.innerText.includes("右转进入支路")'),up('D'),key('W'),until(at('#onToasts')+'.innerText.includes("绕过花坛")'),key('D'),until(at('#onToasts')+'.innerText.includes("沿小路直行")'),up('D'),wait(9600),snap('approach'),until(at('#streetTask')+'.hidden'),up('W'),up('X').replace('KeyX','ShiftLeft'),wait(500),snap('arrived'),until(at('#receiptPaid')+'.textContent.includes("180")'),sheet,tap('#receiptDone'),wait(170),snap('coins'),wait(710),
   'document.querySelector("#promptBar").textContent||"no idle shortcut"',
   ...phone,...app('wallet'),sheet,snap('receipt'),tap('#onHome'),...app('kit'),...field('buy-pulse'),wait(560),...field('tab-armor'),...field('vest-0'),snap('vest'),...field('pay'),wait(650),sheet,snap('worn'),tap('#onHome'),tap('#onHome'),close,wait(330),faults,...exit,
   ...hit('#joinOnline'),...hit('#onGo'),...streetPhone(),wait(860),...phone,...app('kit'),sheet,snap('progress'),tap('#onHang'),close,wait(340),faults,...exit];
 try{
   const log=await launch('starter',street,364,640);
   assert(!log.includes('blocked:')&&!log.includes('missing:'));
   assert(log.includes('clear notice'));
   assert(log.includes('no idle shortcut'));
   assert(!log.includes('已离开 Online'));
   assert(log.includes('jobs fit')&&log.includes('成都印章')&&log.includes('应急 8 发'));
   const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
   try{audit.wallet=db.prepare('SELECT delta,balance FROM balance_log ORDER BY seq').all()}finally{db.close()}
   assert.equal(audit.visits,2);
   // A delayed frame may put two requests inside the server's rate
   // limit. Rejections must leave the count unchanged, with no skipped ammo.
   assert.deepEqual([...new Set(audit.shots.map(v=>v[1]))],Array.from({length:20},(_,i)=>19-i));
   assert.deepEqual(audit.changes[0],['arrive',50,20]);
   assert.deepEqual(audit.jobs,[[0,true]]);
   assert.deepEqual(audit.changes[1],['pulse',10,8,0]);
   assert.deepEqual(audit.changes.at(-1),['arrive',95,28]);
   assert.deepEqual(audit.wallet.map(r=>r.delta),[-20,-20,180,-15,-80]);
   assert.equal(player.data.field.armor,30);
   assert.equal(player.data.field.parcels,1);
   assert.equal(player.cash,95);
   assert.equal(ctx.players.size,0)
 }finally{
   clearInterval(firstLogin);ctx.modules.field.handle=handle;
   writeFileSync(join(work,'starter.json'),JSON.stringify(audit));
   console.log('starter',JSON.stringify({...audit,shots:audit.shots.length,moves:audit.moves.filter((_,i)=>i%40===0)}))
 }
}
