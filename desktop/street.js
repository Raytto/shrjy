// This file is included inside the game's lexical scope for Windows only.
function createPCGame(pc){
 const fields=('level hp maxHP ward maxWard xp roll power rate haste holster crit mag magnet drain coolFactor time best history kinds found kills gained hits shots received enemyBreak '+
   'rides ready shipAt nextRide trips waveLog aided seaBest done wave crowns revives playTime unlocked earned cleared gem story killBoss wonCycle vehicleWins '+
   'nextIn touring siegeRecord stock firstAid stockPick rot trial slot orbMode placements paid fireCount rideRanks kit packCells planPick mahjong packOrder '+
   'novaLevel skateboard orbFound teaChips anglingScore fishMeals emptyBottles baskets basketChain goals carGoals serves hotelWake '+
   'path clip switchGuide trialGuide dragonWave').split(' ');
 const txt=(cn,en)=>window.parkLanguage.en?en:cn;
 let due=0,elapsed=0,lastTime=0,warning=false;
 const save=pc.take();
 function current(){
   const controller=Controller.settings;
   return {sound:soundOn,look:sensitivity,follow:followBack,quality:budget.setting,
     resolution:budget.resolution,aa:budget.aa,padLook:controller.look,dead:controller.dead,
     invert:controller.invert,feedback:controller.feedback}
 }
 function apply(s){
   due=0;
   sensitivity=s.look;$('sense').value=String(s.look);soundOn=s.sound;
   initVolume=.27*s.volume/70;
   Object.assign(Controller.settings,{look:s.padLook,dead:s.dead,invert:s.invert,feedback:s.feedback});
   followBack=s.follow;restorePerspective();
   if(!padActive)for(const [selector,key] of [['#wearOpen kbd','I'],['#atlasQuick kbd','M'],['#interact kbd','E']]){
     const el=document.querySelector(selector);if(el)el.textContent=pc.keyLabel(key)
   }
   if(!padActive)$('atlasQuick').title=txt('城市地图 ','Map ')+pc.keyLabel('M');
   const q=budget;
   q.setting=s.quality;q.resolution=s.resolution;q.aa=s.aa;
   q.n=q.total=q.pixelStep=q.aaGood=q.aaSlow=q.pixelGood=q.pixelSlow=0;
   adjustBudget(min(memoryCeiling(),s.quality?[0,1,3,6][s.quality]:clamp(q.tier,1,4)),'PC',true);
   shadowDirty=reflectDirty=pauseFrameDirty=true;
   if(player&&guard){
     syncUI();updateSound();
     if($('phoneSettings'))openPhoneSettings();
     else if(gate==='pause'&&pausePage==='settings')openMenu('settings')
   }
 }
 function position(){
   const p=vehicle||player;
   return {x:p.x,y:p.y,z:p.z,a:player.a,p:player.p,alight:!!vehicle||!!player.fly||!!player.stool}
 }
 function loadPose(q){
   if(!q||![q.x,q.y,q.z,q.a,q.p].every(Number.isFinite)||!CDTerrain.inBounds(q.x,q.z))return;
   let {x,y,z}=q;
   Longquan.prepare?.(x,z,true);Peak.prepare?.(x,z);
   if(q.alight||obAt(x,y+.1,z,.32,1.63)){
     [x,z]=clearSpot(x,z,.6);
     y=max(terrainDeck(x,z),currentAt(x,z).h)+.08
   }else{
     const floor=floorAt(x,y+.33,z);
     if(Number.isFinite(floor)&&floor>-1e3&&abs(y-floor)>1)y=floor+.07
   }
   if(!Number.isFinite(y)||y< -500||y>1e4||obAt(x,y+.16,z,.29,1.5)){warning=true;return}
   Object.assign(player,{x,y,z,a:q.a,p:clamp(q.p,-1.51,1.51),vx:0,vy:0,vz:0,fly:false,swim:false,ground:false});
   driveCam=q.a;restorePerspective(null)
 }
 function snapshot(g){
   const data={};
   for(const k of fields)if(g[k]!=null&&g[k]!==Infinity)data[k]=g[k];
   data.packNoticed=[...g.packNoticed];
   data.creel=[...(g.creel||[])];
   data.garage=MotorNet.localGarage(g);
   return data
 }
 function loadRun(data){
   const g=guard;
   for(const k of fields)if(Object.hasOwn(data,k))g[k]=data[k];
   g.packNoticed=new Set(data.packNoticed);
   if(data.creel?.length)g.creel=new Set(data.creel);
   g.nextIn=data.nextIn??null;
   g.phase='ready';g.safe=3;
   if(!Object.hasOwn(arsenal,g.path))g.path='pulse';
   g.gear=gearStats(g.path,g.level);
   g.clip=clamp(data.clip??g.gear.cap,0,g.gear.cap);
   g.slot=Number.isInteger(g.slot)&&g.slot>=0&&g.slot<=8?g.slot:0;
   tool=stockSlots[g.slot];lifting=0;
   MotorNet.localGarage(g,data.garage||{})
 }
 function safe(){
   const g=guard;
   return !Online.active&&!Online.arena&&!Online.soloWorking&&g?.hp>0&&!g.ended&&!g.awaitStart&&!g.free&&g.phase==='ready'&&
     (!g.rushMode||reserve?.g?.phase==='ready'&&!reserve.run)&&!race&&!director&&!viewer&&!shootout&&
     ['', 'pause','pack','phone','map'].includes(gate)&&!Online.solo?.workTarget&&!Subway.active()&&!Takeover.active()&&
     !WorldStream.moving&&!RiverSport.active()&&!Leisure.current()&&!CampusCS.active()&&!Circuits.practice()&&!vehicle?.bumperRide
 }
 function capture(){
   if(!safe())return null;
   const g=guard,base=g.rushMode?reserve.g:g;
   const buildings=playerSites.filter(b=>b.active>0).map(b=>[b.kind==='royal'?0:1,b.x,b.z,b.rot]);
   const wood=blocks.filter(o=>!o.dead).map(o=>[o.x,o.y,o.z,o.materialID??0]);
   const point=position();
   return {format:1,place:String(placeName(vehicle||player)||'成都'),seconds:Math.floor(elapsed),cash:Mahjong.money(g),
     pose:point,hour:inGameTime(),frozen:skyTime.frozen,day:floor(localDayTicks()/dayTicks),
     look:pc.appearance||null,run:snapshot(base),boost:g.rushMode?snapshot(g):null,
     origin:g.rushMode?reserve.pos:null,medals:StreetTrophy.checkpoint(),stats:{...stats},score,high,
     collection:{rev:1,count:OrbTeam.count,slots:OrbTeam.slots.map(o=>o&&Object.fromEntries(Object.entries(o).filter(([,v])=>v==null||['number','boolean','string'].includes(typeof v))))},
     city:{revision:1,buildings,wood,damage:RubbleNet.localSites()}}
 }
 async function restoreCity(data){
   if(!data)return;
   if(data.revision!==1){warning=true;return}
   for(const [id,x,z,a] of data.buildings){
     if(![0,1].includes(id)||![x,z,a].every(Number.isFinite)||!CDTerrain.inBounds(x,z)){warning=true;continue}
     const def=sizeOf({slot:5,planPick:id});
     const spot=emptySlot(x,z,def,a,true);
     if(spot.err||!buildSite(spot))warning=true;
     await StreetStart.yieldToUI()
   }
   for(const [x,y,z,id] of data.wood){
     if(![x,y,z].every(Number.isFinite)||!CDTerrain.inBounds(x,z)||!blockSet[id]||!roomForBuild(1)){warning=true;continue}
     const [,t,c]=blockSet[id],d=blockUnit-.003;
     const o=piece(null,'block',x,y,z,d,d,d,c,t);
     o.materialID=id;blocks.push(o)
   }
   let deadline=performance.now()+6;
   for(const row of data.damage){
     if(!RubbleNet.loadSite(row))warning=true;
     if(performance.now()>=deadline){await StreetStart.yieldToUI();deadline=performance.now()+6}
   }
   shadowDirty=reflectDirty=bedDirty=true
 }
 async function restore(){
   apply(pc.prefs);
   if(!save){guard.touring=pc.tour;return}
   elapsed=save.seconds;
   if(save.look&&WardrobeB.valid(save.look)){
     pc.appearance=save.look;
     Object.assign(player,People.profile(save.look,2))
   }
   await restoreCity(save.city);
   for(const key of Object.keys(stats))if(Number.isFinite(save.stats?.[key]))stats[key]=save.stats[key];
   score=save.score||0;high=save.high||0;
   setHour(save.hour,save.frozen);
   if(Number.isInteger(save.day))skyTime.start+=24*save.day;
   loadRun(save.run);
   if(save.boost){
     loadPose(save.origin);toggleRampage(true);
     loadRun(save.boost)
   }
   if(save.collection)OrbTeam.importData(save.collection,guard);
   if(save.medals)StreetTrophy.checkpoint(save.medals);
   loadPose(save.pose);
   closestActors();syncUI();viewCamera(.04)
 }
 function ready(){
   // A rebound toggle closes the same panel that it opened. Other panel
   // keys still use the menu layout, including search and chat fields.
   const toggle={map:'KeyM',pack:'KeyI',phone:'KeyP'};
   pc.ready({capture,apply,current,pause,canRemap:k=>!gate&&!cursorPanel&&!paused||toggle[gate]===k});
   if(warning)pc.notice(txt('部分地点已改变，请检查落点和建筑。','Some locations changed. Check your spawn and buildings.'),7000)
 }
 function pause(){
   if(!guard||guard.ended||guard.awaitStart)return;
   cancelInput();
   if(!gate&&!paused&&!director&&!viewer)pauseOnHud(false,false)
 }
 function frame(stamp){
   // Keep the native refresh loop responsive while skipping complete,
   // evenly spaced simulation+draw pairs above the selected limit.
   if(pc.overlay||document.hidden){
     prev=stamp;lastTime=due=0;return false
   }
   const hz=pc.prefs.fps;
   if(hz){
     const period=1000/hz;
     if(due&&stamp<due-.8)return false;
     if(!due||stamp-due>period)due=stamp;
     due+=period
   }
   if(guard&&!guard.awaitStart&&!guard.ended){
     pc.start();
     if(!paused&&!hudPause&&lastTime)elapsed+=clamp((stamp-lastTime)*.001,0,.25)
   }
   lastTime=stamp;
   pc.tick(stamp);
   return true
 }
 return {restore,ready,frame}
}
