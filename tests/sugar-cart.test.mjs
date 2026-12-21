// Exercise real Three.js transforms, authored strokes and camera logic
// without WebGL. The capture host in sugar-cart.mjs checks actual pixels.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const T=Function(read('vendor/three.min.js')+';return T')();
const core=read('src/core.js').split('const StreetStart')[0];
const model=read('src/actors.js').match(/function model\([\s\S]*?\r?\n\}/)[0];
const city=id=>read('src/gameplay/city-life/'+id+'.js');
const load=Function('T',[
 core,
 city('sugar').split('const Sugar=')[0],
 `const partFrame=M(),record=[],base=M(),inks=[],letters=[],batches=[];
   let sim=0,H=900,pivot,start,finish;
   const strokes=[],uniforms={cycle:{value:{x:1}}};
   const camera=new T.PerspectiveCamera(64,16/9,.065,3250);
   const noop=()=>{},ctx=new Proxy({
     fillText:(s,x,y)=>letters.push([s,x,y]),
     translate(x,y){pivot=abs(hypot(x,y)-201)<1e-5?[x,y]:null;inks.push([x,y])},
     restore(){pivot=null},moveTo(x,y){start=[x,y]},lineTo(x,y){finish=[x,y]},
     stroke(){
       if(!pivot)return;
       for(const [x,y] of [start,finish]){
         const r=hypot(x+pivot[0],y+pivot[1]);
         strokes.push(r-this.lineWidth/2,r+this.lineWidth/2)
       }
     }
   },{get:(o,k)=>k in o?o[k]:noop});
   const document={createElement:()=>({getContext:()=>ctx})};
   const bar=0x555043,canvas=0xfff1cd,walnut=0x864521;
   const site={x:-423,y:.08,z:-2103,a:.34};
   const local=(o,x,z)=>({x:o.x+x*cos(o.a)+z*sin(o.a),z:o.z-x*sin(o.a)+z*cos(o.a)});
   const Sugar={site,focused:()=>true,busy:()=>false};
   class Batch{
     constructor(geo,cap){this.cap=cap;this.mesh={};this.n=0;this.geo=geo;batches.push(this)}
     add(mat,c){
       if(++this.n>this.cap||!mat.elements.every(Number.isFinite)||!Number.isFinite(c))
         throw Error('invalid instance');
       record.push({m:mat.clone(),c,b:batches.indexOf(this)})
     }
   }
   const dyn=new Batch(null,1500),wheel=new Batch(null,120);`,
 model,city('sugar-sketch'),city('sugar-render'),
 `return (index=0,age=1.52,aspect=16/9,d=4,heading=0,height=900,sun=1)=>{
   site.a=heading;H=height;uniforms.cycle.value.x=sun;
   const s=site.spin={index,start:2.1,target:TAU*(index/6+3+(index>=3?1:0)),
     at:0,end:1.52,pour:1.95,set:4.09,lift:4.47,give:5,take:5.34,done:5.70};
   const frame=trs(base,site.x,site.y,site.z,1,1,1,heading);
   const box=(x,y,z,w,h,l,c,a=0,p=0,r=0)=>model(frame,x,y,z,w,h,l,c,0,a,p,r);
   const disc=(x,y,z,w,h,c,r=0)=>model(frame,x,y,z,w,h,w,c,0,0,0,r,wheel);
   sim=age;
   camera.aspect=aspect;
   camera.fov=SugarArt.cameraView(64);camera.updateProjectionMatrix();camera.updateMatrixWorld();
   const project=(x,y,z)=>V(x,y,z).applyMatrix4(frame).project(camera);
   record.length=0;
   for(const b of batches)b.n=0;
   const state=seed;
   SugarArt.cart(frame,site,d,box,disc);
   if(state!==seed)throw Error('art consumes gameplay random numbers');
   const inverse=frame.clone().invert();
   return {record:record.map(({m,c,b})=>({m:m.premultiply(inverse),c,b})),
     counts:batches.map(b=>b.n),letters,inks,strokes,project,angle:s.target}
 }`
].join('\n'));
const draw=load(T);
const near=(a,b,e=1e-5)=>assert(Math.abs(a-b)<e,a+' differs from '+b);
const origin=m=>new T.Vector3().setFromMatrixPosition(m);

test('One shared print, six readable motifs and two upright display paintings',()=>{
 const {record,letters,inks,strokes}=draw();
 assert.deepEqual(letters.map(a=>a[0]),['成','都','糖','画']);
 const centers=inks.filter(([x,y])=>Math.abs(Math.hypot(x,y)-201)<1e-5).filter((_,i)=>i%2===0);
 assert.equal(centers.length,6);
 assert(strokes.length>1000&&Math.min(...strokes)>157&&Math.max(...strokes)<249,
   'ornaments must not clip the key lines '+[Math.min(...strokes),Math.max(...strokes)]);
 for(const [i,[x,y]] of centers.entries()){
   near(x,201*Math.sin(i*Math.PI/3));near(y,-201*Math.cos(i*Math.PI/3))
 }
 const face=record.find(q=>q.b===2).m;
 const n=new T.Vector3(0,0,1).transformDirection(face);
 near(n.y,1);near(origin(face).y,1.011);
 const night=draw(1,.75,16/9,4,0,900,0).record.find(q=>q.b===2).c;
 assert(night>0&&night<record.find(q=>q.b===2).c);
 const art=record.filter(q=>q.c===0x9d4613).map(q=>origin(q.m));
 for(const sign of [-1,1]){
   const sample=art.filter(p=>Math.sign(p.x)===sign);
   assert(sample.length>10);
   assert(sample.every(p=>p.z<-.21&&p.y>1.12));
   const heights=sample.map(p=>p.y);
   assert(Math.max(...heights)-Math.min(...heights)>.29)
 }
 assert.equal(draw().letters.length,4);
 assert.equal(draw().counts.length,3)
});

test('All six prize angles match the tip and leave the illustration clear',()=>{
 for(let k=0;k<6;k++)for(const heading of [-2.416,0,2.04]){
   const {record,counts,angle}=draw(k,1.52,16/9,4,heading);
   const point=record.filter(q=>q.c===0xcb171d).map(q=>origin(q.m));
   assert.equal(point.length,2);
   const center=point[0].clone().lerp(point[1],.5);
   near(center.x+.667,.233*Math.sin(angle));near(center.z-.012,-.233*Math.cos(angle));
   near(center.y,1.062);
   const stick=record.find(q=>q.c===0xaf1619);
   const axis=new T.Vector3(0,0,-1).transformDirection(stick.m);
   near(axis.x,Math.sin(angle));near(axis.z,-Math.cos(angle));near(axis.y,0);
   assert(counts[0]<425&&counts[1]<30&&counts[2]===1,counts.join(' / '))
 }
});
test('The entire dial is above the action bar in portrait, desktop and short landscape',()=>{
 for(const [w,h] of [[390,844],[360,640],[900,900],[1024,768],[1600,900],[844,390],[640,320],[568,280]])
 for(const heading of [-2.416,.091,2.04]){
   const aspect=w/h,{project}=draw(1,.75,aspect,4,heading,h);
   const panel=h-Math.max(63,Math.min(152,h*.16))-2-2.45*Math.max(13,Math.min(18,h*.0185));
   for(let j=0;j<64;j++){
     const a=j*Math.PI/32;
     const p=project(-.667+.436*Math.cos(a),1.011,.012+.436*Math.sin(a));
     assert(Math.abs(p.x)<.99&&Math.abs(p.y)<.99&&Math.abs(p.z)<1,aspect+' '+p.toArray())
     assert((1-p.y)*h*.5+2<panel,'action bar '+[w,h,(1-p.y)*h*.5,panel])
   }
 }
});
test('No detail batch or line drawings at street distance',()=>{
 const far=draw(3,1.1,16/9,37**2),mid=draw(5,1.3,16/9,22**2);
 for(const {record,counts} of [mid,far]){
   assert(counts[0]<22&&counts[1]<=17&&counts[2]===0,counts.join(' / '));
   assert(!record.some(q=>q.c===0x9d4613))
 }
});
