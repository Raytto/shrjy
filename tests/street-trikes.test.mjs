import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {byStyle,taxiKinds} from '../hosting/online/motor-market.mjs';
const source=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
function street(net=false){
 const game=new Function('net','assert',[
  "const {atan2,abs,cos,sin,max,min,round,floor,hypot,exp,sqrt,PI}=Math,HPI=PI/2;\n   const ang=(a,b)=>atan2(sin(b-a),cos(b-a)),clamp=(n,a=0,b=1)=>max(a,min(n,b));\n   const cars=[],crowd=[],parkedRigs=[],near={x:-98,z:254,y:0},player={...near},carNames=[],drivingProfiles=[];\n   Object.assign(drivingProfiles,{1:{w:1.9,d:4.6,h:1.5}});\n   const north=-4880,coast=1880,race=null,viewer=null,director=null,avenueX=z=>0;\n   let vehicle=null,nearCar=null,modeCam=0,mirror=false,blocked=false,wall=false;\n   const obAt=(x,y,z)=>wall||blocked&&z<2,contactY=()=>0,overWater=()=>false,hullRatio=c=>c.hull/c.hullMax;\n   const CDRoads={active:true,nearest:()=>null},Takeover={involves:()=>false,leaving:()=>false};\n   const Junctions={stop:()=>false},Online={active:net,connected:net,arena:false,peers:new Map()};\n   const rows=new Map(),ZoneNet={ready:net,owns:()=>!mirror,has:id=>rows.has(id),put:r=>{\n     assert.ok(r.length<=27&&r.slice(1).every(Number.isFinite));rows.set(r[0],r);return true\n   },local:id=>rows.has(id)&&!mirror,end:id=>rows.delete(id)};\n   function civilian(x,z,dummy,seated){\n     const d={id:crowd.length,name:'师傅',x,y:0,z,seated};crowd.push(d);return d\n   }\n   function addCar(x,z,a,color,style,bot,driver){\n     const c={x,y:0,z,a,color,style,def:drivingProfiles[style],hull:100,hullMax:100,bot,tyrePhase:0,driver:driver?civilian(x,z,null,true):null};cars.push(c);return c\n   }\n   const camera={position:{}},rendered=[],occupied=[],Tyres={bodyY:c=>c.y};\n   const M=()=>({multiplyMatrices(){return this}}),trs=(m,...v)=>{assert.ok(v.every(Number.isFinite));return m};\n   class Batch{constructor(geo,cap){this.cap=cap;this.mesh={count:0}}}\n   const dyn=new Batch(null,30000),cube=0,barrel=1;\n   const T={TorusGeometry:class{rotateY(){return this}},CylinderGeometry:class{},MeshBasicMaterial:class{}};\n   const People={chair(d,m,x,y,z){occupied.push([d.name,x,y,z])}};\n   function model(m,x,y,z,w,h,d,k,id,a=0,p=0,r=0){\n     assert.ok(m&&[x,y,z,w,h,d,k,a,p,r].every(Number.isFinite)&&min(w,h,d)>0,'positive finite geometry');\n     rendered.push([x,y,z,w,h,d,k])\n   }\n   function draw(c,d=6,eye=false){\n     vehicle=eye?c:null;modeCam=eye?1:0;Object.assign(camera.position,{x:c.x+d,y:1.5,z:c.z});\n     occupied.length=rendered.length=0;TrikeArt.draw(c);vehicle=null;modeCam=0;\n     return {parts:rendered.slice(),seats:occupied.slice()}\n   }",
   source('vehicles/dynamics').split('const Tyres=(()=>{')[1].split('// Game tuning by model')[0],
   source('fleetNet'),source('vehicles/street-trikes'),source('vehicles/street-trike-art'),
   'return {cars,crowd,player,StreetTrikes,FleetNet,rows,draw,barrier:b=>blocked=b,wall:b=>wall=b,mirror:b=>mirror=b}'
 ].join('\n'))(net,assert);
 return {...game,...game.StreetTrikes}
}
const kettle={id:178,x:7,z:8,a:0,cargo:1,driver:{walkId:123,folk:'uncle',jobStyle:3,palette:0x779991,name:'赵师傅'}};
test('two street-only EVs, one driver for vendors, a two-seat rear bench for passengers, no software booking',()=>{
 for(const style of [36,37]){
   const d=byStyle.get(style);
   assert.equal(d.price,0);
   assert.equal(d.seats,style===36?1:3);
   assert(!taxiKinds.some(k=>k.style===style));
 }
});
test('vendor loader and four distinct secured loads survive departure without taking over the market actor',()=>{
 const designs=new Set();
 for(const cargo of [1,2,3,4]){
   const s=street(),c=s.vendor({...kettle,cargo});
   assert(s.cargo(c));assert(!c.driver);assert.equal(c.cargoLevel,0);assert.equal(s.vendor({...kettle,cargo}),c);
   const empty=s.draw(c).parts.length;c.cargoLevel=.5;const half=s.draw(c).parts.length;
   assert(s.depart(c,kettle.driver));assert(!s.depart(c,kettle.driver));assert(!s.cancel(c));assert(c.driver.seated);
   assert.notEqual(c.driver,kettle.driver);assert.equal(c.driver.styleId,123);assert(!('walkId' in c.driver));
   assert.equal(c.driver.name,'赵师傅');assert.equal(c.driver.folk,'uncle');assert.equal(c.cargo,cargo);
   const full=s.draw(c);assert(full.parts.length>half&&half>empty);assert.equal(full.seats.length,1);
   designs.add(JSON.stringify(full.parts));assert(s.draw(c,66).parts.length<full.parts.length);
   for(let i=0;i<150;i++){
     const waiting=s.drive(c,1/60);
     c.sp=waiting?0:c.trikeRoute.speed;
     c.x+=Math.sin(c.a)*c.sp/60;c.z-=Math.cos(c.a)*c.sp/60;
   }
   assert(c.z<-4);assert.equal(s.cars.length,1);assert.equal(s.crowd.length,1);
 }
 assert.equal(designs.size,4)
});
test('loading refuses walls and an occupied bay, cancels cleanly, and does not drive through a wall',()=>{
 const s=street();s.wall(true);assert.equal(s.vendor(kettle),null);s.wall(false);
 const c=s.vendor(kettle);assert(!s.vendor({...kettle,id:2}));assert(s.cancel(c));assert(!s.cars.length);
 s.barrier(true);const other=s.vendor(kettle);assert(s.depart(other,kettle.driver));assert(other.trikeRoute.z>=3);
 assert.equal(s.cars.length,1)
});
test('ranks and service traffic create real seats, clear empty streets and leave taken cars alone',()=>{
 const s=street();s.tick(.8);s.tick(.8);
 const q=s.cars.filter(c=>c.trikeRoute.kind===4),f=s.cars.filter(c=>c.trikeRoute.kind===3);
 assert.deepEqual(q.map(c=>c.style),[37,37,1]);assert.equal(f.length,2);
 for(const c of f){
   assert(s.taxi(c));assert(c.bot&&c.driver.seated);assert.equal(Math.abs(c.x),27.9);
   assert.equal(s.drive(c,1/60),false);assert(c.trikeRoute.speed>6)
 }
 const a=q[0];assert(!a.bot&&a.driver.seated);assert.notEqual(a.color,q[1].color);
 a.motorPeople=[a.driver,{name:'甲'},{name:'乙'}];a.door=1.1;
 const art=s.draw(a);assert.equal(art.seats.length,3);assert(art.parts.length>92);
 assert.equal(s.draw(a,20).seats.length,3);assert(s.draw(a,1,true).parts.length>75);
 a.lastTaken=0;s.player.x=1550;s.tick(1);
 assert.equal(s.cars.length,1);assert.equal(a,s.cars[0]);assert.equal(s.crowd.length,1);
 s.player.x=-98;s.tick(.8);assert.equal(s.cars.length,1)
});
test('a zone instance sends 27 finite fields including appearance, cargo and route across lease handoff',()=>{
 const s=street(true);s.mirror(true);assert(!s.vendor(kettle));s.mirror(false);
 const c=s.vendor(kettle);c.cargoLevel=.52;
 const loading=s.rows.get(c.streetId).slice(0,17).concat(s.row(c),0);assert.equal(loading.length,27);
 const m=street(true);m.FleetNet.apply(loading,false,true);const other=m.cars[0];
 assert.equal(other.cargoLevel,.52);assert(!other.bot&&!other.driver);
 assert(s.depart(c,kettle.driver));const lease=loading.slice(0,17).concat(s.row(c),0);lease[10]|=1;
 m.FleetNet.apply(lease,false,false);assert.equal(other.cargoLevel,1);assert.equal(other.cargo,1);
 assert(other.driver.seated);assert.equal(other.driver.palette,kettle.driver.palette);
 assert(!other.bot&&other.streetMirror);m.FleetNet.apply(lease,true,false);
 assert(other.bot&&!other.streetMirror);assert.equal(other.trikeRoute.kind,2);
 const driver=m.FleetNet.borrow(c.streetId);assert.equal(driver,other);assert.equal(driver.bot,false);
 assert.equal(m.payload(driver.streetId),1);assert.equal(m.cars.length,1);
 const z=street(true);z.tick(1);assert.equal(z.rows.size,5);
 assert(Array.from(z.rows.values()).every(r=>r.length===27&&r[10]===1));
 const copy=street(true);for(const r of z.rows.values())copy.FleetNet.apply(r,true,true);
 assert.equal(copy.cars.filter(c=>c.driver?.seated).length,5);assert.equal(copy.cars.filter(c=>c.bot).length,2)
});
