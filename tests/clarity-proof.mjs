// Local WebView2 proof. Use the full RAF loop, original geometry and original shader pipeline.
import {build,unpack,pack} from '../build.mjs';
import {strict as assert} from 'node:assert';
import {mkdtempSync,writeFileSync,statSync,readFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';

function inspect(){
 const gl=renderer.getContext(),device={connected:true,index:0,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))};
 const btn=i=>{device.buttons[i]={value:1,pressed:true};Controller.poll(.016);device.buttons[i]={value:0,pressed:false};Controller.poll(.016)};
 let samples=[],moving=false,paint=0;
 const displayFrame=display;
 display=t=>{const a=performance.now();displayFrame(t);paint=performance.now()-a};
 window.__record=(raw,ms)=>{
   if(gate||paused||hudPause||capturing||raw<=0)return;
   samples.push([raw,ms,budget.tier,canvas.width,canvas.height,rubble.length,paint,max(0,ms-paint)]);
   if(moving)device.axes[2]=.34*Math.cos(sim*2)
 };
 const setup=(dpr,challenge)=>{
   if(dpr){Object.defineProperty(window,'devicePixelRatio',{value:dpr,configurable:true});resize()}
   Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>true});
   Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[device]});
   if(gate)resumeUnlocked();
   soundOn=false;guard.touring=true;guard.nextIn=null;guard.trial=19;
   setHour(16,true);BasinRain.choose(1);
   Controller.poll(.016);device.axes[2]=.57;Controller.poll(.016);device.axes[2]=0;Controller.poll(.016);
   Object.assign(player,{x:-165.18,y:.08,z:191.83,a:1.15,p:.12,fly:false});
   if(challenge){acceptChallenge();guard.safe=180}
   viewCamera(.01);display(.016);
   const info=gl.getExtension('WEBGL_debug_renderer_info');
   return {size:[W,H],canvas:[canvas.width,canvas.height],native:devicePixelRatio,driver:info&&gl.getParameter(info.UNMASKED_RENDERER_WEBGL),msaa:gl.getParameter(gl.SAMPLES),anisotropy:renderer.capabilities.getMaxAnisotropy(),padActive,gate}
 };
 const mark=(name)=>{
   const rows=samples;samples=[];
   if(!name)return true;
   const n=rows.length;
   const pct=(k,p)=>rows.slice().sort((a,b)=>a[k]-b[k])[floor(p*n)]?.[k];
   const fps=n*1000/rows.reduce((t,r)=>t+r[0],0);
   return {name,n,fps:+fps.toFixed(2),interval:[pct(0,.5),pct(0,.9),pct(0,.99)],cpu:[pct(1,.5),pct(1,.9)],over34:rows.filter(r=>r[0]>34).length,
    drawP90:pct(6,.9),logicP90:pct(7,.9),canvas:[canvas.width,canvas.height],peakPieces:max(0,...rows.map(r=>r[5])),tier:budget.tier,changes:budget.chronicle.slice(-3),samples:budget.loads,gl:gl.getError(),padActive,gate}
 };
 function blast(){
   mark();strain(V(-148,8,178),6.45,12.3,false);strain(V(-148,5,185),5,12.3,false);return rubble.length
 }
 function move(){
   setHour(22,true);BasinRain.choose(2);moving=true;mark();return true
 }
 function menu(){
   moving=false;device.axes[2]=0;openMenu('settings','renderScale');
   return document.querySelector('[data-go=renderScale]')?.innerText
 }
 function change(){
   const option=document.querySelector('[data-go=renderScale]');option.focus();btn(0);
   return {label:document.querySelector('[data-go=renderScale]')?.innerText,ratio:budget.resolution,info:$('pixelReadout')?.innerText,canvas:[canvas.width,canvas.height],focus:document.activeElement?.dataset.go,gate,padActive}
 }
 window.clarity={setup,mark,blast,move,menu,change,low:()=>{adjustBudget(0,'低画质测试',true);display(.016);return [canvas.width,canvas.height]},resume:()=>{resumeUnlocked();return true}}
}
const [, ,host,w='2560',h='1305',tag='current',dpr='0',replay]=process.argv;
const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'clarity-'+tag+'-'));
console.log('Clarity proof',root);
const probe='budgetTick(raw,performance.now()-start);';
const entry=unpack(build()).replace(probe,probe+'window.__record?.(raw,performance.now()-start);');
const ix=entry.lastIndexOf('})();</script>');
assert(ix>0&&entry.includes('window.__record?.'));
writeFileSync(join(root,'test.html'),replay?readFileSync(resolve(replay)):pack(entry.slice(0,ix)+'\n('+inspect.toString()+')();\n'+entry.slice(ix)));
const steps=['clarity.setup('+Number(dpr)+','+(tag==='challenge')+')',':wait 2100','clarity.mark()',':wait 4600','clarity.mark("day")',':grab day.png','clarity.blast()',':wait 4600','clarity.mark("blast")',':grab blast.png','clarity.mark()',':wait 8700','clarity.mark("settled")',':grab settled.png','clarity.move()',':wait 5500','clarity.mark("rain")',':grab rain.png','clarity.low()',':wait 450',':grab low.png'];
if(tag!=='baseline')steps.push('clarity.menu()',':wait 350','clarity.change()',':wait 450',':grab settings.png','clarity.resume()',':wait 1000',':grab native.png','clarity.menu()','clarity.change()','clarity.change()');
writeFileSync(join(root,'steps.txt'),steps.join('\n'));
try{
 const r=spawnSync(resolve(host),['test.html','steps.txt',w,h,'profile'],{cwd:root,encoding:'utf8',timeout:170000,windowsHide:true,maxBuffer:2**22});
 writeFileSync(join(root,'proof.log'),(r.stdout||'')+(r.stderr||''));
 console.log(r.stdout?.slice(-3700));
 assert.equal(r.status,0,r.error?.message||r.stderr||r.stdout.slice(-500));
 const lines=r.stdout.trim().split(/\r?\n/);
 assert.equal(lines.pop(),'Check [[],0]');
 const rows=lines.map(line=>JSON.parse(line));
 assert(rows.shift()[1]);const info=rows.shift();assert.deepEqual(info.size,[+w,+h]);assert(info.padActive);
 const scenes=rows.filter(row=>row?.name);assert.equal(scenes.length,4);
 for(const s of scenes){assert.equal(s.gl,0);assert(s.n>5&&s.padActive&&!s.gate);assert(statSync(join(root,s.name+'.png')).size>5000)}
 assert(scenes[1].peakPieces>0);
 if(tag!=='baseline'){
  const choices=rows.filter(row=>row?.label);
  assert.deepEqual(choices.map(x=>x.ratio),[1,2,0]);
  assert(choices.every(x=>x.gate==='pause'&&x.padActive&&x.focus==='renderScale'&&x.info?.includes(x.canvas.join('×'))));
  if(w*h*info.native**2<=4200000)assert.deepEqual(choices[0].canvas,[Math.floor(w*info.native),Math.floor(h*info.native)])
 }
 console.log('PASS',tag)
}finally{await rm(join(root,'profile'),{recursive:true,force:true,maxRetries:12,retryDelay:148})}
