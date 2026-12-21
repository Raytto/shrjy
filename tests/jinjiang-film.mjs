// node tests/jinjiang-film.mjs [check|probe|movie] [kayak|yacht|speed]
// Requires the same isolated WebView2 host as tests/jinjiang-boats.mjs.
// Real gameplay keyboard events, camera pans via the ordinary view axes.
// Positions are set once per take, before any recorded input.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {resolve,join} from 'node:path';
import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {build,pack,unpack} from '../build.mjs';
import {tmpdir} from 'node:os';
import {Script} from 'node:vm';
const [mode='check',only]=process.argv.slice(2);
assert.ok(['check','probe','movie'].includes(mode));
const runtime=resolve(process.env.CWW_JOB_RUNTIME||tmpdir());
const clips=[
  {kind:'kayak',at:[-64.29,393.2],time:13.51,n:480,keys:[
    [0,223,'KeyW'],[52,52,'KeyX'],[64,86,'KeyC'],[151,177,'Space'],[240,240,'ride'],[247,479,'KeyW'],
    [325,325,'KeyX']],stills:[21,56,73,105,123,155,193,227,286,317,348,392,438,479]},
  {kind:'yacht',at:[-36.09,391.95],time:19.65,n:252,keys:[
    [0,0,'ride'],[5,251,'KeyW'],[10,24,'KeyA'],[107,107,'KeyX'],[177,191,'KeyD']],
    stills:[2,34,66,99,122,150,179,210,251]},
  {kind:'speed',at:[-93.41,394.35],time:15.24,n:264,keys:[
    [0,0,'ride'],[5,263,'KeyW'],[105,105,'KeyX'],[133,143,'KeyD'],[195,202,'KeyA']],
    stills:[2,36,67,89,119,146,172,192,217,263]}
];
function preview(clips,movie){
 capturing=true;soundOn=false;
 const fps=30,rate=48000,dt=1/60;
 const emit=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const test=(ok,msg)=>{if(!ok)throw Error(msg)};
 const smooth=q=>{q=clamp(q);return q*q*(3-2*q)};
 const originalSound=updateSound;
 let c,take,track,off,clock=0,encoded='',cursor=0;
 function initAudio(){
   const context=window.AudioContext;
   off=new OfflineAudioContext(2,take.n*rate/fps,rate);
   const proxy=new Proxy(off,{get(target,k){
     if(k==='currentTime')return clock;
     const p=target[k];return typeof p==='function'?p.bind(target):p
   }});
   ac=null;soundOn=true;clock=0;
   window.AudioContext=function(){return proxy};
   try{bootSound()}finally{window.AudioContext=context}
   test(ac===proxy&&soundOn&&master&&motor,'cannot create game audio');
   updateSound=()=>{};
 }
 function finishAudio(){
   soundOn=false;updateSound=originalSound;
   off.startRendering().then(buf=>{
     const l=buf.getChannelData(0),r=buf.getChannelData(1),pcm=new Int16Array(l.length*2);
     let peak=0,power=0;
     for(let j=0;j<l.length;j++){
       pcm[j*2]=round(clamp(l[j],-1,1)*32765);pcm[j*2+1]=round(clamp(r[j],-1,1)*32765);
       peak=max(peak,abs(l[j]),abs(r[j]));power+=l[j]**2+r[j]**2
     }
     const bytes=new Uint8Array(pcm.buffer);encoded='PCM=';
     for(let j=0;j<bytes.length;j+=24576)encoded+=btoa(String.fromCharCode(...bytes.subarray(j,j+24576)));
     window.jjAudio={mode:'audio',peak,rms:sqrt(power/pcm.length),samples:l.length,rate}
   }).catch(e=>{window.jjAudio={mode:'error',message:String(e)}})
 }
 function boot(){
   leaveLook(false);resumeUnlocked();guard.touring=true;guard.learn=false;guard.nextIn=1800;
   paused=hudPause=mutedUI=false;BasinRain.choose(1);adjustBudget(3,'boat preview',true);
   return {mode:'boot',viewport:[innerWidth,innerHeight],models:typeof JinjiangShapes!=='undefined'}
 }
 function set(x,y,z,a,swim){
   Object.assign(player,{x,y,z,a,p:swim?-.22:-.08,swim,ground:!swim,swimPose:swim?1:0,
     fly:false,vx:0,vz:0,vy:0,depth:null});
   for(let i=0;i<70;i++){CDRoads.update(x,z,y+2);if(!CDRoads.stats().queued)break}
   CDPlaces.update(x,z,y+2);
   for(let i=0;i<4;i++)JinjiangBoats.tick(1)
 }
 function ride(){
   // A probe may skip rendering many frames while approaching the boat.
   // Refresh the real action without advancing the take's simulation clock.
   closestActors();syncUI();display(dt);
   const letter=typeof SceneKeys==='undefined'?'F':SceneKeys.label('ride','F');
   test(/^[EFRTG]$/.test(letter),'missing boat action '+take.kind);
   const code='Key'+letter;
   emit(code,true);emit(code,false)
 }
 function start(i){
   if(vehicle){for(const row of take.keys)if(row[2]!=='ride')emit(row[2],false);ride()}
   take=clips[i];cursor=0;setHour(take.time,true);BasinRain.choose(1);
   set(-89,.03,349,0,false);
   c=parkedRigs.find(o=>o.jinjiang===take.kind&&hypot(o.x-take.at[0],o.z-take.at[1])<1);
   test(c,'missing berth '+take.kind);
   followBack=take.kind==='kayak';restorePerspective(null);
   if(followBack){
     const x=c.x-31.74*cos(c.a),z=c.z-31.74*sin(c.a);
     set(x,currentAt(x,z).h-.79,z,atan2(c.x-x,z-c.z),true)
   }else{
     const p=c.shore;
     set(p.x,p.y+.03,p.z,atan2(c.x-p.x,p.z-c.z),false)
   }
   // Let the evening crowd finish its first conversation on the bank.
   // Each take starts in a fresh isolated player profile.
   for(let j=0;j<(take.kind==='yacht'?436:14);j++)stepGame(dt,false);
   closestActors();syncUI();display(.02);display(.02);
   track={mode:'take',kind:take.kind,frames:0,errors:[],ticks:0,maxSpeed:0,loss:0,offWater:0,maxDepth:0,
     dry:0,collision:0,seen:[],positions:[],start:[c.x,c.y,c.z],swimmer:[player.x,player.y,player.z]};
   if(movie)initAudio();
   return {mode:'start',kind:take.kind,site:track.start,swimmer:track.swimmer,models:!!c.rig}
 }
 function aim(i){
   if(!vehicle){
     player.a=atan2(c.x-player.x,player.z-c.z);
     player.p=i<52?-.215:i<65?-.032:i<161?-.11+.28*smooth((i-93)/60):-.015-.062*smooth((i-177)/59);
     return
   }
   let turn=0,pitch=-.157;
   if(take.kind==='kayak'){
     if(i<325)pitch=-.26+.087*smooth((i-247)/69);
     else{
       const q=smooth((i-325)/153);turn=1.51*q;
       pitch=-.21-.042*sin(q*PI)+.11*q
     }
   }else if(take.kind==='yacht'){
     if(i<107){turn=-.19*sin(i/107*PI);pitch=-.162}
     else{
       const q=smooth((i-107)/144);turn=-1.72*q;
       pitch=-.222+.073*q
     }
   }else{
     if(i<105){pitch=-.179+.076*smooth(i/90);turn=.069*sin(PI*i/105)}
     else{
       const q=smooth((i-105)/158);turn=.954*sin(q*PI)-.48*q;
       pitch=-.227+.062*sin(PI*q)
     }
   }
   driveCam=c.a+turn;lookFree=1.4;player.p=pitch
 }
 function frameAt(i,paint=true){
   const swim=take.kind==='kayak'&&i<240;
   clock=i/fps;
   for(const [first,last,code] of take.keys){
     if(code==='ride'){if(i===first)ride();continue}
     if(i===first)emit(code,true);
     if(i===last)emit(code,false)
   }
   for(let k=0;k<2;k++){
     clock=(i*2+k)/60;
     stepGame(dt,false);track.ticks++;
     if(vehicle===c){
       if(!overWater(c.x,c.z))track.offWater++;
       track.maxSpeed=max(track.maxSpeed,c.sp);track.loss=max(track.loss,c.hullMax-c.hull);
       if(RigRide.read(c).blocked)track.collision++
     }else if(swim&&!player.swim)track.dry++
   }
   aim(i);
   if(paint){
     display(1/fps);
     if(movie)originalSound();
     const gl=renderer.getContext().getError();
     if(gl)track.errors.push([i,gl])
   }
   const dist=hypot(player.x-c.x,player.z-c.z);
   track.frames++;
   if(swim)track.maxDepth=max(track.maxDepth,currentAt(player.x,player.z).h-player.y-1.015);
   if(swim&&vehicle||!swim&&vehicle!==c)track.errors.push([i,'boarding',dist,nearCar?.name||'']);
   const state=swim?(diveState.immersed?'under':'surface'):(modeCam?'helm':'follow');
   if(paint&&!track.seen.includes(state))track.seen.push(state);
   if(i%5===0||i===take.n-1)track.positions.push([i,swim?player.x:c.x,swim?player.y:c.y,swim?player.z:c.z,swim?dist:c.sp,state]);
   if(i===take.n-1){
     track.trip=c.trip;track.finish=[c.x,c.y,c.z];
     if(movie)finishAudio();
   }
   return [round(c.x),round(c.z),round(c.sp*3.6),state]
 }
 function still(j){
   while(cursor<j){frameAt(cursor++,false)}
   const state=frameAt(cursor++,true);
   return {mode:'still',name:take.kind,frame:j,state,distance:hypot(player.x-c.x,player.z-c.z),
      z:player.z,depth:currentAt(player.x,player.z).h-player.y-1.015,wet:player.swim,camera:camera.position.toArray()}
 }
 window.pv={start,frame:frameAt,audio:()=>track,pcm:()=>encoded};
 return {boot,still}
}
const rt=join(runtime,'avenue');
mkdirSync(rt,{recursive:true});
const dir=mkdtempSync(join(rt,'river-film-'));
const host=process.env.SHRJY_ROAD_HOST||join(runtime,'host','previewHost.exe');
function capturedSource(path){
 const previous=JSON.parse(readFileSync(join(path,'snapshot.json'),'utf8'));
 const base=unpack(readFileSync(join(path,'preview.html'),'utf8')).replace(/\nwindow\.jjFilm=[\s\S]*?(?=\n\}\)\(\);<\/script>)/,'');
 const data=pack(base);
 assert.equal(createHash('sha256').update(data).digest('hex'),previous.hash);
 return data
}
const raw=process.env.SHRJY_RIVER_SOURCE?capturedSource(process.env.SHRJY_RIVER_SOURCE):build(),hash=createHash('sha256').update(raw).digest('hex');
const page=unpack(raw).replace(/\n\}\)\(\);<\/script>/,m=>'\nwindow.jjFilm=('+preview.toString()+')('+JSON.stringify(clips)+','+(mode==='movie')+');'+m);
const source=[...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
new Script(source);
assert.ok(source.includes('window.jjFilm='));
const file=join(dir,'preview.html');
writeFileSync(file,pack(page));
writeFileSync(join(dir,'snapshot.json'),JSON.stringify({hash,clips,mode},null,2));
console.log(dir,'source',hash.slice(0,16));
if(mode==='check')process.exit(0);
function hostRun(label,args){
 const seq=join(dir,label+'.txt');writeFileSync(seq,['jjFilm.boot()',...args].join('\n')+'\n');
 const r=spawnSync(host,[file,seq,'1600','900',join(dir,label+'-profile')],
   {encoding:'utf8',windowsHide:true,maxBuffer:46000000,timeout:510000,cwd:dir});
 if(r.error)throw r.error;
 const lines=r.stdout.trim().split(/\r?\n/);
 writeFileSync(join(dir,label+'.log'),lines.filter(l=>!l.includes('PCM=')).join('\n')+'\n'+r.stderr);
 assert.equal(r.status,0,lines.find(q=>q.includes('ERROR'))?.slice(0,570)||lines.at(-1)?.slice(0,200));
 assert.equal(lines.at(-1),'Check [[],0]');
 const rows=lines.filter(q=>q.startsWith('{')).map(q=>JSON.parse(q));
 writeFileSync(join(dir,label+'.json'),JSON.stringify(rows,null,2));
 assert.deepEqual(rows[0]?.viewport,[1600,900]);assert.ok(rows[0].models);
 return {rows,lines}
}
function verify(t){
 const k=t.kind;
 console.log(k,'frames',t.frames,'trip',t.trip.toFixed(1),'depth',t.maxDepth.toFixed(2),
   'loss',t.loss,'blocked',t.collision,'states',t.seen,'errors',t.errors.slice(0,3));
 assert.equal(t.frames,clips.find(c=>c.kind===k).n);
 assert.equal(t.ticks,t.frames*2);assert.ok(t.errors.length===0,k+' errors');
 assert.ok(!t.loss&&!t.offWater&&!t.collision,k+' navigation');
 assert.ok(t.seen.includes('helm')&&t.seen.includes('follow'));
 if(k==='kayak')assert.ok(t.maxDepth>.9&&!t.dry&&t.seen.includes('under')&&t.seen.includes('surface'));
 assert.ok(t.trip>({kayak:20,yacht:68,speed:153})[k],k+' distance')
}
const chosen=clips.map((c,i)=>({...c,i})).filter(c=>!only||only===c.kind);
assert.ok(chosen.length);
if(mode==='probe'){
 const seq=[];
 for(const c of chosen){
   seq.push('pv.start('+c.i+')');
   for(const j of c.stills)seq.push('jjFilm.still('+j+')',':wait 65',':grab '+join(dir,c.kind+'-'+j+'.png'));
   seq.push('pv.audio()')
 }
 const {rows}=hostRun('probe',seq),traces=rows.filter(q=>q.mode==='take');
 assert.equal(traces.length,chosen.length);
 for(const t of traces)verify(t)
}else{
 for(const {kind,i,n} of chosen){
   const path=join(dir,kind);
   const {lines,rows}=hostRun(kind,[':movie '+path+' '+i+' 0 '+n+' 1 5',':until window.jjAudio','window.jjAudio','pv.pcm()']);
   const trace=JSON.parse(readFileSync(path+'-events.json','utf8'));
   assert.equal(readdirSync(path).filter(f=>f.endsWith('.jpg')).length,n);
   const a=rows.find(r=>r.mode==='audio');
   assert.ok(a&&a.rms>.00001&&a.peak<1&&a.samples===n*1600,JSON.stringify(a));
   const pcm=Buffer.from(JSON.parse(lines.find(l=>l.startsWith('"PCM='))).slice(4),'base64');
   assert.equal(pcm.length,a.samples*4);
   writeFileSync(path+'.pcm',pcm);
   verify(trace);
   console.log(kind,'audio',a.samples,a.peak,a.rms)
 }
}
