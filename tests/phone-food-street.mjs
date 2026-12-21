// SHRJY_FIXTURE=tests/phone-food-street.mjs node tests/online-game.mjs custom
// Real online menu and fare service on the isolated local map. Do not book.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
export default async function({srv,work,auth,launch,until,at,click,wait,key,exit,snap,faults}){
 const traffic=[],motor=srv.r.ctx.modules.motor,original=motor.handle;
 motor.handle=(user,m)=>{
   if(m.t==='motor.plan'||m.t==='motor.book')traffic.push({action:m.t,ref:m.mapRef,name:m.name,x:m.x,z:m.z});
   return original(user,m)
 };
 const serial=(f,...args)=>'('+String(f).replace(/\s*\n\s*/g,' ')+')('+args.map(v=>JSON.stringify(v)).join(',')+')';
 function inspect(stage){
   const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
   const hit=b=>{
     const r=b.getBoundingClientRect();
     return !!r.height&&!!r.width&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
   };
   const els=all('#siteRows [data-site]:not([hidden])'),id=b=>Number(b.dataset.site);
   const header=q('#atlasTitle'),fare=q('#atlasFare');
   return {stage,lang:window.parkLanguage.en,w:innerWidth,h:innerHeight,title:header.textContent,
     mode:q('.citySheet').dataset.guide,food:q('[data-kind=food]').getAttribute('aria-pressed'),
     count:els.length,ids:els.map(id),visible:els.filter(hit).length,
     first:els[0]?.innerText,current:id(q('#siteRows .picked')),all:hit(q('[data-filter="0"]')),
     tabs:all('.atlasTop :is(#mapKinds,#atlasTabs) button').filter(hit).map(b=>b.innerText),
     fare:fare.hidden?'hidden':fare.dataset.state,top:hit(fare),selected:q('#placeTitle').textContent,
     hint:hit(q('#siteHint'))&&q('#siteHint').textContent,complete:q('#placeTitle').scrollWidth<=q('#placeTitle').clientWidth+1}
 }
 const hit=s=>[until('(()=>{const b='+at(s)+';if(!b||b.disabled)return false;const r=b.getBoundingClientRect();return r.width>0&&r.height>0&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()'),click(s)];
 const desk=[key('P'),until(at('.ios-home')),wait(480)];
 const close=[click('#atlasClose'),until('!'+at('#atlasCanvas')),wait(345)];
 const steps=[...auth(5)];
 for(const en of [false,true]){
   const tag=en?'en':'zh';
   if(en)steps.push(':viewport 560 320','window.parkLanguage.set(true)',wait(410));
   const target=en?1942:1951;
   const row='#siteRows [data-site="'+target+'"]';
   steps.push(...desk,...hit('.onApps [data-app=food]'),until(at('#atlasGuide.foodMode')),wait(350),
     serial(inspect,'food-'+tag),snap('nearby-'+tag),
     at(row)+'.scrollIntoView({block:"center",behavior:"instant"})',...hit(row),
     until(at('#atlasFare:not([hidden])')+'&&["ready","near","retry"].includes('+at('#atlasFare')+'.dataset.state)'),
     wait(550),serial(inspect,'select-'+tag),snap('trip-'+tag),...hit('#guideList'),wait(275),
     ...hit('#atlasTabs [data-filter="0"]'),wait(185),serial(inspect,'restore-'+tag),
     ...close,...desk,...hit('.onApps [data-app=city]'),until(at('#atlasCanvas')),wait(275),
     serial(inspect,'regular-'+tag),...close)
 }
 steps.push('window.parkLanguage.set(false)',wait(240),...exit,faults);
 const log=await launch('food-street',steps,844,390);
 const rows=log.split(/\r?\n/).filter(l=>l.startsWith('{')).map(JSON.parse).filter(v=>v.stage);
 writeFileSync(join(work,'street-food.json'),JSON.stringify({rows,traffic},null,2));
 assert.equal(rows.length,8);
 for(let i=0;i<rows.length;i+=4){
   const [entry,detail,back,city]=rows.slice(i,i+4);
   assert.equal(entry.food,'true');assert.equal(entry.title,entry.lang?'Nearby food':'附近美食');
   assert(entry.visible>=3&&entry.all,JSON.stringify([entry.title,entry.visible,entry.tabs]));
   assert.equal(entry.mode,'list');assert.equal(entry.tabs.length,3);
   assert.equal(entry.fare,'hidden');assert.equal(entry.current,entry.ids[0]);
   assert.equal(entry.count,new Set(entry.ids).size);
   for(let id=1931;id<=1954;id++)assert(entry.ids.includes(id),'missing '+id);
   assert(entry.ids.includes(1900)&&entry.ids.includes(1903));
   assert.equal(detail.current,entry.lang?1942:1951);
   assert.equal(detail.mode,'detail');assert.equal(detail.top,true,detail.selected);
   assert(detail.complete&&detail.hint&&detail.hint.includes('¥'),JSON.stringify(detail));
   assert.equal(detail.fare,'ready',detail.selected);
   for(const other of [back,city]){
     assert.equal(other.food,'false');assert(other.count>entry.count);assert.equal(other.fare,'hidden')
   }
 }
 assert.equal(traffic.length,2);assert(traffic.every(t=>t.action==='motor.plan'&&t.ref));
 console.log('PHONE FOOD ONLINE PASS',rows.length,'views,',traffic.length,'quotes, 0 bookings')
}
