import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const T=runInNewContext(read('vendor/three.min.js')+';T',{AbortController,TextDecoder,TextEncoder,URL,Blob,performance,URLSearchParams,setTimeout,clearTimeout});
const source=read('src/core.js').split('const StreetStart')[0]+read('src/bottleflip.js')
 .replace('/* @include gameplay/bottle-physics.js */',()=>read('src/gameplay/bottle-physics.js'))
 .replace('/* @include gameplay/bottle-sites.js */',()=>read('src/gameplay/bottle-sites.js'))
 .replace('return {tick,draw,eye,pad,open,reset', 'return {set:s=>game=s,pose,grip,releasePose,S:FlipSites,F:FlipPhysics,tick,draw,eye,pad,open,reset');
const env={T,FlipSound:{cheer(){}},addEventListener(){},document:{addEventListener(){}},player:{x:-5,y:0,z:31,a:0},
 CityLife:{inspect:()=>({groups:[]})},gate:'bottle',sim:0,viewChanged:false,
 followSpace:(p,d,r)=>r,floorAt:()=>0,overWater:()=>false,obAt:()=>null};
const {set,pose,S,F,eye}=runInNewContext(source+';BottleFlip',env);
function flight(w,h,kind,power,fill,distance,fps=60){
 const lane=S.lane({base:0}),{x,z,co,si}=lane;
 lane.distance=distance;
 const s={lane,kind,fill,power,phase:'charge',t:1,camX:-.135,camY:.542,reveal:0,body:null};
 set(s);
 const camera=new T.PerspectiveCamera(62,w/h,.065,3250);
 Object.assign(env,{camera,W:w,H:h});
 eye(.8);
 const project=(x1,y1,z1=0)=>new T.Vector3(x+co*x1+si*z1,lane.base+y1,z-si*x1+co*z1).project(camera);
 const hand=pose(s),gripped=project(hand.x,hand.y,hand.z);
 s.from=hand;s.phase='launch';
 for(s.t=0;s.t<.132;s.t+=1/fps)eye(1/fps);
 s.phase='flight';s.t=0;
 const b=s.body=F.launch(kind,fill,power);
 const bounds={left:1,right:0,top:1,bottom:0,minDepth:1,maxDepth:-1};
 const vec=new T.Vector3();
 let release,apex,landing;
 while(!b.settled&&b.t<=4){
  eye(1/fps);
  const screen=project(b.x,b.y);
  if(!release)release=screen;
  if(!b.hit&&(!apex||screen.y>apex.y))apex=screen;
  if(!landing&&b.hit)landing=screen;
  for(const [u,v] of F.types[kind].hull){
   const dx=b.x+u*Math.cos(b.a)+(v-b.com)*Math.sin(b.a),dy=b.y-u*Math.sin(b.a)+(v-b.com)*Math.cos(b.a);
   const pt=vec.set(x+co*dx,lane.base+dy,z-si*dx).project(camera),X=.5+pt.x*.5,Y=.5-pt.y*.5;
   bounds.left=Math.min(bounds.left,X);bounds.right=Math.max(bounds.right,X);
   bounds.top=Math.min(bounds.top,Y);bounds.bottom=Math.max(bounds.bottom,Y);
   bounds.minDepth=Math.min(bounds.minDepth,pt.z);bounds.maxDepth=Math.max(bounds.maxDepth,pt.z);
  }
  F.advance(b,1/fps)
 }
 return {bounds,gripped,release,apex,landing};
}
test('throw faces player heading even for an off-axis pickup and a table at arm’s length',()=>{
 const {player}=env;
 for(let i=0;i<32;i++){
  player.a=i*Math.PI/16;
  const sin=Math.sin(player.a),cos=Math.cos(player.a);
  const front={x:player.x+sin*1.42,z:player.z-cos*1.42,base:.72};
  for(const p of [front,{...front,x:player.x-1,z:player.z+.7,base:0}]){
   const q=S.lane(p);
   assert.ok(q);
   assert.ok(Math.abs(q.co-sin)+Math.abs(q.si-cos)<1e-8);
   assert.ok(Math.abs(Math.cos(q.rot)-q.co)+Math.abs(Math.sin(q.rot)-q.si)<1e-8);
   assert.ok(q.rot-q.view.rot>.3&&q.rot-q.view.rot<.91);
   if(p===front){
    for(let i=0;i<=6;i++){
     const u=i*.22-.48;
     assert.ok(Math.hypot(q.x+q.co*u-p.x,q.z-q.si*u-p.z)>.709)
    }
   }
  }
 }
 player.a=0;
 env.obAt=(x,y,z)=>z<player.z-.5;
 const turn=S.lane({base:0});
 assert.ok(turn?.turn&&turn.a!==player.a,'a blocked picnic table turns toward clear ground');
 for(let i=0;i<=6;i++)assert.ok(turn.z-turn.si*(i*.22-.48)>=player.z-.5);
 env.obAt=(x,y,z)=>z<player.z-.12||Math.abs(x-player.x)>.24;
 const back=S.lane({base:0});
 assert.ok(back?.turn&&Math.cos(back.a)<-.999,'a narrow clear space behind allows a half turn');
 env.obAt=()=>true;
 assert.equal(S.lane({base:0}),null,'never throw through a wall');
 env.obAt=(x,y,z,r)=>z<player.z-1.2+r&&Math.abs(x-player.x)<.635+r;
 const empty=S.lane({base:0,kind:'empty'});
 assert.ok(empty&&Math.abs(empty.x-player.x)>.83,'vending machine remains clear when borrowing an empty bottle');
 assert.equal(empty.co,0);assert.equal(empty.si,1);
 env.obAt=()=>null;
 env.followSpace=(v,d,r)=>Math.abs(d.x)>.7?.7:r;
 const q=S.lane({base:0});
 assert.ok(q.rot-q.view.rot>.8,'side wall changes camera angle only');
 assert.equal(q.co,0);assert.equal(q.si,1);
 env.followSpace=(v,d,r)=>r
});
test('draw back and flick forward, no position or angle jump at the release frame',()=>{
 for(const kind of Object.keys(F.types))for(let fill=0;fill<=4;fill++)for(const power of [0,.24,.46,.88,1]){
  const s={kind,fill,power,lane:S.lane({base:0}),phase:'charge'};
  s.from=pose(s);s.phase='launch';
  let previous=s.from;
  for(let i=1;i<=15;i++){
   s.t=.132*i/15;
   const next=pose(s);
   assert.ok(next.x>previous.x&&next.y>previous.y);
   previous=next
  }
  assert.ok(previous.x-s.from.x>.125);
  s.body=F.launch(kind,fill,power);
  const free=pose(s);
  for(const k of ['x','y','z','a'])assert.ok(Math.abs(previous[k]-free[k])<1e-8,k+' at release');
  const {a,x}=s.body;
  F.advance(s.body,.045);
  assert.ok(s.body.a>a&&s.body.x>x)
 }
});
test('Three.js camera follows a visible diagonal throw, rise, fall and landing',()=>{
 const {gripped,release,apex,landing}=flight(844,390,'cola',.46,4,1.48);
 assert.ok(gripped.x<release.x&&release.x<apex.x&&apex.x<landing.x);
 assert.ok(landing.x-release.x>.13&&landing.z>release.z);
 assert.ok(apex.y>release.y+.1&&apex.y>landing.y+.3);
 for(const [w,h] of [[1280,720],[844,390],[568,320],[1024,768]])for(const kind of Object.keys(F.types)){
  for(const fill of [0,1,4])for(const power of [0,.15,.37,.46,.5,.8,1])for(const distance of [.895,1.48])for(const fps of [24,60]){
   const {bounds:b}=flight(w,h,kind,power,fill,distance,fps);
   assert.ok(b.left>.02&&b.right<.98&&b.top>.025&&b.bottom<.8&&b.minDepth>0&&b.maxDepth<1,
    JSON.stringify({w,h,kind,fill,power,distance,fps,b}))
  }
 }
});
