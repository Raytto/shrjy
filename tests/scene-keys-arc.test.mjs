import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';

// Exercise the desktop keydown and both keyup listeners, the scene router
// and the real ball integrator without creating a canvas or a map.
const {read}=sourceReader(new URL('../src/',import.meta.url));
const core=read('core.js'),court=read('court.js');
function part(src,a,b){
 const i=src.indexOf(a),j=src.indexOf(b,i+1);
 assert(i>=0&&j>i,a);
 return src.slice(i,j)
}
const code=[part(core,'const {sin,','let seed='),
 part(court,'const hoopRadius=','function pitchDesign'),
 part(court,'function liveHoop','function drawCourtArc'),
 part(court,'function judgeThrow','function drawBalls'),
 read('sceneKeys.js'),readFileSync(new URL('../src/input/keyboard.js',import.meta.url),'utf8'),'({SceneKeys,courtTick})'].join('\n');

function courtKeys(extra=false){
 const hoops=[-1,1].map(s=>({s,pole:{},x:12.407*s,y:3.05,z:0,back:12.797*s}));
 const court={x:0,z:0,axisX:1,axisZ:0,high:0,hoops};
 const no=()=>false,events={};
 const env={
   player:{x:-.9,y:.012,z:0,a:Math.PI/2},guard:{hp:100},courts:[court],shootout:null,
   window:{parkLanguage:{en:false}},frame:0,race:null,vehicle:null,gate:'',Online:{active:false},
   freeCursor:false,director:false,viewer:false,paused:false,hudPause:false,touchUI:false,padActive:false,
   cursorPanel:false,locked:false,requesting:false,denied:false,pressed:new Set(),
   viewChanged:false,handFire:false,fireKey:false,cool:0,groundAt:()=>0,bootSound:no,sfx:no,toast:no,
   V:(x,y,z)=>({x,y,z}),ring:no,award:no,closestActors:no,boardingTarget:no,boardingVerb:no,nearestStop:no,
   Subway:{active:no,near:no},ChengduHomes:{prompt:no},Takeover:{active:no},CampusCS:{active:no,sceneKeys:no},
   Tennis:{near:no,open:no},RiverSport:{near:no,active:no,serve:no,tick:no},nearPitchBall:no,
   RouteCup:{near:no},GrandPrix:{near:no},Angling:{stones:{sceneKeys:no},up:no},
   StreetPlay:{active:no,nativeAction:no,sceneKeys:no,up:no},StreetKick:{near:no},
   MotorNet:{sceneKeys:no},BottleFlip:{sceneKeys:no},
   Saturday:{sceneKeys(add){if(extra)add('other',1,()=>assert.fail('wrong prompt'),1,null,'Other')}},
   addEventListener(type,fn){(events[type]??=[]).push(fn)}
 };
 const {SceneKeys,courtTick}=runInNewContext(code,env);
 function draw(){
   env.frame++;
   const key='Key'+SceneKeys.label('main','E');
   SceneKeys.painted();
   return key
 }
 function emit(type,code,repeat=false){
   const e={code,repeat,preventDefault(){this.consumed=true}};
   for(const fn of events[type])fn(e);
   if(type==='keydown')assert(e.consumed,code)
 }
 function wait(t){
   while(t>1e-7){const dt=Math.min(t,1/60);courtTick(dt);t-=dt}
 }
 return {env,draw,wait,down:(k,r)=>emit('keydown',k,r),up:k=>emit('keyup',k)}
}

test('after the fifth throw a painted new round charges on the first press',()=>{
 const {env,draw,wait,down,up}=courtKeys();
 const key=draw();assert.equal(key,'KeyE');
 down(key);up(key);
 const first=env.shootout;
 assert(first&&!first.hold&&!first.b&&!first.tries);
 for(let i=1;i<=5;i++){
   down(draw());wait(.63);assert(first.hold);up(key);
   assert.equal(first.tries,i);assert(first.b);wait(4)
 }
 assert.equal(env.shootout,null);
 // The previous frame still said Shoot. A stale press cannot start a round.
 down(key);up(key);assert.equal(env.shootout,null);
 down(draw());
 const next=env.shootout,source=next?.hold;
 assert(next!==first&&source);
 wait(.63);assert.equal(next.hold,source);assert(Math.abs(next.clock-.63)<1e-6);
 assert(!next.tries&&!next.b);
 up(key);assert(next.b&&!next.hold);assert.equal(next.tries,1)
});

test('a press keeps its original release when opening a round promotes F to E',()=>{
 const {env,draw,wait,down,up}=courtKeys(true);
 const key=draw();assert.equal(key,'KeyF');down(key);
 const q=env.shootout,source=q?.hold;assert(source);
 const promoted=draw();assert.equal(promoted,'KeyE');
 wait(.33);down(key,true);up(promoted);wait(.30);
 assert.equal(q.hold,source);assert(Math.abs(q.clock-.63)<1e-6);
 assert(!q.b&&!q.tries);
 up(key);assert.equal(q.tries,1);assert(q.b&&!q.hold);
 wait(4);down(draw());assert(q.hold&&q.hold!==source);
 wait(.63);up(key);assert(q.hold);up(promoted);assert.equal(q.tries,2);assert(q.b&&!q.hold)
});
