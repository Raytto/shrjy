// Repeat the city start with only the previous release's edge pass swapped.
// Usage on an isolated test host: node tests/metro-city-frames.mjs [old/edge-resolve.js]
import assert from 'node:assert/strict';
import {build,pack,unpack} from '../build.mjs';
import {readFileSync,writeFileSync,mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
const rt=process.env.CWW_JOB_RUNTIME,host=process.env.SHRJY_QA_HOST;
const folder=mkdtempSync(join(rt,'city-aa-'));console.log(folder);
function probe(){
 capturing=true;soundOn=false;
 const key=(code,on)=>dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 function start(){
   leaveLook(false);resumeUnlocked();guard.touring=true;guard.learn=false;guard.nextIn=1800;
   paused=hudPause=mutedUI=false;setHour(13.25,true);BasinRain.choose(1);adjustBudget(3,'city start',true);
   const x=player.x,z=player.z,data=[],space=renderer.outputColorSpace;
   const gl=renderer.getContext(),copy=renderer.copyTextureToTexture;
   let last=0,copies=0,maxD=0;
   renderer.copyTextureToTexture=function(...args){copies++;return copy.apply(this,args)};
   key('KeyW',true);key('ShiftLeft',true);
   function tick(t){
     try{
       if(data.length===125){key('KeyW',false);key('KeyD',true)}
       if(data.length===198){key('KeyD',false);key('ShiftLeft',false)}
       const a=performance.now();stepGame(1/60);
       data.push([last?t-last:0,performance.now()-a]);
       if(renderer.outputColorSpace!==space||renderer.getRenderTarget())throw Error('leaked renderer state');
       maxD=max(maxD,hypot(player.x-x,player.z-z));
       last=t;
       if(data.length<245){requestAnimationFrame(tick);return}
       renderer.copyTextureToTexture=copy;
       window.cityFrames={data,maxD,x,z,aa:fineEdges.active,world:antiAliasLevel(),copies,gl:gl.getError()}
     }catch(e){window.cityFrames={data,error:String(e.stack)}}
   }
   requestAnimationFrame(tick)
 }
 return {start}
}
const page=unpack(build()).replace(/\n\}\)\(\);<\/script>/,m=>'\nwindow.probeCity=('+probe.toString()+')();'+m);
const steps=join(folder,'steps.txt');
writeFileSync(steps,['probeCity.start()',':until window.cityFrames','window.cityFrames'].join('\n'));
const modes=[];
if(process.argv[2]){
 const fresh=readFileSync(new URL('../src/render/edge-resolve.js',import.meta.url),'utf8').trim();
 const old=readFileSync(process.argv[2],'utf8').trim();
 // The offline bundler removes indentation outside template literals.
 const at=page.indexOf(fresh.split('\n')[0]),end=page.indexOf('\n})();',at)+6;
 const section=page.slice(at,end);
 assert(at>0&&end>at&&old.includes('copyTextureToTexture'),'missing comparison source');
 const dedent=s=>s.replace(/\r/g,'').replace(/^[ \t]+/gm,'');
 assert.equal(dedent(section),dedent(fresh));
 modes.push(['previous',page.slice(0,at)+old+page.slice(end)])
}
modes.push(['current',page]);
const result={};
for(const [label,text] of modes){
 const path=join(folder,label+'.html');writeFileSync(path,pack(text));
 const p=spawnSync(host,[path,steps,'1024','576',join(folder,label+'-profile')],{cwd:folder,encoding:'utf8',windowsHide:true,timeout:105000,maxBuffer:5000000});
 writeFileSync(join(folder,label+'.log'),p.stdout+'\n'+p.stderr);
 assert.equal(p.status,0,p.stdout.slice(-260));
 const line=p.stdout.split(/\r?\n/).find(l=>l.includes('"data"'));
 assert(line,p.stdout.slice(-380));
 const q=JSON.parse(line);assert(!q.error,q.error);assert.equal(q.gl,0);assert.equal(q.aa,q.world);
 assert(q.maxD>.6);assert(p.stdout.includes('Check [[],'));
 const stats=(row,start)=>{
   const a=q.data.slice(start).map(v=>v[row]).sort((a,b)=>a-b);
   return [.5,.95,.99,1].map(f=>+a[Math.floor((a.length-1)*f)].toFixed(1))
 };
 result[label]={position:[q.x,q.z],maxD:q.maxD,aa:q.aa,copies:q.copies,first:q.data[0][1],interval:stats(0,1),cpu:stats(1,0),steady:stats(0,10)};
 if(label==='current')assert.equal(q.copies,0);
 console.log(label,JSON.stringify(result[label]))
}
if(result.previous){
 assert.deepEqual(result.previous.position,result.current.position);
 assert.equal(result.previous.aa,result.current.aa)
}
writeFileSync(join(folder,'summary.json'),JSON.stringify(result,null,2));
