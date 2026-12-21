// Local-only real WebView2 game. Stage the starting point, weather and
// car speed. Do not call fracture, collision or flight routines directly.
import {build,pack,unpack} from '../build.mjs';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
function roadLab(){
 const check=(v,m)=>{if(!v)throw Error(m)};
 const stats=()=>StreetImpacts.inspect();
 const places=[[-737,-13164],[-1352,-11703],[1830,61],[-3780,-1352],[-1538,5720],[2830,8247],[-165,191],[-971,-990],[-2103,-14002],[-531,-2589]];
 let car,o,set,view,start,hit,type,prior,range,who,maxRise=0;
 const note=(n,extras={})=>{
   const gl=renderer.getContext().getError();check(!gl,'WebGL '+gl);
   return {step:n,type,id:set?.id,x:o?.x,z:o?.z,speed:car?.sp,gl,...extras}
 };
 function init(){
   capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
   Object.assign(guard,{touring:true,nextIn:null,hp:44,teaChips:165,learn:false});
   BasinRain.choose(1);setHour(13,true);clearButtons();modeCam=0;
   return note('init',{size:[W,H]})
 }
 function jump(x,z,a=0){
   Object.assign(player,{x,y:floorAt(x,.39,z,.23),z,a,p:-.19,swim:false,fly:false,vx:0,vy:0,vz:0,speed:0,ground:true});
   clearButtons();viewCamera(.016);display(.016);
   for(let i=0;i<4;i++)stepGame(.22,true)
 }
 function candidates(kind){
   const {groups,benches}=CityLife.inspect();
   if(kind==='lane'||kind==='seat')return ChengduStalls.inspect().filter(b=>!!b.vendor===(kind==='lane'));
   if(kind==='fixed')return benches;
   if(kind==='angler')return [CityLife.anglers.person()?.gathering].filter(Boolean);
   if(kind==='guest')return groups.filter(b=>b.stop.kind==='bench'&&b.kind!=='tent');
   if(kind==='extra')return groups.filter(b=>b.people.length&&!b.impactSet?.boxes.length);
   return groups.filter(b=>b.kind===kind)
 }
 // Race menu, red lights, throttle and collisions are live. A normal
 // civilian is stationed on our lane once the grid releases. No race
 // progress, car pose, placement, attack or impulse is set by the test.
 function raceStage(kind){
   if(race?.cup)GrandPrix.quit(false);
   if(vehicle)board();
   type=kind;hit=false;maxRise=0;resumeUnlocked();
   const q=kind==='kart'?Circuits.kart:kind==='gp'?Circuits.gp:RouteCup.courses.find(s=>s.id===kind);
   check(q,'course unavailable '+kind);
   const venue=!!q.key;
   if(venue){
     warpDistrict(q.pin);display(.016);check(Circuits.near()===q,'circuit pin');
     GrandPrix.menu()
   }else{
     Object.assign(player,q.origin);display(.016);RouteCup.menu(q)
   }
   const btn=document.querySelector(venue?'[data-cup="start"]':'[data-stage="start"]');
   check(btn,'no race start');btn.click();resumeUnlocked();
   check(race?.cup&&!race.started&&race.countdown>0,'no countdown');
   for(let i=0;i<185;i++)simulate(1/60);
   car=race.car;
   check(race.started&&car===vehicle,'driver not ready');
   // Avoid planting the walker inside a slower car on the next row of
   // the tightly staggered kart grid. Use the first clear moving gap.
   pressed.add('KeyW');
   let target;
   for(let i=0;i<168&&!target;i++){
     simulate(1/60);
     if(car.sp<7.8)continue;
     for(const lead of [5.1,4.3,3.7,6.2]){
       const x=car.x+sin(car.a)*lead,z=car.z-cos(car.a)*lead;
       if(race.riders.every(p=>p.me||hypot(x-p.car.x,z-p.car.z)>p.car.def.d*.5+.75)){
         target=[car.a,x,z];break
       }
     }
   }
   pressed.delete('KeyW');
   check(target,'no clear moving gap '+JSON.stringify([car.sp,race.time,gate,paused]));
   const [a,X,Z]=target;
   who=civilian(X,Z);Object.assign(who,{y:contactY(X,Z,car.y),a:a+.7,wait:4.6});
   o={x:X,y:who.y,z:Z,kind,people:[who]};
   // Prior warp and quit notifications belong to the preceding case.
   // Keep the race HUD and start gate visible for this side-on view.
   GameTips.reset();
   set={id:car.style,area:-1,boxes:[]};view={x:X,z:Z,s:sin(a),c:cos(a),race:true};
   frame();
   return note('grid',{car:[car.x,car.y,car.z,a],actor:[who.x,who.y,who.z],time:race.time})
 }
 function raceHit(){
   pressed.add('KeyW');
   for(let i=0;i<137&&!who.down;i++)simulate(1/60);
   pressed.delete('KeyW');
   check(race?.started&&who.down>.45&&who.vy>2&&car.sp>3.3,'missed '+type+' '+JSON.stringify([car.x,car.y,car.z,car.sp,who.x,who.y,who.z,who.vy,who.down]));
   const vy=who.vy;
   for(let i=0;i<13;i++){simulate(1/60);maxRise=max(maxRise,who.y-o.y)}
   check(maxRise>.28&&race?.started&&!race.finished,'no mid-race flight '+maxRise);
   frame();return note('midrace',{vy,maxRise,time:race.time})
 }
 function raceRest(){
   for(let i=0;i<280&&(i<131||who.down);i++)simulate(1/60);
   check(!who.down&&race?.started&&race.time>2,'racer or actor stopped '+JSON.stringify([who.down,race?.time,gate,paused]));
   frame();return note('resume',{time:race.time})
 }
 function stage(kind){
   type=kind;hit=false;maxRise=0;range=6.6;
   if(car){if(vehicle===car)board();cars.splice(cars.indexOf(car),1);car=null}
   const log=[];
   o=null;
   function choose(x,z){
     jump(x,z);
     for(const g of candidates(kind)){
       if(g.gone||!g.impactSet)continue;
       // This case targets a fully deployed fixture. Moving carts and
       // equipment in transit have separate checks in folk-events.mjs.
       if(g.entry){
         for(let j=0;j<103&&g.entry&&g.impactSet;j++){sim+=.1;CityLife.tick(.1)}
         if(g.gone||g.entry||!g.impactSet)continue
       }
       const pt=kind==='guest'?g.stop:kind==='extra'?g.people[0]:g;
       const heading=kind==='guest'?PI-g.stop.a:kind==='angler'?PI-g.a:-g.a;
       const s=sin(heading),c=cos(heading);
       const X=pt.x-s*range,Z=pt.z+c*range;
       let safe=true;
       for(let i=2.31;i<range+1.65;i+=.61){
         const u=pt.x-s*i,v=pt.z+c*i;
         if(obAt(u,.055,v,1,1.58,.61)||overWater(u,v)||abs(floorAt(u,.31,v,.28)-g.y)>.26||
           cars.some(b=>!b.dead&&hypot(b.x-u,b.z-v)<3.3&&abs(b.y-g.y)<2)){safe=false;break}
       }
       if(!safe)continue;
       if(abs(player.x-X)+abs(player.z-Z)>12)jump(X,Z,heading);
       if(!candidates(kind).includes(g)||g.gone||!g.impactSet)continue;
       o=g;set=g.impactSet;start={x:X,z:Z,a:heading};view={...pt,s,c};
       return true
     }
     return false
   }
   const sites=kind==='angler'?AtlasPlaces.fishingBanks.slice(1).map(q=>q.slice(2,4)):places;
   for(const [x,z] of sites){
     if(kind==='walker'){
       // This is a normal civilian spawned at a controlled point beside
       // the lane, with no props in front of it and the regular town AI.
       const X=-696.81,Z=-13153.5,a=0;
       jump(X,Z+range,a);
       const n=civilian(X,Z);n.wait=2;n.a=2.95;
       o={x:X,y:n.y,z:Z,people:[n],kind:'walker'};
       set={id:-900001,area:-1,boxes:[]};start={x:X,z:Z+range,a};view={x:X,z:Z,s:0,c:1};
       break
     }
     if(kind==='lane'||kind==='seat'){
       const list=ChengduStalls.nearby({x,z},780).filter(b=>(kind==='seat')===(b.dish===255));
       if(list.slice(0,5).some(q=>choose(q.x+q.s*6.5,q.z+q.c*6.5)))break
     }else if(choose(x,z))break;
     log.push([x,z,candidates(kind).length])
   }
   check(o,'no drive-up '+kind+' '+JSON.stringify(log));
   jump(start.x,start.z,start.a);
   check(kind==='walker'||candidates(kind).includes(o)&&!o.gone,'target retired before start');
   who=o.people?.[0];
   car=addCar(start.x,start.z,start.a,0x2086b4,6,false,false);
   car.y=contactY(car.x,car.z,.2);board(car);check(vehicle===car,'driver not seated');
   car.door=0;car.sp=17.5;Tyres.reset(car);
   modeCam=0;driveCam=car.a;player.a=car.a;player.p=-.24;
   frame();
   prior=rubble.length;
   return note('start',{src:o.kind,dish:o.dish,subjects:o.people?.length||0,area:set.area,begin:start})
 }
 function frame(){
   // Use one fixed observation point to see the actual moving vehicle,
   // moving actor and detached parts together. Normal meshes & HUD.
   populateView(.016);
   const {s,c,x,z}=view;
   if(view.race){
     const side=type==='kart'?4.6:6.6;
     camera.position.set(x+side*c-.84*s,o.y+2.8,z+side*s+.84*c);
     camera.lookAt(x,o.y+.95,z)
   }else{
     camera.position.set(x+6.8*c-3.9*s,o.y+3.58,z+6.8*s+3.9*c);
     camera.lookAt(x,o.y+.96,z)
   }
   camera.updateMatrixWorld(true);
   render();drawInterface()
 }
 function collide(){
   pressed.add('KeyW');
   const ms=[];
   for(let i=0;i<35;i++){
     const t=performance.now();simulate(1/60);ms.push(performance.now()-t);
     hit=type==='walker'?who.down>0:type==='extra'?!!who.streetDown:!!o.stop.o.dead;
     if(hit)break
   }
   pressed.delete('KeyW');
   const pieces=rubble.filter(b=>b.streetFixture===set.id);
   check(hit,'no contact '+type+' '+JSON.stringify([car.x,car.z,car.sp,o.x,o.z,set.boxes.length,stats().closed]));
   if(!['extra','walker'].includes(type))check(pieces.length>=3&&pieces.every(b=>b.rigid&&b.source&&b.part&&Number.isFinite(b.vy)),'missing original parts '+pieces.length);
   if(['lane','extra','cake','sugar','angler'].includes(type))check(who.streetDown,'no physical flight');
   if(type==='walker')check(who.vy>2&&who.vz< -3,'no civilian flight');
   if(type==='guest')check(o.impactSet&&!o.impactSet.boxes.find(b=>b.type==='chair').dead,'guest hit took table');
   for(let i=0;i<3;i++)simulate(1/60);
   frame();
   return note('contact',{count:pieces.length,total:rubble.length-prior,actors:stats().actors.length,closed:stats().closed,
     flight:who?.streetDown&&[who.streetDown.vx,who.streetDown.vy,who.streetDown.vz],simMs:ms})
 }
 function after(){
   for(let i=0;i<12;i++){
     simulate(1/60);
     if(type==='walker')maxRise=max(maxRise,who.y-o.y);
     else if(who?.streetDown)maxRise=max(maxRise,who.streetDown.y-o.y)
   }
   if(['lane','extra','cake','sugar','angler','walker'].includes(type))check(maxRise>.3,'person failed to leave ground '+maxRise);
   const count=rubble.filter(b=>b.streetFixture===set.id).length;
   frame();return note('flight',{maxRise,count,actors:stats().actors.length})
 }
 function rest(){
   for(let i=0;i<101;i++)simulate(1/60);
   if(!['extra','walker'].includes(type))check(StreetImpacts.waits(set.area,set.id,type==='guest'?10:0),'cooldown lost');
   const pieces=rubble.filter(b=>b.streetFixture===set.id);
   frame();
   return note('landed',{count:pieces.length,rest:pieces.filter(b=>b.rest).length,sets:stats().sets,cells:stats().cells})
 }
 function returnToStreet(){
   if(vehicle===car)board();
   cars.splice(cars.indexOf(car),1);car=null;
   const [x,z]=[o.x,o.z],pt=[x+o.s*5.4,z+o.c*5.4,-o.a];
   jump(-183,207,.15);
   jump(...pt);
   check(!candidates(type).some(s=>s.impactSet?.id===set.id),'destroyed fixture reappeared after streaming');
   // Advance only the simulation clock across the repair interval, then
   // allow the ordinary placement queue to re-check the original point.
   sim+=48;stepGame(.25,true);jump(-183,207);jump(...pt);stepGame(1.17,true);
   const rebuilt=candidates(type).find(s=>s.impactSet?.id===set.id);
   check(rebuilt&&abs(rebuilt.x-x)<.01&&abs(rebuilt.z-z)<.01,'repair anchor missing');
   check(!rebuilt.stop.o.dead,'repair retained dead seat');
   return note('return',{restored:rebuilt.impactSet.id})
 }
 function done(){
   clearButtons();CityLife.reset();
   check(!stats().sets&&!stats().closed&&!stats().actors.length&&!stats().cells,'leaked registry');
   return note('end',{ok:true})
 }
 return {init,stage,collide,after,rest,returnToStreet,raceStage,raceHit,raceRest,done}
}
const [host='tools/film/previewHost.exe',selection='lane,seat,fixed,guest,extra,cake,sugar,walker,angler',w='1280',h='720']=process.argv.slice(2);
const root=process.env.CWW_JOB_RUNTIME||tmpdir();mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'impact-')),end='\n})();</script>',source=unpack(build());
const page=source.replace(end,()=>';window.roadLab=('+roadLab.toString()+')();'+end)
 .replace('<head>',()=>'<head><script>window.addEventListener("unhandledrejection",e=>window.bootFault=e.reason?.stack)</script>');
assert.notEqual(source,page);
const hash=createHash('sha256').update(source).digest('hex'),steps=['window.bootFault||roadLab.init()'];
const run=(expr,name)=>{steps.push('roadLab.'+expr);if(name)steps.push(':wait 85',':grab '+name+'.png')};
for(const k of selection.split(',')){
 if(['kart','gp','up','down'].includes(k)){
   run('raceStage('+JSON.stringify(k)+')',k+'-a');run('raceHit()',k+'-b');run('raceRest()',k+'-c');
   continue
 }
 run('stage('+JSON.stringify(k)+')',k+'-a');run('collide()',k+'-b');run('after()',k+'-c');run('rest()',k+'-d');
 if(['lane','seat','fixed'].includes(k))run('returnToStreet()',k+'-e')
}
run('done()');
writeFileSync(join(dir,'game.html'),pack(page));writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log(dir,hash);
const p=spawnSync(resolve(host),['game.html','steps.txt',w,h,'profile'],{cwd:dir,windowsHide:true,timeout:210000,maxBuffer:8e6,encoding:'utf8'});
const text=(p.stdout||'')+'\n'+(p.stderr||'');writeFileSync(join(dir,'host.log'),text);assert.ifError(p.error);
const rows=text.split(/\r?\n/).filter(v=>v.startsWith('{')&&v.includes('"step":')).map(v=>JSON.parse(v));
writeFileSync(join(dir,'report.json'),JSON.stringify({hash,rows},null,2));
for(const r of rows)console.log(r.type||'',r.step,r.id||'',r.count??'',r.maxRise??'');
for(const e of text.split(/\r?\n/).filter(v=>v.includes('ERROR')).slice(0,5))console.log(e.slice(0,240));
assert.equal(p.status,0,text.slice(-340));assert(text.includes('Check [[],0]'));
assert.equal(rows.length,steps.filter(s=>!s.startsWith(':')).length);
assert(rows.at(-1).ok);console.log('PASS',rows.length)
