// Inspect the three restored districts in an unpacked, instrumented local
// build. The read-only hooks are added to the QA copy only.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {build,pack,unpack} from '../build.mjs';

function game(){
 capturing=true;soundOn=false;
 const R=CDRoads,gl=renderer.getContext();
 const fence=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
 window.reclaimStart=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.learn=false;
   tool=3;guard.slot=4;guard.orbMode=false;syncUI();
   adjustBudget(3,'restored city test',true);
   setHour(13,true);BasinRain.choose(1);
   display(.02);fence();
   return {type:'start',tier:budget.tier,gl:gl.getError(),canvas:[canvas.width,canvas.height]}
 };
 window.reclaimView=(name,x,z,a,p,y=0)=>{
   if(atlasView)closeSheet(false);
   pressed.clear();vehicle=null;modeCam=0;
   Object.assign(player,{x,z,a,p,y,vx:0,vy:0,vz:0,swim:false,fly:y>0,ground:!y,stool:null});
   shadowDirty=reflectDirty=true;
   R.update(x,z,y);
   for(let n=0;R.stats().queued&&n<260;n++)R.update(x,z,y);
   display(.02);display(.02);fence();
   const s=R.stats(),t=R.tiles.get(R.id(floor(x/448),floor(z/448)));
   // The fixed park immediately north of the survey has no streamed tile.
   return {type:'view',name,x,z,y,count:t?.footprints?.sources?.[1]?.[4]||0,
     inside:R.blocked(x,y,z,.27,1.62,.21),queued:s.queued,streamed:s.buildings,
     gl:gl.getError(),bad:renderer.info.programs.filter(p=>p.diagnostics?.runnable===false).length}
 };
 window.reclaimDoor=(name,x,z,a,depth)=>{
   const view=window.reclaimView(name,x,z,a,.045),path=[];
   for(let i=0;i<=24;i++){
     const X=x+sin(a)*i*.25,Z=z-cos(a)*i*.25;
     const y=floorAt(X,.4,Z,.28);
     path.push([y,!!obAt(X,y+.025,Z,.27,1.65,.14)])
   }
   return {...view,type:'door',depth,path}
 };
 window.reclaimCivic=()=>{
   const view=window.reclaimView('civic',-561.9,1788,-1.59,.048);
   const blocks=houses.filter(b=>/四川天府新区管委会|天府新区 · [西南]翼/.test(b.name));
   const trees=parts.filter(o=>o.type==='tree'&&o.x< -577&&o.x> -861&&o.z>1706&&o.z<1879);
   const wall=obAt(-585,.1,1787.5,.25,1.55,.18);
   const free=[];
   for(const line of [[-567,1767,-602,1767],[-567,1808,-602,1808]]){
     const [x,z,X,Z]=line;
     for(let i=0;i<=35;i++){
       const a=x+(X-x)*i/35,b=z+(Z-z)*i/35;
       if(obAt(a,.15,b,.84,1.75,.31))free.push([a,b])
     }
   }
   return {...view,type:'civic',blocks:blocks.map(b=>[b.name,b.H,b.all.length]),trees:trees.length,
     wall:wall?.type,free,counts:[stat,greens,street,pillars].map(b=>[b.mesh.count,b.cap,b.loss])}
 };
 window.reclaimMap=(name,x,z)=>{
   if(!atlasView)openAtlas();
   atlasView.center(x,z,1.45);
   const t=R.tiles.get(R.id(floor(x/448),floor(z/448)));
   return {name,type:'map',gate,count:t.footprints?.sources?.[1]?.[4]||0,gl:gl.getError()}
 }
}
const root=process.env.CWW_JOB_RUNTIME||tmpdir(),dir=mkdtempSync(join(root,'views-'));
const host=resolve(process.env.SHRJY_ROAD_HOST||join(root,'host','previewHost.exe'));
const raw=build(),script=unpack(raw),start=script.lastIndexOf('})();</script>');
assert(start>0);console.log(dir);
writeFileSync(join(dir,'game.html'),pack(script.slice(0,start)+'('+game.toString()+')();\n'+script.slice(start)));
const steps=['reclaimStart()'];
function shot(method,name,...args){
 steps.push('reclaim'+method+'(...'+JSON.stringify([name,...args])+')',':grab '+name+'.png')
}
shot('View','north-park',-626,1847,0,-.47,113);
shot('View','lanrun',-538,2220,2.28,-.53,151);
shot('View','xinchuan',660,2440,-2.01,-.34,186);
shot('View','shuangjian',5135,785,-.43,-.54,133);
shot('Door','lanrun-shop',-1036.3214,2150.2072,2.6798644,4.3);
shot('Door','xinchuan-shop',278.3729,2449.9842,-1.596874,4.3);
shot('Door','shuangjian-shop',4420.8286,160.6511,-.480136,3.34);
steps.push('reclaimCivic()',':grab civic.png');
shot('View','park',-558,1838,-1.107,-.43,77);
shot('Map','lanrun-map',-1036,2150);
shot('Map','xinchuan-map',278,2450);
shot('Map','shuangjian-map',4420,161);
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
const proc=spawnSync(host,['game.html','steps.txt','1280','720','profile'],{
 encoding:'utf8',cwd:dir,windowsHide:true,timeout:180000,maxBuffer:8e6});
writeFileSync(join(dir,'host.log'),proc.stdout+'\n'+proc.stderr);
if(proc.error)throw proc.error;
const lines=proc.stdout.trim().split(/\r?\n/);
assert.equal(proc.status,0,proc.stderr);
assert.equal(lines.at(-1),'Check [[],0]',lines.at(-1));
const rows=lines.slice(1,-1).map(l=>JSON.parse(l)).filter(Boolean);
writeFileSync(join(dir,'views.json'),JSON.stringify({hash:createHash('sha256').update(raw).digest('hex'),rows},null,2));
assert.equal(rows.length,13);
for(const row of rows){
 assert.equal(typeof row,'object',String(row));
 assert.equal(row.gl,0,row.name);
 if(row.type==='view'||row.type==='door'){
   assert.equal(row.bad,0,row.name);assert(row.streamed>100,row.name)
 }
 if(row.type==='door'){
   // Door centre starts at -2.1 m. Keep the shelf solid at depth-.47.
   const first=Math.ceil((row.depth-.47-.27+2.1)/.25);
   assert(row.count>0&&row.path.every(([y,blocked],i)=>blocked===(i>=first)&&Math.abs(y)<.2),row.name)
 }
 if(row.type==='civic'){
   assert.equal(row.blocks.length,3);assert(row.trees>50);
   assert.equal(row.wall,'wall');assert.deepEqual(row.free,[]);
   for(const [n,cap,lost] of row.counts){assert(n<cap);assert.equal(lost,0)}
 }
 if(row.type==='map')assert(row.count>0&&row.gate==='map',row.name)
}
console.log('PASS 5 aerial views, 1 civic approach, 3 door sweeps and 3 atlas views')
