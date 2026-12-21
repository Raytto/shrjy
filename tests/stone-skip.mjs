// Offline WebView2. Input events follow the real key and pointer paths.
// Only this throw-away page exposes the flight state for assertions.
import {build,unpack,pack} from '../build.mjs';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import assert from 'node:assert/strict';

function stage(){
 const ok=(t,m)=>{if(!t)throw Error(m)};
 const state=()=>Angling.test().game;
 const input=(k,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:k,bubbles:true,cancelable:true}));
 const tap=k=>{input(k,true);input(k,false)};
 const hit=(el)=>{
   const b=el.getBoundingClientRect(),n=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);
   ok(b.left>=0&&b.right<=W+.2&&b.top>=0&&b.bottom<=H+.2&&b.height>=34&&el.contains(n),'hit '+el.id+' '+n?.id+' '+JSON.stringify(b));
   return b
 };
 function pointer(type,id=7){
   const b=hit($('stoneHold'));
   $('stoneHold').dispatchEvent(new PointerEvent(type,{pointerId:id,button:0,pointerType:'touch',
      clientX:b.left+b.width/2,clientY:b.top+b.height/2,bubbles:true,cancelable:true}))
 }
 let touch=false;
 const results={sites:[],events:[],hands:[],audio:[]};
 const steps=(n,dt=1/60)=>{for(let i=0;i<n;i++)Angling.step(dt)};
 const draw=()=>display(.02);
 function bankKey(id){
   const letter=$(id).querySelector('kbd')?.textContent;
   ok(/^[EFRTG]$/.test(letter),'bank shortcut '+id+' '+letter);
   return 'Key'+letter
 }
 const activate=()=>{
   if(touch)$('shoreSkip').click();
   else{
     const skip=bankKey('shoreSkip'),fish=bankKey('shoreFish');
     ok(skip!==fish&&(!$('shoreBoat')||new Set([fish,skip,bankKey('shoreBoat')]).size===3),'shared bank key');
     results.events.push({fish,skip,ride:$('shoreBoat')&&bankKey('shoreBoat')});
     tap(skip)
   }
   ok(gate==='angling'&&state()&&$('stoneHud'),'stone game did not open '+JSON.stringify([gate,hudPause,paused,cursorPanel,armed,unlockedChoice,nearestStop()?.kind,player.x,player.z,player.y,guard.awaitStart]));
   hit($('stoneHold'));hit($('stoneBack'))
 };
 function init(mobile=false,en=false){
   capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.trial=19;setHour(13,true);BasinRain.choose(1);
   modeCam=0;touchPinned=touchUI=touch=mobile;mouseMode=!mobile;hudPause=false;guard.compatibleLook=!mobile;if(!mobile)restoreCompatibleLook();
   window.parkLanguage.set(en);syncUI();stepGame(.06);AtlasPlaces.sync();
   const inspect=People.art.arm;
   People.art.arm=(...a)=>{
     if(state()?.cheered&&a[5]?.z>.25&&a[5]?.z<.44&&a[5].y>.2)
       results.hands.push([sim,a[2],a[5].x]);
     return inspect(...a)
   };
   return {mobile,en,W,H,n:AtlasPlaces.all.filter(p=>p.kind==='fish').length}
 }
 function visit(id){
   if(gate)tap('Escape');
   GameTips.reset();guard.tripCD=0;warpDistrict(id);
   for(let i=0;i<14;i++){sim+=1/60;controlHero(1/60);CityLife.tick()}
   cool=0;closestActors();syncUI();draw();
   const p=nearestStop();
   const uncle=CityLife.anglers.person();
   if(id>=1001&&id<=1006)ok(uncle?.site===id-1000,'missing on bank '+id);
   else ok(!uncle,'bridge or pier blocked by a seat '+id);
   ok(p?.kind==='fish'&&!$('shoreChoices').hidden,'shore '+id+' '+p?.kind);
   const a=hit($('shoreFish')),b=hit($('shoreSkip'));
   ok(a.right<=b.left&&abs(a.y-b.y)<2,'buttons overlap');
   ok(!$('onToasts')?.childElementCount||$('onToasts').getBoundingClientRect().bottom<=a.y,'arrival hides buttons')
   return {id,x:player.x,y:player.y,z:player.z,title:p.title,d:p.d}
 }
 function cast(){
   if(touch)$('shoreFish').click();else tap(bankKey('shoreFish'));
   ok(gate==='angling'&&$('fishHold')&&!state(),'normal fishing entrance');
   let held=false,prev=NaN;
   for(let i=0;i<1930&&$('fishActions').hidden;i++){
     if(!$('fishBand').hidden){
       const bar=parseFloat($('fishZone').style.bottom),fish=parseFloat($('fishIcon').style.bottom);
       const want=bar+8.4*(bar-(prev||bar))<fish+1;
       if(want!==held)input('Space',held=want);
       prev=bar
     }
     Angling.step(1/60)
   }
   if(held)input('Space',false);
   ok(!$('fishResult').hidden&&guard.creel.size>0,'normal catch');
   draw();return $('fishTitle').textContent
 }
 function preview(){
   activate();
   if(touch)pointer('pointerdown');else input('Space',true);
   steps(32);draw();return state().angle
 }
 function release(){
   if(touch)pointer('pointerup');else input('Space',false);
   ok(state().phase==='flick','not released');steps(19);draw()
 }
 function advance(n){
   steps(n);draw();return state().ball?.count
 }
 function contact(){
   for(let i=0;i<250&&state().ball?.count<1&&state().phase!=='done';i++)steps(1);
   steps(8);draw();return state().ball?.count
 }
 function settle(){
   const s=state();
   for(let i=0;i<360&&s.phase!=='done';i++)steps(1);
   ok(s.phase==='done','stone not settled');
   ok(s.ball.count>=3&&s.cheered,'wrong number '+s.ball.count+' '+s.ball.stop);
   const fan=CityLife.stoneFans.person(),v=CityLife.inspect().voice;
   const n=CityLife.anglers.person();
   ok(!n||!fan||blip(n,fan)>1.4,'fan stands in the seat');
   ok(fan&&v?.n===fan&&v.k==='skip','applause has no speaker');
   steps(102);draw();
   ok(!s.look&&s.turn===0,'A cheer must not move the camera');
   if(touch)$('stoneLook').click();else tap('KeyV');
   steps(40);draw();ok(s.look&&s.turn===1,'Manual view should show the fan');
   const point=projected(fan.x,fan.y+1.25,fan.z);
   ok(point.in&&abs(point.x-W*.5)<W*.22&&!$('streetVoice').hidden,'not looking at fan');
   ok(hit($('stoneLook'))&&hit($('stoneHold')),'result');
   const b=$('streetVoice').getBoundingClientRect();
   for(const el of document.querySelectorAll('#stoneHud button,.stoneScore,#stoneSummary')){
     const r=el.getBoundingClientRect();
     ok(r.left>=b.right||r.right<=b.left||r.top>=b.bottom||r.bottom<=b.top,'speech overlap '+el.id)
   }
   return {jumps:s.ball.count,d:s.ball.distance,line:v.text,u:point.x,v:point.y}
 }
 function retry(){
   const reach=results.hands.length;
   steps(4);draw();steps(5);draw();
   const hands=results.hands.slice(reach);
   ok(hands.length>=4&&abs(hands[0][2]-hands[2][2])>.005,'hands did not clap '+JSON.stringify(hands));
   $('stoneLook').click();steps(42);draw();ok(state().turn===0,'return view');
   const before=CityLife.inspect().cheers;
   if(touch){pointer('pointerdown');pointer('pointerup')}else tap('Enter');
   ok(state().phase==='ready'&&!state().ball,'retry');
   pointer('pointerdown');steps(24);pointer('pointercancel');steps(40);
   ok(state().phase==='ready'&&state().holder===null,'cancel');
   pointer('pointerdown');steps(80);pointer('pointerup');steps(380);
   ok(state().phase==='done'&&state().ball.count<3&&!state().cheered&&CityLife.inspect().cheers===before,'undeserved cheer');
   draw();return $('stoneSummary').textContent
 }
 function quit(){
   if(touch)($('stoneBack')||$('fishBack')).click();else tap('Escape');
   if(state()?.farewell){
     steps(38);ok(state().turn===1,'Final shore view');steps(24)
   }
   ok(!gate&&!paused&&!state()&&!document.body.classList.contains('casting')&&!CityLife.stoneFans.person(),'unclean exit');
   ok(Angling.near()?.kind==='fish','fishing lost after stone game');return true
 }
 function each(){
   for(const p of AtlasPlaces.all.filter(p=>p.kind==='fish')){
     const loc=visit(p.d.id);
     activate();
     const s=state(),fan=!!CityLife.stoneFans.person(),t=s.track;
     input('Space',true);steps(32);input('Space',false);
     for(let i=0;i<360&&s.phase!=='done';i++)steps(1);
     const b=s.ball;
     results.sites.push({...loc,fan,count:b.count,reason:b.stop,distance:b.distance,track:[t.start,t.end,t.meet,t.y,t.up],time:b.time,
       hits:b.hits.map(h=>[h.distance,h.y,h.skim,t.water(h.distance)])});
     quit()
   }
   return results.sites.map(s=>[s.id,s.count,s.reason,s.fan])
 }
 function controller(){
   return withPad({expect:ok,draw},({packet,btn})=>{
     init();visit(1001);packet();packet([10]);draw();
     ok(padActive&&$('shoreSkip').textContent.includes('L3'),'no controller shortcuts');
     packet([10,15]);packet();draw();
     ok(state()&&gate==='angling','pad play');
     const skips=[];
     for(const i of [7,0]){
       if(state().phase==='done')btn(0);
       packet([i],[],32,true);packet();steps(305);draw();
       ok(state().cheered&&state().ball.count>=3&&!state().look&&state().turn===0,'pad hold '+i);
       skips.push(state().ball.count);
       btn(2);steps(40);ok(state().look&&state().turn===1,'pad view');btn(2);steps(40);ok(!state().look,'pad water')
     }
     btn(1);ok(!gate&&!state(),'pad exit');
     draw();btn(15);ok(gate==='angling'&&!state()&&$('fishHold'),'pad fishing');
     btn(1);ok(!gate,'pad end fishing');
     results.events.push({pad:skips});return skips
   })
 }
 // Run the actual third-bounce hook, routing only that cue through an
 // isolated audio context for repeatable signal level and mute checks.
 function listen(){
   visit(1001);activate();
   const old=BottleFlip.applaud,renders=[];
   let take=0;
   BottleFlip.applaud=id=>{
     ok(state().ball.count===3,'applause did not begin at three');
     take++;
     for(const gain of [initVolume,initVolume*.25,0]){
       const live=[ac,master,noiseBuffer],rate=32000;
       const off=new OfflineAudioContext(1,2*rate,rate);
       ac=off;master=off.createGain();master.gain.value=gain;master.connect(off.destination);
       noiseBuffer=ac.createBuffer(1,2*rate,rate);
       const row=noiseBuffer.getChannelData(0);
       for(let i=0;i<row.length;i++)row[i]=Math.sin(8171*Math.sin(i*13.51));
       old(id);
       [ac,master,noiseBuffer]=live;
       renders.push(off.startRendering().then(w=>{
         let peak=0,sum=0,tail=0,t=0;
         for(const v of w.getChannelData(0)){peak=max(peak,abs(v));sum+=v*v;if(t++>rate*1.24)tail+=v*v}
         return {gain,peak,rms:sqrt(sum/w.length),tail}
       }))
     }
   };
   try{
     for(const [audible,frames,expected] of [[false,32,0],[true,81,0],[true,32,1]]){
       if(audible!==soundOn)tap('KeyO');
       if(state().phase==='done')tap('Enter');
       input('Space',true);steps(frames);input('Space',false);steps(306);
       ok(state().phase==='done'&&audible===soundOn&&take===expected,'applause switch '+take)
     }
     Promise.all(renders).then(data=>{results.audio=data;window.mixReady=true})
   }finally{BottleFlip.applaud=old;if(soundOn)tap('KeyO');quit()}
   return take
 }
 function checkAudio(){
   const [main,soft,mute]=results.audio;
   ok(main.rms>.001&&main.peak<1&&main.tail<.001&&mute.rms===0,'cheer amplitude');
   ok(abs(soft.rms*4-main.rms)<1e-5,'cheering bypassed volume');
   return results.audio
 }
 const anglers=results.anglers=[];
 const lookAt=n=>{
   const dx=n.x-player.x,dz=n.z-player.z;
   player.a=atan2(dx,-dz);player.p=atan2(n.y+1-player.y-1.68,hypot(dx,dz));viewCamera(.25);draw()
 };
 function riverSteps(n){
   for(let i=0;i<n;i++){sim+=1/30;CityLife.tick()}
   draw()
 }
 function visitUncle(id){
   visit(id);
   GameTips.reset();riverSteps(8);
   const n=CityLife.anglers.person();
   ok(n&&n.folk==='uncle'&&n.courtSit&&n.site===id-1000,'missing seated man '+id);
   ok(overWater(n.fx,n.fz)&&!overWater(n.x,n.z)&&!CDRoads.onRoad(n.x,n.z),'not on bank');
   ok(blip(n,player)>2&&PebbleSpots.around().every(p=>blip(p,n)>1.38),'blocking another entrance');
   ok(nearestStop()?.kind==='fish'&&!$('shoreChoices').hidden,'angler blocked fishing');
   const spot={id,x:n.x,z:n.z,bob:[n.fx,n.fz],d:blip(n,player),seen:projected(n.x,n.y+1.3,n.z).in};
   anglers.push(spot);
   lookAt(n);for(let j=0;j<65;j++){
     riverSteps(5);if(CityLife.inspect().voice?.n===n)break
   }
   const v=CityLife.inspect().voice;
   spot.line=v?.n===n?v.text:'';
   ok(spot.line&&!$('streetVoice').hidden,'missing greeting '+id+' '+v?.k);
   ok(englishQA()?!/[一-龥]/.test(spot.line):/帅哥|美女/.test(spot.line),'bad locale '+spot.line);
   return [id,n.x,n.z,spot.line]
 }
 function englishQA(){return !!window.parkLanguage.en}
 function profile(lift){
   const n=CityLife.anglers.person(),X=sin(n.a),Z=cos(n.a);
   player.x=n.x+Z*(n.side<0?1:-1)*3.43+X*.86;
   player.z=n.z-X*(n.side<0?1:-1)*3.43+Z*.86;
   player.y=n.y;
   sim+=(9.3+(lift?5.3:4.14)-(sim+n.phase)%9.3)%9.3;
   closestActors();
   const arm=People.art.arm;let height=null;
   People.art.arm=(...a)=>{
     if(a[2]===1&&Math.abs(a[1].elements[12]-n.x)<.01)height=a[5].y;
     return arm(...a)
   };
   try{lookAt(n)}finally{People.art.arm=arm}
   const row=anglers.at(-1);row[lift?'lift':'watch']=height;
   ok(height!==null&&(!lift||row.lift-row.watch>.18),'rod motion '+height);
   return [nearestStop()?.kind||'-',height,projected(n.x,n.y+1.3,n.z).in]
 }
 function hail(){
   const n=CityLife.anglers.person();
   const p=nearestStop();
   ok(p?.kind==='bankUncle','no chat from the side '+p?.kind);
   if(touch)hit($('streetAction'))&&$('streetAction').click();else tap('KeyE');
   sim+=.47;draw();
   const v=CityLife.inspect().voice;
   const row=anglers.at(-1);row.greeting=v?.n===n?v.text:'';
   ok(row.greeting&&row.greeting!==row.line&&!$('streetVoice').hidden,'no active greeting');
   ok($('streetAction').hidden,'action overlays speech');
   const b=$('streetVoice').getBoundingClientRect(),face=projected(n.x,n.y+1.29,n.z);
   ok(b.left>face.x||b.right<face.x||b.bottom<face.y||b.top>face.y,'bubble hides face');
   return [row.greeting,!$('streetVoice').hidden]
 }
 function refreshBank(){
   visit(1001);riverSteps(8);
   ok(CityLife.anglers.person()?.site===1,'missing software park angler')
 }
 function comment(){
   const n=CityLife.anglers.person();GameTips.reset();draw();
   for(let j=0;j<48;j++){riverSteps(5);if(CityLife.inspect().voice?.n===n)break}
   const v=CityLife.inspect().voice;
   const note=v?.n===n?v.text:'';
   ok(note&&!$('streetVoice').hidden,'no post-game line '+v?.k);
   results.events.push(note);return note
 }
 window.skipQA={visitUncle,profile,hail,comment,refreshBank,controller,listen,checkAudio,init,visit,each,preview,release,advance,contact,settle,retry,quit,cast,results}
}
const args=process.argv.slice(2);
const option=name=>args.find(k=>k.startsWith('--'+name+'='))?.slice(name.length+3);
const frozen=option('html'),expected=option('sha256');
const digest=html=>createHash('sha256').update(html).digest('hex');
const stock=frozen?readFileSync(resolve(frozen),'utf8'):build(),hash=digest(stock);
if(expected)assert.equal(hash,expected.toLowerCase(),'frozen game SHA256');
const [exe='tools/film/previewHost.exe',w='1280',h='720',mode='full']=args.filter(k=>!k.startsWith('--'));
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'skip');mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'run-'));
const end='\n})();</script>',expose='stones:Skipping,ghost(a)';
const pad=readFileSync(new URL('./gamepad.js',import.meta.url),'utf8').split('function checkGamepad(')[0];
let code=unpack(stock);
assert(code.includes(end)&&code.includes(expose));
code=code.replace(expose,()=> 'test:()=>({game:game?.stone}),'+expose)
 .replace(end,()=>'\n'+pad+'\n('+stage.toString()+')();'+end);
const shot=(step,key)=>'skipQA.'+step+'\n:wait 140\n:grab '+key+'.png';
const steps=[
 'skipQA.init('+mode.includes('touch')+','+mode.includes('en')+')',
 ...(mode==='full'||mode==='sites'?['skipQA.each()']:[]),
 ...(mode==='views'?Array.from({length:8},(_,i)=>1000+i).flatMap(id=>[
   'skipQA.visit('+id+')',shot('preview()',id+'-aim'),'skipQA.release()',shot('contact()',id+'-hit'),shot('settle()',id+'-cheer'),'skipQA.quit()'
 ]):[]),
 ...(mode.includes('uncle')?Array.from({length:6},(_,i)=>1001+i).flatMap(id=>[
   shot('visitUncle('+id+')',id+'-arrival'),shot('profile(false)',id+'-watch'),shot('profile(true)',id+'-lift'),shot('hail()',id+'-hello')
 ]):[]),
 ...(mode.includes('uncle')?['skipQA.refreshBank()','skipQA.preview()','skipQA.release()','skipQA.settle()','skipQA.quit()',shot('comment()','skip-note'),'skipQA.cast()','skipQA.quit()',shot('comment()','fish-note')]:[]),
 ...(mode.includes('uncle')||mode==='sites'||mode==='probe'||mode==='views'?[]:[
 shot('visit(1001)','shore'),shot('preview()','tilt'),shot('release()','throw'),shot('contact()','splash'),
 shot('settle()','cheer'),shot('advance(6)','clap'),shot('retry()','retry'),'skipQA.quit()',
 shot('cast()','fish'),'skipQA.quit()']),
 ...(mode==='probe'||mode==='full'?['skipQA.listen()',':until window.mixReady','skipQA.checkAudio()','skipQA.controller()']:[]),
 'JSON.stringify(skipQA.results)'
];
writeFileSync(join(dir,'build.json'),JSON.stringify({originalHTML:hash,w,h,mode}));
writeFileSync(join(dir,'game.html'),pack(code));writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log(dir);
const r=spawnSync(resolve(exe),['game.html','steps.txt',w,h,'profile'],
 {cwd:dir,encoding:'utf8',windowsHide:true,timeout:210000,maxBuffer:6e6});
writeFileSync(join(dir,'trace.log'),r.stdout+'\n'+r.stderr);
const lines=(r.stdout||'').trim().split(/\r?\n/);
console.log(lines.map(x=>x.slice(0,254)).join('\n').slice(0,1850));
const data=lines.find(s=>s.startsWith('"{'));
let report;
if(data){report=JSON.parse(JSON.parse(data));writeFileSync(join(dir,'report.json'),JSON.stringify(report,null,2))}
if(frozen)assert.equal(digest(readFileSync(resolve(frozen))),hash,'source changed during run');
assert.ifError(r.error);
assert.equal(r.status,0);
assert.ok(lines.some(x=>x==='Check [[],0]')&&!lines.some(x=>x.includes('ERROR'))&&report);
if(mode==='full'||mode==='sites'){
 assert.ok(report.sites.length>=8);
 for(const site of report.sites){
    assert.ok(site.fan&&site.count>=3&&site.time<6,site.title);
    assert.ok(site.hits.every(h=>Number.isFinite(h[3])&&Math.abs(h[1]-h[3])<.02),site.title)
 }
}
console.log('STONE_PASS',w,h,mode);
