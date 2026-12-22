// Browsers may reserve Escape for releasing pointer lock. Share the same
// activity route between a real key press and the resulting unlock event.
function matchExit(){
 if(gate||paused||director||!guard||guard.awaitStart||guard.ended)return false;
 if(race?.cup){GrandPrix.menu();return true}
 if(Online.arena){openMenu();return true}
 if(race)return ask('退出计时赛？','Leave the time trial?',()=>endRace());
 if(vehicle?.bumperRide)return ask('退出碰碰车？','Leave bumper cars?',()=>BumperPark.leave());
 if(vehicle?.circuitTest)return ask('结束试驾？','End the test drive?',()=>board());
 if(player.skate)return ask('离开滑板？','Step off the skateboard?',()=>SkateStreet.off());
 if(shootout)return ask('结束投篮？','End basketball practice?',()=>shotReset());
 if(RiverSport.active())return ask('退出沙滩排球？','Leave beach volleyball?',()=>RiverSport.leave());
 if(Saturday.participating())return ask('退出当前活动？','Leave this event?',()=>Saturday.leave());
 if(StreetPlay.exitMini?.())return true;
 if(Takeover.active())return ask('取消上车？','Cancel boarding?',()=>{if(Takeover.active())Takeover.cancel(true)});
 if(vehicle){
   const c=vehicle,rideId=Online.me?.ride?.id,rideSeat=Online.me?.ride?.seat,motor=c.motorId,seat=c.motorSeat,deck=c.parkSeat;
   const curb=MotorNet.curb,taxi=curb.taxiSeat(c)||curb.waiting()===c||curb.changing()?.c===c;
   const flying=c.rig&&c.support>=2;
   MotorNet.curb.hide();
   const label=taxi?['确认下车？提前下车可能结束本次行程','Get out? Leaving early may end this trip.']:
     flying?['结束飞行并降落？','Land and leave the aircraft?']:
     c.rig&&c.support===1||deck!=null?['下船？','Leave the boat?']:['离开当前载具？','Leave this vehicle?'];
   return ask(...label,()=>{
     // A remote ride can arrive or change seats with the dialog still open.
     // Use the regular dismount path, including auto-landing and safe spots.
     if(c.motorId===motor&&c.motorSeat===seat&&c.parkSeat===deck&&
        rideId===Online.me?.ride?.id&&rideSeat===Online.me?.ride?.seat)rideKey(true)
   },true)
 }
 const metro=Subway.area();
 if(metro){
   const ride=metro.ride,train=ride||metro.auto?.on;
   return ask(...(train?['到站下车？','Get off at the next stop?']:['前往地铁出口？','Head to the station exit?']),()=>{
     if(metro!==Subway.area()||metro.leaving||metro.pending||metro.skip||metro.leave)return;
     if(metro.auto){if(metro.auto.on)metro.skip=true;return}
     if(metro.ride===ride)Subway.exit()
   })
 }
 if(player.stool){
   const {p,mode}=player.stool;
   const label=p?.kind==='ear'?['结束采耳？','Finish ear cleaning?']:
     p?.parkTrain?['离开小龙滑车？','Leave the park ride?']:
     p?.rollSeat?['离开滑椅？','Leave the rolling chair?']:
     mode==='food'?['结束用餐？','Finish this meal?']:
     mode==='vending'?['结束喝饮料？','Finish your drink?']:
     Leisure.exercise(mode)?['结束锻炼？','Finish exercising?']:['起身离开？','Get up?'];
   return ask(...label,()=>standUp())
 }
 if(!Online.active&&player.fly)return ask('结束飞行？','Stop flying?',()=>{if(player.fly)toggleFlight()});
 if(Online.boards?.canCancel)return ask('取消放置木牌？','Cancel sign placement?',()=>Online.boards.cancelPreview());
 const pan=CityLife.pan(),sugar=CityLife.sugar;
 if(pan)return ask('结束摊饼？','Stop making the pancake?',()=>{if(pan===CityLife.pan())CityLife.endPan()});
 if(sugar.focused()){
   const site=sugar.site;
   return ask('取消糖画？','Cancel sugar painting?',()=>sugar.cancel(site))
 }
 if(guard.phase==='infinite')return ask('结束无尽挑战？','End the endless challenge?',()=>breakEndless());
 return false

 function ask(zh,en,leave,leavingVehicle=false){
   const english=window.parkLanguage.en,owner=guard,actor=player,car=vehicle,attempt=race,seat=player.stool,shots=shootout;
   const me=Online.me?.id;
   openSheet('ask','<section class="window confirmBox" role="dialog" aria-modal="true" aria-labelledby="activityTitle">'+
    '<h2 id="activityTitle">'+(english?en:zh)+'</h2><div class="otherModes">'+
    '<button class="uiAction" type="button" data-go="resume">'+(leavingVehicle?(english?'Cancel':'取消'):english?'Continue':'继续游戏')+'</button>'+
    '<button class="uiAlt" type="button" data-exit-activity>'+(leavingVehicle?(english?'Exit vehicle':'退出载具'):english?'Leave':'确认退出')+'</button></div></section>');
   const sheet=$('sheet'),exit=sheet.querySelector('[data-exit-activity]');
   sheet.querySelector('[data-go=resume]').focus({preventScroll:true});
   exit.onclick=()=>{
     if(gate!=='ask'||!sheet.contains(exit)||exit.disabled)return;
     exit.disabled=true;
     // Online rounds can end while their confirmation is on screen.
     if(owner===guard&&!guard.ended&&actor===player&&vehicle===car&&attempt===race&&player.stool===seat&&shots===shootout&&
        me===Online.me?.id&&(!Online.active||Online.connected))leave();
     if(gate==='ask'&&sheet.contains(exit))resumeGame()
   };
   return true
 }
}
