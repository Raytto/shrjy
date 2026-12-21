// CPU census of the city walk-ups, streamed doors and their real contact tests.
import assert from 'node:assert/strict';
import {onlineRoads,report} from './chengdu-fixture.mjs';
import {coverage} from './homes-coverage.mjs';
const map=await onlineRoads(s=>
 'const grid=new Map(),cellID=(x,z)=>x*65536+z,player={x:0,y:100,z:0},MetroMap={};\n'+
 'function V(x,y,z){return {x,y,z,clone(){return V(this.x,this.y,this.z)},multiplyScalar(f){this.x*=f;this.y*=f;this.z*=f;return this},addScaledVector(q,f){this.x+=q.x*f;this.y+=q.y*f;this.z+=q.z*f;return this}}}\n'+
 s.replace('qa:{fine,cell,','qa:{V,MetroMap,CDPlaces,CDTerrain,tianfuYardArea,player,grid,cellID,ShopTrim,OldHomes,OldShops,OldCourts,WalkUpPlan,Survey,streetSides,forest,lotHit,lotRay,lotFloor,ensureLots,freeLots,fine,cell,')
 .replace('return {draw,update,retire,pump,','return {parts,draw,update,retire,pump,')
 .replace('return {update,retire,room:A.room,','return {artist,update,retire,room:A.room,'));
const {V,OldHomes,OldShops,OldCourts:C,WalkUpPlan:A,Survey,streetSides,forest,lotHit,lotRay,lotFloor,ensureLots,fine,cell,Batch}=map.qa;
const all=process.argv.includes('--all');
const totals={plots:0,paved:0,candidates:0,inside:0,old:0,outer:0,outerGates:0,fronts:0,walkups:0,gates:0,triangles:0,lowTriangles:0,fullTriangles:0,empty:0,tested:0};
const examples=[],shops=[];
const {player,grid,cellID,ShopTrim,CDTerrain,tianfuYardArea}=map.qa;
const omitted=coverage(map);
let blades=0;
assert(C.inside(-909,-13000));assert(!C.inside(-910,-8000));assert(!C.inside(-900,-17200));
const dims=b=>[b.x,b.z,b.h,b.w,b.d,b.a,b.key,b.wallCount,b.seed];
for(const t of map.tiles.values())if(t.footprints)Survey.decode(t.footprints,b=>{
 totals.plots++;
 const eligible=C.district(b),s=OldHomes.select(b),central=C.inside(b.x,b.z);
 if(!central)assert.equal(eligible,!!s,'outer walk-up style '+b.key);
 if(!eligible)return;
 totals.candidates++;
 if(central)totals.inside++;
 const early=dims(b),loops=b.outline(),floor=new Batch();
 assert(C.pave(floor,b,loops,2));
 if(!floor.xyz.length){totals.empty++;return}
 totals.paved++;totals.triangles+=floor.index.length/3;
 assert(floor.xyz.every(Number.isFinite));
 assert(floor.attr.every((v,i)=>i%4!==3||v===-16));
 assert.deepEqual(early,dims(b));
 if(s)totals.old++;
 if(!central){
   totals.outer++;
   for(let j=0;j<floor.xyz.length;j+=3){
     const x=floor.xyz[j],z=floor.xyz[j+2];
     assert(CDTerrain.plain(x,z)&&!map.water(x,z)&&!map.gardenAt(x,z)&&!tianfuYardArea(x,z),'court over protected ground '+b.key)
   }
 }
 const f=streetSides(loops[0]);
 if(f.length)totals.fronts++;
 if(!all&&totals.paved%7)return;
 ensureLots(b.x,b.z);
 const real=fine.get(cell(b.x,b.z))?.lots.find(l=>l.key===b.key);
 if(!real)return;
 const p=A.plan(real);if(!p)return;
 totals.walkups++;
 const shop=OldShops.plan(real);
 if(shop&&blades<128&&C.inside(shop.x,shop.z)&&shop.faces[0].gap>1.64&&shop.h>2.82){
   const first=JSON.stringify(shop),glyph=shop.open?shop.style:[1,3,5,7][shop.s%4];
   for(const low of [false,true]){
     const batch=new Batch();C.shop(batch,shop,low,ShopTrim.parts(batch,shop));
     assert(batch.xyz.every(Number.isFinite)&&batch.index.length>100);
     assert(batch.index.length/3<(low?175:310),'trim budget');
     const a=batch.attr;let n=0;
     for(let i=0;i<a.length;i+=4)if(a[i+3]===-55){
       assert(a[i]>=0&&a[i]<=1&&a[i+1]>=0&&a[i+1]<=1);
       assert.equal(a[i+2],glyph);n++
     }
     assert.equal(n,8*(glyph===2?5:4),'two readable vertical faces');
     assert.equal(JSON.stringify(shop),first)
   }
   blades++
 }
 if(shop&&shop.faces[0].gap>4&&shop.faces[0].length>18&&shop.h>2.86)shops.push([b.key,b.x,b.z,shop.x,shop.z,shop.ux,shop.uz,shop.w,shop.open,shop.faces[0].length]);
 const low=new Batch(),high=new Batch();
 const c=C.attach(low,real,true,map.walkUps.artist);
 if(!c)return;
 totals.gates++;totals.lowTriangles+=low.index.length/3;
 if(!central)totals.outerGates++;
 const position=(u,v)=>A.point(p,u,0,-v);
 const q={lots:[real]};
 for(let j=0;j<=8;j++){
   const [x,,z]=position(0,.164+j*(c.depth+1)/8);
   assert.equal(C.heightAt(real,x,z,.39),0,'open entrance '+b.key);
   assert.equal(lotHit(q,x,0,z,.32,1.79,.19),false,'open approach '+b.key);
 }
 for(const sign of [-1,1]){
   const u=sign*(c.w-.53),[x,,z]=position(u,c.depth);
   assert(!map.onRoad(x,z));assert(!map.water(x,z));
   assert.equal(C.heightAt(real,x,z,.21),.733);
   assert(lotHit(q,x,0,z,.21,1.7,.17));
   assert(!lotHit(q,x,.75,z,.21,1.7,.1));
   assert.equal(lotFloor(x,.56,z,.17),.733);
   const [X,,Z]=position(u,c.depth+1.65);
   const wall=lotRay(real,V(X,.49,Z),V(-p.uz,0,p.ux),2.5);
   assert(wall&&wall.d>1.4&&wall.d<1.6,'one wall with ray '+b.key);
   const [P,,Q]=position(sign*(c.gate+.07),c.depth);
   assert.equal(C.heightAt(real,P,Q,.07),.922);
   const [B,,D]=position(sign*(c.w-.56),c.depth-.52);
   assert.equal(C.heightAt(real,B,D,.07),.39)
   if(c.depth>2&&c.w>3.6){
     const [x,,z]=position(sign*(c.w-.58),.5);
     assert.equal(C.heightAt(real,x,z,.07),.39)
   }
 }
 const [x,,z]=position(c.w-.6,c.depth);
 C.remove(real);assert.equal(C.heightAt(real,x,z,.25),0);
 if(totals.gates%29===1){
   Object.assign(player,{x,y:0,z});
   assert(!C.attach(new Batch(),real,true,map.walkUps.artist),'spawn into an old address');
   assert.equal(C.heightAt(real,x,z,.25),0);
   player.y=100;
   const [X,,Z]=position(0,.92);
   const lamp={cityProp:true,solid:true,dead:true,x:X,y:3.8,z:Z,h:7.6,w:.15,d:.15};
   grid.set(cellID(Math.floor(X/4),Math.floor(Z/4)),[lamp]);
   assert(!C.layout(real,p),'respect temporarily broken street props');
   grid.clear();
   map.qa.MetroMap.reserved=(x,z,r,street)=>street&&Math.hypot(p.x-x,p.z-z)<r;
   assert(!C.layout(real,p),'keep station passages clear');
   delete map.qa.MetroMap.reserved
 }
 const other=C.attach(high,real,false,map.walkUps.artist);
 assert.deepEqual(other,c);assert(high.xyz.every(Number.isFinite));
 assert(high.index.length>=low.index.length);
 totals.fullTriangles+=high.index.length/3;
 if(p.count>=3&&p.count<=7&&c.w>5&&c.depth>2.75){
   const [X,,Z]=position(0,7.35);
   if(CDTerrain.plain(X,Z)&&!map.blocked(X,.013,Z,.4,1.86,.22)&&!map.onRoad(X,Z)&&!map.water(X,Z))
     examples.push([b.key,b.x,b.z,p.x,p.z,p.ux,p.uz,b.h,c.w,c.depth,s])
 }
 if(totals.gates%11===1){
   const g=new Batch();forest(g,{lots:[real]},3);
   assert(g.xyz.slice(real.begin,real.begin+12).every(Number.isFinite));
   assert(g.attr[real.begin/3*4+3]<-21,'first wall remains first');
   const other=new Batch();forest(other,{lots:[real]},1);
   assert(!other.attr.some((v,i)=>i%4===3&&v===-16));
   assert.deepEqual(early,dims(real));
   totals.tested++
 }
 C.remove(real)
});
assert(blades>=32);
totals.replaced=omitted.size;
totals.blades=blades;
console.log(totals,examples[0],shops[0]);
report('old-courts',{totals,examples,shops});
assert(totals.paved>totals.candidates*.94&&totals.inside>12000);
assert(totals.outer>30000&&totals.outerGates>500);
assert(totals.triangles<totals.paved*10);
assert(totals.gates>140&&examples.length>8&&shops.length>8);
assert(totals.lowTriangles/totals.gates<630&&totals.fullTriangles/totals.gates<1140);
