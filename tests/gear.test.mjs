import test from 'node:test';
import assert from 'node:assert/strict';
import fieldRoom from '../hosting/online/field.mjs';
import {streetDrops} from '../hosting/online/street-drops.mjs';
import {gearCatalog,gearValue,packLoad} from '../hosting/online/gear-catalog.mjs';

function rig(){
 let t=1800000000000,sites=[];
 const players=new Map(),events=[];
 const ctx={
   players,clock:()=>t,send:(p,m)=>events.push([p.id,structuredClone(m)]),
   notice:(p,text)=>events.push([p.id,{t:'notice',text}]),
   broadcast:(m,skip)=>{for(const q of players.values())if(q!==skip)ctx.send(q,m)},
   stageDrops:q=>{sites=structuredClone(q)},loadWorld:()=>structuredClone(sites),
   save:()=>{},pay:(p,n)=>p.cash>=n&&(p.cash-=n)>=0,
   earn:(p,n)=>p.cash+n<=2e9&&(p.cash+=n)>0
 };
 const room=fieldRoom(ctx);
 function enter(id){
   const p={id,data:{},x:40,y:1,z:60,a:0,cash:5000,started:true};
   players.set(id,p);room.prepare(p);room.join(p);room.start(p);
   const f=p.data.field;
   const send=m=>room.handle(p,m);
   const buy=(key,kind='gear')=>{
     t+=380;
     const m={t:'field.buy',kind,gun:key,order:f.order,price:-1};
     send(m);send(m)
   };
   const use=(action,key,worn=false,kind='gear')=>{
     const m={t:'field.gear',action,kind,key,worn,rev:f.kit.rev,price:12345,qty:999};
     send(m);send(m)
   };
   return {p,f,buy,use,send,take:id=>send({t:'field.take',id})}
 }
 return {enter,events,ctx,step:n=>t+=n,get sites(){return sites}}
}
test('a purchase, equip, swap and sale are each settled once, including a worn item',()=>{
 const r=rig(),a=r.enter(1),b=r.enter(2);
 const {f,p,buy,use}=a;
 buy('canvas');buy('trail');
 assert.equal(f.kit.wear.bag,'canvas');assert.equal(f.kit.items.trail,1);
 use('wear','trail');
 assert.deepEqual(f.kit.items,{canvas:1});
 assert.equal(f.kit.wear.bag,'trail');
 buy('lemon');use('wear','lemon');buy('aqua');use('wear','aqua');buy('leaf');use('wear','leaf');
 const look={bag:'trail',feet:'lemon',head:'leaf',body:'aqua'};
 assert.deepEqual(f.kit.wear,look);
 const seen=id=>r.events.findLast(([n,m])=>n===id&&m.t==='field.outfit'&&m.id===p.id)[1];
 assert.deepEqual(seen(b.p.id),{t:'field.outfit',id:p.id,wear:look});
 r.enter(3);assert.deepEqual(seen(3).wear,look);
 const before=p.cash;
 use('sell','lemon');use('sell','constructor',true);use('sell','__proto__',true);
 assert.equal(p.cash,before);
 use('sell','lemon',true);
 assert.equal(p.cash,before+gearValue(gearCatalog.lemon.price));
 assert.equal(seen(2).wear.feet,undefined);
 use('remove','trail',true);
 assert.deepEqual(f.kit.items,{canvas:1,trail:1});
 assert.equal(packLoad(f),5)
});
test('a dropped pack or gun has a single recipient, survives a reload and cannot be auto-taken in place',()=>{
 const r=rig(),a=r.enter(1),b=r.enter(2);
 a.buy('canvas');a.use('drop','canvas',true);
 const q=r.sites[0],id=q.items[0].id;
 assert.ok(q.loose);assert.equal(a.f.lastFall,undefined);
 b.take(id);assert.equal(b.f.kit.wear.bag,undefined);
 r.step(700);a.take(id);assert.equal(a.f.kit.wear.bag,undefined);
 b.p.x+=9;b.take(id);assert.equal(b.f.kit.wear.bag,undefined);
 b.p.x-=9;b.take(id);b.take(id);assert.equal(b.f.kit.wear.bag,'canvas');
 assert.deepEqual(b.f.kit.items,{});assert.equal(r.sites.length,0);
 a.buy('rapid','gun');a.use('drop','pulse',false,'gun');
 assert.equal(a.f.ammo.pulse,20);
 a.use('drop','rapid',false,'gun');
 assert.equal(a.f.ammo.rapid,undefined);
 const gun=r.sites[0].items[0];
 assert.equal(gun.kind,'gun');assert.equal(gun.rounds,36);
 const reloaded=streetDrops(r.ctx,{field:p=>p.data.field,status:()=>{},guns:{pulse:[],rapid:[]}});
 r.step(700);
 reloaded.take(b.p,gun.id,r.ctx.clock());reloaded.take(a.p,gun.id,r.ctx.clock());
 assert.equal(b.f.ammo.rapid,36);assert.equal(a.f.ammo.rapid,undefined);
 b.use('sell','rapid',false,'gun');
 assert.equal(b.f.ammo.rapid,undefined);assert.equal(b.f.reserve.rapid,36)
});
test('capacity limits new purchases only, healing uses one kit, invalid or repeated operations do not credit cash',()=>{
 const r=rig(),{p,f,buy,use}=r.enter(1);
 for(let i=0;i<18;i++)buy('med');
 assert.equal(packLoad(f),16);
 assert.equal(p.cash,5000-13*gearCatalog.med.price);
 buy('trail');assert.equal(f.kit.wear.bag,'trail');buy('med');assert.equal(packLoad(f),17);
 use('remove','trail',true);assert.equal(packLoad(f),18);
 buy('aqua');assert.equal(f.kit.items.aqua,undefined);
 use('wear','trail');assert.equal(packLoad(f),17);
 p.hp=11;
 use('use','med');use('use','med');
 assert.equal(p.hp,43);assert.equal(f.kit.items.med,13);
 p.cash=2e9;use('sell','med');assert.equal(f.kit.items.med,13);
 p.hidden=true;use('drop','med');assert.equal(r.sites.length,0)
});
test('one independent roll per worn or stored item, cash at 25%, and no gun ever leaves on death',()=>{
 const r=rig(),{f,p,buy,use}=r.enter(1);
 buy('pulse','gun');buy('rapid','gun');buy('canvas');buy('aqua');use('wear','aqua');buy('med');buy('med');
 const seq=[.32,.34,.33,.34,.1,.9],before=p.cash;
 const fall=streetDrops(r.ctx,{field:q=>q.data.field,status:()=>{},guns:{pulse:[],rapid:[]},roll:()=>seq.shift()});
 fall.scatter(p,r.ctx.clock());
 assert.equal(seq.length,0);assert.equal(p.cash,before-Math.floor(before/4));
 assert.equal(f.kit.wear.bag,undefined);assert.equal(f.kit.wear.body,'aqua');
 assert.equal(f.kit.items.med,1);assert.deepEqual(f.ammo,{pulse:0,rapid:36});
 assert.deepEqual(r.sites[0].items.map(q=>q.key),['cash','pulse','canvas','med'])
});
