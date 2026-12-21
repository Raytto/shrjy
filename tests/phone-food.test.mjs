// The web fixture checks actual geometry, menu selection, and taxi quotes.
// These small isolated checks cover market turnover and off-screen hazards.
import {strict as assert} from 'node:assert';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {foodMenu} from '../hosting/online/river-menu.mjs';
const src=readFileSync(new URL('../src/ui/atlas/food.js',import.meta.url),'utf8');
const stop=(title,mealId,x=10,z=15,a=0)=>({x,z,a,px:x+1.65*Math.sin(a),pz:z+1.65*Math.cos(a),py:0,
 o:{},kind:'food',title,mealId,reach:2.64,price:5,energy:4});
function scene(){
 const street=[],nearby=[],park=[],blocked=new Set();
 const market=foodMenu.map(([x,z,a,,title,price,hp],i)=>({...stop(title,i,x,z,a),price,hp}));
 const world={window:{parkLanguage:{en:false}},Online:{active:true},UI:{text:t=>t},
   Daylife:{food:market},parkStops:park,CityLife:{playGroups:()=>nearby},ChengduStalls:{inspect:()=>street},
   StreetImpacts:{waits:(kind,id)=>blocked.has(id)},MapLanding:{clear:()=>true},
   stationClear:()=>true,liveStop:p=>!!p?.o&&!p.o.dead&&!p.o.falling,
   floorAt:()=>0,overWater:()=>false,bridgeTop:()=>0};
 for(const name of ['sin','cos','atan2','abs','hypot'])world[name]=Math[name];
 runInNewContext(src+'\nglobalThis.food=AtlasFood',world);
 function rows(){
   const data=[];
   world.food.mount((id,kind,name,short,x,z,a,b,hint,alive)=>{
     const d={id,kind,name,short,x,z,a,b,hint,alive};
     data.push(d);return d
   });
   return data
 }
 return {world,rows,street,nearby,park,market,blocked}
}
test('Food is a view over active stops. The real menu, counter, currency and facing survive the map.',()=>{
 const {world,rows,park,market}=scene();
 assert(world.food.matches({kind:'hotpot'}));assert(world.food.matches({kind:'food'}));
 for(const k of ['tea','shop','race','job','tiles'])assert(!world.food.matches({kind:k}));
 park.push({...stop('D4 · 零食架'),kind:'snack'},{...stop('D4 · 廊下咖啡'),kind:'coffee'},stop('D4 · 今日午餐'));
 const list=rows();assert.equal(list.length,foodMenu.length+2);
 assert(!list.some(q=>q.name.includes('午餐')));
 assert.equal(new Set(list.map(o=>o.id)).size,list.length);
 for(const p of market){
   const d=list.find(q=>q.id===1941+p.mealId);
   assert(d.name.startsWith(p.title));assert(d.hint.includes('¥'+p.price));
   assert.equal(d.counter,p);assert.equal(d.a,p.px);assert.equal(d.b,p.pz);
   assert(Math.abs(Math.atan2(p.x-p.px,p.pz-p.z)-d.yaw)<1e-7);
   assert(d.alive());assert.doesNotMatch(JSON.stringify(d),/"counter"/)
 }
 const a=market[2];a.o.falling=true;
 assert(!list.find(d=>d.counter===a).alive());
 assert(!rows().find(d=>d.counter===a));
 world.Online.active=false;world.window.parkLanguage.en=true;
 assert(rows().some(d=>d.hint.includes(' coins')));
 assert.equal(rows().find(d=>d.counter.kind==='snack').id,list.find(d=>d.counter.kind==='snack').id)
});
test('Only live vendors, sugar paintings, and drinkable tea stops are listed. Never reuse a replacement cart ID.',()=>{
 const {rows,street,nearby,blocked}=scene();
 const makeLane=id=>({id,vendor:true,host:{},stop:{...stop('三大炮',id),laneSite:id}});
 const makeScene=kind=>({kind,people:[{}],stop:{...stop(kind),kind:'streetAct'}});
 const o=makeLane(720),sugar=makeScene('sugar');
 street.push(o,{...makeLane(719),entry:true},{...makeLane(721),pack:{}},{...makeLane(722),gone:true},
   {...makeLane(723),vendor:false},makeLane(724));blocked.add(724);
 nearby.push(sugar,makeScene('river'),makeScene('cake'),makeScene('tea'),makeScene('lunch'),makeScene('work'));
 const live=rows(),three=live.find(d=>d.counter===o.stop),painting=live.find(d=>d.counter===sugar.stop);
 assert(three?.alive());assert(painting?.alive());
 assert.equal(live.filter(d=>d.name.includes('三大炮')).length,1);
 assert.equal(live.filter(d=>d.name.includes('糖画')).length,1);
 assert.equal(live.filter(d=>d.name.includes('茶座')).length,1);
 assert.equal(live.length,foodMenu.length+3);
 o.host.streetDown=true;sugar.people[0].captured=true;
 assert(!three.alive());assert(!painting.alive());
 assert.equal(rows().length,foodMenu.length+1);
 o.host.streetDown=false;sugar.people[0].captured=false;
 assert.equal(rows().find(d=>d.counter===o.stop).id,three.id);
 blocked.add(720);assert(!three.alive());blocked.delete(720);
 o.gone=true;street[0]=makeLane(720);
 assert.notEqual(rows().find(d=>d.counter===street[0].stop).id,three.id)
});
test('A counter must have a dry, visible approach within interaction distance on the same level.',()=>{
 const {world,rows,market}=scene();
 world.stationClear=()=>false;assert.equal(rows().length,0);
 world.stationClear=()=>true;world.overWater=()=>true;assert.equal(rows().length,0);
 world.overWater=()=>false;world.floorAt=()=>4;assert.equal(rows().length,0);
 world.floorAt=()=>0;world.MapLanding.clear=()=>false;assert.equal(rows().length,0);
 const p=market[1];
 world.MapLanding.clear=(a,b)=>a!==p.px||b!==p.pz;
 const slot=rows().find(d=>d.counter===p);
 assert(slot&&Math.hypot(slot.a-p.x,slot.b-p.z)<p.reach);
 assert.notDeepEqual([slot.a,slot.b],[p.px,p.pz])
})
test('Address survives service changes and table refreshes, expires with its counter or run.',()=>{
 const {world,market}=scene();
 const places=readFileSync(new URL('../src/ui/atlas/places.js',import.meta.url),'utf8');
 Object.assign(world,{AtlasFood:world.food,seaStart:0,PI:Math.PI,guard:{},courts:[],districts:[],
   HospitalNet:{sites:[]},MotorNet:{sites:[]},Angling:{tables:[]},BossAtlas:{sites:[],mount(){}},
   GrandPrix:{pinId:12},RouteCup:{courses:[]},Circuits:{venues:[]},CDRoads:{marks:[]},D4Access:{parkingPins(){}},
   guiStops:[],SportsHalls:{mount(){}},Tennis:{courts:[]}});
 world.MapLanding.get=()=>null;
 runInNewContext(places+'\nglobalThis.places=AtlasPlaces',world);
 const P=world.places;P.sync();P.refreshFood();
 const initial=P.get(1941);
 assert.equal(initial.d.counter,market[0]);
 world.MotorNet.sites=[];P.sync();
 assert.equal(P.get(1941),initial);
 world.Angling.tables.push({x:4,y:.42,z:8});P.sync();
 const fixed=P.all.at(-1).d.id;
 assert.equal(P.all.at(-1).kind,'tiles');
 P.refreshFood();P.refreshFood();
 assert.equal(P.all.at(-1).d.id,fixed);
 assert.equal(new Set(P.all.map(v=>v.d.id)).size,P.all.length);
 assert.equal(P.site(1941).counter,market[0]);
 market[0].o.dead=true;world.HospitalNet.sites=[];P.sync();
 assert(!P.get(1941));assert(P.get(1942));
 world.guard={};P.sync();assert(!P.get(1942));
})
