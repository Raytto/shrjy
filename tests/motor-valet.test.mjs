import test from 'node:test';
import assert from 'node:assert/strict';
import create from '../hosting/online/motor.mjs';
import sites from '../hosting/online/motor-stops.mjs';
import {byStyle,skipFee,fare,catalog} from '../hosting/online/motor-market.mjs';

function world(){
 let now=100000;
 const players=new Map(),log=[],saved=new Map();
 const ctx={players,clock:()=>now,
   send:(p,m)=>log.push([p.id,structuredClone(m)]),
   broadcast:m=>log.push(['*',structuredClone(m)]),
   notice:(p,text)=>log.push([p.id,{t:'notice',text}]),
   pay(p,n){assert(Number.isSafeInteger(n)&&n>0);if(p.cash<n)return false;p.cash-=n;return true},
   save:p=>saved.set(p.id,structuredClone(p.data)),
   teleport(p,x,y,z,a){Object.assign(p,{x,y,z,a});p.shift=(p.shift||0)+1}
 };
 const svc=create(ctx);
 function user(id,cash=6000000,data={}){
   const p={id,cash,data,activity:null,ride:null,x:0,y:0,z:0,a:0,hp:100,seq:0};
   players.set(id,p);svc.join(p);return p
 }
 function act(p,cmd,props={}){svc.handle(p,{t:'motor.'+cmd,seq:++p.seq,...props})}
 function tick(n=1,dt=.1){for(let i=0;i<n;i++){now+=dt*1000;svc.tick(dt,now)}}
 function last(t,p){return log.findLast(([id,m])=>m.t==='motor.'+t&&(!p||id===p.id))?.[1]}
 return {user,act,tick,last,log,svc,players,saved,ctx}
}
import {approach,bay} from '../hosting/online/workshop-bays.mjs';
import {drivewayTraffic} from '../hosting/online/motor-valet.mjs';
import {cabTraffic} from '../hosting/online/cab-traffic.mjs';
import {waypoints} from '../hosting/online/workshop-bays.mjs';
import tracks from '../hosting/online/race-tracks.mjs';
function privateRide(style=3,site=0,fuel=100){
 const w=world(),p=w.user('owner',10000,{motor:{garage:{[style]:{fuel,hp:81}}}});
 const shop=sites[site],q=approach(shop),target=bay(shop);
 const start={x:q.x-90*Math.sin(q.a),y:0,z:q.z+90*Math.cos(q.a),a:q.a};
 Object.assign(p,{...start,x:start.x+1.8,started:true});
 w.act(p,'deliver',{style,...start});
 const id=w.last('car',p).car.id;
 w.act(p,'board',{id});
 const plan={style,id,site,route:[[start.x,0,start.z],[q.x,0,q.z]]};
 function ask(){
    w.act(p,'valetPlan',plan);
    const f=w.last('valetQuote',p);
    assert.ok(f,w.last('error',p)?.text);
    return {site,id,price:f.fee,token:f.token}
 }
 const car=()=>w.last('car',p).car;
 return {w,p,id,style,plan,target,ask,car,start}
}
function streetRide(style=2,old={},metres=97,prepare=null){
 const w=world(),p=w.user('street-driver',25000,{motor:{garage:old}}),station=sites[0],q=approach(station);
 const id='street.'+style,start={x:q.x-metres*Math.sin(q.a),y:q.y||0,z:q.z+metres*Math.cos(q.a),a:q.a};
 const row=[id,start.x,start.y,start.z,start.a,style,0xd44632,93,82,0,0,0,0,0,0,0,0,0,0];
 Object.assign(p,{...start,started:true,zones:true});
 let held=false;
 w.ctx.modules={zone:{get:k=>!held&&k===id?row:null,take(k){assert.equal(k,id);held=true},
   park(q){assert.equal(q[0],id);held=false;return true}}};
 if(prepare){prepare(w,p,start);Object.assign(p,start)}
 w.act(p,'claim',{...start,style,street:id,hp:100});assert(held&&p.ride?.id===id);
 const plan={style,id,site:station.id,route:[[start.x,start.y,start.z],[q.x,q.y||0,q.z]]};
 const car=()=>w.last('car',p).car;
 function ask(){
   w.act(p,'valetPlan',plan);const f=w.last('valetQuote',p);
   assert.ok(f,w.last('error',p)?.text);assert.equal(f.fee,fare(0,f.distance));
   return {site:f.site,id,price:f.fee,token:f.token}
 }
 function open(){
   w.act(p,'workshop',{style,id,site:station.id});
   const quote=w.last('workshop',p);
   assert(quote?.street&&quote.id===id,w.last('error',p)?.text);
   return {style,id,site:station.id,revision:quote.revision,mods:{...quote.mods,paint:4},repair:false,price:quote.parts.paint[4]}
 }
 return {w,p,id,car,plan,ask,open}
}
for(const [style,skip] of [[2,true],[16,true],[3,false]]){
 test('map valet keeps one vehicle, gives back the wheel and never opens the shop · '+style,()=>{
   const {w,p,id,start,car}=privateRide(style),cash=p.cash;
   const route=[[start.x,0,start.z],[start.x+360,0,start.z],[start.x+360,0,start.z+83]];
   const plan={id,site:null,mapRef:8,goal:route.at(-1),name:'自选位置',route};
   w.act(p,'valetPlan',plan);
   const q=w.last('valetQuote',p);
   assert.equal(q?.site,null,w.last('error',p)?.text);assert.equal(q.mapRef,8);
   assert.equal(q.fee,fare(0,443));assert.equal(q.name,'自选位置');
   assert.equal(q.escort,byStyle.get(style).seats===1);
   const order={id,site:null,token:q.token,mapRef:8,price:q.fee};
   for(const altered of [{mapRef:9},{price:1},{site:0},{token:q.token+1}]){
     w.act(p,'valet',{...order,...altered});assert(!car().valet);assert.equal(p.cash,cash)
   }
   w.act(p,'valet',{...order,route:[[0,0,0],[1,0,1]]});w.tick(37);
   assert.equal(p.cash,cash);assert.equal(p.ride.seat,0);assert(car().valet);
   w.tick(15);assert.equal(p.cash,cash-q.fee);assert.equal(p.ride.seat,1);
   assert.equal(car().cab.name,'自选位置');assert.equal(car().cab.site,null);
   w.svc.disconnect(p);w.svc.resume(p);assert.equal(w.last('start',p).ride.id,id);
   if(skip){w.act(p,'skip');w.act(p,'skip')}else w.tick(550);
   const end=w.last('valetEnd',p);
   assert.equal(end?.site,null);assert(end.ready);assert.equal(p.ride.id,id);assert.equal(p.ride.seat,0);
   assert.equal(car().people.length,byStyle.get(style).seats);assert(!car().cab);
   assert.equal(w.last('workshop',p),undefined);
   assert.equal(p.cash,cash-q.fee-(skip?100:0));
   assert.equal(p.x,route.at(-1)[0]);assert.equal(p.z,route.at(-1)[2])
 })
}
test('a taxi can reach the G318 summit, while high points off the surveyed pass are refused',()=>{
 const w=world(),p=w.user('summit'),line=tracks.up.line;
 const route=line.filter((q,i)=>!(i%5)||i===line.length-1).map(q=>q.slice(0,3));
 const [x,y,z]=route[0],goal=route.at(-1);
 Object.assign(p,{x:x+4,y,z,started:true});
 const plan={route,goal,mapRef:4,name:'山顶'};
 const elevated=route.findIndex(q=>q[1]>240);
 for(const delta of [[0,8,0],[55,0,0]]){
   const wrong=route.slice();wrong[elevated]=wrong[elevated].map((v,i)=>v+delta[i]);
   w.act(p,'plan',{...plan,route:wrong});assert(!w.last('fares',p));w.tick(5)
 }
 w.act(p,'plan',plan);const q=w.last('fares',p);
 assert(q&&q.distance>7450&&q.distance<7600,w.last('error',p)?.text);
 assert(q.stop.y>300);assert.equal(q.fares[0],fare(0,q.distance));
 w.act(p,'book',{token:q.token,tier:0});const id=w.last('ok',p).id;
 w.act(p,'board',{id});w.tick(55);w.act(p,'skip');
 assert.equal(p.y,goal[1]);assert.equal(p.x,goal[0]);assert.equal(p.ride,null)
});
test('the room moves an occupied map stop back along the road and quotes the shorter journey',()=>{
 const {w,p,id,start}=privateRide(3),cash=p.cash;
 const other=w.user('kerb',1000,{motor:{garage:{28:{fuel:100,hp:100}}}});
 const x=start.x+600,z=start.z;
 Object.assign(other,{x:x+2,z,started:true});
 w.act(other,'deliver',{style:28,x,z,y:0,a:start.a});
 assert.equal(w.last('car',other).car.owner,other.id);
 const map={id,site:null,mapRef:54};
 w.act(p,'valetPlan',{...map,name:'<街角>',goal:[x,0,z],route:[[start.x,0,z],[x-3,0,z],[x,0,z]]});
 const q=w.last('valetQuote',p);
 assert.equal(q?.distance,594);assert.equal(q.name,'街角');
 assert.equal(q.fee,fare(0,594));assert(Math.abs(q.stop.x-(x-6))<.01);
 w.act(p,'valet',{...map,token:q.token,price:q.fee});w.tick(48);w.act(p,'skip');
 assert.equal(p.ride.id,id);assert.equal(p.ride.seat,0);
 assert(Math.abs(p.x-(x-6))<.01);assert.equal(p.cash,cash-q.fee-100)
});
test('map valet rejects bad routes and unavailable fuel; taxi changes seats after confirmation only',()=>{
 const {w,p,id,start,car}=privateRide(3,0,1),cash=p.cash;
 const goal=[start.x+950,0,start.z],route=[[start.x,0,start.z],goal];
 const plan={id,site:null,mapRef:35,name:'去这里',goal,route};
 for(const parts of [{goal:null},{goal:[1,2,3,4]},{goal:[-9000,0,5400]},{route:[[start.x+5,0,start.z],goal]}]){
   w.act(p,'valetPlan',{...plan,...parts});assert(!w.last('valetQuote',p));w.tick(5)
 }
 w.act(p,'valetPlan',plan);assert.equal(w.last('error',p).reason,'range');
 assert.equal(car().id,id);assert.equal(p.ride.seat,0);assert.equal(p.cash,cash);
 w.tick(6);
 const taxi={park:id,mapRef:36,goal,route:[[start.x+7,0,start.z],goal]};
 w.act(p,'plan',taxi);const q=w.last('fares',p);
 assert.equal(q?.fares[0],fare(0,943),w.last('error',p)?.text);assert.equal(p.ride.id,id);
 for(const park of [undefined,'other']){w.act(p,'book',{token:q.token,tier:0,park});assert.equal(p.ride.id,id)}
 w.act(p,'book',{token:q.token,tier:0,park:id});assert.equal(p.ride,null);
 assert.equal(p.cash,cash);assert.notEqual(w.last('ok',p)?.id,id);
 const cab=w.last('ok',p).id;w.act(p,'board',{id:cab});assert.equal(p.ride.id,cab);
 assert.equal(p.cash,cash-q.fares[0]);w.tick(60);w.act(p,'skip');assert.equal(p.cash,cash-q.fares[0]-100)
});
test('every current road vehicle · a temporary installation survives parking and resume, never sign-out',()=>{
 for(const {style,flight,price,seats,range} of catalog){
   if(flight||style===31||style===11)continue;
   const {w,p,id,car,ask,open}=streetRide(style),start=p.cash,q=ask();
   assert.equal(w.svc.garageCar(p,style),null);
   assert(!car().owner);assert.equal(w.last('valetQuote',p).escort,seats===1);
   w.act(p,'valet',q);w.tick(37);assert.equal(p.cash,start);
   w.tick(23);assert.equal(p.ride.seat,1);assert.equal(p.cash,start-q.price);
   assert.equal(car().id,id);assert.equal(car().owner,null);assert(!p.data.motor.garage[style]);
   w.svc.disconnect(p);w.svc.resume(p);assert.equal(w.last('start',p).ride.seat,1);
   const skip=style%2===0;
   if(skip){w.act(p,'skip');w.act(p,'skip')}else w.tick(260);
   assert(w.last('valetEnd',p)?.ready,'style '+style);assert.equal(p.ride.seat,0);
   const cost=q.price+(skip?skipFee:0);assert.equal(p.cash,start-cost);
   assert.equal(car().people.length,seats);assert.equal(car().id,id);assert(!car().owner);
   const order=open();assert(!p.data.motor.garage[style]);
   w.act(p,'tune',{...order,price:0});assert(!p.data.motor.garage[style]);
   w.act(p,'tune',order);w.act(p,'tune',order);
   assert.equal(p.cash,start-cost-order.price);assert.equal(car().owner,null);
   assert.equal(w.last('fitted',p).cash,p.cash);assert.equal(w.last('fitted',p).street,true);
   assert.equal(w.last('fitted',p).baseColor,0xd44632);
   assert.equal(car().id,id);assert.equal(car().mods.paint,4);assert.equal(car().revision,1);
   assert.equal(car().hp,93);assert(range?car().fuel<82:car().fuel===100);
   w.act(p,'exit',{id});w.tick(1,181);
   assert(!w.last('remove',p),'A parked temporary installation disappeared');
   w.act(p,'board',{id});assert.equal(p.ride?.id,id);
   w.svc.disconnect(p);w.svc.resume(p);
   assert.equal(w.last('start',p).cars.find(item=>item.id===id).mods.paint,4);
   assert.equal(open().revision,1);
   const stored=structuredClone(w.saved.get(p.id));
   assert.deepEqual(stored.motor.garage,{});assert.deepEqual(p.data.motor.garage,{});
   w.svc.leave(p);w.players.delete(p.id);
   assert.equal(car().color,0xd44632);assert.equal(car().mods,undefined);
   const again=w.user(p.id,p.cash,stored),pos={style,x:2,y:0,z:0,a:0};
   assert.deepEqual(again.data.motor.garage,{});
   assert.equal(w.svc.garageCar(again,style),null);
   if(!price){w.act(again,'buy',pos);assert.equal(again.cash,p.cash);assert.match(w.last('error',again).text,/未发售/)}
   w.act(again,'deliver',pos);
   assert.match(w.last('error',again).text,/购买|未发售/);
   assert.equal(again.cash,p.cash)
 }
});
test('a passenger in the old same-model car blocks dispatch and keeps their seat',()=>{
 let passenger,prior;
 const {w,p,plan,ask,open}=streetRide(2,{2:{hp:91,fuel:88,mods:{brakes:1},revision:2}},97,(w,p,q)=>{
   passenger=w.user('old-passenger');
   Object.assign(passenger,q,{started:true});
   w.act(p,'deliver',{style:2,...q,x:q.x+4});prior=w.last('car',p).car.id;
   w.act(p,'board',{id:prior});w.act(passenger,'board',{id:prior});w.act(p,'exit',{id:prior});
   assert.equal(passenger.ride?.seat,1)
 });
 const cash=p.cash;
 w.act(p,'valetPlan',plan);
 assert.match(w.last('error',p).text,/原车仍有乘客/);
 assert.equal(passenger.ride.id,prior);assert.equal(p.cash,cash);
 w.act(passenger,'exit',{id:prior});w.tick(5);
 const q=ask();w.act(p,'valet',q);w.tick(55);w.act(p,'skip');
 const order=open();w.act(p,'tune',order);
 assert.deepEqual(p.data.motor.garage[2].mods,{brakes:1});
 assert.equal(p.data.motor.garage[2].revision,2);
 assert(!w.log.some(([,m])=>m.t==='motor.remove'&&m.id===prior));
 assert.equal(p.cash,cash-q.price-skipFee-order.price)
});
test('street orders never inherit, overwrite or recall a same-model personal car',()=>{
 const {w,p,id,car,ask,open}=streetRide(2,{2:{hp:92,fuel:39,mods:{brakes:2},revision:9}});
 const old=structuredClone(p.data.motor.garage[2]);
 w.act(p,'workshop',{style:2,id,site:null});assert(!w.last('workshop',p));
 w.act(p,'valet',ask());w.tick(285);
 const order=open();assert.equal(order.mods.brakes,undefined);assert.equal(order.revision,0);
 assert(w.last('workshop',p).existing);assert.equal(w.last('workshop',p).baseColor,0xd44632);
 const wallet=p.cash;
 w.act(p,'tune',{...order,mods:{},price:0});
 assert(!car().owner);assert.equal(p.cash,wallet);assert.deepEqual(p.data.motor.garage[2],old);
 p.cash=0;w.act(p,'tune',order);assert.deepEqual(p.data.motor.garage[2],old);
 assert(!car().owner);p.cash=wallet;
 const snapshots=[];
 const pay=w.ctx.pay;w.ctx.pay=(p,...args)=>{snapshots.push(structuredClone(p.data.motor.garage[2]));return pay(p,...args)};
 w.act(p,'tune',order);assert.equal(car().revision,1);assert.deepEqual(car().mods,{paint:4});
 assert.equal(p.cash,wallet-order.price);
 w.act(p,'tune',{...order,revision:1,mods:{...order.mods,paint:5}});
 assert.equal(car().revision,2);assert.equal(car().mods.paint,5);
 assert.deepEqual(snapshots,[old,old]);assert.deepEqual(p.data.motor.garage[2],old);
 w.act(p,'exit',{id});
 w.act(p,'deliver',{style:2,x:p.x+7,y:p.y,z:p.z,a:p.a});
 assert.equal(car().owner,p.id);assert.notEqual(car().id,id);
 for(const [key,value] of Object.entries(old))assert.deepEqual(car()[key],value,key)
});
test('street repairs and free restoration do not grant a garage slot or replace the original paint',()=>{
 const {w,p,car,ask,open}=streetRide();
 w.act(p,'valet',ask());w.tick(285);
 const order=open(),quote=w.last('workshop',p),cash=p.cash;
 w.act(p,'tune',{...order,repair:true,mods:{},price:quote.repair});
 assert.equal(car().hp,100);assert.equal(car().color,quote.baseColor);
 const mods={wide:1,front:1,rear:1,exhaust:1};
 const price=Object.keys(mods).reduce((sum,name)=>sum+quote.parts[name][1],0);
 w.act(p,'tune',{...order,revision:1,price,mods});
 assert.deepEqual(car().mods,mods);assert.equal(car().color,quote.baseColor);
 w.act(p,'tune',{...order,revision:2,price:0,mods:{}});
 assert.deepEqual(car().mods,{});assert.equal(car().revision,3);
 assert.equal(p.cash,cash-quote.repair-price);assert.deepEqual(p.data.motor.garage,{})
});
test('installations never replace a player’s stored car or leak a room token to other drivers',()=>{
 const {w,p,id,car,ask,open}=streetRide(2,{2:{hp:77,fuel:33,mods:{brakes:2},revision:7}});
 const garage=structuredClone(p.data.motor.garage);
 p.data.field={orbs:{slots:[{group:'vehicle',style:2,owned:true}]}};
 w.act(p,'valet',ask());w.tick(285);
 const order=open();w.act(p,'tune',order);
 assert.equal(car().mods.paint,4);assert(!Object.hasOwn(car(),'sessionKit'));
 assert.deepEqual(p.data.motor.garage,garage);
 w.act(p,'exit',{id});w.act(p,'workshop',{style:2,site:null});
 assert.match(w.last('error',p).text,/精灵球/);
 const other=w.user('second');
 Object.assign(other,{x:p.x,y:p.y,z:p.z,a:p.a,started:true});
 w.act(other,'board',{id});assert.equal(other.ride.id,id);
 w.act(other,'workshop',{id,style:2,site:0});assert(!w.last('workshop',other));
 assert.match(w.last('error',other).text,/临时配件/);
 w.svc.leave(p);
 assert.equal(other.ride.id,id);assert.equal(w.last('car',other).car.color,0xd44632);
 w.act(other,'workshop',{id,style:2,site:0});
 const quote=w.last('workshop',other);
 assert.equal(quote.revision,0);assert.deepEqual(quote.mods,{});
 assert.deepEqual(p.data.motor.garage,garage)
});
test('quote length follows roads and cancellation cannot mint an owned street car',()=>{
 const {w,p,id,ask,car}=streetRide(),q=ask();
 assert(streetRide(2,{},1150).ask().price>q.price);
 const cash=p.cash;w.act(p,'valet',q);w.tick(13);w.act(p,'exit',{id});w.tick(36);
 assert.equal(p.cash,cash);assert(!p.data.motor.garage[2]);assert(!car().owner)
});
for(const [body,skip] of [[3,true],[28,false],[11,false],[11,true]])test('private driver, model '+body+': '+(skip?'paid skip':'actual drive')+' followed by a free workshop preview',()=>{
 const {w,p,id,style,plan,target,ask,car,start}=privateRide(body,skip?17:0);
 const cash=p.cash,request=ask();
 w.act(p,'valet',request);
 assert.equal(car().valet.take-car().valet.at,3800);
 assert.equal(car().valet.path,undefined);
 w.tick(37);
 assert.equal(p.cash,cash);assert.equal(p.ride.seat,0);
 w.tick(1);assert.equal(p.ride.seat,1);
 assert.equal(car().id,id);assert.equal(car().owner,p.id);assert.equal(car().cab.valet,true);
 assert.equal(p.cash,cash-request.price);
 w.act(p,'valet',request);w.act(p,'wheel',{id});assert.equal(p.ride.seat,1);
 w.tick(24);
 assert.ok(Math.hypot(p.x-start.x,p.z-start.z)>3);
 if(skip){w.act(p,'skip');w.act(p,'skip')}
 else w.tick(280);
 const done=w.last('valetEnd',p);
 assert.equal(done?.ready,true);assert.equal(done.skip,skip);
 assert.deepEqual(p.ride,{id,style,seat:0});
 assert.ok(Math.hypot(p.x-target.x,p.z-target.z)<.01);
 assert.equal(p.cash,cash-request.price-(skip?skipFee:0));
 assert.equal(car().cab,null);assert.equal(car().hp,81);
 const metres=w.last('valetQuote',p).distance;
 assert.ok(Math.abs(car().fuel-(100-100*metres/byStyle.get(style).range))<.02);
 assert.equal(p.data.motor.garage[style].fuel,car().fuel);
 w.act(p,'workshop',{style,id,site:plan.site});
 assert.equal(w.last('workshop',p).id,id);
});
for(const why of ['cancel','disconnect','no cash','stale','driver left'])test('no dispatch charge after '+why,()=>{
 const {w,p,id,ask,car}=privateRide();
 const q=ask();
 w.act(p,'valet',why==='stale'?{...q,price:0}:q);
 w.tick(10);
 if(why==='cancel')w.act(p,'exit',{id});
 if(why==='disconnect')p.disconnected=100000;
 if(why==='no cash')p.cash=q.price-1;
 if(why==='driver left')p.hp=0;
 const cash=p.cash;w.tick(70);assert.equal(p.cash,cash);assert(!car().cab);assert(!car().valet)
});
test('no takeover, forged destination, unsafe energy, occupied seat or free skip',()=>{
 const {w,p,id,ask,car,plan}=privateRide();
 w.act(p,'valetPlan',{...plan,site:17});
 assert(!w.last('valetQuote',p));
 w.tick(6);w.act(p,'valetPlan',{...plan,route:[plan.route[0],[0,0,0]]});
 assert(!w.last('valetQuote',p));w.tick(6);
 const q=ask(),other=w.user('other');
 Object.assign(other,{x:p.x,y:p.y,z:p.z,started:true});
 w.act(other,'valet',q);assert(!car().valet);
 w.act(p,'valet',q);w.act(other,'board',{id});assert(!other.ride);
 w.tick(47);w.act(other,'board',{id});assert(!other.ride);
 p.cash=skipFee-1;w.act(p,'skip');assert.equal(p.ride.seat,1);assert.equal(p.cash,skipFee-1);
 w.tick(300);assert.equal(p.ride.seat,0);assert.equal(p.cash,skipFee-1);
 for(const [style,fuel] of [[16,.1],[3,.1]]){
   const e=privateRide(style,0,fuel);e.w.act(e.p,'valetPlan',e.plan);assert(!e.w.last('valetQuote',e.p))
 }
});
test('one-seaters use the accompanying scooter and never gain a permanent seat',()=>{
 for(const style of [15,16,20,21])for(const op of ['skip','exit','drive']){
   const {w,p,car,id,ask}=privateRide(style),q=ask(),initial=p.cash;
   assert.equal(w.last('valetQuote',p).escort,true);
   w.act(p,'valet',q);w.tick(57);
   assert.equal(p.ride.seat,1);assert.equal(car().cab.escort,true);
   assert.equal(p.cash,initial-q.price);
   w.svc.resume(p);
   const ride=w.last('start',p);
   assert.equal(ride.ride.seat,1);
   if(op==='drive')w.tick(265);
   else w.act(p,op,{id});
   assert.equal(car().people.length,1);
   assert.equal(p.cash,initial-q.price-(op==='skip'?skipFee:0));
   if(op==='exit'){assert(!p.ride);continue}
   assert.equal(w.last('valetEnd',p).ready,true);assert.equal(p.ride.seat,0);
   assert.equal(w.last('car',p).car.people[0],p.id);
   if(style===15)assert.equal(car().fuel,100)
 }
});
test('an occupied workshop cannot be skipped into, releasing the bay lets the original owner finish',()=>{
 const {w,p,id,target,ask,car}=privateRide(28,17),q=ask();
 w.act(p,'valet',q);w.tick(50);assert.equal(p.ride.seat,1);
 const other=w.user('bay',1000,{motor:{garage:{28:{fuel:100,hp:100}}}});
 Object.assign(other,{x:target.x+2,z:target.z,started:true});
 w.act(other,'deliver',{style:28,x:target.x,z:target.z,y:0,a:target.a});
 const parked=w.last('car',other).car;
 assert.notEqual(parked.id,id);assert.equal(parked.owner,other.id);
 const cash=p.cash;
 w.act(p,'skip');assert.equal(p.cash,cash);assert.equal(p.ride.seat,1);
 assert.match(w.last('error',p).text,/占用/);
 w.svc.leave(other);w.players.delete(other.id);
 w.act(p,'skip');assert.equal(p.cash,cash-skipFee);
 assert.equal(p.ride.seat,0);assert.equal(car().id,id);assert.equal(w.last('valetEnd',p).ready,true);
});
test('resuming an active valet journey retains passenger seat, fuel, route and original bill',()=>{
 const {w,p,id,ask}=privateRide(),q=ask();
 w.act(p,'valet',q);w.tick(62);const cash=p.cash;
 p.disconnected=104000;w.svc.disconnect(p);w.tick(8);p.disconnected=0;w.svc.resume(p);
 const m=w.last('start',p),car=m.cars.find(c=>c.id===id);
 assert.equal(m.ride.seat,1);assert(car.cab.valet);assert(car.cab.remaining>0);
 assert(!car.cab.path);assert(car.fuel<100);
 w.tick(320);assert.equal(p.ride.seat,0);assert.equal(p.cash,cash);
});
test('leaving a moving valet car ends only that trip and stores the distance already driven',()=>{
 const {w,p,id,style,car,ask,target}=privateRide(3,17);
 const initial=p.cash,q=ask();
 w.act(p,'valet',q);w.tick(70);
 assert.equal(p.ride.seat,1);
 w.act(p,'exit',{id});w.act(p,'skip');w.tick(240);
 assert.equal(p.ride,null);
 assert.equal(car().cab,null);
 assert.equal(car().owner,p.id);
 assert.equal(p.cash,initial-q.price);
 assert.equal(w.last('valetEnd',p),undefined);
 assert.ok(Math.hypot(p.x-target.x,p.z-target.z)>20);
 assert.ok(car().fuel<100);
 assert.equal(car().fuel,p.data.motor.garage[style].fuel)
});
test('a bay taken after dispatch returns the wheel before the obstruction without a skip charge',()=>{
 const {w,p,id,ask,target,car}=privateRide(28,17);
 const initial=p.cash,q=ask();
 w.act(p,'valet',q);w.tick(60);
 const other=w.user('bay',1000,{motor:{garage:{28:{fuel:100,hp:100}}}});
 Object.assign(other,{x:target.x+2,z:target.z,started:true});
 w.act(other,'deliver',{style:28,x:target.x,z:target.z,y:0,a:target.a});
 assert.equal(w.last('car',other).car.owner,other.id);
 w.tick(300);
 assert.equal(w.last('valetEnd',p)?.ready,false);
 assert.equal(p.ride.id,id);assert.equal(p.ride.seat,0);
 assert.equal(car().cab,null);
 assert.ok(Math.hypot(p.x-target.x,p.z-target.z)>4.9);
 assert.equal(p.cash,initial-q.price)
});
function rack(visit){
 for(let i=0;i<5;i++)visit(['cb.p0.'+i,-196.18-((i*5+2)%7-3)*.034,0,179.8-(i-2)*.978,
    -Math.PI/2+((i*3+2)%5-2)*.023,15,0,100,100,0])
}
test('software park: the five Tuoxin East Street dockless bikes do not block workshop entry',()=>{
 const {w,p,ask,target}=privateRide(28,0);
 w.ctx.modules={zone:{nearbyCars:(x,z,r,visit)=>rack(visit)}};
 w.act(p,'valet',ask());
 w.tick(320);
 assert.equal(w.last('valetEnd',p)?.ready,true);
 assert(Math.hypot(p.x-target.x,p.z-target.z)<.03);
});
test('each workshop accepts both a two-seat truck and a four-seat EV through its own driveway',()=>{
 const shops=sites.filter(s=>s.kind==='shop');
 assert.ok(shops.length>=18);
 for(const site of shops)for(const style of [3,28]){
   const {w,p,id,target,ask,car}=privateRide(style,site.id);
   const label='workshop '+site.id+' style '+style,initial=p.cash;
   w.ctx.modules={zone:{nearbyCars:(x,z,r,visit)=>rack(visit)}};
   const q=ask();
   w.act(p,'valet',q);w.tick(55);
   assert.deepEqual(p.ride,{id,style,seat:1},label);
   w.tick(275);
   const receipt=w.last('valetEnd',p);
   assert.equal(receipt?.ready,true,label);
   assert.equal(receipt.site,site.id,label);
   assert.equal(receipt.cash,initial-q.price,label);
   assert.equal(receipt.skip,false,label);
   assert.deepEqual(p.ride,{id,style,seat:0},label);
   assert.ok(Math.hypot(p.x-target.x,p.z-target.z)<.03,label);
   assert.equal(p.data.motor.garage[style].fuel,car().fuel,label);
   w.act(p,'workshop',{id,style,site:site.id});
   assert.equal(w.last('workshop',p)?.id,id,label)
 }
});
// Keep the regression for the old corner. A player can leave a cycle in
// exactly this spot even after the unoccupied rental racks have moved.
function parkedAtCorner(visit){
 for(let i=0;i<5;i++)visit(['cb.p0.'+i,-175.63+((i*5+2)%7-3)*.034,0,177.3+(i-2)*.978,
    Math.PI/2+((i*3+2)%5-2)*.023,15,0,100,100,0])
}
test('software park: same corner, parked bikes vs a real occupied bay',()=>{
 const c={id:3,style:28,x:-173.313,y:0,z:164.347,a:3.62,speed:2};
 const zone={nearbyCars:(x,z,r,visit)=>parkedAtCorner(visit)};
 const a=3.142;
 const path=waypoints({id:0,x:-172.8-10.4*Math.sin(a),z:172.7+10.4*Math.cos(a),a});
 path.forEach((p,i)=>{const n=path[i+1];if(n){p.a=Math.atan2(n.x-p.x,p.z-n.z);p.d=Math.hypot(n.x-p.x,n.z-p.z)}});
 const v={path,step:2,into:.35,remaining:9};
 const cars=new Map([[c.id,c]]);
 // Production cabStep calls this blocked at less than one centimetre.
 assert(cabTraffic(c,v,.05,1000,cars,zone).room<.01);
 assert.equal(drivewayTraffic(c,v,cars,zone).room,Infinity);
 const other={...path.at(-1),id:7,hp:90,style:28};
 cars.set(7,other);
 const blocked=drivewayTraffic(c,v,cars,zone);
 assert.equal(blocked.blocker,other);assert(blocked.room<v.remaining-4);
 other.y=9;assert.equal(drivewayTraffic(c,v,cars,zone).room,Infinity)
});
