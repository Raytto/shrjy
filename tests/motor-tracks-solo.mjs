// Small landscape viewport, simulated touch. Test wallet and start pose are
// private to the temporary WebView, all buttons use the production app.
import {build,pack,unpack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {writeFileSync,mkdtempSync} from 'node:fs';
import assert from 'node:assert/strict';
function probe(){
 const api=window.trackShop={};
 // A separate world exhibit and the D4 trial vehicle may already exist.
 // Track object identity to exclude both and detect duplicate deliveries.
 const initial=new Set();
 const owned=()=>cars.filter(c=>!c.dead&&c.style===11&&!initial.has(c));
 api.read=tag=>{
   const u=Online.solo,list=owned(),c=list[0];
   return {tag,count:list.length,own:vehicle===c&&!!c,pose:c&&[c.x,c.y,c.z,c.a],
     trial:cars.filter(c=>!c.dead&&c.style===11&&c.invOrigin==='cheat').length,
     x:pad.x,tracks:c?.trackTravel,cash:u?.cash,book:u?.book,desk:($('onContent')?.innerText||'').slice(0,430),
     active:Online.active,gl:renderer.getContext().getError(),faults:window.faults}
 };
 api.boot=en=>{
   window.parkLanguage.set(en);
   leaveLook(false);resumeUnlocked();soundOn=false;
   if(!guard.rushMode)toggleRampage(true);
   guard.touring=true;guard.learn=false;guard.nextIn=1800;
   paused=hudPause=mutedUI=false;touchUI=touchPinned=true;mouseMode=false;
   Object.assign(player,{x:-906.78,z:-3051,y:.037,a:0,p:-.15,ground:true,swim:false,fly:false,vx:0,vz:0,vy:0});
   guard.teaChips=18000200;followBack=true;restorePerspective();BasinRain.choose(1);setHour(14,true);
   for(const c of cars)if(c.style===11)initial.add(c);
   return api.read('begin')
 };
 api.steer=on=>{
   const e=$('stick'),r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
   if(!e.contains(document.elementFromPoint(x,y)))throw Error('steering covered');
   for(const phase of on?['down','move']:['up'])e.dispatchEvent(new PointerEvent('pointer'+phase,{
     pointerType:'touch',pointerId:27,isPrimary:true,buttons:on?1:0,
     clientX:x+(phase==='move'?r.width*.44:0),clientY:y,bubbles:true,cancelable:true
   }));
   return pad.x
 };
 api.tap=s=>{
    const e=document.querySelector(s),r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    const hit=document.elementFromPoint(x,y);
    if(!e.contains(hit)||e.disabled)throw Error('Covered '+s+' by '+hit?.id+' at '+x+','+y);
    for(const phase of ['down','up'])e.dispatchEvent(new PointerEvent('pointer'+phase,{
     pointerType:'touch',pointerId:17,isPrimary:true,buttons:phase==='down'?1:0,
     clientX:x,clientY:y,bubbles:true,cancelable:true
    }));
    e.click();return true
 };
}
const out=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'solo-tread-'));
const raw=unpack(build()).replace(/\n\}\)\(\);<\/script>/,m=>'\n('+probe+')();'+m);
const html=join(out,'shop.html'),script=join(out,'actions.txt');
const width=Number(process.argv[3])||852,height=Number(process.argv[4])||393,en=process.argv[5]==='en';
const orientationGate=width<560||width<=height;
const steps=['trackShop.boot('+en+')',':wait 830'];
const snap=n=>steps.push('trackShop.read("'+n+'")',':grab '+join(out,n+'.png'));
function tap(s,ms=370){
 const selector=JSON.stringify(s),obj='document.querySelector('+selector+')';
 steps.push(':until !!'+obj+'?.offsetWidth',obj+'.scrollIntoView({block:"nearest",inline:"nearest"})',':wait 240',
   'trackShop.tap('+selector+')',':wait '+ms)
}
function garage(){tap('#onMobile',620);tap('[data-app="garage"]')}
const inspect='[data-mn="inspect"][data-ref="11"]',buy='[data-mn="order"]';
if(orientationGate){
 // boot.js explicitly gates portrait and sub-560 px viewports. Check the
 // real blocking dialog rather than manually exposing a non-playable UI.
 steps.push('({tag:"rotate",gate:window.parkViewport.blocked,title:document.querySelector("#landscapeTitle").innerText,covered:!!document.elementFromPoint(innerWidth/2,innerHeight/2).closest("#landscapeGate")})');
 snap('orientation')
}else{
garage();tap('[data-mn="shop"]');tap('[data-mn="pick"][data-ref="3"]');
tap(inspect);snap('inspect');tap(buy,1020);snap('delivered');tap('#mobBoard',770);snap('drive');
steps.push('trackShop.steer(true)',':wait 1650');snap('rotated');
steps.push('trackShop.steer(false)',':wait 1580');snap('settled');
tap('#mobBoard',780);garage();snap('garage');tap(inspect);snap('confirm');tap(buy,880);snap('back');
}
writeFileSync(html,pack(raw));writeFileSync(script,steps.join('\n'));console.log(out);
const p=spawnSync(process.argv[2]||process.env.SHRJY_ROAD_HOST||process.env.SHRJY_QA_HOST,[html,script,String(width),String(height),join(out,'profile')],{
 windowsHide:true,encoding:'utf8',cwd:out,timeout:85000,maxBuffer:4000000});
writeFileSync(join(out,'raw.log'),p.stdout+'\n'+p.stderr);
console.log(p.stdout.slice(-440));
if(p.error)throw p.error;
assert.equal(p.status,0);assert.match(p.stdout,/Check \[\[\],0\]/);
const rows=p.stdout.split(/\r?\n/).filter(s=>s.startsWith('{')).map(s=>JSON.parse(s)),at=tag=>rows.find(r=>r.tag===tag);
for(const r of rows)assert(!r.gl&&!r.faults?.length&&!r.active);
if(orientationGate){
 const g=at('rotate');assert(g.gate&&g.covered&&g.title.length>2);assert.equal(at('orientation').cash,18000200);
 console.log('PASS orientation gate only',width,height,g.title)
}else{
assert.match(at('inspect').desk,/18,000,000/);
assert.match(at('inspect').desk,en?/steer left or right/:/左右滑动方向盘/);
assert.equal(at('delivered').cash,200);assert.equal(at('delivered').count,1);
assert(at('drive').own);assert.match(at('garage').desk,en?/Thunder Track/:/雷阵履带战车/);
const start=at('drive'),turn=at('rotated');
assert.equal(turn.x,1);assert.equal(at('settled').x,0);
assert(turn.pose[3]-start.pose[3]>.55&&turn.tracks[0]>.5&&turn.tracks[1]<-.5);
assert(Math.hypot(turn.pose[0]-start.pose[0],turn.pose[2]-start.pose[2])<.1);
assert.match(at('confirm').desk,en?/150/:/送车费[\s\S]*150/);
const last=at('back');assert.equal(last.count,1);assert.equal(last.cash,50);
assert.deepEqual(last.book.map(v=>-v[1]),[150,18000000]);
console.log('PASS solo',width,height,en?'en':'zh','touch purchase, board, steer, garage, recall')
}
