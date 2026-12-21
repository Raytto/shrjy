// East expansion invariants. Uses the current decoder, contact data and the
// actual isolated server module. Does not create an account or open a socket.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {onlineRoads,report} from './chengdu-fixture.mjs';
import lookup from '../hosting/online/rubble-footprints.mjs';
import create from '../hosting/online/rubble.mjs';

const R=await onlineRoads(src=>src.replace('qa:{fine,cell,',
  'qa:{Survey,OldShops,CDTerrain,eastFactory,eastLots,places,fine,cell,'));
const {Survey,OldShops,CDTerrain,eastFactory,eastLots,places,Batch}=R.qa;
const first=202129;
const east=R.segments.slice(first,204001),roads=new Map(east.map(s=>[s.r.id,s.r]));
const campuses=R.segments.slice(204001);
const out={lanes:east.length,roads:roads.size,retired:0,length:0,gradeCrossings:0,
  factories:0,detailed:0,cottages:0,town:0,shops:[],marks:[]};
assert.equal(roads.size,87);
assert.equal(R.segments.length,204064);
assert.deepEqual([...new Set(campuses.map(s=>s.r.id))],[51400,51401,51402,51403,51404,51405]);
assert.equal(R.segments.filter(s=>s.k===-2&&s.r.id===30132).length,34);
for(const [i,s] of R.segments.entries()){
  assert.equal(s.netIndex,i,'stable lane index');
  if(s.k===-2){
    const c={x:s.a[0],z:s.a[1],driver:true};
    assert.equal(R.traffic.restore(c,i,0,0,8),false,'stale lane '+i);
    const reverse={x:s.b[0],z:s.b[1],driver:true};
    assert.equal(R.traffic.restore(reverse,-i-1,0,0,8),false,'stale reverse lane '+i);
    assert.ok(i<first);
    out.retired++;
  }
  if(s.k>=0){
    if(i>=first&&i<204001)out.length+=s.len;
    for(const point of [s.a,s.b]){
      const [x,z]=point;
      if(x<19744||x>24544||z< -2688||z>1152)continue;
      assert.equal(s.r.id,51202,'road under the mountain');
      assert.deepEqual(point,[19744,-1395,0]);
    }
  }
}
assert.ok(out.length>139000&&out.length<140000);
assert.equal(out.retired,943+34);
for(const t of R.tiles.values())assert.ok(t.lines.every(s=>s.k!==-2));
for(const q of R.qa.fine.values())assert.ok(q.ways.every(s=>s.k!==-2));
assert.ok(R.axes.every(s=>s.k>=0));
for(const [id,end] of [[51200,[8142,-11659,.27]],[51201,[34460,5376,8]],[51202,[19744,-1395,0]]]){
  assert.deepEqual(roads.get(id).pts.at(-1),end);
}
assert.ok(roads.get(51048).pts.every(p=>p[1]>=2871.7),'no extension into the shopping centre');
for(const s of east.filter(s=>[51210,51211].includes(s.r.id))){
  for(const t of east.filter(s=>[51220,51221].includes(s.r.id))){
    const det=s.co*t.si-s.si*t.co;
    if(Math.abs(det)<.001)continue;
    const x=t.a[0]-s.a[0],z=t.a[1]-s.a[1];
    const u=(x*t.si-z*t.co)/det,v=(x*s.si-z*s.co)/det;
    if(u<0||u>s.len||v<0||v>t.len)continue;
    const X=s.a[0]+u*s.co,Z=s.a[1]+u*s.si;
    const high=s.y+s.dy*u/s.len,low=t.y+t.dy*v/t.len;
    assert.ok(high-low>8);
    for(const y of [high,low])assert.equal(!!R.blocked(X,y+.16,Z,.92,2.3,.35),false,'east trunk crossing');
    out.gradeCrossings++;
  }
}
assert.equal(out.gradeCrossings,4);
for(const point of R.marks){
  assert.ok(Number.isFinite(point.feet)&&!R.blocked(point.x,point.feet+.03,point.z,.33,1.78,.39),point.name);
  out.marks.push(point.id);
}
assert.deepEqual(out.marks,[...Array.from({length:12},(_,i)=>1700+i),...Array.from({length:13},(_,i)=>1751+i)]);

// All six Wenweng landings used to be an isolated pedestrian component.
// No legacy park roads are needed for the walk to the Nanhe crossing.
const read=file=>readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
const finder=Function('CDRoads','RoadReal','AtlasPlaces','const {min,sqrt,hypot}=Math;\n'+
  read('ui/atlas/road-search')+'\nreturn StreetFinder')(R,{roads:[]},{label:s=>s});
const targets=[1004,1007,1646,1647,1649,1668,1669].map(id=>({d:{id,name:'',short:''},x:0,z:0,kind:'flag'}));
Object.assign(targets[2].d,{name:'石室联合中学蜀华分校 · 原成都十四中',short:'十四中'});
Object.assign(targets[3].d,{name:'成都石室中学 · 文庙校区',short:'石室中学'});
targets[3].x=850;
const terms=[['蜀华学校',1646],['14中学',1646],['石室校区',1647],['文翁校区',1647],
  ['四中',1647],['4中',1647],['成都四中石室校区',1647],['成都市石室中学',1647],
  ['十四中',1646],['14中',1646],['成都市第十四中学',1646],['蜀华校区',1646],
  ['江滩公园皮划艇',1004],['兴隆湖快艇',1007],['文翁路98号',1649],['彩虹桥',1668],['文翁路天桥',1669],
  ['G76','厦蓉高速'],['G319','成简快速通道'],['G318','沪聂线'],['成渝高速','厦蓉高速'],
  ['天府赛车场入场路','天府赛车场入场路'],['十陵卡丁车入场路','十陵卡丁车入场路'],['新通大道','新通大道']];
for(const [query,expected] of terms){
  const hits=finder.matches(query,{x:0,z:0},targets),p=hits[0];
  if(expected===1647)assert.ok(!hits.some(q=>q.p?.d.id===1646),query);
  assert.equal(p?.p?.d?.id??p?.name,expected,query);
  if(p.segments)assert.ok(p.segments.every(s=>s.k>=0))
}
out.searches=terms.length;
const bridge=read('chengdu-map/places-wen-bridge');
const walkLinks=Function(bridge.slice(0,bridge.indexOf('function skywalk('))+';return walkLinks')();
const steps=walkLinks(),car={a:3.1,sp:12};
const target={a:-1781.72383,b:-11853.72194,feet:2.16,cityLandmark:true};
const metric=read('metric').split('\n').find(s=>s.startsWith('const west='));
const route=Function('CDRoads','CDTerrain','CDPlaces','vehicle',metric+'\n'+
  'const {min,max,abs,hypot,floor,round,sin,cos,atan2,PI,sqrt}=Math,clamp=(n,l=0,h=1)=>max(l,min(h,n)),mix=(x,y,t)=>x+(y-x)*t,ang=(x,y)=>atan2(sin(y-x),cos(y-x)),StreetNav={metres:n=>n};\n'+
  read('chengdu-map/itinerary')+'\nreturn CDTrip')(R,CDTerrain,{wen:{walkLinks}},car);
assert.equal(steps.length,6);
out.wen=[];
for(const [i,[x,z,y]] of [...steps.map(q=>q[0]),[-1418.27,-12466.65,0]].entries()){
  const walk=route.path({x,z,y},target,[],[],()=>null,false);
  const drive=route.path(Object.assign(car,{x,z,y}),target,[],[],()=>null,true);
  assert.ok(walk?.pts.some(p=>p.road?.id===52900+(i===6?4:i)));
  assert.ok(drive?.pts.length&&drive.pts.every(p=>p.road?.kind!=='pedestrian'));
  assert.ok(walk.dist<930&&drive.dist>walk.dist);
  out.wen.push([i,Math.round(walk.dist),Math.round(drive.dist)])
}

// Stable shop IDs, including the wall index and shop bay, from 3.1.0.
const legacy='l619.-34.2f:2:0 l620.-33.60:0:4 l621.-10.00:0:0 l621.-78.1f:2:0 l622.-28.24:3:0 l622.-29.72:0:1 l622.-77.0z:2:2 l624.-75.0f:0:14 l644.-26.4y:0:3 l647.-74.0a:1:0 l648.32.29:3:0 l649.-33.5q:3:3 l650.-18.62:0:2 l652.-32.4s:2:0 l653.-31.13:1:0 l655.5.6m:2:1'.split(' ');
const expected=new Set(legacy.map(a=>a.split(':')[0]));
let clock=210000;
const shooter={id:'a',hp:100,ride:null,firedGun:'pulse'};
const observer={id:'b',hp:100,x:21220,z:-3020,ride:null};
const history=[],updates=[];
const server=create({clock:()=>clock,players:new Map([['a',shooter],['b',observer]]),
  send(p,m){if(p===observer)history.push(m)},broadcast(m){updates.push(m)}});
const centres=new Set();
for(const tile of R.tiles.values())if(tile.footprints)Survey.decode(tile.footprints,b=>{
  if(b.factory){
    out.factories++;
    if(out.factories%6===0){
      const g=new Batch(),far=new Batch();
      eastFactory(g,b,3);eastFactory(far,b,1);
      assert.ok(g.index.length>=far.index.length&&far.index.length>0);
      assert.ok(g.xyz.every(Number.isFinite));
      if(g.index.length>far.index.length)out.detailed++;
    }
  }
  if(!expected.has(b.key))return;
  assert.ok(b.relocated&&tile.footprints.moved,'duplicate original parcel '+b.key);
  const p=OldShops.plan(b),anchor=Survey.anchor(b);
  assert.ok(p?.open);
  assert.deepEqual(R.footprintCenter(b.key),anchor);
  assert.deepEqual(lookup(b.key),anchor);
  assert.ok(CDTerrain.mountain(b.relocated.x,b.relocated.z)&&!CDTerrain.mountain(b.x,b.z));
  assert.ok(!centres.has(b.key));
  centres.add(b.key);
  for(let d=-1.2;d<=2.25;d+=.22){
    const [x,y,z]=OldShops.point(p,0,0,d);
    assert.ok(!R.blocked(x,y+.014,z,.32,1.72,.39),p.id+' blocked entrance');
  }
  out.shops.push(p.id);
  const before=updates.length;
  function hit({x,z}){
    clock+=980;
    Object.assign(shooter,{x,z,firedAt:clock});
    server.handle(shooter,{t:'rubble.lot',k:b.key,x,z,hit:16});
  }
  hit(b.relocated);
  assert.equal(updates.length,before,'obsolete address accepted');
  hit(b);
  assert.equal(updates.length,before+1,'new address rejected');
  assert.equal(updates.at(-1).k,b.key);
});
assert.ok(out.factories>2100&&out.detailed>90);
assert.deepEqual(out.shops.sort(),legacy);
server.join(observer);
assert.deepEqual(history.map(m=>m.k).sort(),legacy.map(a=>a.split(':')[0]).sort());
server.tick(211,clock+=211000);
assert.equal(server.stats().sites,0,'repair expired');

// Lift the CPU fixture's reserve-all hook only for the synthetic outskirts.
// Actual point-of-interest overlaps are covered in chengdu-drive.mjs.
places().reserve=()=>false;
const shapes=[];
for(const tile of R.tiles.values())if(tile.i>=48){
  const sample=()=>{
    const points=[];
    eastLots(tile,b=>{
      assert.ok(!CDTerrain.mountain(b.x,b.z)&&R.streetSpace(b.x,b.z,16));
      points.push([b.x,b.z,b.w,b.h,b.d,b.c,b.face,b.town]);
    });
    return points;
  };
  const points=sample();
  assert.deepEqual(sample(),points,'lod reload determinism');
  shapes.push(...points);
}
out.town=shapes.filter(p=>p[7]).length;
assert.ok(out.town>200);
out.cottages=shapes.length;
assert.ok(shapes.length>240);
assert.equal(new Set(shapes.map(([x,z])=>x+','+z)).size,shapes.length);
const [x,z]=shapes.reduce((a,b)=>a[0]>b[0]?a:b);
assert.ok(x>32000&&x<37800);
const key='l'+Math.floor(x/32)+'.'+Math.floor(z/32);
Object.assign(shooter,{x,z,firedAt:clock});
server.handle(shooter,{t:'rubble.lot',k:key,x,z,hit:27});
assert.equal(updates.at(-1).k,key,'east extension lot outside server bounds');
out.easternLot=[x,z,key];
out.length=+out.length.toFixed(1);
report('east',out);
console.log('PASS',out);
