// The walk-up paddock rents real cars in this neighbourhood. A trial
// puts the selected vehicle on the apron without starting the race clock.
let meeting=null,group='formula',difficulty=1,rounds=2;
const records=new Map(),categories={
  formula:['F1 方程式',[22]],sport:['跑车',[2,5,6,29,28]],bike:['摩托车',[20,21,44,43,42,40,41]],
  kart:['卡丁车',[23,32,33]],road:['街车',[0,1,3,4,7,24,25,26,27,30,31]]
};
const trackOf=()=>race?.circuit||GlobalTrack;
const category=id=>drivingProfiles[id]?.kart?'kart':isBike(id)?'bike':id===22?'formula':categories.sport[1].includes(id)?'sport':'road';
const words=(zh,en)=>window.parkLanguage.en?en:zh;
const names={formula:['F1 方程式','Formula'],sport:['跑车','GT'],bike:['摩托车','Moto'],kart:['卡丁车','Kart'],road:['街车','Road cars']};
const classTitle=k=>words(...names[k]);
const callSign=q=>words(q.name,q===Circuits.gp?'Tianfu Circuit':q.key==='legou'?'Legou Karting Circuit':'Shiling Karts');
const trimName=id=>carNames[id].split(' · ')[0];
const specText=id=>{
 const f=drivingProfiles[id],drive=words(f.layout==='RWD'?'后驱':f.layout==='FWD'?'前驱':'四驱',f.layout);
 return drive+' · '+(f.ev?words('电动','EV'):f.gears>1?f.gears+words(' 挡','-speed'):words('直驱','Direct'))+' · '+round(f.top*3.6)+' km/h'
};
function circuitMap(q){
 if(q.svg)return q.svg;
 const pts=q.path,x=pts.map(p=>p.x),z=pts.map(p=>p.z),a=min(...x),b=min(...z),w=max(...x)-a,h=max(...z)-b;
 const k=min(151/w,79/h),toX=p=>(88+(p.x-a-w*.5)*k).toFixed(1),toZ=p=>(48+(p.z-b-h*.5)*k).toFixed(1);
 const l=pts.filter((p,i)=>!(i%2)).map(p=>toX(p)+','+toZ(p)).join(' ');
 return q.svg='<svg viewBox="0 0 176 96" class="paddockMap" aria-hidden="true"><polyline points="'+l+'" stroke="#446475" stroke-width="7" fill="none" stroke-linejoin="round"/><polyline points="'+l+'" stroke="'+(q===Circuits.gp?'#64efd9':'#ffbf44')+'" stroke-width="2.8" stroke-linejoin="round" fill="none"/><circle r="4" stroke="#122433" stroke-width="2" fill="white" cx="'+toX(pts[0])+'" cy="'+toZ(pts[0])+'"/></svg>'
}
function meetingMenu(q,fresh=false){
 const r=race?.circuit?race:null;
 if(!r&&(fresh||!meeting||choice<0)){
   meeting=q;rounds=q.laps;
   choice=q.choices.includes(vehicle?.style)||q===Circuits.gp&&categories.road[1].includes(vehicle?.style)?vehicle.style:q.choices[0];
   group=category(choice)
 }
 q=meeting=r?.circuit||q;
 const entry=!r,done=!!r?.finished,big=q===Circuits.gp,roadClass=group==='road';
 const id=r?.car.style??choice,shade=big?'teal':'gold',count=r?.laps||rounds;
 const personal=records.get([q.key,id,count,difficulty].join('-'));
 const car=drivingProfiles[id],opponents=classTitle(group);
 const meta=round(q.length)+' m　/　'+(count+words(' 圈',count===1?' lap':' laps')+'　/　'+q.field+words(' 人',' drivers'));
 let top=done?words('第 '+r.place+' 名','P'+r.place)+'　/　'+q.field:callSign(q);
 let page='<div class="pitHead"><div><div class="cupKicker">'+q.title+'</div><h2>'+top+'</h2><div class="pitMeta">'+meta+'</div></div>'+circuitMap(q)+'</div>';
 if(entry){
   if(big)page+='<div class="pitClass">'+['formula','sport','bike','road'].map(k=>act('class-'+k,classTitle(k),group===k?'picked':'')).join('')+'</div>';
   page+='<div class="pitGarage '+(roadClass?'roadList':'')+'">'+PitStudio.panel(id)+(group==='formula'?PitStudio.palette():'<div class="pitGrid">'+categories[group][1].map(n=>{
      const col=PitStudio.swatch(n).toString(16).padStart(6,'0');
      return act('ride'+n,'<i style="background:#'+col+'"></i><strong>'+UI.text(trimName(n))+'</strong><small>'+specText(n)+'</small>',id===n?'picked':'')
   }).join('')+'</div>')+'</div>';
   page+='<div class="pitMeta">'+(words('同组对手','Rivals')+'　<b>'+opponents+'</b>　× '+(q.field-1))+(personal?'　/　PB '+clock(personal):'')+'</div>';
   page+='<div class="pitSettings">'+(act('laps',rounds+words(' 圈',rounds===1?' lap':' laps'))+act('level',words(['入门','俱乐部','职业'][difficulty],['Rookie','Club','Pro'][difficulty])))+
     act('assist',words('驾驶辅助','Assists')+' · '+words(Tyres.label(),['Auto','On','Off'][Tyres.mode]))+'</div>';
   const aided=Tyres.mode===1||!Tyres.mode&&!padActive;
   page+='<div class="pitTip">'+(aided?words('牵引力控制和防抱死已开启。赛道箭头变红时请减速。','TC and ABS on. Brake when the arrows turn red.'):words('辅助关闭，循序加油和制动，避免空转与抱死。','Assists off. Squeeze the pedals to avoid wheelspin and lock-up.'))+'</div>';
 }else{
   page+='<div class="cupTime">'+clock(r.time)+'<small>'+UI.text(trimName(id))+'　/　'+speedKmh(r.best)+' km/h</small></div>';
   if(done){
     page+='<div class="pitMeta">'+words('最快单圈','Fastest lap')+' '+clock(min(...r.times))+'　/　PB '+clock(personal)+'</div>';
     page+='<div class="cupRows">'+[...r.riders].sort(order).map((p,i)=>'<div class="'+(p.me?'mine':'')+'"><b>'+String(i+1).padStart(2,'0')+'</b><strong>'+p.name+'</strong><span>'+UI.text(trimName(p.car.style))+'</span><em>'+(p.finish!=null?clock(p.finish):ceil(max(0,count*q.length-p.progress))+' m')+'</em></div>').join('')+'</div>'
   }else{
     page+='<div class="pitMeta">P'+r.place+'　/　LAP '+r.lap+'　/　'+words('最快单圈','Best lap')+' '+(r.times.length?clock(min(...r.times)):'—')+'</div>';
     page+='<div class="pitSettings">'+act('assist',words('驾驶辅助','Assists')+' · '+words(Tyres.label(),['Auto','On','Off'][Tyres.mode]))+'</div>'
   }
 }
 if(!done)page+='<div class="cupHint">'+(padActive?words('RT 油门　LT 刹车　A 手刹　X 复位　Menu 暂停','RT throttle　LT brake　A handbrake　X reset　Menu pause'):touchUI?words('左侧转向，右侧油门、刹车和手刹。漏弯后点复位。','Steer on the left, pedals on the right. Tap Reset if off course.'):words('W 油门　S 刹车 / 倒车　A D 转向　空格手刹　R 复位　U 菜单','W throttle　S brake　A D steer　Space handbrake　R reset　U menu'))+'</div>';
 const startButton=entry?(act('start',words('开始比赛','Start race'),'cupGo')+act('try',words('自由试驾','Test drive'))):
   (done?'':act('continue',words('继续比赛','Resume'),'cupGo'))+act('start',words('重新起跑','Restart'),done?'cupGo':'')+act('change',words('重新选车','Change car'));
 page+='<div class="cupButtons">'+startButton+act('leave',entry?words('取消','Cancel'):words('返回街区','Exit'))+'</div>';
 const previous=gate==='cup'&&$('sheet').querySelector('.paddock')?.scrollTop;
 openSheet('cup','<div class="window cupPage paddock '+shade+'">'+page+'</div>');
 if(entry){
    PitStudio.paint(id);
    if(previous)$('sheet').querySelector('.paddock').scrollTop=previous
 }
}
// A driver changing cars must not leave the old one on the racing line.
function pitReturn(q,c){
 const canPark=p=>p&&q.slots.includes(p)&&!cars.some(b=>b!==c&&!b.dead&&abs(p.y-b.y)<1.81&&abs(p.x-b.x)<(c.def.d+b.def.d)*.5+.18&&abs(p.z-b.z)<(c.def.w+b.def.w)*.5+.18);
 const p=canPark(c.pitSpace)?c.pitSpace:q.slots.find(canPark);
 if(!p)return;
 Object.assign(c,p,{pitch:0,roll:0,steer:0,turn:0,trip:0,slip:0,spin:0,sp:0,vx:0,vy:0,vz:0,heave:0,brakePitch:0,springV:0,grounded:true,door:0,ptrail:null,pullout:null});
 c.susp.fill(0);Tyres.reset(c)
}
function rent(q,style){
 const outgoing=vehicle;
 if(outgoing&&(!road(outgoing)||outgoing.style!==style)){
   const onTrack=road(outgoing)&&Circuits.surface(outgoing.x,outgoing.y,outgoing.z);
   handBackRace();
   if(onTrack||outgoing.circuitPit===q.key)pitReturn(q,outgoing)
 }
 // Pick up a previously returned loaner even if it was left at the line on foot.
 for(const old of q.rental.values()){
   if(old!==vehicle&&!old.dead&&!old.driver&&!old.passenger&&!old.bot&&old.style!==style&&
      abs(old.z-q.oz)<90&&abs(old.x-q.ox)<q.width+1.2&&abs(old.y-q.level)<2)pitReturn(q,old)
 }
 if(road(vehicle)&&vehicle.style===style)return PitStudio.apply(vehicle);
 let c=q.rental.get(style);
 if(!road(c)||c.bot||c.driver||c.passenger||c===guard?.newRide){
   const a=q.at(-20),f=drivingProfiles[style];
   c=addCar(a.x,a.z,a.a,f.color||0xe44a37,style,false,false);
   c.circuitPit=q.key;q.rental.set(style,c)
 }
 return PitStudio.apply(c)
}
function trialRide(q,id){
 const c=rent(q,id),p=q.at(-2),u={car:c,progress:-2,d:0,lat:0,speed:0};
 if(c!==vehicle){restorePerspective(c);vehicle=c;stats.entered++}
 c.cupBot=c.cupDone=false;c.pullout=null;c.bot=false;c.door=0;c.lastTaken=sim;
 stagePlayer(u,q);c.circuitTest=q.key;syncHero({car:c});
 driveCam=p.a;player.p=-.211;lookFree=0;shaking=0;guard.safe=3;
 meeting=null;choice=-1;visible=false;invite.hidden=true;cancelInput();resumeGame();sfx('chime');viewCamera(.1);syncUI();
 toast(words('自由试驾　·　随时打开赛道菜单换车','Test drive · reopen the track menu to change cars'),2.3)
}
function meetingAction(k){
 const q=meeting;
 if(k==='rotate')return PitStudio.paint(choice,true);
 if(k==='leave'){if(race?.circuit)quit(false);meeting=null;choice=-1;resumeGame();return}
 if(k==='continue'){resumeGame();return}
 if(k==='change'){
   const id=race.car.style;quit(false);meeting=q;choice=id;group=category(id);meetingMenu(q);return
 }
 if(k==='try')return trialRide(q,choice);
 if(k==='start')return start(choice,q);
 if(k.startsWith('paint')&&group==='formula')PitStudio.select(+k.slice(5));
 else if(k==='assist')Tyres.cycle();
 else if(k==='level')difficulty=(difficulty+1)%3;
 else if(k==='laps')rounds=1+rounds%3;
 else if(k.startsWith('class-')){group=k.slice(6);choice=categories[group][1][0]}
 else if(k.startsWith('ride')&&categories[group][1].includes(+k.slice(4)))choice=+k.slice(4);
 meetingMenu(q)
}
function classRival(q,style,i){
 const k=category(style);
 const choices=categories[k][1];
 let id=k==='formula'||k==='kart'||k==='road'?style:choices[(i+2)%choices.length];
 if(k==='bike'){
   const tier=[20,43,44].includes(style)?[44,43,20]:[21,42].includes(style)?[42,21]:[40,41];
   id=tier[i%tier.length]
 }
 const [name,,color,speed]=rivals[i];
 // No rubber banding. Novice drivers brake early, the club field
 // has a wider spread, and the professional field runs close to the
 // envelope. Karts and heavy cruisers use their own lower top speeds.
 const pace=k==='kart'?[.60,.773,.937]:k==='road'?[.54,.69,.88]:
   id===44?[.535,.670,.840]:id===43?[.542,.678,.848]:id===20?[.55,.688,.859]:
   id===42?[.65,.810,.965]:id===21?[.63,.787,.944]:
   id===40?(style===41?[.58,.725,.855]:[.66,.820,.960]):
   id===41?[.72,.890,.990]:[.574,.728,.933];
 const spread=difficulty===2?.89:1.7;
 const bikePaint=k==='bike'&&id>=40&&id<=44&&i<3?drivingProfiles[id].color:color;
 return [name,id,bikePaint,(1+(speed-1)*spread)*pace[difficulty]]
}
function driveCircuitBot(r,p,t){
 const q=r.circuit,f=p.car.def,plan=Circuits.profile(q,f),s=p.progress,corner=q.curve(s),kart=Circuits.isKart(q);
 const w=limit(p),cap=brain(r,p,t,corner,w);
 const grip=plan.weather();
 const target=min(cap,plan.speed(s+p.speed*.16)*p.pace*grip);
 const skill=clamp(p.pace,.61,1),maxG=f.mu*grip*grip*9.81*(1+f.aero*(p.speed/60)**2);
 // Keep traffic tactics inexpensive, but a rival's straight-line power
 // and drag follow the same model as the driver's car.
 const resist=.137+f.dragAtTop*(p.speed/f.top)**2;
 const pull=min(f.pull,f.specificPower/max(1,p.speed),maxG*(f.drive===0?1-f.front+.115:.88));
 const accel=max(0,pull-resist)*skill;
 const old=p.speed,drag=maxG*(.85+skill*.14);
 p.speed+=clamp(target-old,-drag*t,accel*t);
 p.car.brake=old-p.speed>t*2?.2:max(0,p.car.brake-t);
 p.d=clamp(p.d+p.lat*t,-w,w);
 const advance=t*p.speed/clamp(1-corner*p.d,.82,1.21);
 p.progress+=advance;
 if(p.progress>=r.laps*q.length){
    p.finish=r.time-(p.progress-r.laps*q.length)*t/max(advance,.00001);
    p.speed=0;p.car.cupDone=true
 }
}
