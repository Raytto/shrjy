const paint=[0x14c9c3,0xf65954,0x3679ef,0xffc342,0xc78be9,0x98e352,0xff953c,0xf3f3e8,0x633ae5];
function stage(r,p,point,reset=false){
 if(r.course?.water)return Regatta.stage(r,p,point);
 const [x,y,z,a,s]=point,c=p.car;
 const q=r.course||r.circuit||GlobalTrack,h=q.at(s);
 const d=(x-h.x)*cos(h.a)+(z-h.z)*sin(h.a);
 p.s=p.progress=s;p.d=p.lane=d;
 if(r.course)RouteCup.resetCar(p,q,s,d);
 else GrandPrix.stagePlayer(p,q);
 if(reset)Object.assign(c,{x,y,z,a});
 if(p.me){driveCam=c.a;lookFree=0;rush=shaking=0;player.p=-.214;GrandPrix.syncHero(r)}
}
function grid(m){
 if(race?.online&&race.netId===m.room){
   race.netStart=performance.now()-m.elapsed;HeatNodes.configure(race,m);return
 }
 if(race?.online)unload();
 spectators.clear();
 Online.close();if(gate)closeSheet(true);
 if(!guard||vehicle||race||!m.members.some(q=>q.id===Online.me.id)){
   send('leave',{room:m.room});Online.notice('无法上车，请检查当前活动状态');return
 }
 const course=RouteCup.courses.find(q=>q.id===m.track)||Regatta.get(m.track)||null;
 const circuit=Circuits.venues.find(q=>q.key===m.track)||null;
 if(!course&&!circuit&&m.track!=='global'){send('leave',{room:m.room});return}
 if(typeof GameTips!=='undefined')GameTips.reset();
 const r=race={cup:true,online:true,course,circuit,row:{name:m.name},fee:m.fee,laps:m.laps,limit:m.limit,left:m.limit,solo:m.solo,
   riders:[],netId:m.room,netStart:performance.now()-m.elapsed,stations:m.stations,seq:0,revision:0,
   time:max(0,m.elapsed/1000),countdown:max(0,-m.elapsed/1000),started:m.elapsed>=0,finished:false,
   lap:1,place:1,best:0,lastLap:0,lapStart:0,times:[],sendAfter:0,flash:0};
 for(const [i,u] of m.members.entries()){
   const [x,,z,a]=u.grid;
   const c=course?.water?JinjiangBoats.raceBoat(x,z,a,i):addCar(x,z,a,u.color??paint[i],u.style??m.style,false,false);
   if(u.mods)Tyres.mount(c,u.mods);
   const p={id:u.id,name:u.name,ai:!!u.ai,me:u.id===Online.me.id,car:c,bib:i+1,rank:i+1,pace:1,lat:0,
     speed:0,finish:null,next:0,penalty:0,progress:0,marker:0,d:0,gain:0};
   Object.assign(c,{cupBot:!p.me,onlineRace:true,sp:0,vx:0,vy:0,vz:0,steer:0,turn:0,trip:0,spin:0,slip:0,
     pitch:0,roll:0,bot:false,grounded:true,door:0,light:.37,tyrePhase:0,brake:0,soak:0,pullout:null,
     ptrail:null,steerOut:0,sliding:0,brakePitch:0,wobble:0,lastTaken:sim});
   if(p.me){r.me=p;r.car=c;r.place=i+1;GrandPrix.perspective(c)}
   r.riders.push(p);stage(r,p,u.grid)
 }
 if(course?.water&&!r.started)Regatta.standings(r);
 HeatNodes.configure(r,m);
 pin=-1;raceResult=null;slow=false;shaking=kick=0;lookFree=0;driveCam=r.car.a;mutedUI=false;
 $('slow').classList.remove('active');
 Object.assign(player,{p:-.209,swim:false,fly:false,ground:true,vx:0,vy:0,vz:0});
 guard.safe=2;guard.hurt=guard.flash=0;
 cancelInput();resumeGame();sfx('chime',.66);viewCamera(.12);syncUI();GrandPrix.hud()
}
function unload(){
 const r=race;if(!r?.online)return;
 GrandPrix.quit(false);
 const i=cars.indexOf(r.car);if(i>=0)cars.splice(i,1);
 if(vehicle===r.car)vehicle=null;
 if(gate==='cup')resumeGame();
 if(guard)guard.safe=max(guard.safe,2);
 syncUI()
}
function recover(){
 if(!race?.online||race.finished||!race.started)return;
 if(race.node?.ticket)return;
 if(race.node)Online.position(true);
 send('recover',{room:race.netId})
}
function resetCar(r,m){
 if(m.revision<r.revision)return;
 r.revision=m.revision;r.me.marker=m.next;
 r.me.next=r.course?min(m.next,r.stations-1):m.next;
 HeatNodes.reset(r,m);
 stage(r,r.me,m.point,true);sfx('place');viewCamera(.12)
}
function field(r,m){
 const stamp=performance.now(),old=r.me.marker;
 r.netStart=mix(r.netStart,stamp-m.elapsed,.16);r.left=m.left;r.over=!!m.over;
 HeatNodes.sync(r,m);
 for(const [i,row] of m.rows.entries()){
   const p=r.riders[i];
   const [x,y,z,a,speed,pitch,roll,brake,next,s,rank,finish,gain,out,revision,away,wheelRate=0]=row;
   if(p.me&&revision!==r.revision)continue;
   if(HeatNodes.keep(r,p,m,i,stamp)){p.away=away;p.out=out;continue}
   p.rank=rank;p.gain=gain;p.away=away;p.out=out;p.marker=next;p.gap=m.gaps?.[i];
   p.finish=finish==null?null:finish/1000;
   p.progress=p.s=s;p.next=r.course?min(next,r.stations-1):next;
   if(p.me){r.place=rank;continue}
   const jump=p.target&&revision!==p.target.revision;
   p.target={x,y,z,a,speed,pitch,roll,brake,stamp,revision,wheelRate};
   p.speed=abs(speed);p.car.cupDone=!!out||finish!=null;
   if(jump||out)Object.assign(p.car,{x,y,z,a,pitch,roll})
 }
 if(r.me.marker!==old&&r.started)raceChime(r);
 const splits=m.splits?.[r.me.bib-1];
 if(!r.course&&splits?.length){
   r.times=splits.map((ms,i)=>(ms-(splits[i-1]||0))/1000);
   r.lastLap=r.times.at(-1);r.lapStart=splits.at(-1)/1000;
   r.lap=min(r.laps,1+max(splits.length,floor(r.me.marker/r.stations)))
 }
 if(!r.finished&&(r.me.finish!=null||m.over)){
    r.finished=true;
    if(r.me.finish!=null){r.time=r.me.finish;stats.races++;sfx('chime')}
    score(r)
 }else if(gate==='cup')updateBoard(r)
}
function raceChime(r){
 const lap=min(r.laps,1+floor(r.me.marker/r.stations));
 r.flash=.55;
 if(r.course)sfx('chime',.48);
 else if(lap!==r.lap){
   r.lastLap=r.time-r.lapStart;r.lapStart=r.time;r.lap=lap;
   sfx('chime',.7)
 }
}
function drive(r,t){
 now+=t;sim+=t;cool=max(0,cool-t);shaking*=exp(-t*5);r.flash=max(0,r.flash-t);
 if(!r.started||r.finished||r.node?.ticket)return;
 if(r.course?.water)return Regatta.drive(r,t);
 stepRoadCar(r.car,t,true,0);
 runDebris(t);runEffects(t);
 const p=r.me,c=r.car,q=r.course||r.circuit||GlobalTrack;
 p.speed=vehicleSpeed(c);r.best=max(r.best,p.speed);
 if(r.course){
   const g=r.course.gates[p.next];
   p.offRoute=blip(q.at(p.s),c)>45&&blip(g,c)>20
 }else{
   const a=q.near(c.x,c.y,c.z);
   const gap=abs(a.s-(p.progress%q.length));
   p.offRoute=abs(c.y-a.y)>2.2||hypot(c.x-a.x,c.z-a.z)>a.w+1.1||
     min(gap,abs(q.length-gap))>max(24,p.speed*.6)
 }
 GrandPrix.syncHero(r);RaceContacts.report(r)
}
function animate(r,dt){
 const stamp=performance.now(),time=(stamp-r.netStart)/1000;
 if(!r.started){
   const prev=ceil(r.countdown);r.countdown=max(0,-time);
   if(ceil(r.countdown)!==prev)sfx(r.countdown?'click':'chime',.86);
   if(time>=0)r.started=true
 }
 if(!r.finished&&r.started){
   r.time=max(r.time,time);
   if(!r.node&&stamp>=r.sendAfter){
     const c=r.car;
     if(Online.cityLink)Online.position(true); // Mixed-version grid.
     send('drive',{room:r.netId,seq:++r.seq,revision:r.revision,x:c.x,y:c.y,z:c.z,a:c.a,
       speed:c.sp,pitch:c.pitch,roll:c.roll,brake:c.brake>0,...(c.wheelRate?{wheelRate:c.wheelRate}:{})});
     r.sendAfter=stamp+90
   }
 }
 HeatNodes.step(r,stamp);
 // A short, bounded coast between snapshots. Holding a lane under jitter
 // feels smoother than snapping to each packet or predicting indefinitely.
 for(const p of r.riders){
   if(p.me||p.out||!p.target)continue;
   const c=p.car,v=p.target,ox=c.x,oz=c.z,oa=c.a;
   const advance=p.away||p.finish!=null?0:min(.18,(stamp-v.stamp)/1000)*v.speed;
   const x=v.x+sin(v.a)*advance,z=v.z-cos(v.a)*advance;
   const rate=hypot(x-c.x,z-c.z)>12?23:14,blend=1-exp(-rate*min(.1,dt));
   c.x=mix(c.x,x,blend);c.z=mix(c.z,z,blend);c.y=mix(c.y,v.y,blend);
   c.a+=ang(c.a,v.a)*blend;c.pitch=mix(c.pitch,v.pitch,blend);c.roll=ang(0,c.roll+ang(c.roll,v.roll)*blend);
   c.sp=p.away?0:v.speed;c.brake=v.brake?.24:0;c.tyrePhase-=c.sp*dt/c.def.r;
   if(!r.course?.water)RaceContacts.moved(r,p,ox,oz,oa,dt);
   if(v.wheelRate||c.freeWheelPhase!=null)
     Tyres.mirrorSpin(c,!p.away&&p.finish==null&&stamp-v.stamp<650?v.wheelRate:0,dt)
 }
}
function updateBoard(r){
 const list=$('clubStandings');if(!list)return;
 const stamp=CupView.resultTime;
 const rows=[...r.riders].sort((a,b)=>a.rank-b.rank).map(p=>{
   const tie=r.over&&Number.isFinite(p.gap)&&r.riders.some(b=>b!==p&&b.finish==null&&!b.out&&b.marker===p.marker);
   const state=p.finish!=null?stamp(p.finish):p.out?'已退赛':p.away?'重连中':r.over?'未完赛 '+p.marker+'/'+(r.stations*r.laps)+(tie?' · 距门 '+p.gap+' m':''):round(max(0,p.progress))+' m';
   return '<div class="'+(p.me?'mine':p.out?'netOut':'')+'"><b>'+String(p.rank).padStart(2,'0')+'</b><strong class="netName" translate="no">'+
    esc(p.name)+'</strong><span>'+(p.gain?'¥'+p.gain:p.me?'你':p.ai?'电脑':'')+'</span><em>'+state+'</em></div>'
 }).join('');
 if(list.innerHTML!==rows)list.innerHTML=rows;
 const extra=$('clubLive');
 extra.textContent=r.course?.water&&r.me.finish!=null?Regatta.landing(r.course):
   r.over?'本场比赛已结束':r.finished?'其他车手仍在比赛 · 还剩 '+ceil(r.left/1000)+' 秒':'比赛继续计时 · 还剩 '+heatTime(r.left)
}
function score(r){
 if(!r?.online)return;
 Online.close();
 const title=r.finished?(r.me.finish==null?'未在时限内完赛':'第 '+r.place+' 名 · 比赛完成'):r.row.name;
 const net=r.me.gain-r.fee;
 const note=r.finished?'参赛费用 ¥'+r.fee+'　·　实际收支 '+(net>0?'+':'')+net+' 元　·　极速 '+round(3.6*r.best)+' km/h':
   (r.solo?'单人参赛':'组队比赛')+' · '+(r.course?.water?'锦江快艇':carLabel(r.car.style))+' · 退赛不退款';
 openSheet('cup','<div class="window cupPage"><div class="cupKicker">成都车友会　/　ONLINE</div><h2>'+esc(title)+'</h2>'+
   (r.finished&&r.me.finish!=null?'<div class="raceReceipt"><span>本次用时　'+CupView.resultTime(r.me.finish)+'</span><strong id="racePaid">+'+Online.money(r.me.gain)+'</strong></div>':'')+
   (r.times.length?'<div class="cupSub" id="raceSplits">'+r.times.map((t,i)=>'L'+(i+1)+'　'+CupView.resultTime(t)).join('　·　')+'</div>':'')+
   '<div class="cupSub">'+note+'</div><div class="cupRows" id="clubStandings"></div><div class="cupHint" id="clubLive"></div>'+
   '<div class="cupButtons">'+(r.finished?'':'<button type="button" class="cupGo" data-netrace="go">继续比赛</button>')+
   '<button type="button" class="'+(r.finished?'cupGo uiAction':'')+'" data-netrace="leave">'+(r.finished?'确定':'确认退赛')+'</button></div></div>');
 updateBoard(r);
 $('sheet').querySelectorAll('[data-netrace]').forEach(el=>el.onclick=()=>{
   if(el.dataset.netrace==='go')resumeGame();else{if(r.finished)Online.receipts.raceDone();send('leave',{room:r.netId})}
 })
}
