// SHRJY_FIXTURE=tests/atlas-taxi.mjs node tests/online-game.mjs fixture [phone|wide|landscape]
// Runs against an isolated street server. Normal and reduced-balance accounts,
// no teleport or mocked fare.
import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';

function install(){
 const q=s=>document.querySelector(s);
 const check=(yes,msg)=>{if(!yes)window.faults.push('taxi: '+msg)};
 function tap(x,y){
   const root=q('#atlasCanvas'),r=root.getBoundingClientRect();
   for(const type of ['pointerdown','pointerup'])root.dispatchEvent(new PointerEvent(type,
     {pointerId:1,clientX:r.left+r.width*x,clientY:r.top+r.height*y,
      pointerType:'touch',isPrimary:true,button:0,bubbles:true,cancelable:true}))
 }
 function read(book=false){
   const b=q('#atlasFare'),r=b.getBoundingClientRect(),p=b.querySelector('[data-cost-state]'),c=q('#atlasCanvas').getBoundingClientRect();
   const hit=document.elementFromPoint(r.left+r.width*.5,r.top+r.height*.5);
   check(b.contains(hit),'button behind '+hit?.id);
   check(r.left>=c.left-1&&r.right<=c.right+1&&r.top>=c.top-1&&r.bottom<=c.bottom+1,'button outside canvas');
   check(!q('#onContent')&&q('#travelBtn').hidden,'phone or duplicate command');
   check(b.dataset.state!=='ready'||b.innerText.startsWith('打车去这里（¥'),'fare format');
   const title=q('#placeTitle').innerText||q('#placeTitle').textContent;
   const result={title,price:p?.dataset.cost,state:p?.dataset.costState,label:b.innerText,ready:b.dataset.state};
   if(book){
     check(title.includes('软件园快充')&&p&&+p.dataset.cost<=50,'replaced quote');
     b.click();b.click()
   }
   return result
 }
 function list(){
   const b=q('#guideOpen:not([hidden]),#guideList:not([hidden])');b?.click()
 }
 window.taxiTest={tap,read,list,check}
}
export default async function({srv,auth,launch,wait,snap,until,at,click,key,faults,exit}){
 const svc=srv.r.ctx.modules.motor,orig=svc.handle,records=[];
 svc.handle=(p,m)=>{
   const out=orig(p,m);
   if(['motor.plan','motor.book'].includes(m.t))records.push({t:m.t,tier:m.tier,ref:m.mapRef,name:m.name,cash:p.cash});
   return out
 };
 const cases={phone:[568,320],wide:[1280,800],landscape:[844,390]};
 const opts=process.argv.slice(3);
 const yes=s=>until('Boolean('+at(s)+')'),gone=s=>until('!'+at(s));
 const open=[key('M'),yes('#atlasCanvas'),wait(180)];
 const list=['taxiTest.list()',wait(115)];
 const site=i=>click('[data-site="'+i+'"]');
 const ready=yes('#atlasFare[data-state="ready"]:not([hidden])');
 for(const mode of opts.length?opts.filter(name=>name in cases):Object.keys(cases)){
   const [w,h]=cases[mode],k=Object.keys(cases).indexOf(mode)+1;
   const trace=records.length;
   const login=auth(k),sex=k%2,title=sex?'美女':'帅哥',voice=at('#streetVoice');
   assert(login.includes(click('#onGo')));
   login.splice(login.indexOf(click('#onGo')),0,click('#bOpt-sex-'+sex));
   const actions=[...login,'('+install.toString().replace(/\r?\n/g,' ')+')()',...open,...list,
     '(()=>{document.querySelector(\'[data-site="86005"]\').click();document.querySelector("#atlasClose").click()})()',
     gone('#atlasCanvas'),wait(680),'taxiTest.check(!document.querySelector("#onContent"),"closing revived phone")',
     ...open,click('#mapPick'),'taxiTest.tap(.32,.43)',wait(700),
     yes('#atlasFare:not([hidden]):not([disabled])'),'taxiTest.read()',snap('bare-'+mode),
     ...list,site(86002),wait(95),...list,site(86005),ready,wait(540),
     'taxiTest.read()',snap('changed-'+mode),click('#pinBtn'),gone('#atlasCanvas'),wait(480),
     key('P'),yes('[data-app="taxi"]'),click('[data-app="taxi"]'),yes('[data-mn="pinTaxi"]'),
     click('[data-mn="pinTaxi"]'),yes('[data-mn="book"]'),
     'taxiTest.check(document.querySelectorAll(\'[data-mn="book"]\').length===3,"phone fare tiers")',
     snap('tiers-'+mode),click('#onHang'),gone('#onContent'),wait(500),
     ...open,...list,site(86005),ready,wait(210),'taxiTest.read(true)',gone('#atlasCanvas'),
     until(at('#mn-dash')+'.innerText.includes("接客")'),until(at('#mn-dash')+'.innerText.includes("坐车")'),snap('driver-'+mode),wait(360),
     ...rideSteps(until,'坐车'),until(at('#mn-dash')+'.innerText.includes("司机送往")'),
     until('!'+voice+'.hidden&&'+voice+'.dataset.tone==="ride"'),
     voice+'.textContent','taxiTest.check('+voice+'.textContent.includes("'+title+'"),"wrong passenger title")',
     snap('riding-'+mode),until('!'+at('#mn-dash [data-mn="skip"]')),wait(440),
     snap('arrived-'+mode),faults,...exit];
   const log=await launch('cab-'+mode,actions,w,h);
   const events=records.slice(trace);
   console.log('Taxi events',JSON.stringify(events));
   const orders=events.filter(m=>m.t==='motor.book');
   assert.equal(orders.length,1);
   assert.equal(orders[0].tier,0);
   assert.equal(orders[0].cash,50);
   assert(log.includes(title));
   assert.equal(events[0].ref,2,'dismissed quote must not send a plan');
   assert(events.some(m=>m.t==='motor.plan'&&m.ref==null));
   assert(events.filter(m=>m.t==='motor.plan'&&m.ref!=null).length>=2);
   assert.match(log,/软件园快充/)
 }
 if(!opts.length||opts.includes('low')){
   const trace=records.length,join=svc.join;
   svc.join=p=>{join(p);assert(srv.r.ctx.pay(p,45,'本机低余额检查'))};
   // The map starts at the player. A same-level tap within 25 m offers
   // walking, not a retry. Only a rejected paid order can be retried here.
   const nearby=yes('#atlasFare[data-state="near"][disabled]:not([hidden])');
   const retry=yes('#atlasFare[data-state="retry"]:not([hidden]):not([disabled])');
   const low='taxiTest.check(document.querySelector("#atlasFare [data-cost-state=low]"),"low fare color")';
   const actions=[...auth(4),'('+install.toString().replace(/\r?\n/g,' ')+')()',...open,
     click('#mapPick'),'taxiTest.tap(.5,.5)',nearby,'taxiTest.read()',
     'taxiTest.check(document.querySelector("#atlasFare").innerText.includes("就在附近，步行更方便"),"walking hint")',
     click('#mapPick'),'taxiTest.check(document.querySelector("#atlasFare").hidden,"old fare cleared")',
     'taxiTest.tap(.04,.69)',yes('#atlasFare:not([hidden]):not([disabled])'),'taxiTest.read()',snap('edge'),
     ...list,site(86005),ready,wait(220),'taxiTest.read()',snap('red'),
     low,click('#atlasFare'),retry,'taxiTest.read()',snap('rejected'),
     click('#atlasFare'),ready,low,'taxiTest.read()',
     click('#atlasClose'),gone('#atlasCanvas'),wait(300),faults,...exit];
   const log=await launch('cab-low',actions,568,320);
   const events=records.slice(trace);
   assert.equal(events.filter(m=>m.t==='motor.book').length,1);
   assert.deepEqual(events.slice(-2).map(m=>m.t),['motor.book','motor.plan'],'retry must request a fresh fare only');
   assert(events.every(m=>m.cash===5));assert.match(log,/余额不足/);
   console.log('Low-balance retry verified',JSON.stringify(events))
 }
}
