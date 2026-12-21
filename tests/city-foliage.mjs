// Visible props at the actual Junping Street report and in other world tiles.
// node tests/city-foliage.mjs <previewHost.exe>
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
function inspect(){
 const X=-1624.18,Z=-12680.72,R=CDRoads;
 const G=renderer.getContext();
 const id=o=>o?.cityProp?o.k+'#'+o.uid:(o?.parcel?.key||o?.type||'');
 const props=(x,z,r)=>{
   const set=[];region(x,z,r,o=>{if(o.cityProp&&hypot(x-o.x,z-o.z)<r)set.push(o)});
   return set
 };
 const v=()=>gameCast(camera.position,camera.getWorldDirection(V()),220,2.55,0,true,false,false).wall;
 const check=(ok,s)=>{if(!ok)throw Error(s)};
 const gl=()=>{check(!G.isContextLost()&&G.getError()===0,'GL')};
 let tree;
 function aim(a=129.5,p=.064){
   player.a=a*PI/180;player.p=p;kick=shaking=0;
   viewCamera(.12);camera.updateMatrixWorld();display(.016);gl();
   return v()
 }
 function jump(x,z){Object.assign(player,{x,z,y:0,vx:0,vy:0,vz:0,fly:false,ground:true});for(let i=0;i<60;i++){R.update(x,z,0);if(!R.stats().queued)break}CDPlaces.update(x,z,1.73)}
 function setup(){
   capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
   Object.assign(guard,{touring:true,learn:false,nextIn:null,safe:0,crit:0,rushMode:true,power:2,orbMode:false});
   mouseMode=false;modeCam=0;touchUI=false;mutedUI=false;aiming=false;aimBlend=0;
   paused=false;director=null;gate='';BasinRain.choose(1);setHour(21.83,true);
   R.update(X,Z,0);jump(X,Z);
   guard.unlocked.pulse=arsenal.pulse.hi;equip('pulse');syncUI();
   const h=aim(),n=[];
   for(let i=0;i<12;i++){const t=aim();n.push(id(t.o))}
   for(const o of props(X,Z,46)){
     const a=atan2(o.x-X,Z-o.z)*180/PI;
     if(o.type==='tree'&&abs(a-129.5)<7&&(!tree||abs(a-129.5)<abs(tree.angle-129.5)))tree={o,angle:a}
   }
   check(tree,'no foreground tree');
   return {shot:id(h.o),after:n,dist:h.d,target:id(tree.o),angle:tree.angle,xyz:[tree.o.x,tree.o.y,tree.o.z],h:tree.o.h,w:tree.o.w}
 }
 function center(){
   const {o,angle:a}=tree,d=hypot(o.x-X,o.z-Z);
   const h=aim(a,atan2(o.y-1.727+fallFX(d,2.55),d)*.91);
   return {aim:id(h.o),target:id(o),d:h.d,ground:obAt(o.x,.04,o.z)===o}
 }
 function fire(){
   const {o}=tree,s=guard.shots;
   cool=0;guard.reload=guard.finish=0;guard.clip=guard.gear.mag||30;
   fireGuard(W/2,H/2);
   for(let j=0;j<21;j++){sim+=1/60;now+=1/60;runDebris(1/60);runEffects(1/60);RubbleNet.tick(1/60)}
   display(.017);gl();
   return {shots:guard.shots-s,removed:o.dead,saved:RubbleNet.propBroken(o.k,o.uid),obstacle:obAt(o.x,.04,o.z)===o,hit:id(v().o),count:rubble.length}
 }
 function travel(){
   const {o}=tree,{k,uid}=o;
   jump(15736,-12600);jump(X,Z);
   const next=CityProps.find(k,uid);
   const gone=next?.dead;RubbleNet.reset();
   const restored=!next?.dead&&obAt(next.x,.04,next.z)===next;
   setHour(13,true);aim(tree.angle);
   return {gone,restored}
 }
 function survey(x,z){
   jump(x,z);
   const set=props(x,z,128),seen={},lost={},dupe=[],miss=[];
   for(const o of set){
     const key=id(o),t=o.roadPiece;
     seen[t]=(seen[t]||0)+1;
     if(CityProps.find(o.k,o.uid)!==o)dupe.push(key);
     if(o.type!=='tree'&&o.type!=='hedge')continue;
     for(const p of [o,...(o.over?[o.over]:[])]){
       const origin=V(p.x+p.w*.5+.19,p.y,p.z);
       const hit=scanRay(origin,V(-1,0,0),p.w+.31,false,true,b=>b!==o);
       if(hit.o!==o){
         const k=p===o?t:'crown';
         lost[k]=(lost[k]||0)+1;
         if(miss.length<6)miss.push([key,k,id(hit.o),hit.d,p.x,p.y,p.z])
       }
     }
   }
   return {x,z,seen,lost,dupe:dupe.slice(0,8),miss}
 }
 window.foliageProbe={setup,center,fire,travel,survey}
}
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'foliage-'));
const host=resolve(process.argv[2]||process.env.SHRJY_QA_HOST).replace(/qaHost\.exe$/i,'previewHost.exe');
const body=unpack(build()),idx=body.lastIndexOf('})();</script>');assert(idx>0);
writeFileSync(join(dir,'test.html'),pack(body.slice(0,idx)+'('+inspect+')();\n'+body.slice(idx)));
const calls=[],step=(code,name)=>{calls.push('foliageProbe.'+code);if(name)calls.push(':grab '+name+'.png')};
step('setup()','before');step('center()','aim');step('fire()','cut');step('travel()','return');
for(const p of [[-1624,-12681],[-1780,-12881],[-1550,-12400],[-2134,-12970],[-3211.8,-6622.55],[333,-5285],[-820,1680],[3600,-2160],[618,-13010]])step('survey('+p+')');
writeFileSync(join(dir,'steps.txt'),calls.join('\n'));
console.log(dir);
const r=spawnSync(host,['test.html','steps.txt','1036','640','profile'],{windowsHide:true,cwd:dir,encoding:'utf8',timeout:119000});
writeFileSync(join(dir,'host.log'),r.stdout+'\n'+r.stderr);
if(r.error)throw r.error;
const lines=r.stdout.trim().split(/\r?\n/),rows=lines.filter(s=>s.startsWith('{')).map(JSON.parse);
writeFileSync(join(dir,'result.json'),JSON.stringify(rows));
for(const a of lines.filter(s=>/ERROR/.test(s)))console.log(a.slice(0,220));
for(const a of rows)console.log(JSON.stringify(a).slice(0,235));
assert.equal(r.status,0);assert.equal(lines.at(-1),'Check [[],0]');assert.equal(rows.length,13);
assert(rows[0].after.every(k=>k===rows[0].shot));
assert.equal(rows[1].aim,rows[1].target);
assert(rows[2].removed&&rows[2].saved&&!rows[2].obstacle&&rows[2].shots===1);
assert(rows[3].restored&&rows[3].gone);
