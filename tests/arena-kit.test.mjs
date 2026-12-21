import test from 'node:test';
import assert from 'node:assert/strict';
import {gearCatalog as cat,makeItem,createKit,current,addItem,consume,useArmor,kitAction,fireKit,tickKit} from '../hosting/online/arena-kit.mjs';

const take=(k,...args)=>assert.ok(addItem(k,makeItem(...args)),args[0]);
const action=(k,action,index,rest={})=>kitAction(k,{action,index,...rest},100);
const clone=k=>JSON.parse(JSON.stringify(k));

test('the six starter silhouettes are usable and cannot grant ranged weapons',()=>{
 for(const id of ['katana','plank','branch','trunk','chair','laptop']){
   const kit=createKit(id);
   assert.equal(current(kit).id,id);
   assert.equal(fireKit(kit,1),null);
   assert.equal(kit.slots.filter(Boolean).length,1)
 }
 for(const id of ['rapid','bench','__proto__','bag','med',{}])assert.equal(current(createKit(id)).id,'katana')
});

test('katana only, old key gaps filled before the bag, weapons become active when they land on the belt',()=>{
 const k=createKit();
 assert.equal(k.slots.length,9);assert.equal(current(k).id,'katana');
 assert.equal(k.slots.filter(Boolean).length,1);
 take(k,'pulse');take(k,'med');
 assert.equal(current(k).id,'pulse');
 assert.equal(action(k,'drop',0).drop.id,'katana');
 take(k,'bench');assert.equal(k.selected,0);
 assert.equal(fireKit(k,340),null);
 assert.equal(action(k,'drop').drop.id,'bench');
 assert.equal(k.selected,1);
 take(k,'katana');
 while(k.slots.includes(null))take(k,'branch');
 const full=clone(k);
 assert.equal(addItem(k,makeItem('rapid')),false);assert.deepEqual(k,full);
 take(k,'bag',1);
 take(k,'rapid');assert.equal(k.slots[9].id,'rapid');assert.equal(current(k).id,'branch');
 assert.deepEqual(action(k,'select',9),{});
 assert.equal(current(k).id,'rapid');assert.equal(k.slots[9].id,'branch')
});

test('bag tiers give 5 / 10 / 15 / 20 extra cells, shrinking migrates contents atomically',()=>{
 const k=createKit();
 for(let tier=1;tier<=4;tier++){
   take(k,'bag',tier);assert.equal(k.slots.length,9+tier*5);assert.equal(k.gear.bag.tier,tier)
 }
 assert.deepEqual(k.slots.filter(i=>i?.id==='bag').map(i=>i.tier),[1,2,3]);
 assert.deepEqual(action(k,'swap',1,{to:28}),{});
 take(k,'rapid');action(k,'swap',1,{to:23});
 assert.deepEqual(action(k,'equip',28),{});
 assert.equal(k.slots.length,14);assert.equal(k.gear.bag.tier,1);
 assert.ok(k.slots.find(x=>x?.id==='rapid'));assert.ok(k.slots.find(x=>x?.id==='bag'&&x.tier===4));
 while(k.slots.includes(null))take(k,'plank');
 const full=clone(k);
 assert.ok(action(k,'drop',undefined,{gear:'bag'}).error);assert.deepEqual(k,full);
 assert.ok(action(k,'unequip',undefined,{gear:'bag'}).error);assert.deepEqual(k,full);
 for(let i=0;i<5;i++)action(k,'drop',13-i);
 assert.equal(action(k,'drop',undefined,{gear:'bag'}).drop.tier,1);
 assert.equal(k.gear.bag,null);assert.equal(k.slots.length,9)
});

test('all guns start loaded, consume the right stack after the complete reload interval and survive zero',()=>{
 for(const [id,g] of Object.entries(cat)){
   if(g.kind!=='gun')continue;
   const k=createKit();take(k,id);
   assert.equal(current(k).loaded,g.mag);
   for(let i=0;i<g.mag;i++)assert.equal(fireKit(k,0),null);
   assert.equal(current(k).id,id);assert.equal(current(k).loaded,0);
   const wrong=g.ammo==='cell'?'light':'cell';take(k,wrong);
   const missing=cat[g.ammo].name;
   assert.ok(fireKit(k,0).includes(missing));assert.ok(action(k,'reload').error.includes(missing));
   take(k,g.ammo,undefined,g.mag-1);
   assert.deepEqual(action(k,'reload'),{});
   assert.equal(k.reload.end,100+g.reload);
   assert.equal(tickKit(k,99+g.reload),false);assert.ok(fireKit(k,99+g.reload));
   assert.equal(current(k).loaded,0);assert.equal(k.slots[3].qty,g.mag-1);
   assert.equal(tickKit(k,100+g.reload),true);assert.equal(k.reload,null);
   assert.equal(k.slots[3],null);assert.equal(k.slots[2].id,wrong);
   assert.equal(current(k).loaded,g.mag-1);assert.equal(tickKit(k,5000),false)
 }
});

test('switching, dropping or stowing an active weapon interrupts reload without creating or deleting rounds',()=>{
 for(const code of ['drop','swap','select']){
   const k=createKit();take(k,'rail');take(k,'cell');take(k,'bag',1);
   assert.equal(fireKit(k,0),null);action(k,'reload');
   const r=action(k,code,code==='select'?0:1,{to:9});
   assert.equal(k.reload,null);assert.equal(tickKit(k,9000),false);
   assert.equal(k.slots[2].qty,1);
   assert.equal((r.drop||k.slots.find(o=>o?.id==='rail')).loaded,cat.rail.mag-1)
 }
 const k=createKit();take(k,'rift');take(k,'cell');fireKit(k,0);
 action(k,'reload');action(k,'drop',2);assert.equal(k.reload,null);
 take(k,'arc');fireKit(k,0);take(k,'cell',3,5);action(k,'reload');tickKit(k,5000);
 assert.equal(k.slots[3].qty,4)
});

test('failed additions never leave partial stacks and consumption never creates phantom items',()=>{
 const k=createKit();take(k,'light',1,119);
 while(k.slots.includes(null))take(k,'bench');
 const original=clone(k);
 assert.equal(addItem(k,makeItem('light',1,2)),false);
 assert.deepEqual(k,original);
 assert.equal(consume(k,'light',120),false);assert.deepEqual(k,original);
 assert.equal(consume(k,'light',119),true);assert.equal(k.slots[1],null);
 for(const q of [-1,0,NaN,1.2])assert.equal(consume(k,'light',q),false);
 assert.equal(consume(k,'bench',1),false);
 const a=createKit();take(a,'bait',1,14);
 assert.equal(consume(a,'bait',13),true);assert.equal(a.slots[2],null);assert.equal(a.slots[1].qty,1);
 take(a,'med');assert.ok(kitAction(a,{action:'use',index:2},0,0).error);
 assert.equal(kitAction(a,{action:'use',index:2},0,8).heal,8);assert.equal(a.slots[2],null);
 take(a,'fish');action(a,'select',2);assert.equal(action(a,'use').heal,18);
 assert.equal(a.slots[2],null);assert.equal(current(a).id,'katana')
});

test('helmet and vest wear independently, stronger tiers absorb more, spent equipment disappears',()=>{
 for(const id of ['helmet','vest']){
   let prior=50;
   for(let tier=1;tier<=4;tier++){
     const k=createKit();take(k,id,tier);
     const hp=k.gear[id].hp;
     assert.equal(useArmor(k,50,id!=='helmet'),50);assert.equal(k.gear[id].hp,hp);
     const hurt=useArmor(k,50,id==='helmet');
     assert.ok(hurt<prior);prior=hurt;
     assert.equal(k.gear[id].hp,hp-(50-hurt));
     const n=useArmor(k,500,id==='helmet');
     assert.equal(550-(n+hurt),hp);assert.equal(k.gear[id],null)
   }
 }
 const k=createKit();take(k,'helmet',3);useArmor(k,33,true);
 const old=k.gear.helmet.hp;take(k,'helmet',4);
 assert.equal(k.slots[1].hp,old);assert.equal(k.gear.helmet.tier,4);
 action(k,'equip',1);assert.equal(k.gear.helmet.hp,old);
 const d=action(k,'drop',undefined,{gear:'helmet'}).drop;
 assert.equal(d.hp,old);assert.equal(k.gear.helmet,null);
 take(k,'vest',1);assert.deepEqual(action(k,'unequip',undefined,{gear:'vest'}),{});
 assert.equal(k.slots.find(o=>o?.id==='vest').tier,1)
});

test('explicitly forged slot, gear and count fields cannot be used to manufacture gear',()=>{
 const k=createKit();take(k,'bag',3);take(k,'med');const before=clone(k);
 for(const index of ['0','__proto__',-1,NaN,null,80,1.1,{},[]]){
   assert.ok(action(k,'drop',index).error);
   assert.ok(action(k,'swap',1,{to:index}).error);
   assert.ok(action(k,'drop',undefined,{gear:index}).error)
 }
 assert.equal(addItem(k,{id:'rapid',tier:1,loaded:900,qty:1}),false);
 assert.equal(addItem(k,{id:'vest',tier:1,hp:-1,qty:1}),false);
 assert.equal(addItem(k,{id:'__proto__',tier:1,qty:1}),false);
 assert.deepEqual(k,before);
 assert.equal(makeItem('constructor'),null)
});
