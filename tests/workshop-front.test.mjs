import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import stops from '../hosting/online/motor-stops.mjs';
import {approach,bay,waypoints} from '../hosting/online/workshop-bays.mjs';
const code=readFileSync(new URL('../src/online/workshop-front.js',import.meta.url),'utf8');
const bays=stops.filter(s=>s.front);
function world(){
 const cars=[];
 const model=new Function('cars',
  'const {abs,sin,cos,min,max,floor}=Math,M=()=>({}),clamp=(v,l=0,h=1)=>min(h,max(l,v));'+code+';return WorkshopFront')(cars);
 model.configure(stops);
 return {model,cars}
}
const doorway=s=>({...bay(s),x:s.front.doorX,z:s.front.doorZ});
const delta=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
test('C park workshop starts in the eastbound lane of the real bank-d road',()=>{
 const metric=readFileSync(new URL('../src/metric.js',import.meta.url),'utf8').split(/\r?\n/).slice(0,3).join('\n');
 const axis=readFileSync(new URL('../src/city/roads/routes.js',import.meta.url),'utf8')
   .split(/\r?\n/).find(line=>line.includes("local('bank-d'"));
 const road=Function(metric+'\nconst S=(id,...pts)=>pts.map(p=>gp(id,...p));const local=(id,name,path,width,drive)=>({name,path,width,drive});return '+axis.trim())();
 const q=stops[0],entry=approach(q);let found;
 for(let i=1;i<road.path.length;i++){
   const [x,z]=road.path[i-1],[u,v]=road.path[i];
   if(entry.x<x||entry.x>u)continue;
   const dx=u-x,dz=v-z;
   found={a:Math.atan2(dx,-dz),offset:((entry.z-z)*dx-(entry.x-x)*dz)/Math.hypot(dx,dz)};
 }
 assert(found);assert.equal(road.name,'软件园南路');
 assert(Math.abs(found.a-entry.a)<.015);
 assert(found.offset>1.2&&found.offset+1.1<road.drive/2);
 assert(Math.abs(q.front.a-entry.a-Math.PI/2)<.001);
 assert(q.front.z>entry.z+road.width/2);
});
test('motor stations keep old IDs, physical bay, map and valet share a navigable entrance',()=>{
 const {model}=world();
 assert.deepEqual(bays.filter(s=>s.kind==='shop').map(s=>s.name).length,18);
 assert.equal(bays.filter(s=>s.kind==='wash').length,11);
 assert.equal(stops[17].name,'精典南站');
 const relocated=stops[0],mouth=approach(relocated),room=bay(relocated);
 assert.equal(relocated.id,0);assert.match(relocated.name,/C 区河畔/);
 assert(mouth.x< -212&&mouth.x> -285&&mouth.z>263&&mouth.z<277);
 assert(Math.hypot(mouth.x+204,mouth.z-278)<87&&room.z>mouth.z+7);
 assert(!model.reserve(-181.5,166.8,2),'D4: no remnant of the old workshop');
 assert(!model.hit(-181.5,0,166.8,2,1.7,.42));
 assert.ok(stops.slice(0,65).every(s=>s.kind!=='wash'));
 for(const site of bays){
    const start=approach(site),end=bay(site),path=waypoints(site);
    assert.deepEqual(model.approach(site),start);
    assert.deepEqual(model.bay(site),end);
    assert.deepEqual(path[0],start);
    assert.equal(delta(path.at(-2),doorway(site)),0);
    assert.equal(delta(path.at(-1),end),0);
    assert.ok(delta(site,end)<15&&delta(site,start)<16);
    assert.ok(model.reserve(end.x,end.z));
    assert.ok(model.reserve(site.front.doorX,site.front.doorZ,.5));
    const c={...end,sp:0};model.step(.61,c,c);
    for(const p of path){
      assert.equal(model.hit(p.x,0,p.z,1.26,2,.42),null,site.name);
    }
 }
});
test('shutter collision follows its moving edge, roof and side walls stay solid',()=>{
 for(const site of bays){
   const {model,cars}=world(),door=doorway(site),f=bay(site),far={x:10000,z:10000,y:0};
   const obstruction=(x,z,h=1.6)=>model.hit(x,0,z,.92,h,.32);
   assert.equal(obstruction(door.x,door.z).type,'metal');
   model.step(.14,door,null);
   assert.ok(model.opening(site)>0&&model.opening(site)<1);
   assert.ok(obstruction(door.x,door.z,2.71));
   assert.equal(obstruction(door.x,door.z,.6),null);
   model.step(.45,door,null);
   assert.equal(obstruction(door.x,door.z),null);
   for(const k of [-1,1])assert.ok(obstruction(f.x+4*k*Math.cos(f.a),f.z+4*k*Math.sin(f.a)));
   assert.ok(obstruction(f.x,f.z,5));
   assert.equal(model.hit(f.x,6,f.z,.9,1.8,.41),null);
   cars.push(door);
   for(let i=0;i<40;i++)model.step(.1,far,null);
   assert.equal(model.opening(site),1,'never close on another vehicle');
   cars.length=0;
   for(let i=0;i<40;i++)model.step(.1,far,null);
   assert.equal(model.opening(site),0);
 }
});
test('stopped driver enters once, exits and can return, valet visit and disconnect suppress duplicate opening',()=>{
 const {model}=world(),s=stops[17],c={...bay(s),sp:12};
 model.step(.85,c,c);assert.equal(model.arrived(c),null);
 c.sp=0;model.step(.09,c,c);assert.equal(model.arrived(c),null);
 model.step(.2,c,c);assert.equal(model.arrived(c),s);
 model.step(.6,c,c);assert.equal(model.arrived(c),null);
 Object.assign(c,approach(s));model.step(.5,c,c);
 Object.assign(c,bay(s));model.step(.55,c,c);assert.equal(model.arrived(c,true),null);
 model.step(.55,c,c);assert.equal(model.arrived(c),null);
 Object.assign(c,approach(s));model.step(.5,c,c);
 Object.assign(c,bay(s));model.step(.55,c,c);assert.equal(model.arrived(c),s);
 model.configure([]);assert.equal(model.arrived(c),null);
 assert.equal(model.hit(c.x,0,c.z,10,2,.4),null)
});
test('motor door welcomes the current street or private car without taking another owner’s vehicle',()=>{
 const script=readFileSync(new URL('../src/online/motor-travel.js',import.meta.url),'utf8');
 const part=script.slice(script.indexOf(' function workshopDoor('),script.indexOf(' function nearbyService('));
 const start=new Function('WorkshopFront','vehicle','data','calls','locked',`
  const mine=()=>({data}),self=()=>7,note=t=>calls.push(t),actor=()=>vehicle,downed=()=>false,
    gate='',Online={},paused=false,pending=false,busy=()=>false,rideInfo={seat:0},
    window={parkLanguage:{en:false}},MotorNet={valet:{locked:()=>locked}},catalog=new Map([[2,{style:2}]]),
    wait=(op,p)=>calls.push({op,...p}),rates=(spec,s)=>calls.push({op:'rates',style:spec.style,site:s.id});
  `+part+';workshopDoor(.4);workshopDoor(.4)');
 const visit=(s,owner,locked=false)=>{
   const {model}=world(),calls=[];
   start(model,{...bay(s),sp:0},{id:20,style:2,hp:95,owner},calls,locked);
   return calls
 };
 assert.deepEqual(visit(stops[17],7),[{op:'workshop',style:2,id:20,site:17}]);
 assert.deepEqual(visit(stops[17],7,true),[]);
 assert.deepEqual(visit(stops[17],null),[{op:'workshop',style:2,id:20,site:17}]);
 assert.match(visit(stops[17],81)[0],/车主本人/);
 assert.deepEqual(visit(stops[65],7),[{op:'rates',style:2,site:65}])
});
