// Real school meshes, collision boxes, damage registry, atlas and shot physics.
// Skip the other districts and replace the renderer, room and input devices.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';

const root=new URL('../src/',import.meta.url),{read}=sourceReader(root);
const file=s=>readFileSync(new URL(s,root),'utf8');
const T=runInNewContext(file('../vendor/three.min.js')+';T',{AbortController,console});
const CDData=runInNewContext(read('cddata.js')+';CDData',{Blob,Response,atob,DecompressionStream,TextDecoder});
const noop=()=>{},no=()=>false,markers=[],awards=[],nodes=new Map();
const document={
  createElement:()=>({getContext:()=>({
    translate:noop,save:noop,restore:noop,scale:noop,fillText:noop,measureText:t=>({width:t.length*45}),
    fillRect:noop,beginPath:noop,moveTo:noop,lineTo:noop,arc:noop,stroke:noop,fill:noop
  })}),
  getElementById(id){
    if(!nodes.has(id))nodes.set(id,Object.assign(new EventTarget(),{setPointerCapture:noop,blur:noop}));
    return nodes.get(id)
  }
};
const player={},guard={hp:100,clip:10,shots:0,ward:0,maxWard:100};
const Online={active:false,arena:false,connected:false,boards:{},send:()=>assert.fail('unexpected network action')};
const env={T,CDData,document,window:{parkLanguage:{en:false}},player,guard,Online,performance,
  uniforms:{},sampleShadow:'',windowClock:'',terrainSolid:{},scene:new T.Scene(),hands:new T.Scene(),
  Batch:class{mesh={};add(m,...args){markers.push([m.clone(),...args])}},
  refPoints:{27:[0,0,1],35:[0,0,1],48:[0,0,1]},plantYard:noop,gp:(i,u,v)=>[i*1000+u,v],
  piece:()=>({}),form:noop,street:{},groundAt:()=>0,camera:{position:player},isPlacing:no,
  inGameTime:()=>12,tip:noop,RaceProtection:{banned:no},sfx:noop,award:(...x)=>awards.push(x),toast:noop,
  ring:noop,blip:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),vehicle:null,race:null,viewChanged:false,
  paused:false,gate:'',freeCursor:false,director:false,viewer:false,hudPause:false,mutedUI:false,
  padActive:false,touchUI:false,handFire:false,fireKey:false,cool:0,modeCam:0,
  Tennis:{courts:[],open:no,near:no,markers:noop},Angling:{tables:[]},districts:[],CDRoads:{marks:[]},
  seaStart:0,parkStops:[],guiStops:[],BossAtlas:{mount:noop},D4Access:{parkingPins:noop},SportsHalls:{mount:noop},
  GrandPrix:{},RouteCup:{courses:[]},Circuits:{venues:[],practice:no},AvenueServices:{bays:[]},
  ActivityNet:{interact:no},MotorNet:{interact:no},HospitalNet:{},Subway:{near:no,enter:no},
  ChengduHomes:{interact:no,prompt:no},closestActors:noop,Leisure:{current:no,press:noop},
  bootSound:noop,syncUI:noop
};
function section(src,a,b){
  const i=src.indexOf(a),j=src.indexOf(b,i+1);
  assert(i>=0&&j>i,a);return src.slice(i,j)
}
const core=read('core.js'),roads=read('cdroads.js'),places=read('cdplaces.js'),local=file('local.js');
const api=runInNewContext([
  section(core,'const $=','const StreetStart='),
  'let shadowDirty=false,reflectDirty=false;const cube=new T.BoxGeometry(),mapPart=()=>{},RubbleNet={propBroken:()=>false};',
  roads.slice(0,roads.indexOf('const CDRoads=')),
  places.replace(section(places,'for(const create of [centralSquare','sealSite();scratch.length=0;'),
    'yield* Avenue.schools.sections();'),
  read('schoolSafety.js'),file('gameplay/combat/school-guard.js'),file('gameplay/combat/actions.js'),
  read('court.js'),read('interactfx.js'),file('ui/atlas/places.js'),
  section(local,'function stationLabel','function stationCD'),section(local,'function streetKey','function kickStand'),
  section(file('input/mobile-controls.js'),"for(const id of ['mobTalk','talk','fireTouch']","for(let id of ['town','ridge','tower']"),
  'CDPlaces.init(); hangCourts(); AtlasPlaces.sync();',
  '({P:CDPlaces,CityProps,SchoolSafety,SchoolGuard,AtlasPlaces,courts,hangCourts,activeCourt,hoopChoice,',
  'shotReset,stationLabel,stationPrompt,streetKey,courtKey,chargeBall,releaseBall,courtLaunch,arcPoint,',
  'courtTick,drawBalls,basketModel,fireGuard,get shot(){return shootout}})'
].join('\n'),env);
const {P,CityProps,SchoolSafety,AtlasPlaces,courts}=api;
const school=P.sites.find(s=>s.avenue===69),areas=()=>courts.filter(c=>c.courtY!=null);
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' != '+b);
function stand(c,a=0,b=0,s=1){
  Object.assign(player,{x:c.x+c.axisZ*a+c.axisX*b,z:c.z-c.axisX*a+c.axisZ*b,
    y:.046,a:Math.atan2(c.axisX*s,-c.axisZ*s),p:0,ground:true})
}
function tick(seconds){
  while(seconds>1e-8){const dt=Math.min(1/60,seconds);api.courtTick(dt);seconds-=dt}
}
function finger(type){
  const e=Object.assign(new Event('pointer'+type,{cancelable:true}),{pointerId:32});
  document.getElementById('mobTalk').dispatchEvent(e)
}
function launch(h,input='KeyE'){
  const q=api.shot;
  if(input==='KeyE')api.streetKey();
  else if(input==='pad32')finger('down');
  else api.chargeBall(input);
  assert.equal(q.hold,input);
  // Use the same trajectory preview the player sees. No score injection.
  for(let i=0;i<2170;i++){
    const b=api.courtLaunch(q),t=Math.hypot(h.x-b.x,h.z-b.z)/Math.hypot(b.vx,b.vz);
    assert.equal(b.h,h);
    if(api.arcPoint(b,t).y>=h.y-.01)break;
    api.courtTick(.001)
  }
  assert(q.clock<2.17);
  if(input==='pad32')finger('up');else api.releaseBall(input);
  assert(q.b);assert.equal(q.b.h,h);return q.b
}
test('Six distinct school courts use all eight existing rim and board colliders, with clear map arrivals',()=>{
  assert.equal(areas().length,6);
  assert.equal(areas().filter(c=>c.hoops.length===2).length,2);
  assert.equal(areas().filter(c=>c.hoops.length===1).length,4);
  assert.equal(new Set(areas().map(c=>c.title)).size,6);
  const registry=new Set();
  for(const c of areas()){
    const p=AtlasPlaces.get(1200+courts.indexOf(c));
    assert.equal(p.kind,'basket');assert(AtlasPlaces.live(p));
    assert(!P.blocked(p.d.a,.046,p.d.b,.32,1.72,.39));
    Object.assign(player,{x:p.d.a,z:p.d.b,y:.046});assert.equal(api.activeCourt(),c);
    close(c.axisX,-school.t);close(c.axisZ,school.c);
    for(const h of c.hoops){
      assert.equal(CityProps.find(h.pole.k,h.pole.uid),h.pole);
      registry.add(h.pole);
      const parts=school.hit.filter(o=>o.accessory===h.pole);
      for(const [top,x,z] of [[3.18,h.x,h.z],[4.06,h.bx,h.bz]]){
        const o=parts.find(o=>o.top===top);assert(o);
        close(x,school.x+o.x*school.c-o.z*school.t);
        close(z,school.z+o.z*school.c+o.x*school.t)
      }
      close(h.y,3.16);close(h.radius,.245);
      close((h.back-h.x*c.axisX-h.z*c.axisZ)*h.s,.38)
    }
  }
  assert.equal(registry.size,8);
  stand(areas()[0]);markers.length=0;api.drawBalls();
  const ball=api.basketModel.loose[courts.indexOf(areas()[0])];
  assert(ball.visible&&ball.position.y-ball.scale.y>.18);
  assert(markers.some(([m,,alpha,ready])=>ready&&alpha>0&&m.elements[13]>.18))
});
test('Rotated sidelines and baselines do not borrow the street interaction margin',()=>{
  for(const c of areas())for(const s of [-1,1]){
    for(const [x,z] of [[s*(c.halfWidth+.05),0],[0,s*(c.halfLength+.05)]]){
      stand(c,x,z);assert.equal(api.activeCourt(1.36),null);
      assert(!api.courtKey());assert(!api.shot)
    }
    stand(c,s*(c.halfWidth-.06),s*(c.halfLength-.06));assert.equal(api.activeCourt(),c);
    api.streetKey();const q=api.shot;tick(.31);assert.equal(q.hold,'KeyE');
    stand(c,s*(c.halfWidth+.05),0);api.releaseBall('KeyE');tick(.1);
    assert(!api.shot&&!q.b&&q.tries===0)
  }
});
for(const net of [false,true])test((net?'Online street':'Single-player')+' scores two and three on each rim while weapon use is forbidden',()=>{
  Object.assign(Online,{active:net,connected:net,me:net?{hp:100}:null});
  SchoolSafety.online(net?true:null);assert(SchoolSafety.active());
  const before=awards.length;
  for(const c of areas())for(const h of c.hoops)for(const [range,points] of [[4.5,2],[6,3]]){
    const mobile=points===3;
    env.touchUI=mobile;env.cool=0;
    stand(c,0,h.s*((c.hoops.length===1?4.94:10.48)-range),h.s);
    assert(api.SchoolGuard.banned(player));api.fireGuard(0,0);
    assert.equal(api.stationLabel(),'开球');assert.match(api.stationPrompt(),/五球挑战/);
    if(mobile)document.getElementById('mobTalk').onclick({preventDefault:noop});
    else{api.streetKey();api.releaseBall('KeyE')}
    const q=api.shot;assert.equal(q.c,c);assert.equal(api.stationLabel(),'投篮');
    const b=launch(h,mobile?'pad32':'KeyE');tick(4);
    assert(b.hit&&b.resolved);assert.equal(q.score,points,c.title+' '+h.s);
    assert.equal(q.hits,1);api.shotReset()
  }
  assert.equal(awards.length-before,16);assert.equal(guard.shots,0);assert.equal(guard.clip,10);
  if(net){
    Online.me.activity='race';assert(!api.courtKey());Online.me.activity=null;
    Online.connected=false;assert(!api.courtKey())
  }
  Object.assign(Online,{active:false,me:null});SchoolSafety.online(null);env.touchUI=false
});
test('A damaged rim cannot award a shot. Other ends remain playable, and a repair revives the exact target',()=>{
  for(const c of areas())for(const h of c.hoops){
    stand(c,0,0,h.s);api.streetKey(true);
    const q=api.shot,pin=AtlasPlaces.get(1200+courts.indexOf(c));
    launch(h,'mouse');CityProps.hide(h.pole);tick(.1);
    const other=c.hoops.find(o=>o!==h);
    assert.equal(AtlasPlaces.live(pin),!!other);
    if(other){assert.equal(api.hoopChoice(c),other);assert.equal(api.shot,q)}
    else{assert(!api.shot);assert(!api.courtKey())}
    CityProps.hide(h.pole,false);tick(4);
    assert.equal(q.score,0);assert(AtlasPlaces.live(pin));assert.equal(api.activeCourt(),c);
    assert.equal(api.hoopChoice(c),h);api.shotReset()
  }
});
test('Rotated backboards preserve tangential speed and damp the normal component',()=>{
  for(const c of areas())for(const h of c.hoops){
    stand(c,0,0,h.s);api.streetKey(true);
    const b=launch(h),u=c.axisX*h.s,v=c.axisZ*h.s;
    Object.assign(b,{x:h.bx-.16*u,z:h.bz-.16*v,y:3.6,vx:7*u+2*v,vz:7*v-2*u,vy:1});
    api.courtTick(.003);assert.equal(b.board,1);
    close(b.vx*u+b.vz*v,-.586*7);close(b.vx*v-b.vz*u,2);
    api.shotReset()
  }
});
test('A complete five-shot set, cancelled touch and restart preserve the original basketball rules and street courts',()=>{
  const c=areas()[0],h=c.hoops[0];stand(c);
  env.padActive=true;api.streetKey();const q=api.shot;assert(!q.hold);
  finger('down');tick(.6);finger('cancel');assert(!q.hold&&!q.b&&q.tries===0);
  for(let i=0;i<5;i++){launch(h,'controller');tick(4)}
  assert.equal(q.score,10);assert.equal(q.hits,5);assert(!api.shot);
  assert(guard.hoopReward&&guard.maxWard===105);env.padActive=false;
  const ids=courts.map(o=>o.title);api.hangCourts();AtlasPlaces.sync();
  assert.deepEqual(courts.map(o=>o.title),ids);assert(areas().every(o=>o.high===0));
  for(const old of [courts[0],courts.find(o=>o.vertical)])for(const s of [-1,1]){
    stand(old,0,0,s);api.streetKey(true);const shot=api.shot;
    launch(old.hoops.find(h=>h.s===s));tick(5);
    assert.equal(shot.score,3);api.shotReset()
  }
});
