// A single 1–0 tool strip, with both pointer lock and touch controls.
Object.assign(badges,{
 blueprint:'<path d="m10 14 20-8 22 8 20-8v33l-20 8-22-8-20 8Z"/><path class="cut" d="M30 7v31m22-24v30M17 25l7-3m13-3 9 4m-9 4 9 4m13 1 6-3"/>',
 food:'<path d="M6 26q18-27 47-8l6 3 15-11v32L59 31q-28 20-53-5"/><circle class="cut" cx="23" cy="24" r="3"/>',
 blade:'<path d="M17 37 6 43l4 6 12-7 4 5 3-3-10-16-4 3Zm7-8L76 3Q72 15 53 24L29 37Z"/><path class="cut" d="M31 29l26-13"/>',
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
const rideGlyph=i=>i===4?'jeep':i>=15?['boat','heli','jet'][i-15]:i===11?'track':i>=8?'van':'car';
function slotStatus(g,k){
 let inf='∞',i=g.stockPick;
 switch(k){
  case 0:return [g.path,g.gear.name,g.rushMode?inf:g.clip,hexColor(g.gear.color),g.rushMode?'全开':g.reload>0?'装填中':' / '+g.gear.cap];
  case 1:return ['block',blockSet[blockID][0],inf,'#f4ba70','搭建'];
  case 2:return ['nova','裂隙重炮',hasNova(g)?inf:g.trial,'#ffc047',hasNova(g)?'已解锁':g.trial?'试用':'待解锁'];
  case 3:return ['swirl','引力漩涡',inf,'#75eaff','牵引'];
  case 4:return g.blade?['blade','竹影练习刀',inf,'#adf8df','低伤']:['fist','拳头',inf,'#ff9a7b','近身'];
  case 5:return ['crown',plans[0][0],inf,'#ffdc8a','建造'];
  case 6:return ['firstAid','随身急救包',g.rushMode?inf:g.firstAid,'#ff858c','立即使用'];
  case 7:return ['jeep',rideName(4),inf,'#c8f38f','放置'];
  case 8:return [rideGlyph(i),rideName(i),g.rushMode?inf:g.stock[i],'#8bceff','钥匙'];
  case 9:return ['bag','背包','','#ebf3ff','全部']
 }
}
function syncBelt(g){
 const belt=$('belt');
 if(!belt.childElementCount)belt.innerHTML=Array.from({length:10},(_,i)=>'<button type="button" data-slot="'+i+'"><b>'+((i+1)%10)+'</b><i></i><em></em></button>').join('');
 const key=[g.slot,g.blade,g.path,g.gear.name,g.trial,g.rushMode,g.crowns,g.firstAid,g.stockPick,g.stock[g.stockPick],blockID,g.clip,!!vehicle].join('-');
 if(belt.dataset.sig!==key){
   belt.dataset.sig=key;
   for(let i=0;i<10;i++){
     let btn=belt.children[i],a=slotStatus(g,i),zero=a[2]===0&&i!==0;
     if(btn.dataset.icon!==a[0]){btn.children[1].innerHTML=glyph(a[0]);btn.dataset.icon=a[0]}
     btn.style.setProperty('--item',a[3]);btn.children[2].textContent=a[2];
     btn.className=(i===g.slot?'active ':'')+(zero?'empty':'');
     btn.title=((i+1)%10)+'　'+a[1]+(zero?i===2?' · 挑战蛛后解锁':' · 背包查看来源':'');
     btn.setAttribute('aria-label',btn.title);btn.setAttribute('aria-pressed',String(i===g.slot))
   }
   const a=slotStatus(g,g.slot);
   $('gunIcon').innerHTML=glyph(a[0]);
   $('equipment').style.setProperty('--w',a[3]);
 }
 const guide=!race&&g.trialGuide&&!hasNova(g)&&g.phase==='ready'&&!g.free;
 $('learn').hidden=!guide;
 $('battle').classList.toggle('calm',g.phase==='ready');
 if(guide)$('rest').hidden=false;
 const needSwitch=!!g.switchGuide&&!hasNova(g)&&!g.free&&!vehicle&&!isPlacing(g);
 $('switchGuide').hidden=!needSwitch;
 if(needSwitch){
   $('switchKey').hidden=touchUI;
   const name=g.path==='pulse'?'普通手枪':g.gear.name;
   put('switchTip',(touchUI?'点这里换成':'点击或按 1，换成')+'无限子弹的'+name);
 }
}
$('belt').onclick=e=>{
 const el=e.target.closest('[data-slot]');if(!el)return;
 e.preventDefault();bootSound();beltPick(+el.dataset.slot);el.blur()
};
function toolReadout(g){
 if(vehicle?.wyrm){put('kitName','赤焰龙息');put('ammo','∞');put('clipMax',touchUI?'按住攻击':'按住左键');fillID('roundFill',1);$('toolTag').hidden=true;return}
 if(serviceReadout(vehicle))return;
 const [icon,name,n,color,label]=slotStatus(g,g.slot),primary=g.slot===0&&!g.rushMode;
 put('kitName',(g.slot===0?'Lv.'+g.gear.rank+'  ':g.slot===2&&hasNova(g)?'Lv.'+novaRank(g)+'  ':'')+name);
 put('ammo',primary&&g.reload>0?g.reload.toFixed(1)+'s':n);
 put('clipMax',' '+label);
 fillID('roundFill',primary?(g.reload>0?1-g.reload/g.gear.reload:g.clip/g.gear.cap):g.slot===2?(g.novaTime>0?1-g.novaTime/.79:hasNova(g)?1:g.trial/nova.cap):1);
 const tag=$('toolTag');
 tag.hidden=!(g.newTool>0)||touchUI&&now<until;if(g.newTool>0){put('toolTag',name);tag.style.color=color}
 $('equipment').title=isPlacing(g)?'旋转放置角度':g.slot===0?'装填 R':'切回常规武器';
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
 if(freeCursor)return hudPause?'游戏已暂停　点击画面继续':'鼠标已释放　点击画面继续';
 if(!vehicle&&nearCar?.wyrm)return touchUI?'点骑乘 · 烬羽':'F 骑乘天龙 · 烬羽';
 if(vehicle?.wyrm)return airReturnLine(vehicle,g)||(touchUI?' ↑ 上升　降 俯冲　按住攻击喷火':'WASD 飞行　空格 / C 升降　左键喷火　F 落地');
 if(inBreak(player))return touchUI?'按住 ↑ 蹬墙出坑　摇杆选择方向':'按住空格蹬墙出坑　WASD 选择落点';
 const streetHint=!playing(g)&&stationPrompt();if(streetHint)return streetHint;
 if(!vehicle&&!isPlacing(g)&&!g.ended&&g.phase!=='loot'&&(!playing(g)||g.slot===1&&gatePreview)){
    if(nearCar?.rig&&nearCar.support===1)return touchUI?'点上艇 · 破浪快艇':'F 上艇　破浪快艇';
    if(bySpillway(player)&&!player.fly){
       if(g.slot===1&&gatePreview)return gatePreview.count?(touchUI?'点准星补坝':'左键补 '+gatePreview.count+' 块'+(gatePreview.targets.length?'　黄标是其余缺口':'')):(touchUI?'点黄标补坝':'对准黄标　左键修补坝面');
       if(g.slot===1)return touchUI?'点缺口补坝':'木方块　左键搭建或补坝　右键拆除';
       if(stats.fixed<stats.holes&&(player.swim||out>0))return touchUI?'点木方块补坝':player.swim?'2 选木方块补坝　空格上浮':'按 2 选木方块补坝';
       if(player.swim)return touchUI?'按降潜水　↑ 上浮':'按 C 潜水　空格上浮';
       if(g.slot===2)return touchUI?'点闸门泄洪 · 木方块补坝':'瞄准闸门泄洪　2 切换木方块补坝'
    }
    if(!player.swim&&!player.fly&&!playing(g)){
       if(abs(abs(player.x)-15)<2.4&&player.z>=coast-7&&player.z<coast+13.2&&lastArrival===18)return touchUI?'沿栈桥走近快艇':'沿栈桥直走　靠近按 F 上艇';
       if(abs(player.x+2131)<18&&abs(player.z+1223)<12&&!nearCar)return touchUI?'点调度选越野车':'G 调度越野车　入弯前减速';
       if(hypot(player.x+2300,player.z+1383)<21&&g.slot===2)return touchUI?'转身远眺城市':'转身远眺城市　Z 自由飞行'
    }
 }
 if(g.switchGuide&&!hasNova(g)&&!vehicle&&!isPlacing(g))return '';
 if(vehicle){
    const rejoin=airReturnLine(vehicle,g);if(rejoin)return rejoin;
    if(!vehicle.rig&&vehicle.passenger)return vehicle.passenger.name+(vehicle.trip>=12?' · 到站　F 下车送达':' · 再开 '+ceil(12-vehicle.trip)+' 米');
    if(!vehicle.rig&&vehicle.style!==15&&neighbor&&!neighbor.rescuedDown&&abs(vehicle.sp)<3.24&&!playing(g))return (touchUI?'点接人':'Y 接人')+'　'+neighbor.name+' 想搭车　'+(touchUI?'':'F 下车');
    if(typeof vehicleHint==='function'){let s=vehicleHint(vehicle);if(s)return s}
    return def
 }
 if(g.phase==='loot'&&!g.gem)return '靠近金箱挑选新装备　稍后会自动拾取';
 if(player.swim&&!isPlacing(g))return touchUI?'按降潜水　↑ 上浮　鲜鱼可回血':tide.value.x>.1?'空格上浮　C 下潜　命中鱼群可回血':'按 C 潜水　空格跃出水面　鲜鱼可回血';
 if(isPlacing(g))return g.placeHint||(touchUI?'对准落点，可点旋转':'准星选择落点　R 旋转');
 if(g.slot===1)return touchUI?'点按叠放木块，或对准大坝缺口补坝':'木方块　左键搭建或补坝　右键拆除';
 if(g.slot===3)return touchUI?'点准星制造漩涡，再次点击抛出碎片':'左键制造漩涡　聚拢并抛开周围碎块';
 if(g.slot===4)return touchUI?'点击攻击 · 再点第五格切换拳头和练习刀':g.blade?'点击挥刀　再按 5 切换拳头':'点击出拳　再按 5 切换练习刀';
 if(g.slot===2&&g.trial===nova.cap&&!hasNova(g)&&!playing(g)&&g.time<12&&hypot(player.x-courtStart.x,player.z-courtStart.z)<4.6){
    if(touchUI)return '点准星试射重炮 · 左摇杆走进 D4';
    return nearCar?'左键试射重炮　W 进楼　F 上车':'左键试射重炮　1 切换手枪'
 }
 if(neighbor?.rescuedDown>0&&blip(neighbor,player)<3.67)return 'E 救援 · '+neighbor.name;
 if(nearCar&&(!playing(g)||blip(nearCar,player)<3.45)&&blip(nearCar,player)<6.34)return 'F '+(nearCar.driver?'接管':'驾驶')+'　'+(nearCar.rig?rigs[nearCar.support].name:carNames[nearCar.style]);
 if(neighbor&&blip(neighbor,player)<3.8&&g.phase==='ready')return 'E 邀请 '+neighbor.name+' 同行';
 if(g.rushMode&&!playing(g))return '火力全开　0 装备　J 无尽　F2 退出';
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
function openBag(tab=guard?.bagTab||0){
 const g=guard;if(!g||g.ended||gate&&!['pack','pause','fleet'].includes(gate))return;
 g.bagTab=tab;
 const tiles=[];
 const row=(name,shape,desc,amt,tint,action,sel=false,lock=false)=>{
    tiles.push('<button class="invTile'+(sel?' chosen':'')+'" data-go="bag-'+action+'" style="--chip:'+tint+'" '+(lock?'disabled':'')+'><span>'+glyph(shape)+'</span><strong>'+name+'</strong><small>'+desc+'</small><em>'+amt+'</em></button>')
 };
 if(tab===0){
   for(let k of Object.keys(arsenal)){
     const v=gearStats(k,g.level),ok=g.unlocked[k];
     row(v.name,k,ok?v.tag+' · 威力 '+v.hit+(v.pellets>1?'×'+v.pellets:''):v.lo>3?'首领箱 · 上限 '+v.hi+' 级':'升级解锁 · 上限 '+v.hi+' 级',ok?'Lv '+v.rank+' / '+v.hi:'Lv '+v.lo+' 起',hexColor(v.color),'path-'+k,k===g.path&&!g.slot,!ok)
   }
   row('裂隙重炮','nova',hasNova(g)?'威力 '+novaPower(g)+' · 无限充能':'击退蛛后解锁无限版',hasNova(g)?'Lv '+novaRank(g)+' / 10':'余 '+g.trial,'#ffb828','slot-2',g.slot===2,!hasNova(g)&&g.trial===0);
   row('引力漩涡','swirl','吸起并抛出碎片','∞','#7ae9ff','slot-3',g.slot===3);
   row('竹影练习刀','blade','低伤 · 逐块拆除','∞','#8cdcc0','melee-1',g.slot===4&&g.blade);
   row('随身急救包','firstAid','立即恢复 32 生命与 12 护盾',g.rushMode?'∞':g.firstAid,'#ff858c','slot-6',false,!g.firstAid&&!g.rushMode);
   if(g.fishMeals)row('随身鱼干','food','受伤后自动食用 · 每份恢复 9 生命',g.fishMeals,'#88ffcb','meal-0',false,true);
   row('拳头','fist','近身击退','∞','#ff9e79','melee-0',g.slot===4&&!g.blade)
 }else if(tab===1){
   row('木方块','block','边长 1 米 · 可叠放、拆除、补坝','∞','#efb56c','slot-1',g.slot===1);
   row('皇庭国际中心','crown','41 层 · 高 208 米 · 可进楼与拆除','∞','#ffca6e','slot-5',g.slot===5);
   row('去滨河空地','blueprint','到达后已对准空地，可旋转放置','→','#84ead4','site-32',false,!!vehicle||playing(g));
 }else{
   for(let i=4;i<18;i++){
     const n=g.rushMode||i===4?'∞':g.stock[i];
     let t=['越野 · 水面漂浮','低趴 · 后驱','极速 · 跑山','旅行 · 全地形','大型 · 城市客运','工程 · 开挖地形','重型 · 冲撞','重型 · 履带','警灯 · 城市巡游','应急 · 补血','消防 · 水柱灭火','江面 · 漂移','旋翼 · 悬停','飞行 · 高速'][i-4];
     row(rideName(i),rideGlyph(i),n?t:i>=15?'拾取信标或首领奖励':'街头或战斗拾取',n||'未获得',i<10?'#9beccf':i>=15?'#82d8ff':'#ffc676','car-'+i,i===4?g.slot===7:g.slot===8&&g.stockPick===i,!n)
   }
 }
 const tabMarkup=['装备','自由建造','载具钥匙'].map((v,i)=>'<button class="'+(tab===i?'sel':'')+'" data-go="bag-tab-'+i+'">'+v+'</button>').join('');
 openSheet('pack','<div class="window bagBox"><div class="bagTop"><div><div class="eyebrow">INVENTORY　 /　 LV '+g.level+'</div><h2>随身背包</h2></div><button class="bagExit" data-go="resume">返回　0</button></div><div class="bagTabs">'+tabMarkup+'</div><div class="bagTiles">'+tiles.join('')+'</div><div class="bagBottom"><div>'+(vehicle?'下车后可放置建筑和载具':tab?(touchUI?'瞄准空地，点准星放置，点「旋转」调方向。':'选择物品，瞄准空地，左键放置。R 旋转。'):'已获得的路线随等级成长，随时可以换回。')+'<small>∞ 可重复使用　·　数字表示剩余次数</small></div><button data-go="boost">'+(g.rushMode?'恢复常规进度':touchUI?'火力全开':'火力全开　F2')+'</button></div></div>')
}
function bagAction(action){
 const g=guard;if(!g||gate!=='pack')return;
 let [,type,id]=action.split('-');
 if(type==='tab'){openBag(+id);return}
 if(vehicle&&!(type==='path'||type==='slot'&&(id==='2'||id==='6'))){toast(touchUI?'请先点离开载具':'先按 F 离开载具');return}
 if(type==='path'&&g.unlocked[id]){
    const ammo=g.clip,cap=g.gear.cap,cd=g.reload;
    equip(id);g.clip=ceil(g.gear.cap*ammo/cap);g.reload=cd;
    closeSheet(true);g.newTool=.97;return
 }
 let k=+id;
 if(type==='melee'){g.blade=id==='1';closeSheet(true);beltPick(4,true);g.newTool=1.18;return}
 if(type==='site'){closeSheet(true);beltPick(5,true);openAtlas(32);return}
 if(type==='car'){k=+id===4?7:8;if(k===8)g.stockPick=+id}
 closeSheet(true);beltPick(k);g.newTool=1.5
}

