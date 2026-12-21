// SHRJY_FIXTURE=tests/item-grade-ui.mjs node tests/online-game.mjs fixture
// Isolated loopback game and disposable profile only. No purchases are made.
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';

function inspect(view){
 const find=(el,selector)=>el.querySelector(selector);
 const read=(el,key)=>getComputedStyle(el).getPropertyValue(key).trim();
 const rows=[];
 function add(node,icon,name,grade){
   const rect=icon.getBoundingClientRect(),box=icon.getBBox();
   const line=icon.dataset.art.startsWith('vehicle-')?find(icon,'path[stroke]'):null;
   rows.push({id:icon.dataset.art,grade:+grade,ink:read(name,'color'),background:read(node,'background-image'),
     glyph:line?read(line,'stroke'):read(icon,'color'),box:[rect.width,rect.height,box.width,box.height].map(Math.round),
     title:(node.title||node.textContent).trim().slice(0,34)})
 }
 if(view==='cars')for(const el of document.querySelectorAll('.mn-choice[data-grade]'))
    add(el,find(el,'svg[data-art]'),find(el,'strong[data-grade]'),el.dataset.grade);
 else if(view==='inspect')for(const el of document.querySelectorAll('.mn-banner'))
    add(el,find(el,'svg[data-art]'),find(el,'strong[data-grade]'),find(el,'strong').dataset.grade);
 else if(view==='belt'||view==='pack'){
   const selector=view==='belt'?'#belt [data-grade]':'#packGrid [data-grade]';
   for(const el of document.querySelectorAll(selector)){
     const icon=find(el,'svg[data-art]');add(el,icon,find(el,'i'),el.dataset.grade)
   }
 }else for(const el of document.querySelectorAll('.onGun[data-grade]'))
    add(el,find(el,'svg[data-art]'),el,el.dataset.grade);
 return {view,rows}
}
export default async function({srv,work,auth,launch,wait,snap,click,key,until,at,exit}){
 const field=srv.r.ctx.modules.field,joinField=field.join;
 field.join=p=>{
   srv.r.ctx.earn(p,4365-p.cash,'test');
   Object.assign(p.data.field.ammo,{rapid:36,fan:10,bolt:10,rail:12,arc:18,shell:4});
   p.data.field.reserve={storm:18,glaze:6,rift:4};
   joinField(p)
 };
 const open=s=>[until(at(s)),click(s),wait(210)],app=k=>open('[data-app="'+k+'"]');
 const audit=k=>'window.gradeInspect("'+k+'")';
 const gate=s=>at(s)+'.scrollIntoView({block:"center",behavior:"instant"})';
 const test=[
   ...auth(2),'(()=>{window.gradeInspect=('+inspect.toString().replace(/\r?\n/g,' ')+');return true})()',
   audit('belt'),snap('item-hud'),...open('#wearOpen'),until(at('#packGrid')),audit('pack'),snap('item-pack'),
   ...open('#packClose'),key('P'),...app('mall'),...app('kit'),...open('[data-field="tab-guns"]'),
   audit('guns'),gate('[data-field="gun-storm"]'),wait(180),snap('item-guns'),
   ...open('[data-field="gun-storm"]'),audit('confirm'),snap('item-confirm'),
   ...open('[data-field="tab-guns"]'),...open('[data-field="tab-wear"]'),audit('wear'),snap('item-wear'),
   ...open('[data-field="tab-armor"]'),audit('armor'),snap('item-armor'),...open('.ios-homebar'),
   ...app('mall'),...app('shop'),until(at('.mn-choice[data-grade]')),audit('cars'),snap('item-cars'),
   ...open('[data-mn="inspect"][data-ref="35"]'),audit('inspect'),snap('item-car-inspect'),
   ...open('#onHang'),wait(310),'window.faults',...exit
 ];
 const w=Number(process.env.ITEM_QA_WIDTH)||1280,h=Number(process.env.ITEM_QA_HEIGHT)||720;
 const log=await launch('item-view',test,w,h);
 const reports=log.split(/\r?\n/).filter(l=>l.startsWith('{')&&l.includes('"view"')&&l.includes('"rows"')).map(l=>JSON.parse(l));
 writeFileSync(join(work,'item-report.json'),JSON.stringify(reports,null,2));
 const palette=['#d4dbe4','#96d5b2','#94bee8','#c5a7e5','#e7b48b'].map(s=>'rgb('+s.slice(1).match(/../g).map(v=>parseInt(v,16)).join(', ')+')');
 const expect={pulse:1,rapid:2,fan:2,bolt:2,storm:3,arc:3,rail:3,glaze:3,shell:4,rift:4,orbit:4,fist:0,orb:1};
 assert.equal(reports.length,8);
 for(const {view,rows} of reports){
   assert.ok(rows.length,view);
   for(const row of rows){
     const context=view+' '+row.id;
     assert.equal(row.ink,palette[row.grade],context+' text');
     assert.equal(row.glyph,palette[row.grade],context+' graphic');
     assert.ok(row.box.every(n=>n>=12),context+' drawing '+row.box);
     if(Object.hasOwn(expect,row.id))assert.equal(row.grade,expect[row.id],context)
   }
 }
 const rows=view=>reports.find(o=>o.view===view).rows;
 assert.ok(rows('cars').length>=20);assert.equal(rows('guns').length,11);
 assert.equal(rows('confirm')[0].id,'storm');assert.equal(rows('inspect')[0].id,'vehicle-35');
 const first=rows('belt');
 assert.deepEqual(first.map(a=>a.id),rows('pack').slice(0,first.length).map(a=>a.id));
 assert.deepEqual(rows('pack').slice(first.length).map(a=>a.id+'-'+a.grade).sort(),['cell-3','cell-4','heavy-3','orb-1']);
 const colors=new Map();
 for(const row of [...first,...rows('pack')]){
   assert.match(row.background,/linear-gradient/);
   if(!colors.has(row.grade))colors.set(row.grade,row.background);
   assert.equal(row.background,colors.get(row.grade),row.id+' uses the same color for this grade in both views')
 }
 assert.equal(colors.size,5);assert.equal(new Set(colors.values()).size,5)
 console.log('ITEM_GRADE_PASS',reports.map(({view,rows})=>[view,rows.length]))
}
