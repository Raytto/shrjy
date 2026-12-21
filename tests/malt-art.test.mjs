// Use the same THREE build and dynamic vertex buffers as the packed city.
// This only counts draws and projects the actual geometry. Real rasterization
// is covered separately by the isolated street fixture.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const T=Function(read('vendor/three.min.js')+';return T')();
const source=['motion','ribbon','hands','stage'].map(k=>read('src/gameplay/malt-'+k+'.js')).join('\n');
const core=read('src/core.js').split('const StreetStart=')[0];
const stage=Function('T','renderer','player','W','H',core+'\n'+source+'\nreturn {stage:maltStage(),m:MaltMotion}');
const tmp=new T.Vector3();
function setup(w,h){
 let view,lens;
 const renderer={
   setRenderTarget(target){assert.equal(target,null)},clear(){},
   render(room,camera){view=room;lens=camera;lens.updateMatrixWorld()}
 };
 const {stage:camera,m}=stage(T,renderer,{palette:0x23594c},w,h);
 const s={q:m.create(),paid:false,color:'red'};
 camera.draw(s);
 const meshes=view.children.filter(o=>o.isMesh),strands=meshes.filter(o=>!o.isInstancedMesh);
 const bottle=meshes.filter(o=>o.isInstancedMesh);
 const seen=new Set(),released=new Set();
 for(const o of meshes)for(const r of [o.geometry,o.material,...(o.isInstancedMesh?[o]:[])]){
   if(seen.has(r))continue;
   seen.add(r);r.addEventListener('dispose',()=>released.add(r))
 }
 const verify=(frame=false)=>{
   assert(meshes.length<=15);
   for(const o of bottle){
     assert(o.count<=o.instanceMatrix.count,'overrun '+o.geometry.type);
     assert(o.instanceMatrix.array.subarray(0,o.count*16).every(Number.isFinite));
     if(o.count)assert(o.instanceColor.array.subarray(0,o.count*3).every(Number.isFinite))
   }
   for(const o of strands)if(o.visible){
     for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite));
     if(frame){
       const a=o.geometry.attributes.position;
       for(let i=0;i<a.count;i+=5){
         tmp.fromBufferAttribute(a,i).project(lens);
         assert(Math.abs(tmp.x)<.938&&Math.abs(tmp.y)<.572&&Math.abs(tmp.z)<1,
           [w,h,'span',s.q.gap,'vertex',i,'x',tmp.x,'y',tmp.y].join(' '))
       }
     }
   }
 };
 function play(action,n,frames=false){
   for(let i=0;i<n;i++){
     m.tick(s.q,action,1/30);camera.draw(s);
     if(!(i%4)||i===n-1)verify(frames)
   }
 }
 function end(){
   camera.dispose();assert.equal(view.children.length,0);assert.deepEqual(released,seen)
 }
 return {s,play,end,verify,strands,bottle}
}
test('the counter, hand rigs, twisted ribbon and two coils fit the street draw budget',()=>{
 const {s,play,end,verify,strands}=setup(1280,720);
 assert.equal(strands.length,3);
 assert(!strands.some(o=>o.visible));verify();
 s.paid=true;
 play('twist',20,true);
 const first=strands[0].geometry.attributes.color.array.slice();
 assert(strands.every(o=>o.visible));
 play('pull',37,true);play('',29,true);play('twist',63,true);
 assert.notDeepEqual(first,strands[0].geometry.attributes.color.array);
 play('eat',25);
 assert(!strands.some(o=>o.visible));end()
});
test('the camera keeps stretched and folded syrup clear of the header and controls',()=>{
 for(const [w,h] of [[568,320],[844,390],[1024,768],[390,844]]){
   const {s,play,end}=setup(w,h);s.paid=true;s.color='green';s.q.work=12;
   play('pull',24,true);play('',14,true);play('twist',23,true);play('pull',30,true);
   end()
 }
});
