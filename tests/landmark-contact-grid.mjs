// Collision grid versus the former all-sites and all-boxes loop.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
const root=new URL('../',import.meta.url),{read}=sourceReader(new URL('src/',root));
const game={AbortController,console};
runInNewContext(readFileSync(new URL('vendor/three.min.js',root),'utf8')+';this.pkg=T',game);
const T=game.pkg;
const document={createElement:()=>({getContext:()=>({
 translate(){},save(){},restore(){},scale(){},fillText(){},measureText(t){return {width:t.length*45}}
})})};
const CDData=runInNewContext(read('cddata.js')+';CDData',{Blob,Response,atob,DecompressionStream,TextDecoder});
await CDData.load();
const flags={linear:false};
const code=read('cdplaces.js').replace('const indexed=contactReady&&','const indexed=!flags.linear&&contactReady&&');
assert.ok(code.includes('!flags.linear'));
const P=Function('T','scene','document','CDData','uniforms','windowClock','terrainSolid','sampleShadow','V','flags',code+';return CDPlaces')(
 T,new T.Scene(),document,CDData,{},'',{},'',(...a)=>new T.Vector3(...a),flags);
P.init();
let seed=264817,boxes=0,indexed=0,cells=0,refs=0;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const radii=[.02,.29,.32,.4,.97,1.45,3.999,4,4.01,7.7],probes=[],updates=[];
for(const s of P.sites){
 boxes+=s.hit.length;
 if(s.contactCells){
   indexed++;cells+=s.contactCells.size;
   for(const a of s.contactCells.values())refs+=a.length
 }
 const local=(u,v,y,r)=>{
   const x=s.x+u*s.c-v*s.t,z=s.z+u*s.t+v*s.c;
   probes.push([x,y,z,r])
 };
 for(let i=0;i<s.hit.length;i++){
   const o=s.hit[i],r=radii[i%radii.length];
   const y=i%4===0?o.top+.015:i%4===1?o.base+.055:i%4===2?.046:(o.top+o.base)*.5;
   const u=o.x+o.rx*(random()*2-1),v=o.z+o.rz*(random()*2-1);
   local(u,v,y,r);
   if(i%13===0){
     local(o.x+o.rx+4,o.z,o.base+.03,4);
     local(Math.round(u/24)*24,Math.round(v/24)*24,y,r);
     local(o.x,o.z,o.base+.046,.32);
     probes.push([Math.round(s.x/256)*256,y,Math.round(s.z/256)*256,r]);
     updates.push([s,o])
   }
 }
 for(let i=0;i<12;i++)local((random()*2-1)*(s.w+40),(random()*2-1)*(s.d+40),.046,radii[i%10]);
}
assert.ok(indexed>=3&&cells>100&&refs>=cells);
const result=new Float64Array(probes.length*2);
function pass(linear,verify,n=probes.length){
 flags.linear=linear;
 const t=performance.now();
 for(let j=0;j<n;j++){
   const [x,y,z,r]=probes[j];
   const h=P.floor(x,y,z,r),b=+P.blocked(x,y,z,r,1.79,.38);
   if(!verify){result[j*2]=h;result[j*2+1]=b}
   else if(h!==result[j*2]||b!==result[j*2+1]){
     assert.deepEqual([h,b],[result[j*2],result[j*2+1]],probes[j].join(','))
   }
 }
 return Math.round(performance.now()-t)
}
pass(true,false,1200);pass(false,true,1200);
const basic=pass(true,false),quick=pass(false,true);
// In-place changes must work on the very next query, with no rebuild.
for(const [,o] of updates){
 if(o.parcel)o.parcel.down=true;
 else if(o.accessory)o.accessory.dead=true;
 else o.unseated=true
}
pass(true,false);pass(false,true);
for(const [,o] of updates){
 if(o.parcel)o.parcel.down=false;
 else if(o.accessory)o.accessory.dead=false;
 else o.unseated=false
}
pass(true,false);pass(false,true);
// Dynamic partial damage in a dense retail block. A person passes the
// opening, while a wider body cannot pass and the wall away from it holds.
let cuts=0;
for(const s of P.sites.filter(q=>q.retail))for(const t of s.plots){
 const b=t.lots[0],wall=b.bounds.find(o=>o.base===0&&o.top>3&&o.top<5&&Math.min(o.w,o.d)<.2&&Math.max(o.w,o.d)>4);
 assert.ok(wall,t.key);
 const {x:u,z:v}=wall,x=s.x+u*s.c-v*s.t,z=s.z+u*s.t+v*s.c;
 for(const linear of [false,true]){
   flags.linear=linear;
   assert.ok(P.blocked(x,.046,z,.30,1.74,.38),t.key);
   b.ruptures=[{x,y:1.02,z,r:1.08}];
   assert.equal(P.blocked(x,.046,z,.30,1.74,.38),false,t.key);
   assert.ok(P.blocked(x,.046,z,1.18,1.74,.38),t.key);
   const dx=wall.w>wall.d?wall.c:-wall.t,dz=wall.w>wall.d?wall.t:wall.c;
   assert.ok(P.blocked(x+3*(dx*s.c-dz*s.t),.046,z+3*(dx*s.t+dz*s.c),.30,1.74,.38),t.key);
   b.ruptures=null;
   assert.ok(P.blocked(x,.046,z,.30,1.74,.38),t.key)
 }
 cuts++
}
assert.equal(cuts,19);
console.log('Contact grid PASS',JSON.stringify({sites:P.sites.length,boxes,indexed,cells,refs,cuts,
 probes:probes.length,checks:probes.length*6,changed:updates.length,linearMs:basic,gridMs:quick}))
