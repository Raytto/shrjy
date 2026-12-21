// Small deterministic recovery scenarios. Full terrain, contacts, steering
// and actual crossings are checked separately by longquan-record.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

function setup(){
 const source=readFileSync(new URL('../src/routecup.js',import.meta.url),'utf8')
   .replace('return {index,park,near,menu,key,tick,','return {restore,clearRejoin,waitRestart,pilot,measure,needsRecovery,index,park,near,menu,key,tick,');
 const cars=[],weather={rain:0},kit=new Function('cars','weather',`
   const rainPower=()=>weather.rain;
   const {abs,max,min,cos,sin,hypot,round,floor,ceil,atan2,sqrt}=Math,sim=0;
   const clamp=(x,a=0,b=1)=>min(b,max(x,a)),mix=(a,b,f)=>a+(b-a)*f,ang=(a,b)=>b-a;
   const blip=(c,p)=>hypot(c.x-p.x,c.z-p.z),vehicleSpeed=c=>abs(c.sp);
   const obAt=()=>false,contactY=()=>0,Tyres={reset(){}},carBottom=()=>{},$=()=>({addEventListener(){}});
   ${source}
   return RouteCup;`)(cars,weather);
 const line=Array.from({length:101},(_,s)=>({x:0,y:0,z:-s,s,a:0,cap:30,bend:0}));
 const course={line,ds:1,width:6.71,length:100,mountain:true,at:s=>line[Math.round(s)],gates:[line[20],line[60],line[100]]};
 const make=(x,z)=>({x,z,y:0,a:0,cupBot:true,def:{w:2,d:4,h:1.4,accel:19,speed:37,steer:1},
   susp:[0,0,0,0],roadAngle:0,crossFall:0});
 const p={car:make(0,-47),next:1,pace:.95,me:false},r={course,time:15};
 cars.push(p.car);
 return {kit,cars,make,p,r,weather}
}
test('a repeated mountain recovery slows the driver only until an actual forward crossing',()=>{
 const {kit,p,r}=setup();
 kit.restore(p,r);p.car.sp=18;
 assert.ok(kit.pilot(r,p).gas>0);
 kit.restore(p,r);p.car.sp=18;
 assert.equal(p.next,1);assert.equal(p.attempts,2);assert.ok(kit.pilot(r,p).gas<0);
 p.car.z=-59.8;
 kit.measure(r,p,{x:0,z:-60.2,y:0},1/60);
 assert.equal(p.next,1,'reverse crossing');
 p.car.z=-60.2;
 kit.measure(r,p,{x:0,z:-59.8,y:0},1/60);
 assert.equal(p.next,2);assert.ok(kit.pilot(r,p).gas>0)
});
test('a packed rejoin waits for a clear station and never jumps to the next gate',()=>{
 const {kit,cars,make,p,r}=setup();
 for(const s of [20,14,8,25])cars.push(make(0,-s));
 kit.restore(p,r);
 assert.equal(p.awaitSlot,true);assert.equal(p.next,1);assert.equal(p.car.z,-47);
 cars.splice(2,1);
 kit.restore(p,r);
 assert.equal(p.awaitSlot,false);assert.equal(p.next,1);assert.equal(p.car.z,-14);
 assert.ok(kit.clearRejoin(p.car,p.car));
 cars.push(make(2,-14));assert.equal(kit.clearRejoin(p.car,p.car),false)
});
test('the recovery clearance includes a turning car, and ignores a different road deck',()=>{
 const {kit,cars,make,p,r}=setup();
 kit.restore(p,r);
 const other=make(p.car.x+4.6,p.car.z);
 other.a=Math.PI*.25;cars.push(other);
 assert.equal(kit.clearRejoin(p.car,p.car),false);
 other.y=p.car.y+6;
 assert.equal(kit.clearRejoin(p.car,p.car),true);
 other.y=p.car.y;other.dead=true;
 assert.equal(kit.clearRejoin(p.car,p.car),true);
 other.dead=false;other.cupDone=true;
 assert.equal(kit.clearRejoin(p.car,p.car),true)
});
test('two penalised rivals can wait on the same slot but never render or launch on top of one another',()=>{
 const {kit,cars,make,p,r}=setup();
 const line=readFileSync(new URL('../src/traffic.js',import.meta.url),'utf8').split('function renderTown(){')[1]
   .split(/\r?\n/).find(v=>v.includes('for(let c of cars)')&&v.includes('carMesh(c)'));
 const draw=new Function('cars','carMesh','const camera={position:{x:0,z:0}},budget={carRange:150},vehicle=null,hullInWater=()=>false;'+line);
 const visible=()=>{const a=[];draw(cars,c=>a.push(c));return a};
 const b={car:make(0,-50),next:1,me:false};cars.push(b.car);
 kit.restore(p,r);kit.restore(b,r);
 assert.equal(p.car.z,b.car.z);assert.equal(p.car.x,b.car.x);assert.deepEqual(visible(),[]);
 kit.waitRestart(p,r,1.21);kit.waitRestart(b,r,1.21);
 assert.deepEqual(visible(),[p.car]);assert.ok(b.penalty>0);
 assert.equal(b.next,1);assert.equal(b.finish,undefined);assert.equal(b.car.cupDone,undefined);
 p.car.z-=8;kit.waitRestart(b,r,.19);
 assert.deepEqual(visible(),[p.car,b.car]);assert.ok(b.penalty<=0);
 assert.equal(b.next,1)
});
test('a rival cannot claim the next switchback from the other deck, outside the rails, or by a jump',()=>{
 const {kit,p,r}=setup();
 kit.restore(p,r);p.car.sp=24;
 for(const [x,y,from] of [[0,7,-59.8],[9,0,-59.8],[0,0,-38]]){
   Object.assign(p.car,{x,y,z:-60.1});
   kit.measure(r,p,{x,y,z:from},1/60);
   assert.equal(p.next,1)
 }
});
test('the motorcycle reads the next turn while keeping its normal straight-line speed',()=>{
 const {kit,p,r}=setup();
 kit.restore(p,r);p.car.sp=23;
 for(const pt of r.course.line)pt.cap=39;
 const straight=kit.pilot(r,p).gas;
 p.car.def.motorbike=true;
 assert.equal(kit.pilot(r,p).gas,straight);
 r.course.line[p.s+14].cap=18;
 assert.ok(kit.pilot(r,p).gas<0);
 p.car.def.motorbike=false;
 assert.equal(kit.pilot(r,p).gas,straight)
});
test('the motorcycle brakes before a moderate mountain bend without losing its 28.5 m/s cruise',()=>{
 const {kit,p,r}=setup();
 kit.restore(p,r);p.car.sp=28.5;
 for(const pt of r.course.line)pt.cap=39;
 const cruise=kit.pilot(r,p).gas;
 p.car.def.motorbike=true;
 assert.equal(kit.pilot(r,p).gas,cruise);
 p.car.sp=23;
 for(const distance of [5,14]){
   const point=r.course.line[p.s+distance];
   point.cap=27;
   assert.ok(kit.pilot(r,p).gas<0,'brake before the '+distance+' m station');
   r.course.mountain=false;
   assert.ok(kit.pilot(r,p).gas>0);
   r.course.mountain=true;
   point.cap=39
 }
});
test('rain moderates mountain corner entry without changing dry or city driving',()=>{
 const {kit,p,r,weather}=setup();
 kit.restore(p,r);p.car.sp=23;
 r.course.line[p.s+12].cap=19;
 const dry=kit.pilot(r,p).gas;
 weather.rain=.5;const damp=kit.pilot(r,p).gas;
 weather.rain=1;const shower=kit.pilot(r,p).gas;
 assert.ok(dry>damp&&damp>shower&&shower<0);
 r.course.mountain=false;assert.equal(kit.pilot(r,p).gas,dry);
 r.course.mountain=true;weather.rain=0;assert.equal(kit.pilot(r,p).gas,dry)
});
test('a mountain rival scraping the rail cannot reset its sector timer by creeping',()=>{
 const {kit,p,r}=setup();
 kit.restore(p,r);p.car.sp=1;
 for(let i=0;i<900;i++){
   const old={x:p.car.x,y:p.car.y,z:p.car.z};
   p.car.z-=1/60;kit.measure(r,p,old,1/60);
   if(i<800)assert.equal(kit.needsRecovery(r.course,p),false)
 }
 assert.ok(p.noProgress<1&&p.sectorTime>14);assert.equal(p.next,1);
 assert.equal(kit.needsRecovery(r.course,p),true);
 assert.equal(kit.needsRecovery({...r.course,mountain:false},p),false);
 assert.equal(kit.needsRecovery(r.course,{...p,me:true}),false);
 assert.equal(kit.needsRecovery(r.course,{...p,finish:1}),false);
 kit.restore(p,r);assert.equal(p.sectorTime,0);assert.equal(p.next,1);
 p.sectorTime=13.999;p.car.z=-60.1;p.car.sp=12;
 kit.measure(r,p,{x:0,z:-59.9,y:0},1/60);
 assert.equal(p.next,2);assert.equal(p.sectorTime,0);
 assert.equal(kit.needsRecovery(r.course,p),false)
});
