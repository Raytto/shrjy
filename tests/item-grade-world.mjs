// Run with tools/film/previewHost.exe. Only a disposable offline build
// receives the fixed starting position, regular inventory and drop probes.
import {build,unpack,pack} from '../build.mjs';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';

function stage(){
 const probe={lights:[],points:[],extra:[],toggle:[]};
 const ok=(test,desc)=>{if(!test)throw Error(desc)};
 const read=(base,q)=>base.querySelector(q);
 function shared(id){
    closeSheet(false);
    const key=id==='fist'?'slot-4':'orb-empty';
    if(id==='orb')Pack.gained(guard,key);
    else Pack.pick(0);
    syncBelt(guard);display(.08);
    const n=ItemGrade.of(id),color=ItemGrade.hud(n);
    const cell=read(document,'#belt [data-item="'+key+'"]');
    const art=el=>read(el,'svg[data-art]')?.dataset?.art;
    ok(art(cell)===id&&+cell.dataset.grade===n&&cell.style.getPropertyValue('--item')===color,'belt '+id);
    ok(art($('gunIcon'))===id&&$('equipment').style.getPropertyValue('--w')===color,'equipped '+id);
    openBag();
    const bag=read(document,'#packGrid [data-go="bag-'+key+'"]');
    ok(art(bag)===id&&+bag.dataset.grade===n&&bag.style.getPropertyValue('--tone')===color,'bag '+id);
    probe.toggle.push([id,n]);return probe.toggle
 }
 function init(){
   capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.trial=19;
   setHour(13,true);BasinRain.choose(1);modeCam=0;touchPinned=touchUI=false;mouseMode=true;
   syncUI();stepGame(.06);
   const x0=player.x,z0=player.z;
   function clear(x,z){
     if(overWater(x,z))return false;
     const y=terrainDeck(x,z);
     for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
       const X=x+i,Z=z+j;
       if(abs(terrainDeck(X,Z)-y)>.12||abs(floorAt(X,y+.17,Z,.15)-y)>.12||
         obAt(X,y+.031,Z,.57,3.68,.025))return false
     }
     return true
   }
   for(let d=10;d<=90&&!probe.site;d+=5)for(let b=0;b<24;b++){
     const x=x0+d*cos(b*TAU/24),z=z0+d*sin(b*TAU/24);
     if(clear(x,z)){probe.site={x,z,y:terrainDeck(x,z)};break}
   }
   ok(probe.site,'no clear drop site');
   return probe.site
 }
 function full(){
   closeSheet(false);guard.rushMode=true;
   for(const k of Object.keys(arsenal))guard.unlocked[k]=true;
   guard.stock.fill(1);syncBelt(guard);openBag();
   const all=[...document.querySelectorAll('#packGrid [data-grade]')];
   const row=el=>{
     const svg=read(el,'svg[data-art]'),name=el.dataset.go;
     ok(svg&&svg.getBBox().width>18&&svg.getBBox().height>9,'empty '+name);
     const d=+el.dataset.grade;
     ok(el.style.getPropertyValue('--tone')===ItemGrade.hud(d),'ink '+name);
     return [name,svg.dataset.art,d]
   };
   const inventory=all.map(row);
   for(const k of Object.keys(arsenal))ok(inventory.some(r=>r[1]===k&&r[2]===ItemGrade.of(k)),'no '+k);
   for(let i=4;i<=17;i++)ok(inventory.some(r=>r[0]==='bag-car-'+i&&r[2]===ItemGrade.ride(i)),'no car '+i);
   probe.inventory=inventory;
   return inventory.length
 }
 function forty(){
   closeSheet(false);
   // Both stacks are normally obtainable while exploring solo. The pinned
   // backpack shortcut is not an owned item and cannot take a player's slot.
   guard.mahjong=1;guard.fishMeals=1;guard.kit.wear.head='leaf';Pack.refresh(guard);openBag();
   const cells=[...document.querySelectorAll('#packGrid [data-cell]')];
   const used=guard.packCells.filter(Boolean);
   ok(used.length===40&&new Set(used).size===40,'lost ownership at capacity');
   ok(cells.length===50&&guard.packCells[0]==='slot-4'&&guard.packCells[9]===null,'missing extra row');
   ok(!Pack.canGain(guard,'wear-med',false),'capacity changed after extra row');
   for(const cell of cells){
     const rect=cell.getBoundingClientRect(),target=document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2);
     ok(cell.contains(target)&&rect.width>=24&&rect.height>=24,'unreachable '+cell.dataset.cell)
   }
   const worn=read(document,'[data-wear="head"]');
   worn.dispatchEvent(new MouseEvent('contextmenu',{button:2,bubbles:true,cancelable:true}));
   read(document,'#gearMenu [data-act="remove"]').click();
   ok(guard.kit.wear.head==='leaf'&&!guard.kit.items.leaf,'stow blocked at full load');
   probe.expanded={owned:used.length,targets:cells.length};
   return probe.expanded
 }
 function drop(keys){
   closeSheet(false);
   const {x,y,z}=probe.site;
   Object.assign(player,{x,y,z:z+4.55,a:0,p:-.34,vx:0,vy:0,vz:0,speed:0,ground:true,fly:false,swim:false,stool:null});
   guard.rushMode=false;guard.slot=0;syncUI();closestActors();viewCamera(.3);
   cargo.length=probe.lights.length=probe.extra.length=0;
   const rows=keys.split('/').map(w=>w.split(' ')),placed=[];
   for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
     const key=rows[j][i],k=arsenal[key]?'gear':OutfitData.catalog[key]?'outfit':key;
     const X=x+(i-(rows[j].length-1)/2)*1.54,Z=z+(j-(rows.length-1)/2)*1.74;
     const h=terrainDeck(X,Z),id=TAU-sim*.72+.12;
     const p={x:X,y:h+.62,z:Z,k,val:k==='support'?2:k==='planV'?17:key,id,age:0,rank:1};
     if(key==='orb')probe.extra.push([X,h,Z,'orb',ItemGrade.of('orb'),id]);
     else cargo.push(p);
     placed.push({key,x:X,z:Z,tier:ItemGrade.cargo(p)})
   }
   const paint=()=>{
     probe.lights.length=0;
     populateView(.12);render();drawInterface()
   };
   paint();paint();
   for(const p of placed){
     const b=probe.lights.find(a=>abs(a[0]-p.x)<.01&&abs(a[1]-p.z)<.01);
     ok(b&&b[2]===p.tier&&b[3]===ItemGrade.glow(p.tier),'wrong beam '+p.key+' '+JSON.stringify(b))
   }
   probe.points.push(placed);return placed.map(p=>[p.key,p.tier])
 }
 window.gradeCheck={init,shared,full,forty,drop,probe}
}
const [exe='tools/film/previewHost.exe',w='1280',h='720']=process.argv.slice(2);
const folder=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'item-grade');
mkdirSync(folder,{recursive:true});
const dir=mkdtempSync(join(folder,'world-'));
const end='\n})();</script>';
let code=unpack(build());
for(const [at,insert] of [
 ['const scale=r*2/.81,c=colour(tier);','window.gradeCheck?.probe.lights.push([x,z,tier,c]);'],
 ['CityLife.draw();BottleFlip.draw();','for(const o of window.gradeCheck?.probe.extra||[])ArenaLoot.reward(...o);']
]){
 assert.ok(code.includes(at),at);
 code=code.replace(at,()=>at+insert)
}
assert.ok(code.includes(end));
code=code.replace(end,()=>'\n('+stage.toString()+')();'+end);
writeFileSync(join(dir,'game.html'),pack(code));
const shot=(run,name)=>'gradeCheck.'+run+'\n:wait 190\n:grab '+name+'.png';
const steps=['gradeCheck.init()',shot("shared('orb')",'orb'),shot("shared('fist')",'fist'),
 shot('full()','inventory'),shot('forty()','capacity'),shot("drop('snow pulse bolt storm rift')",'palette'),
 shot("drop('rapid storm bolt/glaze orbit arc')",'specials'),
 shot("drop('cap aqua snow orb/canvas firstAid med leaf')",'items'),
 shot("drop('pulse fan rail/shell rift arc')",'weapons'),
 shot("drop('ward plan burst/planV crown support')",'crates'),
 'JSON.stringify(gradeCheck.probe)'];
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log(dir);
const r=spawnSync(resolve(exe),['game.html','steps.txt',w,h,'profile'],
 {cwd:dir,encoding:'utf8',windowsHide:true,timeout:175000,maxBuffer:6e6});
writeFileSync(join(dir,'trace.log'),r.stdout+'\n'+r.stderr);
const lines=(r.stdout||'').trim().split(/\r?\n/);
console.log(lines.map(x=>x.slice(0,180)).join('\n').slice(-1750));
assert.ifError(r.error);
assert.equal(r.status,0);
assert.ok(lines.some(x=>x==='Check [[],0]')&&!lines.some(x=>x.includes('ERROR')));
const probe=JSON.parse(JSON.parse(lines.find(s=>s.startsWith('"{'))));
assert.deepEqual(probe.toggle,[['orb',1],['fist',0]]);
assert.deepEqual(probe.expanded,{owned:40,targets:50});
assert.equal(probe.points.length,5);
assert.deepEqual([...new Set(probe.points[0].map(r=>r.tier))],[0,1,2,3,4]);
writeFileSync(join(dir,'report.json'),JSON.stringify(probe,null,2));
console.log('ITEM_WORLD_PASS',probe.inventory.length,probe.points.flat().length);
