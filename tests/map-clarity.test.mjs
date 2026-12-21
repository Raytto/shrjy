import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

function scene(){
 const source=readFileSync(new URL('../src/city/map-ink.js',import.meta.url),'utf8');
 const canvas={
   depth:0,rasters:0,strokes:0,fills:0,
   save(){this.depth++},restore(){this.depth--},beginPath(){},rect(){},clip(){},
   getTransform(){return {a:0,b:2.01}},
   stroke(p){assert.ok(p instanceof Path);this.strokes++},
   fill(p){assert.ok(p instanceof Path);this.fills++},
   drawImage(){this.rasters++}
 };
 class Path{
   lineTo(...p){assert.ok(p.every(Number.isFinite))}
   moveTo(...p){this.lineTo(...p)}
   rect(...p){this.lineTo(...p)}
   closePath(){}
 }
 const mock=`
   const {max,min,hypot,floor,round}=Math;
   const clamp=v=>max(0,min(1,v)),mix=(a,b,t)=>a+(b-a)*t;
   const west=-1000,east=1000,north=-700,coast=700,mapW=2000,mapH=1400,chartTexture={};
   let seed=49;
   function terrainBrush(g,l,t,r,b,detail,s){
     seed=5;g.extent=[l,t,r,b,detail,s];
     if(g.failed)throw Error('fixture')
   }
 `;
 const api=Function('Path2D',mock+source+'\nreturn {CityChart,contourInk,getSeed:()=>seed}')(Path);
 return {...api,canvas}
}
test('only shrink the overview, clip detail and restore state after errors',()=>{
 const {CityChart,canvas:c,getSeed}=scene();
 CityChart.draw(c,0,0,1500,1200,.18);
 assert.equal(c.rasters,1);
 CityChart.draw(c,-990,625,77,97,3.3);
 assert.deepEqual(c.extent,[-1000,522,-907,700,true,3.3]);
 assert.equal(c.rasters,1);assert.equal(c.depth,0);assert.equal(getSeed(),49);
 const row={L:[[10,0],[11,0]],R:[[10,40],[11,41]],banks:[[[1,1],[3,2]]]};
 row.outline=[...row.L,...row.R];
 CityChart.water(c,row,-300,-300,-260,-260);assert.equal(c.fills,0);
 CityChart.water(c,row,-3,-2,7,3);
 assert.equal(c.fills,1);assert.equal(c.strokes,3);
 c.failed=true;
 assert.throws(()=>CityChart.draw(c,0,0,50,50,1),/fixture/);
 assert.equal(c.depth,0);assert.equal(getSeed(),49)
});
test('4K rotated highland view fits in cache, survives pans and forgets excavated terrain',()=>{
 const {contourInk,canvas:c}=scene();
 let samples=0;
 const sample=(x,z)=>{samples++;return 180+35*Math.cos(x/335)*Math.sin(z/417)};
 const area=contourInk(0,0,4800,3840,sample,360);
 const draw=x=>area.draw(c,x,1800,3840/(2*2.01),2160/(2*2.01));
 assert.equal(draw(1800),true);
 assert.ok(area.size>0&&area.size<=120&&c.fills>0&&c.strokes>0);
 const first=samples;
 draw(1800);assert.equal(samples,first,'unchanged view rebuilt geometry');
 for(let i=1;i<=20;i++){draw(1800+i*96);assert.ok(area.size<=128)}
 const second=samples;assert.ok(second>first);
 draw(3720);assert.equal(samples,second);
 area.clear();assert.equal(area.size,0);draw(3720);
 assert.ok(samples>second);assert.equal(c.depth,0);assert.equal(c.rasters,0)
});
