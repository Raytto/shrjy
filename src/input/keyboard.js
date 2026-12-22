function cancelInput(){
 if(typeof SkateHud!=='undefined')SkateHud.reset();
 if(typeof BallTouch!=='undefined')BallTouch.cancel();
 if(typeof SceneKeys!=='undefined')SceneKeys.cancel();
 if(gate==='workshop')MotorNet.workshop.throttle(false);
 if(typeof StreetPlay!=='undefined')StreetPlay.cancel();
 if(typeof Saturday!=='undefined')Saturday.cancel();
 Leisure.release();
 Controller.clear();
 cancelCourtCharge();
 pressing=null;clearButtons();fireKey=false;pressed.clear();RoadTouch.reset();
 resetMouseDelta();
}
function suspendInput(){
 Angling.release();
 cancelInput();
 if(mouseMode&&armed&&!paused&&!director)pauseOnHud(true,false);
}
addEventListener('blur',suspendInput);
addEventListener('keyup',e=>{
 if(typeof SceneKeys!=='undefined'&&SceneKeys.up(e))return;
 if(e.code==='KeyW'&&gate==='workshop')MotorNet.workshop.throttle(false);
 if(e.code==='Space'&&typeof StreetPlay!=='undefined')StreetPlay.up('e','space');
 if(typeof StreetPlay!=='undefined'&&(e.code==='KeyE'||e.code==='KeyF'))StreetPlay.up(e.code==='KeyE'?'e':'f')
});
addEventListener('keydown',e=>{
 if(typeof repeatUnlockEscape==='function'&&repeatUnlockEscape(e)){e.preventDefault();return}
 if(gate==='auth'||gate==='phone'||gate==='arenaKit')return;
 if(gate==='workshop'){
   if(e.code==='KeyW'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.isComposing){
     e.preventDefault();if(!e.repeat)MotorNet.workshop.throttle(true)
   }
   if(!e.repeat&&(e.code==='Escape'||e.code==='KeyH')){e.preventDefault();MotorNet.workshop.leave()}
   return
 }
 if((cursorPanel||locked||requesting||denied)&&mouseDetached()&&/^(Key[WASDEFJKQZRCXVYBNTG]|Shift(Left|Right)|Space|Arrow.+)$/.test(e.code)){
   e.preventDefault();reconcileCapture();return
 }
 if(e.isComposing||e.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName)&&!gate)return;
 if(e.code==='Escape'&&!gate&&!e.repeat&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&
    typeof matchExit==='function'&&matchExit()){e.preventDefault();return}
 if(typeof RiverSport!=='undefined'&&(e.code!=='KeyF'||typeof SceneKeys==='undefined'||!SceneKeys.enabled())&&RiverSport.key?.(e))return;
 if(typeof SceneKeys!=='undefined'&&SceneKeys.key(e)){e.preventDefault();return}
 if(BottleFlip.key(e))return;
 if(CakeCart.key(e))return;
 if(PebbleGame.key(e))return;
 if(typeof Hotpot!=='undefined'&&Hotpot.key(e))return;
 if(typeof MaltCandy!=='undefined'&&MaltCandy.key(e))return;
 if(CampusCS.key(e))return;
 if(typeof StreetPlay!=='undefined'&&StreetPlay.key(e))return;
 if(Saturday.key(e))return;
 if(CityLife.sugar.key(e))return;
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 const k=e.code;
 if(guard?.awaitStart&&!gate){if(k==='Escape')pauseOnHud();return}
 if(hudPause&&!gate&&!['Escape','KeyL','KeyH','KeyP','KeyM','KeyI','KeyX','KeyG','KeyJ','KeyO','Tab'].includes(k)&&!/^Digit/.test(k))return;
 if(!gate&&!paused&&mouseMode&&freeCursor&&(k==='Escape'||k==='KeyH')){
   e.preventDefault();
   if(!e.repeat&&!(k==='Escape'&&e.isTrusted&&performance.now()<blockEscape)){
     if(cursorPanel){usingHud=false;hideCursorPanel()}
     else if(usingHud){showCursorPanel();return}
     if(!usingHud)playMouse(true)
   }
   return
 }
 if(cursorPanel&&/^(Key[IMGPU]|Digit[0-9]|Tab)$/.test(k)){usingHud=true;hideCursorPanel()}
 if(!gate&&!paused&&k==='KeyK'&&raceDriving()){
   e.preventDefault();if(!e.repeat)RaceProtection.banned();return
 }
 if(!gate&&!paused&&!e.repeat&&!Online.active&&k==='KeyK'&&vehicle&&MotorNet.curb.action()){e.preventDefault();return}
 if(exploreKeys(e,k)||modeKey(e,k))return;
 if(!paused&&k==='Space'&&Leisure.current()&&Leisure.exercise(player.stool.mode)){
   e.preventDefault();if(!e.repeat)Leisure.press('space',true);return
 }
 if(paused&&!['Escape','KeyH','KeyP'].includes(k))return;
 if(paused&&e.target?.tagName==='INPUT'&&k!=='Escape')return;
 if(!/^(Digit[1-4]|Key[WASDQERFTGHYUIOPZXCVBNMLJK]|Arrow.+|Shift.+|Space|Escape)$/.test(k))return;
 e.preventDefault();if(e.repeat)return;
 bootSound();
 if(director){endDemo();if(k==='KeyV'||k==='Escape')return}
 if(k==='Escape'&&!paused&&mouseMode){
   if(e.isTrusted&&performance.now()<blockEscape)return;
   if(hudPause)playMouse(true);else pauseOnHud();
   return;
 }
 pressed.add(k);quickKey(k);
});
addEventListener('keyup',e=>{if(e.code==='Space')Leisure.press('space',false);Angling.up(e.code);releaseBall(e.code);pressed.delete(e.code);if(e.code==='KeyK')fireKey=placeLatch=false});
