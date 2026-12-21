 const mesh=typeof window==='undefined'?null:window.parkOnline?.mesh;
 let movement=0,peerDisplay=0,cityLink=false,nodeHits=false;
 let phoneOpen=false,readMode=false,delay=108,connectingAt=0,priorWarp=null,checkLanding=false;
 const netNow=()=>performance.now()+offset;
 const angle=(u,v)=>Math.atan2(Math.sin(v-u),Math.cos(v-u));
 function stamp(at,time){
   const drift=at-time;
   if(!offsetReady||abs(drift-offset)>5000){offset=drift;offsetReady=true}
   else offset+=(drift-offset)*(drift>offset?.38:.013);
 }
 function setPeer(v){
   if(v.id===me.id)return;
   const prev=peers.get(v.id);
   if(prev&&prev.slot===v.slot){
     // Preserve the target and its interpolation history across quick reconnects.
     Object.assign(prev,{hits:v.hits,hp:v.hp,ride:v.ride,activity:v.activity,quick:0,look:v.look,lookRev:v.lookRev,outfit:v.outfit??prev.outfit});return
   }
   if(prev)remove(prev.id);
   const label=document.createElement('span');
   if(inArena){
     label.translate=false;
     if(!v.bot)label.innerHTML=Arena.badge(v)+avatar(v.avatar)+esc(v.name);
     else label.textContent=v.name;
     label.style.setProperty('--badge',hexColor(colors[v.avatar]))
   }else streetNames.prepare(label,v.name);
   label.hidden=true;$('onNames').append(label);
   const p={...v,label,step:0,speed:0,frames:[],at:0};
   peers.set(p.id,p);bySlot.set(p.slot,p)
 }
 function remove(id){
   const p=peers.get(id);if(!p)return;
   streetChat.drop(id);p.label.remove();bySlot.delete(p.slot);peers.delete(id);if(tracking===id)tracking=''
 }
 const railSeat=v=>v>=8304&&v<8322;
 function peerData(slot,d){
   if(!me||!connected||document.hidden)return;
   if(nodeHits&&d[0]===6)return CampusCS.peer?.(slot,d);
   if(d[0]===0)return ZoneNet.fast(slot,d[1],d[2]);
   if(d[0]===2)return FieldNet.fast(slot,d[1],d[2]);
   if(d[0]===3)return RubbleNet.peer(slot,d);
   if(cityLink&&d[0]===4)return ActivityNet.racePeer?.(slot,d);
   if(nodeHits&&d[0]===5)return contacts.review(slot,d);
   if(d[0]!==1||d.length<10||d.length>12)return;
   const [,n,x,y,z,a,warp,pose,ride,speed,roll=0,wheelRate=0]=d,p=bySlot.get(slot);
   if(!p||!p.hp||p.activity||!Number.isSafeInteger(n)||n<1||n<=(p.lastN||0)||
     p.warp!==warp||!Number.isInteger(pose)||pose<0||pose>8192&&(inArena||!JinjiangBoats.peerKind(pose)&&
       !(railSeat(pose)&&!ride&&y>=0&&y<11&&abs(x+1848)<23&&abs(z+12795)<17)&&
       !((pose===8256||pose===8272)&&!ride&&y>=-.2&&y<=4))||
     ![x,y,z,a,speed,roll].every(Number.isFinite)||abs(roll)>3.15||abs(y)>6000||abs(a)>10000||abs(speed)>192||
     !Number.isInteger(wheelRate)||abs(wheelRate)>320||wheelRate&&(!ride||abs(roll)<1.26)||
     (p.ride?.id||0)!==ride||p.ride?.seat>0)return;
   const t=netNow(),prev=p.frames.at(-1);
   if(!prev||t<=prev.t||hypot(x-prev.x,z-prev.z)>3+min(1.5,(t-prev.t)*.001)*(ride?200:42)||abs(y-prev.y)>23)return;
   if(ride&&!MotorNet.peerMove(p,n,x,y,z,a,speed,roll,wheelRate))return;
   p.lastN=n;p.quick=performance.now();p.pose=pose;p.at=p.quick;
   pushFrame(p,x,y,z,a,t,warp)
 }
 function pushFrame(p,x,y,z,a,t,warp){
   const q=p.frames,prev=q.at(-1),len=prev?hypot(x-prev.x,z-prev.z):0;
   // Only an actual warp (or a discontinuous trip outside a player's
   // vicinity) justifies a cut. For link loss discard the old velocity
   // but keep the on-screen position and catch up from there.
   // The initial roster can predate a trip to another district. Never
   // interpolate kilometres from that spawn to the first motion sample.
   // Keep an unpainted cut when a second keyframe arrives during loading.
   const cut=!prev||warp!==prev.warp||len>(p.ride?300:95);
   if(cut||t-prev.t>620||len>max(9,(t-prev.t)*.22)){
     q.length=0;p.skip=!!p.skip||cut;p.speed=0
   }else if(prev&&t-prev.t<14){
     // Coalesced packets received in one render frame have no meaningful
     // elapsed time. Extrapolating from them causes false reverse motion.
     t=max(prev.t,t);q.pop()
   }
   if(p.ride&&q.length&&prev&&t>prev.t&&t-prev.t<=1200){
     const gain=1000/(t-prev.t);
     p.leadX=clamp((x-prev.x)*gain,-155,155);p.leadZ=clamp((z-prev.z)*gain,-155,155)
   }else p.leadX=p.leadZ=0;
   q.push({x,y,z,a,t,warp});
   while(q.length>10)q.shift()
 }
 function frames(m){
   const time=performance.now();stamp(m.at,time);
   const gap=time-lastFrame;
   if(gap>0&&gap<(cityLink?240:650))delay+=((clamp(98+abs(gap-100)*.66,95,180))-delay)*.095;
   lastFrame=time;
   for(const [slot,x,y,z,a,hp,seat,task,warp,pose=0,n=0] of m.list){
     const ride=Array.isArray(seat)?{id:seat[0],seat:seat[1],style:seat[2]}:seat||null,activity=task||null;
     if(slot===me.slot){Object.assign(me,{hp,ride,activity});continue}
     const p=bySlot.get(slot);if(!p)continue;
     const same=p.warp===warp&&(ride?.id||0)===(p.ride?.id||0)&&!activity;
     if(p.label?.className==='streetName'){
       if(p.warp!==warp){p.struck=-1e4;p.beforeHit=0}
       else if(hp<p.hp)streetNames.impact(p,hp,time)
     }
     Object.assign(p,{hp,ride,activity,warp,at:time,phone:pose===8192});
     // A reliable update may arrive after several newer RTC samples.
     // HP and seat changes above still take effect. Bound direct priority
     // so a rejected/outlying sample can never suppress room authority.
     if(same&&p.quick&&p.lastN>=n&&time-p.quick<(n===p.lastN?300:cityLink?5800:850))continue;
     if(!same)p.quick=0;
     p.lastN=n;p.pose=pose;
     pushFrame(p,x,y,z,a,m.at,warp)
   }
   if(time>=peerDisplay){peerDisplay=time+440;phonePulse()}
 }
 function smooth(dt){
   const target=netNow()-delay;
   for(const p of peers.values()){
     const q=p.frames;if(!q.length)continue;
     while(q.length>2&&q[1].t<target)q.shift();
     const l=q[0],r=q[1]||l,span=max(1,r.t-l.t);
     // Predict for at most 180 ms, easing velocity down to zero if updates stall.
     const age=clamp(target-r.t,0,180),ahead=age*(1-age/360);
     const boating=p.pose>8192&&!inArena&&!p.ride&&!p.activity&&p.hp&&JinjiangBoats.peerKind(p.pose);
     const speedCap=p.ride?172:boating?30:12;
     const travel=hypot(r.x-l.x,r.z-l.z);
     const lead=min(ahead/span,speedCap*ahead*.001/max(.001,travel));
     const k=clamp((target-l.t)/span,0,1)+(span>=22&&span<380&&q.length>1?lead:0);
     const x=l.x+(r.x-l.x)*k,z=l.z+(r.z-l.z)*k,y=l.y+(r.y-l.y)*min(k,1.2),a=l.a+angle(l.a,r.a)*min(1.2,k);
     const v=hypot(p.x-x,p.z-z);
     // After a stalled connection the next frame can be several metres
     // ahead. Catch up progressively; never sprint through the entire city
     // when an explicit teleport or a distant position change arrives.
     const rate=v>2?23:18,limit=p.ride||p.activity?190:boating?34:clamp(11+v*2.6,14,34);
     const factor=p.skip?1:min(1-exp(-dt*rate),limit*dt/max(.001,v));
     const dist=v*factor;
     p.speed=p.skip?0:p.speed+(min(9,dist/max(.004,dt))-p.speed)*min(1,dt*12);
     p.x+=(x-p.x)*factor;p.z+=(z-p.z)*factor;p.y+=(y-p.y)*factor;p.a+=angle(p.a,a)*factor;
     // At full run, PI / Footwork.stride(8.52) is 1.75 radians per metre.
     // Keep interpolated catch-up, swimming and seated poses bounded.
     const running=!p.skip&&!p.ride&&!p.activity&&p.pose<8192&&!(p.pose&4096);
     const cadence=running?clamp(p.speed*1.75,13,14.91):13;
     p.step+=min(dt*cadence,dist*2.94);
     p.flash=max(0,(p.flash||0)-dt);
     if(p.pose===8256||p.playSlide){
       const q=!inArena&&!p.activity&&!p.ride&&p.hp&&ParkSlides.peer(p);
       if(q)q.seat=clamp((p.playSlide?.seat||0)+(p.pose===8256?6.7:-5.1)*dt);
       p.playSlide=q?.seat?q:null
     }
     const pitch=boating||railSeat(p.pose)||p.pose===8256||p.pose===8272?0:p.pose===8192?-.42:p.pose?(((p.pose>>4)&127)-63)/40:0;
     p.p=(p.p||0)+(pitch-(p.p||0))*factor;
     p.skip=false
   }
   if(priorWarp&&(vehicle||me.ride||me.activity))priorWarp=null;
   if(priorWarp){
     const s=min(1-exp(-dt*16),dt*17/max(.001,hypot(priorWarp.x,priorWarp.z)));
     player.x+=priorWarp.x*s;player.z+=priorWarp.z*s;
     priorWarp.x*=1-s;priorWarp.z*=1-s;
     if(hypot(priorWarp.x,priorWarp.z)<.035)priorWarp=null
   }
 }
 function streetLook(p){
   return {id:p.slot+101,...People.profile(p.look,p.avatar),...(p.shirt?{palette:parseInt(p.shirt.slice(1),16)}:{})}
 }
 function drawOthers(){
   const t=performance.now();
   if(!inArena)streetNames.begin(t);
   for(const p of peers.values()){
     const el=p.label,d=hypot(p.x-camera.position.x,p.z-camera.position.z);
     if(p.activity==='bumper'){el.hidden=true;continue}
     if(gate==='tennis'&&Tennis.peer?.(p.id)){el.hidden=true;continue}
     if(inArena&&ArenaFlight.passenger(p.slot)||d>(inArena?165:1200)||ActivityNet.racing(p.id)||t-p.at>5400){el.hidden=true;continue}
     if(d<=165&&!inArena&&p.pose>8192&&JinjiangBoats.peerKind(p.pose)){
       const boat=JinjiangBoats.drawPeer(p,streetLook(p),t);
       if(boat){streetNames.add(p,el,false,boat);continue}
     }
     if(d<=165&&!p.ride&&p.hp){
       if(!inArena&&!p.activity&&railSeat(p.pose)){
         const seat=CDPlaces.coaster?.peer?.(p);
         if(seat){
           personMesh({...p,...streetLook(p),...seat,courtSit:true,streetPeer:true,speed:0,step:0,tilt:0});
           streetNames.add({...p,...seat},el);continue
         }
       }
       const age=t-(p.struck??-1e4),flinch=age<320?sin(PI*clamp(age/320))*exp(-age/220):0;
       const full=d<50&&!p.activity,handset=full&&p.pose===8192;
       const sw=!!(p.pose&4096),swing=!!(p.pose&2048);
       if(swing&&!p.punchHeld){p.jabAt=t;p.punchSide=-(p.punchSide||1)}
       p.punchHeld=swing;
       const strike=max(0,.333-(t-(p.jabAt??-1000))*.001);
       const playSlide=!inArena&&!p.activity?p.playSlide:null;
       const courtSit=!inArena&&!p.activity&&p.pose===8272;
       personMesh({...p,playSlide,courtSit,streetPeer:full,handset,heldGun:full&&!strike&&!sw&&FieldNet.weapon(p.pose),swim:sw,strike,
        ...streetLook(p),...(!inArena&&typeof RiverSport!=='undefined'?RiverSport.peer(p.id):null),tilt:0,a:PI-p.a,flinch,recoil:clamp((p.flash||0)*7),hitFlash:age<96,
        arenaHat:p.hat,arenaItem:p.arenaItem,arenaSwing:sim-(p.arenaSwipe??-100),arenaHelmet:p.arenaHelmet,arenaVest:p.arenaVest,arenaBag:p.arenaBag})
     }
     if(!inArena){streetNames.add(p,el,false,p.ride&&MotorNet.carFor(p.ride.id));continue}
     const s=V(p.x,p.y+(p.ride?2.25:2.06),p.z).project(camera);
     el.hidden=!!p.ride||!p.hp||d>78||s.z<0||s.z>=1||abs(s.x)>.98||abs(s.y)>.97;
     if(!el.hidden)el.style.transform='translate('+round((s.x+1)*innerWidth/2)+'px,'+round((1-s.y)*innerHeight/2)+'px) translate(-50%,-100%)'
   }
   if(!inArena){ActivityNet.labels(streetNames.rider);streetNames.paint();transport.draw(t)}
 }
 // Peers render motion. The room keeps recovery points and handles actions.
 const reportEvery=5000;
 let roomPoint=null,checkpointAt=0,lastRelay=0,trip=0,driverId=null,driving=false,roomSector='',lastSector=0;
 function resetReport(){
   roomPoint=null;checkpointAt=lastRelay=lastSector=0;trip=0;driverId=null;driving=false;roomSector=''
 }
 function actionPoint(type){
   if(!cityLink||!me||!connected||me.ride?.seat>0||!me.hp||me.activity==='race')return;
   // A car can fall on its side without moving. Send its final validated
   // pose before the release, even if no checkpoint exists yet.
   if(type==='motor.exit'&&me.ride?.seat===0&&vehicle?.motorId===me.ride.id){position(true);return}
   if(!roomPoint)return;
   // Fresh coordinates for proximity checks, not a copy with every AI tick,
   // receipt, presence, route lookup, subscription or fragment.
   if(!/^(?:field\.(?:shot|punch|take|cast|table|fresh|buy|scooter|home|rest|job|place|mealAction|streetCrash)|motor\.(?!frame|list|quote)|orbs\.|zone\.ask|saturday\.|beach\.join|racket\.(?:watch|join|wait|solo)|street\.chat|activity\.(?:join|create|start)|campus\.(?:join|enter)|transit\.(?:enter|lift)|rubble\.(?:strike|hit|scare)|life\.)/.test(type))return;
   const o=vehicle||player;
   if(roomPoint.shift!==shift||hypot(o.x-roomPoint.x,o.z-roomPoint.z)>.16||abs(o.y-roomPoint.y)>.22||
       (type==='field.shot'||type==='field.punch')&&abs(o.a-roomPoint.a)>.01)position(true)
 }
 function position(force=false){
   if(vehicle?.bumperRide)return;
   if(!me||!connected||typeof Subway!=='undefined'&&Subway.active())return;
   if(phoneOpen!==(gate==='phone')||readMode!==(!!gate||paused||hudPause))presence();
   if(inArena&&ArenaFlight.airborne||cityLink&&!force&&me.activity==='race'&&race?.node)return;
   const t=performance.now(),interval=document.hidden?950:70;
   if(!force&&t-lastMove<interval)return;
   // Preserve sub-frame time at 30/60/120 Hz, without a catch-up burst
   // when the tab resumes or the renderer misses a long frame.
   lastMove=cityLink&&!force&&!document.hidden&&t-lastMove<interval*1.5?lastMove+interval:t;
   if(!me.hp||me.ride?.seat>0||priorWarp)return;
   const o=vehicle||player;
   const q=n=>round(n*1000)/1000;
   const pos={x:q(o.x),y:q(o.y),z:q(o.z),a:q(o.a)};
   const pose=!inArena&&vehicle?.jinjiang&&!me.ride&&!me.activity?
     JinjiangBoats.pose(vehicle):vehicle||me.activity?0:!inArena&&o.playSlide?.seat>.25?ParkSlides.marker:
     !inArena&&o.stool?.parkSeat!=null?8304+o.stool.parkSeat:
     !inArena&&(o.stool?.p?.streetScene?.tableInUse||o.stool?.p?.kind==='hotpot')?8272:FieldNet.pose();
   const roll=me.ride?.seat===0&&Number.isFinite(o.roll)?q(clamp(o.roll,-Math.PI,Math.PI)):0;
   const wheelRate=abs(roll)>=1.26&&!o.motorHold&&o.wheelRate||0;
   const moved=(me.wheelRate||0)!==wheelRate||(me.driveRoll||0)!==roll||me.pose!==pose||me.a!==pos.a||me.x!==pos.x||me.y!==pos.y||me.z!==pos.z;
   const due=cityLink&&(!roomPoint||t-checkpointAt>=reportEvery||roomPoint.shift!==shift);
   const rolling=cityLink&&me.ride?.seat===0&&(abs(o.sp||0)>.6||!!wheelRate);
   const stopped=driving&&!rolling&&me.ride?.seat===0;
   if(!force&&!due&&!moved&&!stopped&&t-me.posSent<950)return;
   driving=rolling;
   if(cityLink){
     const id=me.ride?.seat===0?me.ride.id:null;
     if(id!==driverId||!id)trip=0;
     else if(roomPoint?.shift===shift)trip+=hypot(me.x-pos.x,me.z-pos.z);
     driverId=id;
     if(id!=null)pos.trip=q(trip)
   }
   Object.assign(me,{x:pos.x,y:pos.y,z:pos.z,a:pos.a});me.driveRoll=roll;me.wheelRate=wheelRate;
   if(roll)pos.roll=roll;
   if(wheelRate)pos.wheelRate=wheelRate;
   if(me.pose!==pose||cityLink&&roomPoint?.pose!==pose)pos.pose=pose;
   const n=++movement;let fast=0,fastHi=0,relay=false;
   if(!force&&!me.activity&&!document.hidden){
     const row=[1,n,pos.x,pos.y,pos.z,pos.a,shift,!inArena&&gate==='phone'&&!me.ride?8192:pose,me.ride?.id||0,vehicle?q(abs(vehicle.sp)):0];
     if(roll)row.push(roll);
     if(wheelRate)row.push(wheelRate);
     for(const p of peers.values()){
       const cab=p.ride?.seat>0&&typeof MotorNet!=='undefined'&&MotorNet.carFor?.(p.ride.id);
       const eye=cab&&!cab.dead&&cab.motorId===p.ride.id?cab:p;
       if(p.activity||p.offline||p.hp<=0||!(p.ride&&p.ride.id===me.ride?.id)&&hypot(eye.x-pos.x,eye.z-pos.z)>=270)continue;
       if(mesh?.active&&mesh.send(p.slot,row)){
         if(p.slot<30)fast|=1<<p.slot;else fastHi|=1<<(p.slot-30)
       }else relay=true
     }
   }
   if(nodeHits&&(fast||fastHi))contacts.sample(n,pos,t);
   if(cityLink&&!force&&!due){
     // Prefetch on fast trips without changing a driver's authoritative save.
     if(me.ride?.seat===0&&!me.activity&&t-lastSector>360){
       const x=floor(pos.x/64),z=floor(pos.z/64),sector=x+':'+z;
       if(sector!==roomSector&&hypot(pos.x-roomPoint.x,pos.z-roomPoint.z)>58&&send({t:'zone.focus',x,z,shift})){
         roomSector=sector;lastSector=t
       }
     }
     const dist=hypot(pos.x-roomPoint.x,pos.z-roomPoint.z);
     // The 24 m subscription extends 5 m beyond the last active target.
     // Leave headroom for a moving creature and a delayed frame. We only
     // refresh eligibility here. The node uses its own pose for contact.
     const danger=!me.activity&&!me.ride&&t-roomPoint.t>(nodeHits?300:200)&&
       (dist>(nodeHits?3:1.25)||abs(pos.y-roomPoint.y)>1.65)&&
       FieldNet.units?.some(u=>hypot(u.tx-pos.x,u.tz-pos.z)<(u.bounty?38:24));
     const fallback=relay&&t-lastRelay>=95&&(moved||wheelRate||dist>.05||pose!==roomPoint.pose);
     const coast=me.ride?.seat===0&&o.motorCoast&&dist>.02&&t-roomPoint.t>=200;
     // A ride can start and finish inside one five-second save interval.
     // Retain both pose changes for a peer arriving partway through it.
     const slideEdge=(pose===8256)!==(roomPoint.pose===8256)||(pose===8272)!==(roomPoint.pose===8272)||
       (pose>=8304&&pose<8322)!==(roomPoint.pose>=8304&&roomPoint.pose<8322);
     const skiff=vehicle?.parkId&&moved&&t-roomPoint.t>=92;
     if(!danger&&!fallback&&!coast&&!stopped&&!slideEdge&&!skiff){
       me.pose=pose;me.posSent=t;return
     }
   }
   if(send({t:'pos',...pos,shift,n,...(due?{save:1}:{}),...(fast?{fast}:{}),...(fastHi?{fastHi}:{})})){
     me.pose=pose;me.posSent=t;
     if(cityLink){
       roomPoint={...pos,pose,t,shift};trip=0;lastRelay=t;roomSector='';
       if(due)checkpointAt=t
     }
   }
 }
 // A crew may have rebuilt a wall or filled a crater since the last visit.
 // Choose the first free footprint near the saved point once the city state
 // has arrived. Never move a player whose original position is still usable.
 function recoverLanding(){
   if(!checkLanding)return;
   checkLanding=false;
   if(!me||vehicle||me.ride||me.activity)return;
   const {x,y,z}=player;
   if(!obAt(x,y+.05,z,.32,1.7))return;
   for(const r of [.55,1,1.8,2.8,4.4,6.8,9,13,18,25,32,41,46,50]){
     for(let i=0;i<16;i++){
       const a=i*PI/8,X=x+sin(a)*r,Z=z+cos(a)*r,Y=floorAt(X,y+.45,Z);
       if(!Number.isFinite(Y)||abs(Y-y)>9||Y<-.6||obAt(X,Y+.05,Z,.39,1.76))continue;
       send({t:'landing',x:X,y:Y+.02,z:Z});
       return
     }
   }
 }
 function warp(m){
   if(vehicle?.bumperRide){if(m.correct)return;BumperPark.reset()}
   if(player?.playSlide)ParkSlides.leave(player);
   shift=m.shift;priorWarp=null;resetReport();
   if(typeof Subway!=='undefined'&&Subway.active()&&TransitNet.landing(m)){Object.assign(me,{x:m.x,y:m.y,z:m.z,a:m.a});return}
   // A free river boat has no server seat. Leave the hull in the river
   // before applying a spawn, a trip or a correction to a dry position.
   if(vehicle?.jinjiang&&!vehicle.regatta&&(m.clear||!m.correct||!JinjiangBoats.afloat(m)))returnRig();
   const o=vehicle||player;
   if(m.correct&&!vehicle&&!me.activity&&abs(m.y-o.y)<1.45&&hypot(m.x-o.x,m.z-o.z)<8){
     if(hypot(m.x-o.x,m.z-o.z)<.03)return;
     priorWarp={x:m.x-o.x,z:m.z-o.z};return
   }
   if(!vehicle)standUp(true);
   let x=m.x,z=m.z,y=m.y;
   if(typeof Longquan!=='undefined')Longquan.prepare?.(x,z,true);
   if(typeof Peak!=='undefined')Peak.prepare?.(x,z);
   if(m.clear){
     if(vehicle){
       Object.assign(o,{sp:0,ptrail:null,spin:0,slip:0,turn:0,steer:0,brake:0,pitch:0,roll:0});
       if(!o.regatta)Tyres.reset(o)
     }else{
       const v=RaceProtection.safe(m);
       if(hypot(v.x-x,v.z-z)<5.8){x=v.x;y=v.y;z=v.z}
     }
   }
   if(!vehicle){
     const floor=floorAt(x,y+.15,z);
     if(Number.isFinite(floor))y=max(y,floor);
   }
   Object.assign(o,{x,y,z,a:m.a,vy:0,vx:0,vz:0,speed:0});
   if(!vehicle)Object.assign(player,{fly:false,swim:false,ground:false,p:-.08});
   Object.assign(me,{x,y,z,a:m.a});driveCam=m.a;
   shadowDirty=reflectDirty=true;cancelInput();viewCamera(.03);atlasTime=-10;
   if(!m.correct&&typeof WorldStream!=='undefined')WorldStream.travel(o);
   if(!m.correct&&gate!=='auth'&&!document.hidden)$('onLayer').animate?.([{background:'#b8f6e166'},{background:'transparent'}],{duration:310})
 }
 function presence(){
   if(!me||!connected)return;
   const t=Date.now();
   phoneOpen=gate==='phone';readMode=!!gate||paused||hudPause;
   if(send({t:'presence',hidden:!!document.hidden,input,reading:readMode,phone:gate==='phone',playing:gate!=='auth',ping:t})){input=false;lastPresence=t}
 }
 // A Wi-Fi change can strand a socket in OPEN or CLOSING for a long
 // time. A missing room stream, not a missed RTC route, starts recovery.
 // Detach it before dialing so delayed events cannot alter the new visit.
 function lost(w){
   if(w!==socket)return;
   BumperPark.reset();socket=null;connected=false;wire=null;mesh?.stop();streetChat.reset();
   if(typeof Tennis!=='undefined')Tennis.netReset?.();
   if(!me)return finish('连接失败，请稍后再试');
   const t=Date.now();
   if(!lostAt)lostAt=t;
   retryAt=t+min(3600,300*2**attempts++);
   $('onLink').textContent='网络有波动，正在重新连接…';$('onLink').hidden=false;cancelInput()
 }
 function abandon(w){
   lost(w);try{w.close()}catch{}
 }
 let beatAt=0,drainUntil=0,graceFrame=-1;
 function heartbeat(){
   if(!hosted)return;
   const t=Date.now();
   // After a render hitch, give the browser a turn to deliver queued frames.
   // Do not reset lastFrame or forgive an actual half-open socket.
   if(beatAt&&t-beatAt>1550&&lastFrame!==graceFrame){graceFrame=lastFrame;drainUntil=t+620}
   beatAt=t;
   if(locker&&socket?.readyState===1&&input&&!document.hidden&&t-lastPresence>16000){
     socket.send('{"t":"arena.active"}');input=false;lastPresence=t
   }
   if(StreetStart.ready&&socket&&!connected&&!locker&&t-connectingAt>(me?6000:10500))abandon(socket);
   if(!me)return;
   if(!connected){
     if(t-lostAt>30000)return finish('连接已中断，请重新登录');
     if(!socket&&t>=retryAt)connect('',true);
   }else if(t-lastPresence>=3600)presence();
   if(connected&&!document.hidden&&t>=drainUntil&&performance.now()-lastFrame>4200&&socket)abandon(socket);
 }
 function connect(ticket,retry=false,admitted=null){
   if(socket)return;
   connectingAt=Date.now();
   let w;
   try{w=socket=admitted||window.parkOnline.socket(inArena)}
   catch{return lost(null)}
   w.binaryType='arraybuffer';wire=null;
   w.onopen=()=>{
     if(socket!==w){w.close();return}
     w.send(JSON.stringify({t:'join',ver:1,zones:1,city:1,hits:1,boards:inArena?0:1,motion:1,wire:window.parkOnline.motion?.packet?1:0,mesh:mesh?.active?1:0,costumes:1,...(retry?{resume}:{ticket})}));ticket='';
     if(!retry&&!inArena)StreetStart.onNetwork?.(1)
   };
   // No game state is applied until the floor, player and collision grid exist.
   // Present a new player's actual fitting room as soon as the welcome arrives.
   const early=[];
   const receive=e=>{
     if(w!==socket)return;
     let m;
     if(typeof e.data==='string')m=JSON.parse(e.data);
     else if(!['zone.rows','frame','motor.frame'].includes((m=wire?.readPacket(e.data))?.t)){w.close(4003);return}
     if(m.t==='maintenance'){finish('');window.parkOnline.maintenance?.(m);return}
     if(m.t==='bye')return finish(m.why);
     if(m.t==='arena.profile'&&inArena&&!me){
       locker=true;lastPresence=0;input=false;
       Arena.profile(m,data=>{
         if(w!==socket||w.readyState!==1)return;
         if(data.t==='arena.match'){locker=false;connectingAt=Date.now()}
         w.send(JSON.stringify({...data,mesh:mesh?.active?1:0,wire:window.parkOnline.motion?.packet?1:0,motion:1}))
       },()=>finish(''),forgetLogin);return
     }
     if(m.t==='welcome'){
       if(!inArena&&!me)StreetStart.onNetwork?.(3,m.me);
       locker=false;clearFeedback();
       const fresh=!me;
       wire=m.wire===1?window.parkOnline.motion:null;
       cityLink=!inArena&&m.city===1;nodeHits=cityLink&&m.hits===1;contacts.reset();resetReport();
       const priorShift=shift;
       movement=max(movement,m.moveN||0);
       sunriseAt=m.sunriseAt??m.now;me=m.me;connected=true;resume=m.resume;shift=m.shift;
       applyCharacter();receipts.rejoin(m.receipts);
       if(!fresh&&!inArena)CampusCS.resume(me);
       history.splice(0,history.length,...(m.recent||[]));
       if(!fresh&&gate==='phone'&&!inArena){
         if(title==='我的钱包')wallet();
         else {FieldNet.assetDelta?.(null,true);MotorNet.walletChanged?.();ActivityNet.walletChanged?.();lifeWalletChanged()}
       }
       lostAt=attempts=lastPresence=0;offsetReady=false;lastFrame=performance.now();input=true;
       $('onLink').hidden=true;
       if(m.now)stamp(m.now,performance.now());
       // Keep interpolation across a short outage for a continuing seat.
       for(const id of peers.keys())if(!m.roster.some(p=>p.id===id))remove(id);
       m.roster.forEach(setPeer);
       mesh?.start(me.slot,send,peerData);
       if(fresh){
         document.body.classList.add('onStreet');
         $('summon').lastChild.textContent='车库';
         Object.assign(guard,{awaitStart:false,lockRetry:false,touring:true,nextIn:null,slot:0,trial:0,hp:me.hp,maxHP:80,ward:0,maxWard:75,firstAid:0,rushMode:false,safe:3});
         guard.stock.fill(0);guard.rides.fill(false);
         equip('pulse');warp({...me,shift});checkLanding=true;all('join');
         if(inArena){StreetStart.game();checkLanding=false;guard.maxHP=100;pauseParent='';hudPause=false;resumeGame();syncUI()}
         else ready()
       }else{
         if(!me.ride&&vehicle?.motorId)MotorNet.dismount();
         if(!me.ride&&!me.activity)warp({...me,shift,correct:priorShift===shift});
         if(fitting?.pending)concludeFitting();else notice('已重连 · 继续游玩')
       }
       // Join resets the streamed rubble. Accept the room decision after
       // that reset, and also on every successful resume.
       SchoolSafety.online(!inArena&&m.schoolOpen===true);
       presence();return
     }
     if(!me||!connected)return;
     if(m.t==='school.gate'){
       if(!inArena&&typeof m.open==='boolean')SchoolSafety.online(m.open);
       return
     }
     if(!inArena&&(m.t==='street.chat'||m.t==='street.chat.error'))return streetChat.receive(m);
     if(!inArena&&(m.t==='character.saved'||m.t==='character.error'))return characterMessage(m);
     if(nodeHits&&m.t==='field.review')return contacts.review(m.slot,m.d,true);
     if(m.t==='frame')return frames(m);
     if(!inArena&&m.t==='field.evacuate')return transport.begin(m);
     if(!inArena&&(m.t==='field.hit'||m.t==='field.hurt'||m.t==='field.init'))streetNames.contact(m);
     if(m.ack!==undefined||m.t==='field.hit')feedback(m);
     // The match or the current life can end while a last input is in
     // flight. It cannot be settled after that boundary. Stop reporting
     // that input as a network stall on the results or rescue screen.
     if(m.t==='arena.result'||m.t==='field.hurt'&&!m.hp||m.t==='arena.state'&&(m.dead||m.phase==='done')){
       clearFeedback();$('onLink').hidden=true
     }
     if(!inArena&&m.t==='life.state')return lifeMessage(m);
     if(!inArena&&m.t.startsWith('boards.'))return BoardNet.receive(m);
     if(!inArena&&m.t==='malt.reply')return MaltCandy.receive(m);
     if(!inArena&&m.t.startsWith('orbs.'))return OrbTeam.receive(m);
     if(!inArena&&m.t.startsWith('bumper.'))return BumperPark.receive(m);
     if(!inArena&&m.t.startsWith('kick.'))return StreetKick.receive(m);
     if(!inArena&&m.t.startsWith('beach.'))return RiverSport.receive(m);
     if(!inArena&&m.t.startsWith('racket.'))return Tennis.receive(m);
     if(!inArena&&m.t.startsWith('saturday.'))return Saturday.receive(m);
     if(!inArena&&m.t.startsWith('campus.'))return CampusCS.receive(m);
     if(m.t==='warp')return warp(m);
     if(m.t==='arrived'){setPeer(m.p);return}
     if(m.t==='left'){remove(m.id);return}
     if(m.t==='pong'){ping=clamp(Date.now()-m.ping,0,9999);return}
     if(m.t==='notice')return notice(m.text);
     if(m.t==='receipt')return receipts.push(m.item);
     if(m.t==='balance'||m.t==='asset.sync'){
       const rows=m.t==='balance'?[[m.n,m.why,m.at]]:m.changes;
       const before=me.cash;
       me.cash=m.cash;
       if(!inArena){
         FieldNet.assetDelta?.(m.field,before!==me.cash);
         if(before!==me.cash&&gate==='phone'){MotorNet.walletChanged?.();ActivityNet.walletChanged?.();lifeWalletChanged()}
       }
       if(!Array.isArray(rows)||!rows.length)return;
       history.unshift(...rows.slice().reverse());history.length=min(12,history.length);
       const [n,why]=rows[0];
       if(gate==='phone'&&title==='我的钱包')wallet();
       const q=Leisure.current();
       const settled=/^(游戏开发 · |电话销售 · |购置 · |打车上班 · |外卖送达 · |网约车 · |送达 · |跑腿满 |集齐 8 枚|浣溪茶府 · 退回)| · 第 \d+ 名$/.test(why);
       if(rows.length===1&&!settled&&(q?.mode!=='food'||why!==q.p.title))
         notice((why||'钱包')+'　'+(n>0?'+':'−')+money(abs(n)));
       else if(rows.length>1&&before!==me.cash)notice((window.parkLanguage.en?'Wallet · ':'我的钱包 · ')+(m.count||rows.length)+(window.parkLanguage.en?' transactions  ':' 笔　')+(me.cash>before?'+':'−')+money(abs(me.cash-before)));
       if($('onWallet'))$('onWallet').textContent=money(me.cash);
       if($('onQuickCash'))$('onQuickCash').textContent=money(me.cash);return
     }
     if(inArena&&m.t.startsWith('arena.'))return Arena.receive(m);
     const name=m.t.split('.')[0];
     ({zone:ZoneNet,field:FieldNet,activity:ActivityNet,motor:MotorNet,rubble:RubbleNet,transit:TransitNet})[name]?.receive?.(m)
   };
   w.onmessage=e=>{
     if(w!==socket)return;
     if(StreetStart.ready)return receive(e);
     if(early.length>=768){abandon(w);return}
     early.push(e);
     if(typeof e.data==='string'&&(e.data.length<65536||e.data.startsWith('{"t":"welcome"'))){
       const m=JSON.parse(e.data);
       if(m.t==='maintenance'||m.t==='bye'){early.length=0;return receive(e)}
       if(m.t==='welcome'&&!inArena){
         StreetStart.onNetwork?.(2,m.me);
         if(!WardrobeB.valid(m.me.look)){
           if(!fitting)editCharacter(m.me)
         }else if(typeof CharacterView!=='undefined'&&CharacterView.prefetch){
           const look=People.profile(m.me.look,m.me.avatar);
           CharacterView.prefetch(People.of(look,true,{}))
         }
       }
     }
   };
   if(!StreetStart.ready)StreetStart.built.then(()=>{
     if(w!==socket)return;
     for(const e of early)receive(e);early.length=0
   });
   w.onerror=()=>{};
   w.onclose=()=>lost(w);
   if(admitted&&w.readyState===1)w.onopen()
 }
 function finish(why){
   if(typeof SchoolSafety!=='undefined')SchoolSafety.online(null);
   if(typeof Tennis!=='undefined')Tennis.netReset?.();
   if(typeof RiverSport!=='undefined')RiverSport.reset();
   StreetStart.onNetwork?.(0);
   endFitting();leaveLine();resetLife();
   const w=socket;socket=null;connected=false;resume='';w?.close();lostAt=0;
   mesh?.stop();cityLink=nodeHits=false;contacts.reset();resetReport();movement=0;clearFeedback();streetChat.reset();streetNames.reset();transport.reset();
   ++authId;proof='';priorWarp=null;checkLanding=false;
   $('onLink').hidden=$('onMobile').hidden=$('onWalletHud').hidden=$('streetTask').hidden=true;
   receipts.reset();$('onToasts').replaceChildren();
   for(const id of peers.keys())remove(id);
   if(me){
     if(viewer){camera.fov=viewer.prev[0];viewer=null;camera.updateProjectionMatrix()}
     $('postcard').hidden=true;closeCityView();
     document.body.classList.remove('playingTiles','playingTennis');
     all('reset');me=null;history.length=0;
     document.body.classList.remove('onStreet');$('summon').lastChild.textContent='支援';hudPause=false;
     inArena=false;
     rebuildLobby();
   }
   if(inArena)Arena.leaveLocker();
   inArena=locker=false;guard.awaitStart=true;StreetStart.cover('options');openMenu();
   // The city rebuild resets HUD tips, and a background tab may stay hidden
   // long after a toast expires. Keep the reason with the picker until use.
   if(why){
     const list=$('sheet').querySelector('.modeSelect .modeList');
     if(!list)return notice(why);
     const note=document.createElement('div');
     note.id='modeNotice';note.setAttribute('role','status');note.setAttribute('aria-atomic','true');
     list.before(note);UI.write(note,String(why))
   }
 }
 function logout(){ZoneNet.flush();position(true);send({t:'quit'});finish('')}

