import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sourceReader} from '../tools/sources.mjs';

// Real workshop model factories, with a clock that interruptibly advances
// one body panel at a time. Each factory has an independent model cache.
function bodies(){
 const root=new URL('../',import.meta.url),load=file=>readFileSync(new URL(file,root),'utf8');
 const source=name=>load('src/'+name+'.js');
 const body=sourceReader(new URL('src/',root)).read('garageplus.js')
   .replace('return {doorway,draw,lights','return {bake,coach,advancing,queueShape,cache,doorway,draw,lights');
 return Function([
   load('vendor/three.min.js'),
   source('core').split('const StreetStart=')[0],
   'let elapsed=0;const performance={now:()=>++elapsed};',
   'const carNames=[],scene=new T.Scene(),uniforms={},sampleShadow="",solidMat=new T.MeshBasicMaterial();',
   source('render/batches').split('class DistrictBatch')[0],
   source('garage').split(' const P=-1,')[0]+'return {spec}})()',
   source('cycleworks').split('const CycleWorks=')[0],
   source('motorbikes').split(' function park()')[0]+'return {register}})()',
   source('roadkit').split('const roadTreads')[0],
   source('vehicles/dynamics'),body,
   'let frame=0;',source('vehiclepieces').replace('return {anticipate,pump,wreck','return {skin,drafts,anticipate,pump,wreck'),
   'return {...GaragePlus,groups,pieces:VehiclePieces,now:()=>elapsed,frame(){frame++}}'
 ].join('\n'))()
}
test('nearby cars preempt an unfinished LOD without a second instance or altered geometry',()=>{
 const a=bodies(),b=bodies();
 for(const style of [0,2,4,5,25,29,35])for(const level of [0,1]){
    const pa=a.coach(style),pb=b.coach(style);
    const ref=a.bake(pa,level),k=b.queueShape(pb,level);
    assert.equal(k,b.queueShape(pb,level));assert.equal(b.advancing.size,1);
    for(let i=0;i<3;i++)b.pump(b.now()+2);
    assert.equal(b.advancing.size,1);assert(!b.cache[k]);
    if(level)while(b.advancing.size)b.pump(b.now()+4);
    const result=b.bake(pb,level);
    assert.equal(result,b.bake(pb,level));assert.equal(b.advancing.size,0);
    assert.equal(a.groups.length,b.groups.length);
    for(const tag of ['g','v']){
       const m=ref[tag],n=result[tag];
       assert.equal(n.mesh.count,0);
       assert.deepEqual(m.g.index.array,n.g.index.array);
       for(const name of Object.keys(m.g.attributes))
         assert.deepEqual(n.g.attributes[name].array,m.g.attributes[name].array)
    }
 }
})

test('a planned high-speed impact publishes only on contact, preserving every glass and paint index',()=>{
 const plain=bodies(),warm=bodies(),p=warm.pieces;
 const driver={x:0,y:0,z:40,a:0,sp:85},other={x:0,y:0,z:0};
 const prepare=(model,limit)=>{
    warm.frame();p.anticipate(driver,other,model);p.pump(warm.now()+limit)
 };
 // 30 and 31 also cover long panels, where cut edges need extra vertices.
 for(const [style,limit] of [[2,4],[29,2e5],[25,7],[5,2e5],[30,17],[31,2e5]]){
    const ref=plain.bake(plain.coach(style),0),next=warm.bake(warm.coach(style),0);
    const groups=warm.groups.length;
    prepare(next,limit);
    assert.equal(warm.groups.length,groups,'preparing a near miss must not allocate a renderer batch');
    assert(p.drafts.has(next.g));
    assert.equal(!!p.drafts.get(next.g).ready,limit>1000);
    for(const key of ['g','v']){
       const a=plain.pieces.skin(ref[key]),b=p.skin(next[key]);
       assert.equal(p.skin(next[key]),b,'cache reused');
       assert(!p.drafts.has(next[key]));
       assert.equal(a.length,b.length);
       b.forEach((m,i)=>{
          const n=a[i];
          assert.equal(m.caps,n.caps);assert.equal(m.triangles,n.triangles);
          assert.equal(m.front,n.front);assert.equal(m.batches.length,n.batches.length);
          assert.deepEqual(m.g.index.array,n.g.index.array);
          for(const tag of Object.keys(n.g.attributes))assert.deepEqual(m.g.attributes[tag].array,n.g.attributes[tag].array);
          assert.deepEqual(m.corners.map(v=>v.toArray()),n.corners.map(v=>v.toArray()))
       })
    }
    assert.equal(plain.groups.length,warm.groups.length)
 }
});
test('irrelevant traffic causes no speculative fragments, near misses stay bounded and a reset drops all drafts',()=>{
 const w=bodies(),p=w.pieces,driver={x:2,y:0,z:0,a:0,sp:60},car={x:2,y:0,z:-55};
 const m=w.bake(w.coach(5),0);
 for(const skip of [{x:12},{y:9},{z:1},{z:-85},{breakSource:true}]){
   w.frame();p.anticipate(driver,{...car,...skip},m);p.pump(w.now()+1e4)
 }
 w.frame();p.anticipate({...driver,sp:4},car,m);p.pump(w.now()+1e4);
 assert.equal(p.drafts.size,0);
 for(const style of [0,2,4,5,25,29,35]){
   w.frame();p.anticipate(driver,car,w.bake(w.coach(style),0));p.pump(w.now()+1e4);
   assert(p.drafts.size<=6);assert.equal(p.report().built,0)
 }
 assert.equal(p.drafts.size,6);
 p.reset();p.pump(w.now()+1e4);
 assert.equal(p.drafts.size,0)
});
