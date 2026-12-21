// Pace the same physics solver as the continuous round trip at one 60 Hz
// physics step per actual animation callback. Leave camera, streaming,
// shadows, render passes, driving HUD and tyre contacts live throughout.
import {build,pack,unpack} from '../build.mjs';
import {readFileSync,mkdtempSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';

function capture(){
 capturing=true;soundOn=false;
 const R=CDRoads,coord=x=>Math.round(x*100)/100;
 /* route */
 const gl=renderer.getContext(),stats=a=>{
   const sorted=a.slice().sort((a,b)=>a-b);
   return [.5,.95,.99,1].map(r=>coord(sorted[min(a.length-1,floor(a.length*r))]))
 };
 window.beginLive=(target=0,warmDistance=0)=>{
   const boot=performance.now();
   // The offline title screen already bootstraps the city. A second
   // beginGame here would measure an unrelated full map reconstruction.
   if(!guard)throw new Error('game not initialized');
   closeSheet(false);leaveLook(false);guard.awaitStart=false;
   guard.touring=true;guard.nextIn=1020;guard.learn=false;
   setHour(16,true);BasinRain.choose(1);
   adjustBudget(3,'road trace',true);
   const it=expansion(['','avenue','80'],target),list=[],gaps=[],cpu=[],spikes=[];
   let jobs=0,wait=0,slowest=0,queued=0,loss=0,maxBytes=0,count=0,prev=0,lastBin=-1,last=0;
   function tick(t){
     try{
       const a=performance.now();
       let next=it.next();
       while(!next.done&&next.value.d<warmDistance)next=it.next();
       if(next.done){
         const {samples,...ride}=next.value;
         window.liveDone={ride,obstacle:window.liveObstacle,setupMs,firstFrames:gaps.slice(0,8).map(coord),steady:stats(gaps.slice(8)),frames:count,gaps:stats(gaps),main:stats(cpu),
           hz:coord(1000*gaps.length/gaps.reduce((a,b)=>a+b)),drops:gaps.filter(t=>t>24).length,
           longest:gaps.filter(t=>t>50).length,slowest,jobs,wait,queued,loss,views:list,
           streamMiB:coord(maxBytes/1048576),spikes,settled:R.stats().queued,gl:gl.getError()};
         window.liveMark=1e9;return
       }
       const {c,d}=next.value;
       if(c.lastSolid&&!window.liveObstacle){
         const o=c.lastSolid;
         window.liveObstacle={fields:Object.keys(o),...Object.fromEntries(Object.entries(o).filter(([k,v])=>['number','string','boolean'].includes(typeof v))),kind:o.streetTag?.kind};
       }
       display(1/60);
       const work=performance.now()-a;
       const gap=t-prev,bin=floor(d/1000);
       if(prev){gaps.push(gap);cpu.push(work)}
       if(prev&&gap>24)spikes.push([count,round(d),coord(gap),coord(cpu.at(-2)),R.stats().queued]);
       if(prev&&gap>slowest){slowest=coord(gap);last=round(d)}
       prev=t;count++;
       if(count%4===0||bin!==lastBin){
         const s=R.stats();
         maxBytes=max(maxBytes,s.bytes);
         queued=max(queued,s.queued);
         if(s.queued){jobs++;wait+=s.queued}
         loss=max(loss,...[stat,street,pillars,greens,hills,farfield].map(q=>q.loss||0));
         if(bin!==lastBin){
           lastBin=bin;
           list.push([round(d),round(c.x),round(c.z),round(c.sp*3.6),s.near,s.mid,s.far,s.queued,
             renderer.info.render.calls,renderer.info.render.triangles,coord(c.hull)]);
         }
       }
       window.liveMark=count;window.liveMetres=round(d);window.lastSlowdown=last;
       requestAnimationFrame(tick)
     }catch(e){window.liveDone={error:e.stack};window.liveMark=1e9}
   }
   const setupMs=coord(performance.now()-boot);
   window.liveMark=0;requestAnimationFrame(tick);
   return [canvas.width,canvas.height,budget.tier]
 }
}
const raw=readFileSync(new URL('./chengdu-expansion.js',import.meta.url),'utf8').replace(/\r/g,'');
const code=raw.slice(raw.indexOf('function expansion('),raw.indexOf(" try{\n   for(const name of mode==="))
 .replace("requested='70',scenery])","requested='70',scenery],targetDistance)")
 .replace('function run(test){','function* run(test){')
 .replace('goal=total-35','goal=targetDistance||endTurn+550')
 .replace('stepRoadCar(c,dt,true,0)','stepRoadCar(c,dt,true,0);yield {c,d}')
 .replace('min(peak,peakBack)<min(speed*.75,50)','peak<min(speed*.75,50)')
 +'\n return run(mode);\n}\n';
assert(!code.includes('function eastRoutes(')&&code.includes('yield {c,d}')&&code.includes('targetDistance)'));
const probe=capture.toString().replace('/* route */',()=>code);
const page=unpack(build()).replace('\n})();</script>',()=>'\n('+probe+')();\n})();</script>');
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'drive-live-')),name=join(dir,'game.html'),script=join(dir,'live.txt');
console.log(dir);
const warmup=Number(process.argv.find(x=>x.startsWith('--from='))?.split('=')[1])||0;
const distance=Number(process.argv[3])||0,steps=['beginLive('+distance+','+warmup+')'];
for(let i=360;i<=27000;i+=360){
 steps.push(':until window.liveMark>='+i,'[window.liveMark,window.liveMetres]');
 if(process.argv.includes('--shots')&&[360,720,1080,1800,2520,2880,3600,4680,7200,10440,14400].includes(i)&&(!distance||i<distance+560))steps.push(':grab '+join(dir,'drive-'+i+'.png'));
}
steps.push('window.lastSlowdown','window.liveDone');
writeFileSync(name,pack(page));writeFileSync(script,steps.join('\n'));
const host=spawnSync(process.argv[2],[name,script,'1152','648',join(dir,'profile')],{encoding:'utf8',timeout:632000,windowsHide:true});
writeFileSync(join(dir,'out.txt'),host.stdout+'\n'+host.stderr);
if(host.error)throw host.error;
const rows=host.stdout.trim().split(/\r?\n/);
assert.equal(host.status,0,rows.slice(-4).join(' '));assert.equal(rows.at(-1),'Check [[],0]');
const result=JSON.parse(rows.at(-2)),{views,spikes,...summary}=result;
if(spikes)console.log('long frames',JSON.stringify(spikes.slice(0,12)));
result.slowestAt=JSON.parse(rows.at(-3));console.log(JSON.stringify(summary),result.slowestAt);
writeFileSync(join(dir,'drive.json'),JSON.stringify(result,null,2));
assert.ok(!result.error,result.error);
const {ride}=result;
assert.ok(!ride.failed&&ride.metres>=(distance||ride.turn+100)-4);
assert.equal(ride.air+ride.wet+ride.impacts+ride.hpLoss+result.gl+result.loss,0);
if(!warmup)assert.equal(result.frames,ride.ticks);
console.log('PASS',views.length,'kilometre markers');
