// Probe the finished Wenmiao gate buffers, not the colour declarations.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {runInNewContext} from 'node:vm';
import {sourceReader} from '../tools/sources.mjs';

const root=new URL('../',import.meta.url),{read}=sourceReader(new URL('src/',root));
const T=runInNewContext(readFileSync(new URL('vendor/three.min.js',root),'utf8')+';T',{AbortController,console});
const labels=new Set(),V=(...args)=>new T.Vector3(...args);
const document={createElement:()=>({getContext:()=>({
  translate(){},scale(){},save(){},restore(){},fillText(t){labels.add(t)},measureText(t){return {width:t.length*45}}
})})};
const CDData=runInNewContext(read('cddata.js')+';CDData',{Blob,Response,atob,DecompressionStream,TextDecoder});
const P=runInNewContext(read('cdplaces.js')+';CDPlaces',{
  T,V,scene:new T.Scene(),document,CDData,uniforms:{},windowClock:'',sampleShadow:'',terrainSolid:{}
});
P.init();
const site=P.sites.find(s=>s.avenue===69),lot=P.frontages.get('a6901').lots[0];
const at=(x,z,y=.046)=>[site.x+site.c*x-site.t*z,y,site.z+site.t*x+site.c*z];
function capture(mesh,span){
  const {index,attributes:{position:p,ink}}=mesh.geometry;
  const start=span.begin/3,stop=span.end/3,points=[],outside=[];
  for(let i=0;i<p.count;i++){
    const gate=i>=start&&i<stop;
    if(!gate&&span===lot.near)continue;
    const dx=p.getX(i)-site.x,dz=p.getZ(i)-site.z;
    const x=dx*site.c+dz*site.t,z=dz*site.c-dx*site.t;
    if(!gate&&(x<25||x>46||z<72||z>105))continue;
    const r=ink.getX(i),g=ink.getY(i),b=ink.getZ(i);
    (gate?points:outside).push({x,z,y:p.getY(i),r,g,b,rgb:r*65536+g*256+b,material:ink.getW(i)})
  }
  let tris=0;
  for(let i=0;i<index.count;i+=3){
    const v=index.getX(i);if(v>=start&&v<stop)tris++
  }
  return {points,outside,tris}
}
const {points:base,outside,tris:far}=capture(site.base,lot),{points:near,tris:close}=capture(site.detail,lot.near);
const offset=q=>Math.abs(q.x-41.3);
const gold=q=>q.r>=220&&q.r>q.g&&q.g>q.b*1.55;
const red=q=>q.r>=100&&q.r>1.7*q.g&&q.g>=q.b;
// Inverse rotation from Float32 world coordinates at z ≈ −12,000 m
// can move either side of a centimetre rounding boundary.
const bins=(a,name)=>a.map(p=>p[name]).sort((a,b)=>a-b).filter((v,i,row)=>!i||v-row[i-1]>.002).length;

test('a6901 retains its shaped roof, crest, two ridge ornaments and dark-backed gold lettering',()=>{
  assert.equal(lot.skins.length,12);
  assert.equal(lot.bounds.filter(o=>o.roof&&!o.roof.ramp).length,1);
  const roof=lot.bounds.find(o=>o.roof&&!o.roof.ramp).roof;
  assert(Math.abs(roof.height(41.3,88.9)-10.07)<.001,'centre ridge meets the elevated pitch');
  assert(roof.height(41.3,88.9)-roof.height(41.3,94)>3,'roof rise visible from the street');
  assert(far<2500&&close<16700,'gate triangle budget '+[far,close]);
  for(const t of ['室石翁文','文庙前街93号','古今一校　扬辉千秋','季羡林'])assert(labels.has(t),t);
  assert(base.filter(q=>q.y>7&&q.g>q.r*2&&q.g>q.b*1.4).length>430,'green tiled roof');
  assert(base.some(q=>gold(q)&&offset(q)<.5&&q.y>11.1),'central crest');
  for(const side of [-1,1]){
    assert(base.some(q=>gold(q)&&(q.x-41.3)*side>6.03&&q.y>11.16),'ridge end '+side);
    assert(base.some(q=>red(q)&&(q.x-41.3)*side>1.72&&q.z>92&&q.y>5),'painted front posts')
  }
  assert(base.some(q=>q.rgb===0x42251b&&q.y>6.3&&q.z>89.7),'dark inscription board');
  assert(base.filter(q=>q.rgb===0xf7c773&&q.material>=16&&q.z>89.7).length===4,'gold school name');
  assert(outside.some(q=>q.rgb===0x151c21&&q.x<28&&q.z>95.6),'street number backing on west wall')
});

test('red sandstone keeps its chipped rim, inset brown-red face, gold inscription and signature',()=>{
  const stone=outside.filter(p=>p.x>36.5&&p.z>72.4&&p.z<73.75&&p.y>.2&&p.y<3);
  const rim=stone.filter(q=>red(q)&&q.z>73.55&&q.r>145);
  const face=stone.filter(q=>red(q)&&Math.abs(q.z-73.48)<.002&&q.r<135);
  assert(rim.length>=18&&bins(rim,'y')>=7,'irregular red sandstone lip');
  assert(face.length>=27&&bins(face,'x')>=8,'recessed darker face');
  assert.equal(stone.filter(q=>gold(q)&&q.material>=16&&Math.abs(q.z-73.508)<.002).length,8);
  assert(P.blocked(...at(41.3,73.05,.4),.34,1.8,.31),'solid inscribed stone')
});

test('staggered red centre stones follow the incline and leave eight grey steps at each side',()=>{
  const ramp=lot.bounds.find(o=>o.roof?.ramp);
  assert(ramp&&Math.abs(ramp.w-3.22)<.001);
  const slabs=near.filter(q=>q.z>93&&q.z<97.22&&offset(q)<1.36&&q.y<1.02&&red(q));
  assert.equal(slabs.length,35*4);
  assert.equal(new Set(slabs.map(q=>q.rgb)).size,4);
  assert.equal(bins(slabs,'z'),20,'ten split rows with physical mortar joints');
  assert(bins(slabs,'x')>=10,'alternating half-stones');
  for(const q of slabs){
    const y=.99-.931*(q.z-93)/4.22;
    assert(Math.abs(q.y-y-.015)<.001);
    assert(Math.abs(P.floor(...at(q.x,q.z,y+.04),0)-y)<.002,'walkable red slope')
  }
  for(const side of [-1,1]){
    const steps=lot.bounds.filter(o=>o.z>=93&&o.z<96&&(o.x-41.3)*side>6&&o.top<1);
    assert.equal(steps.length,8);
    assert(steps.every((o,j)=>Math.abs(o.top-(.884-j*.112))<.001))
  }
});

test('clear crossing, centre and side routes with six removable low barriers',()=>{
  const stripes=outside.filter(q=>q.rgb===0xe9e6d7&&q.z>98.35&&q.z<104.95);
  assert.equal(stripes.length,28);
  assert.equal(near.filter(q=>q.rgb===0xf5f0de&&q.z>97.25).length,2*12*4,'red and white checks');
  const guards=lot.bounds.filter(o=>o.round&&o.z>97.22);
  assert.equal(guards.length,6);
  for(const o of guards){
    assert(o.z+o.rz<98.35&&o.z-o.rz>97.22,'barrier clear of road and ramp');
    const blocked=()=>P.blocked(...at(o.x,o.z),.34,1.8,.37);
    assert(blocked());lot.down=true;
    try{assert(!blocked(),'invisible barrier after demolition')}finally{lot.down=false}
    assert(blocked(),'barrier did not return with the gate')
  }
  for(const d of [-4.18,-.71,0,.71,4.18])for(let i=0;i<=168;i++){
    const z=105-i*.05,x=41.3+d;
    const [X,,Z]=at(x,z),y=Math.max(0,P.floor(X,.42,Z,.29))+.046;
    assert(!P.blocked(X,y,Z,.34,1.8,.37),'blocked entry '+[d,z])
  }
});
