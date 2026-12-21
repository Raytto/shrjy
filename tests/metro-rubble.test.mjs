// Compact and ordinary room events both use ordered, 2-metre layer IDs.
// No game accounts, real sockets, timer delays or external services.
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import create from '../hosting/online/rubble.mjs';
import {compactBreak} from '../hosting/online/rubble-shared.mjs';
const expand=Function(readFileSync(new URL('../src/online/rubble-wire.js',import.meta.url),'utf8')+';return expandBreak')();

function scene(x=-5629,z=-8295){
 let now=800000,record,room;
 const player={id:'a',hp:100,x,z},events=[],sent=[];
 function start(){
   room=create({players:new Map([[player.id,player]]),clock:()=>now,
     saveWorld(k,v){assert.equal(k,'rubble');record=structuredClone(v)},
     loadWorld(){return record},
     broadcast(m){events.push(m)},send(p,m){sent.push(m)}})
 }
 const hit=(kind,d,key=kind+Math.floor(x/12)+'.'+Math.floor(z/12))=>
   room.handle(player,{t:'rubble.break',k:key,x,z,d});
 const dt=n=>{now+=n;room.tick(n*.001,now)};
 start();
 return {hit,dt,start,events,sent,shot(){player.firedAt=now},scare(m){room.handle(player,{...m,t:'rubble.scare'})},
   join(){room.join(player)},stats(){return room.stats()}}
}

test('nearby sites and all seven surface levels have independent addresses across a room reload',()=>{
 const s=scene(),ids=Array.from({length:576},(_,i)=>i);
 s.hit('e',[0]);assert(!s.stats().sites,'no accepted shot');
 s.shot();
 for(const d of [[-1],[576],[1.1],[0,37],[36],[0,72],[181],[324],[288,360],[0,144,360],ids.slice(0,321)])s.hit('e',d);
 for(const bad of ['e-0470.-692','e-470.-691','e-470.-6920','e-470.0','e5.1'])s.hit('e',[0],bad);
 s.hit('v',[2**28]);assert(!s.stats().sites);
 s.hit('e',ids.slice(0,300));s.dt(100);
 s.hit('e',ids.slice(300));s.dt(100);
 s.hit('e',[432,575]);s.dt(100);
 s.hit('v',[0,6295071,2**28-1]);s.dt(100);
 assert.deepEqual(s.stats(),{sites:2,pieces:579});
 assert.deepEqual(s.events.map(m=>m.life),[150,150,60]);
 assert(s.sent.some(m=>m.same));
 s.start();s.sent.length=0;s.join();
 const got=s.sent.filter(m=>m.k[0]==='e');
 assert.deepEqual(got.flatMap(m=>m.d),ids);
 assert.deepEqual(got.map(m=>m.d.length),[320,256]);
 s.dt(61000);assert.deepEqual(s.stats(),{sites:1,pieces:576});
 s.dt(45000);s.shot();s.scare(got[0]);s.dt(100);
 assert.equal(s.events.at(-1).pause,25);
 s.dt(44000);assert.equal(s.stats().sites,1);
 s.dt(25000);assert.equal(s.stats().sites,0)
});
test('one-lift and surviving elevated decks use the short 105s deadline',()=>{
 for(const [x,z] of [[-17199,-30499],[-1,-1],[1,1],[22519,3499],[1,3514],[-17000,18879],[22519,20499],[22534,0],[37799,20499],[-5629,-8295]]){
   const s=scene(x,z);s.shot();s.hit('e',[0,144,288,432,468,504,575]);s.dt(200);
   assert.deepEqual(s.stats(),{sites:1,pieces:7});assert.equal(s.events[0].life,105);
   s.start();s.dt(105000);assert(!s.stats().sites)
 }
 for(const [x,z] of [[-17213,0],[37814,0],[1,-30513],[1,20514]]){
   const s=scene(x,z);s.shot();s.hit('e',[1]);s.hit('v',[1]);assert(!s.stats().sites)
 }
});
test('compact signed runs and legacy frames keep exact deck order and the 28-bit verge key',()=>{
 for(const [k,d] of [['e-470.-692',[0,1,2,3,4,5,36,37,38,39,40,432,575,468]],['v-268.-553',[2**28-1,6,5,4,3,6295071]]]){
   const m={t:'rubble.break',shared:1,k,d,s:1,v:1,x:0,z:0,life:60,left:60,pause:0,g:1,has:0,by:'a',rid:6};
   const frame=JSON.parse(JSON.stringify(compactBreak(m)));
   assert.equal(expand(frame).k,k);assert.deepEqual(expand(frame).d,d);
   assert.deepEqual(compactBreak({...m,initial:1}).d,d)
 }
})
