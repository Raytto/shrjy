// Local WebView2 only. Real tile streaming, real collision and real key
// handling. Observer and camera framing are injected into a scratch copy.
import {build,pack,unpack} from '../build.mjs';
import {mkdtempSync,mkdirSync,writeFileSync,statSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';

function watch(){
 capturing=true;soundOn=false;
 const R=CDRoads,{OldCourts:C,OldShops:S,WalkUpPlan:A}=R.viewCourts;
 const errors=[],views=[],walls=new WeakMap(),add=C.attach,drop=C.remove;
 C.attach=(g,b,...rest)=>{
   const c=add(g,b,...rest);if(c)walls.set(b,c);return c
 };
 C.remove=b=>{walls.delete(b);drop(b)};
 const ok=(v,why)=>{if(!v)errors.push(why)};
 const key=(code,down=true)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 function frames(n){for(let i=0;i<n;i++)simulate(1/60)}
 function ready(){
   beginGame(false,0,true);closeSheet(false);leaveLook(false);resumeUnlocked();modeCam=0;
   Object.assign(guard,{touring:true,learn:false,nextIn:null});
   BasinRain.choose(1);setHour(13,true);mutedUI=true;syncUI();adjustBudget(3,'courts QA',true);
   return [W,H,renderer.getContext().getError()]
 }
 function tiles(x,z,y){
   let n=0;
   do{R.update(x,z,y);n++}while(R.stats().queued&&n<160);
   CDPlaces.update(x,z,y);
   for(let i=0;i<68;i++){
     R.update(x,z,y);R.detail(Infinity);
     if(i>2&&!R.walkUps.queued)break
   }
 }
 function find(id){
   const [x,z]=R.footprintCenter(id);
   R.viewCourts.ensureLots(x,z);
   let b;
   R.nearLots(x,z,2,p=>{if(p.key===id)b=p});
   if(!b)throw Error('No streamed home '+id);
   return b
 }
 function move(p,u,d){
   const [x,,z]=A.point(p,u,0,-d);
   Object.assign(player,{x,z,y:.045,p:-.083,a:atan2(-p.uz,-p.ux),ground:true,
     vx:0,vy:0,vz:0,speed:0,stool:null,swim:false,fly:false});
   clearButtons();shadowDirty=reflectDirty=true;tiles(x,z,1.68);viewCamera(.07)
 }
 function walk(id,mode){
   const b=find(id),p=A.plan(b);move(p,0,5.15);
   const live=find(id),q=A.plan(live),c=walls.get(live);
   ok(c,'court inactive '+id);if(!c)return {};
   const u=mode==='gate'?0:c.w-.48;
   move(q,u,c.depth+1.67);frames(6);
   const out=()=>-A.D(q,player.x,player.z);
   const start=out(),prior=Mahjong.money(guard);
   key('KeyW');frames(55);const reach=out();
   if(mode==='gate'){
     frames(126);
     ok(out()<-.3,'walk through real gate to stair landing '+out())
   }else{
     ok(reach>c.depth+.21&&reach<c.depth+.64,'wall stopped player '+reach);
     frames(8);ok(abs(out()-reach)<.036,'stay outside wall');
     if(mode==='jump'){
       key('Space');frames(5);key('Space',false);frames(36);
       ok(out()<c.depth-.09,'cleared low wall '+out())
     }
   }
   key('KeyW',false);frames(5);viewCamera(.26);display(.023);
   ok(Mahjong.money(guard)===prior,'walk changed wallet');
   return {start,reach,end:out(),y:player.y,wall:c.depth}
 }
 function shot(id,kind,u,d,h,U,D,H,hour,fov){
   const b=find(id),p=kind==='shop'?S.plan(b):A.plan(b);
   setHour(hour,true);BasinRain.choose(1);move(p,u,d);
   const target=find(id),live=kind==='shop'?S.plan(target):A.plan(target);
   const at=(u,d,h)=>V(...A.point(live,u,h,-d));
   const cam=at(u,d,h),tar=at(U,D,H);
   const gate=walls.get(target);
   if(kind==='shop'){
     const mesh=[...R.tiles.values()].some(t=>t.mesh?.children.some(m=>m.name==='街铺 '+live.id));
     ok(mesh,'missing shop '+live.id)
   }else if(kind==='court')ok(gate,'missing gate '+id);
   director={cam,tar,fov,cinema:true};
   try{display(.022);display(.017)}finally{director=null}
   return {id,kind,wall:gate?.depth,shop:kind==='shop'?live.id:'',grid:[player.x,player.z],hour}
 }
 function run(name,id,kind,...args){
   try{
     if(name==='tablet')adjustBudget(1,'low detail street',true);
     const detail=['gate','wall','jump'].includes(kind)?walk(id,kind):shot(id,kind,...args);
     const gl=renderer.getContext(),err=gl.getError(),st=R.stats(),room=R.walkUps.stats();
     const row={name,...detail,gl:err,tier:budget.tier,mb:st.bytes/1048576,calls:renderer.info.render.calls,
       triangles:renderer.info.render.triangles,homes:room.live,closeTris:room.triangles};
     ok(!err&&!gl.isContextLost()&&!gate&&!paused,'scene '+name);
     if(name==='tablet'||name==='short-gate')ok(budget.tier===1&&W<=844,'handheld detail '+name);
     views.push(row);return row
   }catch(e){errors.push([name,e.stack]);return e.message}
 }
 return {ready,run,finish:()=>JSON.stringify({views,errors})}
}

const a='l-46.-298.0p',b='l-46.-298.3o',c='l-66.-305.2r',d='l-31.-298.31',e='l-26.-394.49';
const stages=[
 ['gate-front',a,'court',-1,6.84,1.68,0,0,2.22,13.7,68],
 ['flowerbeds',a,'court',3.7,4.77,1.48,1.65,1.35,.87,13.7,66],
 ['wall-contact',a,'wall'],['wall-jump',a,'jump'],['gate-entry',a,'gate'],
 ['tea-lane',b,'shop',-8,4.24,1.72,1.3,.27,2.12,13.2,62],
 ['shopfront',b,'shop',-1.82,5.26,1.63,0,0,2.69,13.2,62],
 ['lanterns',b,'shop',4.18,4.2,1.62,0,.33,2.46,19.7,66],
 ['door',c,'court',1.63,7.41,1.69,0,.1,2.07,12.9,69],
 ['sills',c,'court',-4.8,6.1,2.2,0,0,4.3,12.9,64],
 ['cement',d,'court',-3.26,7.23,3.2,1.61,1.26,1.19,13,67],
 ['block',d,'aerial',4,6.45,19,-2,4,.45,13.3,72],
 ['lane',e,'shop',8.1,3.62,1.68,-6.6,.48,1.841,14,69],
 ['tablet',e,'shop',6.17,4.93,1.63,1.09,.34,2.43,14,62],
 ['short-gate',e,'court',-2.26,5.24,1.69,1,.66,1.24,14,68]
];
const root=process.env.CWW_JOB_RUNTIME||tmpdir();mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'courts-')),host=resolve(process.argv[2]||'tools/film/previewHost.exe');
const html=unpack(build()).replace('return {init,nearLots,segments,','return {viewCourts:{OldCourts,OldShops,WalkUpPlan,ensureLots},init,nearLots,segments,');
const end='\n})();</script>';assert(html.includes(end)&&html.includes('viewCourts:{OldCourts'));
const steps=['(window.checkCourts=window.watchForTests()).ready()',...stages.flatMap(q=>[
   ...(q[0]==='tablet'?[':viewport 844 390',':wait 130']:[]),'checkCourts.run(...'+JSON.stringify(q)+')',':wait 86',':grab '+q[0]+'.png']),'checkCourts.finish()'];
writeFileSync(join(dir,'game.html'),pack(html.replace(end,()=>'\nwindow.watchForTests='+watch.toString()+';'+end)));
writeFileSync(join(dir,'steps.txt'),steps.join('\n')+'\n');
console.log('Courts',dir);
const proc=spawnSync(host,['game.html','steps.txt','1152','648','profile'],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:154000,maxBuffer:4e6});
writeFileSync(join(dir,'run.log'),proc.stdout+'\n'+proc.stderr);
assert.ifError(proc.error);assert.equal(proc.status,0,proc.stdout.slice(-600));
const raw=proc.stdout.split(/\r?\n/).find(s=>s.startsWith('"{')&&s.includes('views'));
assert(raw,proc.stdout.slice(-670));
const result=JSON.parse(JSON.parse(raw));
writeFileSync(join(dir,'evidence.json'),JSON.stringify(result,null,2));
assert.deepEqual(result.errors,[]);
assert.deepEqual(result.views.map(r=>r.name),stages.map(s=>s[0]));
assert(proc.stdout.includes('Check [[],0]')&&!proc.stdout.includes('ERROR'));
for(const [name] of stages)assert(statSync(join(dir,name+'.png')).size>1024);
console.log('PASS',result.views.length,'WebGL views, walking and jumping');
