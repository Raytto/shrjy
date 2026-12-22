// Standard Gamepad layout. No system input injection or pointer lock is needed.
// Keep device ownership separate from touch's virtual stick and keyboard state.
let padActive=false;
/* @include input/mini-exit.js */
const Controller=(()=>{
 const sources=new Map();
 let entryRead=false,menuOnly=false;
 const building=()=>!player||!!(window.parkOnline&&typeof StreetStart!=='undefined'&&!StreetStart.ready);
 const settings={look:1,dead:.18,invert:false,feedback:true};
 let vibrationWait=0,previousGear=0,feedbackCar=null;
 // Only feed back the car being driven by the owner of the current
 // input. Short pulses expire on their own on blur, disconnect or pause.
 function tyreFeedback(pad,dt){
   const c=vehicle,d=c?.dynamics;
   if(c!==feedbackCar){previousGear=0;feedbackCar=c;vibrationWait=0}
   if(!settings.feedback||!d||!c.wheels||!pad?.vibrationActuator?.playEffect)return;
   const change=previousGear&&d.gear!==previousGear;
   previousGear=d.gear;
   vibrationWait=max(0,vibrationWait-dt);
   if(vibrationWait>0&&!change)return;
   const v=clamp(abs(c.sp)/18),kerb=c.wheels.some(w=>w.kind==='kerb');
   const strong=clamp(max((c.kerbKick||0)*5.3,change?.16:0,d.lock?.32:d.slide?.21:0,kerb?v*.18:0));
   const weak=clamp(max(d.skid*.37,kerb?v*.38:0,d.abs?.135:0,change?.13:0));
   if(strong+weak<.064)return;
   vibrationWait=.079;
   try{
     const device=pad.vibrationActuator;
     device.playEffect('dual-rumble',{duration:change?53:74,startDelay:0,
       strongMagnitude:strong,weakMagnitude:weak})?.catch?.(()=>{})
   }catch{}
 }
 const triggerMask=(1<<6)|(1<<7);
 let rightLatch=false;
 let owner=-1,oldMouse,oldTouch,afterBlur=false,blocked=0,stickGate=false;
 let lastScene='',handedOff=0,lastFire=false,aimButton=false,parkAim=false,repeat=0,lastDir='',shiftTime=-1,combo=false;
 const down=(bits,i)=>!!(bits&(1<<i));
 const drive={x:0,y:0,throttle:0,brake:0,sprint:false};
 function stick(x,y,dead,power){
   const len=hypot(x,y);
   if(len<=dead)return {x:0,y:0};
   const scale=pow(clamp((len-dead)/(.976-dead)),power)/len;
   return {x:x*scale,y:y*scale}
 }
 function sample(p,seen){
   const a=i=>clamp(Number(p.axes[i])||0,-1,1);
   let bits=0;
   const value=i=>{
     const b=p.buttons[i];
     return clamp(typeof b==='number'?b:b?.value||Number(!!b?.pressed))
   };
   for(let i=0;i<16;i++){
     const trig=i===6||i===7;
     if(trig?value(i)>(down(seen?.bits,i) ? .085 : .16):p.buttons[i]?.pressed||value(i)>.53)bits|=1<<i
   }
   const lx=a(0),ly=a(1),rx=a(2),ry=a(3);
   const left=hypot(lx,ly),right=hypot(rx,ry),peak=max(left,right);
   const dead=settings.dead,deliberate=peak>(seen?.sticks ? dead : max(.24,dead+.09));
   const trigger=i=>down(bits,i)?clamp((value(i)-.08)/.90):0;
   return {bits,sticks:deliberate,peak,l:stick(lx,ly,dead,1.17),r:stick(rx,ry,dead,1.78),lt:trigger(6),rt:trigger(7)}
 }
 function clear(){
   if(typeof StreetPlay!=='undefined'){StreetPlay.cancel('pad');StreetPlay.cancel('pad-secondary')}
   drive.x=drive.y=drive.throttle=drive.brake=0;drive.sprint=false;rightLatch=false;
   lastDir='';repeat=0;shiftTime=-1;combo=false;parkAim=aimButton=lastFire=false;
   if(!padActive)return;
   const s=sources.get(owner);
   if(s){blocked|=s.bits;stickGate=stickGate||s.peak>settings.dead}
   PadHud.wheelClose();
   if(menuOnly||building())return;
   for(const k of ['Space','KeyC','turbo','handbrake'])pressed.delete(k);
   handFire=aiming=placeLatch=false;
   cancelCourtCharge();Angling.release();Club.releasePad();Tennis.releasePad()
 }
 function resume(){
   if(!padActive||gate||paused||director||building()||Subway.active())return;
   if(guard)guard.awaitStart=guard.lockRetry=false;
   freeCursor=hudPause=armed=denied=false;
   resetMouseDelta();syncLook()
 }
 function claim(index){
   if(!padActive){oldMouse=mouseMode;oldTouch=touchUI}
   else clear();
   menuOnly=building();
   if(!menuOnly){
     cancelInput();Angling.release();Club.releasePad();Tennis.releasePad();Subway.releasePad();
     usingHud=false;hideCursorPanel()
   }
   owner=index;padActive=true;blocked=0;stickGate=false;
   lastScene='';shiftTime=-1;combo=false;
   touchUI=false;mouseMode=true;document.body.classList.add('padMode');
   // A late pointerlockchange must not pause the new controller session.
   handedOff=(locked||document.pointerLockElement===canvas)?performance.now()+235:0;
   if(menuOnly)PadMenu.reset();
   else{
     leaveLook(!!gate||paused||Subway.active());
     if(!gate&&!director)resume();
     syncUI();PadMenu.switchLayout(true);PadHud.refresh();bootSound()
   }
   const s=sources.get(index);
   blocked=s.bits&~s.press;stickGate=false
 }
 function drop(cause){
   if(!padActive)return;
   clear();if(!menuOnly&&!building())cancelInput();
   owner=-1;padActive=false;lastScene='';blocked=0;stickGate=false;
   document.body.classList.remove('padMode');
   const fallback=cause==='lost'||cause==='blur';
   touchUI=window.parkMobileDevice||cause==='touch'||(fallback?oldTouch:touchPinned);
   mouseMode=!touchUI&&(!fallback||oldMouse);
   if(menuOnly||building()){
     menuOnly=false;PadMenu.reset();PadHud.hide();return
   }
   const moving=!paused&&!gate&&!director&&!Subway.active();
   if(fallback&&moving){
     // Losing a device should pause, never synthesize a request to leave
     // the activity. openMenu still handles the race-specific pause sheet.
     if(guard||race?.cup)pauseOnHud(false,false);else panel('help')
   }else if(moving){
     freeCursor=false;armed=mouseMode;denied=mouseMode;resetMouseDelta()
   }
   PadMenu.switchLayout(false);syncUI();PadHud.refresh()
 }
 function unfocus(){
   afterBlur=true;drop('blur');
   for(const s of sources.values())s.wait=true
 }
 function connected(p){
   if(!p||p.connected===false||!p.axes||!p.buttons)return false;
   // Avoid treating wheels, flight sticks and XR controllers as dual-stick pads.
   return p.mapping==='standard'||!p.mapping&&p.buttons.length>=16&&p.axes.length===4
 }
 function poll(dt){
   if(globalThis.parkViewport?.blocked){globalThis.parkViewport.padBack?.();afterBlur=true;return}
   if(document.hidden||!document.hasFocus()){unfocus();return}
   let pads;
   try{pads=navigator.getGamepads?.()}catch{pads=null}
   if(!pads){drop('lost');return}
   const writing=Online.writingChat;
   let picked=-1,cancelChat=false;
   for(const i of sources.keys()){
     if(connected(pads[i]))continue;
     if(i===owner)drop('lost');
     sources.delete(i)
   }
   for(let i=0;i<pads.length;i++){
     const p=pads[i];if(!connected(p))continue;
     const prev=sources.get(i),s=sample(p,prev);sources.set(i,s);
     s.wait=!!((prev?.wait||afterBlur)&&(s.bits||s.peak>settings.dead));
     s.press=s.bits&~(prev?.bits||0);
     // Sample every device without changing ownership, opening a menu,
     // steering or firing behind the chat editor. B is the sole exception.
     if(writing){
       if(down(s.press,1))cancelChat=true;
       continue
     }
     if(s.wait)continue;
     if(s.press||s.sticks&&!prev?.sticks){
       if(picked===-1||i===owner)picked=i
     }
   }
   afterBlur=false;
   if(writing){
     if(cancelChat)Online.padKey('Escape');
     return
   }
   // The A press which selected a mode already belongs to the launch screen.
   // Inherit that controller even after the user releases it between frames.
   let entry=-1;
   if(!entryRead&&typeof StreetStart!=='undefined'&&StreetStart.takePad){
     entryRead=true;
     const i=StreetStart.takePad();
     if(sources.has(i)){picked=entry=i;sources.get(i).press=0}
   }
   if(picked!==-1&&picked!==owner)claim(picked);
   if(!padActive)return;
   const s=sources.get(owner);
   if(!s)return;
   if(entry===owner){blocked=s.bits;stickGate=s.peak>settings.dead}
   if(building()){
     // The login and settings menus work before the first player exists.
     if(!guard||!gate||$('sheet').hidden){
       blocked=s.bits;stickGate=s.peak>settings.dead;PadHud.hide();return
     }
   }else if(menuOnly){
     menuOnly=false;
     if(!gate&&!paused&&!director)resume();
     syncUI();PadHud.refresh();bootSound()
   }
   if(s.wait)return;
   if(!gate&&!paused)PadHud.hide();
   const seat=vehicle&&(Online.me?.ride?.seat>0||vehicle.motorRemote&&vehicle.motorSeat>0)?'passenger':'car';
   const scene=gate|| (Subway.active()?'metro':director?'demo':paused?'panel':Online.arena?(Arena.live?'arena':'boarding'):vehicle?seat:'foot');
   if(lastScene&&lastScene!==scene&&!(lastScene==='foot'&&scene==='metro'||lastScene==='metro'&&scene==='foot')){clear();blocked&=~s.press}
   lastScene=scene;
   if(stickGate&&s.peak<=settings.dead)stickGate=false;
   if(!s.r.x&&!s.r.y)rightLatch=false;
   blocked&=s.bits;
   const bits=s.bits&~blocked,h=i=>down(bits,i),tap=i=>down(s.press&bits,i);
   const l=stickGate?{x:0,y:0}:s.l,r=stickGate||rightLatch?{x:0,y:0}:s.r;
   if(Online.active&&(s.press||s.sticks||bits))Online.userInput();
   if(typeof MiniExit!=='undefined'&&MiniExit.pad(tap))return;
   if(typeof SchoolChalk!=='undefined'&&SchoolChalk.pad(tap,h,l,dt))return;
   if(CampusCS.pad(dt,h,tap,l,r))return;
   if(PebbleGame.pad(h,tap,l))return;
   if(typeof Hotpot!=='undefined'&&Hotpot.pad(h,tap,l))return;
   if(typeof MaltCandy!=='undefined'&&MaltCandy.pad(h,tap))return;
   const dir=h(12)?'Up':h(13)?'Down':h(14)?'Left':h(15)?'Right':
     max(abs(l.x),abs(l.y))>(lastDir ? .29 : .48)?abs(l.y)>abs(l.x)?l.y>0?'Down':'Up':l.x>0?'Right':'Left':'';
   const fresh=dir!==lastDir;
   if(fresh){repeat=.335;lastDir=dir}else repeat-=dt;
   const step=dir&&(fresh||repeat<=0)?dir:'';
   if(!fresh&&step)repeat=.116;
   if(scene==='demo'){if(s.press)endDemo();return}
   if(scene==='metro'){
      drive.x=l.x;drive.y=-l.y;drive.sprint=h(0);
      Subway.control(dt,r,tap);return
   }
   if(gate||paused){
      if(gate==='bottle')return BottleFlip.pad(h,tap);
      if(gate==='cake')return CakeCart.pad(tap,step);
      if(gate==='arenaKit'){
        if(tap(2)){ArenaKit.pad('primary');return}
        if(tap(3)){ArenaKit.pad('drop');return}
      }
      PadMenu.frame({dt,h,tap,step,dir,fresh,r,l});
      return
   }
   if(hudPause||freeCursor){resume();return}
   if(tap(9)){if(race&&!race.cup)command('KeyU');else command((Online.active||Online.solo)&&!race?.online?'KeyH':'KeyP');return}
   if(tap(8)){command('KeyM');return}
   if(scene==='car')tyreFeedback(pads[owner],dt);
   play(dt,s,l,r,h,tap,scene==='passenger')
 }
 // Reuse game commands with their normal contextual priorities and cooldowns.
 // No simulated browser events. The keys here are the existing action IDs.
 function command(k,shift=false){
   if(Online.padKey(k))return;
   const e={target:canvas,repeat:false,code:k,shiftKey:shift,preventDefault(){},stopPropagation(){}};
   if(exploreKeys(e,k)||modeKey(e,k))return;
   quickKey(k)
 }
 function held(k,on){if(on)pressed.add(k);else pressed.delete(k)}
 function matchPlay(dt,l,r,h,tap){
   if(ArenaFlight.choosing){
     drive.x=drive.y=0;drive.sprint=handFire=aiming=lastFire=false;
     if(tap(1))command('Escape');
     else if(tap(2)&&ArenaFlight.airborne)inputJump();
     return
   }
   drive.x=l.x;drive.y=-l.y;drive.sprint=h(0)||h(10);
   drive.throttle=drive.brake=0;
   held('Space',h(2)&&!ArenaFlight.airborne);
   held('KeyC',h(1)&&player.swim);
   if(r.x||r.y)pan(r.x*dt*1120,r.y*dt*(settings.invert?-730:730),false,settings.look);
   if(tap(2))inputJump();
   if(tap(11))command('KeyX');
   if(!Arena.live||!Online.me?.hp){handFire=aiming=lastFire=false;return}
   if(tap(13)){command('KeyI');return}
   if(tap(4)||tap(5))commandWheel(tap(5)?1:-1);
   if(tap(3))command('KeyF');
   else if(tap(15))command('KeyE');
   else if(tap(12))command('KeyG');
   else if(tap(1)&&!player.swim)command('KeyR');
   if(gate||paused)return;
   setAim(h(6)&&!Leisure.current());
   const fire=h(7);
   if(Leisure.current()){
     Leisure.press('pad',fire);handFire=aiming=false
   }else{
     handFire=fire;
     if(fire&&!lastFire)useCenter();
     if(!fire)placeLatch=false
   }
   lastFire=fire
 }
 function play(dt,s,l,r,h,tap,passenger){
   if(typeof StreetPlay!=='undefined'){
     if(!h(15))StreetPlay.up('e','pad');
     if(!h(3))StreetPlay.up('f','pad');
     if(!h(2)||!h(10))StreetPlay.up('f','pad-secondary')
   }
   if(Online.arena)return matchPlay(dt,l,r,h,tap);
   const air=vehicle&&(vehicle.wyrm||vehicle.rig&&vehicle.support>=2);
   const road=vehicle&&!air;
   const footAir=!vehicle&&(player.fly||player.swim);
   // The passenger has no pedals. The driver can hold A + LT to sight
   // while parked. A braking manoeuvre that ends at rest must not zoom in.
   const driver=road&&!passenger;
   const stopped=driver&&h(6)&&vehicleSpeed(vehicle)<(parkAim?.45:.22);
   const release=parkAim&&stopped&&!h(0);
   if(release)blocked|=1<<6; // releasing A first must not engage reverse
   const lt=h(6)&&!release;
   parkAim=stopped&&h(0)&&!h(7)&&!raceDriving()&&(parkAim||tap(0)||tap(6));
   drive.throttle=driver&&h(7)?s.rt:0;drive.brake=driver&&lt?s.lt:0;
   drive.x=passenger?0:l.x;drive.y=road?drive.brake?-drive.brake:drive.throttle:-l.y;
   drive.sprint=!road&&(h(0)||h(10));
   held('turbo',drive.sprint&&!!(air||player.fly));
   held('handbrake',driver&&h(0));
   held('Space',road?driver&&h(0):h(2));
   held('KeyC',(air||footAir)&&h(1));
   if(typeof SkateStreet!=='undefined'&&player?.skate){
     if(tap(3))SkateStreet.off();else if(tap(1)||tap(9))matchExit();
     return
   }
   if(typeof SkateStreet!=='undefined'&&!h(4)&&(tap(3)||tap(15))){
     const board=SkateStreet.near();
     if(board){
       // Y belongs to the target the player saw. Wait for a fresh frame
       // after a warp or after a vehicle arrives in the same space.
       if(SkateHud.offered(board.id)){
         if(tap(3))SkateStreet.ride(board.id);else SkateStreet.take(board.id)
       }
       return
     }
   }
   if(typeof RiverSport!=='undefined'&&RiverSport.active?.()){
     if(tap(2))RiverSport.invite();
     if(tap(0)||tap(15))RiverSport.serve();
     if(tap(1)||tap(9))matchExit();
     return
   }
   if(tap(4)){shiftTime=0;combo=false;if(!race?.cup)cancelCourtCharge()}
   if(!h(2)&&!h(1)&&!h(3))Saturday.release('pad');
   if(h(4)&&tap(11)&&Saturday.leave()){combo=true;PadHud.wheelClose();return}
   if(h(4)&&(tap(2)||tap(1)||tap(3))&&Saturday.down(tap(2)?0:tap(1)?1:2,'pad')){
     combo=true;PadHud.wheelClose();return
   }
   if(h(4)&&shiftTime>=0){
     shiftTime+=dt;
     const challenge=guard?.free&&guard.ringIndex===12?'Enter':'KeyJ';
     const shortcut=tap(5)?'BracketRight':tap(12)?challenge:tap(13)?'KeyZ':tap(14)?'KeyV':tap(15)?'KeyU':'';
     if(shortcut){
       combo=true;PadHud.wheelClose();command(shortcut);return
     }
     if(!combo&&guard&&!race?.cup&&(shiftTime>=.20||hypot(r.x,r.y)>.21)){
       shiftTime=max(shiftTime,.20);PadHud.wheel(r)
     }
     // Reserve the right stick immediately. Never swing the camera while choosing.
     if(!race?.cup){handFire=aiming=aimButton=lastFire=false;blocked|=s.bits&triggerMask;return}
   }else if(shiftTime>=0){
     const pick=PadHud.wheelClose(),scroll=!combo&&shiftTime<.20;
     shiftTime=-1;combo=false;
     // Recenter only the selecting stick. Keep walking and steering.
     if(pick>=0){blocked|=s.bits&triggerMask;rightLatch=!!(r.x||r.y);Pack.pick(pick);return}
     if(scroll&&!race?.cup){commandWheel(-1);return}
   }
   if(tap(11))command('KeyX');
   if(typeof SceneKeys!=='undefined'){
     if(tap(3)&&SceneKeys.boardInput?.(h(10)))return;
     if(h(10)&&tap(2)&&SceneKeys.canBoard?.()&&StreetPlay.down('f','pad-secondary'))return;
     if(h(10)&&tap(1)&&SceneKeys.padKick?.()!=='Y'&&StreetKick.kick('foot'))return
   }
   if(!h(10)&&typeof StreetPlay!=='undefined'&&
     (tap(15)&&StreetPlay.down('e','pad')||tap(3)&&StreetPlay.down('f','pad')))return;
   if(tap(3)&&h(10)&&MotorNet.curb.take())return;
   if(tap(3)){command(guard?'KeyF':'KeyE');return}
   if(tap(13)){if(guard)command('KeyI');else panel('options');return}
   if(tap(12)){command(Online.active&&ActivityNet.canExtend()?'KeyT':guard?'KeyG':'KeyY');return}
   if(tap(14)){command(Online.active||Online.solo?'KeyP':'KeyQ');return}
   if(tap(15)){
     if(vehicle&&MotorNet.roadside.action())return;
     if(vehicle&&MotorNet.curb.action())return;
     if(h(10)&&(CityLife.sugar.eat()||Angling.stones.enter()||BottleFlip.extra()))return;
     if(!guard)command('KeyG');
     else if(vehicle&&!GrandPrix.near()&&!RouteCup.near())command('KeyV',true);
     else command('KeyE');
     if(gate||Subway.active()||!!vehicle!==!!(air||road))return
   }
   if(!h(15))releaseBall('KeyE');
   if(road){
     if(tap(10)&&!race?.cup)greet();
     if(tap(2)&&(race||rescuePrompt()))command('KeyR');
     if(tap(1)&&!race?.cup)command('KeyQ')
   }else{
     if(tap(2)&&!vehicle)jump();
     if(tap(1)&&guard&&!footAir&&!air)command('KeyR');
     if(tap(5)){commandWheel(1);return}
   }
   if(gate||director)return;
   // On the move LT retains its full braking range, even in a race.
   const aim=lt&&(!driver||parkAim||h(5))&&!raceDriving()&&!shootout&&!Leisure.current();
   if(aim&&!aimButton&&!vehicle&&tool===2)useCenter(true);
   setAim(aim&&(vehicle||tool!==2));aimButton=aim;
   if(r.x||r.y)pan(r.x*dt*1120,r.y*dt*(settings.invert?-730:730),false,settings.look);
   if(raceDriving()&&road&&h(5))RaceProtection.banned();
   const fire=!raceDriving()&&(road?h(5):h(7));
   if(Leisure.current()){
     Leisure.press('pad',fire);handFire=aiming=false
   }else if(shootout){
     if(fire&&!lastFire)chargeBall('controller');
     if(!fire)releaseBall('controller');
     handFire=false
   }else{
     handFire=fire;
     if(fire&&!lastFire)useCenter();
     if(!fire)placeLatch=false
   }
   lastFire=fire
 }
 function commandWheel(d){
   if(guard)wheelPick(d);else choose((tool+d+4)%4)
 }
 // Ignore blur from individual menu buttons when focus moves within the page.
 addEventListener('blur',unfocus);
 addEventListener('gamepaddisconnected',e=>{
   const id=e.gamepad?.index;if(id===owner)drop('lost');sources.delete(id)
 });
 addEventListener('keydown',e=>{
   if(padActive&&!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey)drop('keyboard')
 },true);
 addEventListener('pointerdown',e=>{if(padActive)drop(e.pointerType==='mouse'?'mouse':'touch')},true);
 addEventListener('wheel',()=>{if(padActive)drop('mouse')},{passive:true,capture:true});
 addEventListener('mousemove',e=>{
   if(!padActive||fromTouch(e)||performance.now()<handedOff)return;
   if(abs(e.movementX)+abs(e.movementY)>=3)drop('mouse')
 },true);
 function releaseTrigger(){
   const pad=sources.get(owner);
   if(padActive&&pad)blocked|=pad.bits&triggerMask
 }
 // Share the existing focus-return latch. Even a controller first seen
 // on the closing frame must go neutral before it can drive or fire.
 function requireNeutral(){afterBlur=true}
 return {drive,settings,poll,command,clear,resume,unfocus,releaseTrigger,requireNeutral}
})();
