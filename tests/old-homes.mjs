// Real plots, roads and rendering batches. A fresh game instance supplies
// the additional full seeded-lot census in old-homes-views.mjs.
import assert from 'node:assert/strict';
import {onlineRoads,report} from './chengdu-fixture.mjs';

const R=await onlineRoads(s=>s.replace('qa:{fine,cell,','qa:{OldHomes,Survey,streetSides,forest,fine,cell,'));
const {Batch,Survey,OldHomes,streetSides,forest}=R.qa;
const result={total:0,eligible:0,selected:0,footprinted:0,fronts:0,grilles:0,flowers:0,ac:0,triangles:0,peak:0,
  floors:Array.from({length:8},()=>[0,0]),examples:[],samples:0};
const choose=OldHomes.select;
function snapshot(b,lod){
  const g=new Batch();
  forest(g,{lots:[b]},lod);
  const pos=g.xyz.slice(b.begin,b.end);
  return {pos,attrs:g.attr.slice(b.begin/3*4,b.end/3*4),tris:g.index.length/3}
}
function check(b){
  const outline=b.survey?b.outline():Survey.outline.call(b);
  const initial=[b.x,b.z,b.w,b.d,b.h,b.c,b.a];
  const middle=snapshot(b,2),near=snapshot(b,3),far=snapshot(b,1);
  const n=(b.wallCount||4)*12+(b.rings?(b.tris?.length*3||9*(b.rings[0].length-2)):12);
  OldHomes.select=()=>0;
  let base,old;
  try{base=snapshot(b,2);old=snapshot(b,3)}finally{OldHomes.select=choose}
  assert.deepEqual(middle.pos,base.pos,'unchanged roof, floors and silhouette');
  assert.deepEqual(near.pos.slice(0,n),old.pos.slice(0,n),'intact first wall and roof mesh');
  const aboveRoof=g=>Float32Array.from(g.pos.filter((x,i)=>g.pos[i-i%3+1]>b.h+.001));
  assert.deepEqual(aboveRoof(near),aboveRoof(old),'all existing rooftop structures retained');
  assert.deepEqual(far.pos,[],'low buildings culled at far LOD');
  assert(near.pos.every(Number.isFinite)&&near.attrs.every(Number.isFinite));
  assert.deepEqual([b.x,b.z,b.w,b.d,b.h,b.c,b.a],initial);
  assert.deepEqual(b.survey?b.outline():Survey.outline.call(b),outline);
  assert.deepEqual(snapshot(b,3),near,'rebuild after a LOD switch');
  if(b.survey){
    for(let j=0;j<b.wallCount*4;j++){
      // The old glass occupancy and night lighting depend on the UV and lot seed.
      const a=j*4;
      assert.deepEqual(near.attrs.slice(a,a+2),old.attrs.slice(a,a+2));
      assert(Math.abs(near.attrs[a+3]+20-old.attrs[a+3])<1e-8)
    }
  }
  result.samples++
}

for(const tile of R.tiles.values())if(tile.footprints)Survey.decode(tile.footprints,b=>{
  result.total++;
  const s=choose(b);
  if(b.variant>2||b.levels<2||b.levels>7||b.h>=24){assert.equal(s,0);return}
  result.eligible++;result.floors[b.levels][0]++;
  if(!s)return;
  assert.equal(choose({...b,seed:b.seed+1}),s);
  result.selected++;result.floors[b.levels][1]++;
  if(b.rings)result.footprinted++;
  const loop=b.outline()[0],fronts=streetSides(loop),g=new Batch();
  if(fronts.length)result.fronts++;
  OldHomes.draw(g,b,s,loop,fronts);
  const tris=g.index.length/3;
  result.triangles+=tris;result.peak=Math.max(result.peak,tris);
  if(tris)result.grilles++;
  let plant=false,unit=false;
  for(let j=0;j<g.xyz.length;j+=3){
    const y=g.xyz[j+1],c=g.attr[j/3*4+2];
    if(!(Number.isFinite(g.xyz[j])&&Number.isFinite(g.xyz[j+2])&&y>=2.94&&y<=b.h+.001))throw Error(b.key+' detail height '+y+' / '+b.h);
    if(c===0xffd17a)plant=true;
    if(c===0x657072)unit=true;
  }
  if(plant)result.flowers++;
  if(unit)result.ac++;
  if(result.selected%137===0)check(b);
  const f=fronts[0];
  if(!f||f.length<21||f.length>49||f.gap<3||f.gap>13||!plant||b.levels<5||!unit)return;
  const {mx,mz,ux,uz,length,gap}=f;
  const sample=[b.key,b.variant,b.levels,b.h,mx,mz,ux,uz,length,gap,s];
  result.examples.push(sample)
});
let seeded=0;
for(let j=0;j<1024;j++){
  const a=j*.194,b={x:j*13-4580,z:-9600+j*26,w:7.34,d:8.21,a,co:Math.cos(a),si:Math.sin(a),
    h:(j%5+3)*3.14+.4,office:false,c:0x918172};
  assert.equal(choose({...b,office:true}),0);
  assert.equal(choose({...b,h:43.2}),0);
  if(choose(b)){seeded++;if(j%4===0)check(b)}
}
assert(seeded>441&&seeded<583);
const {examples,...counts}=result;
console.log(counts,'candidates',examples.length);
report('old-homes',result);
assert(result.total>200000&&result.eligible>90000&&result.samples>400);
assert(Math.abs(result.selected/result.eligible-.5)<.012);
for(const [all,picked] of result.floors.slice(2))assert(Math.abs(picked/all-.5)<.025);
assert(result.grilles>result.selected*.97&&result.flowers>result.selected*.35&&result.flowers<result.selected*.5);
assert(result.peak<390&&result.triangles/result.selected<140);
assert(examples.length>10);
