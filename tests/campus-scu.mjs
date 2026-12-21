// Actual procedural parcels, camera rays, thresholds and road graph.
// Use --registered on the release build after the shared parcel rebuild.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {gzipSync} from 'node:zlib';
import {sourceReader} from '../tools/sources.mjs';
import {onlineRoads} from './chengdu-fixture.mjs';
import parcels from '../hosting/online/rubble-avenue.mjs';
const root=new URL('../',import.meta.url),{read}=sourceReader(new URL('src/',root));
const game={AbortController,console};
runInNewContext(readFileSync(new URL('vendor/three.min.js',root),'utf8')+';this.pkg=T',game);
const T=game.pkg,labels=[];
const document={createElement:()=>({getContext:()=>({
 translate(){},save(){},restore(){},scale(){},fillText(t){labels.push(t)},measureText(t){return {width:t.length*45}}
})})};
const CDData=runInNewContext(read('cddata.js')+';CDData',{Blob,Response,atob,DecompressionStream,TextDecoder});
await CDData.load();
const P=runInNewContext(read('cdplaces.js')+';CDPlaces',{
 T,scene:new T.Scene(),document,CDData,uniforms:{},windowClock:'',terrainSolid:{},sampleShadow:'',V:(...a)=>new T.Vector3(...a)
});
P.init();
const R=await onlineRoads(s=>s.replace('qa:{fine,cell,','qa:{CDPlaces,CDTerrain,OldShops,Survey,fine,cell,'));
Object.assign(R.qa.CDPlaces,P);
const {CDTerrain,OldShops,Survey}=R.qa;
const sites=P.sites.filter(s=>s.avenue>=85&&s.avenue<=87);
const [W,H,J,B]=sites;
const scu=P.extras.find(s=>s.replaced('l9.-317.3p'));
const xy=(s,x,z)=>[s.x+x*s.c-z*s.t,s.z+x*s.t+z*s.c];
const stats={floor:0,rays:0,down:0,registered:0,plots:0,marks:0,paths:[],shops:0,ink:0,lanes:0};
assert.equal(sites.length,4);
const part=s=>readFileSync(new URL('src/chengdu-map/'+s+'.js',root),'utf8');
const code=['','-huaxi','-wangjiang','-jiangan'].map(n=>part('places-campus-scu'+n)).join('\n');
stats.gzip=gzipSync(code).length;assert.ok(stats.gzip<=40*1024);
for(const s of sites){
 const p=s.plots.map(t=>t.key);
 assert.ok(p.length>=1);
 for(const t of s.plots){
   const b=t.lots[0];
   assert.equal(P.frontages.get(t.key),t);stats.plots++;
   assert.ok(b.bounds.every(o=>o.parcel===b));
   assert.ok(b.area>24&&b.skins.length>=1,t.key);
   if(parcels[b.key])stats.registered++;
   const test=b.bounds.filter(o=>o.base<1.44&&o.top>1.7).sort((a,b)=>b.w*b.d-a.w*a.d)[0];
   assert.ok(test,t.key);
   {
     const [x,z]=xy(s,test.x,test.z);
     assert.ok(P.blocked(x,.044,z,.32,1.72,.36),t.key);
     b.down=true;
     assert.equal(P.blocked(x,.044,z,.32,1.72,.36),false,'residual '+t.key);
     b.down=false;
     assert.ok(P.blocked(x,.044,z,.32,1.72,.36));stats.down++
   }
 }
 P.update(s.x,s.z);assert.ok(s.base.visible&&s.detail.visible);
 P.update(s.x+s.near+5,s.z);assert.ok(s.base.visible&&!s.detail.visible);
 P.update(s.x+s.far+8,s.z);assert.ok(!s.base.visible&&!s.detail.visible);
 const g={globalAlpha:1,save(){},restore(){},translate(){},rotate(){},beginPath(){},lineTo(){},closePath(){},fill(){},stroke(){},fillRect(){stats.ink++}};
 const ink=stats.ink;
 scu.drawMap(g,s.x,s.z,64,64,0);assert.equal(stats.ink,ink);
 scu.drawMap(g,s.x,s.z,64,64,1);assert.ok(stats.ink>ink)
}
assert.equal(stats.plots,16);
assert.equal(stats.down,16);
if(process.argv.includes('--registered'))assert.equal(stats.registered,16);
function traverse(s,[a,b],[X,Z]){
 const n=Math.ceil(Math.hypot(X-a,Z-b)/.114);
 let y=.046;
 for(let i=0;i<=n;i++){
   const u=a+(X-a)*i/n,v=b+(Z-b)*i/n,[x,z]=xy(s,u,v);
   const h=Math.max(0,P.floor(x,y+.034,z,.30));
   assert.ok(Math.abs(h-y)<.39&&!P.blocked(x,y+.045,z,.32,1.73,.39),[s.name,u,v,y,h].join(','));
   y=h;stats.floor++
 }
 return y
}
for(const [s,a,b] of [[W,[-8.9,-223],[-6.4,-35]],[W,[0,-36],[0,-17.2]],[H,[0,15],[0,-175]],
  [J,[0,70],[0,31]],[B,[-196,-7.5],[216,-7.5]],[B,[-196,7.5],[216,7.5]]]){
 const y=traverse(s,a,b);
 assert.ok(y>=0);
 if(s===J)assert.equal(y,1.08);
 if(s===W&&a[0]===0)assert.ok(Math.abs(y-5.44)<.001);
 if(!y)traverse(s,b,a)
}
for(const s of sites)for(const t of s.plots){
 const b=t.lots[0];
 const probes=b.bounds.filter(o=>o.roof||o.w*o.d>10&&o.top>=4);
 for(const o of probes){
   for(const X of [-.7,-.026,.591])for(const Z of [-.724,.278,.67]){
     const u=o.x+o.w*X*o.c-o.d*Z*o.t,v=o.z+o.w*X*o.t+o.d*Z*o.c;
     const [x,z]=xy(s,u,v);
     const hit=P.ray({x,y:70,z},{x:0,y:-1,z:0},100);
     assert.ok(hit,[s.name,t.key,u,v].join(','));
     const roof=P.floor(x,hit.p.y+.001,z,.0001);
     assert.ok(Math.abs(roof-hit.p.y)<.004,[s.name,t.key,u,v,roof,hit.p.y].join(','));
     assert.ok(hit.n.y>=.1);stats.rays++
   }
 }
}
const old=new Set();
for(const t of R.tiles.values()){
 if(!t.footprints||!sites.some(s=>Math.abs(t.x-s.x)<s.rx+300&&Math.abs(t.z-s.z)<s.rz+300))continue;
 Survey.decode(t.footprints,b=>{
   const p=OldShops.plan(b);
   if(p?.open){assert.equal(scu.replaced(b.key),false,b.key);stats.shops++}
   if(scu.replaced(b.key))old.add(b.key)
 },true)
}
assert.equal(old.size,4);assert.ok(stats.shops>0);
for(const s of R.segments.slice(204001)){
 assert.ok(s.r.id>=51400&&s.r.id<=51405);
 const n=Math.ceil(s.len/1.2);
 for(let j=0;j<=n;j++){
   const x=s.a[0]+s.co*s.len*j/n,z=s.a[1]+s.si*s.len*j/n;
   assert.equal(P.blocked(x,.056,z,1.15,3.82,.33),false,[s.r.id,x,z].join(','));
   assert.ok(!R.water(x,z),[s.r.id,x,z,'water'].join(','));
   assert.ok(R.onRoad(x,z,0));stats.lanes++
 }
}
const metric=read('metric.js').split('\n').find(s=>s.startsWith('const west='));
const car={a:0,sp:10};
const trip=Function('CDRoads','CDTerrain','CDPlaces','vehicle',metric+'\n'+
  'const {min,max,abs,hypot,floor,round,sin,cos,atan2,PI,sqrt}=Math,clamp=(n,l=0,h=1)=>max(l,min(h,n)),mix=(x,y,t)=>x+(y-x)*t,ang=(x,y)=>atan2(sin(y-x),cos(y-x)),StreetNav={metres:n=>n};\n'+
  'const floorAt=(x,y,z)=>max(CDPlaces.floor(x,y,z),CDRoads.ground(x,z,y)),obAt=CDPlaces.blocked,overWater=CDRoads.water;\n'+
  part('itinerary')+'\nreturn CDTrip')(R,CDTerrain,P,car);
for(const [id,[u,v]] of [[1684,[184.7,-10103]],[1685,[-660.3,-10917.7]],[1686,[-7597.3,-1633.8]],[0,[-13399.9,-21927.7]]]){
 const d=id?P.marks.find(m=>m.id===id):{a:-14337.64,b:-22364.86,feet:.046,cityLandmark:true};
 if(id){assert.ok(!P.blocked(d.a,d.feet,d.b,.59,1.86,.25));stats.marks++}
 const walk=trip.path({x:u,y:.04,z:v},d,[],[],()=>null,false);
 const drive=trip.path(Object.assign(car,{x:u,y:.04,z:v}),d,[],[],()=>null,true);
 assert.ok(walk?.pts.length>1,'walk '+id);
 assert.ok(drive?.pts.length>1&&drive.pts.every(p=>p.road?.kind!=='pedestrian'),'drive '+id);
 if(id===1686){
   assert.ok(walk.pts.some(p=>p.road?.name==='江安长桥'));
   assert.ok(drive.pts.some(p=>p.road?.id===51403||p.road?.id===51404));
   assert.ok(drive.dist>walk.dist)
 }
 if(id===0)assert.ok(drive.pts.some(p=>p.road?.id===51400));
 stats.paths.push([id,Math.round(walk.dist),Math.round(drive.dist)])
}
console.log('SCU contact and road PASS',JSON.stringify(stats))
