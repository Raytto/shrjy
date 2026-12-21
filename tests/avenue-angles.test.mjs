// Exercise the game geometry without WebGL. No wall data is mocked.
import test from 'node:test';
import createRoom from '../hosting/online/rubble.mjs';
import wings from '../hosting/online/rubble-avenue.mjs';
import {readFileSync} from 'node:fs';
import {runInNewContext,Script} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
import assert from 'node:assert/strict';
const file=f=>new URL('../'+f,import.meta.url);
const {read}=sourceReader(file('src/'));
const env={AbortController,console};
runInNewContext(readFileSync(file('vendor/three.min.js'),'utf8')+';this.pkg=T',env);
const T=env.pkg,scene=new T.Scene();
const document={createElement(){return {getContext(){return {
  translate(){},save(){},restore(){},scale(){},fillText(){},
  measureText(s){return {width:45*s.length}}
}}}}};
const CDData=new Script(read('cddata.js')+';CDData').runInNewContext({Blob,Response,atob,DecompressionStream,TextDecoder});
const places=new Script(read('cdplaces.js')+';CDPlaces').runInNewContext({
 T,CDData,scene,document,uniforms:{},sampleShadow:'',windowClock:'',terrainSolid:{},V:(...a)=>new T.Vector3(...a)
});
places.init();
const code=readFileSync(file('src/online/rubble-lots.js'),'utf8');
const {encodeWing,point}=new Function('clamp','mix',`
 const {min,max,atan2,round,floor}=Math;
 ${code.slice(code.indexOf(' function rakedHit('),code.indexOf(' function scar('))}
 return {encodeWing,point};
`)(x=>Math.min(1,Math.max(0,x)),(a,b,t)=>a+(b-a)*t);
const groups=[
 [10,5,14001],
 [12,2,14002],
 [13,4,14013],
 [15,0,14101],
 [16,12,14016],
 [18,9,14018],
 [20,0,14201],
 [21,5,14021,14022],
 [30,14,14301,14302,14303],
 [45,0,14401,14402,14403,14404,14405,14406,14407,14408],
 [44,0,14501,14502,14503,14504,14505],
 [39,0,14601,14602,14603,14604],
 [40,8,14701],
 ['成都南站 · 斜拉桥',0,14102],
 ['成都银泰中心 · in99',0,14901],
 [73,0,14801,14802,14803],
];
const rows=[],legacy=[];
for(const [site,count,...ids] of groups){
 const s=places.sites.find(t=>t.avenue===site||t.name===site);
 assert.ok(s,site);
 const old=Array.from({length:count},(_,i)=>'a'+(100*site+i+1));
 assert.deepEqual(Array.from(s.plots,t=>t.key).filter(k=>+k.slice(1)<14000),old);
 for(const key of old)legacy.push(places.frontages.get(key).lots[0]);
 for(const id of ids){
   const key='a'+id,t=places.frontages.get(key),b=t?.lots[0];
   assert.ok(b&&s.plots.includes(t)&&t.mesh===s.base&&b.key===key,key);
   assert.ok(b.bounds.length&&b.skins.length&&b.skins.length<512&&b.area>10,key);
   rows.push({s,t,b,key})
 }
}
const world=(s,x,z)=>[s.x+s.c*x-s.t*z,s.z+s.t*x+s.c*z];
test('unchanged legacy addresses, exact neighbour boundaries and numbered physical units',()=>{
 assert.equal(rows.length,35);assert.equal(legacy.length,59);
 let skins=0,hits=0;
 for(const {s,b,t,key} of rows){
   for(const h of b.bounds){assert.equal(h.parcel,b);assert.ok(s.hit.includes(h))}
   for(const o of s.plots)if(o!==t){
     const c=o.lots[0];
     assert.ok(c.end<=b.begin||b.end<=c.begin,key);
     if(c.near.end>c.near.begin&&b.near.end>b.near.begin)assert.ok(c.near.end<=b.near.begin||b.near.end<=c.near.begin,key)
   }
   const arch=s.avenue===73;
   if(arch)assert.equal(b.skins.filter(o=>o.h0===1.29&&o.h1===1.29).length,96,key);
   if(key==='a14502')assert.equal(b.skins.filter(o=>o.h0===1.4&&o.h1===1.4).length,16,key);
   for(const f of b.skins){
     const web=arch&&f.h0===1.29&&f.h1===1.29&&Math.abs(f.w-25/24)<1e-6;
     const foot=key==='a14502'&&f.h0===1.4&&f.h1===1.4&&f.w===4.5;
     assert.ok(f.offset>=b.begin&&f.offset+12<=b.end&&f.w>=.31&&(web||foot||Math.min(f.h0,f.h1)>1.98),key)
   }
   skins+=b.skins.length;hits+=b.bounds.length
 }
 console.log('Building groups',JSON.stringify({sites:groups.length,old:legacy.length,new:rows.length,skins,hits}))
});
test('legacy vertical hits retain old wire values; raked quads address the two drawn triangles',()=>{
 let flat=0,raked=0,tapered=0,checks=0,maxError=0;
 const samples=[[0,0],[0,1],[1,0],[1,1],[.13,.71],[.63,.17],[.5,.5],[.07,.874],[.916,.677]];
 for(const lot of [...legacy,...rows.map(o=>o.b)]){
   const v=places.frontages.get(lot.key).mesh.geometry.attributes.position.array;
   for(const q of lot.skins){
     const sloped=q.stepX||q.stepZ||q.skewX||q.skewZ;
     if(sloped)raked++;else flat++;
     if(q.skewX||q.skewZ)tapered++;
     const b={skins:[q]},o=q.offset;
     const vertices=[0,3,6,9].map(i=>new T.Vector3().fromArray(v,o+i));
     for(const [u,w] of samples){
       let p;
       if(sloped){
         // Interpolate the *rendered* triangles, independently of the codec.
         const [A,B,C,D]=vertices,k=Math.min(u,w);
         p=A.clone().multiplyScalar(1-Math.max(u,w)).addScaledVector(C,k)
           .addScaledVector(w>u?B:D,Math.abs(w-u));
         const uncoded=encodeWing(b,p),decoded=point(b,uncoded);
         const error=Math.hypot(decoded.x-q.nx*.081-p.x,decoded.y-p.y,decoded.z-q.nz*.081-p.z);
         const tolerance=(Math.max(A.distanceTo(B),C.distanceTo(D))+Math.max(A.distanceTo(D),B.distanceTo(C)))/2046+.003;
         assert.ok(error<tolerance,JSON.stringify({key:lot.key,o,u,w,error,tolerance}));
         maxError=Math.max(maxError,error);checks++;continue
       }
       p={x:q.x+u*q.w*q.ux,z:q.z+u*q.w*q.uz,y:q.y+u*q.dy+(q.h0*(1-u)+q.h1*u)*w};
       const t=Math.min(1,Math.max(0,((p.x-q.x)*q.ux+(p.z-q.z)*q.uz)/q.w));
       const j=Math.min(1,Math.max(0,(p.y-q.y-q.dy*t)/(q.h0+(q.h1-q.h0)*t)));
       const expected=Math.round(j*1023)*1024+Math.round(t*1023);
       assert.equal(encodeWing(b,p),expected,lot.key);checks++
     }
   }
 }
 assert.ok(raked>50&&flat>400&&tapered>10);
 console.log('Facade projection',JSON.stringify({flat,raked,tapered,checks,maxError}))
});

// Find a face with unoccupied space on its outer side. A physical mask can
// be much smaller than the model (e.g. only the Ferris wheel's footings).
function sample(s,b){
 for(const o of b.bounds){
   if(o.top-o.base<.91)continue;
   const y=(o.base+o.top)/2;
   for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
     const ax=u*o.c-v*o.t,az=v*o.c+u*o.t;
     const dir=new T.Vector3(s.t*az-s.c*ax,0,-s.c*az-s.t*ax),width=u?o.w:o.d;
     const [X,Z]=world(s,o.x+ax*width,o.z+az*width);
     const p=new T.Vector3(X,y,Z),src=p.clone().addScaledVector(dir,-.84);
     const ray=()=>places.ray(src,dir,1.44);
     const hit=ray();
     if(!hit||hit.o.parcel!==b||Math.abs(hit.d-.84)>.08)continue;
     const blocked=(r=.30)=>places.blocked(X,y-.78,Z,r,1.65,.26);
     if(!blocked())continue;
     b.down=true;const isolated=!blocked();b.down=false;
     if(isolated)return {X,y,Z,ray,blocked}
   }
 }
}
test('each new site has a reachable face, opens locally and restores independently',()=>{
 let opened=0,wide=0;
 for(const {s,b,key} of rows){
   const spot=sample(s,b);assert.ok(spot,key);
   const {X:x,y,Z:z,ray,blocked}=spot;
   assert.ok(blocked(),key);assert.equal(ray()?.o.parcel,b);
   b.ruptures=[{x,y,z,r:1.19}];
   try{
     assert.equal(blocked(),false,key);
     assert.ok(!ray()||ray().o.parcel!==b,key);
     assert.ok(blocked(1.36),key);wide++
   }finally{b.ruptures=null}
   assert.equal(ray()?.o.parcel,b,key);
   b.down=true;
   try{
     assert.equal(blocked(),false,key);
     assert.ok(!ray()||ray().o.parcel!==b,key);
     for(const t of s.plots)if(t.key!==key)assert.ok(!t.lots[0].down,t.key);
     opened++
   }finally{b.down=false}
   assert.ok(blocked(),key);assert.equal(ray()?.o.parcel,b,key)
 }
 assert.equal(opened,35);assert.equal(wide,35)
});
test('Nanhe walkways, vehicle lanes and the South Station flyover stay open after damage',()=>{
 let samples=0;
 for(const [name,keys] of [['南河桥（彩虹桥）',[14801,14802,14803]],['成都南站 · 斜拉桥',[14102]]]){
   const s=places.sites.find(o=>o.name===name),ribs=keys.map(id=>places.frontages.get('a'+id).lots[0]);
   const draw=()=>{
     const out=[];
     const check=(u,v,y,r,h)=>{
       const [x,z]=world(s,u,v);
       assert.equal(places.blocked(x,y,z,r,h,.38),false,[name,u,v,y].join(' '));
       out.push(places.floor(x,y+.06,z,r));samples++
     };
     if(ribs.length===3){
       for(let k=-126;k<=126;k++){
         const v=k/4,y=2.604-.00104*v*v;
         for(const f of [-1,1]){check(f*6.18,v,y,1.16,2.58);check(f*14.43,v,y+.06,.315,1.72)}
       }
     }else{
       for(let k=-369;k<=369;k++)for(const f of [-1,1])check(f*7.36,k/3,15.29,1.28,3.48)
     }
     return out
   };
   const pristine=draw();
   for(const b of ribs)b.down=true;
   try{assert.deepEqual(draw(),pristine)}finally{for(const b of ribs)b.down=false}
   assert.deepEqual(draw(),pristine)
 }
 console.log('Bridge deck samples',samples)
});
test('35 physical targets round-trip exact impact and legacy marks through both room handlers',()=>{
 let hits=0,reconnects=0;
 for(const {key,s,b} of rows){
   const [x,z,limit,n,,,colliders]=wings[key],probe=sample(s,b);
   assert.equal(x,Math.round(b.x*20)/20,key);assert.equal(z,Math.round(b.z*20)/20,key);
   assert.equal(limit,b.limit,key);assert.equal(n,b.skins.length,key);
   assert.equal(colliders.length,b.bounds.length,key);
   const point={x:probe.X,y:probe.y,z:probe.Z},hit=encodeWing(b,point);
   assert.ok(hit>=0&&hit<n*1048576,key);
   for(const survival of [false,true]){
     let time=200000;
     const a={id:'a',x:point.x,z:point.z,hp:80,firedGun:'shell'};
     const onlooker={id:'b',x,z,hp:100},sync=[],seen=[];
     const room=createRoom({clock:()=>time,modules:survival?{arena:{}}:{},
       players:new Map([[a.id,a],[onlooker.id,onlooker]]),
       send(p,m){if(p===onlooker)sync.push(m)},broadcast(m){seen.push(m)}});
     const request={t:'rubble.lot',k:key,x,z,hit};
     for(let i=1;i<=Math.ceil(limit/8);i++){
       a.firedAt=time+=1250;
       a.firedPoint={...point,shot:time};
       room.handle(a,request);room.handle(a,request);
       const score=Math.min(8*i,limit),msg=seen.at(-1);
       assert.equal(seen.length,i,key);
       assert.equal(msg.d[0],score*536870912+hit,key);
       assert.deepEqual(msg.cuts,[[score,Math.round(point.x*50),Math.round(point.y*50),Math.round(point.z*50)]],key);
       assert.equal(room.wingDown(key),score===limit,key);
       hits++;
       if(i===1||score===limit){
         sync.length=0;room.resume(onlooker);
         const state=sync.find(q=>q.k===key&&q.initial);
         assert.deepEqual(state.d,seen.flatMap(q=>q.d),key);
         assert.deepEqual(state.cuts,seen.flatMap(q=>q.cuts),key);
         reconnects++
       }
     }
     time+=361000;room.idle(time);
     assert.equal(room.wingDown(key),false,key);
     assert.equal(room.stats().sites,0,key)
   }
 }
 assert.equal(reconnects,140);
 console.log('Synthetic room clocks',JSON.stringify({hits,reconnects}))
});
test('a nearby end can break into panels but remote and over-budget impacts stay culled',()=>{
 const source=readFileSync(file('src/online/rubble-shear.js'),'utf8');
 const budget={tier:1,liveDistance:180},live=new Set();
 const update=new Function('camera','budget','live',`
   const {min,floor}=Math;
   const makeWing=()=>({}),move=()=>{};
   ${source.slice(source.indexOf(' function update(v,t,b,u)'),source.indexOf(' function stats()'))}
   return update;
 `)({position:{x:0,z:0}},budget,live);
 const tile={mesh:{}},b={x:0,z:212,begin:0,end:240,skins:[{}]};
 const show=(z,extras={})=>update({focus:{x:0,z},...extras},tile,b,.015);
 assert.equal(show(3),true);
 assert.equal(show(166),false);
 assert.equal(show(190,{focus:null,hits:[{at:{x:1,z:3}}]}),true);
 budget.liveDistance=74;
 assert.equal(show(75),false);
 assert.equal(show(73),true);
 live.add({});
 assert.equal(show(1),false)
});
