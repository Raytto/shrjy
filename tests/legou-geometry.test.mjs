// Game geometry, spatial index, solid collisions, wheel contacts and race
// logic without a renderer. The full city and previews run in circuits-world.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sourceReader} from '../tools/sources.mjs';
import {fare} from '../hosting/online/motor-market.mjs';

const {read}=sourceReader(new URL('../src/',import.meta.url));
const core=read('core.js').match(/const \{sin,[\s\S]*?(?=let seed=)/)[0];
const decks=read('decks.js').match(/const dkHash=[\s\S]*?(?=function roadTrim\()/)[0];
const contact=read('roadkit.js').match(/function contactY\([\s\S]*?(?=function carWater\()/)[0];
const grid=read('city.js').match(/const parts=\[\],houses=[\s\S]*?(?=function streetTrunk\()/)[0];
const gap=readFileSync(new URL('../src/destruction/raycast.js',import.meta.url),'utf8')
  .match(/function planGap\([\s\S]*?(?=function pointGap\()/)[0];
const collision=read('motion.js').match(/const terrainSolid=[\s\S]*?(?=function cross\()/)[0];
const scene=read('circuits.js');
const run=new Function(core+decks+contact+grid+gap+collision+scene+`
 const viaCells=new Map(),cars=[],districts=[],quickStops=[],Takeover={active:()=>false};
 const guard={},race=null,viewer=null,director=null,vehicle=null,RubbleNet={active:true};
 const CDRoads={deck:()=>null,support:()=>null,blocked:()=>false,lotFloor:()=>-100};
 const east=1820,west=-2300,coast=3100,ParkRelief={near:()=>false},urbanFloor=(x,z)=>z<310?0:-3.5;
 const seaStart=99999,sim=0,CDTerrain={plain:()=>false,sea:()=>false};
 const invU=x=>x,invV=z=>z,rainPower=()=>0,riverBed=()=>-3.5,isRiver=()=>true,currentAt=()=>({h:-.7});
 let seed=736;
 const piece=anchor,form=()=>{},setHidden=o=>{o.dead=true};
 const drivingProfiles=Array.from({length:34},()=>({}));
 function addCar(x,z,a,color,style){
   const c={x,z,a,color,style};cars.push(c);return c
 }
 const tree=piece(null,'tree',-204,1,290,1,2,1),bank=piece(null,'tree',-230,1,290,1,2,1);
 Circuits.build();Circuits.park();
 return {api:Circuits,tree,bank,districts,quickStops,parts,cars,viaCells,deckBrowser,contactY,obAt,floorAt}
`);
const {api,tree,bank,districts,quickStops,parts,cars,viaCells,deckBrowser,contactY,obAt,floorAt}=run();
const {legou:q,kart,gp}=api;
const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,[a,b].join(' vs '));
const slabs=[...new Set([...viaCells.values()].flat())].filter(b=>b.panels[0].via==='legou');

test('Legou restores its eastbound circuit and leaves both eastern courses unchanged',()=>{
 assert.deepEqual(api.venues.map(v=>v.key),['kart','gp','legou']);
 assert.deepEqual(api.venues.map(api.isKart),[true,false,true]);
 assert.ok(!api.isKart({key:'legou'})&&!api.isKart(null));
 close(kart.length,1355.7840264521333);close(gp.length,3263.728);close(q.length,334.61054760805905);
 assert.deepEqual([q.ox,q.oz,q.level,q.width,q.field,q.laps,q.path.length],[-200,353,.72,3.55,7,3,264]);
 assert.deepEqual(q.choices,[23,32,33]);
 assert.deepEqual(q.turns,[53,79,106,138,168,190,226,254]);
 const start=q.at(0);
 close(start.x,-199.9898121633818);close(start.z,353);close(start.a,Math.PI/2);
 close(api.grid(q,6),-16.75);
 const plan=api.profile(q,{mu:1,aero:0,top:25,open:true});
 for(const s of q.turns){
   const p=q.at(s);
   close(q.near(p.x,p.y,p.z,true).s,s);
   assert.ok(plan.speed(s)>0&&plan.speed(s)<=25);
   assert.ok(Number.isFinite(plan.guide(s-20,16).target))
 }
});
test('the park pin appends after existing quick stops and survives repeated indexing',()=>{
 api.index();districts.push({name:'tennis'},{name:'south'});api.index(true);api.index();api.index(true);
 assert.deepEqual([kart.pin,gp.pin,q.pin,districts.length],[0,1,4,5]);
 assert.deepEqual(quickStops.map(s=>s[0]),[0,1,4]);
 const pin=districts[q.pin];
 assert.deepEqual([pin.a,pin.b,pin.feet],q.arrival);
 assert.deepEqual(q.arrival,[-193,344.79,.72]);
 assert.equal(pin.name,'乐狗卡丁车场');assert.equal(pin.venue,q.key);
 const lines=[];api.map(pts=>lines.push(pts),x=>x,z=>z);
 assert.deepEqual(lines.at(-3),[[-204,270],[-204,344.79],[-193,344.79]]);
 assert.equal(lines.at(-1).length,q.path.length)
});
test('the bridge and pit bays have live support, eastbound lights and an open pit exit',()=>{
 assert.ok(tree.dead&&!bank.dead);
 assert.equal(q.signals.length,5);
 assert.ok(q.signals.every(s=>s.x<q.ox));
 assert.deepEqual(q.entry,[-204,278,.13]);
 for(let z=q.shore;z<=345;z+=.5)for(const x of [-207,-204,-201]){
   const y=deckBrowser(x,z,1);
   close(y,.036+.67*Math.min(1,(z-q.shore)/57.2),.001);
   close(contactY(x,z,y),y);
   close(floorAt(x,y+.15,z,.1),y);assert.equal(obAt(x,y+.16,z,.31,1.91,.048),null);
   assert.equal(api.near({x,y,z})?.key,q.key);
   assert.equal(api.practice({x,y,z,circuitTest:q.key})?.key,q.key)
 }
 assert.equal(cars.filter(c=>c.circuitPit===q.key).length,5);
 assert.deepEqual([...q.rental.keys()],q.choices);
 assert.equal(q.slots.length,9);
 for(const slot of q.slots){
   close(slot.a,Math.PI);close(slot.y,.706);close(deckBrowser(slot.x,slot.z,1),slot.y);
   assert.equal(obAt(slot.x,slot.y+.06,slot.z,.91,1.73,.12),null);
   assert.equal(api.near(slot)?.key,q.key)
 }
 const rails=parts.filter(o=>o.raceRail&&o.via===q.key);
 assert.ok(rails.length>490&&rails.every(o=>o.lowSolid&&o.roadPiece==='rail'));
 assert.ok(!rails.some(o=>o.z<q.oz&&Math.abs(o.x-q.ox)<14));
 assert.ok(rails.some(o=>o.z>q.oz&&Math.abs(o.x-q.ox)<2));
 const piers=parts.filter(o=>o.type==='pillar'&&o.noDeck&&o.x<0);
 assert.ok(piers.length>=52&&piers.every(o=>o.y+o.h/2<=.44001))
});
test('both racing lines and the centre stay on the deck through every tight turn',()=>{
 for(let s=0;s<q.length;s+=.5){
   const p=q.at(s);
   for(const side of [-1,0,1]){
     const d=(q.width-.85)*side,x=p.x+Math.cos(p.a)*d,z=p.z+Math.sin(p.a)*d;
     close(contactY(x,z,p.y),p.y);assert.equal(api.surface(x,p.y,z),'track');
     close(floorAt(x,p.y+.15,z,.1),p.y);assert.equal(obAt(x,p.y+.16,z,.31,1.91,.048),null);
     assert.equal(api.practice({x,y:p.y,z,circuitTest:q.key})?.key,q.key)
   }
 }
 const wheel={};
 assert.equal(api.surface(q.ox,q.level,q.oz+q.width-.2,wheel),'kerb');assert.ok(wheel.bump>0);
 assert.equal(api.surface(q.ox,q.level,q.oz+q.width+.7),'gravel')
});
test('water, swimming, the bridge underside and missing panels cannot start a race or practice',()=>{
 for(const c of [{x:-204,y:-.7,z:297},{x:-204,y:0,z:320},{x:-202,y:.72,z:360},
     {x:-193,y:.72,z:344.79,swim:true},{x:-193,y:.72,z:344.79,fly:true}]){
   assert.equal(api.near(c),undefined);
   assert.equal(api.practice({...c,circuitTest:q.key}),undefined)
 }
 for(const b of [slabs.find(b=>b.z>315&&b.z<322),slabs.find(b=>b.z>352&&b.z<354&&b.x>-197&&b.x<-192)]){
   const {x,y,z}=b,c={x,y,z,circuitTest:q.key};
   assert.equal(api.practice(c)?.key,q.key);assert.equal(api.near({x,y,z})?.key,q.key);
   b.panels[0].dead=true;
   try{
     assert.equal(deckBrowser(x,z,1),null);assert.ok(contactY(x,z,y)<0);
     assert.ok(floorAt(x,y+.15,z,.1)<0);
     assert.equal(api.surface(x,y,z),'');assert.equal(api.practice(c),undefined);
     assert.equal(api.near({x,y,z}),undefined)
   }finally{b.panels[0].dead=false}
   close(contactY(x,z,y),y);assert.equal(api.practice(c)?.key,q.key)
 }
});

// Keep the real route planner, map rerouting, lane heights, ward and
// dispatch code. Feed the D4 street junction instead of the whole city.
const street=read('cityguide.js'),protection=read('raceward.js')+read('raceProtection.js');
const motor=file=>readFileSync(new URL('../src/online/'+file,import.meta.url),'utf8');
const travel=motor('motor-travel.js').match(/function pickup\([\s\S]*?(?=function vacant\()/)[0];
const mapRoute=motor('motor-map-taxi.js').match(/function mapRoute\([\s\S]*?(?=function clearMapTicket\()/)[0];
const cab=new Function('Circuits','viaCells','deckBrowser',core+street+protection+travel+mapRoute+`
 const north=-4200,coast=3100,west=-2300,east=1820,seaStart=3500,viaRoutes=[],CoastLife={};
 const RouteCup={courses:[]},vehicle=null,race=null,cars=[],catalog=new Map(),Online={active:true},ready=true;
 const dkHash=(x,z)=>floor(x/21)*8192+floor(z/21);
 const player={x:-202.4,y:.04,z:210,a:PI},street={name:'D4',id:'park',width:10.4,lanes:2,kind:'street',
    pts:[[-202.4,100],[-202.4,269.6]]};
 const RoadReal={roads:[street],nodes:[{id:'plaza',z:-200}],avenueX:()=>0},StreetNav={metres:v=>String(v)};
 const CDTerrain={plain:()=>false,inBounds:()=>true,mountain:()=>false,metro:()=>false};
 const CDRoads={segments:[],surveyed:[],slipJoins:[],inTube:()=>false,embeddedStreet:()=>false,
    surveyedRoad:()=>null,onRoad:()=>true,support:()=>null,displayName:n=>n};
 const obAt=()=>false,overWater=(x,z)=>z>=310,terrainDeck=(x,z,h)=>deckBrowser(x,z,h)??(z>=310?-.7:0);
 const blip=(a,b)=>hypot(a.x-b.x,a.z-b.z),trim=n=>round(n*100)/100,poseOf=c=>c;
 const booked=()=>false,blocked=()=>false;
 const sent=[],alerts=[],note=m=>alerts.push(m);
 let pending,requestedStop;
 function wait(cmd,args){sent.push({cmd,...args});pending={cmd}}
 function plan(d,ref){
   alerts.length=sent.length=0;pending=requestedStop=null;
   const ticket=ref?{ref,cb:note}:null;
   destination(d,ticket);
   return {sent:sent.slice(),alerts:alerts.slice(),stop:ticket?.stop,adjusted:ticket?.adjusted}
 }
 return {plan,player,pickup,RaceProtection}
`)(api,viaCells,deckBrowser);
test('taxi plans use the live ramp and never buy a ride or charge a skip on a failed crossing',()=>{
 const pin={venue:'legou',a:-193,b:344.79,feet:.72,name:q.name};
 const distance=route=>route.slice(1).reduce((n,[x,,z],i)=>n+Math.hypot(x-route[i][0],z-route[i][2]),0);
 const plan=cab.plan(pin,1);
 assert.deepEqual(plan.alerts,[]);assert.deepEqual(plan.sent.map(r=>r.cmd),['plan']);
 const route=plan.sent[0].route;
 assert.ok(distance(route)>120&&distance(route)<144);
 close(route.at(-1)[2],344.79);close(route.at(-1)[1],.71);
 assert.ok(route.every(([x,y,z])=>z<270||api.onLegou(x,y,z)));
 const panel=slabs.find(b=>b.z>315&&b.z<322).panels[0];
 panel.dead=true;
 try{
   const adjusted=cab.plan(pin,2);
   assert.deepEqual(adjusted.sent.map(r=>r.cmd),['plan']);
   assert.ok(adjusted.adjusted&&adjusted.stop.z<panel.z-3);
   assert.ok(distance(adjusted.sent[0].route)<distance(route));
   assert.ok(fare(0,distance(adjusted.sent[0].route))<=fare(0,distance(route)));
   Object.assign(cab.player,{x:-204,z:286,y:.23});
   const failed=cab.plan(pin);
   assert.deepEqual(failed.sent,[]);assert.equal(failed.alerts.length,1)
 }finally{panel.dead=false;Object.assign(cab.player,{x:-202.4,z:210,y:.04})}
 assert.deepEqual(cab.plan(pin,3).sent[0].route,route);
 cab.RaceProtection.sync({tracks:['legou']});
 try{
   const ward=cab.plan(pin,4);
   assert.deepEqual(ward.sent.map(r=>r.cmd),['plan']);
   assert.ok(ward.adjusted&&ward.stop.z<344&& !cab.RaceProtection.inside(ward.stop,2.6));
   assert.ok(distance(ward.sent[0].route)<distance(route))
 }finally{cab.RaceProtection.reset()}
 assert.deepEqual(cab.plan(pin,5).sent[0].route,route)
});
test('every missing bridge span and the apron invalidate the original taxi endpoint',()=>{
 const pin={venue:'legou',a:-193,b:344.79,feet:.72,name:q.name};
 const approach=slabs.filter(b=>b.z>q.shore&&b.z<345);
 assert.equal(approach.length,13);
 for(const b of approach){
   b.panels[0].dead=true;
   try{
     const failed=cab.plan(pin);
     assert.deepEqual(failed.sent,[]);assert.equal(failed.alerts.length,1)
   }finally{b.panels[0].dead=false}
 }
 assert.deepEqual(cab.plan(pin).sent.map(r=>r.cmd),['plan'])
});
test('pickup respects the waterline, deck edges and active protection without blocking the bank',()=>{
 const saved={...cab.player};
 function pickup(x,y,z,swim=false){
   Object.assign(cab.player,{x,y,z,swim});
   return cab.pickup()
 }
 try{
   assert.equal(pickup(-204,-.7,320,true),null);
   assert.equal(pickup(-204,-.06,320),null);
   assert.equal(pickup(-204,0,295),null);
   assert.equal(pickup(-211,-.1,322),null);
   const road=pickup(-204,.62,320);
   assert.ok(road&&api.onLegou(road.x,road.y,road.z));
   const edge=pickup(-199.1,.62,320);
   assert.ok(edge&&Math.abs(edge.x+204)<=q.accessWidth*.5-1.1);
   assert.ok(pickup(-229,0,289));
   assert.ok(pickup(-200,.72,353));
   cab.RaceProtection.sync({tracks:['legou']});
   assert.equal(pickup(-200,.72,353),null);
   assert.ok(pickup(-229,0,289));
   const open=pickup(-204,.62,320);
   assert.ok(open&&!cab.RaceProtection.inside(open,2.3))
 }finally{cab.RaceProtection.reset();Object.assign(cab.player,saved,{swim:false})}
});
