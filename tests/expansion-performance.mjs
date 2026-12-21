// Off-screen WebView2. All state is private to a local HTML copy.
// Use the same machine, view, detail, time step, display path and sample
// length. Pass a prior offline HTML as the second argument to compare.
import {build,pack,unpack} from '../build.mjs';
import {readFileSync,mkdtempSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';

function measure(){
 capturing=true;soundOn=false;
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
 const boot=performance.now(),f=v=>Math.round(v*100)/100;
 const common=[
  ['D4',-164,94,38,-76,3,16],
  ['皇庭国际',-707,-1531,42,-864,-1654,69],
  ['世纪城',-314,-2038,104,38,-1994,28],
  ['公园雨夜',-124,347,10,-104,254,9,21]
 ];
 const expansion=[
  ['海洋公园',-53,5254,54,-183,4993,9],
  ['云树与白玉台',333,8473,97,385,8633,29],
  ['麓湖',-885,8745,34,-963,8583,8],
  ['西博城',175,13022,91,569,13069,26],
  ['兴隆湖',-33,15271,33,250,15413,6],
  ['南湾',-61,18833,48,62,19033,8],
  ['龙泉山',21681,-1338,321,21889,-1434,265],
  ['大安桥路',4152,-1004,68,4515,-1191,36],
  ['回到D4',-164,94,38,-76,3,16]
 ];
 window.perfStart=()=>{
   const elapsed=performance.now();
   beginGame(false,0,true);closeSheet(false);leaveLook(false);
   adjustBudget(3,'repeatable scene',true);
   return {boot:f(boot),begin:f(performance.now()-elapsed),canvas:[canvas.width,canvas.height],tier:budget.tier,
     gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'',maxTexture:gl.getParameter(gl.MAX_TEXTURE_SIZE),
     heap:performance.memory?.usedJSHeapSize,marks:CDPlaces.stats().locations};
 };
 const statsOf=a=>{
    const s=[...a].sort((a,b)=>a-b),at=p=>f(s[min(s.length-1,floor(s.length*p))]);
    return [f(s.reduce((x,y)=>x+y)/s.length),at(.5),at(.95),at(.999)]
 };
 window.samplePhase=id=>{
   const [label,x,z,y,a,b,h,hour=13]=common.concat(expansion)[id],start=performance.now();
   window.phaseData=null;
   Object.assign(player,{x,y:y-1.72,z,fly:true,ground:false,a:atan2(a-x,z-b),p:0,vx:0,vy:0,vz:0});
   BasinRain.choose(hour===21?2:1);setHour(hour,true);
   function paint(i){
      stepGame(1/60,false);
      director={cam:V(x+sin(i*.023)*8,y,z+cos(i*.023)*7),tar:V(a,h,b),fov:60,cinema:true};
      try{display(1/60)}finally{director=null}
   }
   // Measure the first display including any synchronous shader work.
   // Let the streamer finish, then take a separate smooth-scroll trace.
   const px=new Uint8Array(4),fence=()=>gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
   paint(0);fence();
   const first=performance.now(),cold=f(first-start);
   let drain=0;
   while(CDRoads.stats().queued&&drain<190){CDRoads.update(x,z,y);drain++}
   const load=f(performance.now()-first);
   for(let k=0;k<10;k++)paint(k);
   fence();
   const times=[],cost=[],tri=[],calls=[],steps=120;
   let then=0,warm=8;
   function tick(stamp){
     try{
       // The frame stamp queued before synchronous loading covers the
       // *previous* navigation. Give the compositor eight real turns and
       // keep the cold load and queue figures separate from steady frames.
       if(warm>0){paint(18-warm--);then=stamp;return requestAnimationFrame(tick)}
       const t=performance.now();paint(18+cost.length);
       const time=performance.now()-t;
       if(then>0){times.push(stamp-then);cost.push(time);
          tri.push(renderer.info.render.triangles);calls.push(renderer.info.render.calls)}
       then=stamp;
       if(cost.length<steps)return requestAnimationFrame(tick);
       fence();
       const stream=CDRoads.stats();
       const lost=[stat,greens,pillars,street,hills,farfield].reduce((x,b)=>x+(b.loss||0),0);
       const missed=times.filter(n=>n>=23).length;
       window.phaseData={label,cold,load,drain,frames:times.length,hz:f(1000*times.length/times.reduce((x,y)=>x+y)),missed,
          interval:statsOf(times),cpu:statsOf(cost),tri:statsOf(tri),calls:statsOf(calls),
          tiles:stream.near+stream.mid+stream.far,mebibytes:f(stream.bytes/1048576),queued:stream.queued,
          lost,gl:gl.getError(),rain:BasinRain.read().slice(0,3),heap:performance.memory?.usedJSHeapSize};
     }catch(e){window.phaseData={error:e.stack}}
   }
   requestAnimationFrame(tick);return null
 };
}
const folder=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'map-perf-'));
const host=process.argv[2],prior=process.argv[3],current=process.argv[4];
console.log(folder);
function bench(name,html,count){
 const hash=createHash('sha256').update(html).digest('hex');
 const source=unpack(html).replace('\n})();</script>',()=>'\n('+measure+')();\n})();</script>');
 assert(source.includes('window.samplePhase='));
 const file=join(folder,name+'.html'),script=join(folder,name+'.txt');
 const lines=['perfStart()'];
 for(let i=0;i<count;i++)lines.push('samplePhase('+i+')',':until window.phaseData','window.phaseData');
 writeFileSync(file,pack(source));writeFileSync(script,lines.join('\n'));
 const proc=spawnSync(host,[file,script,'1152','648',join(folder,'profile-'+name)],{timeout:420000,encoding:'utf8',windowsHide:true});
 if(proc.error)throw proc.error;
 writeFileSync(join(folder,name+'.log'),proc.stdout+'\n'+proc.stderr);
 const raw=proc.stdout.trim().split(/\r?\n/);
 assert.equal(proc.status,0,raw.at(-1));
 assert.equal(raw.at(-1),'Check [[],0]');
 const [env,...results]=raw.slice(1,-1).map(s=>JSON.parse(s));
 assert.equal(results.length,count);assert.equal(env.tier,3);
 console.log(name,hash,env.boot,env.begin,env.canvas,env.gpu);
 for(const row of results){
   assert(!row.error,row.error);
   assert.equal(row.gl+row.lost+row.queued,0);
   assert.equal(row.frames,120);
   console.log(name,row.label,row.hz,row.interval[2],row.cpu[2],row.tri[1],row.calls[1],row.mebibytes,row.cold,row.load)
 }
 writeFileSync(join(folder,name+'.json'),JSON.stringify({hash,env,results},null,2))
}
if(prior&&prior!=='-')bench('before',readFileSync(prior,'utf8'),4);
bench('candidate',current?readFileSync(current,'utf8'):build(),13);
