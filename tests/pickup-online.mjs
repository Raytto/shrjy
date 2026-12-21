// SHRJY_FIXTURE=tests/pickup-online.mjs node tests/online-game.mjs custom [small|pad|touch|loaded|current|nine]
// Only the initial damage, loadout and positions are staged. The drop,
// owner lock, proximity request, inventory and use run on the local room.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {touchVisit} from './touch-visit.mjs';

export default async function({srv,origin,work,auth,streetPhone,launch,wait,snap,until,at,click,key,faults,exit}){
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const {ctx}=srv.r,{field}=ctx.modules,{join:enter,tick,handle}=field,{stageDrops}=ctx;
 const mode=process.argv[3]||'desk',touch=mode==='touch',mobile=touch||mode==='small';
 const pad=mode==='pad',current=mode==='current',nine=mode==='nine',loaded=current||nine||mode==='loaded',states=[];
 // The supplied screenshot shows the west end of Jiangtan's sand courts,
 // two empty guns on keys 3/4 and an active laser with 11 shots on key 9.
 const [x,y,z,yaw]=loaded?[516,0,-1419,-Math.PI/2]:[-661.8,-8.2,-3320,0];
 const stand=(p,d)=>ctx.teleport(p,drop.x-d*Math.sin(yaw),y,drop.z+d*Math.cos(yaw),yaw);
 let step=0,drop,time,actor;
 function sample(p,event){
   const f=p.data.field;
   states.push({event,hp:p.hp,med:f.kit.items.med||0,rev:f.kit.rev,pulse:f.ammo.pulse,storm:f.ammo.storm,
     rail:f.ammo.rail,fan:f.ammo.fan,rapid:f.ammo.rapid,
     distance:drop&&Math.hypot(p.x-drop.x,p.z-drop.z)})
 }
 ctx.stageDrops=rows=>{
   if(!drop)drop=rows.find(q=>q.items[0]?.key==='med')?.items[0];
   stageDrops(rows)
 };
 field.join=p=>{
   actor=p;p.mesh=false;p.nextSpawn=ctx.clock()+155000;
   if(step===0){
     const f=p.data.field;f.hp=p.hp=40;f.armor=0;
     f.ammo=loaded?{pulse:5,fan:nine?6:0,rapid:nine?7:0,bolt:4,orbit:3,glaze:5,arc:50,rail:11}:{pulse:0,storm:4};
     f.kit={rev:1,items:{med:1},wear:{}};
     step=1
   }
   enter(p);sample(p,'join')
 };
 field.handle=(p,m)=>{
   const result=handle(p,m);
   if(m.t==='field.take'||m.t==='field.gear')sample(p,m.action||'take');
   return result
 };
 field.tick=(dt,t)=>{
   tick(dt,t);
   const p=actor;
   if(!p?.started||!p.ws||p.disconnected)return;
   if(step===1&&t-p.started>3200){
     step=2;time=t;
     ctx.teleport(p,x,y,z,yaw);
     field.handle(p,{t:'field.gear',kind:'gear',action:'drop',key:'med',worn:false,rev:p.data.field.kit.rev});
     if(drop)stand(p,5.5)
   }
   if(step===2&&drop&&t-time>2500){
     step=3;stand(p,3.18)
   }
 };
 const up=k=>'document.body.dispatchEvent(new KeyboardEvent("keyup",{code:"Key'+k+'",key:"'+k.toLowerCase()+'",bubbles:true,cancelable:true}))';
 const tap=k=>[key(k),up(k)];
 const index=nine?8:current?3:loaded?2:3;
 const held=at('#belt [data-slot="'+index+'"][data-item="wear-med"].active');
 const dry=at('#belt [data-slot="1"][data-item="path-pulse"].active');
 const first=at('#belt [data-slot="0"][data-item="slot-4"].active[data-grade="0"]');
 const digit=n=>'(()=>{for(const t of ["keydown","keyup"])document.body.dispatchEvent(new KeyboardEvent(t,{code:"Digit'+n+'",key:"'+n+'",bubbles:true,cancelable:true}));return true})()';
 const bag=at('#packGrid [data-cell="1"][data-go="bag-path-pulse"][data-grade="1"]');
 const begin=touch?touchVisit({srv,auth,until,at,click,wait},4):auth(4);
 const finger=t=>at('#fireTouch')+'.dispatchEvent(new PointerEvent("pointer'+t+'",{pointerType:"touch",pointerId:7,isPrimary:true,bubbles:true,cancelable:true}))';
 const use=pad?[
   '(()=>{const p=window._pad={connected:true,index:0,mapping:"standard",axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};Object.defineProperty(document,"hasFocus",{configurable:true,value:()=>true});Object.defineProperty(navigator,"getGamepads",{configurable:true,value:()=>{window._seen=(window._seen||0)+1;return [p]}});return true})()',
   until('window._seen>=3'),'window._pad.axes[2]=.62',until('document.body.classList.contains("padMode")'),
   'window._pad.axes[2]=0',wait(245),snap('pad-held'),'window._pad.buttons[7]={pressed:true,value:1}',wait(350),
   'window._pad.buttons[7]={pressed:false,value:0}']:
   touch?[until(at('#fireTouch')+'.getBoundingClientRect().width>0'),finger('down'),wait(160),finger('up')]:
   [digit(index+1)];
 const replaced=nine?'rail':current?'rapid':'fan';
 const active=at(current?'#belt [data-slot="3"][data-item="path-rapid"].active em':'#belt [data-slot="8"][data-item="path-rail"].active em');
 const displaced=at('#packGrid [data-go="bag-path-'+replaced+'"]')+'.dataset.cell>=10';
 const after=mode==='loaded'?displaced:at('#packGrid [data-go="bag-path-'+replaced+'"]')+'.dataset.cell==='+JSON.stringify(String(index));
 const received=loaded?[
   click('#belt [data-slot="'+(current?3:8)+'"]'),until(active),wait(2150),snap('nearby'),
   until(held),until(nine?'!'+at('#belt [data-item="path-rail"]'):at('#belt [data-item="path-rail"] em')+'.textContent==="11"'),snap('loaded'),
   digit(0),until(at('#packGrid [data-cell="'+index+'"][data-go="bag-wear-med"]')),
   until(displaced),snap('loaded-bag'),
   click('#packGrid [data-go="bag-wear-med"]'),until('!'+at('#packGrid [data-go="bag-wear-med"]')),
   ...tap('I'),until(at('#sheet')+'.hidden'),until(active+'.textContent==='+JSON.stringify(current?'0':'11'))]:[
   wait(2180),snap('nearby'),
   until(held),wait(550),snap('in-hand'),...tap('X'),wait(730),snap('third-person'),
   ...tap('I'),until(bag),snap('saved-empty-gun'),...tap('I'),until(at('#sheet')+'.hidden'),
   wait(320),...use,until(dry)];
 const actions=[...begin.filter(q=>!q.startsWith(':grab ')),until(dry),...received,
   wait(750),snap('restored'),digit(1),until(first),digit(2),until(dry),faults,...exit,
   wait(460),click('#joinOnline'),until(at('#onGo')),click('#onGo'),...streetPhone(),until(dry),
   wait(500),snap('rejoined'),
   ...(loaded?[digit(0),until(after),snap('reload-bag'),...tap('I')]:[]),faults,...exit];
 try{
   await launch('pickup',actions,...(mobile?[852,393]:[1180,700]));
   assert.deepEqual(states.map(s=>s.event),['join','drop','take','use','join']);
   assert.deepEqual(states.map(s=>s.med),[1,0,1,0,0]);
   assert.deepEqual(states.map(s=>s.hp),[40,40,40,72,72]);
   assert(states.every(s=>s.pulse===(loaded?5:0)));
   assert(states.every(s=>loaded?s.rail===11&&s.rapid===(nine?7:0)&&s.fan===(nine?6:0):s.storm===4));
   assert(Math.abs(states[2].distance-3.18)<.13);
   assert.equal(srv.r.players.size,0);
   console.log('PASS contact kit',JSON.stringify({mode,states}))
 }finally{
   Object.assign(field,{join:enter,tick,handle});ctx.stageDrops=stageDrops;
   writeFileSync(join(work,'pickup.json'),JSON.stringify(states,null,2))
 }
}
