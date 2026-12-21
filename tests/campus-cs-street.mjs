// SHRJY_FIXTURE=tests/campus-cs-street.mjs node tests/online-game.mjs campus
// Actual street data, accounts, payment and sockets, two isolated WebViews.
// This fixture only grants the seed money and places both players initially.
import assert from 'node:assert/strict';
import {revealPhoneApp} from './phone-page.mjs';
export default async function({srv,auth,launch,wait,snap,until,at,click,key,faults,exit}){
 const {ctx}=srv.r,people=[],orders=[],results=[],receipts=[];
 const mod=ctx.modules.campus,handle=mod.handle;
 mod.handle=(p,m)=>{
  if(m.t!=='campus.input'&&m.t!=='campus.info')orders.push([p.name,m.op||m.t]);
  return handle(p,m)
 };
 const timer=setInterval(()=>{
  if(people.length)return;
  const users=[...ctx.players.values()].filter(p=>p.started).sort((a,b)=>a.name.localeCompare(b.name));
  if(users.length!==2)return;
  for(const [i,p] of users.entries()){
   ctx.earn(p,500,'本机体验余额');
   p.nextSpawn=Date.now()+170000;
   ctx.teleport(p,i?-540:-542,.04,i?-998:-997,Math.PI/2,true);
   const tracker={name:p.name,cash:p.cash,p,shots:0,gun:0,walk:0};
   people.push(tracker);
   const ws=p.ws,send=ws.send.bind(ws);
   ws.send=(v,...extra)=>{
    if(typeof v==='string'&&v.startsWith('{"t":"campus.')){
     const m=JSON.parse(v);
     if(m.t==='campus.begin'){
      tracker.slot=m.idx;tracker.npc=m.players.filter(q=>q[1]).length;
      tracker.basis=m.frame.list[m.idx].slice(0,2);tracker.hp=p.hp;
      tracker.gear=JSON.stringify(p.data.field)
     }
     if(m.t==='campus.frame'){
      const h=m.list[tracker.slot];
      tracker.gun=Math.max(tracker.gun,h[5]);
      tracker.shots=Math.max(tracker.shots,h[10]);
      tracker.walk=Math.max(tracker.walk,Math.hypot(h[0]-tracker.basis[0],h[1]-tracker.basis[1]))
     }
     if(m.t==='campus.result'){
      results.push(m.cause);
      tracker.restored=p.hp===tracker.hp&&tracker.gear===JSON.stringify(p.data.field)&&!p.data.campusEntry
     }
    }
    if(typeof v==='string'&&v.startsWith('{"t":"balance"'))receipts.push([p.name,JSON.parse(v).n]);
    if(typeof v==='string'&&v.startsWith('{"t":"asset.sync"')){
     for(const [n] of JSON.parse(v).changes)receipts.push([p.name,n])
    }
    return send(v,...extra)
   }
  }
 },45);
 const ready=until(at('#csSignup')+'&&!'+at('#csSignup')+'.disabled&&!'+at('#csSignup')+'.hidden');
 const signed=until(at('#csCancel')+'&&!'+at('#csCancel')+'.hidden');
 const cash=n=>until(at('#onWalletHud:not([hidden]) #onCash')+'&&'+at('#onCash')+'.textContent==="¥'+n+'"');
 const release=k=>key(k).replace('keydown','keyup');
 const press=k=>key('E').replace('KeyE',k);
 const exitMatch=kb=>[kb?press('Escape'):click('#csQuit'),until('!'+at('#csConfirm')+'.hidden'),
   ...(kb?[press('ArrowDown'),until('document.activeElement.id==="csLeave"'),press('Enter')]:[click('#csLeave')]),
   until(at('#csReturn')),wait(260),click('#csReturn'),until(at('#sheet')+'.hidden'),cash(450),wait(540),faults,...exit,wait(720)];
 const match=(id,kb)=>[click('#csSignup'),signed,wait(560),snap(id+'-queued'),click('#onHang'),wait(14900),
   until(at('#csPlay')),snap(id+'-start'),until('!'+at('#csPickup')+'.hidden'),snap(id+'-loot'),
   ...(kb?[key('E'),release('E')]:[click('#csPickup')]),until(at('#csAmmo')+'.innerText.includes("/")'),
   wait(360),'[document.querySelector("#csPlay").innerText,document.getElementById("streetVoice").getClientRects().length]',
   snap(id+'-play'),key('W'),key(' ').replace('Key ','Space'),wait(640),release('W'),release(' ').replace('Key ','Space'),
   wait(410),snap(id+'-walk'),wait(kb?670:1300),...exitMatch(kb)];
 const gate=[...auth(1),until('!'+at('#csEnter')+'.hidden'),cash(550),snap('campus-gate'),click('#csEnter'),ready,snap('campus-offer'),
  click('#csSignup'),signed,wait(280),click('#csCancel'),ready,...match('gate',true)];
 const phone=[...auth(2),until('!'+at('#csEnter')+'.hidden'),cash(550),'window.parkLanguage.set(true)',wait(350),key('P'),until(at('.ios-pages button')),revealPhoneApp('campusCS'),wait(300),
  until(at('[data-app="campusCS"]')),click('[data-app="campusCS"]'),ready,snap('mobile-offer'),...match('mobile',false)];
 try{
  const [first,second]=await Promise.all([launch('west',gate,1170,680),launch('east',phone,844,390)]);
  assert(first.includes('生命 100'));assert(second.includes('HP 100'));
  assert(first.includes('",0]'));assert(second.includes('",0]'));
  assert.equal(people.length,2);
  assert.equal(receipts.filter(([,n])=>n===100).length,1);
  assert.equal(receipts.filter(([,n])=>n===-100).length,3);
  assert.deepEqual(results,['quit','quit']);
  for(const t of people){
   assert.equal(t.npc,6);assert.ok(t.gun&&t.shots&&t.walk>.25&&t.restored);assert.equal(t.p.cash,t.cash-100)
  }
 }finally{
  clearInterval(timer);mod.handle=handle;
  console.log('Campus street',JSON.stringify({people:people.map(({p,gear,...r})=>({...r,balance:p.cash})),orders,results,receipts}))
 }
}
