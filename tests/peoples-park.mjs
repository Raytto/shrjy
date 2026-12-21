// Verify the park even without WebGL. Test its standalone road-tool form,
// original lake ordering, dry island, collision clearances, LODs and sign IDs.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
const root=new URL('../',import.meta.url);
const src=name=>readFileSync(new URL('src/chengdu-map/'+name+'.js',root),'utf8');
const {read}=sourceReader(new URL('src/',root));
function lake(includePark){
 const code=src('lake-data')+(includePark?src('places-peoples-park-water'):'')+src('lakes')+';SouthLakes';
 return runInNewContext(code,{floor:Math.floor,min:Math.min,max:Math.max,clamp:t=>Math.max(0,Math.min(t,1))})
}
const old=lake(false),water=lake(true),X=-1675,Z=-12814;
const names=s=>Array.from(s.regions,t=>t.name);
assert.equal(old.regions.length,5);assert.deepEqual(names(water),names(old));
assert.equal(old.at(X+50,Z+68),null);
const pond=water.at(X+50,Z+68);
assert.equal(pond.name,'人民公园 · 人工湖');assert.equal(pond.rings.length,3);
assert.equal(water.has(X+98,Z+82),false);assert(water.near(X+98,Z+82,50));
let dry=0,wet=0;
for(const kind of ['wet','dry']){
 const indices=pond[kind],v=pond.v;
 for(let i=0;i<indices.length;i+=3){
   const [a,b,c]=indices.slice(i,i+3).map(q=>2*q);
   const signed=((v[c]-v[a])*(v[b+1]-v[a+1])-(v[c+1]-v[a+1])*(v[b]-v[a]))/2;
   assert(signed>0,'lake winding');
   const x=(v[a]+v[b]+v[c])/3,z=(v[a+1]+v[b+1]+v[c+1])/3;
   assert.equal(water.has(x,z),kind==='wet');
   if(kind==='wet')wet+=signed;else dry+=signed
 }
}
assert.equal(wet+dry,(pond.X-pond.x)*(pond.Z-pond.z));
assert.equal(Math.round(wet),6740);
const game={AbortController,console};
runInNewContext(readFileSync(new URL('vendor/three.min.js',root),'utf8')+';this.pkg=T',game);
const T=game.pkg,labels=[];
const document={createElement:()=>({getContext:()=>({
 translate(){},save(){},restore(){},scale(){},fillText(text){labels.push(text)},measureText(s){return {width:s.length*41}}
})})};
const CDData=runInNewContext(read('cddata.js')+';CDData',{Blob,Response,atob,DecompressionStream,TextDecoder});
const env={
 T,scene:new T.Scene(),document,CDData,uniforms:{},windowClock:'',terrainSolid:{},sampleShadow:'',V:(...a)=>new T.Vector3(...a),
 Online:{active:true,arena:false,me:{slot:18},peers:new Map(),serverNow:18000},
 player:{x:-1848,y:.046,z:-12808,a:Math.PI},window:{parkLanguage:{en:false}},
 race:null,shootout:null,playing:()=>false,guard:{},sfx(){},
};
const places=runInNewContext(read('cdplaces.js')+';CDPlaces',env);
places.init();
const park=places.sites.find(s=>s.avenue===72),pin=places.marks.find(m=>m.id===1648);
assert(park.infill);assert.equal(park.plots.length,14);
for(const t of park.plots)assert(t.lots[0].skins.length>6,t.key+' has too few masonry faces');
assert(park.plots.find(t=>t.key==='a7213').lots[0].area*.193>34);
assert.equal(places.marks.filter(m=>m.id===1648).length,1);assert.equal(pin.name,'人民公园');
assert(!places.blocked(pin.a,pin.feet,pin.b,.66,2.12));
assert(places.schools.replaced('l-58.-401.43'));assert(!places.schools.replaced('l-50.-400.1a'));
// The atlas is shared with the entire city. Its first 218 labels have
// direct IDs and the next four banks pack 128 rows into the U byte each.
// Check the signs actually assigned to the park, including both LODs.
const atlas=park.base.material.uniforms.lettering.value.image;
const capacity=(1+(atlas.width-1024)/256)*(atlas.height/64);
assert(labels.length<=capacity&&labels.length<=218+4*128,'unmapped city sign');
const parkSigns=new Set();
for(const mesh of [park.base,park.detail]){
 const {ink,uv}=mesh.geometry.attributes;
 for(let i=0;i<ink.count;i++){
   const m=ink.array[i*4+3];
   const label=m>=16&&m<=233?m-16:
     m>=246&&m<=249?218+(m-246)*128+(uv.array[i*2]>>1):-1;
   if(label<0)continue;
   assert(label<labels.length,'invalid park sign '+label);
   parkSigns.add(labels[label])
 }
}
for(const ch of [...'人民公园','鸣 鹤','少城码头','小龙滑车'])assert(parkSigns.has(ch),ch);
assert(!parkSigns.has('亥')&&!parkSigns.has('碑'));
for(const id of [1670,1671,1672,1673]){
 const [p,...extra]=places.marks.filter(m=>m.id===id);
 assert(p&&!extra.length&&p.avenue,p?.name);assert(!places.blocked(p.a,p.feet,p.b,.36,1.82),p.name)
}
assert(places.parkLawn(-1624.18,-12680.72,4));
for(const [x,z] of [[50,66],[74,-74],[-108,-68],[-173,19],[-205,-10],[10,38],[186,69],[130,-170],[-95,-148]])assert(!places.parkLawn(x+X,z+Z,1),x+','+z);
for(const [x,z] of [[15,44],[15,49],[13,34]])assert.equal(places.floor(X+x,.018,Z+z),.14);
for(let i=0;i<20;i++){
 const x=X+170.3+i*.643,z=Z+64.19,y=i*.208;
 assert(Math.abs(places.floor(x,y,z)-y-.208)<.001);
 assert(!places.blocked(x,y+.208,z,.32,1.79),'step '+i)
}
// A small collision cylinder can fit the steps while the trailing
// shoulder camera clips the flared lip of a rock. Check the drawn mesh.
{
 const geo=park.base.geometry,pos=geo.attributes.position.array,idx=geo.index.array;
 const faces=[];
 for(let i=0;i<idx.length;i+=3){
   const j=idx[i]*3;
   if(pos[j]<X+158||pos[j]>X+195||pos[j+2]<Z+54||pos[j+2]>Z+78)continue;
   faces.push(Array.from([i,i+1,i+2],k=>new T.Vector3().fromArray(pos,idx[k]*3)))
 }
 const hits=[];
 for(let j=0;j<=64;j+=1){
   const x=X+169.66+j*.241,y=Math.min(20,Math.floor(j*.241/.643))*.208,z=Z+64.19;
   for(const side of [-1,1]){
     const eye=new T.Vector3(x-4.23,y+3.02,z+side*1.16);
     const target=new T.Vector3(x,y+1.12,z);
     const ray=target.clone().sub(eye);
     for(const [a,b,c] of faces){
       const e=b.clone().sub(a),f=c.clone().sub(a),n=ray.clone().cross(f),d=e.dot(n);
       if(Math.abs(d)<1e-8)continue;
       const delta=eye.clone().sub(a),u=delta.dot(n)/d;
       if(u<0||u>1)continue;
       const t=delta.cross(e),v=ray.dot(t)/d,k=f.dot(t)/d;
       if(v<0||u+v>1||k<=0||k>=1)continue;
       const p=eye.clone().addScaledVector(ray,k);
       hits.push([x-X,side,p.x-X,p.y,p.z-Z]);break
     }
   }
 }
 assert(faces.length);assert.equal(hits.length,0,JSON.stringify(hits.slice(0,2)))
}
const seats=places.coaster.seat,clips=[],occ=new Set();
let lo=99,hi=-99,peak=0;
for(let i=0;i<18;i++){
 let q=seats(i,0);occ.add([q.x,q.z].join());
 for(let j=1;j<=680;j++){
   const p=seats(i,j/20);
   lo=Math.min(lo,p.y);hi=Math.max(hi,p.y);
   peak=Math.max(peak,Math.hypot(p.x-q.x,p.z-q.z,p.y-q.y)*20);
   if(places.blocked(p.x,p.y,p.z,.31,1.52))clips.push([i,j,p.x-X,p.y,p.z-Z]);
   q=p
 }
 assert.deepEqual(q,seats(i,0))
}
assert.equal(occ.size,18);assert(lo>.65&&hi>7.9&&peak<9.5);assert.equal(clips.length,0,JSON.stringify(clips.slice(0,4)));
console.log('18 seats, 12240 samples, height',lo,hi,'peak m/s',peak);
// Test the server's live stance gate in isolation. A cosmetic tag must
// not give a visitor a ride, a transaction, or permission to move.
const server=readFileSync(new URL('hosting/online/field.mjs',root),'utf8');
const stance=runInNewContext(server.slice(server.indexOf(' function stance('),server.indexOf(' function fire('))+';stance',{boats:{stance:()=>false}});
const on=env.Online,rider=places.coaster;
for(let i=0;i<18;i++){
 const p={...seats(i,13),cash:15,hp:91},before={...p};
 stance(p,8304+i);assert.deepEqual(p,{...before,stance:8304+i});
 for(const bad of [{ride:{id:1}},{activity:'race'},{hp:0},{x:0},{z:0},{y:999}]){
   const o={...p,...bad};stance(o,8304+i);assert.equal(o.stance,0)
 }
}
const q={p:rider.near(),yaw:Math.PI,heading:Math.PI};
assert(rider.advance(q));assert.equal(q.parkSeat,undefined);assert.match(q.line,/候车/);
on.serverNow=34000;
for(let slot=0;slot<18;slot++)on.peers.set(slot,{slot,pose:8304+slot,hp:100});
assert(rider.advance(q));assert.equal(q.parkSeat,undefined);assert.match(q.line,/已满/);
on.peers.clear();assert(rider.advance(q));assert.equal(q.parkSeat,0);
on.peers.set(0,{slot:0,pose:8304,hp:100});on.serverNow+=500;
assert(rider.advance(q));assert.equal(q.parkSeat,1);
on.peers.set(1,{slot:19,pose:8305,hp:100});on.serverNow+=500;
assert(rider.advance(q));assert.equal(q.parkSeat,1);
env.window.parkLanguage.en=true;on.serverNow+=14000;
assert(rider.advance(q));assert.match(q.line,/Car 1/);
assert.deepEqual(rider.peer({...seats(0,15),pose:8304}),seats(0,15));
assert.equal(rider.peer({...seats(0,15),pose:8304,x:0}),null);
assert.equal(rider.peer({...seats(0,15),pose:8322}),null);
on.serverNow=68000;assert.equal(rider.advance(q),false);
console.log('PASS server bounds, waiting, capacity, seat tie, EN and peer synchronization');
let samples=0;
for(const route of [
 [[80,-80],[74,-74],[51,-55],[43,-44],[25,-15],[35,-7],[36,6],[35,18],[46,30],[77,46],[88,42],[98.6,44]],
 [[98.6,44],[101.6,52.6],[102,55],[92,60],[83,68],[82,80],[88,91],[96,98],[107,100],[107.7,101.7],[111.3,112.5],[113,116]],
 [[-216,-107],[-189,-101],[-167,-99],[-161,-111],[-144,-147],[-107,-123],[-96,-126],[-85,-136]],
 [[-177,78],[-161,51],[-123,-21],[-103,-39],[-99,-59],[-99,-75],[-94,-94]],
 [[222,66],[202,83],[194,96],[178,108],[147,109],[113,116]],
 [[24,-14],[0,29],[9,34],[13,25],[25,24],[35,18]],
 [[77,46],[87,36],[96,33],[101,32]]
]){
 for(let i=1;i<route.length;i++){
   const [x,z]=route[i-1],[u,v]=route[i],n=Math.ceil(Math.hypot(x-u,z-v)/.27);
   for(let j=0;j<=n;j++){
     const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
     assert(!places.blocked(a+X,.04,b+Z,.41,1.8),'obstructed '+a+','+b);
     samples++
   }
 }
}
for(const o of park.hit)if(o.round)assert(!water.has(o.x+X,o.z+Z),'tree in lake '+o.x+','+o.z);
const lodging=park.plots.find(t=>t.key==='a7208').lots[0];
const closed=()=>places.blocked(lodging.x,.04,lodging.z,.41,1.8);
assert(closed());lodging.down=true;assert(!closed());lodging.down=false;assert(closed());
for(const [d,b,f] of [[0,true,true],[580,true,false],[2030,false,false]]){
 places.update(X+d,Z,2);assert.equal(park.base.visible,b);assert.equal(park.detail.visible,f);
 assert(closed())
}
let curves=0,rects=0;
places.parkMap(new Proxy({arc(){curves++},fillRect(){rects++}},{get:(g,k)=>g[k]??(()=>{})}),X,Z,500,400,1);
assert.equal(curves,4);assert(rects>=9);
console.log('PASS 人民公园',samples,'route samples',Math.round(wet),'m² lake, dry island, 14 repair units, 3 LOD states, map and retained shop');
