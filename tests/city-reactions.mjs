// Run with the compiled tools/film/previewHost.exe. All probes and input
// automation live only in a private, throw-away offline build.
import { build, unpack, pack } from '../build.mjs';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';

function stage(){
 const key=(code,down)=>{inputs.push([index,code,down]);dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true,cancelable:true}))};
 const tap=code=>{key(code,true);key(code,false)};
 const ok=(test,what)=>{if(!test)throw Error(what)};
 const r=v=>v==null?null:round(v*1000)/1000;
 const pose=n=>n&&[n.x,n.y,n.z].map(r);
 const inputs=[],events=[],samples=[],lines=[],arms=[],anchors=[];
 let scenario='',frames=0,pcm=null,off=null,index=-1,aim=null,shoot=false,held=false,prev=NaN;
 let speech=null,threat=null,lastVoice=null,applause=0,edgeAt=null,headAt=null,turn=null,contact=false,fishHud=null;
 const voice=()=>CityLife.inspect().voice;
 const bubble=()=>$('streetVoice');
 const angular=(a,p)=>{const k=.0028*(aiming?.61:1);pan(ang(player.a,a)/k,(player.p-p)/k,false,1)};
 function stand(x,y,z,a,p=-.12){
   Object.assign(player,{x,y,z,a,p,vx:0,vy:0,vz:0,speed:0,ground:true,fly:false,swim:false,stool:null});
   cool=0;closestActors();viewCamera(.05)
 }
 // Only the starting position, time of day, and optional boss phase are
 // fixtures. Citizens, fish, damage, loot, speech and gestures stay live.
 function init(kind,count,x,z,a,scout,english){
   capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;setHour(13,true);BasinRain.choose(1);
   // The offscreen host has no trusted mouse activation when closing the
   // fishing panel. Keyboard mode avoids the unrelated pointer-lock prompt.
   modeCam=0;mouseMode=kind!=='fish';window.parkLanguage.set(english);syncUI();stepGame(.08);
   scenario=kind;frames=count;
   const fish=kind==='fish';
   x??=fish?-242:-827;z??=fish?340:-2439.37;a??=fish?PI:-.264;
   stand(x,floorAt(x,.12,z,.14),z,a,fish?-.16:kind==='dragon'?.47:-.1);stepGame(2.16);
   if(fish&&x===-242&&z===340){
     angular(-1.86,-.16);key('KeyW',true);stepGame(3.83);key('KeyW',false);angular(3.27,-.16);stepGame(.18)
   }
   const info=CityLife.inspect(),here=info.groups.filter(g=>!g.gone&&g.people.length)
    .sort((a,b)=>blip(a,player)-blip(b,player)).slice(0,9);
   if(scout)return {at:pose(player),g:here.map(g=>[g.kind,pose(g),g.people.map(pose)]),bank:Angling.near()?.kind,near:nearestStop()?.kind};
   // Measure the animated right wrist only when the speaking citizen
   // is drawn by the game. Forward every arm transform unmodified.
   const gest=CityLife.gesture,arm=People.art.arm;
   let track=false;
   People.art.arm=function(...a){
     if(track&&a[2]===1)arms.push([index,r(a[5].x)]);
     return arm.apply(this,a)
   };
   CityLife.gesture=function(n,...args){
     track=!!speech&&speech.n===n;
     try{const mark=gest.call(this,n,...args);if(track&&mark===2)applause++;return mark}
     finally{track=false}
   };
   if(!fish){
     tap('Digit2');
     if(kind==='dragon'){
       // Skip the previous five fights. The warning countdown, spawning,
       // target selection and first attack use the ordinary battle loop.
       tap('KeyJ');Emberwing.wake(guard);stepGame(4.31);
       ok(guard.phase==='alarm','dragon alarm')
     }
   }
   mixer();
   return {at:pose(player),g:here.map(g=>[g.kind,pose(g)]),bank:Angling.near()?.kind,near:nearestStop()?.kind,phase:guard.phase}
 }
 // Use the unmodified game mixer, including decoded clips and music. Its
 // scheduling clock advances with the captured frames. No system sound is
 // recorded, the preview host is muted, and the offline graph stays private.
 function mixer(){
   off=new OfflineAudioContext(1,44100*frames/30,44100);
   const clock=new Proxy(off,{get(target,k){
     if(k==='currentTime')return max(0,index/30);
     if(k==='state')return 'running';
     const item=Reflect.get(target,k,target);
     return typeof item==='function'?item.bind(target):item
   }});
   const standard=window.AudioContext;
   if(ac)ac.close().catch(()=>{});
   ac=null;soundOn=true;
   try{
     window.AudioContext=function(){return clock};
     bootSound()
   }finally{window.AudioContext=standard}
   ok(ac===clock&&soundOn&&master,'offline sound graph');
   const cue=(fn,name)=>(...a)=>{
     events.push([index,name,...a.filter(x=>typeof x==='number'||typeof x==='string')]);
     return fn(...a)
   };
   tone=cue(tone,'tone');hiss=cue(hiss,'hiss');sfx=cue(sfx,'sfx');
   TownSound.tool=cue(TownSound.tool,'tool');TownSound.wind=cue(TownSound.wind,'wind');
   FieldAudio.prepare().then(()=>{window.mixReady=true})
 }
 function mixAudio(){
   off.startRendering().then(audio=>{
     const samples=audio.getChannelData(0),out=new Int16Array(samples.length);
     let peak=0;
     for(let j=0;j<out.length;j++){const v=samples[j];peak=max(peak,abs(v));out[j]=round(clamp(v,-1,1)*32760)}
     const bytes=new Uint8Array(out.buffer),piece=0x6000;
     let str='';for(let j=0;j<bytes.length;j+=piece)str+=btoa(String.fromCharCode(...bytes.subarray(j,j+piece)));
     pcm='PCM='+str;
     window.mixComplete={frames,length:out.length,peak}
   })
 }
 const smooth=k=>{k=clamp(k);return k*k*(3-2*k)};
 // Same public HUD feedback as tests/scenarios/fishing-and-tiles.js.
 // Neither the target fish nor catch progress is writable through this hook.
 function fishTick(){
   if(!$('fishBand').hidden){
     const bar=parseFloat($('fishZone').style.bottom),fish=parseFloat($('fishIcon').style.bottom);
     const want=bar+8.4*(bar-(prev||bar))<fish+1;
     if(want!==held)key('Space',held=want);
     prev=bar
   }
   Angling.step(1/60);
   if(!$('fishActions').hidden&&!contact){
     contact={at:index,t:$('fishTitle').textContent,score:guard.anglingScore,creel:guard.creel.size};
     if(held)key('Space',held=false)
   }
 }
 function aimAt(n,pitch){
   const p=enemyCenter(n),a=atan2(p.x-player.x,player.z-p.z),b=pitch??atan2(p.y-player.y-1.68,blip(p,player));
   angular(a,b)
 }
 function fightTick(){
   if(scenario==='dragon'){
     if(guard.boss?.dragon&&!turn)aimAt(guard.boss,.47+.371*smooth((index-34)/17)-.159*smooth((index-56)/28));
     return
   }
   if(index===18)tap('KeyJ');
   if(!aim)aim=monsters.find(n=>!n.dead&&n.kind==='web')||monsters.find(n=>!n.dead);
   if(aim&&!aim.dead&&!guard.kills){
     if(index>55)aimAt(aim);
     if(!shoot&&index>=101){key('KeyK',true);shoot=true}
   }else if(shoot){key('KeyK',false);shoot=false}
 }
 function turnAt(){
   const delay=scenario==='dragon'?48:scenario==='kill'?17:21;
   if(!speech||index<speech.first+delay)return;
   if(!turn){
     if(gate==='angling')tap('Escape');
     turn={a:player.a,p:player.p,at:index}
   }
   const n=speech.n,q=smooth((index-turn.at)/23),a=atan2(n.x-player.x,player.z-n.z);
   const p=atan2(n.y+(n.lie?.35:n.courtSit?1.07:1.2-.41*(n.tilt||0))-player.y-1.68,blip(player,n));
   angular(turn.a+ang(turn.a,a)*q,mix(turn.p,p,q))
 }
 function take(paint){
   const v=voice(),el=bubble(),n=v?.n;
   if(v&&v!==lastVoice){
     lines.push([index,v.k,v.text,pose(n),v.priority,r(sim)]);
     lastVoice=v;
     if(v.priority===3)threat={first:index,k:v.k};
     if(!speech&&(scenario==='dragon'?v.k==='dragon':v.k===scenario||scenario==='fish'&&v.k==='table'))speech={n,first:index,v}
   }
   const showing=paint&&v&&!el.hidden&&getComputedStyle(el).visibility==='visible'&&el.offsetWidth>0&&+getComputedStyle(el).opacity>.005;
   const edge=showing?el.dataset.edge:null;
   if(showing&&speech?.v===v){
     for(let p=el;p;p=p.parentElement){
       const css=getComputedStyle(p);
       ok(css.visibility==='visible'&&css.display!=='none'&&Number(css.opacity)>.001,'invisible ancestor '+p.tagName)
     }
     ok(n===speech.n&&el.textContent.trim()===v.text.trim(),'speaker or line switched');
     const b=el.getBoundingClientRect(),rect=a=>[a.left,a.top,a.right,a.bottom].map(r);
     ok(b.width>0&&b.height>0&&b.left>=-1&&b.right<=W+1&&b.top>=-1&&b.bottom<=H+1,'clipped caption');
     if(gate==='angling'){
       const p=$('fishResult').getBoundingClientRect();
       const overlaps=a=>b.left<a.right&&b.right>a.left&&b.top<a.bottom&&b.bottom>a.top;
       const overlap=overlaps(p)||overlaps($('fishBack').getBoundingClientRect())||overlaps($('fishActions').getBoundingClientRect());
       if(!fishHud||overlap)fishHud={i:index,balloon:rect(b),prize:rect(p),overlap}
     }
     if(edge&&!edgeAt){
       const head=V(n.x,n.y+1.6,n.z).applyMatrix4(camera.matrixWorldInverse);
       edgeAt={i:index,edge,x:r(v.x),y:r(v.y),n:pose(n),side:r(head.x),margin:r(edge==='left'?b.left:W-b.right)}
     }
     anchors.push([index,edge,r(v.x),r(v.y)]);
     if(!edge&&turn&&index>=turn.at+25&&!headAt){
       const h=n.lie?.53:n.courtSit?1.57:1.94-.53*(n.tilt||0);
       const s=V(n.x,n.y+h+.105,n.z).project(camera);
       const dx=abs(v.x-(1+s.x)*W*.5),dy=abs(v.y+v.height*.5+7-(1-s.y)*H*.5);
       if(dx<W*.025&&dy<H*.08)headAt={i:index,dx:r(dx),dy:r(dy),x:r(v.x),y:r(v.y),n:pose(n)}
     }
   }
   const shot={i:index,sim:r(sim),gate,a:r(player.a),p:r(player.p),phase:guard.phase,mobs:monsters.filter(n=>!n.dead).length,
     dragon:!!guard.boss?.dragon,hp:aim?.hp,shots:guard.shots,hits:guard.hits,kills:guard.kills,score:guard.anglingScore,
     visible:showing?v.k:null,edge,xy:showing?[r(v.x),r(v.y)]:null,applause,
     sound:playSoundNow(),paused,gl:paint?renderer.getContext().getError():null};
   // Query the unmodified audio gate without committing preferences or advancing the mixer.
   if(index===16&&gate==='angling'){
     const sound=soundOn,menu=hudPause;
     try{
       soundOn=false;shot.muted=playSoundNow();
       soundOn=sound;hudPause=true;shot.menu=playSoundNow()
     }finally{soundOn=sound;hudPause=menu}
   }
   samples.push(shot);return shot
 }
 function frameStep(i,paint=true){
   index=i;
   if(scenario==='fish'){
     if(i===15){tap('KeyE');ok(gate==='angling','fishing unavailable '+gate+' '+nearestStop()?.kind)}
   }else fightTick();
   turnAt();
   if(gate==='angling'){fishTick();fishTick();if(paint)display(1/30)}
   else stepGame(1/30,paint);
   const s=take(paint);
   if(i===frames-1)mixAudio();
   return s
 }
 function report(){
   const spread=arms.map(a=>a[1]);
   const when=predicate=>samples.find(predicate)?.i??null;
   const timing={turn:turn?.at,event:speech?.first,firstShot:when(s=>s.shots),kill:when(s=>s.kills),
     monster:when(s=>s.mobs>0&&s.visible==='web'),dragon:when(s=>s.dragon&&s.visible==='dragon')};
   return {scenario,frames,timing,contact,fishHud,threat,lines,applause,range:spread.length?[min(...spread),max(...spread)]:null,edgeAt,headAt,
     shots:guard.shots,hits:guard.hits,kills:guard.kills,gl:samples.filter(a=>a.gl).length}
 }
 window.rp={init,report};
 window.pv={start(){return {ready:window.mixReady,decoded:FieldAudio.complete()}},frame:frameStep,
   audio(){return {...report(),samples,events,arms,anchors,inputs}},pcm(){return pcm}}
}
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'bottle');
mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'react-'));
const [exe='tools/film/previewHost.exe',w='1280',h='720',variant='stills',kind='kill',count,x,z,a]=process.argv.slice(2);
const [mode,language='zh']=variant.split('-');
assert.ok(['stills','smoke','scout','movie'].includes(mode),'Expected stills, smoke, scout or movie');
assert.ok(['zh','en'].includes(language)&&['kill','fish','dragon'].includes(kind),'Unknown language or scenario');
const n=Number(count)||(kind==='dragon'?173:kind==='fish'?243:201);
assert.ok(Number.isInteger(n)&&n>0&&n<=900,'Invalid frame count');
assert.ok([w,h].every(v=>Number.isInteger(+v)&&+v>0&&+v<=4096),'Invalid viewport');
const end='\n})();</script>';
const stock=build(),digest=data=>createHash('sha256').update(data).digest('hex');
let code=unpack(stock);
assert(code.includes(end),'Game entry unavailable');
code=code.replace(end,()=>'\n('+stage.toString()+')();'+end);
writeFileSync(join(dir,'game.html'),pack(code));
const opts=[kind,n,Number(x),Number(z),Number(a),mode==='scout',language==='en'];
const steps=['rp.init(...'+JSON.stringify(opts)+')'];
if(mode!=='scout')steps.push(':until window.mixReady');
if(mode==='movie')steps.push(':movie frames 0 0 '+n+' 1 7');
else if(mode!=='scout'){
 steps.push('pv.start()');
 let from=0;
 for(let k=0;k<n+15;k+=15){
   const stop=Math.min(k,n-1);
   steps.push('(()=>{for(let j='+from+';j<'+stop+';j++)pv.frame(j,j%6===0);return pv.frame('+stop+')})()');
   if(mode==='stills')steps.push(':wait 90',':grab '+stop+'.png');
   from=stop+1;if(from===n)break
 }
}
if(mode!=='movie'&&mode!=='scout')steps.push("'TRACE='+JSON.stringify(pv.audio())");
if(mode!=='scout')steps.push('rp.report()',':until window.mixComplete','window.mixComplete','pv.pcm()');
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log(dir);
const r=spawnSync(resolve(exe),['game.html','steps.txt',w,h,'profile'],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:550000,maxBuffer:8*1024*1024});
const lines=(r.stdout||'').split(/\r?\n/);
const encoded=lines.find(s=>s.startsWith('"PCM='));
const trace=lines.find(s=>s.startsWith('"TRACE='));
const dataFile=join(dir,'frames-events.json');
if(trace)writeFileSync(dataFile,JSON.parse(trace).slice(6));
if(encoded){
 const pcm=Buffer.from(JSON.parse(encoded).slice(4),'base64'),hdr=Buffer.alloc(44);
 hdr.write('RIFF');hdr.writeUInt32LE(pcm.length+36,4);hdr.write('WAVEfmt ',8);hdr.writeUInt32LE(16,16);
 hdr.writeUInt16LE(1,20);hdr.writeUInt16LE(1,22);hdr.writeUInt32LE(44100,24);hdr.writeUInt32LE(88200,28);
 hdr.writeUInt16LE(2,32);hdr.writeUInt16LE(16,34);hdr.write('data',36);hdr.writeUInt32LE(pcm.length,40);
 writeFileSync(join(dir,'game.wav'),Buffer.concat([hdr,pcm]))
}
const log=lines.filter(s=>s!==encoded&&s!==trace).join('\n');
writeFileSync(join(dir,'log.txt'),log+'\n'+r.stderr);
if(r.status||log.includes('ERROR')||mode==='scout')console.log(log,r.stderr);
assert.ifError(r.error);
assert.equal(r.status,0);
assert(!log.includes('ERROR')&&log.includes('Check [[],0]'));
if(mode!=='scout'){
 const book=JSON.parse(readFileSync(dataFile,'utf8'));
 const {samples,events,arms,anchors,inputs,...summary}=book;
 const {timing,edgeAt,headAt,fishHud,contact,gl,range,applause}=summary;
 const receipt={...summary,inputEvents:inputs.length,cues:events.length,width:+w,height:+h,language,
   originalHTML:digest(stock),sampleCount:samples.length,step:mode==='movie'?1:6};
 writeFileSync(join(dir,'summary.json'),JSON.stringify(receipt,null,2));
 console.log(JSON.stringify(receipt));
 const pressed=code=>inputs.some(([,key,down])=>key===code&&down);
 assert.equal(samples.length,n);
 assert.ok(samples.every((s,i)=>s.i===i),'lost a simulated frame');
 assert.equal(gl,0);
 assert.ok(encoded&&events.length>0&&readFileSync(join(dir,'game.wav')).length===44+2940*n,'audio event capture');
 assert.ok(edgeAt&&headAt&&edgeAt.i<timing.turn&&timing.turn<headAt.i,'missing edge → turn → head');
 assert.equal(edgeAt.edge,edgeAt.side<0?'left':'right','incorrect screen side');
 assert.ok(edgeAt.margin>=0&&edgeAt.margin<=21,'screen edge offset');
 assert.ok(headAt.dx<Math.max(+w*.01,3)&&headAt.dy<+h*.08,'head anchor mismatch');
 assert.ok(anchors.filter(a=>a[0]>=timing.turn&&a[0]<=headAt.i).length>=4,'missing tracking samples');
 if(kind==='dragon'){
   assert.ok(pressed('KeyJ')&&timing.dragon!==null&&book.threat.k==='dragon','dragon not seen or heard')
 }else{
   assert.ok(applause>=3&&arms.length>=3&&range[1]-range[0]>.09,'missing animated claps');
   if(kind==='fish'){
     assert.ok(pressed('KeyW')&&pressed('KeyE')&&pressed('Space')&&pressed('Escape'),'incomplete fishing input');
     assert.ok(contact?.score>0&&contact?.creel>0&&contact.at===timing.event,'no catch transition');
     assert.ok(fishHud&&!fishHud.overlap,'fishing caption hidden or covers the result');
     const casting=samples.filter(s=>s.gate==='angling');
     assert.ok(casting.length>30&&casting.every(s=>s.paused&&s.sound),'cast must pause world but keep sound');
     assert.equal(samples[16].muted,false,'fishing must obey the volume switch');
     assert.equal(samples[16].menu,false,'the pause menu must silence fishing');
     const wav=readFileSync(join(dir,'game.wav'));
     const cues=events.filter(([i,k])=>samples[i]?.gate==='angling'&&['hiss','tone'].includes(k));
     const peaks=cues.map(([i,k])=>{
       let peak=0;
       const start=44+i*2940;
       for(let j=start;j<Math.min(start+2940*9,wav.length);j+=2)peak=Math.max(peak,Math.abs(wav.readInt16LE(j))/32768);
       return {i,k,peak}
     });
     writeFileSync(join(dir,'fish-sound.json'),JSON.stringify(peaks,null,2));
     assert.ok(peaks.some(e=>e.k==='tone'&&e.peak>.001)&&peaks.some(e=>e.k==='hiss'&&e.peak>.001),'inaudible catch or splash');
     assert.ok(samples.at(-1).gate==='','did not leave fishing')
   }else{
     assert.ok(pressed('KeyJ')&&pressed('KeyK')&&book.shots>0&&book.hits>0&&book.kills===1,'missing confirmed kill');
     assert.ok(timing.monster!==null&&timing.monster<timing.firstShot&&timing.firstShot<=timing.kill&&timing.kill===timing.event,
       'expected a live threat, hit and immediate kill reaction')
   }
 }
 if(mode==='movie'){
   const names=readdirSync(join(dir,'frames')).filter(f=>/^\d{4}\.jpg$/.test(f)).sort();
   assert.equal(names.length,n);
   assert.ok(names.every((name,i)=>name===String(i).padStart(4,'0')+'.jpg'),'missing captured frame')
 }
 console.log('City reaction verified',kind,mode,w+'×'+h,language)
}
