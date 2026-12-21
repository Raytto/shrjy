// Real packed 448 m survey and the in-game skyline queue. The headless
// fixture stubs transforms and excludes seeded outskirts, not survey plots.
import assert from 'node:assert/strict';
import test from 'node:test';
import {onlineRoads} from './chengdu-fixture.mjs';
import {readFileSync} from 'node:fs';

test('distant survey does not create collision lots, restore rubble or cover live tiles',async()=>{
 const roads=await onlineRoads(src=>`
 const camera={matrixWorld:{elements:{8:0,10:1}}};
 const M=()=>({}),trs=(m,...args)=>({elements:args});
 let quality=2;
 const down=new Set();RubbleNet.lotDown=k=>down.has(k);
 `+src.replace('vista:Vista,','down,vista:Vista,'));
 const {vista,tiles,down}=roads;
 const count=()=>[tiles.size,...[...tiles.values()].map(t=>t.lots.length+(t.built?1e6:0))];
 const before=count();
 function paint(room=9000){
   const out=new Map();
   let links=0;
   vista.draw(r=>{
     assert.ok(r.e.every(Number.isFinite)&&r.c.every(Number.isFinite),r.k);
     if(!r.k){links++;return}
     assert.ok(!out.has(r.k),'duplicate '+r.k);out.set(r.k,r.e)
   },room);
   assert.equal(vista.stats().drawn,out.size);
   assert.equal(vista.stats().roads,links);
   assert.ok(out.size+links<=room);
   return out
 }
 function move(x,z){
   let steps=0;
   do{vista.update(x,z);steps++;assert.ok(steps<1400)}while(vista.stats().pending);
   assert.ok(vista.stats().tiles<=1120);
   const drawn=paint();
   console.log({x,z,steps,drawn:drawn.size,tiles:vista.stats().tiles});
   return drawn
 }
 const start=move(-582.794,-361.68);
 assert.ok(start.size>50);
 assert.ok(vista.stats().roads>100);
 assert.equal(paint(9).size,9);
 const [key,[x,,z]]=start.entries().next().value;
 down.add(key);vista.invalidate();assert.ok(vista.dirty);
 assert.ok(!paint().has(key));assert.ok(!vista.dirty);
 down.delete(key);assert.ok(paint().has(key));
 const t=tiles.get(roads.id(Math.floor(x/448),Math.floor(z/448)));
 t.level=1;assert.ok(!paint().has(key));
 t.level=0;assert.ok(paint().has(key));
 move(-790,-6190);move(19080,-1410);move(-1910,-13240);
 assert.deepEqual(move(-582.794,-361.68),start);
 assert.deepEqual(count(),before);
});

test('air has low foreground loss, a monotone distance falloff and denser rain',()=>{
 const src=readFileSync(new URL('../src/render/sky.js',import.meta.url),'utf8');
 const body=src.match(/float cityAir\(float d\)\{([^}]+)\}/)[1];
 const air=Function('d','cameraPosition','shower',`
   const {max,exp}=Math,mix=(x,y,t)=>x+(y-x)*t;
   function smoothstep(l,r,y){const t=Math.min(1,max(0,(y-l)/(r-l)));return t*t*(3-2*t)}
   `+body.replaceAll('float ','const '));
 for(const y of [1.7,62,235,560]){
   const f=(d,x=0)=>air(d,{y},{x});
   assert.ok(f(500)<.05&&f(1500)<.2&&f(4500)<.8&&f(9850)>.98);
   for(let d=5;d<=9850;d+=5){
     assert.ok(f(d)>=f(d-5)&&f(d)-f(d-5)<.0016);
     assert.ok(f(d,1)>=f(d))
   }
 }
});

test('both Jiaozi glass shafts remain under their opposing roof fans and honour damage',()=>{
 const src=readFileSync(new URL('../src/sketch.js',import.meta.url),'utf8');
 const generate=Function('b',`
   const {min,max,sqrt,abs,round}=Math,list=[];
   function box(a,x,y,z,w,h,d){a.push({x,y,z,w,h,d})}
   ${src.slice(src.indexOf('function survey('),src.indexOf('function reset('))}
   survey(b,1);
   return list[0]?.a
 `);
 for(const s of [-1,1]){
   const b={name:'天府双塔 · '+(s<0?'北塔':'南塔'),kind:'twin',levels:16,active:16,storeys:s<0?58:48,
     x:-1025,z:-4643+28.16*s,w:40.78,d:43.17,H:218,rot:-.005};
   const pieces=generate(b);
   assert.equal(pieces.length,9);
   for(const q of pieces){
     const roof=210.875+7.122*s*(q.z-b.z)/(.927*21.57);
     assert.ok(Math.abs(q.y+q.h/2-roof)<.13);
     assert.ok(q.w>0&&q.d>0&&q.h>200)
   }
   assert.equal(generate({...b,last:{}}),undefined);
   assert.equal(generate({...b,active:12}),undefined)
 }
});
