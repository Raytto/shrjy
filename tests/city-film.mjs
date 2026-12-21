// Local capture. Use "preview" for a quick check and "movie" to render every
// frame. PCM comes from the in-game Web Audio graph on the simulation clock.
import {build,unpack,pack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

function shoot(){
 const app=streetLab;
 let frames,kind,actor,off,i=-1,pcm,base,compass;
 const r=n=>round(n*1000)/1000,check=(v,m)=>{if(!v)throw Error(m)};
 const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
 const traces=[],sounds=[];
 function opening(name,count){
   kind=name;frames=count;app.start();
   if(kind==='day')app.daySetup();
   else{
     const [area,k,d,offset,pitch,side]={
       tea:['park','sun',4.22,.02,-.155,0],
       cake:['alley','cake',3.62,.008,-.154,0],
       sugar:['alley','sugar',3.52,-.02,-.154,0],
       plant:['office','plant',3.97,.018,-.15,0],
       d5:['office','d5',3.33,.005,-.204,0],
       river:['river','river',4.32,.17,-.167,.31],
       lake:['lake','river',4.32,.17,-.167,.31],
       tents:['park','tent',4.26,-.155,-.168,0],
       rain:['park','mat',4.26,.1,-.18,0],
       dusk:['park','work',4.27,.04,-.156,0]
     }[name];
     app.region(area);
     actor=app.view(k,d,offset,pitch,side);
     if(kind==='dusk'){app.weather(1,19.65);app.run(.14)}
     compass=player.a;
   }
   off=new OfflineAudioContext(1,44100*frames/30,44100);
   const graph=new Proxy(off,{get(target,k){
     if(k==='currentTime')return max(0,i/30);
     if(k==='state')return 'running';
     const p=Reflect.get(target,k,target);
     return typeof p==='function'?p.bind(target):p
   }});
   const standard=window.AudioContext;
   if(ac)ac.close().catch(()=>{});
   ac=null;soundOn=true;
   try{window.AudioContext=function(){return graph};bootSound()}finally{window.AudioContext=standard}
   check(ac===graph&&master,'offline audio setup');
   for(const k of ['tone','hiss','sfx']){
     const fn=k==='tone'?tone:k==='hiss'?hiss:sfx;
     const wrap=(...a)=>{sounds.push([i,k,...a.filter(t=>['string','number'].includes(typeof t))]);return fn(...a)};
     if(k==='tone')tone=wrap;else if(k==='hiss')hiss=wrap;else sfx=wrap
   }
   FieldAudio.prepare().then(()=>{window.mixReady=true});
   base=sim;
   return {name,count,x:r(player.x),z:r(player.z),target:actor?.kind}
 }
 function mixdown(){
   soundOn=false;
   off.startRendering().then(audio=>{
     const a=audio.getChannelData(0),v=new Int16Array(a.length);
     let peak=0,rms=0;
     for(let j=0;j<v.length;j++){
       v[j]=round(clamp(a[j],-1,1)*32765);
       peak=max(peak,abs(a[j]));rms+=a[j]*a[j]
     }
     const b=new Uint8Array(v.buffer);
     let str='PCM=';for(let k=0;k<b.length;k+=24576)str+=btoa(String.fromCharCode(...b.subarray(k,k+24576)));
     pcm=str;
     window.soundStats={name:kind,samples:a.length,peak,rms:sqrt(rms/a.length),events:sounds.length}
   }).catch(e=>{window.soundStats={error:e.stack}})
 }
 function act(){
   const press=()=>{check(nearestStop()?.streetScene===actor,'no action '+[kind,i,stationPrompt()]);app.tap()};
   const walk=(end,pitch)=>{
     if(i===3)app.key('KeyW');
     if(i===end)app.key('KeyW',false);
     if(i<=end)player.p=mix(-.144,pitch,ease((i-4)/(end-4)))
   };
   if(kind==='cake'){
     walk(27,-.212);
     if(i===46||i===116)press()
   }else if(kind==='sugar'){
     walk(21,-.209);
     if(i===44)press()
   }else if(kind==='tea'){
     if(i<46)walk(34,-.183);
     if(i===47)press();
     if(i===101)app.key('KeyA');
     if(i===120)app.key('KeyA',false);
     if(i===155)app.key('KeyD');
     if(i===196)app.key('KeyD',false);
     if(i>=58)player.a=player.stool.yaw+.438*ease((i-65)/158)
   }else if(kind==='plant'){
     walk(19,-.202);
     if(i===41||i===262)press()
   }else if(kind==='d5'){
     player.a=-actor.a-.209*ease(i/29)+.424*ease((i-205)/41);
     if(i===41||i===255)press()
   }else if(kind==='river'||kind==='lake'||kind==='tents'){
     player.a=compass-.116+.266*ease(i/frames);
     player.p=-.128-.078*ease(i/frames);
     if(i===17)app.key('KeyW');
     if(i===57)app.key('KeyW',false);
     if(i===77)press();
     if(i>=88){
       const pan=ease((i-88)/146);
       player.a=player.stool.yaw-(kind==='tents'?.607:.344)*pan;
       if(kind!=='tents')player.p=-.203+.207*pan
     }
   }else if(kind==='rain'||kind==='dusk'){
     if(i===59)app.weather(kind==='rain'?2:1,kind==='rain'?14:21.45);
     player.a=compass-.039+.13*ease(i/frames)
   }
 }
 function frameStep(index,render=true){
   i=index;
   if(kind==='day')app.advance(1,render);
   else{
     act();
     simulate(1/60);simulate(1/60);
     if(render)display(1/30);else{viewCamera(1/30);daylight();CityLife.paint()}
   }
   app.watch();
   check(!gate&&!paused,'unplanned overlay '+gate);
   const v=app.read().voice;
   const sample=[i,r(sim-base),r(player.x),r(player.z),player.stool?.p.streetScene?.kind||'',
     $('streetVoice').hidden?'':v?.k,$('streetVoice').hidden?'':v?.text,actor?.cake||actor?.spin?.index||'',
     actor?.offer?.which??null,r(actor?.slide||0),r(inGameTime()),app.read().season];
   traces.push(sample);
   if(i===frames-1){
     if(kind==='day')app.finishDay();
     if(kind==='cake')check(actor.cake==='good','cake not cooked');
     if(kind==='sugar')check(actor.spin?.ready,'wheel did not land');
     if(kind==='tea')check(player.stool&&actor.slide>.46,'stool failed');
     if(kind==='plant')check(actor.planted===1&&traces.some(x=>x[5]==='rumor')&&traces.some(x=>x[5]==='plantSeat'),'plant reservation missed');
     if(kind==='d5')check(traces.some(p=>p[8]===0)&&traces.some(p=>p[8]===1),'D5 branch missing');
     if(kind==='rain'||kind==='dusk')check(!app.groups().includes(actor),'closed stall not retired');
     mixdown()
   }
   return sample
 }
 window.pv={
   open:opening,start:()=>({kind,frames,ready:window.mixReady}),frame:frameStep,
   audio:()=>({kind,frames,traces,sounds,...app.result()}),pcm:()=>pcm
 }
}
const [host='tools/film/previewHost.exe',kind='tea',mode='preview',w='1600',h='900']=process.argv.slice(2);
const frames={tea:240,cake:201,sugar:222,plant:468,d5:444,tents:240,river:240,lake:240,rain:255,dusk:247,day:360}[kind];
assert.ok(frames&&['movie','preview'].includes(mode));
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'street');
mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,kind+'-'+mode+'-'));
const stage=readFileSync(new URL('./city-life-stage.js',import.meta.url),'utf8');
const stock=unpack(build()),end='\n})();</script>',game=stock.replace(end,()=>stage+'\n('+shoot.toString()+')();'+end);
assert.notEqual(game,stock);
const hash=createHash('sha256').update(stock).digest('hex');
const steps=['pv.open('+JSON.stringify(kind)+','+frames+')',':until window.mixReady'];
if(mode==='movie')steps.push(':movie frames 0 0 '+frames+' 1 7');
else{
  steps.push('pv.start()');
  for(let i=0;i<frames;i+=30){
    const end=Math.min(frames-1,i+29);
    steps.push('(()=>{for(let i='+i+';i<'+end+';i++)pv.frame(i,i%8===0);return pv.frame('+end+')})()',
       ':wait 90',':grab '+String(end).padStart(4,'0')+'.png')
  }
  steps.push("'DATA='+JSON.stringify(pv.audio())")
}
steps.push(':until window.soundStats','window.soundStats','pv.pcm()');
writeFileSync(join(dir,'world.html'),pack(game));writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log(dir,'source',hash.slice(0,16));
const bin=(exe,args,extra={})=>spawnSync(exe,args,{cwd:dir,windowsHide:true,encoding:'utf8',maxBuffer:8e6,timeout:480000,...extra});
const hostRun=bin(resolve(host),['world.html','steps.txt',w,h,'profile']);
const raw=(hostRun.stdout||'').trim().split(/\r?\n/);
const encoded=raw.find(s=>s.startsWith('"PCM=')),data=raw.find(s=>s.startsWith('"DATA='));
const log=raw.filter(s=>s!==encoded&&s!==data).join('\n')+'\n'+hostRun.stderr;
writeFileSync(join(dir,'host.log'),log);
if(hostRun.status||log.includes('ERROR'))console.log(log.split(/\n/).filter(a=>a.includes('ERROR')).slice(0,3).join('\n').slice(0,350));
assert.ifError(hostRun.error);assert.equal(hostRun.status,0);
assert(raw.at(-1)==='Check [[],0]'&&!log.includes('ERROR')&&encoded);
const audio=JSON.parse(raw.find(s=>s.startsWith('{')&&s.includes('"samples"')&&s.includes('"rms"')));
const pcm=Buffer.from(JSON.parse(encoded).slice(4),'base64');
assert.equal(pcm.length,frames*2940);
writeFileSync(join(dir,'game.pcm'),pcm);
const trace=join(dir,'frames-events.json');
if(data)writeFileSync(trace,JSON.parse(data).slice(5));
const {traces,sounds,heard,actions,gl,wallet,final,stats}=JSON.parse(readFileSync(trace,'utf8'));
assert.equal(traces.length,frames);assert.equal(gl,0);
assert.deepEqual(wallet,final);
const endSec=kind==='day'?360:frames/30;
assert(Math.abs(endSec-traces.at(-1)[1])<.002);
console.log('cues',audio.events,'peak',audio.peak,'RMS',audio.rms);
console.log(heard.map(r=>r[2]).join(' / '));
if(mode==='movie'){
 assert.deepEqual(readdirSync(join(dir,'frames')).filter(a=>a.endsWith('.jpg')).sort(),Array.from({length:frames},(_,i)=>String(i).padStart(4,'0')+'.jpg'));
 const output=bin('ffmpeg.exe',['-v','error','-threads','3','-framerate','30','-i','frames/%04d.jpg','-f','s16le','-ar','44100','-ac','1','-i','game.pcm','-pix_fmt','yuv420p','-c:v','libx264','-threads','4','-crf','16','-preset','fast','-c:a','aac','-b:a','128k','-ar','48000','-ac','2','-af','volume='+Math.min(18,Math.max(0,-1.2-20*Math.log10(audio.peak||1))).toFixed(1)+'dB','-movflags','+faststart',kind+'.mp4']);
 assert.equal(output.status,0,output.stderr);
 const probe=bin('ffprobe.exe',['-v','error','-show_entries','stream=codec_name,codec_type,width,height,nb_frames,sample_rate,duration','-of','json',kind+'.mp4']);
 assert.equal(probe.status,0,probe.stderr);
 const {streams}=JSON.parse(probe.stdout);
 const v=streams.find(s=>s.codec_type==='video'),a=streams.find(s=>s.codec_type==='audio');
 assert.equal(v.codec_name,'h264');assert.equal(+v.nb_frames,frames);
 assert.equal(v.width,+w);assert.equal(v.height,+h);
 assert.equal(a.codec_name,'aac');assert.equal(+a.sample_rate,48000);
 assert(Math.abs(+a.duration-frames/30)<.04);
 const verify=bin('ffmpeg.exe',['-hide_banner','-v','error','-threads','3','-xerror','-i',kind+'.mp4','-f','null','-']);
 assert.equal(verify.status,0,verify.stderr)
}
writeFileSync(join(dir,'summary.json'),JSON.stringify({hash,frames,kind,w,h,heard,actions,stats,audio},null,1));
console.log('PASS',kind,frames,mode);
