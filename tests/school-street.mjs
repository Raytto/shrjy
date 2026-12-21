// CPU-only. Real school geometry, road offsets, walking surfaces, elevation
// and pedestrian pool. View direction and zone permissions are controlled.
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
import {onlineRoads} from './chengdu-fixture.mjs';
import {readFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const {read}=sourceReader(new URL('src/',root));
const T=runInNewContext(readFileSync(new URL('vendor/three.min.js',root),'utf8')+';T',{AbortController,console});
const document={createElement:()=>({getContext:()=>({
 translate(){},save(){},restore(){},scale(){},fillText(){},measureText(t){return {width:t.length*45}}
})})};
const CDData=runInNewContext(read('cddata.js')+';CDData',{Blob,Response,atob,DecompressionStream,TextDecoder});
const P=runInNewContext(read('cdplaces.js')+';CDPlaces',{
 T,scene:new T.Scene(),document,CDData,uniforms:{},windowClock:'',terrainSolid:{},sampleShadow:'',V:(...a)=>new T.Vector3(...a)
});
P.init();
const R=await onlineRoads(s=>s.replace('qa:{fine,cell,','qa:{CDTerrain,CDPlaces,fine,cell,'));
R.qa.CDPlaces.schools=P.schools;
const gate=P.marks.find(m=>m.id===1647),player={x:gate.a,z:gate.b,y:0,a:0};
const street=R.nearest(player.x,player.z,0,8)?.s;
assert(street?.laneWalk&&street.r.name==='文庙前街');
const online={active:false,peers:new Map()},cars=[],crowd=[];
let visible=false,permit=false,blocked=false,unsupported=false;
const floor=(x,y,z,r)=>Math.max(R.ground(x,z,y+.66),P.floor(x,y,z,r));
const clear=(x,y,z,r,h,step)=>P.blocked(x,y,z,r,h,step)||R.blocked(x,y,z,r,h,step);
const state={CDRoads:R,CDTerrain:R.qa.CDTerrain,player,cars,crowd,vehicle:null,buddy:null,sayWho:null,sim:1,
  camera:{position:player},budget:{bonus:12,walkRange:179},Online:online,
  ZoneNet:{owns(){assert(online.active,'solo asked for network lease');return permit}},
  vw:{set(){return {project:()=>({x:0,y:0,z:visible?.5:-1})}}},
  civilian(x,z,path,seated){const n={id:crowd.length,x,z,path,seated};crowd.push(n);return n},
  blip:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),obAt:(...a)=>blocked||clear(...a),
  terrainDeck:(x,z,h)=>R.ground(x,z,h),floorAt:(...a)=>unsupported?-.9:floor(...a),
  isRiver:(x,z)=>R.water(x,z)
};
const code=[
  'const {min,max,abs,sin,cos,hypot,atan2,floor}=Math,clamp=(n,a=0,b=1)=>min(b,max(a,n)),mix=(a,b,t)=>a+(b-a)*t;',
  read('metric.js').split('\n').find(s=>s.startsWith('const west=')),
  read('campuslife.js'),read('walkNet.js'),';({locals,refreshCommuters,WalkNet})'
].join('\n');
const {locals,refreshCommuters,WalkNet}=runInNewContext(code,state);
for(const fault of ['visible','blocked','unsupported']){
 visible=fault==='visible';blocked=fault==='blocked';unsupported=fault==='unsupported';
 refreshCommuters();
 assert.equal(locals.near,0,fault);
 assert.equal(crowd.length,state.budget.bonus);
}
unsupported=false;
const atGate=[];
for(let i=0;i<24;i++){refreshCommuters();state.sim+=.28}
assert(locals.near>=2&&locals.near<=state.budget.bonus,'bounded pedestrian population');
for(const n of crowd.filter(n=>!n.pooled)){
 const [[tx,tz],[x,z]]=n.path;
 assert(!n.seated&&n.extra&&!n.walkId&&n.vital===64&&n.goal===0);
 assert.equal(n.y,floor(x,0,z,.23));
 for(let i=0;i<=12;i++){
   const X=x+(tx-x)*i/12,Z=z+(tz-z)*i/12;
   assert(!R.onRoad(X,Z,0)&&!clear(X,.03,Z,.35,1.72,.39));
   assert(['stone','concrete'].includes(R.wheelSurface(X,Z,0)));
 }
 if(R.nearest(x,z,0,8)?.s===street)atGate.push(n.id)
}
assert(atGate.length>=2,'walkers at the school gate');
state.sim+=5;
Object.assign(player,{x:8,y:30,z:15});
for(let i=0;i<6;i++)refreshCommuters();
assert.equal(locals.near,0,'distant residents retired');
assert(crowd.every(n=>n.seated&&n.pooled&&!n.path));
Object.assign(player,{x:gate.a,y:0,z:gate.b});
for(let i=0;i<10;i++)refreshCommuters();
assert(locals.near>0&&crowd.length===state.budget.bonus,'reuses pool on return');
online.active=true;
const borrowed={id:999,extra:true};
for(let i=0;i<8;i++)assert.equal(WalkNet.sidewalk(borrowed,player),false,'no online street lease');
permit=true;
let success=false;
for(let i=0;i<12&&!success;i++)success=WalkNet.sidewalk(borrowed,player);
assert(success,'leased street still supports online walkers');
assert.equal(borrowed.y,.029);
console.log('PASS Wenmiao street',{front:atGate.length,returning:locals.near,capacity:crowd.length,online:success});
