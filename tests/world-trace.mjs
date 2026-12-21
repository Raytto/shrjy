// Optional powered-on diagnosis for world-stream.mjs only. Never put this
// sampler in a shipping package. Every GL poll is asynchronous; frame timing
// in the ordinary comparison runs has no probes or external process sampler.
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {join} from 'node:path';
import {writeFileSync} from 'node:fs';
import {basename} from 'node:path';

// Optional snapshots in a separate diagnostic run. The sum is the byte
// length of referenced CPU buffers, not a claim about physical GPU usage.
export function memorySnapshot(){
 const arrays=new Set(),geometry=new Set(),textures=new Set(),groups=new Map();
 let refs=0,bytes=0,texels=0;
 const add=a=>{
   const array=a?.array||a?.data?.array;
   if(!array||arrays.has(array.buffer))return;
   arrays.add(array.buffer);bytes+=array.buffer.byteLength
 };
 function image(t){
   if(!t?.isTexture||textures.has(t.source))return;
   textures.add(t.source);
   const m=t.image;
   if(m?.width&&m?.height)texels+=m.width*m.height
 }
 scene.traverse(o=>{
   const g=o.geometry;if(!g)return;
   const first=bytes;refs++;
   if(!geometry.has(g)){
     geometry.add(g);add(g.index);
     for(const a of Object.values(g.attributes||{}))add(a)
   }
   add(o.instanceMatrix);add(o.instanceColor);
   const materials=Array.isArray(o.material)?o.material:[o.material];
   for(const m of materials){
     image(m?.map);
     for(const u of Object.values(m?.uniforms||{}))image(u?.value)
   }
   const key=[o.name.replace(/-?\d+/g,'#').slice(0,42),g.type,...Object.keys(g.attributes||{})].join(' ');
   const row=groups.get(key)||[0,0,0];
   row[0]+=bytes-first;row[1]++;row[2]+=o.count||0;groups.set(key,row)
 });
 const mb=x=>Math.round(x/10485.76)/100;
 return {refs,buffers:arrays.size,geometry:geometry.size,live:renderer.info.memory.geometries,
   textures:textures.size,gpuTextures:renderer.info.memory.textures,megapixels:Math.round(texels/1e6),
   bufferMiB:mb(bytes),heapMiB:mb(performance.memory?.usedJSHeapSize||0),
   groups:[...groups].sort((a,b)=>b[1][0]-a[1][0]).slice(0,18).map(([k,[n,count,instances]])=>[k,mb(n),count,instances])}
}
export function watchView(materials=false,submit=false){
 const gl=renderer.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
 const r=n=>Math.round(n*100)/100,now=()=>performance.now();
 const data={epoch:performance.timeOrigin,hz:navigator.hardwareConcurrency||0,mem:navigator.deviceMemory||0,
   parallel:renderer.extensions.has('KHR_parallel_shader_compile'),timer:!!ext,submit,frames:[],events:[],clocks:[],gl:[],pulse:[],rafGaps:[]};
 let active=false,idx=0,interval,clock,timer,previous=now(),lastRAF=0,raw=0;
 const tickets=[];
 // Packet counts and lengths only. Keep player text, ids and session
 // material out of diagnostics, even in this disposable local room.
 const rates=data.traffic=[];
 const NativeSocket=window.WebSocket;
 if(NativeSocket)window.WebSocket=class extends NativeSocket{
   constructor(...args){
     super(...args);
     this.addEventListener('message',e=>{
       const k=Math.floor(now()/250);let row=rates.at(-1);
       if(row?.[0]!==k){row=[k,0,0,0];rates.push(row)}
       const n=e.data?.byteLength??e.data?.length??e.data?.size??0;
       row[1]++;row[2]+=n;row[3]=Math.max(n,row[3])
     })
   }
 };
 const add=(...a)=>{if(data.events.length<1024)data.events.push([r(now()),...a])};
 for(const name of ['visibilitychange','freeze','resume','fullscreenchange'])document.addEventListener(name,()=>add(name,document.visibilityState));
 for(const name of ['webglcontextlost','webglcontextrestored'])gl.canvas.addEventListener(name,()=>add(name));
 const shaderSource=gl.shaderSource;
 const draw=renderer.renderBufferDirect;
 let current=null;
 renderer.renderBufferDirect=function(c,s,g,m,o,z){
   current=o;
   const t=active&&!materials?0:now();
   try{return draw.call(this,c,s,g,m,o,z)}finally{
     if(t&&now()-t>8)data.gl.push([r(t),'first-use',r(now()-t),g.type,m.type,o.name,o.instanceMatrix?.count,m.vertexShader?.length]);
     current=null
   }
 };
 gl.shaderSource=function(shader,source){
   const family=source.includes('attribute vec4 film')?'windscreen':
     source.includes('uniform sampler2D atlas')?'atlas':source.includes('attribute vec4 lacquer')?'car':
     source.match(/#define SHADER_NAME (\w+)/)?.[1]||'unnamed';
   data.gl.push([r(now()),'shaderSource',0,source.length,family,
       [...source.matchAll(/uniform\s+\w+\s+(\w+)/g)].map(m=>m[1]).slice(-8).join(' '),
       [...source.matchAll(/^#define\s+([\w]+).*$/gm)].map(m=>m[1]).slice(0,18).join(' '),
       current&&[current.name,current.material?.type,current.material?.side,current.geometry?.type,
         current.instanceMatrix?.count,current.material?.map?.image?.width,current.material?.map?.image?.height],
       materials&&current?[current.material?.id,current.material?.transparent,current.material?.depthWrite,
         current.material?.vertexShader?.length,current.material?.fragmentShader?.length,current.position.toArray(),
         Object.keys(current.geometry.attributes).join(' '),Object.keys(current.material?.uniforms||{}).join(' '),
         current.material?.map?.colorSpace,current.material?.color?.getHex(),current.material?.blending]:null,
       materials&&[renderer.getRenderTarget()?.texture?.colorSpace??renderer.outputColorSpace,
        source.match(/linearToOutputTexel\( vec4 value \) \{ return (\w+)/)?.[1],
        source.split('').reduce((a,b)=>Math.imul(a,31)+b.charCodeAt(0)|0,0)]]);
   return shaderSource.call(this,shader,source)
 };
 for(const name of ['compileShader','linkProgram','getProgramParameter','bufferData','texImage2D','texSubImage2D']){
   const f=gl[name];
   gl[name]=function(...args){
     const s=now(),out=f.apply(this,args),d=now()-s;
     if(data.gl.length<1400&&(d>2||name==='compileShader'||name==='linkProgram')){
       data.gl.push([r(s),name,r(d),name==='bufferData'?args[1]?.byteLength||0:0])
     }
     return out
   }
 }
 const startup=new Map();
 for(const name of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','getActiveUniform',
  'getUniformLocation','getActiveAttrib','getParameter','getShaderParameter','bindVertexArray','texStorage2D','generateMipmap','checkFramebufferStatus',
  'getAttribLocation','getProgramInfoLog','getShaderInfoLog','getExtension','useProgram','uniform1i','uniform1f','uniform3f','uniformMatrix4fv',
  'bindTexture','bindBuffer','vertexAttribPointer','activeTexture','pixelStorei','texParameterf','texParameteri','getError','getUniformBlockIndex',
  'getActiveUniformBlockName','getActiveUniformBlockParameter','getUniformIndices','getActiveUniforms','getShaderPrecisionFormat','getShaderSource']){
   const f=gl[name];if(!f)continue;
   startup.set(name,f);
   gl[name]=function(...args){
     const s=now(),out=f.apply(this,args),d=now()-s;
     if(d>4)data.gl.push([r(s),name,r(d),current?.material?.type,current?.geometry?.type]);
     return out
   }
 }
 function start(){
   if(active)return;
   for(const [name,f] of startup)gl[name]=f;
   startup.clear();
   active=true;previous=now();
   const initial=previous;
   interval=setInterval(()=>{
     const t=now();if(t-previous>48)data.clocks.push([r(previous),r(t-previous),'main']);previous=t;
     // A missing RAF may leave the event loop perfectly responsive.
     // Sample older fences from the independent clock too, so absence
     // of a presentation is distinguishable from a busy GPU.
     if(tickets.length&&t-tickets[0].row[1]>38)poll();
     if((t-initial<2800||lastRAF&&t-lastRAF>34)&&data.pulse.length<2000){
       const item=tickets[0];
       data.pulse.push([r(t),tickets.length,Math.round((performance.memory?.usedJSHeapSize||0)/1048576),
         lastRAF?r(t-lastRAF):0,item?.row[0]||0,item?.f?1:0])
     }
   },25);
   try{
     const url=URL.createObjectURL(new Blob(['let t=performance.now();setInterval(()=>{const n=performance.now();postMessage([performance.timeOrigin+n,n-t]);t=n},40)'],{type:'text/javascript'}));
     try{clock=new Worker(url,{name:'QA interval'})}finally{URL.revokeObjectURL(url)}
     clock.onmessage=({data:[epoch,gap]})=>{
       const t=epoch-performance.timeOrigin,d=now()-t;
       if(d>45||gap>70)data.clocks.push([r(t),r(gap),'worker',r(d)])
     }
   }catch{add('No worker')}
 }
 function poll(){
   while(tickets.length){
     const t=tickets[0],f=t.f;
     if(f){
       const state=gl.clientWaitSync(f,0,0);
       if(state===gl.TIMEOUT_EXPIRED)break;
       if(state===gl.WAIT_FAILED)add('wait-failed');
       t.row[2]=r(now());gl.deleteSync(f);t.f=null
     }
     if(t.query){
       if(!gl.getQueryParameter(t.query,gl.QUERY_RESULT_AVAILABLE))break;
       const valid=!gl.getParameter(ext.GPU_DISJOINT_EXT);
       t.row[3]=valid?r(gl.getQueryParameter(t.query,gl.QUERY_RESULT)/1e6):-1;
       gl.deleteQuery(t.query)
     }
     tickets.shift()
   }
 }
 function begin(focus,stamp){
   if(!active)return;
   const t=now();
   if(lastRAF&&t-lastRAF>34&&data.rafGaps.length<512)
     data.rafGaps.push([r(lastRAF),r(t),r(raw),r(stamp),tickets.length]);
   lastRAF=t;raw=stamp;
   poll();
   if(tickets.length>12||!focus&&++idx%8)return;
   const row=[r(now()),0,0,0,renderer.info.programs?.length||0,tickets.length];
   data.frames.push(row);timer={row};
   if(ext){timer.query=gl.createQuery();gl.beginQuery(ext.TIME_ELAPSED_EXT,timer.query)}
 }
 function end(){
   if(!timer)return;
   if(timer.query)gl.endQuery(ext.TIME_ELAPSED_EXT);
   timer.f=gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
   if(submit||data.frames.length<24)gl.flush();
   if(!materials&&data.frames.length===8)renderer.renderBufferDirect=draw;
   timer.row[1]=r(now());tickets.push(timer);timer=null
 }
 function stop(){
   renderer.renderBufferDirect=draw;
   poll();active=false;
   for(const t of tickets){if(t.f)gl.deleteSync(t.f);if(t.query)gl.deleteQuery(t.query)}
   if(materials)data.programs=renderer.info.programs.map(p=>[p.name,p.usedTimes,p.cacheKey?.slice(-158)]);
   tickets.length=0;clock?.terminate();clearInterval(interval);return data
 }
 window.addEventListener('pagehide',stop,{once:true});
 return {start,begin,end,stop}
}

// Only include the QA host launched by this very process and its children.
// Match roles locally and write only numeric counters, not command lines.
export async function withMemory(work,fn){
 if(process.platform!=='win32'||process.env.SHRJY_WORLD_TRACE!=='1'||process.env.SHRJY_WORLD_EXTERNAL_SAMPLER==='0')return fn();
 const host=basename(process.env.SHRJY_QA_HOST||'qaHost.exe');
 if(!/^[\w.-]+\.exe$/i.test(host))throw Error('bad QA executable');
 const cmd=[
  '$ErrorActionPreference="Stop"',
  '$self='+process.pid,
  '$roots=@();$items=@();$tick=0',
  'while($tick -lt 320){',
  'if(!$items.Count -or $tick%12 -eq 0){',
  '$roots=@(Get-CimInstance Win32_Process -Filter "ParentProcessId=$self AND Name='+"'"+host+"'"+'" -Property ProcessId)',
  '$items=@()',
  'foreach($item in $roots){',
  '$items+=@([pscustomobject]@{role="host";num=$item.ProcessId})',
  'foreach($browser in (Get-CimInstance Win32_Process -Filter "ParentProcessId=$($item.ProcessId) AND Name='+"'msedgewebview2.exe'"+'" -Property ProcessId)){',
  '$items+=@([pscustomobject]@{role="view";num=$browser.ProcessId})',
  'foreach($child in (Get-CimInstance Win32_Process -Filter "ParentProcessId=$($browser.ProcessId) AND Name='+"'msedgewebview2.exe'"+'" -Property ProcessId,CommandLine)){',
  '$role="other";if($child.CommandLine -match "--type=([a-z-]+)"){$role=$Matches[1]}',
  '$items+=@([pscustomobject]@{role=$role;num=$child.ProcessId})',
  '}}}}',
  '$t=[DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds()',
  'foreach($o in $items){$p=Get-Process -Id $o.num -ErrorAction SilentlyContinue;if($p){Write-Output "$t,$($o.role),$($o.num),$($p.WorkingSet64),$($p.PrivateMemorySize64),$([long]$p.TotalProcessorTime.TotalMilliseconds)"}}',
  '$tick++;Start-Sleep -Milliseconds 500',
  '}'
 ].join('\n');
 const proc=spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',cmd],{windowsHide:true,timeout:148000});
 const done=once(proc,'close');
 let out='epoch,role,pid,working,private,cpu\n',errors='';
 proc.stdout.on('data',buf=>{out+=buf.toString()});
 proc.stderr.on('data',buf=>{errors+=buf.toString()});
 try{return await fn()}finally{
   if(proc.exitCode===null)proc.kill();await done;
   writeFileSync(join(work,'memory.csv'),out);
   if(errors)throw Error('QA process sampler '+errors.slice(0,360))
 }
}
