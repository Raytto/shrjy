// Real rotated school, parcel memberships and attack handlers. Only the
// mouse ray, room and rendering side effects are substituted in this fixture.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
const {read}=sourceReader(new URL('../src/',import.meta.url));
const source=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const section=(name,from,to)=>{
 const body=source(name),a=body.indexOf(from),b=body.indexOf(to,a+1);
 assert(a>=0&&b>a,name+' section');
 return body.slice(a,b)
};
const T=runInNewContext(readFileSync(new URL('../vendor/three.min.js',import.meta.url),'utf8')+';T',{AbortController,console});
const V=(...a)=>new T.Vector3(...a),noop=()=>{};
const document={createElement:()=>({getContext:()=>({
 translate:noop,save:noop,restore:noop,scale:noop,fillText:noop,measureText:t=>({width:t.length*45})
})})};
const CDData=runInNewContext(read('cddata.js')+';CDData',{Blob,Response,atob,DecompressionStream,TextDecoder});
const core=read('core.js'),roads=read('cdroads.js');
const CDPlaces=runInNewContext([
 core.slice(core.indexOf('const $='),core.indexOf('const StreetStart=')),
 'let shadowDirty=false,reflectDirty=false;const cube=new T.BoxGeometry(),mapPart=()=>{},RubbleNet={propBroken:()=>false};',
 roads.slice(0,roads.indexOf('const CDRoads=')),read('cdplaces.js'),';CDPlaces'
].join('\n'),{
 T,scene:new T.Scene(),document,CDData,uniforms:{},windowClock:'',terrainSolid:{},sampleShadow:'',inGameTime:()=>12
});
CDPlaces.init();
const s=CDPlaces.sites.find(t=>t.avenue===69);
const at=(u=0,v=0,y=1)=>V(s.x+s.c*u-s.t*v,y,s.z+s.t*u+s.c*v);
const center=at(),outside=at(190),parcel=s.plots[0].lots[0];
const weapons=runInNewContext(section('loot','const arsenal=','const bountyGrade')+';Object.keys(arsenal)');
function scene(extra='',api='{}'){
 const calls=[],clock={hour:12,t:500},shot={gear:{k:'pulse',crowns:0,rank:1}};
 const watch=key=>(...args)=>{calls.push(key);return true};
 const e={...Object.fromEntries(Object.getOwnPropertyNames(Math).map(k=>[k,Math[k]])),
   CDPlaces,sim:12,seed:10,clamp:(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),V,
   player:center.clone(),vehicle:null,inGameTime:()=>clock.hour,performance:{now:()=>clock.t},
   RubbleNet:{remote:false,destroy:watch('destroy'),shoot:watch('crew'),lotBlast:()=>0,lotHit:watch('lot')},
   RaceProtection:{banned:()=>false,inside:()=>false,part:()=>false,active:()=>false,absorb:()=>false},
   Online:{active:false,arena:false,canFire:()=>true},FieldNet:{ready:()=>true,fire:watch('sent')},
   camera:new T.PerspectiveCamera(),ac:null,soundOn:false,mouseMode:false,touchUI:false,
   guard:{gear:{interval:.25,hit:10},time:1,path:'pulse',trial:2,clip:5,shots:0,reload:0,novaTime:0},
   gate:'',paused:false,cool:0,kick:0,now:8,hitTick:0,modeCam:0,flying:[],podShots:[],rays:[],labels:[],
   W:800,H:600,tip:watch('tip'),refill:watch('refill'),StreetRelations:{report:watch('fired'),alarm:noop},
   streetShot:()=>shot,trace:watch('trace'),tone:noop,hiss:noop,toast:noop,sfx:noop,afterShot:watch('after'),
   spark:noop,rr:()=>1,smallHit:watch('small'),award:noop,shatterObject:o=>{o.dead=true;calls.push('broken')},
   blastAt:watch('blast'),detonate:watch('explosion'),novaImpact:watch('nova'),singularity:watch('vortex'),
   ...Object.fromEntries(['shaking','lifting','shadowDirty','bedDirty','reflectDirty'].map(k=>[k,0]))};
 e.camera.position.copy(outside);e.camera.updateMatrixWorld();
 e.gameCast=()=>({wall:{o:{parcel},p:outside,d:10},hits:[]});
 const body=[source('schoolSafety'),source('gameplay/combat/school-guard'),extra,
   ';({SchoolSafety,SchoolGuard,...('+api+')})'].join('\n');
 const q=runInNewContext(body,e);
 assert(q.SchoolSafety.active());
 return {e,clock,calls,...q}
}
const fireCode=[source('gameplay/combat/actions'),source('gameplay/items/special-tools'),
 section('gameplay/projectiles','function castPulse(','function flyEffects('),
 section('activities','const onboard=','function vehicleHint('),
 section('activities','function specialAction(','function digAction('),
 section('firefriend','function breathe(','function stream(')].join('\n');
const fire=()=>scene(fireCode,'{fireGuard,novaFire,castPulse,specialAction,breathe}');

test('on foot, in a vehicle or above the school, no shots, cooldown or reload before checking the shooter',()=>{
 const {e,clock,calls,fireGuard,novaFire,castPulse,breathe,specialAction}=fire();
 for(const online of [false,true])for(const k of weapons){
   e.Online.active=online;e.guard.path=k;
   for(const c of [null,center.clone(),at(0,0,380)]){
     e.vehicle=c;
     fireGuard(400,300);novaFire(400,300);
     assert.equal(castPulse(outside),false)
   }
 }
 e.player=outside;e.guard.clip=0;
 for(const style of [9,11]){
   const c=e.vehicle=Object.assign(center.clone(),{style});
   assert(specialAction(400,300));assert.equal(c.specialReady,undefined);
   fireGuard(400,300);breathe(c,400,300)
 }
 assert.equal(e.guard.shots,0);assert.equal(e.guard.clip,0);assert.equal(e.guard.trial,2);
 assert.equal(e.cool,0);assert.deepEqual(calls,['tip']);
 e.vehicle.style=12;assert(specialAction(400,300));assert(e.vehicle.siren);
 clock.hour=14;e.cool=0;fireGuard(400,300);assert(calls.includes('refill'))
});
test('outside shots consume ammunition, but frontage attribution wins even when contact is outside',()=>{
 const {e,calls,fireGuard,clock}=fire();
 e.player=outside;e.Online.active=true;
 fireGuard(400,300);
 assert.equal(e.guard.clip,4);assert.equal(e.guard.shots,1);
 assert.deepEqual(calls,['fired','sent','trace','after']);
 e.cool=0;clock.hour=14;calls.length=0;e.Online.active=false;
 fireGuard(400,300);
 assert.equal(e.guard.clip,3);assert(calls.includes('small'));
 clock.hour=13;e.cool=0;calls.length=0;
 e.gameCast=()=>({wall:{o:{type:'wall',x:outside.x,z:outside.z},p:outside,d:10},hits:[]});
 fireGuard(400,300);assert(calls.includes('small'))
});
test('late pulse, nova, artillery and orbit shots check the intervening span, not only the two endpoints',()=>{
 const {e,calls,clock,battleEffects,flyEffects}=scene([
   section('combat','function battleEffects(','function drawShots('),
   section('gameplay/projectiles','function flyEffects(','function drawPulses(')].join('\n'),'{battleEffects,flyEffects}');
 e.guard.safe=1;e.guard.lastHit=8;
 const origin=at(-190);
 const issue=()=>{
   e.flying.push({origin,p:outside,t:.1,travel:.1,nova:true},
     {origin:outside,p:outside,t:.1,travel:.1,hit:{parcel}},{origin,p:center,t:.1,travel:.1,kind:1});
   e.podShots.push({start:origin,p:origin,end:outside,time:.1,life:.1},
     {start:outside,p:outside,end:outside,time:.1,life:.1,hit:{parcel}})
 };
 clock.hour=11;issue();clock.hour=11.5;
 flyEffects(.2);battleEffects(.2);
 assert.equal(e.flying.length+e.podShots.length,0);assert.deepEqual(calls,[]);
 clock.hour=14;issue();flyEffects(.2);battleEffects(.2);
 assert.deepEqual(calls,['vortex','explosion','nova','blast','blast'])
});
test('school props, gate extensions and an impact at the edge are protected, but authoritative replay is applied',()=>{
 const {e,SchoolGuard,SchoolSafety,calls,explodePiece,smallHit}=scene([
   section('destruction/fragments','function explodePiece(','function shatterObject('),
   section('facades','function smallHit(','// At the boundary')].join('\n'),'{explodePiece,smallHit}');
 for(const p of s.plots)for(const b of p.lots){
   assert(SchoolGuard.target({parcel:b},outside));assert.equal(smallHit({parcel:b},outside),0)
 }
 for(const hit of s.hit)assert(SchoolGuard.target(hit,outside));
 const objects=[...(s.base.cityProps||s.base.props||[]),...(s.detail.cityProps||s.detail.props||[])];
 const trees=objects.filter(o=>o.roadPiece==='tree'),local=trees.filter(o=>SchoolSafety.inside(o.x,o.z));
 assert(local.length>0&&local.length<trees.length);
 for(const tree of trees)assert.equal(SchoolGuard.target(tree),SchoolSafety.inside(tree.x,tree.z));
 const gate=objects.find(o=>o.roadPiece!=='tree'&&!SchoolSafety.inside(o.x,o.z));
 assert(gate&&SchoolGuard.target(gate));
 const tree={...local[0],dead:false};
 explodePiece(tree,center,7);assert(!tree.dead);assert.deepEqual(calls,[]);
 e.RubbleNet.remote=true;explodePiece(tree,center,7);
 assert(tree.dead);assert.deepEqual(calls,['destroy','broken'])
});
test('a blast across the wall breaks only the exterior object, before fragment detach and score counting',()=>{
 const {e,calls,strain}=scene(source('destruction/structural-stress'),'{strain}');
 const outer={...outside},tree={...center,type:'tree',h:2},school={parcel,multi:true,draw:[{},{}]};
 Object.assign(e,{Interior:{prime:noop},region:(x,z,r,f)=>[outer,school,tree].forEach(f),
   pointGap:()=>0,cascades:[],breakCount:0,track:[],TownSound:{crack:noop},PlazaFlocks:{shock:noop},
   explodePiece:o=>{calls.push(o)}});
 assert.equal(strain(outside,6,9,true,true),1);
 assert.deepEqual(calls,[outer]);
 assert.equal(strain(center,6,9,true,true),0);assert.equal(calls.length,1)
});
test('a high energy vehicle retains collision with a protected tree and can break the same exterior type',()=>{
 const {e,calls,RoadLoad}=scene(source('vehicles/damage/obstacle-impact'),'{RoadLoad}');
 e.PropDebris={material:()=> 'wood'};e.explodePiece=o=>{o.dead=true;calls.push('broken')};
 const crash=p=>{
   const tree={...p,type:'tree',roadPiece:'tree',draw:[{}],w:1,d:1,h:2};
   return RoadLoad.craft({x:p.x,z:p.z+2,a:0,sp:46},{slide:0},tree,p.x,0,p.z+.6)
 };
 const blocked=crash(center);assert(blocked.stopped&&!blocked.broken&&blocked.damage>0);
 assert.deepEqual(calls,[]);const hit=crash(outside);
 assert(!hit.stopped&&hit.broken);assert.deepEqual(calls,['broken'])
});
test('the whole two-metre ground cell survives an outside cut beside the rotated wall',()=>{
 const {e,SchoolGuard,SchoolSafety,removePavement,dig}=scene([
   section('basin','function removePavement(','function pavementHits('),
   section('online/rubble-earth','function dig(','function replay(')].join('\n'),'{removePavement,dig}');
 const [u,v]=s.school.border[0];
 let edge;
 for(let i=0;i<24;i++){
   const q=at(u+Math.cos(i*Math.PI/12),v+Math.sin(i*Math.PI/12));
   if(!SchoolSafety.inside(q.x,q.z)&&SchoolGuard.cell(q.x,q.z)){edge=q;break}
 }
 assert(edge&&!SchoolGuard.cell(outside.x,outside.z));
 assert.equal(removePavement(edge),false);
 e.remote=0;
 e.CDRoads={earth:{scan:(p,r,quiet,cb)=>Number(cb({...edge,h:0},0))}};
 assert.equal(dig(outside,6,null,true),0)
});
