// The first desktop click and Esc share a single menu. All its pages keep
// the simulation paused. Travel uses the atlas's existing arrival checks.
const quickStops=[[0,'软件园 D4'],[11,'皇庭国际'],[15,'环球中心'],[28,'西岭雪山'],[17,'都江堰大坝'],[22,'马蹄莲桥']];
const pauseIcons={
 travel:'<path d="M3 11 21 3l-8 18-2-8z"/>',
 controls:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.1m4 0h.1m4 0h.1m4 0h.1M6 12h.1m4 0h.1m4 0h.1m4 0h.1M8 15h8"/>',
 street:'<path d="M2 21h20M4 21V8l7-4v17m0-10 8-3v13M7.5 11v1m0 3v1m7.5-3v1m0 3v1"/>',
 settings:'<path d="M3 6h5m5 0h8M3 12h11m5 0h2M3 18h3m5 0h10"/><circle cx="10.5" cy="6" r="2.2"/><circle cx="16.5" cy="12" r="2.2"/><circle cx="8.5" cy="18" r="2.2"/>',
 idea:'<path d="M9 17v-1c0-2-4-3-4-7a7 7 0 1 1 14 0c0 4-4 5-4 7v1zm1 4h4m-2-5V9m-2-1 2 2 2-2"/>',
 back:'<path d="m14 6-6 6 6 6"/>'
};
const pauseIcon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(pauseIcons[id]||'<use href="#i-'+id+'"/>')+'</svg>';
const pauseKey=k=>!k||touchUI?'':'<kbd aria-hidden="true">'+k+'</kbd>';
const pauseOption=(go,title,k)=>'<button type="button" data-go="'+go+'">'+title+pauseKey(k)+'</button>';
function entryMenu(){
 mobileAdvice();
 if(!guard||gate||touchUI||!mouseMode||document.pointerLockElement===canvas)return;
 guard.awaitStart=true;
 openMenu()
}
function pauseMain(g){
 const label=g.awaitStart?'点击开始游戏':'继续游戏';
 const opt=(action,title)=>'<button type="button" data-go="page-'+action+'">'+pauseIcon(action)+title+'</button>';
 const note=g.lockRetry?'浏览器未锁定鼠标，点击上方按钮重试。':g.awaitStart?'也可点击框外开始，按 Esc 暂停并释放鼠标。':'';
 return '<header class="pauseTop"><h2 id="pauseTitle">'+(g.awaitStart?'守护软件园':'已暂停')+'</h2><span>'+pauseIcon('pin')+placeName(vehicle||player)+'</span></header>'+
   '<button type="button" id="playNow" data-go="resume">'+pauseIcon('play')+label+pauseKey(g.awaitStart?'Enter':'Esc')+'</button>'+
   (note?'<div class="lockTip" role="status">'+note+(g.lockRetry?'<button type="button" data-go="unlocked">不锁定鼠标继续</button>':'')+'</div>':'')+
   '<div class="pauseGrid">'+opt('travel','快速传送')+opt('controls',touchUI?'触屏操作':'按键说明')+opt('street','街区与装备')+opt('settings','游戏设置')+'</div>'+
   '<button type="button" class="pauseIdea" data-idea>'+pauseIcon('idea')+'提出建议和脑洞</button>'
}
function pauseStops(){
 return '<nav class="pauseGrid" aria-label="传送目的地">'+quickStops.map(([id,text])=>'<button type="button" data-district="'+id+'">'+pauseIcon('pin')+text+'</button>').join('')+
  pauseOption('move2','南湾外海','N')+pauseOption('street-map','城市地图','M')+'</nav><div class="powerNote" role="status" id="jumpNote"></div>'
}
$('sheet').addEventListener('click',e=>{
 const button=e.target.closest('[data-district]'),g=guard;
 if(!button||!g||g.ended||gate!=='pause'||pausePage!=='travel')return;
 const i=Number(button.dataset.district);
 if(!quickStops.some(([id])=>id===i))return;
 if(playing(g)&&!g.rushMode&&g.tripCD>0){$('jumpNote').textContent='再游玩 '+ceil(g.tripCD)+' 秒即可传送';return}
 bootSound();resumeGame();warpDistrict(i)
});
function pauseStreets(g){
 const trip=!playing(g)&&g.phase!=='loot'?pauseOption('race-menu','城市计时赛','U'):g.phase==='infinite'?pauseOption('retire','结束无尽'):pauseOption('resume',g.phase==='loot'?'继续拾取':'回到挑战');
 return '<p class="runLine">LV '+String(g.level).padStart(2,'0')+'　·　击退 '+g.kills+'　·　守住 '+g.done+'/'+captains.length+' 轮</p>'+
   '<div class="pauseGrid">'+pauseOption('street-map','城市地图','M')+pauseOption('bag','装备背包','I')+pauseOption('move3','调度载具','G')+
   pauseOption('trophy','街区成就','F4')+trip+pauseOption('cam','切换视角','X')+'</div>'+
   '<button class="boostMode" data-go="boost">'+pauseIcon('cube')+(g.rushMode?'返回常规进度':'火力全开 · 作弊')+pauseKey('F2')+'</button>'
}
function pauseHelp(){
 const groups=touchUI?[
   ['移动与互动',['左手摇杆','推动移动，推过边缘加速'],['右侧画面','拖动转向，点准星使用'],['背包','点道具使用，长按拖动换位'],['钓鱼','面朝开阔水面，长按上提，松开下沉']],
   ['出行与建造',['调度','选择载具，靠近后点上车'],['飞行','用摇杆转向，按升降键调整高度'],['建造','选建筑后旋转，点准星放置'],['伙伴','点背包携带格，再向空地投出']]
 ]:[
   ['移动与视角',['WASD / Shift','移动、驾驶 / 加速'],['鼠标','转动视角'],['空格 / C','跳跃、上升 / 下降'],['X / Z','切换视角 / 漫游飞行'],['Esc / L','暂停 / 只释放鼠标']],
   ['道具与互动',['左键 / 右键','使用 / 聚焦或拆除'],['1 – 0 / I','快捷格 / 背包'],['Q / R','震退 / 装填或旋转'],['Shift + 1 – 3','选中伙伴，左键放出'],['E','互动、钓鱼或报名赛车']],
   ['出行与竞速',['F / G','上下车 / 调度载具'],['M / U','城市地图 / 计时赛'],['空格 / R','手刹 / 脱困或复位'],['B / T / N','D 区 / 大坝 / 外港'],['V / Q','站台投球 / 离开地铁']],
   ['街区与挑战',['J','提前开始挑战'],['F2 / F3','火力全开 / 性能面板'],['F4 / O','街区成就 / 声音'],['按住 / 松开','钓鱼时上提 / 下沉'],['H / P','暂停或继续']]
 ];
 return '<div class="controlList">'+groups.map(([title,...rows])=>'<section><h3>'+title+'</h3>'+rows.map(([key,text])=>'<div><b>'+key+'</b><span>'+text+'</span></div>').join('')+'</section>').join('')+'</div>'
}
function pauseSettings(){
 return '<div class="pauseGrid">'+pauseOption('quality','性能 · '+budgetTitle())+pauseOption('sound','声音 · '+(soundOn?'开':'关'),'O')+pauseOption('rain',BasinRain.title())+
  pauseOption('cam','切换视角','X')+'</div><div class="sunChoices">'+hourNames.map((v,i)=>'<button data-go="sun'+i+'" aria-pressed="'+(i===skyPart())+'">'+v+'</button>').join('')+
  '<button data-go="sun4">'+(skyTime.frozen?'恢复昼夜':'固定时间')+'</button></div>'+
  ParkRadio.panel()+'<label class="sensitivity"><span>转向灵敏度　<b id="sValue">'+sensitivity.toFixed(1)+' ×</b></span><input id="ssRange" type="range" min=".4" max="2.1" step=".1" value="'+sensitivity+'"></label>'+
  '<div class="pauseGrid leaveRun">'+pauseOption('restart','重开本局')+pauseOption('quit','返回主菜单')+'</div>'
}
function openMenu(tab='main',focus=''){
 if(race?.cup)return GrandPrix.menu();
 if(!guard)return;
 const pages={travel:['快速传送',pauseStops],controls:[touchUI?'触屏操作':'按键说明',pauseHelp],street:['街区与装备',pauseStreets],settings:['游戏设置',pauseSettings]};
 const page=pages[tab];
 pausePage=page?tab:'main';
 const html=page?'<header class="pauseTop"><h2 id="pauseTitle">'+pauseIcon(tab)+page[0]+'</h2><button type="button" data-go="page-main">'+pauseIcon('back')+'返回'+pauseKey('Esc')+'</button></header>'+page[1](guard):pauseMain(guard);
 openSheet('pause','<section class="pausePanel" data-page="'+pausePage+'" role="dialog" aria-modal="true" aria-labelledby="pauseTitle">'+html+'</section>');
 $('sheet').classList.toggle('entry',!!guard.awaitStart&&pausePage==='main');
 if(guard.awaitStart)pauseFrameDirty=true;
 if(tab==='settings'){
   ParkRadio.connect();
   $('ssRange').oninput=e=>{sensitivity=Number(e.target.value);$('sense').value=sensitivity;$('sValue').textContent=sensitivity.toFixed(1)+' ×'}
 }
 if(!touchUI){
   const target=focus?$('sheet').querySelector('[data-go="'+focus+'"]'):null;
   (target||$('sheet').querySelector('button')).focus({preventScroll:true})
 }
}
function pauseKeys(e,k){
 if(gate!=='pause')return false;
 if(k==='Tab'){
  const all=Array.from($('sheet').querySelectorAll('button:not(:disabled),input:not(:disabled)'));
  const i=all.indexOf(document.activeElement);
  e.preventDefault();all[i<0?0:(i+(e.shiftKey?-1:1)+all.length)%all.length]?.focus();return true
 }
 if((k==='Enter'||k==='NumpadEnter'||k==='Space')&&e.target?.tagName==='BUTTON')return true;
 if(e.target?.tagName==='INPUT'&&!['Escape','KeyH','KeyP','KeyO'].includes(k))return true;
 e.preventDefault();if(e.repeat)return true;
 if(k==='Escape'||k==='KeyH'||k==='KeyP'){
  if(k==='Escape'&&e.isTrusted&&performance.now()<blockEscape)return true;
  if(pausePage!=='main')openMenu('main','page-'+pausePage);
  else if(!guard.awaitStart)resumeGame();
  return true
 }
 if((k==='Enter'||k==='NumpadEnter')&&pausePage==='main'){bootSound();resumeGame()}
 else if(k==='KeyO'){audioToggle();openMenu(pausePage,'sound')}
 else if(k==='KeyI'||k==='Digit0')openBag();
 else if(k==='KeyG')openFleet();
 else if(k==='KeyU'&&!playing(guard)&&guard.phase!=='loot')startRace();
 else if(k==='KeyX'){cycleCamera();display(.001)}
 else if(k==='F2')toggleRampage();
 return true
}
function movePoint(i){
 const g=guard;if(!g||g.ended)return;
 if(race)endRace(false);
 standUp(true);
 if(g.tripCD>0&&playing(g)&&!g.rushMode){toast('移动冷却 · '+ceil(g.tripCD)+' 秒');return}
 if(vehicle?.rig)returnRig();else if(vehicle)board();
 const port=i===2&&(!g.rides[1]||g.ready[1]>0)?bayLanding():0;
 if(!i){travel('town',true);Object.assign(player,courtStart)}
 else{
   const x=i===1?-5.43:port,z=i===1?DZ-38.06:landingZ(port);
   const [px,pz]=clearSpot(x,z);
   Object.assign(player,{x:px,z:pz,y:max(.27,currentAt(px,pz).h),vy:0,vx:0,vz:0,a:i===1?.26:PI,p:i===1?.168:-.11,fly:false,swim:false,ground:true});
   for(let c of cars)if(!c.dead&&blip(c,player)<2.21)c.stop=.75
 }
 if(g.phase==='alarm')g.bossPos=championSpot(g.activeChampion,vehicle||player);
 g.tripCD=playing(g)&&!g.rushMode?8:0;g.safe=max(1.64,g.safe);cool=.14;if(g.slot!==2)g.slot=0;tool=0;restorePerspective(null);lastArrival=i===0?0:i===1?17:18;RouteLine.reset();atlasTime=-9;syncUI();viewCamera(.05);
 toast(i===0?'软件园 D 区':i===2?portAdvice(g,port):touchUI?'都江堰 · 点木方块补坝':'都江堰 · '+Pack.shortcut(g,'slot-1','选木方块补坝'))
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
function getMapPin(){return districts[pin]}
function exploreKeys(e,k){
 if(Ideas.key(e,k)||GrandPrix.key(e,k)||OrbTeam.key(e,k))return true;
 if(gate==='angling')return Angling.key(e,k);
 if(gate==='club')return Club.key(e,k);
 if(typeof StreetTrophy!=='undefined'&&StreetTrophy.key(e,k))return true;
 if(e.repeat&&(gate==='photo'||gate==='map'||['Tab','KeyM','KeyY'].includes(k))){e.preventDefault();return true}
 if(tourNav(k)){e.preventDefault();return true}
 if(gate==='map'){
    if(k==='KeyM'||k==='Tab'||k==='Escape'){e.preventDefault();exitAtlas(false)}
    else if(k==='ArrowDown'||k==='ArrowUp'){
      e.preventDefault();
      const items=Array.from($('siteRows').querySelectorAll('[data-site]:not([hidden])')),i=items.findIndex(b=>b.classList.contains('picked'));
      const pick=items[(i+items.length+(k==='ArrowUp'?-1:1))%items.length];
      if(pick){pick.click();pick.scrollIntoView({block:'nearest'})}
    }else if(k==='ArrowRight'||k==='ArrowLeft'){
      e.preventDefault();
      const filters=Array.from($('atlasTabs').querySelectorAll('button:not(:disabled)')),i=filters.findIndex(b=>b.getAttribute('aria-pressed')==='true');
      filters[(i+filters.length+(k==='ArrowLeft'?-1:1))%filters.length]?.click()
    }
    else if(k==='Enter'){e.preventDefault();$('travelBtn').click()}
    return true
 }
 if(!director&&(k==='KeyM'||k==='Tab'&&gate!=='pause')&&(!gate&&!paused||gate==='pause'||gate==='home'&&k==='KeyM')){
   e.preventDefault();openAtlas();return true
 }
 if(!gate&&!director&&!paused&&k==='KeyY'&&(!guard||!vehicle||vehicle.rig)){e.preventDefault();openFleet();return true}
 return false
}
function modeKey(e,k){
 if(pauseKeys(e,k))return true;
 if(!guard&&!gate)return false;
 const enter=k==='Enter'||k==='NumpadEnter',num=/^Digit[1-4]$/.test(k)?+k.slice(-1):0;
 if(gate){
  if(gate==='race'&&!e.repeat){
    if(/^Digit[1-6]$/.test(k)){e.preventDefault();runRace(Number(k.at(-1))-1);return true}
    if(k==='KeyU'){e.preventDefault();closeSheet();return true}
    if(k==='KeyR'&&race){e.preventDefault();recoverRace();return true}
  }
  if(e.target?.tagName==='INPUT'&&!['Escape','KeyH','KeyP'].includes(k)&&!['KeyM','KeyO'].includes(k))return true;
  if(k==='Tab'||k==='Enter'&&e.target?.tagName==='BUTTON')return true;
  if(!e.repeat){
   if(gate==='pack'&&k==='F2')toggleRampage();
   else if(gate==='pack'&&(k==='KeyI'||k==='Digit0'))closeSheet();
   else if(gate==='home'&&enter){bootSound();beginGame()}
   else if(gate==='home'&&num&&num<=3){difficulty=num-1;homeScreen()}
   else if(gate==='desk'&&num)officeChoice(num-1);
   else if(gate==='fleet'&&k==='Digit5')deploy(4);
   else if(gate==='fleet'&&num)deploy(num-1);
   else if(gate==='result'&&enter){if(guard.ended==='won')again();else rescuePlayer()}
   else if((k==='Escape'||k==='KeyH'||k==='KeyP'||k==='KeyG'&&gate==='fleet')&&['fleet','ask','pack','race','desk','parkLift'].includes(gate))closeSheet()
  }
  if(!e.metaKey&&!e.ctrlKey)e.preventDefault();return true
 }
 if(!guard)return false;
 if(/^Digit[0-9]$/.test(k)){e.preventDefault();if(!e.repeat){bootSound();Pack.pick((+k.slice(-1)+9)%10)}return true}
 const actions={
  F3:flipMeter,KeyR:()=>race?recoverRace():rescuePrompt()?VehicleAssist.recover():magKey(),KeyH:openMenu,KeyP:openMenu,KeyQ:pulseGuard,KeyF:rideKey,KeyG:openFleet,KeyE:()=>streetKey(),KeyI:()=>openBag(),F2:toggleRampage,KeyU:()=>{if(!playing(guard))startRace();else toast('这波结束后即可竞速')},KeyY:()=>vehicle&&!vehicle.rig?greet():openFleet(),
  KeyT:()=>movePoint(1),KeyB:()=>movePoint(0),KeyN:()=>movePoint(2),KeyJ:acceptChallenge,
  KeyV:()=>{if(typeof RideEvents==='undefined'||!RideEvents.key(e.shiftKey))toNextSite()},KeyZ:toggleFlight,KeyX:cycleCamera,KeyO:audioToggle,
  Enter:advanceGuard,NumpadEnter:advanceGuard
 };
 if(!actions[k])return false;
 e.preventDefault();if(!e.repeat){bootSound();actions[k]()}return true
}
function askScreen(action){
 openSheet('ask','<div class="window confirmBox"><div class="eyebrow">本局进度</div><h2>'+(action==='quit'?'返回主菜单？':'重新开始？')+'</h2><p>离开后，本局升级和场景变化会被清除。</p><div class="otherModes"><button data-go="page-settings">取消</button><button data-go="'+(action==='quit'?'home':guard.free?'sea':'start')+'">确定离开</button></div></div>')
}
$('sheet').addEventListener('click',e=>{
 // The backdrop is an alternate first gesture only. Keep this on click so
 // the initial pointerdown cannot also fire an in-game action.
 if(e.target===e.currentTarget&&e.button===0&&gate==='pause'&&pausePage==='main'&&guard?.awaitStart){
   bootSound();sfx('click');resumeGame();return
 }
 const button=e.target.closest('[data-go]');if(!button||button.disabled)return;
 const action=button.dataset.go,i=Number(action.slice(-1));
 bootSound();sfx('click');
 if(action.startsWith('page-'))openMenu(action.slice(5),action==='page-main'?'page-'+pausePage:'');
 else if(action==='unlocked'&&guard?.lockRetry)resumeUnlocked();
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
 else if(action==='cam'){cycleCamera();display(.001);if(gate!=='pause')closeSheet()}
 else if(action==='trophy'&&typeof StreetTrophy!=='undefined')StreetTrophy.open()
 else if(action==='rain'){BasinRain.cycle();display(.001);openMenu('settings',action)}
 else if(action.startsWith('sun')){const k=Number(action[3]);setHour(k===4?inGameTime():sunHours[k],k===4?!skyTime.frozen:false);openMenu('settings',action);display(.001)}
 else if(action==='quality'){menuBudget();openMenu('settings',action)}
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
bind('learn',acceptChallenge);
bind('switchGuide',()=>Pack.actionPrimary());
bind('push',pulseGuard);bind('nextWave',()=>{if(freeCursor)playMouse();acceptChallenge()});bind('respond',toNextSite);
