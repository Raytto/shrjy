import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext, Script } from 'node:vm';
import { sourceReader } from '../tools/sources.mjs';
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
await CDData.load();
// A skinny north/south hall, a wide rotated shopping centre, and a large
// mall with off-axis tenant bays. Use the shipped collider and material code.
const cases=[
 [22,32,0,{levels:3,step:4.5,doors:[0,1],portal:5}],
 [48,35,-.27,{levels:6,step:4.82,doors:[0,2,3],portal:6,skin:false}],
 [121,76,.935,{levels:5,step:5.55,doors:[1,3],portal:9}]
];
const src=read('cdplaces.js').replace('yield* tianfuSpine();',`
  cases.forEach(([w,d,a,o],i)=>{
    place(500+i,'Mall '+i,27000+i*250,16200,180,180,0,40);
    section(()=>{model.test=mallInteriors.space(0,0,w,d,{a,...o})})
  });
`).replace('return {pos,width,depth,levels,','return {length,aisle,count,pos,width,depth,levels,');
const P=new Script(src+';CDPlaces').runInNewContext({
 T,CDData,scene,document,cases,uniforms:{},sampleShadow:'',windowClock:'',terrainSolid:{},V:(...a)=>new T.Vector3(...a)
});
P.init();
for(const [index,[w,d,a,opt]] of cases.entries()){
 const m=P.sites.find(site=>site.avenue===500+index);
 const {levels,step,pos,run,lane,voidW,shop,length,aisle,count}=m.test;
 function xy(u,v){const [x,z]=pos(u,v);return [m.x+x,m.z+z]}
 function path(nodes,y,name){
   let feet=y;
   for(let i=1;i<nodes.length;i++){
     const [u,v]=nodes[i-1],[X,Z]=nodes[i],n=Math.ceil(Math.hypot(X-u,Z-v)/.091);
     for(let k=0;k<=n;k++){
       const [x,z]=xy(u+(X-u)*k/n,v+(Z-v)*k/n);
       const info=[name,i,k,(x-m.x).toFixed(2),(z-m.z).toFixed(2),feet.toFixed(2)].join(' ');
       assert.equal(P.blocked(x,feet,z,.32,1.72,.39),false,info);
       const h=Math.max(0,P.floor(x,feet,z,.319));
       assert.ok(Math.abs(feet-h)<.326,info+' step '+h);feet=h
     }
   }
   return feet
 }
 test('Mall '+w+' × '+d+' · gates, tenants, continuous stair circuits, removal',()=>{
   assert.ok(m.plots.length===1);
   for(let side=0;side<4;side++){
     const u=[0,w/2-.1,0,.1-w/2][side],v=[d/2-.1,0,.1-d/2,0][side];
     const x=m.x+Math.cos(a)*u-Math.sin(a)*v,z=m.z+Math.sin(a)*u+Math.cos(a)*v;
     assert.equal(P.blocked(x,0,z),!opt.doors.includes(side),'door '+side);
     assert.ok(P.blocked(x,step,z),'upper curtain wall '+side)
   }
   const V=run*.5,U=voidW*.5,r=U+(shop-U)*.58;
   let feet=0;
   const steps=[[lane,-V-1.9],[lane,V+1.9]];
   const cross=[[lane,V+1.9],[-r,V+1.9],[-r,-V-1.9],[lane,-V-1.9]];
   for(let i=0;i<levels;i++){
     for(let j=0;j<count;j++)for(const side of [-1,1])for(const q of [-1,1]){
       const v=q*(aisle+(j+.5)*length);
       if(length>4.5)path([[side*r,v],[side*(shop+1.1),v]],feet,'tenant')
     }
     if(i===levels-1)break;
     feet=path(steps,feet,'ascent');
     assert.equal(feet,(i+1)*step);
     feet=path(cross,feet,'cross')
   }
   assert.equal(P.floor(m.x,levels*step,m.z),levels*step);
   for(let i=levels-1;i>0;i--){
     feet=path(cross.slice().reverse(),feet,'reverse cross');
     feet=path(steps.slice().reverse(),feet,'descent');
     assert.equal(feet,(i-1)*step)
   }
   m.plots[0].lots[0].down=true;
   assert.equal(P.floor(m.x,levels*step,m.z),-Infinity);
   m.plots[0].lots[0].down=false;
   assert.equal(P.floor(m.x,levels*step,m.z),levels*step)
 })
}
