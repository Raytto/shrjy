// Run the real player controller, foot contacts and room position handler
// on a flat, empty street. No renderer, external sockets or saved accounts.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {EventEmitter} from 'node:events';
import {room} from '../hosting/online/room.mjs';

const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const code=read('core').match(/const \{sin,[\s\S]*?(?=let seed=)/)[0]+
 read('footwork')+read('motion').split('function closestActors(')[0]+
 '\ninitPlayer();({player,pressed,pad,controlHero,footPace,Footwork})';
const noop=()=>{},no=()=>false;
const near=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b);
function street(active=false){
 const walls=[],env={
   player:null,courtStart:{x:4,z:4,a:0},vehicle:null,padActive:false,touchUI:false,guard:null,
   Controller:{drive:{}},Online:{active},MotorNet:{curb:{tick:noop}},Takeover:{tick:no},
   V:noop,M:noop,restorePerspective:noop,hudPause:false,lookFree:0,punchTime:0,waveTime:0,
   west:-1000,east:1000,coast:1000,cars:[],sim:0,Interior:{prime:noop},ParkRelief:{near:no},
   CDTerrain:{left:-1000,right:1000,top:-1000,bottom:1000},D4Access:{inside:no},
   CDRoads:{inTube:no,blocked:no,support:()=>0,lotFloor:()=>-10},RubbleNet:{any:false},
   currentAt:()=>({h:0,vx:0,vz:0}),overWater:no,region:(x,z,r,f)=>walls.forEach(f),
   Subway:{walk:noop,active:no},sfx:noop
 };
 const api=runInNewContext(code,env);
 api.player.y=0;
 function step(frames=1,hz=60){
   for(let i=0;i<frames;i++){env.sim+=1/hz;api.controlHero(1/hz)}
 }
 return {...api,env,walls,step}
}
const delta=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
test('solo and street: 50% more running distance on keys, thumbstick and controller, no diagonal boost',()=>{
 for(const active of [false,true]){
   for(const [kind,speed] of [['walk',1.8],['left',8.52],['right',8.52],['diagonal',8.52],
       ['touch',8.52],['half touch',4.26],['pad walk',1.8],['pad run',8.52]]){
     const {player:p,env,pressed,pad,step}=street(active);
     if(kind.startsWith('pad')){
       env.padActive=true;env.Controller.drive={x:0,y:1,sprint:kind==='pad run'}
     }else if(kind.endsWith('touch')){
       env.touchUI=true;pad.y=kind==='touch'?-1:-.5
     }else{
       pressed.add('KeyW');
       if(kind!=='walk')pressed.add(kind==='right'?'ShiftRight':'ShiftLeft');
       if(kind==='diagonal')pressed.add('KeyD')
     }
     step(90);const from={...p};step(300);
     near(delta(p,from),speed*5);near(p.speed,speed);
     assert.equal(p.walking,speed===1.8);
     if(kind==='walk'||kind==='left')console.log(active?'street':'solo',kind,'5 s cruise (m)',delta(p,from));
     if(kind==='left'){
       pressed.delete('ShiftLeft');step(90);near(p.speed,1.8)
     }
   }
 }
});
test('strides cover the actual ground, planted shoes stay anchored and a thin wall stops the fastest runner',()=>{
 for(const hz of [60,90,120,144]){
   const {env,step,player:p,pressed,walls,Footwork}=street();
   pressed.add('KeyW');pressed.add('ShiftLeft');
   const start=p.z;let old=[],phase=0,contacts=0;
   for(let i=0;i<hz*5;i++){
     const before=p.z;step(1,hz);
     const d=before-p.z;phase+=d/Footwork.stride(d*hz);
     p.gait.feet.forEach((f,k)=>{
       if(f.planted&&old[k]?.planted){near(delta(f,old[k]),0);contacts++}
     });
     old=p.gait.feet.map(f=>({...f}))
   }
   near(p.step/Math.PI,phase);assert.ok(contacts>20);
   console.log('run from rest',hz,'Hz',start-p.z,'m',p.gait.strikes,'strikes');
   env.guard={haste:.36,espresso:1};
   const wall={x:p.x,y:1,z:p.z-20,w:8,d:.012,h:2,solid:true,type:'wall'};
   walls.push(wall);step(hz,hz);near(p.speed,8.52*1.64,.001);
   step(hz,hz);assert.ok(p.z>=wall.z+.319);assert.equal(p.speed,0);
   const phaseAtWall=p.step;step(hz,hz);assert.equal(p.step,phaseAtWall)
 }
});
test('an uphill or downhill sprint keeps both the floor contact and the distance-based animation',()=>{
 for(const grade of [-.4,.4]){
   const {env,player:p,pressed,step,Footwork}=street();
   env.CDRoads.support=(x,z)=>10+grade*(4-z);
   p.y=10;pressed.add('ShiftRight');pressed.add('KeyW');
   let phase=0;
   for(let i=0;i<120;i++){
     const {y,z}=p;step();
     assert.ok(p.ground&&p.gait?.slope);near(p.y,env.CDRoads.support(p.x,p.z));
     const distance=Math.hypot(p.y-y,p.z-z);
     phase+=distance/Footwork.stride(distance*60)
   }
   near(p.speed,8.52);near(p.step/Math.PI,phase)
 }
});
test('vehicles, mounts, seated passengers and NPC stride do not inherit the player sprint',()=>{
 const {env,player:p,pressed,step,Footwork}=street();
 pressed.add('ShiftLeft');pressed.add('KeyW');
 for(const ride of [{style:1},{style:15},{rig:true,wyrm:true},{bumperRide:true},{motorSeat:2}]){
   env.vehicle=ride;step(60);
   assert.equal(p.z,4);assert.equal(p.step,0);assert.equal(p.speed,0)
 }
 env.vehicle=null;step(90);near(p.speed,8.52);
 const n={x:0,y:0,z:0,a:0,step:0};
 for(let i=0;i<60;i++){n.z+=.02;Footwork.advance(n,0,n.z-.02,1/60)}
 near(n.gait.speed,1.2);near(n.step/Math.PI,1.2/Footwork.stride(1.2))
});
test('the visible street runner matches local cadence without accelerating swim, seat or activity poses',()=>{
 const {Footwork}=street();
 const session=read('online/session');
 const code=session.slice(session.indexOf(' function smooth('),session.indexOf(' function streetLook('));
 for(const [speed,extras] of [[8.52,{}],[1.8,{}],[8.52,{pose:4096}],[8.52,{ride:{}}],[8.52,{activity:'race'}]]){
   const p={x:0,z:0,y:0,a:0,frames:[],speed:0,step:0,pose:0,...extras};
   let t=0;
   const smooth=runInNewContext(read('core').match(/const \{sin,[\s\S]*?(?=let seed=)/)[0]+code+'\nsmooth',{
     netNow:()=>t,delay:0,peers:new Map([[1,p]]),angle:()=>0,priorWarp:null,railSeat:no
   });
   const frame=t=>({t,x:t*speed/1000,y:0,z:0,a:0});
   let from;
   for(let i=0;i<=360;i++){
     t=i*1000/60;
     if(i%6===0)p.frames=[frame(t),frame(t+100)];
     smooth(1/60);if(i===60)from=p.step
   }
   const expected=speed===1.8?speed*2.94:extras.pose||extras.ride||extras.activity?13:Math.PI*speed/Footwork.stride(speed);
   near((p.step-from)/5,expected,.01)
 }
});
test('the room accepts client walking and running traces on both position cadences and rejects a jump',()=>{
 for(const city of [0,1]){
   let now=1800000000000,n=0;
   const {player:p,pressed,step}=street(true),events=[];
   const r=room({enter:()=>({id:'runner',name:'Runner',avatar:0,cash:0,data:{},pos:{x:p.x,y:0,z:p.z,a:0}}),
     history:()=>[],flush:noop,close:noop},{},{clock:()=>now});
   const tab=Object.assign(new EventEmitter(),{readyState:1,bufferedAmount:0,
     send:s=>events.push(JSON.parse(s)),close(){this.readyState=3;this.emit('close')},terminate(){this.close()}});
   const send=m=>tab.emit('message',Buffer.from(JSON.stringify(m)),false);
   const pos=()=>send({t:'pos',x:p.x,y:p.y,z:p.z,a:p.a,n:++n,shift:0});
   try{
     r.socket(tab);send({t:'join',ticket:'runner',ver:1,zones:1,city});
     assert.equal(tab.player.meshCity,!!city);
     pressed.add('KeyW');
     for(const running of [false,true]){
       if(running)pressed.add('ShiftRight');
       const frames=city?300:3;
       for(let i=0;i<600;i+=frames){
         step(frames);now+=frames*1000/60;pos();
         near(tab.player.z,p.z)
       }
     }
     assert.ok(!events.some(m=>m.correct));
     const last=tab.player.z;
     p.z-=300;pos();
     assert.equal(tab.player.z,last);assert.ok(events.some(m=>m.t==='warp'&&m.correct))
   }finally{r.close()}
 }
});
