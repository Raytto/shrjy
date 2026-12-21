// Two packaged clients. A loopback room positions them, then all speech
// crosses the real server message handler. Never submit to a live site.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function run({srv,work,auth,launch,wait,snap,until,at,click,fill,exit,faults}){
 const {ctx,players}=srv.r,raw=ctx.send,steps=[];
 console.log('CHAT',work);
 let ready=false;
 ctx.send=(p,m,...rest)=>{
   const packet=typeof m==='string'&&m.startsWith('{"t":"street.chat')?JSON.parse(m):m;
   if(packet.t?.startsWith('street.chat'))steps.push({user:p.name,at:Date.now(),text:packet.text,reason:packet.reason,until:packet.until});
   return raw(p,m,...rest)
 };
 const watcher=setInterval(()=>{
   const seats=Array.from(players.values());
   const a=seats.find(p=>p.name==='街坊1'),b=seats.find(p=>p.name==='街坊2');
   if(ready||!a?.started||!b?.started)return;
   ready=true;
   a.nextSpawn=b.nextSpawn=Date.now()+95000;
   ctx.teleport(b,a.x+Math.sin(a.a)*6.5,a.y,a.z-Math.cos(a.a)*6.5,a.a+Math.PI);
   ctx.earn(a,200,'local chat QA');ctx.earn(b,200,'local chat QA')
 },40);
 const both=[until(at('#onCash')+'.textContent.includes("250")'),wait(790),until(at('#streetChat:not([hidden])'))];
 const hit=s=>[until(at(s)),'(()=>{const b='+at(s)+';b.scrollIntoView({block:"nearest",behavior:"instant"});const r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return [b.id||b.innerText,!!hit&&b.contains(hit),r.width,r.height]})()',click(s),wait(75)];
 const pop=[...hit('#streetChat'),until(at('#nearChat:not([hidden])')),wait(170)];
 const closed=until(at('#nearChat[hidden]'));
 const line=(id,value)=>until(at('.chatBalloon[data-side="'+id+'"]:not([hidden])')+'?.textContent==='+JSON.stringify(value));
 const state=n=>'(()=>{const arr=s=>Array.from(document.querySelectorAll(s)),rect=b=>{const r=b.getBoundingClientRect();return [b.textContent,Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]};return {phase:'+JSON.stringify(n)+',view:[innerWidth,innerHeight],clip:document.getElementById("ammo").textContent,text:document.getElementById("chatText").value,visible:arr(".chatBalloon:not([hidden])").map(rect),bars:arr("#raidNav button:not([hidden])").map(rect),bubbles:arr(".chatBalloon").length,focus:document.activeElement?.id}})()';
 const say=text=>[...pop,fill('#chatText',text),...hit('#chatSend'),closed];
 const a='走吧，这里(＾▽＾)！',b='牛逼！<b>跟我走</b>';
 // Keep the stick and RT down through cancellation. Consume both until release.
 const pad='(()=>{const p={mapping:"standard",index:0,id:"Test Pad",connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};Object.defineProperty(document,"hasFocus",{value:()=>true,configurable:true});Object.defineProperty(navigator,"getGamepads",{value:()=>[p],configurable:true});window.chatPad=(...bits)=>{p.axes[1]=bits.length?-1:0;p.buttons.forEach((b,i)=>{b.pressed=bits.includes(i);b.value=b.pressed?1:0});return true};return true})()';
 const reader=[...auth(1),...both,state('start'),snap('reader-start'),
   line('peer',a),state('hello'),snap('reader-first'),
   line('peer',b),state('replacement'),snap('reader-second'),
   wait(7500),state('still-here'),snap('reader-later'),wait(3100),state('expired'),
   ':viewport 568 320',wait(500),...pop,state('tiny'),snap('chat-tiny'),...hit('#nearChat [data-close]'),closed,
   pad,wait(160),...pop,fill('#chatText','取消这句话'),state('typed'),
   'chatPad(7,15)',wait(370),until(at('#nearChat:not([hidden])')),state('held'),
   'chatPad(1,7,15)',closed,wait(340),state('cancelled'),'chatPad()',wait(175),...exit,faults];
 const writer=[...auth(2),...both,wait(360),state('before'),snap('sender-start'),
   ...pop,fill('#chatText','走吧，！'),at('#chatText')+'.setSelectionRange(3,3)',
   ...hit('#chatPhrases button[aria-label="这里"]'),snap('chat-words'),
   ...hit('[data-chat-tab=faces]'),...hit('#chatPhrases button[aria-label="笑"]'),
   state('composed'),snap('chat-faces'),...hit('#chatSend'),closed,
   line('self',a),state('accepted'),snap('sender-hello'),wait(2100),
   ...say(b),line('self',b),state('changed'),snap('sender-next'),wait(1420),
   ...say('竞选宣传'),wait(530),state('blocked'),snap('chat-filter'),wait(9300),
   ...exit,wait(380),faults];
 try{
   const logs=await Promise.all([launch('read',reader,1180,690),launch('write',writer,844,390)]);
   const samples=logs.flatMap(log=>log.split(/\r?\n/).filter(x=>x.startsWith('{')&&x.includes('"phase":')).map(x=>JSON.parse(x)));
   const r=Object.fromEntries(samples.map(item=>[item.phase,item]));
   assert.equal(r.composed.text,a);assert.equal(r.accepted.text,'');
   for(const s of ['hello','replacement','still-here','accepted','changed','blocked']){
     assert.equal(r[s].bubbles,1,s);assert.equal(r[s].visible.length,1,s);
     const [msg,x,y,w,h]=r[s].visible[0];assert.equal(msg,s==='hello'||s==='accepted'?a:b);
     assert(x>=0&&y>=0&&x+w<=r[s].view[0]&&y+h<=r[s].view[1]);
   }
   assert.equal(r.held.text,'取消这句话');assert.equal(r.cancelled.text,'');
   assert(r.typed.clip.length>0);assert.equal(r.typed.clip,r.held.clip);assert.equal(r.typed.clip,r.cancelled.clip);
   assert.equal(r.expired.bubbles,0);assert.equal(steps.length,5);
   assert.equal(steps.at(-1).reason,'blocked');
   assert.equal(steps.filter(s=>s.text===a).length,2);assert.equal(steps.filter(s=>s.text===b).length,2);
   for(const s of steps.filter(s=>s.text))assert(Math.abs(s.until-s.at-10000)<100);
   for(const log of logs)assert(!/\["(?:chatSend|streetChat|常用语|颜文字|这里|笑)",false/.test(log));
   assert.equal(players.size,0);console.log('CHAT PASS',steps.length,samples.length)
 }finally{clearInterval(watcher);ctx.send=raw;writeFileSync(join(work,'chat-result.json'),JSON.stringify(steps,null,2))}
}
