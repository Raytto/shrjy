// Walk-up services share a short, line-of-sight interaction. Destroying the object also removes its function.
// Register each visible seat in a small set of nearby buckets. Destroyed
// seats use the ordinary piece lifetime check, including after a collapse.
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
const deskActions=[
 ['封版下班','今天不改了，让测试也回家。','同事集体冲向门口 · 附近市民恢复'],
 ['水产养殖','把桌面的鱼，带上回家的地铁。','背包补满 3 份鱼干 · 受伤自动食用'],
 ['回滚一版','只恢复车况，工时不在备份里。','修好附近 35 米内的车辆和停放的飞机']
];
const useVerb={fish:'钓鱼',table:'收回',food:'来一份',inn:'入住',lift:'乘梯',checkin:'打卡',coffee:'喝咖啡',desk:'开工',vending:'取饮料',bench:'坐下',bike:'骑行',ping:'乒乓球',billiard:'打台球',arcade:'玩街机',snack:'拿零食'};
let localPause=null,openOffice=null;
function liveStop(p){return p&&p.o&&!p.o.dead&&!p.o.falling}
function streetClear(){openOffice=localPause=null;if(player)player.stool=null;if(typeof resetLocals==='function')resetLocals()}
function streetStart(g){
 g.espresso=0;g.paidLeave=0;g.drink=0;g.stamps=0;g.fixes=0;
 // No item id is shared with a helicopter. A physical scooter is found at a curb, like the other parked cars.
 for(let [x,z,a] of [[-16.4,18,-.03],[-46.2,4.41,.03],[-9.26,-28.99,-1.59],[MX(410),MZ(453),.04],[MX(420),MZ(763),HPI],[...gp(52,1007,1021),PI],[MX(417),MZ(88),0],[MX(383),MZ(308),PI]]){
   let [X,Z]=openParking(x,z,a,16);
   if(Number.isFinite(X))addCar(X,Z,a,scooterSpec.color,16,false,false)
 }
 if(typeof setLocals==='function')setLocals(g);
 Daylife.start(g)
}
function stationClear(p){
 const o=V(player.x,player.y+1.67,player.z),d=V(p.x,p.y,p.z).sub(o),range=d.length();
 const r=scanRay(o,d.normalize(),range+.24,false,true);
 return r.o===p.o||r.d>=range-.09||p.generated&&r.o?.type==='tree'&&range<1.65
}
function nearestStop(extend=0){
 const fish=Angling.near(extend);if(fish)return fish;
 const lift=typeof parkLiftNear==='function'?parkLiftNear(extend):null;
 if(!guard||vehicle||guard.free||player.swim||player.fly||player.y<-.8&&!EastCourt.inside(player.x,player.z))return lift;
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
   if(!liveStop(p))continue;
   const dx=p.x-player.x,dz=p.z-player.z,d=hypot(dx,dz);
   if(d>=p.reach+extend||abs(p.y-player.y-1) >1.67)continue;
   const dot=(dx*X+dz*Z)/max(.2,d),score=dot*2.3-d;
   if(dot<(d<.67?-.2:.403)||score<high||!stationClear(p))continue;
   best=p;high=score
 }
 return best||lift
}
function aidNow(){return neighbor?.rescuedDown>0&&blip(player,neighbor)<3.95}
function stationLabel(){
 if(Subway.near())return '进站';
 if(typeof nearPitchBall==='function'&&nearPitchBall())return '射门';
 if(typeof RiverSport!=='undefined'&&RiverSport.near())return '发球';
 if(typeof courtHint==='function'&&courtHint())return shootout?'投篮':'开球';
 if(player.stool)return '起身';
 if(vehicle)return vehicle.rig?'调度':vehicle.style!==15&&neighbor&&!neighbor.rescuedDown&&!vehicle.passenger&&abs(vehicle.sp)<5.5?'接人':'鸣笛';
 if(aidNow())return '救援';
 const p=nearestStop();
 return p?useVerb[p.kind]:buddy?'道别':neighbor&&!guard.free?'结伴':'调度'
}
function stationPrompt(){
 const entry=Subway.near();if(entry)return (touchUI?'进站':'E 进站')+'　1 号线 · '+entry.name;
 if(typeof courtHint==='function'){const hint=courtHint();if(hint)return hint}
 if(player.stool)return (touchUI?'走动或点起身':'E 或移动起身')+'　休息中 · 每 2 秒恢复 6 生命';
 if(vehicle||!guard||guard.free&&!nearestStop())return '';
 if(aidNow())return (touchUI?'救援':'E 救援')+' · '+neighbor.name;
 let p=nearestStop();if(!p)return '';
 const cd=stationCD(p),verb=(touchUI?'点击 ':'E ')+useVerb[p.kind];
 return verb+'　'+p.title+(cd>0?'　'+ceil(cd)+' 秒':'')
}
function stationCD(p){
 let g=guard;
 return max(0,(p.kind==='vending'?g.drink:p.kind==='coffee'?g.paidLeave:p.kind==='desk'?g.fixes:p.cooldown||0)-g.time)
}
function streetKey(mobile=false){
 if(!guard||gate||paused)return;
 closestActors();
 if(player.stool){standUp();return}
 if(vehicle){
   if(mobile)return vehicle.rig?openFleet():greet();
   return rideKey()
 }
 if(Subway.enter())return;
 if(typeof courtKey==='function'&&courtKey())return;
 if(aidNow())return relief();
 const p=nearestStop();
 if(p)return useStation(p);
 if(typeof checkMeeting==='function'&&checkMeeting())return;
 if(!guard.free&&(buddy||neighbor&&(mobile||!nearCar||blip(player,neighbor)<blip(player,nearCar)+.75)))return relief();
 if(mobile||guard.free&&!nearCar)return openFleet();
 if(nearCar)return rideKey();
 const next=nearestStop(3.6);if(next)return toast('走近 '+next.title+'　再按 E '+useVerb[next.kind]);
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
 viewCamera(.034);syncUI();toast(touchUI?'扫码成功 · 摇杆骑行':'扫码成功 · W 骑行　Shift 加速　F 停车')
}
function sitDown(p){
 const o=player,seat=p.o;
 let x=seat.x-.124*cos(p.a)+.088*sin(p.a),z=seat.z+.124*sin(p.a)+.088*cos(p.a);
 o.stool={x,z,p,next:sim+2,back:[o.x,o.z,o.y],yaw:PI-p.a};
 Object.assign(o,{x,z,y:p.seatY??(seat.h>.4?max(.054,seat.y-seat.h/2+.054):seat.y+seat.h/2-.481),a:PI-p.a,p:-.044,vy:0,vx:0,vz:0,speed:0,fly:false,ground:true,swim:false,step:0});
 if(p.openAir&&guard)guard.seatCount=(guard.seatCount||0)+1;
 viewCamera(.065);toast(p.openAir?p.title+'　静坐休息 · 每 2 秒 +6 生命':'坐会儿。消息不会因为你不看就变少。')
}
function standUp(silent=false){
 const o=player,p=o.stool;if(!p)return;
 o.stool=null;
 if(!vehicle&&hypot(o.x-p.x,o.z-p.z)<.53){
   let [x,z,y]=p.back;
   if(y<2&&(obAt(x,y,z,.283,1.8)||cars.some(c=>!c.dead&&abs(c.y-y)<1.96&&blip(c,{x,z})<1.39)))[x,z]=clearSpot(x,z,.369);
   o.x=x;o.z=z;o.y=y>=2?y+.01:max(terrainDeck(x,z,y+.9)+.04,y);o.ground=true;o.vy=0;
   if(!silent)toast('休息结束',1.14)
 }
}
function resting(x,z){
 const o=player,p=o.stool;if(!p)return false;
 if(!liveStop(p.p)||hypot(o.x-p.x,o.z-p.z)>.5||o.fly||abs(x)+abs(z)>.15||o.vy>1.22||stun>0||isDown('Space','KeyC')||(guard?.hurt||0)>.13||currentAt(o.x,o.z).h>max(.02,o.y+.45)){
   standUp(true);return false
 }
 if(sim>=p.next){p.next=sim+2;if(guard)plusLife(guard,6,'午休')}
 return true
}
function useStation(p){
 if(p?.kind==='fish')return Angling.start();
 if(p?.kind==='table')return Angling.retrieve(p);
 if(!liveStop(p)||!guard)return;
 if(p.kind==='lift')return parkLiftMenu(p);
 let g=guard,k=p.kind,time=stationCD(p);if(time>0){toast((k==='desk'?'正在编译':k==='inn'?'稍候再入住':k==='checkin'?'请勿重复打卡':'正在补货')+'　'+ceil(time)+' 秒');sfx('click');return}
 if(k==='snack')return WestHall.snack(p);
 if(k==='arcade'||k==='billiard'||k==='ping')return Club.open(p);
 if(k==='bike')return borrowBike(p);
 if(k==='bench')return sitDown(p);
 if(k==='food')return Daylife.meal(p);
  if(k==='inn'){
    if(playing(g)||race)return toast('前台提醒　请先结束挑战或计时赛');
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
 }else if(k==='vending'){
    g.drink=g.time+14;const h=plusLife(g,12,'冰饮'),w=min(22,max(0,g.maxWard-g.ward));g.ward+=w;
    toast(h||w?'气泡凉茶　'+(w?'护盾 +'+ceil(w):'')+(h?'　生命 +'+h:''):'满血满盾 · 这瓶请你了');
    if(!h&&!w)g.drink=g.time+2
 }else if(k==='checkin'){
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
 const g=guard;if(!g||g.free||director||viewer)return;
 if(player.stool||vehicle||race)return;
 const p=nearestStop(4.55);
 if(!p||!liveStop(p)||playing(g)&&blip(player,p)>p.reach)return;
 const a=projected(p.x,p.y+(p.kind==='bike'||p.kind==='bench'?.77:.52),p.z);
 if(!a.in||a.y>H*.83||a.y<H*.153||abs(a.x-W/2)<22&&abs(a.y-H/2)<26)return;
 const n=blip(p,player),verb=n<p.reach?(touchUI?'':'E ')+useVerb[p.kind]:p.title;
 worldText(verb,clamp(a.x,70,W-70),a.y,n<p.reach?'#bcffb5':'#fef3b6',13)
}
function cityEncounters(t){
 const g=guard;if(!g||g.free)return;
 if(g.espresso>0)g.espresso=max(0,g.espresso-t);
 if(g.pocketSnack)WestHall.tick(g);
 if(typeof updateLocals==='function')updateLocals(t)
}

