// Run in a disposable local WebView. The optional second argument is
// the unpacked previous build, for paired captures of identical setups.
import {build,pack,unpack} from '../build.mjs';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
function lab(){
 capturing=true;soundOn=false;
 let cursor=null;
 const lock=a=>{cursor=a;document.dispatchEvent(new Event('pointerlockchange'))};
 Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>cursor});
 document.exitPointerLock=()=>lock(null);canvas.requestPointerLock=()=>lock(canvas);
 window.driver=(id,tag)=>{
   if(!vehicle){
     beginGame(false,0,true);closeSheet(false);leaveLook(false);
     guard.touring=true;guard.nextIn=null;guard.learn=false;
     modeCam=0;mouseMode=false;touchUI=true;mutedUI=true;
     BasinRain.choose(1);setHour(13,true);syncUI();adjustBudget(3,'cab test',true);
   }
   if(vehicle?.style!==id){
     if(vehicle)cars.splice(cars.indexOf(vehicle),1);
     const z=155,x=RoadReal.avenueX(z)+7.935;
     const c=vehicle=addCar(x,z,0,id?0xbd2429:0xffffff,id,false,false);
     Object.assign(player,{x,y:c.y,z,a:0,p:-.218,ground:true,swim:false,fly:false,vx:0,vy:0,vz:0});
     driveCam=0;lookFree=0;Tyres.reset(c);
     const kit=guard.kit??={};kit.wear={...kit.wear,head:'qaYellow'};OutfitTone.qaYellow=0xffcd21;
     for(let i=0;i<80;i++){CDRoads.update(x,z,c.y);if(!CDRoads.stats().queued)break}
   }
   const c=vehicle;modeCam=0;lookFree=0;driveCam=0;
   c.sp=tag==='moving'?23:0;
   for(let j=0;j<180;j++)viewCamera(1/60);
   if(tag==='side'){
     driveCam=HPI;lookFree=4;player.p=-.012;
     viewCamera=()=>{camera.position.set(c.x-4,c.y+1.29,c.z);camera.lookAt(V(c.x,c.y+1.14,c.z));camera.fov=43;camera.updateProjectionMatrix();camera.updateMatrixWorld()}
   }
   display(.016);
   return {tag,id,gl:renderer.getContext().getError(),oy:camera.position.y-c.y,
     behind:camera.position.z-c.z,p:player.p,gate,car:c.nearLens,hat:People.of(player).hat}
 }
}
const base=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'drive');
mkdirSync(base,{recursive:true});
const host=resolve(process.argv[2]);
for(const old of process.argv[3]?[false,true]:[false]){
 const dir=mkdtempSync(join(base,old?'before-':'after-'));
 console.log(dir);
 let html=old?readFileSync(process.argv[3],'utf8'):unpack(build());
 const end=html.lastIndexOf('})();</script>');
 assert(end>0);
 const steps=[];
 for(const tag of ['park','moving','stop','side'])for(const id of tag==='side'?[0,2]:[0]){
   steps.push('driver('+id+',"'+tag+'")',':grab '+tag+id+'.png');
 }
 writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
 writeFileSync(join(dir,'test.html'),pack(html.slice(0,end)+'('+lab+')();\n'+html.slice(end)));
 const r=spawnSync(host,['test.html','steps.txt','1024','576','profile'],{
   cwd:dir,encoding:'utf8',windowsHide:true,timeout:24000,maxBuffer:4000000});
 writeFileSync(join(dir,'host.log'),r.stdout+'\n'+r.stderr);
 console.log(r.stdout.slice(-1450));
 if(r.error)throw r.error;
 assert.equal(r.status,0);
 const lines=r.stdout.trim().split(/\r?\n/);
 const images=lines.filter(s=>s.startsWith('{')).map(JSON.parse);
 assert.equal(lines.at(-1),'Check [[],0]');
 assert.equal(images.length,5);
 assert.ok(images.every(i=>i.gl===0&&!i.gate&&!i.car&&i.hat));
 if(!old){
   assert.ok(images[0].behind<6.7&&images[0].oy>images[1].oy+.69);
   assert.ok(Math.abs(images[0].oy-images[2].oy)<.013);
 }
}
