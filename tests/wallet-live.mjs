// SHRJY_FIXTURE=tests/wallet-live.mjs node tests/online-game.mjs custom
// Only the disposable loopback server observes these markers. Wallet changes
// go through its regular ledger, batch clock and socket delivery.
import {skipFee} from '../hosting/online/motor-market.mjs';
import {rideSteps} from './side-parking-online.mjs';
import assert from 'node:assert/strict';
export default async function wallet({srv,work,auth,launch,wait,click,key,snap,until,at,sheet,faults,exit}){
 const {ctx}=srv.r,seen=[];
 const svc=ctx.modules.motor,enter=svc.join,rates=process.argv.includes('rates');
 const cab=process.argv.includes('cab'),resume=svc.resume,handle=svc.handle,requests=[];
 let recovered=0;
 if(cab){
   svc.resume=p=>{recovered++;return resume(p)};
   svc.handle=(p,m)=>{
     if(['motor.book','motor.board','motor.skip'].includes(m.t))requests.push(m.t);
     return handle(p,m)
   }
 }
 if(rates)svc.join=p=>{p.data.motor={garage:{24:{hp:60,fuel:5}}};enter(p)};
 const observe=req=>{
   const stage=/^\/dragon\.svg\?cashCase=(\d+)$/.exec(req.url)?.[1];
   if(!stage)return;
   const p=[...srv.r.players.values()][0],target=+stage;
   if(p.cash<target)ctx.earn(p,target-p.cash,'本地余额回归');
   else if(p.cash>target)assert(ctx.pay(p,p.cash-target,'本地余额回归'));
   seen.push(p.cash)
   if(cab&&target===skipFee)p.ws.terminate()
 };
 const tap=s=>[until(at(s)),click(s),wait(170)],act=k=>tap('[data-act="'+k+'"]');
 const now='document.querySelector("#onContent")';
 const mark=n=>'(()=>{window.keep='+now+';keep.scrollTop=20;window.scrollY0=keep.scrollTop;fetch("/dragon.svg?cashCase='+n+'");return true})()';
 const same='(()=>{if(keep!=='+now+'||Math.abs(keep.scrollTop-scrollY0)>2)faults.push("changed panel/scroll");return true})()';
 console.log('Checking live balances',work);
 srv.http.on('request',observe);
 try{
   if(cab){
     const tiers=(state,word)=>until('(()=>{const b=document.querySelectorAll(\'[data-mn="book"]\');return b.length===3&&[...b].every(x=>x.disabled==='+String(state==='low')+'&&x.querySelector("[data-cost-state]").dataset.costState==="'+state+'"&&x.innerText.includes("'+word+'"))})()');
     await launch('cab-wallet',[
       ...auth(1),key('M'),until(at('#atlasCanvas')),wait(220),
       '(()=>{document.querySelector("#guideOpen:not([hidden]),#guideList:not([hidden])")?.click();return true})()',
       ...tap('[data-site="86002"]'),until(at('#atlasFare[data-state="ready"]:not([hidden])')),
       ...tap('#pinBtn'),until('!'+at('#atlasCanvas')),wait(450),key('P'),
       ...tap('[data-app="taxi"]'),...tap('[data-mn="pinTaxi"]'),until(at('[data-mn="book"]')),sheet,
       mark(1),tiers('low','余额不足'),same,sheet,snap('low-tiers'),
       mark(850),tiers('ok','叫车'),same,sheet,snap('high-tiers'),
       ...tap('[data-mn="book"][data-ref="0"]'),until(at('#mn-dash')+'.innerText.includes("坐车")'),wait(450),
       ...rideSteps(until,'坐车'),until(at('#mn-dash')+'.innerText.includes("司机送往")'),wait(300),
       key('K'),until(at('[data-mn="pay"]')),sheet,
       mark(skipFee-1),until(at('[data-mn="pay"]:disabled')+'&&'+at('[data-skip-note]')+'.textContent.includes("余额不足")'),same,sheet,snap('low-skip'),
       mark(skipFee),until(at('[data-mn="pay"]:enabled')+'&&'+at('[data-skip-note]')+'.textContent.includes("一起到达")&&'+at('.mn-card [data-cost-state="ok"]')),same,sheet,snap('restored-skip'),
       ...tap('[data-mn="resume"]'),wait(300),faults,...exit
     ],1280,800);
     assert.deepEqual(seen,[1,850,skipFee-1,skipFee]);
     assert.deepEqual(requests,['motor.book','motor.board']);
     assert.equal(recovered,1);
     console.log('Taxi wallet + reconnect passed',seen,requests,recovered);return
   }
   if(rates){
     await launch('rates',[
       ...auth(1,true,{keepPhone:true}),...tap('[data-app="garage"]'),...tap('[data-mn="rates"][data-ref="24"]'),
       until(at('[data-mn="repair"]:disabled')),sheet,mark(8000),
       until(at('[data-rates-note][hidden]')+'&&!'+at('button[data-charge]:disabled')+'&&'+at('button[data-mn="fill"] [data-cost-state="ok"]')),same,sheet,snap('rates-high'),
       mark(1),until(at('[data-rates-note]:not([hidden])')+'&&!'+at('button[data-charge]:enabled')+'&&'+at('button[data-mn="top"] [data-cost-state="low"]')),same,sheet,snap('rates-low'),
       ...tap('#onHang'),wait(300),faults,...exit
     ],980,580);
     assert.deepEqual(seen,[8000,1]);return
   }
   const trace=await launch('funds',[
     ...auth(1,true,{keepPhone:true}),...tap('[data-app="garage"]'),...tap('[data-mn="shop"]'),
     ...tap('[data-mn="inspect"][data-ref="15"]'),until(at('[data-mn="order"]:disabled')),sheet,
     mark(699),until(at('[data-order-balance]')+'.textContent.includes("¥0")&&'+at('[data-mn="order"]:enabled')+'&&'+at('.mn-card [data-cost-state="ok"]')),same,sheet,snap('order-even'),
     mark(49),until(at('[data-mn="order"]:disabled')+'&&'+at('[data-order-balance]')+'.textContent.includes("650")&&'+at('.mn-card [data-cost-state="low"]')),same,sheet,
     ...tap('.ios-homebar'),...tap('[data-app="race"]'),...act('single'),...act('trackkart'),...act('lap1'),...act('style32'),
     until(at('.heatDock [data-act="earn"]')),sheet,mark(120),
     until(at('.heatDock [data-act="create"]:enabled')+'&&'+at('.heatDock [data-cost-state="ok"]')),same,sheet,snap('race-even'),
     mark(119),until(at('.heatDock [data-act="earn"]')+'&&'+at('.heatDock [data-cost-state="low"]')),same,sheet,snap('race-short'),
     ...tap('#onHang'),wait(300),faults,...exit
   ],980,580);
   assert.deepEqual(seen,[699,49,120,119]);
   assert.match(trace,/交易后余额/);
   console.log('Real wallet updates',seen)
 }finally{srv.http.off('request',observe);svc.join=enter;svc.resume=resume;svc.handle=handle}
}
