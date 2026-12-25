// The first desktop click and Esc share a single menu. All its pages keep
// the simulation paused. Travel uses the atlas's existing arrival checks.
const quickStops=[[0,'软件园 D4'],[11,'皇庭国际'],[15,'环球中心'],[28,'西岭雪山'],[17,'天府一街'],[22,'马蹄莲桥']];
const pauseIcons={
 message:'<path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 3v-3a2 2 0 0 1-1-2V6a2 2 0 0 1 2-2Z"/><path d="M7 9h10m-10 4h6"/>',
 exit:'<path d="M10 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5m0-8h11m-5-5 5 5-5 5"/>',
 travel:'<path d="M3 11 21 3l-8 18-2-8z"/>',
 person:'<circle cx="12" cy="7.5" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2Z"/>',
 gamepad:'<path d="M7 6h10q3 0 4 4l1 6q0 5-4 2l-3-3H9l-3 3q-4 3-4-2l1-6q1-4 4-4Z"/><path d="M6 11h4M8 9v4m7-1h.3m2-2h.3"/>',
 controls:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.1m4 0h.1m4 0h.1m4 0h.1M6 12h.1m4 0h.1m4 0h.1m4 0h.1M8 15h8"/>',
 street:'<path d="M2 21h20M4 21V8l7-4v17m0-10 8-3v13M7.5 11v1m0 3v1m7.5-3v1m0 3v1"/>',
 settings:'<path d="M3 6h5m5 0h8M3 12h11m5 0h2M3 18h3m5 0h10"/><circle cx="10.5" cy="6" r="2.2"/><circle cx="16.5" cy="12" r="2.2"/><circle cx="8.5" cy="18" r="2.2"/>',
 idea:'<path d="M9 17v-1c0-2-4-3-4-7a7 7 0 1 1 14 0c0 4-4 5-4 7v1zm1 4h4m-2-5V9m-2-1 2 2 2-2"/>',
 back:'<path d="m14 6-6 6 6 6"/>'
};
const pauseIcon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(pauseIcons[padActive&&id==='controls'?'gamepad':id]||'<use href="#i-'+id+'"/>')+'</svg>';
const pauseKey=k=>!k||touchUI?'':'<kbd data-kb="'+k+'" aria-hidden="true">'+(padActive?PadHud.key(k):k)+'</kbd>';
const pauseOption=(go,title,k)=>'<button type="button" data-go="'+go+'">'+title+pauseKey(k)+'</button>';
function entryMenu(){
 if(Online.hosted&&guard&&!gate){guard.awaitStart=true;openMenu();return}
 if(!guard||gate||touchUI||!mouseMode||document.pointerLockElement===canvas)return;
 guard.awaitStart=true;
 openMenu()
}
/* @include ui/pause-menu.js */
/* @include ui/settings.js */
function matchControls(){
 const rows=padActive?[
  ['X','跳机 / 提前开伞，落地后跳跃'],['左 / 右摇杆','移动 / 环顾，按下右摇杆切换视角'],
  ['→ / Y','拾取或互动 / 搬走家具或挂饵'],['LB / RB','切换上一件 / 下一件武器'],
  ['LT / RT / B','瞄准 / 攻击 / 换弹'],['↓ / ↑','打开背包 / 丢弃手中物品'],
  ['背包内','方向键移动，A 查看，X 使用，Y 丢弃，B 返回'],['View / Menu','查看地图 / 打开菜单']
 ]:touchUI?[
  ['↑','跳机 / 提前开伞，落地后跳跃'],['摇杆 / 右侧画面','移动 / 环顾'],thumbAimHelp,
  ['互动 / 搬取','靠近后互动或拾取，搬走家具可用作武器'],['准星 / 弹药数','攻击 / 换弹'],
  ['快捷栏 / 背包','点选装备，点背包图标展开背包'],['背包内','轻点查看，拖到另一格换位，拖到丢弃区放下'],['小地图','打开地图，规划进圈路线']
 ]:[
  ['空格','跳机 / 提前开伞，落地后跳跃'],['WASD / Shift','快跑 / 按住慢走'],
  ['E / F','拾取或互动 / 搬走家具或挂饵'],['左键 / 右键','攻击 / 瞄准'],
  ['1 – 9 / 滚轮','使用快捷格 / 切换武器'],['R / G','换弹 / 丢弃手中物品'],
  ['0 / Tab / I','展开背包，右键使用，拖动换位'],['M / X','查看地图 / 切换视角'],['Esc / H','打开菜单，比赛照常进行']
 ];
 return '<div class="controlList"><section><h3>'+(window.parkLanguage.en?'Survival Match':'吃鸡战场')+'</h3>'+
  rows.map(([a,b])=>'<div><b>'+a+'</b><span>'+b+'</span></div>').join('')+
  '</section><section><h3>物资与生存</h3><div><b>进圈</b><span>注意地图上的安全区，圈外会持续掉血。</span></div>'+
  '<div><b>背包</b><span>绿色、蓝色、紫色、橙色依次增加 5、10、15、20 格。</span></div>'+
  '<div><b>弹药</b><span>空枪会保留。另捡对应的子弹或电池，换弹完成后才能继续射击。</span></div>'+
  '<div><b>钓鱼</b><span>靠近钓点抛竿，看到提示就收线。使用鱼饵更容易钓到好鱼。</span></div></section></div>'
}
function openMenu(tab='main',focus=''){
 if(race?.cup)return GrandPrix.menu();
 if(!guard)return;
 if(Online.arena&&Online.active&&!['main','controls','settings'].includes(tab))tab='main';
 if(tab==='travel')return openAtlas();
 if(tab==='settings'&&!guard.awaitStart&&!Online.arena&&!race&&!Subway.active()&&(Online.me||Online.solo)?.hp&&
    (Online.active||!director&&!viewer&&!RiverSport.active()&&!Takeover.active())){
   return openPhoneSettings(true,focus)
 }
 const pages={controls:[padActive?'手柄操作':touchUI?'触屏操作':'按键说明',Online.arena?matchControls:pauseHelp],street:['街区与装备',pauseStreets],settings:['游戏设置',()=>pauseSettings()]};
 const page=pages[tab];
 pausePage=page?tab:'main';
 const html=page?'<header class="pauseTop"><h2 id="pauseTitle">'+pauseIcon(tab)+page[0]+'</h2><button type="button" data-go="page-main">'+pauseIcon('back')+'返回'+pauseKey('Esc')+'</button></header>'+page[1](guard):pauseMain(guard);
 openSheet('pause','<section class="pausePanel" data-page="'+pausePage+'" role="dialog" aria-modal="true" aria-labelledby="pauseTitle">'+html+'</section>');
 $('sheet').classList.toggle('entry',!!guard.awaitStart&&pausePage==='main');
 if(guard.awaitStart)pauseFrameDirty=true;
 if(guard.awaitStart&&pausePage==='main'&&Online.hosted)Online.accountMenu();
 if(tab==='settings'){
   if(Online.arena)$('sheet').querySelector('[data-go="disconnect"]')?.remove();
   bindSettings()
 }
 if(!touchUI){
   const target=focus?$('sheet').querySelector('[data-go="'+focus+'"]'):null;
   (target||$('sheet').querySelector('button')).focus({preventScroll:true})
 }
}
function pauseKeys(e,k){
 if(gate!=='pause')return false;
 if(k==='Tab'){
  const all=Array.from($('sheet').querySelectorAll('button:not(:disabled),input:not(:disabled),a.pcDownload[href]')).filter(el=>el.getClientRects().length);
  const i=all.indexOf(document.activeElement);
  e.preventDefault();all[i<0?0:(i+(e.shiftKey?-1:1)+all.length)%all.length]?.focus();return true
 }
 if((k==='Enter'||k==='NumpadEnter'||k==='Space')&&e.target?.tagName==='BUTTON')return true;
 if((k==='Enter'||k==='NumpadEnter')&&e.target?.matches?.('a.pcDownload[href]'))return true;
 if(e.target?.tagName==='INPUT'&&!['Escape','KeyH','KeyP','KeyO'].includes(k))return true;
 e.preventDefault();if(e.repeat)return true;
 if(k==='Escape'||k==='KeyH'||k==='KeyP'){
  if(k==='Escape'&&e.isTrusted&&performance.now()<blockEscape)return true;
  if(pausePage!=='main')openMenu('main','page-'+pausePage);
  else if(!guard.awaitStart)resumeGame();
  return true
 }
 if((k==='Enter'||k==='NumpadEnter')&&pausePage==='main'){bootSound();if(guard.awaitStart&&$('joinOnline'))$('joinOnline').click();else resumeGame()}
 else if(k==='KeyO'){audioToggle();openMenu(pausePage,'sound')}
 else if(Online.arena||guard.awaitStart&&!StreetStart.ready)return true;
 else if(k==='KeyI'||k==='Digit0')openBag();
 else if(k==='KeyG')openFleet();
 else if(k==='KeyU'&&!playing(guard)&&guard.phase!=='loot')startRace();
 else if(k==='KeyX'){cycleCamera();display(.001)}
 else if(k==='F2')toggleRampage();
 return true
}
function movePoint(i){
 if(Online.arena)return;
 if(Online.active)return MotorNet.open('taxi');
 const g=guard;if(!g||g.ended)return;
 if(i===1){
   const vista=districts.find(d=>d.longquanView);
   if(vista)return warpDistrict(vista.id);
   return travel("ridge")
 }
 if(race)endRace(false);
 standUp(true);
 if(g.tripCD>0&&playing(g)&&!g.rushMode){toast('移动冷却 · '+ceil(g.tripCD)+' 秒');return}
 if(vehicle?.rig)returnRig();else if(vehicle)board();
 const port=i===2&&(!g.rides[1]||g.ready[1]>0)?bayLanding():0;
 if(!i){travel('town',true);Object.assign(player,courtStart)}
 else{
   const x=port,z=landingZ(port);
   const [px,pz]=clearSpot(x,z);
   Object.assign(player,{x:px,z:pz,y:max(.27,currentAt(px,pz).h),vy:0,vx:0,vz:0,a:PI,p:-.11,fly:false,swim:false,ground:true});
   for(let c of cars)if(!c.dead&&blip(c,player)<2.21)c.stop=.75
 }
 if(g.phase==='alarm')g.bossPos=championSpot(g.activeChampion,vehicle||player);
 g.tripCD=playing(g)&&!g.rushMode?8:0;g.safe=max(1.64,g.safe);cool=.14;if(g.slot!==2)g.slot=0;tool=0;restorePerspective(null);lastArrival=i===0?0:18;RouteLine.reset();atlasTime=-9;syncUI();viewCamera(.05);
 toast(i===0?'软件园 D 区':portAdvice(g,port))
}
function advanceGuard(){
 const g=guard;
 if(g.free&&g.ringIndex===12){g.ringIndex=0;g.seaTime=0;toast('重新巡航 · 驶向第一道光环')}
 else acceptChallenge()
}
function setMode(type){
 if(type==='start'){beginGame();return}
 if(type==='tour'){bootSound();demoStart(false,true);return}
 if(type==='boost'){if(!guard)beginGame();toggleRampage();return}
 if(type==='sea'){beginGame(true,1);return}
 if(type==='home'){showHome();return}
 if(type==='free'){eraseRun();camera.fov=64;closeSheet(true);display(.016);return}if(type==='atlas'){openAtlas(0,true);return}
}
function getMapPin(){return AtlasPlaces.site(pin)}
/* @include ui/key-routing.js */
function askScreen(action){
 openSheet('ask','<div class="window confirmBox"><div class="eyebrow">本局进度</div><h2>'+(action==='quit'?'返回主菜单？':'重新开始？')+'</h2><p>离开后，本局升级和场景变化会被清除。</p><div class="otherModes"><button class="uiAction" data-go="page-settings">取消</button><button class="uiAlt uiRisk" data-go="'+(action==='quit'?'home':guard.free?'sea':'start')+'">确定离开</button></div></div>')
}
$('sheet').addEventListener('click',e=>{
 // The backdrop is an alternate first gesture only. Keep this on click so
 // the initial pointerdown cannot also fire an in-game action.
 if(e.target===e.currentTarget&&e.button===0&&gate==='pause'&&pausePage==='main'&&guard?.awaitStart){
   if($('joinOnline'))return;
   bootSound();sfx('click');resumeGame();return
 }
 const button=e.target.closest('[data-go]');if(!button||button.disabled)return;
 const action=button.dataset.go,i=Number(action.slice(-1));
 if(Online.arena&&Online.active&&!['resume','disconnect','page-main','page-controls','page-settings','cam','quality','renderScale','antiAlias','sound','rain','aids','unlocked'].includes(action))return;
 bootSound();sfx('click');
 if(cursorPanel){
   hideCursorPanel();
   if(action==='resume'){
     usingHud=false;
     if(touchUI){leaveLook(false);syncUI()}else playMouse(true);
     return
   }
   usingHud=!touchUI
 }
 if(action==='credits')return StreetStart.showCredits(button);
 if(button.classList.contains('modeEntry'))return StreetStart.chooseMode(button,()=>{
   if(action==='resume')resumeGame();
   else Online.login(action==='arena')
 });
 if(action==='online')Online.login();
 else if(action==='arena')Online.login(true);
 else if(action==='quit'&&Online.hosted&&!Online.active)Online.chooser();
 else if(action==='mode-pick'||action==='mode-confirm')Online.chooser(action==='mode-confirm');
 else if(action==='phone')Online.home();
 else if(action==='contact'&&Online.active&&!Online.arena)Online.contact();
 else if(action==='solo-look')Online.editSoloLook();
 else if(action==='forget-login')Online.forgetLogin();
 else if(action==='disconnect'||Online.active&&['quit','restart'].includes(action))Online.logout();
 else if(action.startsWith('page-'))openMenu(action.slice(5),action==='page-main'?'page-'+pausePage:'');
 else if(action==='unlocked'&&guard?.lockRetry){usingHud=false;resumeUnlocked()}
 else if(action.startsWith('diff')){difficulty=i;homeScreen()}
 else if(action.startsWith('ride'))deploy(i);
 else if(action.startsWith('desk'))officeChoice(i);
 else if(action.startsWith('course'))runRace(i);
 else if(action==='race-menu')startRace();
 else if(action==='race-retry')recoverRace();
 else if(action==='race-out'){endRace();closeSheet()}
 else if(action==='resume'){if(gate==='pause'||gate==='ask'||gate==='race'&&race)resumeGame();else closeSheet()}
 else if(action==='again')again();
 else if(action==='endless'){again();acceptChallenge()}
 else if(action==='bag')openBag();
 else if(action.startsWith('bag-'))bagAction(action);
 else if(action==='retire')breakEndless();
 else if(action==='revive')rescuePlayer();
 else if(action==='challenge'){closeSheet(true);acceptChallenge()}
 else if(action==='sound'){audioToggle();openMenu('settings',action)}
 else if(action==='street-map')openAtlas();
 else if(action==='cam'){
   if(StreetStart.ready){cycleCamera();display(.001);if(gate!=='pause'&&!$('phoneSettings'))closeSheet()}
   else{followBack=!followBack;openMenu('settings',action)}
 }
 else if(action==='trophy'&&typeof StreetTrophy!=='undefined')StreetTrophy.open()
 else if(action==='aids'){Tyres.cycle();openMenu('settings',action)}
 else if(action==='rain'){BasinRain.cycle();if(StreetStart.ready)display(.001);openMenu('settings',action)}
 else if(action.startsWith('sun')){const k=Number(action[3]);setHour(k===4?inGameTime():sunHours[k],k===4?!skyTime.frozen:false);openMenu('settings',action);if(StreetStart.ready)display(.001)}
 else if(action==='solo-boost'&&Online.hosted&&!Online.active&&!Online.arena){
   if(guard.awaitStart){setSoloBoost(!soloBoostEnabled());openMenu('settings',action)}
   else {if(gate==='phone')Online.close();toggleRampage()}
 }
 else if(action==='quality'){menuBudget();openMenu('settings',action)}
 else if(action==='renderScale'){menuRenderScale();openMenu('settings',action)}
 else if(action==='antiAlias'){menuAntiAlias();openMenu('settings',action)}
 else if(action.startsWith('move')){if(i===3)openFleet();else if(playing(guard)&&!guard.rushMode&&guard.tripCD>0&&$('jumpNote'))$('jumpNote').textContent='再游玩 '+ceil(guard.tripCD)+' 秒即可传送';else{resumeGame();movePoint(i)}}
 else if(action==='quit'||action==='restart')askScreen(action);
 else setMode(action)
});
bind('camToggle',()=>{cycleCamera();syncGuard()});
for(const id of ['modeButton','helpGuard'])bind(id,openMenu);
bind('goHome',showHome);bind('mobility',openFleet);
bind('summon',openFleet);bind('swapBuild',()=>{
 if(touchUI&&guard.slot===1){if(!cool)useAt(W*.5,H*.5,true);return}
 if(touchUI&&isPlacing(guard)){magKey();return}
 beltPick(guard.slot===1?0:1)
});bind('equipment',()=>isPlacing(guard)||guard.slot===0?magKey():beltPick(0));
bind('switchGuide',()=>Pack.actionPrimary());
bind('push',pulseGuard);bind('nextWave',()=>{if(freeCursor)playMouse();acceptChallenge()});bind('respond',toNextSite);
