// node tests/longquan-weather.mjs [--hz=120] [--ring]
// Four AI drivers, without a human or renderer. Use the production
// clock step, tyre model, contact solver and real Longquan collision rails.
// --ring uses the elevated decks and adds deterministic through vehicles.
// The WebView2 protocol in longquan-record.mjs covers the player as well.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {mountain} from './longquan-terrain.mjs';
const ring=process.argv.includes('--ring');
const network=ring?await (await import('./chengdu-fixture.mjs')).onlineRoads():null;
const hz=Number(process.argv.find(x=>x.startsWith('--hz='))?.slice(5)??60);
assert.ok(Number.isInteger(hz)&&hz>=30&&hz<=240,'use a 30 to 240 Hz display');
// Match run.js when a display frame needs more than one physics update.
const dt=1/(hz*Math.ceil(60/hz));
const source=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8').replaceAll('\r','');
function setup(){
 const {L,objects}=ring?{L:network,objects:[]}:mountain();
 if(!ring){L.reset();L.index()}
 const rails=new Map(),bucket=(x,z)=>Math.floor(x/20)*10000+Math.floor(z/20);
 for(const o of objects.filter(o=>o.raceRail)){
   for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
     const k=bucket(o.x+20*x,o.z+20*z);
     if(!rails.has(k))rails.set(k,[]);
     rails.get(k).push(o)
   }
 }
 // Broad phase only. Keep the real oriented box distance for each contact.
 const rock=(x,y,z,r,h,step,gap)=>{
   if(ring)return L.blocked(x,y,z,r,h,step,2);
   for(const o of rails.get(bucket(x,z))||[]){
     if(o.y+o.h/2<y+step||o.y-o.h/2>y+h||Math.abs(x-o.x)>7||Math.abs(z-o.z)>7)continue;
     if(gap({x,y,z},o)<r)return o
   }
   return null
 };
 const road=source('roadkit'),traffic=source('traffic');
 const scope=[
   'const {abs,sin,cos,exp,sqrt,hypot,min,max,round,ceil,floor,atan2,PI}=Math;',
   'const west=-100,east=100,modeCam=0,stats={meters:0,maxSpeed:0,drift:0,crash:0},player={};',
   'const Controller={drive:{x:0,y:0}},touchUI=false,guard=true,viewer=false,director=false;',
   'let padActive=false,vehicle=null,wetness=0,rush=0,sim=0,shaking=0,now=0,cool=0;',
   'const rainPower=()=>wetness,Kerbs={wheel:(c,x,z,y)=>y};',
   ring?'const CDRoads=L;':'const CDRoads={onRoad:L.roadAt,inTube:()=>false};',
   'const carWater=()=>false,rnd=()=>1,roadSmoke=()=>{},tyreTrack=()=>{},sfx=()=>{},award=()=>{};',
   ring?'const contactY=(x,z,y,w)=>L.support(x,z,y,1.34,w)??L.deck(x,z,y+1.34)??L.ground(x,z,y)??0;':
     'const contactY=(x,z)=>L.ground(x,z)??0;',
   'const bridgeTop=()=>0,overWater=()=>false;',
   source('core').split('\n').find(x=>x.startsWith('const clamp=')),
   source('motion').split('let jumps=')[0],
   source('garage').split(' const P=-1,')[0]+'return {spec}})()',
   source('cycleworks').split('const CycleWorks=')[0],
   source('motorbikes').split(' function park()')[0]+'return {register}})()',
   road.split('const roadTreads')[0],
   source('vehicles/dynamics'),
   source('destruction/raycast').split('function scanRay')[0],
   source('vehicles/damage/contact-impulse'),source('vehicles/damage/obstacle-impact'),
   'const V=(x,y,z)=>({x,y,z}),Peak={roadAt:L.roadAt||(()=>false),floorY:-60},Circuits={practice:()=>false,surface:()=>false},race={cup:true};',
   'const GarageWear={shunt(){}},TownSound={material(){}},spark=()=>{};',
   'const currentAt=()=>({h:0,vx:0,vz:0}),vortices=[],cars=[],parkedRigs=[],crowd=[],CDTerrain={metro:()=>false,left:-5e4,right:5e4,top:-5e4,bottom:5e4};',
   'const hitCar=(c,d)=>{c.hull-=d},groundAt=contactY,runDebris=()=>{},runEffects=()=>{};',
   'const obAt=(x,y,z,r,h,step)=>rock(x,y,z,r,h,step,pointGap);',
   traffic.slice(traffic.indexOf('function roadImpact('),traffic.indexOf('function carMotion(')),
   traffic.slice(traffic.indexOf('function chassisContact('),traffic.indexOf('function renderTown(')),
   'const roadProbes=new Float32Array(4),$=()=>({addEventListener(){}}),vehicleSpeed=c=>hypot(c.sp||0,c.slip||0),blip=(a,b)=>hypot(a.x-b.x,a.z-b.z);',
   road.slice(road.indexOf('function spansRoadGap('),road.indexOf('function roadSmoke(')),
   road.slice(road.indexOf('function nearCarBody('),road.indexOf('function hitCar(')),
   source('gameplay/race-contact'),
   source('routecup').replace('/* @include gameplay/ring-sprint.js */',()=>source('gameplay/ring-sprint'))
     .replace('return {index,park,near,menu,key,tick,','return {make,drivers,mount(){RingSprint.mount(make,courses)},index,park,near,menu,key,tick,'),
   'return {profiles:drivingProfiles,R:RouteCup,race,cars,nearCarBody,wet(x){wetness=x}}'
 ].join('\n');
 return {L,...new Function('L','rock',scope)(L,rock)}
}

function run(w,id,wet){
 const {R,L,race:r}=w;
 if(ring){
   if(!R.courses.length)R.mount()
 }else{
   R.courses.length=0;
   R.make(id,id,id,id==='up'?L.route():L.route().slice().reverse(),true)
 }
 const q=R.courses.find(v=>v.id===id);
 assert.equal(q.gates.length,ring?71:111);
 Object.assign(r,{riders:[],course:q,car:{x:0,z:0,a:0,y:0,sp:0},me:{finish:null,progress:0,speed:0,bib:3},time:0,started:true,flash:0,best:0});
 w.cars.length=0;w.wet(wet);
 for(const [j,[name,style,color,pace]] of R.drivers.entries()){
   const car={style,def:w.profiles[style],hull:100,hullMax:100,susp:[0,0,0,0],
     cupBot:true,travelPeak:0,lean:0,tyrePhase:0,edgeDrop:0,action:0,trip:0};
   const p={car,bib:j+1,me:false,name,pace,finish:null,next:0,penalty:0,gap:0,last:0,resets:0};
   const i=j>=2?j+1:j,gap=i===4?14.4:7.1;
   R.resetCar(p,q,18+(1-Math.floor(i/2))*gap-(i%2)*1.27,i%2?1.65:-1.65);
   w.cars.push(car);r.riders.push(p)
 }
 // Ordinary traffic follows the centre and outside lane. Only these test
 // obstacles are prescribed. Rivals must steer, overtake and finish unaided.
 const through=[];
 if(ring)for(let s=150;s<q.length;s+=146){
   const c={style:0,bot:true,hull:100,hullMax:100,def:w.profiles[0],s,sp:14,side:through.length%2?0:4,
     slip:0,vx:0,vz:0,vy:0,spin:0};
   through.push(c);w.cars.push(c)
 }
 for(let t=0;t<540&&r.riders.some(p=>p.finish===null);t+=dt){
   for(const c of through){
     c.s+=dt*c.sp;
     const v=q.at(c.s);
     c.x=v.x+Math.cos(v.a)*c.side;c.z=v.z+Math.sin(v.a)*c.side;c.a=v.a;c.y=v.y;
     if(c.s>=q.length)c.cupDone=true
   }
   const prev=r.riders.map(p=>[p.next,p.penalty]);
   R.tick(dt);
   for(const [i,p] of r.riders.entries()){
     const [n,penalty]=prev[i],b=p.car;
     assert.ok(Number.isFinite(p.s+b.sp+b.a+b.y));
     if(penalty<=0&&p.penalty>0)p.resets++;
     assert.equal(Boolean(b.cupWaiting),p.penalty>0);
     if(penalty>0&&p.penalty<=0)assert.ok(!w.cars.some(a=>a!==b&&!a.cupWaiting&&!a.cupDone&&
       w.nearCarBody(b,a,b.x,b.z,Math.sin(b.a),Math.cos(b.a))),'overlap at restart');
     if(p.next!==n){
       const g=q.gates[n];
       assert.ok(p.next===n+1&&Math.hypot(b.x-g.x,b.z-g.z)<q.width+.9&&Math.abs(b.y-g.y)<2.42);
       p.last=r.time
     }else if(p.finish===null)p.gap=Math.max(p.gap,r.time-p.last)
   }
 }
 const rows=r.riders.map(p=>({car:p.car.style,gates:p.next,time:p.finish?.toFixed(1),resets:p.resets,gap:+p.gap.toFixed(1)}));
 console.log(id,wet,JSON.stringify(rows));
 assert.ok(rows.every(row=>row.gates===q.gates.length&&row.time&&row.gap<30));
 return rows.reduce((n,row)=>n+row.resets,0)
}
const game=setup();
for(const wet of [0,.5,1]){
 const resets=run(game,ring?'ringse':'up',wet)+run(game,ring?'ringsw':'down',wet);
 console.log('hz',hz,'rain',wet,'resets',resets);
 assert.ok(resets<=(wet===0?14:8),'too many recoveries for rain '+wet)
}
