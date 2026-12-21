// ─── play.js ───
const blockSet=[['木方块',51,0xffdfad]];
let blockID=0,zone='town',startTime=0,pulseTick=0,hitTick=0,tipTime=0,plusUntil=0,coachIndex=0,allDone=false,placeHint=null;
function atLongquanView(c){
 if(!c||c.fly||hypot(c.x-21888,c.z+1434)>18)return false;
 const y=Longquan.ground(c.x,c.z);
 return y!=null&&abs(y-c.y)<3
}
function onMountainRoad(c){return !!c&&!c.fly&&CDTerrain.mountain(c.x,c.z)&&Longquan.roadAt(c.x,c.z)&&abs(c.y-Longquan.ground(c.x,c.z))<2}
const tasks=[
 ['打穿园区外墙','对准左前方 D 区办公楼',()=>houses[0]?.all.some(o=>o.type==='wall'&&o.dead)],
 ['卷起街头碎块','用漩涡击中楼体或路面',()=>stats.swirls>0],
 ['推倒一栋楼','连续破坏同一层的承重结构',()=>stats.toppled>0],
 ['山路初行','踏上龙泉山盘山公路',()=>onMountainRoad(vehicle||player)],
 ['抢车驶过长街','抢一辆有司机的车，行驶 60 米',()=>stats.jacked>0&&stats.meters>=60],
 ['近身击退行人','靠近行人，使用拳击',()=>stats.punch>0],
 ['搭建临时掩体','在任意表面放置 5 块方块',()=>stats.placed>=5],
 ['送同伴一程','招呼同伴上车，行驶 12 米后下车',()=>stats.rides>0],
 ['远眺龙泉驿','抵达龙泉山 G318 观景台',()=>atLongquanView(vehicle||player)]
];
const badgeDone=new Set();
/* @include ui/hud/tips.js */
let timedHint=false;
function toast(text,life=2.2,sticky=false){
 notice=text;until=now+life;timedHint=sticky;
 if(!sticky)GameTips.post(text,life)
}
// One rolling readout for a chain. Simulation time keeps the gauge in sync through slow motion.
let streakSum=0,streakSeen=0,streakFrame=0,streakMoment=-99,streakCaption='',streakLabelTill=-1;
function award(base,desc){
 combo=sim<comboUntil?min(9.9,combo+.13):1;comboUntil=sim+3.21;
 const n=round(base*combo);score+=n;high=max(high,score);
 if(guard){
  if(combo===1){streakSum=streakSeen=0;streakLabelTill=-1}
  streakSum+=n;streakMoment=sim;
  const structure=desc.includes('失稳')||desc.includes('坍塌');
  if(structure||sim>streakLabelTill){
   streakCaption=desc;if(structure)streakLabelTill=sim+1.34;
  }
 }
 $('plus').textContent=desc+'  +'+n.toLocaleString('en-US');plusUntil=now+1.62;
}
function checkGoals(){
 if(guard)return;

 let count=0;
 tasks.forEach(([name,tip,check],i)=>{
   if(!check())return;count++;
   if(badgeDone.has(i))return;
   badgeDone.add(i);score+=1000;sfx('chime');toast('达成 · '+name+'  +1,000');
 });
 let i=tasks.findIndex(a=>!a[2]());
 if(zone==='ridge'&&!badgeDone.has(3))i=3;
 if(atLongquanView(vehicle||player)&&!badgeDone.has(8))i=8;
 if(zone==='tower'&&!badgeDone.has(2))i=2;
 if(vehicle&&!badgeDone.has(4)&&stats.jacked>0)i=4;
 if(!vehicle&&tool===2&&!badgeDone.has(6)&&i!==8)i=6;
 if(!vehicle&&tool===3&&!badgeDone.has(5))i=5;
 if(race){
  put('goalIndex','环城挑战  '+(race.index+1)+' / '+route.length);
  put('goalTitle',vehicle?'穿过金色光环':'上车继续挑战');
  put('goalTip',vehicle?((race.started?race.time.toFixed(1)+' 秒  ·  ':'')+'距下一个光环 '+round(hypot(vehicle.x-route[race.index][0],vehicle.z-route[race.index][1]))+' 米'):'靠近车辆，接管驾驶');return;
 }
 put('goalIndex','街区挑战   '+count+' / '+tasks.length);
 put('goalTitle',i<0?'全项达成':tasks[i][0]);put('goalTip',i<0?'打开挑战，试试环城计时':tasks[i][1]);
}
function choose(id){
 if(guard){beltPick([0,3,1,4][id]);return}

 if(vehicle)return;
 lifting=.78;tool=id;cool=0;sfx('click');tipTime=now+4;syncUI()
}
function put(k,t){if(padActive)t=PadHud.format(k,t);UI.write($(k),t)}
/* @include gameplay/exploration-hud.js */
/* @include gameplay/interaction.js */
/* @include gameplay/projectiles.js */
function travel(key,quiet=false){
 Takeover.cancel();
 if(director)endDemo();if(vehicle)board();cancelInput();
 if(race?.cup)GrandPrix.quit(false);
 if(race){race=null;toast('离开赛道 · 环城挑战已结束')}
 if(buddy){buddy.follow=false;buddy=null}
 const spots={town:[courtStart.x,.06,courtStart.z,courtStart.a,courtStart.p],ridge:[21888,.046,-1434,-2.18,-.12],tower:[gx(35,878),0,gz(35,354),-1.116,.484]};
 let [x,y,z,a,p]=spots[key];
 
 const o=player;Object.assign(o,{x,z,a,p,fly:false,y:max(y,floorAt(x,.1,z),currentAt(x,z).h),vy:0,vx:0,vz:0,swim:false,ground:false});
 if(key!=='town')o.y=max(.08,y,currentAt(x,z).h+.18);
 if(key==='ridge')o.y=(Longquan.ground(x,z)??0)+.046;
 if(key!=='town'&&tool>1){tool=0;lifting=.81}
 o.speed=o.step=0;restorePerspective(null);zone=key;cool=0;shaking=0;kick=0;mutedUI=false;
 driveCam=o.a;reflectDirty=true;tipTime=now+3;viewCamera(.076);checkGoals();
 if(!quiet){toast(key==='town'?'软件园 D 区':key==='ridge'?'龙泉山 · G318 观景台':'希顿国际广场 · 拆除底部支撑');sfx('click')}
 closestActors();syncUI();
}
// Home only animates the camera and mascots. Admit the first player into the
// untouched district instead of building the whole city again on a click.
let initialTownSeed=null;
function restart(silent=false,fromLobby=false){for(const _ of restartSteps(silent,fromLobby)){}}
function* restartSteps(silent,fromLobby,progress){
 GameTips.reset();RubbleNet.reset();SchoolSafety.reset();
 Takeover.cancel();
 pin=-1;atlasTime=-1;lastArrival=0;MapLanding.clearAll();closeCityView();RouteLine.reset();libre.ready.fill(0);

 PlazaFlocks.reset();resetDiving();cancelInput();director=null;GrandPrix.reset();race=null;mutedUI=false;now=max(0,now);sim=0;frame=0;slow=false;cool=0;shaking=kick=0;blockID=0;tool=0;
 combo=1;score=0;comboUntil=until=plusUntil=hitTick=-1;zone='town';startTime=now;
 fires.length=0;sayWho=null;talkEnd=-1;badgeDone.clear();for(let a of allEffects)a.length=0;clearPiles();
 stats={broken:0,toppled:0,swirls:0,jacked:0,entered:0,punch:0,greet:0,placed:0,meters:0,races:0,rides:0,crash:0,maxSpeed:0};
 if(typeof StreetTrophy!=='undefined')StreetTrophy.reset();
 uniforms.fire.value.w=uniforms.blue.value.w=0;
 if(fromLobby&&initialTownSeed!==null){
  seed=initialTownSeed;shadowDirty=reflectDirty=true;
  for(const batch of groups)if(batch.drawn)batch.changed=true
 }else{
  yield* citySteps(progress);initialTownSeed=seed
 }
 // The placeholder guard belongs to the picker only. The synchronous
 // path already cleared the old guard before calling restart().
 if(progress)guard=null;
 clearFlow();initPlayer();initActors();GrandPrix.park();
 TeaHouse.index();RetailWest.index();RetailAvenue.index();RouteCup.ringPin();Regatta.park();closestActors();
 $('slow').classList.remove('active');put('gear','P');put('speed','000');viewCamera(.076);syncUI();checkGoals();
 if(!silent){toast('街区已重建',1.47);sfx('click')}
}

