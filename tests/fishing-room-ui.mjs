// SHRJY_FIXTURE=tests/fishing-room-ui.mjs node tests/online-game.mjs custom [partner]
// Test-only spawn on the west-facing bridge. No scripted rewards or direct
// calls to game actions. The reel follows the visible HUD with key events.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {touchVisit} from './touch-visit.mjs';
export default async function({srv,origin,work,auth,streetPhone,launch,wait,snap,until,at,click,key,faults,exit}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const {ctx}=srv.r,{field}=ctx.modules,{join:enter,tick,handle}=field;
 const partner=process.argv[3]==='partner',states=[];
 const keyId=partner?'orb-0':'plan-2',name=partner?'灯笼团子':'麻将桌';
 let active,warped=false;
 function sample(p,event,extra={}){
   const f=p.data.field;
   states.push({event,x:p.x,y:p.y,z:p.z,table:f.mahjong||0,placed:f.tables?.length||0,fishRev:f.fishRev||0,
     cell:f.belt?.indexOf(keyId)??-1,partner:f.orbs?.slots[0]?.id,meals:f.fishMeals||0,cash:p.cash,...extra})
 }
 field.join=p=>{
   // An almost complete journal lets us exercise the last, rarer species.
   if(partner&&!active)p.data.field.species=(1<<13)-1;
   active=p;p.mesh=false;p.nextSpawn=ctx.clock()+180000;enter(p);sample(p,'join')
 };
 field.tick=(dt,t)=>{
   tick(dt,t);
   const p=active;
   if(warped||!p?.started||!p.ws||p.disconnected||t-p.started<3250)return;
   warped=true;
   ctx.teleport(p,136.83,6.25,350.18,-Math.PI/2);
   sample(p,'bridge')
 };
 field.handle=(p,m)=>{
   const result=handle(p,m);
   if(['field.cast','field.table','field.caught','field.belt'].includes(m.t))
     sample(p,m.action||m.t,{target:m.t==='field.cast'?[m.x,m.y,m.z]:undefined,inputs:m.inputs?.length});
   return result
 };
 function pilot(){
   let held=false,prev=0,stamp=performance.now();
   const key=on=>document.body.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code:'Space',key:' ',bubbles:true,cancelable:true}));
   function reel(){
     const bar=document.querySelector('#fishZone'),fish=document.querySelector('#fishIcon');
     if(!bar||!document.querySelector('#fishActions').hidden){
       if(held)key(false);
       return
     }
     const now=performance.now(),dt=Math.max(8,now-stamp);
     if(!document.querySelector('#fishBand').hidden){
       const a=parseFloat(bar.style.bottom),b=parseFloat(fish.style.bottom);
       const want=a+Math.min(9,105/dt)*(a-(prev||a))<b+.4;
       if(held!==want)key(held=want);
       prev=a
     }
     stamp=now;requestAnimationFrame(reel)
   }
   requestAnimationFrame(reel);return true
 }
 const release=k=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))';
 const e=[key('E'),release('E')],tap=t=>at('#fireTouch')+'.dispatchEvent(new PointerEvent("pointer'+t+'",{pointerType:"touch",pointerId:12,isPrimary:true,bubbles:true,cancelable:true}))';
 const held=at('#belt [data-item="'+keyId+'"].active[data-grade="'+(partner?3:2)+'"]');
 const checkPartner=[wait(490),snap('partner-held'),click('#packToggle'),
   until(at('#packGrid [data-go="bag-orb-0"].current[data-grade="3"]')),until(at('#packGrid [data-go="bag-meal-0"]')),
   snap('partner-bag'),click('#packClose'),until(held)];
 const checkTable=[wait(450),snap('table-held'),tap('down'),wait(150),tap('up'),until('!'+held),wait(480),snap('placed'),
   ...e,until(at('[data-act="retrieve"]')),snap('list'),click('[data-act="retrieve"]'),until(held),wait(380),snap('returned')];
 const begin=touchVisit({srv,auth,until,at,click,wait},5);
 const steps=[...begin.filter(v=>!v.startsWith(':grab ')),wait(2700),snap('pier'),...e,
   until(at('#fishBand')), ' ('+pilot.toString().replace(/\r?\n/g,' ')+')()',until('!'+at('#fishBand')+'.hidden'),
   wait(800),snap('fishing'),until('!'+at('#fishActions')+'.hidden'),snap('catch'),
   until(at('#fishTitle')+'.textContent.includes("'+name+'")'),click('#fishLeave'),until(held),
   ...(partner?checkPartner:checkTable),
   faults,...exit,wait(450),click('#joinOnline'),until(at('#onGo')),click('#onGo'),...streetPhone(),
   until(at('#belt [data-item="'+keyId+'"]')),snap(partner?'rejoined-partner':'rejoined-table'),faults,...exit];
 try{
   await launch('fishing',steps,852,393);
   const get=k=>states.find(s=>s.event===k);
   assert(get('field.caught').inputs>200);
   if(partner){
     assert.equal(get('field.caught').partner,'fish2');assert.equal(get('field.caught').meals,1);
     assert.equal(states.at(-1).partner,'fish2');assert.equal(states.at(-1).meals,1)
   }else{
     assert.equal(get('field.caught').table,1);
     assert.equal(get('place').placed,1);assert.equal(get('place').table,0);
     assert.equal(get('retrieve').placed,0);assert.equal(get('retrieve').table,1);
     assert.equal(states.at(-1).table,1);assert.equal(states.at(-1).placed,0)
   }
   assert(states.at(-1).cell>0&&states.at(-1).cell<9);
   assert(states.every(v=>v.cash===states[0].cash));assert.equal(srv.r.players.size,0);
   console.log('PASS fishing',JSON.stringify(states))
 }finally{
   Object.assign(field,{join:enter,tick,handle});
   writeFileSync(join(work,'fishing.json'),JSON.stringify(states,null,2))
 }
}
