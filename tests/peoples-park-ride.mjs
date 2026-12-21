// Mounted-seat, movement, camera, cancellation, and wreck recovery without
// modifying the saved player. A second run sends compact touch commands.
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {writeFileSync,mkdtempSync} from 'node:fs';
import assert from 'node:assert/strict';
const touch=process.argv.includes('touch');
const out=mkdtempSync(join(process.env.CWW_JOB_RUNTIME,'park-ride-'));
function test(touch){
 capturing=true;soundOn=false;
 const nav=CDPlaces.marks.find(p=>p.id===1670),lot=CDPlaces.frontages.get('a7213').lots[0];
 const X=-1675,Z=-12814;
 const key=(code,pressed)=>document.body.dispatchEvent(new KeyboardEvent(pressed?'keydown':'keyup',{code:'Key'+code,key:code.toLowerCase(),bubbles:true,cancelable:true}));
 function go(u,v,y=.045,a=0){
   if(player.stool)standUp(true);
   Object.assign(player,{x:X+u,z:Z+v,y,a,p:-.13,ground:true,swim:false,fly:false,speed:0,vx:0,vz:0,vy:0});
   for(let j=0;j<94;j++){CDRoads.update(player.x,player.z,2);if(!CDRoads.stats().queued)break}
   CDPlaces.update(player.x,player.z,2);closestActors();syncUI();viewCamera(.033);display(.016)
 }
 function snap(name){
   display(.016);
   const p=player,s=p.stool;
   return {name,modeCam,look:[p.a,p.p],point:[p.x-X,p.y,p.z-Z],seat:s?.parkSeat??-1,
     camera:[camera.position.x-X,camera.position.y,camera.position.z-Z,camera.fov],facing:s?.face??0,
     line:s?.line||'',board:stationLabel(),prompt:stationPrompt(),gl:renderer.getContext().getError(),
     lost:renderer.getContext().isContextLost(),err:window.faults}
 }
 function start(){
   leaveLook(false);resumeUnlocked();paused=hudPause=mutedUI=false;guard.touring=true;guard.learn=false;guard.nextIn=1800;
   if(touch){touchUI=touchPinned=true;mouseMode=false}
   setHour(12.36,true);BasinRain.choose(1);modeCam=1;
   go(nav.a-X,nav.b-Z,nav.feet,nav.yaw);return snap('gate')
 }
 function use(){
   if(touch){
     const e=$('mobTalk'),r=e.getBoundingClientRect();
     if(r.width<1||!e.contains(document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5)))throw Error('touch target unavailable');
     for(const k of ['down','up'])e.dispatchEvent(new PointerEvent('pointer'+k,{pointerType:'touch',pointerId:5,isPrimary:true,clientX:r.x+r.width*.5,clientY:r.y+r.height*.5,buttons:k==='down'?1:0,bubbles:true,cancelable:true}));
     e.click()
   }else{key('E',true);key('E',false)}
   syncUI();viewCamera(.016);display(.016);return !!player.stool
 }
 function step(name,n,pov=1){
   modeCam=pov;let count=0,high=0,delta=0,bump=0,blocked=0;
   for(let i=0;i<n;i++){
     const {x,y,z}=player;
     controlHero(1/60);viewCamera(1/60);count++;
     if(!player.stool)break;
     high=Math.max(high,player.y);
     bump=Math.max(bump,Math.abs(y-player.y));
     delta=Math.max(delta,Math.hypot(x-player.x,z-player.z));
     if(CDPlaces.blocked(player.x,player.y,player.z,.31,1.48))blocked++;
   }
   return {...snap(name),count,high,delta,bump,blocked}
 }
 function breakAtHeight(){
   lot.down=true;
   try{
     const q=step('break',2);
     q.available=!!CDPlaces.coaster.near();return q
   }finally{lot.down=false}
 }
 function hike(name,u,v,x,z){
   const a=Math.atan2(x-u,v-z);go(u,v,.045,a);
   key('W',true);let count=0,high=0;
   try{
     while(Math.hypot(player.x-X-x,player.z-Z-z)>.17&&count++<840){
       player.a=Math.atan2(X+x-player.x,player.z-Z-z);controlHero(1/60);
       high=Math.max(high,player.y)
     }
   }finally{key('W',false)}
   viewCamera(.016);
   return {...snap(name),count,high}
 }
 return {start,step,use,snap,breakAtHeight,hike}
}
const html=join(out,'game.html'),file=join(out,'ride.txt');
const game=unpack(build()).replace(/\n\}\)\(\);<\/script>/,m=>'\nwindow.rt=('+test+')('+touch+');'+m);
const steps=['rt.start()',':wait 120'];
function see(id,query){
 if(query)steps.push('rt.'+query);
 steps.push(':wait 84',':grab '+join(out,id+'.png'))
}
see('gate');steps.push('rt.use()');see('seat','step("seat",30)');
see('climb','step("climb",362)');see('summit','step("summit",436,0)');see('return','step("return",436)');
see('exit','step("exit",454)');steps.push('rt.use()','rt.step("second",773)');
steps.push('rt.use()');see('cancel','snap("cancel")');
steps.push('rt.use()','rt.step("third",740)');see('wreck','breakAtHeight()');
see('view','hike("view",166,64.19,185.26,64.19)');
see('arch','hike("arch",-141.26,63,-141.26,46.5)');
see('pier','hike("pier",8.9,33.49,14.73,34.72)');
writeFileSync(html,pack(game));writeFileSync(file,steps.join('\n'));console.log(out);
const p=spawnSync(process.env.SHRJY_QA_HOST,[html,file,touch?'840':'920',touch?'390':'510',join(out,'profile')],
  {windowsHide:true,encoding:'utf8',cwd:out,timeout:106000,maxBuffer:5e6});
writeFileSync(join(out,'run.log'),p.stdout+'\n'+p.stderr);
const rows=p.stdout.split(/\r?\n/).filter(s=>s.startsWith('{')).map(s=>JSON.parse(s)).filter(o=>o.name);
const q=Object.fromEntries(rows.map(o=>[o.name,o]));
writeFileSync(join(out,'result.json'),JSON.stringify(q,null,2));
console.log(rows.map(o=>[o.name,o.seat,...o.point.map(n=>n.toFixed(2)),o.line,o.count]));
assert.equal(p.status,0,p.stdout.slice(-390));assert(p.stdout.includes('Check [[],'));
for(const o of rows){
 assert(!o.err?.length&&!o.gl&&!o.lost&&o.camera.every(Number.isFinite),JSON.stringify(o))
}
assert.match(q.gate.prompt,/小龙滑车/);
for(const name of ['seat','climb','summit','return','second','third']){
 const o=q[name];assert.equal(o.seat,0);assert(o.delta<.15&&o.bump<.04&&!o.blocked);
}
assert(q.summit.high>7.9&&q.summit.modeCam===0);
for(const name of ['exit','cancel','break']){
 const o=q[name];assert.equal(o.seat,-1);assert(Math.hypot(o.point[0]+173,o.point[2]-6)<.7)
}
assert(!q.break.available);
for(const o of [q.view,q.arch,q.pier])assert(o.count<840,o.name);
assert(q.view.high>4.1);assert(q.pier.high>=.14);
console.log('PASS',touch?'compact':'desktop','loop, exit, broken track, garden and hill')
