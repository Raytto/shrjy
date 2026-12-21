// SHRJY_FIXTURE=tests/motor-map-play.mjs node tests/online-game.mjs custom [valet | range | pass]
// Real WebView2, front door, room, guard, fare and wallet. The fixture
// only supplies an owned vehicle, fuel, account balance and starting bay.
import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {skipFee,fare} from '../hosting/online/motor-market.mjs';

export default async function({srv,work,auth,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
 const ctx=srv.r.ctx,motor=ctx.modules.motor,handle=motor.handle,joinRoom=motor.join,pay=ctx.pay;
 const start={x:-734.7,z:-6112.6,y:10.05,a:-.025};
 let fuel,events,bills,owner;
 motor.join=p=>{
   owner=p;p.data.motor={garage:{3:{hp:92,fuel}}};
   joinRoom(p);p.nextSpawn=Date.now()+180000;ctx.earn(p,5000,'本地地图叫车测试');
   ctx.teleport(p,start.x,start.y,start.z,start.a)
 };
 motor.handle=(p,m)=>{
   if(m.t==='motor.deliver')Object.assign(m,start);
   const result=handle(p,m);
   if(m.t==='motor.deliver')ctx.teleport(p,m.x-1.9*Math.cos(m.a),m.y,m.z-1.9*Math.sin(m.a),m.a+Math.PI/2);
   if(m.t!=='motor.clearance'){
     const len=m.route?.reduce((n,a,i,arr)=>i?n+Math.hypot(a[0]-arr[i-1][0],a[2]-arr[i-1][2]):0,0);
     const e={t:m.t,ref:m.mapRef,site:m.site,price:m.price,id:m.id,park:m.park,len,seat:p.ride?.seat,car:p.ride?.id,
       cash:p.cash,x:p.x,y:p.y,z:p.z,stop:m.route?.at(-1)};
     events.push(e);console.log('ride',JSON.stringify(e))
   }
   return result
 };
 ctx.pay=(p,n,...rest)=>{const ok=pay(p,n,...rest);if(ok)bills.push(n);return ok};
 const unlock=[at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(300),
   at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(150)];
 const shown=s=>until('!!'+at(s)+'?.offsetWidth');
 const press=k=>[key(k),'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))'];
 const mn=(op,id)=>click('[data-mn="'+op+'"]'+(id?'[data-ref="'+id+'"]':''));
 const dash=at('#mn-dash')+'.innerText',bubble=at('#atlasFare')+'.innerText';
 const opts=process.argv.slice(3);
 for(const task of opts.length?opts:['valet','range']){
   const drive=task==='valet',mountain=task==='pass',tag='ride-'+task;
   fuel=drive?91:1;events=[];bills=[];
   const ready=shown('#atlasFare[data-state="ready"][data-ride="'+(drive?'valet':'taxi')+'"]');
   const viaPhone=[...press('P'),shown('[data-app="taxi"]'),click('[data-app="taxi"]'),shown('[data-mn="map"]:not(:disabled)'),mn('map')];
   const destination=mountain?'(()=>{const s=[...document.querySelectorAll("[data-site]")].find(p=>/龙泉下山|山泉镇折返场/.test(p.textContent));if(!s)throw Error("Missing pass");s.click();return s.textContent})()':click('[data-site="1675"]');
   const tap='(()=>{const c=document.querySelector("#atlasCanvas"),r=c.getBoundingClientRect();for(const type of ["pointerdown","pointerup"])c.dispatchEvent(new PointerEvent(type,{pointerId:7,pointerType:"touch",isPrimary:true,button:0,bubbles:true,cancelable:true,clientX:r.left+r.width*.52,clientY:r.top+r.height*.51}));return true})()';
   try{
     const log=await launch(tag,[...auth(drive?2:3),...press('P'),shown('#onContent'),click('[data-app="garage"]'),
       wait(160),mn('inspect',3),mn('order'),wait(700),...unlock,...rideSteps(until,'驾驶'),wait(690),dash,
       ...(mountain?viaPhone:press('M')),shown('#atlasCanvas'),wait(290),at('#guideOpen:not([hidden]),#guideList:not([hidden])')+'?.click()||true',
       wait(220),destination,wait(1060),bubble,snap(tag+'-site'),ready,
       click('#mapPick'),tap,wait(1020),bubble,snap(tag+'-fare'),ready,
       '(()=>{const b=document.querySelector("#atlasFare");b.click();b.click();return true})()',
       until('!'+at('#atlasCanvas')),wait(390),...unlock,wait(780),dash,snap(tag+'-meet'),
       ...(drive?[]:[until(dash+'.includes("坐车")'),...rideSteps(until,'坐车'),wait(420)]),
       shown('#mn-dash [data-mn="skip"]'),wait(1300),dash,snap(tag+'-route'),
       mn('skip'),wait(280),sheet,snap(tag+'-confirm'),mn('pay'),wait(890),dash,
       snap(tag+'-end'),...(drive?[wait(490),snap(tag+'-fold'),wait(750),snap(tag+'-away')]:[]),faults,...exit],1152,678);
     const req=events.filter(e=>e.t===(drive?'motor.valet':'motor.book'));
     assert.equal(req.length,1);
     const plan=events.findLast(e=>e.t===(drive?'motor.valetPlan':'motor.plan'));
     assert(plan?.len>5000);assert.equal(plan.seat,0);
     assert.equal(events.filter(e=>e.t==='motor.skip').length,1);
     const end=events.find(e=>e.t==='motor.skip');
     assert(mountain?end.x>22850&&end.y>268:end.z< -11500&&Math.abs(end.x)<2000);
     if(drive){
       assert.equal(req[0].site,null);assert.equal(req[0].price,bills[1]);
       assert.equal(end.car,req[0].id);assert.equal(end.seat,0);
       assert.match(log,/代驾去这里/);assert(!events.some(e=>e.t==='motor.workshop'))
     }else{
       assert.match(log,/续航不足/);assert.equal(req[0].park,plan.car);
       assert.equal(end.car,undefined)
     }
     assert.match(log,/跳过另付 ¥100/);
     assert.equal(bills.length,3);assert.equal(bills[2],skipFee);
     assert.equal(bills[1],fare(0,plan.len));
     console.log('PASS',task,{bills,metres:plan.len,seat:end.seat,stop:[end.x,end.y,end.z]})
   }finally{
     writeFileSync(join(work,tag+'.json'),JSON.stringify({events,bills,finalCash:owner?.cash}))
   }
 }
}
