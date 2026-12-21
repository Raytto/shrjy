// Real city collision data, authoritative snapshots with synthetic timers.
// Test both rendered repairs and reconnects where the completed job is absent.
import {build,pack,unpack} from '../build.mjs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync,writeFileSync,mkdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const files=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'rubble');
mkdirSync(files,{recursive:true});
const dir=mkdtempSync(join(files,'evac-'));
console.log(dir);
function exercise(){
 capturing=true;soundOn=false;
 const rn=RubbleNet;
 window.startTrial=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   setHour(17,true);BasinRain.choose(1);rn.join();
   return CDPlaces.frontages.size
 };
 window.tryWing=i=>{
   const [k,tile]=[...CDPlaces.frontages][i],b=tile.lots[0],{x,z}=b;
   CDRoads.update(x,z,3);
   const stats={k,foot:0,car:0,resync:0,outer:0,farthest:0,failed:[]};
   const saved={...player},c=cars.find(c=>c.def&&c.def.w>1&&c.def.d>4&&!c.rig);
   for(const drive of [false,true])for(const u of [-.81,0,.81])for(const v of [-.81,0,.81]){
     const X=x+u*b.w*b.co-v*b.d*b.si,Z=z+u*b.w*b.si+v*b.d*b.co;
     const Y=u||v?1.33:5.84,r=drive?1.08:.33,h=drive?1.75:1.7;
     if(!CDPlaces.blocked(X,Y,Z,r,h))continue;
     const s=1+i*32+stats.car+stats.foot;
     rn.receive({t:'rubble.break',k,x,z,s,v:1,initial:true,d:[b.limit*536870912],left:120,pause:0,life:360,shared:true,has:true,g:1});
     if(!b.down)throw Error('missing snapshot '+k);
     if(obAt(X,Y,Z,r,h)){rn.receive({t:'rubble.done',k,s});continue}
     const start={x:X,z:Z,y:Y,vy:0,a:b.a||0};
     const e=drive?(vehicle={...start,sp:8,slip:1,def:c?.def||{w:2,d:5.4,h:1.7}}):Object.assign(player,start);
     if(drive)stats.car++;else stats.foot++;
     if(hypot(X-x,Z-z)>32)stats.outer++;
     if(s%2){rn.receive({t:'rubble.sync',live:[]});stats.resync++}
     else rn.receive({t:'rubble.done',k,s});
     const d=hypot(e.x-X,e.z-Z),floor=drive?contactY(e.x,e.z,e.y,true):floorAt(e.x,e.y,e.z,.33);
     let bad=b.down||!d||d>50.001||obAt(e.x,e.y,e.z,r,h)||abs(floor-e.y)>.8;
     if(drive)for(const f of [-.37,0,.37]){
       if(e.sp||obAt(e.x+sin(e.a)*e.def.d*f,e.y,e.z-cos(e.a)*e.def.d*f,e.def.w*.51,e.def.h))bad=true
     }
     if(bad)stats.failed.push([drive,u,v,d,floor,e.x,e.y,e.z]);
     stats.farthest=max(d,stats.farthest);vehicle=null
   }
   Object.assign(player,saved);
   return stats
 }
}
const html=unpack(build()).replace('\n})();</script>',()=>'\n('+exercise+')();\n})();</script>');
const page=join(dir,'run.html'),steps=join(dir,'steps.txt');
writeFileSync(page,pack(html));
writeFileSync(steps,['startTrial()',...Array.from({length:58},(_,i)=>'tryWing('+i+')')].join('\n'));
const run=spawnSync(process.argv[2],[page,steps,'1024','576',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:160000,maxBuffer:3e6});
writeFileSync(join(dir,'log.txt'),run.stdout+'\n'+run.stderr);
if(run.error)throw run.error;
assert.equal(run.status,0,run.stderr+' '+run.stdout.slice(-500));
const raw=run.stdout.trim().split(/\r?\n/);
assert.equal(raw.pop(),'Check [[],0]');
const n=JSON.parse(raw[1]),rows=raw.slice(2).map(JSON.parse);
assert.ok(rows.length===58&&rows.length===n);
const failures=rows.flatMap(r=>r.failed.map(f=>[r.k,...f]));
const stats=Object.fromEntries(['car','foot','outer','resync'].map(k=>[k,rows.reduce((s,r)=>s+r[k],0)]));
console.log(JSON.stringify({...stats,wings:n,failed:failures.length,farthest:Math.max(...rows.map(r=>r.farthest))}));
assert.ok(!failures.length,JSON.stringify(failures.slice(0,8)));
assert.ok(stats.foot>100&&stats.car>100&&stats.outer>1&&stats.resync>100);
console.log('PASS restored urban wings, foot, chassis, wide edges and reconnect');
