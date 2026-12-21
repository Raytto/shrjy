// ─── sound.js ───
let ac=null,master=null,waterMix=null,rumble=null,rainWash=null,motor=null,hum=null,wetSound=null,noiseBuffer=null,initVolume=.27;
let inputAudio=null;
// A real choice in the hosted menu permits pre-warming while the map is
// being built. Do not enumerate devices, request capture, or override mute.
// Starting a hardware-backed context in a movement key handler can block
// the first step for ~200 ms on a cold WebView.
function warmStreetAudio(mode){
 const Context=window.AudioContext;
 if(!['online','arena','resume'].includes(mode)||ac||inputAudio||!soundOn||!Context||
    !navigator.userActivation?.hasBeenActive||document.hidden)return;
 const start=()=>{
   if(ac||inputAudio||!soundOn||!StreetStart.loading||document.hidden)return;
   if(typeof Context.prototype?.setSinkId!=='function')return bootSound();
   let ctx;
   try{ctx=new Context({sinkId:{type:'none'}})}catch{return bootSound()}
   if(ctx.sinkId?.type!=='none')return initGameSound(ctx);
   inputAudio=ctx;
   const abandon=()=>{
     if(inputAudio===ctx)inputAudio=null;
     ctx.close().catch(()=>{})
   };
   // Select only the browser's ordinary default. If switching is denied
   // discard the silent context and use the next normal input instead.
   try{
     ctx.setSinkId('').then(()=>{
       if(ac||!soundOn||document.hidden||inputAudio!==ctx)return abandon();
       inputAudio=null;initGameSound(ctx)
     },abandon)
   }catch{abandon()}
 };
 if(window.requestIdleCallback)requestIdleCallback(start,{timeout:520});
 else setTimeout(start,48)
}
function bootSound(){
 // A muted first input must not open an output device. The existing
 // audio toggle calls this again after turning game sound on.
 if(!soundOn)return;
 if(ac){if(ac.state==='suspended')ac.resume().catch(()=>{});return}
 if(inputAudio||!window.AudioContext)return;
 initGameSound()
}
function initGameSound(context){
 try{
  ac=context||new AudioContext();master=ac.createGain();master.gain.value=soundOn?initVolume:0;
  const lim=ac.createDynamicsCompressor();lim.threshold.value=-13;lim.ratio.value=5;lim.attack.value=.004;lim.release.value=.21;
  waterMix=ac.createBiquadFilter();waterMix.type="lowpass";waterMix.Q.value=-3.2;waterMix.frequency.value=18800;
  master.connect(waterMix);waterMix.connect(lim);
  if(ac.createWaveShaper){
    // A compressor with a finite attack can still pass coincident peaks.
    // Keep normal signals linear. Reserve headroom ahead of the shaper so
    // its input never hard-clips at the nominal full-scale sample.
    const head=ac.createGain(),ceiling=ac.createWaveShaper(),curve=new Float32Array(4097);
    head.gain.value=.125;
    for(let i=0;i<curve.length;i++){
      const x=(i-2048)/256,v=abs(x);
      curve[i]=v<=.75?x:Math.sign(x)*(.75+.21*Math.tanh((v-.75)/.21))
    }
    ceiling.curve=curve;
    lim.connect(head);head.connect(ceiling);ceiling.connect(ac.destination)
  }else lim.connect(ac.destination);
  FieldAudio.prepare(lim);
  const n=ac.sampleRate*2;noiseBuffer=ac.createBuffer(1,n,ac.sampleRate);let d=noiseBuffer.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const loop=(noise,type,hz,freq)=>{
    const s=noise?ac.createBufferSource():ac.createOscillator();
    if(noise){s.buffer=noiseBuffer;s.loop=true}else{s.type=type;s.frequency.value=hz}
    const low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=freq;
    const g=ac.createGain();g.gain.value=0;s.connect(low);low.connect(g);g.connect(master);s.start();
    return {s,low,g};
  };
  motor=loop(false,'sawtooth',41,210);hum=loop(false,'triangle',63,170);
  rainWash=loop(true,'',0,5450);wetSound=loop(true,'',0,1160);rumble=loop(true,'',0,126);
 }catch{soundOn=false}
}
function tone(f,f2,len,gain,wave='sine',delay=0){
 if(!ac||!soundOn)return;
 let s=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;s.type=wave;
 s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(max(.4,f2),t+len);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(max(.00011,gain),t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);
 s.connect(g);g.connect(master);s.start(t);s.stop(t+len+.03)
}
function hiss(f,f2,len,gain,delay=0,hp=false){
 if(!ac||!soundOn)return;
 const s=ac.createBufferSource(),g=ac.createGain(),filter=ac.createBiquadFilter(),t=ac.currentTime+delay;
 s.buffer=noiseBuffer;s.loop=true;filter.type=hp?'bandpass':'lowpass';filter.frequency.setValueAtTime(f,t);filter.frequency.exponentialRampToValueAtTime(f2,t+len);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(max(.00015,gain),t+.017);g.gain.exponentialRampToValueAtTime(.0001,t+len);
 s.connect(filter);filter.connect(g);g.connect(master);s.start(t);s.stop(t+len+.03)
}
// Fishing suspends the world, but casting, the bite and the catch play
// on the minigame's own clock. Keep the simulation pause independent.
function playSoundNow(){
 return soundOn&&(!hudPause&&(!paused||gate==='angling'||gate==='campus')||liveOverlay())
}
function sfx(k,v=1,at){
 if(!ac||!playSoundNow())return;
 if(FieldAudio.action(k,v,at))return;
 switch(k){
  case 'click':tone(515,930,.149,.235*v);break;
  case 'chime':TownSound.play('ravel',.169*v);for(let j=0;j<4;j++)tone([394,494,591,787][j],[393,493,590,786][j],.53,.31*v,'sine',j*.074);break;
  case 'jump':hiss(340,4000,.39,.45);break;
  case 'step':TownSound.step();hiss(470,118,.23,v*.89);tone(121,46,.16,.32*v);break;
  case 'splash':hiss(1260,360,.41,.47*v);break;
  case 'pulse':tone(510,47,.304,.72*v,'triangle');tone(182,679,.217,.41*v);hiss(2150,86,.32,.64*v);break;
  case 'impact':TownSound.play('charge',.475*v,.81);tone(109,29,.78,.93*v);hiss(2500,80,1.53,1.58*v);hiss(407,89,1.69,1.97*v,.041);hiss(6400,3200,.68,.36*v,.115,true);break;
  case 'fall':hiss(982,84,3.27,2.04*v);tone(59,23,2.15,.98*v);for(let j=0;j<7;j++)hiss(1081,160,.63,1.15*v,.16*j);break;
  case 'vortex':tone(296,45,2.71,.48*v,'triangle');tone(64,337,2.36,.47*v);hiss(267,3160,2.46,1.06*v);break;
  case 'water':hiss(133,2100,2.1,.82);hiss(939,330,3.34,.88,.31);break;
  case 'panel':case 'bonk':tone(183,41,.32,.71*v);hiss(1237,140,.29,.97*v);break;
  case 'swing':hiss(311,1807,.274,.45*v);break;
  case 'crash':TownSound.play('steel',.473*v,.77);hiss(2851,150,.94,.86*v);tone(140,57,.42,.82*v);break;
  case 'place':tone(219,591,.182,.43*v,'triangle');hiss(490,221,.146,.72*v);break;
  case 'door':tone(127,43,.261,.67);hiss(803,231,.284,.9);break;
  case 'engine':tone(34,157,.621,.31,'sawtooth');break;
  case 'horn':DriveTone.horn(vehicle);break;
 }
}
function updateSound(){
 if(!ac||!master)return;
 const t=ac.currentTime;
 const under=clamp(tide.value.x*1.52);
 waterMix.frequency.setTargetAtTime(540+18260*(1-under)**3,t,under>.5?.057:.14);
 const audible=playSoundNow();
 master.gain.setTargetAtTime(audible?initVolume:0,t,audible?.04:.009);
 // Settings can initialize the audio context before a character exists.
 if(!player||guard?.awaitStart&&!StreetStart.ready)return;
 const shower=BasinRain.noise();
 FieldAudio.update();DriveTone.update(vehicle,t,shower);
 TownSound.tick(t);
 rainWash.low.frequency.setTargetAtTime(1343+3382*shower,t,.3);rainWash.g.gain.setTargetAtTime(.086*shower,t,.268);
 wetSound.g.gain.setTargetAtTime(.156*shower,t,.2);rumble.g.gain.setTargetAtTime(cascades.length?.58:0,t,.23);
 if(vehicle?.rig&&typeof RigRide!=='undefined')RigRide.sound?.(vehicle,t);
}

