// Actual WebView2 camera, CDRoads collision, tyre solver and race chassis.
// The fixture sets only the initial pose, daylight and speed.
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {mkdtempSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const rt=process.env.CWW_JOB_RUNTIME,base=join(rt,'road-contact');
mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,'drive-'));
function probe(){
 capturing=true;soundOn=false;
 let car=null;
 function boot(){
   leaveLook(false);resumeUnlocked();guard.touring=true;guard.learn=false;guard.nextIn=1800;
   paused=hudPause=mutedUI=false;setHour(13.2,true);BasinRain.choose(1);adjustBudget(3,'road contact',true);
   return {range:budget.carRange,active:CDRoads.active}
 }

 function drive(key){
   if(car){car.dead=true;vehicle=null}
   const road=CDRoads.segments.find(s=>s.netIndex===key);if(!road)throw Error('missing road '+key);
   const m=road.len*.43,w=road.half-.23,cosine=road.co,sine=road.si;
   const x=road.a[0]+road.co*m-road.si*w+1.53*road.si,z=road.a[1]+road.si*m+road.co*w-1.53*road.co;
   const y=road.y+road.dy*m/road.len,a=atan2(road.co,-road.si)+.121;
   Object.assign(player,{x,y,z,a,p:-.11,swim:false,ground:true,fly:false,vx:0,vy:0,vz:0});
   for(let i=0;i<70;i++){CDRoads.update(x,z,y+1.6);if(!CDRoads.stats().queued)break}
   CDPlaces.update(x,z,y+1.6);
   const c=car=addCar(x,z,a,0x57e0c5,22,false,false);
   c.y=y;c.sp=54;enterRoadVehicle(c,true,true,false);
   const hull=c.hull;let maxYaw=0,peak=0,first=-1,slide=0,maxInset=-100;
   syncUI();display(.016);
   for(let i=0;i<24;i++){
      stepGame(1/60,false);
      peak=max(peak,c.railRub||0);
      maxYaw=max(maxYaw,abs(c.dynamics?.yaw||0));
      if(c.railRub>0&&first===-1)first=i;
      const offset=(c.z-road.a[1])*cosine-(c.x-road.a[0])*sine;
      maxInset=max(maxInset,offset-road.half);
      slide=(c.x-x)*cosine+(c.z-z)*sine
   }
   display(.016);
   return {key,road:road.r.name,slide,first,peak,maxYaw,maxInset,y:c.y,grade:abs(c.y-y),
      damage:hull-c.hull,speed:hypot(c.sp,c.slip)*3.6,gl:renderer.getContext().getError()}
 }
 return {boot,drive}
}
const html=unpack(build()).replace(/\n\}\)\(\);<\/script>/,m=>'\nwindow.roadProbe=('+probe.toString()+')();'+m);
const file=join(dir,'game.html'),steps=join(dir,'steps.txt'),sequence=['roadProbe.boot()'];

for(const [name,key] of [['ring',105414],['tunnel',106743],['express',125000],['hongxing',107164]])
 sequence.push('roadProbe.drive('+key+')',':wait 80',':grab '+join(dir,name+'.png'));
writeFileSync(file,pack(html));writeFileSync(steps,sequence.join('\n')+'\n');console.log(dir);
const result=spawnSync(process.env.SHRJY_ROAD_HOST||join(rt,'host','previewHost.exe'),[file,steps,'1320','750',join(dir,'profile')],
 {encoding:'utf8',windowsHide:true,cwd:dir,timeout:200000,maxBuffer:15000000});
writeFileSync(join(dir,'run.log'),result.stdout+'\n'+result.stderr);
const [init,...rows]=result.stdout.trim().split(/\r?\n/).filter(l=>l.startsWith('{')).map(l=>JSON.parse(l));
writeFileSync(join(dir,'result.json'),JSON.stringify(rows,null,2));
assert.equal(result.status,0,result.stderr.slice(-200));assert.match(result.stdout,/Check \[\[\],0\]/);

assert.ok(init.active);assert.equal(rows.length,4);
for(const q of rows){
 console.log(q.road,q.slide.toFixed(2)+' m',q.speed.toFixed(1)+' km/h',q.gl,q.maxYaw.toFixed(2));
 assert(q.gl===0&&q.slide>14&&q.speed>110&&q.first>=0&&q.maxYaw>.05&&q.maxInset<-.66&&q.grade<.35,JSON.stringify(q))
}
console.log('PASS: two elevated roads and two tunnels, live vehicle contacts');
