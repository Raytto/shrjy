// Measure real DOM, GPU submission and network events without changing the web asset.
// SHRJY_FIXTURE=tests/street-timing.mjs SHRJY_REAL_WAIT=1 node tests/online-game.mjs custom 3
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
function inspect(type){
 if(location.hostname!=='127.0.0.1')throw Error('requires local QA');
 const $=s=>document.querySelector(s),now=()=>Math.round(performance.now()*10)/10;
 if(!window.timingInstalled){
   window.timingInstalled=true;
   const WS=window.WebSocket;
   window.WebSocket=class extends WS{
     constructor(...args){
       super(...args);
       this.addEventListener('message',e=>{
         if(typeof e.data!=='string'||!e.data.includes('"welcome"'))return;
         const m=JSON.parse(e.data);
         if(m.t==='welcome'){window.audit.packet=now();window.audit.spawn=[m.me.x,m.me.y,m.me.z]}
       })
     }
     send(data){
       if(typeof data==='string'&&data.startsWith('{"t":"join"'))window.audit.join=now();
       return super.send(data)
     }
   };
   const boot=window.siegeBoot;
   window.siegeBoot=(p,title)=>{
     const a=window.audit;
     if(a&&p>=81&&(!a.stages.length||p===100||Math.floor(p)!==Math.floor(a.stages.at(-1)[1])||a.stages.at(-1)[2]!==title&&p>=87))a.stages.push([now(),p,title]);
     return boot(p,title)
   };
   document.addEventListener('click',e=>{
     let id=e.target.closest('button')?.id;
     if(id&&['joinOnline','onVerify','onGo','onCreate','onSend'].includes(id))window.audit[id]=now()
   },true);
   new MutationObserver(()=>{
     const a=window.audit;
     if(!a)return;
     if(!a.login&&$('#onTel'))a.login=now();
     if(!a.welcome&&$('#onEdit'))a.welcome=now();
     if(!a.wardrobe&&$('#onGo')&&!$('#onEdit'))a.wardrobe=now();
     if(!a.street&&$('#splash').dataset.stage==='street'&&a.onGo)a.street=now();
     const el=$('#onProgress');
     if(el&&a.progress.at(-1)?.[1]!==el.textContent)a.progress.push([now(),el.textContent])
   }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-stage']});
   function sample(){
     const a=window.audit;
     if(a?.street&&a.frames.length<900)a.frames.push(now());
     requestAnimationFrame(sample)
   }
   requestAnimationFrame(sample)
 }
 window.audit={type,stages:[],frames:[],progress:[],page:now()};
 return true
}
export default async function({work,launch,auth,exit,click,wait,until,at,fill,streetPhone,snap}){
 const actions=[],count=Math.max(1,Math.min(5,Number(process.argv[3])||3));
 const hook=t=>'('+inspect.toString().replace(/\r?\n/g,' ')+')("'+t+'")';
 const ready=until(at('#joinOnline')),phone=streetPhone();
 function enter(type,i){
   actions.push(ready,hook(type),click('#joinOnline'));
   if(type==='manual')actions.push(until(at('#onTel')),fill('#onTel','13900000006'),click('#onSend'),until(at('#onStatus')+'.textContent.includes("已发送")'),fill('#onCode','198642'),click('#onVerify'));
   actions.push(until(at('#onEdit')),click('#onGo'),...phone,wait(type==='again'?900:5400),'window.audit',...exit,wait(390))
 }
 const refresh=['location.reload()||true',wait(650),until('!window.timingInstalled&&document.querySelector("#joinOnline")')];
 actions.push(ready,hook('new'),...auth(6).filter(s=>!s.startsWith(':grab ')),wait(900),'window.audit',...exit,wait(420));
 for(let i=0;i<count;i++){
   actions.push(...refresh);enter('cold',i);enter('again',i)
 }
 if(count>=3){actions.push(wait(5500),until(at('#profileBadge')),click('#profileBadge'),click('[data-account=leave]'),until('!'+at('#profileBadge')),...refresh);enter('manual',0)}
 const log=await launch('entry',actions,1280,720);
 return summarize(log,work,count)
}
export function summarize(log,work,count){
 const rows=log.split(/\r?\n/).filter(s=>s.startsWith('{')&&s.includes('"frames":[')).map(s=>JSON.parse(s));
 writeFileSync(join(work,'timing.json'),JSON.stringify(rows,null,2));
 assert.equal(rows.length,2*count+(count>=3?2:1));
 const summary=rows.map(a=>{
   const d=a.frames.slice(1).map((v,i)=>v-a.frames[i]).sort((a,b)=>a-b);
   assert.ok(a.join&&a.packet>=a.join&&a.street&&d.length>12);
   if(a.type!=='new')assert.ok(a.welcome>=a.packet);
   const ms=x=>Math.round(x);
   return {type:a.type,joinWelcome:a.welcome?ms(a.welcome-a.join):null,click:ms(a.joinOnline),join:ms(a.join-a.joinOnline),response:ms(a.packet-a.join),welcome:a.welcome?ms(a.welcome-a.joinOnline):null,first:ms(a.frames[0]-a.onGo),n:d.length,p50:ms(d[Math.floor(.5*d.length)]),p95:ms(d[Math.floor(.95*d.length)]),p99:ms(d[Math.floor(.99*d.length)]),max:ms(d.at(-1)),over50:d.filter(x=>x>50).length,over100:d.filter(x=>x>100).length,progress:a.progress.length}
 });
 console.table(summary);
 writeFileSync(join(work,'summary.json'),JSON.stringify(summary,null,2))
}
