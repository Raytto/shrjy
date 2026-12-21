// Exercise the real street renderer, re-tessellated entry wall, resident
// floor batches, shop trim and online damage implementation in solo mode.
// Apply exact hits to the public damage API only after a live wall ray.
// See homes-damage(.mjs/-online.mjs) for weapon-triggered damage.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function inspect(){
 const R=CDRoads,{A,OldShops}=R.cutTest,N=RubbleNet,key='l-46.-265.1c';
 let b,p,s,t,u,shopU,before;
 const checks=[];
 const assertLive=(ok,msg)=>{if(!ok)checks.push(msg)};
 const at=(p,u,y,d)=>V(...A.point(p,u,y,d));
 const forward=p=>V(-p.uz,0,p.ux);
 const normal=p=>atan2(-p.uz,-p.ux);
 const layers=()=>N.stats().lots;
 const near=o=>o?.name?.startsWith('破口');
 function emit(tag,extra={}){
   const raw=[],applied=[];
   if(t.mesh)for(const m of t.mesh.children)if(m.name.includes(key)){
     raw.push(m.name);if(m.children.some(near))applied.push(m.name)
   }
   const gl=renderer.getContext().getError();
   assertLive(gl===0,tag+' GL '+gl);
   const {openSurfaces,cutTriangles,falling}=layers();
   return {tag,raw,applied,openSurfaces,cutTriangles,falling,gl,checks:[...checks],
     cuts:b.ruptures?.length??0,down:!!b.down,score:N.cutScore(key),height:player.y,...extra}
 }
 function place(pt,a,pitch=0){
   Object.assign(player,{x:pt.x,y:pt.y,z:pt.z,a,p:pitch,vx:0,vy:0,vz:0,speed:0,fly:false,swim:false,ground:true});
   modeCam=0;kick=0;mouseMode=false;shadowDirty=reflectDirty=true
 }
 function warm(n=30){
   for(let j=0;j<n;j++)R.update(player.x,player.z,player.y+1.67);
   CDPlaces.update(player.x,player.z,player.y+1.67);viewCamera(.064);display(.016)
 }
 function solid(p,u,d,y=0){
   const q=at(p,u,y,d);
   return !!obAt(q.x,y,q.z,.319,1.72,.39)
 }
 function ray(o,v,max=12){
   const q=R.ray(o,v,max);
   return {q,d:q?.d??null,key:q?.o?.parcel?.key||''}
 }
 function meshHit(o,v,limit){
   // The shipping Three subset does not include Raycaster. Independently
   // intersect the actual indexed world-space triangles, including both
   // faces of the entry overlays, without touching the game's ray path.
   let nearest=null;
   function scan(m){
     if(!m.visible||!m.geometry)return;
     const P=m.geometry.attributes.position.array,I=m.geometry.index?.array;
     for(let j=0;j<(I?I.length:P.length/3);j+=3){
       const l=3*(I?I[j]:j),n=3*(I?I[j+1]:j+1),k=3*(I?I[j+2]:j+2);
       if(m===t.mesh&&(l<b.begin||l>=b.end))continue;
       const x=P[l],y=P[l+1],z=P[l+2];
       const ax=P[n]-x,ay=P[n+1]-y,az=P[n+2]-z;
       const bx=P[k]-x,by=P[k+1]-y,bz=P[k+2]-z;
       const px=v.y*bz-v.z*by,py=v.z*bx-v.x*bz,pz=v.x*by-v.y*bx;
       const det=ax*px+ay*py+az*pz;
       if(abs(det)<1e-9)continue;
       const rx=o.x-x,ry=o.y-y,rz=o.z-z;
       const U=(rx*px+ry*py+rz*pz)/det;
       if(U<-.00001||U>1.00001)continue;
       const qx=ry*az-rz*ay,qy=rz*ax-rx*az,qz=rx*ay-ry*ax;
       const D=(v.x*qx+v.y*qy+v.z*qz)/det;
       if(D<-.00001||U+D>1.00001)continue;
       const dist=(bx*qx+by*qy+bz*qz)/det;
       if(dist>.01&&dist<limit){limit=dist;nearest=[dist,m.name]}
     }
     for(const child of m.children)if(near(child)||child.name.includes(key))scan(child)
   }
   scan(t.mesh);return nearest
 }
 function findU(plan,shop){
   const maxU=shop?plan.w:7;
   for(const sign of [1,-1]){
     for(let u=shop?2.07:3.5;u<maxU-.45;u+=.23){
       const a=u*sign;
       if(solid(plan,a,-2.3)||solid(plan,a,-.55)||!solid(plan,a,.05)||solid(plan,a,.91))continue;
       if(ray(at(plan,a,1,-2.3),forward(plan)).key===key)return a
     }
   }
   throw Error('no free test bay '+shop)
 }
 function setup(){
   let cur=null;
   const lock=a=>{cur=a;document.dispatchEvent(new Event('pointerlockchange'))};
   Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>cur});
   document.exitPointerLock=()=>lock(null);canvas.requestPointerLock=()=>lock(canvas);
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.learn=false;
   touchUI=true;mutedUI=true;capturing=true;
   BasinRain.choose(1);setHour(12.6,true);syncUI();adjustBudget(W<900?1:3,'rupture test',true);
   const [x,z]=R.footprintCenter(key);
   R.update(x,z,0);t=R.tiles.get(R.id(floor(x/R.tileSpan),floor(z/R.tileSpan)));
   b=t.lots.find(q=>q.key===key);
   p=A.plan(b);s=OldShops.plan(b);
   place(at(p,0,0,-2.3),normal(p));warm(137);
   u=findU(p,false);shopU=findU(s,true);
   place(at(p,u,0,-2.3),normal(p),-.16);warm();
   before=meshHit(at(p,u,1,-2.3),forward(p),3);
   assertLive(before,'entry surface missing before impact');
   assertLive(!paused&&!gate&&s.open&&b.h>10,'bad test plot');
   return emit('setup',{u,shopU,before})
 }
 function shoot(plan,u,y,label,power){
   const o=at(plan,u,y,-2.3),v=forward(plan);
   const initial=ray(o,v);
   if(initial.key!==key)throw Error(label+' aimed '+initial.key);
   const start=performance.now();
   const ok=N.lotHit(b,initial.q.p,power);
   const ms=performance.now()-start;
   warm(14);
   const after=ray(o,v),visible=meshHit(o,v,initial.d+.24);
   assertLive(ok&&(!after.d||after.d>initial.d+.24),label+' ray blocked');
   assertLive(!visible,label+' mesh remained '+JSON.stringify(visible));
   return emit(label,{u,y,ms,d0:initial.d,d1:after.d,visible})
 }
 function opening(){
   const out=shoot(p,u,1,'opening',8);
   assertLive(!solid(p,u,0)&&!solid(p,u,.52),'not walkable');
   assertLive(out.applied.some(v=>v.startsWith('单元门'))&&out.applied.some(v=>v.startsWith('住宅 ')),'entry layers');
   return out
 }
 function walk(){
   const key=pressed=>dispatchEvent(new KeyboardEvent(pressed?'keydown':'keyup',{code:'KeyW',bubbles:true,cancelable:true}));
   key(true);let i=0;
   while(A.D(p,player.x,player.z)<.71&&i++<126)simulate(1/60);
   key(false);for(let i=0;i<6;i++)simulate(1/60);
   warm();
   const d=A.D(p,player.x,player.z);
   assertLive(d>.65&&d<2.4&&!gate&&!paused,'movement '+d);
   return emit('walk',{d,i})
 }
 function upper(){
   place(at(p,u,0,-2.3),normal(p),.71);warm();
   const out=shoot(p,u,p.h+1.22,'upper',8);
   assertLive(out.applied.some(v=>v.startsWith('防盗网')),'uncut grille');
   assertLive(out.applied.some(v=>v.includes('2F')),'second floor');
   return out
 }
 function settle(){
   const eye=at(p,u+.8,0,-5.61),goal=at(p,u,2.67,0);
   place(eye,atan2(goal.x-eye.x,eye.z-goal.z),.17);
   for(let i=0;i<146;i++)simulate(1/60);
   warm();
   return emit('settle')
 }
 function moveAway(){
   place(at(p,0,0,-109),normal(p));warm();
   return emit('leaving')
 }
 function unloaded(){
   warm(9);const out=emit('unloaded');
   assertLive(out.raw.length===0,'entrance failed to unload');
   assertLive(N.cutScore(key)===16,'seed state lost');
   return out
 }
 function reenter(){
   place(at(p,u,0,-2.3),normal(p),.18);warm(115);
   b=t.lots.find(q=>q.key===key);p=A.plan(b);s=OldShops.plan(b);
   const visible=meshHit(at(p,u,1,-2.3),forward(p),2.54);
   assertLive(!visible&&!solid(p,u,0)&&b.ruptures?.length===2,'reopened cuts');
   return emit('reenter',{visible})
 }
 function streamAgain(){
   const prev=b,saved=JSON.stringify(b.ruptures);
   R.plan(player.x+4260,player.z,1.67,true);
   assertLive(!t.built&&!t.mesh&&!layers().openSurfaces,'distant tile retained');
   const before=performance.now();
   const barrier=solid(p,u,0),ms=performance.now()-before;
   b=t.lots.find(q=>q.key===key);
   assertLive(!barrier&&b&&prev!==b&&!t.mesh&&JSON.stringify(b.ruptures)===saved,'delayed collision replay');
   p=A.plan(b);s=OldShops.plan(b);
   warm(94);
   const visible=meshHit(at(p,u,1,-2.3),forward(p),2.54);
   assertLive(!visible&&layers().openSurfaces>0,'replayed geometry');
   return emit('streamAgain',{ms,visible})
 }
 function reset(){
   N.reset();warm();
   const out=emit('reset');
   assertLive(!b.down&&!out.cuts&&!out.openSurfaces&&solid(p,u,.05),'failed repair');
   return out
 }
 function shop(){
   place(at(s,shopU,0,-2.3),normal(s),-.11);warm(40);
   const out=shoot(s,shopU,1.04,'shop',8);
   assertLive(out.applied.some(v=>v.startsWith('街铺')),'trim unaffected');
   assertLive(!solid(s,shopU,.05),'shop blocked');
   return out
 }
 function roof(){
   const a=at(p,0,b.h+.12,.81),v=V(0,-1,0);
   place(a,normal(p),-.78);warm(75);
   const start=ray(a,v);
   if(start.key!==key)throw Error('roof '+start.key);
   N.lotHit(b,start.q.p,8);warm(27);
   const lower=ray(a,v),floor=R.lotFloor(a.x,a.y,a.z,.29);
   assertLive(Math.abs(floor-(b.h-p.h))<.04,'missing lower support '+floor);
   assertLive(Math.abs(lower.d-p.h-.12)<.05,'roof ray '+lower.d);
   const visible=meshHit(a,v,.53);
   assertLive(!visible,'roof still sealed '+visible);
   player.ground=false;
   for(let j=0;j<80;j++)simulate(1/60);
   warm(20);
   assertLive(abs(player.y-floor)<.07&&player.ground,'did not land '+player.y+' / '+floor);
   return emit('roof',{floor,d0:start.d,d1:lower.d,visible})
 }
 function collapse(){
   const a=at(p,0,b.h+1,.81),v=V(0,-1,0);
   for(const n of [8,2]){
     const hit=ray(a,v);
     if(hit.key!==key)throw Error('no floor beneath '+hit.d);
     N.lotHit(b,hit.q.p,n)
   }
   for(let j=0;j<173;j++){
     sim+=.034;now+=.034;battleEffects(.034);N.tick(.034)
   }
   place(at(p,0,0,-4),normal(p),.14);warm();
   const out=emit('collapse');
   assertLive(out.down&&out.score===18&&!out.openSurfaces&&!out.cuts&&!out.raw.length,'collapse left layers');
   return out
 }
 function finish(){
   const repaired=meshHit(at(p,u,1,-2.3),forward(p),3);
   assertLive(repaired&&Math.abs(repaired[0]-before[0])<.02,'wall not restored');
   return emit('finish',{before,repaired})
 }
 window.cr={setup,opening,walk,upper,settle,moveAway,unloaded,reenter,streamAgain,reset,shop,roof,collapse,finish}
}
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'home-gaps-'));
const host=resolve(process.env.SHRJY_QA_HOST||process.argv[2]).replace(/qaHost\.exe$/i,'previewHost.exe');
const raw=unpack(build())
 .replace('return {init,join,tick,draw,receive,reset,stats,destroy,','return {cutScore:k=>jobs.get(k)?.lot?.score||0,init,join,tick,draw,receive,reset,stats,destroy,')
 .replace('return {init,nearLots,segments,','return {cutTest:{A:WalkUpPlan,OldShops},init,nearLots,segments,');
const n=raw.lastIndexOf('})();</script>');
assert(raw.includes('cutScore:k=>')&&raw.includes('cutTest:{A:')&&n>0);
writeFileSync(join(dir,'test.html'),pack(raw.slice(0,n)+'('+inspect+')();\n'+raw.slice(n)));
const calls=[];
for(const op of ['setup','opening','walk','upper','settle','moveAway','unloaded','reenter','streamAgain','reset','shop','reset','roof','collapse','reset','finish']){
 calls.push('cr.'+op+'()');
 if(op==='moveAway')calls.push(':wait 5700');
 else if(!['unloaded','reset'].includes(op))calls.push(':wait 85',':grab '+op+'.png')
}
writeFileSync(join(dir,'steps.txt'),calls.join('\n'));
console.log(dir);
const small=process.argv.includes('--mobile');
const q=spawnSync(host,['test.html','steps.txt',small?'852':'1320',small?'393':'742','profile'],{cwd:dir,windowsHide:true,timeout:150000,encoding:'utf8'});
writeFileSync(join(dir,'host.log'),q.stdout+'\n'+q.stderr);
if(q.error)throw q.error;
const lines=q.stdout.trim().split(/\r?\n/),rows=lines.filter(x=>x.startsWith('{')).map(JSON.parse);
writeFileSync(join(dir,'result.json'),JSON.stringify(rows,null,1));
for(const l of lines.filter(s=>s.includes('ERROR')))console.log(l.slice(0,275));
for(const v of rows)console.log(v.tag,v.score,v.openSurfaces,v.cutTriangles,v.height,v.checks);
assert.equal(q.status,0);
assert.equal(lines.at(-1),'Check [[],0]');
assert.equal(rows.length,16);assert.equal(rows.at(-1).tag,'finish');
assert.deepEqual(rows.at(-1).checks,[]);
console.log('PASS 16 integrated home states')
