// Windows: node tests/music-scenes.mjs <previewHost.exe> [--listen]
// The muted, isolated WebView has no OS focus. Simulate foreground state
// only in this fixture, and use the actual game synth, filter and limiter.
import {readFileSync,writeFileSync,mkdtempSync,existsSync} from 'node:fs';
import {rm} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {Script} from 'node:vm';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';

const code=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const source=`
function fixture(engine,random){
  const document={hidden:false,hasFocus:()=>true,querySelector:()=>null,addEventListener(){}},
        Math=Object.assign(Object.create(globalThis.Math),{random:()=>random}),
        {max,min,round,abs}=Math;
  function AudioContext(){return engine}
  const FieldAudio={prepare(){}},BasinRain={noise:()=>0},Online={},skyPart=()=>1;
  const controller={phase:'ready'},player={},director=null,guard=controller,vehicle=null,race=null;
  const playing=g=>g.phase!=='ready',shaking=0,slow=false,cascades=[],hudPause=false,cursorPanel=false;
  let soundOn=true,paused=false,gate='';
  ${code('sound')}
  ${code('scorebeat')}
  bootSound();
  // Remove world ambience at its source so silence and levels measure the score alone.
  master.disconnect();
  return {meter(m){waterMix.connect(m)},read:ParkRadio.read,pump:ParkRadio.pump,
    frame(t,panel='',phase='ready',muted=false){
      gate=panel;paused=!!panel;soundOn=!muted;controller.phase=phase;
      ParkRadio.tick(t);return ParkRadio.read()[0]
    }}
}
`;
async function measure(listen){
 const rate=24000,clips={};
 function power(signal,a,b){
   const l=signal.getChannelData(0),r=signal.getChannelData(1);
   let sum=0,start=Math.round(a*rate),end=Math.round(b*rate);
   for(let i=start;i<end;i++)sum+=l[i]*l[i]+r[i]*r[i];
   return Math.sqrt(sum/(2*(end-start)))
 }
 function clip(name,signal,a,b){
   if(!listen)return;
   const l=signal.getChannelData(0),r=signal.getChannelData(1);
   const pcm=new Int16Array((b-a)*rate*2);
   for(let i=0;i<pcm.length;i+=2){
     pcm[i]=Math.round(32767*l[a*rate+i/2]);pcm[i+1]=Math.round(32767*r[a*rate+i/2])
   }
   const bytes=new Uint8Array(pcm.buffer);let s='';
   for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));
   clips[name]=btoa(s)
 }
 async function take(length,first,scenario){
   const engine=new OfflineAudioContext(2,length*rate,rate),app=fixture(engine,first);
   const changes=[];
   // Queue a few bars at a time, just as the live game does. Enqueuing
   // thousands of distant notes at t=0 overloads some offline renderers.
   let result,hold;
   for(let start=0;start<length;start+=5){
      if(hold)await hold;
      for(let t=start;t<Math.min(start+5,length);t+=.125){
         const k=app.frame(t,...scenario(t));
         if(changes.at(-1)?.[0]!==k)changes.push([k,t])
      }
      hold=start+5<length?engine.suspend(start+5):null;
      if(result)await engine.resume();
      else result=engine.startRendering()
   }
   const signal=await result;
   let peak=0;
   for(let c=0;c<2;c++){
     const data=signal.getChannelData(c);
     for(let i=0;i<data.length;i++)peak=Math.max(peak,Math.abs(data[i]))
   }
   return {signal,changes,peak}
 }
 const base=await take(13,.91,()=>[]);
 const scene=await take(15,.91,t=>[t<2?'':t<4?'phone':t<6?'map':t<8?'pause':'',t>=11&&t<12?'swarm':t>=12&&t<13?'duel':'ready',t>=14]);
 const walk=await take(168,.12,()=>[]);
 const ratio=(a,b)=>power(scene.signal,a,b)/power(base.signal,a,b);
 const windows=Array.from({length:12},(_,i)=>power(walk.signal,159+i*.2,159+(i+1)*.2));
 clip('jinjiang',base.signal,0,13);clip('ui-and-battle',scene.signal,0,15);
 clip('handover',walk.signal,154,168);
 const live=new AudioContext(),controller=fixture(live,.73),meter=live.createAnalyser();
 controller.meter(meter);
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 await Promise.race([live.resume(),wait(270)]);
 const state=live.state,samples=new Float32Array(2048);let level=0;
 if(state==='running'){
    for(let i=0;i<42;i++){
       controller.pump();await wait(25);meter.getFloatTimeDomainData(samples);
       level=Math.max(level,Math.sqrt(samples.reduce((s,v)=>s+v*v,0)/samples.length))
    }
 }
 await live.close();
 window.clips=clips;
 return {live:{state,level},peak:Math.max(scene.peak,base.peak,walk.peak),
    cues:scene.changes,walk:walk.changes,handoverMin:Math.min(...windows),
    base:power(base.signal,0,10),phone:ratio(3,3.8),map:ratio(5,5.8),pause:ratio(7,7.8),
    resumed:ratio(9.5,10.8),mute:power(scene.signal,14.5,15)}
}
function wav(data){
 const h=Buffer.alloc(44);h.write('RIFF');h.writeUInt32LE(data.length+36,4);
 h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);
 h.writeUInt32LE(24000,24);h.writeUInt32LE(96000,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);
 h.write('data',36);h.writeUInt32LE(data.length,40);return Buffer.concat([h,data])
}
const listen=process.argv.includes('--listen');
const script=source+'\nwindow.runMusic=()=>{('+measure.toString()+')('+listen+').then(m=>window.measures=m,e=>window.measures={error:e.stack});return true}';
new Script(script);
if(process.argv.includes('--check')){console.log('Music Web Audio fixture parsed');process.exit(0)}
const host=resolve(process.argv[2]||'tools/film/previewHost.exe');
assert(existsSync(host),'Pass the path to the offline previewHost.exe');
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'music-render-'));
console.log('Web Audio proof',dir);
writeFileSync(join(dir,'music.html'),'<meta charset="utf-8"><title>Park radio</title><main id="splash" hidden></main><script>'+script+'</script>');
writeFileSync(join(dir,'steps.txt'),'window.runMusic()\n:until window.measures\nwindow.measures\nwindow.clips||{}\n');
try{
  const game=spawnSync(host,['music.html','steps.txt','680','360','profile'],{cwd:dir,windowsHide:true,timeout:65000,maxBuffer:16000000,encoding:'utf8'});
  assert.equal(game.status,0,game.error?.message||game.stderr||game.stdout?.slice(0,550));
  const lines=game.stdout.trim().split(/\r?\n/);
  assert.equal(lines.pop(),'Check [[],0]');
  const [boot,started,a,clips]=lines.map(s=>JSON.parse(s));
  assert.ok(boot[1]&&started&&a&&!a.error,a?.error||'Audio measurement incomplete');
  writeFileSync(join(dir,'measures.json'),JSON.stringify(a,null,2));
  for(const [name,pcm] of Object.entries(clips))writeFileSync(join(dir,name+'.wav'),wav(Buffer.from(pcm,'base64')));
  console.log(JSON.stringify(a));
  assert.deepEqual(a.cues.map(c=>c[0]),['river','chase','titan','river']);
  assert.deepEqual(a.walk.map(c=>c[0]),['garden','river']);
  assert.ok(a.walk[1][1]>=159.5&&a.walk[1][1]<=160.1);
  assert.ok(a.peak>.008&&a.peak<.99&&a.base>.001&&a.handoverMin>.0005);
  for(const key of ['phone','map','pause'])assert.ok(a[key]>.41&&a[key]<.57,key+' attenuation');
  assert.ok(a.resumed>.95&&a.resumed<1.05&&a.mute<.00001);
  if(a.live.state==='running')assert.ok(a.live.level>.001,'Live context stayed silent');
  console.log('PASS offline mix, UI, battle, rollover, mute. Live context:',a.live.state)
}finally{
  await rm(join(dir,'profile'),{recursive:true,force:true,maxRetries:12,retryDelay:140})
}
