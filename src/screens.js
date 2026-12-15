// The shortcuts share destinations, cooldowns and arrival handling with the atlas.
const quickStops=[[0,'软件园 D4'],[11,'皇庭国际'],[15,'环球中心'],[28,'西岭雪山'],[17,'都江堰大坝'],[22,'马蹄莲桥']];
function travelButtons(){
 return '<nav class="fastTravel" aria-label="快速传送">'+quickStops.map(([id,text])=>'<button type="button" data-district="'+id+'">'+text+'</button>').join('')+'</nav><button type="button" data-idea>提出建议和脑洞</button>'
}
function fastTravel(e){
 const button=e.target.closest('[data-district]'),g=guard;
 if(!button||!g||g.ended||!hudPause&&gate!=='pause')return;
 const i=Number(button.dataset.district);
 if(!quickStops.some(([id])=>i===id))return;
 e.stopPropagation();
 if(playing(g)&&!g.rushMode&&g.tripCD>0){toast('移动冷却 · '+ceil(g.tripCD)+' 秒');return}
 if(gate)resumeGame();
 else if(hudPause)playMouse(true);
 warpDistrict(i)
}
$('releaseNote').addEventListener('click',fastTravel);
$('sheet').addEventListener('click',fastTravel);
function openMenu(){
 if(race?.cup)return GrandPrix.menu();
 if(!guard)return;
 const g=guard;
 const rows=touchUI?[['移动与瞄准','向上推过摇杆边缘加速，拖动转向，按住准星攻击'],['快捷栏','点背包展开四行，拖动道具可换位'],['建造','选木块后点拆除，选楼或车可旋转，点准星放置'],['支援站','点调度选择载具，右侧按钮离开'],['飞行','用摇杆前进转向，↑ / 降 控制高度']]:[
  ['M / J','城市地图、提前开启挑战（首轮 30 秒，第二轮 60 秒，之后每轮 180 秒）'],['WASD / Shift','移动、驾驶与加速'],['X','切换第一、第三人称，上下车沿用所选视角'],['Esc / L','Esc 暂停和快速传送，L 释放鼠标'],['鼠标 / 左键 / 右键','移动转向、攻击、聚焦'],['1 – 0 / I','按格切换，I 展开背包，可拖动换位'],['F / E / G / Y','上下车、互动、调度、接人或鸣笛'],['Q / R / Z','震退、装填或旋转、漫游飞行'],['空格 / C / X','跳跃或上升、下降、切视角'],['B / T / N','D 区、大坝、外港'],['Esc 或 L / H','释放鼠标、暂停或继续'],['U / F3','城市计时赛、性能面板']
 ];
 const key=(c)=>touchUI?'':'<kbd>'+c+'</kbd>';
 const shortcut=(action,name,k)=>'<button data-go="'+action+'">'+name+(k?key(k):'')+'</button>';
 const rowName=()=>g.rushMode?'火力全开':g.free?'环湾巡航':race?race.row.name||'街区计时赛':playing(g)?(g.phase==='infinite'?'无尽挑战':'挑战 0'+g.wave):g.phase==='loot'?'领取首领箱':'天府漫游';
 const statsLine='LV '+String(g.level).padStart(2,'0')+'　·　击退 '+g.kills+'　·　守住 '+g.done+'/'+captains.length+' 轮';
 const showRace=!playing(g)&&g.phase!=='loot';
 const see=placeName(vehicle||player);
 const foot=[...rows,[touchUI?'钓鱼':'水边按 E','面向开阔水面抛竿，按住上提，松开下沉。钓起后可看图鉴。']];if(!touchUI)foot.splice(9,0,['空格 / R','驾驶时手刹、脱困或赛道复位']);
 const nav=['南湾外海','调度载具'];
 openSheet('pause','<section class="window guideBox">'+
  '<header><div><strong><svg viewBox="0 0 24 24"><use href="#i-pin"/></svg>'+see+'<i></i>'+rowName()+'</strong><h2>已暂停 <em>'+statsLine+'</em></h2></div><button class="launch" data-go="resume"><svg><use href="#i-play"/></svg>继续游玩 '+key('H')+'</button></header>'+
  '<div class="pColumns"><div class="pQuick"><div class="pBar"><span>街区</span><i></i></div>'+
   '<div class="pSet">'+shortcut('street-map','城市地图','M')+shortcut('bag','装备背包','I')+(typeof StreetTrophy!=='undefined'?shortcut('trophy','街区成就','F4'):'')+(showRace?shortcut('race-menu','计时赛','U'):g.phase==='infinite'?shortcut('retire','结束无尽'):shortcut('resume',g.phase==='loot'?'继续拾取':'回到挑战'))+'</div>'+
   '<div class="pBar"><span>快速传送</span><i></i></div>'+travelButtons()+'<div class="places goList">'+nav.map((a,i)=>shortcut('move'+(i+2),a)).join('')+'</div>'+
   '<div class="pBar"><span>画面与操控</span><i></i></div><div class="places">'+shortcut('quality','性能 '+budgetTitle())+shortcut('sound','声音 · '+(soundOn?'开':'关'))+shortcut('cam','切换视角')+shortcut('rain',BasinRain.title())+'</div>'+
   '<div class="places solarBtns">'+hourNames.map((v,i)=>'<button data-go="sun'+i+'" class="'+(i===skyPart()?'goldenHour':'')+'">'+v+'</button>').join('')+'<button data-go="sun4">'+(skyTime.frozen?'恢复昼夜':'固定时间')+'</button></div>'+
   ParkRadio.panel()+'<label class="sensitivity"><span>转向灵敏度　<b id="sValue">'+sensitivity.toFixed(1)+' ×</b></span><input id="ssRange" type="range" min=".4" max="2.1" step=".1" value="'+sensitivity+'"></label>'+
   '<button class="superPlay" data-go="boost"><svg><use href="#i-cube"/></svg><span>'+(g.rushMode?'返回常规进度':'火力全开 · 作弊')+'</span><small>'+(g.rushMode?'保留街区变化':'满级装备与全部载具')+'</small>'+key('F2')+'</button>'+
  '</div><div class="pControls"><div class="pBar"><span>'+(touchUI?'触屏操作':'按键速查')+'</span><i></i></div><div class="hints">'+foot.map(([k,v])=>'<div><b>'+k+'</b><span>'+v+'</span></div>').join('')+'</div>'+
   '<div class="otherModes"><button data-go="restart">重开本局</button><button data-go="quit">返回主菜单</button></div></div></div></section>');
 ParkRadio.connect();
 $('ssRange').oninput=e=>{sensitivity=Number(e.target.value);$('sense').value=sensitivity;$('sValue').textContent=sensitivity.toFixed(1)+' ×'}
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
 if(!director&&(k==='KeyM'||k==='Tab')&&(!gate&&!paused||gate==='pause'||gate==='home'&&k==='KeyM')){
   e.preventDefault();openAtlas();return true
 }
 if(!gate&&!director&&!paused&&k==='KeyY'&&(!guard||!vehicle||vehicle.rig)){e.preventDefault();openFleet();return true}
 return false
}
function modeKey(e,k){
 if(!guard&&!gate)return false;
 const enter=k==='Enter'||k==='NumpadEnter',num=/^Digit[1-4]$/.test(k)?+k.slice(-1):0;
 if(gate){
  if(gate==='race'&&!e.repeat){
    if(/^Digit[1-6]$/.test(k)){e.preventDefault();runRace(Number(k.at(-1))-1);return true}
    if(k==='KeyU'){e.preventDefault();closeSheet();return true}
    if(k==='KeyR'&&race){e.preventDefault();recoverRace();return true}
  }
  if(e.target?.tagName==='INPUT'&&!['Escape','KeyH','KeyP'].includes(k)&&!['KeyM','KeyO'].includes(k))return true;
  if(gate==='pause'&&k==='KeyO'){e.preventDefault();if(!e.repeat){audioToggle();openMenu()}return true}
  if(k==='Tab'||k==='Enter'&&e.target?.tagName==='BUTTON')return true;
  if(!e.repeat){
   if((gate==='pack'||gate==='pause')&&k==='F2')toggleRampage();
   else if(gate==='pack'&&(k==='KeyI'||k==='Digit0'))closeSheet();
   else if(gate==='home'&&enter){bootSound();beginGame()}
   else if(gate==='home'&&num&&num<=3){difficulty=num-1;homeScreen()}
   else if(gate==='desk'&&num)officeChoice(num-1);
   else if(gate==='fleet'&&k==='Digit5')deploy(4);
   else if(gate==='fleet'&&num)deploy(num-1);
   else if(gate==='result'&&enter){if(guard.ended==='won')again();else rescuePlayer()}
   else if(gate==='pause'&&(k==='KeyH'||k==='KeyP'))resumeGame();
   else if((k==='Escape'||k==='KeyH'||k==='KeyP'||k==='KeyG'&&gate==='fleet')&&['pause','fleet','ask','pack','race','desk','parkLift'].includes(gate))closeSheet()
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
 openSheet('ask','<div class="window confirmBox"><div class="eyebrow">本局进度</div><h2>'+(action==='quit'?'返回主菜单？':'重新开始？')+'</h2><p>离开后，本局升级和场景变化会被清除。</p><div class="otherModes"><button data-go="resume">继续游玩</button><button data-go="'+(action==='quit'?'home':guard.free?'sea':'start')+'">确定离开</button></div></div>')
}
$('sheet').addEventListener('click',e=>{
 const button=e.target.closest('[data-go]');if(!button||button.disabled)return;
 const action=button.dataset.go,i=Number(action.slice(-1));
 bootSound();sfx('click');
 if(action.startsWith('diff')){difficulty=i;homeScreen()}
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
 else if(action==='sound'){audioToggle();openMenu()}
 else if(action==='street-map')openAtlas();
 else if(action==='cam'){cycleCamera();closeSheet()}
 else if(action==='trophy'&&typeof StreetTrophy!=='undefined')StreetTrophy.open()
 else if(action==='rain'){BasinRain.cycle();display(.001);openMenu()}
 else if(action.startsWith('sun')){const k=Number(action[3]);setHour(k===4?inGameTime():sunHours[k],k===4?!skyTime.frozen:false);openMenu();display(.001)}
 else if(action==='quality'){menuBudget();openMenu()}
 else if(action.startsWith('move')){if(i===3)openFleet();else{closeSheet();movePoint(i)}}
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
