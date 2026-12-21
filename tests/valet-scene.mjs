// node tests/valet-scene.mjs <previewHost.exe> [style=2] [cab]
// Freeze the real offline renderer between samples. Booking and charging
// are covered separately by the ordinary solo / real network journey tests.
import assert from 'node:assert/strict';
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import sites from '../hosting/online/motor-stops.mjs';
import {approach} from '../hosting/online/workshop-bays.mjs';

function exercise(){
 let origin,c,data,enter,leave,error='',checks=0;
 const ok=(q,m)=>{if(!q)throw Error(m);checks++};
 const keep=()=>[vehicle===c,Online.solo.cash,c.motorEnergy,c.hull,rideInfo?.id,rideInfo?.seat,
   cars.filter(b=>b===c).length,c.x,c.y,c.z,c.a].join();
 function setup(start,style,inside){
   leaveLook(false);resumeUnlocked();soundOn=false;
   guard.touring=true;guard.learn=false;guard.nextIn=1800;guard.teaChips=8500;
   paused=hudPause=mutedUI=false;setHour(13.25,true);BasinRain.choose(1);
   const x=start.x-sin(start.a)*49,z=start.z+cos(start.a)*49;
   Object.assign(player,{x:x-cos(start.a)*1.8,z:z-sin(start.a)*1.8,y:start.y+.037,
     a:start.a,p:-.152,ground:true,swim:false,fly:false,vx:0,vz:0,vy:0});
   c=addCar(x,z,start.a,0xd35532,style,false,false);
   c.y=start.y;c.motorEnergy=83;c.hull=c.hullMax*.95;
   followBack=true;restorePerspective();syncUI();closestActors();
   enterRoadVehicle(c,false,true,false);c.door=0;
   Online.tick(.017);MotorNet.tick(.017);
   capturing=true;modeCam=inside?1:0;lookFree=0;driveCam=c.a;GameTips.reset();
   data=mine().data;origin=keep();
   ok(Online.solo&&!Online.active&&rideInfo.seat===0,'driver not seated');
   plan();return frame(0)
 }
 function plan(){
   const at=motorTime();
   data.valet={...poseOf(c),name:'路边',fee:10,take:at+3800,at,site:null};
   Roadside.observe(data);
   for(let i=0;i<12&&!Roadside.unit(data.id);i++)Roadside.tick();
   enter=Roadside.inspect(data.id);
   ok(Roadside.unit(data.id)==='bike'&&enter?.lane,'no approach '+data.id);
   ok(!leave,'old departure visible')
 }
 function go(dt){
   while(dt>.00001){const step=min(dt,.1);dt-=step;
     sim+=step;MotorNet.tick(step);Roadside.tick()}
 }
 function paint(){
   display(.017);
   ok(!renderer.getContext().getError(),'GL error');
   const a=camera.position;
   ok([a.x,a.y,a.z,c.door,camera.fov,...camera.quaternion.toArray()].every(Number.isFinite),'non-finite view or door');
   ok(!obAt(a.x,a.y-.06,a.z,.088,.12,0),'lens in wall '+[a.x,a.y,a.z]);
   for(const batch of [dyn,wheel,frag]){
     const m=batch.mesh;
     ok(m.instanceMatrix.array.subarray(0,m.count*16).every(Number.isFinite),'invalid draw transform')
   }
 }
 function frame(k){
   const s=leave||enter,r=s.r,t=motorTime(),u=leave?1-k:k;
   go((mix(r.at,r.take,k)-t)*.001);paint();paint();
   ok(s.free,'lane blocked at '+k);
   const b=s.lane.truck;
   ok(!cars.includes(b)&&!b.motorId,'claimable extra car');
   ok((u<.45)===!!b.motorPeople?.[0],'driver duplicated or missing '+k);
   ok(keep()===origin,'render changed a real car, seat or balance');
   const d=blip(b,c);
   if(!leave&&!k)ok(d>3.5&&d<5.2,'incorrect approach distance '+d);
   if(u>.8&&u<.965&&!s.lane.door.bike&&s.lane.sign===s.lane.door.side)
     ok(c.door>.11,'door did not open');
   return [leave?'out':'in',k,d,b.sp,b.valetScale,b.valetFold,c.door,!!s.manual,!!b.motorPeople[0]]
 }
 function cancel(){
   data.valet=null;Roadside.observe(data);paint();
   ok(!Roadside.unit(data.id)&&c.door===0&&!ValetScene.inspect(),'cancel leaked');
   ok(keep()===origin,'cancel changed the real seat');
   lookFree=1;plan();const v=frame(.23);ok(enter.manual,'manual look overridden');
   data.valet=null;Roadside.observe(data);lookFree=0;
   return ['cancel',checks,v]
 }
 function beginExit(){
   // A skip can return the wheel at the old position before the first
   // render at the new stop. Keep the exact same vehicle across the jump.
   const prior={x:c.x,y:c.y,z:c.z,a:c.a};
   Object.assign(c,{x:-734.96,y:10.137,z:-6122.9,a:-.02});
   ValetScene.depart(c,{driver:cabDriver(data.id)});
   Object.assign(c,prior);
   leave=ValetScene.inspect();
   for(let i=0;i<12&&!leave?.lane;i++)paint();
   ok(leave?.lane,'drop-off not drawn');
   return frame(.064)
 }
 function finish(){
   go(1);paint();
   ok(!ValetScene.inspect(),'departed scooter was retained');
   ok(keep()===origin,'drop-off changed the real seat');
   beginExit();c.sp=3;go(.1);paint();
   ok(!ValetScene.inspect()&&!c.door,'moving after arrival kept control');
   c.sp=0;beginExit();Roadside.reset();paint();
   ok(!ValetScene.inspect()&&!c.door,'reset leaked an actor');
   ok(keep()===origin,'reset changed real seat');
   return ['VALET OK',checks]
 }
 const api={setup,frame,cancel,beginExit,finish};
 return Object.fromEntries(Object.entries(api).map(([k,fn])=>[k,(...a)=>{
   if(error)return 'earlier failure';
   try{return fn(...a)}catch(e){return error='ERROR '+k+' '+e.stack}
 }]))
}
const [host,style='2',mode='follow']=process.argv.slice(2);
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'hotpot');
mkdirSync(root,{recursive:true});const dir=mkdtempSync(join(root,'valet-'));
let raw=unpack(build());
for(const [mark,replacement] of [
 ['return {plan,draw,driveOff,depart,release,handoff,reset}','return {inspect:()=>outgoing,plan,draw,driveOff,depart,release,handoff,reset}'],
 ['return {init,observe,call,phone,action,refresh,tick,draw,handoff,reset,unit:', 'return {inspect:id=>nearby.get(id),init,observe,call,phone,action,refresh,tick,draw,handoff,reset,unit:'],
 ['return {orbDescribe,orbBody,','window.driverQA=('+exercise.toString()+')();\n return {orbDescribe,orbBody,']
]){
 assert.equal(raw.split(mark).length,2,mark);
 raw=raw.replace(mark,()=>replacement)
}
writeFileSync(join(dir,'game.html'),pack(raw));
const start=JSON.stringify(approach(sites[17]));
const steps=[];
const photo=(name,act)=>steps.push('driverQA.'+act,':wait 72',':grab '+name+'.png');
photo('01-origin','setup('+start+','+Number(style)+','+(mode==='cab')+')');
for(const [name,k] of [['02-ride',.29],['03-park',.44],['04-dismount',.543],['05-fold',.716],['06-door',.827],['07-board',.91]])photo(name,'frame('+k+')');
photo('08-cancel','cancel()');photo('09-drop','beginExit()');
for(const [name,k] of [['10-unfold',.292],['11-seat',.51],['12-ride',.768],['13-vanish',.962]])photo(name,'frame('+k+')');
photo('14-back','finish()');
writeFileSync(join(dir,'steps.txt'),steps.join('\n')+'\n');
console.log('VALET',dir);
const r=spawnSync(resolve(host),['game.html','steps.txt','1056','620','profile'],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:110000});
writeFileSync(join(dir,'log.txt'),r.stdout+'\n'+r.stderr);
console.log(r.stdout.slice(0,1860),r.stderr.slice(0,130));
assert.ifError(r.error);assert.equal(r.status,0);
assert.ok(r.stdout.includes('VALET OK')&&r.stdout.includes('Check [[],0]')&&!r.stdout.includes('ERROR'));
