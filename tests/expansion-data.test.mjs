// Validate the data consumers without evaluating the distributed script.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {extract} from '../tools/chengdu/extract.mjs';
import {onlineRoads} from './chengdu-fixture.mjs';

test('five lake groups use one common shoreline for water and land, with disjoint cuts',async()=>{
 const {roads,rivers,lakes}=await extract(new URL('../src/chengdu-map/lake-data.js',import.meta.url));
 assert.equal(roads.length+rivers.length,0);
 assert.deepEqual(lakes.map(l=>l.name),['南湖','麓湖','天府公园','兴隆湖湿地','兴隆湖']);
 let end=2860;
 for(const {bounds:[x,z,X,Z],vertices:v,rings,water,land} of lakes){
   assert(x<X&&end<z&&z<Z&&Z<18880);end=Z;
   assert.equal(v.length%2,0);
   const edge=(i,j)=>Math.min(i,j)+'.'+Math.max(i,j);
   const counts=new Map();
   let area=0;
   for(const tris of [water,land]){
     assert(tris.length&&tris.length%3===0);
     for(let k=0;k<tris.length;k+=3){
       const a=tris[k],b=tris[k+1],c=tris[k+2];
       for(const [i,j] of [[a,b],[b,c],[c,a]]){
         assert(Number.isInteger(i)&&i>=0&&i<v.length/2);
         const key=edge(i,j);counts.set(key,(counts.get(key)||0)+1);
       }
       const A=Math.abs((v[b*2]-v[a*2])*(v[c*2+1]-v[a*2+1])-(v[b*2+1]-v[a*2+1])*(v[c*2]-v[a*2]));
       assert(A>0);area+=A/2
     }
     for(const ring of rings){
       let j=ring.at(-1);
       for(const i of ring){
         assert.equal(counts.get(edge(i,j)),tris===water?1:2);j=i
       }
     }
   }
   // Long straight boundary subdivisions introduce non-binary fractions.
   assert(Math.abs(area-(X-x)*(Z-z))<1e-6)
 }
});

test('indexed atlas cameras match exhaustive through-lane selection, including headings and deck height',async()=>{
 const a=(await onlineRoads()).marks;
 const b=(await onlineRoads(source=>{
   const start=source.indexOf('     const a0=floor(x/tileSpan),b0=floor(z/tileSpan);');
   const stop=source.indexOf('     if(!hit)continue;',start);
   assert(start>0&&stop>start);
   return source.slice(0,start)+'     for(const s of segments)consider(s);\n'+source.slice(stop)
 })).marks;
 assert.deepEqual(a.map(m=>m.id),[
   1700,1701,1702,1703,1704,1705,1706,1707,1708,1709,1710,1711,
   1751,1752,1753,1754,1755,1756,1757,1758,1759,1760,1761,1762,1763
 ]);
 assert.deepEqual(a,b);
});
