// Walk-up services share a short, line-of-sight interaction. Destroying the object also removes its function.
// Register each visible seat in a small set of nearby buckets. Destroyed
// seats use the ordinary piece lifetime check, including after a collapse.
/* @include gameplay/workday-content.js */
/* @include gameplay/studio-gate.js */
/* @include gameplay/workday.js */
/* @include gameplay/match-corner.js */
/* @include gameplay/ear-art.js */
/* @include gameplay/ear-talk.js */
/* @include gameplay/ear-care.js */
/* @include gameplay/classroom-seats.js */
const streetSeats=new Map();
function addOutdoorSeat(o,a,title='街角长椅',base=0){
 const v=sin(a),u=cos(a),x=o.x+v*.176,z=o.z+u*.176;
 const p={o,x,z,y:o.y+.18,a,seatY:base+.054,py:base,px:x+v*1.63,pz:z+u*1.63,title,kind:'bench',reach:2.121,openAir:true};
 for(let i=floor((x-9)/32);i<=floor((x+9)/32);i++)for(let j=floor((z-9)/32);j<=floor((z+9)/32);j++){
    const key=i*8192+j;
    if(!streetSeats.has(key))streetSeats.set(key,[]);
    streetSeats.get(key).push(p)
 }
 return p
}
// The same map and lifetime check also back non-seated pavement furniture.
function addStreetsideService(o,a,kind,title){
 const v=sin(a),u=cos(a),dep=kind==='vending'?.46:.32;
 return Object.assign(addOutdoorSeat(o,a,title),{kind,x:o.x+v*dep,z:o.z+u*dep,y:kind==='vending'?1.34:.88,
   px:o.x+v*1.68,pz:o.z+u*1.68,py:.038,reach:2.04})
}
const deskActions=[
 ['封版下班','今天不改了，让测试也回家。','同事集体冲向门口 · 附近市民恢复'],
 ['水产养殖','把桌面的鱼，带上回家的地铁。','背包补满 3 份鱼干 · 受伤自动食用'],
 ['回滚一版','只恢复车况，工时不在备份里。','修好附近 35 米内的车辆和停放的飞机']
];
const useVerb={fish:'钓鱼',table:'入座',cards:'入座',food:'来一份',inn:'入住',lift:'乘梯',checkin:'打卡',coffee:'喝咖啡',desk:'开工',vending:'买水',bench:'坐下',bike:'骑行',ping:'乒乓球',billiard:'打台球',arcade:'玩街机',snack:'拿零食',tread:'跑步',spin:'骑单车',yoga:'压腿',curl:'举哑铃',bin:'回收',empty:'捡空瓶'};
Object.defineProperties(useVerb,{
 match:{get:()=>window.parkLanguage.en?'Read notes':'看纸条'},
 pebble:{get:()=>window.parkLanguage.en?'Catch pebbles':'抓石子'},
 hotpot:{get:()=>window.parkLanguage.en?'Sit for hotpot':'坐下涮火锅'},
 malt:{get:()=>window.parkLanguage.en?'Choose':'选糖'},
 clothes:{get:()=>window.parkLanguage.en?'Try on':'试衣'},
 flip:{get:()=>window.parkLanguage.en?'Flip':'扔瓶子'},
 streetAct:{get:()=>window.parkLanguage.en?'Join in':'凑个热闹'}
});
let localPause=null,openOffice=null;
function liveStop(p){return p&&p.o&&!p.o.dead&&!p.o.falling}
function streetClear(){
 EarCare.reset();
 if(typeof StreetPlay!=='undefined')StreetPlay.reset();
 if(typeof Hotpot!=='undefined')Hotpot.reset();
 if(typeof MaltCandy!=='undefined')MaltCandy.reset();
 if(typeof ClothesMarket!=='undefined')ClothesMarket.reset();
 if(typeof ClothesShop!=='undefined')ClothesShop.reset();
 BumperPark.reset();Workday.reset();CityLife.reset();Saturday.reset();CampusCS.reset();BottleFlip.reset();PebbleSpots.reset();openOffice=localPause=null;Leisure.reset();if(player)player.stool=null;if(typeof resetLocals==='function')resetLocals()
}
function streetStart(g){
 g.espresso=0;g.paidLeave=0;g.drink=0;g.stamps=0;g.fixes=0;
 g.mood=g.fitness=g.energy=g.fullness=g.emptyBottles=0;
 // No item id is shared with a helicopter. A physical scooter is found at a curb, like the other parked cars.
 for(let [x,z,a] of [[-16.4,18,-.03],[-46.2,4.41,.03],[-9.26,-28.99,-1.59],[MX(410),MZ(453),.04],[MX(420),MZ(763),HPI],[...gp(52,1007,1021),PI],[MX(417),MZ(88),0],[MX(383),MZ(308),PI]]){
   let [X,Z]=openParking(x,z,a,16);
   if(Number.isFinite(X))addCar(X,Z,a,scooterSpec.color,16,false,false)
 }
 if(typeof setLocals==='function')setLocals(g);
 Daylife.start(g)
}
function stationClear(p,from=player){
 const o=V(from.x,from.y+1.67,from.z),d=V(p.x,p.y,p.z).sub(o),range=d.length();
 const r=scanRay(o,d.normalize(),range+.24,false,true);
 return r.o===p.o||r.d>=range-.09||p.generated&&r.o?.type==='tree'&&range<1.65
}
function nearestStop(extend=0){
 const fish=Angling.near(extend);if(fish&&fish.kind!=='fish')return fish;
 const lift=typeof parkLiftNear==='function'?parkLiftNear(extend):null;
 if(!guard||guard.ended||vehicle||player.stool||player.swim||player.fly||player.y<-.8&&!EastCourt.inside(player.x,player.z))return lift||fish;
 const bumper=BumperPark.near();if(bumper)return bumper;
 const board=Online.boards?.near(extend);if(board)return board;
 const flat=typeof WalkupLife!=='undefined'&&WalkupLife.near(extend);if(flat)return flat;
 const campus=D4Access.inside(player.x,player.z)||player.x>=-560&&player.x<=30&&player.z>=-225&&player.z<=285;
 const interior=occupiedRoom(player)?.b?.indoorStops||(typeof guiStops!=='undefined'?guiStops:null);
 let best=lift,high=-99,X=sin(player.a),Z=-cos(player.a);
 if(lift){
   let dx=lift.x-player.x,dz=lift.z-player.z,d=hypot(dx,dz);
   high=(dx*X+dz*Z)*2.3/max(.2,d)-d+.13
 }
 let n=campus?parkStops.length:0;
 const nearby=streetSeats.get(floor(player.x/32)*8192+floor(player.z/32)),m=n+(interior?.length||0);
 for(let i=0;i<m+(nearby?.length||0);i++){
   const p=i<n?parkStops[i]:i<m?interior[i-n]:nearby[i-m];
   if(!liveStop(p)||Online.arena&&p.kind==='food')continue;
   const dx=p.x-player.x,dz=p.z-player.z,d=hypot(dx,dz);
   if(d>=p.reach+extend||abs(p.y-player.y-1) >1.67)continue;
   const dot=(dx*X+dz*Z)/max(.2,d),score=dot*2.3-d;
   if(dot<(d<.67?-.2:.403)||score<high||!stationClear(p))continue;
   best=p;high=score
 }
 const anchor=Leisure.nearestBottle(best,high,extend)||Workday.nearby(best,extend)||lift||fish;
 if(anchor||Online.arena)return anchor||null;
 const seat=typeof ClassroomSeats!=='undefined'&&ClassroomSeats.near();if(seat)return seat;
 const ear=EarCare.near(extend);if(ear)return ear;
 const pot=typeof Hotpot!=='undefined'&&Hotpot.near(extend);if(pot)return pot;
 const candy=typeof MaltCandy!=='undefined'&&MaltCandy.near(extend);if(candy)return candy;
 const gym=typeof CityGym!=='undefined'&&CityGym.near(extend);if(gym)return gym;
 const coaster=typeof CDPlaces!=='undefined'&&CDPlaces.coaster?.near(extend);
 if(coaster)return coaster;
 const clothes=typeof ClothesMarket!=='undefined'&&ClothesMarket.closest(extend);if(clothes)return clothes;
 const stall=ChengduStalls.near(extend);if(stall)return stall;
 const activity=CityLife.near(extend),drink=BottleFlip.near(extend);
 if(activity?.streetScene?.tiles&&drink)return BottleFlip.aimed(drink)?drink:activity;
 // Look down at a bottle to choose it over a chair or a live cooking game.
 // The follow-up key for lifting a cake must always reach the original pan.
 if(!activity||!drink)return drink||activity||PebbleSpots.near(extend)||CityLife.anglers.near(extend);
 return activity.streetScene===CityLife.pan()||player.p>-.34&&
   blip(activity,player)<blip(drink,player)+.46?activity:drink
}
function aidNow(){return neighbor?.rescuedDown>0&&blip(player,neighbor)<3.95}
function stationLabel(){
 if(player.stool?.p?.gym)return window.parkLanguage.en?'Exit':'结束';
 if(player.stool)return player.stool.p?.parkTrain?(window.parkLanguage.en?'Exit':'下车'):player.stool.mode==='bench'?'起身':'结束';
 if(!Online.arena&&!vehicle&&!player.stool&&ChengduHomes.prompt())return '互动';
 if(Subway.near())return '进站';
 if(Tennis.near())return '网球';
 if(typeof nearPitchBall==='function'&&nearPitchBall())return '射门';
 if(typeof RiverSport!=='undefined'&&RiverSport.near())return RiverSport.label();
 if(typeof activeCourt==='function'&&(shootout||activeCourt(.47)))return shootout?'投篮':'开球';
 if(vehicle)return vehicle.rig?'调度':!Online.active&&vehicle.style!==15&&neighbor&&!neighbor.rescuedDown&&!vehicle.passenger&&abs(vehicle.sp)<5.5?'接人':'鸣笛';
 const p=nearestStop();
 if(aidNow()&&!p)return '救援';
 if(p?.kind==='food'&&stationCD(p)>0)return '正在补货';
 return p?Leisure.verb(p):buddy?'道别':neighbor&&!guard.free&&(!Online.active||CityLife.canGreet(neighbor))?(Online.active?'招呼':'结伴'):'调度'
}
function stationPrompt(){
 if(typeof StreetPlay!=='undefined'&&StreetPlay.active('e'))return '';
 const key=typeof SceneKeys==='undefined'?'E':SceneKeys.label('main','E'),prefix=key?key+' ':'';
 const entry=Subway.near();if(entry)return (touchUI||!key?'走入站口':'走入站口或按 '+key)+'　1 号线 · '+entry.name;
 if(typeof courtHint==='function'){const hint=courtHint();if(hint)return hint}
 if(player.stool)return Leisure.hint(player.stool);
 if(vehicle||!guard)return '';
 if(!Online.arena){const q=ChengduHomes.prompt();if(q)return q.replace(/^E /,prefix)}
 const p=nearestStop();
 if(!p)return aidNow()?(touchUI?'救援':prefix+'救援')+' · '+NeighTalk.nickname(neighbor):
    Online.active&&neighbor?.walkId&&CityLife.canGreet(neighbor)&&!nearCar?(touchUI?'打招呼':prefix+'打招呼')+' · '+NeighTalk.nickname(neighbor):'';
 if(p.kind==='classSeat')return ClassroomSeats.prompt(p);
 if(p.gym)return (touchUI?'':padActive?'→ ':prefix)+p.title;
 const cd=stationCD(p),verb=(touchUI?'点击 ':prefix)+Leisure.verb(p);
 if(p.kind==='food'){
   if(cd>0)return p.title+' · 正在补货　'+ceil(cd)+' 秒';
   if(p.heji)return verb+'　'+Daylife.heji.offer(p);
   if(p.laneSite)return verb+'　'+ChengduStalls.offer(p);
   const price=Online.active?' · ¥'+p.price:' · '+p.price+' 金币';
   return verb+'　'+p.title+price+' · 生命 +'+p.hp
 }
 return verb+'　'+(p.kind==='vending'?'2 金币 · '+p.title:p.kind==='bin'?'空瓶换金币 · 已捡 '+(guard.emptyBottles||0):p.title)+(cd>0?'　'+ceil(cd)+' 秒':'')
}
function stationCD(p){
 let g=guard;
 return max(0,(p.kind==='vending'?g.drink:p.kind==='coffee'?g.paidLeave:p.kind==='desk'?g.fixes:p.cooldown||0)-g.time)
}
function streetKey(mobile=false){
 if(mobile&&!gate&&!paused&&!player.stool&&!vehicle&&typeof SchoolChalk!=='undefined'&&SchoolChalk.touch())return;
 if(!gate&&!paused&&Online.boards?.placing)return Online.boards.place();
 if(typeof StreetPlay!=='undefined'&&StreetPlay.tap('e'))return;
 if(!gate&&!paused&&typeof RiverSport!=='undefined'&&RiverSport.active())return RiverSport.serve();
 if(Online.arena){
   if(!Arena.live||gate||paused)return;
   if(player.stool)return standUp();
   const target=nearestStop();
   if(target&&['bench','tread','arcade','ping','table'].includes(target.kind))return useStation(target);
   if(typeof courtKey==='function')courtKey(mobile);
   return
 }
 if(Online.active&&(ActivityNet.interact()||MotorNet.interact()))return;
 if(!guard||gate||paused)return;
 closestActors();
 if(player.stool){if(player.stool.mode==='food'&&player.stool.age<.38)return;standUp();return}
 if(vehicle){
   if(mobile)return vehicle.rig?openFleet():greet();
   return rideKey()
 }
 if(ChengduHomes.interact())return;
 if(Subway.enter())return;
 if(typeof courtKey==='function'&&courtKey(mobile))return;
 const p=nearestStop();
 if(aidNow()&&!p)return relief();
 if(p?.kind==='board')return Online.boards.read(p);
 if(p)return useStation(p);
 if(typeof checkMeeting==='function'&&checkMeeting())return;
 if(!guard.free&&(buddy||neighbor&&(!Online.active||CityLife.canGreet(neighbor))&&
    (mobile||!nearCar||blip(player,neighbor)<blip(player,nearCar)+.75)))return relief();
 if(mobile||guard.free&&!nearCar)return openFleet();
 if(nearCar)return rideKey();
 const next=nearestStop(3.6);if(next)return toast('走近 '+next.title+'　再按提示'+Leisure.verb(next));
 relief()
}
function kickStand(p){
 const q=p.o,b=PI-p.a,a=HPI-p.a+(p.title.includes('蜂蜜')?PI:0);
 // Keep the rack's direction if it is clear. Pivot the bar into an open lane beside the stand otherwise.
 let best=[q.x,q.z,a],top=-1e5;
 for(let d of [0,.54,.9]){
   const x=q.x+sin(b)*d,z=q.z-cos(b)*d;
   for(let h of [a,a+PI,b,b-.88,b+.88,b+.48,b-.48]){
     let y=terrainDeck(x,z),s=sin(h),c=cos(h),clear=0;
     for(let k=-2;k<=24;k++){
       let X=x+k*.31*s,Z=z-k*.31*c;
       if(obAt(X,y+.01,Z,.342,1.49,.55)||cars.some(m=>{
         if(m.dead||abs(m.x-X)>4.8||abs(m.z-Z)>4.8)return false;
         const u=X-m.x,v=Z-m.z;
         return abs(u*cos(m.a)+v*sin(m.a))<m.def.w/2+.38&&abs(u*sin(m.a)-v*cos(m.a))<m.def.d/2+.38
       }))break;
       clear++
     }
     let rank=min(clear,20)*1.04+clear*.18-d-(h===a?0:h===a+PI?.5:1.1);
     if(rank>top){top=rank;best=[x,z,h]}
   }
 }
 return best
}
function borrowBike(p){
 const c=p.o,yellow=p.title.includes('蜂蜜');
 // Switch from the destructible stationary handlebar frame to a moving rig at that exact point.
 setHidden(c);shadowDirty=reflectDirty=true;
 const [x,z,a]=kickStand(p),b=addCar(x,z,a,yellow?0xffb634:cycleSpec.color,15,false,false);
 b.originRack=p;
 board(b);guard.safe=max(guard.safe,1.2);tool=0;
 if(guard.slot!==2)guard.slot=0;
 viewCamera(.034);syncUI();toast(touchUI?'扫码成功 · 摇杆骑行':'扫码成功 · W / ↑ 加速骑行　按提示停车')
}
function sitDown(p){
 const o=player,seat=p.o;
 const u=p.seatOffset??(p.recline?0:p.sofa?clamp(round(((o.x-seat.x)*cos(p.a)-(o.z-seat.z)*sin(p.a))/.867),-1,1)*.867:-.124);
 const v=p.recline?.191:p.sofa?.22:.088;
 let x=seat.x+u*cos(p.a)+v*sin(p.a),z=seat.z-u*sin(p.a)+v*cos(p.a);
 o.stool={x,z,p,next:sim+2,back:[o.x,o.z,o.y],yaw:PI-p.a,look:[o.a,o.p]};
 Leisure.settle(o.stool,'bench',p.seatY??p.py??0,p.a);
 Object.assign(o,{x,z,y:p.seatY??(seat.h>.4?max(.054,seat.y-seat.h/2+.054):seat.y+seat.h/2-.481),a:PI-p.a,p:-.044,vy:0,vx:0,vz:0,speed:0,fly:false,ground:true,swim:false,step:0});
 if(p.openAir&&guard)guard.seatCount=(guard.seatCount||0)+1;
 o.stool.base=o.y;viewCamera(.065)
}
function standUp(silent=false){
 const o=player,p=o.stool;if(!p)return;
 if(p.p?.parkTrain)CDPlaces.coaster.leave(p);
 Leisure.leave(p);o.stool=null;
 if(p.p?.kind==='flatSeat')return WalkupLife.leave(p);
 if(p.p?.kind==='classSeat')return ClassroomSeats.leave(p);
 if(!vehicle&&hypot(o.x-p.x,o.z-p.z)<.53){
   let [x,z,y]=p.back;
   if(y<2&&(obAt(x,y,z,.283,1.8)||cars.some(c=>!c.dead&&abs(c.y-y)<1.96&&blip(c,{x,z})<1.39)))[x,z]=clearSpot(x,z,.369);
   o.x=x;o.z=z;o.y=y>=2?y+.01:max(terrainDeck(x,z,y+.9)+.04,y);o.ground=true;o.vy=0;
   if(!silent&&p.mode==='vending'&&!p.consumed)toast('已取消，金币已退回',1.58)
 }
 if(p.p?.kind==='ear'&&Online.active&&Online.connected)Online.position(true);
}
function resting(x,z,t){
 const o=player,p=o.stool;if(!p)return false;
 if(Leisure.step(p,t,x,z))return true;
 standUp(true);return false
}
function useStation(p){
 if(p?.kind==='flatSeat')return WalkupLife.use(p);
 if(p?.kind==='classSeat')return ClassroomSeats.start(p);
 if(p?.kind==='ear')return EarCare.start(p);
 if(p?.parkTrain)return CDPlaces.coaster.use(p);
 if(p?.kind==='match')return MatchCorner.read(p);
 if(p?.kind==='bumper')return BumperPark.join();
 if(p?.kind==='bankUncle')return CityLife.anglers.use(p);
 if(p?.kind==='pebble')return PebbleSpots.open(p);
 if(p?.kind==='hotpot')return Hotpot.open(p);
 if(p?.kind==='malt')return MaltCandy.open(p);
 if(p?.kind==='clothes')return ClothesShop.open(p);
 if(p?.gym)return CityGym.begin(p);
 if(p?.kind==='flip')return BottleFlip.open(p);
 if(p?.streetScene)return CityLife.use(p);
 if(p?.kind==='fish')return Angling.start();
 if(p?.kind==='table')return Mahjong.open(p);
 if(p?.kind==='cards')return Landlord.open(p);
 if(!liveStop(p)||!guard)return;
 if(p.kind==='lift')return parkLiftMenu(p);
 if(p.kind==='desk'&&!Online.arena&&(Online.active||civilianStreet()))return Workday.sit(p);
 let g=guard,k=p.kind,time=stationCD(p);if(time>0){toast((k==='desk'?'正在编译':k==='inn'?'稍候再入住':k==='checkin'?'请勿重复打卡':'正在补货')+'　'+ceil(time)+' 秒');sfx('click');return}
 if(k==='snack')return WestHall.snack(p);
 if(k==='arcade'||k==='billiard'||k==='ping')return Club.open(p);
 if(k==='bike')return borrowBike(p);
 if(k==='bench')return sitDown(p);
 if(Leisure.exercise(k)||k==='vending')return Leisure.begin(p);
 if(k==='empty')return Leisure.pick(p);
 if(k==='bin')return Leisure.recycle(p);
 if(k==='food')return Daylife.meal(p);
  if(k==='inn'){
    if(race)return toast('前台提醒　请先结束计时赛');
    const reset=p.when<10?'早安天府':'夕阳房';
    setHour(p.when,false);p.cooldown=g.time+4;
    const h=plusLife(g,g.maxHP,'酒店休息');g.hotelWake=(g.hotelWake||0)+1;
    g.safe=max(g.safe,2.56);
    toast(reset+' · '+(p.when<10?'闹钟响了。距离早会还有三小时。':'睡到日落，正好错过一场周会。')+(h?'　生命 +'+h:''),3);
    sfx('chime');return
  }
 if(k==='desk'){
   openOffice=p;
   openSheet('desk','<div class="window workWindow"><div class="eyebrow">园区内网　 /　'+p.title+'</div><h2>周五的最后一次提交</h2><p>发布窗口只剩一分钟。今天做点什么？</p><div class="workChoices">'+deskActions.map(([title,hint,effect],i)=>'<button data-go="desk'+i+'"><b>'+(i+1)+'</b><span><strong>'+title+'</strong>　'+hint+'<small>'+effect+'</small></span></button>').join('')+'</div><button class="back" data-go="resume">先去楼下透气　Esc</button></div>');return
 }
 if(k==='coffee'){
    g.espresso=30;g.paidLeave=g.time+18;plusLife(g,15,'咖啡');
    toast((p.title.startsWith('D4')?'满杯续命':'锦江咖啡')+' · 步行与冲刺 +28%　30 秒',2.64)
 }else if(k==='checkin'){
    if(p.title.startsWith('D4'))Workday.clockIn();
   const hour=inGameTime();p.cooldown=g.time+8;
   const text=hour<6?'凌晨打卡 · 算昨天的下班还是今天的上班？':hour<9?'早到 · 饮水机还没上班':hour<12?'迟到 · 已自动切换为弹性工作':hour<14?'午休打卡 · 食堂的锅都洗完了':hour<18?'正在上班 · 同事以为你出差了':'下班打卡 · 温馨提示，电脑还亮着';
   const key=1<<Number(p.title[1]);if(!(g.stamps&key)){
     g.stamps|=key;award(216,'今日打卡');g.safe=max(4.3,g.safe);
     const count=(g.stamps>>>5).toString(2).replace(/0/g,'').length;
     if(count>=3){
       creditRide(g,6);toast('全勤奖 · '+rideName(6)+' 钥匙 +1　'+Pack.shortcut(g,'car-6','放置'),3.5)
     }else toast(text+'　'+count+'/3',3.41)
   }else toast(text,3)
 }
 player.wave=1.1;waveTime=.7;sfx('chime');
 floatLabel({x:p.x,y:p.y+.37,z:p.z},k==='checkin'?'✓ 已登记':k==='coffee'?'专注 +28%':'好喝！','#9cffe3',1.04)
}
function officeChoice(index){
 const g=guard,p=openOffice;
 if(gate!=='desk'||!g||!liveStop(p)||!deskActions[index])return;
 if(typeof cityFeat==='function')cityFeat('desk',index+1);
 g.fixes=g.time+24;closeSheet();openOffice=null;
 if(index===0){
   let n=0;
   for(let a of crowd){
     if(a.seated||a.follow||blip(a,player)>43||a.rescuedDown||a.down>0)continue;
     a.heading=atan2(-12.94+.03086*a.z-a.x,(a.z>8?34:-31)-a.z)+rr(-.31,.31);
     a.panic=rr(2.7,4.96);a.wait=a.look=a.angry=0;a.vital=a.life;a.overtime=sim+4.22;
     if(!n)say(a,'快走，趁群里还没来消息！',3.7);n++
   }
   toast('发布成功 · '+n+' 名同事满血下班',3)
 }else if(index===1){
   const take=addSnacks(3,g);toast('已把需求池改成鱼塘 · 鱼干'+(take?' +'+take:'已满'),3)
 }else{
   let n=0;
   for(let v of [...cars,...parkedRigs])if(!v.dead&&blip(v,player)<35&&v.hull<v.hullMax){
      repairCar(v,v.hullMax);n++;
      floatLabel({x:v.x,y:v.y+1.9,z:v.z},'维修完成','#7bf8ff',1.31)
   }
   if(!n)g.fixes=0;
   toast(n?'回滚完成 · 修好 '+n+' 辆载具':'周围车况良好 · 工时照算',3)
 }
 sfx('chime');award(115,'按时交付')
}
function localTags(){
 const g=guard;if(!g||director||viewer)return;
 if(player.stool||vehicle||race)return;
 if(typeof StreetPlay!=='undefined'&&StreetPlay.active('e'))return;
 const p=nearestStop(4.55);
 if(p?.kind==='flatSeat')return;
 if(p?.kind==='classSeat')return;
 if(!p||p.kind!=='pebble'&&!liveStop(p)||p.kind==='food'&&stationCD(p)>0)return;
 // The unified action pill already labels the nearby activity. Floating
 // a second label above this low prop covers faces and the speaker's eyes.
 if(p.kind==='fish'&&Angling.stones.offered())return;
 if(p.streetScene||p.laneSite||p.kind==='flip'||!$('streetAction').hidden&&$('streetAction').dataset.action==='main'&&blip(p,player)<p.reach)return;
 const a=projected(p.x,p.y+(p.kind==='bike'||p.kind==='bench'?.77:.52),p.z);
 if(!a.in||a.y>H*.83||a.y<H*.153||abs(a.x-W/2)<22&&abs(a.y-H/2)<26)return;
 const key=typeof SceneKeys==='undefined'?'E':SceneKeys.label('main','E');
 const n=blip(p,player),verb=n<p.reach?(touchUI?'':padActive?'→ ':key?key+' ':'')+Leisure.verb(p):p.title;
 worldText(verb,clamp(a.x,70,W-70),a.y,n<p.reach?'#bcffb5':'#fef3b6',13)
}
function cityEncounters(t){
 const g=guard;if(!g||g.free)return;
 if(g.espresso>0)g.espresso=max(0,g.espresso-t);
 if(g.pocketSnack)WestHall.tick(g);
 if(typeof updateLocals==='function')updateLocals(t)
}

