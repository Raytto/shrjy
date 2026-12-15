// ─── touch.js ───
let touchUI=isTouch,sensitivity=1,pressing=null,handFire=false,locked=false,fireKey=false,stickID=null;
soundOn=true;
function quickKey(k){
 switch(k){
  case 'Escape':case 'KeyH':case 'KeyP':panel(paused?null:'help');break;
  case 'Digit1':case 'Digit2':case 'Digit3':case 'Digit4':choose(+k.slice(-1)-1);break;
  case 'KeyE':board();break;
  case 'KeyG':greet();break;
  case 'KeyF':bop();break;
  case 'Space':jump();break;
  case 'KeyZ':toggleFlight();break;
  case 'KeyX':cycleCamera();break;
  case 'KeyT':travel('dam');break;
  case 'KeyB':travel('town');break;
  case 'KeyN':travel('tower');break;
  case 'KeyV':demoStart();break;
  case 'KeyQ':timeMode();break;
  case 'KeyR':if(rescuePrompt())VehicleAssist.recover();else restart();break;
  case 'KeyJ':startRace();break;
  case 'KeyO':audioToggle();break;
  case 'KeyL':lockView();break;
  case 'KeyI':mutedUI=!mutedUI;syncUI();break;
  case 'KeyK':if(!freeCursor){fireKey=true;useCenter()}break;
 }
}
// The legacy renderer numbers street and vehicle cameras in opposite order.
// Keep a single player preference across entering, exiting and recovery.
let followBack=false;
function restorePerspective(c=vehicle){
 modeCam=c?Number(!followBack):Number(followBack);
 reflectDirty=true
}
function cycleCamera(){
 followBack=!followBack;restorePerspective();
 if(guard)syncGuard();
 toast(followBack?(vehicle?'已切换到跟车视角':'已切换到第三人称'):'已切换到第一人称',1.45)
}
function timeMode(){slow=!slow;sfx('click');$('slow').classList.toggle('active',slow);toast(slow?'慢动作 ×0.26':'正常速度')}
function toggleFlight(){
 if(playing(guard)&&!guard.rushMode){toast('挑战中按 G 调度飞行载具');return}

 if(vehicle)return toast('下车后可以飞行');
 player.fly=!player.fly;player.vy=0;
 if(player.fly)player.y+=.61;
 flightNotice();
}
function audioToggle(){
 soundOn=!soundOn;bootSound();
 $('audio').innerHTML='<svg><use href="#i-'+(soundOn?'audio':'mute')+'"/></svg>';
 updateSound();sfx('click')
}
// A user gesture starts desktop play and requests pointer lock.
// UI navigation is deliberately separate; no cursor coordinates enter desktop actions.
function flightNotice(){
 toast(!player.fly?'已退出飞行':touchUI?'按住 ↑ 上升，按住「降」下降':'飞行中 · 空格上升，C 下降')
}
let freeCursor=false,mouseMode=!isTouch,armed=false,requesting=false,denied=false;
let hudPause=false;
let captureSeq=0,captureTimer=0,captureHint=-100;
let lastMouse=null,edgeX=0,edgeY=0,edgeAge=0,blockEscape=-1;
let viewChanged=false,touchPinned=false;
function resetMouseDelta(){lastMouse=null;edgeX=edgeY=edgeAge=0}
function clearButtons(){handFire=false;aiming=false;placeLatch=false}
function syncLook(){
 const menu=freeCursor||paused||!!director;
 canvas.classList.toggle('looking',!menu);
 const held=document.pointerLockElement===canvas;
 $('hud').classList.toggle('playing',!menu&&mouseMode&&held&&!touchUI);
 const guide=$('releaseGuide');
 if(guide.dataset.captured!==String(held)){
   guide.dataset.captured=String(held);
   $('escapeText').textContent=held?'Esc 暂停　L 释放鼠标':'点击画面锁定鼠标';
   guide.innerHTML=held?'<kbd>Esc</kbd> / <kbd>L</kbd> 释放鼠标':'点击画面锁定鼠标'
 }
 $('hud').classList.toggle('aimReady',!menu&&mouseMode&&!held&&!touchUI);
 $('cross').hidden=menu||(!guard&&!mouseMode&&!!vehicle);
 const label=$('releaseNote');
 label.hidden=!freeCursor||paused||!!director||!mouseMode;
 if(!label.hidden&&label.dataset.stopped!==String(hudPause)){
   label.dataset.stopped=String(hudPause);
   label.innerHTML=hudPause?'<b>已暂停</b> 点击场景继续':'<b>鼠标已释放</b> 点击场景继续'
 }
}
function leaveLook(showCursor=true){
 ++captureSeq;clearTimeout(captureTimer);requesting=false;
 freeCursor=showCursor;armed=false;resetMouseDelta();clearButtons();fireKey=false;
 if(document.pointerLockElement===canvas)document.exitPointerLock?.();
 syncLook();
}
function pauseOnHud(){
 if(gate||paused||director)return;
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
   syncLook();
   if(performance.now()-captureHint>4800||captureHint<0){
      captureHint=performance.now();
      toast('鼠标还没锁定。再点一次画面，或按 L 释放鼠标。',3.4)
   }
 }
}
function playMouse(force=false){
 if(paused||director||hudPause&&!force)return;
 if(hudPause){hudPause=false;prev=performance.now();cancelInput();updateSound()}
 useMouseLayout();freeCursor=false;armed=true;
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
 if(freeCursor)playMouse(true);else leaveLook();
}
document.addEventListener('pointerlockchange',()=>{
 const had=locked;
 locked=document.pointerLockElement===canvas;
 clearTimeout(captureTimer);requesting=false;resetMouseDelta();
 if(locked){
  denied=false;
  if(freeCursor||!armed||paused||director){document.exitPointerLock?.();return}
  if(guard?.awaitStart){
   guard.awaitStart=guard.lockRetry=false;hudPause=false;prev=performance.now();updateSound()
  }
  // The button that initiated capture may still be down.
  syncLook();
 }else if(had){
  blockEscape=performance.now()+180;
  if(armed&&!paused&&!director)pauseOnHud();
  else{clearButtons();syncLook()}
 }
});
document.addEventListener('pointerlockerror',()=>lockDenied(captureSeq));
function cancelInput(){
 pressing=null;clearButtons();fireKey=false;pressed.clear();pad.x=pad.y=0;stickID=null;$('stick').classList.remove('sprinting');$('stick').firstElementChild.style.transform='';
 resetMouseDelta();
}
function suspendInput(){
 Angling.release();
 cancelInput();
 if(mouseMode&&armed&&!paused&&!director)pauseOnHud();
}
addEventListener('blur',suspendInput);
addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 const k=e.code;
 if(guard?.awaitStart&&!gate){if(k==='Escape')pauseOnHud();return}
 if(hudPause&&!gate&&!['Escape','KeyL','KeyH','KeyP','KeyM','KeyI','KeyX','KeyG','KeyJ','KeyO','Tab'].includes(k)&&!/^Digit/.test(k))return;
 if(exploreKeys(e,k)||modeKey(e,k))return;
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
addEventListener('keyup',e=>{Angling.up(e.code);pressed.delete(e.code);if(e.code==='KeyK')fireKey=placeLatch=false});
function pan(dx,dy,swipe=false){
 if(paused||director||(!dx&&!dy))return;
 const k=(swipe?.00465:.0028)*sensitivity*(aiming?.61:1);
 const x=dx*k,y=dy*k;
 player.a+=x;player.p=clamp(player.p-y,-1.48,1.432);
 if(vehicle){driveCam+=x;player.p=clamp(player.p,-1.25,.64);lookFree=1.48}
 reflectDirty=viewChanged=true;
}
function useMouseLayout(){
 if(mouseMode)return;
 mouseMode=true;if(!touchPinned)touchUI=false;
 syncUI();
}
function fromTouch(e){return e.sourceCapabilities?.firesTouchEvents===true}
canvas.addEventListener('mouseenter',e=>{
 if(!locked&&!fromTouch(e)&&!director&&!paused&&!freeCursor){
   resetMouseDelta();lastMouse={x:e.clientX,y:e.clientY}
 }
});
canvas.addEventListener('mouseleave',()=>{
 if(document.pointerLockElement!==canvas&&!locked&&!requesting){resetMouseDelta();if(mouseMode)clearButtons()}
});
document.addEventListener('mousemove',e=>{
 if(paused||director||freeCursor||guard?.awaitStart||fromTouch(e)||pressing||stickID!==null)return;
 if(document.pointerLockElement===canvas){
   pan(e.movementX,e.movementY);
   return;
 }
 // The browser may change coordinate spaces before pointerlockchange is dispatched.
 if(locked)return;
 if(e.target!==canvas||document.hidden||!armed&&guard&&guard.shots===0&&guard.time<1.35)return;
 useMouseLayout();
 const old=lastMouse;
 lastMouse={x:e.clientX,y:e.clientY};
 if(!old)return;
 const dx=e.clientX-old.x,dy=e.clientY-old.y;
 pan(dx,dy);
 // Only engage after an actual outward movement, when the host denies lock.
 if(!armed||!denied)return;
 const hx=e.clientX<=4?-1:e.clientX>=W-5?1:0;
 const hy=e.clientY<=4?-1:e.clientY>=H-5?1:0;
 edgeX=hx&&dx*hx>0?hx:(!dx&&hx===edgeX?edgeX:0);
 edgeY=hy&&dy*hy>0?hy:(!dy&&hy===edgeY?edgeY:0);
 if(!edgeX&&!edgeY)edgeAge=0;
});
function edgeTurn(t){
 if(!armed||!denied||locked||paused||director||freeCursor||!mouseMode||(!edgeX&&!edgeY))return;
 edgeAge+=t;
 const w=t*clamp((edgeAge-.075)*5);
 pan(w*edgeX*768,w*edgeY*443);
}
addEventListener('resize',resetMouseDelta);
function useCenter(remove=false){
 if(freeCursor||paused||director||cool>0)return;
 // An input burst may turn and click between two rendered frames.
 if(viewChanged)viewCamera(0);
 useAt(W*.5,H*.5,remove);
}
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('mousedown',e=>{
 if(fromTouch(e)||(e.button!==0&&e.button!==2))return;
 e.preventDefault();
 if(director){endDemo();return}
 if(paused||pressing||guard?.awaitStart)return;
 canvas.focus({preventScroll:true});
 const resume=freeCursor;
 // A trusted mouse press can retry a previous denial or a lost lock.
 if(resume||!armed||document.pointerLockElement!==canvas){
  playMouse(true);
  if(!locked)lastMouse={x:e.clientX,y:e.clientY};
  if(resume){bootSound();return}
 }
 bootSound();
 if(e.button===2){
   if(tool===2&&!vehicle)useCenter(true);
   else if(vehicle&&!guard&&!vehicle.rig)greet();
   else aiming=true;
 }else{handFire=true;useCenter()}
});
addEventListener('mouseup',e=>{
 if(fromTouch(e))return;
 if(e.button===0)handFire=placeLatch=false;
 if(e.button===2)aiming=false;
});
// Touch retains direct tapping, independent of the desktop camera.
canvas.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse')return;
 e.preventDefault();bootSound();
 if(director){endDemo();return}if(paused||pressing!==null)return;
 if(mouseMode||!touchUI){mouseMode=false;touchUI=true;leaveLook(false);syncUI()}
 canvas.focus({preventScroll:true});
 try{canvas.setPointerCapture(e.pointerId)}catch{}
 pressing={id:e.pointerId,x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,at:now,drag:false,continuous:false,right:e.button===2};
});
canvas.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse')return;
 const a=pressing;if(!a||a.id!==e.pointerId)return;
 if(!a.drag&&hypot(e.clientX-a.sx,e.clientY-a.sy)>8&&!a.continuous)a.drag=true;
 if(a.drag)pan(e.clientX-a.x,e.clientY-a.y,true);a.x=e.clientX;a.y=e.clientY;
});
function release(e){
 if(e.pointerType==='mouse')return;
 const a=pressing;if(!a||a.id!==e.pointerId)return;
 if(!a.drag&&!a.continuous&&!paused&&!director&&e.type==='pointerup'){
  if(a.right&&tool!==2){if(vehicle)greet();else bop()}
  else useAt(a.x,a.y,a.right);
 }
 pressing=null;placeLatch=false;
}
canvas.addEventListener('pointerup',release);
canvas.addEventListener('pointercancel',release);

canvas.addEventListener('wheel',e=>{
 e.preventDefault();if(paused||vehicle||director)return;
 if(guard)wheelPick(e.deltaY>0?1:-1);else choose((tool+(e.deltaY>0?1:3))%4)
},{passive:false});
function tickInput(t){
 edgeTurn(t);
 const dx=(isDown('ArrowRight')?1:0)-(isDown('ArrowLeft')?1:0),dy=(isDown('ArrowDown')?1:0)-(isDown('ArrowUp')?1:0);
 if(dx||dy)pan(dx*t*465,dy*t*344);
 const a=pressing;
 if(a&&!a.drag&&!a.right&&now-a.at>.315&&!vehicle){a.continuous=true;if(!cool)useAt(a.x,a.y)}
 if((handFire||fireKey)&&!cool)useCenter();
 if(!guard&&isDown('KeyF')&&!vehicle&&punchTime<=0)bop();
}
const stick=$('stick');
function stickAim(e){
 if(stickID!==e.pointerId)return;
 const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width*.5,y=e.clientY-b.top-b.height*.5,l=max(hypot(x,y),b.width*.384);
 pad.x=x/l;pad.y=y/l;
 const rush=y<-b.width*.614&&pad.y<-.592;
 if(rush)pressed.add('turbo');else pressed.delete('turbo');stick.classList.toggle('sprinting',rush);
 stick.firstElementChild.style.transform='translate('+round(pad.x*b.width*.29)+'px,'+round(pad.y*b.width*.29)+'px)';
}
stick.onpointerdown=e=>{bootSound();e.preventDefault();stickID=e.pointerId;try{stick.setPointerCapture(e.pointerId)}catch{}stickAim(e)};
stick.onpointermove=stickAim;
stick.onpointerup=stick.onpointercancel=e=>{if(stickID===e.pointerId){stickID=null;pad.x=pad.y=0;pressed.delete('turbo');stick.classList.remove('sprinting');stick.firstElementChild.style.transform=''}};
function hold(id,down,up){
 const b=$(id);
 b.onpointerdown=e=>{e.preventDefault();bootSound();try{b.setPointerCapture(e.pointerId)}catch{}down()};
 b.onpointerup=b.onpointercancel=up;
}
hold('fireTouch',()=>{if(vehicle&&!guard){pressed.add('gas');pressed.add('turbo')}else{handFire=true;useAt(W/2,H/2)}},()=>{handFire=false;pressed.delete('gas');if(!stick.classList.contains('sprinting'))pressed.delete('turbo')});
hold('leap',()=>{pressed.add('Space');jump()},()=>pressed.delete('Space'));
hold('descend',()=>pressed.add('KeyC'),()=>pressed.delete('KeyC'));
function bind(id,fn){$(id).onclick=e=>{e.preventDefault();bootSound();fn();$(id).blur();syncUI()}}
for(let id of ['mobBoard','interact'])bind(id,()=>guard?rideKey():board());
for(let id of ['talk','mobTalk'])bind(id,()=>guard?streetKey(true):greet());
for(let id of ['town','dam','tower'])bind(id,()=>travel(id));
bind('slow',timeMode);bind('reset',restart);bind('demo',demoStart);bind('takeover',endDemo);bind('menu',()=>guard?openMenu():panel('help'));bind('mission',()=>panel('tasks'));bind('audio',audioToggle);
bind('resume',()=>panel());bind('close',()=>panel());
bind('rebuild',()=>{panel();restart()});
bind('race',()=>{panel();startRace()});
bind('quality',()=>{menuBudget();panel('options')});
bind('perspective',()=>{cycleCamera();panel('options')});
bind('toggleAudio',()=>{audioToggle();panel('options')});
bind('toggleSlow',()=>{timeMode();panel('options')});
bind('toggleFly',()=>{if(vehicle){panel();toast('下车后可切换飞行')}else{toggleFlight();panel('options')}});
bind('toggleTouch',()=>{touchPinned=touchUI=!touchUI;mouseMode=!touchUI;syncUI();panel('options')});
$('sense').oninput=e=>sensitivity=+e.target.value;
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>{bootSound();choose(+b.dataset.tool);b.blur()});
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>panel(b.dataset.view));
let resumeLock=false;
function panel(view=null){
 paused=!!view;$('panel').hidden=!paused;cancelInput();updateSound();
 if(!paused){
  canvas.focus({preventScroll:true});freeCursor=false;syncLook();
  if(resumeLock&&mouseMode&&!touchUI)playMouse();
  resumeLock=false;return
 }
 if(armed&&mouseMode)resumeLock=true;
 leaveLook(false);
 for(const b of document.querySelectorAll('[data-view]')){b.classList.toggle('sel',b.dataset.view===view);$(b.dataset.view).hidden=b.dataset.view!==view}
 const info=touchUI?[
 ['移动 / 转向','摇杆向上推到底加速，拖动画面转向'],['释放能力','点目标，或按右侧准星键'],['乘车 / 下车','靠近车辆按右侧上车键'],['驾驶','摇杆控制方向和前后，冲刺键加速'],['跳跃 / 飞行','轻点向上键，双击切换飞行'],['互动','招呼行人、邀请同行或按喇叭'],['修复大坝','选择木方块，点缺口补坝']
 ]:[
 ['城市地图','M 或 Tab  ·  选择要去的地标'],['移动 / 冲刺','W A S D  ·  按住 Shift'],['转动镜头','点画面锁定鼠标，移动可连续转向'],['暂停 / 释放鼠标','Esc 暂停，L 释放  ·  点击场景恢复瞄准'],['瞄准与使用','左键或 K 朝准星使用  ·  右键聚焦'],['跳跃 / 飞行','空格跳跃，双击或按 Z 飞行，C 下降'],['切换能力','1 – 4 或滚轮  ·  搭建点缺口能修坝'],['拳击 / 拆除方块','F 出拳  ·  搭建时右键拆除'],['抢车 / 上下车','靠近按 E  ·  在车内按 X 切视角'],['交朋友 / 接送','G 邀请同行，车上按 G 接人或鸣笛'],['驾驶 / 手刹','W 加速，S 倒车，空格手刹，Shift 冲刺'],['环城挑战 / 实机演示','J 挑战  ·  V 演示  ·  按任意移动键接手'],['D 区 / 大坝 / 希顿','B  ·  T  ·  N'],['地图 / 载具调度','M 打开地图  ·  Y 调度载具'],['慢动作 / 视角 / 隐藏界面','Q  ·  X  ·  I'],['暂停 / 声音 / 重建','H  ·  O  ·  R']
 ];
 $('keys').innerHTML=info.map(([a,b])=>'<div class="keyRow"><span>'+a+'</span><span>'+b+'</span></div>').join('');
 $('quests').innerHTML=tasks.map(([a,b,f],i)=>'<div class="quest '+(f()?'done':'')+'"><span><i>0'+(i+1)+'</i>'+a+'</span><b>'+(f()?'已完成':'待挑战')+'</b></div>').join('');
 $('race').innerHTML='<svg><use href="#i-car"/></svg>'+(race?'结束环城挑战':bestTime?'重跑环城挑战 · 最快 '+bestTime.toFixed(1)+' 秒':'开始环城挑战');
 $('quality').textContent=budgetTitle();$('perspective').textContent=(vehicle?['跟车','车内']:['第一人称','第三人称'])[modeCam];
 for(const [k,v] of [['toggleAudio',soundOn],['toggleSlow',slow],['toggleFly',player.fly],['toggleTouch',touchUI]])$(k).textContent=v?'已开启':'已关闭';
}

