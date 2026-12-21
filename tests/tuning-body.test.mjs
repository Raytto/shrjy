// Render the actual workshop part factories into instanced geometry, testing
// the same code used by the showroom clone, driver and remote street peers.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {partsFor} from '../hosting/online/motor-tuning.mjs';
import {catalog} from '../hosting/online/motor-market.mjs';
import {sourceReader} from '../tools/sources.mjs';

function garage(){
 const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
 const js=name=>read('src/'+name+'.js');
 const body=sourceReader(new URL('../src/',import.meta.url)).read('garageplus.js')
   .replace('return {doorway,draw,lights',[
     'const emitted=[];',
     'put=(batch,matrix,col,condition)=>emitted.push({batch,col,condition});',
     'return {emitted,coach,fittedTrim,doorway,draw,lights'
   ].join('\n'));
 return Function([
   read('vendor/three.min.js'),js('core').split('const StreetStart=')[0],
   'const carNames=[],scene=new T.Scene(),uniforms={},sampleShadow="",solidMat=new T.MeshBasicMaterial();',
   js('render/batches').split('class DistrictBatch')[0],
   js('garage').split(' const P=-1,')[0]+'return {spec}})()',
   js('cycleworks').split('const CycleWorks=')[0],
   js('motorbikes').split(' function park()')[0]+'return {register}})()',
   js('roadkit').split('const roadTreads')[0],js('vehicles/dynamics'),body,
   'return GaragePlus'
 ].join('\n'))()
}

const keys=['wide','front','rear','exhaust'];
test('every orderable body pack fits its wheelbase, clears lowered springs, survives LOD and reuses preview batches',()=>{
 const {emitted,coach,fittedTrim}=garage();
 const geometries=new Set(),styles=[],exhausts=[],peak=[0,0];
 function mounted(p,mods,level,preview=false,hp=.73){
   emitted.length=0;
   const c={style:p.id,shopPreview:preview,mods};
   fittedTrim(c,null,p,level,hp,preview?0x674438:0xbb4532,hp,0);
   assert(emitted.every(m=>m.batch&&m.col===(preview?0x674438:0xbb4532)&&m.condition===hp));
   return emitted.map(m=>m.batch)
 }
 for(const {style,power} of catalog){
   const book=partsFor(style,true);if(!book?.wide)continue;
   styles.push(style);
   if(book.exhaust){assert.notEqual(power,'ev');exhausts.push(style)}
   const p=coach(style);
   const draft={wide:2,front:2,rear:2,exhaust:3};
   for(const level of [0,1]){
     assert.equal(mounted(p,{},level).length,0);
     assert.equal(mounted(p,draft,level,false,.12).length,0);
     const paid=mounted(p,draft,level,true,.12),street=mounted(p,draft,level);
     assert.equal(paid.length,book.exhaust?4:3);
     let count=0;
     for(let j=0;j<paid.length;j++){
       assert.equal(street[j],paid[j]);
       count+=paid[j].g.index.count/3
     }
     peak[level]=Math.max(peak[level],count);
     for(const [j,id] of keys.entries()){
       if(!book[id]){assert.equal(mounted(p,{[id]:1},level).length,0);continue}
       const options=new Set();
       for(let i=1;i<book[id].length;i++){
         const tag=style+' '+id+'/'+i+' at '+level;
         const [batch]=mounted(p,{[id]:i},level);
         assert(batch,tag);assert(!geometries.has(batch),tag);geometries.add(batch);
         assert.equal(batch,mounted(p,{[id]:i},level,true)[0],tag);
         if(i===book[id].length-1)assert.equal(batch,paid[j],tag);
         const g=batch.g,xyz=g.attributes.position.array;
         assert(xyz.every(Number.isFinite),tag);assert(g.index.count>12,tag);
         assert(g.index.array.every(n=>n>=0&&3*n<xyz.length),tag);
         let maxX=0,minZ=Infinity,maxZ=-Infinity,minY=Infinity,maxY=-Infinity;
         for(let k=0;k<xyz.length;k+=3){
           const x=xyz[k],y=xyz[k+1],z=xyz[k+2];
           maxX=Math.max(maxX,Math.abs(x));minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);
           minY=Math.min(minY,y);maxY=Math.max(maxY,y);
           if(id==='wide'){
             const axle=Math.abs(z)-p.axle*.5;
             assert(Math.hypot(axle,y-p.r)>p.r+.009,tag+' tyre clearance')
           }
           if(style===29&&id==='exhaust'&&Math.abs(x)<.236)
             assert(y<.31,tag+' must clear the low plate on the coupe')
         }
         assert(maxX<p.W+.16,tag+' width '+maxX);
         assert(minY>.06,tag+' lowered clearance '+minY);
         assert(maxY<p.roof,tag);
         assert(maxZ<=p.H+.23&&minZ>=-p.H-.23,tag);
         if(id==='wide')assert(maxX>p.W+.035&&maxZ>p.axle*.5&&minZ< -p.axle*.5,tag);
         if(id==='front')assert(maxZ<0&&minZ< -p.H,tag);
         if(id==='exhaust'||id==='rear')assert(minZ>0&&maxZ>p.H-.08,tag);
         if(id==='exhaust'){
           // One recessed matte bore per real tailpipe, with the same count
           // after detail reduction. The painted valance is a separate part.
           const finish=g.attributes.lacquer.array;
           let bores=0;
           for(let k=0;k<finish.length;k+=4)if(finish[k]===10&&finish[k+1]===17&&
             finish[k+2]===25&&finish[k+3]===238)bores++;
           assert.equal(bores/(level?8:16),[0,1,2,4][i],tag+' number of exhaust tips')
         }
         options.add([maxX,minZ,maxZ,minY,maxY].join('/'))
       }
       assert.equal(options.size,book[id].length-1,style+' '+id+' distinct silhouettes')
     }
   }
 }
 assert.equal(styles.length,13);assert.equal(exhausts.length,10);
 assert.equal(geometries.size,216);assert(peak[1]<peak[0]);assert(peak[0]<4000);
 console.log('Body kits',styles.length,'exhausts',exhausts.length,'cached meshes',geometries.size,'peak triangles',peak.join('/'))
});
