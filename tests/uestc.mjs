// CPU checks for survey coordinates, routing, occlusion and saved parcel
// identity. Use --preview only while the shared room atlas is being baked.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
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
const P=runInNewContext(read('cdplaces.js')+';CDPlaces',{
 T,scene:new T.Scene(),document,CDData,uniforms:{},windowClock:'',terrainSolid:{},sampleShadow:'',V:(...a)=>new T.Vector3(...a)
});
const preview=process.argv.includes('--preview');
const costs=[],begin=performance.now();
let prev=begin;
for(const _ of P.initSteps()){
 const now=performance.now();
 if(P.sites.at(-1)?.uestc)costs.push(now-prev);
 prev=now
}
const R=await onlineRoads(s=>s.replace('qa:{fine,cell,','qa:{CDPlaces,CDTerrain,OldShops,Survey,seedLots,fine,cell,'));
const {CDPlaces,CDTerrain,OldShops,Survey,seedLots}=R.qa;
const {hypot,abs,ceil,floor,max}=Math;
const sites=P.sites.filter(s=>s.uestc),units=new Set();
const area=P.extras.find(a=>a.replaced('l77.-457.41'));
const links=area.walkLinks();
const stats={zones:sites.length,parcels:0,signs:labels.length,routes:links.length,
 slices:costs.length,peakMs:+max(...costs).toFixed(2),points:0,meters:0,searches:0,render:[]};
const finder=runInNewContext(readFileSync(new URL('src/ui/atlas/road-search.js',root),'utf8')+';StreetFinder',{
 CDRoads:R,RoadReal:{roads:[]},AtlasPlaces:{label:t=>t},hypot,min:Math.min,sqrt:Math.sqrt
});
const pois=P.marks.map(d=>({d,x:d.a,z:d.b,kind:'landmark'}));
const world=(s,x,z,y=.046)=>[s.x+s.c*x-s.t*z,y,s.z+s.t*x+s.c*z];
const local=(s,x,z)=>[s.c*(x-s.x)+s.t*(z-s.z),s.c*(z-s.z)-s.t*(x-s.x)].map(v=>+v.toFixed(3));
function ink(s){
 let marks=0;
 const g={globalAlpha:1,save(){},restore(){},translate(){},rotate(){},beginPath(){},lineTo(){},moveTo(){},
   closePath(){},stroke(){},fill(){},arc(){},fillRect(){marks++}};
 area.drawMap(g,s.x,s.z,115,115,1);
 return marks
}
assert.equal(sites.length,2);assert.equal(links.length,23);
// Check the live street HUD rule against the surveyed, rotated campus.
// In particular, the two avenue cameras are beyond the usual label radius.
{
 const guide=readFileSync(new URL('src/chengdu-map/guide.js',root),'utf8');
 const s=sites.find(s=>s.avenue===83),parkLanguage={en:false};
 const where=runInNewContext(guide.slice(guide.indexOf('function inWenmiao('),guide.indexOf('function* destinations()'))+';where',{
   ready:true,CDTerrain:{metro:()=>true},places:()=>P,hypot,parkLanguage,
   inTube:(x,y)=>y< -2.5,driverRoad:()=>'road',water:()=>false,nearest:()=>null
 });
 function label(u,v,y=0,heading){
   const [x,h,z]=world(s,u,v,y);
   return where(x,z,h,heading)
 }
 for(const p of [[14.96,115.4],[-1.5,31,41.68],[-204,-429],[324,-838]]){
   assert.equal(label(...p),'电子科技大学 · 清水河','campus label '+p)
 }
 for(const p of [[95.5,-41.4],[85.67,-37.8],[97,-487]]){
   assert.equal(label(...p),'清水河校区 · 银杏大道','avenue label '+p)
 }
 for(const p of [[120,405],[-670,-405],[900,-521],[98,-471,-4],[97,-310,120]]){
   assert.doesNotMatch(label(...p),/清水河|银杏大道/,'outside campus '+p)
 }
 assert.equal(label(97,-235,0,0),'road');
 parkLanguage.en=true;
 assert.equal(label(97,-235),'Qingshuihe · Ginkgo Avenue');
 assert.equal(label(14,120),'UESTC · Qingshuihe')
}
for(const s of sites){
 const q=s.avenue===83,id=s.avenue+1599,d=P.marks.find(m=>m.id===id);
 assert.equal(d.name,s.name);assert(s.infill);
 for(const [u,v] of s.uestc.fields){
   const [x,,z]=world(s,u,v);
   assert(P.reserve(x,z,9),'tree clearance '+id);
   assert(!P.blocked(x,.04,z,.32,1.72,.39),'playable court '+id);
 }
 const [x,z]=CDData.xy(...(q?[103.9250948,30.749045]:[104.0984696,30.6766878]));
 assert(hypot(x-s.x,z-s.z)<.05,'main survey '+id);
 assert(!P.blocked(d.a,d.feet,d.b,.54,1.81,.32),'landing '+id);
 const orig=ink(s);
 assert(orig>10);
 P.update(s.x,s.z);assert(s.base.visible&&s.detail.visible);
 P.update(s.x+s.near+1,s.z);assert(s.base.visible&&!s.detail.visible);
 P.update(s.x+s.far+50,s.z);assert(!s.base.visible&&!s.detail.visible);
 const size=m=>m.geometry.index.array.byteLength+Object.values(m.geometry.attributes).reduce((n,k)=>n+k.array.byteLength,0);
 stats.render.push({id,parts:s.plots.length,base:s.base.geometry.index.count/3,
     detail:s.detail.geometry.index.count/3,bytes:size(s.base)+size(s.detail)});
 for(const t of s.plots){
   const b=t.lots[0];
   assert(!units.has(b.key));units.add(b.key);
   if(!preview){
     const actual=parcels[b.key],quantize=x=>Math.round(x*20)/20;
     assert(actual,'room atlas '+b.key);
     assert.deepEqual(actual.slice(0,4),[quantize(b.x),quantize(b.z),b.limit,b.skins.length],b.key);
     assert.equal(actual[6].length,b.bounds.length,b.key)
   }
   const reachable=b.skins.some(face=>{
     const mid=new T.Vector3(face.x+face.ux*face.w*.5,face.y+.5*face.dy+.25*(face.h0+face.h1),face.z+face.uz*face.w*.5);
     const dir=new T.Vector3(-face.nx,0,-face.nz);
     return [2,4,8,14].some(distance=>P.ray(mid.clone().addScaledVector(dir,-distance),dir,distance+4)?.o?.parcel===b)
   });
   assert(reachable,'no reachable face '+b.key);
   assert(b.skins.length&&b.bounds.length&&b.bounds.every(o=>o.parcel===b));
   const a=b.bounds.find(o=>o.base<.5&&o.top>1.75);
   assert(a,'ground bearing shape '+b.key);
   const u=world(s,a.x,a.z,1.03);
   assert(P.blocked(...u,.18,1.63,.16),'solid '+b.key);
   b.down=true;
   assert(!P.blocked(...u,.18,1.63,.16),'clear '+b.key);
   if(b.key.endsWith('01'))assert(ink(s)<orig,'atlas removal '+b.key);
   b.down=false;assert(P.blocked(...u,.18,1.63,.16),'restore '+b.key);
   stats.parcels++
 }
 const o=world(s,...(q?[-1.5,31]:[.5,22]),70);
 const roof=P.floor(...o,.23),hit=P.ray(new T.Vector3(...o),new T.Vector3(0,-1,0),90);
 assert(abs(roof-(q?41.68:22.83))<.05,'upper contact '+id);
 assert(hit?.o?.parcel?.key==='a'+s.avenue+'01','roof ray '+id);
 const queries=q?['电子科技大学清水河校区','电子科大清水河校区','成电清水河','UESTC Qingshuihe']:
    ['电子科技大学沙河校区','电子科大沙河校区','成电沙河','UESTC Shahe'];
 for(const query of queries){
   const first=finder.matches(query,s,pois)[0];
   if(!preview)assert.equal(first?.p?.d.id,id,'search '+query);
   if(first?.p?.d.id===id)stats.searches++
 }
}
for(const line of links){
 const s=sites.find(k=>hypot(k.x-line[0][0],k.z-line[0][1])<1500);
 assert(s);
 for(let j=1;j<line.length;j++){
   const [x,z]=line[j-1],[X,Z]=line[j],d=hypot(x-X,z-Z),n=ceil(d/.33);
   for(let i=0;i<=n;i++){
     const u=x+(X-x)*i/n,v=z+(Z-z)*i/n;
     assert(!P.blocked(u,.055,v,.48,1.83,.34),'blocked '+s.avenue+' '+local(s,u,v));
     stats.points++
   }
   stats.meters+=d
 }
}
stats.meters=+stats.meters.toFixed(1);
// Decode the source lots both ways. The six superseded Shahe shapes
// still own their old address and any storefront must keep its exact ID.
const doors=['l77.-467.5d','l78.-469.41','l82.-468.6s'];
function census(active){
 CDPlaces.schools=active?P.schools:{replaced:key=>!area.replaced(key)&&P.schools.replaced(key)};
 const stores=new Set();let measured=0;
 for(const t of R.tiles.values())if(t.footprints)Survey.decode(t.footprints,b=>{
   if(area.replaced(b.key))measured++;
   const p=OldShops.plan(b);
   if(!p?.open)return;
   if(doors.includes(b.key))assert(!P.blocked(p.x,.05,p.z,.51,1.81,.33),'existing shop '+p.id);
   stores.add(p.id)
 });
 return {measured,stores}
}
const before=census(false),after=census(true);
assert.equal(before.measured,6);assert.equal(after.measured,0);
assert(after.stores.size>=7594);assert.deepEqual(after.stores,before.stores);
for(const key of doors)assert([...after.stores].some(k=>k.startsWith(key+':')),'lost shop '+key);
stats.shops=after.stores.size;
function seedList(active){
 const rows=new Map();
 CDPlaces.extras=active?P.extras:P.extras.filter(a=>a!==area);
 CDPlaces.reserve=P.reserve;
 const saved=P.marks.slice();
 if(!active)P.marks.splice(0,P.marks.length,...saved.filter(d=>d.id!==1682&&d.id!==1683));
 try{
   for(const t of R.tiles.values()){
     if(t.replaced===1||!sites.some(s=>abs(t.x-s.x)<s.rx+400&&abs(t.z-s.z)<s.rz+400))continue;
     seedLots(t,b=>{
       const key='l'+floor(b.x/32)+'.'+floor(b.z/32);
       if(!active&&area.replaced(key))assert(!OldShops.plan(b)?.open,'protected shop '+key);
       rows.set(key,[b.x,b.z,b.w,b.d,b.h,b.a])
     })
   }
 }finally{P.marks.splice(0,P.marks.length,...saved)}
 return rows
}
const old=seedList(false),now=seedList(true);
for(const [key,val] of old){
 if(area.replaced(key)){assert(!now.has(key));continue}
 assert.deepEqual(now.get(key),val,'seed drift '+key)
}
for(const key of now.keys())assert(old.has(key),'new neighbour '+key);
stats.seedRemoved=old.size-now.size;stats.seedKept=now.size;
assert.equal(stats.seedRemoved,36,'campus and sports exclusions');
const car={a:1,sp:12},metric=read('metric.js').split('\n').find(s=>s.startsWith('const west='));
const route=Function('CDRoads','CDTerrain','CDPlaces','vehicle',metric+'\n'+
  'const {min,max,abs,hypot,floor,round,sin,cos,atan2,PI,sqrt}=Math,clamp=(n,l=0,h=1)=>max(l,min(h,n)),mix=(x,y,t)=>x+(y-x)*t,ang=(x,y)=>atan2(sin(y-x),cos(y-x)),StreetNav={metres:n=>n};\n'+
  readFileSync(new URL('src/chengdu-map/itinerary.js',root),'utf8')+'\nreturn CDTrip')(R,CDTerrain,P,car);
stats.nav=[];
for(const id of [1682,1683]){
 const goal=P.marks.find(d=>d.id===id),start={x:-828,z:-11673,y:.046};
 const walk=route.path(start,goal,[],[],()=>null,false),drive=route.path(Object.assign(car,start),goal,[],[],()=>null,true);
 assert(walk?.pts.length>4&&walk.pts.some(p=>p.road?.id>=53000),'walk '+id);
 assert(drive?.pts.length>4&&drive.pts.every(p=>p.road?.kind!=='pedestrian'),'drive '+id);
 stats.nav.push([id,Math.round(walk.dist),Math.round(drive.dist)])
}
console.log(preview?'PREVIEW':'PASS',JSON.stringify(stats));
