import test from 'node:test';
import assert from 'node:assert/strict';
import create from '../hosting/online/motor.mjs';

const street='ctq.3.0';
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

function setup(style=3,cash=1000,fuel=0){
 const w=streetRoom(style,cash),p=w.player();
 w.row[8]=fuel;
 w.act(p,'claim',{style,street,hp:83,x:3,y:0,z:0,a:0});
 const car=()=>w.last(p,'car').car,request=(price=769,who=p)=>w.act(who,'rescue',{id:street,price});
 assert.equal(p.ride?.seat,0);
 return {w,p,car,request}
}
for(const [style,fee] of [[3,769],[28,323]]){
 test('rescue exact funds + completion once '+style,()=>{
   const {w,p,car,request}=setup(style,fee);
   assert.equal(car().roadPrice,fee);assert.equal(car().roadFee,200);
   request(fee-1);w.tick(4);assert(!car().rescue);
   request(fee);
   const r=car().rescue;
   assert.equal(r.pump-r.at,3000);assert.equal(r.end-r.pump,5000);
   w.tick(12);request(fee);w.tick(67);
   assert.equal(w.bills.length,0);
   w.tick(1);assert.equal(car().fuel,100);assert.equal(p.cash,0);
   assert.equal(w.bills.length,1);assert.equal(w.bills[0].amount,fee);assert(car().rescue.done);
   w.tick(33);request(fee);assert(!car().rescue);assert.equal(w.bills.length,1);
 });
}
for(const reason of ['exit','dead','away','poor'])test('rescue cancels '+reason,()=>{
 const {w,p,request}=setup();
 request();w.tick(65);
 if(reason==='exit'){w.act(p,'exit',{id:street});assert.equal(p.ride,null)}
 if(reason==='dead')p.hp=0;
 if(reason==='away')p.disconnected=true;
 if(reason==='poor')p.cash=768;
 w.tick(52);
 assert.equal(w.bills.length,0);
});
test('only driver, low energy and sufficient cash',()=>{
 const {w,p,car,request}=setup(3,768);
 const q=w.player();w.act(q,'board',{id:street});assert(q.ride?.seat>0);
 q.cash=1000;request(769,q);request();w.tick(102);
 assert(!car().rescue);assert.equal(w.bills.length,0);
 assert.equal(setup(3,1000,100).car().roadPrice,undefined);
 assert.equal(setup(3,1000,16).car().roadPrice,undefined);
 assert.equal(setup(3,1000,10).car().roadPrice,Math.ceil(74*.9*7.68)+200);
});
