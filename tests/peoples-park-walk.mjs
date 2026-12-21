// Offscreen WebView2, world-space player walk from the real atlas pin.
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {writeFileSync,mkdtempSync} from 'node:fs';
import assert from 'node:assert/strict';
const rt=process.env.CWW_JOB_RUNTIME,out=mkdtempSync(join(rt,'people-park-'));
function probe(){
 capturing=true;soundOn=false;
 const X=-1675,Z=-12814;
 const key=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const mark=CDPlaces.marks.find(m=>m.id===1648),site=CDPlaces.sites.find(s=>s.avenue===72);
 const point=()=>[player.x-X,player.z-Z,player.y].map(q=>+q.toFixed(3));
 function boot(){
   leaveLook(false);resumeUnlocked();guard.touring=true;guard.learn=false;guard.nextIn=1800;
   paused=hudPause=mutedUI=false;setHour(13.25,true);BasinRain.choose(1);adjustBudget(3,'park passage',true);
   followBack=true;restorePerspective();
   const x=mark.a,z=mark.b;
   Object.assign(player,{x,z,a:mark.yaw,y:terrainDeck(x,z)+.045,p:-.154,ground:true,swim:false,fly:false,vx:0,vz:0,vy:0});
   for(let i=0;i<120;i++){CDRoads.update(x,z,2);if(!CDRoads.stats().queued)break}
   CDPlaces.update(x,z,2);display(.016);
   return {name:'boot',pin:mark.name,xyz:point(),blocked:!!obAt(x,player.y,z,.37,1.8),lod:[site.base.visible,site.detail.visible],parts:site.plots.map(t=>t.key),w:W,h:H}
 }
 function walk(){
   const route=[[74,-74],[61,-63],[51,-55],[43,-44],[25,-15],[35,-7],[36,6],[35,18],[46,30],[77,46],[88,42],[98.6,44],[101.6,52.6],[102,55],[92,60],[83,68],[82,80],[88,91],[96,98],[107,100],[107.7,101.7],[111.3,112.5],[113,116]];
   const arrived=[];let n=0,step=0,rise=0,end;
   key('KeyW',true);key('ShiftLeft',true);
   for(const [x,z] of route){
     let count=0;
     for(;;){
       const a=player.x,b=player.z,c=player.y,d=hypot(X+x-a,Z+z-b);
       if(d<.19)break;
       if(++count>680||player.swim||Subway.active()){end={x,z,at:point(),swim:player.swim};break}
       player.a=Math.atan2(X+x-a,b-Z-z);
       controlHero(1/60);n++;
       step=Math.max(step,hypot(player.x-a,player.z-b));rise=Math.max(rise,abs(player.y-c))
     }
     if(end)break;
     arrived.push(point())
   }
   key('KeyW',false);key('ShiftLeft',false);
   return {name:'walk',arrived,count:route.length,n,step,rise,end}
 }
 function check(){
   const depth=(x,z)=>[CDRoads.water(X+x,Z+z),terrainDeck(X+x,Z+z),groundAt(X+x,Z+z)];
   const data=[depth(51,75),depth(103,76),depth(100.1,48.3),depth(109.5,107.1)];
   const seats=[44,51,58].map(u=>[u,floorAt(X+u,.045,Z+19),!!obAt(X+u,.045,Z+19,.38,1.8)]);
   const door=[];
   // Tangent (-.876809,-.480839) of retained shop l-50.-400.1a.
   for(let d=-1.3;d<=2.23;d+=.21){
     const x=-1574.177+.480839*d,z=-12781.924-.876809*d;
     if(obAt(x,.045,z,.32,1.72))door.push(+d.toFixed(2))
   }
   return {name:'check',data,seats,door}
 }
 function shot(name,u,v,y,a,b,h,fov,time=13.46){
   const x=X+u,z=Z+v;
   mutedUI=true;syncUI();
   for(let i=0;i<60;i++){CDRoads.update(x,z,y);if(!CDRoads.stats().queued)break}
   CDPlaces.update(x,z,y);
   Object.assign(player,{x,y:y-1.64,z,a:Math.atan2(a-u,v-b),fly:true,ground:false});
   setHour(time,true);
   director={cam:V(x,y,z),tar:V(X+a,h,Z+b),fov,cinema:true};
   try{display(.016);display(.016)}finally{director=null}
   return {name,gl:renderer.getContext().getError(),lost:renderer.getContext().isContextLost(),lod:[site.base.visible,site.detail.visible],calls:renderer.info.render.calls}
 }
 return {boot,walk,check,shot}
}
const raw=unpack(build()).replace(/\n\}\)\(\);<\/script>/,m=>'\nwindow.parkTest=('+probe.toString()+')();'+m);
const file=join(out,'game.html'),steps=join(out,'commands.txt'),seq=['parkTest.boot()',':wait 55',':grab '+join(out,'arrival.png'),'parkTest.check()','parkTest.walk()'];
for(const args of [
  ['overview',192,151,150,7,-20,5,57],
  ['gate',86.7,-85.1,2.5,74,-74,3.1,67],
  ['tea',34.6,22,2.46,36,6,3.15,63],
  ['island',74,137,27,98,71,1.4,60],
  ['bridge',93,39,2.23,104,56,1.17,68],
  ['memorial',-95,-117,3.19,-95,-148,13.28,67],
  ['monument',-79,-127,6.89,-95,-148,3.96,67],
  ['garden',-143,55,3.34,-131,48,1.86,64],
  ['arch',-141.33,64.41,1.65,-140.92,59,1.57,58],
  ['hill',189,91.2,4.51,185,71,4.43,64],
  ['steps',164,64.19,2,184,64.19,4,64],
  ['shore',59,61,1.51,70,33,3.3,54],
  ['coaster',-198,-9,18,-173,19,2.3,64],
  ['station',-170.33,-3,2.38,-173,10.3,2.11,64],
  ['dock',8,24,3.17,22,42,-.48,67],
  ['dusk',52.4,26,2.12,39,7,2.2,67,18.45]
]){
 seq.push('parkTest.shot('+JSON.stringify(args).slice(1,-1)+')',':wait 55',':grab '+join(out,args[0]+'.png'))
}
writeFileSync(file,pack(raw));writeFileSync(steps,seq.join('\n'));console.log(out);
const p=spawnSync(process.env.SHRJY_QA_HOST,[file,steps,process.argv[2]||'1100',process.argv[3]||'620',join(out,'profile')],{encoding:'utf8',windowsHide:true,cwd:out,timeout:126000,maxBuffer:8000000});
writeFileSync(join(out,'run.log'),p.stdout+'\n'+p.stderr);
const rows=p.stdout.trim().split(/\r?\n/).filter(l=>l.startsWith('{')).map(l=>JSON.parse(l));
const {boot,walk,check}=Object.fromEntries(rows.map(o=>[o.name,o]));
console.log(JSON.stringify(rows.slice(0,3)));
assert.equal(p.status,0,p.stdout.split('\n').filter(l=>l.includes('ERROR')).join('\n').slice(0,480)||p.stderr.slice(-300));
assert(!p.stdout.includes('"ERROR'),p.stdout.split('\n').find(row=>row.startsWith('"ERROR')));
assert(p.stdout.includes('Check [[],'),p.stdout.slice(-310));
assert.equal(boot.pin,'人民公园');assert(!boot.blocked);assert.equal(boot.parts.length,14);
assert.deepEqual(check.data.map(v=>v[0]),[true,false,false,false]);
assert(check.data[0][1]<-1&&check.data[0][2]<-3);assert.deepEqual(check.door,[]);
assert.equal(walk.arrived.length,walk.count,JSON.stringify(walk.end));assert(walk.step<.15&&walk.rise<.16);
for(const q of rows)if(q.gl!=null){assert.deepEqual(q.lod,[true,true]);assert.equal(q.gl,0,q.name);assert(!q.lost,q.name)}
console.log('PASS',boot.w,boot.h,walk.n,'walking ticks,',rows.length-3,'images plus gate HUD');
