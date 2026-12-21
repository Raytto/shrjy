import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const terrain=readFileSync(new URL('../src/city/mountain/terrain.js',import.meta.url),'utf8');
function evaluate(source,env){
 return Function(...Object.keys(env),'"use strict";'+source)(...Object.values(env))
}
function setup({cores=8,memory=8,blocked=false}={}){
 const threads=[],releases=[];
 let hide;
 const api=evaluate(
  'const {abs,min,max,floor,exp,sin,cos}=Math,clamp=(x,l=0,h=1)=>max(l,min(h,x)),mix=(a,b,k)=>a+(b-a)*k;\n'+
  'const minX=-2600,minZ=-2111,maxZ=1880,mx=240,NZ=786,unit=2,offX=-1760,offZ=-1035,CDTerrain={westJoin:-2030};\n'+
  terrain+'\nreturn {preheat,retireSampler,get heights(){return heights},at:(i,j)=>terrain(minX+2*i+1,minZ+2*j+1)*.81}',{
    navigator:{hardwareConcurrency:cores,deviceMemory:memory},Float64Array,
    addEventListener(k,fn){if(k==='pagehide')hide=fn},
    Blob:class{constructor([text]){this.text=text}},
    URL:{createObjectURL:b=>b.text,revokeObjectURL:t=>releases.push(t)},
    Worker:class{
      constructor(code){
        if(blocked)throw Error('Worker disabled');
        this.code=code;this.closed=0;threads.push(this)
      }
      terminate(){this.closed++}
      postMessage(data){this.data=data}
      complete(){
        evaluate('let onmessage;'+this.code+'\nonmessage({data})',{data:this.data,Float64Array,
          postMessage:(answer,transfers)=>{
            assert.equal(transfers.length,1);
            assert.equal(answer.buffer,transfers[0]);
            this.onmessage({data:answer})
          }})
      }
    }
  });
 return {api,threads,releases,hide}
}

test('western heights are bit-identical to direct main-thread samples, including transition rows',()=>{
 const {api,threads,releases}=setup();
 api.preheat();api.preheat();
 assert.equal(threads.length,1);assert.deepEqual(releases,[threads[0].code]);
 threads[0].complete();
 const a=api.heights;assert(a);assert.equal(a.length,240*786);
 for(let j=0;j<786;j++)for(let i=0;i<240;i++)assert.equal(a[i+240*j],api.at(i,j));
 assert(Math.max(...a.subarray(0,40*240))===0&&a.some(v=>v>95));
 assert.equal(threads[0].closed,1);
 api.preheat();assert.equal(threads.length,1)
});

test('slow, blocked, failed and cancelled workers leave the original CPU builder usable',()=>{
 for(const options of [{cores:2},{memory:2},{blocked:true}]){
   const {api,threads,releases}=setup(options);
   api.preheat();
   assert.equal(threads.length,0);assert.equal(releases.length,options.blocked?1:0);
   assert.equal(api.heights,null);assert(Number.isFinite(api.at(127,121)))
 }
 for(const action of ['preemption','pagehide','error','messageerror','bad data']){
   const {api,threads,hide}=setup();api.preheat();const w=threads[0];
   if(action==='preemption')api.retireSampler();
   if(action==='pagehide')hide();
   if(action==='error')w.onerror({preventDefault(){}});
   if(action==='messageerror')w.onmessageerror();
   if(action==='bad data')w.onmessage({data:new Float64Array(1)});
   assert.equal(w.closed,1);
   w.onmessage({data:new Float64Array(240*786)});
   assert.equal(api.heights,null);assert(Number.isFinite(api.at(45,275)))
 }
})
