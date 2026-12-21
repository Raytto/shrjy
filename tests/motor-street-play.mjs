// SHRJY_FIXTURE=tests/motor-street-play.mjs node tests/online-game.mjs custom [2|16|23] [touch] [drive] [bank] [follow]
// Isolated WebView2 + loopback only. Park an unowned street car and fund
// the fixture. Boarding, travel, fitting, sign-in and post-login garage
// inspection use the normal game controls and room handlers.
import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import sites from '../hosting/online/motor-stops.mjs';
import {bay,approach} from '../hosting/online/workshop-bays.mjs';
import {byStyle,skipFee} from '../hosting/online/motor-market.mjs';
import {partsFor} from '../hosting/online/motor-tuning.mjs';

function controls(touch){
 const find=s=>document.querySelector(s);
 const steps=[];
 function tap(s,world=false){
   const e=find(s),r=e.getBoundingClientRect();
   const x=r.left+r.width*.5,y=r.top+r.height*.5,h=document.elementFromPoint(x,y);
   if(!e.contains(h)||e.disabled)throw Error('target blocked '+s+' by '+(h?.id||h?.className));
   steps.push([s,e.innerText?.slice(0,92),r.x,r.y,r.width,r.height]);
   if(touch||world)for(const phase of ['down','up'])e.dispatchEvent(new PointerEvent('pointer'+phase,{
     pointerType:'touch',pointerId:13,buttons:phase==='up'?0:1,isPrimary:true,clientX:x,clientY:y,bubbles:true,cancelable:true
   }));
   if(!world)e.click();
   return steps.at(-1)
 }
 window.roadAudit={tap,steps};
 return [innerWidth,innerHeight,devicePixelRatio]
}
export default async function({srv,work,origin,auth,streetPhone,launch,wait,snap,until,at,click,key,sheet,faults,exit}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const ctx=srv.r.ctx,{motor,zone}=ctx.modules;
 const original={join:motor.join,handle:motor.handle,tick:motor.tick,pay:ctx.pay};
 const style=Number(process.argv[3]||2),touch=process.argv.includes('touch'),skip=!process.argv.includes('drive');
 const spec=byStyle.get(style),station=sites[process.argv.includes('bank')?0:17],to=bay(station),q=approach(station);
 const id='c.street-check-'+style,point={x:q.x-50*Math.sin(q.a),z:q.z+50*Math.cos(q.a),a:q.a,y:q.y||0};
 const charges=[],events=[],positions=[],profiles=[];
 let player;
 motor.join=p=>{
   player=p;
   original.join(p);p.nextSpawn=Date.now()+150000;
   profiles.push(structuredClone(p.data.motor?.garage||{}));
   if(profiles.length>1)return;
   ctx.earn(p,8500,'本机街区车改装验证');
   const {x,y,z,a}=point;
   assert(zone.park([id,x,y,z,a,style,0xd44632,95,83,0,0,0,0,0,0,0,0,0,0]));
   assert(ctx.teleport(p,x-Math.cos(a)*1.89,y,z-Math.sin(a)*1.89,a+Math.PI*.5))
 };
 ctx.pay=(p,n,...rest)=>{const ok=original.pay(p,n,...rest);if(ok)charges.push(n);return ok};
 motor.handle=(p,m)=>{
   const result=original.handle(p,m);
   if(!['motor.clearance','motor.wear'].includes(m.t))events.push({cmd:m.t,id:m.id||p.ride?.id,site:m.site,style:m.style,price:m.price,
     seat:p.ride?.seat,garage:structuredClone(p.data.motor?.garage?.[style]),loader:m.route?.length,paid:p.cash,
     ...(m.t==='motor.tune'?{live:motor.raceCar(p),owned:motor.garageCar(p,style)}:{})});
   return result
 };
 motor.tick=(dt,t)=>{
   original.tick(dt,t);
   if(player?.ride)positions.push([t,player.ride.id,player.ride.seat,player.x,player.z])
 };
 const up=k=>key(k).replace('keydown','keyup'),press=k=>[key(k),up(k)];
 const on=s=>until('!!'+at(s)+'?.offsetWidth');
 const selector=cmd=>'[data-mn="'+cmd+'"]';
 const bayButton=cmd=>'[data-bay="'+cmd+'"]';
 const tap=(s,pause=245)=>[on(s),at(s)+'.scrollIntoView({block:"nearest",inline:"nearest"})',wait(175),'roadAudit.tap('+JSON.stringify(s)+')',wait(pause)];
 const phone=()=>[...(touch?tap('#onMobile'):press('P')),...tap('[data-app="garage"]')];
 const enable=()=>touch?['roadAudit.tap("#world",true)',wait(400)]:[];
 const dash=at('#mn-dash')+'.innerText';
 const whole=at('#onContent')+'.innerText';
 const plan=selector('valetPlan');
 const shots=['street','current','quote','approach','journey','shop','fitted','after-sign-in'];
 const handler='('+controls.toString().replace(/\r?\n/g,' ')+')('+touch+')';
 const drive=touch?tap('#mobBoard',920):[...rideSteps(until,style===15?'骑车':'驾驶'),wait(920)];
 const close=touch?tap('#modeButton',480):[...press('H'),wait(470)];
 const logout=[...close,click('[data-go="disconnect"]'),until(at('#joinOnline')),wait(440)];
 try{
   const steps=[...auth(2).filter(s=>!s.startsWith(':grab ')),handler,...enable(),wait(610),snap('street'),
     ...drive,...(process.argv.includes('follow')?tap('#camToggle',380):[]),dash,snap('wheel'),...phone(),whole,snap('current'),
     'JSON.stringify([...document.querySelectorAll(".mn-app [data-mn]")].map(el=>el.dataset.mn))',
     ...tap(plan),on(selector('valet')),whole,snap('quote'),...tap(selector('valet'),760),
     at('#mn-dash')+'.dataset.approach||"missing"',dash,snap('approach'),
     on('#mn-dash '+selector('skip')),wait(780),dash,snap('journey'),
     ...(skip?[...tap('#mn-dash '+selector('skip')),whole,snap('skip'),...tap(selector('pay'))]:[]),
     on('#bayRoom'),wait(330),at('#bayMessage')+'.innerText',snap('shop'),
     ...tap(bayButton('pick-4')),at('#bayMessage')+'.innerText',at('#bayTotal')+'.innerText',snap('order'),
     ...tap(bayButton('pay')),until(at('#bayMessage')+'.innerText.includes("已装临时车")'),
     at('#bayMessage')+'.innerText',at('#bayTotal')+'.innerText',snap('fitted'),...tap(bayButton('exit')),wait(530),
     ...(touch?tap('#mobBoard',650):[...rideSteps(until,'下车'),wait(690)]),...logout,
     click('#joinOnline'),until(at('#onGo')),click('#onGo'),...streetPhone(),wait(670),
     ...enable(),...phone(),...tap(selector('garage')),until(whole+'.includes("车库还没有车")'),
     whole,snap('after-sign-in'),'JSON.stringify(roadAudit.steps)',faults,click('#onHome'),...streetPhone(),...logout];
   const log=await launch('street-'+style,steps,touch?840:1152,touch?390:686);
   const cmds=cmd=>events.filter(e=>e.cmd==='motor.'+cmd);
   for(const cmd of ['claim','valetPlan','valet','workshop','tune'])assert.equal(cmds(cmd).length,1,cmd);
   assert.equal(cmds('deliver').length,0);
   assert.equal(cmds('skip').length,+skip);
   assert.equal(cmds('claim')[0].id,id);assert.equal(cmds('workshop')[0].id,id);
   assert.equal(cmds('tune')[0].garage,undefined);assert.equal(cmds('tune')[0].owned,null);
   assert.equal(cmds('tune')[0].live.mods.paint,4);
   assert(log.includes('可用 ¥'+cmds('tune')[0].paid.toLocaleString('zh-CN')),'checkout balance shown immediately');
   assert.equal(cmds('workshop')[0].site,station.id);assert.equal(cmds('workshop')[0].seat,0);
   const last=positions.at(-1);assert(Math.hypot(last[3]-to.x,last[4]-to.z)<1.3);
   assert(positions.some(v=>v[2]===1));assert(positions.every(v=>v[1]===id));
   const fee=cmds('valet')[0].price,part=partsFor(style,true).paint[4];
   assert.deepEqual(charges,[fee,...(skip?[skipFee]:[]),part]);
   assert.equal(profiles.length,2);assert(!profiles[0][style]);
   assert.deepEqual(profiles[1],profiles[0]);
   assert.match(log,/导航改装店/);assert.match(log,/代驾到改装店/);assert.match(log,/"bike"/);
   assert.match(log,/临时车.*下线/);assert.match(log,/仅装本车/);assert.match(log,/车库还没有车/);
   if(spec.seats===1)assert.match(log,/电动车随行/);
   assert.equal(srv.r.players.size,0);
   console.log('PASS temporary street installation',JSON.stringify({style,charges,travelSamples:positions.length,skip,touch,shots,reloaded:profiles[1]}))
 }finally{
   writeFileSync(join(work,'street.json'),JSON.stringify({style,charges,events,positions,profiles,skip,touch,point,to}));
   console.log('street drive',JSON.stringify({style,charges,events:events.map(e=>e.cmd),seat:player?.ride?.seat,profiles:profiles.length}))
 }
}
