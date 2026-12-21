// Geometry and lifecycle of a driver hand-off without a GPU or a timer.
// Real Three transforms, two-link limbs, seat and Roadside logic. A flat
// service bay and a recording renderer replace the variable street traffic.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const prelude=read('vendor/three.min.js')+'\n'+read('src/core.js').split('const StreetStart=')[0];
const source=['src/takeover.js','src/online/motor-rescue.js','src/online/motor-valet-scene.js'].map(read).join('\n');

function fixtures(){
 const log=[],pavement=[],obstacles={side:0};
 let t=0;
 const finite=list=>assert.ok(list.every(Number.isFinite),'bad transform '+list);
 const marker=m=>finite(m.elements);
 const arm=(style,m,side,...joints)=>{marker(m);for(const p of joints)p.elements?marker(p):finite(p.toArray())};
 const art={torso:(style,m)=>{marker(m);log.push(['body',m.elements[12],m.elements[14]])},
   head:(style,m)=>marker(m),arm,leg:arm};
 const car={style:2,x:0,y:0,z:0,a:0,sp:0,door:0,def:{w:2.06,d:4.34,h:1.53}};
 const id='visual-2',driver={styleId:19,paidCab:true},person={started:true};
 const booked={c:car,data:car};
 const online={active:true,arena:false,solo:false,connected:true,me:person};
 const environment={
   AbortController,ready:true,Online:online,performance:{now:()=>t},motorTime:()=>t,
   race:false,guard:{},viewer:null,director:null,gate:'',paused:false,hudPause:false,modeCam:0,
   actor:()=>car,aiming:false,lookFree:0,followSpace:(pos,d,r)=>r+2,vehicle:car,
   busy:()=>false,rideInfo:{id,seat:0},fleet:new Map([[id,booked]]),
   poseOf:({x,y,z,a})=>({x,y,z,a}),blip:(a,b)=>Math.hypot(b.x-a.x,b.z-a.z),
   cabDriver:()=>driver,drivingProfiles:{2:car.def},
   VehicleAssist:{serviceBay:(bike,r,x,z,a,y)=>{
     pavement.push([x,z]);
     return obstacles.side===2||obstacles.side&&x*obstacles.side>0?null:{x,y,z,a,pitch:0,roll:0}
   }},
   obAt:()=>false,GaragePlus:{doorway:()=>({sx:-.46,sy:.92,sz:-.07})},
   buildCar:(x,z,a,color,style)=>({x,z,a,color,style,def:{w:.818,h:1.478,d:1.953,r:.266}}),
   People:{of:o=>o,art},BModel:{frame:(m,x,y,z,p)=>{finite([x,y,z,p]);return m}},
   sim:10,wheel:{},model:(m,x,y,z,w,h,d)=>{marker(m);finite([x,y,z,w,h,d]);log.push(['case'])},
   carMesh:o=>{
     assert.notEqual(o,car);assert.equal(o.style,16);assert.equal(o.motorId,undefined);
     finite([o.x,o.y,o.z,o.a,o.pitch,o.roll,o.sp,o.tyrePhase,o.valetScale,o.valetFold]);
     log.push([o.motorPeople[0]?'rider':'scooter',o.x,o.z,o.a,o.sp])
   }
 };
 const {Roadside,ValetScene,camera}=runInNewContext(prelude+
    '\nconst camera=new T.PerspectiveCamera(65,1.67,.1,220),localFrame=M();\n'+source+
    '\n({Roadside,ValetScene,camera})',environment);
 function view(){
   camera.position.set(car.x,car.y+3.8,car.z+6);camera.rotation.set(0,0,0)
 }
 function draw(at){
   t=at;log.length=0;view();
   Roadside.tick();Roadside.handoff(car);Roadside.draw();
   finite(camera.quaternion.toArray());finite(camera.position.toArray());
   return log.map(row=>row[0])
 }
 view();
 return {id,driver,car,camera,online,obstacles,pavement,draw,R:Roadside,V:ValetScene,log,environment}
}

test('Scooter starts five metres away, stops and leaves in its forward direction',()=>{
 const {V,car,log,obstacles}=fixtures();
 const lane=(r,leaving)=>{
   const loop=V.plan(r,car.style,leaving);
   let q;do{q=loop.next()}while(!q.done);
   return q.value
 };
 const r={x:0,y:0,z:0,at:0,take:3800,id:'test',a:0};
 for(let i=0;i<16;i++)for(const leaving of [false,true]){
   r.a=i*Math.PI/8;
   const l=lane(r,leaving);
   assert.equal(l.sign,-1);
   const s={lane:l,r};let prior;
   for(let k=0;k<=100;k++){
     log.length=0;
     V.draw(s,r.take*k/100);
     const u=leaving?1-k/100:k/100;
     const a=log.map(q=>q[0]);
     const n=a.filter(x=>x==='rider'||x==='body').length;
     assert.ok(n<=1,'driver drawn twice');
     if(u>.012&&u<.99)assert.equal(n,1,'driver missing');
     if(u>.781&&u<.88)assert.ok(a.includes('case'));
     if(u<.45){
       const b=l.truck;
       if(k===(leaving?100:0))assert.ok(Math.abs(Math.hypot(b.x,b.z)-(leaving?12:5))<1e-6);
       if(prior)assert.ok((b.x-prior[0])*Math.sin(b.a)-(b.z-prior[1])*Math.cos(b.a)>=-1e-6);
       prior=[b.x,b.z]
     }
   }
 }
 r.a=0;obstacles.side=-1;assert.equal(lane(r,false).sign,1);
 obstacles.side=2;assert.equal(lane(r,false),null)
});

test('Only a watched first-person handoff moves the notification stack',()=>{
 for(const mode of [0,1])for(const action of ['cancel','look','reset','expire']){
   const {id,R,draw,environment}=fixtures(),events=[];
   environment.modeCam=mode;
   environment.document={};
   environment.GameTips={feed:()=>({classList:{toggle:(name,v)=>{assert.equal(name,'valetView');events.push(v)}}})};
   const data={id,style:2,valet:{x:0,y:0,z:0,a:0,at:0,take:3800}};
   R.observe(data);
   draw(100);draw(700);draw(900);
   assert.deepEqual(events,mode?[true]:[]);
   if(action==='reset')R.reset();
   if(action==='expire')draw(4000);
   if(action==='cancel')R.observe({...data,valet:null});
   if(action==='look'){environment.lookFree=1;draw(1530)}
   assert.deepEqual(events,mode?[true,false]:[])
 }
});

test('Cancelling the pickup releases the door and manual look always wins',()=>{
 const {id,R,car,draw,environment,camera}=fixtures();
 const data={id,style:2,valet:{x:0,y:0,z:0,a:0,at:0,take:3800}};
 R.observe(data);
 assert.ok(draw(100).includes('rider'));
 draw(800);assert.ok(Math.abs(camera.quaternion.y)>.1);
 environment.lookFree=1;draw(850);assert.equal(camera.quaternion.y,0);
 environment.lookFree=0;draw(1600);assert.equal(camera.quaternion.y,0);
 assert.ok(draw(3280).includes('body'));assert.ok(car.door>1);
 R.observe({...data,valet:null});assert.equal(car.door,0);
 assert.equal(draw(3370).length,0);
 R.reset();assert.equal(draw(3500).length,0)
});

test('A skip can return the seat before the actual chassis reaches the destination',()=>{
 const {V,R,car,driver,pavement,draw,online,environment}=fixtures();
 Object.assign(car,{x:-734.96,y:10.137,z:-6122.9,a:-.02,sp:1.368});
 V.depart(car,{driver});
 Object.assign(car,{x:348.14,y:0,z:-12904.95,a:-1.081});
 draw(186);car.sp=.5;
 assert.ok(draw(699).includes('body'));
 assert.ok(pavement.length>2&&pavement.every(([x,z])=>Math.hypot(car.x-x,car.z-z)<13));
 car.sp=0;assert.ok(draw(2640).includes('rider'));
 assert.equal(draw(4000).length,0);
 assert.equal(environment.rideInfo.seat,0);
 for(const reason of ['moving','disconnect','exit','reset']){
   V.depart(car,{driver});
   draw(4100);assert.ok(draw(4680).includes('body'));
   if(reason==='moving')car.sp=2.8;
   if(reason==='disconnect')online.connected=false;
   if(reason==='exit')environment.vehicle=null;
   if(reason==='reset')R.reset();
   assert.equal(draw(4750).length,0);
   assert.equal(car.door,0);
   car.sp=0;online.connected=true;environment.vehicle=car;
   assert.equal(draw(4790).length,0)
 }
});
