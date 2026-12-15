// One clock for the next available tier. Modal screens and side activities
// preserve the remainder. Manual starts consume the same clock.
function scheduleChallenge(g){
 g.nextIn=g.free?null:g.done===0?30:g.done===1?60:180;
}
function countChallenge(g,dt){
 if(g.nextIn==null||g.ended||g.free||g.phase!=='ready'&&g.phase!=='loot')return;
 if(gate||director||race||shootout||hudPause||paused||Subway.active()||document.hidden&&!capturing)return;
 g.nextIn=max(0,g.nextIn-dt);
 if(g.nextIn<1e-6&&g.phase==='ready')acceptChallenge(true)
}
function challengeLabel(g){
 const name=(touchUI?'':'J　')+(g.done>=captains.length?'开启无尽':'挑战 '+(g.done+1)+' 级');
 if(g.nextIn==null)return name+'　›';
 const left=ceil(max(0,g.nextIn-1e-6));
 return name+'　'+(innerWidth<=760?left+' 秒后开战':left+' 秒后自动开启')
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
 const g=guard;
 if(!g||g.ended||gate||director)return;
 if(g.phase!=='ready'){
    if(g.phase==='loot')toast('靠近金箱领取战利品 · 稍后自动吸附');
    return
 }
 g.nextIn=null;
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
function patrolSpawn(k,idx){
 const c=vehicle||player,a=vehicle?driveCam:player.a;
 for(let i=0;i<12;i++){
    const v=a+[0,.224,-.265][idx]*(i%3===1?.54:1)+(i<3?0:rr(-1.1,1.1));
    const d=idx===0&&i===0?10.28:idx===0?9+rr(0,3):13+rr(1,6);
    const x=c.x+sin(v)*d,z=c.z-cos(v)*d;
    if(x<(typeof Peak==='undefined'?west:Peak.minX)+1||x>east-1||z<north+2||z>south-2)continue;
    const h=terrainDeck(x,z);
    if(obAt(x,h+.05,z,.57,1.36)||monsters.some(n=>hypot(n.x-x,n.z-z)<1.88))continue;
    if(i<8&&scanRay(V(c.x,c.y+1.56,c.z),V(x-c.x,h+.63-c.y-1.56,z-c.z).normalize(),d+.2,false).d<d-.41)continue;
    const n=spawnMob(k,x,z);n.y=h;n.timer=2.88;n.focus=idx===0?1:0;
    return
 }
 const n=spawnMob(k);n.timer=3
}
function previewChampion(){
 const g=guard,def=captains[g.wave-1],c=vehicle||player;
 g.phase='alarm';g.rest=g.wave===5?8.8:g.wave<3?4.2:5.54;
 g.seal=g.rest;g.safe=g.rest+.81;g.ward=g.maxWard;plusLife(g,10);
 g.clip=g.gear.cap;g.reload=g.pulse=0;g.queue=[];g.activeChampion=def;
 g.bossPos=championSpot(def,c);
 g.alarm=def[1]+' 即将出现';g.alarmDetail=def[4];g.alarmTime=g.rest;
 for(let s of cargo)if(!s.local)s.moving=true;
 hazards.length=0;
 for(let i=0;i<3;i++)tone(225-g.wave*5,78,.59,.083,'triangle',i*.48);
 syncGuard()
}
// Search in the announced direction first. Score both the footprint and
// the actual sloped view to the creature, rather than a horizontal ray.
function giantSpot(def,c,shape){
 const a=vehicle?driveCam:player.a,king=def[0]==='king';
 const margin=min(19,shape.radius*.83),eye=V(c.x,c.y+1.66,c.z);
 // Compare the sightline to the real frontal target, not a point several
 // storeys behind it. One sampled rest pose serves all candidate directions.
 const aim=GiantArt.pose({id:0,kind:def[0],height:shape.height,walk:0,phase:1}).aim;
 let best=Infinity,spot;
 for(let j=0;j<36;j++){
   const turn=ceil(j*.5)*(j%2?1:-1)*.172,d=shape.entry*(j===0?1:.889+(j%5)*.059);
   const x=c.x+sin(a+turn)*d,z=c.z-cos(a+turn)*d;
   if(x<worldLeft+margin||x>east-margin||z<north+margin||z>south-margin)continue;
   const y=terrainDeck(x,z),high=shape.height;
   const v=V(x-sin(a+turn)*aim.z,y+(shape.air||0)+aim.y,z+cos(a+turn)*aim.z).sub(eye),L=v.length();
   const cover=scanRay(eye,v.normalize(),L,false);
   const probe=obAt(x,y+1.12,z,margin,min(high*.77,52));
   const cliff=abs(terrainDeck(x+margin,z)-terrainDeck(x-margin,z))+
         abs(terrainDeck(x,z+margin)-terrainDeck(x,z-margin));
   // A crown visible above a low rise is a viable approach for the king.
   const stop=max(0,L-shape.radius*.24-cover.d)/L;
   const cost=abs(turn)*3.26+(stop>.01?7:0)+stop*(king?21:29)+min(12,cliff*.67)+
      (probe?(probe.type==='rock'||probe.b?.H>high*.57?23:probe.b?9:3):0)+
      min(9,abs(y-c.y)*.133)+(king?0:overWater(x,z)?9:0);
   if(cost<best){best=cost;spot=[x,z]}
   if(cost<1.18)break
 }
 return spot||spawnLocation(def[0],c)
}
function championSpot(def,c){
 const shape=GiantArt.profile(def[0],def[2]);
 if(shape)return giantSpot(def,c,shape);
 const k=def[0],a=vehicle?driveCam:player.a,R=fauna[k][4]*def[2];
 let backup=null,best=1e10;
 for(let i=0;i<22;i++){
   const turn=i*.138*(i%2?1:-1),d=k==='king'?rr(49,61):clamp(16+R*2.92-i*.24,11,36);
   const x=c.x+sin(a+turn)*d,z=c.z-cos(a+turn)*d;
   if(x<(typeof Peak==='undefined'?west:Peak.minX)+2||x>east-2||z<north+3||z>south-3)continue;
   const y=terrainDeck(x,z);
   const blocked=obAt(x,y+.11,z,min(2.45,R*.53),2.77);
   const los=scanRay(V(c.x,c.y+1.58,c.z),V(x-c.x,y+R*.66-c.y-1.58,z-c.z).normalize(),d+1,false);
   const cost=(blocked?4:0)+max(0,d-.42-los.d)*.72+abs(turn)+abs(y-c.y)*.1;
   if(cost<best){best=cost;backup=[x,z]}if(!blocked&&los.d>=d-.63&&i<4)break
 }
 return backup||spawnLocation(k,c)
}
function releaseChampion(){
 const g=guard,def=g.activeChampion,c=vehicle||player;
 if(def===Emberwing.def)return Emberwing.spawn(g);
 const [k,name,sz,hp]=def;
 const giant=GiantArt.profile(k,sz),announced=g.bossPos&&hypot(c.x-g.bossPos[0],c.z-g.bossPos[1]);
 if(!announced||announced>max(67,(giant?.entry||0)*1.48)||giant&&announced<giant.radius*1.48)g.bossPos=championSpot(def,c);
 let [x,z]=g.bossPos;
 const n=spawnMob(k,x,z,sz);n.captain=true;n.elite=true;
 n.name=name;n.hp=n.top=round(hp*g.setting.tough*(1+g.loop*.46)*(1+g.loop*.28));
 n.walk=0;n.focus=1;n.spawn=1.12;n.timer=1.37;
 n.y=terrainDeck(x,z)+n.air;
 n.speed*=g.wave<3?.83:.93;TownSound.wind(n,true);
 g.phase='duel';g.boss=n;g.adds=6.31;g.summons=0;g.wake=2.08;
 g.alarm=name;g.alarmDetail=def[4];g.alarmTime=2.05;g.rest=0;
 if(k!=='king'){
    if(!n.flying)g.enemyBreak+=monsterStrike(V(n.x,n.y+1.06,n.z),min(3.6,n.radius+1.22),7);
    ring(V(n.x,n.y+.5,n.z),n.radius*3.9,0xffaa50,.75);
    shaking=.075;sfx('fall')
 }
 syncGuard()
}
const lastHunters=g=>g.phase==='swarm'&&g.engaged&&!g.queue.length&&monsters.length<=2;
function fieldTarget(n,c){
 const g=guard;
 if(lastHunters(g)||g.engaged&&!n.roamer&&blip(n,c)>31){n.quarry=null;n.chaseUntil=0;return c}
 if(n.captain||n.kind==='king'||n.focus===1||g.phase==='infinite'&&n.id%5!==1||blip(n,c)<2.93||n.provoke>g.time||n.id%3===0&&g.engaged)return c;
 if(n.chaseUntil>g.time&&n.quarry&&!n.quarry.dead&&!n.quarry.seated&&!n.quarry.rescuedDown)return n.quarry;
 n.chaseUntil=g.time+rr(1.83,4.14);
 let best=null,bd=clamp(blip(n,c)*1.44,8,24);
 const consider=(x,scale=1)=>{let d=hypot(x.x-n.x,x.z-n.z)*scale;if(d<bd){bd=d;best=x}};
 for(const p of crowd)if(!p.seated&&!p.rescuedDown&&abs(p.x-n.x)<21&&abs(p.z-n.z)<21)consider(p,1.12);
 for(const v of cars)if(!v.dead&&v!==vehicle&&abs(v.x-n.x)<24&&abs(v.z-n.z)<24)consider(v,.79);
 if(!best||n.id%4===0)region(n.x,n.z,15,o=>{
   if(!o.b||o.y>3.85||o.y+o.h*.5<.78||o.type!=='wall'&&o.type!=='core')return;
   const d=hypot(o.x-n.x,o.z-n.z)*.91;
   if(d<bd){bd=d;best={x:o.x,z:o.z,y:groundAt(o.x,o.z),wall:o}}
 });
 if(best&&n.id%3===1&&g.lastFight>g.time-3.42)best=null;
 n.quarry=best;return best||c
}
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
 if(n.dragon)Firefriend.received(g);
 g.front=[2,7,12,15,17][g.wave-1];g.boss=null;g.bossPos=null;
 shaking=.14;[329,493,659,784,987].forEach((a,i)=>tone(a,a*1.01,.37,.1,'triangle',i*.095));
 if(typeof musicCue==='function')musicCue('street');
 syncGuard()
}
function toNextSite(){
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
 openSheet('result','<div class="window confirmBox respawn"><div class="eyebrow">RESCUE　 /　 '+(g.phase==='infinite'?'无尽挑战':'挑战 '+(g.done+1)+' 级')+'</div><h2>救援到了</h2><p>'+(g.boss?g.boss.name:fauna[g.from]?.[0]||'异兽')+' 让你暂时倒下了。复活后恢复全部生命和护盾，保留装备、经验和当前进度。</p><div class="subNote">LV '+g.level+'　'+g.gear.name+'　 /　 本轮击退 '+g.waveKills+'</div><button class="launch" data-go="revive">立即复活 <small>ENTER</small></button></div>')
}
function rescuePlayer(){
 const g=guard;if(!g||g.ended!=='lost')return;
 g.ended='';plusLife(g,g.maxHP,'复活');g.ward=g.maxWard;g.revives++;g.safe=5.53;g.hurt=0;g.reload=0;g.clip=g.gear.cap;
 g.pulse=0;stun=0;cool=0;player.vy=player.vz=player.vx=0;
 if(obAt(player.x,player.y+.02,player.z,.32,1.7)){
    const [x,z]=clearSpot(player.x,player.z);player.x=x;player.z=z;player.y=terrainDeck(x,z)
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
  if(++g.roundSpawn%8===0&&!g.boss){
    const d=districts[floor(nextRoll()*17)];
    m=spawnMob(type,d.a,d.b,1.14);m.roamer=true;m.leaveAfter=rr(9,18)
  }else m=spawnMob(type,undefined,undefined,nextRoll()<min(.34,.07+.022*n)?1.36:1);
  m.hp=m.top=ceil(m.hp*(1+n*.173));m.speed*=1+min(.31,n*.037);
  g.next=clamp(1.1-.074*n,.39,1.05)*rr(.68,1.33)*(g.boss?1.55:1)*(g.hp<g.maxHP*.3?1.41:1)
}
