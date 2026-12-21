// Bake the same dry, collision-checked recovery shoulders for the lobby.
// node tests/ward-exits.mjs <previewHost.exe> [--write]
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {build,pack,unpack} from '../build.mjs';
import RaceWard from '../hosting/online/race-ward.mjs';
import tracks from '../hosting/online/race-tracks.mjs';

const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'ward-exits-'));
function sample(){
 capturing=true;soundOn=false;
 window.verifyBanks=()=>{
   const table={};
   const round2=x=>round(x*100)/100;
   for(const course of [...Circuits.venues,GlobalTrack,...RouteCup.courses]){
     const q=RaceWard.local(course),id=course.key||course.id||'global';
     const row=table[id]=[],used=new Set();
     // Leave independent exits along the full east pit apron. These are
     // tested against the real buildings, parked fleet and track envelope.
     if(id==='kart')for(let i=course.apron[1]+2;i<course.apron[3]-2;i+=1.32)for(const x of [course.ox+11.6,course.ox+14]){
       const z=round2(i),v=RaceProtection.landing(x,z,course.level);
       if(!v||q.inside(x,v.y,z,.82))continue;
       const wide=!q.inside(x,v.y,z,3)&&RaceProtection.landing(x,z,v.y,2.94);
       row.push([x,round2(v.y),z,wide?1:0])
     }
     // The original river kart club has an east-west pit, with water
     // underneath. Test the actual apron, including parked karts.
     if(id==='legou')for(let i=course.apron[0]+2;i<course.apron[2]-2;i+=1.32)for(const z of [340.7,343.3,345.5]){
       const x=round2(i),v=RaceProtection.landing(x,z,course.level);
       if(!v||abs(v.y-course.level)>.28||q.inside(x,v.y,z,.82))continue;
       const wide=!q.inside(x,v.y,z,3)&&RaceProtection.landing(x,z,v.y,2.94);
       row.push([x,round2(v.y),z,wide?1:0])
     }
     if(id==='legou'){
       // At full occupancy several shoulder samples share the same car
       // footprint. Add independent, dry spaces on both riverbanks.
       const bays=[];
       function take(x,z){
         if(bays.some(([a,b])=>hypot(x-a,z-b)<5.4)||overWater(x,z))return;
         const v=RaceProtection.landing(x,z,.55,2.94);
         if(!v||v.y<-.08||v.y>1.15||q.inside(x,v.y,z,3.1))return;
         if(cars.some(c=>!c.dead&&abs(c.y-v.y)<2&&hypot(x-c.x,z-c.z)<5.3))return;
         row.push([x,round2(v.y),z,1]);bays.push([x,z])
       }
       for(const [a,b] of [[422,477],[315,225]]){
         const initial=bays.length;
         for(let z=a;z!==b&&bays.length-initial<16;z+=Math.sign(b-a)){
           for(let i=0;i<12;i++)take(-231+7*i,z)
         }
       }
       if(bays.length<12)throw Error('Missing independent Legou recovery bays '+bays.length)
     }
     let last;
     for(const b of q.boxes){
       if(last&&hypot(b.x-last.x,b.z-last.z)<9)continue;
       last=b;
       for(const sign of [-1,1]){
         let found=false;
         for(const step of [2.6,3.8,5,7,10,14,20,28]){
           const w=sign*(b.wide+step),x=round2(b.x-b.si*w),z=round2(b.z+b.co*w);
           if(q.inside(x,b.y,z,1.1))continue;
           const v=RaceProtection.landing(x,z,b.y);
           if(!v||q.inside(x,v.y,z,.8))continue;
           const key=round(x/3)+'.'+round(v.y/3)+'.'+round(z/3);
           const wide=!q.inside(x,v.y,z,3)&&RaceProtection.landing(x,z,b.y,2.94);
           if(!used.has(key)&&(!found||wide)){
             used.add(key);row.push([x,round2(v.y),z,wide?1:0])
           }
           found=true;if(wide)break
         }
       }
     }
   }
   return table
 }
}
const html=unpack(build()).replace('\n})();</script>',()=> '\n('+sample+')();\n})();</script>');
const page=join(dir,'map.html'),steps=join(dir,'steps.txt');
writeFileSync(page,pack(html));writeFileSync(steps,'verifyBanks()\n');
const r=spawnSync(process.argv[2],[page,steps,'1152','648',join(dir,'profile')],{
 encoding:'utf8',windowsHide:true,timeout:230000,maxBuffer:16*1024*1024});
writeFileSync(join(dir,'exits.log'),r.stdout+'\n'+r.stderr);
if(r.error)throw r.error;
assert.equal(r.status,0,dir+' '+r.stderr.slice(-320));const lines=r.stdout.trim().split(/\r?\n/);
assert.equal(lines.at(-1),'Check [[],0]',dir);
const exits=JSON.parse(lines[1]);assert.deepEqual(Object.keys(exits).sort(),Object.keys(tracks).sort());
for(const [id,q] of Object.entries(tracks)){
 const ward=RaceWard.from(q),row=exits[id];
 assert(row?.length>2,id+' missing exits '+dir);
 for(const [x,y,z,c] of row){
   assert([x,y,z].every(Number.isFinite)&&!ward.inside(x,y,z,c?2.96:.72),id+' '+[x,y,z]);
 }
 const foot=row.length,car=row.filter(v=>v[3]).length;
 const far=(wide)=>Math.ceil(Math.max(...ward.boxes.map(b=>Math.sqrt(row.reduce((d,[x,y,z,c])=>
   !wide||c?Math.min(d,(x-b.x)**2+(y-b.y)**2+(z-b.z)**2):d,Infinity)))));
 console.log(id,{foot,car,maxDistance:[far(0),far(1)]});
}
const file=new URL('../hosting/online/track-exits.mjs',import.meta.url);
const s='// Generated by tests/ward-exits.mjs. [x,y,z,vehicle clearance]\nexport default {\n'+
 Object.entries(exits).map(([k,v])=>'  '+k+':'+JSON.stringify(v)).join(',\n')+'\n};\n';
if(process.argv.includes('--write'))writeFileSync(file,s);
assert(s===readFileSync(file,'utf8').replaceAll('\r\n','\n'),'stale track exits');
console.log('PASS checked landing points',dir);
