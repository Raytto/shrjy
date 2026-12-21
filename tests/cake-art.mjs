// node tests/cake-art.mjs [check|all|compact|recipes|guests|motion|film] [width] [height]
// Uses the offline game, normal camera, live street, real ticket and original
// meshes. Local presentation only. No online server, orders or wallet calls.
import assert from 'node:assert/strict';
import {build,pack,unpack} from '../build.mjs';
import {readFileSync,mkdirSync,mkdtempSync,writeFileSync,readdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {Script} from 'node:vm';
import {tmpdir} from 'node:os';
const [set='all',width='1600',height='900']=process.argv.slice(2);
const W=+width,H=+height;
assert.ok(['all','compact','recipes','guests','check','motion','film'].includes(set));
assert.ok([W,H].every(n=>Number.isInteger(n)&&n>=300&&n<=3200));
const rt=resolve(process.env.CWW_JOB_RUNTIME||tmpdir());
const host=process.env.SHRJY_CAKE_HOST||join(rt,'host','previewHost.exe');
const here=join(rt,'avenue');
mkdirSync(here,{recursive:true});
const work=mkdtempSync(join(here,'cake-'+set+'-'));
const clip=[
 ['pack',.55],['setup',.88],['wait',.86],['walk',1.9],['greet',1.6],['order',1.2],
 ['ready',.72],['pour',.8],['bake',2.43],['fill',.78],['turn',.75],['fold',.82],
 ['serve',.78],['give',1.06],['paid',1.35],['leave',1.54],['close',.76]
];
const fps=30,count=Math.floor(clip.reduce((sum,row)=>sum+row[1],0)*fps);
function preview(schedule,fps,frameCount){
 capturing=true;soundOn=false;
 let site,api,s,lastOuter,outer=0,metrics;
 // Capture the real show() transition effects in the test page, never
 // the system output. There is no synthetic soundtrack or transaction.
 const rate=48000;
 let off,clock=0,encoded=null;
 function soundtrack(){
   const context=window.AudioContext;
   off=new OfflineAudioContext(2,frameCount*rate/fps,rate);
   const proxy=new Proxy(off,{get(target,k){
     if(k==='currentTime')return clock;
     const p=target[k];return typeof p==='function'?p.bind(target):p
   }});
   ac=null;soundOn=true;window.AudioContext=function(){return proxy};
   try{bootSound()}finally{window.AudioContext=context}
   if(ac!==proxy||!soundOn||!master)throw Error('Cannot create offline game audio');
   updateSound=()=>{}
 }
 function finishAudio(){
   soundOn=false;
   off.startRendering().then(buf=>{
     const l=buf.getChannelData(0),r=buf.getChannelData(1),pcm=new Int16Array(l.length*2);
     let peak=0,power=0;
     for(let j=0;j<l.length;j++){
       pcm[j*2]=round(clamp(l[j],-1,1)*32765);pcm[j*2+1]=round(clamp(r[j],-1,1)*32765);
       peak=max(peak,abs(l[j]),abs(r[j]));power+=l[j]**2+r[j]**2
     }
     const bytes=new Uint8Array(pcm.buffer);encoded='PCM=';
     for(let j=0;j<bytes.length;j+=24576)encoded+=btoa(String.fromCharCode(...bytes.subarray(j,j+24576)));
     window.cakeAudio={mode:'audio',peak,rms:sqrt(power/pcm.length),samples:l.length,rate}
   }).catch(e=>{window.cakeAudio={mode:'error',message:String(e)}})
 }
 const measure=()=>moving.map(q=>q.mesh.count);
 window.checkArt=(state,art)=>{
   const prev=measure();
   art.draw(state);
   metrics=measure().map((n,i)=>n-(prev[i]||0)).filter(v=>v>0)
 };
 window.checkEye=(art,state,t)=>{
   if(!outer)return art.eye(state,t);
   const x=site.x,y=site.y,z=site.z;
   if(outer===1){
     camera.position.set(x+2.48,y+1.665,z+2.94);
     camera.lookAt(x,y+1.121,z-.09);camera.fov=42
   }else{
     camera.position.set(x-2.032,y+1.478,z-3.28);
     camera.lookAt(x,y+1.045,z-.07);camera.fov=44
   }
   camera.updateProjectionMatrix();camera.updateMatrixWorld();viewChanged=false;return true
 };
 function boot(){
   leaveLook(false);resumeUnlocked();
   guard.touring=true;guard.learn=false;guard.nextIn=1590;
   paused=hudPause=mutedUI=false;
   setHour(13.75,true);BasinRain.choose(1);adjustBudget(3,'cart art check',true);
   if(W<900)touchUI=true;
   syncUI();
   site=CityLife.stallSite(player)||CityLife.stallSite({x:-105,y:0,z:222});
   if(!site)throw Error('No usable street cart site');
   for(let i=0;i<80;i++){
     CDRoads.update(site.x,site.z,site.y+1.6);
     if(!CDRoads.stats().queued)break
   }
   CDPlaces.update(site.x,site.z,site.y+1.6);
   if(frameCount)soundtrack();
   CakeCart.open(site);
   if(gate!=='cake')throw Error('Cart failed to open');
   api=CakeCart.peek();s=api.game;
   return {mode:'boot',site,viewport:[W,H],gl:renderer.getContext().getError()}
 }
 function paint(phase,p,recipe,guest,anim,manual=true){
   s.look=guest;s.order=recipe;s.count=['paid','leave','close'].includes(phase)?1:0;
   s.choices=[recipe,(recipe+2)%6,(recipe+1)%6];
   if(manual)s.cakeLens=null;
   if(s.phase!==phase||manual)api.show(s,phase);
   s.anim=anim;s.t=p*(api.times[phase]||1);s.progress=clamp(p);
   // The ladle holds raw batter. Only the time on the copper pan counts.
   s.heat=phase==='bake'?p:phase==='burn'?1:
     ['fill','turn','fold','serve','give','paid','leave'].includes(phase)?2.43/3.84:0;
   s.filling=['fill','turn','fold','serve','give','paid','leave'].includes(phase)?recipe:-1;
   if(manual)api.paint(s);else if(phase==='bake')api.meter(s);
   if(manual)sim=anim;
   else{
     // Keep the pedestrians and passing traffic in motion. This is a
     // presentation scene. The cart's progression is sampled above.
     for(let j=0;j<2;j++){
       const dt=1/(fps*2);
       now+=dt;sim+=dt;
       simulateFlow(dt);carMotion(dt);walkTown(dt);runEffects(dt)
     }
   }
   if(outer!==lastOuter){
     $('cakeStage').style.visibility=outer?'hidden':'visible';lastOuter=outer
   }
   if(manual)display(.016);
   display(manual?.016:1/fps)
 }
 function report(label){
   const fmt=n=>Math.round(n*10)/10;
   const screen=(x,y,z)=>{
     const p=V(site.x+x,site.y+y,site.z+z).project(camera);
     return [fmt((p.x+1)*W/2),fmt((1-p.y)*H/2)]
   };
   const rects={};
   for(const key of ['cakeTicket','cakeClose','cakeBar','cakeGauge','cakeStory','cakeHint']){
     const q=$(key),r=q.getBoundingClientRect();
     if(q.checkVisibility({visibilityProperty:true})&&r.width&&r.height)
       rects[key]=[r.left,r.top,r.right,r.bottom].map(fmt)
   }
   const buttons=[...$('cakeStage').querySelectorAll('button')];
   const blocked=outer?[]:buttons.filter(q=>{
     const r=q.getBoundingClientRect();
     return r.width&&(!q.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))||
       r.left<-.1||r.top<-.1||r.right>W+.1||r.bottom>H+.1)
   }).map(q=>q.innerText);
   const pan=screen(-.036,1.117,.079),head=screen(0,1.536,-1.03);
   const inside=(key,pt)=>rects[key]&&pt[0]>rects[key][0]&&pt[1]>rects[key][1]&&pt[0]<rects[key][2]&&pt[1]<rects[key][3];
   const talk=['greet','order','paid'].includes(s.phase);
   const hidden=Object.keys(rects).filter(k=>inside(k,talk?head:pan));
   return {mode:'scene',label,phase:s.phase,heat:s.heat,look:s.look,recipe:s.filling,
     pan,head,rects,hidden,blocked,metrics,calls:renderer.info.render.calls,
     gl:renderer.getContext().getError(),camera:camera.position.toArray(),fov:fmt(camera.fov)}
 }
 function take(label,phase,p=.52,recipe=0,guest=14,external=0,day=13.75){
   outer=external;setHour(day,true);
   paint(phase,p,recipe,guest,8.436+p);
   return report(label)
 }
 let errors=[],frames=0;
 window.pv={
   start(){outer=0;setHour(13.75,true);return true},
   frame(j){
     let t=j/fps;
     clock=t;
     for(const [phase,duration] of schedule){
       if(t>=duration){t-=duration;continue}
       paint(phase,t/(phase==='bake'?3.84:duration),0,14,j/fps,false);
       if(renderer.getContext().getError())errors.push(j);
       frames++;if(frames===frameCount)finishAudio();return true
     }
     throw Error('frame beyond clip '+j)
   },
   audio(){return {frames,errors}},pcm(){return encoded}
 };
 return {boot,take}
}
const intro='return {open,confirm,tick,key,pad,';
const page=unpack(build())
 .replace(intro,'return {peek:()=>({game,show,times,paint,meter}),open,confirm,tick,key,pad,')
 .replace('CakeArt.draw(game)','window.checkArt(game,CakeArt)')
 .replace('CakeArt.eye(game,dt)','window.checkEye(CakeArt,game,dt)')
 .replace(/\n\}\)\(\);<\/script>/,m=>'\nwindow.cakePreview=('+preview.toString()+')('+JSON.stringify(clip)+','+fps+','+(set==='film'?count:0)+');'+m);
const source=[...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
for(const key of ['peek:()=>({game,show,times,paint,meter})','window.checkArt(game,CakeArt)','window.checkEye(CakeArt,game,dt)','window.cakePreview='])assert.ok(source.includes(key),key);
new Script(source);
if(set==='check'){
 console.log('PASS real CakeCart and preview parser');process.exit(0)
}
const sequence=['cakePreview.boot()'],shots=[];
function shot(...args){
 shots.push(args[0]);
 sequence.push('cakePreview.take('+args.map(x=>JSON.stringify(x)).join(',')+')',':wait 86',':grab '+join(work,args[0]+'.png'))
}
if(set==='film'){
 sequence.push(':movie '+join(work,'frames')+' 0 0 '+count+' 1 2',':until window.cakeAudio','window.cakeAudio','pv.pcm()')
}else if(set==='recipes'){
 for(let i=0;i<6;i++){
   shot('filled-'+i,'turn',.6,i,i);
   shot('serve-'+i,'serve',.7,i,i);
   shot('take-'+i,'give',.64,i,i)
 }
}else if(set==='guests'){
 for(let i=0;i<24;i++)shot('guest-'+String(i).padStart(2,'0'),'greet',.582,i%6,i)
}else if(set==='motion'){
 for(const state of ['setup','walk','pour','fill','fold','give','leave','close']){
   for(let i=0;i<=6;i++)shot(state+'-'+i,state,i/6,0,14)
 }
}else{
 shot('street','wait',.51,5,3,1);
 shot('greet','greet',.622,0,2);
 shot('order','order',.44,0,14);
 shot('pour','pour',.491,0,14);
 shot('bake','bake',.643);
 shot('fill','fill',.52);
 shot('turn','turn',.42);
 shot('fold','fold',.51);
 shot('serve','serve');
 shot('give','give',.593);
 shot('paid','paid',.68,0,14);
 shot('burn','burn',.22);
 if(set==='all'){
   shot('pack','pack');
   shot('setup','setup',.46);
   shot('open','wait');
   shot('walk','walk',.31,4,6);
   shot('ready','ready');
   shot('bubbles','bake',.21);
   shot('toss','fold',.675,5,2);
   shot('cream','give',.271,0,14);
   shot('leave','leave',.31,0,2);
   shot('close','close',.32);
   shot('front','wait',.468,1,5,2);
   shot('night','turn',.622,1,2,0,21.2);
   shot('night-greet','greet',.666,5,0,0,21.2)
 }
}
const filename=join(work,'cake.html'),steps=join(work,'steps.txt');
writeFileSync(filename,pack(page));
writeFileSync(steps,sequence.join('\n')+'\n');
console.log(work);
const run=spawnSync(host,[filename,steps,String(W),String(H),join(work,'profile')],
  {encoding:'utf8',windowsHide:true,maxBuffer:32000000,timeout:530000,cwd:work});
if(run.error)throw run.error;
const lines=run.stdout.trim().split(/\r?\n/);
writeFileSync(join(work,'capture.log'),lines.filter(s=>!s.startsWith('"PCM=')).join('\n')+'\n'+run.stderr);
assert.ok(!lines.some(s=>s.includes('ERROR')),lines.find(s=>s.includes('ERROR'))?.slice(0,400));
assert.equal(run.status,0,run.stderr.slice(-400));
assert.equal(lines.at(-1),'Check [[],0]');
const frames=lines.filter(s=>s.startsWith('{')).map(s=>JSON.parse(s));
writeFileSync(join(work,'evidence.json'),JSON.stringify(frames,null,2));
const [boot,...rows]=frames;
assert.equal(boot.mode,'boot');
assert.deepEqual(boot.viewport,[W,H]);
assert.equal(boot.gl,0);
if(set==='film'){
 const film=JSON.parse(readFileSync(join(work,'frames-events.json'),'utf8'));
 assert.equal(readdirSync(join(work,'frames')).filter(n=>n.endsWith('.jpg')).length,count);
 assert.equal(film.frames,count);assert.deepEqual(film.errors,[]);
 const track=rows.find(q=>q.mode==='audio');
 assert.ok(track&&track.peak>.001&&track.peak<1&&track.rms>.00001,JSON.stringify(rows.at(-1)));
 const raw=Buffer.from(JSON.parse(lines.find(l=>l.startsWith('"PCM='))).slice(4),'base64');
 assert.equal(raw.length,4*track.samples);
 const hdr=Buffer.alloc(44);hdr.write('RIFF');hdr.writeUInt32LE(36+raw.length,4);hdr.write('WAVEfmt ',8);
 hdr.writeUInt32LE(16,16);hdr.writeUInt16LE(1,20);hdr.writeUInt16LE(2,22);hdr.writeUInt32LE(track.rate,24);
 hdr.writeUInt32LE(4*track.rate,28);hdr.writeUInt16LE(4,32);hdr.writeUInt16LE(16,34);
 hdr.write('data',36);hdr.writeUInt32LE(raw.length,40);
 writeFileSync(join(work,'effects.wav'),Buffer.concat([hdr,raw]));
 console.log('PASS',count,'animation frames at',fps,'fps',track);
}else{
 assert.deepEqual(rows.map(s=>s.label),shots);
 assert.equal(readdirSync(work).filter(n=>n.endsWith('.png')).length,shots.length);
 const bad=rows.filter(r=>r.gl||r.blocked.length||r.hidden.length||!r.metrics.length);
 assert.deepEqual(bad.map(r=>[r.label,r.gl,r.blocked,r.hidden]),[]);
 console.log('PASS',rows.length,'art views',boot.viewport,'peak cart instances',Math.max(...rows.map(r=>r.metrics.reduce((a,c)=>a+c,0))))
}
