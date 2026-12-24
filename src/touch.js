// ─── touch.js ───
let touchUI=isTouch||window.parkMobileDevice,sensitivity=1,pressing=null,handFire=false,locked=false,fireKey=false,stickID=null;
soundOn=true;
// Plane actions are dispatched once through the shared online capture path.
// Normal jump physics are available in the rooftop waiting area and on foot.
function inputJump(){
 if(Online.arena){
   if(ArenaFlight.airborne){Online.padKey('Space');return}
   if(!Online.active||!Online.me?.hp||gate||paused)return;
 }
 jump()
}
function quickKey(k){
 switch(k){
  case 'Escape':case 'KeyH':case 'KeyP':panel(paused?null:'help');break;
  case 'Digit1':case 'Digit2':case 'Digit3':case 'Digit4':choose(+k.slice(-1)-1);break;
  case 'KeyE':board();break;
  case 'KeyG':greet();break;
  case 'KeyF':bop();break;
  case 'Space':inputJump();break;
  case 'KeyZ':toggleFlight();break;
  case 'KeyX':cycleCamera();break;
  case 'KeyT':movePoint(1);break;
  case 'KeyB':travel('town');break;
  case 'KeyN':travel('tower');break;
  case 'KeyV':demoStart();break;
  case 'KeyQ':timeMode();break;
  case 'KeyR':if(rescuePrompt())VehicleAssist.recover();else restart();break;
  case 'KeyJ':startRace();break;
  case 'KeyO':audioToggle();break;
  case 'KeyL':lockView();break;
  case 'KeyI':mutedUI=!mutedUI;syncUI();break;
  case 'KeyK':if(raceDriving())break;if(shootout)chargeBall('KeyK');else if(!freeCursor){fireKey=true;useCenter()}break;
 }
}
// The legacy renderer numbers street and vehicle cameras in opposite order.
// Keep a single player preference across entering, exiting and recovery.
let followBack=false;
function restorePerspective(c=vehicle){
 modeCam=c?Number(!followBack):Number(followBack);
 if(!c&&typeof BodyFacing!=='undefined'&&player)BodyFacing.reset(player);
 reflectDirty=true
}
function cycleCamera(){
 followBack=!followBack;restorePerspective();
 if(guard)syncGuard();
}
function timeMode(){if(Online.active)return;slow=!slow;sfx('click');$('slow').classList.toggle('active',slow);toast(slow?'慢动作 ×0.26':'正常速度')}
function toggleFlight(){
 if(Online.active||Online.arena)return;
 if(player.stool)standUp(true);
 if(playing(guard)&&!guard.rushMode){toast('挑战中按 G 调度飞行载具');return}

 if(vehicle)return toast('下车后可以飞行');
 if(player.swim&&canFreeFly()){leaveWaterByAir(player);return}
 player.fly=!player.fly;player.waterLift=null;player.vy=0;
 lastJump=-10;
 if(player.fly){player.y=flyCeiling(player,player.y,player.y+.61);player.ground=false;grace=0}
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
/* @include input/match-exit.js */
/* @include input/pointer-lock.js */
/* @include input/keyboard.js */
/* @include input/mouse-camera.js */
/* @include input/ball-touch.js */
/* @include input/touch-camera.js */

canvas.addEventListener('wheel',e=>{
 e.preventDefault();if(paused||vehicle||director)return;
 if(guard)wheelPick(e.deltaY>0?1:-1);else choose((tool+(e.deltaY>0?1:3))%4)
},{passive:false});
function tickInput(t){
 edgeTurn(t);
 const dx=(isDown('ArrowRight')?1:0)-(isDown('ArrowLeft')?1:0),dy=(isDown('ArrowDown')?1:0)-(isDown('ArrowUp')?1:0);
 if(!vehicle&&(dx||dy))pan(dx*t*465,dy*t*344);
 if(raceDriving()){clearButtons();fireKey=false;return}
 const a=pressing;
 if(a&&!a.drag&&!a.right&&now-a.at>.315&&!vehicle){a.continuous=true;if(!cool)useAt(a.x,a.y)}
 if((handFire||fireKey)&&!cool)useCenter();
 if(!guard&&isDown('KeyF')&&!vehicle&&punchTime<=0)bop();
}
/* @include input/road-touch.js */
/* @include input/thumb-sight.js */
/* @include input/mobile-controls.js */
let resumeLock=false;
function panel(view=null){
 paused=!!view;$('panel').hidden=!paused;cancelInput();updateSound();
 if(!paused){
  canvas.focus({preventScroll:true});freeCursor=usingHud;syncLook();
  if(resumeLock&&mouseMode&&!touchUI)playMouse();
  resumeLock=false;return
 }
 if(armed&&mouseMode)resumeLock=true;
 leaveLook(false);
 for(const b of document.querySelectorAll('[data-view]')){b.classList.toggle('sel',b.dataset.view===view);$(b.dataset.view).hidden=b.dataset.view!==view}
 const info=touchUI?[
 ['移动 / 转向','摇杆向上推到底加速，拖动画面转向'],['释放能力','点目标，或按右侧准星键'],['乘车 / 下车','靠近车辆按右侧上车键'],['驾驶','左右滑动方向盘，右侧踩油门，按住刹车可倒车'],['跳跃 / 飞行','轻点向上键，双击切换飞行'],['互动','招呼行人、邀请同行或按喇叭'],['搭建设施','选木方块，点地面放置']
 ]:[
 ['城市地图','M 或 Tab  ·  点图标或空地传送'],['移动 / 走跑','W A S D 快跑  ·  按住 Shift 慢走'],['转动镜头','点画面锁定鼠标，移动可连续转向'],['暂停 / 释放鼠标','Esc 暂停，L 释放  ·  点击场景恢复瞄准'],['瞄准与使用','左键或 K 朝准星使用  ·  右键聚焦'],['跳跃 / 飞行','空格跳跃，双击或按 Z 飞行，C 下降'],['切换能力','1 – 4 或滚轮  ·  选方块后点击地面搭建'],['拳击 / 拆除方块','F 出拳  ·  搭建时右键拆除'],['抢车 / 上下车','靠近按 E  ·  在车内按 X 切视角'],['交朋友 / 接送','G 邀请同行，车上按 G 接人或鸣笛'],['驾驶 / 手刹','W / ↑ 加速，S 刹车或倒车，空格手刹'],['环城挑战 / 实机演示','J 挑战  ·  V 演示  ·  按任意移动键接手'],['D 区 / 龙泉山 / 希顿','B  ·  T  ·  N'],['地图 / 载具调度','M 打开地图  ·  Y 调度载具'],['慢动作 / 视角 / 隐藏界面','Q  ·  X  ·  I'],['暂停 / 声音 / 重建','H  ·  O  ·  R']
 ];
 $('toggleFly').parentElement.hidden=Online.active||Online.arena;
 if(Online.active||Online.arena){
   const row=info.find(([label])=>label==='跳跃 / 飞行');
   if(row)row.splice(0,2,'跳跃',touchUI?'轻点向上键':'空格')
 }
 $('keys').innerHTML=info.map(([a,b])=>'<div class="keyRow"><span>'+a+'</span><span>'+b+'</span></div>').join('');
 $('quests').innerHTML=tasks.map(([a,b,f],i)=>'<div class="quest '+(f()?'done':'')+'"><span><i>0'+(i+1)+'</i>'+a+'</span><b>'+(f()?'已完成':'待挑战')+'</b></div>').join('');
 $('race').innerHTML='<svg><use href="#i-car"/></svg>'+(race?'结束环城挑战':bestTime?'重跑环城挑战 · 最快 '+bestTime.toFixed(1)+' 秒':'开始环城挑战');
 $('quality').textContent=budgetTitle();$('perspective').textContent=(vehicle?.rig&&vehicle.support===1?['跟船','船上']:vehicle?['跟车','车内']:['第一人称','第三人称'])[modeCam];
 for(const [k,v] of [['toggleAudio',soundOn],['toggleSlow',slow],['toggleFly',player.fly],['toggleTouch',touchUI]])$(k).textContent=v?'已开启':'已关闭';
}

