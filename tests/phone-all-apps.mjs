// SHRJY_FIXTURE=tests/phone-all-apps.mjs node tests/online-game.mjs custom [solo|online]
// Walk every icon on a short screen using the page dots and hit-tested
// controls. No rides, purchases, orders or competitions are confirmed.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {inventory} from './phone-expected.mjs';
import {revealPhoneApp} from './phone-page.mjs';
export default async function({work,auth,launch,until,at,click,wait,key,exit,snap,faults}){
 const serial=(f,...args)=>'('+String(f).replace(/\s*\n\s*/g,' ')+')('+args.map(v=>JSON.stringify(v)).join(',')+')';
 function inspect(){
   const ids=s=>[...document.querySelectorAll(s+' [data-app]')].map(b=>b.dataset.app);
   return {grid:ids('.onApps'),dock:ids('.ds-dock'),count:document.querySelectorAll('.ios-pages button').length}
 }
 function result(section,id){
   const q=s=>document.querySelector(s),shown=s=>!!q(s)?.getClientRects().length;
   const role=shown('#atlasCanvas')?'map':shown('.rallyWindow')?'race':shown('#iosDrawer')?'folder':
    shown('.ios-home')?'home':shown('#onContent')?'phone':'other';
   const title=q('.onPhone header strong')?.textContent||q('#iosDrawer h3')?.textContent||
     q('#atlasTitle')?.textContent||q('.rallyWindow h2')?.textContent||'';
   const detail=q('#onContent')?.innerText.trim()||'';
   const selector={settings:'#phoneSettings',homes:'[data-estate=mine].primary',buyHome:'[data-estate=market].primary',
     food:'[data-kind=food][aria-pressed=true]',city:'[data-filter="0"][aria-pressed=true]',boards:'.boards.shop',
     camera:'#iosShoot',tower:'#skyStack',sell:'#lifeDialNext, #lifeBatch',cake:'#cakeStart',dev:'#workRide'}[id];
   const icons=[...document.querySelectorAll('#iosDrawer [data-app]')].map(el=>el.dataset.app);
   return {id,section,role,title,detail:detail.slice(0,35),icons,ok:!selector||!!q(selector)}
 }
 const hit=s=>[until('(()=>{const b='+at(s)+';if(!b||b.disabled||b.closest("[inert]"))return false;const r=b.getBoundingClientRect();return r.width>0&&r.height>0&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})()'),click(s)];
 const folders=['work','mall'];
 const modes=process.argv.slice(3);
 for(const mode of modes.length?modes:['solo','online']){
   const solo=mode==='solo',expected={...inventory(mode),quick:['wallet']};
   const steps=solo?[until(at('#playNow')),click('#playNow'),until(at('#splash')+'.dataset.stage==="street"'),
     wait(1050),at('[data-go=unlocked]')+'?.click()',wait(420),key('P')]:auth(3,true,{keepPhone:true});
   const desk=[until(at('.ios-home')),wait(400)];
   steps.push(...desk,serial(inspect),snap(mode+'-grid'));
   for(const [section,ids] of Object.entries(expected))for(const id of ids){
     const folder=folders.includes(section);
     if(section!=='dock'&&section!=='quick')steps.push(revealPhoneApp(folder?section:id));
     const icon=(area,k)=>area+' [data-app="'+k+'"]';
     if(folder)steps.push(...hit(icon('.onApps',section)),wait(240));
     const button=section==='quick'?'#onQuickCash':icon(folder?'#iosDrawer':section==='dock'?'.ds-dock':'.onApps',id);
     steps.push(...hit(button),wait(120),serial(result,section,id));
     if(['tower','food','settings','boards'].includes(id))steps.push(snap(mode+'-'+id));
     const map=id==='food'||id==='city'||!solo&&id==='boss'||solo&&id==='mahjong';
     const race=solo&&(id==='race'||id==='playRace');
     if(map||race){
       steps.push(click(race?'.rallyWindow [data-go=resume]':'#atlasClose'),wait(270),key('P'),...desk)
     }else if(folders.includes(id)){
       steps.push(click('.ios-folder-back'),until('!'+at('#iosDrawer')))
     }else steps.push(click('.ios-homebar'),until(at('.ios-home')))
   }
   steps.push(key('P'),wait(420),...solo?[]:exit,faults);
   const log=await launch('all-'+mode,steps,844,390);
   const records=log.split(/\r?\n/).filter(l=>l.startsWith('{')).map(JSON.parse);
   const rows=records.filter(v=>v.id&&v.section),shelf=records.find(v=>v.grid);
   writeFileSync(join(work,'all-'+mode+'.json'),JSON.stringify({shelf,rows},null,2));
   assert.deepEqual(shelf.grid,expected.grid);assert.deepEqual(shelf.dock,expected.dock);
   assert.equal(shelf.count,solo?2:3);
   for(const [section,ids] of Object.entries(expected))assert.deepEqual(rows.filter(r=>r.section===section).map(r=>r.id),ids);
   for(const row of rows){
     if(folders.includes(row.id)){
       assert.equal(row.role,'folder');assert.deepEqual(row.icons,expected[row.id]);continue
     }
     assert(row.ok&&['map','phone','race'].includes(row.role),JSON.stringify(row));
     if(row.role==='phone')assert(row.title&&row.detail,JSON.stringify(row))
   }
   console.log('PHONE APPS PASS',mode,rows.length)
 }
}
