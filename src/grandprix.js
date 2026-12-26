// 环球飞环 · Only rivals follow the racing line. Player timing observes
// the road car's actual position, including height at the overpass.
/* @include gameplay/race-contact.js */
const GrandPrix=(()=>{
 const rivals=[
  ['折线',44,0xf03a1e,1.025],['蓝调',2,0x366eed,1.015],
  ['四喜',42,0xff9b22,.976],['红杉',2,0xe84557,.983],
  ['九眼桥',43,0xff5a00,1.011],['斑马',0,0xe1e8eb,.952],
  ['阿柠',2,0x83d747,.99],['夜班',20,0x754fd9,.968]
 ];
 const pits=[[-902,-3009,0],[-898,-3009,0],[-894,-3009,0],[-890,-3009,0]], rentals=new Map();
 const invite=document.createElement('button');
 invite.id='cupInvite';invite.hidden=true;invite.type='button';document.body.append(invite);
 function signup(){
   choice=-1;
   const q=RouteCup.near();if(q)RouteCup.menu(q);else if(near())menu()
 }
 invite.addEventListener('click',()=>{
   if(typeof SceneKeys!=='undefined'&&SceneKeys.enabled())return SceneKeys.invoke('race');
   bootSound();signup()
 });
 let choice=-1,oldView=false,record=0,visible=false;
 // Appended after metro and court pins so existing travel IDs never change.
 let pinId=-1;
 /* @include gameplay/circuit-menu.js */
 /* @include gameplay/pit-studio.js */
 function index(){
  if(pinId>=0)return;
  pinId=districts.length;
  districts.push({id:pinId,name:'环球飞环 · 双层赛车场',short:'环球飞环',x:-875,z:-3040,a:-896,b:-3004,h:1.46,side:-1,u:invU(-875),v:invV(-3040),shot:[-744,-2847,121,-865,-3100,3,52],hint:'在停车区按提示上车，选择报名两圈赛'});
 }
 const road=c=>c&&!c.dead&&!c.rig&&c.def&&cars.includes(c);
 const styles=()=>Array.from(new Set([road(vehicle)?vehicle.style:2,44,43,42,40,41,20,21,2]));
 const isBike=id=>id===20||id===21||(id>=40&&id<=44);
 const clock=t=>CupView.resultTime(t);
 function park(){
  rentals.clear();
  for(let i=0;i<pits.length;i++){
   const [x,z,a]=pits[i],style=[20,21,2,2][i],c=addCar(x,z,a,[0xee3724,0x222a36,0x1497dd,0xfabe2e][i],style,false,false);
   c.cupPit=i+1;if(!rentals.has(style))rentals.set(style,c)
  }
  RouteCup.park();Circuits.index();Circuits.park()
 }
 function near(c=vehicle){
  if(!c&&typeof Online!=='undefined'&&Online.active)c=player;
  if(Circuits.near(c||player))return true;
  if(!c||c.dead||c.x< -1010||c.x> -619||c.z< -3520||c.z> -2795||c.y>75||c.y<-3||race||!guard||guard.ended||director||viewer)return false;
  if(pits.some(([x,z])=>hypot(c.x-x,c.z-z)<33))return true;
  const p=GlobalTrack.near(c.x,c.y,c.z);
  return !!p&&hypot(p.x-c.x,p.z-c.z)<p.w+29
 }
 function hud(){
  if(race?.cup){invite.hidden=true;CupView.paint(race);return true}
  if(visible){CupView.clear();visible=false}
  const q=RouteCup.near(),venue=Circuits.near(),show=!gate&&!mutedUI&&!hudPause&&(q||near());
  if(show){
   const trial=Circuits.practice();
   const letter=typeof SceneKeys==='undefined'?'E':SceneKeys.label('race','E');
   const key=padActive?'→ ':touchUI||!letter?'':letter+' ';
   const msg=trial?key+words('选车 / 参赛','Cars / Race'):(touchUI&&!padActive?'点击报名':key+'报名')+(venue?'　'+callSign(venue):q?'　'+(q.label||q.name)+'　·　5 人竞速':'　环球飞环　·　2 圈 / 9 人');
   const label=q?.water?key+words('快艇报名','Boat race')+'　·　'+q.name:
     typeof Online!=='undefined'&&Online.active?(touchUI&&!padActive?'点击':key)+'赛车报名　·　'+(venue?.name||q?.label||q?.name||'环球飞环'):msg;
   if(invite.textContent!==label)invite.textContent=label
  }
  invite.classList.toggle('testInvite',!!Circuits.practice());
  invite.hidden=!show;
  return false
 }
 function act(id,word,cls=''){return '<button type="button" class="'+cls+'" data-cup="'+id+'">'+word+'</button>'}
 function menu(){
  if(typeof Online!=='undefined'&&Online.active)return ActivityNet.event(Circuits.near()?.key||'global');
  if(race?.course)return RouteCup.menu();
  if(!guard||guard.ended)return;
  const r=race?.cup?race:null;
  if(!r&&!near()&&gate!=='race'&&gate!=='cup')return;
  const venue=r?.circuit||(!r&&Circuits.near());
  if(venue){invite.hidden=true;return meetingMenu(venue,gate!=='cup'&&!r)}
  meeting=null;
  const result=!!r?.finished;
  invite.hidden=true;
  let inside='';
  if(result){
   const rows=[...r.riders].sort(order);
   inside='<div class="cupTime">'+clock(r.time)+' <small>最快单圈 '+clock(min(r.lastLap,r.time-r.lastLap))+'　·　极速 '+round(r.best*3.6)+' km/h</small></div><div class="cupRows">'+rows.map((p,i)=>'<div class="'+(p.me?'mine':'')+'"><b>'+String(i+1).padStart(2,'0')+'</b><strong>'+p.name+'</strong><span>'+carNames[p.car.style]+'</span><em>'+(p.finish!=null?clock(p.finish):'剩余 '+ceil(GlobalTrack.length*2-p.progress)+' m')+'</em></div>').join('')+'</div>'
  }else{
   const options=styles();if(!options.includes(choice))choice=options[0];
   const mine=road(vehicle)?vehicle.style:-1;
   inside='<p class="cupSub">'+(r?'当前第 '+r.place+' 名　·　第 '+r.lap+' 圈　·　'+clock(r.time):'两圈　/　九名车手　/　单圈 '+round(GlobalTrack.length)+' m')+(record?'　·　个人最佳 '+clock(record):'')+'</p>';
   if(!r)inside+='<div class="cupCars">'+options.map((id,i)=>act('ride'+id,'<small>0'+(i+1)+'　'+(id===mine?'当前座驾':isBike(id)?'双轮组':'四轮组')+'</small><strong>'+carNames[id]+'</strong>',choice===id?'picked':'')).join('')+'</div>';
   inside+='<div class="cupHint">'+(touchUI?'左右滑动方向盘，右侧踩油门，按住刹车可倒车。':'W / ↑ 加速　 A / D 转向　 S 刹车或倒车　 空格手刹　 R 复位　 X 视角')+'<br>入弯前减速，自行转向。离开赛道后需回到原路段才能继续计圈。'+(vehicle?.rig?'<br>空中或水上载具可直接报名，进场换用赛事车辆。':'')+'</div>'
  }
  const controls=(r&&!result?act('continue','继续比赛','cupGo'):'')+act('start',!r?'开始比赛':result?'再跑两圈':'重新起跑',!r||result?'cupGo':'')+act('leave',r?'返回街区':'取消');
  openSheet('cup','<div class="window cupPage"><div class="cupKicker">GLOBAL RING　 /　'+(result?'FINISH':r?'PIT STOP':'GRAND PRIX')+'</div><h2>'+(result?(r.place===1?'冲线夺冠！':'第 '+r.place+' 名　/　9'):'环球飞环')+'</h2>'+inside+'<div class="cupButtons">'+controls+'</div></div>')
 }
 function select(action){
  if(meeting)return meetingAction(action);
  if(action==='leave'){if(race?.cup)quit(false);resumeGame();return}
  if(action==='continue'){resumeGame();return}
  if(action==='start'){start(choice);return}
  if(action.startsWith('ride')){choice=+action.slice(4);menu()}
 }
 $('sheet').addEventListener('click',e=>{
  const btn=e.target.closest('[data-cup]');if(!btn)return;
  bootSound();sfx('click');
  if(gate==='race'&&btn.dataset.cup==='trial'){choice=-1;menu()}
  else if(gate==='cup')select(btn.dataset.cup)
 });
 function key(e,k){
  if(race?.online&&gate==='cup')return true;
  if(RouteCup.key(e,k))return true;
  if(gate==='cup'){
   if(k==='Tab'||k==='Enter'&&e.target?.tagName==='BUTTON')return true;
   e.preventDefault();if(e.repeat)return true;
   if(k==='Escape'||k==='KeyU'||k==='KeyP')select(race?.cup&&!race.finished?'continue':'leave');
   else if(k==='Enter'||k==='NumpadEnter')select(race?.cup&&!race.finished?'continue':'start');
   else if(!race?.cup&&/^Digit[1-9]$/.test(k)){const id=(meeting?categories[group][1]:styles())[+k.slice(-1)-1];if(id!=null)select('ride'+id)}
   return true
  }
  if(gate||director)return false;
  if(race?.cup){
   if(e.repeat)return true;
   if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','KeyX','KeyO','KeyL','F3'].includes(k))return false;
   e.preventDefault();
   if(['KeyP','KeyU','KeyH','Escape','KeyF','KeyM','Tab'].includes(k))menu();
   else if(k==='KeyR')recover();
   else if(k==='Space')pressed.add(k);
   return true
  }
  if((k==='KeyU'||k==='KeyE')&&near()){e.preventDefault();if(!e.repeat){bootSound();choice=-1;menu()}return true}
  return false
 }
 function getCar(style){
  if(road(vehicle)&&vehicle.style===style)return vehicle;
  if(vehicle)handBackRace();
  let c=rentals.get(style);
  if(!road(c)||c.passenger||c.driver||c.bot||c===guard?.newRide){
   const p=GlobalTrack.at(-22);
   c=addCar(p.x,p.z,p.a,style===20?0xef4523:style===21?0x232b35:style===2?0xf7c32a:(drivingProfiles[style]?.color??0xf7c32a),style,false,false);rentals.set(style,c)
  }
  return c
 }
 function perspective(car){
  oldView=followBack;followBack=true;restorePerspective(car);vehicle=car;visible=true
 }
 function start(style,q=null){
  if(race?.cup)quit(false);
  if(!q&&!styles().includes(style))style=styles()[0];
  const car=q?rent(q,style):getCar(style);
  // Returning the previous loaner can post a dismount tip. Clear it
  // together with the arrival banner before displaying the lights.
  if(typeof GameTips!=='undefined')GameTips.reset();
  meeting=q;choice=style;perspective(car);car.circuitTest=null;
  const field=q?.field||9,track=q||GlobalTrack;
  // A city bus can occupy the driver's existing grid box on the ring.
  // Give its adjacent rows enough bumper clearance before lights-out.
  const extra=q?0:max(0,(car.def.d-5.5)*.5),middle=floor(field/4);
  const r=race={cup:true,car,circuit:q,laps:q?rounds:2,times:[],lapStart:0,row:{name:q?.name||'环球飞环'},riders:[],time:0,countdown:3,place:1+floor(field/2),lap:1,lastLap:0,best:0,finished:false,started:false};
  let b=0;
  for(let i=0;i<field;i++){
   const me=i===floor(field/2),[name,id,color,pace]=me?['你',style,car.color,1]:q?classRival(q,style,b++):rivals[b++];
   const row=floor(i/2);
   const progress=q?Circuits.grid(q,i):-5-row*7.6-i%2*1.55-Math.sign(row-middle)*extra,pt=track.at(progress);
   const c=me?car:addCar(pt.x,pt.z,pt.a,color,id,false,false);
   Object.assign(c,{cupBot:!me,sp:0,vx:0,vy:0,vz:0,steer:0,trip:0,turn:0,slip:0,spin:0,roll:0,pitch:0,locked:0,bot:false,grounded:true,
    door:0,roadAngle:0,brake:0,soak:0,pullout:null,ptrail:null,light:.37,tyrePhase:0,steerOut:0,sliding:0,brakePitch:0,wobble:0,lastTaken:sim});
   c.susp.fill(0);
   const d=(i%2?1:-1)*min(2.5,pt.w*(q?.39:.42));
   const p={car:c,name,me,bib:i+1,progress,d,lane:d,lat:0,pace,speed:0,finish:null,delay:me?0:.09+.032*((i*3)%8)};
   r.riders.push(p);
   if(me){r.me=p;stagePlayer(p)}else pose(p,0)
  }
  RaceProtection.start(r);
  pin=-1;raceResult=null;slow=false;shaking=kick=0;lookFree=0;driveCam=car.a;mutedUI=false;
  $('slow').classList.remove('active');Object.assign(player,{p:-.209,swim:false,fly:false,ground:true,vx:0,vy:0,vz:0});syncHero(r);
  if(guard){guard.safe=2;guard.hurt=guard.flash=0}
  visible=true;invite.hidden=true;cancelInput();resumeGame();sfx('chime',.66);viewCamera(.12);syncUI();hud()
 }
 function pose(p,t,track=trackOf()){
  const c=p.car,h=track.at(p.progress),f=c.def,u=track.at(p.progress+f.axle*.5),v=track.at(p.progress-f.axle*.5);
  c.x=h.x+cos(h.a)*p.d;c.z=h.z+sin(h.a)*p.d;c.y=h.y+.024;
  const bend=ang(v.a,u.a)/f.axle,grade=Math.atan((u.y-v.y)/f.axle),yaw=Math.atan2(p.lat,max(7,p.speed));
  c.a=h.a+yaw;c.sp=p.speed;c.trip+=t*p.speed;c.tyrePhase-=p.speed*t/f.r;
  c.pitch=c.roadSight=c.roadAngle=grade;c.spinSteer=bend*p.speed;c.lean=clamp(bend*p.speed*.47+yaw*.49,-.46,.46);
  c.roll=damp(c.roll,isBike(c.style)?-c.lean:clamp(c.lean*.209,-.112,.112),10,t);
  c.turn=c.steer=c.steerOut=clamp(bend*f.axle+yaw*.65,-.52,.52);c.slip=0;
  c.light=max(0,c.light-t);c.brake=max(0,c.brake-t)
 }
 // Only the starting grid and the driver's explicit reset place the car.
 function stagePlayer(p,track=trackOf()){
  const c=p.car;
  p.lat=p.speed=0;p.offRoute=false;
  pose(p,0,track);
  c.susp.fill(0);
  Object.assign(c,{vx:0,vy:0,vz:0,spin:0,spinSteer:0,steer:0,steerOut:0,turn:0,roll:0,lean:0,grounded:true,
    reverseHold:0,engineLoad:0,tailHold:0,sliding:0,drift:0,ptrail:null,heave:0,springV:0,brake:0,brakePitch:0,wobble:0,locked:0});
  Tyres.reset(c);p.sensor=track.near(c.x,c.y,c.z)
 }
 function syncHero(r){
  const c=r.car;
  Object.assign(player,{x:c.x,y:c.y+.07,z:c.z,a:c.a,speed:c.sp});
 }
 function width(p){return max(.52,p.car.def.w*.5)}
 function limit(p){return max(1,trackOf().at(p.progress).w-width(p)-.48)}
 function recover(){
  if(race?.online)return ActivityNet.recover();
  if(race?.course?.water)return Regatta.recover(race);
  if(race?.course)return RouteCup.recover();
  if(!race?.cup||race.finished||race.countdown>0)return;
  const p=race.me;
  // Stay on this deck and never advance the timing sensor by resetting.
  p.d=0;
  for(let spot of (Circuits.isKart(race.circuit)?[0,1.97,-1.97]:[0,3,-3,5,-5]))if(race.riders.every(o=>o===p||o.finish!=null||abs(separation(o.progress,p.progress))>(p.car.def.d+o.car.def.d)*.5+.6||abs(o.d-spot)>width(o)+width(p)+.3)){p.d=spot;break}
  stagePlayer(p);syncHero(race);driveCam=p.car.a;lookFree=0;rush=shaking=0;player.p=-.214;sfx('place')
 }
 function separation(a,b){
  const len=trackOf().length;
  return a-b-len*round((a-b)/len)
 }
 function brain(r,p,t,bend,widthLimit){
  const lanes=[-1,1,-1,1,0,1,-1,1,0];
  const inside=clamp(bend*19,-1,1);
  const side=lanes[p.bib-1],clock=r.time+p.bib*.63;
  let dest=side*2.31+inside*1.72+1.21*sin(clock*.93);
  let cap=r.circuit?134:58,clearance;
  for(const q of r.riders){
   if(q===p||q.finish!==null||q.offRoute)continue;
   const diff=separation(q.progress,p.progress),gap=q.d-p.d;
   // Start an overtake early enough to clear the full length of a bus.
   // Another opponent's preferred line must not steer us back into its tail.
   const long=r.circuit?0:max(0,(q.car.def.d-5.5)*.5),span=width(p)+width(q);
   if(long&&diff>-(q.car.def.d+p.car.def.d)*.5&&diff<24&&abs(gap)<span+2.5){
     const dir=abs(gap)>1?-Math.sign(gap):q.d>0?-1:1,edge=q.d+dir*(span+1.25);
     if(abs(edge)<widthLimit-.2)clearance={dir,edge}
   }
   if(diff< -2||diff>24||abs(gap)>3.04)continue;
   const passing=p.speed>q.speed-.7;
   const sign=abs(gap)>.52?(gap>0?-1:1):q.d>1?-1:q.d< -1?1:side||1;
   if(passing||diff<6){
    dest=q.d+sign*(width(p)+width(q)+1.19);
    if(abs(dest)>widthLimit-.2)dest=q.d-sign*(width(p)+width(q)+1.19)
   }
   if(diff>0&&diff<6.8+long&&abs(gap)<span+.1)cap=min(cap,max(5,q.speed-2))
  }
  if(clearance)dest=clearance.dir>0?max(dest,clearance.edge):min(dest,clearance.edge);
  if(Circuits.isKart(r.circuit))dest=dest*.58;
  p.lane=clamp(dest,-widthLimit+.46,widthLimit-.46);
  p.lat=damp(p.lat,clamp((p.lane-p.d)*2.15,-7,7),6,t);
  return cap
 }
 function driveBot(r,p,t){
  if(p.finish!=null||r.time<p.delay)return;
  if(r.circuit)return driveCircuitBot(r,p,t);
  const c=p.car,s=p.progress,l=GlobalTrack.at(s-4),f=GlobalTrack.at(s+10),a=GlobalTrack.at(s+25);
  const curve=ang(l.a,f.a)/14,ahead=ang(f.a,a.a)/15,turn=max(abs(curve),abs(ahead)*.66);
  const w=limit(p),bike=isBike(c.style);
  const corner=clamp(1/sqrt(1+turn*(bike?31:39)),.475,1);
  const cap=brain(r,p,t,curve,w),pace=p.pace*(1+.029*sin(s*.024+p.bib*2.2));
  const target=min(cap,(bike?44.2:45.6)*pace*corner),accel=(bike?17.7:14.4)*pace;
  if(p.speed>target+3)c.brake=.21;
  p.speed+=clamp(target-p.speed,-20*t,accel*t);
  p.d=clamp(p.d+p.lat*t,-w,w);
  const radius=clamp(1-curve*p.d,.82,1.2),advance=p.speed*t/radius;
  p.progress+=advance;
  if(p.progress>=2*GlobalTrack.length){
   p.finish=r.time-(p.progress-2*GlobalTrack.length)*t/advance;
   p.speed=0;c.cupDone=true
  }
 }
 // Timing gates span both decks in route order, roughly every 12 metres.
 // Re-enter anywhere within the last sector. Crossing the next gate needs
 // consecutive on-road samples there, so the crossover cannot skip a loop.
 function measure(r,t){
  const q=trackOf(),p=r.me,c=p.car,s=p.progress,L=q.length;
  const h=q.near(c.x,c.y,c.z),old=p.sensor;
  const ds=separation(h.s,s),next=s+ds,n=ceil(L/12);
  const on=abs(c.y-h.y)<1.24&&hypot(c.x-h.x,c.z-h.z)<h.w+.26;
  const sector=floor(s/L*n),target=floor(next/L*n);
  const speed=vehicleSpeed(c),step=.42+2.18*t*(max(speed,p.speed)+hypot(c.vx,c.vz));
  const crossed=old&&!p.offRoute&&abs(ds)<=step&&abs(separation(h.s,old.s))<=step;
  p.sensor=h;p.d=h.d;p.speed=speed;
  p.offRoute=!on||(sector!==target&&!crossed);
  if(p.offRoute)return;
  p.progress=next;
  const line=r.lap*L;
  if(s<line&&next>=line&&ds>0){
    const stamp=r.time-(next-line)*t/ds;
    r.lastLap=stamp-r.lapStart;r.lapStart=stamp;r.times.push(r.lastLap);
    if(r.lap===r.laps)p.finish=stamp;
    else{r.lap++;sfx('chime',.79)}
  }
 }
 function contacts(r){
  // Side-by-side cars can rub but cannot leapfrog by occupying the same lane.
  for(let i=0;i<r.riders.length;i++)for(let j=i+1;j<r.riders.length;j++){
   const a=r.riders[i],b=r.riders[j];if(a.me||b.me||a.finish!=null||b.finish!=null)continue;
   const s=separation(a.progress,b.progress),distance=abs(s);
   const longitudinal=(a.car.def.d+b.car.def.d)*.49;
   if(distance>=longitudinal)continue;
   const gap=a.d-b.d,depth=min(.3,width(a)+width(b)+.135-abs(gap));
   if(depth<=0)continue;
   const front=s>=0?a:b,rear=s>=0?b:a;
   if(longitudinal-distance<depth&&rear.speed>front.speed){
    const delta=rear.speed-front.speed;
    rear.speed=max(0,front.speed-.66);front.speed+=min(2,delta*.21);
   }
   const n=gap>0?1:-1;
   const x=a.d,y=b.d,wa=limit(a),wb=limit(b);
   a.d=clamp(x+n*depth*.5,-wa,wa);
   b.d=clamp(y-n*(depth-abs(a.d-x)),-wb,wb);
   a.d=clamp(x+n*(depth-abs(b.d-y)),-wa,wa);
   if(n*a.lat<0)a.lat*=.29;if(n*b.lat>0)b.lat*=.29
  }
 }
 function order(a,b){return (a.finish??Infinity)-(b.finish??Infinity)||b.progress-a.progress||a.bib-b.bib}
 function tick(t){
  const r=race;
  if(!r?.cup||r.finished)return;
  if(r.online)return ActivityNet.drive(r,t);
  if(r.course?.water)return Regatta.tick(r,t);
  if(r.course)return RouteCup.tick(t);
  now+=t;sim+=t;cool=max(0,cool-t);shaking*=exp(-t*5);
  if(r.countdown>0){
   const prev=ceil(r.countdown);
   r.countdown=max(0,r.countdown-t);
   if(ceil(r.countdown)!==prev)sfx(r.countdown?'click':'chime',.86);
   if(r.countdown>0)return;
   r.started=true
  }
  r.time+=t;
  stepRoadCar(r.car,t,true,0);
  measure(r,t);
  for(const p of r.riders)if(!p.me)driveBot(r,p,t);
  contacts(r);
  for(const p of r.riders)if(!p.me&&p.finish==null){
    const {x,z,a}=p.car;
    pose(p,t);RaceContacts.moved(r,p,x,z,a,t)
  }
  runDebris(t);runEffects(t);
  r.place=1+r.riders.filter(p=>order(p,r.me)<0).length;
  r.me.speed=vehicleSpeed(r.car);
  r.best=max(r.best,r.me.speed);syncHero(r);
  if(r.me.finish!=null){
   r.finished=true;r.time=r.me.finish;RaceProtection.leave(r,true);
   if(r.circuit){
     const id=[r.circuit.key,r.car.style,r.laps,difficulty].join('-');
     records.set(id,min(records.get(id)||Infinity,r.time))
   }else record=record?min(record,r.time):r.time;
   stats.races++;award(r.place===1?5000:2400-(r.place-2)*180,r.row.name+'第 '+r.place+' 名');
   sfx('chime');menu()
  }
 }
 function quit(say=true){
  if(!race?.cup)return;
  const label=race.row.name;
  RouteCup.clear();
  for(let i=cars.length-1;i>=0;i--)if(cars[i].cupBot)cars.splice(i,1);
  const c=race.car;
  if(c.regatta)Regatta.leave(race);
  c.sp=c.slip=c.spin=c.vx=c.vz=c.steer=c.roll=c.spinSteer=c.lean=c.steerOut=c.turn=c.brake=0;
  c.ptrail=null;c.sliding=c.drift=c.tailHold=c.reverseHold=0;
  if(race.circuit)c.circuitTest=race.circuit.key;
  RaceProtection.leave(race);
  player.speed=0;followBack=oldView;restorePerspective(vehicle);
  if(guard)guard.safe=max(guard.safe,2);
  rush=0;if(!c.regatta)Tyres.reset(c);race=null;meeting=null;choice=-1;visible=false;CupView.clear();invite.hidden=true;
  if(say)toast('已离开'+label+(c.regatta?'':'，继续驾驶'))
 }
 function reset(){quit(false);meeting=null;choice=-1;invite.hidden=true;visible=false}
 return {hud,menu,near,signup,key,park,tick,reset,quit,recover,index,perspective,getCar,
   stagePlayer,syncHero,get pinId(){return pinId}}
})();
