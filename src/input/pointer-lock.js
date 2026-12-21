let freeCursor=false,mouseMode=!isTouch,armed=false,requesting=false,denied=false;
let hudPause=false,cursorPanel=false,usingHud=false;
// The Esc card is non-modal. It shares the menu's actions and styling, but
// never owns the simulation gate or a full-screen mouse hit target.
function hideCursorPanel(){
 if(!cursorPanel)return;
 cursorPanel=false;
 const sheet=$('sheet');
 if(sheet.classList.contains('quickCursor')){
    sheet.hidden=true;sheet.className='';sheet.replaceChildren()
 }
 syncLook()
}
function showCursorPanel(){
 if(!guard||guard.awaitStart||gate||paused||director||touchUI||padActive)return;
 cursorPanel=true;pausePage='main';pauseParent='';
 const sheet=$('sheet');
 sheet.className='pause quickCursor';sheet.hidden=false;
 sheet.innerHTML='<section class="pausePanel" data-page="main" role="dialog" aria-labelledby="pauseTitle">'+pauseMain(guard)+'</section>';
 if(window.parkLanguage.en)UI.refresh(sheet);
 syncLook()
}
function cursorAction(e){
 if(!cursorPanel||e.target===canvas||$('sheet').contains(e.target))return;
 usingHud=true;hideCursorPanel()
}
// pointerdown covers drags and context menus. click also covers keyboard and
// accessibility activation without a preceding pointer event.
for(const event of ['pointerdown','click','contextmenu'])document.addEventListener(event,cursorAction,true);

let captureSeq=0,captureTimer=0,captureHint=-100;
let lastMouse=null,edgeX=0,edgeY=0,edgeAge=0,blockEscape=-1;
let viewChanged=false,touchPinned=false;
// The browser is authoritative. A rejected request and a lost change event
// used to leave an armed camera following the unlocked pointer. Keep the
// explicit compatibility choice for browsers without lock support.
let unlockedChoice=false;
// A phone, event lobby, transit gate or controller can temporarily own
// input. Remember an explicit compatibility choice only on this run's
// guard, never as a global preference or an automatic lock denial.
function restoreCompatibleLook(){
 if(!guard?.compatibleLook||guard.awaitStart||guard.lockRetry||gate||paused||
    director||hudPause||padActive||touchUI||!mouseMode||document.pointerLockElement===canvas)return false;
 ++captureSeq;clearTimeout(captureTimer);
 locked=requesting=freeCursor=false;
 unlockedChoice=denied=armed=true;resetMouseDelta();syncLook();return true
}
function mouseStreet(){
 return mouseMode&&!touchUI&&!padActive&&!touchPinned&&!pressing&&stickID===null&&
   guard&&!guard.awaitStart&&!guard.ended&&!paused&&!hudPause&&!gate&&!director&&!viewer&&
   !document.hidden&&!Online.writingChat&&
   !(Online.arena&&ArenaFlight.choosing)&&!window.parkViewport?.blocked
}
function mouseDetached(){
 return !unlockedChoice&&document.pointerLockElement!==canvas&&mouseStreet()
}
function reconcileCapture(){
 if(!mouseStreet())return;
 if(document.pointerLockElement===canvas){
   if(!locked&&armed&&!freeCursor){guard.lockRetry=false;locked=true;requesting=denied=false;clearTimeout(captureTimer);resetMouseDelta();syncLook()}
   return
 }
 if(requesting||unlockedChoice||cursorPanel)return;
 if(!$('sheet').hidden||document.activeElement?.matches?.('input,textarea,select,[contenteditable=true]'))return;
 if(guard?.compatibleLook&&(usingHud||freeCursor||restoreCompatibleLook()))return;
 locked=false;usingHud=false;
 pauseOnHud()
}
function resetMouseDelta(){lastMouse=null;edgeX=edgeY=edgeAge=0}
// Holding a sight still controls zoom, spread and stance. The short
// mobile aid is visual only and follows an accepted shot, never a hit.
let touchSightUntil=0,leftSight=null;
function touchSight(){
 return touchUI&&!mouseMode&&!padActive&&!$('mobileTip').hidden
}
function afterShot(){
 if(touchSight()&&!gate&&!paused&&!raceDriving()){
    touchSightUntil=performance.now()+3000;syncSight()
 }
}
function syncSight(){
 leftSight?.sync();
 if(touchSightUntil&&(!touchSight()||performance.now()>=touchSightUntil))touchSightUntil=0;
 const hidden=(!aiming&&!touchSightUntil)||paused||!!gate||freeCursor||!!director||raceDriving();
 const cross=$('cross');
 if(cross.hidden!==hidden)cross.hidden=hidden;
 const opacity=hidden?'0':'1';
 if(cross.style.opacity!==opacity)cross.style.opacity=opacity
}
function setAim(on){
 aiming=!!on&&!paused&&!gate&&!freeCursor&&!director&&!raceDriving();
 syncSight()
}
function clearButtons(){handFire=false;leftSight?.reset();touchSightUntil=0;setAim(false);placeLatch=false}
// Includes timed runs and borrowed circuit cars. A driver waiting in the
// street still has normal controls until the server places the grid.
function raceDriving(){return !!(race||vehicle?.circuitTest||vehicle?.onlineRace)}
function syncLook(){
 const menu=freeCursor||paused||!!director;
 canvas.classList.toggle('looking',!menu);
 const held=document.pointerLockElement===canvas;
 $('hud').classList.toggle('playing',!menu&&mouseMode&&held&&!touchUI);
 const guide=$('releaseGuide'),control=held?'true':unlockedChoice?'compatible':'false';
 if(padActive){
   if(guide.dataset.captured!=='gamepad'){
     guide.dataset.captured='gamepad';$('escapeText').textContent='手柄　Menu 暂停　View 地图';
     guide.innerHTML='<kbd>Menu</kbd> 暂停　<kbd>View</kbd> 地图'
   }
 }else if(guide.dataset.captured!==control){
   guide.dataset.captured=control;
   const hint=unlockedChoice?'兼容控制 · 移动鼠标环顾':'点击画面锁定鼠标';
   $('escapeText').textContent=held?'Esc 释放鼠标　H 菜单':hint;
   guide.innerHTML=held?'<kbd>Esc</kbd> / <kbd>L</kbd> 释放鼠标':hint
 }
 $('hud').classList.toggle('aimReady',!menu&&mouseMode&&!held&&!touchUI);
 syncSight();
 const label=$('releaseNote');
 label.hidden=!freeCursor||paused||!!director||!mouseMode||cursorPanel||usingHud;
 if(!label.hidden&&label.dataset.stopped!==String(hudPause)){
   label.dataset.stopped=String(hudPause);
   label.innerHTML=hudPause?'<b>已暂停</b> 点击场景继续':'<b>鼠标已释放</b> 点击界面操作 · Esc 或点击场景继续'
 }
}
function leaveLook(showCursor=true){
 ++captureSeq;clearTimeout(captureTimer);requesting=unlockedChoice=false;
 freeCursor=showCursor;armed=false;resetMouseDelta();clearButtons();fireKey=false;
 if(document.pointerLockElement===canvas)document.exitPointerLock?.();
 syncLook();
}
function pauseOnHud(pointer=true){
 if(gate||paused||director)return;
 if(pointer&&!document.hidden&&guard&&!guard.awaitStart&&!guard.ended&&!touchUI&&!padActive){
   hudPause=false;cancelInput();leaveLook();showCursorPanel();syncUI();return
 }
 if(race?.cup)return GrandPrix.menu();
 if(guard){hudPause=false;openMenu();return}
 hudPause=true;cancelInput();leaveLook();syncUI();updateSound()
}
function lockDenied(seq=captureSeq){
 if(seq!==captureSeq||!requesting||document.pointerLockElement===canvas)return;
 clearTimeout(captureTimer);requesting=false;denied=true;
 if(guard?.awaitStart&&!gate){
   hudPause=false;guard.lockRetry=true;openMenu();return
 }
 if(armed&&!freeCursor&&!paused&&!director){
   if(mouseDetached()){guard.lockRetry=true;reconcileCapture();return}
   syncLook();
   if(performance.now()-captureHint>4800||captureHint<0){
      captureHint=performance.now();
      toast('鼠标还没锁定。再点一次画面，或按 L 释放鼠标。',3.4)
   }
 }
}
function playMouse(force=false){
 if(usingHud&&guard&&!guard.awaitStart&&!padActive&&!touchUI){
   if(!gate&&!paused)leaveLook();
   return
 }
 if(padActive){Controller.resume();return}
 if(paused||director||hudPause&&!force)return;
 if(hudPause){hudPause=false;prev=performance.now();cancelInput();updateSound()}
 useMouseLayout();
 if(restoreCompatibleLook())return;
 freeCursor=unlockedChoice=false;armed=true;
 resetMouseDelta();syncLook();
 if(document.pointerLockElement===canvas||requesting)return;
 // Closing a startup panel must never consume or permanently block the first click.
 if(!force&&navigator.userActivation&&!navigator.userActivation.isActive)return;
 const seq=++captureSeq;
 requesting=true;denied=false;
 if(guard?.awaitStart){hudPause=true;updateSound()}
 clearTimeout(captureTimer);
 captureTimer=setTimeout(()=>lockDenied(seq),1800);
 try{
   if(!canvas.requestPointerLock)return lockDenied(seq);
   const p=canvas.requestPointerLock();
   p?.catch?.(()=>lockDenied(seq))
 }catch{lockDenied(seq)}
}
function lockView(){
 if(usingHud)return;
 hideCursorPanel();
 if(guard?.compatibleLook){guard.compatibleLook=false;playMouse(true);return}
 if(freeCursor)playMouse(true);else leaveLook();
}
document.addEventListener('pointerlockchange',()=>{
 const had=locked;
 locked=document.pointerLockElement===canvas;
 clearTimeout(captureTimer);requesting=false;resetMouseDelta();
 if(locked){
  denied=unlockedChoice=false;
  if(freeCursor||!armed||paused||director){document.exitPointerLock?.();return}
  if(guard)guard.lockRetry=guard.compatibleLook=false;
  if(guard?.awaitStart){
   guard.awaitStart=guard.lockRetry=false;hudPause=false;prev=performance.now();updateSound()
  }
  // The button that initiated capture may still be down.
  syncLook();
 }else if(had){
  blockEscape=performance.now()+180;
  if(!padActive&&armed&&!paused&&!director)pauseOnHud();
  else{clearButtons();syncLook()}
 }
});
document.addEventListener('pointerlockerror',()=>lockDenied(captureSeq));
