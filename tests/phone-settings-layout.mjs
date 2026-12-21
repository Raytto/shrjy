// SHRJY_FIXTURE=tests/phone-settings-layout.mjs node tests/online-game.mjs custom
// Spot regressions in the street's high-density bottom row. Render with
// the real controls, use the canvas pointer route to switch to touch.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
export default async function({work,auth,launch,wait,snap,until,at,click,exit,faults}){
 function probe(){
   const $=id=>document.getElementById(id),hits=[],overlap=[],regions={};
   const handheld=$('battle').classList.contains('handheld');
   const target=el=>{
     const r=el.getBoundingClientRect();
     if(!r.width||!r.height||!el.checkVisibility({visibilityProperty:true,opacityProperty:true}))return;
     const at=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
     if(!el.contains(at))hits.push([el.id||el.dataset.item,at?.closest('[id]')?.id||'none']);
     return r
   };
   for(const id of ['streetChat','onMobile','onPhoneHint','wearOpen','equipment','aimTouch','stick','leap','fireTouch']){
     const e=$(id);if(e)regions[id]=target(e)
   }
   for(const slot of $('belt').children)target(slot);
   regions.belt=$('belt').getBoundingClientRect();
   const ids=Object.keys(regions);
   for(const i of ['streetChat','onMobile','onPhoneHint']){
     const a=regions[i];
     if(!a){hits.push([i,'missing']);continue}
     for(const j of ids){
       const b=regions[j];
       if(b&&i!==j&&a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y)overlap.push([i,j])
     }
   }
   const boxes=Object.fromEntries(Object.entries(regions).filter(([,r])=>r).map(([i,r])=>[i,[r.left,r.top,r.right,r.bottom].map(Math.round)]));
   return {viewport:[innerWidth,innerHeight],en:window.parkLanguage.en,handheld,slots:$('belt').children.length,hits,overlap,boxes}
 }
 const desktop=[[1360,776],[1240,718],[844,390],[1152,648],[1010,620],[1011,620],[1160,640],[1161,640],[1280,720],[1440,810],[1450,900],[1451,900],[1536,864],[1600,900],[1920,1080],[1024,512],[960,540],[904,514],[836,440],[835,430],[812,375],[740,360],[700,375]];
 const touch=[[1366,768],[1024,768],[912,412],[844,390],[812,375],[780,360],[775,360],[740,360],[667,375],[640,360],[600,360],[560,320],[568,320]];
 const read='('+String(probe).replace(/\s*\n\s*/g,' ')+')()';
 const pointer='(()=>{for(const type of ["pointerdown","pointercancel"])document.querySelector("#world").dispatchEvent(new PointerEvent(type,{pointerType:"touch",pointerId:9,isPrimary:true,clientX:innerWidth/2,clientY:innerHeight/2,bubbles:true,cancelable:true}));return true})()';
 const actions=[...auth(4),until(at('#streetChat:not([hidden])'))];
 for(const sizes of [desktop,touch]){
   if(sizes===touch)actions.push(pointer,wait(320),until(at('#battle.handheld')));
   for(const en of [false,true]){
     actions.push('window.parkLanguage.set('+en+')',wait(150));
     for(const [w,h] of sizes){
       actions.push(':viewport '+w+' '+h,wait(140),read);
       if(!en&&[1152,844,568,780].includes(w))actions.push(snap((sizes===touch?'touch':'desktop')+'-'+w))
     }
   }
 }
 actions.push(click('#streetChat'),until(at('#nearChat:not([hidden])')),click('#nearChat [data-close]'),wait(250),
   click('#onMobile'),wait(450),snap('small-home'),click('[data-app=settings]'),until(at('#phoneSettings')),snap('small-settings'),
   click('#onHome'),until(at('.ds-dock')),click('.ios-homebar'),wait(450),...exit,faults);
 const log=await launch('phone-layout',actions);
 const rows=log.split(/\r?\n/).filter(s=>s.startsWith('{')&&s.includes('"viewport":')).map(JSON.parse);
 const bad=rows.filter(r=>r.slots!==10||r.hits.length||r.overlap.length);
 writeFileSync(join(work,'phone-layout.json'),JSON.stringify({bad,rows}));
 let i=0;
 for(const sizes of [desktop,touch])for(const en of [false,true])for(const size of sizes){
   const r=rows[i++];assert.deepEqual(r.viewport,size);assert.equal(r.en,en);assert.equal(r.handheld,sizes===touch)
 }
 assert.equal(rows.length,i);assert.equal(bad.length,0,JSON.stringify(bad.slice(0,2)));
 console.log('PHONE HUD PASS',rows.length,'layouts')
}
