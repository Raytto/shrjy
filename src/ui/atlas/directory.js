let atlasView=null;
function closeCityView(){atlasView?.guide?.dispose();atlasView?.dispose();atlasView=null}
function openAtlas(index=null,home=false,bossOnly=false,quote=false,initialKind=''){
 if(director||guard?.ended||gate&&!['pause','map','home'].includes(gate)&&!(gate==='phone'&&(Online.active||Online.solo)))return;
 if(gate==='home'){beginGame(false,0,true);fromAtlas=true;home=true}
 closeCityView();
 $('hud').hidden=!touchUI;if(guard){$('battle').hidden=$('marks').hidden=true}
 const c=vehicle||player,P=AtlasPlaces,en=window.parkLanguage.en;
 const net=typeof Online!=='undefined'&&Online.active;
 const curb=!!(MotorNet.curb.waiting()||!net&&MotorNet.curb.changing());
 const phoneVenue=net&&gate==='phone'&&index!=null;
 P.sync();
 P.refreshFood();
 for(const p of P.all)if(p.d.placed&&P.live(p)){
   const fit=MapLanding.beside(p.d.target);
   p.d.blocked=!fit;
   if(fit)Object.assign(p.d,fit);
   p.d.hint=fit?'已摆放的牌桌 · 靠近后入座或收回':'牌桌周围暂无可用落点'
 }
 const rows=P.all.filter(P.live),dist=p=>hypot(c.x-p.d.a,c.z-p.d.b);
 rows.sort((a,b)=>dist(a)-dist(b)||a.d.id-b.d.id);
 const tabs=[
   ['全部','All',()=>true],
   ['地标','Sights',p=>p.kind==='landmark'],
   ['成都新景','City tours',p=>p.d.cityLandmark&&!p.d.roadStop],
   ['立交隧道','Bridges',p=>p.kind==='highway'],
   [net?'功能点':'载具',net?'Services':'Cars',p=>[0,2,4,18,27,30,31].includes(p.d.id)||p.kind==='race'||net&&['dealer','shop','fuel','charge','wash','hospital','clothes'].includes(p.kind)],
   ['玩法','Play',p=>[0,2,4,7,11,17,18,21,27,29,30,31,32,34,35].includes(p.d.id)||p.d.sportsSpot||p.d.activity||p.kind==='gym'||p.kind==='dance'||p.d.local&&!p.d.hospital&&!p.d.cityLandmark],
   ['地铁','Metro',p=>p.kind==='metro'],
   ['未到访','New',p=>!p.d.local&&!atlasLog.has(p.d.id)]
 ];
 // A route is a view of the original stops. Don't add duplicate places or
 // alter their stable addresses, discovery status, entrances or taxi fares.
 const spine=new Set([1600,1602,1701,1700,20,33,15,16,14,17,11,10,53,7,19,3,2,24,25,26,1751,1753,1754,
   1630,1631,1633,1634,1635,1637,1639,1640,1641,1642,1643]);
 const along=p=>spine.has(p.d.id)||p.d.id>=1610&&p.d.id<=1626||p.d.id>=1650&&p.d.id<=1667;
 const kinds=['race','fish','hotpot','tea','tiles','gym','dance','pool','basket','ping','beach','tennis','other'];
 if(net)kinds.unshift('monster','hospital','shop','dealer','fuel','charge','wash');
 else kinds.unshift('hospital','fuel','charge');
 let hunt=0;
 kinds.unshift('avenue','food','clothes');
 const fine=k=>k==='food'?AtlasFood.matches:k==='avenue'?along:k==='monster'?p=>p.kind==='monster'&&(!hunt||(hunt===1?!!p.d.bounty.count:!p.d.bounty.count)):k==='other'?p=>quickStops.some(([i])=>i===p.d.id)||p.d.id===18:p=>p.kind===k;
 const filters='<div id="atlasTabs" role="group" aria-label="'+(en?'Filters':'筛选地点')+'">'+tabs.map(([title,word,fn],idx)=>
   '<button data-filter="'+idx+'" aria-pressed="'+(idx===0)+'"'+(rows.some(fn)?'':' disabled')+'>'+(en?word:title)+'</button>').join('')+'</div>'+
   '<div id="mapKinds" role="group" translate="no">'+kinds.map(k=>'<button data-kind="'+k+'" aria-pressed="false"'+(rows.some(fine(k))?'':' disabled')+'>'+AtlasMarks.icon(k)+(k==='other'?(en?'Quick':'常用'):P.label(k))+'</button>').join('')+'</div>';
 const list=rows.map(p=>{
   const d=p.d;
   return '<button data-site="'+d.id+'" class="placeRow" translate="no">'+AtlasMarks.icon(p.kind)+'<strong>'+d.name+'</strong>'+(d.bounty?BossAtlas.listMark(d.bounty):'')+'<small>'+
     (atlasLog.has(d.id)?'<i>✓</i>':'')+StreetNav.metres(dist(p))+'</small></button>'
 }).join('');
 const tool=(id,label,glyph)=>'<button id="'+id+'" title="'+label+'" aria-label="'+label+'">'+glyph+'</button>';
 const aim='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4m11 7h-4M1 12h4m7 7v4"/></svg>';
 const map='<div class="chart"><canvas id="atlasCanvas"></canvas>'+
   '<div class="chartTools" translate="no">'+tool('mapOverview',en?'City view':'全城总览',en?'City':'全城')+
   tool('mapPick',en?'Choose a point':'点击地图任意位置',en?'Drop pin':net||curb?'自由选点':'选点传送')+
   '<button type="button" id="mapSearch" aria-controls="roadSearch" aria-expanded="false">'+(en?'Search':'搜路')+'</button>'+
   '<button type="button" id="guideOpen" aria-controls="atlasGuide" aria-expanded="false">'+(en?'Guide':'天府导览')+'</button>'+
   '<button id="mapTour" type="button" aria-pressed="false"></button></div>'+
   '<button type="button" id="atlasClose" aria-label="'+(en?'Close map':'关闭地图')+'" title="'+(en?'Close map':'关闭地图')+'">×</button>'+
   '<section id="roadSearch" translate="no" hidden><div><input id="roadName" type="search" spellcheck="false" autocomplete="off" maxlength="42" aria-label="'+(en?'Road or landmark':'道路或地标')+'" placeholder="'+(en?'Road or landmark':'找道路、桥梁、地标…')+'"><button type="button" id="roadClose" aria-label="'+(en?'Close search':'关闭搜索')+'">×</button></div><div id="roadMatches"></div></section>'+
   '<div class="mapNorth" aria-hidden="true">N<i></i></div><div class="zoomKeys" translate="no">'+
   tool('mapLocate',en?'My position':'回到我的位置',aim)+tool('mapPlus',en?'Zoom in':'放大','+')+tool('mapMinus',en?'Zoom out':'缩小','−')+'</div>'+
   '<details class="cdCredit" translate="no"><summary>© OpenStreetMap contributors · ODbL 1.0 · Overture Maps Foundation <b>ⓘ</b></summary>'+
   '<div><strong>'+(en?'Map data':'地图数据')+'</strong><p>© OpenStreetMap contributors · ODbL 1.0 · openstreetmap.org/copyright</p>'+
   '<p>Longquan · produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.</p>'+
   '<p>Overture Maps Foundation · Buildings · 2026-12-16<br>docs.overturemaps.org/attribution</p>'+
   '<p>Qian Shi et al. (2023) · East Asian building footprints · CC BY 4.0<br>doi.org/10.5281/zenodo.8174931<br>creativecommons.org/licenses/by/4.0</p>'+
   '<p>Yecheng Zhang, Huimin Zhao &amp; Ying Long · CMAB · CC BY 4.0<br>doi.org/10.6084/m9.figshare.27992417.v2</p>'+
   '<p>Wanben Wu · CNBH-10 m · CC BY 4.0<br>doi.org/10.5281/zenodo.7923866</p>'+
   '<p>Yue Zheng et al. (2026) · CBMF · CC BY 4.0<br>doi.org/10.5281/zenodo.18595960<br>'+
   (en?'Heights from 3D-gloBFP':'高度取自 3D-gloBFP')+' · doi.org/10.5281/zenodo.11397014</p>'+
   '<p>'+(en?'Projected, clipped and simplified for play. Missing heights are estimated. Map database under ODbL 1.0.':'轮廓经投影、裁剪、简化和游戏避让。缺失高度为估算值。衍生地图数据库采用 ODbL 1.0。')+
   '<br>opendatacommons.org/licenses/odbl/1-0</p></div></details>'+
   '<div id="mapLevels" translate="no" role="group" aria-label="'+(en?'Road level':'道路层级')+'" hidden style="position:absolute;left:12px;bottom:28px;max-width:calc(100% - 85px);z-index:4"></div>'+
   '<div class="chartNotice" id="mapNote" hidden translate="no"></div></div>';
 openSheet('map','<div class="citySheet" role="dialog" aria-modal="true" aria-label="'+(en?'Chengdu map':'成都地图')+'">'+map+
 '<div class="indexPlaces" id="atlasGuide"><div class="atlasTop"><div class="atlasHeading"><div><div class="eyebrow">CHENGDU　 /　 探索 '+stampBoard()+'</div><h2 id="atlasTitle">天府导览</h2></div>'+
 '<button class="dismiss" id="guideList" hidden translate="no">'+(en?'‹ Places':'‹ 地点列表')+'</button>'+
 '<button class="dismiss" id="guideFold" translate="no">'+(en?'Collapse':'收起')+'</button></div>'+filters+(net?BossAtlas.controls():'')+
 '<button id="mapGroup" hidden translate="no"></button></div><div id="siteRows">'+list+'</div>'+
 '<div class="atlasActions"><div class="selectedRow"><strong id="placeTitle"></strong><span id="placeDist"></span></div><div id="siteHint"></div><button class="launch" id="travelBtn" translate="no">前往街面</button><div class="otherModes"><button id="pinBtn">地图标记</button><button id="canFly">航拍视角</button><button type="button" id="mapRaceSignup" class="cupGo" translate="no" hidden>'+(en?'Race entry':'参赛传送')+'</button><button translate="no" id="driveHere" type="button" hidden>'+(en?'Drive here':'自驾漫游')+'</button></div><div class="mapFine" id="mapFine"></div></div></div></div>');
 let shown=rows,mapRows=rows,filter=0,kind='',group=null;
 const roam=$('mapTour'),launch=$('driveHere');
 const calm=!net&&!curb&&guard?.phase==='ready'&&!guard.free&&!race&&!Takeover.active()&&!Leisure.current()&&!Subway.active();
 roam.hidden=!calm;
 function refreshTour(){
   const on=!!guard?.touring;
   roam.setAttribute('aria-pressed',String(on));
   roam.textContent=on?(en?'Tour ✓':'漫游中'):(en?'Tour':'自由漫游');
   roam.title=on?(en?'Resume the auto challenge timer':'恢复自动挑战倒计时'):(en?'Pause auto challenge until you choose to fight':'暂停自动挑战，随时可手动开战')
 }
 refreshTour();
 roam.onclick=()=>{
   if(!calm)return;
   guard.touring=!guard.touring;refreshTour();
   const msg=$('mapNote');
   msg.textContent=guard.touring?(en?'Auto challenge paused':'自由漫游 · 已暂停自动挑战'):(en?'Auto challenge restored':'已恢复自动挑战倒计时');
   msg.hidden=false;const label=msg.textContent;
   setTimeout(()=>{if(msg.textContent===label)msg.hidden=true},2700)
 };
 launch.onclick=()=>{
   const d=P.site(atlasChoice);
   if(!d||d.blocked||launch.hidden||launch.disabled||!calm||!(d.roadStop||d.drivable))return;
   const previous=vehicle;
   bootSound();exitAtlas(true);warpDistrict(d.id);
   if(!CDRoads.traffic.tour(d,previous))toast(en?'Arrived on foot · No safe space for a car':'已步行抵达，附近暂无安全停车空间')
 };
 const buttons=Array.from($('siteRows').children);
 const guide=atlasGuide(initialKind==='food'||bossOnly&&net&&index==null?'list':index!=null&&!home?'detail':'');
 const hiring=quote||!!MotorNet.curb.waiting();
 const fare=curb||(net||Online.solo||vehicle)&&!Online.arena&&!race?atlasFare($('atlasCanvas').parentElement,en,hiring,guideTo):null;
 $('travelBtn').hidden=net||curb;
 function choose(i,focus=false,members=null,bare=false){
   if(fare?.busy)return;
   fare?.reset();
   const p=P.get(i);
   if(!P.live(p))return;
   if(p.d.custom&&p.d.blocked&&!fare){
     $('mapNote').textContent=p.d.hint;$('mapNote').hidden=false;
     return
   }
   if(members)guide.browse();
   else if(fare&&bare){if(guide.mode!=='dock')guide.fold()}
   else guide.detail();
   select(i,focus,members);
   if(!focus&&!members)atlasView.reveal(p);
   if(!members)fare?.select(p)
 }
 let byLatitude=false;
 const northFirst=(a,b)=>(+(b.d.id===1600)-+(a.d.id===1600)||a.d.b-b.d.b||a.d.id-b.d.id);
 function select(i,focus=false,members=null){
   const p=P.get(i);if(!P.live(p))return;
   if(members||group&&!group.includes(p)){
     group=members;apply(false)
   }
   const d=p.d,inFight=playing(guard)&&!guard.rushMode;
   atlasChoice=i;
   for(const b of buttons){
     const selected=Number(b.dataset.site)===i;
     b.classList.toggle('picked',selected);b.setAttribute('aria-pressed',String(selected));
     if(selected&&!b.hidden){
       const list=$('siteRows');
       if(b.offsetTop<list.scrollTop||b.offsetTop+b.offsetHeight>list.scrollTop+list.clientHeight)
         list.scrollTop=b.offsetTop-list.clientHeight*.38
     }
   }
   $('placeTitle').textContent=d.name;
   const levels=MapLanding.levels(p),panel=$('mapLevels');
   panel.replaceChildren();panel.hidden=levels.length<2;
   if(!panel.hidden)levels.forEach((level,index)=>{
     const b=document.createElement('button'),selected=abs(level.y-d.feet)<2.38;
     b.type='button';b.textContent=level.kind;b.title=level.name;
     b.style.cssText='margin:2px;padding:7px 10px;min-height:34px;border-radius:7px;font-weight:750;font-size:13px;box-shadow:0 1px 6px #061c2b85;'+
       (selected?'background:#73e3cf;color:#132d36;border:1px solid #c2fff3':'background:#102337ee;color:#effffa;border:1px solid #82a2b4');
     b.setAttribute('aria-pressed',String(selected));
     b.onclick=()=>{
       if(selected)return;
       const choice=MapLanding.chooseLevel(p,index);
       if(choice)choose(choice.d.id,false,null,true)
     };
     panel.append(b)
   });
   const run=d.blocked?null:RouteLine.path(c,d);
   put('placeDist',run?(run.pts.length?'沿路 ':'直线 ')+StreetNav.metres(run.dist):'');
   put('pinBtn',pin===i?'清除标记':'路线指引');$('pinBtn').disabled=!!d.blocked;
   const cd=net||curb?0:travelDelay();
   $('siteHint').classList.toggle('counterHint',p.kind==='clothes'||p.kind==='food'||d.id===1770);
   put('siteHint',cd?(en?'Resume to continue the countdown':'返回游戏后继续计算冷却时间'):d.hint);
   const working=net&&!!MotorNet.driver.job;
   if(!net&&!curb){
     const jump=d.custom?(en?'Travel here':'传送到这里'):(en?'Travel to ':'传送到 ')+d.short;
     $('travelBtn').textContent=cd?UI.text('移动冷却  '+cd+' s'):d.blocked?(en?'Choose another point':'请重新选点'):jump+'  →';
     $('travelBtn').disabled=!!(cd||d.blocked)
   }
   $('canFly').disabled=!!d.blocked;
   const signup=$('mapRaceSignup'),track=d.venue||RouteCup.courses.find(q=>q.pin===d.id)?.id||
     (d.id===GrandPrix.pinId?'global':'');
   signup.hidden=!(net&&!Online.arena&&p.kind==='race'&&track&&!curb&&!d.regatta);
   if(signup.hidden)delete signup.dataset.raceSignup;
   else{
     signup.disabled=!!d.blocked;
     signup.dataset.raceSignup=track;
     signup.title=en?'Choose your car first. You travel to the grid when the race starts.':'先选车和参赛方式，发车时自动传送到起点'
   }
   launch.hidden=!(calm&&(d.roadStop||d.drivable)&&guard.rides[0]&&!vehicle?.rig);
   launch.disabled=!!(cd||d.blocked||guard?.ready[0]>0);
   launch.title=launch.disabled?(en?'Vehicle not ready':'载具还在冷却中'):(en?'Start here in a 4×4 and pause auto challenges':'在选中道路驾驶越野车，暂停自动挑战');
   $('mapFine').textContent=working?(en?'Stop within 12 m for pickup and drop-off':'进入接送点 12 米内停稳 · J 查看订单'):net&&!Online.arena?(en?'Blue players · Red rivals · Minimap range 1 km':'蓝点玩家 · 红点对手 · 小地图显示 1 公里内的玩家'):
     net?(en?'Tap a place to view it on the map':'点选地点，在地图上查看位置'):inFight?(en?'Paused · 8 s travel cooldown':'战斗已暂停 · 传送后冷却 8 秒'):
     padActive?(en?'LT / RT  Zoom':'LT / RT 缩放 · 方向键切换地点'):
     touchUI?(en?'Pinch to zoom · Tap to select':'双指缩放 · 点图标或空地选择'):
     (en?'Scroll to zoom · Drag to pan · M to close':'滚轮缩放 · 拖动平移 · 点空地选点 · M 返回');
   BossAtlas.select(d.bounty,working);
   atlasView.set(d.custom?[p,...mapRows]:mapRows,p,run,focus)
 }
 function apply(pick=true){
   if(pick&&!fare?.busy)fare?.reset();
   const bounty=kind==='monster',modes=$('bossModes');
   $('siteRows').parentElement.classList.toggle('bossMode',bounty);
   $('siteRows').parentElement.classList.toggle('foodMode',kind==='food');
   $('atlasTabs').firstElementChild.textContent=kind==='food'?(en?'All places':'全部地点'):tabs[0][en?1:0];
   if($('mapNote').dataset.emptyFood){
     $('mapNote').hidden=true;delete $('mapNote').dataset.emptyFood
   }
   if(modes){
     modes.hidden=!bounty;
     for(const b of modes.children)b.setAttribute('aria-pressed',String(+b.dataset.hunt===hunt));
   }
   const predicate=kind?fine(kind):tabs[filter][2];
   // A cluster narrows the list only. Other icon types stay on the map
   // and reappear naturally when the player zooms or pans away.
   mapRows=rows.filter(predicate);
   if(kind==='avenue')mapRows.sort(northFirst);
   if((kind==='avenue')!==byLatitude){
     byLatitude=!byLatitude;
     const order=byLatitude?buttons.slice().sort((a,b)=>northFirst(P.get(+a.dataset.site),P.get(+b.dataset.site))):buttons;
     $('siteRows').append(...order);$('siteRows').scrollTop=0
   }
   $('atlasTitle').textContent=kind==='food'?(en?'Nearby food':'附近美食'):bounty?(en?'World Boss':'世界 Boss'):byLatitude?(en?'Tianfu Avenue ↓':'天府大道 · 北往南'):(en?'City map':'天府导览');
   shown=group||mapRows;
   for(const b of $('atlasTabs').children)b.setAttribute('aria-pressed',String(!kind&&!group&&Number(b.dataset.filter)===filter));
   for(const b of $('mapKinds').children)b.setAttribute('aria-pressed',String(b.dataset.kind===kind));
   $('mapGroup').hidden=!group;
   if(group)$('mapGroup').textContent=P.label(group[0].kind)+' · '+group.length+(en?'  nearby    Show all ×':' 处相邻地点　 显示全部 ×');
   const ids=new Set(shown.map(t=>t.d.id));
   for(const b of buttons)b.hidden=!ids.has(Number(b.dataset.site));
   if(pick&&shown.length){
     const p=kind==='avenue'&&!group?shown[0]:shown.find(t=>t.d.id===atlasChoice)||shown[0];
     const overview=atlasView.view.s<=atlasView.view.fit+.0001;
     select(p.d.id,!overview)
   }
 }
 $('atlasTabs').onclick=e=>{
   const b=e.target.closest('[data-filter]');if(!b||b.disabled)return;
   filter=+b.dataset.filter;kind='';group=null;apply()
 };
 $('mapKinds').onclick=e=>{
   const b=e.target.closest('[data-kind]');if(!b||b.disabled)return;
   kind=kind===b.dataset.kind?'':b.dataset.kind;filter=0;group=null;hunt=0;apply();
   if(kind==='monster')BossAtlas.overview(shown)
 };
 if(net)$('bossModes').onclick=e=>{
   const b=e.target.closest('[data-hunt]');if(!b)return;
   hunt=+b.dataset.hunt;group=null;apply();BossAtlas.overview(shown)
 };
 $('mapGroup').onclick=()=>{group=null;apply()};
 $('siteRows').onclick=e=>{const b=e.target.closest('[data-site]');if(b&&!b.hidden)choose(+b.dataset.site,true)};
 function guideTo(p,toggle=false){
   if(!P.live(p)||p.d.blocked||p.d.id!==atlasChoice)return;
   pin=toggle&&pin===atlasChoice?-1:atlasChoice;
   MapLanding.save(pin);RouteLine.reset();exitAtlas(true);
   toast(pin<0?'已清除目的地':(vehicle&&!vehicle.rig?'循路面箭头前往 ':'目的地 · ')+getMapPin().short)
 }
 $('pinBtn').onclick=()=>guideTo(P.get(atlasChoice),true);
 $('travelBtn').onclick=()=>{
   const d=P.site(atlasChoice);
   if(net||curb||!d||d.blocked)return;
   bootSound();exitAtlas(true);warpDistrict(d.id)
 };
 $('mapRaceSignup').onclick=()=>{
   const b=$('mapRaceSignup'),track=b.dataset.raceSignup;
   if(!net||!track||b.hidden||b.disabled||fare?.busy||!Online.active||Online.arena)return;
   // Enter the same confirmation flow as the phone. Merely inspecting a
   // marker never reserves a seat, pays for a ride, or teleports anyone.
   bootSound();exitAtlas(true);ActivityNet.event(track)
 };
 $('canFly').onclick=()=>previewDistrict(atlasChoice);
 $('atlasClose').onclick=()=>exitAtlas(false);
 atlasView=cityViewport(c,choose,fare);
 atlasView.guide=guide;
 atlasView.fare=fare;
 atlasView.quoteTarget=id=>choose(id??atlasChoice,true);
 atlasView.refreshTarget=id=>{if(!fare?.busy)fare?.reset();select(id??rows[0].d.id)};
 StreetFinder.connect(c,rows,(id,focus)=>{
   // A search covers all categories. A previous filter must not hide a
   // result from another category after we center the map on its address.
   const p=P.get(id);
   if(p&&!p.d.custom&&!shown.includes(p)&&!fare?.busy){
     group=null;kind='';filter=0;apply(false)
   }
   choose(id,focus)
 });
 if(initialKind==='food'){
   kind='food';apply(false);
   // Preview the nearest real counter. Only a deliberate tap on a row or
   // a marker should request a fare, even if a prior route was saved.
   if(shown.length)select(shown[0].d.id,true);
   else{
     atlasView.set([],null,null,false);
     $('mapNote').textContent=en?'No food spots are open.':'暂无营业中的美食点';
     $('mapNote').dataset.emptyFood='1';
     $('mapNote').hidden=false;
     $('pinBtn').disabled=$('travelBtn').disabled=$('canFly').disabled=true
   }
   return
 }
 if(bossOnly&&net){
   kind='monster';apply(false);
   const chosen=shown.find(p=>p.d.id===index)||shown.find(p=>p.d.bounty.mode!==3)||shown[0];
   if(chosen){
     select(chosen.d.id,index!=null);
     if(index==null)BossAtlas.overview(shown);
     return
   }
   kind='';apply(false)
 }
 const local=P.near(c.x,c.z),want=index??(pin>=0?pin:local>=0?local:getNearest(c.x,c.z));
 // Selecting a venue on the phone counts as a deliberate pin. Opening the map
 // directly, including when a previous pin is restored, never requests a fare.
 if((quote||phoneVenue&&['pool','ping','basket','fish','tea','hotpot','beach','tennis'].includes(P.get(index)?.kind))&&P.live(P.get(index))){
   choose(index,true);return
 }
 select(P.live(P.get(want))?want:rows[0].d.id,index!==null||pin>=0)
}
