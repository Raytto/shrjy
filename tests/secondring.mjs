// CPU regression for the axis, station and two-ring additions. Geometry,
// terrain contacts, storefront decoder and atlas strokes all come from
// the current game. Construction addresses are checked separately at build.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';
import {onlineRoads} from './chengdu-fixture.mjs';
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

const sites=P.sites.filter(s=>s.avenue>=88&&s.avenue<=99);
assert.equal(sites.length,12);
const ids=P.marks.filter(m=>m.id>=1687&&m.id<=1699);
assert.equal(ids.length,13);assert.equal(new Set(ids.map(m=>m.id)).size,13);
const ring=P.extras.find(a=>a.replaced('l15.86.6x'));assert(ring);
const summary={sites:sites.length,stops:ids.length,units:0,colliders:0,base:0,fine:0,roofs:0,demolitions:0};
const at=(s,u,v,y)=>[s.x+s.c*u-s.t*v,y,s.z+s.t*u+s.c*v];
const words=['交子金融广场','交子金融科技中心','成都交易所大厦','奥克斯广场','OPPO大厦','中交国际中心','成都超算中心','火车北站','成都ICC','杜甫草堂','武侯祠','宽窄巷子','锦里古街'];
for(const [i,word] of words.entries()){
 const m=ids.find(t=>t.id===1687+i);
 assert([m.name,m.short,...m.aliases].some(w=>w.includes(word)),word);
 assert(!P.blocked(m.a,m.feet,m.b,.57,1.86,.24),word+' blocked');
 assert(Math.max(P.floor(m.a,m.feet,m.b),0)<.32,word+' feet');
 assert.equal(m.shot.length,7);assert(m.shot.every(Number.isFinite));
 const [x,z,y,X,Z,Y]=m.shot;
 assert(y>3&&Y>=0&&Math.hypot(x-X,z-Z)>10&&Math.hypot(m.x-X,m.z-Z)<165,word+' camera')
}
function amount(s,alpha){
 let n=0;
 const g={globalAlpha:1,save(){},restore(){},translate(){},rotate(){},fillRect(){n++}};
 ring.drawMap(g,s.x,s.z,106,106,alpha);return n
}
const keys=new Set();
for(const s of sites){
 const tag=s.name;
 assert(s.infill&&s.plots.length,tag+' missing plots');
 P.update(s.x,s.z);assert(s.base.visible&&s.detail.visible,tag+' near');
 P.update(s.x+s.near+1,s.z);assert(s.base.visible&&!s.detail.visible,tag+' far');
 P.update(s.x+s.far+1,s.z);assert(!s.base.visible&&!s.detail.visible,tag+' outline');
 summary.base+=s.base.geometry.index.count/3;summary.fine+=s.detail.geometry.index.count/3;
 summary.colliders+=s.hit.length;
 for(const m of [s.base,s.detail])assert(m.geometry.attributes.position.array.every(Number.isFinite),tag+' NaN');
 for(const tile of s.plots){
   assert.equal(tile.lots.length,1);const b=tile.lots[0];
   assert.equal(P.frontages.get(b.key),tile);
   assert.equal(Math.trunc(Number(b.key.slice(1))/100),s.avenue,b.key);
   assert(!keys.has(b.key)&&b.skins.length&&b.bounds.length&&b.area>0&&b.limit>0,b.key);
   assert(b.bounds.every(v=>v.parcel===b),b.key+' owner');
   assert(b.end>b.begin&&b.near.end>=b.near.begin&&Number.isFinite(b.h),b.key+' span');
   keys.add(b.key);summary.units++
 }
 assert.equal(amount(s,0),0);
 const before=amount(s,1);assert(before>2);
 let tested=false;
 for(const o of s.hit){
   const b=o.parcel;if(!b||o.top<2)continue;
   const [x,high,z]=at(s,o.x,o.z,s.h+65);
   const from=new T.Vector3(x,high,z),down=new T.Vector3(0,-1,0),hit=P.ray(from,down,high+9);
   if(!hit||hit.o.parcel!==b)continue;
   const y=P.floor(x,high,z,.003);
   if(!(Math.abs(y-hit.p.y)<.05&&y>2))continue;
   assert(P.blocked(x,y-.18,z,.026,.4,.01),tag+' roof');
   summary.roofs++;
   const old=amount(s,1);
   b.down=true;
   const lost=amount(s,1)<old,fall=P.floor(x,high,z,.003),ray=P.ray(from,down,high+9);
   b.down=false;
   if(!lost||fall>=y-.08||ray?.o.parcel===b)continue;
   assert.equal(amount(s,1),before,b.key+' repair ink');
   assert.equal(P.floor(x,high,z,.003),y,b.key+' repair floor');
   assert.equal(P.ray(from,down,high+9).o.parcel,b,b.key+' repair ray');
   tested=true;summary.demolitions++;break
 }
 assert(tested,tag+' no roof/parcel proof')
}
// The Hui Ling earthwork is a sloping terrain contact, not a building.
const shrine=sites.find(s=>s.avenue===98);
summary.hill=0;
for(let j=0;j<20;j++){
 const a=(j+.5)*Math.PI/10;
 let last=0;
 for(let k=0;k<=80;k++){
   const t=k/80,r=(12.84-5.05*t)*Math.cos(Math.PI/20),y=.076+4.334*t;
   const [x,,z]=at(shrine,-30+r*Math.cos(a),20+r*Math.sin(a),0);
   const ray=P.ray(new T.Vector3(x,8,z),new T.Vector3(0,-1,0),9);
   assert(ray&&!ray.o.parcel&&Math.abs(ray.p.y-y)<.0001,'earthwork ray '+[j,k,y,ray?.p.y]);
   assert(!P.blocked(x,last,z,.32,1.72,.32),'earthwork step');
   const support=P.floor(x,last,z,.29);
   assert(Math.abs(support-y)<.0001,'earthwork height');
   last=support;summary.hill++
 }
}
const census=filter=>{
 CDPlaces.schools=filter;
 const stores=new Set(),keys=new Set();
 let lots=0;
 for(const t of R.tiles.values())if(t.footprints)Survey.decode(t.footprints,b=>{
   lots++;
   if(ring.replaced(b.key))keys.add(b.key);
   if(!OldHomes.select(b))return;
   const p=OldShops.plan(b);
   if(p?.open)stores.add(p.id)
 });
 return {lots,stores,keys}
};
const before=census(null),after=census(ring);
assert.deepEqual(after.stores,before.stores,'shop address changes');
assert(before.stores.size>=7594);
assert(before.keys.size>40&&before.lots-after.lots===before.keys.size);
assert.equal(after.keys.size,0);
for(const key of before.keys)assert(P.schools.replaced(key),key+' missing in public filter');
for(const key of ['l-78.-366.53','l-146.-410.4d','l-78.-361.07'])assert([...before.stores].some(s=>s.startsWith(key+':')),key+' old shop');
console.log(JSON.stringify({...summary,removed:before.keys.size,shops:after.stores.size}));
