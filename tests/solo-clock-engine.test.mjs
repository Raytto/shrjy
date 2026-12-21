// CPU only. Use the shipped local profile, sun, clock displays and school
// checks together. A tiny parcel and inert light uniforms replace the city
// meshes and WebGL. See solo-clock-play.mjs for the rendered interaction.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';

const source=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
function section(name,from,until){
 const js=source(name),start=js.indexOf(from),end=js.indexOf(until,start+1);
 assert(start>=0&&end>start,name+' section '+from);
 return js.slice(start,end)
}
const engine=new Script([
 section('weather','const skyTime=','const lampSurface='),
 section('weather','function setHour(','function paintLampAtlas('),
 section('weather','function daylight(','const streetBloom='),
 section('view','function minute(','function fillID('),
 section('online/phone','const phoneTime=','function deviceBar('),
 source('online/solo'),
 'const Online={get active(){return !!me},get arena(){return inArena},get solo(){return soloUser()},get hour(){return roomHour}};',
 source('schoolSafety'),source('gameplay/combat/school-guard'),
 section('challenge','function civilianStreet(','function acceptChallenge('),
 section('panels','const streetWindows=','let sheetUnlocked='),
 section('run','function simulate(','function display('),
 '({C:SoloClock,S:SchoolSafety,G:SchoolGuard,sky:skyTime,setHour,inGameTime,phoneTime,daylight,simulate,liveOverlay,Online})'
].join('\n'),{filename:'solo-clock-engine.js'});

const noop=()=>{};
const vector=()=>({set(x,y,z){Object.assign(this,{x,y,z});return this},normalize(){return this}});
function setup(){
 const hud={},lot={key:'a6901',x:1,z:2},prop={k:'v0.0',uid:3},jobs=[],hints=[];
 const school={avenue:69,x:0,z:0,c:1,t:0,rx:10,rz:10,hit:[],plots:[{lots:[lot]}],
   base:{cityProps:[prop]},school:{ink:true,border:[[-10,-10],[-10,10],[10,10],[10,-10]]}};
 const e={
   sim:71.25,now:80,cool:.3,me:null,inArena:false,roomHour:12,gate:'phone',paused:true,hudPause:false,
   player:{x:0,z:0},guard:{setting:{},hp:100,phase:'ready',nextIn:21.75,time:10,teaChips:350,clip:6},
   Mahjong:{money:g=>g.teaChips},director:null,viewer:null,raceDriving:()=>false,Subway:{active:()=>false},
   CDPlaces:{sites:[school]},RubbleNet:{schoolRevision:0,remote:false,schoolDamage:fn=>jobs.some(fn)},
   performance:{now:()=>10000},tip:text=>hints.push(text),
   $:id=>{assert.equal(id,'cityTime');return hud},StreetStart:{ready:true},
   shadowDirty:false,reflectDirty:false,BasinRain:{update:noop},AvenueLights:{tick:noop},
   sunlight:vector(),sunHand:{position:vector(),color:{setRGB:noop}},solarFill:{},
   uniforms:{solar:{value:vector()},cycle:{value:vector()},dialTime:{}},paintLampAtlas:noop,skylineDusk:noop,
   TAU:2*Math.PI,cos:Math.cos,sin:Math.sin,abs:Math.abs,min:Math.min,round:Math.round,floor:Math.floor,
   clamp:n=>Math.max(0,Math.min(1,n)),draws:0
 };
 const api=engine.runInNewContext(e);
 e.display=()=>{e.draws++;api.daylight()};
 const user=api.Online.solo;
 user.workTarget={task:'courier',start:7642,stage:'2 / 2',fee:180};
 user.book.push(['job',120]);
 const progress=()=>JSON.stringify([e.now,e.sim,e.cool,e.gate,e.paused,e.hudPause,e.guard,user.cash,user.book,user.workTarget]);
 return {...api,e,lot,prop,jobs,hints,hud,progress}
}
const label=m=>[Math.floor(m/60),m%60].map(n=>String(n).padStart(2,'0')).join(':');
const inSession=m=>m>=690&&m<840;

for(const frozen of [false,true])test('all 1,440 destinations agree with the phone, HUD and protection, frozen='+frozen,()=>{
 const {e,C,S,G,sky,setHour,inGameTime,phoneTime,hud,lot,progress}=setup();
 setHour(1439/60,frozen);const before=progress();
 for(let t=0;t<1440;t++){
   const expected=label(t);
   assert.equal(C.advance(t),true,expected);
   assert.equal(C.minute(),t,expected);
   assert(Math.abs(inGameTime()*60-t)<1e-8,expected+' exact landing');
   assert.equal(phoneTime(),expected);assert.equal(hud.textContent.slice(-5),expected);
   assert.equal(sky.frozen,frozen);assert.equal(sky.offset,e.sim);
   assert.equal(S.active(),inSession(t),expected+' event');
   assert.equal(G.target(lot),inSession(t),expected+' protection')
 }
 assert.equal(e.draws,1440);assert.equal(progress(),before)
});

test('reject invalid values without coercion and keep the fractional minute on repeat confirmation',()=>{
 const {e,C,S,sky,setHour,progress}=setup();
 setHour(11.51,false);assert(S.tick());assert.equal(C.minute(),690);
 e.reflectDirty=e.shadowDirty=false;
 let dismissed=0;S.onClose(()=>dismissed++);
 const before=progress(),dial={...sky};
 for(const bad of [undefined,null,false,true,'690',[],[690],NaN,Infinity,-Infinity,-1,1.5,1440,1n,Symbol(),
   {valueOf(){throw Error('Unexpected coercion')}}])assert.equal(C.advance(bad),false);
 assert(C.advance(690));assert(C.advance(690));
 assert.deepEqual({...sky},dial);assert.equal(progress(),before);assert(S.active());
 assert.equal(e.draws,0);assert.equal(dismissed,0);assert(!e.reflectDirty&&!e.shadowDirty)
});

test('only a live solo profile can advance the clock, including during a mode transition',()=>{
 for(const patch of [{guard:null},{guard:{hp:100}},{gate:'home'},{me:{hp:100}},{inArena:true}]){
   const {e,C,sky,setHour}=setup();setHour(18,true);const before={...sky};
   assert(C.available());Object.assign(e,patch);
   assert(!C.available());assert.equal(C.advance(0),false);assert.deepEqual({...sky},before);assert.equal(e.draws,0)
 }
 for(const patch of [{awaitStart:true},{ended:'lost'},{hp:0}]){
   const {e,C}=setup();Object.assign(e.guard,patch);
   assert(!C.available());assert(!C.advance(690));assert.equal(e.draws,0)
 }
 const {e,C,S,sky,phoneTime}=setup();
 e.me={hp:100};e.roomHour=11.5;S.online(false);
 const before={...sky};assert(!S.tick());assert.equal(phoneTime(),'11:30');
 assert(!C.advance(840));assert(!S.active());S.online(true);assert(S.tick());
 assert(!C.advance(0));assert(S.active());assert.deepEqual({...sky},before);assert.equal(e.draws,0)
});

test('phone time edits preserve a real pause, challenge countdown, cooldown, wallet and order',()=>{
 const {e,C,S,sky,setHour,progress,simulate,liveOverlay}=setup();
 setHour(10);assert(liveOverlay());
 e.guard.phase='swarm';assert(!liveOverlay());
 const before=progress();
 simulate(4);assert.equal(C.minute(),600);assert(C.advance(690));simulate(12);
 assert.equal(C.minute(),690);assert(S.active());assert.equal(progress(),before);
 e.gate='pause';simulate(12);assert.equal(C.minute(),690);
 e.paused=false;e.hudPause=true;e.gate='';simulate(12);assert.equal(C.minute(),690);
 e.hudPause=false;e.sim+=.25;assert.equal(C.minute(),691);
 setHour(13,true);assert(C.advance(839));e.sim+=360;
 assert.equal(C.minute(),839);assert(sky.frozen&&S.tick());
 assert(C.advance(840));assert(sky.frozen&&!S.active())
});

test('the 11:30 bell enables protection immediately, 14:00 clears it once even before rendering is ready',()=>{
 const {e,C,S,G,lot,hints,setHour}=setup();
 e.StreetStart.ready=false;setHour(11);assert(C.advance(689));
 const a={x:-20,z:0},b={x:20,z:0};
 assert(!G.banned(e.player));assert(!G.crossing(a,b));assert(!G.target(lot));
 assert(C.advance(690));assert(G.banned(e.player));assert(G.crossing(a,b));assert(G.target(lot));
 assert(!G.banned(a));assert.deepEqual(hints,['神秘力量正在保护学生']);
 let closed=0;S.onClose(()=>closed++);
 assert(C.advance(839));assert.equal(closed,0);assert(G.crossing(a,b));
 assert(C.advance(840));assert.equal(closed,1);assert(!G.banned(e.player));assert(!G.crossing(a,b));
 assert(!S.tick());assert.equal(closed,1);assert.equal(e.draws,0)
});

test('an earlier target starts a new day even within the same event window, but a matching minute never does',()=>{
 const {C,S,sky,setHour}=setup();
 setHour(13,true);assert(S.tick());
 let closed=0;S.onClose(()=>closed++);
 assert(C.advance(780));assert(C.advance(781));assert.equal(closed,0);
 assert(C.advance(690));assert.equal(closed,1);assert(S.active());assert(sky.frozen);
 S.onClose(()=>closed++);assert(C.advance(690));assert.equal(closed,1);
 assert(C.advance(0));assert.equal(closed,2);assert(!S.active())
});

test('unrepaired damage blocks successive days and repair never reopens a cancelled day',()=>{
 for(const kind of ['lot','prop','retained']){
   const {e,C,S,G,setHour,lot,prop,jobs}=setup();
   setHour(20,true);
   if(kind==='lot')lot.ruptures=[{r:.3}];
   if(kind==='prop')prop.dead=true;
   if(kind==='retained')jobs.push({k:lot.key,lot:{score:1}});
   assert(C.advance(690));assert(!S.tick(),kind);
   assert(C.advance(830));assert(C.advance(690));assert(!S.active(),kind+' still damaged');
   lot.ruptures=[];prop.dead=false;jobs.length=0;e.RubbleNet.schoolRevision++;
   assert(C.advance(690));assert(!S.tick());assert(C.advance(768));assert(!G.target(lot));
   setHour(9,true);assert(!S.tick());assert(C.advance(790));assert(!S.active(),'preset is not a new day');
   assert(C.advance(690));assert(S.tick()&&G.target(lot),kind+' repaired for tomorrow')
 }
});

test('natural progress from every earlier minute agrees with both bells and midnight at microsecond precision',()=>{
 const {e,C,S,phoneTime,setHour}=setup();
 // In particular, 11:19 to 11:30 and 11:34 to 14:00 used to leave
 // protection one frame behind the HUD. 23:50 used to miss midnight.
 for(const end of [690,840,1440])for(let start=0;start<end;start++){
   setHour(0);assert(C.advance(start));
   const edge=e.sim+(end-start)/4,path=label(start)+' to '+label(end%1440);
   for(const [at,expected] of [[edge-1e-6,end-1],[edge,end%1440]]){
     e.sim=at;
     assert.equal(C.minute(),expected,path+' clock');assert.equal(phoneTime(),label(expected),path+' phone');
     assert.equal(S.tick(),inSession(expected),path+' event')
   }
 }
});

test('a repaired campus reopens after natural midnight even on an immediate second fast-forward',()=>{
 const {e,C,S,prop,setHour}=setup();
 setHour(11.5);prop.dead=true;assert(!S.tick());prop.dead=false;
 assert(C.advance(1428));e.sim+=3;
 assert.equal(C.minute(),0);assert(!S.tick());
 assert(C.advance(690));assert(S.active(),'a cancelled day survived midnight')
});
