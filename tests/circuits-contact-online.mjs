// SHRJY_REAL_WAIT=1 SHRJY_FIXTURE=tests/circuits-contact-online.mjs
// node tests/online-game.mjs custom peer|visitor|solo [kart|gp|up]
// Temporary room only. Two real driver clients use the normal keyboard,
// phone and race packets. For a reproducible straight collision, put the
// second kart on its own side of the next grid row behind the stationary one.
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import tracks from '../hosting/online/race-tracks.mjs';
export default async function run({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
 const mode=process.argv[3]||'peer',track=process.argv[4]||'kart',q=tracks[track];
 const peer=mode==='peer',visitor=mode==='visitor';
 const {ctx}=srv.r,mod=ctx.modules.activity;
 const joinRoom=mod.join,handle=mod.handle,send=ctx.send;
 const first=Date.now(),now=()=>Date.now()-first,grid=q.grid[1],log={mode,track,races:[],poses:[],events:[],spectator:[]};
 if(peer)q.grid[1]=q.grid[2].slice();
 let guest,gridAt=0,placed=false,interval;
 mod.join=p=>{ctx.earn(p,450,'本机碰撞测试');joinRoom(p);if(p.name==='街坊2')guest=p};
 mod.handle=(p,m)=>{
   if(m.t==='activity.drive')log.poses.push([p.name,now(),m.ms,m.x,m.y,m.z,m.speed,m.revision,p.shift]);
   if(m.t==='activity.carContact'||m.t==='activity.recover')log.events.push([now(),'send',p.name,m.t,m.target]);
   return handle(p,m)
 };
 ctx.send=(p,m,...args)=>{
   if(m.t==='activity.race'){gridAt=now();log.races.push([p.name,m.members.length,m.members.map(u=>u.id),m.track])}
   if(['activity.carContact','activity.raceBump','activity.trackHit','activity.reset'].includes(m.t))log.events.push([now(),'receive',p.name,m.t,m]);
   if(m.t==='activity.trackCars')log.streams=(log.streams||0)+1;
   return send(p,m,...args)
 };
 if(visitor)interval=setInterval(()=>{
   if(!guest||!gridAt||now()-gridAt<950)return;
   if(!placed){
     const [x,y,z,a]=q.grid[0];
     placed=ctx.teleport(guest,x+Math.sin(a)*9,y,z-Math.cos(a)*9,a+Math.PI,true)
   }
   log.spectator.push([now(),guest.x,guest.y,guest.z,guest.shift,guest.hp])
 },56);
 const hit=k=>[until(at(k)+'&&!'+at(k)+'.disabled'),click(k)],act=k=>hit('[data-act="'+k+'"]');
 const up=k=>key(k).replace('keydown','keyup'),tap=k=>[key(k),up(k)];
 const begin=until(at('#cupView')+'&&!'+at('#cupView')+'.hidden');
 const go=h=>[
   ...auth(h?1:2),...(peer||visitor?[until(at('#roundLabel')+'.textContent.includes("2 人在线")')]:[]),
   ...tap('P'),...hit('[data-app="race"]'),...act(peer?'team':'single'),...act('track'+track),
   ...(h&&!q.route?act('lap1'):[]),
   ...(peer?[...(h?[...act('all'),...act('create')]:act('join')),...act('ready'),
     ...(h?[until('document.querySelectorAll(".clubSeats i.ready").length===2'),...act('start')]:[])]:act('create')),
   begin,snap('grid-'+h),wait(3170),
   ...(peer&&h||mode==='solo'?[]:[key('W')]),
   wait(1270),snap('contact-'+h),wait(560),snap('after-'+h),wait(850),up('W'),
   ...(mode==='solo'?[wait(1350)]:[]),...tap('U'),until(at('#clubStandings')),sheet,
   ...hit('[data-netrace="leave"]'),until(at('#sheet')+'.hidden'),wait(630),faults,...exit
 ];
 const walk=[...auth(2),until(at('#roundLabel')+'.textContent.includes("2 人在线")'),wait(6400),snap('spectating'),wait(1900),snap('landed'),wait(3250),faults,...exit];
 try{
   const logs=await Promise.all([launch('front',go(true),1060,640),...(mode==='solo'?[]:[launch('back',visitor?walk:go(false),1016,604)])]);
   const test=log.checks=logs.map(l=>l.includes('Check [[],'));
   assert.ok(test.every(Boolean),'client faults');
   assert.equal(log.races.length,peer?2:1);
   assert.ok(log.events.every(a=>!['activity.recover','activity.reset'].includes(a[3])),'unexpected reset');
   const hits=log.events.filter(a=>a[1]==='receive'&&a[3]==='activity.carContact');
   const stats=log.stats=[];
   for(const [user] of log.races){
     const v=log.poses.filter(a=>a[0]===user);
     if(v.length<2)continue;
     const gaps=v.slice(1).map((a,i)=>Math.hypot(a[3]-v[i][3],a[5]-v[i][5])/Math.max(.001,(a[2]-v[i][2])/1000));
     const speeds=v.map(a=>a[6]);
     stats.push([user,speeds.length,Math.max(...speeds),Math.max(...gaps),new Set(v.map(a=>a[8])).size]);
     assert.equal(stats.at(-1)[4],1,'driver position warped');
     assert.ok(Math.max(...gaps)<Math.max(...speeds)*1.35+2.2,'discontinuous position')
   }
   console.log('contacts',hits.length,stats);
   if(peer){
     assert.ok(hits.length&&stats.length===2);
     assert.ok(stats.find(a=>a[0]==='街坊1')[2]>.45,'front car did not move');
     const tail=log.poses.filter(a=>a[0]==='街坊2');
     assert.ok(tail.some((a,i)=>i&&tail[i-1][6]-a[6]>.8),'rear did not slow')
   }else if(visitor){
     assert.ok(log.streams>4&&log.events.some(v=>v[3]==='activity.raceBump'));
     const ys=log.spectator.map(r=>r[2]);
     assert.ok(Math.max(...ys)-Math.min(...ys)>.4,'visitor never left ground');
     assert.equal(new Set(log.spectator.map(r=>r[4])).size,1,'visitor teleported on impact')
   }else assert.ok(hits.some(a=>a[4]?.contact?.loss>0),'AI was not slowed')
 }finally{
   if(interval)clearInterval(interval);
   q.grid[1]=grid;writeFileSync(join(work,'race-contact.json'),JSON.stringify(log,null,2))
 }
}
