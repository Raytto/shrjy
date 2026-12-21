// Isolate the production placement and dimensions on a level fixture. The
// WebView2 loopback separately checks the real city, controls and occupants.
import test from 'node:test';
import assert from 'node:assert/strict';
import {rig,source} from './rollover-rig.mjs';
import {orbBodies,motorOrb} from '../hosting/online/motor-orb.mjs';
function section(src,a,b){
 const i=src.indexOf('function '+a+'('),j=src.indexOf('function '+b+'(',i);
 assert(i>=0&&j>i,'source section '+a);return src.slice(i,j)
}
function aim(){
 const room=source('gameplay/items/placement'),orb=source('orbteam');
 const code=[
   'const {min,max,abs,cos,sin,hypot,atan2}=Math,player={x:0,y:0,z:0},parkedRigs=[],cars=[],crowd=[];',
   'const Online={active:true},self=()=>"driver",map={water:false,tall:false,wall:false};',
   'const CDTerrain={left:-17200,top:-30500,right:37800,bottom:20500,metro:()=>map.tube},CDRoads={inTube:()=>!!map.tube,support:()=>-4},obAt=()=>false;',
   'const scanRay=()=>({o:map.wall}),terrainDeck=(x,z,max=Infinity)=>map.tube?max<3?-4:3:map.tall?12:0,overWater=()=>map.water,bridgeTop=()=>false,isRiver=()=>false,region=()=>{};',
   'const V=(x,y,z)=>({x,y,z,sub(o){this.x-=o.x;this.y-=o.y;this.z-=o.z;return this},length(){return hypot(this.x,this.y,this.z)},normalize(){return this}});',
   source('online/motor-orb'),'const MotorNet={orbBody};',section(room,'rideFoot','sizeOf'),section(room,'emptySlot','placeSpot'),
   section(orb,'ground','personHit'),
   'return {map,player,cars,chance:orbChance,spot:(style,a)=>ground({group:"vehicle",style},{x:sin(a),z:-cos(a)})}'
 ].join('\n');
 return Function('drivingProfiles',code)(rig().profile)
}
function service(){
 let last,clock=0;
 const player={id:'driver',hp:100,x:0,y:0,z:0,data:{field:{orbs:{slots:[]}}}};
 const ctx={players:new Map([[player.id,player]]),send(){},clock:()=>clock};
 const settings={cars:new Map(),garage:()=>({}),ownerCar:()=>null,valid:(x,y,z)=>[x,y,z].every(Number.isFinite),
   add:(style,dst,opts)=>({style,...dst,...opts}),stats:x=>x,publish:c=>{last=c}};
 return (style,dst)=>{
   const owned=style===11||style===18||style===19,token={group:'vehicle',style,hp:100,fuel:100,owned};
   settings.cars.clear();player.data.field.orbs.slots=[token];
   const iface=motorOrb(ctx,{...settings,garage:()=>({[style]:{hp:100,fuel:100}})});
   assert(iface.orbRelease(player,token,dst,++clock),style+' at '+JSON.stringify(dst));return last
 }
}
test('placement and server clearance agree for every ground and private aircraft body at 24 headings',()=>{
 const sim=aim(),release=service();
 for(const [style] of orbBodies)for(let heading=0;heading<24;heading++){
   const a=heading*Math.PI/12,dst=sim.spot(style,a);assert(dst,'street placement '+style+' '+heading);
   const placed=release(style,dst);
   assert.equal(placed.style,style);
   assert.equal(placed.y,style===18?.64:style===19?.38:0);
   assert.equal(sim.chance({style,motorOwner:'driver'}),1)
 }
});
test('underground placement preserves the lower road instead of choosing a bridge seven metres overhead',()=>{
 const sim=aim();sim.player.y=-4;sim.map.tube=true;
 for(const [style] of orbBodies){
   if(style===18||style===19)assert.equal(sim.spot(style,0),null);
   else assert.equal(sim.spot(style,0)?.y,-4,String(style))
 }
});
test('street cars cannot be thrown through a wall, onto open water or across an inaccessible vertical level',()=>{
 const sim=aim();
 for(const [style] of orbBodies)for(const block of ['water','tall','wall']){
   sim.map[block]=true;assert.equal(sim.spot(style,0),null,block+' '+style);sim.map[block]=false
 }
 const initial=sim.spot(25,0);sim.cars.push({...initial,type:'car'});
 const next=sim.spot(25,0);
 if(next)assert(Math.hypot(next.x-initial.x,next.z-initial.z)>2.7)
});
