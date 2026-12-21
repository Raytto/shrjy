// Measured running lanes, approaches, two former-school parcels beside
// shops and independent demolition. These probes run without a renderer.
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
P.init();
const R=await onlineRoads(s=>s.replace('qa:{fine,cell,','qa:{CDPlaces,OldHomes,OldShops,Survey,fine,cell,'));
const {CDPlaces,OldHomes,OldShops,Survey}=R.qa;
CDPlaces.schools=P.schools;
const sites=new Map(P.sites.filter(s=>[68,69,70,71,73,74].includes(s.avenue)).map(s=>[s.avenue,s]));
assert.equal(sites.size,6);
const {cos,sin,PI,hypot}=Math;
const finder=runInNewContext(readFileSync(new URL('src/ui/atlas/road-search.js',root),'utf8')+';StreetFinder',{
 CDRoads:R,RoadReal:{roads:[]},AtlasPlaces:{label:t=>t},hypot,min:Math.min,sqrt:Math.sqrt
});
const pois=P.marks.map(d=>({d,x:d.a,z:d.b,kind:'landmark'}));
// The last two characters of 十四中 also spell 四中. The nearer campus
// should never outrank the actual school number named by the user.
for(const [slot,id,queries] of [
 [68,1647,['四中','成都4中','石室中学','文翁校区','文庙校区']],
 [69,1646,['十四中','成都14中','14中学','蜀华路','蜀华小区','蜀华校区']],
 [69,1649,['成都市图书馆']], [70,1669,['图书馆天桥']], [71,1668,['彩虹桥']]
])for(const query of queries){
  const first=finder.matches(query,sites.get(slot),pois)[0];
  assert.equal(first?.p?.d.id,id,'search '+query)
}
const at=(s,u,v,y=.046)=>[s.x+s.c*u-s.t*v,y,s.z+s.t*u+s.c*v];
const point=(s,q,h=.046)=>at(s,q[0],q[1],h);
const stats={lanes:0,approaches:0,bridge:0,connections:0,signs:labels.length,units:0};
for(const [mark,slot] of [[1646,68],[1647,69],[1649,70],[1668,73],[1669,71]]){
  const d=P.marks.find(v=>v.id===mark),s=sites.get(slot);
  assert.equal(d.name,s.name);assert(!P.blocked(d.a,d.feet,d.b,.56,1.89,.25));
  P.update(s.x,s.z);assert(s.base.visible&&s.detail.visible);
  P.update(s.x+s.near+2,s.z);assert(s.base.visible&&!s.detail.visible);
  P.update(s.x+s.far+2,s.z);assert(!s.base.visible&&!s.detail.visible);
}
for(const s of sites.values())for(const t of s.plots){
  const b=t.lots[0];
  assert(parcels[b.key]);assert(b.bounds.every(o=>o.parcel===b));
  stats.units++;
}
function ink(slot){
  const s=sites.get(slot),draw=s.school?P.schools.drawMap:P.wenMap;
  let rects=0,arcs=0;
  const g={globalAlpha:1,save(){},restore(){},translate(){},rotate(){},
    beginPath(){},lineTo(){},closePath(){},fill(){},stroke(){},
    arc(){arcs++},fillRect(){rects++}};
  draw(g,s.x,s.z,135,135,0);assert.equal(rects+arcs,0);
  draw(g,s.x,s.z,135,135,1);
  if(s.school)assert(arcs>=2,'missing athletics outline');
  return rects
}
assert(ink(73)>=4,'missing river footways');
const south=R.segments.find(s=>s.r.id===7377&&s.a[0]===-1808.8&&s.a[1]===-11851.9);
assert(south,'missing Nanpu approach');
const guard=u=>R.qa.edgeSpans(south,1).some(([a,b])=>u>=a&&u<=b);
assert(guard(6.94)&&!guard(10.03)&&guard(12.96),'bridge approach guardrail');
assert(R.qa.edgeSpans(south,-1).some(([a,b])=>a<=10.03&&b>=10.03),'far guardrail');
for(const t of ['室石翁文','堂講翁文','成都石室中学','古今一校　扬辉千秋','石室联合中学蜀华分校','储才中学','南河桥','成都图书馆'])assert(labels.includes(t),t);
for(const s of [sites.get(69),sites.get(68)]){
  const [x,z,r,l,a,n,stride]=s.school.track;
  // Run every lane all the way around, including both semicircles.
  function clear(u,v,i){
    const q=at(s,x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a));
    assert(!P.blocked(...q,.32,1.72,.31)&&!R.blocked(...q,.32,1.72,.31),'lane '+[s.avenue,i,u,v]);stats.lanes++;
  }
  for(let i=0;i<n;i++){
    const radius=r+(i-(n-1)/2)*stride;
    for(const b of [-1,1]){
      for(let k=0;k<=300;k++)clear(radius*b,(k/150-1)*l,i);
      for(let k=0;k<=320;k++){
        const t=k*PI/320;
        clear(radius*cos(t),b*(l+radius*sin(t)),i)
      }
    }
  }
}
function path(slot,tag,points,measure='approaches'){
  const s=sites.get(slot);
  let y=.046;
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i];
    const n=Math.ceil(hypot(X-x,Z-z)/.126);
    for(let k=0;k<=n;k++){
      const u=x+(X-x)*k/n,v=z+(Z-z)*k/n;
      const q=at(s,u,v,y);
      const floor=Math.max(0,R.support(q[0],q[2],y,.48)??0,P.floor(...q,.29));
      assert(Math.abs(y-floor)<.39,tag+' vertical step '+[u,v,y,floor]);
      assert(!P.blocked(...q,.34,1.8,.37)&&!R.blocked(...q,.34,1.8,.37),tag+' collision '+[u,v,y]);
      y=floor+.046;stats[measure]++
    }
  }
}
path(69,'red entrance',[[41.3,100.9],[41.3,79.3],[33,79],[37,6]]);
for(const b of [-1,1]){
  const x=41.3+4.18*b;
  path(69,'side steps '+b,[[x,97.64],[x,91.72],[41.3,91.72],[41.3,88.9],[41.3,91.72],[x,91.72],[x,97.64]]);
  const points=[],p=(u,v)=>points.push([b===1?-3+u:-6-u,b===1?-15.965+v:15.13-v]);
  p(7.1,-1.37);
  for(let k=0;k<4;k++){
    p(7.1,1.04);p(14.24,1.04);p(14.24,3.08);p(7.1,3.08);
    p(7.1,-1.37);p(-18,-1.37);p(7.1,-1.37)
  }
  path(69,'five floors of the '+b+' wing',points.concat(points.slice(0,-1).reverse()))
}
path(69,'halls',[[-5.62,30.3],[-5.64,8.59],[-10.66,2.75],[-3,-3.29],[-2.72,-30.4]]);
path(69,'east corridor',[[37,6.2],[3,4.52]]);
for(const x of [-10.68,0,10.68]){
  const row=[-16,-9.02,-7.47,-9.02,-16].map(z=>[-119.62+x*cos(.052)-z*sin(.052),-87.15+x*sin(.052)+z*cos(.052)]);
  path(69,'lecture hall '+x,row)
}
path(69,'back gate and service lane',[[-127.7,-131.6],[-128.4,-118.8],[-129,-106.9],[-97.1,-105.7],[-99.4,-61.8]]);
path(69,'fountain approach',[[33,73.2],[13.2,73.3],[10.45,70.16],[-7.52,70.21],[-10.46,74.4],[-16.66,74.4]]);
path(69,'north gate to lecture hall',[[-117.12,-136.51],[-117.4,-130.19],[-118.19,-111.61],[-119.19,-93.35]]);
path(68,'Shuhua',[[-9.06,-35.63],[-9.06,1.34],[-31,.34]]);
path(70,'library',[[-49,0],[-8.4,0],[-40,0]]);
for(const b of [-1,1]){
  path(73,'river sidewalk',[[b*14.91,-39],[b*14.91,b<0?36.65:39],[b*14.91,-39]],'bridge');
  const q=at(sites.get(73),16.75*b,2,2.61);
  assert(P.blocked(...q,.31,1.83,.22),'bridge rail');
}
for(const [slot,key,here] of [[69,'a6901',[50.35,89.9]],[68,'a6801',[-20.1,-29.2]],[70,'a7001',[7.5,0]],[71,'a7101',[-58.75,31.5]]]){
  const b=P.frontages.get(key).lots[0],q=point(sites.get(slot),here,1.21);
  const original=ink(slot);
  assert(P.blocked(...q),key+' wall');b.down=true;
  assert(ink(slot)<original,key+' stale atlas ink');
  assert(!P.blocked(...q),key+' rubble');b.down=false;
  assert.equal(ink(slot),original,key+' atlas repair');
  assert(P.blocked(...q),key+' repair')
}
// Same decoder and same input stream before/after replacing the survey
// shells. The school's filter also serves the park and Wenweng vicinity.
// Catch accidental shifts if roads are re-surveyed in another release.
const connections=P.wen.walkLinks();
assert.equal(connections.length,6);
for(const row of connections){
  for(const [position,kind] of [[0,true],[-1,false]]){
    const [x,z,y]=row.at(position);
    const snap=R.nearest(x,z,y,16,s=>(s.r.kind==='pedestrian')===kind);
    assert(snap&&snap.d<.015&&Math.abs(snap.y-y)<.015,'skywalk endpoint '+[x,z]);
    const s=snap.s,near=([X,Z,H])=>hypot(X-x,Z-z,H-y)<.015;
    assert(near(s.a)||near(s.b),'skywalk endpoint must coincide with a graph node')
  }
  path(71,'skywalk approach',row.map(([x,z])=>[x+1420,z+12498]),'connections')
}
function census(schools){
  CDPlaces.schools=schools;
  let count=0;
  const keep=new Set(),shops=new Set();
  for(const t of R.tiles.values())if(t.footprints)Survey.decode(t.footprints,b=>{
    count++;
    if(!OldHomes.select(b))return;
    const p=OldShops.plan(b);
    if(!p?.open)return;
    if(['l-54.-384.1z','l-54.-391.4f'].includes(b.key))keep.add(b.key);
    shops.add(p.id)
  });
  assert.equal(keep.size,2);
  return {count,shops}
}
// Keep this local to the two campus parcels. Wenweng Road, the park and
// unrelated districts use the same exclusion API but separate inventories.
const before=census(null),after=census({replaced:P.schools.campusLot});
assert.deepEqual(after.shops,before.shops);
assert(P.schools.campusCount>=15);
assert.equal(before.count-after.count,P.schools.campusCount);
assert(after.shops.size>=7594);
console.log('PASS',stats,'survey exclusions',before.count-after.count,'stores',after.shops.size);
