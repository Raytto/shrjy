// Run with the compiled tools/film/previewHost.exe. All probes and input
// automation live only in a private, throw-away offline build.
import { kickFixture, kickCases } from './street-kick-world.mjs';
import { build, unpack, pack } from '../build.mjs';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import assert from 'node:assert/strict';

function stage(){
 const cur=()=>BottleFlip.probe().game;
 const {FlipSites,FlipSound}=BottleFlip.probe();
 let count=0,cheers=[],last=null,before=null,device=null,handset=false;
 const ok=(test,what)=>{if(!test)throw Error(what);count++};
 const normal=CityLife.cheer;
 CityLife.cheer=(kind,place)=>{if(kind==='bottle')cheers.push(place);return normal(kind,place)};
 const inputs=[];
 const key=(code,down,shiftKey=false)=>{
   inputs.push([index,code,down]);
   dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code,shiftKey,bubbles:true,cancelable:true}))
 };
 const tap=(code,shift=false)=>{key(code,true,shift);key(code,false,shift)};
 const read=()=>({
   money:Mahjong.money(guard),xp:guard.xp,hp:guard.hp,shots:guard.shots,level:guard.level,
   kills:guard.kills,streak:guard.streak,fitness:guard.fitness,energy:guard.energy,empty:guard.emptyBottles,
   mood:guard.mood,gained:guard.gained
 });
 const round2=a=>a==null?null:round(100*a)/100;
 function snap(){
   const s=cur(),b=s?.body;
   return {gate,phase:s?.phase,fill:s?.fill,type:s?.kind,id:s?.source.id,
     p:round2(s?.power),time:round2(b?.t),height:round2(b?.y),rotation:round2(b?.a),speed:round2(b?.w),
     landed:b?.stood,cheers:cheers.length,hint:$('flipSay')?.textContent,
     gl:renderer.getContext().getError(),voice:!$('streetVoice')?.hidden&&$('streetVoice')?.textContent,checks:count}
 }
 function init(touch=false,en=false){
   capturing=true;soundOn=false;beginGame(false,0,true);closeSheet(false);leaveLook(false);
   guard.touring=true;guard.nextIn=null;guard.trial=19;setHour(13,true);BasinRain.choose(1);
   modeCam=0;handset=touch;touchPinned=touchUI=touch;mouseMode=!touch;
   window.parkLanguage.set(en);syncUI();stepGame(.06);
   const points=[...FlipSites.nearby()];
   return {gate,civil:FlipSites.street(),n:points.length,tables:points.filter(p=>!p.id.startsWith('city/')).map(p=>[p.id,p.type,...[p.x,p.base,p.z].map(round2)])}
 }
 function stand(x,y,z,a,p=-.61){
   Object.assign(player,{x,y,z,a,p,vx:0,vy:0,vz:0,speed:0,ground:true,fly:false,swim:false,stool:null});
   cool=0;closestActors()
 }
 function place(p){
   const base=p.id.startsWith('city/')?floorAt(p.x,.31,p.z,.1):p.base-.76;
   for(const d of [1.42,1.73,1.12,1.93,.92])for(let i=0;i<24;i++){
     const a=TAU*i/24,x=p.x-sin(a)*d,z=p.z+cos(a)*d,y=floorAt(x,base,z,.1);
     if(abs(y-base)>.28||obAt(x,y+.025,z,.302,1.8,.036))continue;
     stand(x,y,z,a,-atan2(y+1.49-p.y,d));
     if(BottleFlip.near()===p&&nearestStop()===p&&FlipSites.lane(p))return true
   }
   return false
 }
 function visit(prefix){
   const list=[...FlipSites.nearby()].filter(p=>p.id.startsWith(prefix));
   const p=list.find(place);
   ok(p,'No reachable '+prefix+' bottle among '+list.length);
   last=p;viewCamera(.42);display(.1);
   return {id:p.id,name:p.title,player:[player.x,player.y,player.z,player.a],base:p.base,near:nearestStop()?.kind,gl:renderer.getContext().getError()}
 }
 function take(){
   before=read();
   if(handset)click('mobTalk');else tap('KeyE');
   stepGame(.22);
   ok(gate==='bottle'&&cur()?.source.id===last.id,'open bottle by prompt, got '+gate+' '+nearestStop()?.kind);
   ok(liveOverlay(),'street simulation still active');
   ok(cur().phase==='ready'&&cur().fill===(last.loose?FlipSites.fill(last):4),'inherit quantity at pickup');
   layout();return snap()
 }
 function drink(){
   const fill=cur().fill;
   if(handset)click('flipSip');else tap('KeyQ');
   stepGame(.41);
   ok(cur().phase==='sip'&&cur().fill===fill-1,'drink a quarter');
   return snap()
 }
 function check(){
   const s=cur(),b=s.body;
   ok(s.fill===(s.source.loose?s.source.initial-1:3)&&s.phase==='landed'&&b.stood,'land on base');
   ok(cheers.length===1,'exactly one cheer');
   ok(JSON.stringify(read())===JSON.stringify(before),'no rewards or item changes');
   ok(!fireKey&&!handFire,'no stray firing');
   return {...snap(),before,after:read()}
 }
 function step(t){stepGame(t);return snap()}
 function at(id){
   const el=$(id),b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
   ok(el.contains(document.elementFromPoint(x,y)),id+' is covered or offscreen '+JSON.stringify([b.x,b.y,b.width,b.height]));
   return {el,x,y}
 }
 function click(id){at(id).el.click()}
 function layout(){
   for(const id of ['flipBack','flipSip','flipThrow']){
     const {el}=at(id),b=el.getBoundingClientRect();
     ok(b.width>=44&&b.height>=43.5&&b.left>=0&&b.right<=innerWidth&&b.bottom<=innerHeight,id+' fits viewport')
   }
   const meter=document.querySelector('.bfGauge').getBoundingClientRect();
   ok(meter.width>64&&meter.height>5,'charge meter width '+meter.width)
 }
 function pointer(which,n=1){
   const {el,x,y}=at('flipThrow');
   el.dispatchEvent(new PointerEvent('pointer'+which,{button:0,pointerId:n,pointerType:'touch',
     clientX:x,clientY:y,bubbles:true,cancelable:true}))
 }
 function hold(t){if(handset)pointer('down');else key('Space',true);return step(t)}
 function release(t){if(handset)pointer('up');else key('Space',false);return step(t)}
 function back(){
   if(handset)click('flipBack');else tap('Escape');
   stepGame(.2);ok(!gate&&!cur(),'return to street');return snap()
 }
 function retry(){
   pointer('down');stepGame(.18,false);
   pointer('up',2);
   ok(cur().phase==='charge','another finger may not release the throw');
   pointer('cancel');stepGame(.08,false);
   ok(cur().phase==='ready','pointer cancellation');
   pointer('down');stepGame(.09,false);pointer('up');stepGame(1.89);
   ok(cur().phase==='landed'&&!cur().body.stood&&cheers.length===1,'light tap misses without a cheer');
   return snap()
 }
 function empty(){
   for(const f of [2,1,0]){
     click('flipSip');stepGame(.81);
     ok(cur().fill===f&&cur().phase==='ready','sip '+f)
   }
   ok($('flipSip').disabled,'empty drink disabled');tap('KeyQ');stepGame(.18);
   ok(cur().phase==='ready'&&!cur().fill,'empty Q is inert');
   back();stepGame(.12);
   if(handset)click('mobTalk');else tap('KeyE');stepGame(.19);
   ok(cur()?.fill===0&&cur()?.source.id===last.id,'empty state persists after return');
   return snap()
 }
 function buttons(...ids){
   if(!device){
     device={index:0,id:'Test Standard Gamepad',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:new Array(17).fill(0)};
     Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>true});
     Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[device]});
     Controller.poll(.016)
   }
   device.buttons.fill(0);for(const id of ids)device.buttons[id]=1;
   Controller.poll(.016)
 }
 function gamepad(){
   buttons(15);buttons();stepGame(.17);
   ok(padActive&&cur()?.phase==='ready','D-pad right opens');
   const glyph=$('flipThrow').querySelector('kbd');
   ok(glyph.textContent==='RT'&&glyph.offsetWidth>0,'visible controller label');
   buttons(2);buttons();stepGame(.86);
   ok(cur().fill===3,'X drinks');
   buttons(7);stepGame(.66,false);buttons();stepGame(1.84);
   ok(cur().body?.stood&&!fireKey&&!handFire,'RT releases, no shot');
   return snap()
 }
 function leavePad(){
   buttons(1);buttons();stepGame(.24);
   ok(!gate&&!cur()&&!pressed.has('Space'),'pad B returns');
   return snap()
 }
 const goService=p=>{
   stand(p.px,p.py??.04,p.pz,atan2(p.x-p.px,p.pz-p.z),-.16);
   // This fixture jumps directly from the cafe to a service. Let the
   // normal HUD draw the new target before a key can authorize it.
   viewCamera(.42);display(.1);
   ok(nearestStop()===p,'reach '+p.title+' instead of '+nearestStop()?.title)
 };
 function streetService(k){
   return [...new Set([...streetSeats.values()].flat())].filter(p=>p.kind===k)
     .sort((a,b)=>hypot(a.x+165,a.z-192)-hypot(b.x+165,b.z-192))[0]
 }
 let money;
 function vending(){
   money=Mahjong.money(guard);
   const machine=streetService('vending');goService(machine);
   const letter=typeof SceneKeys==='undefined'?'E':SceneKeys.label('main','E');
   ok(/^[EFRTG]$/.test(letter),'missing vending key '+letter);
   tap('Key'+letter);
   ok(player.stool?.p===machine&&Mahjong.money(guard)===money-2,'single vending payment '+letter);
   stepGame(3.72);
   ok(nearestStop()?.kind==='empty'&&Leisure.loose()===1,'vending bottle lands '+[nearestStop()?.kind,Leisure.loose(),player.stool?.mode]);
   const e=$('flipExtra');ok(e&&!e.hidden,'alternate prompt for original bottle');
   return snap()
 }
 function spare(){
   const letter=$('flipExtra').querySelector('kbd')?.textContent;
   const primary=typeof SceneKeys==='undefined'?'E':SceneKeys.label('main','E');
   ok(/^[EFRTG]$/.test(letter)&&letter!==primary,'distinct empty bottle shortcut '+letter);
   tap('Key'+letter);stepGame(.14);
   ok(cur()?.source.kind==='empty'&&cur().fill===0&&BottleFlip.holding(cur().source.o),'displayed shortcut borrows');
   back();stepGame(.12);
   buttons(10,15);buttons();stepGame(.22);
   ok(cur()?.source.kind==='empty'&&cur().fill===0,'pad L3 and right borrows');
   ok(Leisure.loose()===1&&!guard.emptyBottles&&Mahjong.money(guard)===money-2,'does not duplicate');
   return snap()
 }
 function recycling(){
   leavePad();
   const p=Leisure.nearestBottle(null,-Infinity,0);
   if(p){player.a=atan2(p.x-player.x,player.z-p.z);player.p=-.92}
   buttons(15);buttons();stepGame(.03);
   ok(guard.emptyBottles===1&&!Leisure.loose(),'original E pickup remains usable');
   goService(streetService('bin'));buttons(15);buttons();stepGame(.1);
   ok(!guard.emptyBottles&&Mahjong.money(guard)===money-1,'cash back once');
   return snap()
 }
 function everyTable(){
   const okIds=[],rows=[...FlipSites.nearby()].filter(p=>!p.id.startsWith('city/'));
   for(const p of rows){
     if(!place(p))continue;
     okIds.push(p.id);
   }
   ok(rows.length>=10&&okIds.length===rows.length,'real tables usable '+okIds.join(','));
   return {okIds}
 }
 function audio(){
   const old=[ac,master,soundOn,noiseBuffer];
   const off=new OfflineAudioContext(1,64000,32000);
   ac=off;master=off.createGain();master.gain.value=.27;master.connect(off.destination);
   noiseBuffer=ac.createBuffer(1,64000,32000);
   const d=noiseBuffer.getChannelData(0);for(let j=0;j<d.length;j++)d[j]=Math.random()*2-1;
   soundOn=true;FlipSound.cheer(1);[ac,master,soundOn,noiseBuffer]=old;
   off.startRendering().then(w=>{
     let sum=0,peak=0,tail=0,t=0;
     for(const v of w.getChannelData(0)){sum+=v*v;peak=max(peak,abs(v));if(t++>44100)tail+=v*v}
     window.bottleAudio={peak,rms:sqrt(sum/w.length),tail}
   });
   return true
 }
 function audioCheck(){
   const {rms,peak,tail}=window.bottleAudio;
   ok(rms>.001&&peak<1&&tail<.001,'audible unclipped finite cheer');
   return window.bottleAudio
 }
 let route=null;
 const show=()=>({frame:snap(),player:[player.x,player.y,player.z,player.a,player.p],near:nearestStop()?.kind,
   scene:route?.g.kind,full:route?.p.id,show:!!cur()?.showCrowd,cam:camera.position.toArray()});
 function scout(i=0,choice=0,source='table'){
   const centers=[GuixiGarden.P(882,880),GuixiGarden.P(1576,715),[-105,82],[-162,206],[66,-2493],
     [-154,81],[0,-150],[0,-880],[71,-2471],[0,-4200],[-242,340],[-701,-1410],[-809,-3108]];
   const [x,z]=centers[i];
   stand(x,floorAt(x,.12,z,.12),z,0,-.21);stepGame(2.41);
   const groups=CityLife.inspect().groups.filter(g=>!g.gone&&g.people.length);
   const opts=[],at=[...FlipSites.nearby()],ground=source==='curb'||source==='ground'||source==='lawn';
   const pairs=ground?[]:groups.filter(g=>g.bottle).map(g=>[g,at.find(t=>t.id==='city/'+g.bottle.id)]);
   if(ground){
     const locals=crowd.filter(n=>!n.dead&&!n.pooled&&!n.seated&&!n.guest&&!n.follow&&!n.partner)
       .map(n=>({x:n.x,y:n.y,z:n.z,kind:'passer',stop:n,people:[n]}));
     for(const p of at){
       if(source==='ground'?!/^city\/(curb|lawn)-/.test(p.id):!p.id.startsWith('city/'+source+'-'))continue;
       for(const g of groups.concat(locals))if(blip(p,g)<18) pairs.push([g,p])
     }
   }
   for(const [g,p] of pairs){
     if(!p||p.loose&&p.initial<2)continue;
     let found;
     const bearing=ground?atan2(g.x-p.x,p.z-g.z):-g.a;
     for(const offset of [-.61,.59,-.88,.91,-.29,.33,1.21,-1.23,0,1.55,-1.58,2.1,-2.4,3.14]){
       const a=bearing+offset,co=cos(a),si=sin(a),r=ground?1.42:1.816,px=p.x-r*si,pz=p.z+r*co;
       const y=floorAt(px,.28,pz,.11);
       if(abs(y-g.y)>.08||blip({x:px,z:pz},g.stop)<.59||g.people.some(n=>blip({x:px,z:pz},n)<.85))continue;
       const pitch=-atan2(y+1.53-p.y,r);
       stand(px,y,pz,a,pitch);
       if(BottleFlip.near()!==p||nearestStop()!==p)continue;
       const q=FlipSites.lane(p)?.view;
       if(!q||q.distance<1.32||abs(ang(-a,q.rot))>1.085)continue;
       let room=true;
       for(let j=0;j<=2.88;j+=.25){
         const X=px-si*j,Z=pz+co*j;
         if(abs(floorAt(X,y,Z,.08)-y)>.07||obAt(X,y+.03,Z,.365,1.75,.02)||overWater(X,Z))room=false
       }
       if(!room)continue;
       const seen=g.people.filter(n=>{const dx=n.x-q.x,dz=n.z-q.z,u=dx*q.co-dz*q.si,d=-dx*q.si-dz*q.co;return !n.lie&&d>.92&&d<(ground?8.4:6)&&abs(u)<.745*(d+q.distance)});
       const street=ground?CDRoads.nearest(p.x,p.z,0,31):null;
       const pavement=street&&street.d-street.s.half<11;
       const score=seen.length*4+(g.kind==='sun'||g.kind==='tea'||g.kind==='river'?5:0)+
         (p.type==='water'?4:p.type==='can'?0:1)+q.distance-Math.abs(ang(-a,q.rot))+
         (ground?(p.id.startsWith('city/curb-')?4:0)+(pavement?5:0)-blip(g,p)*.41-abs(offset)*.75:0);
       if(!found||score>found.score)found={p,g,x:px,y,z:pz,a,si,co,pitch,score,offset}
     }
     if(found)opts.push(found)
   }
   opts.sort((a,b)=>b.score-a.score);
   if(!opts[choice])return {empty:true,at:[x,z],groups:groups.map(g=>g.kind)};
   route=opts[choice];last=route.p;
   stand(route.x-route.si*2.70,route.y,route.z+route.co*2.70,route.a,-.21);
   display(.23);stepGame(.17);
   return {opts:opts.slice(0,16).map(r=>[r.g.kind,r.p.type,r.p.id,round2(r.score)]),...show()}
 }
 function walk(){
   key('KeyW',true);stepGame(1.5,false);key('KeyW',false);
   player.p=route.pitch;stepGame(.21);
   ok(nearestStop()?.id===route.p.id,'walk to drink '+JSON.stringify(show()));
   return show()
 }
 function statusBounds(){
   const label=$('flipSay'),bubble=$('streetVoice');
   if(!label?.classList.contains('bfSettled')||bubble.hidden)return null;
   const b=bubble.getBoundingClientRect(),s=label.getBoundingClientRect();
   const rect=r=>[r.left,r.top,r.right,r.bottom].map(round2);
   ok(b.left>=s.right||b.right<=s.left||b.top>=s.bottom||b.bottom<=s.top,'caption overlaps the landing label');
   ok(s.left>=0&&s.top>=0&&s.right<=W&&s.bottom<=H,'landing label outside viewport');
   return {bubble:rect(b),label:rect(s)}
 }
 function checkSpeaker(){
   const voice=CityLife.inspect().voice;
   ok(cur().body.stood&&voice?.k==='bottle'&&!$('streetVoice').hidden,'cheering nearby pedestrian');
   const n=voice.n;
   return {...show(),speaker:[n.x,n.y,n.z,n.pose,voice.text],edge:voice.edge,bounds:statusBounds()}
 }
 // Route uses real W movement, E pickup, Q drink, two presses and an
 // ordinary return. Sampling uses production simulate, camera and render.
 let pcm=null,off=null,index=0;
 const frames=315,events=[],samples=[];
 let miss,success,witness;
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
   FlipSound.cheer=cue(FlipSound.cheer,'cheer');
   FieldAudio.prepare().then(()=>{window.mixReady=true})
 }
 function mix(){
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
 let oldA;
 window.pv={
   start(){ok(route&&window.mixReady,'no street scene or audio');return show()},
   frame(i,paint=true){
     index=i;
     if(i===7)key('KeyW',true);
     if(i===52)key('KeyW',false);
     if(i<63)player.p=mixAngle(-.21,route.pitch,smooth((i-20)/42));
     if(i===74){ok(nearestStop()?.id===route.p.id,'walk into reach');before=read();tap('KeyE')}
     if(i===94)tap('KeyQ');
     if(i===126||i===181)key('Space',true);
     if(i===130||i===201)key('Space',false);
     if(i===176){
       ok(cur().phase==='landed'&&!cur().body.stood&&!cheers.length,'light tap falls over');miss=snap()
     }
     if(i===252){success=check();witness=checkSpeaker()}
     if(i===269){tap('Escape');oldA=player.a}
     if(i>=269){
       const n=CityLife.inspect().voice?.n;
       if(n){
          const u=smooth((i-269)/15);
          player.a=oldA+ang(oldA,atan2(n.x-player.x,player.z-n.z))*u;
          player.p=mixAngle(route.pitch,-.21,u)
       }
     }
     stepGame(1/30,paint);
     if(i===frames-1){ok(!gate&&!cur(),'back on street');mix()}
     const frame=snap();if(paint&&frame.landed)frame.bounds=statusBounds();
     samples.push(frame);return frame
   },
   audio(){return {frames,events,cheers,inputs,samples,miss,success,witness}},
   pcm(){return pcm}
 };
 function mixAngle(a,b,q){return a+(b-a)*q}
 // Separate live requestAnimationFrame pass, without frame capture. The
 // camera changes at pickup, so these are two views, not a subtraction.
 function profile(active){
   window.flipProfile=null;
   adjustBudget(3,'bottle replay',true);
   const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
   const fence=()=>gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4));
   const times=[],cost=[],tris=[],calls=[];
   const distribution=a=>{
     const r=[...a].sort((a,b)=>a-b);
     return [round2(a.reduce((s,c)=>s+c,0)/a.length),r[floor(r.length*.5)],r[floor(r.length*.95)],r.at(-1)].map(round2)
   };
   const t0=performance.now();
   stepGame(1/60);fence();
   const initial=round2(performance.now()-t0);
   let warm=10,prev=0;
   function draw(stamp){
     try{
       if(warm>0){warm--;stepGame(1/60);prev=stamp;requestAnimationFrame(draw);return}
       const t=performance.now(),i=times.length;
       if(active&&(i===1||i===41))key('Space',i===1);
       stepGame(1/60);
       cost.push(performance.now()-t);times.push(stamp-prev);prev=stamp;
       tris.push(renderer.info.render.triangles);calls.push(renderer.info.render.calls);
       if(times.length<120){requestAnimationFrame(draw);return}
       fence();
       const lost=[stat,greens,pillars,street,hills,farfield].reduce((s,row)=>s+(row.loss||0),0);
       const final=active?check():snap();
       ok(!lost&&final.gl===0,'render buffer loss or GL error');
       window.flipProfile={scene:active?'bottle':'street',samples:times.length,initial,first:times[0],
        hz:round2(1000*times.length/times.reduce((s,c)=>s+c)),interval:distribution(times),cpu:distribution(cost),
        draws:distribution(calls),triangles:distribution(tris),gl:final.gl,lost,stood:final.landed,
        tier:budget.tier,canvas:[canvas.width,canvas.height],gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)}
     }catch(error){window.flipProfile='ERROR '+error.stack}
   }
   requestAnimationFrame(draw);return true
 }
 function stress(){
   const s=cur(),q=s.lane,home={...player};
   tap('Tab');ok(document.activeElement===$('flipBack'),'focus remains inside the bottle dialog');
   tap('Tab',true);ok(document.activeElement===$('flipThrow'),'backward focus cycles');
   key('Space',true);stepGame(.28,false);dispatchEvent(new Event('blur'));
   ok(s.phase==='ready'&&!s.body&&!s.take,'lost focus cancels rather than launching');
   key('Space',false);key('KeyW',true);tap('KeyZ');tap('KeyI');
   key('Space',true);stepGame(1.57);key('KeyW',false);
   ok(s.phase==='charge'&&s.power>=.999&&blip(player,home)<.002&&!player.fly,'charge saturates without walking');
   key('Space',false);
   let left=1,right=0,top=1,bottom=0,frames=0;
   const footer=document.querySelector('#flipStage footer').getBoundingClientRect().top/innerHeight;
   for(let i=0;i<160;i++){
     const dt=1/60;simulate(dt);viewCamera(dt);
     const b=s.body;if(!b)continue;
     for(const [u,v] of BottleFlip.probe().FlipPhysics.types[s.kind].hull){
       const x=b.x+u*cos(b.a)+(v-b.com)*sin(b.a),y=b.y-u*sin(b.a)+(v-b.com)*cos(b.a);
       const screen=V(q.x+q.co*x,FlipSites.floorOn(q,b.x)+y,q.z-q.si*x).project(camera);
       const X=.5+.5*screen.x,Y=.5-.5*screen.y;
       left=min(left,X);right=max(right,X);top=min(top,Y);bottom=max(bottom,Y)
     }
     frames++;
     if(b.settled)break
   }
   display(1/60);
   const bounds={left,right,top,bottom,footer,frames};
   ok(frames>52&&s.phase==='landed'&&s.body.peak>1.37,'full strength flight');
   ok(!/再多按|hold.*longer/i.test($('flipSay').textContent),'no more power advice at 100%');
   ok(left>.01&&right<.99&&top>.01&&bottom<footer,'no clipping at full power '+JSON.stringify(bounds));
   ok(JSON.stringify(read())===JSON.stringify(before),'no world side effects');
   return {...snap(),bounds,peak:s.body.peak}
 }
 function looseView(){
   const p=last,{FlipArt,FlipPhysics}=BottleFlip.probe();
   const view=viewCamera,co=cos(p.yaw),si=sin(p.yaw);
   viewCamera=()=>{
     camera.position.set(p.x+.59*si,p.y+.132,p.z+.59*co);
     camera.lookAt(p.x,p.y,p.z);camera.fov=32;camera.updateProjectionMatrix();camera.updateMatrixWorld()
   };
   try{display(.125)}finally{viewCamera=view}
   const {mesh,a}=FlipArt.bottleMesh;
   const m=M(),shape=FlipPhysics.types[p.type],n=FlipSites.fill(p);
   for(let i=0;i<mesh.count;i++){
     mesh.getMatrixAt(i,m);
     const center=V(0,.5,0).applyMatrix4(m);
     if(hypot(center.x-p.x,center.z-p.z)>.004)continue;
     const h=V(0,1,0).applyMatrix4(m),b=V(0,0,0).applyMatrix4(m);
     ok(abs(b.y-h.y)<.00002&&abs(b.y-p.base-shape.r)<.00002,'laid on the pavement');
     ok(abs(a.getY(i)-n/4)<.0001&&abs(a.getW(i)-3-FlipPhysics.sideLevel(p.type,n))<.0001,'horizontal fill packed into the rendered instance');
     ok(renderer.getContext().getError()===0,'shader and draw calls');
     return {id:p.id,kind:p.type,fill:n,base:p.base,axis:b.y,depth:shape.r*(a.getW(i)-2),checks:count}
   }
   throw Error('no visible loose PET '+p.id)
 }
 function inherit(){
   const s=cur(),b=s.body,shape=BottleFlip.probe().FlipPhysics.types[s.kind];
   ok(last.lying&&last.initial===2&&s.fill===1&&b.quarters===1,'original amount, drink then launch');
   ok(abs(b.base.total-shape.shell-shape.drink/4)<1e-6,'liquid mass carried into physics');
   ok(b.settled&&b.contacts>0&&b.hit,'bottle collides and lands');
   back();stepGame(.13);
   const p=[...FlipSites.nearby()].find(q=>q.id===last.id);
   ok(p&&p.lying&&p.yaw===last.yaw&&FlipSites.fill(p)===1,'original lying bottle back on street');
   last=p;return looseView()
 }
 function roadside(partial=false){
   let choices=[];
   for(const [x,z] of [[-165,192],[-154,81],[0,-150],[0,-880],[71,-2471],[0,-4200]]){
     stand(x,floorAt(x,.2,z,.17),z,0,-.22);stepGame(1.26,false);
     const all=[...FlipSites.nearby()].filter(p=>p.id.startsWith('city/curb-')||p.id.startsWith('city/lawn-'));
     choices.push(...all.map(p=>[p.id,p.type]));
     all.sort((a,b)=>(Number(b.type==='can')+Number(b.id.includes('curb-')))-(Number(a.type==='can')+Number(a.id.includes('curb-'))));
     const p=all.find(b=>b.lying&&(partial?b.initial===2&&b.type!=='can':b.initial>=2)&&place(b));
     if(!p)continue;
     last=p;display(.25);
     return {id:p.id,type:p.type,initial:p.initial,lying:p.lying,xyz:[p.x,p.base,p.z],choices,view:show()}
   }
   throw Error('no playable street bottle '+JSON.stringify(choices))
 }
 function target(p){
   let lo=0,hi=1.32;
   for(let i=0;i<42;i++){
     const mid=(lo+hi)/2;
     if(BottleFlip.probe().FlipPhysics.strength(mid)<p)lo=mid;else hi=mid
   }
   hold(hi);
   ok(abs(cur().power-p)<1e-6,'hold produces requested strength '+cur().power);
   const gauge=$('flipCharge').parentElement;
   ok(!$('flipLast')&&getComputedStyle(gauge,':after').content==='none'&&
      getComputedStyle($('flipCharge')).backgroundImage==='none','plain continuous power gauge');
   return snap()
 }
 let guest,start;
 const toss=[];
 function forwardThrow(stage){
   const s=cur(),q=s.lane;
   if(stage==='windup'){
     target(.46);
     ok(s.kind==='cola'&&s.fill===4,'full cola');
     ok(abs(q.co-sin(player.a))+abs(q.si-cos(player.a))<1e-6,'forward in player space');
     ok(q.rot-q.view.rot>.3&&q.rot-q.view.rot<.91,'oblique view from behind');
     toss.length=0;
     return {...snap(),tilt:round2(q.rot-q.view.rot),space:round2(q.distance)}
   }
   if(stage==='flick')release(.085);
   else step(({release:.06,top:.321,down:.298,settled:.69})[stage]);
   if(stage==='flick'){ok(s.phase==='launch','hand starts throw');return snap()}
   const b=s.body;
   const center=V(q.x+q.co*b.x,FlipSites.floorOn(q,b.x)+b.y,q.z-q.si*b.x).project(camera);
   ok(abs(center.x)<.95&&abs(center.y)<.95&&center.z<1,'bottle visible');
   toss.push({x:b.x,y:b.y,a:b.a,u:center.x,v:center.y});
   if(stage==='settled'){
     const [first,peak,down,last]=toss;
     ok(first.x<peak.x&&peak.x<down.x&&down.x<last.x,'forward travel');
     ok(first.a<peak.a&&peak.a<down.a&&down.a<last.a,'forward rotation');
     ok(peak.y>first.y&&peak.y>down.y&&peak.v>first.v&&peak.v>down.v,'visible arc');
     ok(last.u>first.u+.08,'crosses the frame');
     ok(s.phase==='landed'&&b.stood&&cheers.length===1,'original 46 percent win');
     ok(JSON.stringify(read())===JSON.stringify(before),'no changes to money or inventory')
   }
   return {...snap(),center: center.toArray().map(round2)}
 }
 function rim(){
   release(1.332);
   const b=cur().body;
   ok(b?.kind==='can'&&b.quarters===4&&b.roll&&!b.settled,'43% still tipping');
   ok(cur().phase==='flight'&&$('flipSay').hidden&&!CityLife.inspect().witness,'no result or spectator too early');
   return snap()
 }
 function arrival(){
   step(.53);
   const state=CityLife.inspect();guest=state.witness;
   ok(cur().phase==='landed'&&!cur().body.stood&&abs(cos(cur().body.a))<1e-7,'lies flat');
   ok($('flipSay').textContent===(window.parkLanguage.en?'Oops! One more!':'喔嚯，再来！'),'miss copy');
   ok(guest&&state.voice?.n===guest&&!$('streetVoice').hidden,'new onlooker after throw');
   ok(state.voice.text===(window.parkLanguage.en?'Awesome!':'NB！'),'requested reaction');
   start={x:guest.x,z:guest.z};
   return {...snap(),...start}
 }
 function fan(){
   step(.76);
   const n=CityLife.inspect().witness,face=V(n.x,n.y+1.46,n.z).project(camera);
   ok(n===guest&&blip(n,start)>.16,'walks in');
   ok(abs(face.x)<1&&abs(face.y)<1&&face.z<1,'passer-by in shot');
   ok(!crowd.includes(n)&&!$('streetVoice').hidden,'local only');
   return {...snap(),xyz:face.toArray(),motion:blip(n,start),bounds:statusBounds()}
 }
 function retryFan(){
   target(.458);release(2.21);
   ok(cur().body.stood&&abs(cos(cur().body.a)-1)<1e-7,'stands straight');
   ok($('flipSay').textContent===(window.parkLanguage.en?'Whoa, nailed it!':'卧槽，成功了'),'success copy');
   ok(guest===CityLife.inspect().witness,'same passer-by');
   ok(JSON.stringify(read())===JSON.stringify(before),'no combat or inventory writes');
   return snap()
 }
 function dismiss(){
   back();ok(guest.dead&&!CityLife.inspect().witness&&CityLife.inspect().voice?.n!==guest,'actor and voice released');
   return snap()
 }
 function curbs(){
   const regions=[],ids=new Set(),lying=new Set(),amounts=[0,0,0,0,0];
   for(const [x,z] of [[-165,192],[-154,81],[0,-880],[71,-2471],[-809,-3108],[-873,-4595],[-629,-7183],[-975,-11808],[-857,-12758]]){
     stand(x,floorAt(x,.2,z,.17),z,0,-.22);stepGame(2.59,false);
     const locals=CityLife.inspect().drinks.filter(o=>o.id.startsWith('curb-side-'));
     let reachable=0;
     for(const p of locals){
       ids.add(p.id);
       ok(!overWater(p.x,p.z)&&!CDRoads.onRoad(p.x,p.z)&&!ranStep(p.x,p.z),'outside traffic and water');
       ok(locals.every(b=>b===p||blip(p,b)>=11.99),'spacing');
       ok(!obAt(p.x,p.y+.02,p.z,.38,1.85,.07),'no walls at spawn');
       const point=[...FlipSites.nearby()].find(b=>b.id==='city/'+p.id);
       if(point){
         ok(point.loose,'loose street anchor');
         if(point.lying)lying.add(point.id);
         amounts[FlipSites.fill(point)]++;
         if(place(point))reachable++
       }
     }
     regions.push([x,z,locals.length,locals.filter(p=>p.curb).length,reachable])
   }
   ok(regions.every(r=>r[2]>0&&r[4]>=1)&&ids.size>=24,'roadside samples cover every region');
   ok(regions.reduce((n,r)=>n+r[4],0)>=ids.size*.95,'95% of added bottles are playable');
   ok(lying.size>ids.size*.65&&amounts.filter(Boolean).length>=3,'lying majority and varied liquid');
   return {regions,total:ids.size,lying:lying.size,amounts,checks:count}
 }
 window.bp={init,visit,take,drink,step,hold,release,check,back,snap,retry,empty,gamepad,leavePad,vending,spare,recycling,everyTable,audio,audioCheck,walk,scout,crowd:checkSpeaker,show,roadside,looseView,inherit,stress,mixer,profile,target,rim,arrival,fan,retryFan,dismiss,curbs,forwardThrow}
}
const root=join(process.env.CWW_JOB_RUNTIME||tmpdir(),'bottle');
mkdirSync(root,{recursive:true});
const dir=mkdtempSync(join(root,'play-'));
const args=process.argv.slice(2);
const option=name=>args.find(k=>k.startsWith('--'+name+'='))?.slice(name.length+3);
const frozen=option('html'),expected=option('sha256');
const digest=html=>createHash('sha256').update(html).digest('hex');
const stock=frozen?readFileSync(resolve(frozen),'utf8'):build(),hash=digest(stock);
if(expected)assert.equal(hash,expected.toLowerCase(),'frozen game SHA256');
const [exe='tools/film/previewHost.exe',w='1280',h='720',mode='test']=args.filter(k=>!k.startsWith('--'));
const end='\n})();</script>',expose='return {tick,draw,eye,pad,open,reset,near:FlipSites.find';
let code=unpack(stock);
assert(code.includes(end)&&code.includes(expose),'Missing bottle hook in game');
code=code.replace('return {drink,footprint,hand,tin}','return {drink,footprint,hand,tin,bottleMesh}').replace(expose,()=>expose.replace('{tick','{probe:()=>({game,FlipSites,FlipPhysics,FlipArt,FlipSound}),tick'))
  .replace(end,()=>'\n('+stage.toString()+')();'+end);
if(mode.startsWith('kicks'))code=kickFixture(code);
writeFileSync(join(dir,'game.html'),pack(code));
const shot=(step,key)=>'bp.'+step+'\n:wait 140\n:grab '+key+'.png';
const steps=[
 'bp.init('+mode.includes('touch')+','+mode.includes('en')+')',
 shot("visit('cafe/')",'table'),shot('take()','hold'),shot('drink()','sip'),
 'bp.step(.45)',shot('hold(.66)','charge'),shot('release(.45)','flight'),
 shot('step(1.9)','landed'),'bp.check()',shot('retry()','miss'),shot('empty()','empty'),'bp.back()',
 "bp.everyTable()",shot("visit('pavilion/')",'pavilion'),
 'bp.audio()',':until window.bottleAudio','bp.audioCheck()',
 "bp.visit('cafe/3')",'bp.take()',shot('stress()','max'),'bp.back()'
];
if(!mode.includes('touch'))steps.push(
 shot('vending()','vending'),'bp.spare()','bp.recycling()', "bp.visit('pavilion/')",
 shot('gamepad()','gamepad'),'bp.leavePad()'
);
if(mode==='scene')steps.splice(1,steps.length-1,
 shot("visit('cafe/')",'primary'),'bp.take()','bp.back()',shot('vending()','vending'),'bp.spare()','bp.recycling()');
if(mode.startsWith('kicks'))steps.splice(1,steps.length-1,...kickCases.map(k=>shot("kick('"+k+"')",k)));
if(mode.startsWith('forward')){
 steps.splice(1,steps.length-1,"bp.visit('cafe/1')",'bp.take()',
   ...['windup','flick','release','top','down','settled'].map(k=>shot("forwardThrow('"+k+"')",k)),
   'bp.back()','bp.everyTable()')
}
if(mode.startsWith('settle')){
 steps.splice(1,steps.length-1,"bp.visit('cafe/6')",'bp.take()',shot('target(.430)','charge43'),
   shot('rim()','tipping'),shot('arrival()','falls'),shot('fan()','visitor'),
   shot('retryFan()','upright'),shot('dismiss()','cleared'))
}
if(mode.startsWith('litter'))steps.splice(1,steps.length-1,
  shot('roadside(true)','street'),shot('looseView()','half'),shot('take()','hold'),
  shot('drink()','sip'),'bp.step(.47)','bp.hold(.66)',shot('release(.46)','flight'),
  shot('step(1.60)','landed'),shot('inherit()','quarter'),'bp.take()','bp.back()','bp.curbs()');
if(mode==='curbs')steps.splice(1,steps.length-1,'bp.curbs()');
if(mode.startsWith('stress')){
 steps.splice(1,steps.length-1,shot("visit('cafe/3')",'water'),shot('take()','waterhold'),
   shot('stress()','max'), 'bp.back()')
}
if(mode.startsWith('road')){
 steps.splice(1,steps.length-1,shot('roadside()','curb'),shot('take()','curbhold'),shot('drink()','curbsip'),
   'bp.step(.47)',shot('hold(.66)','curbcharge'),shot('release(.48)','curbflight'),
   shot('step(1.46)','curbwin'),'bp.check()','bp.crowd()','bp.back()',
   shot("visit('cafe/6')",'can'),shot('take()','canhold'),shot('drink()','cansip'),
   'bp.step(.47)',shot('hold(.66)','cancharge'),shot('release(.48)','canflight'),
   shot('step(1.46)','canwin'),'bp.back()')
}
if(mode==='performance'){
 steps.splice(1,steps.length-1,"bp.scout(8,0,'curb')",'bp.walk()',
   'bp.profile(false)',':until window.flipProfile','window.flipProfile',
   'bp.take()','bp.drink()','bp.step(.52)','bp.profile(true)',':until window.flipProfile','window.flipProfile','bp.back()')
}
if(mode.startsWith('scout')){
 const [,source='ground']=mode.split('-');
 steps.splice(1,steps.length-1,...[2,3,5,6,10,12,8].map(i=>'bp.scout('+i+',0,'+JSON.stringify(source)+')'))
}
if(mode.startsWith('city')){
 const [,i=0,choice=0]=mode.split('-');
 steps.splice(1,steps.length-1,shot('scout('+Number(i)+','+Number(choice)+')','start'),shot('walk()','approach'),
   shot('take()','take'),shot('drink()','sip'),'bp.step(.48)',shot('hold(.66)','charge'),
   shot('release(.45)','flight'),shot('step(.77)','base'),shot('step(.85)','applause'),
   'bp.check()','bp.crowd()',shot('back()','back'))
}
if(mode.startsWith('movie')||mode.startsWith('stills')){
 const [,i=0,choice=0,source='table']=mode.split('-');
 steps.splice(1,steps.length-1,'bp.scout('+Number(i)+','+Number(choice)+','+JSON.stringify(source)+')','bp.mixer()',':until window.mixReady');
 if(mode.startsWith('stills')){
   steps.push('pv.start()');
   let from=0;
   for(const end of [18,65,84,107,159,200,214,240,264,285,314]){
     steps.push('(()=>{for(let j='+from+';j<'+end+';j++)pv.frame(j,j%12===0);return pv.frame('+end+')})()',
       ':wait 110',':grab '+end+'.png');
     from=end+1;
   }
 }else steps.push(':movie frames 0 0 315 1 7');
 steps.push(':until window.mixComplete','window.mixComplete','pv.pcm()')
}
writeFileSync(join(dir,'build.json'),JSON.stringify({originalHTML:hash,w,h,mode}));
writeFileSync(join(dir,'steps.txt'),steps.join('\n'));
console.log(dir);
const r=spawnSync(resolve(exe),['game.html','steps.txt',w,h,'profile'],{cwd:dir,encoding:'utf8',windowsHide:true,timeout:550000,maxBuffer:8*1024*1024});
const lines=(r.stdout||'').split(/\r?\n/);
const encoded=lines.find(s=>s.startsWith('"PCM='));
if(encoded){
 const pcm=Buffer.from(JSON.parse(encoded).slice(4),'base64'),hdr=Buffer.alloc(44);
 hdr.write('RIFF');hdr.writeUInt32LE(pcm.length+36,4);hdr.write('WAVEfmt ',8);hdr.writeUInt32LE(16,16);
 hdr.writeUInt16LE(1,20);hdr.writeUInt16LE(1,22);hdr.writeUInt32LE(44100,24);hdr.writeUInt32LE(88200,28);
 hdr.writeUInt16LE(2,32);hdr.writeUInt16LE(16,34);hdr.write('data',36);hdr.writeUInt32LE(pcm.length,40);
 writeFileSync(join(dir,'game.wav'),Buffer.concat([hdr,pcm]))
}
const log=lines.filter(s=>s!==encoded).join('\n');
writeFileSync(join(dir,'log.txt'),log+'\n'+r.stderr);
console.log(log,r.stderr);
if(frozen)assert.equal(digest(readFileSync(resolve(frozen))),hash,'source changed during run');
assert.ifError(r.error);
if(mode.startsWith('kicks')){assert(!log.includes('"FAIL"'));for(const k of kickCases)assert(log.includes('"test":"'+k+'"'))}
assert.equal(r.status,0);
assert(!log.includes('ERROR')&&log.includes('Check [[],0]'));
if(mode==='performance'){
 const phases=lines.filter(line=>line.startsWith('{')&&line.includes('"hz"')).map(line=>JSON.parse(line));
 assert.ok(phases.length===2&&phases.every(p=>p.samples===120&&p.gl===0&&p.tier===3)&&phases[1].stood);
 writeFileSync(join(dir,'performance.json'),JSON.stringify(phases,null,2))
}
if(mode.startsWith('movie')){
 assert(encoded,'audio capture missing');
 const book=JSON.parse(readFileSync(join(dir,'frames-events.json'),'utf8'));
 assert.ok(book.samples.length===book.frames&&book.samples.every(f=>f.gl===0));
 assert.ok(!book.miss.landed&&book.success.landed&&book.cheers.length===1);
 assert.deepEqual(book.success.before,book.success.after);
 assert.equal(book.events.filter(a=>a[1]==='cheer').length,1);
 assert.ok(book.witness.speaker[4]);
}
