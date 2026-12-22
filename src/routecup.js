// Point-to-point races. Course samples are used by the timing gates, map and
// NPC steering. A player's steering and throttle always come from the road car.
const RouteCup=(()=>{
 const courses=[],pb=new Map();
 /* @include gameplay/ring-sprint.js */
 const drivers=[['小满',2,0x27bec5,1],['无糖',20,0xec4348,.95],['碳酸',6,0xfdb523,.91],['白夜',5,0xe6eaf3,.87]];
 let entry=null;
 const offset=(v,d)=>({x:v.x+cos(v.a)*d,y:v.y,z:v.z+sin(v.a)*d,a:v.a});
 function make(id,name,caption,raw,mountain=false,ring=false){
   // Uniform two-metre stations allow a bounded search even at hairpins.
   const path=[],dist=[0];
   for(const p of raw){
     const prev=path.at(-1);
     if(prev){
        const len=blip(p,prev);
        if(len<.01)continue;
        dist.push(dist.at(-1)+len)
     }
     path.push(p)
   }
   const length=dist.at(-1);
   if(length<130)return;
   const n=ceil(length/2),ds=length/n,line=[];
   for(let i=0,k=1;i<=n;i++){
     const s=i*ds;
     while(k<dist.length-1&&dist[k]<s)k++;
     const a=path[k-1],b=path[k],f=clamp((s-dist[k-1])/(dist[k]-dist[k-1]));
     line.push({s,x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),z:mix(a.z,b.z,f)})
   }
   const at=s=>line[clamp(round(s/ds),0,n)];
   for(let i=0;i<=n;i++){
     const a=line[max(0,i-2)],b=line[min(n,i+2)];
     line[i].a=atan2(b.x-a.x,a.z-b.z)
   }
   // An actual turn gets a gate at the apex. Long straights get intermediate
   // gates too, so shortcuts cannot bypass a street or switchback.
   const turns=[];
   for(const p of line){
     const a=ang(at(p.s-10).a,at(p.s+10).a);
     p.bend=a;
     if(p.s<37||p.s>length-16||abs(a)<(ring?.105:.36))continue;
     const prev=turns.at(-1);
     if(prev&&p.s-prev.s<33){
       if(abs(a)>abs(prev.bend))turns[turns.length-1]=p
     }else turns.push(p)
   }
   const gates=[];
   let s=20;
   for(const p of [...turns,line[n]]){
     const count=ceil((p.s-s)/(mountain?75:104));
     for(let j=1;j<=count;j++)gates.push(at(mix(s,p.s,j/count)));
     s=p.s
   }
   // Approach speed includes a braking envelope leading into each bend.
   let cap=39;
   for(let i=n;i>=0;i--){
     const p=line[i],turn=abs(p.bend);
     const target=turn<.06?39:clamp(15.2/sqrt(turn),8.3,37);
     cap=p.cap=min(target,sqrt(cap*cap+2*ds*12))
   }
   courses.push({id,name,caption,mountain,ring,ds,line,length,at,gates,turns,origin:at(18),width:ring?6.38:mountain?6.69:5.38})
 }
 function index(){
   if(courses.length)return;
   const city=(id,name,caption,src,start,end)=>{
     const row=rallyRoutes[src];
     // The city sprint shares the lower bends of the Xiling time trial,
     // but its grid, signs and finish stay by the twin towers downtown.
     const cityOffset=row.id==='descent'?xilingShift:0;
     // The single-car trial hugs the right curb. Move the five-car grid
     // and the gates inwards together, using a smoothed local tangent.
     const guide=row.guide.slice(start<0?19:row.steps[start],row.steps[end]+1);
     make(id,name,caption,guide.map(([x,z],i)=>{
       const a=guide[max(0,i-6)],b=guide[min(guide.length-1,i+6)];
       return offset({x:x+cityOffset,y:0,z,a:atan2(b[0]-a[0],a[1]-b[1])},-1.46)
     }));
     const q=courses.at(-1),p=q.origin,stop=offset(p,-5.18),eye=offset(q.at(0),15);
     q.pin=districts.length;
     districts.push({id:q.pin,activity:true,name:name+' · 街头竞速',short:name,x:p.x,z:p.z,a:stop.x,b:stop.z,h:1.6,side:1,
       u:invU(p.x),v:invV(p.z),shot:[eye.x,eye.z,15,p.x,p.z,1,52],hint:'开车进入发光起点，按提示参加五人赛'})
   };
   city('park','园区穿梭','软件园 D4　→　拓新东街　→　滨河路',1,-1,9);
   city('twins','双塔弯道','益州大道　→　吉泰路　→　天府三街',4,11,20)
 }
 function park(){
   index();entry=null;
   courses.length=2;
   const hill=typeof Longquan!=='undefined'&&Longquan.route?.();
   if(hill?.length>2){
      make('up','龙泉上山','山脚发车　→　连续弯道　→　山顶冲线',hill,true);
      make('down','龙泉下山','山顶发车　→　连续弯道　→　山脚冲线',hill.slice().reverse(),true)
   }
   RingSprint.mount(make,courses);
   const saved=seed;
   districts[GrandPrix.pinId].activity=true;
   for(const d of districts)if(d.highland&&d.short.endsWith('赛'))d.activity=true;
   for(const q of courses){
     if(q.ring)continue;
     const mid=q.origin,d=q.mountain?5.69:4.52;
     const spot=(v,r)=>{
       const p=offset(v,r);
       p.y=contactY(p.x,p.z,v.y);
       return p
     };
     // Leave the grid clear. Use the existing vehicle, pedestrian and terrain
     // systems, so the cars can be borrowed and the starter can be knocked down.
     function aisle(r,base,radius){
       for(const k of [0,-2,2,-4,4,-6,6]){
         const p=spot(q.at(base+k),r);
         if(abs(p.y-mid.y)>1.2||obAt(p.x,p.y+.02,p.z,radius,1.52,.42))continue;
         if(!cars.some(c=>!c.dead&&abs(c.y-p.y)<2&&blip(c,p)<radius+2.68))return p
       }
     }
     const flag=aisle(q.mountain?d:5.98,28,.33)||aisle(-d,28,.33);
     if(flag){
       const m=civilian(flag.x,flag.z);
       m.y=flag.y;m.a=m.heading=atan2(mid.x-m.x,mid.z-m.z);
       m.name='发车员';m.palette=0xffb32a;m.wait=Infinity;m.wave=Infinity;
       m.variant=2;m.guest=true;q.starter=m
     }
     const p=aisle(-d,18,1.05)||aisle(d,7,1.05);
     if(p){
        const c=addCar(p.x,p.z,p.a,0x1ccede,2,false,false);
        c.y=p.y;c.stageCar=q.id;
        if(q.pin!=null){
          const dest=districts[q.pin],next=offset(p,-1.95);
          dest.a=next.x;dest.b=next.z
        }
     }
   }
   seed=saved
 }
 // Append the new venue and loaner after legacy actor and destination IDs.
 function ringPin(){
   const previous=seed;
   RingSprint.pin();RingSprint.park();
   seed=previous
 }
 function near(c=vehicle){
  const walkUp=!c&&!(typeof Online!=='undefined'&&Online.active);
  if(!c)c=player;
   if(!c||c.dead||!guard||guard.ended||race||director||viewer||Takeover.active())return;
   const river=Regatta.near();if(river)return river;
   for(const q of courses){
     if(q.ring){
       if(abs(c.y-q.signup.y)<2.35&&blip(c,q.signup)<q.signup.r)return q
     }else if((!walkUp||q.mountain)&&abs(c.y-q.origin.y)<5&&blip(c,q.origin)<31)return q
   }
 }
 const button=(k,label,cls='')=>'<button type="button" data-stage="'+k+'" class="'+cls+'">'+label+'</button>';
 const time=v=>floor(v/60)+'′'+String(floor(v%60)).padStart(2,'0')+'.'+String(floor(v*100)%100).padStart(2,'0')+'″';
 const order=(a,b)=>(a.finish??Infinity)-(b.finish??Infinity)||b.progress-a.progress||a.bib-b.bib;
 function menu(q){
   if(typeof Online!=='undefined'&&Online.active)return ActivityNet.event(q?.id||race?.course?.id);
   if(q?.water||race?.course?.water)return Regatta.menu(q);
   const r=race?.course?race:null;
   if(!r&&!q)return;
   entry=q||r.course;
   // A warp or boarding toast otherwise covers the route choice and the
   // first number of the countdown when a player registers immediately.
   if(!r&&entry.ring)GameTips.reset();
   const {name,length,gates,caption,id}=entry,done=r?.finished;
   const best=pb.get(id),header=done?'完赛　·　第 '+r.place+' 名':!r&&entry.ring?entry.label:name;
   let body=(!r&&entry.ring?RingSprint.switcher(id,button):'')+'<p class="cupSub">'+caption+'</p>';
   if(done){
     body+='<div class="cupTime">'+time(r.time)+' <small>通过 '+r.me.next+' 门　·　极速 '+speedKmh(r.best)+' km/h</small></div>'+
       '<div class="cupRows">'+[...r.riders].sort(order).map((p,i)=>'<div class="'+(p.me?'mine':'')+'"><b>0'+(i+1)+'</b><strong>'+p.name+'</strong><span>'+carNames[p.car.style]+'</span><em>'+(p.finish!=null?time(p.finish):'剩余 '+ceil(length-p.progress)+' m')+'</em></div>').join('')+'</div>'
   }else{
     const meta=round(length-18)+' 米　·　'+gates.length+' 道光门　·　5 人';
     body+='<p class="cupSub">'+(r?'第 '+r.place+' 名　·　'+r.me.next+' / '+gates.length+' 门　·　'+time(r.time):meta)+(best?'　·　个人最佳 '+time(best):'')+'</p>';
     if(!r&&entry.ring)body+='<p class="cupSub">四分之一圈 · 高架正常通车，注意避让。</p>';
     body+='<div class="cupHint">驾驶'+(!vehicle||vehicle.rig?'赛事跑车':carNames[vehicle.style])+'沿发光箭头前进，依次穿过亮起的光门。漏门需折返补过。<br>'+
       (touchUI?'左右滑动方向盘，按住刹车可倒车，点复位回到上道门。':'W / ↑ 全油门　 A / D 转向　 S 刹车或倒车　 空格手刹　 R 复位　 U 菜单')+'</div>'
   }
   const actions=(r&&!done?button('continue','继续比赛','cupGo'):'')+button('start',!r?'开始比赛':done?'再跑一次':'重新起跑',!r||done?'cupGo':'')+button('leave',r?'返回街区':'取消');
   openSheet('cup','<div class="window cupPage"><div class="cupKicker">'+(entry.mountain?'MOUNTAIN PASS':'CITY SPRINT')+'　 /　'+(done?'FINISH':'CHECKPOINT')+'</div><h2>'+header+'</h2>'+body+'<div class="cupButtons">'+actions+'</div></div>')
 }
 function select(k){
   if(!entry)return;
   if(k==='start')return start(entry);
   if(entry.ring&&!race&&RingSprint.pick(k))return menu(RingSprint.pick(k));
   if(k==='leave'&&race?.course)GrandPrix.quit(false);
   entry=null;resumeGame()
 }
 $('sheet').addEventListener('click',e=>{
   const b=e.target.closest('[data-stage]');
   if(b&&entry&&gate==='cup'){bootSound();sfx('click');select(b.dataset.stage)}
 });
 function key(e,k){
   if(Regatta.key(e,k))return true;
   if(entry&&gate==='cup'){
     if(k==='Tab'||k==='Enter'&&e.target?.tagName==='BUTTON')return true;
     e.preventDefault();if(e.repeat)return true;
     const resume=race?.course&&!race.finished;
     if(entry.ring&&!race){
       if(k==='ArrowLeft'||k==='KeyA')select('ringsw');
       if(k==='ArrowRight'||k==='KeyD')select('ringse')
     }
     if(['Escape','KeyU','KeyP'].includes(k))select(resume?'continue':'leave');
     if(k==='Enter'||k==='NumpadEnter')select(resume?'continue':'start');
     return true
   }
   if(!gate&&k==='KeyE'){
     const q=near();
     if(q){e.preventDefault();if(!e.repeat){bootSound();menu(q)}return true}
   }
   return false
 }
 function resetCar(p,q,s,lane){
   const c=p.car,point=offset(q.at(s),lane);
   Object.assign(c,point,{sp:0,vx:0,vy:0,vz:0,turn:0,steer:0,slip:0,roll:0,pitch:0,
     spin:0,grounded:true,brake:0,brakePitch:0,heave:0,springV:0,wobble:0,door:0,soak:0,
     spinSteer:0,steerOut:0,roadAngle:0,tailHold:0,sliding:0,drift:0,ptrail:null,
     reverseHold:0,pullout:null,bot:false,locked:0,light:.3,lastTaken:sim});
   c.susp.fill(0);c.y=contactY(c.x,c.z,c.y);Tyres.reset(c);
   // Align both axles to the hill before the first simulation step.
   carBottom(c,0,true);c.pitch=c.roadSight=c.roadAngle;c.roll=Math.asin(c.crossFall);
   c.heave=c.springV=0;c.susp.fill(0);carBottom(c,0,true);p.s=p.progress=s;p.speed=p.sectorTime=0;p.offRoute=false;
   p.bestPosition=s;p.noProgress=0;p.lane=lane||(!p.me?1.35:0);
   p.scan=p.change=p.overtake=0;p.room=null;p.ringLane=null;p.ringCap=Infinity
 }
 function sync(c){
   Object.assign(player,{x:c.x,y:c.y+.07,z:c.z,a:c.a,speed:c.sp})
 }
 function start(q){
   if(race?.course)GrandPrix.quit(false);
   entry=null;
   // A pedestrian at either mountain start can enter directly. Borrow
   // the car parked at this start, without pulling one out of Global Centre.
   let car=vehicle;
   if((!car||car.rig)&&(q.mountain||q.ring)){
     if(car)handBackRace();
     car=cars.find(c=>c.stageCar===(q.stageId||q.id)&&!c.dead&&!c.driver&&!c.passenger&&!c.bot&&blip(c,q.signup||q.origin)<34);
     if(!car){
       car=addCar(q.origin.x,q.origin.z,q.origin.a,0x1ccede,2,false,false);
       car.stageCar=q.stageId||q.id
     }
   }else if(car?.rig)car=GrandPrix.getCar(2);
   if(!car||car.dead){resumeGame();return}
   const r=race={cup:true,course:q,row:{name:q.name},car,riders:[],time:0,countdown:3,
     lap:1,place:3,best:0,finished:false,started:false};
   GrandPrix.perspective(car);
   let j=0;
   for(let i=0;i<5;i++){
     const me=i===2,[name,id,color,pace]=me?['你',car.style,car.color,1]:drivers[j++];
     const c=me?car:addCar(q.origin.x,q.origin.z,q.origin.a,color,id,false,false);
     c.cupBot=!me;
     const p={name,car:c,me,bib:i+1,pace,finish:null,next:0,penalty:0};
     if(me)r.me=p;
     r.riders.push(p);
     // Give the last row extra braking distance. A driver still
     // reversing off the line should not be rammed by the rolling start.
     const gap=max(i>=4?14.4:7.1,(car.def.d+5.6)*.5+1.5);
     resetCar(p,q,18+(1-floor(i/2))*gap-(i%2)*1.27,i%2?1.65:-1.65)
   }
   RaceProtection.start(r);
   pin=-1;raceResult=null;slow=false;shaking=kick=0;lookFree=0;driveCam=car.a;mutedUI=false;
   $('slow').classList.remove('active');
   Object.assign(player,{p:-.209,swim:false,fly:false,ground:true,vx:0,vy:0,vz:0});sync(car);
   guard.safe=2;guard.hurt=guard.flash=0;
   cancelInput();resumeGame();sfx('chime',.66);viewCamera(.12);syncUI();GrandPrix.hud()
 }
 // Mountain rivals rejoin on the last legal sector. Check the entire
 // diagonal of a turning car, including the instant its penalty expires.
 function clearRejoin(c,pt){
   return !cars.some(b=>b!==c&&!b.dead&&!b.cupDone&&!b.cupWaiting&&abs(b.y-pt.y)<2&&
     blip(b,pt)<(hypot(c.def.w,c.def.d)+hypot(b.def.w,b.def.d))*.5+.35)
 }
 function restore(p,r){
   const q=r.course,base=p.next?q.gates[p.next-1].s:18;
   const rival=(q.mountain||q.ring)&&!p.me;
   let lane=0,station=base,open=false;
   find:for(const shift of [0,-6,-12,5])for(const d of [0,2.5,-2.5]){
     const s=clamp(base+shift,0,q.gates[p.next].s-5);
     const pt=offset(q.at(s),d);
     if(obAt(pt.x,pt.y+.06,pt.z,p.car.def.w*.47,p.car.def.h,.52))continue;
     if(rival){
       if(!clearRejoin(p.car,pt))continue
     }else if(cars.some(c=>c!==p.car&&!c.dead&&!c.cupDone&&!c.cupWaiting&&abs(c.y-pt.y)<2&&blip(c,pt)<(c.def.d+p.car.def.d)*.5+.38))continue;
     lane=d;station=s;open=true;break find
   }
   if(rival){
     // RaceContacts skips a penalised car. Keep its body out of sight and
     // out of the lane planner until it can safely resume moving.
     p.car.cupWaiting=true;
     if(!open){p.awaitSlot=true;p.penalty=.22;return}
     p.awaitSlot=false;
     p.attempts=p.retryGate===p.next?p.attempts+1:1;
     p.retryGate=p.next
   }
   resetCar(p,q,station,lane);
   if(p.me){
     sync(p.car);driveCam=p.car.a;lookFree=0;rush=shaking=0;player.p=-.214;sfx('place')
   }else p.penalty=1.2
 }
 function recover(){
   if(race?.online)return ActivityNet.recover();
   if(race?.course&&!race.finished&&race.started)restore(race.me,race)
 }
 function waitRestart(p,r,t){
   p.penalty-=t;
   if(p.penalty>0||!(r.course.mountain||r.course.ring)||p.me)return;
   if(p.awaitSlot)restore(p,r);
   else if(!clearRejoin(p.car,p.car))p.penalty=.18;
   else p.car.cupWaiting=false
 }
 // A swept, oriented rectangle tests the centre of the actual vehicle. It
 // cannot be cleared backwards, from another deck or out of sequence.
 function measure(r,p,old,t){
   const q=r.course,c=p.car,g=q.gates[p.next];
   const cs=cos(g.a),sn=sin(g.a);
   const a=(old.x-g.x)*sn-(old.z-g.z)*cs,b=(c.x-g.x)*sn-(c.z-g.z)*cs;
   const dc=blip(c,old);
   p.speed=vehicleSpeed(c);
   if((q.mountain||q.ring)&&!p.me)p.sectorTime+=t;
   if(a<=0&&b>0&&dc<1+t*(p.speed+12)){
      const f=-a/(b-a),x=mix(old.x,c.x,f)-g.x,z=mix(old.z,c.z,f)-g.z;
      if(abs(x*cs+z*sn)<q.width&&abs(mix(old.y,c.y,f)-g.y)<2.35){
         p.next++;
         p.sectorTime=0;
         if(p.me){
           r.flash=.57;
           sfx('chime',.52);
           ring(V(g.x,g.y+.3,g.z),q.width,0x59ffe1,.46)
         }
         if(p.next===q.gates.length){
            p.finish=r.time-t*(1-f);
            p.s=p.progress=q.length;
            if(!p.me){c.cupDone=true;c.sp=0}
            return
         }
      }
   }
   const last=p.next?q.gates[p.next-1].s:0,next=q.gates[p.next].s;
   const lo=max(0,floor((last-22)/q.ds)),hi=min(q.line.length-1,ceil((next+12)/q.ds));
   let best=Infinity,k=lo;
   for(let i=lo;i<=hi;i++){
     const v=q.line[i],d=(c.x-v.x)**2+(c.z-v.z)**2+1.55*(c.y-v.y)**2;
     if(d<best){best=d;k=i}
   }
   const v=q.line[k],s=clamp(v.s+(c.x-v.x)*sin(v.a)-(c.z-v.z)*cos(v.a),0,q.length);
   p.s=s;
   p.offRoute=best>(q.width+4)**2||s>next+2||s<last-11;
   // Rank by completed gates, then progress *within* the valid sector.
   p.progress=clamp(s,last,next-.01);
   if(p.progress>p.bestPosition+.43){p.bestPosition=p.progress;p.noProgress=0}
   else p.noProgress+=t
 }
 function needsRecovery(q,p){
   // A car scraping a rail can gain a few centimetres every second, yet
   // never clear the gate. Mountain gates are spaced at most ~75 m apart.
   // Allow 14 s of actual driving for one attempt, excluding rejoin waits.
   return !p.me&&p.finish==null&&(p.noProgress>3.8||(q.mountain||!!q.ring)&&p.sectorTime>14)
 }
 function pilot(r,p){
   const q=r.course,c=p.car,s=p.s,v=abs(c.sp);
   const look=3.8+v*.43,aim=q.at(s+look);
   const passing=r.time<(p.overtake||0);
   // Repeating the same corner at the same speed can trap a motorbike in
   // an endless reset. On a repeated miss, use a slower, straighter line
   // until the normal swept crossing accepts this gate. Keep room to pass.
   const retry=(q.mountain||q.ring)&&p.next===p.retryGate&&p.attempts>=2;
   const offsetLane=passing?3.08:retry&&!(p.front<18)? .44:1.62;
   if(q.ring)RingSprint.pass(r,p,cars);
   const lane=(q.ring?p.ringLane:q.mountain?Math.sign(p.lane)*offsetLane:p.room??p.lane)*(1-.58*clamp(abs(aim.bend)));
   const x=aim.x+cos(aim.a)*lane,z=aim.z+sin(aim.a)*lane;
   const err=ang(c.a,atan2(x-c.x,c.z-z));
   const rate=clamp(2.082-.031*v,.91,2.096)*c.def.steer;
   const steer=clamp(2*max(6,v)*sin(err)/(max(2,hypot(x-c.x,z-c.z))*rate),-1,1);
   let target=min(q.at(s+4).cap,q.ring?39:q.mountain?30:31)*p.pace;
   if(q.ring)target=min(target,p.ringCap);
   // Allow time to bank before a turn, then hold the line through it.
   // On a straight, 39 * .731 still clears the rider's 28.5 m/s target.
   if(q.mountain&&c.def.motorbike)target=min(target,q.at(s+5).cap*.731,q.at(s+14).cap*.8);
   // On wet asphalt, braking and banking compete for the same grip. Ease
   // toward a rain target using both the near and following road stations.
   // Leave dry pacing, the player's controls and online scoring untouched.
   if(q.mountain){
     const wet=clamp(rainPower()||0);
     if(wet>0){
       const grip=c.def.motorbike?.64:.78;
       const rain=min(target,q.at(s+5).cap*grip,q.at(s+12).cap*(grip+.07));
       target=mix(target,rain,sqrt(wet))
     }
   }
   if(retry)target=min(target*.74,p.attempts>2?11:15);
   // Drivers slow for cars ahead and move to the other side if space opens.
   if(!q.ring&&(!p.scan||p.scan<=r.time)){
     let front=Infinity,other=false,centre=false,left=-2.65,right=1.55;
     const co=cos(c.a),si=sin(c.a),side=p.lane>0?-1:1;
     for(const b of cars){
       if(b===c||b.cupDone||b.cupWaiting||b.dead||abs(b.y-c.y)>2.6||abs(b.x-c.x)>25||abs(b.z-c.z)>25)continue;
       const dx=b.x-c.x,dz=b.z-c.z,along=dx*si-dz*co,cross=dx*co+dz*si;
       if(along< -6||along>24)continue;
       // The street trial shares its road with parked cars and buses. Use
       // their full projected body width, including the two bus ends.
       if(!q.mountain&&!b.cupBot&&b!==vehicle){
          const here=q.at(s+along),angle=here.a;
          const d=(b.x-here.x)*cos(angle)+(b.z-here.z)*sin(angle);
          const wide=.5*(c.def.w+b.def.w*abs(cos(b.a-angle))+b.def.d*abs(sin(b.a-angle)))+.61;
          if(abs(d)>.98&&abs(d)<wide+2.08){
             if(d>=0)right=min(right,d-wide);
             else left=max(left,d+wide);
             continue
          }
       }
       const w=(b.def.w+c.def.w)*.5+.35;
       if(along>0&&abs(cross)<w&&along<front){
         front=along;
         centre=p.lane*cross<0&&abs(cross)>.78
       }
       if(along<12&&abs(cross-side*3.2)<w)other=true
     }
     // A car straddling the middle blocks both normal lanes. Pass on the
     // outside instead of repeatedly swapping sides behind the same bumper.
     if(front<18&&centre&&(q.mountain||p.lane<0)&&abs(aim.bend)<.23){
        p.overtake=r.time+(q.mountain?2.7:1.08)
     }else if(!passing&&front<18&&!other&&abs(aim.bend)<.28&&r.time>(p.change||0)){
        p.lane=side*1.62;p.change=r.time+1.4
     }
     if(!q.mountain){
       const desired=Math.sign(p.lane)*(p.lane<0&&passing?2.63:1.35);
       p.room=left>right?0:clamp(desired,left,right)
     }
     p.scan=r.time+.1;p.front=front
   }
   if(!q.ring&&p.front<11)target=min(target,max(3,p.front*1.5));
   const feed=(.095*v+7*sin(c.roadAngle))/(c.def.accel*(1-.23*clamp(v/c.def.speed)));
   const gas=clamp(feed+(target-v)*.21,-1,1);
   return {gas,steer}
 }
 function tick(t){
   const r=race;
   now+=t;sim+=t;cool=max(0,cool-t);shaking*=exp(-t*5);
   if(r.countdown>0){
     const n=ceil(r.countdown);r.countdown=max(0,r.countdown-t);
     if(ceil(r.countdown)!==n)sfx(r.countdown?'click':'chime',.74);
     if(r.countdown>0)return;
     r.started=true
   }
   r.time+=t;
   r.flash=max(0,(r.flash||0)-t);
   for(const p of r.riders){
      if(p.finish!=null)continue;
      if(p.penalty>0){waitRestart(p,r,t);continue}
      const c=p.car,old={x:c.x,y:c.y,z:c.z};
      stepRoadCar(c,t,p.me,0,p.me?null:pilot(r,p));
      measure(r,p,old,t);
      if(needsRecovery(r.course,p))restore(p,r)
   }
   r.place=1+r.riders.filter(p=>order(p,r.me)<0).length;
   r.best=max(r.best,r.me.speed);sync(r.car);
   runDebris(t);runEffects(t);
   if(r.me.finish!=null){
      r.time=r.me.finish;r.finished=true;RaceProtection.leave(r,true);
      pb.set(r.course.id,min(pb.get(r.course.id)||Infinity,r.time));
      stats.races++;award(r.place===1?4300:2300-(r.place-2)*300,r.course.name+'第 '+r.place+' 名');
      sfx('chime');menu()
   }
 }
 function nav(r){
   if(r.course?.water)return RegattaArt.nav(r);
   const q=r.course,p=r.me,g=q.gates[p.next];
   if(!g)return {cue:'冲线',distance:0};
   const c=p.car,d=round(blip(g,c));
   if(p.offRoute||abs(ang(c.a,q.at(p.s).a))>2.15){
      const err=ang(c.a,atan2(g.x-c.x,c.z-g.z));
      return {cue:(abs(err)>2.5?'↶ 掉头':err<-.2?'↰ 往左':err>.2?'↱ 往右':'↑ 直行')+'补门',distance:d,warning:true}
   }
   const turn=q.turns.find(v=>v.s>p.s-3&&v.s-p.s<max(62,p.speed*3.6));
   if(turn)return {cue:(turn.bend<0?'↰ 左':'↱ 右')+(abs(turn.bend)>1?'急转':'转'),distance:max(0,round(turn.s-p.s)),warning:true};
   // A sweeping mountain bend can be obvious at road speed even though
   // its local radius did not warrant a dedicated apex gate.
   const here=q.at(p.s).a;
   for(let i=10;i<max(45,p.speed*2.7)&&p.s+i<q.length;i+=6){
     const bend=ang(here,q.at(p.s+i).a);
     if(abs(bend)>.24)return {cue:bend<0?'↰ 左弯':'↱ 右弯',distance:i,warning:true}
   }
   return {cue:p.next===q.gates.length-1?'⚑ 冲线':'↑ 直行',distance:d}
 }
 function portal(p,width,on,finish=false,start=false){
    const co=cos(p.a),si=sin(p.a),color=finish?0xff8a32:start?0x6ef3ff:on?0xffc22b:0x237071;
    const height=5.35+(on?.16*sin(sim*3.6):0);
    const bar=(x,y,w,h,d,c,lean=0)=>drops.add(trs(m1,p.x+co*x,p.y+y,p.z+si*x,w,h,d,-p.a,0,lean),c,7);
    bar(0,.08,width*2,.07,on?.31:.065,color);
    for(const side of [-1,1]){
      bar(width*side,height/2,on?.22:.08,height,.2,color);
      if(!on)continue;
      for(let i=0;i<5;i++)bar(width*side,1+i*.86,.46,.47,.32,i%2===0?0xfff9e4:color,side*-.39);
      for(const h of [-1,1])bar((width-.71)*side,height-.37+h*.28,1,.27,.34,color,h*side*.69)
    }
    if(start||finish){
      for(let i=-9;i<9;i++)for(let j=0;j<2;j++)
        bar((i+.5)*width/9,height+.37+j*.5,width/9+.01,.5,.14,(i+j)&1?0xffffff:0x162035)
    }else if(on)bar(0,height,width*2,.13,.16,color)
 }
 function draw(){
   if(!guard||director||viewer||guard.ended)return;
   if(!race||race.course?.water)Regatta.draw(race);
   if(race?.course?.water)return;
   const car=vehicle||player;
   if(!race){
     for(const q of courses){
       if(q.ring&&q.id!==q.stageId)continue;
       const point=q.signup||q.origin,d=blip(car,point);
       if(d>118||abs(point.y-car.y)>(q.ring?6:22))continue;
       const p=q.signup||q.at(34);
       portal(p,q.ring?4.75:q.width,true,false,true);
       if(d<65&&q.starter&&!q.starter.down){
         const m=q.starter;
         if(typeof InteractFX!=='undefined')InteractFX.spot(m.x,m.y,m.z,p.a,1.24,d<(q.signup?.r||31),1)
       }
       for(let i=0;i<3;i++)rallyArrow(p.x+sin(p.a)*(i-3)*3,p.y+.1,p.z-cos(p.a)*(i-3)*3,p.a,1.12,i===floor(sim*4)%3?0xffffff:0x37ddcb)
     }
     return
   }
   const q=race.course;
   if(!q||race.finished)return;
   const me=race.me,n=me.next;
   if(me.s<35)portal(q.at(34),q.width,true,false,true);
   for(let i=n;i<min(n+2,q.gates.length);i++){
     const p=q.gates[i];
     if(blip(p,car)<175)portal(p,q.width,n===i,n===i&&i===q.gates.length-1)
   }
   for(let i=ceil((me.s+4)/7);i*7<min(q.length,q.gates[n].s+9,me.s+110);i++){
     const v=q.at(i*7);
     rallyArrow(v.x,v.y+.145,v.z,v.a,1.11,i%4===floor(sim*6)%4?0xfff7cb:abs(v.bend)>.28?0xffb62b:0x48ffe1)
   }
 }
 return {index,park,near,menu,key,tick,recover,draw,nav,courses,resetCar,ringPin,
   ringChoice(id,button){return RingSprint.switcher(id,button)},clear(){entry=null}}
})();
/* @include gameplay/regatta-art.js */
/* @include gameplay/regatta.js */
