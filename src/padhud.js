// On-screen legends use physical positions on a standard dual-stick pad.
const PadHud=(()=>{
 const ribbon=document.createElement('div'),wheel=document.createElement('div');
 ribbon.id='padGuide';ribbon.hidden=true;wheel.id='padWheel';wheel.hidden=true;
 document.body.append(ribbon,wheel);
 let hovered=-1,lastMenu='',prevText='',prevOutput='';
 const labels={Enter:'A',Esc:'B',F:'Y',E:'→',I:'↓',G:'↑',M:'View',X:'R3',P:'Menu',H:'Menu',U:'LB+→',J:'LB+↑',Q:'←',V:'LB+←',Z:'LB+↓',R:'B'};
 function key(k){return labels[k]||''}
 const guide=[
  ['步行与互动',['左摇杆 / A','轻推慢走，按住 A 或按下左摇杆跑步'],['右摇杆 / R3','转镜头，按下切换视角'],['X / B','跳跃或上浮 / 下潜或下降'],['Y / →','上下车或骑乘 / 互动、入座、报名'],['↑ / ↓','调度载具 / 背包'],['View / Menu','城市地图 / 暂停']],
  ['工具与建造',['RT / LT','使用 / 按住瞄准，持方块时 LT 拆除'],['LB / RB','轻按切换上一个 / 下一个'],['按住 LB','右摇杆选快捷格，松开 LB 使用'],['B / ←','装填或旋转建筑 / 震退'],['LB + RB','切换携带的伙伴，RT 放出'],['LB + ↑ / ←','提前挑战 / 前往任务地点']],
  ['驾驶与飞行',['左摇杆','转向，飞行时前推加速、后拉减速'],['RT / LT','油门 / 刹车，停稳后倒车'],['A / X','手刹 / 脱困或赛事复位'],['L3 / RB','鸣笛 / 车载攻击，LT + RB 瞄准射击'],['A + LT','停车后按住瞄准，乘客只按 LT'],['X / B','飞行上升 / 下降，骑龙时 RT 喷火'],['LB + → / ↓','计时赛 / 开关漫游飞行']],
  ['菜单与小游戏',['方向键 / A / B','移动焦点 / 确认 / 返回'],['LB / RB','上一项 / 下一项，右摇杆滚动'],['背包 X','选中物品，再按 X 交换位置'],['篮球 / 钓鱼','按住 RT 蓄力或上提，松开出手或下沉'],['球桌 / 街机','左摇杆移动，A 开始或挥拍'],['牌桌','A 选牌，X 提示，Y 出牌，RT 过']]
 ];
 const menuGuides={
   auth:'输入请用键盘　A 确认　B 返回',
   phone:'方向键 选择　A 确认　B 返回　Menu 关闭',
   map:'↑ ↓ 地点　← → 分类　LT / RT 缩放　A 前往　X 标记　Y 预览　B 返回',
   photo:'← → 上下站　A 前往　B 地图',
   pack:'方向键 选格　A 使用　X 交换　Y 操作　B 返回',
   landlord:'← → 选牌　A 确认　X 提示　Y 出牌　RT 不要　B 返回',
   mahjong:'方向键 选牌　A 确认　X 推荐　Y 换牌或出牌　RT 过　B 返回',
   ideas:'使用键盘输入建议　B 返回',
   home:'方向键 选择　A 确认',
   trophy:'方向键 选择　右摇杆 滚动　A 确认　B 返回'
 };
 function menuHint(){
   const mode=gate==='pause'?gate+pausePage:gate==='auth'&&$('onGo')?'welcome':gate||'panel';
   const compact=innerWidth<=760,cacheKey=mode+compact;
   if(cacheKey===lastMenu&&!ribbon.hidden)return;
   lastMenu=cacheKey;
   const str=mode==='map'&&atlasView?.fare&&$('travelBtn')&&!$('travelBtn').hidden?
       (window.parkLanguage.en?'↑ ↓ Place　A Travel　R3 Ride　X Pin　Y View　B Back':'↑ ↓ 地点　A 传送　R3 叫车　X 标记　Y 预览　B 返回'):
       mode==='welcome'?'方向键 选择　A 确认进入　B 返回':
       compact&&mode==='mahjong'?'A 选牌　X 推荐　Y 换或出　RT 过　B 退出':
       compact&&mode==='landlord'?'A 选牌　X 提示　Y 出牌　RT 过　B 退出':
       mode==='pausecontrols'?(compact?'下 A　右 B　左 X　上 Y　·　右摇杆滚动':'右侧四键　下 A　右 B　左 X　上 Y　　　右摇杆 滚动　B 返回'):mode==='pausesettings'?'方向键 选择或调节　A 确认　B 返回':
      menuGuides[gate]??(['club','angling','tennis'].includes(gate)?'':'方向键 选择　A 确认　B 返回');
   ribbon.hidden=!str;
   if(str){
     ribbon.dataset.scene=gate;
     if(ribbon.textContent!==str)ribbon.textContent=str
   }
 }
 function hide(){lastMenu='';ribbon.hidden=true}
 function pressText(el,text){if(el)UI.write(el,text)}
 const keyboardText=new WeakMap();
 function relabel(el,label){
   if(!el)return;
   if(padActive){
     if(!keyboardText.has(el))keyboardText.set(el,UI.original(el));
     pressText(el,label)
   }else if(keyboardText.has(el)){pressText(el,keyboardText.get(el));keyboardText.delete(el)}
 }
 function activity(){
   if(!gate)return;
   const sheet=$('sheet');
   if(gate==='club'){
     relabel($('clubExit'),'返回　B');relabel($('clubReset'),'重来　X');
     relabel($('clubL'),'◀ 左');relabel($('clubR'),'右 ▶');
     relabel(sheet.querySelector('.cL p'),$('clubPower')?
        '左摇杆横向瞄准，上下调力度，按 A 出杆。六颗彩球全部落袋即可。':
        'A 出发，左摇杆左右换道。收集 7 张黄车票，避开红色加班单。')
   }
   if(gate==='tennis'){
     relabel($('tcExit'),'退出 B');relabel($('tcReset'),'重开 X');relabel($('tcHit'),'A 挥拍');
     relabel($('tcL'),'◀ 左');relabel($('tcR'),'右 ▶')
   }
   if(gate==='angling'){
     pressText($('fishBack'),'收竿　'+(padActive?'B':touchUI?'×':'Esc'));
     pressText($('fishHold'),padActive?'按住 RT 或 A 上提':touchUI?'按住屏幕上提':'按住鼠标或空格上提')
   }
   if(gate==='pack'){
     const b=sheet.querySelector('[data-go=boost]');
     if(b&&UI.original(b).startsWith('火力全开'))pressText(b,padActive||touchUI?'火力全开':'火力全开　F2')
   }
   if(gate==='home'){
     relabel(sheet.querySelector('.launch small'),'A');
     relabel(sheet.querySelector('.homeActions ~ p'),'从软件园 D4 出发，沿天府大道一路狂飙。按 LB + ↑ 迎战五轮兽潮。')
   }
   if(gate==='race'){
     const p=sheet.querySelector('.trackIntro');
     if(p)relabel(p,UI.original(p).replace(/按 1 到 6 选路线|点选路线/,'方向键选择路线，A 确认'));
     relabel(sheet.querySelector('[data-go=race-retry]'),'回到检查点　X')
   }
   if(gate==='cup'){
     const p=sheet.querySelector('.cupHint');
     if(p){
        for(const n of p.childNodes)if(n.nodeType===3&&/^(W \/ ↑|左摇杆转向|前推摇杆|摇杆转向)/.test(UI.original(n))){
          relabel(n,'左摇杆转向　RT 加速　LT 刹车或倒车　A 手刹　X 复位　Menu 菜单')
        }
     }
   }
   if(gate==='fleet')pressText(sheet.querySelector('.back'),'返回游戏'+(padActive?'　B':touchUI?'':'　Esc'));
   if(gate==='desk'||gate==='parkLift'){
     const back=sheet.querySelector('.back,.exit');
     if(back)relabel(back,UI.original(back).replace('Esc','B'))
   }
 }
 function refresh(){
   hide();activity();
   const on=padActive;
   for(const [selector,p,k] of [['#atlasQuick kbd','View','M'],['#push kbd','←','Q'],['#summon kbd','↑','G'],['#interact kbd','Y','E'],['#talk kbd','→','G']]){
      pressText(document.querySelector(selector),on?p:globalThis.parkDesktop?.keyLabel(k)??k)
   }
   pressText($('learn').querySelector('span'),on?'LB + ↑ 提前挑战，赢取装备和载具':'按J开启挑战，赢取武器和载具');
   const mapKey=globalThis.parkDesktop?.keyLabel('M')??'M';
   $('atlasQuick').title=on?'城市地图 View':'城市地图 '+mapKey;
   $('helpGuard').title=on?'暂停 Menu':'暂停 H';
   if(gate==='pack')pressText($('packStatus'),on?'A 使用　X 交换　Y 操作　B 返回':touchUI?'轻点使用，按住拖动换位':'点击使用，拖动换位');
   if(gate==='map')pressText($('mapFine'),on?'虚线为最后一段步行':touchUI?'点选地标  ·  虚线为最后一段步行':'方向键切换  ·  '+mapKey+' 返回  ·  虚线为最后一段步行');
   if($('metroExit'))pressText($('metroExit'),on?'B　出站 ↑':'Q　出站 ↑');
   syncLook();cup()
 }
 function cup(){
   const list=document.querySelectorAll('.cp-keys kbd'),s=padActive?['RT','R3','X','Menu']:['W / ↑','X','R','U'];
   list.forEach((el,i)=>pressText(el,s[i]))
 }
 function restorePause(){
   const sheet=$('sheet'),box=sheet.querySelector('.controlList');
   if(box)box.outerHTML=pauseHelp();
   for(const el of sheet.querySelectorAll('kbd[data-kb]'))el.textContent=el.dataset.kb;
   const button=$('playNow');
   if(button&&Online.hosted&&(guard?.awaitStart||Online.active))Online.menu(guard,true);
   else if(button&&guard?.awaitStart){
     for(const child of button.childNodes)if(child.nodeType===3)child.nodeValue='点击开始游戏';
     pressText(sheet.querySelector('.lockTip'),'点击框外或按手柄 A 开始，Esc 暂停并释放鼠标。')
   }
   const title=$('pauseTitle');
   if(button&&!guard?.awaitStart)pressText(button.querySelector('kbd'),'Esc');
   const label=touchUI?'触屏操作':'按键说明';
   const help=sheet.querySelector('[data-go=page-controls]');
   if(help)help.innerHTML=pauseIcon('controls')+label;
   if(title&&pausePage==='controls')title.innerHTML=pauseIcon('controls')+label
 }
 function wheelShow(r){
   if(wheel.hidden){
     hovered=-1;wheel.replaceChildren();
     for(const [i,el] of Array.from($('belt').children).entries()){
       const cell=document.createElement('div');
       cell.className='padSlot';cell.style.setProperty('--angle',i*36+'deg');
       const icon=el.children[1].cloneNode(true);cell.append(icon);
       // The tenth button opens the inventory. It has an icon and a title
       // but no stack counter, unlike the nine item slots.
       const value=document.createElement('small');value.textContent=el.querySelector('em')?.textContent??'';
       cell.append(value);cell.style.setProperty('--item',el.style.getPropertyValue('--item'));
       cell.classList.toggle('spent',el.classList.contains('empty'));
       cell.classList.toggle('chosen',el.classList.contains('active'));
       wheel.append(cell)
     }
     const center=document.createElement('div');center.id='padChoice';
     const title=document.createElement('strong'),desc=document.createElement('small');
     title.textContent='快捷栏';desc.textContent='右摇杆选择　松开 LB 使用';
     center.append(title,desc);wheel.append(center);
     wheel.hidden=false
   }
   if(hypot(r.x,r.y)<.19)return;
   const i=(round(atan2(r.x,-r.y)/TAU*10)+10)%10;
   if(i===hovered)return;
   if(hovered>=0)wheel.children[hovered].classList.remove('padPick');
   hovered=i;
   wheel.children[i].classList.add('padPick');
   const title=$('belt').children[i].title.replace(/^\d　/,'').split(' · ')[0];
   $('padChoice').firstChild.textContent=title||'空位';
   $('padChoice').firstChild.style.color=$('belt').children[i].style.getPropertyValue('--item')
 }
 function wheelClose(){
   const result=hovered;hovered=-1;
   if(!wheel.hidden)wheel.hidden=true;
   return result
 }
 const road=()=>!!vehicle&&!vehicle.wyrm&&(!vehicle.rig||vehicle.support<2);
 function boatHelp(c){
   if(c?.parkId&&c.parkSeat)return window.parkLanguage.en?'RT / LT Paddle with crew　[Y] Disembark':'RT / LT 协力划桨　[Y] 下船';
   if(c?.parkId)return window.parkLanguage.en?'RT / LT Row　LS Steer　A Stop　[Y] Disembark':'RT / LT 划桨　左摇杆转向　A 刹停　[Y] 下船';
   const kayak=c.jinjiang==='kayak';
   if(window.parkLanguage.en)return (kayak?'RT / LT Paddle forward / back':'RT / LT Forward / reverse')+'　LS Steer　A Stop　[Y] Disembark';
   return (kayak?'RT / LT 前划或倒划':'RT / LT 前进或倒航')+'　左摇杆转向　A 刹停　[Y] 下船'
 }
 function explain(str,car){
   if(!str||typeof str!=='string')return str;
   if(str.includes('鼠标已释放'))return 'Menu 继续游戏';
   if(str.includes('按住空格蹬墙'))return '按住 X 蹬墙出坑　左摇杆选择落点';
   if(str.includes('试射重炮'))return nearCar?'RT 使用　左摇杆进楼　Y '+(boardingVerb(boardingTarget())||'上车'):'RT 使用　LB / RB 换工具　长按 LB 选格';
   if(str.includes('按住 Shift 慢走'))return '左摇杆移动　A 奔跑　→ 互动　Menu 帮助';
   if(str.includes('空格 / C')&&vehicle)return vehicle.wyrm?'左摇杆飞行　X / B 升降　RT 喷火　Y 降落':'左摇杆飞行　X / B 升降　RT 使用　Y 离开';
   if(str.includes('W / ↑')&&car){
     if(vehicle?.jinjiang)return boatHelp(vehicle);
     if(Online.me?.ride?.seat>0)return 'LT 瞄准　RB 开火　Y 下车';
     return 'RT 加速　LT 刹车或倒车　A 手刹　'+(race?'X 复位':'停车 A + LT 瞄准　Y 下车')
   }
   if(shootout&&str.includes('换工具'))return '右摇杆瞄准　RT 蓄力投篮　LB / RB 换工具离场';
   if(str.includes('[ / ]')||str.includes('Shift + 1 / 2 / 3'))
     return window.parkLanguage.en?'LB + RB Cycle companions　RT Deploy':'LB + RB 选择伙伴　RT 放出';
   return str.replace(/Shift\s*\+\s*[123]/g,'LB + RB').replace(/Shift\s*\+\s*V/g,'→')
     .replace(/WASD|A\s*\/\s*D/g,'左摇杆').replace(/鼠标/g,'右摇杆')
     .replace(/左键/g,car?'RB':'RT').replace(/右键/g,'LT')
     .replace(/空格/g,car?'A':'X').replace(/(?:按\s*)?1 返回武器/g,'长按 LB 选工具')
     .replace(/(?:按\s*)?2 切换木方块/g,'长按 LB 选木方块').replace(/F2 退出/g,'Menu 退出')
     .replace(/(^|[\s，、。按或用松开])([WEFRQIGXMVJUZYHTNC])(?=$|[\s，。！、]|上车|坐车|抢车|驾驶|开局|入座|投球)/g,(m,a,b,idx,text)=>{
       if(text.slice(idx+m.length).trimStart().startsWith('区'))return m;
       if(b==='C')return a+'B';
       if(b==='R')return a+(car||race?'X':'B');
       if(b==='W')return a+(car?'RT':'左摇杆');
       if(b==='Y')return a+'L3';
       if(b==='N'||b==='T')return a+'View';
       return a+(key(b)||b)
     })
 }
 const relevant=new Set(['promptBar','teach','centerTip','supportNews','clipMax','siteHint','postNote','lapBack','lapSelect','rideCall','placeTip','taskTip','roundName','mapFine']);
 function format(id,t){
   if(!padActive||!relevant.has(id)||!t)return t;
   if(id==='mapFine'&&t.includes('方向键'))return '虚线为最后一段步行';
   const car=road();
   if(id!=='promptBar')return explain(t,car);
   const kind=vehicle?.jinjiang?vehicle.jinjiang+':'+Number(window.parkLanguage.en):Number(car);
   const k=kind+':'+Number(Online.me?.ride?.seat>0)+':'+Number(!!shootout)+':'+Number(!!nearCar)+':'+Number(!!race)+':'+t;
   if(k!==prevText){prevText=k;prevOutput=explain(t,car)}
   return prevOutput
 }
 return {boatHelp,guide,key,menuHint,hide,refresh,activity,restorePause,format,cup,wheel:wheelShow,wheelClose}
})();
