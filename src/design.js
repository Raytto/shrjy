// A single 1–0 tool strip, with both pointer lock and touch controls.
Object.assign(badges,{
 blueprint:'<path d="m10 14 20-8 22 8 20-8v33l-20 8-22-8-20 8Z"/><path class="cut" d="M30 7v31m22-24v30M17 25l7-3m13-3 9 4m-9 4 9 4m13 1 6-3"/>',
 food:'<path d="M6 26q18-27 47-8l6 3 15-11v32L59 31q-28 20-53-5"/><circle class="cut" cx="23" cy="24" r="3"/>',
 rapid:'<path d="m7 17 14 2 6-5h36v6h12v6H55v6l-13 1v12H31V30h-9l-9 10-6-4Z"/><path class="cut" d="M24 22h19M48 22h9"/>',
 storm:'<path d="M3 23 15 16h22v-6h8v6h15v4h19v6H59v5H43l4 11-11 3-3-14H23l-6 11H8l4-14Z"/><path class="cut" d="M18 21h14m14 1h10m-20-3v10"/>',
 arc:'<path d="M7 18h18L19 31l-9-1Zm7 15h10v11H10Zm28-26h12L42 22h13L30 48l6-17H24ZM58 19l10-8v8h8L59 34l4-10h-8Z"/>',
 glaze:'<path d="M5 22 23 16l16 5-2 9-12 1-7 14H8l6-14H5Zm42-4-5-8 7 2 4-8 4 8 7-2-5 8 13-3-4 8 10 3-10 4 3 8-13-5 3 9-6-3-3 8-4-9-8 3 5-10 5-5Z"/>',
 rift:'<ellipse cx="42" cy="26" rx="19" ry="19"/><ellipse cx="42" cy="26" rx="37" ry="8" transform="rotate(-21 42 26)" stroke-width="3.5" stroke="currentColor" fill="none"/><path class="cut" d="M24 32l35-13"/>',
 orbit:'<path d="m5 23 21-9 16-2 4 15-21 7-4 12H9l6-14ZM52 5l6 10 15 2-11 8 1 12-11-7-7 2 3-12-4-10 8 3ZM56 41l12-9 9 4-8 8Z"/>',
 block:'<path d="m41 2 26 12-26 12L15 14ZM14 18l24 11v21L14 38Zm54 0L44 29v21l24-12Z"/>',
 nova:'<path d="M5 22 19 14h34l6-6h9v32h-9l-6-5H30L20 48H10l5-14H5ZM72 10h5v28h-5ZM18 10V6h25v5Z"/><path class="cut" d="M11 24h13m 7-6v14m7-14v14m7-14v14m8-12v11"/>',
 swirl:'<path d="m40 4 14 3-14 2-13 5-4 6q-2 5 7 9l-13 1-6-5 2-9L24 7Zm27 33-14 9-15 2-13-4 18-2 12-6 2-7-7-6 13 1 6 6Z"/><path d="M12 33 7 26l-2 8 6 6h13l41-21 11 3-3-8-9-1L25 32Z"/><circle cx="41" cy="26" r="10"/>',
 fist:'<path d="M22 24V11l8-3v17h3V6h8v18h3V7h8v17h3V10h7v23l-8 8v7H30v-6L17 30v-9h5ZM25 27h17v5H27Z"/>',
 crown:'<path d="M12 46h58v3H12ZM28 43V11l8-2V4h10v5l9 2v32H45V31h-8v12Zm-13 0V20l10-5v28Zm43 0V23h9v20Z"/><circle cx="41" cy="19" r="6" fill="#213d53"/><path d="M40 15h2v4h3v2h-5Z"/>',
 firstAid:'<path d="M21 14V5h38v9h14v32H7V14Zm8 0h22v-4H29Z" fill-rule="evenodd"/><path class="cut" d="M36 18h8v8h9v8h-9v8h-8v-8h-9v-8h9Z"/>',
 jeep:'<path d="M10 36V14l5-6h35l9 13 12 2 4 12h-7a10 10 0 0 0-20 0H35a10 10 0 0 0-20 0H6V19h5Z"/><circle cx="25" cy="36" r="8"/><circle cx="58" cy="36" r="8"/><path fill="#183443" d="M17 12h13v10H17ZM34 12h13l7 10H34Z"/>',
 bag:'<path d="M31 10V4h19v6h6l6 8v27H20V18l6-8ZM11 22h6v21h-6Zm54 0h6v21h-6Z"/><path class="cut" d="M36 10h10M26 29h30v11H26zm3-11h24M41 18v6"/>',
 van:'<path d="M7 34V8H49V16h13l12 11v8h-6a10 10 0 0 0-20 0H33a10 10 0 0 0-20 0Z"/><circle cx="23" cy="36" r="7"/><circle cx="58" cy="36" r="7"/><path class="cut" d="M16 17h24m15 4h6l4 5"/>',
 track:'<path d="M14 26h54l9 9-8 9H14L5 35ZM17 23l8-14h22l8 6h20v5H54v3Z"/><path class="cut" d="M15 35h50"/>'
});
const rideGlyph=i=>['jeep','car','coupe','jeep','coach','shovel','van','track','cruiser','aidvan','rescue','boat','heli','jet'][i-4]||'car';
function slotStatus(g,k){
 if(k===0&&AutoEquip.held(g))return Pack.heldStatus(g,AutoEquip.held(g));
 const a=slotContent(g,k);
 if(a)a[3]=ItemGrade.hud(k===7||k===8?ItemGrade.ride(k===7?4:g.stockPick):ItemGrade.of(a[0]));
 return a
}
function slotContent(g,k){
 let inf='∞',i=g.stockPick;
 switch(k){
  case 0:return [g.path,g.gear.name,g.rushMode?inf:g.clip,hexColor(g.gear.color),g.rushMode?'全开':g.reload>0?'装填中':Online.active?' / '+max(0,FieldNet.ammo(g.path)-g.clip):' / '+g.gear.cap];
  case 1:return ['block',blockSet[blockID][0],inf,'#f4ba70','搭建'];
  case 2:return ['nova','裂隙重炮',hasNova(g)?inf:g.trial,'#ffc047',hasNova(g)?'已解锁':g.trial?'试用':'待解锁'];
  case 3:return ['swirl','引力漩涡',inf,'#75eaff','牵引'];
  case 4:return g.orbMode?OrbTeam.status():['fist','拳头',inf,'#ff9a7b','近身'];
  case 5:return g.planPick===2?['mahjong',plans[2][0],g.mahjong,'#87ffca','摆放']:g.planPick===1?['d4',plans[1][0],inf,'#ffcb69','建造']:['crown',plans[0][0],inf,'#ffdc8a','建造'];
  case 6:return ['firstAid','随身急救包',g.rushMode?inf:g.firstAid,'#ff858c','立即使用'];
  case 7:return ['jeep',rideName(4),inf,'#c8f38f','放置'];
  case 8:return [rideGlyph(i),rideName(i),g.rushMode?inf:g.stock[i],'#8bceff','钥匙'];
  case 9:return ['bag','背包','','#ebf3ff','全部']
 }
}
function syncBelt(g){
 Pack.paint(g);
 const guide=!race&&!vehicle&&!player.stool&&!g.touring&&!g.ended&&g.done<5&&g.phase==='ready'&&!g.free;
 $('learn').hidden=!guide;
 $('battle').classList.toggle('calm',g.phase==='ready');
 if(guide)$('rest').hidden=false;
 const needSwitch=!!g.switchGuide&&!hasNova(g)&&!g.free&&!vehicle&&!isPlacing(g);
 $('switchGuide').hidden=!needSwitch;
 if(needSwitch){
    const at=g.packCells.indexOf('path-pulse'),key=at>=0&&at<10?String((at+1)%10):'';
    $('switchKey').hidden=touchUI||!key;put('switchKey',padActive?'LB':key);
    put('switchTip',(padActive?'长按 LB 选格，':!touchUI&&key?'点击或按 '+key+'，':'点这里')+'换成无限子弹的普通手枪');
 }
}
$('belt').onclick=e=>{
 const el=e.target.closest('[data-slot]');if(!el)return;
 e.preventDefault();bootSound();Pack.pick(+el.dataset.slot);el.blur()
};
function toolReadout(g){
 if(vehicle?.wyrm){put('kitName','赤焰龙息');put('ammo','∞');put('clipMax',touchUI?'按住攻击':'按住左键');fillID('roundFill',1);$('toolTag').hidden=true;return}
 if(serviceReadout(vehicle))return;
 const carried=AutoEquip.held(g);
 const [icon,name,n,color,label]=slotStatus(g,g.slot),primary=g.slot===0&&!g.rushMode&&!carried;
 put('kitName',(g.slot===0&&!carried?'Lv.'+g.gear.rank+'  ':g.slot===2&&hasNova(g)?'Lv.'+novaRank(g)+'  ':'')+name);
 put('ammo',primary&&g.reload>0?g.reload.toFixed(1)+'s':n);
 put('clipMax',' '+label);
 fillID('roundFill',primary?(g.reload>0?1-g.reload/g.gear.reload:g.clip/g.gear.cap):g.slot===2?(g.novaTime>0?1-g.novaTime/.79:hasNova(g)?1:g.trial/nova.cap):1);
 const tag=$('toolTag');
 tag.hidden=!(g.newTool>0)||touchUI&&now<until;if(g.newTool>0){put('toolTag',name);tag.style.color=color}
 $('equipment').title=carried?label+' · '+name:isPlacing(g)?'旋转放置角度':g.slot===0?'装填 R':'切回常规武器';
}
// Keep a heading reference in vehicle coordinates, even if the mouse is looking sideways.
function airReturnLine(c,g){
  if(!c?.rig||c.support<2||!g.boss||g.boss.dead||RigRide.read(c)?.ground)return '';
  const b=g.boss,x=b.x-c.x,z=c.z-b.z,d=hypot(x,z);
  if(d<74)return '';
  const turn=ang(c.a,atan2(x,z)),deg=round(abs(turn)*180/PI),right=turn>0;
  const side=deg<10?'↑ 正前方':(right?'↷ 右转':'↶ 左转')+' '+deg+'°';
  const km=d>=1000?(d/1000).toFixed(1)+' km':round(d/5)*5+' m';
  return (touchUI?'首领':'飞回战区')+'  '+km+'　'+side+(touchUI||deg<10?'':right?'  D':'  A')
}
function promptText(g,def){
 const hint=(id,text)=>{
   const base=id==='main'?'E':'F';
   const key=typeof SceneKeys==='undefined'?base:SceneKeys.label(id,base);
   return key?key+' '+text:text
 };
 if(Takeover.active())return touchUI?'正在接管 · 点取消可离开':'正在接管　'+hint('ride','取消');
 if(freeCursor)return hudPause?'游戏已暂停　点击画面继续':'鼠标已释放　点击画面继续';
 if(!vehicle&&nearCar?.wyrm)return touchUI?'点骑乘 · 烬羽':hint('ride','骑乘天龙 · 烬羽');
 if(vehicle?.wyrm)return airReturnLine(vehicle,g)||(touchUI?' ↑ 上升　降 俯冲　按住攻击喷火':'WASD 飞行　空格 / C 升降　左键喷火　'+hint('ride','落地'));
 if(!Subway.active()&&inBreak(player))return touchUI?'按住 ↑ 蹬墙出坑　摇杆选择方向':'按住空格蹬墙出坑　WASD 选择落点';
 const streetHint=stationPrompt();if(streetHint)return streetHint;
 if(!vehicle&&!isPlacing(g)&&!g.ended&&g.phase!=='loot'&&!playing(g)){
    if(nearCar?.rig&&nearCar.support===1){
      if(nearCar.jinjiang&&player.swim&&player.y<currentAt(nearCar.x,nearCar.z).h-2.32)return '先浮到水面再登船';
      return (touchUI?'点上艇 · ':hint('ride','上艇　'))+(nearCar.jinjiang?nearCar.name:'破浪快艇')
    }
    if(!player.swim&&!player.fly&&!playing(g)){
       if(abs(abs(player.x)-15)<2.4&&player.z>=seaStart-7&&player.z<seaStart+13.2&&lastArrival===18)return touchUI?'沿栈桥走近快艇':'沿栈桥直走　靠近后按提示上艇';
       if(abs(player.x+2131)<18&&abs(player.z+1223)<12&&!nearCar)return touchUI?'点调度选越野车':'G 调度越野车　入弯前减速';
       if(hypot(player.x+2300,player.z+1383)<21&&g.slot===2)return touchUI?'转身远眺城市':'转身远眺城市　Z 自由飞行'
    }
 }
 if(!vehicle&&player.swim&&!isPlacing(g)&&(g.phase!=='loot'||g.gem))return swimmingHint();
 if(g.switchGuide&&!hasNova(g)&&!vehicle&&!isPlacing(g))return '';
 if(vehicle){
    const rejoin=airReturnLine(vehicle,g);if(rejoin)return rejoin;
    if(!vehicle.rig&&vehicle.passenger)return vehicle.passenger.name+(vehicle.trip>=12?' · 到站　'+hint('ride','下车送达'):' · 再开 '+ceil(12-vehicle.trip)+' 米');
    if(!vehicle.rig&&vehicle.style!==15&&neighbor&&!neighbor.rescuedDown&&abs(vehicle.sp)<3.24&&!playing(g))return (touchUI?'点接人':'Y 接人')+'　'+neighbor.name+' 想搭车　'+(touchUI?'':hint('ride','下车'));
    if(typeof vehicleHint==='function'){let s=vehicleHint(vehicle);if(s)return s}
    return def
 }
 if(g.phase==='loot'&&!g.gem)return '靠近金箱拾取首领奖励';
 if(isPlacing(g))return g.placeHint||(touchUI?'对准落点，可点旋转':'准星选择落点　R 旋转');
 if(g.slot===1)return touchUI?'点地面放置木块 · 再点可叠放':'木方块　左键搭建　右键拆除';
 if(g.slot===3)return touchUI?'点准星制造漩涡，再次点击抛出碎片':'左键制造漩涡　聚拢并抛开周围碎块';
 if(g.slot===4)return g.orbMode?OrbTeam.hint():'点击出拳'+(OrbTeam.count?'　'+Pack.shortcut(g,'orb-empty','选择精灵球'):'');
 if(g.slot===2&&g.trial===nova.cap&&!hasNova(g)&&!playing(g)&&g.time<12&&hypot(player.x-courtStart.x,player.z-courtStart.z)<4.6){
    if(touchUI)return '点准星试射重炮 · 左摇杆走进 D4';
    return nearCar?'左键试射重炮　W 进楼　'+hint('ride',boardingVerb(boardingTarget())||'上车'):'左键试射重炮　'+Pack.shortcut(g,'path-pulse','切换手枪')
 }
 if(neighbor?.rescuedDown>0&&blip(neighbor,player)<3.67)return hint('main','救援 · ')+neighbor.name;
 const car=boardingTarget();
 if(car&&(!playing(g)||blip(car,player)<3.45)&&blip(car,player)<6.34){
   const verb=boardingVerb(car);
   if(verb)return hint('ride',verb)+'　'+(car.rig?rigs[car.support].name:carNames[car.style])
 }
 if(!Online.active&&neighbor&&blip(neighbor,player)<3.8&&g.phase==='ready')return hint('main','邀请 ')+neighbor.name+' 同行';
 if(g.rushMode&&!playing(g))return '火力全开　I 背包　J 无尽　F2 退出';
 return def
}
function plusLife(g,amount,title='恢复'){
 let n=min(g.maxHP-g.hp,max(0,round(amount)));
 if(n<=0)return 0;
 g.hp+=n;g.healAnim=1.44;g.healSum=(g.time-(g.healedAt??-10)<.29?g.healSum:0)+n;
 g.healedAt=g.time;g.healName=title;g.bloom=max(.148,g.bloom);
 const v=$('healFloat');put('healFloat','+'+g.healSum+'　'+title);v.classList.remove('gain');v.hidden=false;
 void v.offsetWidth;v.classList.add('gain');
 floatLabel({x:(vehicle||player).x+sin(player.a)*3.6,z:(vehicle||player).z-cos(player.a)*3.6,y:(vehicle||player).y+1.1},'+'+n+' 生命','#8bffb7',.87);
 return n
}
