// node tests/spawns-map.mjs <previewHost.exe>
// Check the server's full shortlist, including backup sites, in an offline
// client. No hosted page, account, network connection or SMS is needed.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {build,pack,unpack} from '../build.mjs';
import {parkSites,corridorSites} from '../hosting/online/spawns.mjs';
import hospitals from '../hosting/online/hospitals.mjs';

function fixture(sites,hospitals){
 capturing=true;soundOn=false;
 window.checkSpawns=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);
   HospitalNet.set(hospitals);
   // Signed distance to the nearest ground-level driving strip, measured
   // along the actual polyline. Avoid the centre of a lane even on bends.
   function roadside(x,z){
     let gap=Infinity,id;
     for(const r of RoadReal.roads)for(let i=1;i<r.pts.length;i++){
       const [u,v]=r.pts[i-1],dx=r.pts[i][0]-u,dz=r.pts[i][1]-v;
       const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1),0,1);
       const d=hypot(x-u-dx*t,z-v-dz*t)-r.drive/2;
       if(d<gap){gap=d;id=r.id}
     }
     return {id,gap}
   }
   const dry=(x,z)=>!overWater(x,z)&&currentAt(x,z).h<=.1;
   function test({x,y,z,a}){
     Object.assign(player,{x,y,z,a,fly:false,ground:true});
     CDRoads.update(x,z,3);CDPlaces.update(x,z,3);
     const landing=MapLanding.mark(x,z)?.d;
     const exact=!!landing&&!landing.blocked&&!landing.swim&&hypot(landing.a-x,landing.b-z)<.01;
     const clear=!obAt(x,y,z,1.3,2.45,.18)&&!CDRoads.onRoad(x,z,0);
     let floor=true;
     for(const dx of [-1,0,1])for(const dz of [-1,0,1]){
       const X=x+dx,Z=z+dz;
       if(!dry(X,Z)||!(abs(floorAt(X,y,Z)-y)<.1))floor=false
     }
     let exits=0;
     for(let i=0;i<8;i++){
       const p={x,y,z},dx=.3*sin(i*PI/4),dz=-.3*cos(i*PI/4);
       for(let k=1;k<=24;k++){
         cross(p,dx,dz);p.y=floorAt(p.x,p.y,p.z);
         if(!dry(p.x,p.z)||abs(p.y)>.15||hypot(p.x-x-dx*k,p.z-z-dz*k)>.01)break;
         if(k===24)exits++
       }
     }
     return {x,z,exact,clear,floor,exits,...roadside(x,z)}
   }
   const [first,second]=sites;
   const sight=[first,second].every((p,i)=>{
     const q=i?first:second,dx=q.x-p.x,dz=q.z-p.z,len=hypot(dx,dz);
     return !scanRay(V(p.x,p.y+1.6,p.z),V(dx/len,0,dz/len),len,false)?.o
   });
   return {origin:[courtStart.x,courtStart.y,courtStart.z,courtStart.a],sight,checks:sites.map(test)}
 }
}

const sites=[...parkSites,...corridorSites];
const base=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'spawnpoints');
mkdirSync(base,{recursive:true});
const work=mkdtempSync(join(base,'map-')),page=join(work,'scene.html'),script=join(work,'steps.txt');
const source=unpack(build()),end='\n})();</script>';
assert.ok(source.includes(end));
const inject='\n('+fixture+')('+JSON.stringify(sites)+','+JSON.stringify(hospitals)+');';
writeFileSync(page,pack(source.replace(end,()=>inject+end)));
writeFileSync(script,'checkSpawns()');
const run=spawnSync(process.argv[2],[page,script,'960','540',join(work,'profile')],{encoding:'utf8',windowsHide:true,timeout:120000});
if(run.error)throw run.error;
writeFileSync(join(work,'log.txt'),run.stdout+'\n'+run.stderr);
console.log(work);
const lines=run.stdout.trim().split(/\r?\n/);
assert.equal(run.status,0,run.stderr||run.stdout.slice(-600));
assert.equal(lines.at(-1),'Check [[],0]');
const result=JSON.parse(lines[1]);
assert.equal(typeof result,'object',String(result));
assert.deepEqual(result.origin,Object.values(sites[0]));
assert.ok(result.sight,'D4 entrance line of sight');
assert.equal(result.checks.length,sites.length);
for(const s of result.checks){
 assert.ok(s.clear&&s.floor&&s.exact&&s.exits>=3&&s.gap>=1.8&&s.gap<9,JSON.stringify(s))
}
console.log('PASS',sites.length,'sites,',sites.length*9,'dry support samples,',
 result.checks.reduce((n,s)=>n+s.exits,0),'clear 7.2 m walks, D4 sight line, all landings exact');
