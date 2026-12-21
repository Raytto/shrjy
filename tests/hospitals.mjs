// node tests/hospitals.mjs <previewHost.exe>
// Local packaged client. No connection to online services or SMS is needed.
import sites from '../hosting/online/hospitals.mjs';
import {build,pack,unpack} from '../build.mjs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync,writeFileSync,mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const files=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'rubble');
mkdirSync(files,{recursive:true});
const dir=mkdtempSync(join(files,'hosp-'));
function fixture(list){
 capturing=true;soundOn=false;
 const H=HospitalNet;
 const state=Object.getOwnPropertyDescriptor(Online,'active');
 const draw=Online.draw;
 Online.draw=()=>{draw();H.draw()};
 const active=yn=>Object.defineProperty(Online,'active',yn?{configurable:true,value:true}:state);
 window.startSites=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);
   H.reset();H.init();H.set(list);H.set(list);
   return H.sites.length
 };
 window.siteCheck=i=>{
   const s=H.sites[i],{x,z,y,a,co,si}=s;
   let n=0;
   do{CDRoads.update(x,z,3)}while(CDRoads.stats().queued&&++n<196);
   CDPlaces.update(x,z,3);
   Object.assign(player,{x,z,y,a,fly:false,ground:true});
   let footprint=0,bad=0;
   for(let u=-10.5;u<=10.5;u+=1.5)for(let v=0;v<=16.5;v+=1.5){
     const X=x+u*co-v*si,Z=z+u*si+v*co;
     footprint++;
     if(!CDTerrain.plain(X,Z)||CDRoads.onRoad(X,Z)||CDRoads.water(X,Z)||CDPlaces.reserve(X,Z,1.7)||
       CDRoads.blocked(X,.09,Z,1.2,14.5,.23)||abs(groundAt(X,Z,2))>.11)bad++
   }
   const onFoot=!obAt(x,y,z,1.24,2.34)&&abs(floorAt(x,y,z)-y)<.15;
   const wall=!!obAt(x-10*si,y,z+10*co,1,2);
   const roof=floorAt(x-10*si,14.1,z+10*co);
   const ray=scanRay(V(x,1.64,z),V(-si,0,co),11,false);
   const front=scanRay(V(x,1.64,z),V(si,0,-co),7,false);
   const protectedEntrance=!!ray?.o?.landmark&&ray.d>4&&ray.d<5.5&&!front?.o;
   const out=[];
   for(const offset of [-1.2,0,1.2]){
     const p={x:x+offset*co,z:z+offset*si,y};
     let walked=0;
     for(let k=1;k<=105;k++){
       cross(p,si*.2,-co*.2);
       p.y=floorAt(p.x,p.y,p.z);
       if(hypot(p.x-x-co*offset-si*k*.2,p.z-z-si*offset+co*k*.2)>.05||abs(p.y)>.2||CDRoads.water(p.x,p.z))break;
       walked=k;
       if(CDRoads.onRoad(p.x,p.z))break
     }
     out.push(CDRoads.onRoad(p.x,p.z)?walked:-walked)
   }
   // Report clearance up to the query radius. With no parcel nearby the
   // previous Infinity was converted to null by the browser JSON bridge.
   let clear=55;
   // A long facade or an inner court can contain the entrance in its
   // bounding circle. Measure to the same boundary used by pedestrians.
   CDRoads.nearLots(x,z,55,b=>{clear=min(clear,b.survey?b.distance(x,z):hypot(b.x-x,b.z-z)-hypot(b.w,b.d))});
   active(true);H.tick(1/60);active(false);
   return {id:s.id,footprint,bad,onFoot,wall,roof,protectedEntrance,out,clear:round(clear*10)/10}
 };
 window.siteView=(i,time)=>{
   const {x,y,z,a,si,co}=H.sites[i];
   Object.assign(player,{x,y,z,a,fly:false,ground:true});
   setHour(time,true);
   director={cam:V(x+si*21+co*5,5.5,z-co*21+si*5),tar:V(x-si*5,5.6,z+co*5),fov:52};
   try{display(1/60);return {gl:renderer.getContext().getError(),signs:scene.children.filter(o=>o.name==='急诊入口 · 游戏复活点').length}}
   finally{director=null}
 };
 window.siteAtlas=()=>{
   // The current map renders online quotes through atlasFare. Inject
   // only the quote response. No transport is booked by this exercise.
   const fare=MotorNet.mapFare;
   MotorNet.mapFare=(p,resolve)=>{resolve({token:1,price:33});return ()=>{}};
   active(true);openAtlas(89001);
   $('mapKinds').querySelector('[data-kind="hospital"]').click();
   const rows=Array.from($('siteRows').children).filter(b=>!b.hidden);
   $('siteRows').querySelector('[data-site="89008"]').click();
   MotorNet.mapFare=fare;
   return {n:rows.length,title:$('placeTitle').textContent,hint:$('siteHint').textContent,travel:$('atlasFare').textContent,
       quoted:$('atlasFare').dataset.state==='ready'&&!$('atlasFare').disabled&&$('travelBtn').hidden,id:atlasChoice}
 };
 window.siteExit=()=>{
   $('pinBtn').click();
   const mark=pin;
   H.reset();active(false);AtlasPlaces.sync();
   return {mark,pin,left:H.sites.length,n:AtlasPlaces.all.filter(p=>p.kind==='hospital').length,signs:scene.children.filter(o=>o.name==='急诊入口 · 游戏复活点').length}
 }
}
let html=unpack(build());
assert.ok(html.includes('const HospitalNet='));
html=html.replace('\n})();</script>',()=>'\n('+fixture+')('+JSON.stringify(sites)+');\n})();</script>');
const page=join(dir,'hosp.html'),steps=join(dir,'steps.txt');
writeFileSync(page,pack(html));
const grab=n=>':grab '+join(dir,n+'.png');
writeFileSync(steps,['startSites()',...sites.map((s,i)=>'siteCheck('+i+')'),
 'siteView(0,13)',grab('park'),'siteView(7,23)',grab('night'),'siteAtlas()',grab('atlas'),'siteExit()'].join('\n'));
const proc=spawnSync(process.argv[2],[page,steps,'1280','720',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:120000});
if(proc.error)throw proc.error;
writeFileSync(join(dir,'log.txt'),proc.stdout+'\n'+proc.stderr);
console.log(dir);
assert.equal(proc.status,0,proc.stderr);
const raw=proc.stdout.trim().split(/\r?\n/);
assert.equal(raw.at(-1),'Check [[],0]');
const out=raw.slice(1,-1).map(JSON.parse);
assert.equal(out.shift(),sites.length);
const checks=out.splice(0,sites.length);
assert.equal(new Set(checks.map(o=>o.id)).size,sites.length);
for(const s of checks)assert.ok(s.footprint>=150&&!s.bad&&s.onFoot&&s.wall&&s.roof>=13.8&&s.protectedEntrance&&s.out.every(n=>n>0)&&s.clear>=6,JSON.stringify(s));
for(let i=0;i<2;i++)assert.deepEqual(out.shift(),{gl:0,signs:1});
const map=out.shift();
assert.ok(map.n===sites.length&&map.id===89008&&map.title===sites[7].name&&map.hint.includes('游戏')&&map.travel.includes('打车')&&map.quoted,JSON.stringify(map));
assert.deepEqual(out.shift(),{mark:89008,pin:-1,left:0,n:sites.filter(s=>s.id>10).length,signs:0});
console.log('PASS',sites.length,'entrances,',checks.reduce((k,s)=>k+s.footprint,0),'surface checks,',sites.length*3,'on-foot routes, map, day/night, pin reset');
