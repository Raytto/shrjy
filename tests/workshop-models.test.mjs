// Exercise the real geometry factories without installing a renderer.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {partsFor} from '../hosting/online/motor-tuning.mjs';
import {catalog} from '../hosting/online/motor-market.mjs';
import {sourceReader} from '../tools/sources.mjs';
const load=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const source=name=>load('src/'+name+'.js');
function garage(){
 const body=sourceReader(new URL('../src/',import.meta.url)).read('garageplus.js')
   .replace('return draw\n})();','return Object.assign(draw,{vinyl,spoiler})\n})();')
   .replace('return {doorway,draw,lights',`
     const calls=[];
     put=(batch,matrix,colour,condition)=>calls.push({batch,condition});
     return {calls,coach,discKit,roadFit,caliper,bake,fittedTrim,doorway,draw,lights`);
 return Function([
   load('vendor/three.min.js'),
   source('core').split('const StreetStart=')[0],
   'const carNames=[],scene=new T.Scene(),uniforms={},sampleShadow="",solidMat=new T.MeshBasicMaterial();',
   source('render/batches').split('class DistrictBatch')[0],
   source('garage').split(' const P=-1,')[0]+'return {spec}})()',
   source('cycleworks').split('const CycleWorks=')[0],
   source('motorbikes').split(' function park()')[0]+'return {register}})()',
   source('roadkit').split('const roadTreads')[0],
   source('vehicles/dynamics'),body,
   'return {...GaragePlus,Tyres}'
 ].join('\n'))()
}
const models=catalog.filter(({style})=>partsFor(style));
test('A worn showroom clone previews fitted parts without repairing or changing the street car',()=>{
 const {coach,fittedTrim,calls}=garage();
 const shop=Function('M','T','buildCar','performance',
   source('online/motor-stage').replace('return {make,fit,paint','return {preview:()=>modelCar,make,fit,paint')+
   '\nreturn ServiceBay')(()=>({}),{PerspectiveCamera:class{}},(x,z,a,color,style)=>({x,z,a,color,style}),performance);
 const p=coach(2),c={style:2,hull:4,hullMax:85,color:0xba3332,mods:{wing:2,stripe:3}};
 shop.make({},c);
 const view=shop.preview();
 assert.ok(view!==c&&view.shopPreview&&!c.shopPreview);
 view.mods={...c.mods};
 const trim=(a,hp)=>fittedTrim(a,null,p,0,hp,c.color,hp,0);
 trim(c,c.hull/c.hullMax);
 assert.equal(calls.length,0);
 trim(view,c.hull/c.hullMax);
 assert.equal(new Set(calls.map(o=>o.batch)).size,3);
 assert.ok(calls.every(o=>o.batch&&o.condition===4/85));
 assert.equal(c.hull,4);
 trim(c,.25);
 assert.equal(calls.length,6)
});
function check(batch,name){
 assert.ok(batch,name);
 const g=batch.g,xyz=g.attributes.position.array;
 assert.ok(g.index.count>2,name);
 assert.ok(Object.values(g.attributes).every(a=>a.isInstancedBufferAttribute||a.count===xyz.length/3),name);
 assert.ok(xyz.every(Number.isFinite),name);
 assert.ok(g.index.array.every(k=>k*3<xyz.length),name);
 return {triangles:g.index.count/3,xyz,hinge:g.attributes.hinge.array}
}
test('Rim, caliper and compound caches stay independent of stock and each other',()=>{
 const {discKit,roadFit,caliper}=garage();
 for(const level of [0,1]){
   const images=new Set();
   for(let i=1;i<=4;i++){
     const rim=discKit(6+i,level,true);
     const q=check(rim,'rim '+i);
     images.add(q.triangles);
     assert.equal(rim,discKit(6+i,level,true));
     assert.notEqual(rim,discKit(6+i,level,false));
     assert.ok(q.triangles<2400,'rim triangle count '+q.triangles);
     for(const n of [0,1,2]){
       if(n&&i===4)continue;
       const s=roadFit.skin(n,i,!!level);
       assert.equal(s,roadFit.skin(n,i,!!level));
       const k=check(s,'tread '+i);
       for(let j=0;j<k.xyz.length;j+=3){
          assert.ok(Math.abs(k.xyz[j])<.52);
          assert.ok(Math.hypot(k.xyz[j+1],k.xyz[j+2])<1.02)
       }
     }
   }
   assert.equal(images.size,4)
 }
 for(const n of [1,2,3])check(caliper(n),'brakes '+n)
});
test('Every orderable livery follows its door, has a hood-only view and fits the wheelbase',()=>{
 const {coach,fittedTrim,doorway}=garage();
 let cases=0,triangles=0,wingCount=0;
 for(const {style} of models){
   const opts=partsFor(style);
   if(!opts.wing)continue;
   const p=coach(style);
   for(const level of [0,1])for(let i=1;i<opts.stripe.length;i++){
     const label=style+'/'+i+'/'+level;
     const pair=fittedTrim.vinyl(p,i,level);
     assert.equal(pair,fittedTrim.vinyl(p,i,level));
     const hood=check(pair.hood,'bonnet '+label),doors=check(pair.sides,'door '+label);
     for(let j=2;j<hood.xyz.length;j+=3)
       assert.ok(hood.xyz[j]<p.cabin[0]-.059&&hood.xyz[j]>-p.H,label);
     assert.ok(doors.xyz.some((x,j)=>j%3===0&&x>0)&&doors.xyz.some((x,j)=>j%3===0&&x<0),label);
     for(let j=2;j<doors.xyz.length;j+=3)
       assert.ok(Math.abs(doors.xyz[j])<p.axle*.5-p.aw,label);
     if(!level)assert.ok(doors.hinge.some((x,j)=>j%2===0&&x>6*8192),'missing hinge '+label);
     assert.equal(doorway(style).sy,p.seat);
     if(style!==4)assert.ok(p.roof-p.seat>.70,'insufficient cap clearance '+label);
     cases++;triangles=Math.max(triangles,hood.triangles+doors.triangles)
   }
   for(let i=1;i<opts.wing.length;i++){
     const label='wing '+style+'/'+i;
     const [far,near]=[1,0].map(level=>{
       const q=fittedTrim.spoiler(p,i,level);
       assert.equal(q,fittedTrim.spoiler(p,i,level));
       const {xyz}=check(q,label);
       for(let j=0;j<xyz.length;j+=3){
         assert.ok(Math.abs(xyz[j])<p.W,label);
         assert.ok(xyz[j+2]<p.H+.12&&xyz[j+2]>0,label)
       }
       return xyz
     });
     assert.notEqual(far,near,label);
     assert.equal(far.length,near.length,label);
     assert.ok(far.every((x,j)=>Math.abs(x-near[j])<.04),label);
     if(style===2&&i===1)assert.ok(far.some((x,j)=>Math.abs(x-near[j])>.025),'sport deck LOD');
     wingCount++
   }
 }
 console.log({cases,wingCount,triangles});
 assert.ok(cases>=112&&wingCount>=32&&triangles<1800)
});
