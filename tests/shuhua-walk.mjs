import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';

const root=new URL('../',import.meta.url),{read}=sourceReader(new URL('src/',root));
const game={AbortController,console};
runInNewContext(readFileSync(new URL('vendor/three.min.js',root),'utf8')+';this.pkg=T',game);
const T=game.pkg,labels=[];
const document={createElement:()=>({getContext:()=>({
 translate(){},save(){},restore(){},scale(){},fillText(t){labels.push(t)},measureText(t){return {width:t.length*45}}
})})};
const CDData=runInNewContext(read('cddata.js')+';CDData',{Blob,Response,atob,DecompressionStream,TextDecoder});
const V=(...a)=>new T.Vector3(...a);
const props=runInNewContext(readFileSync(new URL('src/chengdu-map/props.js',root),'utf8')+';CityProps',{
  T,V,Math,...Object.fromEntries(['floor','abs','cos','sin','round'].map(k=>[k,Math[k]])),
  clamp:(a,b=0,c=1)=>Math.max(b,Math.min(a,c)),mapPart(){},
  RubbleNet:{propBroken:()=>false},shadowDirty:false,reflectDirty:false
});
const P=runInNewContext(read('cdplaces.js')+';CDPlaces',{
 T,scene:new T.Scene(),document,CDData,CityProps:props,uniforms:{},windowClock:'',terrainSolid:{},sampleShadow:'',V
});
P.init();
const s=P.sites.find(q=>q.avenue===68);
const at=(u,v,y=0)=>[s.x+s.c*u-s.t*v,y,s.z+s.t*u+s.c*v];
const stats={plots:s.plots.length,props:s.base.cityProps.length,faces:s.base.geometry.index.count/3,
  detail:s.detail.geometry.index.count/3,contacts:s.hit.length,walk:0,ladders:0,roof:0,fixtures:0};
assert.equal(stats.plots,24);
for(const name of ['石室联合中学蜀华分校','原成都市第十四中学','蜀韵百年树','阳光体育'])assert(labels.includes(name),name);
assert.deepEqual(Array.from(s.plots,t=>t.lots[0].key).sort(),[
  'a6801','a6802','a6803','a6804',...Array.from({length:20},(_,i)=>'a'+(6840+i))
]);
for(const o of s.base.cityProps){
  assert.equal(props.find(o.k,o.uid),o,'duplicate '+o.k+'#'+o.uid)
}
function walk(tag,points,key='walk'){
 let y=.04,peak=0;
 for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(u-a,v-b)/.041);
   for(let k=0;k<=n;k++){
     const x=a+(u-a)*k/n,z=b+(v-b)*k/n,q=at(x,z,y);
     assert(!P.blocked(...q,.32,1.75,.39),tag+' blocked '+[x,z,y]);
     const h=Math.max(0,P.floor(...q,.29));
     assert(Math.abs(h-y)<.39,tag+' vertical step '+[x,z,y,h]);
     y=h;peak=Math.max(peak,y);stats[key]++
   }
 }
 return peak
}
assert(P.blocked(...at(82.82,12.51),.32,1.75,.39),'middle canopy post');
walk('entrance to corner',[[-9.06,-35],[-9.06,1.34],[-8,5],[12,9.24],[83.84,9.24],[83.84,15.79],[84,15.79]]);
walk('under pergola',[[-9,10.94],[9.2,10.94]]);
walk('under canopy',[[72.7,13.31],[92.93,13.31],[94,13.62]]);
walk('pond perimeter',[[-13.69,-3.25],[-13.69,-10.64],[-25.84,-10.64],[-25.84,-3.22],[-13.69,-3.22]]);
walk('round tables',[[14.12,10.09],[27.6,10.09],[27.6,14.7],[14.12,14.7],[14.12,10.09]]);
assert.equal(walk('stage',[[52.3,8.26],[52.3,13.3],[52.3,8.26]]),.63);
for(const [z,x,X,H,turn] of [[15.79,84,88.19,2.18,true],[19.85,83.99,88.37,1.31,true],
   [20.61,83.99,88.37,1.31,true],[16.21,89.61,97.12,2.2,false]]){
 const path=[[x,z],[X,z]];
 if(turn)path.push([x,z]);
 assert(Math.abs(walk('bar '+z,path,'ladders')-H)<1e-6)
}
const covers=s.hit.filter(o=>o.roof&&o.accessory);
assert.equal(covers.length,8);
for(const o of covers){
 for(let j=0;j<8;j++){
   const u=o.x+.13,v=o.z+1.315*((j+.5)/4-1),y0=3.53+.48*(1-(j/4-1)**2),y1=3.53+.48*(1-((j+1)/4-1)**2);
   const h=(y0+y1)*.5,[x,,z]=at(u,v),r=P.ray(V(x,6,z),V(0,-1,0),4);
   assert.equal(r?.o,o.accessory);
   assert(Math.abs(r.p.y-h)<1e-6);assert(Math.abs(P.floor(x,5,z,.08)-h)<1e-6);
   stats.roof++
 }
}
const accessories=new Set(s.hit.map(o=>o.accessory).filter(Boolean));
const ix=s.base.geometry.index.array,original=ix.slice();
for(const o of accessories){
 const own=s.hit.filter(h=>h.accessory===o);
 assert(own.length>0&&o.length>0&&!o.dead);
 props.hide(o);
 assert(own.every(h=>h.accessory.dead));
 assert(ix.subarray(o.first,o.first+o.length).every(k=>k===ix[o.first]));
 props.hide(o,false);
 assert(!o.dead&&ix.subarray(o.first,o.first+o.length).every((k,i)=>k===original[o.first+i]));
 stats.fixtures++
}
for(const [x,z,h] of [[88.08,15.79,2.18],[88.05,19.85,1.31],[93.234,16.21,2.2],
  [18.4,12.3,.91],[52.3,12.24,.63],[-15.82,17.8,3.62],[52.3,14.68,5.41],[78.9,12.51,4.01]]){
 const [X,,Z]=at(x,z),ray=()=>P.ray(V(X,h+1,Z),V(0,-1,0),2),o=ray()?.o;
 assert(o&&accessories.has(o),[x,z]+' missing accessory');
 assert(Math.abs(P.floor(X,h+.01,Z,.01)-h)<.0001);
 props.hide(o);
 assert(P.floor(X,h+.01,Z,.01)<h-.23&&ray()?.o!==o,'stale contact '+[x,z]);
 props.hide(o,false);
 assert.equal(ray().o,o,'stale repair '+[x,z])
}
console.log('PASS Shuhua',stats)
