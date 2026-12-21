import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {openAccounts} from '../hosting/online/accounts.mjs';
import {room} from '../hosting/online/room.mjs';
import field from '../hosting/online/field.mjs';
import {laneMeal,stallCatalog} from '../hosting/online/chengdu-checkout.mjs';
import {laneSites} from '../hosting/online/chengdu-sites.mjs';

const source=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const dandan=35930434,skewers=34078017,bench=35668545;
test('all streamed and central pitches decode to the same site, side, price and reward on both clients',()=>{
 const code=source('gameplay/stalls/placement');
 const survey=Function('atlas','base','const {PI,floor,sin,cos}=Math;'+code+';return nearby')(stallCatalog.sites,stallCatalog.base);
 const seen=new Set(),menu=new Set(),lanes=survey({x:0,z:0},34300);
 let count=0,legacy=0,tables=0;
 for(const [key,v] of Object.entries(laneSites)){
   const n=Buffer.from(v,'base64').length/5;
   assert.ok(n>0&&n<=31&&Number.isInteger(n));count+=n;
   assert.equal(laneMeal(stallCatalog.base+Number(key)*256+n),undefined)
 }
 assert.equal(lanes.length,count);assert.ok(count>46000);
 for(const row of lanes){
   const {x,z,id,dish,a,s,c}=row;
   assert.ok(!seen.has(id));seen.add(id);
   if(row.legacy)legacy++;
   assert.ok(x<=-240||x>=-46||z<=123||z>=260,'D4 exclusion');
   assert.ok(Math.abs(s-Math.sin(a))<1e-9&&Math.abs(c-Math.cos(a))<1e-9);
   const order=laneMeal(id);
   if(dish===255){assert.equal(order,undefined);tables++;continue}
   const [name,,price,hp,energy]=stallCatalog.menu[dish];
   assert.deepEqual(order,[x,z,a,dish,name,price,hp,energy]);
   menu.add(name)
 }
 assert.equal(menu.size,12);assert.ok(legacy>220&&tables>15000);
 for(const bad of [0,14,stallCatalog.base-1,-5,NaN,Infinity,dandan+.01,String(dandan),null,bench])assert.equal(laneMeal(bad),undefined)
});

class Client extends EventEmitter{
 constructor(r,ticket){
   super();this.readyState=1;this.bufferedAmount=0;this.events=[];
   r.socket(this);this.write('join',{ver:1,ticket});assert.ok(this.player);
   this.write('presence',{playing:true,input:true})
 }
 send(text){this.events.push(JSON.parse(text))}
 write(t,data){this.emit('message',Buffer.from(JSON.stringify({t,...data})),false)}
 last(t){return this.events.findLast(e=>e.t===t)}
 ping(){this.emit('pong')}
 close(){if(this.readyState===1){this.readyState=3;this.emit('close')}}
 terminate(){this.close()}
}
async function fixture(t){
 let now=1800000000000;
 const clock=()=>now,dir=mkdtempSync(join(tmpdir(),'street-stall-'));
 const a=openAccounts(dir,{async send(){},async verify(_,code){return code==='741803'}},clock);
 const r=room(a,{field},{clock});
 t.after(()=>{r.close();rmSync(dir,{recursive:true,force:true,maxRetries:3})});
 const phone='13900000421';
 await a.auth('send',{phone},'local');
 const {proof}=await a.auth('verify',{phone,code:'741803'},'local');
 const {ticket}=await a.auth('register',{proof,name:'摊位验收',avatar:1},'local');
 const tab=new Client(r,ticket),p=tab.player,f=p.data.field;
 p.nextSpawn=Infinity;p.hp=f.hp=43;
 function step(ms){while(ms>0){const n=Math.min(ms,5000);now+=n;ms-=n;r.tick()}}
 function go(id=dandan,d=2.31,y=.05){
   const [x,z,a]=laneMeal(id);assert.ok(r.ctx.teleport(p,x+Math.sin(a)*d,y,z+Math.cos(a)*d,-a))
 }
 function order(id=dandan,n=f.order){
   step(408);tab.write('field.buy',{kind:'meal',id,order:n,price:0,amount:999,hp:999,energy:999})
 }
 function settle(order=f.order,cancel=false){tab.write('field.mealAction',{order,cancel,finish:!cancel})}
 return {p,f,r,a,step,go,order,settle,tab}
}
test('a forged bill, distant, airborne, vehicle, reading, insufficient funds and bench cannot start a meal',async t=>{
 const {p,f,go,order,tab}=await fixture(t);
 order();go(dandan,3.98);order();go(dandan,1,3);order();go();
 for(const k of [-1,7.4,'35930434',bench,dandan+100])order(k);
 p.reading=true;order();p.reading=false;
 p.ride={seat:0};order();p.ride=null;
 p.cash=8;order();
 assert.equal(tab.last('field.eating'),undefined);assert.deepEqual([f.order,p.hp,p.cash],[0,43,8])
});
test('online cancellation, moving away, expired or stale orders never charge, real finish commits once',async t=>{
 const {p,f,step,go,order,settle,tab}=await fixture(t);
 go();order();settle(1,true);step(2560);settle(1);
 order();go(dandan,9);step(2600);settle(2);
 go();order();step(13000);settle(3);
 order();settle(1);settle(2);settle(3);settle(4);step(2300);
 assert.deepEqual([f.order,p.hp,p.cash],[4,43,50]);
 step(135);settle(4);
 assert.deepEqual([p.cash,p.hp,f.hp],[41,67,67]);
 assert.deepEqual(tab.last('field.meal'),{t:'field.meal',id:dandan,order:4,amount:24,energy:2});
 order(dandan,3);order();assert.equal(f.order,4,'12 s cooldown');
 step(12000);order();step(2480);settle();
 assert.deepEqual([p.cash,p.hp,f.hp],[32,80,80]);assert.equal(tab.last('field.meal').amount,13);
 step(12000);order();step(2480);settle();
 assert.deepEqual([p.cash,p.hp,f.hp],[23,80,80]);
 assert.deepEqual(tab.last('field.meal'),{t:'field.meal',id:dandan,order:6,amount:0,energy:2});
 assert.equal(tab.events.filter(e=>e.t==='field.meal').length,3)
});
test('street clock rejects pre-opening and late orders, while honouring a final portion',async t=>{
 const {p,f,r,step,go,order,settle}=await fixture(t);
 assert.equal(r.ctx.dayHour(),8);
 go(skewers);order(skewers);assert.equal(f.order,0);
 step(15000);order(skewers);assert.equal(f.order,1);
 step(2500);settle();assert.deepEqual([p.cash,p.hp],[38,71]);
 // Set the clock just before 23:00, the Dandan noodle cart cutoff.
 step(Math.floor((22.9-r.ctx.dayHour())*15000));go();order();assert.equal(f.order,2);
 step(2500);settle();assert.deepEqual([p.cash,p.hp],[29,80]);
 step(12500);order();assert.equal(f.order,2);
 assert.ok(r.ctx.dayHour()>=23);step(2000);order();
 assert.ok(r.ctx.dayHour()<1);assert.equal(f.order,2)
});
test('a recreated street fixture cannot award local energy twice from one receipt',()=>{
 const make=Function('sites','recent','const sim=0;'+source('gameplay/stalls/service')+';return mark');
 const mark=make(new Map(),new Map()),p={laneSite:dandan,energy:2},g={time:8,energy:1};
 assert.equal(mark(g,p,19,999),false);assert.equal(g.energy,1);
 assert.equal(mark(g,p,19,2),true);assert.equal(g.energy,3);
 assert.equal(mark(g,p,19,2),false);
 assert.equal(mark(g,{...p,lastPaid:undefined},19,2),false);
 assert.equal(mark(g,p,17,2),false);
 assert.equal(g.energy,3)
});
