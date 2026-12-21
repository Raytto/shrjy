import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdirSync,mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {DatabaseSync} from 'node:sqlite';
import {openAccounts} from '../hosting/online/accounts.mjs';
import motor from '../hosting/online/motor.mjs';
import {orbItem,orbBodies} from '../hosting/online/motor-orb.mjs';
import {catalog} from '../hosting/online/motor-market.mjs';
import {finishes} from '../hosting/online/motor-tuning.mjs';
import sites from '../hosting/online/motor-stops.mjs';
import zone from '../hosting/online/zone.mjs';
import orbs from '../hosting/online/orbs.mjs';
import {rig,source} from './rollover-rig.mjs';

function world(orbKeys=[],roll=0){
 let now=100000;
 const players=new Map(),log=[],saved=new Map();
 const ctx={players,orbKeys,modules:{},clock:()=>now,
   send:(p,m)=>log.push([p.id,structuredClone(m)]),broadcast:m=>log.push(['*',structuredClone(m)]),
   notice:(p,text)=>log.push([p.id,{t:'notice',text}]),
   pay(p,n){if(p.cash<n)return false;p.cash-=n;return true},
   save:p=>saved.set(p.id,structuredClone(p.data)),
   teleport(p,x,y,z,a){Object.assign(p,{x,y,z,a});p.shift=(p.shift||0)+1}
 };
 const street=ctx.modules.zone=zone(ctx),cars=ctx.modules.motor=motor(ctx);
 ctx.modules.field={orbSync:p=>ctx.save(p),isTakeout:p=>!!p.data.field.job};
 const balls=ctx.modules.orbs=orbs(ctx,()=>roll);
 function user(id,data={}){
   data.field??={ammo:{},orbs:{count:10,slots:[],rev:0}};
   const p={id,cash:2e8,data,started:true,meshCity:true,zones:true,activity:null,ride:null,x:0,y:0,z:0,a:0,hp:100,seq:0};
   players.set(id,p);cars.join(p);balls.join(p);return p
 }
 function act(p,cmd,props={}){cars.handle(p,{t:'motor.'+cmd,seq:++p.seq,...props})}
 function tick(n=1){for(let i=0;i<n;i++){now+=100;cars.tick(.1,now)}}
 function last(t,p){return log.findLast(([id,m])=>m.t===t&&(!p||id===p.id))?.[1]}
 function orb(p,cmd,props={}){balls.handle(p,{t:'orbs.'+cmd,type:'vehicle',seq:++p.seq,rev:p.data.field.orbs.rev,...props});return last('orbs.result',p)}
 return {user,act,tick,last,orb,log,cars,street,players,saved,ctx}
}
const row=(key,style=25,x=6,z=1,y=0)=>[key,x,y,z,0,style,0x12ab34,81.23,44.56,17.5,0,0,0,0,0,0,0,1,0];
const car=(style,x=5)=>({style,x,y:0,z:0,a:0});
const street='cp.bridge.25';
const dst={x:0,y:0,z:6,a:0};
test('a stored temporary kit is available to its live session only, with original paint in the save',()=>{
 const style=25,w=world(),p=w.user('street'),shop=sites.find(s=>s.kind==='shop');
 const point={x:shop.x,y:shop.y||0,z:shop.z,a:0};Object.assign(p,point);
 assert(w.street.park(row(street,style,p.x,p.z,p.y)));
 w.act(p,'claim',{street,style,...point,hp:95});
 const order={style,id:street,site:shop.id};
 w.act(p,'workshop',order);const quote=w.last('motor.workshop',p);
 assert(quote?.street,w.last('motor.error',p)?.text);
 w.act(p,'tune',{...order,mods:{paint:4,brakes:1},price:quote.parts.paint[4]+quote.parts.brakes[1],repair:false,revision:0});
 assert.equal(w.last('motor.fitted',p).color,finishes[4]);
 w.act(p,'exit',{id:street});
 const m={motor:street,style},where={index:0,dst:{...point,z:p.z+6}};
 assert.equal(w.orb(p,'capture',m).result,'caught');
 const stored=w.saved.get(p.id);assert.deepEqual(stored.motor.garage,{});
 const item=stored.field.orbs.slots[0];
 assert.equal(item.owned,false);assert.equal(item.color,0x12ab34);
 for(const k of ['mods','sessionKit','revision'])assert(!Object.hasOwn(item,k));
 w.tick(6);assert.equal(w.orb(p,'release',where).result,'out');
 const live=w.last('motor.car',p).car;
 assert.equal(live.color,finishes[4]);assert.deepEqual(live.mods,{paint:4,brakes:1});
 w.tick(4);assert.equal(w.orb(p,'capture',m).result,'caught');
 w.cars.leave(p);w.players.delete(p.id);
 const next=w.user(p.id,p.data);Object.assign(next,point);w.tick(6);
 assert.equal(w.orb(next,'release',where).result,'out');
 const returned=w.last('motor.car',next).car;
 assert.equal(returned.color,0x12ab34);assert.equal(returned.mods,undefined);
 assert.equal(returned.owner,null);assert.deepEqual(next.data.motor.garage,{})
});
test('every permitted public model exposes the same chance as the actual room and a mutated lease cannot be used',()=>{
 const chance=Function('Online','self',source('online/motor-orb')+';return orbChance')({active:true},()=>'p');
 for(const spec of catalog){
   if(spec.flight||spec.style===31||spec.style===11)continue;
   const {style}=spec,w=world(),p=w.user('p'),m={street,style};
   assert(w.street.park(row(street,style)));
   const offer=w.cars.orbTarget(p,m);
   assert.equal(offer.chance,chance(m));
   assert.equal(chance({...m,motorOwner:p.id}),1);
   w.street.take(street);assert(w.street.park(row(street,style,1.5,2)));
   assert.equal(offer.take(),false);assert(w.street.get(street))
 }
});
test('a held scooter cannot be duplicated by a takeout order and mission vehicles stay on duty',()=>{
 const w=world(),p=w.user('delivery');
 w.act(p,'buy',car(16));const c=w.last('motor.car',p).car,m={motor:c.id,style:16};
 p.data.field.job={};assert.equal(w.cars.orbTarget(p,m),null);
 p.data.field.job=null;
 assert.equal(w.orb(p,'capture',m).result,'caught');
 p.data.field.job={};w.cars.takeout(p,car(16),true);
 assert.match(w.last('notice',p).text,/精灵球/);
 assert.equal(w.cars.scooterOut(p),undefined);
 w.tick(6);assert.equal(w.orb(p,'release',{index:0,dst}).result,'out');
 assert.equal(w.last('motor.car',p).car.foodBox,true);
 assert.equal(w.cars.scooterOut(p).id,w.last('motor.car',p).car.id)
});
test('the actual client bodies, room clearances and playable catalog agree',()=>{
 const {profile}=rig();
 const body=Function('drivingProfiles',source('online/motor-orb')+';return orbBody')(profile);
 assert.equal(orbBodies.size,catalog.length-2);
 for(const {style} of catalog){
   if(style===31||style===34){assert.equal(body({style}),null);continue}
   const {w,d,h}=body({style}).def,q=orbBodies.get(style);
   assert.deepEqual([q.w,q.d,q.h],[w,d,h],String(style))
 }
 assert.equal(orbItem({group:'vehicle',style:18,hp:100,fuel:100}),null);
 assert.equal(orbItem({group:'vehicle',style:11,hp:100,fuel:100}),null);
 assert.equal(orbItem({group:'vehicle',style:1,hp:100,fuel:100,owned:true}),null);
 assert.equal(orbItem({group:'vehicle',style:25,hp:-1,fuel:100}),null);
 assert.equal(orbItem({group:'vehicle',style:25,hp:10,fuel:100,street:'n.x',revision:123,mods:{engine:3}}).mods,undefined)
});
test('moving NPC street car is authoritative, acquired exactly once, reparked and drivable at the same street id',()=>{
 const w=world(),a=w.user('a'),b=w.user('b');
 assert(w.street.park(row(street)));
 const offer=w.cars.orbTarget(b,{street,style:25});
 assert.equal(offer.chance,.77);
 assert.equal(w.cars.orbTarget(a,{street,style:2}),null);
 assert.equal(w.cars.orbTarget(a,{street,motor:1,style:25}),null);
 b.x=43;
 assert.equal(w.cars.orbTarget(b,{street,style:25,x:44,y:0,z:0}),null);
 b.x=0;
 const caught=w.orb(a,'capture',{street,style:25,x:10000,y:5,z:40,owned:true,hp:100,fuel:100,color:42,revision:99});
 assert.equal(caught.result,'caught');assert.equal(offer.take(),false);
 assert.equal(w.orb(b,'capture',{street,style:25}).result,'miss');
 assert.equal(w.street.get(street),undefined);
 assert.deepEqual(w.last('motor.held',b),{t:'motor.held',id:street,orb:true});
 const bag=a.data.field.orbs,item=bag.slots[0];
 assert.deepEqual(item,{id:'car',group:'vehicle',name:'星幕 · 长轴',style:25,hp:81.23,fuel:44.56,color:0x12ab34,owned:false,street});
 assert.equal(w.cars.orbRelease(a,structuredClone(item),dst),false);
 assert.equal(w.cars.orbRelease(b,item,dst),false);
 w.tick(5);
 assert.equal(w.orb(a,'release',{index:0,dst:{...dst,z:0}}).result,'blocked');
 Object.assign(b,dst);
 assert.equal(w.orb(a,'release',{index:0,dst}).result,'blocked');
 b.z=0;
 assert(w.street.park(row('cs.bridge.3',3,.5,6)));
 assert.equal(w.orb(a,'release',{index:0,dst}).result,'blocked');
 w.street.take('cs.bridge.3');assert(w.street.park(row('cs.bridge.3',3,.5,6,8)));
 assert.equal(w.orb(a,'release',{index:0,dst}).result,'out');
 assert.equal(w.cars.orbRelease(a,item,dst),false);assert.equal(bag.slots[0],null);
 assert.equal(w.last('motor.car',b).car.id,street);
 assert.equal(w.last('motor.car',b).car.hp,item.hp);
 w.tick(7);
 assert.deepEqual(w.street.get(street).slice(0,9),[street,0,0,6,0,25,item.color,item.hp,item.fuel]);
 w.act(a,'claim',{street,style:25,...dst,hp:98});assert.equal(a.ride?.id,street);
 assert.equal(w.last('motor.car',b).car.hp,item.hp);
 assert.equal(w.cars.orbTarget(b,{style:25,motor:street}),null)
});
test('garage paint, upgrades, energy and ownership survive storage, reconnect and release',()=>{
 const w=world(),p=w.user('owner',{motor:{garage:{25:{hp:74.3,fuel:26.9,mods:{paint:3,engine:2,brakes:1},revision:12}}}});
 const other=w.user('other');
 w.act(p,'deliver',car(25));
 const original=w.last('motor.car',p).car,m={motor:original.id,style:25};
 assert.equal(w.cars.orbTarget(other,m),null);
 const earlier=w.cars.orbTarget(p,m);assert.equal(earlier.chance,1);
 w.act(p,'board',{id:m.motor});w.act(other,'board',{id:m.motor});
 assert.equal(other.ride?.seat,1);w.act(p,'exit',{id:m.motor});
 assert.equal(w.cars.orbTarget(p,m),null);assert.equal(earlier.take(),false);
 w.act(other,'exit',{id:m.motor});p.x=0;other.x=0;
 assert.equal(w.orb(p,'capture',m).result,'caught');
 const {slots}=p.data.field.orbs,record=slots[0],after=p.cash;
 assert.equal(record.owned,true);assert.equal(record.color,finishes[3]);assert.deepEqual(record.mods,original.mods);
 assert.equal(w.cars.garageCar(p,25),null);
 for(const cmd of ['deliver','buy','workshop','tune','service','rates']){
   w.act(p,cmd,{...car(25),site:null});
   assert.match(w.last('motor.error',p).text,/精灵球/);assert.equal(after,p.cash)
 }
 assert.equal(w.last('motor.remove',other).id,m.motor);
 const again=world(),u=again.user('owner',structuredClone(w.saved.get(p.id)));
 assert.deepEqual(again.last('motor.start',u).orbOwned,[25]);
 again.act(u,'deliver',car(25));assert.match(again.last('motor.error',u).text,/精灵球/);
 assert.equal(again.orb(u,'release',{index:0,dst}).result,'out');
 const fresh=again.last('motor.car',u).car;
 for(const k of ['owner','style','color','hp','fuel','revision','mods'])assert.deepEqual(fresh[k],original[k],k);
 again.act(u,'board',{id:fresh.id});assert.equal(u.ride?.seat,0);
 assert.equal(again.cars.garageCar(u,25).color,finishes[3])
});
test('private carrier, heli and jet are usable after recall, dragon is excluded',()=>{
 for(const style of [11,18,19,34]){
   const w=world(),a=w.user('pilot'),b=w.user('viewer');
   if(style===11){
     assert(w.street.park(row(street,11,30)));
     assert.equal(w.cars.orbTarget(a,{street,style:11}),null)
   }
   w.act(a,'buy',car(style));
   const id=w.last('motor.car',a).car.id,m={motor:id,style};
   assert.equal(w.cars.orbTarget(b,m),null);
   if(style===34){assert.equal(w.cars.orbTarget(a,m),null);continue}
   assert.equal(w.orb(a,'capture',m).result,'caught');w.tick(5);
   assert.equal(w.orb(a,'release',{index:0,dst}).result,'out');
   const q=w.last('motor.car',a).car;
   assert.equal(q.y,style===18?.64:style===19?.38:0);
   w.act(b,'board',{id:q.id});assert(!b.ride);
   w.act(a,'board',{id:q.id});assert.equal(a.ride?.style,style)
 }
});
test('failed sports capture costs one throw, a replay or loan never takes a car or an extra ball',()=>{
 const w=world([],.71),a=w.user('p');
 const m={style:2,street};assert(w.street.park(row(street,2)));
 assert.equal(w.cars.orbTarget(a,m).chance,.65);
 assert.equal(w.orb(a,'capture',m).result,'escaped');
 assert.equal(w.orb(a,'capture',{...m,rev:0}).result,'stale');
 assert.equal(a.data.field.orbs.count,9);assert(w.street.get(street));
 assert(w.street.park(row('cb.share.15',15,-6,0)));assert.equal(w.cars.orbTarget(a,{style:15,street:'cb.share.15'}).chance,.83);
 assert(w.cars.weekendRide(a,15));const id=a.ride.id;w.act(a,'exit',{id});
 assert.equal(w.cars.orbTarget(a,{style:15,motor:id}),null)
});
test('park and release cover the eastern GP approach and respect exact world bounds',()=>{
 const w=world(),a=w.user('gp');a.x=34460;a.z=5376;a.y=8;
 assert(w.street.park(row(street,25,a.x+6,a.z,8)));
 assert(!w.street.park(row('cp.out',25,37800.1,5000,0)));
 assert.equal(w.orb(a,'capture',{style:25,street}).result,'caught');w.tick(6);
 assert.equal(w.orb(a,'release',{index:0,dst:{x:a.x,y:8,z:a.z-6,a:0}}).result,'out');
 w.tick(6);assert.equal(w.street.get(street)[1],34460);
 w.act(a,'claim',{street,style:25,x:a.x,y:8,z:a.z-6,a:0,hp:79});assert.equal(a.ride.id,street)
 const origin=source('online/walk-state');
 const accepts=Function('homes','colleagues','const {abs,max,hypot}=Math;'+
   origin.slice(origin.indexOf('function valid('),origin.indexOf('function unpack('))+';return valid')(new Set(),['test']);
 const walk=['n.east',a.x,a.y,a.z,0,2,...Array(21).fill(0)];
 assert(accepts(walk));
 walk[1]=37800;assert(accepts(walk));walk[1]=37801;assert(!accepts(walk));
 Object.assign(a,{ws:{},zCells:new Set(),stamp:w.ctx.clock()-1000,zFocusAt:0});
 w.street.handle(a,{t:'zone.focus',shift:a.shift,x:Math.floor(a.x/64),z:Math.floor(a.z/64)});
 assert(a.zView?.x>34000)
});
test('a fresh room reserves occupied street keys from committed SQLite slots before the owner reconnects',t=>{
 const dir=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'eastroads');
 mkdirSync(dir,{recursive:true});
 const store=mkdtempSync(join(dir,'orb-store-'));
 openAccounts(store,{}).close();
 const db=new DatabaseSync(join(store,'players.sqlite'));
 const insert=db.prepare('INSERT INTO users (id,identity,nick,name,avatar,cash,data,updated) VALUES(?,?,?,?,0,0,?,0)');
 const car={group:'vehicle',style:25,street,hp:75,fuel:88,color:123,owned:false};
 const data={field:{ammo:{},orbs:{count:8,rev:2,slots:[car,null,{group:'person',key:'crowd:n1'},
   {group:'person',echo:true,key:'crowd:n2'},'old slot',false,{group:'mob',street:'c.unrelated'}]}}};
 for(const [n,v] of [JSON.stringify(data),'{}','malformed save','{"field":{"orbs":{"slots":{"0":{"group":"vehicle","street":"c.bad"}}}}}'].entries()){
   insert.run('u'+n,'h'+n,'n'+n,'fixture'+n,v)
 }
 db.close();
 const saved=openAccounts(store,{});
 t.after(()=>saved.close());
 const ids=saved.orbKeys();
 assert.deepEqual(ids,[{owner:'u0',group:'vehicle',key:street},{owner:'u0',group:'person',key:'crowd:n1'}]);
 const w=world(ids),b=w.user('viewer');assert.deepEqual(w.last('motor.start',b).held,[street]);
 const a=w.user('u0',data);
 assert.equal(w.orb(a,'release',{index:0,dst}).result,'out');
 assert.equal(w.last('motor.car',b).car.id,street);
 w.tick(6);
 assert(w.street.get(street))
});
