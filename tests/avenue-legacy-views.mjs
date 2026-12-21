// Real local game, room disabled. Compare each new span and its neighbours
// through a local cut, a complete loss and a restore on the same page.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {tmpdir} from 'node:os';
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'legacy-'));
console.log(dir);
function trial(){
 capturing=true;soundOn=false;
 const P=CDPlaces,R=RubbleNet;
 const check=(ok,text)=>{if(!ok)throw Error(text)};
 const world=(s,u,y,v)=>V(s.x+s.c*u-s.t*v,y,s.z+s.t*u+s.c*v);
 const frame=(t,s,b)=>{
   for(const o of b.bounds){
     if(o.top-o.base<.91)continue;
     const y=(o.base+o.top)/2;
     // Exercise the 440 m convention centre from an end, not its middle.
     const axes=b.key==='a14601'?[[0,-1],[0,1]]:[[1,0],[-1,0],[0,1],[0,-1]];
     for(const [u,v] of axes){
       const x=u*o.c-v*o.t,z=v*o.c+u*o.t,w=u?o.w:o.d;
       const dir=V(s.t*z-s.c*x,0,-s.c*z-s.t*x);
       const src=world(s,o.x+(w+.84)*x,y,o.z+(w+.84)*z);
       const ray=()=>P.ray(src,dir,1.49),hit=ray();
       if(hit?.o.parcel===b&&abs(hit.d-.84)<.081)return {ray,hit,src}
     }
   }
 };
 function hash(t,b){
   let a=47,c=53;
   for(const [mesh,span] of [[t.mesh,b],[t.close,b.near]]){
     if(!mesh)continue;
     const p=mesh.geometry.attributes.position.array,v=new Uint32Array(p.buffer,p.byteOffset,p.length);
     for(let i=0;i<v.length;i++){
       if(i>=span.begin&&i<span.end)a=Math.imul(a^v[i],16777619)>>>0;
       else c=Math.imul(c^v[i],16777619)>>>0
     }
   }
   return [a,c]
 }
 function tick(dt){sim+=dt;R.tick(dt)}
 window.startTrial=()=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   mutedUI=true;syncUI();BasinRain.choose(1);setHour(14,true);
   return [...P.frontages.keys()].filter(k=>/^a14\d{3}$/.test(k)).length
 };
 window.realShot=key=>{
   R.reset();tick(.01);
   const t=P.frontages.get('a'+key),b=t.lots[0],s=P.sites.find(s=>s.plots?.includes(t));
   const {ray,hit,src}=frame(t,s,b);
   if(key===14601)check(hypot(src.x-b.x,src.z-b.z)>165,'hall end');
   camera.position.copy(src);
   const [a,c]=hash(t,b),p=hit.p;
   check(R.lotHit(b,p,8),key+' strike');
   tick(.016);
   const hole=b.ruptures?.[0],sample=R.stats().lots;
   check(!b.down&&b.ruptures?.length===1&&hypot(hole.x-p.x,hole.z-p.z,hole.y-p.y)<.018,key+' cut');
   check(ray()?.o.parcel!==b,key+' residual wall in cut');
   const [,other]=hash(t,b);
   check(other===c,key+' neighbouring span changed');
   for(let i=0;i<9&&!b.down;i++)check(R.lotHit(b,p,8),key+' repeat');
   tick(.001);
   check(b.down&&!b.ruptures?.length&&ray()?.o.parcel!==b,key+' loss');
   const panels=R.stats().lots.sheets;
   tick(.37);tick(6);tick(.2);
   const [removed,adjacent]=hash(t,b),stats=R.stats();
   check(removed!==a&&adjacent===c&&!stats.lots.sheets&&!stats.lots.animationBytes,key+' closure');
   R.reset();tick(.002);
   const [fixed,adj]=hash(t,b);
   check(fixed===a&&adj===c&&!b.down&&!b.ruptures?.length&&ray()?.o.parcel===b&&!R.stats().lots.openSurfaces,key+' reset');
   return ['hit',key,sample.cutTriangles||0,panels,+stats.volume.toFixed(3),renderer.getContext().getError(),+stats.height.toFixed(4)]
 };
 window.legacyPicture=(key,n)=>{
   const t=P.frontages.get('a'+key),b=t.lots[0],s=P.sites.find(o=>o.plots?.includes(t));
   const bridge=key===14802;
   const cam=world(s,...(bridge?[21,13,42]:[30,13,79]));
   const tar=world(s,...(bridge?[0,5,0]:[0,10,4]));
   if(!n){
     R.reset();tick(.01);
     Object.assign(player,{x:cam.x,y:cam.y,z:cam.z,fly:true,ground:false});
     for(let i=0;i<100;i++){CDRoads.update(cam.x,cam.z,cam.y);if(!CDRoads.stats().queued)break}
     P.update(cam.x,cam.z,cam.y)
   }else if(n===1){
     let p=bridge?world(s,0,2.5,26.62):world(s,0,11.4,7.1);
     camera.position.copy(cam);check(R.lotHit(b,p,8),key+' first cut');tick(.015)
   }else if(n===2){
     const p=frame(t,s,b)?.hit.p||world(s,0,7,2);
     for(let i=0;i<9&&!b.down;i++)R.lotHit(b,p,8);
     for(let i=0;i<27;i++)tick(.027)
   }else if(n===3){tick(6);tick(.2)}
   else{R.reset();tick(.02)}
   director={cam,tar,fov:64,cinema:true};
   try{display(.016);display(.016)}finally{director=null}
   return ['frame',key,n,!!b.down,R.stats().lots.sheets,renderer.getContext().getError()]
 }
}
const page=join(dir,'world.html'),steps=join(dir,'steps.txt');
const html=unpack(build()).replaceAll('\r','').replace('\n})();</script>',()=> '\n('+trial+')();\n})();</script>');
writeFileSync(page,pack(html));
const keys=[14001,14002,14013,14016,14018,14021,14022,14101,14102,14201,14301,14302,14303,14401,14402,14403,14404,14405,14406,14407,14408,14501,14502,14503,14504,14505,14601,14602,14603,14604,14701,14801,14802,14803,14901];
const sequence=['startTrial()',...keys.map(k=>'realShot('+k+')')];
if(!process.argv.includes('--quick'))for(const k of [14101,14802])for(let i=0;i<5;i++){
 sequence.push('legacyPicture('+k+','+i+')',':wait 60',':grab '+join(dir,k+'-'+i+'.png'))
}
writeFileSync(steps,sequence.join('\n'));
const r=spawnSync(process.argv[2],[page,steps,'1040','600',join(dir,'profile')],{encoding:'utf8',windowsHide:true,timeout:156000});
writeFileSync(join(dir,'raw.log'),r.stdout+'\n'+r.stderr);
if(r.error)throw r.error;
const lines=r.stdout.trim().split(/\r?\n/),bad=lines.filter(l=>l.includes('ERROR'));
assert.equal(r.status,0,r.stderr);assert.equal(lines.at(-1),'Check [[],0]');
assert.equal(bad.length,0,bad.slice(0,3).join('\n'));
const rows=lines.filter(s=>s.startsWith('[')).map(JSON.parse);
const hits=rows.filter(r=>r[0]==='hit'),frames=rows.filter(r=>r[0]==='frame');
assert.equal(hits.length,keys.length);
for(const row of hits)assert.ok(row[2]>0&&row[3]>6&&row[4]>0&&row[5]===0&&row[6]>.15,JSON.stringify(row));
for(const row of frames)assert.ok(row[3]===([2,3].includes(row[2]))&&row[5]===0,JSON.stringify(row));
console.log('Legacy PASS',JSON.stringify({buildings:hits.length,cut:hits.filter(r=>r[2]).length,sheets:hits.reduce((a,r)=>a+r[3],0),frames}));
