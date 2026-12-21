// Run real WebGL frames and E-key interactions. No production debug API.
import { strict as assert } from 'node:assert';
import { build, pack, unpack } from '../build.mjs';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { rm } from 'node:fs/promises';

function sceneChecks(){
 capturing=true;soundOn=false;modeCam=0;beginGame(false,0,true);closeSheet(false);leaveLook(false);
 const batch=moving.find(b=>b.mesh.material?.fragmentShader?.includes('dotMark'));
 const draw=()=>{
   sim+=.34;display(.016);
   const spots=[];
   for(let i=0;i<batch.mesh.count;i++){
      const m=M();batch.mesh.getMatrixAt(i,m);
      const [x,y,z]=m.elements.slice(12,15);
      if(!m.elements.every(Number.isFinite))throw Error('non-finite marker');
      spots.push({x,y,z,ready:batch.a.getY(i),a:batch.a.getX(i)})
   }
   return spots
 };
 function face(x,z,u,v,pitch){
   Object.assign(player,{x,z,y:floorAt(x,.05,z,.1),p:pitch,a:atan2(u-x,z-v),ground:true,fly:false,swim:false,speed:0,stool:null});
   closestActors()
 }
 const tap=code=>{for(const type of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}))};
 window.checkMark=(key,hour)=>{
   setHour(hour,true);
   const ball=key==='basket';
   if(ball){
     const c=courts[0];
     face(c.x-5.5,c.z+.22,c.x,c.z,-.207);
     const marks=draw(),target=marks.find(m=>blip(m,c)<.05);
     return {key,hour,target,count:marks.length,point:projected(c.x,.05,c.z),hint:stationPrompt()}
   }
   const p=parkStops.find(p=>p.kind===key&&liveStop(p));
   if(!p)throw Error('No station '+key);
   const s=sin(p.a),c=cos(p.a);
   const offset=key==='arcade'?-2.54:0;
   const d=key==='arcade'?.7:2.52;
   face(p.px+s*d+c*offset,p.pz+c*d-s*offset,p.x,p.z,key==='arcade'?-.39:-.21);
   const marks=draw(),target=marks.find(m=>hypot(m.x-p.px,m.z-p.pz)<.05);
   return {key,hour,target,point:projected(p.px,.05,p.pz),count:marks.length,title:p.title}
 };
 window.openMark=key=>{
   const p=parkStops.find(p=>p.kind===key&&liveStop(p));
   face(p.px,p.pz,p.x,p.z,-.21);
   const match=m=>hypot(m.x-p.px,m.z-p.pz)<.05;
   const lit=draw().find(match)?.ready,aimed=nearestStop()?.kind;
   tap('KeyE');
   const opened=gate==='club'&&$('sheet').textContent.includes(p.title);
   $('clubExit')?.click();
   explodePiece(p.o,V(p.x,p.y,p.z+.06),3,false,true);
   const gone=p.o.dead&&!draw().some(match);
   return {key,lit,aimed,opened,gone}
 };
 window.testBall=()=>{
   const c=courts[0];
   face(c.x-4,c.z,c.x,c.z,-.24);
   tap('KeyE');const started=shootout?.c===c;
   const has=()=>draw().some(m=>blip(m,c)<.1);
   const quiet=!has();shotReset();
   for(const h of c.hoops)explodePiece(h.pole,V(h.x,.7,h.z),4,false,true);
   const broken=!has();
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   const m=window.checkMark('basket',13);
   return {started,quiet,broken,reset:!!m.target}
 }
}
const host=resolve(process.argv[2]||'tools/film/previewHost.exe');
assert(existsSync(host));
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'interact-'));
const page=unpack(build()),ix=page.lastIndexOf('})();</script>');
assert(ix>0);
writeFileSync(join(dir,'test.html'),pack(page.slice(0,ix)+'\n('+sceneChecks.toString()+')();\n'+page.slice(ix)));
const steps=[];
for(const k of ['basket','ping','arcade','billiard','coffee'])for(const h of [13,23])
 steps.push('checkMark("'+k+'",'+h+')',':grab '+k+h+'.png');
for(const k of ['ping','arcade','billiard'])steps.push('openMark("'+k+'")');
steps.push('testBall()');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log('Interaction proof',dir);
try{
 const r=spawnSync(host,['test.html','steps.txt','1440','810','profile'],{cwd:dir,encoding:'utf8',timeout:150000,windowsHide:true});
 writeFileSync(join(dir,'proof.log'),(r.stdout||'')+(r.stderr||''));
 assert.equal(r.status,0,r.error?.message||r.stderr||r.stdout.slice(-900));
 const results=r.stdout.trim().split(/\r?\n/);
 assert.equal(results.pop(),'Check [[],0]');
 const [boot,...rows]=results.map(v=>JSON.parse(v));
 assert(boot[1]&&!boot[4].length);assert.equal(rows.length,14);
 for(const r of rows.slice(0,10)){
   assert(r.point?.in&&r.target&&r.target.a>.55&&r.count<=10,JSON.stringify(r));
   const image=readFileSync(join(dir,r.key+r.hour+'.png'));
   assert(image.readUInt32BE(16)===1440&&image.readUInt32BE(20)===810)
 }
 for(const r of rows.slice(10,13))assert(r.lit&&r.aimed===r.key&&r.opened&&r.gone,JSON.stringify(r));
 assert.deepEqual(rows.at(-1),{started:true,quiet:true,broken:true,reset:true});
 console.log('PASS 10 day/night views, 4 launches and removals, rebuild')
}finally{
 await rm(join(dir,'profile'),{recursive:true,force:true,maxRetries:12,retryDelay:140})
}
