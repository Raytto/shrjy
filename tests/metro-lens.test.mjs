import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
import test from 'node:test';
import {metro} from '../hosting/online/transit-map.mjs';
const code=readFileSync(new URL('../src/city/metro/world-step.js',import.meta.url),'utf8');
const {abs,hypot,min,max,round,sign}=Math;
const clamp=(n,a=0,b=1)=>max(a,min(b,n));
const soft=v=>{const k=clamp(v);return k*k*(3-2*k)};
const doorAt=z=>round(z/8)*8;
test('open train doors · continuous lateral shoulder path in both directions',()=>{
 const s={world:{x:0,z:0,y:0,c:-1,u:0,a:Math.PI},ride:null,trains:[{dir:-1,z:0},{dir:1,z:0}]};
 const ctx={s,sign,abs,max,min,soft,mix:(a,b,k)=>a+(b-a)*k,clamp,scannerZ:-54,streetFloor:9,hallFloor:4.95,doorAt,
   doorway:(tr,z)=>abs(z-doorAt(z))<.79,levelAt:()=>0};
 const [fit,probe]=runInNewContext(code+';[fitBoom,cameraSpace]',ctx);
 for(const side of [-1,1])for(const reverse of [false,true])for(const heading of [-1,1])for(const lane of [-.73,-.18,.04,.18,.71]){
   let previous,maxStep=0,minD=Infinity;
   s.boomGap=4.8;
   for(let i=0;i<=85;i++){
     const u=1.9+(reverse?85-i:i)*.06,x=u*side,z=-16+lane;
     s.ride=u>=5.159?s.trains.find(tr=>tr.dir===side):null;
     const pos={x,y:1.33,z},boom={x:heading*1.16,y:1.55,z:heading*4.24};
     fit(pos,boom);
     const len=hypot(boom.x,boom.y,boom.z);
     const dir={x:boom.x/len,y:boom.y/len,z:boom.z/len};
     const d=probe(pos,dir,len+.24,1/60)-.24;
     const eye=[x+dir.x*d,1.33+dir.y*d,z+dir.z*d];
     if(previous)maxStep=max(maxStep,hypot(...eye.map((v,i)=>v-previous[i])));
     previous=eye;minD=min(minD,d)
   }
   const info=JSON.stringify({side,reverse,heading,lane,maxStep,minD});
   assert(maxStep<.57,info);assert(minD>.82,info)
 }
});

test('all adjacent journeys · the ±123 m train mesh wrap never moves a standing passenger',()=>{
 const file=path=>readFileSync(new URL('../src/'+path,import.meta.url),'utf8');
 const subway=file('subway.js'),catalog=file('parkdtIn_subway.js');
 const sync=subway.slice(subway.indexOf('function sync(dt)'),subway.indexOf('function act()'));
 const portal=catalog.slice(catalog.indexOf('const standard='),catalog.indexOf('function walkIn('));
 const map=metro.map(arr=>({exits:arr.map(([,x,z,,,,yaw])=>({x,z,a:yaw-Math.PI}))}));
 const ang=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
 let closed=-1;
 const s={},player={},MetroMap={stops:map,live:(i,j)=>i!==closed||j!==0};
 MetroMap.portal=runInNewContext(portal+';portal',{});
 const ctx={MetroMap,player,s,ang,clamp,soft,max,min,sin:Math.sin,cos:Math.cos,PI:Math.PI,HPI:Math.PI/2,
   terrainDeck:()=>0,streetFloor:8.85,concourseTop:-68.65,span:20,dwell:9,mid:14.5,half:5.5,
   tone(){},hiss(){},mix:(a,b,t)=>a+(b-a)*t,OrbTeam:{metCoder:true}};
 const [frame,update,place]=runInNewContext(code+'\n'+sync+';[frameAt,sync,placeWalker]',ctx);
 let routes=0;
 for(const [i,stop] of map.entries())for(const dir of [-1,1]){
   const to=i+dir;if(!map[to])continue;
   for(const alternate of [false,true]){
     closed=alternate?to:-1;
     const j=alternate?stop.exits.length-1:0,tr={dir,old:-1,offset:0},source=frame(i,j),dest=frame(to,+alternate);
     const dist=hypot(dest.x-source.x,dest.z-source.z);
     Object.assign(s,{i,j,world:source,ride:tr,trains:[tr],names:map,leg:null,reframe:null,
       x:dir*6.1,y:1.65,local:alternate?-16:16,a:Math.PI,p:0});
     let last,wrapped=0;
     for(let k=0;k<=672;k++){
       s.t=8.9+k/60;update(1/60);s.z=tr.z+s.local;place(s,0);
       const {x,z,a}=player;
       if(last){
         if(abs(last.mesh-tr.z)>200)wrapped++;
         const speed=hypot(x-last.x,z-last.z);
         assert(speed<dist*1.7/660+.45,'world jump '+JSON.stringify({i,j,to,k,speed,dist}));
         assert(abs(ang(last.a,a))<.018,'rotation jump '+JSON.stringify({i,j,to,k}));
         if(last.speed!=null)assert(abs(speed-last.speed)<.11,'speed jump '+JSON.stringify({i,j,to,k,speed}));
         last.speed=speed
       }
       last={x,z,a,mesh:tr.z,speed:last?.speed}
     }
     assert.equal(wrapped,1);assert.equal(s.i,to);assert.equal(s.j,+alternate);
     assert(abs(player.x-(dest.x-s.x*dest.c+s.local*dest.u))<1e-5);
     assert(abs(player.z-(dest.z-s.x*dest.u-s.local*dest.c))<1e-5);
     routes++
   }
 }
 assert.equal(routes,4*(map.length-1))
});
