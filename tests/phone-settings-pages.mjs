// SHRJY_FIXTURE=tests/phone-settings-pages.mjs node tests/online-game.mjs custom
// Exercise the live phone. Synthetic gestures include the compatibility
// click delivered by some browsers after dragging an app icon.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';

export default async function({work,auth,launch,until,wait,at,click,snap,key,exit,faults}){
 const tile='.onApps .ds-grid:not([inert]) button',dock='.ds-dock [data-app=camera]';
 const serial=(fn,...args)=>'('+String(fn).replace(/\s*\n\s*/g,' ')+')('+args.map(v=>JSON.stringify(v)).join(',')+')';
 function drag(selector,dx,dy,kind,type){
   const el=document.querySelector(selector),r=el.getBoundingClientRect();
   const fire=(name,x,y,id=24)=>el.dispatchEvent(new PointerEvent(name,{
     bubbles:true,pointerType:type,pointerId:id,isPrimary:id===24,button:0,
     clientX:r.x+r.width/2+x,clientY:r.y+r.height/2+y
   }));
   fire('pointerdown',0,0);
   fire('pointermove',dx,dy);
   if(kind==='multi')fire('pointerdown',0,0,25);
   fire(kind==='cancel'?'pointercancel':'pointerup',dx,dy);
   el.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1,cancelable:true}))
 }
 function view(tag,n){
   const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
   const dots=all('.ios-pages button'),pages=all('.onApps .ds-grid');
   const selected=pages.filter(p=>!p.inert);
   const bad=[];
   if(selected.length!==1||selected[0]!==pages[n-1]||dots.length!==pages.length||
     dots.some((d,i)=>d.getAttribute('aria-current')!==String(i===n-1)))bad.push('current');
   const tiles=all('.onApps .ds-grid:not([inert]) button');
   for(const el of [...tiles,...dots,...all('.ds-dock [data-app]')]){
     const r=el.getBoundingClientRect(),label=el.querySelector('.ds-appname');
     const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
     if(!r.width||!r.height||!el.contains(hit)||label&&label.getBoundingClientRect().width>r.width+1)
       bad.push([el.dataset.app||'dot',Math.round(r.x),Math.round(r.y),hit?.closest('[id]')?.id])
   }
   const active=document.activeElement;
   return {tag,bad,page:n,w:innerWidth,h:innerHeight,en:window.parkLanguage.en,shown:tiles.map(b=>b.dataset.app),
     count:pages.flatMap(p=>[...p.children]).length,dots:dots.map(d=>d.ariaLabel),focus:active.dataset.app||'',
     focusedTile:tiles.includes(active),drawer:!!$('#iosDrawer')}
 }
 function pad(){
   const p={connected:true,index:0,mapping:'standard',axes:[0,0,0,0],
     buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
   window.pressQA=(...buttons)=>{
     window.padFrames=0;
     p.buttons.forEach((b,i)=>{b.pressed=buttons.includes(i);b.value=Number(b.pressed)})
   };
   Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>true});
   Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>{window.padFrames++;return [p]}});
   window.pressQA()
 }
 const input=(...buttons)=>['window.pressQA('+buttons.join(',')+')',until('window.padFrames>=3')];
 const press=(...buttons)=>[...input(...buttons),...input()];
 const page=(tag,n)=>[wait(275),until('[...document.querySelectorAll(".onApps .ds-grid")].every(p=>!p.getAnimations().length)'),serial(view,tag,n)];
 const swipe=(tag,n,dx,dy=2,kind='swipe',type='touch',selector=tile)=>[
   serial(drag,selector,dx,dy,kind,type),...page(tag,n)];
 const keyboard=code=>'document.body.dispatchEvent(new KeyboardEvent("keydown",{bubbles:true,key:"'+code+'",code:"'+code+'",cancelable:true}))';
 const dot=n=>click('.ios-pages button:nth-child('+n+')');
 const hit=s=>[until(at(s)),at(s)+'.scrollIntoView({block:"center",behavior:"instant"})',
   until('(()=>{const b='+at(s)+',r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()'),
   click(s),wait(200)];
 const wheel=event=>at('.ios-feed')+'.dispatchEvent(new WheelEvent("wheel",{bubbles:true,cancelable:true,'+event+'}))';
 const steps=[...auth(6),key('P'),until(at('.ios-pages button')),wait(500),snap('initial'),
   ...page('start',1),...swipe('edge',1,110),...swipe('short',1,-15),
   ...swipe('vertical',1,-28,100),...swipe('cancel',1,-130,1,'cancel'),
   ...swipe('multi',1,-120,1,'multi'),...swipe('touch',2,-145),snap('swipe'),
   ...swipe('mouse',1,134,2,'swipe','mouse'),...swipe('dock',2,-144,1,'swipe','touch',dock),
   ...swipe('dots',1,105,1,'swipe','touch','.ios-pages button:last-child'),
   keyboard('PageDown'),...page('down',2),keyboard('ArrowLeft'),...page('left',1),
   wheel('deltaX:80'),...page('wheel',2),wheel('deltaY:-105'),...page('scroll',2),
   wheel('deltaY:-88,shiftKey:true'),...page('shift',1),
   serial(pad),...input(),...press(5,0),...page('pad-next',2),snap('pad-page'),
   ...press(4),...page('pad-back',1),
   ...press(15),...press(15),...press(15),...page('pad-column',1),
   ...press(15),...page('pad-right',2),...press(14),...page('pad-left',1),
   'delete navigator.getGamepads&&delete document.hasFocus',wait(320)];
 const sizes=[[1440,810],[1152,648],[1024,576],[844,665],[844,664],[844,390],[780,360],[568,320],[560,320]];
 for(const en of [false,true]){
   steps.push('window.parkLanguage.set('+en+')',wait(180));
   for(const [w,h] of sizes){
     steps.push(':viewport '+w+' '+h,wait(90),dot(1),...page('layout',1),dot(2),...page('layout',2));
     if(w===568)steps.push(snap(en?'small-en':'small-zh'))
     if(h<665)steps.push(...swipe('layout',3,-130),...swipe('third-edge',3,-130))
   }
 }
 steps.push(dot(1),wait(330),...hit('.ds-dock [data-app=messages]'),...hit('.sms-catalog'),
   ...hit('[data-thread=sat]'),...hit('#iosLink'),until(at('[data-app=weekend][data-sms-target]')),
   ...page('sms-target',2),snap('sms-page'),dot(1),until('!'+at('#smsFocus')),wait(330),
   click('[data-app=work]'),until(at('#iosDrawer')),wait(330),snap('small-folder'),
   keyboard('Escape'),...page('folder-back',1),key('P'),wait(480),...exit,faults);
 const log=await launch('phone-pages',steps,1440,810);
 const rows=log.split(/\r?\n/).filter(s=>s.startsWith('{')).map(JSON.parse).filter(r=>r.tag);
 writeFileSync(join(work,'pages.json'),JSON.stringify(rows,null,2));
 const bad=rows.filter(v=>v.bad.length||v.drawer);
 assert.equal(bad.length,0,JSON.stringify(bad.slice(0,3)));
 const layouts=rows.filter(v=>v.tag==='layout');
 assert.equal(layouts.length,sizes.reduce((n,[,h])=>n+(h<665?3:2),0)*2);
 for(const en of [false,true])for(const [w,h] of sizes){
   const list=layouts.filter(v=>v.en===en&&v.w===w&&v.h===h).flatMap(v=>v.shown);
   assert.equal(list.length,27);assert.equal(new Set(list).size,27);
   assert.deepEqual(list.slice(0,6),['work','mall','settings','garage','homes','food']);
   assert.equal(list.at(-1),'rowing')
 }
 for(const v of rows){
   assert.equal(v.count,27);assert.equal(v.dots.length,v.h<665?3:2);
   assert.equal(v.dots[0].startsWith('Page '),v.en);
   if(v.tag.startsWith('pad-'))assert(v.focusedTile,v.tag+' lost tile focus');
   if(v.tag==='pad-column'||v.tag==='pad-left')assert.equal(v.focus,'garage');
   if(v.tag==='pad-right'||v.tag==='pad-next')assert.equal(v.focus,v.shown[0])
 }
 console.log('PHONE PAGES PASS',rows.length,'checks')
}
