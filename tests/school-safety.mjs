// Single CPU scene, no renderer. Exercise the actual rotated outline and
// mounted accessories, the game's time dial, and the choir's cleanup path.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
const root=new URL('../',import.meta.url),{read}=sourceReader(new URL('src/',root));
const T=runInNewContext(readFileSync(new URL('vendor/three.min.js',root),'utf8')+';T',{AbortController,console});
const CDData=runInNewContext(read('cddata.js')+';CDData',{Blob,Response,atob,DecompressionStream,TextDecoder});
const scene=new T.Scene(),jobs=new Map(),hud=new Set();
const document={createElement:()=>({
  style:{},setAttribute(){},append(){},remove(){hud.delete(this)},
  getContext:()=>({translate(){},save(){},restore(){},scale(){},fillText(){},measureText(t){return {width:t.length*45}}})
}),getElementById:id=>id==='hud'?{append:o=>hud.add(o)}:null};
const core=read('core.js'),roads=read('cdroads.js'),weather=read('weather.js');
const code=[
 core.slice(core.indexOf('const $='),core.indexOf('const StreetStart=')),
 'let shadowDirty=false,reflectDirty=false;const cube=new T.BoxGeometry(),mapPart=()=>{};',
 'const skyTime={},Online={active:false};',
 weather.slice(weather.indexOf('function setHour('),weather.indexOf('function solarHour(')),
 read('schoolSafety.js'),roads.slice(0,roads.indexOf('const CDRoads=')),
 read('cdplaces.js').replace('return {sections:schoolSteps,','return {schoolChoir,sections:schoolSteps,')
   .replace('return {wing,branches,show}', 'return {wing,branches,show,probe:()=>event}'),
 ';({P:CDPlaces,S:SchoolSafety,CityProps,setHour,inGameTime})'
].join('\n');
let scans=0,serial=0;
const RubbleNet={propBroken:()=>false,get schoolRevision(){return serial},
  schoolDamage(fn){scans++;for(const j of jobs.values())if(fn(j))return true;return false}};
const env={T,CDData,scene,document,uniforms:{},sampleShadow:'',windowClock:'',terrainSolid:'',
  RubbleNet,sim:0,window:{parkLanguage:{}},projected:()=>({in:true,x:380,y:210}),
  W:900,mutedUI:false,gate:null,viewer:null,director:null,hudPause:false};
const {P,S,CityProps,setHour,inGameTime}=runInNewContext(code,env);
assert(!S.active(),'not ready');
P.init();
const school=P.sites.find(s=>s.avenue===69),other=P.sites.find(s=>s.avenue===68);
const {x,z,c,t}=school;
const world=(u,v)=>[x+c*u-t*v,z+t*u+c*v];
const onCampus=(u,v)=>S.inside(...world(u,v));
const cast=(a,b)=>S.segment(...world(...a),...world(...b));
const at=h=>{setHour(h,true);return S.tick()};
const choir=P.schools.schoolChoir,show=(u=0,v=0)=>{P.update(...world(u,v),2);return choir.probe()};
function nextDay(){
  setHour(23.99);S.tick();env.sim+=.2;
  assert(inGameTime()<.01&&!S.tick(),'actual midnight')
}
function resident(j){jobs.set(j.k,j);serial++}

assert.equal(school.school.border.length,17);
for(const [u,v] of school.school.border)assert(onCampus(u,v),'edge '+[u,v]);
for(const [u,v] of [[0,0],[-119,-94],[72,13],[-60,-66],[41,97],[87,81],[-107,-120]])assert(onCampus(u,v));
for(const [u,v] of [[41.3,98.28],[40,101],[-135,-23],[-120,-63],[-99,-33],[134,86],[-7,-120]])assert(!onCampus(u,v));
assert(!S.inside(NaN,0)&&!S.inside(other.x,other.z));
assert(S.overlap(...world(41.3,98.28),Math.SQRT2));
assert(!S.overlap(...world(41.3,101),Math.SQRT2));
for(const [a,b,hit] of [
 [[0,0],[0,0],true],[[9,103],[9,103],false],[[41.3,99],[41.3,96],true],
 [[-200,-80],[158,-80],true],[[0,102],[-43,105],false],
 [[-155,-61],[-70,-31],true],[[-145,-33],[-74,-33],false],
 [[-68,97.5],[-67.6,97.5],true],[[-67.6,97.5],[111.8,98],true]
]){
  assert.equal(cast(a,b),hit,'forward '+[a,b]);assert.equal(cast(b,a),hit,'reverse '+[a,b])
}
const lots=school.plots.map(q=>q.lots[0]);
assert(lots.length>=45);
for(const b of lots)assert(S.protectedTarget(b.key)&&S.protectedTarget(b)&&S.protectedTarget({parcel:b}),b.key);
for(const o of school.hit)assert(S.protectedTarget(o),'school contact');
assert(!S.protectedTarget(other.plots[0].lots[0])&&!S.protectedTarget('a6801'));
for(const k of ['l-54.-384.1z','l-54.-391.4f'])assert(S.protectedTarget(k));
const all=[...school.base.cityProps||[],...school.detail.cityProps||[]];
const props=all.filter(o=>S.protectedTarget(o)),road=all.filter(o=>!S.protectedTarget(o));
assert.equal(road.length,11);assert(road.every(o=>o.roadPiece==='tree'&&!S.inside(o.x,o.z)));
const rail=props.filter(o=>!S.inside(o.x,o.z)).map(o=>o.k+'#'+o.uid).sort();
assert.deepEqual(rail,['v-139.-1042#140518066','v-140.-1043#140523637']);
assert(rail.every(k=>S.protectedTarget(k)));
assert(props.length>=146);
for(const [k,uid] of [['v-140.-1019',6304030],['v-139.-1019',6301540],['v-142.-1042',6302167]]){
  const tree=CityProps.find(k,uid);
  assert(tree?.roadPiece==='tree'&&S.protectedTarget(tree),k+'#'+uid)
}
const hall=lots.find(b=>b.key==='a6914');
// A repair finished before the opening bell allows a full event to run.
hall.ruptures=[{x:hall.x,z:hall.z,y:1,r:.3}];hall.cutRev=1;
assert(!at(11.4999));hall.ruptures=undefined;hall.cutRev++;
assert(at(11.5));assert.equal(show().students.length,320);
assert(at(13.99999));assert(!at(14)&&!choir.probe());
// No cancelled event may materialise after a repair, clock adjustment or
// camera teleport. Retained cutRev alone must never block tomorrow.
hall.ruptures=[{x:hall.x,z:hall.z,y:1,r:.3}];hall.cutRev++;
assert(!at(11.5)&&!show(6000,6000));assert(!school.base.visible);
hall.ruptures=undefined;hall.cutRev++;
assert(!at(12.5)&&!show()&&!hud.size);
assert(!at(10)&&!at(13)&&!at(18)&&!at(8)&&!at(11.5));
nextDay();assert(at(11.5));
// At the track, students and pages render and there is a silent bubble.
// Model the isolated audio bus to verify that even a delayed close packet
// (with no camera update) tears down all six batches and any audio tail.
const e=show(60,13.7);assert.equal(hud.size,1);assert(!e.label.hidden);
let disconnected=0,released=0;
e.bus={disconnect(){disconnected++}};
for(const m of e.batches)m.geometry.addEventListener('dispose',()=>released++);
S.online(false);S.online(false);
assert(!S.active()&&!choir.probe()&&!hud.size);
assert.equal(disconnected,1);assert.equal(released,6);
assert(e.batches.every(m=>!m.count&&!m.visible&&!scene.children.includes(m)));
assert(!show()&&!at(13.5));
S.online(true);assert(S.active()&&show());
assert(!at(14));assert(at(12));
hall.down=true;assert(!S.tick()&&!show());hall.down=false;
assert(S.tick()&&show(),'room has confirmed completion of a delayed repair');
S.online(false);assert(!S.tick());S.online(null);assert(S.tick());
// All actual units, including boundary walls, gate, lecture hall, court
// equipment, campus trees and lamps must independently prevent the event.
for(const b of lots){
  S.reset();b.down=true;
  assert(!at(11.5),b.key);b.down=false;assert(!at(12),b.key+' latch')
}
for(const o of props){
  S.reset();CityProps.hide(o);assert(!at(11.5),o.k+'#'+o.uid);
  CityProps.hide(o,false);assert(!at(13));assert(!o.dead)
}
S.reset();CityProps.hide(road[0]);other.plots[0].lots[0].down=true;
assert(at(11.5));CityProps.hide(road[0],false);other.plots[0].lots[0].down=false;
// Confirm a small hit without a cut, two unloaded retained lots, and
// streamed terrain / accessory jobs independently of LOD residency.
const nearby=[Math.floor(x/12),Math.floor(z/12)];
const group=(kind,[ix,iz],ids)=>({k:kind+ix+'.'+iz,ix,iz,seen:new Set(ids)});
const tree=props.find(o=>o.roadPiece==='tree');
for(const j of [
  {k:'a6948',lot:{score:1}},{k:'a6901',lot:{scars:new Map([[9,1]])}},
  {k:'l-54.-384.1z',lot:{hits:[17]}},{k:'l-54.-391.4f',lot:{down:true}},
  group('v',tree.k.slice(1).split('.').map(Number),[tree.uid]),
  group('v',nearby,[6193152]),group('e',nearby,[14+36*7]),
  {...group('e',nearby,[]),cuts:new Set([{x,z}])}
]){
  S.reset();resident(j);assert(!at(11.5),'job '+j.k);jobs.clear();assert(!at(12.25));nextDay();assert(at(12))
}
// One 12 m tile straddles the campus. The first hit is on the street.
// A later update to this *same* job must be checked at the opening bell.
const g=world(41,98),edge=group('e',g.map(n=>Math.floor(n/12)),[]);
const columns=Array.from({length:36},(_,i)=>S.overlap(edge.ix*12+i%6*2+1,edge.iz*12+Math.floor(i/6)*2+1,Math.SQRT2));
const off=columns.indexOf(false),on=columns.indexOf(true);
assert(off>=0&&on>=0);edge.seen.add(off);resident(edge);
S.reset();assert(at(12));assert(!at(14));edge.seen.add(on);assert(!at(11.5));
jobs.clear();S.reset();
for(let i=0;i<1600;i++)resident(group('v',[i+110,241],[73]));
const before=scans;
assert(at(11.5));for(let i=0;i<480;i++){env.sim+=1/60;assert(S.tick());assert(S.active())}
assert.equal(scans-before,1,'no per-frame city scans');
resident({k:'a6902',lot:{score:1}});assert(!S.active(),'revision invalidates the same-frame cache');
console.log('PASS school safety',JSON.stringify({lots:lots.length,contacts:school.hit.length,
  props:props.length,street:road.length,rail,disconnected,released,frames:480,jobs:1600,scans:1}));
