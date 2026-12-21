import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const motion=read('motion').match(/const SwimMotion=[\s\S]*?\n\}\)\(\);/)[0];
const poses=read('actors').match(/function swimPose[\s\S]*?(?=function personMesh)/)[0];
const controls=new Set();
const api=runInNewContext(
  read('core').match(/const \{sin,[\s\S]*?(?=let seed=)/)[0]+motion+poses+
  '\n;({SwimMotion,swimPose,swimArm})',
  {isDown:(...keys)=>keys.some(k=>controls.has(k)),sim:1.25,currentAt:()=>({h:-.9})});
const {stroke,buoyancy}=api.SwimMotion;
const body=()=>({x:0,y:-1.69,z:0,vy:0,depth:null});
function advance(o,hz,seconds,keys,bed=-6.5,surface=-1.69){
 controls.clear();for(const k of keys)controls.add(k);
 for(let i=0;i<Math.round(seconds*hz);i++){
   const low=buoyancy(o,bed,surface,1/hz);
   o.y+=o.vy/hz;
   if(o.y<=low){o.y=low;o.vy=0}
   assert(Number.isFinite(o.y+o.vy)&&o.y>=bed);
 }
}
test('a short dive has enough travel to get the lens below water at every simulation rate',()=>{
 for(const hz of [30,40,60,90,120]){
   const o=body();
   advance(o,hz,.22,['KeyC']);
   assert(o.y< -2.21,'dive '+hz+' Hz '+o.y);
   advance(o,hz,1,[]);const hold=o.y;
   advance(o,hz,3,[]);
   assert(Math.abs(o.y-hold)<.002,'hover');
   advance(o,hz,4,['KeyC']);
   assert(o.y>=-6.5&&Math.abs(o.y+6.445)<.01,'bed');
   advance(o,hz,2.2,['Space']);advance(o,hz,1,[]);
   assert.equal(o.depth,null);assert(Math.abs(o.y+1.69)<.003,'surface');
 }
});
test('a shallow bottom limits dive demand and a moving tide does not drag a paused swimmer',()=>{
 const o=body();
 advance(o,60,4,['KeyC'],-2.11);
 assert(Math.abs(o.y+2.055)<.004);
 advance(o,60,2,[],-5.33,-1.36);
 assert(Math.abs(o.y+2.055)<.004);
 advance(o,60,1,['Space'],-5.33,-1.36);
 assert.equal(o.depth,null);
 advance(o,60,1,[],-5.33,-1.14);
 assert(Math.abs(o.y+1.14)<.004)
});
test('quick repeated rises never start flight or carry a double-jump onto shore',()=>{
 const jump=read('motion').match(/function jump\(\)\{[\s\S]*?\n\}/)[0];
 const player={...body(),swim:true,fly:false,ground:false,y:-4.1,depth:-4.1};
 const world={player,vehicle:null,paused:false,Takeover:{active:()=>false},Online:{},guard:null,
   currentAt:()=>({h:-.9}),now:7,lastJump:6.9,min:Math.min,grace:0};
 const press=runInNewContext(jump+';jump',world);
 for(let i=0;i<7;i++){
   world.now+=.1;press();advance(player,60,.1,[]);
   assert.equal(player.fly,false);
   assert.equal(world.lastJump,-10)
 }
 assert(player.y>-4&&player.y< -1.69);
 advance(player,60,1.7,['Space']);
 player.swim=false;world.now+=.08;press();
 assert.equal(player.fly,false);assert.equal(world.lastJump,world.now)
});
test('stroke and glide distinguish pace, backstroke and underwater movement',()=>{
 function trial(fast,dip=false,direction=1){
   const o=body();if(dip)o.y-=2;let sum=0;
   for(let i=0;i<600;i++)sum+=stroke(o,-.9,direction,0,fast,1/60);
   assert(o.swimDrive>.995);
   const first=o.swimPhase;
   for(let i=0;i<80;i++)stroke(o,-.9,0,0,false,1/60);
   assert(o.swimDrive<.01&&o.swimPhase!==first);
   return sum/600
 }
 const normal=trial(false),sprint=trial(true);
 assert(sprint>normal&&normal>trial(false,true)&&trial(false,false,-1)<normal);
 assert(normal>3.95&&normal<4.6&&sprint>5.3&&sprint<6)
});
test('the controller identifies boats, not cars, across live language switches',()=>{
 const world={document:{createElement:()=>({}),body:{append(){}}},window:{parkLanguage:{en:false}},
   Online:{},padActive:true,shootout:null,nearCar:null,race:null,vehicle:{support:1,rig:true,jinjiang:'speed'}};
 const hud=runInNewContext(read('padhud')+';PadHud',world);
 const help=()=>hud.format('promptBar','W / ↑ 加速');
 for(const jinjiang of ['speed','kayak','yacht']){
   world.vehicle.jinjiang=jinjiang;
   for(const en of [false,true,false]){
     world.window.parkLanguage.en=en;
     const guide=help();
     assert.match(guide,en?/\[Y\] Disembark/:/\[Y\] 下船/);
     if(jinjiang==='kayak')assert.match(guide,en?/Paddle/:/前划/);
     assert.equal(hud.format('centerTip',guide),guide)
   }
 }
 world.vehicle={};
 assert.match(help(),/手刹.*下车/)
});
test('sculling and crawl keep the head at the surface and use opposing shoulders',()=>{
 for(const remote of [false,true])for(const speed of [0,.28,.5,.85,1]){
   for(let i=0;i<=90;i++){
     const o={...body(),speed:speed*4.25,swimDrive:speed,swimPhase:i*Math.PI/45,swimDip:0};
     const p=api.swimPose(o,!remote);
     const eye=p.hip+.695*Math.cos(p.angle);
     assert(eye>.90&&eye<.965);
     const a=api.swimArm(p,-1),b=api.swimArm(p,1);
     assert(a.spread<0&&b.spread>0);
     for(const arm of [a,b])assert(Number.isFinite(arm.arm+arm.spread+arm.elbow)&&arm.elbow<=0)
   }
 }
});
