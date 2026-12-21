import test from 'node:test';
import assert from 'node:assert/strict';
import loot from '../hosting/online/arena-loot.mjs';
import {gearCatalog,createKit,makeItem,addItem,kitAction} from '../hosting/online/arena-kit.mjs';
import {parkDrops,parkProps} from '../hosting/online/arena-spots.mjs';

function fixture(seed=1){
 let t=1e9;
 const messages=[],notices=[],broadcasts=[],users=[];
 const send=(p,m)=>messages.push([p,m]);
 const ctx={clock:()=>t,send,broadcast:m=>broadcasts.push(m),notice:(p,s)=>notices.push(s)};
 const service=loot(ctx,{live:p=>p.alive,update:p=>p.updates++});
 service.start(seed);
 const player=(x=-166.86,y=0,z=196.12)=>{
   const p={kit:createKit(),x,y,z,updates:0,alive:true};
   users.push(p);return p
 };
 const step=ms=>{t+=ms;service.tick(ms/1000,t)};
 const cmd=(p,op,fields={})=>service.handle(p,{t:'arena.loot',v:service.version,op,...fields},t);
 const sync=p=>{messages.length=0;service.sync(p);return messages.map(v=>v[1])};
 return {ctx,service,messages,notices,broadcasts,player,cmd,step,sync}
}
const at=(a,b)=>Math.hypot(a[1]-b[0],a[2]-b[1],a[3]-b[2]);
const shore={x:-242,y:-.9,z:362};
const tally=(p,id)=>p.kit.slots.reduce((n,s)=>s?.id===id?n+s.qty:n,0);

test('deterministic supply clusters, outdoors and both storeys, with strong gear indoors',()=>{
 const a=fixture(19),b=fixture(19),c=fixture(20),p=a.player();
 const packets=a.sync(p);
 assert.deepEqual(packets,b.sync(p));assert.notDeepEqual(packets,c.sync(p));
 assert.ok(packets.every(m=>Buffer.byteLength(JSON.stringify(m))<16000));
 assert.deepEqual(packets[0].props,parkProps);
 const rows=packets.slice(1).flatMap(m=>m.rows);
 assert.ok(rows.length>220);
 const counts=[0,0,0],rare=[0,0,0];
 for(const r of rows){
   const s=parkDrops.find(s=>at(r,s)<.01);
   assert.ok(s&&gearCatalog[r[4]]);
   counts[s[3]]++;if(r[5]>=3)rare[s[3]]++
 }
 assert.ok(counts[0]>145&&counts[1]>75&&counts[2]>15);
 assert.equal(rare[0],0);assert.ok(rare[2]>14&&rare[1]>25);
 assert.ok(rows.some(r=>Math.hypot(r[1]-p.x,r[3]-p.z)<.05));
 assert.equal(new Set(parkProps.map(([x,y,z])=>[x,y,z].map(t=>Math.round(t*10)).join('/'))).size,parkProps.length)
});

test('one ground claim survives simultaneous players, retry, forged data and reconnect',()=>{
 const {service,player,cmd,step,sync,broadcasts}=fixture(),p=player(),q=player(),o=service.near(p)[0];
 assert.equal(o.item.id,'rapid');
 assert.equal(cmd(p,'take',{key:o.key,item:makeItem('rift')}),true);
 assert.equal(cmd(q,'take',{key:o.key}),false);
 step(220);
 assert.equal(cmd(p,'take',{key:o.key}),false);
 assert.equal(tally(p,'rapid'),1);assert.equal(tally(p,'rift'),0);assert.equal(tally(q,'rapid'),0);
 assert.equal(p.updates,1);assert.equal(broadcasts.filter(m=>m.op==='erase').length,1);
 assert.equal(sync(q).flatMap(m=>m.rows||[]).some(r=>r[0]===o.key),false);
 const v=service.version;
 service.start(1);assert.equal(cmd(p,'take',{key:o.key,v}),false);
 assert.ok(service.near(q).length);assert.equal(cmd(q,'take',{key:o.key}),true)
});

test('furniture identity, proximity and a late observer reflect the handoff',()=>{
 const {player,service,cmd,step,sync}=fixture(3);
 for(const id of ['bench','arcade','pingpong','treadmill','mahjong']){
   const [x,y,z]=parkProps.find(p=>p[3]===id),p=player(x,y,z),obj=service.near(p).find(o=>o.object&&o.item.id===id);
   assert.ok(obj&&obj.key<0);p.x+=15;
   assert.equal(cmd(p,'take',{key:obj.key}),false);
   p.x=x;p.y+=4;step(150);assert.equal(cmd(p,'take',{key:obj.key}),false);
   p.y=y;step(150);assert.equal(cmd(p,'take',{key:obj.key}),true);
   assert.equal(p.kit.slots[p.kit.selected].id,id);
   assert.ok(sync(p)[0].gone.includes(obj.key));
   const before=service.near(p);
   assert.ok(before.every(o=>o.key!==obj.key));
   assert.ok(service.drop(p,obj.item));
   assert.ok(service.near(p).some(o=>!o.object&&o.key>0&&o.item.id===id))
 }
});

test('thirty racing clients only get one desk, even after re-drop, late sync and replay',()=>{
 const {service,player,cmd,step,sync,broadcasts}=fixture(49);
 const i=parkProps.findIndex(r=>r[3]==='pingpong'),[x,y,z]=parkProps[i],key=-i-1;
 const crowd=Array.from({length:30},(_,i)=>Object.assign(player(x,y,z),{bot:i%4===3}));
 const before=sync(crowd[1])[0];
 const run=k=>crowd.filter(p=>cmd(p,'take',{key:k}));
 const owned=()=>crowd.reduce((sum,p)=>sum+tally(p,'pingpong'),0);
 const [winner,...rest]=run(key);
 assert.ok(winner);assert.equal(rest.length,0);assert.equal(owned(),1);
 assert.ok(!before.gone.includes(key));
 assert.equal(sync(crowd[1])[0].gone.filter(k=>k===key).length,1);
 step(630);assert.deepEqual(run(key),[]);
 const {drop:passed}=kitAction(winner.kit,{action:'drop'},1000000630);
 assert.equal(passed.id,'pingpong');
 assert.ok(service.drop(winner,passed));
 const again=service.near(winner).find(o=>o.item.id==='pingpong');
 assert.ok(again.key>0&&!again.object);
 step(630);crowd.reverse();assert.equal(run(again.key).length,1);
 assert.equal(owned(),1);
 const reset=sync(crowd.find(p=>!p.bot));
 assert.ok(reset[0].gone.includes(key));assert.ok(!reset.some(m=>m.rows?.some(r=>r[0]===again.key)));
 assert.deepEqual(broadcasts.filter(m=>m.op==='erase').map(m=>m.key),[key,again.key]);
 for(const m of broadcasts.concat(reset))for(const secret of ['kit','phone','auth','cash','avatar','owner','bagState'])
   assert.equal(Object.hasOwn(m,secret),false);
 service.start(50);assert.ok(service.near(winner).some(o=>o.key===key))
});

test('aligned 1F and 2F supplies cannot be collected through the slab',()=>{
 const {service,player,cmd,step}=fixture();
 const [x,y,z]=parkDrops.find(o=>o[3]===2);
 const lower=parkDrops.find(o=>o[0]===x&&o[2]===z&&o[3]===1);
 assert.ok(lower&&y-lower[1]>3);
 const down=player(x,lower[1],z),up=player(x,y,z);
 assert.ok(service.drop(down,makeItem('rift')));
 assert.ok(service.drop(up,makeItem('treadmill')));
 const a=service.near(down).find(o=>o.item.id==='rift');
 const b=service.near(up).find(o=>o.item.id==='treadmill');
 assert.ok(a&&b);
 assert.equal(cmd(down,'take',{key:b.key,y}),false);
 assert.equal(cmd(up,'take',{key:a.key,y:0}),false);
 step(320);
 assert.equal(cmd(down,'take',{key:a.key}),true);assert.equal(cmd(up,'take',{key:b.key}),true);
 assert.equal(tally(up,'rift')+tally(down,'treadmill'),0)
});

test('no partial pickups, clips or armour restored by dropping, and no bot duplicate',()=>{
 const {player,service,cmd,step}=fixture(5),p=player(),q=player();q.bot=true;
 const gun={...makeItem('rail'),loaded:4};
 assert.ok(service.drop(p,gun));const key=service.near(p).find(o=>o.item.id==='rail').key;
 while(addItem(p.kit,makeItem('plank'))){}
 assert.equal(cmd(p,'take',{key}),false);
 assert.ok(cmd(q,'take',{key}));assert.equal(q.kit.slots[q.kit.selected].loaded,4);
 step(160);assert.equal(cmd(p,'take',{key}),false);
 const worn={...makeItem('vest',4),hp:9};assert.ok(service.drop(q,worn));
 const vest=service.near(q).find(o=>o.item.id==='vest'&&o.item.hp===9);
 assert.ok(cmd(q,'take',{key:vest.key}));assert.equal(q.kit.gear.vest.hp,9);
 p.alive=false;step(200);assert.equal(cmd(p,'take',{key:service.near(p)[0].key}),false);
 service.clear();assert.equal(service.near(p).length,0);assert.equal(service.drop(p,gun),false)
});

test('a receding floor can only lower a live claim through its current zone owner',()=>{
 const {player,service,cmd,step,sync,ctx,broadcasts}=fixture(2),p=player(-128,0,176),q=player(-128,0,176);
 const cell={owner:p,epoch:4};ctx.modules={zone:{authority:()=>cell}};
 assert.ok(service.drop({...p,y:4.1},makeItem('shell')));
 const key=broadcasts.at(-1).rows[0][0];
 const settle=(u,e,y)=>cmd(u,'settle',{rows:[[key,e,4.1,y]]});
 assert.equal(settle(q,4,0),false);
 assert.equal(settle(p,3,0),false);
 step(320);assert.equal(settle(p,4,5),false);
 step(320);cell.owner=q;cell.epoch++;
 assert.equal(settle(p,4,0),false);
 assert.equal(settle(q,5,0),true);
 assert.deepEqual(broadcasts.at(-1).rows,[[key,0]]);
 step(320);assert.equal(settle(q,5,-1),false);
 assert.equal(sync(p).flatMap(m=>m.rows||[]).find(r=>r[0]===key)[2],0);
 assert.ok(cmd(q,'take',{key}));
 step(320);assert.equal(settle(q,5,0),false);
 assert.equal(service.near(p).find(o=>o.key===key),undefined);
 assert.equal(broadcasts.filter(m=>m.op==='settle').length,1)
});

test('real shore, delayed reel, nearby restriction, no fabricated bait and single rewards',()=>{
 const {player,service,cmd,step,sync,ctx}=fixture(),p=player(-242,0,340);
 assert.equal(cmd(p,'cast',{x:-242,y:0,z:322}),false);
 step(150);assert.equal(cmd(p,'cast',{...shore,bait:true}),false);
 addItem(p.kit,makeItem('bait',1,2));
 step(150);assert.ok(cmd(p,'cast',{...shore,bait:true}));assert.equal(tally(p,'bait'),1);
 const c=sync(p).find(m=>m.op==='cast');
 assert.ok(c.bite>ctx.clock()+1200);
 step(600);assert.equal(cmd(p,'reel'),false);
 step(c.bite-ctx.clock()+120);assert.ok(cmd(p,'reel'));assert.ok(tally(p,'fish')+tally(p,'bait')>1);
 step(220);assert.equal(cmd(p,'reel'),false);
 step(220);assert.ok(cmd(p,'cast',shore));p.z+=4;step(4500);
 assert.equal(cmd(p,'reel'),false);assert.equal(sync(p).some(m=>m.op==='cast'),false);
 p.z-=4;step(200);assert.ok(cmd(p,'cast',shore));step(10000);assert.equal(cmd(p,'reel'),false);
 assert.deepEqual(service.near(p).filter(o=>o.item.qty<1),[])
});

test('bait increases the number of recoverable fish and a full bag leaves catch on the ground',()=>{
 let normal=0,hooked=0;
 for(let s=0;s<100;s++){
   for(const bait of [false,true]){
     const {player,cmd,step,sync,ctx}=fixture(s),p=player(-242,0,340);
     if(bait)addItem(p.kit,makeItem('bait'));
     assert.ok(cmd(p,'cast',{...shore,bait}));
     const c=sync(p).find(m=>m.op==='cast');
     step(c.bite-ctx.clock()+20);assert.ok(cmd(p,'reel'));
     if(bait)hooked+=tally(p,'fish');else normal+=tally(p,'fish')
   }
 }
 assert.ok(hooked>normal*1.5&&normal>20);
 const {player,cmd,step,sync,ctx,service}=fixture(),p=player(-242,0,340);
 while(addItem(p.kit,makeItem('plank'))){}
 assert.ok(cmd(p,'cast',shore));
 const c=sync(p).find(m=>m.op==='cast');step(c.bite-ctx.clock()+20);
 assert.ok(cmd(p,'reel'));assert.ok(service.near(p).find(o=>o.d<.01&&['bait','fish'].includes(o.item.id)))
})
