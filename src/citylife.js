// Street activities and character reactions. Local to the current visit.
/* @include gameplay/city-life/neighbours.js */
/* @include gameplay/city-life/residents-look.js */
const CityLife=(()=>{
 const english=()=>window.parkLanguage.en,nodMat=M();
 // Do not advance the random stream shared by the map and its save IDs.
 function unit(k){
   k=Math.imul(k^k>>>16,0x7feb352d);
   k=Math.imul(k^k>>>15,0x846ca68b);
   return ((k^k>>>16)>>>0)/4294967296
 }
 let lastMonster=-30,lastThreat='',busyScene=null,season='',nextVisit=0,nextChat=0;
 function alive(){
   return !!guard&&!guard.awaitStart&&!guard.ended&&!Online.arena&&!director&&!viewer&&
     !Subway.active()&&gate!=='home'&&!!player
 }
 /* @include gameplay/city-life/spots.js */
 /* @include gameplay/city-life/fixed-benches.js */
 /* @include gameplay/city-life/curb-drinks.js */
 /* @include gameplay/city-life/banter.js */
 /* @include gameplay/city-life/taxi-lines.js */
 /* @include gameplay/city-life/driver-voice.js */
 /* @include gameplay/city-life/taxi-talk.js */
 /* @include gameplay/city-life/driveby.js */
 /* @include gameplay/city-life/caption-layout.js */
 /* @include gameplay/city-life/speech.js */
 /* @include gameplay/city-life/trike-call.js */
 /* @include gameplay/city-life/alarm-voice.js */
 /* @include gameplay/city-life/interludes.js */
 /* @include gameplay/city-life/phone-uncle.js */
 /* @include gameplay/city-life/stage.js */
 /* @include gameplay/city-life/sayings.js */
 /* @include gameplay/city-life/sayings-art.js */
 /* @include gameplay/city-life/residents-scenes.js */
 /* @include gameplay/city-life/sugar-sketch.js */
 /* @include gameplay/city-life/sugar.js */
 /* @include gameplay/city-life/sugar-render.js */
 /* @include gameplay/city-life/art.js */
 /* @include gameplay/city-life/market-talk.js */
 /* @include gameplay/city-life/market-gear.js */
 /* @include gameplay/city-life/market-moves.js */
 /* @include gameplay/city-life/locals-lines.js */
 /* @include gameplay/city-life/locals-city-lines.js */
 /* @include gameplay/city-life/locals.js */
 /* @include gameplay/city-life/event-lines.js */
 /* @include gameplay/city-life/events.js */
 /* @include gameplay/city-life/recipient.js */
 /* @include gameplay/city-life/bottle-witness.js */
 /* @include gameplay/city-life/stone-watch.js */
 /* @include gameplay/city-life/river-uncle.js */
 /* @include gameplay/city-life/resident-reactions.js */
 /* @include gameplay/city-life/resident-adapter.js */
 /* @include gameplay/city-life/street-alarm-people.js */
 /* @include gameplay/city-life/pet-motions.js */
 /* @include gameplay/city-life/pet-details.js */
 /* @include gameplay/city-life/pets-art.js */
 /* @include gameplay/city-life/pets.js */
 /* @include gameplay/city-life/street-alarm.js */
 /* @include gameplay/city-life/wangjiang.js */
 /* @include gameplay/city-life/jiangan.js */
 /* @include gameplay/city-life/swun.js */
 /* @include gameplay/city-life/campus.js */
 function reset(){
   StreetAlarm.reset();AlarmVoice.reset();
   StreetPets.reset();CampusLife.reset();
   if(typeof StreetImpacts!=='undefined')StreetImpacts.reset();
   StreetCast.reset();StreetActors.reset();MarketTalk.clear();MarketMoves.reset();Sugar.reset();
   endPan();clearSpots();resetDialogue();NeighTalk.reset();StreetTalk.reset();DistrictTalk.reset();Diner.reset();ChengduStalls.reset();
   BottleWitness.reset();StoneWatch.clear();RiverUncle.reset();season='';nextVisit=nextChat=0;legacy=null
 }
 function tick(dt){
   TrikeCall.advance();Sugar.tick();
   if(!alive()){BottleWitness.clear();return}
   BottleWitness.update();
   const p=vehicle||player;
   refreshStreet(dt,p);
   if(sim<nextChat)return;
   nextChat=sim+.126;
   if(!vehicle)previousRide=-1;
   else if(previousRide<0)previousRide=sim;
   Diner.update(p);RiverUncle.update(p);StreetTalk.update(p);StreetSayings.update(p);
   if(abs(p.y)<6.5||vehicle)conversation(p)
 }
 // Races skip the normal town loop. Keep road reactions and impacts,
 // but omit unrelated street conversations, orders and spare seats.
 function raceTick(dt){
   if(dt>0&&alive()&&race?.cup)refreshStreet(dt,race.car||vehicle||player)
 }
 function refreshStreet(dt,p){
   if(vehicle)PassTalk.update(p);
   if(typeof StreetImpacts!=='undefined')StreetImpacts.tick(dt);
   StreetActors.tick(dt,p);
   ChengduStalls.tick(p);
   if((sim>=nextVisit||(p.x-lastX)**2+(p.z-lastZ)**2>140**2)&&abs(p.y)<6.5){
     nextVisit=sim+(vehicle?.097:.173);visit(p);
     for(const [n,until] of heard)if(until<sim||n.dead)heard.delete(n)
   }
   for(const o of groups)walkGroup(o);
   StreetPets.tick(dt,p);StreetAlarm.tick(dt,p)
 }
 function curbFloor(x,z,r,fixed=false){
   return curbReserved(x,z,r,fixed)?null:baseAt(x,z,r,fixed)
 }
 function hawker(n,pair){
   if(sim<nextLine||voice&&sim<voice.end||!visibleFrom(player,n))return false;
   return speak(n,pair,'streetFood')
 }
 function inspect(){
   return {groups,benches:FixedBenches.active,drinks,voice,sugar:Sugar.info(),witness:BottleWitness.person(),busyScene,season,passes,cells:cells.size,utterances,
      replyCount,cheers,topics:Object.fromEntries(groupsOfLines),heard:heard.size,events:StreetTalk.inspect(),residents:DistrictTalk.inspect()}
 }
 function occupiedAt(x,y,z,r=.85){
   const near=n=>n&&abs(n.y-y)<1.76&&(n.x-x)**2+(n.z-z)**2<(r+.34)**2;
   return !!(near(Diner.person())||near(BottleWitness.person())||StreetActors.near(x,y,z,r)||
     typeof StreetImpacts!=='undefined'&&StreetImpacts.occupiedAt(x,y,z,r))
 }
 return {tick,draw,reset,cheer,near,use,market:MarketMoves,npcs:StreetActors,paint(){paint();Sugar.paint();MarketTalk.paint();StreetResponse.paint();AlarmVoice.paint()},gesture,shadows,inspect,anchor,pinSpeech:pin,shuffle,canShuffle,watching,lowerHands,stallSite,curbReserved,curbFloor,hawker,
   campus:CampusLife,
   alarm:AlarmVoice.start,alarmRay:StreetAlarm.ray,alarmHit:StreetAlarm.hit,alarmNoise:StreetAlarm.noise,
   encounter(n,pair){return alive()&&speak(n,pair,'play',2)},
   playGroups:()=>groups,playBusy:()=>!!busyScene||!!Sugar.site||!!Sugar.held,
   dragon:fn=>SugarSketch.draw(0,1,fn),
   checkBenches:FixedBenches.recheck,occupiedAt,occupiedTiles,raceTick,matchLawns,canGreet:DistrictTalk.canGreet,finishedChat:DistrictTalk.finished,
   sugar:{key:Sugar.key,eat:Sugar.eat,focused:Sugar.focused,cancel:Sugar.cancel,get site(){return Sugar.site},first:SugarArt.first,body:SugarArt.body,camera:SugarArt.cameraView},
   anglers:RiverUncle,stoneFans:StoneWatch,pebbleFan,watchBottle:BottleWitness.watch,bottleRoom:BottleWitness.room,
   endCheers,endBottle(){endCheers('bottle');BottleWitness.clear()},
   shot:StreetTalk.shot,signal:StreetTalk.signal,pan:()=>busyScene?.o,endPan,
   hello:DistrictTalk.hello,occupied:DistrictTalk.occupied,hornHeard:DistrictTalk.horn,
   taxiHello,trikeSeat:TrikeCall.seat,residentLine(n,incident){
     const pair=DistrictTalk.approach(n,incident);
     return pair?.[english()?1:0]
   },
   pet:PetCircle.play,delivered:Diner.delivered,dinerLine:Diner.line,dinerArrive:Diner.arrive,recipient:Diner.person}
})();
