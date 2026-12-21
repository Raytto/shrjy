// Real landing and chart code, deterministic fixtures for situations difficult
// to reproduce on a live shore. tests/jinjiang-boats.mjs covers the real world.
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

function code(file,from,to){
 const text=readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
 const start=text.indexOf(from),end=text.indexOf(to,start+1);
 assert.ok(start>=0&&end>start);
 return text.slice(start,end)
}
const choose=Function('scene',`
 const {abs,cos,sin,hypot,PI}=Math;
 const {Online,CityLife,crowd,cars,parkedRigs,obAt,overWater}=scene;
 const CDTerrain={left:-50,right:50,top:-50,bottom:50};
 const body=o=>o.def,surface={wet:false};
 function support(x,z){surface.wet=overWater(x,z);return surface.wet?-.9:0}
 ${code('vehicles/dispatch/boarding.js','function nearby(c,prefer,wet)','function leave(c,broken)')}
 return nearby;
`);
function landing(){
 const boat={x:4,z:0,a:Math.PI/2,shore:{x:0,y:0,z:0},berth:{u:-1,v:0},support:1,jinjiang:'kayak'};
 const scene={Online:{connected:true,peers:new Map()},CityLife:{},crowd:[],cars:[],parkedRigs:[boat],obAt:()=>false,overWater:x=>x>.76};
 return {boat,scene,dock:()=>choose(scene)(boat,-.9,true)}
}
test('Exit steers around people, occupied seats, moving vendors and remote players on the bank',()=>{
 const {dock,scene}=landing(),p={x:0,y:0,z:0,hp:80};
 assert.deepEqual(dock(),[0,0,0,false]);
 scene.crowd.push({...p,seated:true});
 assert.deepEqual(dock(),[0,0,1.44,false]);
 scene.Online.peers.set(17,{...p,z:1.48});
 assert.deepEqual(dock(),[0,0,-1.44,false]);
 scene.CityLife.occupiedAt=(x,y,z,r)=>Math.abs(z+1.44)<r;
 assert.deepEqual(dock(),[0,0,2.88,false]);
 scene.crowd[0].dead=true;
 assert.deepEqual(dock(),[0,0,0,false])
});
test('A car or rig blocks its full width and length, accounting for rotation and vertical separation',()=>{
 const {dock,scene}=landing();
 const van={x:0,y:0,z:-.5,a:0,def:{w:2,d:4,h:2.2}};
 scene.cars.push(van);
 assert.deepEqual(dock(),[0,0,2.88,false]);
 van.a=Math.PI/2;
 assert.deepEqual(dock(),[0,0,1.44,false]);
 scene.parkedRigs.push({...van,z:1.8});
 assert.deepEqual(dock(),[0,0,-2.88,false]);
 van.y=3.5;
 assert.deepEqual(dock(),[0,0,0,false])
});
test('A crowded embankment uses a free swim exit, never an obstructed landing',()=>{
 const {dock,scene}=landing();
 scene.obAt=x=>x<1;
 const result=dock();
 assert.ok(result[3]&&result[0]>=1);
 scene.obAt=()=>true;
 assert.equal(dock(),null)
});

test('The chart marks known berths, hides unverified candidates and follows moored hulls',()=>{
 const entries=[],texts=[];
 const g=new Proxy({translate(x,z){entries.push([x,z])},fillText(name){texts.push(name)}},
   {get:(o,k)=>o[k]??(()=>{})});
 const {chart,list,active,cool}=Function(`
   const {abs,PI,atan2}=Math,TAU=PI*2,Online={arena:false},race=false,vehicle=null,sim=55;
   const window={parkLanguage:{en:false}},SouthLakes={regions:[]};
   const chartBerths=[],active=new Map(),cool=new Map(),berths=[];
   ${code('gameplay/jinjiang-boats.js','function landing(','function plan()')}
   ${code('gameplay/jinjiang-boats.js','function chart(','function water(')}
   lakeside();landing(-44,15317,-1,0,'kayak','兴隆湖');
   return {chart,list:chartBerths,active,cool}
 `)();
 const near=zoom=>chart(g,-17,15319,zoom,235,235,true);
 near(.38);assert.deepEqual(entries,[]);
 near(.75);assert.equal(entries.length,2);assert.deepEqual(texts,[]);
 for(const [x,z] of entries)assert.ok(Math.hypot(x+17,z-15319)*.56>30);
 entries.length=0;
 const [, ,kayak,speed]=list;
 active.set(kayak,{x:-26,z:15263,hull:68});
 cool.set(speed,110);
 near(1.5);
 assert.deepEqual(entries,[[-26,15263]]);assert.deepEqual(texts,['皮划艇']);
 entries.length=0;texts.length=0;
 chart(g,567,-1494,1.5,180,180,true);
 assert.deepEqual(texts,['皮划艇','快艇']);
 for(const [x,z] of entries)assert.ok(Math.hypot(x-567,z+1494)*.56>48)
});
