// Exact street-grid contacts, legacy addresses and middle/far LOD.
// Run "node tests/chunxi.mjs --server" after refreshing the online tables.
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
const T=game.pkg,labels=[],server=process.argv.includes('--server');
const document={createElement:()=>({getContext:()=>({
 translate(){},save(){},restore(){},scale(){},fillText(t){labels.push(t)},measureText(t){return {width:t.length*45}}
})})};
const CDData=runInNewContext(read('cddata.js')+';CDData',{Blob,Response,atob,DecompressionStream,TextDecoder});
await CDData.load();
const P=runInNewContext(read('cdplaces.js')+';CDPlaces',{
 T,scene:new T.Scene(),document,CDData,uniforms:{},windowClock:'',terrainSolid:{},sampleShadow:'',V:(...a)=>new T.Vector3(...a)
});
P.init();
const R=await onlineRoads(s=>s.replace('qa:{fine,cell,','qa:{CDPlaces,OldHomes,OldShops,Survey,fine,cell,'));
const {CDPlaces,OldHomes,OldShops,Survey}=R.qa;
const {sin,cos,hypot,abs}=Math,c=cos(.505),s=sin(.505);
const at=(u,v,y=.046)=>[400+c*u-s*v,y,-12500+s*u+c*v];
const point=(u,v,y)=>new T.Vector3(...at(u,v,y));
const C=P.extras.find(x=>x.shader?.includes('244.'));
assert(C,'no downtown shader');
const sites=P.sites.filter(s=>s.chunxi);
assert(sites.length>=14);
const stats={sites:sites.length,base:0,detail:0,units:0,contacts:0,queries:0,walkSamples:0,roads:0,
 boutiques:0,props:0,stairSamples:0,peakPanels:0,
 bytes:0,removed:0,server,sourceGzip:gzipSync(Buffer.concat(['','-east','-west','-ifs','-lanes'].map(f=>
  readFileSync(new URL('src/chengdu-map/places-chunxi'+f+'.js',root))))).length};
assert(stats.sourceGzip<40000);
const addresses=new Set();
for(const b of sites){
 assert(b.infill);
 assert.equal(b.plots.length,b.chunxi.length);
 for(const t of b.plots){
   const q=t.lots[0];
   assert(P.frontages.get(q.key)===t,'global address collision '+q.key);
   assert(/^a(?:[1-9]\d|1[23]\d)\d\d$/.test(q.key));
   assert(!addresses.has(q.key));addresses.add(q.key);
   assert(q.bounds.length>0&&q.bounds.every(o=>o.parcel===q));
   assert(q.skins.length>0&&q.skins.length<512&&q.begin<q.end&&q.area>10,q.key+' facade count '+q.skins.length+' area '+q.area);
   stats.peakPanels=Math.max(stats.peakPanels,q.skins.length);
   if(server){
     const actual=parcels[q.key],round=x=>Math.round(x*20)/20;
     assert(actual,'missing server lot '+q.key);
     assert.deepEqual(actual.slice(0,4),[round(q.x),round(q.z),q.limit,q.skins.length],q.key+' anchor');
     assert.equal(actual[6].length,q.bounds.length,q.key+' server bounds')
   }
   stats.units++;stats.contacts+=q.bounds.length
 }
 P.update(b.x,b.z);assert(b.base.visible&&b.detail.visible);
 P.update(b.x+b.near+2,b.z);assert(b.base.visible&&!b.detail.visible);
 P.update(b.x+b.far+2,b.z);assert(!b.base.visible&&!b.detail.visible);
 for(const [n,m] of [['base',b.base],['detail',b.detail]]){
   const g=m.geometry;
   stats[n]+=g.index.count/3;
   for(const a of [g.index,...Object.values(g.attributes)])stats.bytes+=a.array.byteLength;
   assert(g.attributes.position.array.every(Number.isFinite),b.name+' '+n)
 }
}
for(const key of ['a2701','a2702','a2703','a2704','a2801','a2802','a2803','a2804','a2805','a2806'])assert(addresses.has(key));
assert(!addresses.has('a7401')&&!addresses.has('a7501'));
for(const name of ['王府井百货','群光广场','香槟广场','IFS','成都太古里','银石广场','大雄宝殿'])assert(labels.includes(name),name);
function floor(u,v,y){return P.floor(...at(u,v,y),.12)}
function mapCount(){
 const g={globalAlpha:1,save(){},restore(){},translate(){},rotate(){},fillRect(){count++}};
 let count=0;
 C.drawMap(g,400,-12500,910,900,1);
 return count
}
assert.equal(mapCount(),addresses.size);
for(const [key,u,v,lo,hi] of [
 ['a2701',85,-269,247,249],['a2702',65,-51,247,249],['a2703',174,-187,187,189],
 ['a2704',170,-68,197,199],['a2705',80,-161,35,37],['a2801',251,-71,12,18],
 ['a7601',-259,-380,70,73],['a7801',-231,156,164,167],['a8101',154,83,108,111],
 ['a8201',331,-109,9,11],['a8210',330,-238,20,24],
 ['a7901',39,172,12.85,14.2],['a13501',-320,-204,22.95,23.1]
]){
 const top=floor(u,v,300);
 assert(top>lo&&top<hi,key+' top '+top);
 const ray=()=>P.ray(point(u,v,top+7),new T.Vector3(0,-1,0),10);
 const q=ray();
 assert.equal(q?.o?.parcel?.key,key,'ray '+key);
 assert(abs(q.p.y-top)<.043,'surface '+key+' '+[q.p.y,top]);
 assert(P.blocked(...at(u,v,top-.74),.19,1.72,.25));
 assert(!P.blocked(...at(u,v,top+.03),.19,1.72,.25));
 const p=q.o.parcel;
 p.down=true;
 assert(!ray()&&floor(u,v,top+.1)<top-.2,'fall-through '+key);
 assert.equal(mapCount(),addresses.size-1);
 p.down=false;
 assert.equal(ray().o.parcel,p);
}
const finder=runInNewContext(readFileSync(new URL('src/ui/atlas/road-search.js',root),'utf8')+';StreetFinder',{
 CDRoads:R,RoadReal:{roads:[]},AtlasPlaces:{label:t=>t},hypot,min:Math.min,sqrt:Math.sqrt
});
const pois=P.marks.map(d=>({d,x:d.a,z:d.b,kind:'landmark'}));
for(const [id,...tests] of [
 [1627,'IFS','国际金融中心','IFS熊猫'],[1628,'太古里','Taikoo Li'],[1674,'春熙路','中山广场','亨得利'],
 [1675,'王府井','王府井大圆球','总府路'],[1676,'茂业'],[1677,'群光广场','君悦酒店'],
 [1678,'香槟广场'],[1679,'银石广场'],[1680,'太古里大屏','裸眼3D','盈嘉大厦'],[1681,'大慈寺'],
 [1716,'时代广场'],[1717,'商业场'],[1718,'晶融汇']
]){
 const eligible=pois.filter(p=>p.d.id===id);assert.equal(eligible.length,1,'mark '+id);
 const {d}=eligible[0];
 assert(!P.blocked(d.a,d.feet,d.b,.49,1.81,.29),'mark '+id);
 for(const query of tests){
   const first=finder.matches(query,{x:0,z:0},pois)[0];
   assert.equal(first?.p?.d.id,id,'query '+query+' '+first?.name);
   stats.queries++
 }
}
function clear(tag,a,b,y=.046){
 const n=Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/.193);
 for(let j=0;j<=n;j++){
   const p=a.map((x,i)=>x+(b[i]-x)*j/n);
   assert(!P.blocked(...at(...p,y),.33,1.71,.32),tag+' obstruction at '+p);
   stats.walkSamples++
 }
}
for(const [tag,route] of [
 ['north',[[-297,-294],[-297,-228],[-299,-183],[-300,-24],[-296,20],[-295,55]]],
 ['clock',[[-300,-257],[-300,-233]]],
 ['temple',[[331,-93],[331,-127],[331,-143],[331,-203]]],
 ['mall',[[-233,-359],[-233,-372],[-233,-382]]],
 ['ifs',[[13,-161],[42,-161],[63,-161]]],
 ['store',[[316,-58],[316,-41]]],
 ['lane',[[290,-58],[334,-59],[423,-60]]],
 ['maoye',[[-252,-301],[-252,-286]]],
 ['chicony',[[-235,83],[-235,108]]],
 ['champagne',[[31,168],[58,168]]],
 ['silver',[[10,97],[32,97]]],
 ['screen',[[219,83],[202,83]]],
 ['atrium',[[240,147],[266,147]]]
])for(let i=1;i<route.length;i++)clear(tag,route[i-1],route[i]);
// A facade cannot leave its display case or merchandise in the street
// after the building is gone. The staircase and its canopies have the
// same owner, as do the cafe tables on both sides of the temple court.
function fixture(key,u,v,y,top,tolerance=.04){
 const shoot=()=>P.ray(point(u,v,y),new T.Vector3(0,-1,0),y+.05);
 const q=shoot();
 assert.equal(q?.o?.parcel?.key,key,'fixture '+[key,u,v]);
 assert(abs(q.p.y-top)<tolerance,'fixture top '+[key,u,v,q.p.y,top]);
 const lot=q.o.parcel;lot.down=true;
 assert(!shoot(),'orphan '+[key,u,v]);
 lot.down=false;assert.equal(shoot()?.o?.parcel,lot);
 stats.props++
}
for(const [index,[u,v,dir]] of [
 [-308.5,-204,1],[-287.5,-204,-1],[-309.5,-151,1],[-287.5,-142,-1],[-310.5,-111,1],
 [-288.5,-94,-1],[-311,-68,1],[-288,-49,-1],[-312.5,-21,1],[-303,129,1]
].entries()){
 const key='a'+(13501+index),p=(a,b)=>[u-dir*b,v-dir*a];
 clear(key,p(0,-1.6),p(0,4.1));
 clear(key,p(0,4.1),p(-3.7,4.1));clear(key,p(-3.7,4.1),p(-3.7,7.51));
 assert(P.blocked(...at(...p(4.72,.32)),.3,1.71,.32),'missing glass '+key);
 fixture(key,...p(1.53,5.95),3.4,1.12);
 stats.boutiques++
}
// Sample both flights, the landing and the underside separately. No
// horizontal collision may extend across the street-level entrance.
for(const v of [172.27,174]){
 let last=.067;
 for(let u=25.61;u<40;u+=.149){
   const h=floor(u,v,7.31);
   assert(h>=last-.01&&h-last<.26,'steps '+[u,v,h,last]);
   assert(!P.blocked(...at(u,v,h+.04),.29,1.72,.38),'handrail '+[u,v,h]);
   stats.stairSamples++;last=h
 }
 assert(abs(last-5.44)<.01)
}
clear('upper-deck',[39,174],[39,158],5.48);
fixture('a7901',39,172,8.4,5.44);
fixture('a7901',35.21,168,9.13,6.42);
for(const v of [158,160,162,164,166,168,170,172,174,176,178]){
 fixture('a7901',39,v,16,13.44+.43*Math.sin((v-168)*.44+.83))
}
for(const [key,u,v] of [
 ['a2818',353.8,-72.328],['a2821',304.7,-72.054],
 ['a2825',273,-118.232],['a2826',273.5,-179.864]
]){
 fixture(key,u+.38,v,4,3.04);
 fixture(key,u+.38,v,2,.93)
 if(server){
   // Moving a table need not change the number of shapes or the building's
   // anchor. Compare the real, rotated footprint in the online table too.
   const [x,,z]=at(u,v);
   for(const [radius,top] of [[.8,.93],[2.06,2.64],[1.03,3.04]]){
     assert(parcels[key][6].some(a=>hypot(a[0]-x,a[1]-z)<.00001&&a[2]===radius&&
       a[3]===radius&&a[7]===top&&a[8]===1),key+' online cafe footprint '+radius)
   }
 }
}
for(const seg of R.segments){
 const [x,z]=seg.a,[X,Z]=seg.b;
 const u=(x-400)*c+(z+12500)*s,v=(z+12500)*c-(x-400)*s;
 if(u< -399||u>551||v< -509||v>235||Math.min(seg.a[2],seg.b[2])<-.15)continue;
 const n=Math.ceil(hypot(x-X,z-Z)/.88);
 for(let i=0;i<=n;i++){
   const a=x+(X-x)*i/n,b=z+(Z-z)*i/n,h=seg.a[2]+(seg.b[2]-seg.a[2])*i/n;
   assert(!P.blocked(a,h+.05,b,Math.max(.34,seg.half-.04),1.8,.38),'lane '+seg.r.name+' '+[a,b]);
   stats.roads++
 }
}
function census(schools){
 CDPlaces.schools=schools;
 const shops=new Set(),removed=[];
 let count=0;
 for(const t of R.tiles.values())if(t.footprints)Survey.decode(t.footprints,b=>{
   count++;
   if(C.replaced(b.key))removed.push(b.key);
   if(!OldHomes.select(b))return;
   const p=OldShops.plan(b);
   if(p?.open)shops.add(p.id)
 });
 return {shops,count,removed}
}
const before=census(null),after=census(C);
assert.deepEqual(after.shops,before.shops);
assert.equal(before.count-after.count,before.removed.length);
assert.equal(after.removed.length,0);
stats.shops=before.shops.size;stats.removed=before.removed.length;
assert(stats.removed===43);
console.log(JSON.stringify(stats));
