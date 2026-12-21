// CPU-only. Reuse the live city road graph, landmark contact boxes and
// map-taxi planner. No rendering, hosted bundle, room or network.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
import {onlineRoads} from './chengdu-fixture.mjs';
import {cases,checkStop,scanMapCars,installCabScan} from './motor-city.mjs';
import {fare} from '../hosting/online/motor-market.mjs';

const root=new URL('../src/',import.meta.url),{read}=sourceReader(root);
const code=n=>readFileSync(new URL(n,root),'utf8');
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const pin=d=>({x:d.a,y:d.feet,z:d.b});
test('WebView expression wrapper installs and reads the actual map clearance observer',()=>{
 const ctx={window:{},setTimeout,clearTimeout};
 const run=s=>runInNewContext("(()=>{try{return ("+s+")}catch(err){return 'ERROR '+err.stack}})()",ctx);
 const decision=code('online/motor-map-taxi.js').split('\n').find(s=>s.includes('return !cars.some'));
 const call=x=>'(()=>{const vehicle=null,abs=Math.abs,blip=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),'+
   'p={x:'+x+',z:-12539.05,y:-7.6},cars=[{x:413.2,z:p.z,y:p.y}];'+decision+'})()';
 assert.equal(run('window.old=Array.prototype.some, true'),true);
 assert.equal(run(installCabScan(cases.find(c=>c.name==='tube').goal)),true);
 assert.equal(run('typeof window.finishCabScan'), 'function');
 assert.equal(run(call(413.2)),false);
 assert.equal(run(call(406)),true);
 const rows=run('({cabQuote:"nearby",local:window.finishCabScan()})');
 assert.deepEqual(Array.from(rows.local,s=>s.blocked),[true,false]);
 assert.equal(run('Array.prototype.some===window.old'),true);
 assert.equal(run('delete window.finishCabScan'),true)
});
const reference={
 station:['天仁北二街',-623.07,-7155.47,0],
 deck:['天府大道北段',-738.45,-6253.60,15.285],
 tube:['红星路下穿隧道',413.20,-12539.05,-7.60],
 mall:['红星路三段辅路',439.59,-12589.82,0]
};
async function roads(){
 const R=await onlineRoads(s=>s.replace('qa:{fine,cell,','qa:{CDData,CDTerrain,CDPlaces,fine,cell,'));
 // Only initialise the station and Chunxi geometry. Keep the same bounds,
 // contact index, destination transforms and entrances as the game.
 const places=read('cdplaces.js')
   .replace('return {sections,segment,link,plots,','return {station,sections,segment,link,plots,')
   .replace(/   for\(const create of \[centralSquare[\s\S]*?   sealSite\(\);scratch.length=0;/,
     '   Avenue.station();yield* Avenue.extras[0].sections();')
   .replace('material=makePlaceMaterial();yield;','')
   .replace(/     s.base=attach\(s.base,s.name\);[\s\S]*?indexContacts\(s\);yield/,'     indexContacts(s);yield');
 const P=Function('CDData',places+'\nreturn CDPlaces')(R.qa.CDData);
 P.init();Object.assign(R.qa.CDPlaces,P);
 const drive=code('online/motor-travel.js'),taxi=code('online/motor-map-taxi.js');
 const graph=code('chengdu-map/itinerary.js').replace('return {path,acrossMedian,cabStops}','return {path,acrossMedian,cabStops,walkable}');
 // All four trips are north of the original park. Connect the load-time
 // reachability scan to a real seam node without introducing a new edge.
 const probe=Function('CDRoads','CDPlaces','CDTerrain',[
   read('metric.js').split('\n').find(s=>s.startsWith('const west=')),
   'const {min,max,abs,sin,cos,round,hypot,floor,ceil,sqrt,atan2,PI}=Math,clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,f)=>a+(b-a)*f;',
   'const blip=(a,b)=>hypot(a.x-b.x,a.z-b.z),ang=(a,b)=>atan2(sin(b-a),cos(b-a));',
   'const vehicle=null,StreetNav={metres:String},cars=[],overWater=CDRoads.water;',
   'const obAt=(...a)=>CDRoads.blocked(...a)||CDPlaces.blocked(...a);',
   'const floorAt=(x,y,z,r)=>max(CDRoads.support(x,z,y,.61)??CDRoads.ground(x,z),CDRoads.lotFloor(x,y,z,r),CDPlaces.floor(x,y,z,r));',
   graph,
   'const seed=CDRoads.segments.find(s=>s.k>=0&&s.a[2]===0&&s.r.kind!=="pedestrian"&&s.a[1]===north);',
   'const RouteLine={cab(p,t){return CDTrip.path({...p,sp:0},t,[{x:seed.a[0],z:seed.a[1],main:true,out:[]}],[],()=>null,true)}};',
   drive.slice(drive.indexOf(' function cabHeight('),drive.indexOf(' function destination(')),
   taxi.slice(taxi.indexOf('function mapRoute('),taxi.indexOf('function clearMapTicket(')),
   'return {mapRoute,RouteLine,floorAt,obAt,cars,walkable:CDTrip.walkable};'
 ].join('\n'))(R,P,R.qa.CDTerrain);
 return {...probe,R,marks:[...R.marks,...P.marks]}
}
let promise;
const city=()=>promise??=roads();
const start=({from:[x,z,y,a]})=>({x,z,y:y+.05,a});
function safe(g,c,d,stop,end){
 const {R,obAt,floorAt,walkable}=g,{x,y,z}=stop;
 assert(R.onRoad(x,z,y)&&Math.abs(R.support(x,z,y,.61)-y)<.12,c.name+' lane');
 assert(!obAt(x,y+.11,z,1.02,1.96,.38),c.name+' chassis');
 if(c.name==='tube')assert(R.inTube(x,y,z)&&R.inTube(end.x,end.y,end.z));
 const feet=floorAt(end.x,end.y+.28,end.z,.24);
 assert(Number.isFinite(feet)&&Math.abs(end.y-feet)<.65,c.name+' footing');
 assert(!obAt(end.x,feet+.055,end.z,.37,1.78,.29),c.name+' standing room');
 const walk=(a,b)=>walkable(a,{a:b.x,b:b.z,feet:b.y},distance(a,b));
 // At South Station the platform ramp interrupts the diagonal. Walk
 // along the plaza before turning to the southern entrance.
 const a={...end,y:feet},b=pin(d),corner={x:end.x,y:0,z:d.b};
 assert(walk(a,b)||c.name==='station'&&walk(a,corner)&&walk(corner,b),c.name+' walk to entrance')
}
for(const c of cases)test('unoccupied taxi approach to '+c.name+' reaches the surveyed entrance on its own level',async()=>{
 const g=await city(),d=g.marks.find(p=>p.id===c.id),o=start(c);
 const [gx,gz,h]=c.goal,[road,x,z,y]=reference[c.name];
 assert(distance(pin(d),{x:gx,z:gz})<.01&&Math.abs(d.feet-h)<.09);
 const ticket={},original=Array.prototype.some,finish=scanMapCars(c.goal);
 let route;
 try{route=g.mapRoute(o,d,ticket)}finally{finish()}
 assert.equal(Array.prototype.some,original);
 assert.deepEqual(finish(),[{blocked:false,rows:[]}]);
 const stop=route.at(-1);
 assert(!ticket.adjusted&&!ticket.curbGoal);
 assert.equal(g.RouteLine.cab(o,d).pts.at(-1).road.name,road);
 assert(distance(stop,{x,z})<.01&&Math.abs(stop.y-y)<.01);
 assert(distance(stop,pin(d))<=c.gap&&Math.abs(stop.y-h)<.65);
 safe(g,c,d,stop,stop)
});
test('occupied tunnel needs both the original traffic and the exact walking disclosure',async()=>{
 const c=cases.find(s=>s.name==='tube'),g=await city(),d=g.marks.find(p=>p.id===c.id);
 const at=t=>({x:d.a-Math.sin(d.yaw)*t,y:-7.6,z:d.b+Math.cos(d.yaw)*t,a:d.yaw});
 // A parked car blocks the pin and the next four-metre slot. A second car
 // clears the client radius, but still occupies two door-clearance boxes.
 const blockers=[at(1),at(13.4)],origin=start(c),ticket={};
 g.cars.push(...blockers);
 const original=Array.prototype.some,finish=scanMapCars(c.goal);
 let tail;
 try{tail=g.mapRoute(origin,d,ticket).at(-1)}finally{g.cars.length=0;finish()}
 assert.equal(Array.prototype.some,original);
 const local=finish();
 assert.deepEqual(local.map(o=>o.blocked),[true,true,false]);
 assert(ticket.adjusted&&distance(tail,at(8))<.01);
 const from=at(88.48),route=[from,tail].map(p=>[p.x,p.y,p.z]),stop=at(20);
 // Server snapshot from the separate occupied-lane regression: the
 // nearest broadcast car is 12.19 m off the pin. This does not explain
 // either client decision. Only the two scans above can do that.
 const plan={goal:[d.a,d.feet,d.b],stop,distance:68,price:fare(0,68.48),local,rows:[[409.75,-7.6,-12527.36,.552,1]]};
 const fixture={...c,route,plan},display='附近落客 · 距目标 20 m';
 const end={x:stop.x+1.73*Math.cos(d.yaw),y:-7.45,z:stop.z+1.73*Math.sin(d.yaw)};
 const result=checkStop(fixture,end,display);
 assert.equal(result.client,8);assert.equal(result.server,12);assert.equal(result.walk,20);
 safe(g,c,d,stop,end);
 for(const rows of [[],plan.rows.map(([x,y,z,a,k])=>[x,y+7.6,z,a,k])]){
   assert.throws(()=>checkStop({...fixture,plan:{...plan,rows}},end,display))
 }
 for(const scans of [[],local.slice(0,2),local.map(s=>({...s,rows:plan.rows})),
   local.map(s=>({...s,rows:s.rows.map(([x,y,z])=>[x,y+7.6,z])})),
   local.map((s,i)=>i===1?{...s,blocked:false}:s),
   local.map((s,i)=>i===2?{...s,rows:[[tail.x,tail.y,tail.z]]}:s)]){
   assert.throws(()=>checkStop({...fixture,plan:{...plan,local:scans}},end,display))
 }
 for(const text of ['',display.replace('20','19')])assert.throws(()=>checkStop(fixture,end,text));
 assert.throws(()=>checkStop(fixture,at(26.01),display));
 assert.throws(()=>checkStop(fixture,{...end,y:0},display));
 assert.throws(()=>checkStop({...fixture,plan:{...plan,stop:at(26)}},end,display))
});
// Optionally recheck the exact saved trip after closing the local WebView.
if(process.env.MOTOR_CITY_TRACE)test('recorded fares, road surfaces and final passenger positions',async()=>{
 const g=await city(),trips=JSON.parse(readFileSync(process.env.MOTOR_CITY_TRACE,'utf8'));
 assert(trips.length>0);
 for(const trip of trips){
   const c=cases.find(p=>p.id===trip.id),d=g.marks.find(p=>p.id===trip.id);
   const [,x,y,z]=trip.samples.at(-1),end={x,y,z};
   const actual=checkStop({...trip,...c},end,trip.display);
   assert.deepEqual(trip.arrival,actual);
   safe(g,c,d,trip.plan.stop,end)
 }
});
