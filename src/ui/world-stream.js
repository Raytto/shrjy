// Frame work has three deadlines: contacts before motion, the first draw at
// a new address, and optional scenery after the renderer has submitted a
// frame. A remote trip may replace a queued destination, never the player.
const WorldStream=(()=>{
 let focus=null,trip=null,mask=null,settled=false,lastFrame=0,lastCpu=0;
 let px=0,pz=0,velocity=0,triangles=0,queue=0;
 let healthy=0,limited=0,firstStep=true,detailTurn=0;
 const roadDelay=220,mobile=!!window.parkMobileDevice;
 const places=typeof CDPlaces!=='undefined'?CDPlaces:null;
 // A spectator or an elevated camera can be kilometres from the avatar.
 // Prepare visible landmark pages around the same point that retires them.
 const landmarkFocus=o=>mobile?camera.position:o;
 // In ordinary motion the full 176 m road queue is a preparation margin.
 // Only the body plus a few frames of actual travel can stop a phone.
 function safetyMargin(o){
   if(vehicle)return min(38,7+abs(o.sp||0)*.14);
   return min(20,2+Math.hypot(o.vx||0,o.vz||0)*.14)
 }
 const en=()=>!!window.parkLanguage?.en;
 function hide(){
   if(mask)mask.hidden=true;
   trip=null;settled=false
 }
 function show(done){
   const {total}=trip;
   trip.done=done;
   // Keep the old street visible across a brief landing. Do not bring up
   // a completed progress card solely for shadow and reflection passes.
   if(trip.noticeAt){
     if(done>=total-(trip.contact?0:3)||performance.now()<trip.noticeAt)return;
     trip.noticeAt=0
   }
   if(!mask){
     mask=document.createElement('div');mask.id='districtPrep';mask.translate=false;
     mask.style.cssText='position:fixed;inset:0;background:#071d2ee8;color:#f4fcff;z-index:104;pointer-events:none;text-align:center;font:650 clamp(14px,2vmin,21px)/1.7 system-ui,sans-serif';
     mask.innerHTML='<div style="position:absolute;width:min(78vw,22em);left:50%;top:50%;transform:translate(-50%,-50%)"><div role="status"></div><div role="progressbar" aria-valuemin="0" style="margin-top:.7em;height:.36em;border-radius:1em;background:#7494a777;overflow:hidden"><div style="background:#81efc3;height:100%;transform-origin:left"></div></div></div>';
     document.body.appendChild(mask)
   }
   mask.hidden=false;
   const [line,bar]=mask.firstChild.children;
   const label=en()?'Preparing destination':'正在准备落点';
   line.textContent=label+'　'+done+' / '+total;
   bar.setAttribute('aria-label',label);bar.setAttribute('aria-valuemax',total);
   bar.setAttribute('aria-valuenow',done);bar.firstChild.style.transform='scaleX('+(done/total)+')'
 }
 function travel(o,driving=false){
   if(!o||capturing||!StreetStart.ready||Subway.active()||director||viewer)return false;
   const {x,z,y}=o;
   if(!CDTerrain.inBounds(x,z))return false;
   if(trip&&abs(trip.x-x)+abs(trip.z-z)<32&&abs(trip.y-y)<120){
     if(!mobile&&!driving&&trip.noticeAt&&!settled){trip.noticeAt=0;show(trip.done)}
     return true
   }
   if(trip)hide();
   if(mobile)grant=null;
   focus={x,z,y};
   const roads=CDRoads.plan(x,z,y,true);
   // A cold jump needs a safe foothold. The surrounding districts and
   // distant mountains use the same background path as normal movement.
   const work=(mobile?CDRoads.frontier(x,z,38):roads+(Horizon.needed?.(x,z)||0))+
     (Longquan.arrival?.(x,z,0,mobile)||0)+(places?.arrival(x,z,0,mobile)||0);
   if(!work)return false;
   firstStep=true;lastFrame=healthy=limited=0;
   trip={x,z,y,total:work+3,pass:0,noticeAt:mobile?performance.now()+320:driving?performance.now()+roadDelay:0};
   show(0);
   return true
 }
 // A loading frame can span multiple draw passes while local motion
 // is paused. Do not replay that interval as several ticks of steering
 // when control returns. Online, input and the challenge clock still
 // receive their original elapsed times in loop().
 function stepTime(t){
   if(!firstStep)return t;
   firstStep=false;
   return min(t,1/60)
 }
 function waiting(start){
   if(settled)hide();
   // The room can place a returning player far from the preview. Finish
   // that landing under the progress card, while input is still locked.
   const entering=gate==='auth'&&typeof StreetArrival!=='undefined'&&StreetArrival.active;
   if((guard?.awaitStart&&!entering)||director||viewer||Subway.active()||!StreetStart.ready){
     if(trip)hide();
     focus=null;return false
   }
   const o=vehicle||player;
   if(!o)return false;
   const {x,z,y}=o;
   const moved=trip&&(abs(trip.x-x)+abs(trip.z-z)>=32||abs(trip.y-y)>=120);
   if(!focus||moved||abs(focus.x-x)+abs(focus.z-z)>160||abs(focus.y-y)>290)travel(o);
   // Never suspend a moving vehicle or skip a simulation tick just to
   // paint a facade. Explicit landings still wait for nearby geometry.
   else if(!trip&&!mobile&&(CDRoads.contactDue(x,z)||Horizon.needed?.(x,z,8420)))travel(o,!!vehicle);
   if(focus){focus.x=x;focus.z=z;focus.y=y}
   if(mobile&&(!trip||trip.contact)){
     const pad=safetyMargin(o);
     const need=CDRoads.priority&&CDRoads.frontier(x,z,pad);
     if(!need){if(trip)hide();return false}
     // If the final slice fits, run this frame's input and physics as usual.
     // Never force shadow/reflection passes for a normal road crossing.
     const saved=seed;
     let left;
     try{left=CDRoads.frontier(x,z,pad,performance.now()+(trip?3:.65))}
     finally{seed=saved}
     if(!left){if(trip)hide();return false}
     if(!trip)trip={x,z,y,contact:true,total:need,noticeAt:performance.now()+320};
     firstStep=true;lastFrame=0;
     show(trip.total-left);return true
   }
   if(!trip)return false;
   // High packet/input work must not starve a landing. Carry each draw
   // pass into the next frame at most once, even with a slow controller.
   const saved=seed,end=max(start+10,performance.now()+3);
   try{
     if(!trip.pass){
       const remaining=mobile?CDRoads.frontier(x,z,38,end):CDRoads.pump(end,true);
       if(!mobile&&!remaining&&Horizon.needed(x,z))Horizon.pump(end,x,z);
       const east=Longquan.arrival?.(x,z,remaining?0:end,mobile)||0;
       const n=remaining+(mobile?0:Horizon.needed(x,z))+east+(places?.arrival(x,z,remaining?0:end,mobile)||0);
       if(n||!trip.staged&&performance.now()>end-5){
         trip.staged=!n;
         show(trip.total-3-n);return true
       }
       populateView(.001,true);trip.pass++;
       if(performance.now()>end-5){show(trip.total-2);return true}
     }
     // The socket, handshake and controller keep ticking during a trip.
     // Only resume local movement after drawing the committed geometry.
     if(trip.pass===1){
       shadowPass();reflectionPass();renderer.setRenderTarget(null);
       trip.pass++;
       if(performance.now()>end-4){show(trip.total-1);return true}
     }
     cameraPass();drawInterface();
     show(trip.total);settled=true;
     return true
   }finally{seed=saved}
 }
 // The present interval measures GPU/compositor pressure. CPU work for
 // this frame is already known when spare() runs. A 25 ms target needs
 // room for driver submission and a second simulation tick. Stop optional
 // work on a miss and grow the allowance gradually over healthy frames.
 function allowance(start,raw,now){
   const cpu=now-start;
   if(StreetStart.inputPending()){
     healthy=limited=0;return 0
   }
   if(raw>=24||cpu>=13){
     healthy=0;
     // A 30–40 Hz display can leave ample CPU headroom. After twelve
     // cheap frames allow one small batch even at the 25 ms boundary.
     if(raw>=24&&raw<36&&cpu<8){
       if(++limited>=12){limited=0;return now+.62}
     }else limited=0;
     return 0
   }
   limited=0;
   healthy=raw<18.5&&cpu<10.5?min(12,healthy+1):max(0,healthy-3);
   return min(start+13,now+(raw<21?.72+healthy*.16:.45))
 }
 // At most one callback can be outstanding. A missed frame, a new player,
 // a trip or queued input revokes its allowance before any optional work.
 let posted=false,grant=null,quietUntil=0,turn=0,phoneTurn=0;
 function defer(ms=850){
   grant=null;healthy=limited=0;
   quietUntil=performance.now()+ms
 }
 // Retire and prepare in small alternating slices. Even a slow handset
 // should get contacts ahead of the vehicle. Only a fresh grant can run.
 function phoneWork(q,end){
   const p=landmarkFocus(q.o),phase=phoneTurn++%6;
   if(CDRoads.priority)CDRoads.pump(min(end,performance.now()+.67),true);
   if(performance.now()>=end||StreetStart.inputPending())return;
   if((phase%2||!q.close)&&(places?.retiring||CDRoads.retiring)){
     const until=min(end,performance.now()+.42);
     if(places?.retiring&&(!CDRoads.retiring||phase===1))places.recycle(p.x,p.z,until);
     else CDRoads.recycle(until)
   }
   // A slow display can spend every frame above the normal CPU budget.
   // Keep the middle ring and skyline moving even at that cadence.
   if(q.limited&&phase===2&&CDRoads.queued&&performance.now()<end)CDRoads.pump(end);
   if(phase===0&&CDRoads.vista?.pending&&performance.now()<end)
     CDRoads.vista.pump(min(end,performance.now()+.52));
   if(phase===4&&q.horizon&&performance.now()<end)Horizon.pump?.(end,q.o.x,q.o.z);
   if(q.close&&performance.now()<end&&!StreetStart.inputPending())places.pump(p.x,p.z,end,340);
   if(phase!==4&&q.horizon&&performance.now()<end)Horizon.pump?.(end,q.o.x,q.o.z);
   if(CDRoads.vista?.pending&&performance.now()<end&&!StreetStart.inputPending())
     CDRoads.vista.pump(min(end,performance.now()+.52))
 }
 function idle(deadline){
   posted=false;
   const q=grant;grant=null;
   if(!q||q.o!==(vehicle||player)||trip||capturing||document.hidden||!StreetStart.ready||
      guard?.awaitStart||gate==='auth'||Subway.active()||StreetStart.inputPending())return;
   const now=performance.now();
   const left=!deadline?1:mobile&&deadline.didTimeout ? .75 : deadline.timeRemaining()-.7;
   const end=min(q.latest,now+min(left,q.slack));
   if(end-now<.3||!mobile&&CDRoads.priority)return;
   const {x,z}=q.o,saved=seed;
   try{
     if(mobile){
       phoneWork(q,end);
       // Some engines offer no idle callback and present just a few
       // frames per second. Hand control back to the browser between
       // slices. A newer frame replaces this grant, even at rest.
       if(q.more>0&&performance.now()+2<q.latest&&!StreetStart.inputPending()){
         q.more--;grant=q;post()
       }
       if(q.limited||CDRoads.priority||performance.now()+.25>=end||StreetStart.inputPending())return
     }
     // Give the next district a turn before the long road queue. Remote
     // ranges can only use background time, including their first dispatch.
     if(++turn%5===0&&!q.horizon&&Horizon.idle)
       Horizon.idle(min(now+.55,end),x,z);
     if(places?.queued&&!q.close&&++detailTurn%3===0){
       const t=performance.now();
       const p=landmarkFocus(q.o);
       if(end>t+.35)places.pump(p.x,p.z,min(t+.55,(t+end)*.5))
     }
     if(StreetStart.inputPending())return;
     if(performance.now()+.31<end)CDRoads.detail?.(end);
     if(performance.now()<end)GaragePlus.pump?.(end);
     if(typeof VehiclePieces!=='undefined'&&performance.now()<end)VehiclePieces.pump(end);
     if(performance.now()<end)Longquan.pump?.(x,z,end);
     if(performance.now()<end)Peak.pump?.(end);
     if(performance.now()<end&&CDRoads.queued)CDRoads.pump(end);
     if(!q.horizon&&turn%5!==0&&performance.now()+.25<end&&!StreetStart.inputPending())
       Horizon.idle?.(min(end,performance.now()+.55),x,z)
   }finally{seed=saved}
 }
 function post(){
   if(posted)return;
   posted=true;
   if(window.requestIdleCallback)window.requestIdleCallback(idle,mobile?{timeout:45}:undefined);
   else if(window.scheduler?.postTask)window.scheduler.postTask(()=>idle(),{priority:'background'});
   else setTimeout(()=>idle(),0)
 }
 function spare(start,raw){
   grant=null;
   if(document.hidden||Subway.active()||trip||guard?.awaitStart||gate==='auth')return;
   const o=vehicle||player;
   if(!o)return;
   const now=performance.now(),urgent=CDRoads.priority>0;
   // Keep a runway of more than 2 km before the first distant draw on
   // slow phones with no Worker. The fallback must not drain in draw().
   const horizon=Horizon.needed?.(o.x,o.z,10900);
   // Low-end handsets may never offer a spare 60 Hz frame. Protect the
   // next tile along the route even there, without draining distant jobs.
   const p=landmarkFocus(o),close=places?.approaching(p.x,p.z,340);
   const free=now>=quietUntil?allowance(start,raw,now):0;
   if(mobile){
     // No decorative work inside the player's frame. RequestIdleCallback,
     // a background task or a timer runs after this turn has returned.
     // Only an imminent physical contact gets a last-chance slice here.
     if(urgent&&CDRoads.contactDue(o.x,o.z)){
       const saved=seed;
       try{CDRoads.pump(now+.55,true)}finally{seed=saved}
     }
     const slack=free-performance.now(),limited=slack<.3;
     if(limited&&!urgent&&!close&&!horizon&&!places?.retiring&&!CDRoads.retiring&&
        !CDRoads.vista?.pending&&(!CDRoads.queued||now<quietUntil))return;
     const more=limited&&now>=quietUntil?min(6,Math.floor(raw/24)):0;
     grant={o,horizon,close,limited,more,slack:limited ? .9 : slack,latest:now+min(120,max(8,raw-1.5))};
     post();return
   }
   const end=urgent||horizon||close?max(now+.65,free):free;
   if(end<now+.15)return;
   const saved=seed;
   try{
     if(urgent)CDRoads.pump(end,true);
     if(horizon&&performance.now()<end)Horizon.pump?.(end,o.x,o.z);
     if(close&&performance.now()<end)places.pump(p.x,p.z,end,340);
     const slack=free-performance.now();
     if(slack<.3||StreetStart.inputPending())return;
     grant={o,horizon,close,slack,latest:start+min(33,max(7,raw))-1.5};
     post()
   }finally{seed=saved}
 }
 // Reuse two timestamp arrays. Only a new high-water mark gets a copy.
 // All intervals are CPU wall times, not GPU execution or packet latency.
 const stamps=[0,0,0],prior=[0,0,0,0];
 function mark(i){if(vehicle&&!gate&&!paused)stamps[i]=performance.now()}
 // Keep high-water evidence local. The preceding frame's CPU time
 // distinguishes a JS stall from a delayed presentation or browser tick.
 function sample(start,cpu){
   const gap=start-lastFrame;
   if(vehicle&&!gate&&!paused&&!document.hidden&&lastFrame&&gap>34){
     const q=budget.drivingPeak;
     if(!q||q.gap<gap){
       const gl=renderer.info,bytes=performance.memory?.usedJSHeapSize;
       budget.drivingPeak={gap:round(gap),cpu:round(lastCpu),current:round(cpu),kph:round(abs(velocity)*3.6),
         at:round(lastFrame),x:round(px),z:round(pz),queue,triangles,
         tier:budget.tier,geometries:gl.memory.geometries,
         heap:bytes?round(bytes/1048576):null,costs:prior[0]>=0?prior.map(round):null}
     }
   }
   lastFrame=vehicle&&!gate&&!paused&&!document.hidden?start:0;lastCpu=cpu;
   if(lastFrame){
     px=vehicle.x;pz=vehicle.z;velocity=vehicle.sp||0;
     queue=CDRoads.queued;triangles=renderer.info.render.triangles;
     if(stamps[0]>=start&&stamps[1]>=stamps[0]&&stamps[2]>=stamps[1]){
       prior[0]=stamps[0]-start;prior[1]=stamps[1]-stamps[0];
       prior[2]=stamps[2]-stamps[1];prior[3]=max(0,start+cpu-stamps[2])
     }else prior[0]=-1
   }
 }
 // On foot we only reset the driving meter. A real pause or visibility
 // change also restarts the grace period for a delayed landing notice.
 function pause(suspend=true){
   lastFrame=0;
   if(suspend&&trip?.noticeAt)trip.noticeAt=performance.now()+(mobile?320:roadDelay)
 }
 return {travel,waiting,spare,stepTime,mark,sample,defer,get moving(){return !!trip},pause,reset(){focus=null;hide();grant=null;quietUntil=0;firstStep=true;lastFrame=healthy=limited=0;budget.drivingPeak=null}}
})();
