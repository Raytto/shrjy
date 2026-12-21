// SHRJY_FIXTURE=tests/folk-events-online.mjs node tests/online-game.mjs custom
// Two real WebViews and a local room. Only the site placement, clock,
// arrival poses, SMS and monster schedule are controlled by the fixture.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {writeFileSync} from 'node:fs';
import {build,unpack} from '../build.mjs';
import {hosted} from '../build-hosted.mjs';
import {decorateEvents} from './folk-event-camera.mjs';

export default async function({srv,origin,work,auth,launch,wait,snap,until,at,key,click,faults,exit}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const test=hosted(decorateEvents(unpack(build())));
 const [normal]=srv.http.listeners('request');
 const serve=(req,res)=>{
   const url=req.url.split('?')[0];
   if(url!=='/'&&url!=='/'+test.file)return normal(req,res);
   res.setHeader('X-Park-Build',test.fingerprint);
   res.setHeader('Content-Type',url==='/'?'text/html; charset=UTF-8':'text/javascript');
   res.end(url==='/'?test.index.replace('__VISIT_PROOF__',''):test.asset)
 };
 srv.http.removeListener('request',normal);srv.http.on('request',serve);
 const {ctx}=srv.r,{field,activity}=ctx.modules,events=[];
 const {prepare,stance,tick}=field,handle=activity.handle;
 let actor,peer,arrival,ready=false,balance;
 const record=(p,kind)=>events.push({id:p.id,x:p.x,z:p.z,stance:p.stance,kind,t:ctx.clock(),cash:p.cash,playing:p.activity});
 field.prepare=p=>{
   prepare(p);
   const first=p.name==='街坊1';
   if(first){actor=p;balance=p.cash}else peer=p;
   Object.assign(p,{x:-1705+(first?0:1.56),y:.055,z:-12888+(first?2.42:1.88),a:first?0:-.74,nextSpawn:Infinity});
   record(p,'spawn')
 };
 field.tick=(dt,t)=>{
   tick(dt,t);
   if(!actor?.started||!peer?.started||ready)return;
   arrival??=ctx.clock();
   if(ctx.clock()-arrival>5900){
     ready=true;ctx.notice(actor,'牌友已到');record(actor,'begin')
   }
 };
 field.stance=(p,n)=>{
   const old=p.stance;stance(p,n);
   if((old===8272)!==(p.stance===8272))record(p,p.stance===8272?'seated':'stood')
 };
 activity.handle=(p,m)=>{
   if(m.t==='activity.join'||m.t==='activity.table'||m.t==='activity.pay')record(p,'entered-multiplayer');
   return handle(p,m)
 };
 const check='eventLab.online()',q=field=>until(check+'.'+field),start=i=>[
   ...auth(i).filter(s=>!s.startsWith(':grab ')),'eventLab.start("tea",true)',wait(320),check,
   until(check+'.join&&'+check+'.verb.includes("加入牌局")'),snap('before-'+i)];
 try{
   const list=await Promise.allSettled([
     launch('join',[...start(1),until(at('#onToasts')+'.innerText.includes("牌友已到")'),key('E'),q('seated'),
       until(at('#teaTop')+'.innerText.includes("无消费无奖励")'),wait(1900),check,snap('street-practice'),
       click('[data-ma=suggest]'),click('[data-ma=swap]'),wait(1650),check,snap('practice-play'),
       click('[data-ma=exit]'),wait(190),snap('confirm-leave'),click('[data-ma=endPractice]'),wait(410),
       at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(310),
       until('!'+check+'.seated&&'+check+'.join'),wait(970),check,snap('after-seat'),faults,...exit],1180,680),
     launch('watch',[...start(2),q('pose'),wait(610),check,
       until('!'+check+'.join&&'+check+'.pose'),snap('observer-occupied'),
       until('!'+check+'.pose&&'+check+'.join'),wait(210),check,snap('observer-free'),faults,...exit],1180,680)
   ]);
   for(const q of list)if(q.status==='rejected')throw q.reason;
   const seat=events.find(e=>e.kind==='seated'&&e.id===actor.id);
   assert(seat&&!seat.playing&&Math.hypot(seat.x+1705,seat.z+12886.97)<.6);
   assert(events.some(e=>e.kind==='stood'&&e.id===actor.id));
   assert(!events.some(e=>e.kind==='entered-multiplayer'||e.id===actor.id&&e.cash!==balance));
   const db=new DatabaseSync(join(work,'players.sqlite'),{readOnly:true});
   try{
     assert.equal(db.prepare('SELECT cash FROM users WHERE id=?').get(actor.id).cash,balance);
     assert.equal(db.prepare('SELECT COUNT(*) AS n FROM balance_log WHERE player=?').get(actor.id).n,0)
   }finally{db.close()}
   console.log('PASS local WS practice, same seat visible to observer, prompt restored, unchanged ledger')
 }finally{
   Object.assign(field,{prepare,stance,tick});activity.handle=handle;
   srv.http.removeListener('request',serve);srv.http.on('request',normal);
   writeFileSync(join(work,'practice.json'),JSON.stringify(events,null,2));
   console.log('practice fixture',test.fingerprint,JSON.stringify(events))
 }
}
