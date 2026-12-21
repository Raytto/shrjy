// Real models in projected world coordinates. Test every usable floor.
// Use --registered on the release build after the shared parcel rebuild.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {gzipSync} from 'node:zlib';
import {sourceReader} from '../tools/sources.mjs';
import {mallVenues} from './mall-venues.mjs';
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
const src=mallVenues(read)+read('cdplaces.js')
 .replace('return {pos,width,depth,levels,','const hall={x,z,a,base,doors,portal,length,count,aisle,pos,width,depth,levels,')
 .replace('shop:front,angle:A}', 'shop:front,angle:A};(model.testHalls??=[]).push(hall);return hall');
const P=Function('T','scene','document','CDData','uniforms','windowClock','terrainSolid','sampleShadow','V',src+';return CDPlaces')(
 T,new T.Scene(),document,CDData,{},'',{},'',(...a)=>new T.Vector3(...a));
P.init();
const R=await onlineRoads(s=>s.replace('qa:{fine,cell,','qa:{CDPlaces,CDTerrain,OldShops,Survey,fine,cell,'));
Object.assign(R.qa.CDPlaces,P);
const {CDTerrain,OldShops,Survey}=R.qa;
const sites=P.sites.filter(s=>[14,21,25,26,120,121,122,123,124,125,126,127,128,129,136,137].includes(s.avenue));
const malls=P.extras.find(e=>e.replaced('l-93.-559.3u'));
const world=(s,x,z)=>[s.x+x*s.c-z*s.t,s.z+x*s.t+z*s.c];
const stats={floor:0,halls:0,levels:0,gates:0,rays:0,down:0,registered:0,paths:[],shops:0,ink:0,skins:0};
// Test the oriented upright volumes across neighbouring map features.
// A tight AABB around an arched roof can overlap its own support, hence
// only compare distinct sites. Permanent street benches are below 1.8 m.
function volumes(s){
 return s.hit.filter(o=>o.top>=1.8&&Math.min(o.w,o.d)>=.07).map(o=>{
   const [x,z]=world(s,o.x,o.z),c=o.c*s.c-o.t*s.t,t=o.t*s.c+o.c*s.t;
   return {x,z,c,t,w:o.w,d:o.d,lo:Math.max(.85,o.base),hi:o.top,key:o.parcel?.key||s.name}
 })
}
function overlap(a,b){
 if(Math.min(a.hi,b.hi)-Math.max(a.lo,b.lo)<.24)return false;
 const x=b.x-a.x,z=b.z-a.z,c=Math.abs(a.c*b.c+a.t*b.t),s=Math.abs(a.c*b.t-a.t*b.c);
 return Math.abs(x*a.c+z*a.t)<a.w+b.w*c+b.d*s-.03&&Math.abs(z*a.c-x*a.t)<a.d+b.d*c+b.w*s-.03&&
   Math.abs(x*b.c+z*b.t)<b.w+a.w*c+a.d*s-.03&&Math.abs(z*b.c-x*b.t)<b.d+a.d*c+a.w*s-.03
}
stats.baseTriangles=sites.reduce((a,s)=>a+s.base.geometry.index.count/3,0);
stats.nearTriangles=sites.reduce((a,s)=>a+s.detail.geometry.index.count/3,0);
assert.ok(stats.baseTriangles<stats.nearTriangles*.5,'keep the shops in the close mesh');
const nearby=new Map(P.sites.map(s=>[s,volumes(s)]));
for(const s of P.sites.filter(s=>sites.includes(s)||s.avenue>=85&&s.avenue<=87)){
 for(const other of P.sites){
   if(s===other||Math.abs(other.x-s.x)>s.rx+other.rx||Math.abs(other.z-s.z)>s.rz+other.rz)continue;
   for(const a of nearby.get(s))for(const b of nearby.get(other))
     if(overlap(a,b))assert.fail('overlap '+a.key+' / '+b.key)
 }
}
const part=s=>readFileSync(new URL('src/chengdu-map/'+s+'.js',root),'utf8');
const code=['places-mall-space','places-inner-malls-facades','places-inner-malls'].map(part).join('\n');
stats.gzip=gzipSync(code).length;
assert.equal(sites.length,16);assert.ok(stats.gzip<=28*1024);
for(const m of sites){
 const id=1600+m.avenue,mark=P.marks.find(t=>t.id===id);
 assert.ok(mark,m.name);
 assert.equal(P.blocked(mark.a,mark.feet,mark.b,.39,1.79,.37),false,mark.name);
 const halls=m.plots.filter(t=>+t.key.slice(1)<14000);
 assert.equal(halls.length,m.testHalls.length,m.name);
 P.update(m.x,m.z);assert.ok(m.base.visible&&m.detail.visible);
 P.update(m.x+m.near+8,m.z);assert.ok(m.base.visible&&!m.detail.visible);
 P.update(m.x+m.far+8,m.z);assert.ok(!m.base.visible&&!m.detail.visible);
 if(id>=1720){
   const g={globalAlpha:1,save(){},restore(){},translate(){},rotate(){},fillRect(){stats.ink++}};
   const prev=stats.ink;
   malls.drawMap(g,m.x,m.z,64,64,0);assert.equal(stats.ink,prev);
   malls.drawMap(g,m.x,m.z,64,64,1);assert.ok(stats.ink>=prev+m.testHalls.length*2);
   assert.ok(mark.aliases?.length>=3)
 }
 for(const [index,hall] of m.testHalls.entries()){
   const {levels,step,pos,run,lane,voidW,shop,length,aisle,count,width:w,depth:d,x:cx,z:cz,a,base,doors,top}=hall;
   const t=halls[index],b=t.lots[0];
   assert.equal(P.frontages.get(t.key),t);
   assert.ok(b.bounds.every(o=>o.parcel===b));
   assert.ok(b.area>24&&b.skins.length>=1&&b.skins.length<512,t.key);
   stats.skins=Math.max(stats.skins,b.skins.length);stats.halls++;stats.levels+=levels;
   if(parcels[t.key]&&parcels[t.key][3]===b.skins.length)stats.registered++;
   const xy=(u,v)=>world(m,...pos(u,v));
   const gate=(u,v)=>world(m,cx+Math.cos(a)*u-Math.sin(a)*v,cz+Math.sin(a)*u+Math.cos(a)*v);
   function path(nodes,y,name){
     let feet=y;
     for(let i=1;i<nodes.length;i++){
       const [u,v]=nodes[i-1],[X,Z]=nodes[i],n=Math.ceil(Math.hypot(X-u,Z-v)/.14);
       for(let k=0;k<=n;k++){
         const [x,z]=xy(u+(X-u)*k/n,v+(Z-v)*k/n);
         const info=[t.key,name,i,k,(x-m.x).toFixed(2),(z-m.z).toFixed(2),feet.toFixed(2)].join(' ');
         assert.equal(P.blocked(x,feet,z,.32,1.72,.39),false,info);
         const h=Math.max(0,P.floor(x,feet,z,.319));
         assert.ok(Math.abs(feet-h)<.326,info+' step '+h);feet=h;stats.floor++
       }
     }
     return feet
   }
   for(let k=0;k<4;k++){
     const point=l=>gate([0,w/2+l,0,-w/2-l][k],[d/2+l,0,-d/2-l,0][k]);
     const [x,z]=point(-.15);
     assert.equal(P.blocked(x,base+.065,z,.32,1.72,.39),!doors.includes(k),[t.key,k,'gate'].join(' '));
     if(!doors.includes(k))continue;
     stats.gates++;
     let feet=.046;
     for(let j=0;j<=60;j++){
       const [X,Z]=point(4.1-j*.115);
       const h=Math.max(0,P.floor(X,feet+.03,Z,.319));
       assert.ok(!P.blocked(X,feet,Z,.32,1.72,.39)&&Math.abs(feet-h)<.39,[t.key,'entry',k,j,X,Z,h].join(' '));
       feet=h
     }
   }
   const V=run*.5,U=voidW*.5,r=U+(shop-U)*.58;
   let feet=base?base+.065:0;
   const steps=[[lane,-V-1.9],[lane,V+1.9]];
   const cross=[[lane,V+1.9],[-r,V+1.9],[-r,-V-1.9],[lane,-V-1.9]];
   for(let i=0;i<levels;i++){
     for(let j=0;j<count;j++)for(const side of [-1,1])for(const q of [-1,1]){
       const v=q*(aisle+(j+.5)*length);
       if(length>4.5)path([[side*r,v],[side*(shop+1.1),v]],feet,'tenant')
     }
     if(i===levels-1)break;
     feet=path(steps,feet,'ascent');
     assert.ok(Math.abs(feet-base-(i+1)*step)<.005,t.key);
     feet=path(cross,feet,'cross')
   }
   for(let i=levels-1;i>0;i--){
     feet=path(cross.slice().reverse(),feet,'reverse cross');
     feet=path(steps.slice().reverse(),feet,'descent');
     assert.ok(Math.abs(feet-base-(i-1)*step)<.1,t.key)
   }
   const [x,z]=xy(0,0);
   assert.ok(P.floor(x,top,z,.001)>=top-.01,t.key);
   for(const i of [-.31,0,.32])for(const j of [-.31,0,.32]){
     const [u,v]=gate(w*i,d*j);
     const hit=P.ray({x:u,y:260,z:v},{x:0,y:-1,z:0},270);
     assert.ok(hit,[t.key,'roof',i,j].join(','));
     assert.ok(Math.abs(P.floor(u,hit.p.y+.001,v,.0001)-hit.p.y)<.004,t.key);stats.rays++
   }
   b.down=true;
   assert.ok(P.floor(x,top,z,.001)<top-.28,'residual '+t.key);
   b.down=false;
   assert.ok(P.floor(x,top,z,.001)>=top-.01,t.key);stats.down++
 }
}
assert.equal(stats.halls,28);
assert.equal(stats.down,28);
if(process.argv.includes('--registered'))assert.equal(stats.registered,stats.halls);
const old=new Set();
stats.cityEntries=0;stats.cityThresholds=0;
for(const t of R.tiles.values()){
 if(!t.footprints)continue;
 Survey.decode(t.footprints,b=>{
   const p=OldShops.plan(b);if(!p?.open)return;
   stats.cityEntries++;
   for(let d=-1.17;d<2.18;d+=.235){
     const [x,y,z]=OldShops.point(p,0,.04,d);
     assert.ok(!P.blocked(x,y,z,.32,1.72,.39),'shop entrance '+p.id);
     stats.cityThresholds++
   }
 });
 if(!sites.some(s=>Math.abs(t.x-s.x)<s.rx+300&&Math.abs(t.z-s.z)<s.rz+300))continue;
 Survey.decode(t.footprints,b=>{
   const p=OldShops.plan(b);
   if(p?.open){assert.equal(malls.replaced(b.key),false,b.key);stats.shops++}
   if(malls.replaced(b.key))old.add(b.key)
 },true)
}
assert.equal(old.size,11);assert.ok(stats.shops>0&&stats.cityEntries>=7594);
const metric=read('metric.js').split('\n').find(s=>s.startsWith('const west='));
const car={a:0,sp:10};
const trip=Function('CDRoads','CDTerrain','CDPlaces','vehicle',metric+'\n'+
  'const {min,max,abs,hypot,floor,round,sin,cos,atan2,PI,sqrt}=Math,clamp=(n,l=0,h=1)=>max(l,min(h,n)),mix=(x,y,t)=>x+(y-x)*t,ang=(x,y)=>atan2(sin(y-x),cos(y-x)),StreetNav={metres:n=>n};\n'+
  'const floorAt=(x,y,z)=>max(CDPlaces.floor(x,y,z),CDRoads.ground(x,z,y)),obAt=CDPlaces.blocked,overWater=CDRoads.water;\n'+
  part('itinerary')+'\nreturn CDTrip')(R,CDTerrain,P,car);
for(const m of sites){
 const id=1600+m.avenue,d=P.marks.find(t=>t.id===id);
 // Use a known city graph node outside the legacy park. The WebView2
 // test starts from D4 and includes the hand-built park graph as well.
 const origin={x:184.7,z:-10103,y:.046};
 const walk=trip.path(origin,d,[],[],()=>null,false);
 const drive=trip.path(Object.assign(car,origin),d,[],[],()=>null,true);
 assert.ok(walk?.pts.length>1,'walk '+id);
 assert.ok(drive?.pts.length>1&&drive.pts.every(p=>p.road?.kind!=='pedestrian'),'drive '+id);
 stats.paths.push([id,Math.round(walk.dist),Math.round(drive.dist)])
}
const finder=Function('CDRoads','RoadReal','AtlasPlaces','const {min,sqrt,hypot}=Math;\n'+
  readFileSync(new URL('src/ui/atlas/road-search.js',root),'utf8')+'\nreturn StreetFinder')(R,{roads:[]},{label:s=>s});
const targets=P.marks.map(d=>({d,x:d.x,z:d.z,kind:'flag'}));
const terms=['金牛凯德','盛和一路99号','万象城C馆','金牛万达','锦江万达','上城天街','成华SM',
  '富力天汇','建设路印象城','三千集','仁和光华','伊藤双楠','天府红'];
for(const [i,q] of terms.entries()){
 const hits=finder.matches(q,{x:0,z:0},targets);
 assert.equal(hits[0]?.p?.d.id,i<10?1720+i:i<12?1736+i-10:1626,q)
}
stats.aliases=terms.length;
console.log('Inner malls PASS',JSON.stringify(stats))
