const levels=[
 {title:'初探',harm:.62,tough:.82,pace:.85,hp:135,ward:32},
 {title:'标准',harm:.87,tough:.97,pace:.95,hp:100,ward:20},
 {title:'危城',harm:1.45,tough:1.37,pace:1.16,hp:90,ward:15}
];
const chapters=[
 ['巷口异动','斑点蛛只会近身扑咬，边退边按住左键',5,0,0,0,0,0,0,1.94,4],
 ['空中来客','抬头找电翅蜂，Q 震退棘背兽',3,5,4,0,0,0,0,1.65,6],
 ['铁角轰鸣','泡沫妖会分裂，避开铸角犀冲锋',3,3,2,4,4,0,0,1.42,8],
 ['钳卫登陆','躲开巨钳落点，用载具拉开距离',2,3,4,3,3,3,3,1.24,10],
 ['渊冠降临','巨兽的先锋登岸了',3,4,4,3,4,4,5,1.06,12]
];
function eraseRun(prebuilt=false,progress=null){
 const fromLobby=prebuilt||gate==='home'&&!director&&!guard&&!stats.broken&&parts.length>0;
 clearPack();
 for(const a of [monsters,hazards,cargo,rays,podShots,labels])a.length=0;
 routeSeen=routeHome=-1;routeTimer=0;
 guard=null;if(!prebuilt){gate='';paused=false}mutedUI=false;pauseParent='';sheetWasReleased=false;
 leaveLook(false);cancelInput();$('panel').hidden=true;if(!prebuilt)$('sheet').hidden=true;$('battle').hidden=true;$('marks').hidden=true;
 $('hud').classList.remove('combat','cruising');document.body.classList.remove('inHome');
 $('slow').hidden=false;$('mobTalk').hidden=false;resumeLock=false;hasControl=false;
 if(progress)return restartSteps(true,false,progress);
 restart(true,fromLobby);
}
function beginGame(free=false,which=0,browse=false,carry=false,prebuilt=false){
 if(!carry){eraseRun(prebuilt);setHour()}
 setupRun(free,which,browse,carry,prebuilt)
}
function setupRun(free,which,browse,carry,prebuilt){
 const setting=levels[difficulty];
 guard={setting,free,wave:0,loop:0,id:0,dropID:0,level:1,hp:setting.hp,maxHP:setting.hp,ward:setting.ward,maxWard:setting.ward,
   xp:0,roll:floor(Math.random()*4294967295),power:1,rate:1,haste:0,holster:1,crit:.075,mag:1,magnet:11,drain:0,coolFactor:1,time:0,
   streak:0,best:0,history:[],kinds:{},found:{},kills:0,gained:0,hits:0,shots:0,waveKills:0,chainEnd:0,received:0,lastHit:-13,enemyBreak:0,
   rides:Array(4).fill(free),ready:[0,0,0,0],shipAt:[4,14,34,66],nextRide:0,trips:[0,0,0,0],waveLog:[],aided:0,
   buff:0,hurt:0,flash:0,safe:0,tag:0,medic:0,pulse:0,tripCD:0,xpFlash:0,bloom:0,alarmed:false,rest:0,
   pickFor:0,tipLeft:0,alarmTime:0,finish:0,ended:'',boss:null,seal:0,ringIndex:0,seaTime:0,seaBest:Infinity
 };
 for(let n of crowd){n.life=n.vital=64;n.rescuedDown=0}
 const guide=crowd[0];Object.assign(guide,{...welcomeStart});
 const g=guard;
 document.body.classList.remove('inHome');$('hud').classList.add('combat');$('hud').classList.toggle('cruising',free);
 $('battle').hidden=$('marks').hidden=false;
 $('modeButton').textContent=free?'环湾':'街区';
 if(!free){
   if(!carry)Object.assign(player,courtStart);
   initQuest(g);equip('pulse');g.slot=2;syncUI();viewCamera(.04);if(!browse)closeSheet(true)
 }else{
   Object.assign(player,{x:0,y:seaDatum+.32,z:seaStart+7,p:-.135,a:PI});
   initQuest(g);equip('pulse');gate='fleet';deploy(which);if(mouseMode&&!touchUI&&!armed)playMouse()
 }
 syncUI();if(!prebuilt)display(.016);prev=performance.now()
}
function startWave(n){
 const g=guard;if(!g||g.free)return;
 g.wave=n;g.rest=0;g.waveKills=0;g.stage=0;g.spawned=0;g.lastSpawn=0;g.waveHP=g.hp;g.waveLoss=g.received;
 g.alarmTime=n===1?2.81:2.45;g.alarm=chapters[n-1][0];g.alarmDetail=chapters[n-1][1];
 g.next=1.95;g.safe=max(g.safe,1.16);g.seal=0;g.queue=[];
 const row=chapters[n-1],keys=['web','pup','moth','glob','ram','shell','seer'];
 for(let i=0;i<keys.length;i++)for(let j=0;j<row[2+i];j++)g.queue.push(keys[i]);
 g.queue=shuffleList(g.queue);
 if(n===1){
   for(let i=0;i<3;i++){g.queue.pop();g.spawned++;patrolSpawn('web',i)}
   g.next=3.64;g.safe=3.51
 }else{
   const priority=['','web','pup','glob','seer','shell'][n];
   const i=g.queue.indexOf(priority);if(i>=0){g.queue.splice(i,1);g.queue.unshift(priority)}
   g.next=.25
 }
 g.quota=g.spawned+g.queue.length;syncGuard();
 tone(293,370,.16,.08);tone(392,466,.23,.087,'triangle',.133)
}
function breakWave(){previewChampion()}
function battleTick(t,elapsed=t){
 const g=guard;if(!g||paused&&!liveOverlay())return;
 // A borrowed car may arrive midway through an existing challenge. Pause
 // that clock and its actors exactly as in a race, without resetting progress.
 if(vehicle?.circuitTest){
    if(Circuits.practice())return;
    vehicle.circuitTest=null
 }
 if(g.ended){if(!gate)resultScreen();return}
 g.time+=t;if(playing(g)){g.playTime+=t;g.stage+=t}
 battleEffects(t);if(!Online.arena){packTick(t);fleetTick(t);bystanders(t);OrbTeam.tick(t)}
 if(typeof streetTick==='function')streetTick(t);
 if(g.free){ferryRun(t);return}
 if(Online.active)return;
 countChallenge(g,elapsed);
 const c=vehicle||player;
 if(g.phase==='alarm'){
    g.rest=max(0,g.rest-t);
    if(!g.rest)releaseChampion()
 }else if(g.phase==='swarm'||g.phase==='duel'||g.phase==='infinite'){
    rebuildRoutes(t,c);
    const row=chapters[g.wave-1];if(g.phase==='infinite')endlessDirector(g,t);else g.next-=t;
    if(g.phase==='swarm'&&g.queue.length&&g.next<=0&&monsters.length<row[10]){
      const k=g.queue.shift();
      spawnMob(k,undefined,undefined,g.wave>=5&&g.spawned%8===6?1.23:1);
      g.spawned++;g.next=row[9]*(monsters.length<=1?.78:1)*(g.hp<g.maxHP*.28?1.39:1)
    }
    if(g.phase!=='infinite'&&g.boss&&g.boss.kind==='king'&&!g.boss.dragon&&!g.boss.dead){
      g.adds-=t;
      if(g.adds<=0&&monsters.length<6&&g.summons<5){
         spawnMob(g.summons%2===0?'moth':'pup');spawnMob(g.summons%3===0?'seer':'web');
         g.summons++;g.adds=g.boss.phase===1?10.3:8.12
      }
    }
    for(let n of monsters)if(!n.dead)creatureMotion(n,t,fieldTarget(n,c));
    tickHazards(t,c);
    if(!g.ended&&!g.queue.length&&!monsters.some(o=>!o.dead)&&g.phase==='swarm')breakWave()
 }
 for(let i=monsters.length-1;i>=0;i--)if(monsters[i].dead)monsters.splice(i,1);
 tickCargo(t);
 if(g.ended){resultScreen();return}
 if(g.rushMode){g.xp=0;g.clip=g.gear.cap;g.reload=0;return}
 while(g.xp>=needXP(g.level))grow(g)
}
function showHome(){
 fromAtlas=false;pin=-1;

 eraseRun();setHour(14.17,true);gate='home';document.body.classList.add('inHome');$('hud').hidden=true;
 for(const [k,x,y,z,size,a] of [['king',-.24,.11,-24.76,.709,.034],['web',-.95,.03,-5.56,1.3,.02],['web',1.361,.03,-7.46,1.045,-.455],['pup',-2.64,.05,-6.34,1.02,.56],['moth',1.874,3.163,-7.32,1.02,-.278],['moth',-2.45,3.69,-8.7,.711,.42]]){
   monsters.push({kind:k,x:-69.24+x,y,z:z+204.7,a,walk:0,id:monsters.length,size,radius:fauna[k][4]*size,hurt:0,phase:1,spawn:0,wind:0})
 }
 homeScreen();syncLook();updateSound()
}
function heroView(t){
 const s=sin(sim*.13);
 if(W/H<.89){camera.position.set(-67.12+s*.44,1.45,207);camera.lookAt(-70.2,3.24,183);camera.fov=69}
 else{camera.position.set(-68.21+s*.57,1.74+.054*sin(sim*.43),205.17);camera.lookAt(-79,4.38,183.21);camera.fov=63.6}
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
 for(let n of monsters){n.walk=sim*1.1+n.id;if(n.kind==='moth')n.y=(n.id===4?3.31:3.76)+.31*sin(sim*2.11+n.id)}
}

