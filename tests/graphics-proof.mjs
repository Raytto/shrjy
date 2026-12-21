// Windows WebView2. Exercise the same shader, canvas and game actions as the standalone build.
import {build,unpack,pack} from '../build.mjs';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';

function inspect(){
 const gl=renderer.getContext();
 function setup(){
   Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>true});
   if(gate)resumeUnlocked();
   soundOn=false;guard.touring=true;guard.nextIn=null;
   setHour(23,true);BasinRain.choose(1);
   viewCamera(.01);display(.016);
   return {mode:'device',size:[W,H],samples:gl.getParameter(gl.SAMPLES),rgba:[...gl.getInternalformatParameter(gl.RENDERBUFFER,gl.RGBA8,gl.SAMPLES)],depth:[...gl.getInternalformatParameter(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,gl.SAMPLES)],gl:gl.getError()}
 }
 function lampsInMotion(){
   // Inspect a vertical strip through the centre line in vehicle space. No streetlamps
   // or other traffic in this fixture. Only the driver's own light should reach the strip.
   const w=96,strip=new T.WebGLRenderTarget(w,1,{depthBuffer:false});
   const pass=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
   const v=V(),mat=new T.ShaderMaterial({uniforms:{...uniforms,origin:{value:v}},depthWrite:false,depthTest:false,
     vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
     fragmentShader:sampleShadow+'uniform vec3 origin;void main(){gl_FragColor=vec4(cityLight(origin-vec3(0.,0.,.2*gl_FragCoord.x)),1.);}'});
   const face=new T.Mesh(new T.PlaneGeometry(2,2),mat);face.frustumCulled=false;pass.add(face);
   const car=vehicle,t=sim,cam=camera.position.clone();
   const c={x:20400,z:0,y:0,a:0,def:{d:4.8},hull:1,hullMax:1,sp:31.2};
   cars.push(c);vehicle=c;skyTime.paint=-1;
   const pixels=new Uint8Array(w*4),last=new Uint8Array(w*4);
   let peak=0,jump=0,badFrames=0,rolled=-1;
   try{
     for(let j=0;j<60;j++){
       c.z=-j*c.sp/60;sim=t+j/60;camera.position.set(c.x,3,c.z+5);
       paintLampAtlas(1);
       v.set(c.x,0,c.z-c.def.d/2);renderer.setRenderTarget(strip);renderer.render(pass,lens);
       renderer.readRenderTargetPixels(strip,0,0,w,1,pixels);
       let delta=0;
       for(let i=1;i<pixels.length;i+=4){
         peak=max(peak,pixels[i]);
         if(j)delta=max(delta,abs(pixels[i]-last[i]))
       }
       jump=max(delta,jump);badFrames+=delta>8;last.set(pixels)
     }
     c.roll=PI*.5;paintLampAtlas(1);
     renderer.render(pass,lens);renderer.readRenderTargetPixels(strip,0,0,w,1,pixels);
     rolled=0;
     for(let i=1;i<pixels.length;i+=4)rolled=max(rolled,pixels[i]);
   }finally{
     cars.pop();vehicle=car;sim=t;camera.position.copy(cam);
     skyTime.paint=-1;paintLampAtlas(1);
     renderer.setRenderTarget(null);strip.dispose();mat.dispose();face.geometry.dispose()
   }
   return {mode:'beam',peak,jump,badFrames,rolled,gl:gl.getError()}
 }
 function antialias(){
   openMenu('settings','antiAlias');
   const choices=[],draw=renderer.render,space=renderer.outputColorSpace;
   let actual=-1;
   renderer.render=function(s,l){
     if(s===scene&&l===camera)actual=gl.getParameter(gl.SAMPLES);
     return draw.call(this,s,l)
   };
   try{
     for(let i=0;i<=fineEdges.levels.length;i++){
       document.querySelector('[data-go=antiAlias]').click();
       for(let j=0;j<2;j++)display(.016);
       const button=document.querySelector('[data-go=antiAlias]');
       if(renderer.outputColorSpace!==space)throw Error('World colour space leaked into the overlay');
       if(button.scrollWidth>button.clientWidth+1)throw Error('AA setting overflows');
       choices.push({pref:budget.aa,level:antiAliasLevel(),actual,button:button.innerText});
     }
   }finally{renderer.render=draw}
   return {mode:'msaa',choices,gl:gl.getError()}
 }
 let impact,at;
 function ground(mode,frames){
   const dt=1/60;
   if(!frames){
     capturing=true;
     beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(23,true);BasinRain.choose(1);
     const x=-572,z=-58;
     at=0;impact={cam:V(x+4.2,4.45,z+6.5),tar:V(x,0,z),fov:52};
     Object.assign(player,{x:x+4.2,y:2.81,z:z+6.5,fly:true,ground:false});
     director=impact;display(dt);director=null;
     if(mode==='shot'){
       guard.unlocked.glaze=5;guard.path='glaze';guard.gear=gearStats('glaze',guard.level);
       guard.clip=6;guard.reload=guard.finish=cool=0;
       camera.position.copy(impact.cam);camera.lookAt(impact.tar);camera.updateMatrixWorld();
       fireGuard(W/2,H/2);
     }else{
       RubbleNet.join();
       // Four real 2 m columns in the same address, exercising the live
       // observer route and the late-join collision snapshot independently.
       RubbleNet.receive({t:'rubble.break',k:'p-48.-5',s:1,v:1,x,z,life:120,left:119,pause:0,d:[1,2,7,8],initial:mode==='late'})
     }
   }
   for(let j=0;j<frames;j++){
     sim+=dt;now+=dt;at++;
     runDebris(dt);runEffects(dt);RubbleNet.tick(dt)
   }
   director=impact;display(dt);director=null;
   const b=RubbleNet.stats();
   return {mode,at,ice:rubble.filter(x=>x.id===7).length,cuts:rubble.filter(x=>x.id===61&&x.rigid&&x.life>.3).length,waiting:b.waiting,volume:b.volume,faces:b.faces,gl:gl.getError()}
 }
 // Sweep each procedural pattern one period past the camera. At an exact
 // one-period pixel footprint the average coverage should be independent
 // of phase. MSAA alone doesn't filter shader-generated markings.
 function patterns(){
   const w=8,h=8,t=new T.WebGLRenderTarget(w,h,{depthBuffer:false});
   const pass=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1);
   const m=window.testCity,settings={phase:{value:0},windows:{value:false}};
   const mat=new T.ShaderMaterial({uniforms:{...m.uniforms,...settings},depthWrite:false,depthTest:false,
     vertexShader:`varying vec3 at;varying vec4 info;uniform float phase;uniform bool windows;
     void main(){
       vec2 v=(uv-.5)*8.;
       at=vec3(v.x*.05,0.,-49.-v.y*.05);
       info=windows?vec4((v.x+phase)*2.68,(v.y+phase)*3.85+32.,8685970.,-1.):
         vec4((v.x+phase)*1.02,2.31,10.,4100.);
       gl_Position=vec4(position.xy,0.,1.);
     }`,fragmentShader:m.fragmentShader});
   const face=new T.Mesh(new T.PlaneGeometry(2,2),mat);face.frustumCulled=false;pass.add(face);
   const bytes=new Uint8Array(w*h*4),results=[];
   setHour(13,true);daylight();
   for(const windows of [false,true]){
     const series=[];settings.windows.value=windows;
     for(let i=0;i<17;i++){
       settings.phase.value=i/17;renderer.setRenderTarget(t);renderer.render(pass,lens);
       renderer.readRenderTargetPixels(t,0,0,w,h,bytes);
       let sum=0;for(let k=1;k<bytes.length;k+=4)sum+=bytes[k];
       series.push(sum/(w*h))
     }
     results.push({low:min(...series),high:max(...series),range:max(...series)-min(...series)})
   }
   renderer.setRenderTarget(null);t.dispose();mat.dispose();face.geometry.dispose();
   setHour(23,true);daylight();
   return {mode:'motion',zebra:results[0],windows:results[1],gl:gl.getError()}
 }
 window.graphics={setup,lampsInMotion,antialias,ground,patterns}
}
const [,,host,w='1280',h='720',tag='current']=process.argv;
const root=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'gfx-'+tag+'-'));
console.log('Graphics proof',root);
const entry=unpack(build()).replace('const cityMaterial=new','const cityMaterial=window.testCity=new'),ix=entry.lastIndexOf('})();</script>');
assert(ix>0);
writeFileSync(join(root,'test.html'),pack(entry.slice(0,ix)+'\n('+inspect.toString()+')();\n'+entry.slice(ix)));
const steps=['graphics.setup()','graphics.patterns()','graphics.lampsInMotion()','graphics.antialias()',':wait 180',':grab settings.png'];
for(const mode of ['shot','live','late']){
 steps.push('graphics.ground("'+mode+'",0)');
 if(mode==='late')continue;
 steps.push(':wait 180','graphics.ground("'+mode+'",12)',':grab '+mode+'-impact.png',':wait 650','graphics.ground("'+mode+'",42)',':grab '+mode+'-overlap.png','graphics.ground("'+mode+'",330)',':grab '+mode+'-settled.png')
}
writeFileSync(join(root,'steps.txt'),steps.join('\n'));
try{
 const r=spawnSync(resolve(host),['test.html','steps.txt',w,h,'profile'],{cwd:root,encoding:'utf8',timeout:170000,windowsHide:true,maxBuffer:2**22});
 writeFileSync(join(root,'proof.log'),(r.stdout||'')+(r.stderr||''));
 console.log(r.stdout?.slice(-2950));
 assert.equal(r.status,0,r.error?.message||r.stderr||r.stdout.slice(-500));
 const lines=r.stdout.trim().split(/\r?\n/);
 assert.equal(lines.pop(),'Check [[],0]');
 const rows=lines.map(line=>JSON.parse(line));
 assert(rows.shift()[1]);assert.deepEqual(rows[0].size,[+w,+h]);
 for(const v of rows)assert.equal(v.gl,0);
 const motion=rows.find(x=>x.mode==='motion');
 for(const sample of [motion.zebra,motion.windows]){
   assert(sample.low>20&&sample.high<245);assert(sample.range<3)
 }
 const beam=rows.find(x=>x.mode==='beam');
 assert(beam.peak>130);assert.equal(beam.rolled,0);assert(beam.jump<5&&beam.badFrames===0);
 const samples=rows.find(x=>x.mode==='msaa').choices;
 assert.deepEqual(samples.map(x=>x.pref),[0,...[2,4].filter(n=>n===rows[0].samples||rows[0].rgba.includes(n)&&rows[0].depth.includes(n)),-1]);
 for(const {level,actual,button} of samples){assert.equal(level,actual);assert.match(button,/抗锯齿/)}
 for(const mode of ['shot','live']){
   const [initial,impact,overlap,settled]=rows.filter(x=>x.mode===mode);
   assert.equal(initial.ice,0);
   assert(impact.cuts>0&&overlap.cuts>0&&overlap.faces>0);
   assert(settled.faces>0&&!settled.waiting&&settled.cuts<overlap.cuts)
 }
 const late=rows.find(x=>x.mode==='late');
 assert(!late.cuts&&late.faces>0&&late.volume===rows.findLast(x=>x.mode==='live').volume);
 console.log('PASS',tag)
}finally{await rm(join(root,'profile'),{recursive:true,force:true,maxRetries:12,retryDelay:148})}
