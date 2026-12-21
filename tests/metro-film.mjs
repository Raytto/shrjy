// Real desktop controls in a single take. Only the initial placement is a
// fixture. Normal collision, gates, schedules, moving doors, keyboard and
// pointer-look events handle the rest. Run "probe" before "movie".
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {writeFileSync,readFileSync,readdirSync,mkdtempSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {build,pack,unpack} from '../build.mjs';
const runtime=process.env.CWW_JOB_RUNTIME,mode=process.argv[2]||'probe',n=1485;
assert.ok(['probe','movie'].includes(mode));
function preview(n,movie){
 capturing=true;soundOn=false;
 const fps=30,rate=48000,dt=1/60;
 const emit=(code,down)=>dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 const test=(ok,msg)=>{if(!ok)throw Error(msg)};
 const smooth=q=>{q=clamp(q);return q*q*(3-2*q)};
 const originalSound=updateSound;
 let track,off,clock=0,encoded='',cursor=0,phase='pavement',since=0;
 function initAudio(){
   const context=window.AudioContext;
   off=new OfflineAudioContext(2,n*rate/fps,rate);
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
     window.metroAudio={mode:'audio',peak,rms:sqrt(power/pcm.length),samples:l.length,rate}
   }).catch(e=>{window.metroAudio={mode:'error',message:String(e)}})
 }

 function boot(){
   leaveLook(false);resumeUnlocked();guard.touring=true;guard.learn=false;guard.nextIn=1800;
   paused=hudPause=mutedUI=false;setHour(13.25,true);BasinRain.choose(1);adjustBudget(3,'line 1 walkthrough',true);
   return {mode:'boot',viewport:[innerWidth,innerHeight]}
 }
 function start(){
   const e=MetroMap.stops[3].exits[2],x=e.x-7.86*sin(e.a),z=e.z+7.86*cos(e.a);
   Object.assign(player,{x,z,a:e.a,p:-.055,ground:true,y:terrainDeck(x,z)+.042,swim:false,fly:false,vx:0,vy:0,vz:0});
   track={mode:'journey',frames:0,ticks:0,marks:[],zones:[],errors:[],initial:[x,z]};
   for(let j=0;j<42;j++){CDRoads.update(x,z,2);if(!CDRoads.stats().queued)break}
   for(let i=0;i<16;i++)stepGame(dt,false);
   closestActors();syncUI();display(.016);display(.016);
   if(movie)initAudio();
   return {mode:'start',gate:e.code}
 }
 function look(p,a,tilt){
   const dx=ang(p.a,a)/.0028,dy=(p.p-tilt)/.0028;
   if(abs(dx)+abs(dy)<.002)return;
   const send=(type,x,y)=>canvas.dispatchEvent(new MouseEvent('mouse'+type,{
     bubbles:true,clientX:W*.51+x,clientY:H*.42+y}));
   send('enter',0,0);send('move',dx,dy)
 }
 function route(i){
   const p=Subway.locateFloor(),t=(i-since)/fps;
   const next=label=>{phase=label;since=i;track.marks.push([label,i,p?.x,p?.z,p?.a,p?.i])};
   const walk=on=>emit('KeyW',on);
   if(phase==='pavement'&&t>=.73){
     emit('ShiftLeft',true);walk(true);next('street')
   }else if(phase==='street'&&p){
     test(p.i===3&&p.j===2&&p.zone==='entry','entrance');next('first flight')
   }else if(phase==='first flight'&&p.z>=-49.83){
     walk(false);next('tickets')
   }else if(phase==='tickets'){
     const q=smooth(t/.85);
     look(p,PI+HPI*q,mix(-.095,-.125,q));
     if(t>=.85){walk(true);next('machine')}
   }else if(phase==='machine'&&p.x< -4.18){
     walk(false);emit('KeyE',true);emit('KeyE',false);
     test(Subway.locateFloor().ticket,'single ticket');next('print')
   }else if(phase==='print'){
     look(p,PI+HPI,-.125-.285*smooth(t/.416));
     if(t>=1.13){emit('KeyS',true);next('leave machine')}
   }else if(phase==='leave machine'&&p.x>=-1.13){
     emit('KeyS',false);next('face gates')
   }else if(phase==='face gates'){
     const q=smooth(t/.761);
     look(p,PI+HPI*(1-q),mix(-.41,-.095,q));
     if(t>=.761){walk(true);next('gates')}
   }else if(phase==='gates'&&p.z>=-16.06){
     test(p.ticket&&p.checked,'fare gate');
     walk(false);next('turn to door')
   }else if(phase==='turn to door'){
     const a=PI+HPI*smooth(t/.824);
     look(p,a,-.061);
     if(t>=.824){walk(true);next('board')}
   }else if(phase==='board'&&p.x<=-6.43){
     test(p.ride===-1,'wrong train');walk(false);next('on board')
   }else if(phase==='on board'){
     const q=p.trains.find(r=>r.dir===-1).q;
     const a=PI+HPI*(1-smooth(t/1.42))-HPI*smooth((t-2.25)/2.51)
        -1.395*smooth((t-8.78)/2.97)+1.395*smooth((t-12.71)/2.67);
     look(p,a,-.029-.038*cos(t*.994));
     if(p.i===2&&q>=1.03&&q<5){
       look(Subway.locateFloor(),HPI,-.073);walk(true);next('alight')
     }
   }else if(phase==='alight'&&p.x>=-.63){
     test(!p.ride&&p.i===2,'wrong destination');walk(false);next('face stairs')
   }else if(phase==='face stairs'){
     look(p,HPI*(1-smooth(t/1.06)),-.059);
     if(t>=1.06){walk(true);next('exit')}
   }else if(phase==='exit'&&!p){
     const e=Subway.near();test(e?.i===2&&e.j===0,'wrong pavement');next('surface')
   }else if(phase==='surface'&&t>=.91){
     walk(false);emit('ShiftLeft',false);next('end')
   }
 }
 function frameAt(i,paint=true){
   clock=i/fps;route(i);
   for(let k=0;k<2;k++){
     clock=(i*2+k)/60;stepGame(dt,false);track.ticks++
   }
   if(paint){
     display(1/fps);
     if(Subway.active()&&$('streetVoice')?.offsetWidth)track.errors.push([i,'outdoor speech']);
     if(movie)originalSound();
     const gl=renderer.getContext().getError();
     if(gl)track.errors.push([i,gl])
   }
   const s=Subway.locateFloor(),zone=s?.zone||'surface';
   if(track.zones.at(-1)?.[0]!==zone)track.zones.push([zone,i,s?.i,s?.j]);
   track.frames++;
   if(i===n-1){
     track.finish=[player.x,player.y,player.z];track.phase=phase;
     if(movie)finishAudio()
   }
   return [phase,i,s?.i??-1,zone]
 }
 function still(j){
   while(cursor<j)frameAt(cursor++,false);
   const result=frameAt(cursor++,true);
   return {mode:'still',result,details:Subway.locateFloor()}
 }
 window.pv={start,frame:frameAt,audio:()=>track,pcm:()=>encoded};
 return {boot,still}
}

const dirRoot=join(runtime,'avenue');mkdirSync(dirRoot,{recursive:true});
const dir=mkdtempSync(join(dirRoot,'metro-film-'));
const host=process.env.SHRJY_ROAD_HOST||join(runtime,'host','previewHost.exe');
const raw=build(),hash=createHash('sha256').update(raw).digest('hex');
const page=unpack(raw).replace(/\n\}\)\(\);<\/script>/,m=>'\nwindow.metroFilm=('+preview.toString()+')('+n+','+(mode==='movie')+');'+m);
assert.ok(page.includes('window.metroFilm='));
const file=join(dir,'preview.html');writeFileSync(file,pack(page));
writeFileSync(join(dir,'snapshot.json'),JSON.stringify({hash,mode,n},null,2));
console.log(dir,'source',hash.slice(0,16));
function hostRun(label,args){
 const seq=join(dir,label+'.txt');writeFileSync(seq,['metroFilm.boot()',...args].join('\n')+'\n');
 const r=spawnSync(host,[file,seq,'1600','900',join(dir,label+'-profile')],
   {encoding:'utf8',windowsHide:true,maxBuffer:46000000,timeout:510000,cwd:dir});
 if(r.error)throw r.error;
 const lines=r.stdout.trim().split(/\r?\n/);
 writeFileSync(join(dir,label+'.log'),lines.filter(l=>!l.includes('PCM=')).join('\n')+'\n'+r.stderr);
 assert.equal(r.status,0,lines.find(q=>q.includes('ERROR'))?.slice(0,570)||lines.at(-1)?.slice(0,200));
 assert.equal(lines.at(-1),'Check [[],0]');
 const rows=lines.filter(q=>q.startsWith('{')).map(q=>JSON.parse(q));
 writeFileSync(join(dir,label+'.json'),JSON.stringify(rows,null,2));
 assert.deepEqual(rows[0]?.viewport,[1600,900]);
 return {rows,lines}
}

function verify(t){
 console.log(t.phase,t.frames,JSON.stringify(t.marks.map(([k,i])=>[k,i])));
 assert.equal(t.frames,n);assert.equal(t.ticks,n*2);assert.deepEqual(t.errors,[]);
 assert.equal(t.phase,'end');
 assert.deepEqual(t.zones.map(a=>a[0]),['surface','entry','stairs','security','tickets','gates','hall','down','platform','train',
   'platform','down','hall','gates','tickets','security','stairs','entry','surface'])
}
if(mode==='probe'){
 const steps=['pv.start(0)'];
 for(const j of [2,49,83,115,139,183,198,218,234,254,286,316,356,391,424,465,508,554,609,647,708,781,881,969,1034,1086,1113,1157,1215,1262,1305,1354,1398,1435,n-1]){
    steps.push('metroFilm.still('+j+')',':wait 68',':grab '+join(dir,'frame-'+j+'.png'))
 }
 steps.push('pv.audio()');
 const {rows}=hostRun('probe',steps);verify(rows.find(t=>t.mode==='journey'));
}else{
 const path=join(dir,'walk');
 const {lines,rows}=hostRun('movie',[':movie '+path+' 0 0 '+n+' 1 5',':until window.metroAudio','window.metroAudio','pv.pcm()']);
 const trace=JSON.parse(readFileSync(path+'-events.json','utf8'));
 assert.equal(readdirSync(path).filter(f=>f.endsWith('.jpg')).length,n);
 const a=rows.find(r=>r.mode==='audio');
 assert.ok(a&&a.rms>.00001&&a.peak<1&&a.samples===n*1600,JSON.stringify(a));
 const pcm=Buffer.from(JSON.parse(lines.find(l=>l.startsWith('"PCM='))).slice(4),'base64');
 assert.equal(pcm.length,a.samples*4);writeFileSync(path+'.pcm',pcm);
 verify(trace);console.log('audio',a.samples,a.peak,a.rms)
}
