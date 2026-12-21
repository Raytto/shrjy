// Measured city, actual footprint exclusions, destructive parcels, LOD and walk graph.
// Run zoo-views.mjs separately for real controls, movement and WebView2 rendering.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {onlineRoads} from './chengdu-fixture.mjs';
import {sourceReader} from '../tools/sources.mjs';
const root=new URL('../',import.meta.url),{read}=sourceReader(new URL('src/',root));
const T=runInNewContext(readFileSync(new URL('vendor/three.min.js',root),'utf8')+';T',{AbortController,console});
const labels=[];
const document={createElement:()=>({getContext:()=>({
 translate(){},save(){},restore(){},scale(){},fillText(t){labels.push(t)},measureText(t){return {width:t.length*45}}
})})};
const CDData=runInNewContext(read('cddata.js')+';CDData',{Blob,Response,atob,DecompressionStream,TextDecoder});
const V=(...a)=>new T.Vector3(...a),scene=new T.Scene();
const P=runInNewContext(read('cdplaces.js')+';CDPlaces',{T,scene,document,CDData,uniforms:{},windowClock:'',terrainSolid:{},sampleShadow:'',V});
const timings=[],steps=P.initSteps();let inside=true;
let t=performance.now();
for(const step of steps){
 const d=performance.now()-t;
 if(inside&&P.sites.at(-1)?.avenue>=130&&P.sites.at(-1)?.avenue<=133)timings.push(+d.toFixed(2));
 if(P.frontages.has('a13301'))inside=false;
 t=performance.now()
}
const zoo=P.extras.find(q=>q.walkLinks?.()?.some(row=>row.name==='动物园游步道'));
assert(zoo);
const sites=P.sites.filter(s=>s.avenue>=130&&s.avenue<=133);
assert.equal(sites.length,4);
const paths=zoo.walkLinks(),errors=[];
const ids=['a13001','a13002','a13101','a13201','a13202','a13301'];
const map=(near=true)=>{
 let fills=0,lines=0,blocks=0;
 const g={globalAlpha:1,save(){},restore(){},translate(){},beginPath(){},closePath(){},
   fill(){fills++},stroke(){lines++},fillRect(){blocks++},lineTo(x,z){assert(Number.isFinite(x+z))}};
 zoo.drawMap(g,near?2900:0,-18600,175,195,.76);
 return [fills,lines,blocks]
};
assert.deepEqual(map(),[2,14,6]);
assert.deepEqual(map(false),[0,0,0]);
for(const id of ids){
 const b=P.frontages.get(id).lots[0];
 const down=b.down;b.down=true;
 assert.deepEqual(map(),[2,14,5],id);b.down=down;
}
assert(labels.includes('大熊猫馆')&&labels.includes('非洲狮')&&labels.includes('水禽湖'));
for(const [x,z] of [[2839,-18721.92],[3059,-18585.37],[3002,-18622],[2705,-18522]]){
 assert(P.blocked(x,.059,z,.237,1.7,.26),'viewing rail '+[x,z])
}
for(const s of sites){
 const m=P.marks.find(q=>q.id===1600+s.avenue);
 assert(m&&!P.blocked(m.a,.046,m.b,.73,1.91,.25),s.name+' landing');
 P.update(m.a,m.b);
 assert(s.base&&s.detail,s.name+' missing layer');
 assert(s.base.visible&&s.detail.visible,s.name+' near');
 P.update(s.x+s.near+1,s.z);
 assert(s.base.visible&&!s.detail.visible,s.name+' medium');
 P.update(s.x+s.far+1,s.z);
 assert(!s.base.visible&&!s.detail.visible,s.name+' far');
 for(const p of s.plots){
   const b=p.lots[0];
   assert(b.skins.length>=6&&b.area>36&&P.frontages.get(b.key)?.lots[0]===b,b.key);
 }
}
const R=await onlineRoads(s=>s.replace('qa:{fine,cell,','qa:{CDPlaces,OldShops,Survey,fine,cell,'));
const {CDPlaces,Survey,OldShops}=R.qa;
CDPlaces.schools=P.schools;
const removed=[],preserved=[];
for(const t of R.tiles.values())if(t.footprints)Survey.decode(t.footprints,b=>{
 if(zoo.replaced(b.key)){
   removed.push(b.key);
   assert(CDPlaces.schools.replaced(b.key),b.key);
   assert(!OldShops.plan(b)?.open,b.key+' open');
 }
 if(b.key==='l99.-583.4v'||b.key==='l99.-580.2c'){
   const p=OldShops.plan(b);assert(p?.open&&p.id===b.key+':0:0');
   assert(!CDPlaces.schools.replaced(b.key));preserved.push(p.id)
 }
},true);
assert.equal(removed.length,19);assert.equal(preserved.length,2);
console.log('replaced',removed.length,'preserved',preserved);
let samples=0;
for(let k=0;k<paths.length;k++){
 const row=paths[k];
 for(let j=1;j<row.length;j++){
   const [x,z]=row[j-1],[X,Z]=row[j],n=Math.ceil(Math.hypot(X-x,Z-z)/.22);
   for(let i=0;i<=n;i++){
     const u=x+(X-x)*i/n,v=z+(Z-z)*i/n;
     if(P.blocked(u,.046,v,.48,1.72,.39)||R.blocked(u,.046,v,.48,1.72,.39,true)){
       const b=P.ray(V(u,27,v),V(0,-1,0),28);
       errors.push([k,j,+(u-2900).toFixed(1),+(v+18600).toFixed(1),b?.o?.parcel?.key]);break
     }
     samples++
   }
 }
}
console.log('samples',samples,'errors',JSON.stringify(errors),'steps',timings.length,'max step (VM)',Math.max(...timings));
assert(samples>12000&&timings.length>=25);
assert(!errors.length);
// Verify the footprints too. Testing only the path would miss tree
// trunks colliding with piers or the lower end of the existing bird walk.
let footprintSamples=0;
for(const s of sites)for(const b of s.hit){
 if(b.base>1.8)continue;
 const n=Math.max(1,Math.ceil(b.w*2.6)),m=Math.max(1,Math.ceil(b.d*2.6));
 for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const u=b.w*(2*i/n-1),v=b.d*(2*j/m-1);
   const x=s.x+b.x+u*b.c-v*b.t,z=s.z+b.z+u*b.t+v*b.c;
   assert(!R.blocked(x,.047,z,.12,1.72,.3,true),'collision '+[s.avenue,x,z]);
   footprintSamples++
 }
}
assert(footprintSamples>4500);
console.log('PASS',footprintSamples,'ground contacts clear of measured lots and road structures');
