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
 const calls=[],events=[],clock={hour:12,t:500},shot={gear:{k:'pulse',crowns:0,rank:1}};
 const watch=key=>(...args)=>{calls.push(key);events.push({key,args});return true};
 const e={...Object.fromEntries(Object.getOwnPropertyNames(Math).map(k=>[k,Math[k]])),
   CDPlaces,sim:12,seed:10,TAU:Math.PI*2,clamp:(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),V,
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
 return {e,clock,calls,events,...q}
}
const fireCode=[source('gameplay/combat/actions'),source('gameplay/items/special-tools'),
 section('gameplay/projectiles','function fadeCast(','function flyEffects('),
 section('activities','const onboard=','function vehicleHint('),
 section('activities','function specialAction(','function digAction('),
 section('firefriend','function breathe(','function stream(')].join('\n');
const fire=()=>scene(fireCode,'{fireGuard,novaFire,castPulse,specialAction,breathe}');
const feedback='神秘力量正在保护学生';
// The western return slopes from (-53.3,-29) to (-61,35). Compute its
// crossing independently of the collision code, then rotate into the city.
const west=-53.3-7.7*29/64;
function onWall(p){
 const expected=at(west);
 assert.ok(Math.hypot(p.x-expected.x,p.z-expected.z)<1e-6,'trace did not end at the first survey edge');
 assert.ok(Number.isFinite(p.y))
}

test('every rifle and pellet stops at the rotated boundary, including an outside-to-outside miss',()=>{
 const {e,events,fireGuard}=fire();
 e.player=at(-85);e.camera.position.copy(e.player);e.camera.updateMatrixWorld();
 const end=at(130,0,74);
 e.gameCast=()=>({wall:{o:null,p:end,d:215},hits:[]});
 e.guard.gear.pellets=4;e.guard.clip=100;
 for(const online of [false,true])for(const k of weapons){
   e.guard.path=k;e.cool=0;e.Online.active=online;
   const offset=events.length;
   fireGuard(400,300);
   const rows=events.slice(offset),sent=rows.filter(r=>r.key==='sent'),lines=rows.filter(r=>r.key==='trace');
   assert.equal(sent.length,+online,k);assert.equal(lines.length,k==='fan'?4:1,k);
   for(const {args:[from,p]} of lines){
     onWall(p);
     assert.ok(Math.abs(p.y-(from.y+(end.y-from.y)*(west+85)/215))<1e-6)
   }
   if(online){
     const [gun,p,target,peer,absorbed]=sent[0].args;
     assert.equal(gun,k);onWall(p);
     assert.equal(target,null);assert.equal(peer,null);assert.equal(absorbed,true)
   }
   assert.ok(!rows.some(r=>['small','crew','blast','vortex'].includes(r.key)))
 }
 assert.equal(e.guard.clip,100-2*weapons.length);
 assert.equal(e.flying.length+e.podShots.length,0);
 assert.deepEqual(events.filter(r=>r.key==='tip').map(r=>r.args[0]),[feedback])
});
test('a peer or student inside the wall never receives an online target proposal',()=>{
 const {e,fireGuard,events}=fire();
 e.player=at(-85);e.Online.active=true;
 const rival={id:53,p:center},student={type:'citizen',...center};
 for(const peer of [null,rival]){
   e.gameCast=()=>({wall:{o:student,p:center,d:85},hits:[],rival:peer});
   e.cool=0;fireGuard(400,300)
 }
 const sends=events.filter(r=>r.key==='sent');assert.equal(sends.length,2);
 for(const {args} of sends){onWall(args[1]);assert.deepEqual(args.slice(2),[null,null,true])}
 assert.ok(!events.some(r=>r.key==='crew'))
});
test('feedback is exact and throttled across weapons, but absent from replay, ambient and passive checks',()=>{
 const {e,clock,events,SchoolGuard}=fire();
 SchoolGuard.target({parcel},center);SchoolGuard.cell(center.x,center.z);
 SchoolGuard.crossing(outside,center);SchoolGuard.intercept(outside,center,null,null,false);
 for(const key of ['director','viewer']){
   e[key]=true;SchoolGuard.banned(center);SchoolGuard.intercept(outside,center);e[key]=false
 }
 e.RubbleNet.remote=true;SchoolGuard.banned(center);SchoolGuard.intercept(outside,center);e.RubbleNet.remote=false;
 assert.deepEqual(events,[]);
 for(let i=0;i<24;i++){
   assert(SchoolGuard.banned(center));assert(SchoolGuard.intercept(outside,center));clock.t+=100
 }
 assert.equal(events.length,1);clock.t+=2000;assert(SchoolGuard.intercept(outside,center));
 assert.deepEqual(events.map(r=>r.args[0]),[feedback,feedback]);
 assert.equal(SchoolGuard.intercept(at(-145,-33),at(-74,-33)),null,'public street beside a concave return');
 clock.hour=14;assert.equal(SchoolGuard.intercept(outside,center),null)
});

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
 for(const style of [9,10,11]){
   const c=e.vehicle=Object.assign(center.clone(),{style});
   assert(specialAction(400,300));assert.equal(c.specialReady,undefined);
   fireGuard(400,300);breathe(c,400,300)
 }
 assert.equal(e.guard.shots,0);assert.equal(e.guard.clip,0);assert.equal(e.guard.trial,2);
 assert.equal(e.cool,0);assert.deepEqual(calls,['tip']);
 e.vehicle.style=12;assert(specialAction(400,300));assert(e.vehicle.siren);
 clock.hour=14;e.cool=0;fireGuard(400,300);assert(calls.includes('refill'))
});
test('shared mouse, touch and gamepad action keeps sport available but rejects guns, nova and punches in school',()=>{
 const {e,events,useAt}=scene([fireCode,section('gameplay/interaction','function useAt(','function inPlaySpace(')].join('\n'),'{useAt}');
 const off=()=>false;
 Object.assign(e,{director:false,raceDriving:off,Leisure:{current:off},Takeover:{active:off},Subway:{active:off},
   AutoEquip:{held:off},OrbTeam:{held:off},isPlacing:off,StreetKick:{kick:off},Angling:{click:off},sight:()=>({p:outside})});
 for(const [touch,pad] of [[false,false],[true,false],[false,true]]){
   e.touchUI=touch;e.padActive=pad;
   for(const [tool,slot] of [[0,0],[1,2],[3,4]]){
     e.tool=tool;e.guard.slot=slot;useAt(400,300);
     assert.equal(e.cool,0);assert.equal(e.guard.shots,0);assert.equal(e.guard.clip,5);assert.equal(e.guard.trial,2)
   }
 }
 assert.deepEqual(events.map(v=>v.args[0]),[feedback]);
 let kicks=0;e.StreetKick.kick=()=>++kicks;useAt(400,300);assert.equal(kicks,1)
});
test('an exterior shooter facing away can fire even if the trailing camera is inside',()=>{
 const {e,calls,fireGuard,novaFire,castPulse,SchoolSafety}=fire();
 const goal=at(west-32);
 e.modeCam=1;e.player=at(west-1);e.camera.position.copy(at(west+3));e.camera.lookAt(goal);e.camera.updateMatrixWorld();
 e.gameCast=()=>({wall:{o:null,p:goal,d:35},hits:[]});
 e.hasNova=()=>true;e.waterContact=()=>null;e.nova={color:1};e.toolColors=[1];e.guard.rate=1;
 assert.ok(SchoolSafety.inside(e.camera.position.x,e.camera.position.z));
 fireGuard(400,300);e.cool=0;novaFire(400,300);castPulse(goal,0,5.25,true);
 assert.equal(e.flying.length,3);assert.equal(calls.includes('tip'),false);
 for(const a of e.flying){
   assert.ok(Math.hypot(a.origin.x-e.player.x,a.origin.z-e.player.z)<1e-6);
   assert.ok(!SchoolSafety.segment(a.origin.x,a.origin.z,a.p.x,a.p.z))
 }
});
test('a fist reaches a nearer exterior player before the wall and cannot punch a protected peer through the wall',()=>{
 const {e,bop,events}=scene(section('motion','function bop(','function hitActors('),'{bop}');
 const sent=[],peer=Object.assign(at(west-1),{id:17});
 Object.assign(e,{tool:3,punchTime:0,punchSide:1,player:at(west-2),OrbTeam:{held:()=>false},
   blip:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),ring:noop,hitRay:()=>[],scanRay:()=>({p:at(west+1),d:3})});
 Object.assign(e.Online,{active:true,peers:new Map([[peer.id,peer]]),send:m=>sent.push(m)});
 Object.assign(e.RaceProtection,{flash:()=>false,hit:()=>null});
 e.FieldNet.peerHit=()=>({id:peer.id,p:at(west-1.5),d:.5});
 bop();assert.equal(sent.length,1);assert.equal(sent[0].rival,17);assert.equal(events.length,0);
 peer.copy(at(west+.15));e.punchTime=0;
 e.FieldNet.peerHit=()=>({id:peer.id,p:at(west-.3),d:1.7});
 bop();assert.equal(sent.length,1);assert.deepEqual(events.map(v=>v.args[0]),[feedback])
});
test('outside shots consume ammunition, but frontage attribution wins even when contact is outside',()=>{
 const {e,calls,fireGuard,clock}=fire();
 e.player=outside;e.Online.active=true;
 fireGuard(400,300);
 assert.equal(e.guard.clip,4);assert.equal(e.guard.shots,1);
 assert.deepEqual(calls,['fired','tip','sent','trace','after']);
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
test('late local effects stop at the first edge, including a pure tracer and a moving lock',()=>{
 const {e,events,battleEffects,flyEffects}=scene([
   section('combat','function battleEffects(','function drawShots('),
   section('gameplay/projectiles','function flyEffects(','function drawPulses(')].join('\n'),'{battleEffects,flyEffects}');
 e.guard.safe=1;e.guard.lastHit=8;
 const origin=at(-85),end=at(130),color=0x74ecff;
 e.enemyCenter=()=>end;
 e.flying.push({origin,p:end,t:.1,travel:.1,color,pure:true,local:true});
 e.podShots.push({start:origin,p:origin.clone(),end:origin.clone(),time:.1,life:.1,c:color,local:true,lock:true,tgt:{}});
 flyEffects(.2);battleEffects(.2);
 assert.equal(e.podShots.length+e.flying.length,0);
 assert.deepEqual(events.map(r=>r.key),['tip','trace','trace']);
 for(const r of events.slice(1))onWall(r.args[1])
});
test('nova, empty pulse, vehicle mortar, dragon fire and the working end of a digger respect the boundary',()=>{
 const {e,events,novaFire,castPulse,specialAction,breathe,digAction}=scene(
   fireCode+'\n'+section('activities','function digAction(','function serviceSiren('),
   '{novaFire,castPulse,specialAction,breathe,digAction}');
 e.player=at(-85);e.camera.position.copy(e.player);e.camera.updateMatrixWorld();
 const end=center.clone(),ray={o:null,p:end,d:85};
 Object.assign(e,{gameCast:()=>({wall:ray,hits:[]}),waterContact:()=>null,hasNova:()=>true,
   toolColors:[65],nova:{color:43},glow:noop,pose:c=>({...c,height:5}),ang:()=>0,scanRay:()=>ray,
   hitRay:()=>[],mouthBlock:c=>({p:c.clone(),hit:null}),Motor:{tip:()=>end.clone()}});
 e.guard.rate=1;
 novaFire(400,300);assert.equal(e.guard.shots,1);
 e.cool=0;assert.ok(castPulse(end,0,5.25,true));
 const c=e.vehicle=Object.assign(at(-85),{a:0,style:11,roar:Infinity,burst:0});
 assert.ok(specialAction(400,300));breathe(c,400,300);
 assert.ok(c.fireBlocked);onWall(c.end);
 c.scoopT=.94;digAction(c,.57);assert.ok(c.hasDug);
 assert.equal(e.flying.length+e.podShots.length,0);
 const lines=events.filter(r=>r.key==='trace');assert.equal(lines.length,4);
 for(const r of lines)onWall(r.args[1]);
 assert.equal(events.filter(r=>r.key==='tip').length,1)
});
test('piercing and chain weapons still hit the first exterior enemy, but do not jump the wall',()=>{
 for(const k of ['bolt','arc']){
   const {e,fireGuard,events}=fire(),hurt=[];
   const front=at(-59),next=at(-54);
   e.player=at(-85);e.camera.position.copy(e.player);e.camera.updateMatrixWorld();
   Object.assign(e,{nextRoll:()=>1,wound:n=>hurt.push(n),closestEnemy:()=>next,enemyCenter:n=>n,sparkArc:noop});
   e.guard.gear.tier=1;e.guard.path=k;
   e.gameCast=()=>({wall:{p:center,d:85},hits:[{n:front,p:front,d:26},{n:next,p:next,d:31}]});
   fireGuard(400,300);
   assert.deepEqual(hurt,[front],k);assert.equal(next.frozen,undefined,k);
   assert.equal(events.filter(r=>r.key==='tip').length,1);
   onWall(events.find(r=>r.key==='trace').args[1])
 }
});
test('a capture orb cannot target a student or follow a pedestrian across the wall',()=>{
 const {e,events,cast,tick}=scene(section('orbteam','function cast(x,y)','function draw()'),'{cast,tick}');
 const person=at(-54),target={n:person,p:person.clone(),type:'person'};
 Object.assign(e,{held:()=>true,director:false,cooldown:0,shot:null,request:null,roll:null,count:5,selected:()=>null,
   Pack:{canGain:()=>true},next:()=>0,find:()=>({target}),forward:()=>V(0,0,-1),aqua:0x38e6bd,
   fx:[],selection:-1,flash:(kind,p)=>{const obj={...p,age:0,life:1};e.fx.push(obj);return obj},
   syncUI:noop,supplies:noop,Partners:{tick:noop},OrbWild:{tick:noop}});
 cast(400,300);assert.equal(e.shot,null);
 e.player=Object.assign(at(-68),{a:0});cast(400,300);assert.equal(e.shot,null);
 e.cool=0;person.copy(at(-59));target.p.copy(person);cast(400,300);assert.ok(e.shot);
 person.copy(at(-54));tick(.58);
 assert.equal(e.shot,null);assert.equal(e.roll,null);assert.equal(e.count,5);assert.equal(e.fx.length,0);
 assert.equal(events.filter(r=>r.key==='tip').length,1)
});
test('an authoritative school capture refusal clears the pending shake once without spending a ball',()=>{
 const {e,events,catchAt,receive}=scene([
   section('orbteam','function send(op,data,extra)','function flash('),
   section('orbteam','function catchAt(target,p)','function out(item,dst)')].join('\n'),'{catchAt,receive}');
 const messages=[];
 Object.assign(e,{request:null,rev:3,seq:4,count:7,roll:{t:1.4},syncUI:noop});
 e.Online.active=true;e.Online.send=m=>!!messages.push(m);
 catchAt(null,center);
 const sent=messages[0];
 assert.equal(sent.type,'miss');assert.deepEqual([sent.x,sent.y,sent.z],[center.x,center.y,center.z]);
 const reply={t:'orbs.result',op:'capture',seq:sent.seq,rev:sent.rev,result:'school'};
 receive({...reply,seq:4});assert.ok(e.request&&e.roll);
 receive(reply);assert.equal(e.request,null);assert.equal(e.roll,null);assert.equal(e.count,7);
 receive(reply);assert.deepEqual(events.map(r=>r.args[0]),[feedback])
});
test('autonomous turret, wild attacks and enemy damage stop silently, then resume after protection',()=>{
 const {e,events,clock,fleetTick,wander,defend,warnAt,tickHazards}=scene([
   section('fleet','function fleetTick(','function rigCamera('),
   section('orbwild','function wander(','function closest('),
   section('orbwild','function defend(','function tick(dt)'),
   section('enemy','function warnAt(','function windUp('),
   section('enemy','function tickHazards(','function clearPursuit(')].join('\n'),'{fleetTick,wander,defend,warnAt,tickHazards}');
 const own=at(-59),target=Object.assign(at(-55),{radius:1}),hits=[];
 Object.assign(e,{hazards:[],JinjiangBoats:{tick:noop},RigRide:{settle:noop,update:noop},monsters:[target],
   enemyCenter:n=>V(n.x,n.y+.7,n.z),closestEnemy:()=>target,wound:()=>hits.push('hit'),move:noop,
   playing:()=>false,sight:()=>true,blip:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),ang:()=>0,def:()=>[0,0,0,0,0,10,1]});
 e.guard.ready=[0,0,0,0];e.guard.level=2;
 const c=e.vehicle=Object.assign(own.clone(),{hull:82,hullMax:82,rig:true,shot:0,a:0,sp:0,support:2});
 fleetTick(.01);assert.deepEqual(hits,[]);assert.equal(events.length,1);onWall(events[0].args[1]);
 e.vehicle=null;
 const n=Object.assign(own.clone(),{id:3,kind:'moth',air:1,homeX:own.x,homeZ:own.z,tx:target.x,
   ty:target.y,tz:target.z,wind:.05,think:1,alert:1,target,cool:0,spawn:0,a:0});
 wander(n,target,.1);n.cool=0;n.think=1;defend(n,0,own,.1);assert.equal(n.target,null);
 warnAt(n,target.x,target.y,target.z,1,.1,2);assert.ok(e.hazards[0].dead);tickHazards(.2,own);
 assert.equal(e.hazards.length,0);
 clock.hour=14;warnAt(n,target.x,target.y,target.z,1,.1,2);assert.equal(e.hazards[0].dead,false);
 clock.hour=12;tickHazards(.2,own);assert.equal(e.hazards.length,0);
 assert.equal(events.length,1);assert.deepEqual(hits,[]);
 clock.hour=14;e.vehicle=c;c.shot=0;fleetTick(.01);assert.deepEqual(hits,['hit'])
});
test('online wildlife replies and splash proposals skip protected targets without player notices',()=>{
 const {e,clock,events,animate,proposal}=scene(
   section('gameplay/combat/wild-online','function animate(','function assistTarget('),'{animate,proposal}');
 const p=at(-59),c=at(-55),messages=[],n=Object.assign(p.clone(),{den:11,a:0,tx:c.x,tz:c.z,windTotal:.8});
 n.peer={...p,a:0,target:1,swing:3,due:4,stop:0};
 Object.assign(e,{activeWild:true,list:[Object.assign(c.clone(),{den:12,radius:.5})],
  enemyCenter:t=>t.clone(),sight:()=>true,exposed:()=>true,ang:()=>0,mix:(a,b,t)=>a+(b-a)*t,RaceWard:{radius:()=>8}});
 Object.assign(e.Online,{active:true,connected:true,me:{slot:1,hp:90},serverNow:8,send:m=>messages.push(m)});
 animate(n,c,.05);assert.equal(messages.length,0);assert.equal(proposal('shell',p,null),null);
 clock.hour=14;n.peer.swing=4;animate(n,c,.05);
 assert.equal(messages[0].t,'field.wildReply');assert.equal(proposal('shell',p,null).wild[0],12);
 assert.deepEqual(events,[])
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
