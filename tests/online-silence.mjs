// Hold back all packets on an otherwise healthy WebSocket. Do not send a
// close frame: neither WebSocket ping/pong nor an OS timeout helps the UI.
import {strict as assert} from 'node:assert';
export default async function({srv,sms,auth,launch,wait,at,until,key,click,sheet,snap,exit}){
 const {r}=srv;
 let old,muted,quiet,done,paid,hidden=0;
 const state=[];
 const watch=setInterval(()=>{
   const [p]=r.players.values();if(!p?.started)return;
   if(!old){
     old=p.ws;p.nextSpawn=Date.now()+80000;
     muted=Date.now()+1900;quiet=muted+3400;
     const send=old.send.bind(old);
     old.send=(v,...args)=>{
       const t=Date.now();
       if((t>=muted&&t<muted+970)||t>=quiet){hidden++;return}
       return send(v,...args)
     }
   }
   if(!paid&&Date.now()>quiet+400)paid=r.ctx.earn(p,19,'街区配送测试');
   if(p.ws&&p.ws!==old&&!done)done=Date.now();
   state.push([Date.now()-quiet,!!p.ws,p.ws===old,p.cash,p.x,p.z]);
 },30);
 try{
   const log=await launch('quiet',[...auth(1),wait(3100),snap('short-blip'),key('P'),until(at('#onContent')),sheet,
     until('!'+at('#onLink')+'.hidden'),snap('silent'),until(at('#onLink')+'.hidden'),wait(490),sheet,
     click('#onHang'),wait(500),at('#onCash')+'.textContent',snap('recovered'),...exit],1060,620);
   const gap=done-quiet;
   const start=state[0],last=state.findLast(a=>a[1]);
   const distance=Math.hypot(last[4]-start[4],last[5]-start[5]);
   console.log('SILENT',JSON.stringify({ms:gap,dropped:hidden,distance,cash:last[3],sessions:sms.sent}));
   assert.ok(gap>=3950&&gap<7000);
   assert.ok(distance<.5);
   assert.ok(state.filter(x=>x[0]<0).every(x=>x[2]));
   assert.equal(sms.sent,1);assert.equal(last[3],69);assert.ok(log.includes('¥69'))
 }finally{clearInterval(watch)}
}
