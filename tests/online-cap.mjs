import {loopbackPost} from './loopback-post.mjs';
// 60 authenticated localhost WebSockets, one earlier waiter and a renderer.
// Only a fake delivery adapter may be used. A real visitor is never contacted.
import {openAccounts} from '../hosting/online/accounts.mjs';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {WebSocket} from '../hosting/online/node_modules/ws/wrapper.mjs';
export default async function({streetPhone,srv,work,origin,sms,auth,launch,at,click,snap,until,wait,sheet,exit}){
 assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
 // The local proxy fixtures represent distinct players. Keep SMS throttles on.
 const post=(t,body,i=0)=>loopbackPost(origin,t,body,i);
 const clients=[];
 let joined=0,last,advance=false,waited=0,front,peak=0;
 const monitor=setInterval(()=>{
   peak=Math.max(peak,srv.r.players.size);
   if(advance){
     if(!waited&&srv.r.queue.count===2)waited=Date.now();
     if(waited&&Date.now()-waited>2300&&front.readyState===1)front.send('{"t":"quit"}');
     if(waited&&Date.now()-waited>4900){advance=false;clients.pop().send('{"t":"quit"}')}
   }
   const p=[...srv.r.players.values()].find(p=>p.name==='街坊1');
   if(!p?.started||!p.ws)return;
   if(p!==last){last=p;joined++}
   // The last client may still be decoding the city or looking at the phone
   // when the room receives its first heartbeat. Wait for actual street UI.
   if(joined===1&&existsSync(join(work,'playing.png'))){
     p.lastInput=Date.now()-601000
   }else if(joined===2&&existsSync(join(work,'returned.png'))){
     p.hidden=Date.now()-121000
   }
 },60);
 try{
   for(let i=0;i<60;i++){
     const phone='139000123'+String(i).padStart(2,'0');
     const ip='127.0.0.'+(i+1);
     let ticket;
     if(!i){
       // A returning device from the previous day plus 59 fresh logins
       // leaves the existing hourly SMS allowance intact for place #61.
       const old=openAccounts(work,sms,()=>Date.now()-86410000);
       try{
         await old.auth('send',{phone},ip);
         const {proof}=await old.auth('verify',{phone,code:'198642'},ip);
         const token=old.bind((await old.auth('register',{proof,name:'试跑0',avatar:0},ip)).ticket);
         const reply=await fetch(origin+'/online/recall',{headers:{origin,'Content-Type':'application/json',cookie:'__Host-shrjy_device='+token},method:'POST',body:'{}'});
         ticket=(await reply.json()).ticket
       }finally{old.close()}
     }else{
       assert.equal((await post('send',{phone},i)).status,200);
       const {proof}=await (await post('verify',{phone,code:'198642'},i)).json();
       ticket=(await (await post('register',{proof,name:'试跑'+i,avatar:i%8},i)).json()).ticket
     }
     assert.ok(ticket,'ticket '+i);
     const ws=new WebSocket(origin.replace('http:','ws:')+'/online/ws',{origin});clients.push(ws);
     await once(ws,'open');const ready=once(ws,'message');
     ws.send(JSON.stringify({t:'join',ver:1,zones:1,ticket}));
     const first=JSON.parse((await ready)[0]);assert.equal(first.t,'welcome')
   }
   assert.equal(srv.r.players.size,60);assert.equal(sms.sent,60);
   assert.equal(new Set([...srv.r.players.values()].map(p=>p.slot)).size,60);
   assert.equal((await post('send',{phone:'13900000001'})).status,409);
   assert.equal((await post('recall',{})).status,409);
   front=new WebSocket(origin.replace('http:','ws:')+'/online/ws',{origin});
   await once(front,'open');const queued=once(front,'message');front.send('{"t":"queue"}');
   assert.equal(JSON.parse((await queued)[0]).ahead,0);
   const rank=(n,total)=>until(at('#onQueuePosition')+'?.textContent==="'+n+'"&&'+at('#onQueueSize')+'?.textContent==="'+total+'"&&'+at('#onQueueSize')+'?.offsetWidth>0');
   const fits=until('(()=>{const b='+at('#onFree')+',r=b.getBoundingClientRect(),c=b.closest(".onAuth");return r.top>0&&r.bottom<=innerHeight&&c.clientWidth>=c.scrollWidth-1&&c.clientHeight>=c.scrollHeight-1})()');
   const out=await launch('full',[until(at('#joinOnline')),click('#joinOnline'),rank(2,2),fits,
     sheet,snap('full'),':viewport 568 320',wait(340),fits,snap('full-tiny'),
     click('#onBack'),until(at('#joinOnline')),click('#sheet [data-language]'),wait(330),
     click('#joinOnline'),rank(2,2),wait(260),fits,sheet,snap('full-en'),click('#onFree'),
     until(at('#splash')+'.dataset.stage==="street"'),wait(380),
     '!document.getElementById("sheet").classList.contains("entry")',snap('unlimited')],980,560);
   assert.ok(out.includes('当前在线人数过多，正在排队中')&&out.includes('当前排在第'));
   assert.ok(out.includes('Your position')&&out.includes('in line')&&out.includes('Online is busy.'));
   assert.equal(sms.sent,60);assert.equal(srv.r.players.size,60);
   assert.equal(srv.r.queue.count,1);advance=true;
   const rejoin=[click('#joinOnline'),until(at('#onGo')),click('#onGo'),...streetPhone()];
   function inspectReason(){
     const note=document.querySelector('.modeSelect #modeNotice[role=status]');
     if(!note)return null;
     const r=note.getBoundingClientRect(),panel=note.closest('.pausePanel').getBoundingClientRect();
     const buttons=[...document.querySelectorAll('.modeSelect button[data-go]')];
     const visible=note.checkVisibility({visibilityProperty:true,opacityProperty:true})&&r.width>0&&r.height>0
       &&r.top>=Math.max(0,panel.top)-1&&r.bottom<=Math.min(innerHeight,panel.bottom)+1
       &&r.left>=Math.max(0,panel.left)-1&&r.right<=Math.min(innerWidth,panel.right)+1&&note.scrollWidth<=note.clientWidth+1;
     const clear=buttons.length===4&&buttons.every(btn=>{
       const p=btn.getBoundingClientRect();
       return r.bottom<=p.top&&btn.contains(document.elementFromPoint(p.x+p.width/2,p.y+p.height/2))
     });
     return {reason:note.innerText,viewport:[innerWidth,innerHeight],visible,clear}
   }
   const inspect='('+String(inspectReason).replace(/\s*\n\s*/g,' ')+')()';
   const toMenu=[until(at('#joinOnline')),wait(250),inspect];
   const login=auth(1);
   const log=await launch('last',[...login.slice(0,3),rank(2,2),sheet,snap('behind'),rank(1,1),sheet,snap('next'),...login.slice(3),snap('playing'),...toMenu,snap('idle'),...rejoin,snap('returned'),...toMenu,snap('background'),
      ':viewport 568 320',click('#sheet [data-language]'),wait(3900),inspect,snap('background-en'),
      click('#sheet [data-language]'),':viewport 990 610',wait(300),inspect,
      ...rejoin,wait(1420),...exit,until('!'+at('#modeNotice'))],990,610);
   assert.ok(log.includes('你是下一位'));
   const rows=log.split(/\r?\n/).filter(s=>s.startsWith('{')).map(JSON.parse).filter(v=>Object.hasOwn(v,'reason'));
   assert.deepEqual(rows.map(v=>v.reason),['长时间无操作，已保存进度并离线','后台停留过久，已保存进度并离线',
     'Disconnected after time in the background. Progress saved.','后台停留过久，已保存进度并离线']);
   assert.deepEqual(rows[2].viewport,[568,320]);
   for(const row of rows)assert.ok(row.visible&&row.clear,JSON.stringify(row));
   assert.equal(joined,3);assert.equal(sms.sent,61);
   assert.equal(srv.r.players.size,59);assert.equal(peak,60);assert.equal(srv.r.queue.count,0);
   console.log('CAP 60, 61/62 queue, free bypass, CN + EN, rank/total 2/2 -> 1/1 -> auto login, idle, hidden, rejoins',joined,'peak',peak)
 }finally{
   clearInterval(monitor);
   front?.terminate();
   await Promise.all(clients.map(async w=>{
     if(w.readyState!==1)return;
     const done=once(w,'close');w.send('{"t":"quit"}');await done
   }))
 }
}
