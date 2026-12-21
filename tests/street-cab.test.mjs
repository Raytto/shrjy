import test from 'node:test';
import assert from 'node:assert/strict';
import create from '../hosting/online/motor.mjs';
import {fare,skipFee,taxiKinds} from '../hosting/online/motor-market.mjs';

const street='ctq.3.0',goal={route:[[3,0,0],[3,0,-125],[503,0,-125]],name:'试乘终点',street,mapRef:9};
function streetRoom(style=1,cash=1000){
 let now=10_000,next=0;
 const players=new Map(),log=[],bills=[];
 let source=[street,3,0,0,0,style,0xabcd,83,61,0,1,0,0,0,0,0,0,0,0];
 const zone={
   get:id=>source&&id===street?source:undefined,
   take:id=>{assert.equal(id,street);assert(source);source=null},
   park:row=>{assert(!source);source=row;return true}
 };
 const service=create({
   players,clock:()=>now,modules:{zone},
   send:(p,m)=>log.push({id:p.id,m:structuredClone(m)}),
   notice(){},save(){},broadcast(){},
   pay(p,amount,label){assert(p.cash>=amount);p.cash-=amount;bills.push({id:p.id,amount,label});return true},
   teleport(p,x,y,z,a){Object.assign(p,{x,y,z,a})}
 });
 function player(){
   const p={id:++next,cash,data:{},x:0,y:0,z:0,a:0,hp:100,ride:null,zones:true,seq:0};
   players.set(p.id,p);service.join(p);return p
 }
 const last=(p,t)=>log.findLast(({id,m})=>id===p.id&&m.t==='motor.'+t)?.m;
 const act=(p,t,d={})=>service.handle(p,{t:'motor.'+t,seq:++p.seq,...d});
 const ask=(p,style0=style)=>act(p,'hail',{style:style0,street,x:11,y:500,z:-40,hp:100,seat:0,fee:0});
 function tick(n){for(let i=0;i<n;i++){now+=100;service.tick(.1,now)}}
 return {player,get row(){return source},act,ask,tick,last,bills,service}
}
for(const style of [1,37]){
 test('street '+style+' · real back seat, immutable quote, shared travel and skip',()=>{
   const w=streetRoom(style),p=w.player(),q=w.player();
   const join=w.last(p,'start');
   assert.equal(join.streetRide,1);
   assert.equal(join.skipFee,100);
   assert.deepEqual(join.taxiKinds.map(k=>k.style),[1,24,25]);
   w.ask(p);
   assert.deepEqual(p.ride,{id:street,seat:2,style});
   assert.equal(w.row,null);
   const waiting=w.last(p,'car').car;
   assert.equal(waiting.x,3);assert.equal(waiting.hp,83);assert.equal(waiting.fuel,61);
   assert.equal(waiting.cab.street,true);assert.equal(waiting.cab.paid,false);
   assert.equal(waiting.people[2],p.id);assert.equal(waiting.cab.source,undefined);
   w.ask(q);w.act(q,'board',{id:street});w.act(q,'plan',goal);w.act(p,'wheel',{id:street});
   assert.equal(q.ride,null);assert.equal(w.last(q,'fares'),undefined);assert.equal(p.ride.seat,2);
   w.act(p,'plan',{...goal,route:[[5,0,0],[120,0,3]]});
   assert.equal(w.last(p,'fares'),undefined);w.tick(4);
   w.act(p,'plan',goal);
   const quote=w.last(p,'fares'),expected=fare(0,625);
   assert.equal(quote.fares[0],expected);assert.equal(quote.mapRef,9);
   const order={tier:0,street,token:quote.token,price:0};
   w.act(q,'book',order);w.act(p,'book',{...order,tier:1});w.act(p,'book',{...order,street:undefined});
   assert.equal(w.bills.length,0);
   w.act(p,'book',order);w.act(p,'book',order);
   assert.equal(w.bills.length,1);assert.equal(w.bills[0].amount,expected);
   assert.equal(w.last(p,'car').car.cab.paid,true);
   w.act(q,'board',{id:street});
   assert.equal(q.ride.seat,1);
   w.tick(43);
   assert.ok(p.z<0&&p.z>-120);
   if(style===37)assert.ok(p.z>=-38);
   w.act(q,'skip');assert.ok(q.ride);assert.equal(q.cash,1000);
   w.act(p,'skip');w.act(p,'skip');assert.equal(w.bills.length,2);
   assert.equal(p.cash,1000-expected-skipFee);
   for(const who of [p,q]){
     assert.equal(who.ride,null);assert.equal(who.z,-125);assert.equal(who.x,503)
   }
 });
 test('street '+style+' · no charge until confirmation, insufficient or exact balance, cancel and reboard',()=>{
   const w=streetRoom(style,0),p=w.player();
   w.ask(p);w.act(p,'plan',goal);
   const order={tier:0,street,token:w.last(p,'fares').token};
   w.act(p,'book',order);assert.equal(w.bills.length,0);assert(p.ride);
   w.act(p,'exit',{id:street});assert.equal(p.ride,null);assert(w.row[10]&1);
   p.cash=1000;w.act(p,'book',order);w.act(p,'book',{...order,street:undefined});
   assert.equal(w.bills.length,0);
   w.ask(p);w.act(p,'book',order);assert.equal(w.bills.length,0);
   w.tick(5);w.act(p,'plan',goal);const quote=w.last(p,'fares');
   p.cash=quote.fares[0];
   w.act(p,'book',{...order,token:quote.token});assert.equal(p.cash,0);
   w.act(p,'skip');assert(p.ride);
   w.tick(900);
   assert.equal(p.ride,null);assert.equal(p.z,-125);assert.equal(p.x,503);assert.equal(w.bills.length,1)
 });
}
test('street hail validates the live vehicle, driver, type, distance and rider status',()=>{
 assert.equal(taxiKinds.some(t=>t.style===37),false);
 for(const f of [
   w=>w.row[10]=0,w=>w.row[7]=0,w=>w.row[8]=0,w=>w.row[12]=1.56,
   (w,p)=>p.x=90,(w,p)=>p.y=4,(w,p)=>p.hp=0,(w,p)=>p.zones=false,
   (w,p)=>p.activity='queue',(w,p)=>p.transit=true,(w,p)=>p.hidden=true
 ]){
   const w=streetRoom(),p=w.player();f(w,p);w.ask(p);
   assert.equal(p.ride,null);assert(w.row);assert.equal(w.bills.length,0)
 }
 for(const style of [0,36,35,20,8]){
   const w=streetRoom(style),p=w.player();w.ask(p);w.ask(p,37);
   assert.equal(p.ride,null);assert(w.row)
 }
});
test('street hail returns an unpaid vehicle once on timeout, disconnect, knockout or cancellation',()=>{
 for(const reason of ['timer','leave','down','cancel']){
   const w=streetRoom(37),p=w.player();
   w.ask(p);w.act(p,'plan',goal);
   if(reason==='timer')w.tick(1201);
   else if(reason==='leave')w.service.leave(p);
   else if(reason==='down'){p.hp=0;w.tick(1)}
   else w.act(p,'cancel');
   assert.equal(p.ride,null,reason);assert(w.row[10]&1);assert.equal(w.bills.length,0)
 }
});

