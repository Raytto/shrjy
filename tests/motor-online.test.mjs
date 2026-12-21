import test from 'node:test';
import assert from 'node:assert/strict';
import create from '../hosting/online/motor.mjs';
import sites from '../hosting/online/motor-stops.mjs';
import {partsFor} from '../hosting/online/motor-tuning.mjs';
import {byStyle,catalog,fare,repairFee,refill} from '../hosting/online/motor-market.mjs';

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
const at=(style=0,x=4,z=0)=>({style,x,y:0,z,a:0,hp:100,color:16840});
const route={name:'天府三街',route:[[4,0,0],[4,0,-100],[120,0,-100],[120,0,-150]]};

test('a saved charge travels twice as far, with the same refill price',()=>{
 for(const [style,km] of [[0,28.8],[28,28.8],[16,3.6],[26,40],[31,20],[35,28]])
   assert.equal(byStyle.get(style).range,km*1000);
 for(const spec of catalog){
   if(spec.flight||spec.power==='pedal')assert.equal(spec.range,0);
   else assert.ok(spec.range>0)
 }
 const ev=byStyle.get(28),gas=byStyle.get(0);
 assert.equal(refill(ev,0,'charge').cost,123);assert.equal(refill(gas,0,'fuel').cost,384);
 const w=world(),p=w.user('range',590000);
 w.act(p,'buy',at(28));const id=w.last('car').car.id;w.act(p,'board',{id});
 for(let i=0;i<144;i++){p.x+=50;w.tick()}
 w.act(p,'exit',{id});
 assert.ok(Math.abs(p.data.motor.garage[28].fuel-75)<.01);
 const stored=structuredClone(w.saved.get(p.id));
 w.svc.leave(p);const q=w.user('reopen',p.cash,stored);
 assert.ok(Math.abs(q.data.motor.garage[28].fuel*ev.range/100-21600)<1);
});
test('weekend loans are not a payable service vehicle or a ride-hailing car',()=>{
 const w=world(),p=w.user('loan'),site=sites.find(s=>s.kind==='shop');
 Object.assign(p,{started:true,x:site.x,z:site.z,y:site.y||0});
 const cash=p.cash;
 assert.equal(w.svc.weekendRide(p,35),true);
 const id=p.ride.id;
 assert.ok(w.svc.weekendDriving(p));
 assert.equal(w.svc.raceCar(p),null);
 w.act(p,'wear',{id,hp:55});
 w.act(p,'rates',{site:site.id,id,style:35});assert.match(w.last('error',p).text,/主办方/);
 w.act(p,'service',{site:site.id,id,style:35,action:'repair'});assert.match(w.last('error',p).text,/主办方/);
 w.act(p,'driver',{action:'list'});assert.match(w.last('driver',p).error,/活动用车/);
 assert.equal(cash,p.cash);assert.deepEqual(p.data.motor.garage,{});
 assert.equal(w.svc.weekendDrop(p),true);assert.equal(w.svc.weekendDriving(p),false);
});

test('new garage, city service points and model-aware quotes',()=>{
 const w=world(),p=w.user('A',50);
 const init=w.last('start',p);
 assert.deepEqual(init.garage,{});
 assert.equal(init.sites.length,sites.length);
 assert.equal(sites.filter(s=>s.ref).length,53);
 assert.equal(sites.filter(s=>s.bay).length,12);
 assert.equal(new Set(sites.map(s=>s.id)).size,sites.length);
 assert.deepEqual(new Set(sites.map(s=>s.kind)),new Set(['dealer','charge','fuel','shop','wash']));
 assert(sites.filter(s=>s.kind==='wash').length>=10);
 assert.equal(catalog.length,byStyle.size);
 assert.equal(byStyle.get(28).price,219900);
 assert.equal(byStyle.get(27).price,235500);
 assert.equal(byStyle.get(25).price,9860000);
 assert.equal(byStyle.get(0).price,399600);
 assert.equal(byStyle.get(6).price,25000000);
 assert(fare(0,2000)<fare(0,6200)&&fare(1,2000)<fare(2,2000));
 assert.equal(repairFee(byStyle.get(25),0),5000);
 assert(repairFee(byStyle.get(0),92)<500);
 assert(repairFee(byStyle.get(25),90)>repairFee(byStyle.get(0),90));
 assert.equal(refill(byStyle.get(28),13,'fuel'),null);
 assert.equal(refill(byStyle.get(0),13,'charge'),null);
 w.act(p,'buy',at());assert.equal(p.cash,50);assert.deepEqual(p.data.motor.garage,{});
});

test('wash bays charge one wash without changing fuel or repairing the car',()=>{
 const w=world(),p=w.user('owner'),spot=sites.find(o=>o.kind==='wash'),style=28;
 assert(spot.front&&spot.front.depth>=7);
 Object.assign(p,{started:true,x:spot.front.x,z:spot.front.z});
 w.act(p,'buy',at(style,p.x+3,p.z));
 const id=w.last('car',p).car.id;w.act(p,'board',{id});
 const bill={id,style,site:spot.id,action:'wash',price:30},before=p.cash;
 w.act(p,'rates',{style,site:spot.id});assert.equal(w.last('rates',p).wash,30);
 for(const bad of [{price:1},{id:-1},{action:'fill'},{site:null},{site:0}]){
   w.act(p,'service',{...bill,...bad});assert.equal(p.cash,before)
 }
 p.cash=29;w.act(p,'service',bill);assert.equal(p.cash,29);
 p.cash=before;w.act(p,'service',bill);assert.equal(p.cash,before-30);
 const clean=w.last('car',p).car;
 assert.equal(clean.fuel,100);assert.equal(clean.hp,100);assert.equal(clean.wash.at,100000);
 w.act(p,'service',bill);assert.equal(p.cash,before-30);
 w.tick(303);
 w.act(p,'service',bill);assert.equal(p.cash,before-60)
});

test('street shop transfers only a personal vehicle to the nearest validated bay; quote, repair and save are authoritative',()=>{
 const w=world(),p=w.user('owner',1e6,{motor:{garage:{35:{hp:81,fuel:45,color:12345}}}});
 p.started=true;
 w.act(p,'workshop',{style:35,site:null,x:20000,z:18000});
 const q=w.last('workshop',p),station=sites[q.site];
 assert(station.kind==='shop'&&station.front.x===p.x&&p.z===station.front.z&&p.a===station.front.a&&station.id===0);
 assert.equal(q.parts.wing.length,2);assert.equal(q.fuel,45);assert.equal(p.ride.id,q.id);
 const start=p.cash,base={style:35,site:q.site,id:q.id,revision:0,repair:true};
 const mods={paint:6,stripe:4,rim:2,rubber:2,brakes:2,bias:3,engine:2,wing:1,spring:1};
 const price=Object.entries(mods).reduce((sum,[k,v])=>sum+q.parts[k][v],q.repair);
 const bill={...base,price,mods};
 for(const change of [{price:1},{price:price-.5},{id:888},{site:999},{revision:1},
       {mods:{wing:2}},{mods:{paint:-1}},{mods:{engine:'3'}},{mods:{extra:4}},{mods:[]} ]){
   w.act(p,'tune',{...bill,...change});assert.equal(p.cash,start);assert(!w.last('fitted',p))
 }
 p.cash=price-1;w.act(p,'tune',bill);assert.equal(p.cash,price-1);
 assert(!p.data.motor.garage[35].mods);assert.equal(p.data.motor.garage[35].hp,81);
 p.cash=price;w.act(p,'tune',bill);assert.equal(p.cash,0);
 const fitted=w.last('fitted',p);assert.equal(fitted.revision,1);
 assert.equal(fitted.hp,100);assert.equal(fitted.fuel,45);
 assert.equal(fitted.color,q.finishes[6]);assert.deepEqual(fitted.mods,mods);
 assert.deepEqual(w.last('car').car.mods,mods);
 p.cash=start;
 w.svc.handle(p,{t:'motor.tune',seq:p.seq,...bill});
 w.act(p,'tune',bill);assert.equal(p.cash,start);
 w.act(p,'exit',{id:q.id,hp:100});
 w.svc.leave(p);
 const w2=world(),again=w2.user('owner',p.cash,w.saved.get(p.id));
 const saved=again.data.motor.garage[35];
 assert.equal(saved.color,q.finishes[6]);assert.deepEqual(saved.mods,mods);
 assert.equal(saved.fuel,45);assert.equal(saved.revision,1);
 w2.act(again,'deliver',at(35));
 const live=w2.last('car').car;
 assert.deepEqual(live.mods,mods);assert.equal(live.color,q.finishes[6])
});
test('street shop drive-in, vehicle-specific parts and ownership, activity loan isolation',()=>{
 const w=world(),p=w.user('driver',150000),b=w.user('other',150000);
 p.started=b.started=true;
 w.act(p,'workshop',{style:35,site:null});assert(!w.last('workshop'));assert(!p.ride);
 w.act(p,'buy',at(15));const c=w.last('car').car;
 w.act(p,'board',{id:c.id});assert(p.ride);
 w.act(p,'workshop',{style:15,id:c.id,site:0});assert(!w.last('workshop'));
 const spot=sites[0];Object.assign(p,{x:spot.x,y:0,z:spot.z});
 w.tick(35);
 w.act(p,'workshop',{style:15,id:c.id,site:0});
 const q=w.last('workshop');assert(q&&q.id===c.id);assert(!q.parts.engine&&!q.parts.wing&&!q.parts.bias);
 assert.equal(w.svc.weekendRide(p,35),false);
 w.act(p,'exit',{id:c.id,hp:100});
 const before=structuredClone(p.data.motor.garage),balance=p.cash;
 p.x+=5;
 assert(w.svc.weekendRide(p,35));const loan=w.last('car').car;
 assert.equal(loan.weekend,p.id);assert.equal(loan.owner,null);
 Object.assign(b,{x:p.x,y:p.y,z:p.z});w.act(b,'board',{id:loan.id});
 assert.equal(b.ride,null);assert(w.svc.weekendDrop(p));assert(!p.ride);
 assert(w.svc.weekendRide(p,15));w.svc.disconnect(p);
 assert(!p.ride);assert(!w.svc.weekendDrop(p));assert.equal(p.cash,balance);
 assert.deepEqual(p.data.motor.garage,before)
});
test('the workshop recognizes exactly the road fleet and rejects an incompatible stored kit',async()=>{
 const {partsFor,restoreParts,fitParts}=await import('../hosting/online/motor-tuning.mjs');
 for(const s of catalog){
   const book=partsFor(s.style);assert.equal(!!book,!!s.price&&!s.flight);
   if(!book)continue;
   const keys=Object.keys(book),all=Object.fromEntries(keys.map(k=>[k,book[k].length-1]));
   assert.deepEqual(fitParts(book,all),all);
   const valid=restoreParts(s,{revision:1,mods:all});assert.deepEqual(valid.mods,all);
   assert.deepEqual(restoreParts(s,{revision:1,mods:{paint:124}}),{color:s.color});
   assert(fitParts(book,JSON.parse('{"__proto__":3}'))===null)
 }
});
test('permanent forecourts charge the live driver at the server price and reject roadside requests',()=>{
 for(const {x,z,a,kind,id:site} of sites.filter(s=>s.bay)){
   const w=world(),p=w.user('A'),style=kind==='fuel'?0:28;
   Object.assign(p,{x,y:0,z,a});
   w.act(p,'claim',{...at(style,x,z),a});
   const id=p.ride?.id;assert.ok(id,'seat at '+site);
   const args={id,style,site};
   p.x=x+31;w.act(p,'rates',args);
   assert.equal(w.last('rates',p),undefined,'range check '+site);
   p.x=x;w.act(p,'rates',args);
   const bill=w.last('rates',p);assert.equal(bill.kind,kind);assert(bill.fill>0);
   const cash=p.cash;
   w.act(p,'service',{...args,action:'fill',price:bill.fill+1});
   assert.equal(p.cash,cash);
   w.act(p,'service',{...args,action:'fill',price:bill.fill});
   assert.equal(p.cash,cash-bill.fill);
   assert.equal(w.last('car').car.fuel,100);
   w.act(p,'service',{...args,action:'fill',price:bill.fill});
   assert.equal(p.cash,cash-bill.fill)
 }
});
test('claim exclusivity, four seats, passenger motion, disconnect and seat reuse',()=>{
 const w=world(),[a,b,c,d,e]=Array.from('abcde',id=>w.user(id));
 w.act(a,'claim',at());
 const id=a.ride.id;
 assert.equal(a.ride.seat,0);
 const initial=w.last('car').car;
 assert(initial.fuel>=8&&initial.fuel<=98);
 w.act(b,'claim',at());assert.equal(b.ride,null);
 for(const p of [b,c,d,e])w.act(p,'board',{id});
 assert.deepEqual([b,c,d,e].map(p=>p.ride?.seat),[1,2,3,undefined]);
 a.x+=11;a.z-=9;w.tick();assert.equal(c.x,a.x);assert.equal(c.z,a.z);
 const old=w.last('frame',a).list[0];
 assert(old[6]<initial.fuel);
 w.act(d,'wear',{id,hp:1});
 w.svc.resume(a);assert.equal(w.last('start',a).cars[0].hp,100);
 w.svc.leave(c);w.players.delete(c.id);w.tick(22);
 Object.assign(e,{x:a.x,z:a.z});w.act(e,'board',{id});assert.equal(e.ride.seat,2);
 w.svc.leave(a);assert.equal(a.ride,null);
 w.act(b,'exit',{id});w.act(b,'board',{id});assert.equal(b.ride.seat,0);
 w.act(b,'wear',{id,hp:0});assert.equal(b.ride,null);assert.equal(e.ride,null);assert.equal(d.ride,null);
 assert.equal(w.last('remove').id,id);
});
test('armoured carrier is private, single-seat, priced just below the jet and retains wear and fuel after login',()=>{
 const w=world(),spec=byStyle.get(11),jet=byStyle.get(19);
 assert.equal(spec.price,18000000);assert.equal(spec.delivery,150);
 assert.equal(Math.max(...catalog.filter(m=>m.price<jet.price).map(m=>m.price)),spec.price);
 assert.deepEqual(Object.keys(partsFor(11)),['paint','brakes','engine']);
 const p=w.user('owner',spec.price+340),q=w.user('guest',spec.price-1);
 w.act(q,'buy',at(11));assert.equal(q.cash,spec.price-1);assert(!q.data.motor.garage[11]);
 w.act(p,'buy',at(11));const id=w.last('car',p).car.id;
 assert.equal(p.cash,340);w.act(p,'buy',at(11));assert.equal(p.cash,340);
 w.act(q,'board',{id});assert(!q.ride);
 w.act(p,'board',{id});assert.deepEqual(p.ride,{id,style:11,seat:0});
 w.act(q,'board',{id});assert(!q.ride);
 p.a=1.276;w.tick();w.svc.resume(q);
 const visible=w.last('start',q).cars.find(c=>c.id===id);
 assert.equal(visible.a,p.a);assert.equal(visible.speed??0,0);assert.equal(visible.fuel,100);
 p.x+=spec.range*.125;w.tick();w.act(p,'wear',{id,hp:76});w.act(p,'exit',{id});
 w.svc.leave(p);w.players.delete(p.id);
 const r=w.user(p.id,p.cash,w.saved.get(p.id));
 w.act(r,'deliver',at(11,-6));
 const copy=w.last('car',r).car;
 assert.equal(copy.owner,r.id);assert.notEqual(copy.id,id);assert.equal(copy.hp,76);
 assert.equal(copy.fuel,87.5);assert.equal(r.cash,190);
 w.act(r,'deliver',{...at(11),seq:1});assert.equal(r.cash,190)
});
test('payment replay, real vehicle range, collision wear, persistence and priced repair',()=>{
 const w=world(),p=w.user('owner'),q=w.user('visitor');
 const model=byStyle.get(28),price=model.price,cash=p.cash;
 w.act(p,'buy',at(28));const id=w.last('car').car.id;
 assert.equal(p.cash,cash-price);
 w.act(q,'board',{id});assert.equal(q.ride,null);
 w.act(p,'buy',at(28));assert.equal(p.cash,cash-price);
 w.act(p,'board',{id});w.act(q,'board',{id});
 assert.equal(q.ride.seat,1);
 p.x+=model.range*.125;w.tick();
 w.act(p,'wear',{id,hp:65});
 w.act(p,'wear',{id,hp:100});
 assert.equal(p.data.motor.garage[28].hp,65);
 w.act(p,'exit',{id});assert.equal(p.data.motor.garage[28].fuel,87.5);
 const noCharge=p.cash;
 w.act(p,'deliver',at(28,p.x+4));assert.equal(p.cash,noCharge);
 w.svc.leave(p);assert.equal(q.ride,null);
 w.players.delete(p.id);
 const r=w.user(p.id,p.cash,w.saved.get(p.id));
 w.act(r,'deliver',at(28));const next=w.last('car').car;
 assert.equal(next.hp,65);assert.equal(next.fuel,87.5);
 assert.equal(r.cash,p.cash-model.delivery);
 const balance=r.cash;
 w.act(r,'deliver',{...at(28),seq:1});assert.equal(r.cash,balance);
 w.act(r,'rates',{style:28,site:null});
 const bill=w.last('rates',r);
 assert.equal(bill.repair,repairFee(model,65));
 w.act(r,'service',{style:28,site:null,price:1,action:'repair'});
 assert.equal(r.cash,balance);assert.equal(r.data.motor.garage[28].hp,65);
 w.act(r,'service',{style:28,site:null,price:bill.repair,action:'repair'});
 assert.equal(r.data.motor.garage[28].hp,100);
 assert.equal(r.cash,balance-bill.repair);
 w.act(r,'service',{style:28,site:null,price:bill.fill,action:'fill'});
 assert.equal(r.data.motor.garage[28].fuel,100);
 assert.equal(r.cash,balance-bill.repair-bill.fill);
});
test('only near a suitable pump, no driving after depletion, paid energy and repair',()=>{
 const w=world(),p=w.user('A'),s=byStyle.get(0);
 const gas=sites.find(o=>o.kind==='fuel'),ev=sites.find(o=>o.kind==='charge');
 w.act(p,'buy',at());const id=w.last('car').car.id;w.act(p,'board',{id});
 w.act(p,'rates',{style:0,site:gas.id});assert(!w.last('rates',p));
 p.x=ev.x;p.z=ev.z;w.tick(25);
 w.act(p,'rates',{style:0,site:ev.id});assert.equal(w.last('rates',p).fill,0);
 p.x=gas.x;p.z=gas.z;w.tick(25);
 w.act(p,'wear',{id,hp:90});
 w.act(p,'rates',{style:0,site:gas.id});
 const bill=w.last('rates',p);assert(bill.fill&&bill.repair);
 const cash=p.cash;
 w.act(p,'service',{id,style:0,site:gas.id,action:'repair',price:bill.repair});
 w.act(p,'service',{id,style:0,site:gas.id,action:'fill',price:bill.fill});
 assert.equal(p.cash,cash-bill.fill-bill.repair);
 assert.equal(p.data.motor.garage[0].hp,100);assert.equal(p.data.motor.garage[0].fuel,100);
 p.x+=s.range+1;w.tick();
 assert.equal(p.data.motor.garage[0].fuel,0);
 assert.equal(w.svc.moveAllowed(p,{x:p.x+1,z:p.z}),false);
 w.act(p,'rates',{style:0,site:null});
 const top=w.last('rates',p).top;
 w.act(p,'service',{style:0,site:null,action:'top',price:top});
 assert.equal(p.data.motor.garage[0].fuel,25);
 assert.equal(w.svc.moveAllowed(p,{x:p.x+1,z:p.z}),true);
});
test('a real fuel-out has one finite coast with no warp and no renewal on resume or reseating',()=>{
 for(const stop of ['idle','time','exit','distance']){
   const w=world(),p=w.user('A',5000,{motor:{garage:{0:{hp:100,fuel:.01}}}});
   w.act(p,'deliver',at());const id=w.last('car').car.id;
   w.act(p,'board',{id});const shift=p.shift;
   p.x+=1.5;w.tick();
   assert.equal(w.last('car').car.coasting,true);
   assert.equal(w.last('car').car.fuel,0);
   assert.equal(p.shift,shift);
   const allowed=dx=>w.svc.moveAllowed(p,{...p,x:p.x+dx});
   assert(allowed(1)&&!allowed(80));
   p.x++;w.tick();w.svc.resume(p);
   assert(w.last('start',p).cars[0].coasting);
   if(stop==='time'){
     for(let i=0;i<100;i++){if(allowed(.05))p.x+=.05;w.tick()}
   }else if(stop==='exit'){
     w.act(p,'exit',{id});w.act(p,'board',{id});assert.equal(p.ride.seat,0)
   }else if(stop==='distance'){
     for(let n=0;n<60&&allowed(1);n++){p.x++;w.tick()}
   }else w.tick(18);
   assert(!allowed(1),stop);
   w.tick(18);
   assert.equal(p.shift,shift);
   assert(!w.last('car').car.coasting);
   assert.equal(p.data.motor.garage[0].fuel,0)
 }
});
test('taxi: prepare for bends and turn progressively without changing the quotation',()=>{
 const w=world(),p=w.user('A',100);
 w.act(p,'plan',route);const quote=w.last('fares',p);
 assert.equal(quote.distance,266);
 w.act(p,'book',{token:quote.token,tier:0});
 w.act(p,'board',{id:w.last('ok',p).id});
 let x=p.x,z=p.z,yaw=p.a,peak=0,step=0,turning=0,miss=Infinity,near=0;
 for(let i=0;i<950&&p.ride;i++){
   w.tick(1,.05);if(!p.ride)break;
   const da=Math.abs(Math.atan2(Math.sin(p.a-yaw),Math.cos(p.a-yaw)));
   peak=Math.max(peak,da);step=Math.max(step,Math.hypot(p.x-x,p.z-z));
   const d=Math.hypot(p.x-4,p.z+100);
   miss=Math.min(miss,d);
   if(d<10&&p.a>.05&&p.a<Math.PI/2-.05)turning++;
   if(d<3)near=Math.max(near,Math.hypot(p.x-x,p.z-z)/.05);
   yaw=p.a;x=p.x;z=p.z
 }
 assert.ok(peak<=.145,'peak yaw change over 50 ms: '+peak);
 assert.ok(step<=1.11&&miss<=1.06&&turning>=8&&near<10,JSON.stringify({step,miss,turning,near}));
 assert.equal(p.ride,null);assert.equal(p.x,120);assert.equal(p.z,-150);
 assert.equal(p.cash,100-quote.fares[0])
});

test('taxi: actual route fare, four-second pickup, shared lift, no live hijack, end of trip',()=>{
 const w=world(),p=w.user('A',50),q=w.user('B',50);
 w.act(p,'plan',route);const quote=w.last('fares',p);
 assert.equal(quote.distance,266);assert.equal(quote.fares[0],fare(0,266));
 w.act(p,'book',{token:quote.token,tier:0});const id=w.last('ok',p).id;
 w.act(q,'board',{id});assert.equal(q.ride,null);assert.equal(p.cash,50);
 w.act(p,'board',{id});assert.equal(p.cash,50-quote.fares[0]);assert.equal(p.ride.seat,1);
 w.act(q,'board',{id,driver:true});assert.equal(q.ride,null);
 w.act(q,'board',{id});assert.equal(q.ride.seat,2);
 w.act(p,'skip');assert.equal(p.cash,50-quote.fares[0]);assert(p.ride);
 w.tick(20);assert.equal(p.z,0);w.tick(50);assert(p.z<0&&p.z>-100);
 w.tick(450);assert.equal(p.ride,null);assert.equal(q.ride,null);
 assert.equal(p.x,120);assert.equal(p.z,-150);assert.equal(q.x,120);
 assert.equal(w.last('car').car.cab,null);
 w.act(p,'board',{id});assert.equal(p.ride.seat,0);
});
test('taxi: successive rides to the same stop can unload and a driver may keep a claimed car',()=>{
 for(const claimed of [false,true]){
   const w=world(),trip={name:'同一站',route:[[4,0,0],[4,0,-52]]};
   const go=p=>{
     w.act(p,'plan',trip);
     w.act(p,'book',{tier:0,token:w.last('fares',p).token});
     const id=w.last('ok',p).id;
     w.act(p,'board',{id});assert.equal(p.ride.seat,1);
     w.tick(170);return id
   };
   const first=w.user('A',50),second=w.user('B',50),id=go(first);
   assert.equal(first.ride,null);assert.equal(first.z,-52);
   if(claimed)w.act(first,'board',{id});
   let prior=go(second);
   assert.equal(second.cash,50-fare(0,52));assert.equal(second.ride,null,'cab must release the passenger');
   if(claimed){
     assert.equal(first.ride?.id,id);assert.equal(first.ride.seat,0);
     assert.ok(first.z+4<second.z&&second.z<first.z+12);
     assert.notEqual(w.last('remove')?.id,id)
   }else{
     assert.equal(w.last('remove')?.id,id);
     assert.equal(second.z,-52)
   }
   // With the original driver still at the stop, each unused cab now
   // occupies the preceding drop-off point. Never build a queue of empties.
   for(let i=3;i<=8;i++){
     if(claimed&&i===6)w.act(first,'exit',{id});
     const pax=w.user('ride'+i,50),current=go(pax);
     assert.equal(pax.ride,null,'unload passenger '+i);
     assert.equal(pax.cash,50-fare(0,52));assert.ok(Math.abs(pax.z-second.z)<.2);
     assert.equal(w.last('remove').id,prior);prior=current
   }
   if(claimed){
     w.act(first,'board',{id});assert.equal(first.ride.seat,0);
     assert(!w.log.some(([,m])=>m.t==='motor.remove'&&m.id===id))
   }
 }
});
test('taxi: exact skip charge, one-time arrival, driver door override and free cancellation',()=>{
 const w=world(),p=w.user('A',1000);
 w.act(p,'plan',route);const offer=w.last('fares',p);
 w.act(p,'book',{tier:2,token:offer.token});const id=w.last('ok',p).id;
 assert.equal(w.last('car').car.style,25);
 w.act(p,'board',{id});w.act(p,'skip');w.act(p,'skip');
 assert.equal(p.cash,1000-100-offer.fares[2]);assert.equal(p.shift,1);assert.equal(p.ride,null);
 const cash=p.cash;p.x=2.5;p.z=0;w.tick(5);
 w.act(p,'plan',route);w.act(p,'book',{tier:1,token:w.last('fares').token});
 w.act(p,'board',{id:w.last('ok').id,driver:true});assert.equal(p.ride.seat,0);
 assert.equal(p.cash,cash);w.act(p,'exit',{id:p.ride.id});
 p.x=14;w.tick(5);w.act(p,'plan',{route:[[14,0,0],[14,0,-92]]});w.act(p,'book',{tier:0,token:w.last('fares').token});
 const last=w.last('ok').id;w.act(p,'cancel');assert.equal(w.last('remove').id,last);assert.equal(p.cash,cash);
});
test('map taxi: unseen zone traffic at the pin changes the quoted stop before any payment',()=>{
 const w=world(),p=w.user('caller',1000);
 const other=['c.kerb',4,0,-200,0,1,0,100,90,0];
 w.ctx.modules={zone:{nearbyCars(x,z,r,visit){visit(other)}}};
 w.act(p,'plan',{mapRef:2,name:'路边',goal:[4,0,-200],route:[[4,0,0],[4,0,-199],[4,0,-200]]});
 const offer=w.last('fares',p);
 assert.equal(offer.distance,194);assert.equal(offer.stop.z,-194);
 assert.equal(offer.fares[0],fare(0,194));assert.equal(p.cash,1000);
 w.act(p,'book',{tier:0,token:offer.token});
 const id=w.last('ok',p).id;
 w.act(p,'board',{id});w.act(p,'skip');
 assert.equal(p.z,-194);assert.equal(p.ride,null);assert.equal(p.cash,1000-offer.fares[0]-100)
});
for(const blocker of ['parked','traffic','doorway']){
 test('taxi: late '+blocker+' blocks a paid skip, clearing it allows one shared arrival across reconnect',()=>{
   const w=world(),p=w.user('driver',1000),guest=w.user('guest',250);
   const plan={...route,mapRef:14,goal:route.route.at(-1)};
   w.act(p,'plan',plan);const offer=w.last('fares',p);
   w.act(p,'book',{tier:0,token:offer.token});const id=w.last('ok',p).id;
   w.act(p,'board',{id});w.act(guest,'board',{id});
   const paid=1000-offer.fares[0];
   assert.equal(p.cash,paid);
   w.svc.disconnect(p);w.svc.resume(p);
   assert.equal(w.last('start',p).ride.id,id);
   const [x,y,z]=plan.goal,owner=w.user('private',1000,{motor:{garage:{28:{fuel:80,hp:90}}}});
   const traffic=['c.test-car',x,y,z,0,2,0,100,90,0];
   if(blocker==='doorway')traffic[1]+=2.7;
   if(blocker==='parked'){
     Object.assign(owner,{x:x+2,y,z,started:true});
     w.act(owner,'deliver',{style:28,x,y,z,a:0});
     assert.equal(w.last('car',owner).car.owner,owner.id)
   }else w.ctx.modules={zone:{nearbyCars(a,b,r,visit){visit(traffic)}}};
   w.act(p,'skip');
   assert.equal(p.cash,paid);assert.match(w.last('error',p).text,/占用/);
   assert.equal(p.ride.id,id);assert.equal(guest.ride.id,id);assert.equal(p.shift,undefined);
   if(blocker==='parked')w.svc.leave(owner);
   else if(blocker==='doorway')traffic[1]=x+3.6; // rolled fully into the next lane
   else traffic[2]=7; // another deck at the same junction is not a blocker
   w.act(p,'skip');const seq=p.seq;
   for(const rider of [p,guest]){
     assert.equal(rider.ride,null);assert.equal(rider.x,x);assert.equal(rider.z,z);
     assert.equal(rider.shift,1)
   }
   assert(w.last('car',p).car.people.every(x=>x===null));
   w.svc.disconnect(p);w.svc.resume(p);assert.equal(w.last('start',p).ride,null);
   w.act(p,'skip',{seq});w.act(p,'skip');
   assert.equal(p.cash,paid-100);assert.equal(guest.cash,250);assert.equal(p.shift,1)
 })
}
for(const gap of [3,5.5])test('taxi: unload safely behind a car '+gap+' m before the pin',()=>{
 const w=world(),p=w.user('A',250);
 w.act(p,'plan',route);const offer=w.last('fares',p);
 w.act(p,'book',{tier:0,token:offer.token});const id=w.last('ok',p).id;
 w.act(p,'board',{id});
 w.ctx.modules={zone:{nearbyCars(x,z,r,visit){visit(['c.kerb',120,0,-150+gap,0,1,0,100,90,0])}}};
 w.tick(420);
 assert.equal(p.ride,null);assert.equal(p.cash,250-offer.fares[0]);
 assert.equal(p.x,120);assert(p.z> -150+gap+5&&p.z< -150+gap+11);
 assert(w.last('car',p).car.people.every(x=>x===null))
});
test('all taxi tiers skip for exactly 100, ignoring client fee and repeated commands',()=>{
 for(const tier of [0,1,2]){
   const w=world(),p=w.user('A',1000);
   w.act(p,'plan',route);const offer=w.last('fares',p);
   w.act(p,'book',{tier,token:offer.token});
   w.act(p,'board',{id:w.last('ok',p).id});
   assert.equal(p.cash,1000-offer.fares[tier]);
   p.cash=99;w.act(p,'skip',{fee:0});assert.ok(p.ride);assert.equal(p.cash,99);
   p.cash=100;w.act(p,'skip',{fee:500});w.act(p,'skip');
   assert.equal(p.cash,0);assert.equal(p.ride,null);assert.equal(p.shift,1)
 }
});
test('invalid routes, stale orders, race mutual exclusion, bounds and typed fields',()=>{
 const w=world(),p=w.user('A',100000);
 for(const bad of [[],[[0,0,0]],[[0,0,0],[0,0,-7000]],[[0,0,0],[1,400,0]],[[NaN,0,4],[1,0,-20]],[[1200,0,0],[1234,0,0]]]){
   w.act(p,'plan',{route:bad});w.tick(5);assert(!w.last('fares',p));
 }
 w.act(p,'plan',route);const token=w.last('fares',p).token;w.tick(920);
 w.act(p,'book',{tier:0,token});assert(!w.last('ok',p));
 p.activity='race';w.act(p,'claim',at());w.act(p,'buy',at());assert.equal(p.ride,null);assert.equal(p.cash,100000);
 p.activity=null;
 for(const bad of [{style:'__proto__'},{style:11},{x:300},{a:'0'},{hp:NaN},{hp:-1},{style:31}]){
   w.act(p,'claim',{...at(),...bad});assert.equal(p.ride,null);
 }
});

test('server shot damage respects protection, geometry, garage wear and protected taxis',()=>{
 const w=world(),p=w.user('A'),q=w.user('B');
 const shot=(x=4,z=0,y=1,power=140,radius=0)=>w.svc.impact(q,{x,y,z,power,radius});
 w.act(p,'buy',at(28));shot();assert.equal(p.data.motor.garage[28].hp,100);
 w.tick(901);
 shot(4,0,70);shot(4,0,1,NaN);shot(14,10);
 assert.equal(p.data.motor.garage[28].hp,100);
 shot(4,2);assert(p.data.motor.garage[28].hp<100);
 for(let i=0;i<30;i++)shot();
 assert.equal(p.data.motor.garage[28].hp,15);
 p.x=15;w.act(p,'plan',{route:[[15,0,0],[15,0,-200]]});
 w.act(p,'book',{token:w.last('fares').token,tier:0});
 const id=w.last('ok').id;
 w.act(p,'board',{id});shot(15,0,1,160,4);
 w.svc.resume(p);const active=w.last('start',p).cars.find(c=>c.id===id);
 assert(active.cab.paid);assert.equal(active.hp,100);
 q.x=21;w.act(q,'claim',at(0,21));const other=q.ride.id;w.act(q,'exit',{id:other});
 for(let i=0;i<8;i++)shot(21,0,1,160,3);
 assert.equal(w.last('remove').id,other);assert(w.last('remove').destroyed);
});

test('on-board knockout: cover, driver loss, private delivery and no posthumous orders',()=>{
 const w=world(),owner=w.user('driver'),friend=w.user('friend'),third=w.user('third');
 const model=byStyle.get(28);
 w.act(owner,'buy',at(28));const id=w.last('car').car.id;
 w.act(owner,'board',{id});w.act(friend,'board',{id});
 assert.equal(w.svc.cover(owner,friend),0);
 assert.equal(w.svc.cover(third,owner),.52);
 w.act(owner,'wear',{id,hp:71});
 // Last accepted position arrived after the previous simulation step.
 owner.x+=model.range*.01;owner.hp=0;w.svc.down(owner);
 const cost=repairFee(model,71),balance=owner.cash,car=w.last('car').car;
 assert.equal(owner.ride,null);assert.equal(friend.ride,null);
 assert.equal(friend.x,owner.x);assert.equal(car.x,owner.x);
 assert.equal(car.fuel,99);assert.equal(car.hp,71);
 assert.equal(w.last('down',owner).t,'motor.down');
 assert.equal(car.people.filter(Boolean).length,0);
 assert.equal(w.svc.moveAllowed(owner,{x:0,z:0}),false);
 w.act(owner,'board',{id});w.act(owner,'exit',{id,hp:0});w.act(owner,'wear',{id,hp:0});
 w.act(owner,'service',{action:'repair',price:cost,style:28,site:null});
 w.act(owner,'deliver',at(28,owner.x+4));w.act(owner,'claim',at(0,owner.x+5));
 assert.equal(owner.ride,null);assert.equal(owner.cash,balance);
 assert.equal(owner.data.motor.garage[28].hp,71);
 Object.assign(owner,{hp:100,x:-800,y:0,z:-1500,shift:1});w.tick(4);
 w.act(owner,'deliver',at(28,-804,-1500));
 const delivered=w.last('car').car;
 assert.equal(delivered.hp,71);assert.equal(delivered.fuel,99);
 assert.equal(owner.cash,balance-model.delivery);assert.equal(owner.x,-800);
});

test('passenger knockout leaves the driver moving; delayed cleanup cannot undo a warp',()=>{
 const w=world(),a=w.user('driver'),b=w.user('friend'),c=w.user('stranger');
 w.act(a,'claim',at(8));const id=a.ride.id;
 w.act(b,'board',{id});assert.equal(w.svc.cover(c,b),.28);
 b.hp=0;w.svc.down(b);a.x+=3;w.tick();
 assert.equal(b.ride,null);assert.equal(a.ride.seat,0);assert.notEqual(a.x,b.x);
 b.hp=100;w.tick(24);w.act(b,'board',{id});assert.equal(b.ride.seat,1);
 Object.assign(a,{hp:0,x:-1347,z:-5820,shift:1});w.tick();
 assert.equal(a.ride,null);assert.equal(b.ride,null);
 assert.equal(a.x,-1347);assert.equal(a.z,-5820);
 assert.equal(w.last('car').car.x,7);assert.equal(b.x,7);
 w.act(b,'board',{id});assert.equal(b.ride.seat,0);
});

test('knockout closes unpaid orders and keeps a paid taxi moving for surviving companions',()=>{
 const w=world(),a=w.user('payer',1600),b=w.user('friend',70),c=w.user('third');
 w.act(a,'plan',route);const offer=w.last('fares',a);
 w.act(a,'book',{tier:1,token:offer.token});a.hp=0;w.svc.down(a);
 assert.equal(a.cash,1600);assert.equal(w.last('remove').id,w.last('ok').id);
 a.hp=100;w.tick(5);w.act(a,'plan',route);
 w.act(a,'book',{tier:1,token:w.last('fares',a).token});const id=w.last('ok',a).id;
 w.act(a,'board',{id});w.act(b,'board',{id});
 assert.equal(w.svc.cover(c,b),0);
 w.tick(63);a.hp=0;w.svc.down(a);
 const left=w.last('car').car;
 assert(left.cab.paid);assert.equal(left.cab.for,b.id);assert.equal(a.ride,null);
 w.act(a,'skip');assert.equal(a.cash,1600-offer.fares[1]);
 Object.assign(a,{x:3700,z:-2010,shift:1,hp:100});
 w.tick(420);
 assert.equal(a.x,3700);assert.equal(a.z,-2010);
 assert.equal(b.x,120);assert.equal(b.z,-150);assert.equal(b.cash,70);
 assert.equal(b.ride,null);assert.equal(w.last('car').car.cab,null)
});

test('a passenger may take the wheel only after the street driver loses the room, never just a link',()=>{
 const w=world(),a=w.user('a'),b=w.user('b'),c=w.user('c');
 b.ws=c.ws={readyState:1};
 w.act(a,'claim',at());const id=a.ride.id;
 w.act(b,'board',{id});w.act(c,'board',{id});
 w.act(b,'wheel',{id});assert.equal(b.ride.seat,1);
 a.disconnected=100000;w.tick(12);assert.equal(a.ride.seat,0);
 a.disconnected=0;w.tick(6);assert.equal(a.ride.seat,0);
 a.disconnected=101800;w.tick(17);
 assert.equal(a.ride,null);w.act(c,'wheel',{id});w.act(b,'wheel',{id});
 assert.equal(c.ride.seat,0);assert.equal(b.ride.seat,1);
 a.disconnected=0;w.svc.resume(a);assert.equal(w.last('start',a).ride,null);
 assert.deepEqual(w.last('start',a).cars[0].people,['c','b',null,null]);
 c.x+=2;w.tick(2);assert.equal(c.x,b.x)
});
test('a disconnected owner does not surrender a purchased car',()=>{
 const w=world(),a=w.user('a',500000),b=w.user('b');b.ws={readyState:1};
 w.act(a,'buy',at());const id=w.last('ok',a).id;w.act(a,'board',{id});w.act(b,'board',{id});
 a.disconnected=100000;w.tick(35);w.act(b,'wheel',{id});
 assert.equal(a.ride.seat,0);assert.equal(b.ride.seat,1);
 w.act(a,'exit',{id});w.act(b,'wheel',{id});assert.equal(b.ride.seat,1)
});

test('cab waits behind blocked traffic, takes a clear adjacent strip and merges after passing',()=>{
 const w=world(),p=w.user('A',250);
 const front=['c.1',4,0,-54,0,2,0,100,90,0];
 const side=['c.2',.45,0,-52,0,0,0,100,50,0];
 const high=['c.3',4,8,-22,0,0,0,100,50,0];
 let blocked=true;
 w.ctx.modules={zone:{nearbyCars(x,z,r,visit){visit(front);if(blocked)visit(side);visit(high)}}};
 w.act(p,'plan',route);const quote=w.last('fares',p);
 w.act(p,'book',{token:quote.token,tier:0});const id=w.last('ok',p).id;
 w.act(p,'board',{id});
 for(let i=0;i<140;i++){
   if(!(i%2))w.act(p,'clearance',{id,sides:1});
   w.tick();
   assert.equal(p.x,4);assert.ok(p.z>=-43.21)
 }
 assert.ok(p.z< -43,'must clear the car on the overpass');
 const hold=p.z;w.tick(20);assert.equal(p.z,hold);
 blocked=false;
 let clear=0,x=p.x,z=p.z;
 for(let i=0;i<180&&p.z> -85;i++){
   if(!(i%2))w.act(p,'clearance',{id,sides:1});
   w.tick();
   assert.ok(Math.abs(p.x-x)<.30,'lateral warp');
   assert.ok(Math.abs(p.x-x)<=.54*Math.abs(p.z-z)+1e-7,'must steer forward, no lateral slide');
   x=p.x;z=p.z;
   if(Math.abs(p.z+54)<4){assert.ok(p.x<1.9,'overlap');clear++}
 }
 assert.ok(clear>1&&p.z< -75&&Math.abs(p.x-4)<.22,'returned to the route');
 w.tick(450);
 assert.equal(p.ride,null);assert.equal(p.cash,250-quote.fares[0]);assert.equal(p.z,-150)
});

test('street driver roll survives relay and reverts to the compact frame after recovery',()=>{
 const w=world(),a=w.user('A'),b=w.user('B');
 w.act(a,'claim',at());assert.equal(a.ride.seat,0);
 a.driveRoll=-1.56;w.tick(2);assert.equal(w.last('frame',b).list[0][10],-1.56);
 a.driveRoll=0;w.tick(2);assert.equal(w.last('frame',b).list[0].length,10);
});
