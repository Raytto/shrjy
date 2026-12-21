import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const src=readFileSync(new URL('../src/director.js',import.meta.url),'utf8');
const rig=()=>vm.runInNewContext(src.slice(src.indexOf('const chaseRig='),src.indexOf('let aimBlend='))+'chaseRig',{
 abs:Math.abs,clamp:x=>Math.min(1,Math.max(0,x)),damp:(a,b,k,t)=>a+(b-a)*(1-Math.exp(-k*t))
});
test('Road chase eases down when starting, settles up slower, ignores crawl jitter',()=>{
 for(const hz of [24,30,60,120]){
   const c={sp:.28},q=rig(),advance=(n,sp)=>{c.sp=sp;for(let j=0;j<n;j++)q.step(c,1/hz);return q.motion};
   assert.equal(advance(hz,.28),0);
   const half=advance(hz/2,24);
   assert.ok(half>.88&&half<.89);
   assert.ok(advance(hz*2,23)>.999);
   assert.ok(advance(hz/2,0)>.29);
   assert.ok(advance(hz*3,0)<.001);
   assert.ok(advance(hz,-6)>.65);
 }
});
test('Obstruction snaps in, releases progressively and never follows a previous vehicle',()=>{
 const c={sp:6},q=rig(),dt=1/60;
 q.step(c,dt);
 assert.equal(q.limit(6,dt),6);
 assert.equal(q.limit(.36,dt),.36);
 const next=q.limit(6,dt);
 assert.ok(next>.36&&next<1);
 assert.equal(q.limit(.21,dt),.21);
 assert.equal(q.step({sp:0},dt),0);
 assert.equal(q.limit(6.1,dt),6.1);
});
