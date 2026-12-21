// Loopback fixture for the optional DPR 3 CompositionController built by
// node tests/motor-wheel.mjs native build. Use SHRJY_QA_HOST=<that qaHost.exe>.
// SendPointerInput sends genuine WebView2 pointer events to this window only.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {touchVisit} from './touch-visit.mjs';

function observe(){
 const $=id=>document.getElementById(id),aim=$('aimTouch'),live=new Set(),events=[],points=[];
 for(const type of ['pointerdown','pointermove','pointerup','pointercancel','gotpointercapture','lostpointercapture']){
   document.addEventListener(type,e=>{
     if(e.pointerType!=='touch')return;
     if(type==='pointerdown')live.add(e.pointerId);
     if(type==='pointerup'||type==='pointercancel')live.delete(e.pointerId);
     const a=aim.getBoundingClientRect(),x=e.clientX,y=e.clientY;
     events.push({kind:type,t:Date.now(),trusted:e.isTrusted,finger:e.pointerId,owner:e.target.closest('[id]')?.id||'',
       x:Math.round(x),y:Math.round(y),outside:x<a.left||x>a.right||y<a.top||y>a.bottom})
   },true)
 }
 function mark(name){
   const state={name,t:Date.now(),size:[innerWidth,innerHeight,devicePixelRatio],live:[...live],
     on:!$('cross').hidden,held:aim.getAttribute('aria-pressed')==='true',ammo:$('clipLine').innerText,
     label:aim.innerText,sprinting:$('stick').classList.contains('sprinting')};
   points.push(state);return state
 }
 window.leftQA={mark,report:()=>({nativeSight:points,events})};return true
}
export default async function run(api){
 const {srv,work,origin,launch,snap,wait,until,at,exit,faults}=api;
 assert.equal(new URL(origin).hostname,'127.0.0.1');
 const tag=process.argv[3]||'wide',size={wide:[867,585],small:[740,360],tiny:[480,320],narrow:[320,520],portrait:[393,852]}[tag];
 assert.ok(size,'Use wide, small, tiny, narrow or portrait');
 const shots=[],seen=new Set();
 const timer=setInterval(()=>{
   for(const p of srv.r.ctx.players.values())if(p.started&&!seen.has(p)){
     seen.add(p);p.nextSpawn=Date.now()+145000;
     p.ws.on('message',(data,binary)=>{
       if(binary)return;
       const m=JSON.parse(data);
       if(m.t==='field.shot'&&m.gun)shots.push({time:Date.now(),a:p.a,gun:m.gun})
     })
   }
 },35);
 const touch=(op,id,who='aimTouch',x=.5,y=.5)=>[':touch',op,id,'#'+who,x,y].join(' ');
 const tap=[touch('down',1),wait(50),touch('up',1),wait(183)];
 const mark=name=>'leftQA.mark('+JSON.stringify(name)+')';
 const rest=until(at('#cross')+'.hidden'),screen=name=>snap('native-'+tag+'-'+name);
 const input=[...touchVisit(api,3).filter(s=>!s.startsWith(':grab ')),
   '('+String(observe).replace(/\r?\n/g,' ')+')()',wait(300),mark('rest'),
   ...tap,mark('tap'),screen('on'),
   touch('down',1,'stick'),touch('move',1,'stick',.5,.06),touch('down',2,'leap'),wait(116),
   mark('sprint'),touch('up',2,'leap'),touch('up',1,'stick'),wait(360),mark('still'),
   ...tap,mark('off'),touch('down',1),wait(453),mark('hold'),touch('up',1),wait(92),mark('released'),
   touch('down',1),touch('move',1,'stick'),wait(104),mark('capture'),
   touch('move',1,'aimTouch',2.48,-.19),wait(419),mark('drag'),screen('drag'),
   touch('down',2,'fireTouch'),wait(52),mark('pair'),touch('up',2,'fireTouch'),
   wait(187),mark('left'),touch('up',1),wait(97),mark('after'),screen('aid'),rest,mark('expired'),
   touch('down',1),touch('move',1,'aimTouch',-.68,.49),wait(397),
   touch('down',2,'fireTouch'),touch('up',1),mark('right'),touch('up',2,'fireTouch'),
   wait(112),mark('ended'),rest,mark('done'),'leftQA.report()',faults,...exit];
 let report=null;
 try{
   const out=await launch('sight-native-'+tag,input,size[0]*3,size[1]*3);
   report=JSON.parse(out.split(/\r?\n/).find(s=>s.startsWith('{')&&s.includes('"nativeSight":')));
   const {nativeSight:points,events}=report;
   const q=Object.fromEntries(points.map(p=>[p.name,p]));
   for(const p of points)assert.deepEqual(p.size,[...size,3]);
   for(const k of ['rest','off','released','expired','done'])assert.ok(!q[k].held&&!q[k].on&&!q[k].live.length,k);
   for(const k of ['tap','sprint','still','hold','capture','drag','pair','left'])assert.ok(q[k].held&&q[k].on,k);
   for(const k of ['after','right','ended'])assert.ok(!q[k].held&&q[k].on,k);
   assert.ok(q.sprint.sprinting&&!q.still.sprinting&&!q.capture.sprinting);
   assert.deepEqual(['sprint','still','capture','pair','left','after','right','done'].map(k=>q[k].live.length),[2,0,1,2,1,0,1,0]);
   assert.ok(events.length&&events.every(e=>e.trusted));
   const owns=(op,id)=>events.filter(e=>e.kind===op&&e.owner===id);
   const drag=owns('pointermove','aimTouch').filter(e=>e.outside);
   assert.ok(drag.length>=3,'drag must retain capture beyond button');
   assert.equal(owns('pointerdown','aimTouch').length,5);
   assert.equal(owns('pointerdown','stick').length,1);
   assert.equal(owns('pointerdown','fireTouch').length,2);
   assert.equal(owns('gotpointercapture','aimTouch').length,5);
   assert.equal(owns('lostpointercapture','aimTouch').length,5);
   assert.equal(shots.length,2);
   const delta=shots[1].a-shots[0].a,angle=Math.atan2(Math.sin(delta),Math.cos(delta));
   assert.ok(angle<-.06&&angle>-.4,'second shot must turn left '+angle);
   console.log('PASS native thumb',tag,events.length,'trusted events,',drag.length,'outside moves, turn',angle.toFixed(3))
 }finally{
   clearInterval(timer);
   writeFileSync(join(work,'native-'+tag+'.json'),JSON.stringify({...report,shots},null,2))
 }
}
