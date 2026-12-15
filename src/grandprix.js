// 环球飞环 · track-relative race dynamics. Unlike the point-to-point trials,
// the overpass has two valid heights at the same XZ. Preserve unwrapped
// distance for every rider, including the grid behind the timing stripe.
const GrandPrix=(()=>{
 const rivals=[
  ['折线',20,0x22ccde,1.025],['蓝调',2,0x366eed,1.015],
  ['四喜',21,0xdf943f,.976],['红杉',2,0xe84557,.983],
  ['九眼桥',20,0xffcf34,1.011],['斑马',0,0xe1e8eb,.952],
  ['阿柠',2,0x83d747,.99],['夜班',21,0x754fd9,.968]
 ];
 const pits=[[-902,-3009,0],[-898,-3009,0],[-894,-3009,0],[-890,-3009,0]], rentals=new Map();
 const invite=document.createElement('button');
 invite.id='cupInvite';invite.hidden=true;invite.type='button';document.body.append(invite);
 invite.addEventListener('click',()=>{bootSound();choice=-1;menu()});
 let choice=-1,oldView=false,record=0,visible=false;
 // Appended after metro and court pins so existing travel IDs never change.
 let pinId=-1;
 function index(){
  if(pinId>=0)return;
  pinId=districts.length;
  districts.push({id:pinId,name:'环球飞环 · 双层赛车场',short:'环球飞环',x:-875,z:-3040,a:-896,b:-3004,h:1.46,side:-1,u:invU(-875),v:invV(-3040),shot:[-744,-2847,121,-865,-3100,3,52],hint:'停车区按 F 上车，再按 E 报名两圈赛'});
 }
 const road=c=>c&&!c.dead&&!c.rig&&c.def&&cars.includes(c);
 const styles=()=>Array.from(new Set([road(vehicle)?vehicle.style:2,20,21,2]));
 const isBike=id=>id===20||id===21;
 const clock=t=>floor(t/60)+'′'+(t%60).toFixed(2).padStart(5,'0')+'″';
 function park(){
  rentals.clear();
  for(let i=0;i<pits.length;i++){
   const [x,z,a]=pits[i],style=[20,21,2,2][i],c=addCar(x,z,a,[0xee3724,0x222a36,0x1497dd,0xfabe2e][i],style,false,false);
   c.cupPit=i+1;if(!rentals.has(style))rentals.set(style,c)
  }
 }
 function near(c=vehicle){
  if(!c||c.dead||c.x< -1010||c.x> -619||c.z< -3520||c.z> -2795||c.y>75||c.y<-3||race||!guard||guard.ended||director||viewer)return false;
  if(pits.some(([x,z])=>hypot(c.x-x,c.z-z)<33))return true;
  const p=GlobalTrack.near(c.x,c.y,c.z);
  return !!p&&hypot(p.x-c.x,p.z-c.z)<p.w+29
 }
 function hud(){
  if(race?.cup){invite.hidden=true;CupView.paint(race);return true}
  if(visible){CupView.clear();visible=false}
  const show=!gate&&!mutedUI&&!hudPause&&near();
  if(show){
   const msg=(touchUI?'点击报名':'E 报名')+'　环球飞环　·　2 圈 / 9 人';
   if(invite.textContent!==msg)invite.textContent=msg
  }
  invite.hidden=!show;
  return false
 }
 function act(id,word,cls=''){return '<button type="button" class="'+cls+'" data-cup="'+id+'">'+word+'</button>'}
 function menu(){
  if(!guard||guard.ended)return;
  const r=race?.cup?race:null;
  if(!r&&!near()&&gate!=='race'&&gate!=='cup')return;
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
   inside+='<div class="cupHint">'+(touchUI?'左摇杆前推加速，向左右换线，推到底冲刺。':'W 加速　 A / D 换线　 Shift 冲刺　 S 刹车　 R 复位　 X 视角')+'<br>弯道自动循迹，抢内线能更快过弯。贴护栏或追尾会损失速度。'+(vehicle?.rig?'<br>空中或水上载具可直接报名，进场换用赛事车辆。':'')+'</div>'
  }
  const controls=(r&&!result?act('continue','继续比赛','cupGo'):'')+act('start',!r?'开始比赛':result?'再跑两圈':'重新起跑',!r||result?'cupGo':'')+act('leave',r?'返回街区':'取消');
  openSheet('cup','<div class="window cupPage"><div class="cupKicker">GLOBAL RING　 /　'+(result?'FINISH':r?'PIT STOP':'GRAND PRIX')+'</div><h2>'+(result?(r.place===1?'冲线夺冠！':'第 '+r.place+' 名　/　9'):'环球飞环')+'</h2>'+inside+'<div class="cupButtons">'+controls+'</div></div>')
 }
 function select(action){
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
  if(gate==='cup'){
   if(k==='Tab'||k==='Enter'&&e.target?.tagName==='BUTTON')return true;
   e.preventDefault();if(e.repeat)return true;
   if(k==='Escape'||k==='KeyU'||k==='KeyP')select(race?.cup&&!race.finished?'continue':'leave');
   else if(k==='Enter'||k==='NumpadEnter')select(race?.cup&&!race.finished?'continue':'start');
   else if(!race?.cup&&/^Digit[1-4]$/.test(k)){const id=styles()[+k.slice(-1)-1];if(id!=null)select('ride'+id)}
   return true
  }
  if(gate||director)return false;
  if(race?.cup){
   if(e.repeat)return true;
   if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','KeyX','KeyO','KeyL','F3'].includes(k))return false;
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
   c=addCar(p.x,p.z,p.a,style===20?0xef4523:style===21?0x232b35:0xf7c32a,style,false,false);rentals.set(style,c)
  }
  return c
 }
 function start(style){
  if(race?.cup)quit(false);
  if(!styles().includes(style))style=styles()[0];
  const car=getCar(style);
  choice=style;oldView=followBack;followBack=true;restorePerspective(car);vehicle=car;
  const r=race={cup:true,car,row:{name:'环球飞环'},riders:[],time:0,countdown:3,place:5,lap:1,lastLap:0,best:0,finished:false,started:false};
  let b=0;
  for(let i=0;i<9;i++){
   const me=i===4,[name,id,color,pace]=me?['你',style,car.color,1]:rivals[b++];
   const progress=-5-floor(i/2)*7.6-i%2*1.55,pt=GlobalTrack.at(progress);
   const c=me?car:addCar(pt.x,pt.z,pt.a,color,id,false,false);
   Object.assign(c,{cupBot:!me,sp:0,vx:0,vy:0,vz:0,steer:0,trip:0,turn:0,slip:0,spin:0,roll:0,pitch:0,locked:0,bot:false,grounded:true,
    door:0,roadAngle:0,brake:0,soak:0,pullout:null,ptrail:null,light:.37,tyrePhase:0,steerOut:0,sliding:0,brakePitch:0,wobble:0,lastTaken:sim});
   c.susp.fill(0);
   const d=(i%2?1:-1)*min(2.5,pt.w*.42);
   const p={car:c,name,me,bib:i+1,progress,d,lane:d,lat:0,pace,speed:0,finish:null,delay:me?0:.09+.032*((i*3)%8),edge:0};
   r.riders.push(p);pose(p,0);if(me)r.me=p
  }
  pin=-1;raceResult=null;slow=false;shaking=kick=0;lookFree=0;driveCam=car.a;mutedUI=false;
  $('slow').classList.remove('active');Object.assign(player,{p:-.209,swim:false,fly:false,ground:true,vx:0,vy:0,vz:0});syncHero(r);
  if(guard){guard.safe=2;guard.hurt=guard.flash=0}
  visible=true;invite.hidden=true;cancelInput();resumeGame();sfx('chime',.66);viewCamera(.12);syncUI();hud()
 }
 function pose(p,t){
  const c=p.car,h=GlobalTrack.at(p.progress),f=c.def,u=GlobalTrack.at(p.progress+f.axle*.5),v=GlobalTrack.at(p.progress-f.axle*.5);
  c.x=h.x+cos(h.a)*p.d;c.z=h.z+sin(h.a)*p.d;c.y=h.y+.024;
  const bend=ang(v.a,u.a)/f.axle,grade=Math.atan((u.y-v.y)/f.axle),yaw=Math.atan2(p.lat,max(7,p.speed));
  c.a=h.a+yaw;c.sp=p.speed;c.trip+=t*p.speed;c.tyrePhase-=p.speed*t/f.r;
  c.pitch=c.roadSight=c.roadAngle=grade;c.spinSteer=bend*p.speed;c.lean=clamp(bend*p.speed*.47+yaw*.49,-.46,.46);
  c.roll=damp(c.roll,isBike(c.style)?-c.lean:clamp(c.lean*.209,-.112,.112),10,t);
  c.turn=c.steer=c.steerOut=clamp(bend*f.axle+yaw*.65,-.52,.52);c.slip=0;
  c.light=max(0,c.light-t);c.brake=max(0,c.brake-t)
 }
 function syncHero(r){
  const c=r.car;
  Object.assign(player,{x:c.x,y:c.y+.07,z:c.z,a:c.a,speed:c.sp});
  stats.maxSpeed=max(stats.maxSpeed,c.sp);rush=damp(rush,c.sp>39?.56:0,5,.016)
 }
 function width(p){return max(.52,p.car.def.w*.5)}
 function limit(p){return max(1,GlobalTrack.at(p.progress).w-width(p)-.48)}
 function recover(){
  if(!race?.cup||race.finished||race.countdown>0)return;
  const p=race.me;
  // Stay on this deck and never advance the timing sensor by resetting.
  p.d=p.lat=p.speed=p.edge=0;
  for(let spot of [0,3,-3,5,-5])if(race.riders.every(o=>o===p||abs(o.progress-p.progress)>6||abs(o.d-spot)>2.25)){p.d=spot;break}
  pose(p,0);syncHero(race);driveCam=p.car.a;lookFree=0;shaking=0;player.p=-.214;sfx('place')
 }
 function separation(a,b){
  const len=GlobalTrack.length;
  return a-b-len*round((a-b)/len)
 }
 function brain(r,p,t,bend,widthLimit){
  const lanes=[-1,1,-1,1,0,1,-1,1,0];
  const inside=clamp(bend*19,-1,1);
  const side=lanes[p.bib-1],clock=r.time+p.bib*.63;
  let dest=side*2.31+inside*1.72+1.21*sin(clock*.93);
  let cap=58;
  for(const q of r.riders){
   if(q===p||q.finish!==null)continue;
   const diff=separation(q.progress,p.progress),gap=q.d-p.d;
   if(diff< -2||diff>24||abs(gap)>3.04)continue;
   const passing=p.speed>q.speed-.7;
   const sign=abs(gap)>.52?(gap>0?-1:1):q.d>1?-1:q.d< -1?1:side||1;
   if(passing||diff<6){
    dest=q.d+sign*(width(p)+width(q)+1.19);
    if(abs(dest)>widthLimit-.2)dest=q.d-sign*(width(p)+width(q)+1.19)
   }
   if(diff>0&&diff<6.8&&abs(gap)<width(p)+width(q)+.1)cap=min(cap,max(5,q.speed-2))
  }
  p.lane=clamp(dest,-widthLimit+.46,widthLimit-.46);
  p.lat=damp(p.lat,clamp((p.lane-p.d)*2.15,-7,7),6,t);
  return cap
 }
 function drive(r,p,t){
  if(p.finish!=null||r.time<p.delay)return;
  const c=p.car,s=p.progress,h=GlobalTrack.at(s),l=GlobalTrack.at(s-4),f=GlobalTrack.at(s+10),a=GlobalTrack.at(s+25);
  const curve=ang(l.a,f.a)/14,ahead=ang(f.a,a.a)/15,turn=max(abs(curve),abs(ahead)*.66);
  const w=limit(p),bike=isBike(c.style);
  const corner=clamp(1/sqrt(1+turn*(bike?31:39)),.475,1);
  let target=0,accel=0;
  if(p.me){
   // Equalise the slowest street cars for an exhibition race; power,
   // steering, wheelbase and the bike's lean remain vehicle specific.
   const gas=inputY(),steer=inputX(),stop=isDown('handbrake','Space'),boost=isDown('ShiftLeft','ShiftRight','turbo');
   const maxV=clamp(35+(c.def.speed-24)*.4,31,42)*(boost?1.268:1);
   target=maxV*corner*max(0,gas);
   accel=(bike?18:15.2)*(boost?1.32:1);
   const drag=gas<0||stop?28:gas===0?6+p.speed*.24:18;
   if(stop)target=0;
   p.speed+=clamp(target-p.speed,-drag*t,accel*t);
   if(drag>20||p.speed>target+2)c.brake=.13;
   const sideways=clamp(steer*(bike?10.56:9.18)-curve*max(0,p.speed-17)*3.55-(abs(steer)<.15?p.d*.695:0),-12,12)*clamp(p.speed*.11);
   p.lat=damp(p.lat,sideways,stop?4.9:7.4,t);
   p.edge=max(0,p.edge-t);
   if(abs(p.d+p.lat*t)>w&&p.speed>3){
    p.lat*=-.39;
    if(!p.edge){p.speed*=.76;p.edge=.5;shaking=.116;sfx('bonk',.32)}
    p.speed*=exp(-.76*t)
   }
  }else{
   const cap=brain(r,p,t,curve,w);
   const pace=p.pace*(1+.029*sin(s*.024+p.bib*2.2));
   target=min(cap,(bike?44.2:45.6)*pace*corner);
   accel=(bike?17.7:14.4)*pace;
   if(p.speed>target+3)c.brake=.21;
   p.speed+=clamp(target-p.speed,-20*t,accel*t)
  }
  p.d=clamp(p.d+p.lat*t,-w,w);
  const radius=clamp(1-curve*p.d,.82,1.2),advance=p.speed*t/radius;
  const L=GlobalTrack.length;
  p.progress+=advance;
  if(p.me&&s<L&&p.progress>=L){r.lastLap=r.time-(p.progress-L)*t/advance;r.lap=2;sfx('chime',.79)}
  if(p.progress>=2*L){
   p.finish=r.time-(p.progress-2*L)*t/advance;
   p.speed=0;
   if(!p.me)c.cupDone=true
  }
 }
 function contacts(r){
  // Side-by-side cars can rub but cannot leapfrog by occupying the same lane.
  for(let i=0;i<9;i++)for(let j=i+1;j<9;j++){
   const a=r.riders[i],b=r.riders[j];if(a.finish!=null||b.finish!=null)continue;
   const s=separation(a.progress,b.progress),distance=abs(s);
   const longitudinal=(a.car.def.d+b.car.def.d)*.49;
   if(distance>=longitudinal)continue;
   const gap=a.d-b.d,depth=width(a)+width(b)+.135-abs(gap);
   if(depth<=0)continue;
   const front=s>=0?a:b,rear=s>=0?b:a;
   if(longitudinal-distance<depth&&rear.speed>front.speed){
    const delta=rear.speed-front.speed;
    rear.speed=max(0,front.speed-.66);front.speed+=min(2,delta*.21);
    // A hit never pushes an idle driver over the line.
    if((a.me||b.me)&&delta>4){shaking=.083;sfx('bonk',.31)}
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
  now+=t;sim+=t;cool=max(0,cool-t);shaking*=exp(-t*5);
  if(r.countdown>0){
   const prev=ceil(r.countdown);
   r.countdown=max(0,r.countdown-t);
   if(ceil(r.countdown)!==prev)sfx(r.countdown?'click':'chime',.86);
   if(r.countdown>0)return;
   r.started=true
  }
  r.time+=t;
  for(const p of r.riders)drive(r,p,t);
  contacts(r);
  for(const p of r.riders)pose(p,t);
  r.place=1+r.riders.filter(p=>order(p,r.me)<0).length;
  r.best=max(r.best,r.me.speed);syncHero(r);
  if(r.me.finish!=null){
   r.finished=true;r.time=r.me.finish;
   record=record?min(record,r.time):r.time;
   stats.races++;award(r.place===1?5000:2400-(r.place-2)*180,'环球飞环第 '+r.place+' 名');
   sfx('chime');menu()
  }
 }
 function quit(say=true){
  if(!race?.cup)return;
  for(let i=cars.length-1;i>=0;i--)if(cars[i].cupBot)cars.splice(i,1);
  const c=race.car;
  c.sp=c.steer=c.roll=c.spinSteer=c.lean=c.steerOut=c.turn=c.brake=0;
  player.speed=0;followBack=oldView;restorePerspective(vehicle);
  if(guard)guard.safe=max(guard.safe,2);
  rush=0;race=null;choice=-1;visible=false;CupView.clear();invite.hidden=true;
  if(say)toast('已离开环球飞环，继续驾驶')
 }
 function reset(){quit(false);choice=-1;invite.hidden=true;visible=false}
 return {hud,menu,near,key,park,tick,reset,quit,recover,index,get pinId(){return pinId}}
})();
