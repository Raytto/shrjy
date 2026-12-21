// SHRJY_FIXTURE=tests/pebble-street.mjs node tests/online-game.mjs pebble
// Unmodified street asset, isolated local room and normal WebSocket admission.
import assert from 'node:assert/strict';
export default async function({srv,launch,auth,wait,snap,until,at,click,key,faults,exit}){
 const {ctx}=srv.r;
 let who,before;
 const save=p=>JSON.stringify([p.hp,p.cash,p.activity,p.ride,p.data.field,p.data.bag,p.data.equipment]);
 const timer=setInterval(()=>{
    if(who)return;
    const p=[...ctx.players.values()].find(p=>p.started);if(!p)return;
    who=p;p.nextSpawn=Date.now()+210000;
    ctx.teleport(p,-122.00569,0,75.68148,0);before=save(p)
 },50);
 const release=k=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",bubbles:true,cancelable:true}))';
 const control='(()=>{const p={mapping:"standard",index:0,id:"Test Standard Gamepad",connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};Object.defineProperty(document,"hasFocus",{value:()=>true,configurable:true});Object.defineProperty(navigator,"getGamepads",{value:()=>[p],configurable:true});window.pebTest=(index=-1,x=0,z=0)=>{p.buttons.forEach((b,i)=>{b.pressed=i===index;b.value=b.pressed?1:0});p.axes=[x,z,0,0];return true};return true})()';
 const pad=i=>['pebTest('+i+')',wait(160),'pebTest()'];
 const phase=k=>until(at('#pbStage[data-phase="'+k+'"]'));
 const gate=until(at('#streetVerb')+'.textContent.includes("抓石子")');
 const panel='[document.querySelector("#pbStage").dataset.phase,document.querySelector("#pbCount").innerText,document.querySelector("#pbMessage").innerText]';
 const script=[...auth(1),wait(650),at('#streetVerb')+'.textContent',snap('lawn'),gate,
   key('E'),release('E'),phase('choose'),panel,snap('pick'),
   click('#pbAction'),phase('ready'),wait(540),panel,snap('first'),
   click('#pbAction'),phase('seek'),click('#pbAction'),phase('catch'),panel,snap('toss'),
   phase('result'),wait(650),panel,snap('miss'),
   click('#pbReset'),phase('choose'),click('#pbExit'),until(at('#sheet')+'.hidden'),wait(500),gate,
   control,wait(420),...pad(15),phase('choose'),panel,
   '["#pbAction","#pbReset","#pbExit"].map(s=>document.querySelector(s+" kbd")).filter(b=>b.offsetWidth&&b.offsetHeight).map(b=>b.textContent).join("/")',snap('pad-open'),
   ...pad(0),phase('ready'),wait(360),panel,...pad(0),phase('seek'),...pad(0),phase('catch'),
   'pebTest(-1,.9,-.4)',wait(240),'pebTest()',panel,snap('pad-steer'),
   phase('result'),...pad(3),phase('choose'),...pad(1),until(at('#sheet')+'.hidden'),
   wait(510),snap('back'),faults,...exit,wait(420)];
 try{
   const log=await launch('pebble',script,844,390);
   assert(log.includes('没接住')&&log.includes('移手接住')&&log.includes('先捡一颗'));
   assert(log.includes('A/Y/B'),'Gamepad button labels clipped or hidden');
   assert(who&&before&&before===save(who),'Street wallet, health, equipment or activity changed');
   assert(Math.hypot(who.x+122.00569,who.z-75.68148)<.08,'Stick moved the street player');
   console.log('Pebble street',JSON.stringify({cash:who.cash,hp:who.hp,restored:true,position:[who.x,who.z]}))
 }finally{clearInterval(timer)}
}
