// CPU diagnostic with the actual accessory registry. A bare CDPlaces VM
// omits CityProps and cannot classify removable gates, signs or shelters.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
const root=new URL('../',import.meta.url),{read}=sourceReader(new URL('src/',root));
const T=runInNewContext(readFileSync(new URL('vendor/three.min.js',root),'utf8')+';T',{AbortController,console});
const CDData=runInNewContext(read('cddata.js')+';CDData',{Blob,Response,atob,DecompressionStream,TextDecoder});
const labels=[],scene=new T.Scene();
const document={createElement:()=>({getContext:()=>({
 translate(){},save(){},restore(){},scale(){},fillText(t){labels.push(t)},measureText(t){return {width:t.length*45}}
})})};
const core=read('core.js'),roads=read('cdroads.js');
const setup=[
 core.slice(core.indexOf('const $='),core.indexOf('const StreetStart=')),
 'let shadowDirty=false,reflectDirty=false;const cube=new T.BoxGeometry(),mapPart=()=>{},RubbleNet={propBroken:()=>false};',
 roads.slice(0,roads.indexOf('const CDRoads=')),read('cdplaces.js'),';({P:CDPlaces,CityProps,V})'
].join('\n');
const {P,CityProps,V}=runInNewContext(setup,{T,CDData,scene,document,uniforms:{},sampleShadow:'',windowClock:'',terrainSolid:{}});
P.init();
const large=b=>b.top-b.base>2.5&&b.w*b.d>=1;
const stats=P.sites.map(s=>{
 const missing=s.hit.filter(b=>!b.parcel&&!b.accessory&&!b.unseated),big=missing.filter(large);
 return {id:s.avenue,name:s.name,x:s.x,z:s.z,faces:s.base.geometry.index.count/3,hit:s.hit.length,missing:missing.length,
   big:big.length,units:s.plots?.length||0,boxes:big.map(b=>[b.x,b.z,b.w,b.d,b.base,b.top])}
});
const checks=[];
for(const id of [68,69]){
 const s=P.sites.find(q=>q.avenue===id);
 const found=s.hit.filter(b=>!b.parcel&&!b.unseated&&large(b));
 for(const b of found){
   const o=b.accessory;
   assert(o?.cityProp,id+' unassigned '+[b.x,b.z]);
   assert.equal(CityProps.find(o.k,o.uid),o);
   assert(o.draw.length&&o.indices,'accessory registry');
   const before=o.indices.array.slice(o.first,o.first+o.length);
   assert(before.some(i=>i!==before[0]));
   CityProps.hide(o);
   assert(o.dead&&o.indices.array.slice(o.first,o.first+o.length).every(i=>i===before[0]));
   CityProps.hide(o,false);
   assert(!o.dead);assert.deepEqual(o.indices.array.slice(o.first,o.first+o.length),before);
   checks.push([id,+b.x.toFixed(2),+b.z.toFixed(2),o.type,o.k,o.uid])
 }
}
const s=P.sites.find(q=>q.avenue===69);
const point=([x,z,y])=>V(s.x+s.c*x-s.t*z,y,s.z+s.t*x+s.c*z);
// The three unprinted flags are individual props. Taking out a post
// must also take its cloth, without taking either neighbouring flag.
const poles=[[40.61,6.33,0xca2520],[40.68,8.32,0xe7af31],[40.68,4.34,0x198065]].map(([x,z,tint])=>{
  const p=point([x,z,0]);
  const o=s.base.cityProps.find(q=>q.type==='sign'&&Math.hypot(p.x-q.x,p.z-q.z)<.02);
  assert(o&&o.solid&&o.draw.length===2,'post and cloth');
  assert.equal(o.over.c,tint);
  assert.equal(CityProps.find(o.k,o.uid),o);
  return o
});
for(const o of poles){
  const span=()=>o.indices.array.slice(o.first,o.first+o.length),before=span();
  assert(before.length>8*6&&new Set(before.slice(-8*6)).size===32);
  CityProps.hide(o);
  assert(o.dead&&new Set(span()).size===1&&poles.filter(q=>q.dead).length===1);
  CityProps.hide(o,false);
  assert(!o.dead);assert.deepEqual(span(),before)
}
for(const [from,to] of [
 [[-124.1,-133.57,2.62],[-124.1,-130.19,2.62]],
 [[-110.68,-133.57,2.62],[-110.68,-130.19,2.62]],
 [[-105.26,-132.38,1.51],[-105.26,-126.23,1.51]],
 [[-8.33,75.34,6.42],[-13.23,75.34,6.42]]
]){
 const a=point(from),b=point(to),d=b.clone().sub(a).normalize();
 const hit=()=>P.ray(a,d,a.distanceTo(b)+1)?.o;
 const o=hit();assert(o?.cityProp&&o.type==='pillar',JSON.stringify(from)+' target');
 CityProps.hide(o);assert.notEqual(hit(),o);
 CityProps.hide(o,false);assert.equal(hit(),o)
}
if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify({sites:stats,labels,marks:P.marks.map(({id,name,short,hint})=>({id,name,short,hint})),checks},null,1));
console.log('PASS',checks.length,'school boxes, four impact rays, exact hide/restore',JSON.stringify(checks));
