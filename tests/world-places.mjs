// Compare every emitted site, triangle index, local damage address and
// collision envelope. This is a pure builder run without WebGL or network.
// node tests/world-places.mjs [--save file.json | --check file.json]
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {sourceReader} from '../tools/sources.mjs';

const root=new URL('../',import.meta.url),{read}=sourceReader(new URL('src/',root));
const labels=[],canvas={translate(){},save(){},restore(){},scale(){},fillText(text){labels.push(text)},measureText(){return {width:45}}};
const document={createElement:()=>({getContext:()=>canvas})};
const code=[readFileSync(new URL('vendor/three.min.js',root),'utf8'),read('core.js').split('const StreetStart=')[0],
   'const scene=new T.Scene(),uniforms={},sampleShadow="",windowClock="",terrainSolid={},mapPart=()=>{},RubbleNet={propBroken:()=>false};',
   'let shadowDirty=false,reflectDirty=false;',
   read('cddata.js'),readFileSync(new URL('src/chengdu-map/props.js',root),'utf8'),read('cdplaces.js'),
   'return {places:CDPlaces,props:CityProps}'
].join('\n');
const {places,props}=Function('document',code)(document);
const mib=n=>Math.round(n/1048576),round=x=>Math.round(x*100)/100;
let worst=0,duration=0,n=0,maxHeap=0,reserved=0;
const steps=places.initSteps();
while(true){
 const t=performance.now(),q=steps.next(),d=performance.now()-t;
 duration+=d;worst=Math.max(worst,d);n++;
 const m=process.memoryUsage();maxHeap=Math.max(maxHeap,m.heapUsed);reserved=Math.max(reserved,m.rss);
 if(q.done)break;
}
const geometry=createHash('sha256'),contacts=createHash('sha256'),damage=createHash('sha256');
const add=(h,x)=>h.update(JSON.stringify(x));
let vertex=0,i16=0,i32=0,prop=0,count=0;
for(const s of places.sites){
 add(contacts,[s.name,s.x,s.z,s.angle,s.w,s.d,s.h,s.near,s.far,s.rx,s.rz]);
 for(const o of s.hit)add(contacts,[o.x,o.z,o.w,o.d,o.base,o.top,o.round,o.c,o.t,o.rx,o.rz,o.parcel?.key]);
 for(const m of [s.base,s.detail]){
   if(!m)continue;
   const g=m.geometry,vertices=g.attributes.position.count;
   add(geometry,[m.name,g.boundingSphere.center.toArray(),g.boundingSphere.radius]);
   assert.equal(g.attributes.ink.count,vertices);
   assert.equal(g.attributes.uv.count,vertices);
   vertex+=vertices;
   const indexes=g.index.array;
   assert([2,4].includes(indexes.BYTES_PER_ELEMENT));
   if(indexes.BYTES_PER_ELEMENT===2)i16++;else i32++;
   for(const index of indexes)assert(index<vertices);
   for(const a of [g.attributes.position,g.attributes.ink,g.attributes.uv,g.index]){
     add(geometry,[a.count,a.array.constructor.name,a.itemSize,a.normalized]);
     geometry.update(a.array)
   }
   for(const o of m.cityProps||[]){
     prop++;add(damage,[o.k,o.uid,o.first,o.length,o.x,o.y,o.z,o.w,o.h,o.type]);
     assert(o.first>=0&&o.length>0&&o.first+o.length<=indexes.length);
     if(prop%77===1){
       const before=indexes.slice(o.first,o.first+o.length);
       props.hide(o);assert(o.dead);props.hide(o,false);
       assert(!o.dead);assert.deepEqual(indexes.slice(o.first,o.first+o.length),before)
     }
   }
 }
 for(const p of s.plots||[]){
   count++;const b=p.lots[0];
   assert.equal(p.mesh,s.base);assert.equal(p.close,s.detail);
   add(damage,[p.key,b.begin,b.end,b.near,b.x,b.z,b.ox,b.oz,b.w,b.d,b.skins])
 }
}
add(contacts,[places.marks,places.footpaths,labels]);
const summary={...places.stats(),vertex,i16,i32,prop,count,
 geometry:geometry.digest('hex'),contacts:contacts.digest('hex'),damage:damage.digest('hex')};
assert.equal(count,places.frontages.size);
const [mode,file]=process.argv.slice(2);
if(mode==='--save')writeFileSync(file,JSON.stringify(summary,null,2)+'\n');
if(mode==='--check')assert.deepEqual(summary,JSON.parse(readFileSync(file,'utf8')));
console.log(JSON.stringify({summary,steps:n,maxMs:round(worst),ms:round(duration),heap:mib(maxHeap),rss:mib(reserved)}));
