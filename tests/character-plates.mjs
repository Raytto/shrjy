// Isolated render stage. Use the real renderer, actors, lights and contact
// shadows. Only camera position, actor placement and gestures are staged.
import {build,unpack,pack} from '../build.mjs';
import {mkdtempSync,writeFileSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
function stage(){
 capturing=true;soundOn=false;closeSheet(false);leaveLook(false);
 const {x,z}=player;
 const reset=()=>{for(const n of crowd)n.seated=true};
 const hide=document.createElement('style');
 hide.textContent='body>*:not(#characterCanvas){visibility:hidden!important}#characterCanvas{position:fixed!important;inset:0!important;display:block!important;width:100vw!important;height:100vh!important;visibility:visible!important}';
 canvas.id='characterCanvas';document.head.append(hide);
 const style=i=>WardrobeB.encode(WardrobeB.identity(WardrobeB.looks[i][1]));
 let posed=[];
 const w=innerWidth,h=innerHeight;
 renderer.setDrawingBufferSize(w,h,1);camera.aspect=w/h;
 modeCam=1;tool=3;guard.orbMode=false;
 let setup;
 viewCamera=()=>setup?.();
 renderTown=()=>{for(const p of posed)personMesh(p,p===player)};
 window.plate=k=>{
   const [kind,index]=k.split('-'),which=Number(index)||0;
   const wide=kind==='crew'||kind==='looks'||kind==='act';
   const count=wide?kind==='looks'?6:5:1;
   const az=[1.2,-1.58,-1.93,-1.04,.8,2.69][which]??1.2,y=groundAt(x,z);
   const time=kind==='act'?2.27:2.043;sim=time;setHour(11.05,true);
   const ds=wide?kind==='looks'?6.94:6.6:3.393;
   const fo=wide?33.4:37.1;
   const face=kind==='rear'?Math.PI+.44:-.32;
   const offsets=[.42,-.22,-.31,.31,.17,-.57];
   const camY=wide?1.51:1.31;
   setup=()=>{camera.position.set(x+ds*sin(az),y+camY,z+ds*cos(az));camera.lookAt(x,y+.954,z);camera.fov=fo;camera.updateProjectionMatrix();camera.updateMatrixWorld()};
   reset();posed=[];player.x=x;player.y=y;player.z=z;
   for(let i=0;i<count;i++){
     const d=(i-(count-1)/2)*(count===6?1.087:1.214);
     const px=x+d*cos(az),pz=z-d*sin(az);
     const p={character:null,characterId:null,x:px,y:groundAt(px,pz)+.004,z:pz,tilt:0,fly:false,swim:false,ground:true,speed:0,down:0,
       p:0,step:1.52,strike:0,gait:null,id:41+i,seated:false,vy:0,role:null,wave:0,panic:0};
     const a=az+(wide?offsets[i]:face);
     if(kind==='crew'){
       const job=[2,0,1,3,4][i];
       const id=[108,23,5,216,116][i];
       const look=WardrobeB.generate(id,job),colors=BModel.style(look);
       Object.assign(p,{id,jobStyle:job,role:[6,0,2,3,8][i],variant:[0,4,5,3,2][i],
         skin:colors.skin,palette:colors.coat,hair:colors.hair,pants:colors.pants,
         a,courier:i===0,wave:i===4?1:0,card:i===1||i===2?0x14b49d:0,phoneAt:0,
         wait:1,look:0,carry:[0,1,2,4,0][i],work:i===1||i===2});
     }else{
       const who=wide?i:0;
       Object.assign(p,People.profile(style(who),who),{a,outfit:wide?{}:{bag:'canvas'}});
       if(kind==='act'){
         Object.assign(p,{a:az+[-.52,-.24,.056,.4,.59][i],streetPeer:true});
         if(i===0)Object.assign(p,{speed:3.15,step:1.04});
         if(i===1)p.handset=true;
         if(i===2)p.wave=1;
         if(i===3)Object.assign(p,{strike:.146,punchSide:1});
         if(i===4)Object.assign(p,{panic:1,speed:4,step:-1.2});
       }
     }
     if(i===0&&!wide){
       guard.kit.wear={bag:'canvas'};
       Object.assign(player,p,{a:PI-a});
       posed.push(player)
     }else{posed.push(p);crowd.push(p)}
   }
   shadowDirty=reflectDirty=true;display(.016);display(.016);
   const gl=renderer.getContext();
   const result={key:k,actors:count,body:People.count(),gl:gl.getError(),lost:gl.isContextLost(),w:canvas.width,h:canvas.height};
   for(const p of posed)if(p!==player)crowd.pop();
   return result
 }
}
const host=resolve(process.argv[2]),labels=process.argv.slice(3);
if(!labels.length)labels.push('hero-3','rear-3','looks-3','crew-3','act-3');
const folder=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'B1-shots-'));
console.log(folder);
const code=unpack(process.env.SHRJY_HTML?readFileSync(process.env.SHRJY_HTML,'utf8'):build());
const end='\n})();</script>';
assert.equal(code.split(end).length,2);
writeFileSync(join(folder,'game.html'),pack(code.replace(end,()=> '\n('+stage.toString()+')();'+end)));
writeFileSync(join(folder,'steps.txt'),labels.flatMap(k=>['plate('+JSON.stringify(k)+')',':wait 180',':grab '+k+'.png']).join('\n'));
const result=spawnSync(host,['game.html','steps.txt',process.env.SHRJY_W||'1600',process.env.SHRJY_H||'900','profile'],{cwd:folder,timeout:130000,encoding:'utf8',windowsHide:true});
console.log(result.stdout,result.stderr);
assert.equal(result.status,0);
const lines=result.stdout.trim().split(/\r?\n/);
assert.equal(lines.pop(),'Check [[],0]');
assert.equal(lines.length,1+labels.length);
for(const [i,label] of labels.entries()){
 const row=JSON.parse(lines[i+1]);
 assert.equal(row.key,label);assert.equal(row.gl,0);assert(!row.lost);
 assert(row.body[1]>0);assert(readFileSync(join(folder,label+'.png')).length>30000)
}
