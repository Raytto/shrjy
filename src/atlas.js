// A local atlas, with no online tiles or external place service. All sites use the exact simulation coordinates.

const districts=[
 ["天府软件园 · D4 西门","软件园 D4",-147.775,191.2,courtStart.x,courtStart.z,4.7,1,[-198.3,215,26,-131,190,7,57],"旋转门 · 休闲区 · 路边停车"],
 ["天府软件园 C 区 · 折线长楼","C 区 W 楼",-426,57,-410,92,13,-1,[-402,87,364,-402,64,0,59],"航拍看白色折线屋顶"],
 ["中国—欧洲中心 · 云端塔","中欧中心",-475,352,-447,381,10,1,[-239,548,99,-472,351,88,53],"旋转门旁  ·  到前台右侧乘直梯"],
 ["天府软件园 E 区","软件园 E 区",-660,203,-618,239,15,-1,[-516,331,96,-670,207,15,60],"白墙、悬空连廊与庭院"],
 ["D 区南岸 · 锦江绿道","锦江绿道",17.1,294,17.1,247.5,7.9,1,[62,210,39,15,338,4,56],"D 区东路向南加速  ·  170 km/h 飞越锦江"],
 ["天府软件园 B 区","软件园 B 区",-448,-494,-436,-547,8,-1,[-305,-311,125,-445,-525,6,61],"空中步道旁的绿地与球场"],
 ["腾讯成都大厦","腾讯大厦",-1171,-824,-1112,-729,29,-1,[-1056,-690,112,-1183,-802,29,60],"围合院落  ·  空中连廊"],
 ["成都希尔顿酒店 · 希顿国际广场","希尔顿",-726,-1001,-688,-974.4,5.41,-1,[-587,-764,112,-732,-966,82,52],"沿水晶连廊到前台  ·  睡到日出或黄昏"],
 ["天府软件园 A 区","软件园 A 区",-483,-1048,-536,-1068,8,1,[-520,-861,129,-446,-1010,12,58],"天府大道东侧  ·  园区连廊"],
 ["成达综合楼","成达综合楼",-520,-1314,-598,-1266,36,1,[-635,-1205,78,-514,-1315,58,62],"天府大道  ·  成达与广电双楼"],
 ["成都地铁大厦","地铁大厦",-746,-1673,-675,-1649,24,-1,[-601,-1490,93,-749,-1674,70,54],"世纪城站  ·  转角广场"],
 ["皇庭国际中心 · 皇庭里","皇庭国际",-885,-1658,-841,-1671,7.82,-1,[-715,-1500,139,-884,-1658,110,58],"看门前叠水  ·  乘梯或步行上 41 楼"],
 ["世纪城新国际会展中心","新国际会展",204,-1762,90,-1765,9,1,[369,-1845,393,-20,-1760,0,62],"天鹅湖畔  ·  九座扇形展馆"],
 ["世纪城国际会议中心","会议中心",-200,-2082,-146,-2080,8,1,[-47,-2005,67,-231,-2086,18,58],"会议中心与宴会厅"],
 ["桂溪生态公园 · 绕城高架","桂溪公园",-502,-2450,-531,-2589,2,-1,[-489,-2236,274,-685,-2692,6,52],"绿道、草坪和绕城高架"],
 ["新世纪环球中心","环球中心",-1006,-3151,-771.83,-3163.34,65,-1,[-513,-3088,117,-1125,-3155,49,51],"从东广场看完整波浪屋顶"],
 ["成都 SKP · 生机之塔","成都 SKP",-517.43,-2942.51,-474.23,-2900.14,15,1,[-464,-2878,32,-521,-2941,13,48],"南侧水景 · 六根生机之塔"],
 ["天府一街 · 天府大道","天府一街",-643.03,-2236.14,-685.26,-2203.2,2.4,1,[-741,-2161,65,-640,-2235,3,55],"主辅路与安全岛  ·  路口漫步"],
 ["南湾灯塔港 · 开放海域","南湾码头",19.8,seaStart+16,18,seaStart-8,1.48,1,[147,seaStart+145,79,8,seaStart+4,3,63],"沿栈桥上艇  ·  解锁后可调度快艇"],
 ["天府三街 · 软件园大牌","天府三街",-552,-724.8,-566,-736,2.26,1,[-565,-747,7.5,-551,-724,3.6,51],"地铁口旁  ·  国家软件产业基地"],
 ["交子大道 · 天府双塔","天府双塔",-1025,-4643,-890,-4551,73,-1,[-815,-4371,154,-1030,-4646,116,50],"城北金融城  ·  夜景"],
 ["桂龙公园 · 街头投篮","桂龙球场",-118.4,-336.8,-117,-333.6,1.1,1,[-191,-359,49,-126,-337,2,58],"靠近篮球互动  ·  连续命中得分"],
 ["马蹄莲人行桥","马蹄莲桥",144.416,350.285,136.83,350.18,6.25,1,[246,343,46,143,394,4,55],"北圆台朝西 · 面向欧洲中心，按提示钓鱼"],
 ["远大海湾云锦 · 北区","海湾云锦",184,607,188,528,39,1,[51,455,111,196,613,49,56],"锦江南岸  ·  临江住宅与运动场"],
 ["远大购物中心 · A 馆","远大 A 馆",-461,1050.42,-496,1050.42,10.8,-1,[-611,1143,67,-405,1058,39,54],"沿广场穿过雨棚，向前进入商业连廊"],
 ["远大购物中心 · B 馆","远大 B 馆",-454,1352.06,-503,1352.08,10.4,1,[-520,1319,24,-454,1367,10,53],"广场西门 · 大屏与金色圆环"],
 ["蓝润置地广场","蓝润置地",-669,1489,-582,1441,39,-1,[-456,1259,149,-689,1502,118,60],"华府大道  ·  塔楼和市集"],
 ["西岭 · 山脚发车区","西岭山道",-11174,-1223,-11131,-1223,1.9,-1,[-11093,-1074,122,-11314,-1295,46,63],"调度越野车上山  ·  入弯前减速"],
 ["西岭 · 雪峰观景台","雪峰观景台",-11300,-1383,-11294,-1386,77.1,-1,[-11097,-1498,133,-11300,-1358,61,60],"看雪岭和山亭  ·  转身远眺城区"],
 ["江滩公园 · 沙滩排球","江滩排球",523.51,-1431.93,521.288,-1424.729,.29887,1,[440,-1311,87,540,-1400,5,57],"沙滩排球 2 对 2  ·  在底线加入，跑进落点圈自动接球"],
 ["南湾飞行俱乐部","飞行俱乐部",99,1708,108,1714,1.2,-1,[231,1636,69,35,1723,2,55],"跑道、机库与停放的飞机"],
 ["外海 · 海崖机场","海崖机场",-1771,seaStart+1067,-1783,seaStart+1077,1.4,-1,[-1577,seaStart+1158,92,-1814,seaStart+1079,3,51],"海岛跑道  ·  出海环游"],
 ["远大北侧 · 滨河空地","滨河空地",-20,1132,-107,1111,3.35,1,[104,986,121,-47,1118,18,57],"可建皇庭国际或软件园 D4"],
 ["锦城广场 · 金融城演艺中心","演艺中心",-539,-3789,-529,-3696,14,1,[-400,-3648,99,-539,-3789,18,54],"银色弧顶与金融岛河湾"],
 ["锦城湖 · 湖畔步道","锦城湖",-1872,-2844,-1751,-2794,1,-1,[-1550,-2715,189,-1956,-3051,15,57],"湖边散步 · 可以潜水摸鱼"],
 ["皇庭里 · 露台夜市","露台夜市",-911,-1596,-911,-1601,1.2,-1,[-888,-1625,18,-897,-1596,1.2,61],"摊前补血、护盾或加速"]
].map(([name,short,x,z,a,b,h,side,shot,hint],id)=>({name,short,x,z,a,b,h,side,shot,hint,id,u:invU(x),v:invV(z)}));
const libre={free:true,rides:[true,true,true,true],ready:[0,0,0,0],trips:[0,0,0,0],level:10,tipLeft:0,safe:0};
const atlasLog=new Set();
let lastArrival=0,pin=-1,atlasChoice=0,atlasTime=-1,travelLog=false,viewer=null,fromAtlas=false;
const stampBoard=()=>atlasLog.size+' / '+districts.length;
function getNearest(x,z){
 let low=Infinity,index=0;
 for(let k of districts){let d=min(hypot(x-k.x,z-k.z),hypot(x-k.a,z-k.b));if(d<low){low=d;index=k.id}}
 return index
}
function updateSites(){
 const n=$('atlasQuick'),nav=$('mapTarget'),c=vehicle||player;
 const on=!gate&&!director&&!viewer&&!paused&&!mutedUI;
 n.hidden=!on;n.classList.toggle('clip',mouseMode&&armed&&!touchUI);n.classList.toggle('compact',touchUI);
 if(!on||!c){nav.hidden=true;return}
 if(sim-atlasTime>.21||sim<atlasTime){
   atlasTime=sim;
   AtlasPlaces.sync();
   if(pin>=0){
     const p=AtlasPlaces.get(pin);
     if(!AtlasPlaces.live(p)){pin=-1;RouteLine.reset();toast('目的地已不可用')}
     else if(p.d.local&&!p.d.driver&&hypot(c.x-p.d.a,c.z-p.d.b)<(vehicle?5:2.6)&&
       (!Number.isFinite(p.d.feet)||abs(c.y-p.d.feet)<2.4)){pin=-1;toast('已抵达 · '+p.d.name);sfx('chime')}
   }
   const nearest=getNearest(c.x,c.z),d=districts[nearest];
   if(hypot(c.x-d.a,c.z-d.b)<12||hypot(c.x-d.x,c.z-d.z)<(nearest===15?39:16)){
     if(!atlasLog.has(nearest)){
       atlasLog.add(nearest);
       if(atlasLog.size===districts.length){toast('天府足迹已集齐 · '+stampBoard());sfx('chime')}
       else if(!guard&&nearest!==0&&now>=until){toast('已到访 '+d.short+'  ·  '+stampBoard(),1.75)}
     }
     if(pin===nearest){pin=-1;toast('已抵达 · '+d.name);sfx('chime')}
   }
 }
 const dst=getMapPin();
 if(!dst||StreetNav.blocked()){nav.hidden=true;return}
 const plan=RouteLine.update(),dx=plan.dx,dz=plan.dz,ang=atan2(dx,-dz)-(vehicle?driveCam:player.a);
 // The driver task and its world marker already give distance to the
 // passenger. Only display a second panel when it adds a manoeuvre.
 if(dst.driver){
   const cue=StreetNav.guide(plan,c);
   nav.hidden=!cue;
   if(cue){
     nav.querySelector('b').textContent=cue;
     nav.querySelector('em').textContent='';
     nav.lastElementChild.hidden=true;
     nav.firstElementChild.style.transform='rotate('+ang+'rad)'
   }
   return
 }
 nav.hidden=false;
 nav.querySelector('b').textContent=dst.short;
 nav.querySelector('em').textContent=plan.dist>=1000?(plan.dist*.001).toFixed(1)+' km':round(plan.dist)+' m';
 const turn=nav.lastElementChild;
 turn.hidden=!vehicle||!!race||!plan.turn&&(!!plan.pts.length||plan.dist>80||c.rig);
 if(!turn.hidden)turn.textContent=plan.turn?StreetNav.guide(plan,c):'附近停车 · 步行抵达';
 nav.firstElementChild.style.transform='rotate('+ang+'rad)';
}
/* @include ui/atlas/travel.js */
/* @include ui/atlas/world-boss.js */
/* @include ui/atlas/food.js */
/* @include ui/atlas/places.js */
/* @include ui/atlas/markers.js */
/* @include ui/atlas/map-view.js */
/* @include ui/atlas/road-search.js */
/* @include ui/atlas/guide.js */
/* @include ui/atlas/fare.js */
/* @include ui/atlas/directory.js */
function exitAtlas(enter=true){
 closeCityView();if(enter)hudPause=false;
 if(!enter&&fromAtlas){fromAtlas=false;showHome();return}
 fromAtlas=false;closeSheet(enter);updateSites()
}
// A new player can walk onto a berthed boat before unlocking the summon.
// Choose the other jetty if the first skiff has left or the deck is broken.
const landingZ=x=>seaStart-(x&&W<H?8:3.36);
function bayLanding(){
 for(const side of [1,-1]){
   const x=side*15;
   if(!parkedRigs.some(o=>o.support===1&&!o.dead&&o.hull>0&&abs(o.x-side*20)<1.3&&abs(o.z-seaStart-16)<3.5))continue;
   let open=true;
   for(let j=W<H?-8:-4;j<=16;j+=2){
      const z=seaStart+j;
      if(overWater(x,z)||obAt(x,terrainDeck(x,z)+.046,z,.36,1.72)){open=false;break}
   }
   if(open)return x
 }
 return 0
}
function portAdvice(g,x){
 if(!x&&g.rides[1]&&g.ready[1]<=0)return touchUI?'南湾码头 · 点调度选快艇':'南湾码头 · G 调度快艇';
 if(x)return touchUI?'沿栈桥直走 · 靠近点上艇':x>0?'南湾码头 · 东栈桥':'南湾码头 · 西栈桥';
 return touchUI?'南湾码头 · 越野车也能下水':'南湾码头 · G 调越野车也能下水'
}
function travelDelay(){return playing(guard)&&!guard.rushMode&&guard.tripCD>0?ceil(guard.tripCD):0}
function warpDistrict(i){
 const d=AtlasPlaces.site(i),g=guard;
 if(!d||d.blocked)return;
 if(typeof Online!=='undefined'&&Online.active)return MotorNet.destination(BossAtlas.taxi(d));
 if(travelDelay()){toast('移动冷却 · '+travelDelay()+' 秒');return}
 if(race)endRace(false);standUp(true);
 if(vehicle?.rig)returnRig();else if(vehicle)board();
 cancelInput();let x=d.a,z=d.b;
 if(i===18){x=bayLanding();z=landingZ(x)}
 if(d.metro!=null&&!MetroMap.live(d.metro,0)){
   const st=MetroMap.stops[d.metro],e=st.exits.find((v,j)=>MetroMap.live(d.metro,j));
   if(e){x=e.x-sin(e.a)*3.16;z=e.z+cos(e.a)*3.16}
 }
 // Mapped piers sit over navigable water. Check the solid deck before
 // using the shoreline fallback. A destroyed pier still needs dry land.
 const deck=d.pier?CDPlaces.floor(x,.25,z,.34):-Infinity;
 const pier=Number.isFinite(deck)&&deck>currentAt(x,z).h&&!obAt(x,deck+.05,z,.4,1.79);
 if(!pier&&!d.cityLandmark&&!d.custom&&!d.placed&&(overWater(x,z)&&bridgeTop(x,z)<=0||obAt(x,terrainDeck(x,z)+.05,z,.4,1.79)))[x,z]=clearSpot(x,z,.45);
 const feet=pier?deck+.046:(d.custom||d.placed||d.cityLandmark)&&d.feet!=null?d.feet:max(terrainDeck(x,z)+.046,currentAt(x,z).h-.21);
 for(let car of cars)if(!car.dead&&hypot(x-car.x,z-car.z)<4.2)car.stop=max(car.stop||0,1.2);
 const tx=i===7?-711:i===11?-866:d.x,tz=i===7?-974.4:i===11?-1658.25:d.z;
 const far=hypot(tx-x,tz-z),angle=atan2(tx-x,z-tz);
 Object.assign(player,{x,z,y:feet,a:i===0?courtStart.a:angle,p:i===0?courtStart.p:i===18?-.11:clamp(atan2(d.h-1.72-feet,far)*.83,-.23,.71),fly:false,swim:false,vx:0,vy:0,vz:0,ground:true});
 if(d.local){player.gait=null;player.speed=0;player.p=d.pitch??(d.custom?-.08:-.18);if(d.yaw!=null)player.a=d.yaw;
   if(d.swim){player.swim=true;player.ground=false}
 }
 if(d.metro!=null){const e=MetroMap.stops[d.metro].exits.find((v,j)=>MetroMap.live(d.metro,j));if(e){player.a=e.a;player.p=.13}}
 if(d.eastCourt)player.p=-.3;
 if(i===18)player.a=PI;
 if(i===22){player.a=-HPI;player.p=-.15}
 if(i===28){player.a=W<H?-1.008:-1.192;player.p=.193}
 // Aim the blueprint at the plot itself. The reticle stays free to move after arrival.
 if(i===32&&g?.slot===5){player.speed=0;player.p=atan2(-feet-1.727-.011*sin(sim*1.52),far)}
 if(g){g.safe=max(g.safe,2.36);g.tripCD=playing(g)&&!g.rushMode?8:0;if(g.phase==='alarm')g.bossPos=championSpot(g.activeChampion,vehicle||player)}
 if(pin===i){pin=-1;MapLanding.save(-1)}
 driveCam=player.a;restorePerspective(null);mutedUI=false;shaking=stun=0;if(!g)tool=0;reflectDirty=shadowDirty=true;cool=.1;atlasTime=-9;
 lastArrival=i;if(!d.local)atlasLog.add(i);RouteLine.reset();sfx('chime');toast(d.local?d.name:d.name+'　·　'+stampBoard(),2);
 // Let the landing frame find the same rack as a shopper approaching on foot.
 if(d.clothesId!=null)ClothesMarket.tick(player);
 closestActors();viewCamera(.06);syncUI();
 if(typeof WorldStream==='undefined'||capturing)display(.016);
 else WorldStream.travel(player)
}
function previewDistrict(i){
 closeCityView();
 const d=AtlasPlaces.site(i),net=typeof Online!=='undefined'&&Online.active,cd=net?0:travelDelay();
 $('postVisit').disabled=!!(cd||d.blocked||net&&vehicle);
 $('postVisit').textContent=net?(window.parkLanguage.en?'Taxi here':'打车去这里'):cd?UI.text('移动冷却  '+cd+' s'):window.parkLanguage.en?'Travel here':'传送到这里';
 viewer={index:i,t:0,prev:viewer?.prev||[camera.fov,sim],pos:d.shot};
 gate='photo';paused=true;leaveLook(false);cancelInput();$('sheet').hidden=true;$('hud').hidden=true;$('marks').hidden=$('battle').hidden=true;
 $('postcard').hidden=false;put('postIndex',d.local?'CHENGDU  /  '+AtlasPlaces.label(AtlasPlaces.get(i).kind):'CHENGDU  /  '+String(i+1).padStart(2,'0')+'    ·    '+districts.length);put('postName',d.name);
 reflectDirty=shadowDirty=true;camera.fov=d.shot[6];updateSites();display(.015)
}
function lookAtPlace(){
 const [a,b,y,u,v,h,f]=viewer.pos,dx=a-u,dz=b-v;
 const d=hypot(dx,dz),k=sin(viewer.t*.164)*clamp(14/(d+.01),.033,d<80?.041:.11);
 camera.position.set(u+dx*cos(k)+dz*sin(k),y+sin(viewer.t*.21)*min(.8,d*.006),v+dz*cos(k)-dx*sin(k));
 camera.lookAt(u,h,v);camera.fov=f;camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
function exitPost(warp=false){
 if(warp&&$('postVisit').disabled)return;
 const id=viewer.index;camera.fov=viewer.prev[0];sim=viewer.prev[1];camera.updateProjectionMatrix();viewer=null;
 gate='';$('postcard').hidden=true;shadowDirty=reflectDirty=true;viewCamera(.1);
 if(warp){exitAtlas(true);warpDistrict(id)}else openAtlas(id)
}
function tourNav(k){
 const left=k==='ArrowLeft'||k==='KeyA',right=k==='ArrowRight'||k==='KeyD';
 if(gate==='photo'){
   if(left||right){
     const list=AtlasPlaces.all.filter(p=>AtlasPlaces.live(p)&&!p.d.blocked),i=list.findIndex(p=>p.d.id===viewer.index);
     previewDistrict(list[(i<0?(left?list.length-1:0):(i+(left?-1:1)+list.length)%list.length)].d.id)
   }
   else if(k==='KeyM'||k==='Tab'||k==='Escape')exitPost();
   else if(k==='Enter'||k==='Space')exitPost(true);
   return true
 }
 return false
}
$('postPrev').onclick=()=>tourNav('ArrowLeft');$('postNext').onclick=()=>tourNav('ArrowRight');
$('postAtlas').onclick=()=>exitPost();$('postVisit').onclick=()=>exitPost(true);
$('atlasQuick').onclick=()=>Online.arena?Online.padKey('KeyM'):openAtlas();
$('atlasQuick').onpointerdown=e=>e.stopPropagation();
