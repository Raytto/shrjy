// Pass a project previewHost.exe and (optionally) "fleet". Captures a
// controlled street comparison without opening a socket or a real account.
import {build,pack,unpack} from '../build.mjs';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {partsFor} from '../hosting/online/motor-tuning.mjs';
import assert from 'node:assert/strict';
function lab(){
 capturing=true;soundOn=false;
 let cursor=null,car;
 const normal=viewCamera;
 const lock=a=>{cursor=a;document.dispatchEvent(new Event('pointerlockchange'))};
 Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>cursor});
 document.exitPointerLock=()=>lock(null);canvas.requestPointerLock=()=>lock(canvas);
 window.garageLook=(id,tag,mods,view)=>{
   if(!car){
     beginGame(false,0,true);closeSheet(false);leaveLook(false);
     guard.touring=true;guard.nextIn=null;guard.learn=false;
     modeCam=0;mouseMode=false;touchUI=true;mutedUI=true;
     BasinRain.choose(1);setHour(13,true);syncUI();adjustBudget(3,'custom wheel test',true);
   }
   if(car?.style!==id){
     if(car)cars.splice(cars.indexOf(car),1);
     const z=155,x=RoadReal.avenueX(z)+7.935;
     car=addCar(x,z,0,id===2?0xbc1e24:0x305977,id,false,false);
     Object.assign(player,{x,y:car.y,z,a:0,p:-.14,ground:true,swim:false,fly:false,vx:0,vy:0,vz:0});
     driveCam=0;lookFree=0;Tyres.reset(car);
     for(let i=0;i<80;i++){CDRoads.update(x,z,car.y);if(!CDRoads.stats().queued)break}
   }
   const c=vehicle=car;
   const was=moving.length;
   Tyres.mount(c,mods);c.door=view==='open'?1.27:0;
   const axle=-c.def.axle*.5,h=c.def.h;
   const r=c.def.r,d=c.def.d/4.57;
   const angles={
     front:[-4.4*d,2.97*d,-5.26*d,0,h*.512,0,34],
     rear:[-4.02*d,2.14*d,5.78*d,0,h*.55,.18,32],
     wheel:[-2.76,.61,axle-.91,-c.def.track*.5,r+.025,axle,30],
     open:[-4.76,2.72,.28,0,.728,.12,41],
     cycle:[-2.84,1.21,-1.53,0,.632,0,35],
     cut:[-2.192,1.89,3.69,0,h*.751,1.69,33]
   };
   modeCam=+(view==='cab');mutedUI=!modeCam;
   if(modeCam){viewCamera=normal;player.p=-.263;lookFree=1}
   else viewCamera=()=>{
     const [x,y,z,a,b,f,fov]=angles[view];
     camera.position.set(c.x+x,c.y+y,c.z+z);
     camera.lookAt(V(c.x+a,c.y+b,c.z+f));
     camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
   };
   display(.016);
   const extra=moving.length-was;
   const count=moving.length;
   display(.016);
   if(moving.length!==count)throw Error('model rebaked '+tag);
   return {tag,id,gl:renderer.getContext().getError(),gate,extra,draws:renderer.info.render.calls,
     triangles:renderer.info.render.triangles,eye:c.eyeAt===sim,bias:c.def.bias,wheelI:c.def.wheelI}
 }
}
const base=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'atelier-visual');
mkdirSync(base,{recursive:true});
const host=resolve(process.argv[2]),fleet=process.argv[3]==='fleet';
const dir=mkdtempSync(join(base,fleet?'fleet-':'sets-'));
console.log(dir);
const html=unpack(build()),end=html.lastIndexOf('})();</script>');
assert(end>0);
const steps=[];
function snap(id,name,n,view){
 const book=partsFor(id),mods={};
 for(const t of ['stripe','wing','rim','rubber','brakes','bias','spring'])
   if(book[t]&&n)mods[t]=Math.min(n,book[t].length-1);
 steps.push('garageLook(...'+JSON.stringify([id,name,mods,view])+')',':grab '+name+'.png');
}
if(fleet){
 for(const id of [15,16,20,21])snap(id,'cycle'+id,3,'cycle');
 for(const id of [0,3,4,7,24,25,26,27,28,29,30,35])snap(id,'body'+id,id===25?1:4,id===25?'front':'rear');
 snap(0,'door',3,'open');
 snap(0,'cockpit',3,'cab')
}else{
 for(const n of [0,1,2,3,4]){
   snap(2,'rim'+n,n,'wheel');snap(2,'hood'+n,n,'front');
   if(n>0&&n<=3)snap(2,'wing'+n,n,'rear')
 }
 snap(2,'stays',3,'cut');
 snap(2,'door',4,'open');
 snap(2,'cockpit',4,'cab')
}
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
writeFileSync(join(dir,'test.html'),pack(html.slice(0,end)+'('+lab+')();\n'+html.slice(end)));
const r=spawnSync(host,['test.html','steps.txt','1024','576','profile'],{
  cwd:dir,encoding:'utf8',windowsHide:true,timeout:56000,maxBuffer:4000000});
writeFileSync(join(dir,'host.log'),r.stdout+'\n'+r.stderr);
if(r.error)throw r.error;
assert.equal(r.status,0);
const lines=r.stdout.trim().split(/\r?\n/);
const images=lines.filter(s=>s.startsWith('{')).map(JSON.parse);
for(const e of lines.filter(v=>v.includes('ERROR')).slice(0,3))console.log(e.slice(0,230));
console.table(images.map(({tag,id,draws,extra,gl})=>({tag,id,draws,extra,gl})));
assert.equal(lines.at(-1),'Check [[],0]');
assert.equal(images.length,steps.length/2);
assert.ok(images.every(i=>i.gl===0&&!i.gate&&Number.isFinite(i.wheelI)));
assert.ok(images.at(-1).eye);
writeFileSync(join(dir,'report.json'),JSON.stringify(images,null,1));
console.log('PASS',images.length);
