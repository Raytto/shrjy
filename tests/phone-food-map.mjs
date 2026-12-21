// node tests/phone-food-map.mjs <previewHost.exe>
// Private offline WebView. Use the actual street, customer touch targets,
// menu, collision geometry, transit controls and city map, no network.
import {strict as assert} from 'node:assert';
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
function scene(){
 const P=AtlasPlaces,fail=[],info={};let checks=0;
 const check=(v,msg)=>{checks++;if(!v)fail.push(msg)};
 const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const rows=()=>all('#siteRows [data-site]:not([hidden])').map(b=>P.get(+b.dataset.site));
 const select=id=>q('#siteRows [data-site="'+id+'"]:not([hidden])').click();
 const view=()=>{syncUI();display(.017)};
 function home(){
   Online.home();
   check(gate==='phone','phone did not open');
   check(all('.ds-dock [data-app]').map(b=>b.dataset.app).join(',')==='dialer,messages,photos,camera','wrong Dock');
   check(all('.onApps .ds-grid:not([inert]) [data-app]').slice(0,6).map(b=>b.dataset.app).join(',')===
     'work,mall,settings,garage,homes,food','wrong home')
 }
 function food(){
   const old=pin,coins=Mahjong.money(guard);
   q('.onApps [data-app=food]').click();
   const list=rows(),ids=list.map(p=>p.d.id),dist=p=>hypot(p.d.a-player.x,p.d.b-player.z);
   check(gate==='map'&&!!q('#atlasCanvas')&&!!q('[data-kind=food][aria-pressed=true]'),'not food map');
   check(list.length>0&&list.every(p=>['food','hotpot'].includes(p.kind)&&P.live(p)&&!p.d.blocked),'other category');
   check(list.every((p,i)=>!i||dist(p)>=dist(list[i-1])),'not ordered by player distance');
   check(new Set(ids).size===ids.length,'duplicate address');
   check(atlasChoice===ids[0]&&pin===old&&$('atlasFare')?.hidden,'automatic pin or quote');
   check(coins===Mahjong.money(guard),'opening charged coins');
   return list
 }
 function start(){
   capturing=true;soundOn=false;
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   Object.assign(guard,{touring:true,nextIn:null,hp:31,teaChips:165,learn:false});
   setHour(14,true);BasinRain.choose(1);clearButtons();modeCam=0;
   view();home()
 }
 function directory(){
   const selected=food(),pot=Hotpot.sites(),list=selected.map(p=>p.d.id);
   info.count=selected.length;info.hotpot=pot.length;
   check(pot.every(v=>list.includes(v.id)),'hotpot missing');
   const malt=MaltCandy.sites().filter(s=>MaltCandy.available(s.id));info.malt=malt.length;
   check(malt.length===10&&malt.every(v=>list.includes(v.id)),'pulled candy missing');
   const missing=Daylife.food.filter(p=>!list.includes(1941+p.mealId));
   info.meals=Daylife.food.length-missing.length;
   check(!missing.length,'missing meal addresses '+missing.map(p=>p.title+p.mealId));
   const counters=selected.map(p=>p.d.counter).filter(Boolean);
   info.extra=counters.filter(p=>['coffee','snack'].includes(p.kind)).map(p=>p.title);
   for(const p of parkStops.filter(p=>['coffee','snack'].includes(p.kind)&&liveStop(p)))
     check(counters.includes(p),'missing '+p.title);
   check(!counters.some(p=>p.kind==='food'&&!Number.isInteger(p.mealId)),'unbuyable lunch');
   check(!selected.some(p=>/卖蛋烘糕|赚钱|打工|外卖/.test(p.d.name)),'job listed as a counter');
   info.names=selected.slice(0,7).map(p=>p.d.name);
   return info
 }
 function travel(){
   const slots=rows().filter(p=>p.d.counter).map(p=>p.d);
   const chosen=slots.find(d=>d.id===1943);
   if(chosen){select(chosen.id);check(atlasChoice===chosen.id,'select pancake');
     $('travelBtn').click();check(!gate&&nearestStop()===chosen.counter,'button travel to pancake')}
   else $('atlasClose').click();
   const bad=[];
   for(const d of slots){
     check(P.site(d.id)?.counter===d.counter,'lost counter address '+d.id);
     warpDistrict(d.id);const near=nearestStop();
     if(near!==d.counter)bad.push([d.id,d.name,near?.title,player.x,player.y,player.z,d.a,d.feet,d.b,stationClear(d.counter)])
   }
   for(const v of MaltCandy.sites()){
     warpDistrict(v.id);const near=nearestStop();
     if(near?.id!==v.id)bad.push([v.id,v.name,near?.title,player.x,player.y,player.z])
   }
   check(!bad.length,'landing mismatch '+JSON.stringify(bad));
   info.landed=slots.length+MaltCandy.sites().length-bad.length;
   if(chosen)warpDistrict(chosen.id);
   view();return {bad,landed:info.landed}
 }
 function alternate(){
   const p=Daylife.food.find(p=>p.mealId===1);p.o.dead=true;
   home();let list=food();check(!list.some(a=>a.d.id===1942),'destroyed cart listed');
   p.o.dead=false;
   q('[data-kind=hotpot]').click();check(rows().every(q=>q.kind==='hotpot'),'hotpot category changed');
   q('[data-kind=food]').click();check(rows().length===list.length,'food filter changed');
   $('atlasClose').click();home();q('.onApps [data-app=city]').click();
   check(!!q('[data-filter="0"][aria-pressed=true]')&&!q('[data-kind=food][aria-pressed=true]'),'ordinary map inherited food filter');
   check(rows().some(q=>q.d.id===1942)&&rows().some(q=>!AtlasFood.matches(q)),'ordinary map missing places');
   const ids=rows().map(q=>q.d.id);
   check(new Set(ids).size===ids.length,'reopen left duplicate addresses');
   $('atlasClose').click();window.parkLanguage.set(true);home();list=food();
   check(list.some(q=>q.d.id===1942&&/burger/i.test(q.d.name)),'English meal name');
   check($('atlasTitle').textContent==='Nearby food','English heading');
   return {ids:ids.length,english:$('atlasTitle').textContent}
 }
 function jump(x,z){
   Object.assign(player,{x,y:floorAt(x,.39,z,.23),z,a:0,p:-.19,swim:false,fly:false,vx:0,vy:0,vz:0,speed:0,ground:true});
   clearButtons();viewCamera(.016);display(.016);
   for(let i=0;i<5;i++)stepGame(.22,true)
 }
 function roaming(){
   $('atlasClose').click();window.parkLanguage.set(false);
   const areas=[[-737,-13164],[-1352,-11703],[1830,61],[-3780,-1352],[-1538,5720],[2830,8247],[-165,191],[-971,-990],[-2103,-14002],[-531,-2589]];
   function tryStop(o,label){
     if(!o)return false;
     for(let i=0;i<103&&o.entry;i++){sim+=.1;CityLife.tick(.1)}
     if(o.gone||o.entry||o.pack)return false;
     home();const spots=food(),d=spots.find(p=>p.d.counter===o.stop)?.d;
     if(!d){$('atlasClose').click();return false}
     const coins=Mahjong.money(guard);
     select(d.id);$('travelBtn').click();
     const n=nearestStop();
     check(n===o.stop,label+' stand hit '+n?.title);
     check(Mahjong.money(guard)===coins,label+' charged on arrival');
     info[label]={id:d.id,name:d.name,landing:[d.a,d.b],verb:n?.title};
     const dead=o.stop.o.dead;o.stop.o.dead=true;
     home();const fresh=food();check(!fresh.some(p=>p.d.id===d.id),label+' dead counter retained');
     $('atlasClose').click();o.stop.o.dead=dead;
     return true
   }
   lane:for(const [x,z] of areas.slice(0,3)){
     for(const o of ChengduStalls.nearby({x,z},1150).filter(v=>v.dish===2).slice(0,8)){
       jump(o.x+4.21*o.s,o.z+4.21*o.c);
       if(tryStop(ChengduStalls.inspect().find(v=>v.id===o.id),'rice'))break lane
     }
   }
   sugar:for(const [x,z] of areas){
     jump(x,z);
     for(const o of CityLife.playGroups().filter(v=>v.kind==='sugar')){
       if(tryStop(o,'sugar'))break sugar
     }
   }
   check(!!info.rice,'no live San Da Pao sample');
   check(!!info.sugar,'no live sugar painting sample');
   view();return info
 }
 const api={start,directory,travel,alternate,roaming};
 window.foodQA=Object.fromEntries(Object.entries(api).map(([k,fn])=>[k,()=>{
   try{return {stage:k,result:fn(),fail,checks}}
   catch(e){fail.push(k+' '+e.stack);return {stage:k,fail,checks}}
 }]));
 window.foodQA.report=()=>({summary:true,checks,fail,info})
}
const dir=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'foods');
mkdirSync(dir,{recursive:true});
const work=mkdtempSync(join(dir,'map-'));
const end='\n})();</script>',source=unpack(build());assert(source.includes(end));
writeFileSync(join(work,'game.html'),pack(source.replace(end,()=>'\n('+scene.toString()+')();'+end)));
const steps=['foodQA.start()',':wait 430',':grab home.png','foodQA.directory()',':wait 250',':grab food.png',
 'foodQA.travel()',':wait 150',':grab counter.png','foodQA.alternate()',':wait 350',':grab en.png','foodQA.roaming()','foodQA.report()'];
writeFileSync(join(work,'steps.txt'),steps.join('\n')+'\n');
console.log('PHONE FOOD',work);
const host=resolve(process.argv[2]||'tools/film/previewHost.exe');
const timeout=process.env.WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS?.includes('d3d11-warp')?135000:82000;
const run=spawnSync(host,['game.html','steps.txt','1024','576','profile'],{cwd:work,windowsHide:true,encoding:'utf8',timeout});
writeFileSync(join(work,'log.txt'),run.stdout+'\n'+run.stderr);
assert.ifError(run.error);assert.equal(run.status,0);
const result=run.stdout.split(/\r?\n/).find(v=>v.startsWith('{')&&v.includes('"summary":true'));
assert(result,run.stdout.slice(-740));
const report=JSON.parse(result);writeFileSync(join(work,'food.json'),JSON.stringify(report,null,2));
assert.deepEqual(report.fail,[]);assert(run.stdout.includes('Check [[],0]')&&!run.stdout.includes('ERROR'));
console.log('PHONE FOOD PASS',report.checks,report.info.count,report.info.landed)
