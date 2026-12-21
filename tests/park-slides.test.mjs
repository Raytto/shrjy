import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import field from '../hosting/online/field.mjs';
import {motionCodec} from '../hosting/online/motion.mjs';

const source=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8');
const section=(file,start,end)=>{const s=source(file);return s.slice(s.indexOf(start),s.indexOf(end))};
const rig=Function([
 source('core.js').split(/\r?\n/).slice(3,5).join('\n'),
 section('destruction/raycast.js','function planGap(','function pointGap('),
 section('motion.js','function hedgeBed(','function cross('),
 source('gameplay/park-slides.js'),
 `const objects=[],east=1e5,west=-1e5,coast=1e5,guard={},gate='',director=null,vehicle=null,Online={arena:false};
 const groundAt=()=>0,bridgeTop=()=>-1,CDRoads={blocked:()=>false,lotFloor:()=>-1e3,support:()=>null},
 ParkRelief={near:()=>false},RubbleNet={active:true,any:false};
 const region=(x,z,r,fn)=>objects.forEach(o=>{if(!o.dead)fn(o)});
 const piece=(b,type,x,y,z,w,h,d)=>{const o={b,type,x,y,z,w,h,d,solid:true,draw:[]};objects.push(o);return o};
 const anchor=piece,form=(o,...args)=>o.draw.push(args);
 return {slides:ParkSlides,obAt,floorAt}`
].join('\n'));
function fixture(rot=0,h=1.87,length=7.9){
 const {slides:P,obAt,floorAt}=rig(),s=P.build('测试点',11,-31,rot,h,length,12,14);
 const at=(u,v=0)=>{const [x,z]=P.point(s,u,v);return {x,z,y:P.height(s,u),ground:true}};
 const step=(o,dx=.04)=>{
   const {x,z}=o;
   o.x+=s.co*dx;o.z-=s.si*dx;
   assert.equal(!!obAt(o.x,o.y,o.z),false,'stair clearance');
   o.y=floorAt(o.x,o.y,o.z);
   return P.walk(o,x,z)
 };
 return {P,s,at,step,obAt,floorAt}
}
test('forward step on top enters a seated ride, then stands beyond the end at 30,60,120 Hz',()=>{
 for(const hz of [30,60,120])for(const [a,h,r] of [[0,1.87,7.9],[-1.23,1.45,4.36],[1.49,2.78,10.96],[2.91,1.94,7.3]]){
   const {s,P,at,step}=fixture(a,h,r);
   const o={...at(s.back-.9,hz===60?0:hz===30 ? .226:-.226),y:0};
   for(let i=0;i<245&&!o.playSlide;i++)step(o);
   assert.ok(o.playSlide);assert.ok(Math.abs(o.y-h)<1e-6);
   let prior=h+1e-5,active=0;
   for(let i=0;i<hz*8&&o.playSlide;i++){
     assert.ok(P.tick(o,1/hz));
     assert.ok(o.y<=prior+1e-6);prior=o.y;
     if(o.playSlide?.seat===1){
        active++;assert.ok(P.peer(o)?.seat===1)
     }
   }
   assert.ok(active>hz);assert.equal(o.playSlide,null);
   const end=at(s.end+.48);
   assert.ok(Math.hypot(end.x-o.x,end.z-o.z,o.y)<1e-6);
   assert.ok(o.ground);assert.equal(P.peer({...o,x:o.x+9,z:o.z+9}),null)
 }
});
test('actual chute geometry, deck and rails agree with each other, including the open space underneath',()=>{
 const {P,s,at,obAt,floorAt}=fixture(.73,2.78,10.96);
 assert.deepEqual(s.parts.map(o=>o.draw.length),[10,20,20]);
 for(const p of s.path){
   const v=(p.start+p.end)*.5,q=at(v),side=at(v,.77);
   // At the first join the player's .29m foot disc still overlaps the platform.
   assert.ok(Math.abs(floorAt(q.x,q.y,q.z)-q.y)<(p===s.path[0] ? .022:1e-6));
   assert.ok(!obAt(q.x,q.y,q.z,.30,1.1));
   const rail=obAt(side.x,side.y,side.z,.30,1.1,.39,null,(_x,_z,_r,f)=>s.parts.forEach(f));
   assert.equal(rail?.type,'guardrail');
   const piece=s.parts[0].draw[s.path.indexOf(p)];
   assert.ok(Math.abs(piece[1]+.056-q.y)<1e-6);
   assert.ok(Math.abs(Math.tan(piece.at(-1))-p.grade)<1e-6)
 }
 const a=at(1.22);
 for(const v of [-.64,.64]){
   const step=at(s.back+1.69,v);
   const side=obAt(step.x,s.rise*5,step.z,.295,1.76);
   assert.ok(side?.playStair)
 }
 assert.ok(!obAt(a.x,0,a.z,.3,1.72));
 assert.equal(floorAt(a.x,0,a.z),0);
 assert.equal(P.walk(a,a.x+.14*s.co,a.z-.14*s.si),undefined);
 for(const o of [{fly:true},{stool:{}},{ground:false},{swim:true},{y:0}]){
   assert.ok(!P.walk({...a,...o},a.x-.07*s.co,a.z+.07*s.si))
 }
});
test('a warp, a collapsed tower or a reset cancels a ride without pulling the player back',()=>{
 for(const how of ['warp','destroy','reset']){
   const {P,s,at,step}=fixture();
   const o=at(.85);
   assert.ok(step(o,.07));assert.ok(P.tick(o,.12));
   if(how==='warp')o.x+=14;
   if(how==='destroy')s.parts[1].dead=true;
   if(how==='reset')P.reset();
   const x=o.x;
   assert.ok(!P.tick(o,.015));assert.equal(o.playSlide,null);assert.equal(o.x,x)
 }
});
test('foot-only seat pose is cosmetic and survives the binary room protocol',()=>{
 const {P}=fixture(),svc=field({modules:{},players:new Map(),clock:()=>4000});
 const p={x:82,y:1.28,z:-67,hp:100,cash:188,ride:null,activity:null,data:{}};
 const rider=structuredClone(p);
 svc.stance(rider,P.marker);assert.deepEqual(rider,{...p,stance:8256});
 for(const change of [{hp:0},{y:-.8},{y:4.1},{y:NaN},{ride:{id:4}},{activity:'race'}]){
   const q={...p,...change};svc.stance(q,P.marker);assert.equal(q.stance,0)
 }
 const msg={t:'frame',at:1800000000001,n:81,list:Array.from({length:60},(_,i)=>[
   i,82,1.28,-67,1.3,100,0,0,i*5,i%2?P.marker:16,i+40])};
 const binary=motionCodec().packet(msg,2);
 assert.ok(binary?.length);assert.deepEqual(motionCodec().readPacket(binary),msg);
 svc.stance(rider,0);assert.equal(rider.stance,0)
});
test('a room or direct peer sits gradually over the real chute and stands again, never on nearby grass',()=>{
 const {P,at}=fixture();
 const session=source('online/session.js');
 const view=Function('ParkSlides',[
   source('core.js').split(/\r?\n/).slice(3,5).join('\n'),
   `const me={slot:0},p={slot:1,hp:100,warp:0,x:0,y:0,z:0,p:0,a:0,step:0,speed:0,frames:[]};
   const peers=new Map([[1,p]]),bySlot=new Map([[1,p]]),document={hidden:false};
   let now=0,offset=0,offsetReady=false,lastFrame=0,tracking='',gate='',inArena=false;
   const vehicle=null,connected=true,performance={now:()=>now};
   const JinjiangBoats={peerKind:()=>''};function phonePulse(){}`,
   session.slice(0,session.indexOf(' function drawOthers()')),
   'return {p,frames,peerData,tick(){now+=1000/60;smooth(1/60)},clock:()=>now}'
 ].join('\n'));
 for(const direct of [false,true]){
   const client=view(P),q=at(4.6);
   let seq=0;
   function emit(s,point=q){
     const {x,y,z}=point;
     if(direct)client.peerData(1,[1,++seq,x,y,z,1.57,0,s,0,0]);
     else client.frames({at:client.clock(),list:[[1,x,y,z,1.57,100,0,0,0,s,++seq]]})
   }
   // A direct peer can only extend a location first supplied by the room.
   client.frames({at:client.clock(),list:[[1,q.x,q.y,q.z,1.57,100,0,0,0,0,++seq]]});
   client.tick();emit(P.marker);client.tick();
   assert.ok(client.p.playSlide.seat>0&&client.p.playSlide.seat<.3);
   for(let k=0;k<21;k++)client.tick();
   assert.equal(client.p.playSlide.seat,1);
   assert.ok(client.p.playSlide.slope>.1);
   emit(0);client.tick();assert.ok(client.p.playSlide.seat>.6);
   for(let k=0;k<20;k++)client.tick();
   assert.equal(client.p.playSlide,null);
   if(direct){
     emit(P.marker,{...q,y:9});assert.equal(client.p.pose,0)
   }
   emit(P.marker,{...q,z:q.z+8});
   for(let k=0;k<65;k++)client.tick();
   assert.equal(client.p.playSlide,null)
 }
});
