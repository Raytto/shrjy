// Close through each owner's normal exit so camera, map, inventory drag,
// phone previews, work seats and receipts are released exactly once.
function walkFromPanel(){
 if(!touchUI||padActive||director||guard?.awaitStart||guard?.ended||window.parkViewport?.blocked)return;
 if(Online.writingChat)Online.padKey('Escape');
 if(cursorPanel){usingHud=false;hideCursorPanel();leaveLook(false)}
 if(!gate){if(paused&&!$('panel').hidden)panel();return}
 if(!$('sheet').hasAttribute('data-walk')||!walkAwaySheets.has(gate))return;
 switch(gate){
   case 'phone':Online.close();break;
   case 'map':exitAtlas(true);break;
   case 'receipt':$('receiptDone')?.click();break;
   case 'bottle':$('flipBack')?.click();break;
   case 'chalk':$('chalkClose')?.click();break;
   case 'deskPC':Workday.leave();break;
   case 'workshop':MotorNet.workshop.leave();break;
   case 'arenaKit':ArenaKit.toggle();break;
   case 'ideas':$('ideaBack')?.click();break;
   default:resumeGame()
 }
 if(gate==='pause'&&!guard.awaitStart)resumeGame()
}
let stickStart=null;
function stickAim(e){
 if(stickID!==e.pointerId)return;
 if(RoadTouch.wheel){RoadTouch.steer(e);return}
 const b=stickStart||stick.getBoundingClientRect(),x=e.clientX-b.left-b.width*.5,y=e.clientY-b.top-b.height*.5,l=max(hypot(x,y),b.width*.384);
 pad.x=x/l;pad.y=y/l;
 const rush=pad.y<=-.95||y<-b.width*.614&&pad.y<-.592;
 if(rush)pressed.add('turbo');else pressed.delete('turbo');stick.classList.toggle('sprinting',rush);
 stick.firstElementChild.style.transform='translate('+round(pad.x*b.width*.29)+'px,'+round(pad.y*b.width*.29)+'px)';
}
stick.onpointerdown=e=>{
 e.preventDefault();bootSound();
 // Re-touching the pad must work even when WebKit never delivered the
 // previous up. The road wheel deliberately keeps its first steering finger.
 if(stickID!==null){
   if(RoadTouch.wheel)return;
   RoadTouch.center()
 }
 // Closing a compact panel can move the stick. Keep the touch's original
 // centre for this gesture and capture only after closeSheet cancels input.
 const start=gate||paused||cursorPanel||Online.writingChat?stick.getBoundingClientRect():null;
 if(start)walkFromPanel();
 RoadTouch.sync();
 if(RoadTouch.locked()||Online.writingChat)return;
 stickStart=start;stickID=e.pointerId;try{stick.setPointerCapture(e.pointerId)}catch{}
 if(RoadTouch.wheel)RoadTouch.start(e);else stickAim(e)
};
stick.onpointermove=stickAim;
function releaseStick(e){
 if(stickID!==e.pointerId)return;
 if(e.type==='lostpointercapture'&&stick.hasPointerCapture?.(e.pointerId))return;
 stickStart=null;RoadTouch.center()
}
// Releasing outside the circle must also work when capture was unavailable.
stick.onlostpointercapture=releaseStick;
for(const type of ['pointerup','pointercancel'])addEventListener(type,releaseStick,true);
addEventListener('pagehide',()=>RoadTouch.reset());
function hold(id,down,up){
 const b=$(id);
 b.onpointerdown=e=>{e.preventDefault();bootSound();try{b.setPointerCapture(e.pointerId)}catch{}down()};
 b.onpointerup=b.onpointercancel=up;
}
hold('fireTouch',()=>{
 if(vehicle&&(!guard||raceDriving())){pressed.add('gas');pressed.add('turbo')}
 else{setAim(true);handFire=true;if(viewChanged)viewCamera(0);useAt(W/2,H/2)}
},()=>{
 handFire=false;setAim(leftSight.held());
 // The road pedal may still be held by a different finger.
 if(!RoadTouch.wheel)pressed.delete('gas');
 if(!stick.classList.contains('sprinting'))pressed.delete('turbo')
});
hold('leap',()=>{if(!Online.arena||!ArenaFlight.airborne)pressed.add('Space');inputJump()},()=>pressed.delete('Space'));
hold('descend',()=>pressed.add('KeyC'),()=>pressed.delete('KeyC'));
// Cancelling a multi-touch gesture can lose capture without a pointer-up.
$('descend').onlostpointercapture=()=>pressed.delete('KeyC');
$('leap').addEventListener('lostpointercapture',()=>pressed.delete('Space'));
// Keep the finger on the button while a second finger controls the camera.
for(const id of ['mobTalk','talk','fireTouch']){
 const button=$(id);
 button.addEventListener('pointerdown',e=>{
    if(id==='fireTouch'&&Leisure.current()&&!paused){
      e.preventDefault();e.stopImmediatePropagation();bootSound();
      try{button.setPointerCapture(e.pointerId)}catch{}
      Leisure.press('finger'+e.pointerId,true);return
    }
    if(!shootout||paused)return;
    e.preventDefault();e.stopImmediatePropagation();
    try{button.setPointerCapture(e.pointerId)}catch{}
    chargeBall('pad'+e.pointerId)
 },true);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(type,e=>{
    if(id==='fireTouch'){Leisure.press('finger'+e.pointerId,false);if(type==='lostpointercapture'&&touchUI){handFire=false;setAim(leftSight.held())}}
    if(shootout?.hold!=='pad'+e.pointerId)return;
    if(type==='pointerup')releaseBall(shootout.hold);else cancelCourtCharge()
 },true)
}
// A secondary finger delivers pointer events but may never generate a click.
// Reuse the normal buttons so slot rules and camera actions stay identical.
function bindSightTaps(root){
 const targets='#camToggle,#belt button,#akBelt button,#equipment,#akAmmo,#wearOpen,button[data-tool]';
 let tap=null,handled=null;
 root.addEventListener('pointerdown',e=>{
   handled=null;
   if(e.pointerType!=='touch'||e.isPrimary||!leftSight.held()||tap||gate||paused)return;
   const button=e.target.closest(targets);
   if(!button||button.disabled)return;
   e.preventDefault();
   tap={id:e.pointerId,button};
   try{button.setPointerCapture(e.pointerId)}catch{}
 });
 function finish(e){
   if(!tap||e.pointerId!==tap.id)return;
   const {button,id}=tap;tap=null;
   if(e.type!=='pointerup'||gate||paused||!button.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
   e.preventDefault();
   handled={button,id,at:e.timeStamp};
   button.click()
 }
 for(const name of ['pointerup','pointercancel','lostpointercapture'])root.addEventListener(name,finish);
 root.addEventListener('click',e=>{
   if(!handled||!e.detail||!handled.button.contains(e.target)||e.timeStamp-handled.at>500)return;
   if(e.pointerType&&e.pointerId!==handled.id)return;
   handled=null;e.preventDefault();e.stopImmediatePropagation()
 },true)
}
bindSightTaps($('battle'));bindSightTaps($('tools'));
function bind(id,fn){
 const matchAllowed=['menu','audio','camToggle','modeButton','helpGuard'].includes(id);
 const take=id==='mobBoard'||id==='interact',use=id==='mobTalk'||id==='talk';
 $(id).onclick=e=>{
   e.preventDefault();
   if(Online.arena&&!matchAllowed){
     if((use||take)&&Arena.live&&!gate&&!paused){
       bootSound();
       if(!Online.padKey(take?'KeyF':'KeyE')&&use)streetKey(true);
       $(id).blur()
     }
     return
   }
   bootSound();fn();$(id).blur();syncUI()
 }
}
for(let id of ['mobBoard','interact'])bind(id,()=>{
 if(guard&&typeof SceneKeys!=='undefined'&&SceneKeys.boardInput?.())return;
 if(guard)rideKey();else board()
});
for(let id of ['talk','mobTalk'])bind(id,()=>{
  if(id==='mobTalk'&&Circuits.practice())return;
  if(guard)streetKey(true);else greet()
});
for(let id of ['town','ridge','tower'])bind(id,()=>travel(id));
bind('slow',timeMode);bind('reset',restart);bind('demo',demoStart);bind('takeover',endDemo);bind('menu',()=>guard?openMenu():panel('help'));bind('mission',()=>panel('tasks'));bind('audio',audioToggle);
bind('resume',()=>panel());bind('close',()=>panel());
bind('rebuild',()=>{panel();restart()});
bind('race',()=>{panel();startRace()});
bind('quality',()=>{menuBudget();panel('options')});
bind('perspective',()=>{cycleCamera();panel('options')});
bind('toggleAudio',()=>{audioToggle();panel('options')});
bind('toggleSlow',()=>{timeMode();panel('options')});
bind('toggleFly',()=>{if(vehicle){panel();toast('下车后可切换飞行')}else{toggleFlight();panel('options')}});
$('toggleTouch').parentElement.hidden=window.parkMobileDevice;
bind('toggleTouch',()=>{touchPinned=touchUI=!touchUI;mouseMode=!touchUI;syncUI();panel('options')});
$('sense').oninput=e=>sensitivity=+e.target.value;
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{if(Online.arena)return;bootSound();choose(+b.dataset.tool);b.blur()});
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{if(!Online.arena)panel(b.dataset.view)});
