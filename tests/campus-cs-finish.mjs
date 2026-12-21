// SHRJY_REAL_WAIT=1 SHRJY_FIXTURE=tests/campus-cs-finish.mjs node tests/online-game.mjs campus
// One real street player plus seven NPCs. A standard gamepad source and
// DOM pointer gestures drive the actual menu and combat. Runs to elimination.
import assert from 'node:assert/strict';
export default async function({srv,auth,launch,wait,snap,until,at,click,faults,exit}){
 const {ctx}=srv.r;
 const trace={fire:0,fast:0,turn:0,shots:0,step:0,down:0};
 let who,score,origin,npc,fundAt=0;
 const mod=ctx.modules.campus,handle=mod.handle;
 mod.handle=(p,m)=>{
  if(m.t==='campus.input'){
   if(m.fire)trace.fire++;
   if(m.fast)trace.fast++;
   if(origin)trace.turn=Math.max(trace.turn,Math.abs(m.a-origin[2]))
  }
  return handle(p,m)
 };
 const timer=setInterval(()=>{
  if(who){if(fundAt&&Date.now()>=fundAt){fundAt=0;ctx.earn(who,500,'本机体验余额')}return}
  const p=[...ctx.players.values()].find(p=>p.started);if(!p)return;
  who=p;p.nextSpawn=Date.now()+300000;
  ctx.teleport(p,-544,.04,-997,Math.PI/2,true);
  const ws=p.ws,send=ws.send.bind(ws);
  ws.send=(v,...args)=>{
   if(typeof v==='string'&&v.startsWith('{"t":"campus.')){
    const m=JSON.parse(v);
    if(m.t==='campus.info')trace.queue=[m.n,m.wait,m.signed,m.open];
    if(m.t==='campus.info'&&!fundAt&&who.cash<100)fundAt=Date.now()+1800;
    if(m.t==='campus.begin'){npc=m.players.filter(q=>q[1]).length;origin=m.frame.list[0]}
    if(m.t==='campus.result')score=m;
    if(m.t==='campus.frame'){
     const a=m.list[0];trace.shots=Math.max(trace.shots,a[10]);
     trace.down=Math.max(trace.down,100-a[3]);trace.step=Math.max(trace.step,Math.hypot(a[0]-origin[0],a[1]-origin[1]))
    }
   }
   return send(v,...args)
  }
 },50);
 const gamepad='(()=>{const p={mapping:"standard",index:0,id:"Test Pad",connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};Object.defineProperty(document,"hasFocus",{value:()=>true,configurable:true});Object.defineProperty(navigator,"getGamepads",{value:()=>[p],configurable:true});window.csPad=(...bits)=>{p.buttons.forEach((b,i)=>{b.pressed=bits.includes(i);b.value=b.pressed?1:0});return true};window.csTouch=(selector,type,id,dx,dy)=>{const target=document.querySelector(selector),box=target.getBoundingClientRect();target.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerType:"touch",pointerId:id,clientX:box.left+box.width/2+dx,clientY:box.top+box.height/2+dy}));return true};return true})()';
 const tab=at('#csSignup'),button=at('#csPickup');
 const steps=[...auth(1),until('!'+at('#csEnter')+'.hidden'),gamepad,wait(310),
  'csPad(4)',wait(150),'csPad(4,2)',wait(150),'csPad()',until(at('#csFee[data-cost-state=low]')),wait(360),'[document.activeElement?.id,getComputedStyle(document.querySelector("#csFee")).color]',snap('tiny-underfunded'),
  until(tab+'&&!'+tab+'.disabled&&'+at('#csFee[data-cost-state=ok]')),wait(280),
  snap('tiny-enroll'),'[document.activeElement?.id,getComputedStyle(document.querySelector("#csFee")).color]','csPad(0)',wait(210),'csPad()',until(at('#csCancel')+'&&!'+at('#csCancel')+'.hidden'),
  wait(510),click('#onHang'),until(at('#sheet')+'.hidden'),wait(16200),snap('tiny-queue'),until(at('#csPlay')),
  snap('tiny-count'),until('!'+button+'.hidden'),snap('tiny-supply'),
  'csPad(0)',wait(240),'csPad()',until(at('#csAmmo')+'.innerText.includes("/")'),
  'csPad(7)',wait(480),'csPad()',wait(120),'csPad(2)',wait(225),'csPad()',snap('tiny-reload'),
  wait(1700),'csTouch("#csStick","pointerdown",12,0,-42)','csTouch("#csFire","pointerdown",13,0,0)',
  wait(240),'csTouch("#csPlay","pointermove",13,68,0)',wait(360),'csTouch("#csPlay","pointerup",13,0,0)',
  wait(380),'csTouch("#csPlay","pointerup",12,0,0)',wait(330),snap('tiny-dual'),
  ':viewport 860 400',wait(390),snap('full-gear'),wait(7600),snap('full-circle'),
  'window.csWaitStart=Date.now()',
  ...Array.from({length:17},(_,i)=>until(at('#csReturn')+'||Date.now()-window.csWaitStart>'+((i+1)*9700))),
  until(at('#csReturn')),snap('full-result'),click('#csReturn'),until(at('#sheet')+'.hidden'),wait(1100),snap('full-return'),faults,...exit,wait(1450)];
 try{
  const report=await launch('play',steps,568,320);
  assert(report.includes('"csState"'));assert(report.includes('"csSignup"'));
  assert.equal(npc,7);assert.ok(trace.shots>=2&&trace.step>1&&trace.turn>.08&&trace.fast>=1);
  assert.ok(score&&score.rank>0&&score.rank<=8&&['zone','won','hit'].includes(score.cause));
  assert.equal(who.cash,450+([1000,500,300][score.rank-1]||0));
  assert.equal(who.hp,80);assert(!who.activity&&!who.data.campusEntry)
 }finally{
  clearInterval(timer);mod.handle=handle;
  console.log('Campus controls',JSON.stringify({npc,score,trace,cash:who?.cash,hp:who?.hp}))
 }
}
