function pauseMain(g){
 if(Online.hosted&&(g.awaitStart||Online.active))return Online.menu(g);
 const look=!g.awaitStart&&!Online.active&&!Online.arena&&!race&&g.hp>0?
   '<button type="button" class="pauseIdea" data-go="solo-look">'+pauseIcon('person')+'定制形象</button>':'';
 const chooser=Online.hosted?'<button type="button" class="pauseIdea" data-go="mode-pick">'+pauseIcon('gamepad')+'返回模式选择</button>':'';
 const label=g.awaitStart?(padActive?'开始游戏':'点击开始游戏'):touchUI?'点击按钮返回世界':'继续游戏';
 const opt=(action,title)=>'<button type="button" class="uiAlt" data-go="page-'+action+'">'+pauseIcon(action)+title+'</button>';
 const note=touchUI?'':padActive?(g.awaitStart?'手柄已就绪，按 A 进入街区，Menu 暂停。':''):g.lockRetry?'浏览器未锁定鼠标，点击上方按钮重试。':g.awaitStart?'点击框外或按手柄 A 开始，Esc 释放鼠标，点击画面继续。':'';
 const title=window.parkDesktop?(window.parkLanguage.en?'Wreck Chengdu':'守护软件园'):'天府GTA';
 return '<header class="pauseTop"><h2 id="pauseTitle">'+(g.awaitStart?title:cursorPanel?'单人爽打':'已暂停')+'</h2>'+Mahjong.balance()+'<span translate="no">'+pauseIcon('pin')+placeName(vehicle||player)+'</span></header>'+
   '<button type="button" class="uiAction" id="playNow" data-go="resume">'+pauseIcon('play')+label+(g.awaitStart||padActive?pauseKey('Enter'):'')+'</button>'+
   (note?'<div class="lockTip" role="status">'+note+(g.lockRetry&&!padActive?'<button type="button" data-go="unlocked">不锁定鼠标继续</button>':'')+'</div>':'')+
   '<div class="pauseGrid">'+opt('travel','快速传送')+opt('controls',padActive?'手柄操作':touchUI?'触屏操作':'按键说明')+opt('street','街区与装备')+opt('settings','游戏设置')+'</div>'+
   (look&&chooser?'<div class="pauseExtras">'+look+chooser+'</div>':look+chooser)+
   (window.parkDesktop?.row()||'<div class="pauseExtras"><button type="button" class="pauseIdea" data-idea>'+pauseIcon('idea')+'提出建议和脑洞</button>'+document.querySelector('#splash [data-language]').outerHTML+'</div>')
}
function pauseStreets(g){
 const trip=!playing(g)&&g.phase!=='loot'?pauseOption('race-menu','城市计时赛','U'):g.phase==='infinite'?pauseOption('retire','结束无尽'):pauseOption('resume',g.phase==='loot'?'继续拾取':'回到挑战');
 return '<p class="runLine">LV '+String(g.level).padStart(2,'0')+'　·　击退 '+g.kills+'　·　守住 '+g.done+'/'+captains.length+' 轮<br>'+Leisure.stats(g)+'　空瓶 '+(g.emptyBottles||0)+'</p>'+
   '<div class="pauseGrid">'+pauseOption('street-map','城市地图','M')+pauseOption('bag','装备背包','I')+pauseOption('move3','调度载具','G')+
   pauseOption('trophy','街区成就','F4')+trip+pauseOption('cam','切换视角','X')+'</div>'+
   '<button class="boostMode" data-go="boost">'+pauseIcon('cube')+(g.rushMode?'返回常规进度':'火力全开 · 作弊')+pauseKey('F2')+'</button>'+
   '<section class="districtIntro"><h3>天府GTA</h3><em>怪兽打完了，办公室也没了。周一照常上班。</em>'+
   '<p>本来是来软件园打怪的。打完回头一看，站在街对面都能看见自己的工位了。外墙能打穿，楼板会碎，柱子撑不住了，整栋楼都可能塌。</p>'+
   '<p>我们照着地图数据，把成都天府软件园、金融城和环球中心一带搬进了游戏。玩起来有点像把 GTA 和 Minecraft 放进了成都。你可以搭东西，去龙泉山赛车，或者在锦江边钓鱼。要是钓上来一张麻将桌，就地摆好，开打四川麻将。</p></section>'
}
const thumbAimHelp=['左侧瞄准','轻点切换，按住拖动转向，右手可同时开火'];
const sceneActionHelp=['E F R T G','F 上下车或抢车，E 坐出租车。其他互动从 E 起，跳过已占用的键'];
const companionHelp=['[ / ]','切换伙伴，左键放出'];
function pauseHelp(){
 const groups=Online.active?[
   ['联机街区',...(padActive?[
     ['← / Menu','打开手机 / 菜单，街区仍在运行'],['左摇杆 / 右摇杆','移动 / 转镜头，按下右摇杆切换视角'],
     ['Y / →','上下车 / 与街区互动'],['LT / RT / B','步行瞄准 / 射击 / 换弹'],['RB / LT','车上 RB 射击，乘客 LT 瞄准，停车后按 A + LT 瞄准'],['↑ / ↓','个人车库 / 装备背包'],['LB / RB','切换快捷格，按住 LB 用右摇杆选择'],
     ['View / LB + →','查看地图 / 报名赛车'],['A / B','菜单内确认 / 返回，按 Menu 关闭手机']
   ]:touchUI?[
     ['右下角手机','接单、约局、打车或补给'],['左摇杆 / 右侧画面','移动 / 拖动转向'],thumbAimHelp,
     ['载具 / 互动','上下车 / 靠近目标后按提示互动'],['驾驶','左右滑动方向盘，右侧踩油门，按住刹车可倒车'],['准星 / 快捷格','点快捷格选道具，点背包图标开关背包'],
     ['小地图 / 手机载具','标记路线 / 购买或调度载具'],['右上角菜单','街区仍在运行，可在此保存并退出']
   ]:[
     ['P / 手机','接单、约局、打车、补给'],['WASD / Shift','快跑 / 按住 Shift 慢走，驾驶默认全速'],sceneActionHelp,['M / X','地图 / 切换视角'],
     ['右键 / 左键 / R','按住瞄准 / 射击 / 换弹'],['1 / 0 或 I','拳头 / 背包'],['2 – 9','使用快捷格，拖动背包物品换位'],companionHelp,['U / G','报名赛车 / 个人车库'],['Esc / H','打开菜单，世界继续运行']
   ])],
   ['从第一单开始',['蓉城跑腿','步行也能送件，靠近取送点自动交接'],['装备商店','全部弹药用完且买不起手枪弹时，可领 8 发应急弹药'],['街坊','标记朋友的位置，或发起车赛和牌局']]
 ]:padActive?PadHud.guide:touchUI?[
   ['移动与互动',['左手摇杆','轻推慢行，推满全速'],thumbAimHelp,['右侧画面','拖动转向，点准星使用'],['背包','点背包图标展开，拖动道具到前五格'],['钓鱼','面朝开阔水面，长按上提，松开下沉']],
   ['出行与建造',['调度','选择载具，靠近后点上车'],['驾驶','左右滑动方向盘，右侧踩油门，按住刹车可倒车'],['飞行','用摇杆转向，按升降键调整高度'],['建造','选建筑后旋转，点准星放置'],['伙伴','点背包携带格，再向空地投出']]
 ]:[
   ['移动与视角',['WASD / Shift','默认快跑，按住 Shift 慢走'],['鼠标','转动视角'],['空格 / C','跳跃、上升 / 下降'],['X / Z','切换视角 / 漫游飞行'],['Esc / L','暂停 / 只释放鼠标']],
   ['道具与互动',sceneActionHelp,['左键 / 右键','使用 / 按住瞄准，持方块时拆除'],['1 / 0 或 I','拳头 / 背包'],['2 – 9','使用快捷格，拖动背包物品换位'],['Q / R','震退 / 装填或旋转'],companionHelp],
   ['出行与竞速',['W / ↑','驾驶加速，S 刹车或倒车'],['G','调度载具'],['M / U','城市地图 / 计时赛'],['空格 / R','手刹 / 脱困或复位'],['B / T / N','D 区 / 龙泉山 / 外港'],['V / Q','站台投球 / 离开地铁']],
   ['街区与挑战',['J','提前开始挑战'],['F2 / F3','火力全开 / 性能面板'],['F4 / O','街区成就 / 声音'],['按住 / 松开','钓鱼时上提 / 下沉'],['H / P','暂停或继续']]
 ];
 const label=!padActive&&!touchUI&&globalThis.parkDesktop?globalThis.parkDesktop.keyLabel:s=>s;
 return '<div class="controlList">'+groups.map(([title,...rows])=>'<section><h3>'+title+'</h3>'+rows.map(([key,text])=>'<div><b>'+label(key)+'</b><span>'+label(text)+'</span></div>').join('')+'</section>').join('')+'</div>'
}
