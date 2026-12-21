// Windows WebView2. The normal page is never instrumented or distributed.
// Optionally keep local stereo PCM for a listening comparison with --listen.
import { strict as assert } from 'node:assert';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build, unpack, pack } from '../build.mjs';

async function scene(run){
  capturing=true;
  const real=window.AudioContext,rate=48000,output={},clips={};
  const energy=a=>sqrt(a.reduce((s,v)=>s+v*v,0)/a.length);
  const wait=n=>new Promise(resolve=>setTimeout(resolve,n));
  const at=(o,dz=3)=>{camera.position.set(o.x,o.y,o.z+dz);camera.lookAt(o.x,o.y,o.z);camera.updateMatrixWorld()};
  const origin=V(0,130,0);
  closeSheet(false);leaveLook(false);hudPause=false;paused=false;gate='';
  soundOn=true;
  try{
    // The host is muted by design. Probe the real context without touching
    // Windows audio settings or requesting a microphone or media stream.
    bootSound();await FieldAudio.prepare();
    const meter=ac.createAnalyser(),data=new Float32Array(2048);
    master.connect(meter);await Promise.race([ac.resume(),wait(250)]);
    let peak=0;
    if(ac.state==='running'){
      sfx('impact');
      for(let i=0;i<12;i++){
        await wait(17);meter.getFloatTimeDomainData(data);
        peak=max(peak,energy(data))
      }
    }
    output.live={state:ac.state,ready:FieldAudio.state().ready,peak};
    await ac.close();
    // Render the very same graph, including the game's master compressor,
    // from a known zero sample. Offscreen playback timing is not a clock.
    window.AudioContext=function(){return new OfflineAudioContext(2,rate*4,rate)};
    async function take(name,trigger,listen=0,beforeDecode=false){
      ac=null;soundOn=true;gate='';paused=hudPause=false;at(origin);bootSound();
      if(!beforeDecode)await FieldAudio.prepare();
      const details=trigger()||{};
      const start=FieldAudio.state();
      const buffer=await ac.startRendering();
      await wait(1);
      const left=buffer.getChannelData(0),right=buffer.getChannelData(1);
      const n=rate*.35,first=left.findIndex((v,i)=>max(abs(v),abs(right[i]))>.002);
      let peak=0;
      for(let i=0;i<left.length;i++)peak=max(peak,abs(left[i]),abs(right[i]));
      if(run&&listen){
        const pcm=new Int16Array(round(rate*listen)*2);
        for(let i=0;i<pcm.length;i+=2){pcm[i]=left[i/2]*32767;pcm[i+1]=right[i/2]*32767}
        const bytes=new Uint8Array(pcm.buffer);let s='';
        for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));
        clips[name]=btoa(s)
      }
      if(details.targetHz){
        // Check the rendered signal, not just the parameters sent to the
        // oscillator. At 2 s the filter and pitch envelopes have settled.
        const level=hz=>{
          let a=0,b=0;
          for(let i=2*rate;i<2.5*rate;i++){
            a+=left[i]*cos(2*PI*hz*i/rate);b+=left[i]*sin(2*PI*hz*i/rate)
          }
          return 4*hypot(a,b)/rate
        };
        details.fundamental=level(details.targetHz);
        details.adjacent=max(level(details.targetHz+19),level(details.targetHz-21))
      }
      if(name.startsWith('rev-')){
        details.high=energy(left.subarray(rate*1.6,rate*1.9));
        details.off=energy(left.subarray(rate*3.1))
      }
      output[name]={...details,...start,released:FieldAudio.state().voices,peak,ms:first*1000/rate,
        left:energy(left.subarray(0,n)),right:energy(right.subarray(0,n)),tail:energy(right.subarray(rate*.14))}
    }
    await take('fallback',()=>{TownSound.material(origin,12,'metal')},0,true);
    await take('click',()=>{TownSound.material(origin,2,'metal')});
    await take('hard',()=>{TownSound.material(origin,21,'metal')});
    await take('distant',()=>{at(origin,128);TownSound.material(origin,21,'metal')});
    await take('beyond',()=>{at(origin,190);TownSound.material(origin,21,'metal')});
    const samples=[];
    for(const [k,type] of [['timber','tree'],['metal','pathLight'],['stone','floor'],['glass','stop']]){
      await take(k,()=>{
        const o=parts.find(p=>!p.dead&&p.solid&&p.draw?.length&&p.type===type&&(k!=='glass'||p.fitting==='pane')&&
          PropDebris.material(p)===(k==='timber'?'wood':k));
        if(!o)throw Error('No solid source for '+k);
        const before=new Set(rubble);
        Object.assign(player,{x:o.x,y:o.y,z:o.z+3});
        at(o);explodePiece(o,V(o.x,o.y,o.z+.1),15);
        const actual=rubble.filter(b=>!before.has(b)&&b.rigid&&b.source&&b.part&&b.size>.28&&b.material===(k==='timber'?'wood':k));
        const piece=actual.find(b=>k!=='timber'||b.kind==='log');
        if(!piece)throw Error('No source fragment for '+k+' '+JSON.stringify(rubble.filter(b=>!before.has(b)).slice(0,8).map(b=>[b.material,b.size,b.kind])));
        samples.push(piece);
        return {type:o.type,broken:o.dead,fragments:actual.length}
      },1.18)
    }
    // Drop one genuine cut from each of the four objects above onto the
    // same empty street. Keep its mesh, inertia and source material.
    for(const piece of samples){
      await take('drop-'+piece.material,()=>{
        const x=avenueX(0)+8,z=0,y=terrainDeck(x,z)+4+piece.extent;
        const b={...piece,x,y,z,wx:0,wy:0,wz:0,vx:0,vy:0,vz:0,hinge:null,rest:false,bounce:0,delay:0,
          on:null,contact:0,settle:null,q:piece.q.clone()};
        at({x,y:0,z});
        const emit=TownSound.debris;
        let hits=0,first=0,speed=0,t=0;
        TownSound.debris=(o,incoming)=>{
          if(!hits++){first=t;speed=incoming}
          return emit(o,incoming)
        };
        try{
          for(let i=0;i<360;i++){
            t+=1/90;
            PropDebris.step(b,1/90)
          }
        }finally{TownSound.debris=emit}
        return {hits,first,speed,rest:b.rest,bounces:b.bounce,size:b.size}
      },1.18)
    }
    await take('pile',()=>{
      for(let i=0;i<160;i++){
        for(const b of samples)TownSound.debris({...b,x:.2,y:130,z:.2},14)
      }
      const chips=FieldAudio.state().voices;
      sfx('impact');sfx('fall');sfx('crash');
      return {chips,contacts:160*samples.length}
    },2.67);
    await take('bounce',()=>{TownSound.debris({...origin,material:'wood',size:.44},13)},.67);
    await take('door',()=>{TownSound.carDoor(false,origin)},.68);
    await take('burst',()=>{sfx('pulse')},.68);
    await take('blast',()=>{detonate(V(4,130,0),2,10);return {flashed:uniforms.fire.value.w>0}},2.66);
    await take('fall',()=>{sfx('fall',.94,V(-4,130,0))},2.66);
    await take('deal',()=>{paused=true;gate='mahjong';updateSound();TownSound.tile('开打')},.88);
    await take('serve',()=>{paused=true;gate='tennis';updateSound();FieldAudio.play('knock',1.13,1.36,0,0,.048,'table')},.65);
    for(const k of ['mute','pause','hud','leave']){
      await take(k,()=>{
        // When leaving the table the street mix is supposed to return.
        // Isolate the independent table bus so ambient traffic isn't a leak.
        if(k==='leave'){master.disconnect();gate='mahjong';paused=true;updateSound();TownSound.tile('开打');gate='';paused=false}
        else{sfx('impact');if(k==='mute')soundOn=false;if(k==='pause')paused=true;if(k==='hud')hudPause=true}
        updateSound();
        if(k!=='leave')sfx('crash')
      })
    }
    await take('busy',()=>{
      for(let i=0;i<30;i++)FieldAudio.play('stone',.17,1,0,0,0,'chip');
      const chips=FieldAudio.state().voices;
      for(let i=0;i<30;i++)FieldAudio.play('metal',.33,1,0,0,0);
      const materials=FieldAudio.state().voices;
      sfx('impact');sfx('crash');sfx('fall');
      for(let i=0;i<30;i++)FieldAudio.play('crunch',.55,1,0,0,0);
      return {chips,materials}
    },2.6);
    // Deliberately bypass the ordinary repeat gap, aligning the loudest
    // samples on one channel to check the mixer under coincident peaks.
    await take('overlap',()=>{
      for(let i=0;i<32;i++)FieldAudio.play('boom',2.14,1,.9,0,0)
    });
    await take('auto',()=>{
      const x=avenueX(0)+8;
      Object.assign(player,{x,y:terrainDeck(x,4.9),z:4.9,a:0,fly:false,swim:false});
      const c=addCar(x,4.9,0,0x00a2ed,6,false,false),b=addCar(x,0,-.52,0xff5836,2,false,false);
      soundOn=false;board(c);soundOn=true;
      at(c);c.sp=50;c.locked=0;carMotion(1/60);
      return {dented:!!GarageWear.stamp(b)?.buckled}
    },1.26);
    // Compare contacts at one approach speed. Use actual chassis motion
    // on the boulevard, changing only the start pose and blocking traffic.
    const c=vehicle,dt=1/60;
    for(const other of cars)if(other!==c)other.dead=true;
    function drive(x,y,z,angle=0){
      repairCar(c,c.hullMax);
      Object.assign(c,{x,y,z,a:angle,sp:23,turn:0,roll:0,pitch:0,steer:0,vy:0,vx:0,vz:0,spin:0,
        locked:0,grounded:true,slip:0,roadAngle:0,brake:0,wobble:0,brakePitch:0,reverseHold:0});
      c.susp.fill(0);at(c);
      const before=c.hull;
      for(let i=0;i<16&&!c.locked;i++){sim+=dt;now+=dt;stepRoadCar(c,dt,true,0)}
      return before-c.hull
    }
    for(const k of ['tree','lamp','divider','coupe']){
      await take(k,()=>{
        let damage,o;
        if(k==='coupe'){
          const x=avenueX(0)+8;
          o=addCar(x,0,-.52,0xff5836,2,false,false);
          damage=drive(x,terrainDeck(x,4.9),4.9)
        }else if(k==='divider'){
          const row=viaRoutes.find(b=>b.route.id==='ocean').steps.find(t=>t.y<-3&&t.panels.some(q=>q.footRails?.some(o=>o.roadPiece==='median')));
          o=row.panels.flatMap(q=>q.footRails||[]).find(o=>o.roadPiece==='median');
          const r=(c.def.d+o.od)*.5+.05;
          damage=drive(o.x+row.si*r,row.y,o.z-row.co*r,atan2(-row.si,-row.co))
        }else{
          let a=0;
          for(const angle of [0,HPI,-HPI,PI]){
            a=angle;
            o=parts.find(q=>{
              if(q.dead||!q.solid||(k==='tree'?q.type!=='tree'||q.draw[0]?.t!==51||q.h<4.3:q.streetTag?.kind!=='lamp'))return false;
              if(hypot(q.x-avenueX(0),q.z)>265||groundAt(q.x,q.z)!==0)return false;
              for(let d=1.7;d<8;d+=.5)if(obAt(q.x-d*sin(a),0,q.z+d*cos(a),1,1.7))return false;
              return true
            });
            if(o)break
          }
          if(!o)throw Error('No clear approach to '+k);
          damage=drive(o.x-4.8*sin(a),0,o.z+4.8*cos(a),a)
        }
        return {damage,hit:k==='coupe'?o.tagged===c:o.dead}
      },1.4)
    }
    // A throttled engine at the same fraction of its own redline.
    // Test the signal through the normal in-game mixer and master limiter.
    for(const style of [2,5,6,20,22,23,24,26,27,28,29,30,31,32,33]){
       await take('motor-'+style,()=>{
          const f=drivingProfiles[style];
          const c={style,def:f,grounded:true,x:0,y:160,z:0,a:0,sp:12,slip:0,engineLoad:.73,brake:0,soak:0};
          const d=Tyres.reset(c);
          d.rev=.721;d.rpm=round(f.limit*d.rev);
          const out=DriveTone.characterize(c,.75,false,0);
          DriveTone.update(c,0,0);DriveTone.update(c,.75,0);
          return {targetHz:out.f,band:out.curve}
       })
    }
    for(let exhaust=0;exhaust<=3;exhaust++){
      await take('trial-'+exhaust,()=>{
        DriveTone.preview(2,{exhaust})
      },1.56);
      await take('tailpipe-'+exhaust,()=>{
        const style=2,mods={exhaust},def=Tyres.tuned(style,mods);
        const c={style,def,mods,grounded:true,x:0,y:160,z:0,a:0,sp:12,slip:0,engineLoad:.73,brake:0,soak:0};
        const d=Tyres.reset(c);d.rev=.721;d.rpm=round(def.limit*d.rev);
        const p=DriveTone.characterize(c,.75,false,0);
        DriveTone.update(c,0,0);DriveTone.update(c,.75,0);
        return {band:p.curve,cutoff:p.cutoff,targetHz:p.f}
      })
    }
    await take('rev-hold',()=>{
      DriveTone.preview(2,{exhaust:3},true);
      const context=ac;
      context.suspend(2.03).then(()=>{DriveTone.releasePreview();context.resume()})
    });
    await take('rev-tap',()=>{DriveTone.preview(2,{exhaust:1},true);DriveTone.releasePreview()});
    await take('rev-exit',()=>{DriveTone.preview(2,{exhaust:2},true);DriveTone.stopPreview()});
    window.clips=clips;window.measures=output
  }finally{window.AudioContext=real}
}

const listen=process.argv.includes('--listen');
const host=resolve(process.argv[2]||'tools/film/previewHost.exe');
assert(existsSync(host),'Pass the path to previewHost.exe');
const dir=mkdtempSync(join(process.env.CWW_JOB_RUNTIME||tmpdir(),'audio-'));
const html=unpack(build()),index=html.lastIndexOf('})();</script>');
assert(index>0);
const hook='\ncapturing=true;window.listenScenes=()=>{('+scene.toString()+')('+listen+').catch(e=>window.measures={error:e.stack});return true};\n';
writeFileSync(join(dir,'test.html'),pack(html.slice(0,index)+hook+html.slice(index)));
writeFileSync(join(dir,'steps.txt'),'window.listenScenes()\n:wait 13500\nwindow.measures||"timeout"\nwindow.clips||{}\n');
try{
  const game=spawnSync(host,['test.html','steps.txt','1152','648','profile'],{cwd:dir,windowsHide:true,timeout:120000,maxBuffer:16000000,encoding:'utf8'});
  assert.equal(game.status,0,game.error?.message||game.stderr||game.stdout?.slice(0,800));
  const lines=game.stdout.trim().split(/\r?\n/);
  assert.equal(lines.pop(),'Check [[],0]');
  const [boot,started,a,media]=lines.map(s=>JSON.parse(s));
  assert(boot[1]&&started&&a&&a!=='timeout'&&!a.error,a?.error||'Audio verification incomplete');
  writeFileSync(join(dir,'measures.json'),JSON.stringify(a,null,2));
  for(const [k,data] of Object.entries(media))writeFileSync(join(dir,k+'.s16le'),Buffer.from(data,'base64'));
  console.log('Audio verification',dir);
  assert.equal(a.live.ready,11);
  const engines=Object.entries(a).filter(([name])=>name.startsWith('motor-'));
  assert.equal(engines.length,15);
  for(const [key,v] of engines){
    assert(v.peak>.004&&v.fundamental>.0008&&v.fundamental>v.adjacent*2,key+' missing spectral peak '+JSON.stringify(v));
  }
  assert.equal(new Set(engines.map(([,v])=>v.band+'/'+v.targetHz.toFixed(1))).size,15);
  const kit=[0,1,2,3].map(n=>a['tailpipe-'+n]),auditions=[0,1,2,3].map(n=>a['trial-'+n]);
  assert.equal(new Set(kit.map(v=>v.band)).size,4);
  assert(kit[1].cutoff<kit[0].cutoff&&kit[0].cutoff<kit[2].cutoff&&kit[2].cutoff<kit[3].cutoff);
  for(const a of kit)assert(a.fundamental>.0008&&a.peak>.005);
  for(const a of auditions)assert(a.peak>.005&&a.tail>.0001);
  assert(a['rev-hold'].high>.001&&a['rev-hold'].off<.00001,JSON.stringify(a['rev-hold']));
  assert(a['rev-tap'].peak>.005&&a['rev-tap'].high<.00001&&a['rev-exit'].high<.00001&&a['rev-exit'].off<.00001);
  console.log('PASS workshop hold/release, tap, exit',a['rev-hold'].high,a['rev-hold'].off);
  assert(auditions[1].tail<auditions[0].tail*.9&&auditions[0].tail<auditions[2].tail&&auditions[2].tail<auditions[3].tail,JSON.stringify(auditions));
  console.log('PASS 15 engine voices and four exhaust profiles, booth RMS',auditions.map(q=>q.tail.toFixed(5)));
  if(a.live.state==='running')assert(a.live.peak>.01,'Silent live context');
  for(const [name,v] of Object.entries(a)){
    if(name==='live')continue;
    assert(Number.isFinite(v.peak)&&v.peak<.99,name+' clipped');
    assert.equal(v.released,0,name+' retained a finished voice');
    assert.equal(v.ready,name==='fallback'?0:11,name+' decode');
  }
  for(const k of ['timber','glass','stone','metal']){
    assert(a[k].broken&&a[k].played.includes('field-'+k)&&a[k].peak>.08&&a[k].ms<30,k+' contact')
  }
  assert(a.fallback.peak>.01&&!a.fallback.voices);
  assert(a.hard.left>a.click.left*1.8&&a.distant.left<a.hard.left*.4&&a.beyond.peak===0);
  assert(a.distant.ms>90&&a.distant.ms<120&&a.hard.ms<25);
  for(const [key,sample] of [['wood','knock'],['stone','stone'],['glass','glass'],['metal','metal']]){
    const drop=a['drop-'+key];
    assert(drop.hits===1&&drop.voices===1&&drop.bounces>1&&drop.rest&&drop.played.includes('chip-'+sample)&&drop.ms<40&&drop.peak>.002,
        key+' '+JSON.stringify(drop))
  }
  assert(a.pile.chips===4&&a.pile.voices===7&&a.pile.played.includes('field-boom')&&a.pile.peak>.15);
  assert(a.serve.voices===1&&a.serve.played.includes('table-knock')&&a.serve.peak>.01);
  assert(a.bounce.played.includes('chip-knock')&&a.bounce.peak<a.timber.peak);
  assert(a.door.played.includes('field-slam')&&a.door.peak>.01&&a.burst.played.includes('field-burst')&&a.burst.peak>.01);
  assert(a.blast.flashed&&a.blast.played.includes('field-boom')&&a.blast.ms<30);
  assert(a.blast.right>a.blast.left*2&&a.fall.left>a.fall.right*2);
  assert(a.deal.voices===12&&a.deal.peak>.01);
  for(const k of ['mute','pause','hud','leave'])assert(a[k].tail<.00001&&!a[k].played.includes('field-crunch'),k+' leaked audio');
  assert(a.busy.chips===8&&a.busy.materials===14&&a.busy.voices===18);
  assert(a.overlap.voices===18&&a.overlap.peak>.24&&a.overlap.peak<=.961);
  assert(['boom','crunch','rubble'].every(k=>a.busy.played.includes('field-'+k)));
  assert(a.auto.dented&&a.auto.played.includes('field-crunch')&&a.auto.ms<30);
  for(const [k,key] of [['tree','timber'],['lamp','metal'],['divider','stone'],['coupe','crunch']]){
    const t=a[k];
    assert(t.hit&&t.damage>0&&t.played.includes('field-'+key)&&t.played.includes(k==='coupe'?'field-crunch':'panel-slam')&&t.ms<40,
      '23 m/s '+k+' '+JSON.stringify(t))
  }
  assert(a.coupe.left<a.auto.left,'Closing speed did not affect crunch level');
  console.log('PASS',Object.keys(a).length,'audio scenes',JSON.stringify({live:a.live,impactMs:a.auto.ms,blastMs:a.blast.ms,peak:a.busy.peak}));
}finally{
  await rm(join(dir,'profile'),{recursive:true,force:true,maxRetries:12,retryDelay:140})
}
