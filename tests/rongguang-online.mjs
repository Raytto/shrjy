// SHRJY_FIXTURE=tests/rongguang-online.mjs node tests/online-game.mjs custom
// The fixture uses only the loopback server's synthetic player and phone.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {byStyle} from '../hosting/online/motor-market.mjs';
export default async function({srv,work,origin,auth,launch,wait,snap,until,at,sheet,faults,exit}){
 assert.match(origin,/^http:\/\/127\.0\.0\.1:/);
 const ctx=srv.r.ctx,svc=ctx.modules.motor,receive=svc.handle,joinPlayer=svc.join,log=[];
 const spec=byStyle.get(35);
 let grant=0;
 svc.join=p=>{joinPlayer(p);if(!grant){ctx.earn(p,50000,'本地车库测试');grant=p.cash}};
 svc.handle=(p,m)=>{
   const before=p.cash,result=receive(p,m);
   if(m.t==='motor.buy'||m.t==='motor.deliver'){
     // Stand by the driver's door after the real route finder chooses a
     // kerb. Leave boarding and unboarding to the handset controls.
     ctx.teleport(p,m.x-Math.cos(m.a)*1.94,m.y,m.z-Math.sin(m.a)*1.94,m.a+Math.PI*.5)
   }
   if(!m.t.endsWith('move'))log.push({t:m.t,cash:p.cash,paid:before-p.cash,id:p.ride?.id,seat:p.ride?.seat,
     style:m.style,stored:p.data.motor.garage[35]&&{...p.data.motor.garage[35]}});
   return result
 };
 const tap=selector=>'(()=>{const e='+at(selector)+';if(!e)return "missing:'+selector.replaceAll('"',"'")+'";e.scrollIntoView({block:"nearest",inline:"nearest"});const b=e.getBoundingClientRect(),t=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);if(e.disabled||!t||!e.contains(t))return "blocked:"+e.outerHTML.slice(0,80)+" by "+t?.outerHTML.slice(0,70);e.click();return "tap:"+e.innerText.slice(0,32)})()';
 const mn=(cmd,id)=>tap('[data-mn="'+cmd+'"]'+(id==null?'':'[data-ref="'+id+'"]'));
 const has=sel=>until('Boolean('+at(sel)+')');
 const touch='(()=>{for(const type of ["pointerdown","pointercancel"])document.querySelector("#world").dispatchEvent(new PointerEvent(type,{pointerType:"touch",pointerId:9,isPrimary:true,clientX:innerWidth/2,clientY:innerHeight/2,bubbles:true,cancelable:true}));return true})()';
 const up=until('!document.querySelector(".onPhone")?.getAnimations().some(a=>a.playState==="running")');
 const garage=[has('.ds-grid [data-app="garage"]'),up,tap('.ds-grid [data-app="garage"]'),wait(332)];
 const wheel='(()=>{const q=document.querySelector("#roadGas");if(!q)return "missing:roadGas";let b=q.getBoundingClientRect();window.driveVan=on=>{q.dispatchEvent(new PointerEvent(on?"pointerdown":"pointerup",{pointerType:"touch",pointerId:11,isPrimary:true,clientX:b.x+b.width/2,clientY:b.y+b.height/2,bubbles:true,cancelable:true}));return on};return window.driveVan(true)})()';
 const english='(()=>{window.parkLanguage.set(true);return document.documentElement.lang})()';
 const chinese=english.replace('set(true)','set(false)');
 const tabs='(()=>{const tabs=[...document.querySelectorAll(".mn-tags .onBtn")];return tabs.map(b=>{const box=b.getBoundingClientRect();return [b.innerText,Math.round(box.width),Math.round(box.height),b.scrollWidth>b.clientWidth+1]})})()';
 const actions=[
   ...auth(3),touch,wait(210),tap('#onMobile'),...garage,mn('shop'),wait(271),mn('pick',3),wait(320),sheet,
   tabs,snap('buy-utility'),mn('inspect',35),wait(315),sheet,snap('buy-van'),mn('order'),wait(1230),snap('kerb-van'),
   tap('#mobBoard'),wait(1070),at('#mn-dash')+'.innerText',snap('drive-van'),wheel,wait(1330),
   'window.driveVan(false)',at('#speedBox')+'.innerText',snap('moving-van'),wait(290),tap('#mobBoard'),wait(760),
   snap('out-van'),tap('#onMobile'),...garage,sheet,snap('garage-van'),mn('inspect',35),wait(290),sheet,
   snap('call-van'),mn('order'),wait(1120),tap('#mobBoard'),wait(930),snap('redelivered-van'),
   tap('#mobBoard'),wait(490),english,wait(255),tap('#onMobile'),...garage,sheet,snap('garage-en'),
   mn('inspect',35),wait(340),sheet,snap('call-en'),tap('#onHang'),wait(250),chinese,wait(181),faults,...exit
 ];
 try{
   const out=await launch('van',actions,867,585);
   assert(!/blocked:|missing:/.test(out),'obscured or missing handset target');
   assert.match(out,/蓉光/);assert.match(out,/48,800/);assert.match(out,/Rongguang Minivan/);
   const portrait=[...auth(4),touch,wait(181),english,wait(315),tap('#onMobile'),...garage,
     mn('shop'),wait(260),mn('pick',3),wait(340),sheet,tabs,snap('portrait-shop'),
     mn('inspect',35),wait(310),sheet,snap('portrait-van'),tap('#onHang'),wait(290),
     chinese,wait(320),faults,...exit];
   const second=await launch('portrait',portrait,393,852);
   assert(!/blocked:|missing:/.test(second));assert.match(second,/Utility/);assert.match(second,/Rongguang Minivan/);
   assert.match(second,/5-speed RWD/);
   const buys=log.filter(v=>v.t==='motor.buy'),calls=log.filter(v=>v.t==='motor.deliver');
   assert.equal(buys.length,1);assert.equal(calls.length,1);
   assert.equal(buys[0].style,35);assert.equal(buys[0].cash,grant-spec.price);
   assert.equal(calls[0].paid,spec.delivery);assert.equal(calls[0].stored.color,spec.color);
   const wheel=log.filter(v=>v.t==='motor.board'&&v.seat===0);
   assert.equal(wheel.length,2);assert.notEqual(wheel[0].id,wheel[1].id);
   assert.ok(calls[0].stored.fuel<100,'fuel should drop with a real drive');
   console.log('PASS',JSON.stringify({cash:grant,buy:buys[0],recall:calls[0],boards:wheel.length}))
 }finally{writeFileSync(join(work,'van.json'),JSON.stringify(log,null,2))}
}
