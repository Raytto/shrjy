// SHRJY_FIXTURE=tests/motor-touch.mjs node tests/online-game.mjs custom
// Local WebView2 fixture. Seed the test balance and place the player on the passenger side.
// Controls must be visible and unobscured, including the map list and touch dashboard.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function({srv,work,auth,launch,wait,snap,until,at,sheet,faults,exit}){
 const ctx=srv.r.ctx,svc=ctx.modules.motor;
 const receive=svc.handle,joinPlayer=svc.join,log=[];
 const pickup=new Map();
 svc.join=p=>{joinPlayer(p);ctx.earn(p,260000,'本机购车测试')};
 svc.handle=(p,m)=>{
   if(m.t==='motor.plan')pickup.set(p.id,m.route.slice(0,2));
   const result=receive(p,m);
   if(m.t==='motor.book'){
     const [[x,y,z],[bx,,bz]]=pickup.get(p.id),a=Math.atan2(bx-x,z-bz);
     ctx.teleport(p,x+1.9*Math.cos(a),y,z+1.9*Math.sin(a),a-Math.PI*.5)
   }
   if(m.t==='motor.buy')ctx.teleport(p,m.x+Math.cos(m.a)*1.9,m.y,m.z+Math.sin(m.a)*1.9,m.a-Math.PI*.5);
   if(m.t==='motor.board'&&p.ride?.seat===0)receive(p,{t:'motor.wear',id:p.ride.id,hp:81});
   const r={type:m.t,p:p.name,x:p.x,z:p.z,ride:p.ride,cash:p.cash,style:m.style,action:m.action};
   log.push(r);console.log('action',JSON.stringify(r));return result
 };
 const tap=s=>'(()=>{const e='+at(s)+';if(!e)return "missing:'+s.replaceAll('"',"'")+'";e.scrollIntoView({block:"nearest",inline:"nearest"});const b=e.getBoundingClientRect(),t=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);if(e.disabled||!t||!e.contains(t))return "blocked:"+e.outerHTML.slice(0,70)+" by "+t?.outerHTML.slice(0,90);e.click();return "tap:"+e.innerText.slice(0,28)})()';
 const mn=(cmd,id)=>tap('[data-mn="'+cmd+'"]'+(id==null?'':'[data-ref="'+id+'"]'));
 const has=sel=>until('Boolean('+at(sel)+')');
 const touch='(()=>{for(const type of ["pointerdown","pointercancel"])document.querySelector("#world").dispatchEvent(new PointerEvent(type,{pointerType:"touch",pointerId:9,isPrimary:true,clientX:innerWidth/2,clientY:innerHeight/2,bubbles:true,cancelable:true}));return true})()';
 const hud=at('#mn-dash')+'.innerText';
 // A hidden target can have a bounding box while the handset is still
 // sliding onto the screen. Hit-test only after the actual animation.
 const up=until('!document.querySelector(".onPhone")?.getAnimations().some(a=>a.playState==="running")');
 const phone=[tap('#onMobile'),has('#onContent'),up];
 const actions=(id,tag)=>[
   ...auth(id),touch,wait(400),snap(tag+'-street'),...phone,tap('[data-app="taxi"]'),mn('map'),has('#atlasCanvas'),
   tap('#guideOpen'),wait(150),tap('[data-kind="charge"]'),wait(300),snap(tag+'-map'),tap('[data-site="86002"]'),wait(260),
   has('#atlasFare[data-state=ready]'),sheet,snap(tag+'-fare'),tap('#atlasFare'),wait(980),hud,snap(tag+'-pickup'),tap('#mobBoard'),
   wait(900),hud,snap(tag+'-cab'),mn('skip'),wait(200),mn('pay'),wait(720),snap(tag+'-arrive'),
   ...phone,tap('.ds-grid [data-app="garage"]'),tap('[data-mn="shop"]'),mn('inspect',28),sheet,snap(tag+'-car'),mn('order'),wait(760),tap('#mobBoard'),
   wait(770),hud,snap(tag+'-driver'),mn('visit'),has('[data-mn="repair"]'),up,sheet,snap(tag+'-station'),mn('repair'),wait(700),tap('#mobBoard'),wait(600),...phone,tap('.ds-grid [data-app="garage"]'),mn('rates',28),
   wait(660),sheet,snap(tag+'-rates'),tap('#onHang'),wait(220),faults,...exit];
 async function play(id,tag,w,h){
   const out=await launch(tag,actions(id,tag),w,h);
   assert(!/blocked:|missing:/.test(out),'A touch target was obscured or missing');
   const rows=log.filter(v=>v.p==='街坊'+id);
   assert(rows.some(v=>v.type==='motor.board'&&v.ride?.seat===1),'no taxi seat');
   assert(rows.some(v=>v.type==='motor.skip'&&v.z<-3000&&!v.ride),'skip missing');
   assert(rows.some(v=>v.type==='motor.buy'&&v.style===28&&v.cash<50000),'purchase missing');
   assert(rows.some(v=>v.type==='motor.board'&&v.ride?.seat===0),'no driver seat');
   assert(rows.filter(v=>v.type==='motor.rates'&&v.style===28).length===2,'missing charger or garage quote');
   assert(rows.some(v=>v.type==='motor.service'&&v.action==='repair'&&v.cash<rows.find(v=>v.type==='motor.buy').cash),'repair was not billed');
 }
 try{
   await play(4,'phone',852,393);
   await play(5,'landscape',812,375);
 }finally{writeFileSync(join(work,'touch.json'),JSON.stringify(log,null,2))}
}
