// Local regression entry point for road geometry and the real tyre solver.
// Build probes are injected into an isolated, temporary, offline test page.
import {build,pack,unpack} from '../build.mjs';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {strict as assert} from 'node:assert';
import {tmpdir} from 'node:os';
import {Script} from 'node:vm';

const root=resolve(process.env.CWW_JOB_RUNTIME||tmpdir(),'roads');
mkdirSync(root,{recursive:true});
const work=mkdtempSync(join(root,'ride-'));
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const host=resolve(process.env.SHRJY_ROAD_HOST||join(root,'../host/previewHost.exe'));
const inputs=process.argv.slice(2);
if(!inputs.length)inputs.push('survey');
const html=unpack(build());
const routeTests=read('scenarios/chengdu-roads.js');
const solver=routeTests.slice(routeTests.indexOf('function driveLeg('),routeTests.indexOf('function loops('));
assert(solver.includes('stepRoadCar'));
const traced=process.env.CD_TRACE==='1';
const tracedSolver=traced?solver.replace('if(carWater(c))wet++;',`
if(steps%4===0){
 const data=[];
 for(const rr of fine.get(cell(c.x,c.z))?.ways||[]){
   const alongDist=along(rr,c.x,c.z),lateral=Math.abs(across(rr,c.x,c.z))/rr.half;
   if(alongDist< -2||alongDist>rr.len+2||lateral>1.1)continue;
   data.push([rr.r.id,coord(R.qa.height(rr,c.x,c.z)),coord(lateral),coord(max(0,-alongDist,alongDist-rr.len))])
 }
 (window.roadTrace??=[]).push([steps,coord(c.x),coord(c.z),coord(p.y),coord(c.y),coord(R.support(c.x,c.z,c.y,1.34)),...data])
}
if(carWater(c))wet++;`):solver;
// Keep the normal tyre/contact path. This variant adds live traffic,
 // braking for the next stop line and following the car in front.
const liveSolver=solver.replace('function driveLeg(','function liveLeg(flow,')
 .replace('0x317fa8,0,false,false','0x317fa8,2,false,false')
 .replace('ceil((goal-start)/speed*78)+100','ceil((goal-start)/min(speed,8)*80)+9200')
 .replace('||c.sp<1.6','||flow.stuck>35')
 .replace('const lead=clamp(.7*speed','const lead=clamp(.7*clamp(abs(c.sp),8,speed)')
 .replace('gas=clamp(.095+(speed-c.sp)*.43,-.75,1)','gas=flow.pilot(c,dt,p,steps)');
assert(liveSolver.includes('flow.pilot(c,dt,p,steps)'));
const body=read('chengdu-road-check.js').replace('/* source: driveLeg */',tracedSolver+'\n'+liveSolver+'\n'+read('chengdu-garage-check.js')+'\n'+read('chengdu-expansion.js'));
const tracedHtml=traced?html
 .replace('function blocked(x,y,z,r,h,step){\nif(!ready)', 'function blocked(x,y,z,r,h,step){\nwindow.roadBlock=null;\nif(!ready)')
 .replace(/function blocked\(x,y,z,r,h,step\)\{\s*window\.roadBlock=null;[\s\S]*?\n\}\nfunction nearest\(/,block=>block.replace(/return true/g,(match,i)=>{
    const info=i>block.indexOf('for(const s of q.ways)')?'s.r.id,s.r.name,s.off,s.a,s.b,s.half,along(s,x,z),across(s,x,z),height(s,x,z)':'null';
    return 'return (window.roadBlock=[x,y,z,r,h,step,'+i+','+info+'],true)'
 }))
 .replace('return {o,d,u,v,y,before}', 'return (window.chassisHit??={car:[c.x,c.y,c.z,c.a,c.sp],d,u,v,y,before,block:window.roadBlock},{o,d,u,v,y,before})'):html;
const source=tracedHtml
 .replace('return {reset,tick,owns,tour,restore,untrack,','return {qa:{create,next,advance,offset},reset,tick,owns,tour,restore,untrack,')
 .replace('return {join,reset,tick,allowed,spawn,','return {pack,join,reset,tick,allowed,spawn,')
 .replace('return {init,nearLots,segments,surveyed,','return {qa:{fine,cell,strip,road,Batch,plates,edgeSpans,merge,height,nearCurve,across,along,dist,widthAt,signals,signalStreet,signalSpeed,facePoint,clearSign,connectAt,driverRoad,bearing,axialStops},init,nearLots,segments,surveyed,')
 .replace(/\n\}\)\(\);<\/script>/,suffix=>'\n'+body+suffix);
assert(source.includes('return {qa:{fine'));
new Script([...source.matchAll(/<script>([\s\S]*?)<\/script>/gi)].at(-1)[1]);
const file=join(work,'game.html'),script=join(work,'test.txt');
const calls=[];
for(const arg of inputs){
 const request=arg.split(',');
 calls.push('window.checkRoad('+JSON.stringify(request)+')');
 if(request[0]==='guide'&&request[2]==='layerPhoto')calls.push(':wait 210',':grab '+join(work,'layerPhoto.png'));
 if(request[0]==='photo')calls.push(':wait 185',':grab '+join(work,request[1]+'.png'))
}
writeFileSync(file,pack(source));
writeFileSync(script,calls.join('\n')+'\n');
console.log(work);
const result=spawnSync(host,[file,script,process.env.CD_W||'1280',process.env.CD_H||'720',join(work,'profile')],
 {encoding:'utf8',windowsHide:true,maxBuffer:64*1024*1024,timeout:900000});
if(result.error)throw result.error;
writeFileSync(join(work,'output.log'),result.stdout+'\n'+result.stderr);
assert.equal(result.status,0,result.stderr.slice(-450));
const lines=result.stdout.trim().split(/\r?\n/).filter(Boolean);
assert(lines.at(-1)?.startsWith('Check [[],'),lines.at(-1)?.slice(0,350));
const rows=lines.slice(1,-1).map(s=>JSON.parse(s));
assert.equal(rows.length,inputs.length);
for(let i=0;i<rows.length;i++){
 const r=rows[i];
 writeFileSync(join(work,'run-'+i+'.json'),JSON.stringify(r));
 assert.ok(r&&!r.failure,r?.failure||'No result for '+inputs[i]);
 console.log(inputs[i],JSON.stringify(r.summary??r).slice(0,820));
 if(r.failed)process.exitCode=1
}
