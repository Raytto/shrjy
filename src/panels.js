const badges={
 pulse:'<path d="M11 18H64L73 25L68 34H41L36 44H20L24 30H11Z M18 13H34L37 17H18Z"/><path class="cut" d="M18 24H54M27 39H32M59 24H64"/>',
 fan:'<path d="M5 22H26L30 16H73V23H45V26H73V33H31L8 41Z M29 34H42L38 42H30Z"/><path class="cut" d="M10 28H24M36 20H40"/>',
 bolt:'<path fill="none" stroke="currentColor" stroke-width="4" d="M17 7Q66 8 66 26T17 45M24 7L6 26L24 45"/><path d="M8 23H64L60 17L76 26L60 35L64 29H8Z"/>',
 rail:'<path d="M8 22L20 16H44L53 23H67V29H47L40 34H32L26 44H14L17 33H8Z M46 14H72L65 20H56ZM48 33H69L74 38H42Z"/><path class="cut" d="M17 26H39"/>',
 shell:'<path d="M13 22L36 14L61 9L68 28L42 38L24 35Z M13 36H26L17 46H6ZM63 8L71 5L78 24L71 27ZM31 37L42 40L48 48H33Z"/><path class="cut" d="M29 20L35 33M44 15L50 30"/>',
 car:'<path d="M6 34V26L32 23L39 12H57L64 23L74 24V36H67A9 9 0 0 0 49 36H33A9 9 0 0 0 15 36Z M6 21H29V24H6Z"/><circle cx="24" cy="36" r="7"/><circle cx="58" cy="36" r="7"/><path class="cut" d="M42 18H55L58 23H39Z"/>',
 boat:'<path d="M6 27H46L74 20L59 37H16Z M19 24L26 16H36L31 24Z M38 24V11L55 21Z M8 42L23 40L38 43L56 40L75 42L66 46L54 45L38 48L20 44L9 46Z"/>',
 heli:'<path d="M4 12L11 14L16 23L29 25L39 18H60Q73 21 75 34Q74 38 36 36L28 29L8 27Z M48 20V10H20V7H77V10H52V20Z M41 36H46V41H63V36H67V41H75L71 45H36V41H41Z"/><path class="cut" d="M57 23L64 24L68 30H57Z"/>',
 jet:'<path d="M5 11L28 21L39 20L24 4H34L58 20Q73 21 78 26Q74 30 58 32L34 48H24L39 32L28 31L5 41L10 27Z"/><path class="cut" d="M57 26H69M10 26H38"/>'
};
function glyph(k){return '<svg class="glyph" viewBox="0 0 82 52" aria-hidden="true">'+badges[k]+'</svg>'}
let sheetWasReleased=false;
function openSheet(name,markup){
 if(!gate&&name!=='home'){
   hasControl=armed&&!freeCursor;
   sheetWasReleased=freeCursor
 }
 gate=name;paused=name!=='home';
 cancelInput();leaveLook(false);$('sheet').className=name;$('sheet').hidden=false;
 $('sheet').innerHTML=markup;$('sheet').scrollTop=0;
 if(name!=='home')updateSound()
}
function closeSheet(force=false){
 if(gate==='map')fromAtlas=false;

 gate='';paused=false;$('sheet').hidden=true;$('sheet').innerHTML='';
 cancelInput();canvas.focus({preventScroll:true});syncUI();
 if(hudPause||sheetWasReleased&&!force)leaveLook();
 else if((force||hasControl)&&!touchUI&&mouseMode)playMouse();
 hasControl=sheetWasReleased=false;prev=performance.now();updateSound()
}
function resumeGame(){
 // Only the explicit Continue action resumes a HUD pause. Returning from a
 // nested inventory, map or lift keeps the cursor available for UI controls.
 hudPause=false;closeSheet(true)
}
function homeScreen(){
 openSheet('home','<div class="brandHome"><svg><use href="#i-wave"/></svg>PARK GUARDIANS <small>成都</small></div>'+
 '<div class="homeActions"><button class="cityHome" data-go="tour"><svg><use href="#i-play"/></svg>看演示 <small>42 s</small></button><button class="cityHome" data-go="atlas"><svg><use href="#i-pin"/></svg>天府导览 <small>'+districts.length+' 站</small></button></div><div class="homeBody"><div class="issue"><i></i>成都 · 天府软件园　 /　 SEASON 01</div>'+
 '<h1>守护<span>软件园</span></h1><p>'+(touchUI?'推荐在电脑上用 Chrome 游玩。<br>触屏请横置设备，点「挑战」迎战兽潮。':'从软件园 D4 出发，沿天府大道一路狂飙。<br>按 J 迎战五轮兽潮，或者把整座城市拆了重建。')+'</p>'+
 '<div class="chooseDifficulty">'+levels.map((a,i)=>'<button data-go="diff'+i+'" class="'+(difficulty===i?'picked':'')+'" aria-pressed="'+(difficulty===i)+'">'+a.title+'</button>').join('')+'</div>'+
 '<button class="launch" data-go="start"><svg><use href="#i-play"/></svg>进入街区 <small>ENTER</small></button>'+
 '<div class="otherModes"><button data-go="sea">'+glyph('boat')+'海上漫游</button><button data-go="boost"><svg><use href="#i-cube"/></svg>火力全开</button></div></div>'+
 '<div class="issueFoot">D 区出发　 /　 初始 '+nova.cap+' 发重炮　 ·　 拾取首领箱解锁无限版</div>'+
 '<div class="monsterTag"><i></i> 终局之战 <strong>烬羽 · 天龙</strong></div>')
}
function upgradeScreen(){
 const g=guard,rare=g.rare;
 const trained=g.trained?.length||0,ulti=g.crowns===1&&rare;
 const head=rare?(g.killBoss||captains[g.done-1][1])+'　/　战利品':'升级　/　LV '+g.level;
 const detail=ulti?'裂隙重炮已解锁无限版，'+(touchUI?'点第 3 格':'按 3')+' 切换。':rare?'没选中的装备有机会再次出现。':trained?'背包中 '+trained+' 件装备已同步提升 1 级。':'本次生命上限 +5。';
 let html='<div class="window chooseBox"><div class="eyebrow">'+head+'</div><h2>'+(rare?'挑选 '+bountyGrade[g.crowns]+' 级装备':'选择装备与强化')+'</h2><p>'+detail+(rare?'新装备入包，保留已有加成。':'旧装备可从背包换回。')+'</p><div class="cards">';
 for(let i=0;i<3;i++){
   const {path,perk,rank,owned}=g.options[i],v=gearStats(path,g.level,rank);
   const tag=!owned?'新装备':rank>owned?'Lv '+owned+' → '+rank:g.path===path?'保留当前':'切换路线';
   html+='<button class="loadCard" data-go="pick'+i+'" style="--card:'+hexColor(v.color)+'"><div class="cardLead"><b>0'+(i+1)+'</b><span>'+tag+'</span></div><div class="weapon">'+glyph(path)+'</div><div class="desc"><b>'+v.name+'</b><div class="identity">'+v.tag+'　·　Lv '+rank+' / '+v.hi+(rank===v.hi?'　满级':'')+'</div><p>'+v.tip+'</p><div class="specs">威力 '+v.hit+(v.pellets>1?' ×'+v.pellets:'')+'　装载 '+v.cap+'　每秒 '+(1/v.interval).toFixed(1)+'</div></div><div class="bonus"><b>'+perks[perk][0]+'</b><small>'+perks[perk][1]+'</small></div></button>'
 }
 openSheet('level',html+'</div><div class="subNote">时间暂停　 ·　 '+(touchUI?'点选一张卡片':'按 1 / 2 / 3 或点击卡片')+'　 ·　 当前 '+g.gear.name+' Lv '+g.gear.rank+'</div></div>')
}
function openFleet(){
 const g=guard||libre;
 let html='<div class="window fleetBox"><div class="eyebrow">FLEET　 /　 天府支援站</div><h2>调度载具</h2><p>'+(g.free?'水陆空全部开放。汽车下海自动展开浮筒。':'击败异兽掉落载具信标，拾取后可随时调度。受损载具会自动维修。')+'</p><div class="garage">';
 for(let i=0;i<4;i++){
  const active=vehicle?.support===i&&!vehicle.wyrm,locked=!g.rides[i],rest=g.ready[i]>0,disabled=active||locked||rest;
  html+='<button class="ride" data-go="ride'+i+'" '+(disabled?'disabled':'')+'><div class="rideIcon">'+glyph(['car','boat','heli','jet'][i])+'</div><div><b>'+(i+1)+'　'+rigs[i].name+'</b><p>'+rigs[i].hint+'</p></div><span>'+(active?'驾驶中':locked?(g.kills>=g.shipAt[i]?'拾取信标':g.kills+' / '+g.shipAt[i]+' 击退'):rest?ceil(g.ready[i])+'s':'调度 →')+'</span></button>'
 }
 if(guard&&!guard.free)html+=Firefriend.card(g);
 openSheet('fleet',html+'</div><div class="subNote">快艇优先在附近水域下水　 ·　 再次召唤可找回坐骑</div><button class="back" data-go="resume">返回游戏'+(touchUI?'':'　Esc')+'</button></div>')
}
function resultScreen(){
 const g=guard,won=g.ended==='won';if(won){[392,492,587,784,986].forEach((a,i)=>tone(a,a,.62,.115,'triangle',i*.091))}else tone(228,49,.93,.122);
 if(!won)return showRescue();
 const items=[['击退首领',(g.done+(g.dragonWave?1:0))+' 位'],['击退异兽',g.kills],['最高连击','×'+g.best],['战斗用时',minute(g.playTime)],['最终等级','LV '+g.level],['摧毁构件',stats.broken]];
 openSheet('result','<div class="window finalBox"><div class="eyebrow">'+(won?'VICTORY　 /　 守城成功':'DEBRIEF　 /　 防线失守')+'</div><h2>'+(won?'蓉城重见晴空':'再战一次')+'</h2><p>'+(won?'天龙认你为骑手。继续后打开载具调度召唤烬羽。':'最后遭遇 '+(fauna[g.from]?.[0]||'异兽')+'。试试震退、调度载具或换一条强化路线。')+'</p><div class="summary">'+items.map(([n,v])=>'<div><small>'+n+'</small><b>'+v+'</b></div>').join('')+'</div><div class="subNote">'+g.gear.name+'　 /　 '+g.setting.title+'　 /　 积分 '+score.toLocaleString('en-US')+'</div><button class="launch" data-go="'+(won?'again':'start')+'">'+(won?'带着战利品继续':'重新出发')+' <small>ENTER</small></button><div class="otherModes"><button data-go="endless">开启无尽  ∞</button><button data-go="home">主菜单</button></div></div>')
}
function again(){
 const g=guard;if(!g||g.ended!=='won')return;
 g.phase='ready';g.wonCycle=false;g.boss=null;g.bossPos=null;plusLife(g,g.maxHP);g.ward=g.maxWard;g.ended='';g.finish=0;g.safe=2;
 for(let a of [monsters,hazards,podShots])a.length=0;
 syncGuard();closeSheet(true);toast(g.emberPact?(touchUI?'调度载具 · 召唤天龙，走近后骑乘':'按 G 再按 5 召唤烬羽 · 靠近后按 F 骑乘'):'下一轮由你开启，装备全部保留',4.7)
}

