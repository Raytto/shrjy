// Windows WebView2 integration, local isolated account and WebSocket server.
// SHRJY_FIXTURE=<absolute file path> node tests/online-game.mjs custom
import {promptSteps} from './motor-prompt.mjs';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {finishes,partsFor,partBill} from '../hosting/online/motor-tuning.mjs';
import {byStyle} from '../hosting/online/motor-market.mjs';
export default async function run({srv,work,launch,auth,streetPhone,at,click,key,wait,until,snap,sheet,exit,faults}){
 const {ctx}=srv.r,field=ctx.modules.field,joined=field.join;
 const style=Number(process.env.SHRJY_CAR||28),price=byStyle.get(style).price;
 const book=partsFor(style),funds=price+55000;
 const draft={wide:2,front:2,rear:2,exhaust:3,paint:4,stripe:2,wing:3,engine:2,spring:1,rim:2,rubber:2,brakes:3,bias:3};
 for(const [k,n] of Object.entries(draft))if(!book[k])delete draft[k];else draft[k]=Math.min(n,book[k].length-1);
 const bill=partBill(book,{},draft);
 const accounts=[];
 field.join=p=>{
    if(!accounts.length)ctx.earn(p,funds-p.cash,'local showroom QA');
    accounts.push(p);joined(p)
 };
 const has=s=>until(at(s)),idle=until(at('#sheet')+'.hidden');
 const street=[wait(340),at('.quickCursor [data-go="resume"]')+'?.click()||true',wait(310),at('.quickCursor [data-go="unlocked"]')+'?.click()||true',wait(120),idle];
 const mn=s=>'[data-mn="'+s+'"]',go=s=>'[data-bay="'+s+'"]';
 const hit=s=>[has(s),at(s)+'.scrollIntoView({block:"center",inline:"nearest",behavior:"instant"})',wait(90),until('(()=>{const b='+at(s)+';if(!b||b.disabled)return false;const r=b.getBoundingClientRect();return !!r.width&&!!r.height&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()'),click(s),wait(150)];
 const garage=[key('P'),has('#onContent'),...hit('[data-app="garage"]'),...hit(mn('garage'))];
 const visit=[...hit(mn('workshop')+'[data-ref="'+style+'"]'),sheet,...hit(mn('visit')),wait(480),sheet,faults,has('#bayRoom')];
 const seat=go('exit'),leave=[...hit(seat),...street,wait(290)];
 const select=(k,i)=>book[k]?[...hit(go('part-'+k)),...hit(go('pick-'+i))]:[];
 const tab=i=>hit(go('tab-'+i));
 const layout=label=>[wait(310),'(()=>{const e=document.getElementById("bayRoom"),st=document.getElementById("bayStats"),read=id=>document.getElementById("bay"+id).innerText.replace(/\\s+/g," ");if(!e)return {missing:"'+label+'",sheet:document.getElementById("sheet").className,toasts:document.getElementById("onToasts").innerText,link:document.getElementById("onLink").innerText,faults:window.faults};const r=e.getBoundingClientRect();return {bay:"'+label+'",w:r.width,h:r.height,overX:e.scrollWidth-e.clientWidth,overY:e.scrollHeight-e.clientHeight,stats:read("Stats"),split:read("Split"),left:document.getElementById("bayDeck").getBoundingClientRect().right<=document.getElementById("bayFrame").getBoundingClientRect().left+1,body:read("Message"),prices:read("Total"),warn:window.faults,sizes:[...e.querySelectorAll("header,nav,footer,#bayStats,#bayParts,#bayFrame,#bayChoices")].map(a=>{const r=a.getBoundingClientRect();return [r.x,r.y,r.width,r.height,a.scrollWidth-a.clientWidth].map(Math.round)})}})()',snap(label)];
 const fit=(w,h)=>[':viewport '+w+' '+h,wait(320)];
 const steps=[...auth(5),key('P'),has('#onContent'),...hit('[data-app="mall"]'),snap('mall'),...hit('#iosDrawer [data-app="shop"]'),has(mn('inspect')),snap('buy-tab'),...hit(mn('inspect')+'[data-ref="'+style+'"]'),sheet,...hit(mn('order')),wait(560),sheet,...street,
  ...garage,...visit,...layout('stock'),...hit(go('pick-4')),...select('stripe',draft.stripe),...hit(go('right')),...layout('unpaid'),
  ...leave,...garage,...visit,...layout('undo'),...hit(go('pick-4')),...select('stripe',draft.stripe),...select('wing',draft.wing),
  ...hit(go('left')),...layout('custom'),...fit(844,390),...layout('touch'),...fit(568,320),...layout('compact'),...fit(1280,720),
  ...(book.engine?[...tab(1),...select('engine',draft.engine),...layout('power'),...select('spring',draft.spring)]:[]),
  ...(book.exhaust?[...select('exhaust',1),...layout('muffler'),...hit(go('listen')),...select('exhaust',2),...layout('sport'),...select('exhaust',draft.exhaust),...layout('sound'),until(at(go('listen'))+'.textContent.includes("W 轰油门")'),
  'document.body.dispatchEvent(new KeyboardEvent("keydown",{code:"KeyW",key:"w",bubbles:true,cancelable:true}))',
  has('[data-bay="listen"].revving'),wait(1650),...layout('rev-held'),
  'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"KeyW",key:"w",bubbles:true}))',
  until('!'+at(go('listen'))+'.classList.contains("revving")'),...fit(568,320),...layout('rev-small'),...fit(844,390),...layout('sound-touch'),...fit(1280,720)]:[]),
  ...(book.wide?[...tab(5),...select('wide',draft.wide),...layout('wide'),...select('front',draft.front),...layout('splitter'),...select('rear',draft.rear),...layout('diffuser')]:[]),
  ...tab(2),...select('rim',draft.rim),...select('rubber',draft.rubber),...layout('wheels'),
  ...tab(3),...select('brakes',draft.brakes),...select('bias',draft.bias),...layout('brakes'),
  ...tab(4),...layout('service'),...hit(go('pay')),wait(500),sheet,faults,
  until(at('#bayMessage')+'.innerText.includes("安装完成")'),...layout('paid'),...leave,wait(350),snap('street-custom'),
  // The phone delivered the car. Move with the actual street controls and
  // enter from the road, exercising the independent on-site quotation.
  key('W'),wait(145),'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"KeyW",key:"w",bubbles:true}))',
  'document.body.dispatchEvent(new KeyboardEvent("keydown",{code:"Space",key:" ",bubbles:true}))',wait(720),
  'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Space",key:" ",bubbles:true}))',wait(540),snap('parking'),...promptSteps(until,'#mn-dash [data-mn="visit"]'),wait(430),sheet,...hit(mn('bay')),has('#bayRoom'),...layout('drivein'),...leave,
  ...garage,sheet,snap('booked'),...hit('#onHang'),...street,...exit,wait(430),faults,
  click('#joinOnline'),has('#onGo'),click('#onGo'),...streetPhone(),wait(700),
  ...garage,...visit,...layout('restored'),...leave,...exit,wait(390),faults];
 const check=async(name,steps)=>{
   console.log('WORKSHOP TEST',style,work);
   const log=await launch(name,steps);
   const checks=log.split(/\r?\n/).filter(x=>x.startsWith('{"bay":')).map(x=>JSON.parse(x));
   writeFileSync(join(work,name+'.json'),JSON.stringify(checks,null,2));
   for(const item of checks){
      assert.deepEqual(item.warn,[]);assert.equal(item.left,true);
      assert.ok(item.overX<=1&&item.overY<=1,JSON.stringify(item));
      for(const [x,y,w,h,dx] of item.sizes)assert.ok(x>=-1&&y>=-1&&w>=1&&h>0&&x+w<=item.w+1&&y+h<=item.h+1&&dx<=1,JSON.stringify(item))
   }
   return Object.fromEntries(checks.map(x=>[x.bay,x]))
 };
 const a=await check('shop',steps);
 assert.equal(a.stock.prices,a.undo.prices);
 assert.ok(a.unpaid.prices!==a.stock.prices&&a.wheels.stats!==a.stock.stats);
 if(book.engine)assert.notEqual(a.power.stats,a.stock.stats);
 if(book.exhaust){assert.equal(a['rev-held'].prices,a.sound.prices);assert.notEqual(a.sound.stats,a.muffler.stats);assert.notEqual(a.sport.stats,a.sound.stats)}
 if(book.wide)assert.notEqual(a.splitter.stats,a.diffuser.stats);
 if(book.bias)assert.match(a.brakes.split,/70%.*30%/);
 assert.ok(a.paid.body.includes('安装完成'));
 assert.equal(accounts[0].cash,funds-price-bill.price);
 assert.deepEqual(accounts[0].data.motor.garage[style].mods,draft);
 assert.equal(accounts[0].data.motor.garage[style].color,finishes[4]);

 assert.equal(accounts.length,2);assert.equal(accounts[1].cash,funds-price-bill.price);
 assert.deepEqual(accounts[1].data.motor.garage[style].mods,draft);
 assert.equal(a.drivein.prices,a.paid.prices);
 assert.equal(a.restored.prices,a.paid.prices);assert.equal(srv.r.players.size,0);
 console.log('WORKSHOP PASS',JSON.stringify({style,cost:bill.price,changed:bill.count,balance:accounts[1].cash,layouts:Object.keys(a).length}))
}
