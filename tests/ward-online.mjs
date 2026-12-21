// SHRJY_FIXTURE=tests/ward-online.mjs node tests/online-game.mjs custom [finish]
// For a full lap, SHRJY_REAL_WAIT=1 allows for a cold WebView2 boot.
// Both clients run the hosted build. The only test setup is cash for the
// entry and placing a bystander on the road BEFORE anyone enters a race.
import assert from 'node:assert/strict';
import {driveKart} from './activity-inputs.mjs';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import RaceWard from '../hosting/online/race-ward.mjs';
import courses from '../hosting/online/race-tracks.mjs';

// Observe the ordinary application messages. Do not delay, duplicate, change
// or fabricate a packet. Screenshots and ammo after each K press cover the UI.
function watch(){
 const raw=WebSocket.prototype.send;
 const w=window.probe={warps:[],impacts:[],shots:[],acks:[],waves:[],views:[]};
 WebSocket.prototype.send=function(s,...args){
   if(!w.ready){
     this.addEventListener('message',e=>{
       if(typeof e.data!=='string'||e.data[0]!=='{')return;
       const m=JSON.parse(e.data);
       if(m.t==='warp'&&m.clear)w.warps.push(m);
       if(m.t==='activity.wards'){
         w.waves.push(m.tracks);
         if(m.tracks.includes('kart'))w.open=true;
         else if(w.open)w.closed=true
       }
       if(m.t==='activity.impact')w.impacts.push([m.p,m.n]);
       if(m.t==='field.ammo')w.acks.push([m.left,m.refused||0]);
     });
     w.ready=true
   }
   if(typeof s==='string'&&s[0]==='{'){
     const m=JSON.parse(s);
     if(m.t==='field.shot')w.shots.push(m.seq);
     if(m.t==='pos')w.pos=m
   }
   return raw.call(this,s,...args)
 };
 window.checkWard=label=>{
   const text=id=>document.getElementById(id)?.innerText;
   const row={label,ammo:text('ammo'),weapon:text('kitName'),tip:text('onToasts'),
     shots:w.shots.length,acks:w.acks.length,impacts:w.impacts.length,pos:w.pos&&[w.pos.x,w.pos.y,w.pos.z,w.pos.shift]};
   w.views.push(row);
   return row
 };
 return true
}
export default async function ward({srv,work,launch,auth,wait,snap,until,at,click,key,sheet,faults,exit}){
 const finish=process.argv[3]==='finish';
 const {ctx,players}=srv.r,{field,motor}=ctx.modules;
 // Exercise the east-side opening rather than walking through a rail.
 const track=RaceWard.from(courses.kart),start={x:8123,y:.294,z:-11667};
 const end={x:8132.76,y:.33,z:-11667};
 const yaw=Math.atan2(start.x-end.x,end.z-start.z);
 const crossing=track.hit({x:end.x,y:end.y+1.4,z:end.z},{x:Math.sin(yaw),y:0,z:-Math.cos(yaw)},15);
 assert(crossing&&Math.abs(-Math.PI*.5-yaw)<.01,'kart straight moved');
 const begin=motor.join,handle=field.handle,send=ctx.send,t0=Date.now();
 let visitor,driver,arrived;
 const rec={starts:[],warps:[],shots:[],inside:0,steps:[],npc:0,flashes:[]};
 const point=p=>[Date.now()-t0,p.x,p.y,p.z,p.shift];
 motor.join=p=>{
   begin(p);p.nextSpawn=ctx.clock()+285000;
   if(p.name==='街坊1'){
     driver=p;ctx.earn(p,350,'本机赛车测试')
   }else{
     visitor=p;
     assert(ctx.teleport(p,start.x,start.y,start.z,yaw));
     arrived=point(p)
   }
 };
 field.handle=(p,m)=>{
   if(m.t!=='field.shot'||p!==visitor)return handle(p,m);
   const before=p.data.field.ammo.pulse;
   const shot={from:point(p),active:ctx.ward.active,inside:ctx.ward.inside(p),before,seq:m.seq,to:[m.x,m.y,m.z],driver:driver?.activity};
   const result=handle(p,m);
   Object.assign(shot,{after:p.data.field.ammo.pulse,blocked:p.absorbed});
   rec.shots.push(shot);return result
 };
 ctx.send=(p,m,...args)=>{
   if(m.t==='activity.race')rec.starts.push([m.track,m.solo,m.members.length,m.members.filter(q=>q.ai).length]);
   if(m.t==='activity.field'&&m.rows.slice(1).some(r=>r[9]>4))rec.npc++;
   if(m.t==='activity.field'&&m.rows[0][11]!=null)rec.finish=m.rows[0];
   if(m.t==='activity.impact')rec.flashes.push([p.name,m.p,m.n]);
   return send(p,m,...args)
 };
 let lastShift;
 const sample=setInterval(()=>{
   const v=visitor;if(!v||!v.started||v.disconnected)return;
   const active=ctx.ward.active,inside=ctx.ward.inside(v);
   if(v.shift!==lastShift){rec.warps.push([...point(v),active,inside]);lastShift=v.shift}
   if(active&&inside)rec.inside++;
   const last=rec.steps.at(-1);
   if(!last||v.x!==last[1]||v.z!==last[3]||active!==last[5]||inside!==last[6])rec.steps.push([...point(v),active,inside])
 },65);
 const install='('+watch.toString().replace(/\r?\n/g,' ')+')()';
 const up=k=>key(k).replace('keydown','keyup'),tap=k=>[key(k),up(k)];
 const hit=s=>[until(at(s)+'&&!'+at(s)+'.disabled'),click(s)],press=k=>hit('[data-act="'+k+'"]');
 const off=until(at('#sheet')+'.hidden');
 const visible=t=>until(at('#onToasts')+'.innerText.includes("'+t+'")');
 const check=t=>'checkWard("'+t+'")';
 const hud=at('#roundLabel')+'.textContent.includes("2 人在线")';
 const lap='('+driveKart.toString().replace(/\r?\n/g,' ')+')(13.5,'+courses.kart.length+')';
 const raceWait=flag=>['window.since=Date.now()',...Array.from({length:19},(_,i)=>until(flag+'||Date.now()-window.since>'+((i+1)*11000)))];
 const owner=[install,...auth(1),until(hud),wait(2800),
   ...tap('P'),...hit('[data-app="race"]'),...press('single'),...press('trackkart'),...press('lap1'),
   ...(finish?press('style32'):[]),snap('ward-entry'),...press('create'),until(at('#cupView')+'&&!'+at('#cupView')+'.hidden'),
   wait(900),snap('ward-grid'),wait(2630),...tap('K'),visible('这里不能使用武器'),wait(280),
   until('probe.shots.length===0'),snap('ward-driver-denied'),
   ...(finish?[lap,...raceWait('window._kart.done')]:[wait(1280),snap('ward-race'),wait(4560),...tap('U')]),
   until(at('#clubStandings')),sheet,snap('ward-standings'),...(finish?[wait(4000)]:[]),...hit('[data-netrace="leave"]'),
   off,wait(1250),snap('ward-exit'),wait(3400),faults,...exit
 ];
 const bystander=[install,...auth(2),until('probe.ready'),wait(340),check('spawn'),snap('ward-spawn'),
   until('probe.open&&probe.warps.length'),visible('比赛即将开始'),wait(350),check('relocated'),snap('ward-relocated'),
   ...tap('K'),until('probe.impacts.length>0'),snap('ward-wall'),wait(120),snap('ward-impact'),wait(650),
   check('intercepted'),key('W'),until('probe.pos?.shift===probe.warps.at(-1).shift&&probe.pos.x<'+(crossing.p.x-.31)),
   up('W'),wait(330),check('inside'),...tap('K'),visible('这里不能使用武器'),wait(360),
   check('denied'),snap('ward-denied'),...(finish?raceWait('probe.closed'):[]),until('probe.closed'),wait(350),...tap('K'),wait(850),check('restored'),
   snap('ward-restored'),'JSON.stringify(probe.views)',faults,...exit
 ];
 try{
   const [ownerLog,watchLog]=await Promise.all([
     launch('driver',owner,1100,650),launch('bystander',bystander,1200,720)
   ]);
   const views=rec.views=watchLog.trim().split(/\r?\n/).filter(l=>l.startsWith('{"')&&l.includes('"label":')).map(l=>JSON.parse(l));
   const row=label=>views.find(v=>v.label===label);
   assert(ownerLog.includes(finish?'比赛完成':'退赛'));
   if(finish){
     assert.equal(rec.finish?.[8],courses.kart.stations.length,'failed to cross all lap gates');
     assert.equal(rec.shots[1]?.driver,'race','weapon must recover before results are dismissed')
   }
   assert.deepEqual(rec.starts,[['kart',true,7,6]]);assert(rec.npc>0);
   const moved=rec.warps.find(r=>r[5]);
   assert(moved&&!moved[6]&&moved[4]===arrived[4]+1);
   assert(Math.hypot(moved[1]-end.x,moved[3]-end.z)<.35);
   assert(rec.steps.filter(v=>v[4]>=moved[4]).every(v=>v[2]>.19&&v[2]<.75),'relocated into water or an obstacle');
   assert(rec.inside>=4,'visitor never walked inside');
   assert.equal(views.length,6);
   assert(row('relocated').tip.includes('已移到赛道外'));
   assert(row('denied').tip.includes('这里不能使用武器'));
   assert(row('denied').weapon.includes('手枪'));
   assert.equal(row('intercepted').ammo,row('denied').ammo);
   assert.deepEqual(views.map(v=>v.shots),[0,0,1,1,1,2]);
   assert.equal(row('restored').impacts,1);
   assert.equal(row('restored').acks,2);
   assert.equal(Number(row('restored').ammo),Number(row('denied').ammo)-1);
   assert(rec.flashes.some(q=>q[0]==='街坊2'&&Math.abs(q[1].x-crossing.p.x)<.2&&q[2].x>.99));
   assert.deepEqual(rec.shots.map(q=>[q.active,q.inside,q.before,q.after,q.blocked]),
     [[true,false,20,19,true],[false,false,19,18,false]]);
   assert(track.inside(...rec.shots[1].from.slice(1,4)));
   assert(!ctx.ward.active&&!driver.activity&&!visitor.activity);
   assert.equal(players.size,0)
 }finally{
   clearInterval(sample);motor.join=begin;field.handle=handle;ctx.send=send;
   writeFileSync(join(work,'ward.json'),JSON.stringify({...rec,arrived,end},null,2));
   console.log('WARD',JSON.stringify({starts:rec.starts,npc:rec.npc,warps:rec.warps,inside:rec.inside,shots:rec.shots,flashes:rec.flashes.length}))
 }
}
