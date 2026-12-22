// One clock for the next available tier. Modal screens and side activities
// preserve the remainder. Manual starts consume the same clock.
function scheduleChallenge(g){
 g.nextIn=g.free?null:g.done===0?30:g.done===1?60:180;
}
function countChallenge(g,dt){
 if(g.touring||g.nextIn==null||g.ended||g.free||g.phase!=='ready'&&g.phase!=='loot')return;
 if(gate||director||race||Circuits.practice()||shootout||Leisure.current()||hudPause||paused||Subway.active()||document.hidden&&!capturing)return;
 g.nextIn=max(0,g.nextIn-dt);
 if(g.nextIn<1e-6&&g.phase==='ready')acceptChallenge(true)
}
function challengeLabel(g){
 if(g.touring)return (padActive?'LB+↑　':touchUI?'':'J　')+(window.parkLanguage.en?'Tour · Start challenge':'漫游中 · 开启挑战');
 const name=(padActive?'LB+↑　':touchUI?'':'J　')+(g.done>=captains.length?'开启无尽':'挑战 '+(g.done+1)+' 级');
 if(g.nextIn==null)return name+'　›';
 const left=ceil(max(0,g.nextIn-1e-6));
 return name+'　'+(innerWidth<=(padActive?990:760)?left+' 秒后开战':left+' 秒后自动开启')
}
const captains=[
 ['web','绒夜蛛后',GiantArt.size('web'),157,'蛛群母体 · 留意蓄力扑咬'],
 ['moth','金翅 · 短路',GiantArt.size('moth'),416,'抬头寻找金冠，电弧会沿街道扫过'],
 ['ram','铁蹄 · 路障',GiantArt.size('ram'),1038,'侧移躲开冲锋，远离碎墙'],
 ['shell','炽钳 · 岩炉',GiantArt.size('shell'),2180,'远离地面震荡，留条退路'],
 ['king','渊冠 · 沉钟',GiantArt.size('king'),8890,'巨兽即将上岸 · 攻击胸前光核']
];
const playing=g=>!!g&&!g.free&&['swarm','alarm','duel','infinite'].includes(g.phase);
const nextStage=g=>min(5,g.done+1);
function initQuest(g){
  Object.assign(g,{phase:'ready',done:0,crowns:0,revives:0,playTime:0,wave:1,stage:0,
    queue:[],quota:0,unlocked:{pulse:1},earned:[],front:-1,cleared:[],aid:-1,
    engaged:false,lastFight:-20,gem:false,story:0,killBoss:'',wonCycle:false,vehicleWins:0,packIndex:0});
  g.rides[0]=true;startPack(g);OrbTeam.setup();scheduleChallenge(g);
  if(!g.free){g.shipAt=[0,10,33,62];g.nextRide=1}
}
function civilianStreet(){
  return !guard||guard.free||guard.phase==='ready'||guard.phase==='loot'
}
function acceptChallenge(auto=false){
 if(Online.active)return Online.home();
 const g=guard;
 if(!g||g.ended||gate||director)return;
 if(g.phase!=='ready'){
    if(g.phase==='loot')toast('靠近金箱领取战利品 · 稍后自动吸附');
    return
 }
 g.touring=false;g.nextIn=null;
 if(vehicle?.circuitTest)vehicle.circuitTest=null;
 if(auto!==true&&freeCursor&&!touchUI)playMouse();
 if(typeof stopSport==='function')stopSport(true);
 if(g.free){
   g.free=false;g.ringIndex=0;
   $('hud').classList.remove('cruising');put('modeButton','街区')
 }
 if(auto!==true&&player.fly&&!vehicle&&!g.rushMode){player.fly=false;player.vy=0}
 if(g.done>=captains.length){startEndless(g);return}
 const n=nextStage(g);
 g.loop=0;g.engaged=false;g.lastFight=-20;g.phase='swarm';
 g.boss=null;g.bossPos=null;g.dragonWave=false;g.bossRage=false;g.timeStart=g.time;g.activeChampion=captains[n-1];
 g.front=-1;g.stage=0;plusLife(g,6);
 g.trialGuide=false;
 if(auto!==true&&tool!==0&&!g.switchGuide){tool=0;g.slot=0;lifting=.87}
 race=null;rebuildRoutes(1,vehicle||player);startWave(n);syncUI();syncLook();
 if(typeof musicCue==='function')musicCue('raid')
}
/* @include gameplay/challenge/enemy-arrival.js */
function finishChallenge(n){
 const g=guard;
 if(g.phase!=='duel')return;
 if(g.wave===5&&!n.dragon)return Emberwing.wake(g);
 g.done++;g.phase='loot';scheduleChallenge(g);g.killBoss=n.name;g.gem=false;g.tripCD=0;
 g.waveLog.push([g.wave,+g.stage.toFixed(1),g.waveKills,g.level,g.hp,g.received-g.waveLoss]);
 g.alarm=n.name+' 已击退';g.alarmDetail='拾取金箱 · '+bountyGrade[g.done]+' 级装备与载具钥匙';g.alarmTime=2.38;
 g.rest=g.finish=0;g.safe=3.6;g.ward=g.maxWard;plusLife(g,15);
 hazards.length=0;for(let m of monsters)m.dead=true;
 for(let p of cargo)if(!p.local)p.moving=true;
 const drop=dropAt(n,'crown',g.done);
 drop.y=max(.86,n.y+1.5);
 Object.assign(drop,routeDrop(g,n.dragon?'dragon':n.kind,bountyGrade[g.done],true));
 if(typeof earnedLoot==='function')earnedLoot(n);
 if(g.aid>=0){
   const d=districts[g.aid],c=vehicle||player;
   if(hypot(c.x-d.a,c.z-d.b)<79){g.cleared.push(d.short);award(800,'驰援 '+d.short);g.lastSupport=d.short+' · 守卫成功 +800';g.tipLeft=3.21}
   g.aid=-1
 }
 g.front=[2,7,12,15,17][g.wave-1];g.boss=null;g.bossPos=null;
 shaking=.14;[329,493,659,784,987].forEach((a,i)=>tone(a,a*1.01,.37,.1,'triangle',i*.095));
 if(typeof musicCue==='function')musicCue('street');
 syncGuard()
}
function toNextSite(){
 if(Online.active)return;
 const g=guard;if(!g||g.free||gate||g.phase!=='ready'||g.front<0)return;
 const id=g.front;g.tripCD=0;warpDistrict(id);g.front=-1;g.aid=id;
 player.p=-.063;g.lastSupport='在 '+districts[id].short+' 附近完成挑战　+800 分';g.tipLeft=5.1;
 if(buddy&&!buddy.seated){
   const near=clearSpot(player.x-1.4,player.z+.9);
   Object.assign(buddy,{x:near[0],z:near[1],y:max(.12,groundAt(...near)),vx:0,vy:0,vz:0,wait:0})
 }
 syncGuard();viewCamera(.05)
}
function showRescue(){
 const g=guard;
 if(g.estateWard){
   openSheet('result','<div class="window confirmBox respawn"><div class="eyebrow">急诊救援</div><h2>楼体倒塌，已派出救护车</h2><p>前往'+g.estateWard.name+'救治，保留本局装备和进度。</p><button class="launch" data-go="revive">到医院复苏 <small>ENTER</small></button></div>');
   return
 }
 openSheet('result','<div class="window confirmBox respawn"><div class="eyebrow">RESCUE　 /　 '+(g.phase==='infinite'?'无尽挑战':'挑战 '+(g.done+1)+' 级')+'</div><h2>救援到了</h2><p>'+(g.boss?g.boss.name:fauna[g.from]?.[0]||'异兽')+' 让你暂时倒下了。复活后恢复全部生命和护盾，保留装备、经验和当前进度。</p><div class="subNote">LV '+g.level+'　'+g.gear.name+'　 /　 本轮击退 '+g.waveKills+'</div><button class="launch" data-go="revive">立即复活 <small>ENTER</small></button></div>')
}
function rescuePlayer(){
 const g=guard;if(!g||g.ended!=='lost')return;
 if(g.estateWard){
   const {x,y,z,a}=g.estateWard;g.estateWard=null;
   Object.assign(player,{x,y:y+.046,z,a,fly:false,swim:false,depth:null,ground:true,speed:0});
   closestActors();viewCamera(.05)
 }
 g.ended='';plusLife(g,g.maxHP,'复活');g.ward=g.maxWard;g.revives++;g.safe=5.53;g.hurt=0;g.reload=0;g.clip=g.gear.cap;
 g.pulse=0;stun=0;cool=0;player.vy=player.vz=player.vx=0;
 if(CDTerrain.tubeView()||obAt(player.x,player.y+.02,player.z,.32,1.7)){
    const pt=CDTerrain.metro(player.x,player.y,player.z)&&dispatchSpot(player.x,player.z,player.y,player.a,.4);
    if(pt)Object.assign(player,{x:pt[0],z:pt[1],y:pt[2]+.04,swim:false,fly:false,depth:null});
    else{
      const [x,z]=clearSpot(player.x,player.z);player.x=x;player.z=z;player.y=terrainDeck(x,z)
    }
 }
 ring(V(player.x,player.y+.71,player.z),6,0x6bffbd,.78);
 for(const n of monsters)if(blip(player,n)<6){
   let a=atan2(n.x-player.x,n.z-player.z);n.kx=sin(a)*12;n.kz=cos(a)*12;n.frozen=1.21
 }
 sfx('chime');closeSheet(true);toast('已复活 · 装备保留，短暂免伤',3)
}
function startEndless(g){
  g.phase='infinite';g.wave=5;g.ended='';g.front=-1;g.boss=null;g.bossPos=null;
  g.wonCycle=false;g.engaged=true;g.timeStart=g.time;g.stage=0;g.waveKills=0;g.queue=[];g.rest=0;
  g.safe=3.3;g.ward=g.maxWard;g.alarmTime=3;g.alarm='无尽来袭';g.alarmDetail='异兽将不断出现 · H 可回到自由街区';
  g.roundSpawn=0;g.next=1.53;g.overlordHint=false;g.skyNext=!!g.rushMode;g.nextGiant=4.5;g.siegeRecord=g.siegeRecord||0;
  g.next=0;g.siegePressure=1;g.lastElite=0;race=null;
  for(let k of ['web','moth','pup'])spawnMob(k);
  if(typeof musicCue==='function')musicCue('endless');syncGuard();syncUI();sfx('chime')
}
function breakEndless(){
 const g=guard;if(!g||g.phase!=='infinite')return;
 g.siegeRecord=max(g.siegeRecord,g.waveKills);g.phase='ready';g.nextIn=null;g.boss=null;g.bossPos=null;
 g.safe=3;g.alarm='守住了 '+minute(g.stage);g.alarmDetail='击退 '+g.waveKills+' 只 · 最佳 '+g.siegeRecord+' 只';g.alarmTime=3.5;
 for(let a of [monsters,hazards,podShots])a.length=0;
 for(let p of cargo)if(!p.local)p.moving=true;g.loop=0;g.queue=[];
 if(typeof musicCue==='function')musicCue('street');closeSheet(true);syncGuard()
}
function endlessDirector(g,t){
  g.siegePressure=min(10,1+floor(g.stage/46));
  const n=g.siegePressure,cap=min(touchUI?14:19,8+n);
  g.next-=t;if(!g.boss)g.nextGiant-=t;
  if(!g.boss&&g.nextGiant<=4.5&&g.nextGiant>0&&!g.overlordHint){
    g.overlordHint=true;g.alarmTime=4.48;g.alarm=(g.skyNext?Emberwing.def[1]:captains[4][1])+' 即将出现';g.alarmDetail=g.skyNext?Emberwing.def[4]:'清出街区，寻找巨兽的光核';
    tone(175,43,.64,.116,'triangle')
  }
  if(g.nextGiant<=0&&!g.boss){
    if(g.skyNext)Emberwing.spawn(g,true);
    else{
      let p=spawnMob('king',...championSpot(captains[4],vehicle||player),captains[4][2]);p.captain=true;p.name=captains[4][1];g.boss=p;
      p.hp=p.top=round((5700+915*n)*g.setting.tough)
    }
    g.skyNext=!g.skyNext;
    g.nextGiant=180;g.overlordHint=false;syncGuard()
  }
  if(g.next>0||monsters.length>=cap)return;
  const pick=nextRoll(),type=pick<.17?'web':pick<.34?'pup':pick<.5?'moth':pick<.64?'glob':pick<.77?'ram':pick<.86?'shell':'seer';
  let m;
  if(++g.roundSpawn%4===0&&!g.boss){
    const d=districts[floor(nextRoll()*17)];
    m=spawnMob(type,d.a,d.b,1.14);m.roamer=true;m.leaveAfter=rr(9,18)
  }else m=spawnMob(type,undefined,undefined,nextRoll()<min(.34,.07+.022*n)?1.36:1);
  m.hp=m.top=ceil(m.hp*(1+n*.173));m.speed*=1+min(.31,n*.037);
  g.next=clamp(1.1-.074*n,.39,1.05)*rr(.68,1.33)*(g.boss?1.55:1)*(g.hp<g.maxHP*.3?1.41:1)
}
