// CPU only. Sample the actual B1 model sink, then rebuild the gate collision
// record to check placement and the normal parcel damage and repair paths.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {characterFields} from '../hosting/online/character.mjs';
import {sourceReader} from '../tools/sources.mjs';

const root=new URL('../',import.meta.url);
const file=key=>readFileSync(new URL(key,root),'utf8');
const T=runInNewContext(file('vendor/three.min.js')+';T',{console,AbortController});
const source=file('src/chengdu-map/places-schools-doorman.js');
const core=file('src/core.js').split('const StreetStart=')[0];
const rig=[
 core,
 file('src/people/catalog.js').replace('/*@character-fields*/{}','characterFields'),
 file('src/people/model.js'),
 'const People={art:BModel.render(emit)};'
].join('\n');
const at=(s,u,v,y)=>new T.Vector3(s.x+s.c*u-s.t*v,y,s.z+s.t*u+s.c*v);
const inGate=(s,p)=>{
 const x=p.x-s.x,z=p.z-s.z;
 return new T.Vector3(x*s.c+z*s.t,p.y,z*s.c-x*s.t)
};
function sink(){
 const parts=[];
 const env={T,characterFields,camera:{position:new T.Vector3()},sim:0,
   emit:(i,m,color)=>parts.push({i,m:m.clone(),color})};
 return {parts,env,frame(s,draw,t,d){
   parts.length=0;env.sim=t;env.camera.position.copy(at(s,38.1,92.52+d,1.68));
   draw();
   return parts.slice()
 }}
}
function bounds(s,parts){
 const box={min:new T.Vector3(Infinity,Infinity,Infinity),max:new T.Vector3(-Infinity,-Infinity,-Infinity)};
 for(const {m} of parts){
   assert(m.elements.every(Number.isFinite),'Invalid instance matrix');
   for(const i of [-.5,.5])for(const j of [-.5,.5])for(const k of [-.5,.5]){
     const p=new T.Vector3(i,j,k).applyMatrix4(m);
     const q=inGate(s,p);box.min.min(q);box.max.max(q)
   }
 }
 return box
}
test('one seated visitor, fixed feet, grey cap, bent posture and a moving phone',t=>{
 const angle=.603,s={x:-1644,z:-12325,angle,avenue:69,c:Math.cos(angle),t:Math.sin(angle)};
 const a=sink();
 const plots=new Map([['a6901',{lots:[{}]}]]);
 const {draw,geometry}=runInNewContext(rig+'\n'+source+'\n;({draw:doorman,geometry:BModel.geometry()})',
   Object.assign(a.env,{campuses:[s],plots,supported:()=>true}));
 const tri=geometry.map(g=>(g.index||g.getAttribute('position')).count/3);
 const shot=(time,d=5)=>a.frame(s,draw,time,d);
 const idle=shot(1),phone=shot(5),turned=shot(13),mid=shot(5,26),far=shot(5,50);
 const usage=[idle,mid,far].map(list=>[list.length,list.reduce((n,p)=>n+tri[p.i],0)]);
 t.diagnostic('Instances / triangles '+JSON.stringify(usage));
 assert(usage[0][0]<=138&&usage[0][1]<4850);
 assert(usage[1][0]<=90&&usage[2][0]<=43);
 assert(idle.length>mid.length&&mid.length>far.length);
 assert.equal(shot(5,73).length,0);
 const item=(list,tone)=>list.find(q=>q.color===tone).m;
 const local=(list,tone)=>inGate(s,new T.Vector3().setFromMatrixPosition(item(list,tone)));
 const cap=0xc7c5ba,phoneBack=0x24282c,sole=0x171819;
 for(const list of [idle,phone,turned]){
   const envelope=bounds(s,list);
   assert(envelope.min.x>37.5&&envelope.max.x<38.52,'Clear of the nearest column');
   assert(envelope.min.z>92.27&&envelope.max.z<93.04,'Seated by the edge');
   assert(envelope.min.y>=.987&&envelope.min.y<1&&envelope.max.y>=2.24&&envelope.max.y<=2.44,'Scale and platform');
   const soles=list.filter(p=>p.color===sole);
   assert.equal(soles.length,2);
   assert(bounds(s,soles).min.y>=.989&&bounds(s,soles).max.z<93.04);
   assert.equal(list.filter(p=>p.color===0x242322).length,2);
   assert.equal(list.filter(p=>p.color===0x918f87).length,6);
   assert(local(list,cap).z>local(list,0x874134).z,'Leaning toward the street')
 }
 assert(local(phone,phoneBack).y>local(idle,phoneBack).y+.079);
 assert(local(phone,cap).z>local(idle,cap).z+.05);
 const direction=list=>new T.Vector3(0,0,1).transformDirection(item(list,cap));
 assert(direction(idle).angleTo(direction(turned))>.26);
 for(const tone of [sole,0x874134,0x918f87])assert.deepEqual(item(phone,tone).elements,item(turned,tone).elements);
 assert.deepEqual(shot(5).map(q=>q.m.elements),phone.map(q=>q.m.elements),'No pose drift on redraw')
});

test('the actual gate stays walkable and missing supports remove both the chair and the visitor',()=>{
 const {read}=sourceReader(new URL('src/',root));
 const CDData=runInNewContext(read('cddata.js')+';CDData',{Blob,Response,atob,DecompressionStream,TextDecoder});
 const document={createElement:()=>({getContext:()=>({
    translate(){},save(){},restore(){},scale(){},fillText(){},measureText(t){return {width:t.length*45}}
 })})};
 const a=sink();
 Object.assign(a.env,{CDData,scene:new T.Scene(),document,uniforms:{},sampleShadow:'',windowClock:'',terrainSolid:{}});
 const P=runInNewContext(rig+'\n'+read('cdplaces.js')+'\n;CDPlaces',a.env);
 P.init();
 const s=P.sites.find(o=>o.avenue===69),parcel=P.frontages.get('a6901').lots[0];
 const shot=()=>a.frame(s,P.schools.doorman,5,4);
 const pad=at(s,38.1,92.52,.99);
 const probe=p=>[P.floor(p.x,p.y,p.z,.027),P.blocked(p.x,p.y+.02,p.z,.32,1.72)];
 const count=s.hit.length;
 assert.deepEqual(probe(pad),[.99,false]);
 assert(shot().length>70);assert.equal(s.hit.length,count);
 assert.deepEqual(probe(pad),[.99,false]);
 for(const x of [40.3,41.3,42.3])for(let i=0;i<=20;i++){
   const pos=at(s,x,93+4.22*i/20,.99-.931*i/20);
   assert(!probe(pos)[1],'Front ramp blocked '+[x,i])
 }
 const hole=(u,v)=>({...at(s,u,v,.99),r:.14});
 try{
   parcel.ruptures=[hole(37,91.35)];
   assert(shot().length>70,'A distant chip must not remove the figure');
   parcel.ruptures.push(hole(38.258,92.658));
   assert.equal(shot().length,0,'One missing foot of the stool');
   parcel.ruptures=[hole(38.1,92.52)];
   assert.equal(shot().length,0,'Hole under the seat');
   delete parcel.ruptures;
   assert(shot().length>70);
   parcel.down=true;assert.equal(shot().length,0)
 }finally{delete parcel.ruptures;parcel.down=false}
 assert(shot().length>70);
 assert.deepEqual(probe(pad),[.99,false])
})
