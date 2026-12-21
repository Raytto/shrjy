import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../src/gameplay/pebble-rules.js',import.meta.url),'utf8');
const P=runInNewContext(source+';PebbleRules');
function seeded(seed){
 return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
function check(s){
 const ids=s.floor.map(p=>p.id).concat(s.held);
 if(s.air)ids.push(s.air.id);
 if(s.scooped!=null)ids.push(s.scooped);
 assert.equal(ids.sort().join(''),'01234567');
 assert(s.drops.every(p=>s.floor.includes(p.p)));
 for(const p of s.floor)for(const b of s.floor)if(p!==b)assert(P.gap(p,b)>.071,'Overlapping stones')
}
function first(random){
 const s=P.create(random);check(s);
 assert(!P.act(s));P.tick(s,.64);assert.equal(s.phase,'choose');
 assert(P.act(s));assert(!P.act(s));P.tick(s,.8);check(s);
 assert.equal(s.phase,'ready');assert.equal(s.held.length,1);return s
}
function launch(s,grab=true){
 const start=s.held.length;
 assert(P.act(s));assert.equal(s.phase,'windup');
 P.tick(s,.36);check(s);assert.equal(s.held.length,start-1);
 assert.equal(s.phase,'seek');assert(s.air);
 assert(s.air.duration>=1.139&&s.air.duration<=1.426,'New flight time');
 assert((1.84-.05*(start-1))-s.air.duration>.344,'Noticeably shorter than original');
 if(grab){
   assert(P.pick(s,s.hint));assert(!P.pick(s,s.hint));
   P.tick(s,.7);check(s);
   assert.equal(s.phase,'catch');assert.equal(s.held.length,start-1);
 }
}
function catchAt(s,hit=true){
 const {x,z,duration,elapsed}=s.air;
 P.aim(s,hit?x:x<0?.33:-.33,z);
 P.tick(s,duration-elapsed+.001);check(s);
 assert.equal(s.miss,!hit);assert(!s.air)
}
test('Kneeling, scoop, toss and catch move the same stones; eight ends before any slip',()=>{
 const s=first(seeded(4253));
 for(let n=1;n<=7;n++){
   launch(s);
   const thrown=s.air.id;
   const prev=s.random;
   s.random=()=>n===7?0:.999;
   catchAt(s);s.random=prev;
   assert(s.held.includes(thrown));assert.equal(s.held.length,n+1);
   assert.equal(s.success,true);assert.equal(s.slips,0);
 }
 assert.equal(s.phase,'won');assert(!P.act(s));assert(!P.pick(s,0));assert.equal(s.tries,7)
});
test('Empty hand, caught without scooping and missed after a scoop all remain playable',()=>{
 const s=first(seeded(73223)),a=s.held[0];
 launch(s,false);catchAt(s);assert(!s.success);assert.equal(s.held[0],a);
 launch(s);const next=s.scooped;catchAt(s,false);assert.equal(s.held[0],next);assert.notEqual(next,a);
 assert(!P.act(s));P.tick(s,.65);check(s);
 launch(s,false);catchAt(s,false);assert.equal(s.held.length,0);assert.equal(s.drops.length,1);
 P.tick(s,.6);assert(P.act(s));assert.equal(s.phase,'choose');assert(P.act(s));
 P.tick(s,1);assert.equal(s.held.length,1);check(s)
});
test('Hands slow under load and contact is determined at the first palm crossing, not at pointer time',()=>{
 for(let n=2;n<8;n++)assert(P.speed(n)<P.speed(n-1));
 for(const hit of [true,false]){
   const s=first(seeded(82733));launch(s);
   const b=s.air;
   const x=b.x+P.reach(1)+(hit?-.00001:.00001);
   P.aim(s,x,b.z);P.tick(s,b.duration-b.elapsed-.001);
   assert(s.air&&s.phase==='catch');P.tick(s,.18);assert.equal(s.success,hit);
   assert.equal(P.aim(s,b.x,b.z),false);check(s)
 }
 const s=first(seeded(82733));launch(s);
 const b=s.air;P.tick(s,b.duration-b.elapsed-.002);P.aim(s,b.x,b.z);P.tick(s,.016);
 assert(s.miss,'A final instant tap must not teleport the hand')
});
test('Drift is curved and bounded, converges before the catch, and the launch is ballistic',()=>{
 let bent=0;
 for(let i=0;i<220;i++){
   const s=first(seeded(9231+i*277));launch(s,false);
   const b=s.air,at=t=>({...b,elapsed:b.duration*t});
   const x=P.airborne(at(0)),y=P.airborne(at(.5)),z=P.airborne(at(1));
   assert(Math.abs(x.y-z.y)<1e-7&&y.y>.39&&y.y<.47);
   assert.equal(P.gap(z,b)<1e-8,true);
   const c=P.predict(at(0)),d=P.predict(at(.4));
   if(Math.abs((c.x-b.x)*(d.z-b.z)-(c.z-b.z)*(d.x-b.x))>.00008)bent++;
   for(let j=0;j<=80;j++){
     const v=at(j/80),p=P.predict(v);
     assert(P.gap(p,b)<=p.radius&&p.radius>0);
     if(b.duration-v.elapsed<.199)assert(p.locked&&P.gap(p,b)<1e-9)
   }
   assert(P.predict(at(1)).radius<.018);
 }
 assert(bent>180,'Most guides must travel on a non-straight curve')
});
test('Full load rolls are exclusive, first pair is safe, and the throw survives both kinds of slip',()=>{
 const totals=[0,0,0];
 for(let i=0;i<15000;i++)totals[P.loss(7,(i+.5)/15000)]++;
 assert.deepEqual(totals,[7000,5000,3000]);
 for(const n of [0,1,2,8])assert.equal(P.loss(n,0),0);
 for(const [u,loss] of [[.002,2],[.085,1]]){
   const s=first(seeded(9));launch(s);catchAt(s);launch(s);const id=s.air.id;
   const old=s.random;let spent=false;
   s.random=()=>{if(spent)return old();spent=true;return u};
   catchAt(s);assert(s.success&&s.held.includes(id));assert.equal(s.slips,loss);assert.equal(s.drops.length,loss);
   for(const d of s.drops){
     const b=P.bounce({...d,age:.54});assert(P.gap(b,d.p)<1e-8&&Math.abs(b.y-.018)<1e-8)
   }
   P.tick(s,.56);assert.equal(s.drops.length,0);check(s)
 }
});
test('A player following the hint can reach all eight on independently shuffled tables',()=>{
 const attempts=[];
 for(let seed=0;seed<160;seed++){
   const s=first(seeded(17+535*seed));
   while(s.phase!=='won'&&s.tries<=80){
     launch(s);catchAt(s);P.tick(s,.61);check(s)
   }
   assert.equal(s.phase,'won','Unreachable or excessive retries at seed '+seed);
   attempts.push(s.tries)
 }
 attempts.sort((a,b)=>a-b);console.log('160 tables, throws p50 / p95 / max',attempts[80],attempts[152],attempts.at(-1))
});
