import test from 'node:test';
import assert from 'node:assert/strict';
import {EventEmitter} from 'node:events';
import {chooseSpawn,parkSites,corridorSites,hubs} from '../hosting/online/spawns.mjs';
import {focus,zoneKey} from '../hosting/online/zone.mjs';
import {room,cap} from '../hosting/online/room.mjs';

const pos=({x,y,z,a})=>({x,y,z,a});
const distance=(p,q)=>Math.hypot(q.x-p.x,q.z-p.z);
const nearest=(p,others)=>Math.min(...others.map(q=>distance(p,q)));
const key=p=>zoneKey(p.x,p.z);
const origin={x:-165.18,y:.08,z:191.83,a:1.58};
function best(p,sites,others){
 assert.ok(sites.some(s=>distance(p,s)===0));
 assert.equal(nearest(p,others),Math.max(...sites.map(s=>nearest(s,others))))
}
test('60 fresh entries retain the D4 opening, then use the largest available gap',()=>{
 const players=new Map();
 assert.equal(cap,60);
 for(let i=0;i<cap;i++){
   const p=chooseSpawn(players),prior=[...players.values()];
   assert.deepEqual(p,chooseSpawn(players.values()));
   assert.ok(Object.values(p).every(Number.isFinite));
   if(!i)assert.deepEqual(p,origin);
   else if(i===1){
     assert.equal(p.a,origin.a);
     assert.ok(distance(p,origin)>=4&&distance(p,origin)<5)
   }else{
     best(p,i<20?parkSites:i<30?hubs:corridorSites,prior);
     assert.ok(nearest(p,prior)>=(i<20?35:i<30?750:279))
   }
   assert.equal(key(p)===key(origin),i<20);
   players.set(i,Object.freeze(p))
 }
 assert.equal(new Set([...players.values()].map(key)).size,41);
 const copy=chooseSpawn([]);copy.x=100;
 assert.deepEqual(chooseSpawn([]),origin)
});
test('the full reserve also fits the park cell, and corridor focus sets never overlap',()=>{
 const all=[...parkSites,...corridorSites];
 assert.equal(new Set(all.map(p=>p.x+','+p.z)).size,all.length);
 assert.ok(parkSites.length>20&&parkSites.every(p=>key(p)===key(origin)));
 assert.equal(corridorSites.length,cap-20);
 for(const p of corridorSites){
   assert.ok(p.x>=-1405&&p.x<=110&&p.z>=-3417&&p.z<=1145);
   if(!hubs.includes(p))continue;
   const view=focus(p);
   for(const q of [...parkSites,...hubs])if(q!==p){
     assert.ok([...focus(q)].every(cell=>!view.has(cell)),JSON.stringify([p,q]))
   }
 }
});
test('only the live neighbourhood controls overflow, including reconnect reservations',()=>{
 const crowd=Array.from({length:20},(_,slot)=>({...origin,slot,disconnected:slot===0?123:0}));
 const remote=chooseSpawn(crowd);
 best(remote,hubs,crowd);
 assert.ok(distance(remote,origin)>3000);
 crowd[0]={...remote,slot:0};
 const local=chooseSpawn(crowd);
 best(local,parkSites,crowd);
 assert.ok(distance(local,origin)>150);
 crowd.push(local);
 const next=chooseSpawn(crowd);
 best(next,hubs,crowd);
 assert.notEqual(key(next),key(remote));
 assert.deepEqual(chooseSpawn(corridorSites),origin)
});
test('at 59 occupants, each remaining corridor cell is usable even with drift across the D4 boundary',()=>{
 const locals=parkSites.slice(0,19).concat({...origin,z:260});
 assert.notEqual(key(locals.at(-1)),key(origin));
 for(const last of corridorSites){
   const others=corridorSites.filter(p=>p!==last).map(p=>({...p,x:p.x+12,z:p.z-10}));
   const roster=[...locals,...others];
   const p=chooseSpawn(roster);
   assert.deepEqual(p,last);
   assert.ok(!roster.some(q=>key(p)===key(q)))
 }
});
test('moving, clustered and partially occupied streets remain separated',()=>{
 // Deterministic movement around the shortlist, including non-zero floors.
 let seed=7919;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<300;i++){
   const local=i%2===0?19:20,roster=[];
   for(let j=0;j<cap-1;j++){
     const sites=j<local?parkSites:corridorSites;
     const p=sites[Math.floor(rand()*sites.length)];
     roster.push({...p,x:p.x+rand()*16-8,z:p.z+rand()*16-8,y:rand()*15})
   }
   const chosen=chooseSpawn(roster);
   const open=hubs.filter(p=>nearest(p,roster)>600);
   best(chosen,local<20?parkSites:open.length?open:corridorSites,roster);
   assert.ok(nearest(chosen,roster)>(local<20?15:270))
 }
});

// Exercise the real room protocol. In-memory tickets and snapshots stand in
// for account storage so this test cannot request an SMS or touch a live DB.
function fixture(t){
 const saved=new Map();
 const load=id=>({id,name:'Player '+id,avatar:1,cash:50,data:{},pos:saved.get(id)||null});
 const r=room({enter:load,load,history:()=>[],close(){},clean(){},
   flush(rows){for(const p of rows)saved.set(p.id,pos(p))}
 },{});
 t.after(()=>r.close());
 class Client extends EventEmitter{
   readyState=1;bufferedAmount=0;
   constructor(data){super();r.socket(this);this.write({t:'join',ver:1,...data})}
   write(m){this.emit('message',Buffer.from(JSON.stringify(m)),false)}
   send(raw){const m=JSON.parse(raw);if(m.t==='welcome')this.welcome=m}
   close(){this.readyState=3;this.emit('close',1006)}
   terminate(){this.close()}
 }
 return {r,saved,login:ticket=>new Client({ticket}),resume:resume=>new Client({resume})}
}
test('quitting frees the right neighbourhood even when a low or high slot is reused',t=>{
 const {r,login}=fixture(t);
 const clients=Array.from({length:cap},(_,i)=>login('p'+i));
 assert.equal(r.players.size,cap);
 const distant=clients.at(-1),empty=pos(distant.player);
 distant.write({t:'quit'});
 assert.deepEqual(pos(login('new').player),empty);
 clients[0].write({t:'quit'});
 const local=login('replacement').player;
 assert.equal(local.slot,0);
 assert.equal(key(local),key(origin));
 assert.ok(nearest(local,[...r.players.values()].filter(p=>p!==local))>=30);
 assert.equal(r.players.size,cap)
});
test('a saved position, a duplicate login and a socket resume all bypass the new-player choice',t=>{
 const {r,saved,login,resume}=fixture(t);
 for(let i=0;i<20;i++)login('local'+i);
 const old={x:-170.15,y:11.23,z:181.936,a:-.912};
 saved.set('returner',old);
 const a=login('returner');
 assert.deepEqual(pos(a.welcome.me),old);
 assert.deepEqual(a.player.lastSafe,old);
 const changed={x:-145.12,y:5.66,z:195.75,a:2.933};
 r.ctx.teleport(a.player,changed.x,changed.y,changed.z,changed.a);
 a.close();
 const b=resume(a.welcome.resume);
 assert.ok(b.welcome.rejoin);
 assert.deepEqual(pos(b.welcome.me),changed);
 const c=login('returner');
 assert.deepEqual(pos(c.welcome.me),changed);
 c.write({t:'quit'});
 assert.deepEqual(pos(login('returner').welcome.me),changed);
 saved.set('invalid',{...old,y:NaN});
 const repaired=login('invalid').player;
 assert.notEqual(key(repaired),key(origin));
 assert.deepEqual(pos(repaired),repaired.lastSafe)
});
