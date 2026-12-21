// Local simulation of animal rigs and street reactions. See zoo-views.mjs
// for actual world rendering, UI and on-foot tests.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
const root=new URL('../',import.meta.url);
const {read}=sourceReader(new URL('src/',root));
const part=name=>readFileSync(new URL('src/gameplay/city-life/'+name+'.js',root),'utf8');
const T=runInNewContext(readFileSync(new URL('vendor/three.min.js',root),'utf8')+';T',{AbortController,console});
const city=read('citylife.js'),core=read('core.js'),actors=read('actors.js');
function rig(){
 const items=[],record={add(m,c){items.push([c,...m.elements]);assert(m.elements.every(Number.isFinite))}};
 const player={x:0,y:0,z:0},camera={position:{...player}},clock={now:0};
 const groups=[],CDPlaces={frontages:new Map()};
 for(const id of [13101,13201,13202,13301])CDPlaces.frontages.set('a'+id,{lots:[{down:false}]});
 const source=[
   core.slice(core.indexOf('const $='),core.indexOf('const StreetStart=')),
   actors.slice(actors.indexOf('const localFrame='),actors.indexOf('const genders=')),
   city.slice(city.indexOf('function unit('),city.indexOf('let lastMonster')),
   `let sim=0;const MarketMoves={clock:()=>clock.now},GuixiGarden={P:(x,z)=>[x,z]},span=22;
    const sector=(i,j)=>i*16384+j,spotDistance=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
    const budget={tier:3},vehicle=null,currentAt=()=>({h:0}),floorAt=()=>0,obAt=()=>false,baseAt=()=>.02;
    const People={of:()=>0,detail:()=>0,art:{arm(){}}};`,
   part('pets-art'),
   part('pets').replace('return {reset,draw,lead,','return {yards,anchors,reset,draw,lead,'),
   'return {A:AnimalArt,S:StreetPets,M,trs,V,setSim:t=>sim=t}'
 ].join('\n');
 const api=Function('T','dyn','loose','player','camera','clock','groups','CDPlaces',source)(
   T,record,record,player,camera,clock,groups,CDPlaces);
 const draw=fn=>{items.length=0;fn();return items.slice()};
 return {...api,player,camera,groups,clock,draw,CDPlaces}
}
test('eight coats, articulated gait, blinking, approach reflex and draw distance',()=>{
 const {A,draw,player,camera}=rig(),shapes=new Set();
 player.x=8;
 for(let i=0;i<8;i++){
   const pose=(t,s=1)=>draw(()=>A.one(i,0,0,0,.5,t,s));
   const walk=pose(1);
   assert(walk.length>25&&walk.length<=70);
   assert.notDeepEqual(walk,pose(1.3));
   shapes.add(JSON.stringify(walk));
   const a=pose(2,0);player.x=1;
   assert.notDeepEqual(a,pose(2,0));player.x=8
 }
 assert.equal(shapes.size,8);
 camera.position.x=46;
 assert.equal(draw(()=>A.one(1,0,0,0,1,1,1)).length,0)
});
test('zoo rigs depend on room clock and intact exhibit, never local sim age',()=>{
 const {A,clock,camera,CDPlaces,draw,setSim}=rig();
 for(const [x,z,ids] of [[2836,-18724,[13101]],[3035,-18594,[13201,13202]],[2701,-18518,[13301]]]){
   const render=()=>draw(()=>A.zoo(camera.position));
   Object.assign(camera.position,{x,z});
   clock.now=1797786426.381;
   const same=render();assert(same.length>42&&same.length<330);
   setSim(218.2);assert.deepEqual(same,render());
   clock.now+=.23;assert.notDeepEqual(same,render());
   for(const id of ids)CDPlaces.frontages.get('a'+id).lots[0].down=true;
   assert.equal(render().length,0)
 }
});
test('four anchored walks, leash reach, capture and cleanup',()=>{
 const {S,clock,groups,player,camera,draw,M,trs}=rig();
 const ids=new Set();
 for(const site of S.anchors.filter(s=>s.petWalk)){
   Object.assign(camera.position,{x:site.x,z:site.z});
   Object.assign(player,{x:site.x,z:site.z});
   const n={y:0,phase:0,step:0,speed:1.29};
   groups[0]={...site,walk:true,people:[n]};
   const R=site.r-.77;
   for(let i=0;i<750;i++){
     const t=clock.now=i/50,a=t*1.29/R;
     n.a=Math.atan2(.78*Math.cos(a),-R*Math.sin(a));
     n.x=site.x+.78*Math.sin(a);n.z=site.z+R*Math.cos(a);n.step=t*6.5;
     S.tick(.02,player);
     const dog=n.hound,dist=Math.hypot(n.x-dog.x,n.z-dog.z);
     assert(dist>.42&&dist<1.65,dist);
     ids.add(dog.id);
     if(i%100===0){
       const frame=trs(M(),n.x,1,n.z,1,1,1,n.a);
       assert(draw(()=>S.lead(n,frame)).length>=25)
       assert(draw(()=>S.lead(n,frame,true)).length>=25)
     }
   }
   n.captured=true;S.tick(.02,player);assert.equal(n.hound,null);
   n.captured=false;S.tick(.02,player);assert.equal(n.hound.id,site.breed);
   n.streetDown=true;S.tick(.02,player);assert.equal(n.hound,null)
 }
 assert.equal(ids.size,4)
});
test('free companions react then unload offscreen without leaving a stale owner',()=>{
 const {S,player,setSim,clock}=rig();
 const make=()=>({id:5,x:0,y:0,z:0,X:0,Z:0,A:.1,a:.1,key:21,sit:1,speed:0,t:0});
 S.yards.push(make());player.x=.44;
 for(let i=0;i<32;i++){clock.now=i/60;S.tick(1/60,player)}
 assert(S.yards[0].X<-.52);
 player.x=80;setSim(1);S.tick(.03,player);assert.equal(S.yards.length,0);
 S.yards.push(make());S.reset();assert.equal(S.yards.length,0)
});
