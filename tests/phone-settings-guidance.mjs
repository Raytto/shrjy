// SHRJY_FIXTURE=tests/phone-settings-guidance.mjs node tests/online-game.mjs custom
// Small landscape, page two to page one. Stop on the action, never
// place a call, buy a home or accept a job on behalf of the player.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function({work,auth,launch,wait,until,at,click,snap,key,exit,faults}){
 const steps=[...auth(5),':viewport 560 320',wait(420),key('P'),until(at('.ios-pages')),wait(500)];
 const hit=s=>[
   until('(()=>{const b='+at(s)+';if(!b||b.disabled)return false;b.scrollIntoView({block:"center",behavior:"instant"});const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()'),
   click(s),wait(275)];
 const page=n=>until(at('.ios-pages button:nth-child('+n+')[aria-current=true]'));
 // A delayed frame between a folder click and the next page must not
 // leave the old step's position timer watching a now-inert icon.
 function slowClick(selector){
   const raf=window.requestAnimationFrame;
   window.requestAnimationFrame=fn=>raf.call(window,()=>setTimeout(()=>raf.call(window,fn),230));
   try{document.querySelector(selector).click()}finally{window.requestAnimationFrame=raf}
 }
 function inspect(tag,selector,n){
   const el=document.querySelector(selector),h=document.querySelector('#smsFocus');
   const r=el.getBoundingClientRect(),o=h.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
   const point=document.elementFromPoint(x,y);
   const edge=el.closest('#iosDrawer')||el.closest('.ios-feed')||el.closest('#onContent');
   const z=edge.getBoundingClientRect();
   const rect=b=>[b.x,b.y,b.width,b.height].map(Math.round);
   return {tag,n,lang:window.parkLanguage.en,width:innerWidth,height:innerHeight,
     target:el.dataset.app||el.dataset.estate||el.dataset.field||el.id,label:el.innerText.slice(0,32),
     count:document.querySelectorAll('[data-sms-target]').length,
     bounds:rect(r),box:rect(z),marker:rect(o),step:Number(h.dataset.step),
     center:el.contains(point),point:point?.closest('button,[id]')?.id||'',
     fits:r.x>=z.x-1&&r.y>=z.y-1&&r.right<=z.right+1&&r.bottom<=z.bottom+1,
     aligned:Math.abs(x-(o.x+o.width/2))<2&&Math.abs(y-(o.y+o.height/2))<2,
     canClick:!el.disabled&&!el.closest('[inert]')&&getComputedStyle(h).pointerEvents==='none'}
 }
 function checkPage(){
   const page=document.querySelector('.onApps .ds-grid:not([inert])');
   const bounds=document.querySelector('.ios-feed').getBoundingClientRect(),bad=[];
   for(const button of page.children){
     const r=button.getBoundingClientRect(),label=button.querySelector('.ds-appname').getBoundingClientRect();
     if(r.x<bounds.x-1||r.right>bounds.right+1||label.width>r.width+1||
       !button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))bad.push(button.dataset.app)
   }
   return {pageTiles:page.children.length,apps:[...page.children].map(b=>b.dataset.app),bad}
 }
 const inspectPage='('+String(checkPage).replace(/\s*\n\s*/g,' ')+')()';
 const probe='('+String(inspect).replace(/\s*\n\s*/g,' ')+')';
 for(const [w,h,cases] of [
   [560,320,[['hire','work','sell','#lifeDialNext'],['home','mall','buyHome','[data-estate=view]']]],
   [844,390,[['mealJob','work','takeout',':is([data-field^="job-"],[data-field=route])']]]
 ])for(const en of [false,true]){
   if(w!==560&&!en)steps.push(':viewport '+w+' '+h,wait(360));
   steps.push('window.parkLanguage.set('+en+')',wait(240),
     ...hit('.ios-pages button:last-child'),page(3),
     until('[...document.querySelectorAll(".onApps .ds-grid")].every(p=>!p.getAnimations().length)'),inspectPage);
   for(const [id,folder,app,end] of cases){
     const tag=(en?'en':'zh')+'-'+id;
     steps.push(...hit('.ios-pages button:nth-child(2)'),page(2),
       until('[...document.querySelectorAll(".onApps .ds-grid")].every(p=>!p.getAnimations().length)'),inspectPage,
       ...hit('.ds-dock [data-app=messages]'),...hit('.sms-catalog'),...hit('[data-thread='+id+']'),
       ...hit('#iosLink'),page(1));
     const targets=['.onApps [data-app='+folder+']','#iosDrawer [data-app='+app+']',end];
     for(let i=0;i<targets.length;i++){
       const selector=targets[i]+'[data-sms-target]';
       const name=tag+'-'+(i+1);
       steps.push(until(at(selector)+'&&'+at('#smsFocus[data-step="'+(i+1)+'"]')),wait(490),
         probe+'('+JSON.stringify(name)+','+JSON.stringify(selector)+','+(i+1)+')');
       if(!i&&id==='hire'||i===1&&id==='home'||i===2&&id==='mealJob')steps.push(snap(name));
       if(!i)steps.push(inspectPage);
       if(i!==2)steps.push(en?click(selector):'('+String(slowClick).replace(/\s*\n\s*/g,' ')+')('+JSON.stringify(selector)+')',
         wait(430),'({folder:document.querySelector("#iosDrawer")?.dataset.folder,marker:document.querySelector("#smsFocus")?.dataset.step})')
     }
     steps.push(...hit('#onHome'),until('!'+at('#smsFocus')),until(at('.ios-pages')),wait(380))
   }
 }
 steps.push(key('P'),wait(460),...exit,faults);
 const log=await launch('phone-guide',steps);
 const data=log.split(/\r?\n/).filter(s=>s.startsWith('{')).map(JSON.parse);
 const rows=data.filter(r=>r.tag),pages=data.filter(r=>r.pageTiles);
 writeFileSync(join(work,'guide.json'),JSON.stringify({rows,pages},null,2));
 assert.equal(pages.length,16);
 assert.equal(pages.filter(p=>p.pageTiles===12).length,12);
 for(const p of pages){
   if(p.pageTiles!==12)assert.deepEqual(p.apps,['tennis','parkRides','rowing']);
   assert.deepEqual(p.bad,[])
 }
 assert.equal(pages.filter(p=>p.apps.includes('boss')).length,6);
 assert.equal(rows.length,18);
 const bad=rows.filter(r=>r.width!==(r.tag.includes('mealJob')?844:560)||r.height!==(r.width===560?320:390)||
   r.step!==r.n||r.count!==1||!r.canClick||
   !r.center||!r.fits||!r.aligned||r.lang!==r.tag.startsWith('en'));
 assert.equal(bad.length,0,JSON.stringify(bad.slice(0,2)));
 console.log('PHONE GUIDE PASS',rows.length,'targets')
}
