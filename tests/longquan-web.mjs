// node tests/longquan-web.mjs <previewHost.exe> [--small]
// Uses a local QA copy of the actual game. Vehicle physics is covered by
// routecup. This test isolates the terrain renderer by moving a camera at
// about 2 m per rendered frame along the centreline, then inspects the actual map destinations.
import {build,pack,unpack} from '../build.mjs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import {writeFileSync,mkdtempSync} from 'node:fs';
import assert from 'node:assert/strict';

function exercise(){
 capturing=true;soundOn=false;
 const dt=1/60,n=v=>Math.round(v*100)/100,now=()=>performance.now();
 const gl=renderer.getContext(),px=new Uint8Array(4);
 const fence=()=>gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
 const stats=()=>({...Longquan.stats(),tri:renderer.info.render.triangles,drawCalls:renderer.info.render.calls});
 const path=Longquan.route(true);
 const check=(a,v)=>{if(!a)throw Error(JSON.stringify(v))};
 let overhead=0;
 for(const k of ['draw','prepare','pump']){
   const run=Longquan[k];
   Longquan[k]=(...args)=>{const t=now();try{return run(...args)}finally{overhead+=now()-t}}
 }
 function pose(x,z,y,a,b,h,fov=58){
   Object.assign(player,{x,z,y:y-1.72,fly:true,ground:false,a:atan2(a-x,z-b),p:0,vx:0,vy:0,vz:0});
   director={cam:V(x,y,z),tar:V(a,h,b),fov,cinema:true};
   try{display(dt)}finally{director=null}
 }
 function speed(i){
   const p=path[i],q=path[i+23];
   pose(p.x,p.z,p.y+3.6,q.x,q.z,q.y+.4,71)
 }
 const metrics=a=>{
   const b=[...a].sort((x,y)=>x-y);
   return {median:n(b[b.length>>1]),p95:n(b[floor(b.length*.95)]),max:n(b.at(-1)),over33:a.filter(x=>x>33.4).length,over50:a.filter(x=>x>50).length}
 };
 window.startHighland=(prefetched=false,touch=false)=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   BasinRain.choose(1);setHour(15.25,true);
   if(touch){touchPinned=touchUI=true;mouseMode=false}
   adjustBudget(touch?2:3,'QA ascent',true);
   display(dt);fence();
   // Optional idle slices represent an ordinary map visit after playing
   // in the city. The default instead measures an immediate cold warp.
   if(prefetched)for(let k=0;k<96;k++)Longquan.pump(player.x,player.z,now()+2.2);
   return {size:[canvas.width,canvas.height],tier:budget.tier,prefetched}
 };
 window.enterHighland=()=>{
   const before=stats(),start=now();
   overhead=0;mutedUI=true;syncUI();
   Longquan.prepare(path[780].x,path[780].z,true);
   const prepare=n(now()-start);
   speed(780);
   const cpu=n(now()-start);fence();
   const first={prepare,terrain:n(overhead),cpu,readback:n(now()-start),before,after:stats()};
   const wall=[],render=[],terrain=[],tiles=[],fine=[],drawn=[];
   let last=0;
   function frame(stamp){
     try{
       const start=now(),raw=last?start-last:dt*1000;
       if(!last)first.paintInterval=n(start-beforeFrame);
       overhead=0;speed(780+wall.length);
       const target=min(start+13,now()+2.2);
       if(raw<42&&target>now()+.35)Longquan.pump(player.x,player.z,target);
       if(last){
         wall.push(raw);render.push(now()-start);terrain.push(overhead);
         const info=stats();tiles.push(info.coarse);fine.push(info.fine);drawn.push(info.drawn)
       }
       last=start;
       if(wall.length<180){requestAnimationFrame(frame);return}
       check(gl.getError()===0,'WebGL trace');
       window.highlandStats={first,count:wall.length,interval:metrics(wall),cpu:metrics(render),
         late:wall.flatMap((v,i)=>v>50?[[i,n(v),n(render[i]),n(terrain[i])]]:[]).slice(0,6),
         terrain:metrics(terrain),coarse:[min(...tiles),max(...tiles)],fine:[min(...fine),max(...fine)],drawn:[min(...drawn),max(...drawn)],end:stats()}
     }catch(e){window.highlandStats={error:e.message,stack:e.stack?.slice(0,340)}}
   }
   const beforeFrame=now();
   requestAnimationFrame(frame);return true
 };
 window.highlandWalk=()=>{
   try{
     mutedUI=false;syncUI();
     const locations=districts.filter(p=>p.highland);
     const rows=[];
     for(const d of locations){
       openAtlas(d.id);
       check(atlasChoice===d.id&&!$('travelBtn').disabled,['selection',d.id]);
       $('travelBtn').click();display(dt);
       const {x,z,y}=player,ob=obAt(x,y+.03,z,.435,1.81);
       const ground=floorAt(x,y,z);
       check(!ob&&abs(ground-y)<.24&&hypot(x-d.a,z-d.b)<.05,['blocked',d.short,x,y,z,ground,ob?.type,d.a,d.b]);
       if(d.longquanView)check(atLongquanView(player),['viewpoint',x,y,z]);
       rows.push([d.short,n(x),n(z),n(y)])
     }
     check(rows.length===3,['destinations',rows]);
     const p={x:21888,z:-1434,y:148};
     for(const [a,b] of [[21893,-1434],[21897.67,-1427.62],[21904,-1423]]){
       const dx=a-p.x,dz=b-p.z,count=ceil(hypot(dx,dz)/.14);
       for(let i=0;i<count;i++){cross(p,dx/count,dz/count);p.y=floorAt(p.x,p.y,p.z)}
       check(hypot(p.x-a,p.z-b)<.16,['walk',p.x,p.z,p.y,a,b])
     }
     return {locations:rows,walk:[n(p.x),n(p.y),n(p.z)]}
   }catch(e){return {error:e.message,stack:e.stack?.slice(0,240)}}
 };
 window.highlandShot=(...args)=>{
   try{
     const [x,z]=args;
     mutedUI=true;syncUI();Longquan.prepare(x,z,true);
     // These are stills, separate from the unassisted frame trace.
     for(let k=0;k<56;k++)Longquan.pump(x,z,now()+2);
     pose(...args);pose(...args);fence();
     check(gl.getError()===0,'WebGL still');
     return stats()
   }catch(e){return {error:e.message,stack:e.stack?.slice(0,260)}}
 }
}
const small=process.argv.includes('--small');
const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'longquan-'));
const html=unpack(build()).replace('\n})();</script>',()=> '\n('+exercise.toString()+')();\n})();</script>');
const page=join(root,'game.html'),script=join(root,'calls.txt');
const shots={
  bends:[20739,-691,264,20973,-839,78,57],
  folds:[21195,-1231,295,21462,-1070,125,54],
  lookout:[21912,-1419,155,21888,-1433,150,61],
  valley:[21888,-1434,149.72,21770,-1237,135,68],
  ridge:[23454,140,374,22203,-705,146,63],
  approach:[19718,-1359,19,19838,-1438,7,62],
  grade:[20895,-883,66,20852,-863,63,63]
};
writeFileSync(page,pack(html));
const commands=['startHighland('+process.argv.includes('--warm')+','+small+')',':wait 270','enterHighland()',':until !!window.highlandStats','window.highlandStats','highlandWalk()'];
for(const [label,args] of Object.entries(shots)){
 commands.push('highlandShot('+args.join(',')+')',':wait 170',':grab '+join(root,label+'.png'))
}
writeFileSync(script,commands.join('\n')+'\n');
const p=spawnSync(process.argv[2],[page,script,...(small?['812','390']:['1440','810']),join(root,'profile')],{encoding:'utf8',windowsHide:true,timeout:155000});
if(p.error)throw p.error;
writeFileSync(join(root,'report.txt'),p.stdout+'\n'+p.stderr);
console.log(root,p.status,p.stderr.slice(-350));
const lines=p.stdout.trim().split(/\r?\n/);
for(const line of lines)console.log(line.slice(0,900));
assert.equal(p.status,0);
assert.equal(lines.at(-1),'Check [[],0]');
const reports=lines.filter(v=>v.startsWith('{')).map(v=>JSON.parse(v));
assert.ok(reports.some(v=>v.count===180)&&reports.some(v=>v.locations?.length===3));
assert.ok(!reports.some(v=>v.error));
assert.ok(reports.find(v=>v.count===180).first.before.drawn===0);
console.log('PASS mountain view, 180 frames, 3 destinations and terrace crossing');
