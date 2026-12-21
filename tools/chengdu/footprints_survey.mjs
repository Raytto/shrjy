// Export playable-space exclusions in the *current* CDRoads projection.
// This includes all runtime tapers, edited junctions and adjusted shorelines.
// Input: checked-out game source. Output: temporary file outside the game.
import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {sourceReader} from '../sources.mjs';
import {onlineRoads} from '../../tests/chengdu-fixture.mjs';
import {worldBoss} from '../../hosting/online/world-boss.mjs';
import clinics from '../../hosting/online/hospitals.mjs';
import services from '../../hosting/online/motor-stops.mjs';
import {driverStops} from '../../hosting/online/driver-stops.mjs';
import {parkSites,corridorSites} from '../../hosting/online/spawns.mjs';
import {metro,fixed,bays} from '../../hosting/online/transit-map.mjs';
import tracks from '../../hosting/online/race-tracks.mjs';
import built from '../../hosting/online/rubble-map.mjs';

const file=process.argv[2];
assert(file,'node tools/chengdu/footprints_survey.mjs <runtime>/geo/playable.json');
const {read}=sourceReader(new URL('../../src/',import.meta.url));
const env={AbortController,console};
new Script(readFileSync(new URL('../../vendor/three.min.js',import.meta.url),'utf8')+';this.pkg=T').runInNewContext(env);
const T=env.pkg,scene=new T.Scene();
const document={createElement(){return {getContext(){return {
  translate(){},save(){},restore(){},scale(){},fillText(){},measureText:s=>({width:45*s.length})
}}}}};
const CDData=new Script(read('cddata.js')+';CDData').runInNewContext({Blob,Response,atob,DecompressionStream,TextDecoder});
await CDData.load();
const places=new Script(read('cdplaces.js')+';CDPlaces').runInNewContext({
  T,CDData,scene,document,uniforms:{},sampleShadow:'',windowClock:'',terrainSolid:{},V:(...v)=>new T.Vector3(...v)
});
places.init();
const roads=await onlineRoads(src=>src.replace('qa:{fine,cell,','qa:{footStrips,gardens,SouthLakes,fine,cell,'));
const {gardens,SouthLakes}=roads.qa;
const ring=CDData.roads.filter(r=>r.kind==='motorway'&&!r.link&&/^四环路[东西南北]段$/u.test(r.name)).map(r=>r.pts.map(([x,z])=>[x,z]));
const lines=[],areas=[],shots=[],avenue=[],lanes=[];
const disc=(x,z,r,category='access')=>lines.push([x,z,x,z,r,category]);
const line=(x,z,u,v,r,category='access')=>lines.push([x,z,u,v,r,category]);
const box=(x,z,w,d,c=1,t=0,category='landmark')=>{
  const row=[x,z,w,d,c,t,category];
  assert(row.slice(0,6).every(Number.isFinite));
  areas.push(row)
};
const digits=v=>Math.round(v*1000)/1000;
for(const s of roads.segments){
  if(s.k>=0&&Math.max(s.y,s.y+s.dy)<-5.7)continue; // wholly underground
  const radius=s.taper?Math.max(s.half,...s.taper):s.half;
  if(s.k===5&&s.r.name&&!s.r.link&&s.len>=22&&Math.abs(s.y)+Math.abs(s.dy)<.02&&
     Math.hypot(s.x+931,s.z+12910)<6200&&s.z< -6600){
    const pass=s.r.kind!=='pedestrian'&&!s.taper&&!s.r.traced&&!s.inside&&s.y===0&&s.dy===0;
    const token=Math.floor(s.x*8)*1048576+Math.floor(s.z*8);
    const paths=pass?roads.qa.footStrips(s).map(poly=>poly.map(([x,,z])=>[x,z])):[];
    lanes.push([s.a[0],s.a[1],s.co,s.si,s.len,radius,s.r.id,s.off,token,paths])
  }
  const setback=s.k<0?6:s.r.kind==='pedestrian'?1.35:s.k<=1||s.r.link?5:s.k<=4?2.85:1.85;
  const border=digits(radius+setback);
  line(digits(s.a[0]),digits(s.a[1]),digits(s.b[0]),digits(s.b[1]),border,s.k<0?'river':'road');
  // A sharp mitred end can extend past the buffered centreline.
  for(const [p,a,b] of [[s.a,s.x1,s.z1],[s.b,s.x2,s.z2]]){
    if(Math.hypot(a,b)*s.half>radius+.35)for(const f of [-1,1]){
      disc(digits(p[0]+a*s.half*f),digits(p[1]+b*s.half*f),setback,'joint')
    }
  }
  for(const p of s.piers||[])disc(p.x,p.z,p.w+4.5,'piers')
}
for(const s of places.sites){
  if(s.avenue&&s.avenue<27)avenue.push([s.x,s.z,s.w,s.d,s.h]);
  const extra=s.infill?8:4;
  box(s.x,s.z,s.w+extra,s.d+extra,s.c,s.t);
  for(const p of s.hit){
    if(Math.abs(p.x)+p.rx<=s.w&&Math.abs(p.z)+p.rz<=s.d)continue;
    box(s.x+s.c*p.x-s.t*p.z,s.z+s.t*p.x+s.c*p.z,p.rx+2,p.rz+2,s.c,s.t)
  }
}
for(const p of places.footpaths)line(p.x,p.z,p.x+p.dx,p.z+p.dz,p.r+2.5);
for(const m of places.marks){disc(m.a,m.b,11);shots.push([m.id,...m.shot])}
for(const m of roads.marks)disc(m.a,m.b,5);
for(const {x,z} of [...parkSites,...corridorSites,...driverStops])disc(x,z,10);
for(const [x,z,r,,, ,w,d,c,t] of built)box(x,z,w/2+5,d/2+5,c,-t,'legacy');
for(const [,x,z,u,,v] of metro.flat()){
  disc(x,z,21,'metro');disc(u,v,16,'metro');
  const edge=roads.nearest(x,z,0,96,s=>s.k>0&&Math.abs(s.y)+Math.abs(s.dy)<.24&&s.r.kind!=='pedestrian');
  if(edge)line(x,z,edge.x,edge.z,7,'metro')
}
for(const [,, ,x,z] of [...fixed,...bays])disc(x,z,5);
for(const {x,z,a,gap,id} of clinics){
  const c=Math.cos(a),s=Math.sin(a);
  line(x,z,x+s*gap,z-c*gap,10,'clinic');
  // Legacy respawn pavilions exist only after joining an online room.
  // Include the entire 20.36 m facade, not just its streetward walk.
  box(x-s*8.25,z+c*8.25,13.2,11.7,c,s,'clinic');
  if(id>10){
    const back=id===11?113:id===12?310:181;
    box(x-s*(back-21)/2,z+c*(back-21)/2,id===11?76:114,(back+21)/2+3,c,s,'clinic')
  }
}
for(const q of services)disc(q.x,q.z,q.bay?(q.kind==='fuel'?40:27):12,'service');
for(const s of roads.brtStops)box(s.x,s.z,26,8,s.co,s.si,'brt');
for(const t of Object.values(tracks)){
  for(const [x,y,z,r] of t.zones)disc(x,z,r+4,'race');
  for(let i=1;i<t.line.length;i++){
    const [x,,z]=t.line[i-1],[X,,Z]=t.line[i];line(x,z,X,Z,t.w+8,'race')
  }
}
for(const s of worldBoss({},{kinds:[],creatures:[],life:{},street:[],serial:()=>0,reward:()=>0}).catalog){
  line(s.x,s.z,s.a,s.b,12,'camp');
  disc(s.x,s.z,s.id<6?45:25,'camp');disc(s.a,s.b,20,'camp')
}
const lakes=SouthLakes.regions.map(l=>l.rings.map(loop=>loop.map(i=>[l.v[i*2],l.v[i*2+1]])));
assert(ring.length>80&&areas.length>1000&&lines.length>130000&&lakes.length===5);
for(const l of lines)assert(l.slice(0,5).every(Number.isFinite)&&l[4]>0,JSON.stringify(l));
writeFileSync(file,JSON.stringify({ring,lines,areas,shots,gardens,lakes,avenue,lanes}));
console.log('Protection survey',JSON.stringify({ring:ring.length,lines:lines.length,areas:areas.length,shots:shots.length,lakes:lakes.length,sites:places.sites.length}));
