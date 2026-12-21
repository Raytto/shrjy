// Compare the archived public 2.8.1 city script with today's local city.
// Renders geometry using an identical offline shell, view, quality, weather
// and solar vector. No web loader, online room or public server is started.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {build,pack,unpack} from '../build.mjs';
import {hosted} from '../build-hosted.mjs';

const [host,source='current',only='all']=process.argv.slice(2),old=source!=='current';
const hash=x=>createHash('sha256').update(x).digest('hex');
const tmp=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'baseline');
mkdirSync(tmp,{recursive:true});
const dir=mkdtempSync(join(tmp,old?'281-':'now-'));
const current=build(),html=unpack(current);
const start=html.lastIndexOf('<script>')+8,end=html.lastIndexOf('</script>');
const city=html.slice(start,end);
function offline(asset){
 const add=['update-notice.js','archive.js','online/motion.mjs','peer-wire.js','mesh.js','album.js','bridge.js'].map(f=>
  readFileSync(new URL('../hosting/'+f,import.meta.url),'utf8').replace(/^export function motionCodec/m,'function motionCodec')).join('\n');
 // Remove the three additions made by hosted(). Match exactly, and check
 // that the same transform round-trips the new game byte for byte.
 return asset.replace('await window.siegePaint();\n'+add+'\n','await window.siegePaint();')
  .replace('if(parkUpdate.frame())return; if(!capturing)Controller.poll(t);','if(!capturing)Controller.poll(t);')
  .replace("parkUpdate.ready();window.parkPresence=()=>!parkUpdate.open()&&!!guard&&(!gate&&!paused&&!freeCursor&&!director||Subway.active()||gate==='club');",'')
}
let asset=old?readFileSync(resolve(source),'utf8'):hosted(current).asset;
const digest=hash(asset);
if(old)assert.equal(digest,'8b9dcfc2eebe353cb9d37b94d0306efa834a6f2d7fc7de146d84c195dcf858e7');
const game=offline(asset);
assert(hash(offline(old?hosted(current).asset:asset))===hash(city),'host additions changed');
assert(!game.includes('parkUpdate.ready();window.parkPresence=')&&!game.includes('if(parkUpdate.frame())return;'));
console.log(dir,digest.slice(0,16));
const lab=()=>{
 capturing=true;soundOn=false;
 window.scout=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.learn=false;
   adjustBudget(3,'paired photograph',true);
   modeCam=0;mouseMode=false;BasinRain.choose(1);
   mutedUI=true;syncUI();
   return {ready:!gate&&!paused&&!Online.active,tier:budget.tier}
 };
 window.survey=(name,x,z,y,X,Z,Y,fov,hour)=>{
   setHour(hour,true);daylight();
   Object.assign(player,{x,y:y-1.64,z,a:atan2(X-x,z-Z),fly:true,ground:false});
   director={cam:V(x,y,z),tar:V(X,Y,Z),fov,cinema:true};
   camera.fov=fov;camera.updateProjectionMatrix();
   shadowDirty=reflectDirty=true;
   const R=CDRoads;
   for(let i=0;i<140;i++){R.update(x,z,y);if(!R.stats().queued)break}
   CDPlaces.update(x,z,y);
   display(1/60);display(1/60);
   const gl=renderer.getContext(),pix=new Uint8Array(4);
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pix);
   const value={name,at:camera.position.toArray(),fov:camera.fov,gl:gl.getError(),
     solar:uniforms.solar.value.toArray(),queue:R.stats().queued,tier:budget.tier};
   director=null;
   return value
 }
};
const shots={
 yulin:[-1151.12,-9529.38,1.664,-1179.37,-9519.26,6.49,68],
 alley:[-2103.78,-14001.95,1.68,-2073.8,-13996.35,5.03,67],
 huayang:[-1956.8,3210.64,1.64,-1974.8,3186.60,6.29,67],
 hongxing:[577.45,-12799.09,1.66,589.20,-12830,6.94,65],
 across:[471,-12501,134,600,-12890,9,59],
 courtyards:[-1427,451,169,-1364,765,15,59],
 south:[-1656,3334,162,-1918,2951,2,61],
 luhu:[-360,8450,91,-384,7890,40,63],
 station:[-774,-7098,50,-777,-7324,39,59],
 global:[-664,-1992,95,-708,-3250,24,63],
 renmin:[-782,-7516,70,-818,-8270,30,61],
 finance:[-716,-5449,48,-711,-5060,34,63],
 huaxi:[-868,-11091,33,-879,-11350,21,56],
 cartier:[-305,11240,112,-393,10630,78,63],
 guangzhou:[-304,13911,122,-304,13081,82,62],
 square:[-917,-12619,103,-927,-12997,14,63]
};
const neutral={
 gardenGate:[4487,-1038,2.12,4486,-1119,7.2,65],
 garden:[4476,-1214,5,4491,-1281,10,66],
 gardenSky:[4438,-990,122,4485,-1232,6,60],
 court:[-904,-4276,55,-960,-4187,10,61],
 southCourt:[-1020,-3984,48,-926,-4070,7,60],
 eastcourtyard:[282,-3045,48,375,-3128,5,58],
 huayangWest:[-488,4135,12,-628,4140,21,62]
};
const names=only==='all'?Object.keys(shots):only==='neutral'?Object.keys(neutral):only.split(',');
Object.assign(shots,neutral);
const commands=['scout()'];
for(const name of names){
 assert(Object.hasOwn(shots,name));
 commands.push('survey("'+name+'",'+shots[name]+','+(old?12:13)+')',':wait 80',':grab '+name+'.png')
}
const cut=game.lastIndexOf('\n})();');
assert(cut>0);
const page=join(dir,'view.html'),steps=join(dir,'plan.txt');
writeFileSync(page,pack(html.slice(0,start)+game.slice(0,cut)+'\n('+lab+')();'+game.slice(cut)+html.slice(end)));
writeFileSync(steps,commands.join('\n'));
const r=spawnSync(resolve(host),[page,steps,'1600','900',join(dir,'profile')],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:240000,maxBuffer:8e6});
writeFileSync(join(dir,'host.log'),(r.stdout||'')+(r.stderr||''));
if(r.error)throw r.error;
assert.equal(r.status,0,r.stderr);
const lines=r.stdout.trim().split(/\r?\n/);
assert.equal(lines.pop(),'Check [[],0]');
assert(JSON.parse(lines.shift())[1]);
assert(JSON.parse(lines.shift()).ready);
const frames=lines.map(s=>JSON.parse(s));
writeFileSync(join(dir,'summary.json'),JSON.stringify({digest,old,frames},null,1));
assert.equal(frames.length,names.length);
for(const [i,s] of frames.entries()){
 assert.equal(s.name,names[i]);
 assert.equal(s.gl,0);assert.equal(s.tier,3);
 assert.equal(s.queue,0);
 assert(Math.abs(s.solar[0])<.0001&&s.solar[1]>.915);
 const view=shots[s.name];
 assert.deepEqual(s.at,[view[0],view[2],view[1]]);
 assert.equal(s.fov,view[6]);
}
console.log('PASS',frames.length,'fixed cameras, solar noon, tier 3, WebGL clear',dir);
