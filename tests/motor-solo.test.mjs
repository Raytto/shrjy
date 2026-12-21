// State machine tests. The WebView2 fixture covers actual steering, UI,
// animation, hit testing and the real single-player wallet separately.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {gameSources} from '../tools/sources.mjs';
import {partsFor} from '../hosting/online/motor-tuning.mjs';
import {catalog,fare,skipFee} from '../hosting/online/motor-market.mjs';
import {waypoints,approach} from '../hosting/online/workshop-bays.mjs';
import sites from '../hosting/online/motor-stops.mjs';
const {body}=gameSources(),marker='function soloMotorMenu(){';
const menu=body.slice(body.lastIndexOf(marker));
const adapter=readFileSync(new URL('../src/online/motor-solo.js',import.meta.url),'utf8');
const client=runInNewContext(menu+'\nsoloMotorMenu()');
const copy=x=>JSON.parse(JSON.stringify(x));
test('offline cars, all prices, station IDs and curved driveways match the server',()=>{
 assert.equal(client.skipFee,skipFee);
 for(const model of client.catalog){
   assert.deepEqual(copy(model),catalog.find(s=>s.style===model.style));
   assert.deepEqual(copy(client.books[model.style]),partsFor(model.style,true))
 }
 assert.equal(client.stops.length,sites.length);
 client.stops.forEach(([kind,name,x,z,a],id)=>{
   const s=sites[id];
   assert.deepEqual({kind,name,x,z,a},{kind:s.kind,name:s.name,x:s.x,z:s.z,a:s.a});
   if(!s.front)return;
   const stops=client.waypoints({id,x,z,a});
   assert.deepEqual(copy(stops),waypoints(s))
 });
 for(let d=6;d<100000;d+=89)assert.equal(client.fare(0,d),fare(0,d))
});
function local(style=2,site=0){
 const station=sites[site],start=approach(station),decl=[];
 const user={id:'solo',hp:100,cash:10000},charges=[];
 const car=(x,z,a,color,style)=>({x,z,a,y:0,style,color,hull:90,hullMax:100,motorEnergy:97,sp:0});
 const c=car(start.x-95*Math.sin(start.a),start.z+95*Math.cos(start.a),start.a,0xab6422,style);
 const v={clock:0,vehicle:c,player:{x:c.x,y:0,z:c.z},cars:[c],gate:'',sim:0,race:false,nearCar:null,
   WorkshopFront:{configure(){},suppress(){}},Valet:{reset(){}},Roadside:{observe(){},tick(){},reset(){}},
   Tyres:{reset(){},mount(c,mods){c.mods={...mods}}},clearDashboard(){},driveCam:0,
   addCar(...args){const item=car(...args);v.cars.push(item);return item},
   enterRoadVehicle(item){v.vehicle=item},workshopDoor(){},dashboard(){},note(){},performance:{now:()=>0},
   updateHull(c,hp){c.hull=hp},titleOf:s=>'model '+s.style,
   Curb:{drive(){throw Error('expected a skip before driving')}},
   catalog:new Map(),sites:[],ready:false,pending:null,garage:{},rideInfo:null,skipFee:0,
   trim:x=>Math.round(x*100)/100,max:Math.max,sin:Math.sin,cos:Math.cos,abs:Math.abs,atan2:Math.atan2,
   clamp:(a,b,d)=>Math.max(b,Math.min(d,a)),blip:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),
   poseOf:({x,y,z,a})=>({x,y,z,a}),hpOf:c=>c.hull,self:()=>user.id,downed:()=>user.hp<=0,blocked:()=>!!v.vehicle,
   populate(s){s.c.motorRemote=true;s.c.motorSeat=1},receive(m){decl.push(m)},
   nearby:(a,b)=>v.blip(a,v.vehicle||v.player)-v.blip(b,v.vehicle||v.player),
   Online:{active:false,solo:user,spendSolo(n){if(n>user.cash)return false;user.cash-=n;charges.push(n);return true}},
   soloMotorMenu:()=>client};
 const api=runInNewContext(adapter+'\nSolo',v);
 api.prepare();const id=api.current().data.id;
 const send=async(cmd,m={})=>{
   const before=decl.length;
   assert(api.send(cmd,m));
   await Promise.resolve();
   assert.equal(decl.length,before+1,cmd);
   return decl.at(-1)
 };
 function tick(n){for(let i=0;i<n;i++)api.tick(.1)}
 async function call(){
   const q=await send('valetPlan',{id,site,route:[[c.x,c.y,c.z],[start.x,start.y,start.z]]});
   assert.equal(q.t,'motor.valetQuote');assert.equal(q.fee,fare(0,q.distance));
   assert.equal((await send('valet',{id,site,token:q.token,price:q.fee})).t,'motor.ok');
   return q
 }
 return {api,v,send,call,id,site,user,charges,c,tick}
}
test('solo map valet charges distance once and returns the same car without a workshop',async()=>{
 const {v,c,send,id,tick,charges}=local(2);
 const goal=[c.x+420,0,c.z+60],route=[[c.x,0,c.z],[c.x+420,0,c.z],goal];
 v.gate='map';
 const q=await send('valetPlan',{id,site:null,mapRef:4,name:'路口',route});
 assert.equal(q.t,'motor.valetQuote');assert.equal(q.fee,fare(0,480));assert.equal(q.mapRef,4);
 const order={id,site:null,mapRef:4,price:q.fee,token:q.token};
 assert.equal((await send('valet',{...order,mapRef:6})).t,'motor.error');
 assert.equal((await send('valet',order)).t,'motor.ok');
 v.gate='';tick(37);assert.deepEqual(charges,[]);tick(3);
 assert.equal(v.rideInfo.seat,1);assert.deepEqual(charges,[q.fee]);
 const end=await send('skip');
 assert.equal(end.site,null);assert(end.ready);assert.equal(v.rideInfo.seat,0);
 assert.equal(c.x,goal[0]);assert.equal(c.z,goal[2]);assert.equal(v.vehicle,c);
 assert.deepEqual(charges,[q.fee,100])
});
function localTaxi(){
 const {api,v,charges}=local();
 v.vehicle=null;api.current();v.cars.length=0;
 const click=op=>events.click({stopPropagation(){},target:{closest:()=>({dataset:{curb:op}})}});
 const events={},messages=[];
 const shell={dataset:{},setAttribute(){},addEventListener(type,fn){events[type]=fn}};
 Object.assign(v,{
   Solo:api,window:{parkLanguage:{en:false}},paused:false,hudPause:false,director:null,guard:null,
   document:{createElement:tag=>tag==='div'?shell:{},head:{append(){}},body:{append(){}}},
   Takeover:{active:()=>false},actor:()=>v.player,mapStop(){},cabDriver:()=>({}),syncUI(){},resumeGame(){},
   booked:()=>null,round:Math.round,ItemPrice:{tag:String},toast:s=>messages.push(s),
   mix:(a,b,d)=>a+(b-a)*d,ang:(a,b)=>b-a,damp:(a,b,r,t)=>a+(b-a)*r*t,TAU:Math.PI*2,min:Math.min,modeCam:0,
   board(){const c=v.vehicle;v.vehicle=null;v.Curb.leave(c)}
 });
 v.Curb=runInNewContext(readFileSync(new URL('../src/online/motor-curb.js',import.meta.url),'utf8')+'\nCurb',v);
 v.Curb.init();
 const {x,z}=v.player,ticket={ref:5,cb(q){this.quote=q}};
 v.Curb.quote(ticket,[[x+5,0,z],[x+5,0,z-110]],'河边');
 v.Curb.start(ticket,res=>assert(res.ok));
 const cab=v.vehicle,blocker={x:x+5,y:0,z:z-110,a:0,def:{w:1.94,d:4.8}};
 Object.assign(cab,{turn:0,door:0,trip:0,tyrePhase:0,def:{w:2,d:4.8}});
 v.cars.push(blocker);
 function drive(frames){
   for(let n=0;n<frames&&v.vehicle;n++){v.sim+=1/60;v.Curb.drive(1/60)}
 }
 return {v,cab,blocker,z,charges,click,messages,drive}
}
test('solo taxi: recheck the drop-off when confirming a skip, including the opposite lane and a retry',()=>{
 const {v,cab,blocker,z,charges,click,messages}=localTaxi();
 assert(v.Curb.action());click('pay');
 assert.equal(v.vehicle,cab);assert.deepEqual(charges,[fare(0,110)]);
 assert.match(messages.at(-1),/占用/);assert.equal(cab.z,z);
 blocker.x+=3.6; // clear adjacent lane, no physical overlap
 assert(v.Curb.action());click('pay');click('pay');
 assert.deepEqual(charges,[fare(0,110),skipFee]);assert.equal(v.vehicle,null);
 assert.equal(cab.z,z-110);assert.equal(cab.motorPeople,null);
 assert.equal(v.cars.length,1);assert.equal(v.cars[0],blocker)
});
test('solo taxi: a parked car just before the pin cannot trap passengers or overlap the cab',()=>{
 for(const offset of [0,5.5]){
   const {v,cab,blocker,z,charges,drive}=localTaxi();
   blocker.z+=offset;
   drive(60*30);
   assert.equal(v.vehicle,null);
   assert.ok(cab.z-blocker.z>(cab.def.d+blocker.def.d)/2);
   assert.ok(cab.z-(z-110)<=20);
   assert.deepEqual(charges,[fare(0,110)])
 }
});
test('solo taxi: a brief queue clearing before the kerb wait ends allows exact arrival',()=>{
 const {v,cab,blocker,z,charges,drive}=localTaxi();
 blocker.z+=5.5;
 for(let n=0;n<60*20&&cab.z>z-90;n++)drive(1);
 for(let n=0;n<60*10&&cab.sp>.1;n++)drive(1);
 drive(30);assert.equal(v.vehicle,cab);assert.ok(cab.sp<.1);
 blocker.x+=3.6;
 drive(60*10);
 assert.equal(v.vehicle,null);assert.equal(cab.z,z-110);
 assert.deepEqual(charges,[fare(0,110)])
});
test('solo carrier uses the shared purchase and delivery rates without duplicating a parked copy',async()=>{
 const {v,user,charges,c,send,api}=local(2);
 v.vehicle=null;api.current();const s=catalog.find(m=>m.style===11);
 const dst={x:c.x+4,y:0,z:c.z,a:0,style:s.style};
 assert.equal((await send('buy',dst)).t,'motor.error');
 user.cash=s.price+s.delivery+12;
 assert.equal((await send('buy',dst)).t,'motor.ok');
 assert.equal((await send('buy',dst)).t,'motor.error');
 const tank=v.cars.find(x=>x.style===11);assert(tank);
 v.vehicle=tank;api.current();tank.hull=79;tank.motorEnergy=63;api.current();
 v.vehicle=null;api.current();
 assert.equal((await send('deliver',{...dst,x:c.x-7})).t,'motor.ok');
 assert.equal(v.cars.filter(x=>x.style===11).length,1);
 assert.equal(tank.x,c.x-7);assert.equal(tank.hull,79);assert.equal(tank.motorEnergy,63);
 assert.equal(user.cash,12);assert.deepEqual(charges,[18000000,150]);
 assert.equal(v.garage[11].hp,79);assert.equal(v.garage[11].fuel,63)
});
test('unpaid pickup, lost driver seat and occupied bay never charge or copy a car',async()=>{
 const {api,v,send,call,user,charges,c,tick}=local();
 let cleared=0;v.clearDashboard=()=>{cleared++};
 await call();tick(34);assert.deepEqual(charges,[]);v.vehicle=null;tick(1);
 assert.equal(cleared,1);
 const onFoot=api.clock();tick(350);
 assert.equal(api.clock()-onFoot,35000);assert.equal(cleared,1);
 assert(!api.booked());assert(!c.motorHold&&!c.motorRemote);assert.equal(v.cars.length,1);
 assert(!v.garage[2]);assert.equal((await send('skip')).t,'motor.error');
 const r=local(16),q=await r.call();
 assert(q.escort);r.tick(39);assert.equal(r.v.rideInfo.seat,1);
 r.v.cars.push({...sites[0].front,hull:90});
 assert.equal((await r.send('skip')).t,'motor.error');assert.deepEqual(r.charges,[q.fee]);
 assert.equal(user.cash,10000);
 const pre=local(20);await pre.call();pre.user.cash=0;pre.tick(41);
 assert.deepEqual(pre.charges,[]);assert.equal(pre.v.rideInfo.seat,0);assert(!pre.api.busy())
});
test('a parked bike off to one side is not a blocked bay, a longer vehicle nose across it is',async()=>{
 const w=local(2,17),q=sites[17].front;
 const bike={x:q.x+Math.cos(q.a)*3,y:0,z:q.z+Math.sin(q.a)*3,a:q.a,style:15,def:{w:.62,d:1.8}};
 w.v.cars.push(bike);
 const fare=await w.call();w.tick(39);
 assert(w.api.booked());assert.equal(w.charges[0],fare.fee);
 w.v.cars.push({...bike,style:8,x:q.x+Math.cos(q.a)*5,z:q.z+Math.sin(q.a)*5,a:q.a+Math.PI/2,def:{w:2.45,d:10}});
 assert.equal((await w.send('skip')).t,'motor.error');
 assert.deepEqual(w.charges,[fare.fee])
});
test('a paid street kit follows the same solo car on foot, not a garage slot or a new run',async()=>{
 for(const style of [2,16,22,23,31,32,33]){
   const {api,v,send,call,id,site,user,charges,c,tick}=local(style);
   const q=await call();tick(39);assert.deepEqual(charges,[q.fee]);
   const arrived=await send('skip');assert(arrived.ready);assert.equal(v.vehicle,c);
   const quote=await send('workshop',{site,id,style});assert(quote.street);assert.equal(quote.baseColor,c.color);
   assert(!v.garage[style]);const price=quote.parts.paint[4];v.gate='workshop';
   const order={style,site,id,price,mods:{paint:4},revision:0,repair:false};
   for(const wrong of [{price:0},{mods:{}},{revision:9},{mods:{paint:72}}])
     assert.equal((await send('tune',{...order,...wrong})).t,'motor.error');
   assert(!v.garage[style]);assert.deepEqual(charges,[q.fee,skipFee]);
   const fitted=await send('tune',order);assert.equal(fitted.t,'motor.fitted');
   assert.equal((await send('tune',order)).t,'motor.error');
   assert.equal(c.mods.paint,4);assert.equal(c.color,client.finishes[4]);
   assert(fitted.street);assert(!v.garage[style]);assert.equal(api.current().data.owner,null);
   v.gate='';v.vehicle=null;tick(1);
   const d={style,x:v.player.x+4,y:0,z:v.player.z,a:0};
   assert.equal((await send('deliver',d)).t,'motor.error');assert.equal(v.cars.length,1);assert.notEqual(c.x,d.x);
   assert.equal(v.cars[0].mods.paint,4);
   v.vehicle=c;assert.equal(api.current().data.id,id);
   const second=await send('workshop',{site,id,style});assert.equal(second.mods.paint,4);assert.equal(second.revision,1);
   const paid=[q.fee,skipFee,price];
   assert.deepEqual(charges,paid);assert.equal(user.cash,10000-paid.reduce((a,b)=>a+b,0));
   v.Online.solo={...user};api.prepare();assert.deepEqual(copy(v.garage),{});
   assert.equal(c.color,quote.baseColor);assert(!c.mods.paint);assert(!api.current().data.revision)
 }
});
test('solo private tuning, street body parts and a paid same-model recall remain independent',async()=>{
 const style=2,{api,v,send,site,user,charges,c,tick}=local(style),spec=catalog.find(o=>o.style===style);
 user.cash=spec.price+100000;
 const point={style,x:c.x+7,z:c.z,y:0,a:0};
 v.vehicle=null;tick(1);
 assert.equal((await send('buy',point)).t,'motor.ok');
 const personal=v.cars.find(o=>o!==c);
 const own=await send('workshop',{style,site:null});
 assert(!own.street);assert.equal(v.vehicle,personal);v.gate='workshop';
 const ownedMods={paint:2,brakes:1};
 const ownPrice=own.parts.paint[2]+own.parts.brakes[1];
 const order={id:own.id,style,site:own.site,mods:ownedMods,price:ownPrice,repair:false,revision:0};
 assert.equal((await send('tune',order)).street,false);
 v.gate='';v.vehicle=null;tick(1);
 const old=copy(v.garage[style]);assert.deepEqual(old.mods,ownedMods);
 Object.assign(c,sites[site].front);v.vehicle=c;
 const road=await send('workshop',{id:api.current().data.id,site,style});
 assert(road.street&&road.existing);assert.deepEqual(copy(road.mods),{});assert.equal(road.revision,0);
 const mods={wide:1,front:1,rear:1,exhaust:1};
 const price=Object.keys(mods).reduce((sum,key)=>sum+road.parts[key][1],0);
 v.gate='workshop';
 const fitted=await send('tune',{...order,id:road.id,site,price,mods});
 assert(fitted.street);assert.deepEqual(copy(fitted.mods),mods);
 assert.equal(fitted.color,road.baseColor);assert.equal(c.color,road.baseColor);
 assert.deepEqual(copy(v.garage[style]),old);assert.equal(v.cars.length,2);
 const repair=await send('tune',{...order,id:road.id,site,mods:{},repair:true,price:road.repair,revision:1});
 assert.equal(repair.hp,100);assert.deepEqual(copy(v.garage[style]),old);
 v.gate='';v.vehicle=null;tick(1);
 assert.equal((await send('deliver',{...point,x:v.player.x+9,z:v.player.z})).t,'motor.ok');
 assert.equal(v.cars.length,2);assert.deepEqual(personal.mods,ownedMods);assert.equal(personal.color,old.color);
 assert.deepEqual(charges,[spec.price,ownPrice,price,road.repair,spec.delivery])
});
