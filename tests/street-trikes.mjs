// Local WebView2 survey of the live CDRoads map, street ranks and vendor API.
// Only the walker, daylight and the supplying vendor are fixtures.
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {mkdtempSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const rt=process.env.CWW_JOB_RUNTIME,base=join(rt,'street-trikes');
mkdirSync(base,{recursive:true});
const dir=mkdtempSync(join(base,'drive-'));
function probe(){
 capturing=true;soundOn=false;
 let van=null;
 function boot(){
   leaveLook(false);resumeUnlocked();guard.touring=true;guard.learn=false;guard.nextIn=1800;
   paused=hudPause=mutedUI=false;setHour(13.2,true);BasinRain.choose(1);adjustBudget(3,'trikes',true);
   return {range:budget.carRange,active:CDRoads.active}
 }
 function place(x,z,a=0){
   Object.assign(player,{x,z,a,y:.015,p:-.128,swim:false,ground:true,fly:false,vx:0,vy:0,vz:0});
   for(let i=0;i<70;i++){CDRoads.update(x,z,2);if(!CDRoads.stats().queued)break}
   CDPlaces.update(x,z,2)
 }
 function see(c,behind=false){
   if(c){
     for(const side of [-1,1])for(const dx of [3.2,4.5,2.3]){
       const x=c.x+side*dx*cos(c.a)+(behind?-2.71:3.25)*sin(c.a);
       const z=c.z+side*dx*sin(c.a)-(behind?-2.71:3.25)*cos(c.a);
       if(!obAt(x,0,z,.38,1.83,.16)&&!overWater(x,z)){place(x,z,atan2(c.x-x,z-c.z));break}
     }
   }
   syncUI();display(.016);return renderer.getContext().getError()
 }
 function run(n=80){for(let i=0;i<n;i++)stepGame(1/60,false)}
 function rank(i){
   const p=StreetTrikes.stands[i];place(p.x-14,p.z-12);run(76);
   const q=cars.filter(c=>!c.dead&&c.trikeID?.startsWith('ctq.'+i+'.'));
   const service=cars.filter(c=>!c.dead&&c.trikeRoute?.kind===3);
   const focus=q.find(c=>c.style===37);
   const gl=see(focus);
   return {i,gl,name:p.title,rank:q.map(c=>[c.style,c.x,c.z,c.a,c.driver?.seated,!obAt(c.x,c.y,c.z,.59,1.6,.21)]),service:service.map(c=>[c.style,c.x,c.z,c.sp])}
 }
 function lane(){
   place(avenueX(613)+24.5,613);run(96);
   const car=cars.find(c=>c.style===37&&c.trikeRoute?.kind===3&&c.trikeRoute.z===0&&abs(c.z-613)<136&&!c.dead);
   if(!car)return {lane:false};
   const z=car.z;run(50);const gl=see(car);
   return {lane:true,gl,delta:abs(car.z-z),x:car.x,z:car.z,off:abs(car.x-avenueX(car.z)),style:car.style,driver:!!car.driver?.seated}
 }
 function load(){
   const supplier={name:'杨师傅',styleId:867,folk:'uncle',vendor:true,palette:0x397965};
   for(const z of [370,297,464,-372,140]){
     place(avenueX(z)+35,z);run(34);
     for(const dx of [27.91,24.42,-27.91,-24.42]){
       const a=dx>0?0:PI;
       for(const k of [0,-5,5,9,-9]){
         van=StreetTrikes.vendor({id:900167,x:avenueX(z+k)+dx,z:z+k,a,driver:supplier,cargo:3});
         if(van)break
       }
       if(van)break
     }
     if(van)break
   }
   if(!van)return {loaded:false};
   van.cargoLevel=.45;see(van,true);van.cargoLevel=1;
   const ok=StreetTrikes.depart(van,supplier),z=van.z;run(83);
   return {loaded:ok,x:van.x,z:van.z,delta:abs(van.z-z),actor:van.driver?.name,gl:see(van,true),cargo:van.cargo}
 }
 function take(){
   if(!van)return {taken:false};
   place(van.x-cos(van.a)*1.67,van.z-sin(van.a)*1.67,van.a+HPI);
   const d=van.driver;board(van);const started=Takeover.active();run(231);
   return {taken:vehicle===van,started,gl:see(null),driverEjected:d&&!d.seated,cargo:van.cargo}
 }
 return {boot,rank,lane,load,take}
}
const html=unpack(build()).replace(/\n\}\)\(\);<\/script>/,m=>'\nwindow.triProbe=('+probe.toString()+')();'+m);
const file=join(dir,'game.html'),steps=join(dir,'steps.txt'),sequence=['triProbe.boot()'];
for(const [name,cmd] of [['yuanda','rank(0)'],['yuandaB','rank(1)'],['skp','rank(2)'],['park','rank(3)'],['sanli','rank(4)'],['heyue','rank(5)'],['joy','rank(6)'],['huayang','rank(7)'],['side-lane','lane()'],['cargo','load()'],['take','take()']])
 sequence.push('triProbe.'+cmd,':wait 110',':grab '+join(dir,name+'.png'));
writeFileSync(file,pack(html));writeFileSync(steps,sequence.join('\n')+'\n');console.log(dir);
const result=spawnSync(process.env.SHRJY_ROAD_HOST||join(rt,'host','previewHost.exe'),[file,steps,'1320','750',join(dir,'profile')],
 {encoding:'utf8',windowsHide:true,cwd:dir,timeout:200000,maxBuffer:15000000});
writeFileSync(join(dir,'run.log'),result.stdout+'\n'+result.stderr);
const [init,...rows]=result.stdout.trim().split(/\r?\n/).filter(l=>l.startsWith('{')).map(l=>JSON.parse(l));
writeFileSync(join(dir,'result.json'),JSON.stringify(rows,null,2));
assert.equal(result.status,0,result.stderr.slice(-200));assert.match(result.stdout,/Check \[\[\],0\]/);
assert.ok(init.active);assert.equal(rows.length,11);
const ranks=rows.slice(0,8),[lane,load,take]=rows.slice(8);
for(const q of ranks)console.log(q.name,q.rank.map(s=>s[0]).join('/'));
console.log({lane,load,take});
assert(rows.every(q=>q.gl===0));
assert(ranks.slice(4).some(q=>q.rank.filter(s=>s[0]===37&&s[4]&&s[5]).length>=2));
assert(ranks.slice(0,4).some(q=>q.rank.filter(s=>s[0]===37&&s[4]&&s[5]).length>=2));
assert(lane.lane&&lane.driver&&lane.delta>.5&&lane.off>23&&lane.off<30.3);
assert(load.loaded&&load.cargo===3&&load.actor==='杨师傅'&&load.delta>.5);
assert(take.taken&&take.started&&take.driverEjected&&take.cargo===3);
console.log('PASS: trike ranks, service traffic, vendor, takeover')
