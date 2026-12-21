// Inspect the live build without shipping source labels or absolute paths.
// The generator that created an object is evidence of its origin, not proof
// that the object matches real-world imagery. See MAP_AREAS.md.
import { build, pack, unpack } from '../build.mjs';
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

function captureSource(){
 const chain=new Error().stack.split('\n').slice(3).map(line=>line.match(/^\s*at ([A-Za-z_$][\w.$]*)\b/)?.[1]).filter(Boolean);
 const index=['realPlaces','buildMetro','resetWorld'].map(key=>chain.indexOf(key)).find(i=>i>0);
 return {group:chain[index-1]||chain[0]||'unknown',chain:chain.slice(0,index)}
}
function readScene(){
 const metre=x=>Math.round(x*1000)/1000;
 const areas=parcels.map(({x,z,w,d,H,name,kind,rot,sourceStack})=>{
   const c=Math.abs(Math.cos(rot)),s=Math.abs(Math.sin(rot)),dx=(w*c+d*s)/2,dz=(d*c+w*s)/2;
   return {...sourceStack,name,kind,x:metre(x),z:metre(z),height:metre(H),
     extent:[Math.floor(x-dx),Math.ceil(x+dx),Math.floor(z-dz),Math.ceil(z+dz)]}
 });
 const route=({name,id,width,kind,pts})=>({name,id,width,kind,pts:pts.map(row=>row.map(metre))});
 return {areas,roads:RoadReal.roads.map(route),bridges:RoadReal.bridges.map(route),riverTrace,eastBranch,
   districts:districts.map(({name,x,z,a,b})=>({name,centre:[x,z].map(metre),arrival:[a,b].map(metre)}))}
}
const host=resolve(process.argv[2]||'tools/film/previewHost.exe');
assert(existsSync(host));
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'map-areas-'));
const marker='houses.push(b);parcels.push(b);return b';
const page=unpack(build());
assert.equal(page.split(marker).length,2,'Update site() instrumentation for the current build');
const code=page.replace(marker,'b.sourceStack=('+captureSource.toString()+')();'+marker);
const ix=code.lastIndexOf('})();</script>');
assert(ix>0);
writeFileSync(join(dir,'test.html'),pack(code.slice(0,ix)+'\nwindow.sampleAreas='+readScene.toString()+';\n'+code.slice(ix)));
writeFileSync(join(dir,'steps.txt'),'window.sampleAreas()\n');
try{
 const r=spawnSync(host,['test.html','steps.txt','1024','576','profile'],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:150000,maxBuffer:16000000});
 assert.equal(r.status,0,r.error?.message||r.stderr||r.stdout.slice(-360));
 const [boot,scene,check]=r.stdout.trim().split(/\r?\n/);
 assert.equal(check,'Check [[],0]');
 assert(JSON.parse(boot)[1]);
 const result=JSON.parse(scene);
 for(const {extent} of result.areas)assert(extent.length===4&&extent.every(Number.isInteger));
 for(const group of ['parkReal','urbanFill','globalPlazas','eastBank','guixiPath'])assert(result.areas.some(p=>p.group===group),group);
 const arrays=result.areas.filter(p=>p.chain.includes('array'));
 assert(arrays.length>0);
 writeFileSync(join(dir,'areas.json'),JSON.stringify(result,null,2));
 console.log('PASS',join(dir,'areas.json'),Object.fromEntries(Object.entries(result).map(([key,rows])=>[key,rows.length])),{arrays:arrays.length});
}finally{
 await rm(join(dir,'profile'),{recursive:true,force:true,maxRetries:10,retryDelay:130})
}
