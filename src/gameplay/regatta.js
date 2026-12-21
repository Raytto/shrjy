// River sprints use the normal speedboat, wheel, keyboard and gamepad.
// The timing chart and bot pace are identical on the room and the client.
const Regatta=(()=>{
 const tracks=[];
 let rules,pace,entry=null;
 const en=()=>window.parkLanguage.en;
 const say=(cn,us)=>en()?us:cn;
 function landing(q){
   const next=tracks[tracks.indexOf(q)+1];
   return next?say('在终点上岸，前方可报名下一段 · '+next.name,'Disembark by the next registration kiosk.'):
     say('本段已完赛，确认后在终点上岸。','Confirm to disembark at the finish.')
 }
 const point=([x,y,z,a,s,w])=>({x,y,z,a,s,w});
 const get=id=>tracks.find(q=>q.id===id);
 function park(){
   entry=null;
   if(typeof regattaTracks!=='function')return;
   if(!rules){
     rules=regattaRules();pace=racePace();
     for(const q of regattaTracks()){
       const [x,y,z,r]=q.zones[0],a=q.booth??atan2(q.grid[0][0]-x,z-q.grid[0][2]);
       q.origin={x,y,z,a,r};q.width=q.w;q.gates=q.stations.map(point);
       q.at=s=>{
         const i=clamp(round(s/q.length*(q.line.length-1)),0,q.line.length-1);
         const [x,y,z,a]=q.line[i];
         return {x,y,z,a,s:i*q.length/(q.line.length-1),w:q.w}
       };
       q.limit=pace.raceLimits(q)[0];tracks.push(q)
     }
   }
   for(const [i,q] of tracks.entries()){
     if(districts[q.pin]?.regatta===q.id)continue;
     const {x,y,z,a}=q.origin;
     q.pin=districts.length;
     districts.push({id:q.pin,activity:true,regatta:q.id,venue:q.id,name:q.name,short:'锦江快艇 '+(i+1),
       x,z,a:x-sin(a)*2.2,b:z+cos(a)*2.2,u:invU(x),v:invV(z),h:1.42,side:1,local:true,yaw:a,pitch:-.08,
       shot:[x-sin(a)*12,z+cos(a)*12,6,x,z,y+1,49],
       hint:q.caption+' · 下车后到岸边报名，顺序穿过水门，发船时扣 ¥'+rules.fee})
   }
 }
 function near(){
   if(!player||vehicle||!guard||guard.ended||guard.awaitStart||race||player.swim||player.fly||player.stool||
      typeof Online!=='undefined'&&(Online.arena||!Online.active&&!Online.solo))return;
   return tracks.find(q=>abs(player.y-q.origin.y)<1.4&&blip(player,q.origin)<q.origin.r)
 }
 const button=(id,label,main=false)=>'<button type="button" data-wakecup="'+id+'" class="'+(main?'cupGo uiAction':'')+'">'+label+'</button>';
 function menu(q){
   const r=race?.course?.water?race:null;
   if(!r&&(!q||q!==near()))return;
   if(!r)GameTips.reset();
   entry=q||r.course;
   const {fee,entry:cost,rental,prizes}=rules,done=r?.finished,wallet=Online.solo?.cash||0;
   const title=!done?entry.name:r.me.finish==null?say('超时未完赛','Time up'):say('完赛 · 第 '+r.place+' 名','Finished · #'+r.place);
   const clock=CupView.resultTime;
   let body='<div class="cupSub">'+entry.caption+'　·　'+round(entry.length)+' m　·　'+entry.gates.length+say(' 门',' gates')+'</div>';
   if(r){
     const list=[...r.riders].sort((a,b)=>a.rank-b.rank);
     body+='<div class="cupTime">'+clock(r.time)+' <small>'+say('已过 ','Passed ')+r.me.marker+'/'+entry.gates.length+
       (done?say('　奖金 ','　Prize ')+'¥'+r.me.gain:'')+'</small></div><div class="cupRows">'+list.map(p=>
       '<div class="'+(p.me?'mine':'')+'"><b>0'+p.rank+'</b><strong>'+(p.me?say('你','You'):p.name)+'</strong><span>'+p.marker+'/'+r.stations+'</span><em>'+
       (p.finish!=null?clock(p.finish):round(p.progress)+' m')+'</em></div>').join('')+'</div>'+
       '<p class="cupHint">'+(done&&r.me.finish!=null?landing(entry):say('退赛不返还报名费和租艇费。','Fees are not refundable after launch.'))+'</p>'
   }else{
     body+='<div class="cupSub">'+say('报名 ','Entry ')+'¥'+cost+say('　租艇 ','　Boat ')+'¥'+rental+say('　合计 ','　Total ')+'¥'+fee+say('　余额 ','　Balance ')+'¥'+wallet+'</div>'+
       '<div class="cupSub">'+say('前三名奖金 ','Podium prizes ')+prizes.map(n=>'¥'+n).join(' / ')+'　·　'+say('限时 ','Time limit ')+clock(entry.limit/1000)+'</div>'+
       '<div class="cupHint">'+say('与 4 名电脑对手同场。正向穿过亮起的两杆，漏门须折返重过，终点旗门也要穿过。','Race 4 rivals. Cross each lit gate forward, including the finish. Turn back for missed gates.')+
       '<br>'+(touchUI?say('转盘转向，按住刹车可倒航，复位回上道门。','Steer with the wheel. Hold brake to reverse. Reset returns to the last gate.'):
       padActive?say('左摇杆转向，扳机前进或倒航。','Steer with the left stick and use the triggers to move.'):'W / S　'+say('前进或倒航','Forward / reverse')+'　A / D　'+say('转向','Steer')+'　R　'+say('复位','Reset'))+
       '<br>'+say('出发扣费，退赛不退。','Charged at launch. No refund on withdrawal.')+(wallet<fee?say(' 还差 ',' Short by ')+'¥'+(fee-wallet):'')+'</div>'
   }
   const actions=(!r&&wallet>=fee?button('start',say('报名并出发 ','Enter race ')+'¥'+fee,true):r&&!done?button('resume',say('继续比赛','Resume'),true):'')+
     button('leave',!r?say('取消','Cancel'):done?say('确定','Confirm'):say('确认退赛','Withdraw'),done);
   openSheet('cup','<div class="window cupPage" translate="no"><div class="cupKicker">JINJIANG　 /　 SPEEDBOAT</div><h2>'+title+'</h2>'+body+
     '<div class="cupButtons">'+actions+'</div></div>');
   for(const el of $('sheet').querySelectorAll('[data-wakecup]'))el.onclick=()=>choose(el.dataset.wakecup)
 }
 function choose(k){
   if(!entry||gate!=='cup'||Online.active)return;
   const q=entry;entry=null;
   if(k==='start'&&!race&&near()===q){
     if(Online.spendSolo(rules.fee,'锦江快艇报名费及租艇费'))return start(q);
     toast('报名余额不足')
   }
   if(k==='leave'&&race?.course?.water)GrandPrix.quit(false);
   resumeGame()
 }
 function key(e,k){
   if(!entry||gate!=='cup'||Online.active)return false;
   if(k==='Tab'||(k==='Enter'||k==='Space')&&e.target?.closest?.('[data-wakecup]'))return true;
   e.preventDefault();
   if(e.repeat)return true;
   const active=race&&!race.finished;
   if(['Escape','KeyU','KeyP'].includes(k))choose(active?'resume':'leave');
   if(k==='Enter'||k==='NumpadEnter')choose(active?'resume':race?'leave':'start');
   return true
 }
 function stage(r,p,grid){
   const c=p.car,[x,y,z,a,s]=grid;
   Object.assign(c,{x,y,z,a,sp:0,vx:0,vy:0,vz:0,steer:0,turn:0,brake:0,pitch:0,roll:0});
   p.s=p.progress=s;p.speed=0;p.offRoute=false;p.awaitingGate=-1;p.awaitingUntil=0;
   if(p.me){
     RigRide.mount(c);driveCam=a;lookFree=0;rush=shaking=0;player.p=-.19;
     GrandPrix.syncHero(r)
   }
 }
 function standings(r){
   const order=[...r.riders].sort((a,b)=>(a.finish??Infinity)-(b.finish??Infinity)||b.s-a.s||a.bib-b.bib);
   order.forEach((p,i)=>p.rank=i+1);r.place=r.me.rank
 }
 function start(q){
   // The common pilot reads the first and last four hexadecimal digits.
   // A short ID with a hyphen would be parsed as a negative pace seed.
   const id=((guard.roll+floor(sim*37))>>>0).toString(16).padStart(8,'0');
   const room={id,laps:1,members:[{style:0,name:'你'}]};
   const lineup=[...room.members,...pace.rivals(q,room)];
   const r=race={cup:true,course:q,row:{name:q.name},stations:q.gates.length,laps:1,lap:1,
     home:[player.x,player.y,player.z,player.a],riders:[],time:0,started:false,countdown:3,best:0,
     place:1,finished:false,flash:0,left:q.limit,limit:q.limit};
   for(const [i,u] of lineup.entries()){
     const [x,,z,a]=q.grid[i],c=JinjiangBoats.raceBoat(x,z,a,i);
     const p={car:c,bib:i+1,name:u.name,me:!i,ai:!!i,pilot:i?pace.pilot(q,room,i):null,
       rank:i+1,marker:0,next:0,finish:null,gain:0};
     if(!i){r.car=c;r.me=p;GrandPrix.perspective(c)}
     r.riders.push(p);stage(r,p,q.grid[i])
   }
   standings(r);
   nearCar=null;pin=-1;raceResult=null;slow=false;mutedUI=false;
   $('slow').classList.remove('active');
   Object.assign(player,{swim:false,fly:false,ground:true,depth:null,vx:0,vy:0,vz:0});
   guard.safe=2;guard.hurt=guard.flash=0;
   cancelInput();resumeGame();sfx('chime',.66);viewCamera(.12);syncUI();GrandPrix.hud()
 }
 function recover(r){
   if(!r.started||r.finished)return;
   const i=r.me.marker;
   stage(r,r.me,i?r.course.stations[i-1]:r.course.grid[0]);
   r.flash=0;sfx('place');viewCamera(.12)
 }
 function drive(r,t){
   const q=r.course,c=r.car,p=r.me,old={x:c.x,y:c.y,z:c.z};
   RigRide.update(c,t);
   const v={x:c.x,y:c.y,z:c.z,a:c.a,speed:c.sp};
   if(!rules.segment(q,old,v,p.marker)){
     Object.assign(c,old);c.sp=0;
     p.offRoute=true
   }else{
     const g=q.stations[p.marker];
     const through=rules.cross(old,v,g);
     if(r.online&&through){
       // Only HUD feedback is predicted. The field message advances the
       // actual target and the room remains the sole source of prizes.
       p.awaitingGate=p.marker;p.awaitingUntil=sim+.35
     }else if(through){
       p.next=++p.marker;r.flash=.55;sfx('chime',.48);
       if(p.next===q.gates.length)p.finish=r.time
     }
     const waiting=p.awaitingGate===p.marker&&sim<p.awaitingUntil;
     p.offRoute=p.marker<q.gates.length&&rules.ahead(c,q.stations[p.marker])>(waiting?7:.05)
   }
   p.speed=abs(c.sp);r.best=max(r.best,p.speed);
   if(!r.online)p.s=p.progress=pace.progress(q,q.grid[0],c,p.marker,1);
   GrandPrix.syncHero(r);runDebris(t);runEffects(t)
 }
 function tick(r,t){
   now+=t;sim+=t;cool=max(0,cool-t);shaking*=exp(-t*5);
   if(!r.started){
     const prev=ceil(r.countdown);r.countdown=max(0,r.countdown-t);
     if(ceil(r.countdown)!==prev)sfx(r.countdown?'click':'chime',.86);
     if(r.countdown)return;
     r.started=true
   }
   r.time=min(r.limit/1000,r.time+t);r.left=max(0,r.limit-r.time*1000);r.flash=max(0,r.flash-t);
   drive(r,t);
   for(const p of r.riders){
     if(p.me||p.finish!=null)continue;
     const {v:b,next}=rules.opponent(r.course,p.pilot,r.time*1000);
     Object.assign(p.car,b,{sp:b.speed});p.s=p.progress=b.s;p.speed=abs(b.speed);
     p.next=p.marker=next;
     if(r.time*1000>=p.pilot.finish&&next===r.stations)p.finish=p.pilot.finish/1000;
   }
   standings(r);
   if(r.me.finish==null&&r.left>0)return;
   r.finished=true;
   if(r.me.finish!=null){
     const gain=pace.prize(rules.prizes,r.place);
     if(gain&&Online.spendSolo(-gain,r.course.name+' · 第 '+r.place+' 名'))r.me.gain=gain;
     stats.races++;sfx('chime')
   }
   menu()
 }
 function leave(r){
   entry=null;
   if(vehicle===r.car)vehicle=null;
   if(r.online)return;
   const [x,y,z,a]=r.me.finish!=null?r.course.exit:r.home;
   Object.assign(player,{x,y,z,a,swim:false,ground:true,fly:false,speed:0,vx:0,vy:0,vz:0});
   nearCar=null;driveCam=a;lookFree=0
 }
 function draw(r){
   RegattaArt.draw(tracks,r);
   if(!r?.course?.water)return;
   for(const p of r.riders)if(!p.me&&!p.out&&blip(p.car,r.car)<155)JinjiangShapes.draw(p.car)
 }
 return {courses:tracks,get,near,park,draw,menu,key,stage,standings,drive,tick,recover,leave,landing}
})();
