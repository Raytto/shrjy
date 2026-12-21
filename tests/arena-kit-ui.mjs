// Exercise the production item state machine and inventory views together.
// Local WebView2 only. No accounts, network credentials or SMS are used.
import {readFileSync,mkdtempSync,writeFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {strict as assert} from 'node:assert';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {characterFields} from '../hosting/online/character.mjs';
import {sourceReader} from '../tools/sources.mjs';

function probe(){
 const $=id=>document.getElementById(id),touchUI=innerWidth<=800;
 let gate='',time=10000,k,last,near=[];
 if(touchUI)$('battle').classList.add('handheld');
 function openSheet(name,html){gate=name;$('sheet').className=name;$('sheet').innerHTML=html;$('sheet').hidden=false}
 function closeSheet(){gate='';$('sheet').innerHTML='';$('sheet').hidden=true}
 const UI={text:s=>s},ArenaFlight={choosing:false};
 const Arena={live:true,active:true};
 const Online={me:{hp:54,avatar:3,shirt:'#ea7533',hat:'bucket'},get serverNow(){return time},
   notice(t){last=t},send(m){
    const result=kitAction(k,m,time,100-this.me.hp);
    if(result.drop)near.push({key:near.length+1,item:result.drop,d:1,object:false});
    if(result.heal)this.me.hp+=result.heal;
    if(result.error)last=result.error;
    draw();return true
   }};
 const ArenaLoot={nearby:()=>near,take(key){const item=near.find(o=>o.key===key);if(item&&addItem(k,item.item))near=near.filter(o=>o!==item);draw()}};
 function draw(){ArenaKit.update(structuredClone(k),gearCatalog)}
 function check(ok,n){if(!ok)throw Error(n)}
 function click(el){check(!!el,'missing button');el.click()}
 function key(code){check(ArenaKit.key({code}),'unhandled '+code)}
 function slot(i){return document.querySelector('#akWindow [data-ak-slot="'+i+'"]')}
 function point(el){
   const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}
 }
 function drag(a,b){
   const from=slot(a),to=slot(b);
   check(!!from&&!!to,'drag targets');
   const p=point(from),q=point(to);
   for(const kind of ['pointerdown','pointermove','pointerup']){
    const pt=kind==='pointerdown'?p:q;
    from.dispatchEvent(new PointerEvent(kind,{pointerId:2,isPrimary:true,clientX:pt.x,clientY:pt.y,button:0,bubbles:true,cancelable:true}))
   }
 }
 function setup(tier){
   k=createKit('katana');
   const take=(id,t,q)=>check(addItem(k,makeItem(id,t,q)),'take '+id);
   if(tier){take('bag',tier);take('helmet',3);take('vest',2)}
   take('rapid');take('heavy',2,53);take('med',2,2);take('fish',1,3);take('bait');
   take('pulse');take('rail');take('cell',3,24);
   if(tier)for(const id of ['plank','branch','laptop','trunk','chair','shell','rocket','fan','shells','bolt','bench','mahjong','pingpong','treadmill','arcade','light','arc','rift','vest','helmet'].slice(0,tier*5))take(id);
   near=['shell','med','vest','cell','bench','helmet','bag','katana'].map((id,i)=>({key:i+1,item:makeItem(id),d:.2+i*.34,object:id==='bench'}));
   useRapid();draw();
   function useRapid(){kitAction(k,{action:'select',index:1},time)}
 }
 function validate(tier){
   const box=$('akWindow'),inside=document.querySelector('.akInner');
   check(box.clientWidth>=280,'main area');
   check(inside.scrollWidth<=inside.clientWidth+1,'horizontal clip '+inside.scrollWidth+'>'+inside.clientWidth);
   check(box.scrollWidth<=box.clientWidth+1,'main clip');
   check($('akHot').children.length===10,'hotkeys');
   check($('akStow').querySelectorAll('button').length===tier*5,'bag size');
   check($('akWorn').children.length===3,'gear');
   check($('akAvatar').querySelector('svg').getBoundingClientRect().width>=40,'figure');
   check($('akNear').children.length===8,'ground');
   const close=$('akClose');
   check(close.contains(document.elementFromPoint(point(close).x,point(close).y)),'close obstructed');
   return [box.clientWidth,box.clientHeight,inside.scrollHeight-inside.clientHeight]
 }
 window.testKit={
 begin(){
   setup(4);check($('akBelt').children.length===10,'belt');
   check(!fireKit(k,time),'ready gun');draw();
   key('KeyR');time+=950;ArenaKit.tick(.02);
   check($('akLoading').style.getPropertyValue('--pct')==='50%','progress');
   return 'reloading'
 },
 board(){
   time+=950;check(tickKit(k,time),'finish');
   check(current(k).loaded===30&&k.slots[2].qty===52,'reserve');
   draw();click($('akBagKey'));return validate(4)
 },
 levels(){
   const boxes=[];
   const held=slot(1);held.focus();ArenaKit.update(structuredClone(k));
   check(held===slot(1)&&held===document.activeElement,'duplicate snapshot preserves focus');
   for(let t=0;t<=4;t++){
     key('Escape');setup(t);key('Tab');boxes.push(validate(t))
   }
   click(slot(3));click(document.querySelector('[data-ak-do="primary"]'));
   check(Online.me.hp===94&&k.slots[3].qty===1,'heal click');
   click(slot(3));key('KeyG');check(!k.slots[3],'keyboard drop');
   click($('akNear').children[0]);
   check(k.slots[3]?.id==='shell'&&k.selected===3,'pickup to gap');
   if(innerWidth>840){
      drag(3,8);check(k.slots[8].id==='shell'&&k.selected===8,'drag selected');
      click(slot(8));click(document.querySelector('#akDetail [data-ak-do="drop"]'));check(k.slots[8]===null,'drop button');
   }
   key('Digit0');check(!ArenaKit.opened,'close');
   key('Digit2');check(current(k).id==='rapid','number key');
   ArenaKit.wheel(1);check(k.selected!==1,'wheel');
   key('Digit0');check(ArenaKit.opened,'keyboard open');
   click($('akClose'));check(!ArenaKit.opened,'pointer close');
   ArenaKit.clear();
   document.body.insertAdjacentHTML('beforeend','<div id="lineup" style="display:grid;grid-template-columns:repeat(3,1fr);position:fixed;inset:0;background:#192d40">'+['katana','chair','trunk','branch','plank','laptop'].map((weapon,i)=>ArenaKit.portrait({avatar:i,weapon,hat:['none','cap','bucket','sport'][i%4]})).join('')+'</div>');
   check(!ArenaKit.portrait({shirt:'<img src=x>',weapon:'__proto__'}).includes('<img'),'unsafe portrait');
   return boxes
 },
 finish(){ArenaKit.clear();check(!ArenaKit.kit&&$('akBelt').hidden,'cleanup');return 'PASS'}
 }
}
const dir=mkdtempSync(join(tmpdir(),'arena-gear-'));
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const reader=sourceReader(new URL('../src/',import.meta.url));
const css=reader.read('styles.css')+reader.read('new.css')+(reader.files.has('arena/kit.css')?'':read('src/arena/kit.css'));
const src=read('hosting/online/arena-kit.mjs').replaceAll('export ','');
const models=['vendor/three.min.js','src/people/catalog.js','src/people/model.js','src/people/view.js'].map(read).join('\n')
 .replace('/*@character-fields*/{}',()=>JSON.stringify(characterFields));
const script=probe.toString().replace('function probe(){','function probe(){\n'+read('src/ui/item-grade.js')+'\n'+read('src/ui/item-art.js')+'\n'+read('src/arenaKit.js')+'\n');
writeFileSync(join(dir,'test.html'),'<!doctype html><html><meta charset="utf-8"><title>装备回归</title><style>'+css+'</style><body class="onStreet"><div id="splash" hidden></div><div id="battle"><div id="armory"></div></div><section id="sheet" hidden></section><script>'+models+'\n'+src+'\n('+script+')()</script>');
console.log('Proof',dir);
const problems=[];
for(const [w,h] of [[1280,720],[960,540],[740,360],[540,720],[390,844],[320,520]]){
 const prefix=w+'x'+h;
 const steps=['testKit.begin()',':grab '+prefix+'-hud.png','testKit.board()',':grab '+prefix+'-board.png','testKit.levels()',':grab '+prefix+'-lineup.png','testKit.finish()'];
 writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
 const out=spawnSync(resolve(process.argv[2]),['test.html','steps.txt',w,h,'profile'],{cwd:dir,timeout:78000,encoding:'utf8',windowsHide:true});
 writeFileSync(join(dir,prefix+'.log'),(out.stdout||'')+(out.stderr||''));
 const line=(out.stdout||'').trim().split(/\r?\n/);
 console.log(prefix,line[2],line[3]?.slice(0,120));
 if(out.status||line.length!==6||line.some(s=>s.includes('ERROR'))||line[4]!=='"PASS"'||line[5]!=='Check [[],0]')problems.push(prefix)
}
await rm(join(dir,'profile'),{force:true,recursive:true,maxRetries:12,retryDelay:200});
assert.deepEqual(problems,[]);
console.log('PASS six viewports, five bag sizes each');
