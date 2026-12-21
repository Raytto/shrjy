// node tests/street-cab-solo.mjs path/to/qaHost.exe [844 390]
import assert from 'node:assert/strict';
import {build,unpack,pack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';

function probe(){
 const q=selector=>document.querySelector(selector);
 const check=(yes,why)=>{if(!yes)throw Error(why)};
 const wait=()=>stepGame(.15);
 const action=verb=>q('#streetRide:not([hidden]) [data-curb="'+verb+'"]');
 const enter=(x,z,a)=>Object.assign(player,{x,z,y:.04,a,p:-.16,ground:true,swim:false,stool:null,vx:0,vy:0,vz:0,fly:false});
 let c,start;
 function init(){
   capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.trial=19;
   modeCam=0;touchPinned=touchUI=true;mouseMode=false;syncUI();
   enter(-98,233,Math.PI);stepGame(.8);
   return cars.filter(v=>v.trikeRoute?.kind===4).map(v=>[v.trikeID,v.style,v.x,v.z])
 }
 function place(style){
   c=cars.find(v=>v.trikeRoute?.kind===4&&v.style===style&&!v.dead&&v.driver?.seated);
   check(c,'rank lacks taxi '+style);
   enter(c.x+Math.cos(c.a)*1.93,c.z+Math.sin(c.a)*1.93,c.a-Math.PI/2);
   closestActors();wait();
   check(boardingTarget()===c,'wrong approach');
   check(boardingVerb(c)==='坐车','boarding verb');
   return c.trikeID
 }
 function ride(){
   check(action('ride')&&action('rob'),'two different commands');
   action('ride').click();wait();
   check(vehicle===c&&c.motorSeat===2&&c.motorPeople[2]===player&&c.motorPeople[0]===c.driver,'back row');
   return c.style
 }
 function pick(){
   check(action('map'),'destination action');action('map').click();
   check(gate==='map'&&$('travelBtn').hidden,'route map instead of warp');
   q('#guideOpen:not([hidden]),#guideList:not([hidden])')?.click();
   const site=AtlasPlaces.all.find(p=>p.d.id===20&&p.d.placed!==false)||
     AtlasPlaces.all.find(p=>p.d.id>=11&&!p.d.blocked&&hypot(p.d.a-c.x,p.d.b-c.z)>180&&hypot(p.d.a-c.x,p.d.b-c.z)<1400&&q('[data-site="'+p.d.id+'"]'));
   check(site,'known city destination');
   q('[data-site="'+site.d.id+'"]').click();
   return [site.d.id,site.d.short]
 }
 function leave(){
   const b=q('#atlasFare');
   check(!b.hidden&&b.innerText.includes('单机免费'),'visible, free offline');
   start={x:c.x,z:c.z};b.click();
   check(!gate&&vehicle===c,'drive');
   stepGame(2.25);
   check(vehicle===c&&blip(c,start)>1,'paid trip moves on its own');
   return [c.x,c.z]
 }
 function skip(){
   check(action('skip'),'skip command');action('skip').click();wait();
   check(!vehicle&&!c.motorRemote&&!c.motorPeople&&blip(c,start)>25,'arrive and restore vehicle');
   openAtlas();check(!$('travelBtn').hidden&&(!q('#atlasFare')||q('#atlasFare').hidden),'free travel button restored');
   exitAtlas(true);check(!gate,'map closed');
   return [c.style,c.x,c.z,renderer.getContext().getError()]
 }
 window.cabProbe={init,place,ride,pick,leave,skip,wait}
}
const [exe='tools/film/previewHost.exe',width='844',height='390']=process.argv.slice(2);
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'curb-solo-'));
const end='\n})();</script>',src=unpack(build());
assert(src.includes(end));
writeFileSync(join(dir,'game.html'),pack(src.replace(end,()=>'\n('+probe.toString()+')();'+end)));
const steps=['cabProbe.init()'];
for(const style of [37,1])steps.push(
 'cabProbe.place('+style+')',':wait 190','cabProbe.wait()',':grab choice'+style+'.png','cabProbe.ride()',':wait 190',
 'cabProbe.wait()',':grab where'+style+'.png','cabProbe.pick()',':wait 730','document.querySelector("#atlasFare")?.innerText',
 ':grab price'+style+'.png','cabProbe.leave()',':wait 220','cabProbe.wait()',':grab moving'+style+'.png','cabProbe.skip()'
);
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log(dir);
const r=spawnSync(resolve(exe),['game.html','steps.txt',width,height,'profile'],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:150000});
const log=r.stdout+'\n'+r.stderr;
writeFileSync(join(dir,'log.txt'),log);
console.log(log);
assert.ifError(r.error);assert.equal(r.status,0);
assert(!log.includes('ERROR')&&log.includes('Check [[],0]'));

