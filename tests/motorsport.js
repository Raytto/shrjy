// All classes use the same controls as normal driving. A closed loop
// steers toward a look-ahead point. It never writes a car pose or lap count.
function checkMotorsport({draw,expect,tap,click}){
 const results=[],dt=1/60,weather=BasinRain.mode(),aids=Tyres.mode;
 const button=k=>$('sheet').querySelector('[data-cup="'+k+'"]');
 const act=k=>click(button(k));
 const advance=n=>{for(let i=0;i<n;i++)simulate(dt)};
 const visit=q=>{
   beginGame(false,0,true);closeSheet(false);leaveLook(false);BasinRain.choose(1);
   warpDistrict(q.pin);setHour(12,true);draw();
   expect(!vehicle&&Circuits.near()===q&&!$('cupInvite').hidden,'Venue not accessible on foot '+q.key);
   tap('KeyE');expect(gate==='cup'&&button('try')&&button('start'),'Walk-up entry');
 };
 function run(id,options){
   const r=race,m=r.me,q=r.circuit,k=q===Circuits.kart,L=q.length,c=vehicle,f=c.def;
   const guide=Circuits.profile(q,f);
   expect(r.car===c&&c.style===id&&r.riders.length===q.field&&r.riders.every(p=>options.includes(p.car.style)),'Mixed race class '+id);
   expect(m.car!==r.riders[0].car&&r.laps>=1&&r.laps<=3,'Riders and distance');
   const start=m.progress;advance(90);
   expect(!r.started&&r.time===0&&start===m.progress,'Red light start');
   advance(100);draw();
   expect(r.started&&$('cupView').querySelector('[data-ref="total"]').textContent==='/ '+q.field,'Live timing');
   const after=r.time;
   tap('KeyU');expect(gate==='cup'&&button('continue'),'Resume on race menu');
   advance(9);expect(r.time===after,'Time runs while paused');act('continue');
   let off=0,peak=0,dtMax=0,turn=0,low=90,high=-1,air=0,drift=0,changes=new Set(),last=m.progress;
   const positions=new Set(),wheels=c.wheels;
   try{
     for(let i=0;i<60*max(390,r.laps*q.length/(k?9:18))&&!r.finished;i++){
       const v=abs(c.sp),h=q.near(c.x,c.y,c.z),look=(k?2.3:4)+v*(k?.34:.37),aim=q.at(h.s+look);
       const err=ang(c.a,atan2(aim.x-c.x,c.z-aim.z));
       const rate=clamp(2.082-.031*v,.91,2.096)*f.steer;
       pad.x=clamp(2*max(6,v)/look*sin(err)/rate,-1,1);
       const target=min(k?16:id===22?63:42,guide.speed(h.s+1.5)*(k?.75:id===22?.792:.695));
       pad.y=-clamp(.092+(target-v)*.218,-1,1);
       simulate(dt);
       if(k&&(hullInWater(c)||carWater(c)))throw Error('Kart switched to water mode '+[i,c.x,c.y,c.z]);
       if(!c.grounded)air++;
       if(m.offRoute){off++;throw Error('Left course '+[id,i,h.s,h.d,v,c.y,c.sp,err,m.progress])}
       if(i%29===0){
          for(const w of c.wheels){
             const ratio=w.cap?hypot(w.fx,w.fy)/w.cap:0;
             if(!Number.isFinite(ratio)||ratio>1.0001)throw Error('Infeasible patch force');
             if(f.kart&&c.wheels[2].omega!==c.wheels[3].omega)throw Error('Split rear axle')
          }
       }
       changes.add(c.dynamics.gear);positions.add(r.place);
       if(c.dynamics.slide)drift++;
       dtMax=max(dtMax,abs(m.progress-last));last=m.progress;
       low=min(low,c.y);high=max(high,c.y);turn=max(turn,abs(pad.x));
       peak=max(peak,v);
       if(i===300||i===1300){tap('KeyX');draw();expect(c===vehicle,'In-car perspective lost control')}
       if(!Number.isFinite(m.progress)||i>2000&&m.progress<16)throw Error('Stalled '+[id,i,c.sp,m.progress])
     }
   }finally{pad.x=pad.y=0}
   expect(r.finished&&m.finish===r.time&&r.times.length===r.laps&&r.times.every(t=>t>0)&&abs(r.times.reduce((a,b)=>a+b,0)-r.time)<.001,'Wrong lap timing '+[id,r.lap,r.laps,r.time,m.progress]);
   expect(peak>(k?13:id===4?25:35)&&turn>.19&&dtMax<2.7&&positions.size>1&&!off&&!air,'Chassis left road or missing race progress '+[id,peak,turn,dtMax,positions.size,air]);
   expect(wheels.length===(f.bike?2:4)&&(k?abs(high-q.level)<.08&&abs(low-q.level)<.08:high-low>19.72&&changes.size>=3),'Vertical profile and gears '+[id,high,low,changes.size]);
   expect(gate==='cup'&&document.querySelectorAll('.cupRows div').length===q.field&&document.querySelector('.cupRows .mine b').textContent==='0'+r.place&&$('sheet').textContent.includes('PB'),'Podium and personal best');
   expect(r.riders.every(p=>p.progress>=.41*q.length),'Rivals did not circulate');
   results.push({id,place:r.place,laps:r.laps,kph:round(peak*3.6),seconds:+r.time.toFixed(2),gap:dtMax.toFixed(2),gears:changes.size,off,air,drift})
 }
 try{
   while(Tyres.mode)Tyres.cycle();
   const {gp,kart}=Circuits;
   visit(kart);
   const d=AtlasPlaces.site(kart.pin);
   expect(abs(player.x-d.a)<.2&&abs(player.z-d.b)<.2&&!player.swim,'Dry kart arrival');
   expect(abs(kart.width*2-10)<.001&&kart.length>1355&&kart.length<1356&&kart.turns.length===14,'Shiling layout and width');
   act('ride32');act('try');draw();
   expect(!race&&vehicle.style===32&&Circuits.practice()===kart,'Free kart mode');
   const clock=guard.nextIn;advance(64);expect(guard.nextIn===clock,'Interrupted practice run');
   tap('KeyE');act('ride33');act('try');
   expect(kart.rental.get(32).pitch===0&&kart.slots.every(c=>!carWater(c)&&!hullInWater(c)),'Kart pit slope or water mode');
   expect(vehicle.style===33&&!cars.some(c=>c!==vehicle&&!c.dead&&abs(c.y-vehicle.y)<1.4&&blip(c,vehicle)<1.3),'Loaner obstructs grid');
   tap('KeyE');act('ride23');act('start');run(23,[23]);
   act('start');expect(race.time===0&&race.lap===1&&race.riders.length===7,'Restart');
   actPause();act('leave');expect(!race&&!cars.some(c=>c.cupBot),'Leftover kart racers');
   visit(gp);
   expect(abs(gp.length-3263.728)<.001&&gp.turns.length===19&&gp.width===7.5,'GP centre line');
   for(const q of [gp,kart]){
     let worst=0,voids=0;
     for(let i=0;i<q.length;i+=1.75){
        const p=q.at(i);
        for(let j of [-.88,0,.88]){
          const x=p.x+j*q.width*cos(p.a),z=p.z+j*q.width*sin(p.a),floor=contactY(x,z,p.y);
          const on={x,z,y:floor};
          expect(!carWater(on)&&!hullInWater(on),'Wet track '+[q.key,x,z,floor]);
          worst=max(worst,abs(p.y-floor));
          if(!Circuits.surface(x,floor,z))voids++
        }
     }
     expect(worst<.29&&!voids,'Disconnected circuit '+[q.key,worst,voids])
   }
   act('start');run(22,[22]);
   act('change');act('class-sport');act('ride29');act('laps');act('laps');
   act('start');expect(race.laps===1,'Selectable distance');run(29,[2,5,6,28,29]);
   act('change');act('class-road');act('ride4');act('start');run(4,[4]);
   act('change');act('class-bike');act('ride20');act('start');run(20,[20]);
   act('leave');
   expect(!race&&!cars.some(c=>c.cupBot)&&vehicle.style===20,'Return to city');
   return results
 }finally{
   pad.x=pad.y=0;BasinRain.choose(weather);
   while(Tyres.mode!==aids)Tyres.cycle();
   if(race?.cup)GrandPrix.quit(false);
   if(gate)closeSheet(false)
 }
 function actPause(){tap('KeyU');expect(gate==='cup','Pause menu')}
}

function checkGarage({expect,draw,tap,click}){
 beginGame(false,0,true);closeSheet(false);leaveLook(false);
 const streets=cars.filter(c=>c.autoFlow);
 expect(streets.some(c=>c.style===22)&&streets.some(c=>c.def.kart),'Missing open cars in road traffic');
 const gp=Circuits.gp,original=Tyres.mode;
 warpDistrict(gp.pin);setHour(12,true);draw();
 click($('cupInvite'));
 const act=k=>click($('sheet').querySelector('[data-cup="'+k+'"]'));
 const shots=new Set(),stats=new Set(),voices=new Set(),names=[];
 const frame=()=>{
   const q=$('pitPreview'),w=q.width,h=q.height,data=q.getContext('2d').getImageData(0,0,w,h).data;
   let amount=0,hash=0;
   for(let j=0;j<data.length;j+=4){
     if(data[j+3]>12)amount++;
     hash=Math.imul(hash+data[j]+data[j+1]*7+data[j+2]*19+data[j+3]*11,131)
   }
   expect(amount>w*h*.047&&amount<w*h*.9&&!!hash,'Missing model in vehicle menu '+amount);
   return hash
 };
 const opened=frame();act('rotate');expect(opened!==frame(),'Turntable did not rotate');
 const chips=Array.from($('sheet').querySelectorAll('.pitColours button'));
 expect(chips.length===6&&new Set(chips.map(b=>getComputedStyle(b).backgroundColor)).size===6,'Six visible colours');
 const standard=frame();act('paint1');
 expect(standard!==frame()&&$('sheet').querySelector('[data-cup="paint1"]').getAttribute('aria-pressed')==='true','Custom paint not previewed');
 const snapshot=cars.length;
 for(const [group,list] of [['formula',[22]],['sport',[2,5,6,28,29]],['bike',[20,21]],['road',[0,1,3,4,7,24,25,26,27,30,31]]]){
   for(const id of list){
     act('class-'+group);act('ride'+id);
     const hash=frame();expect(!shots.has(hash),'Duplicate shape '+id);shots.add(hash);
     act('try');
     const c=vehicle,f=c.def;names.push(carNames[c.style]);voices.add(f.voice);
     expect(c.style===id&&!race&&cars.length===snapshot&&Circuits.practice()===gp,'Wrong car or leaked rental '+[id,c.style,cars.length,snapshot]);
     expect(!cars.some(b=>b!==c&&!b.dead&&nearCarBody(c,b,c.x,c.z,sin(c.a),cos(c.a))),'Loaner collision '+id);
     if(id===22)expect(c.color===0xfe3844,'Livery lost on test drive');
     expect(!f.open||!c.passenger,'Passenger in single seat');
     for(const cam of [0,1]){
        if(modeCam!==cam)tap('KeyX');draw();
        expect(modeCam===cam&&[camera.position.x,camera.position.y,camera.position.z,camera.quaternion.w].every(Number.isFinite),'Camera on '+id)
     }
     pad.y=-1;try{for(let i=0;i<90;i++)stepRoadCar(c,1/60,true,0)}finally{pad.y=0}
     const mix=DriveTone.characterize(c,sim,true,0);
     expect(c.sp>3&&mix.gear===c.dynamics.gear&&mix.rev===c.dynamics.rev&&mix.motor>0&&mix.f>0&&mix.cutoff>mix.f,'Engine response '+[id,c.sp,mix.f]);
     stats.add(mix.curve+'/'+mix.f.toFixed(1));
     tap('KeyE');expect(gate==='cup','Reopen practice controls at speed '+id)
   }
 }
 act('leave');
 expect(voices.size===names.length&&stats.size===names.length&&Tyres.mode===original,'Tone identity');
 return {vehicles:shots.size,voices:voices.size,street:streets.length}
}

// Use existing angled flower verges in a regenerated city. On each pass the
// whole vehicle travels through the collision, suspension and contact solver.
function checkPlanters({expect,draw}){
 beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(12,true);
 const beds=parts.filter(o=>o.roadLow&&o.stepBase&&!o.dead&&o.draw.length>=8&&abs(o.x)<1800&&o.z> -1600&&o.z<1700).sort((a,b)=>abs(a.z-170)-abs(b.z-170));
 const bed=beds.find(o=>{
   const b=o.stepBase;if(b.span<1.16||abs(b.bottom)>.36)return false;
   for(let i=0;i<17;i++){
      const d=i-8,x=b.x+d*b.co,z=b.z+d*b.si;
      if(abs(contactY(x,z,.3)-b.bottom)>.08||cars.some(c=>!c.dead&&hypot(x-c.x,z-c.z)<3.1))return false;
      const h=obAt(x,b.bottom+.022,z,.826,1.93,.61);
      if(h&&h!==o&&!h.stepBase)return false
   }
   return true
 });
 expect(bed&&bed.h>.6&&bed.stepBase.h<.32,'No suitable real-world planter');
 const b=bed.stepBase,results=[];
 const restored=parts.find(o=>!o.dead&&o.roadLow&&!o.solid&&o.type==='hedge'&&o.ow&&
   !obAt(o.x,o.h,o.z,.319,1.72,.06)&&obAt(o.x,.01,o.z)===o);
 expect(restored,'Find a real roadside hedge with a non-solid foliage mesh');
 const q=restored,pos=d=>({x:q.x+q.os*d,z:q.z+q.oc*d,y:0,vy:0});
 const p=pos(0);releaseHedge(p);
 expect(abs(p.y-q.h)<.01,'Lift a returning player out of a rebuilt hedge '+p.y);
 const edge=pos(q.od*.5+.314);
 expect(obAt(edge.x,.01,edge.z)===q&&abs(floorAt(edge.x,q.h,edge.z)-q.h)<.01,'Player cannot slip into hedge at shoulder radius');
 expect(!obAt(p.x,p.y,p.z),'Hedge top must allow walking');
 for(let i=0;i<20;i++)cross(p,q.os*.07,q.oc*.07);
 expect(hypot(p.x-q.x,p.z-q.z)>q.od*.5+.33,'Can leave the top');
 function run(id,v,gas,oblique=false){
    const side=oblique?2:0,x=b.x-5.1*b.co-side*b.si,z=b.z-5.1*b.si+side*b.co;
    const c=vehicle=addCar(x,z,atan2(b.co,-b.si)+(oblique?.574:0),0x60ceef,id,false,false);
    c.sp=v;driveCam=c.a;c.y=contactY(x,z,.2);Tyres.reset(c);pad.y=-gas;
    const r={id,v,peak:0,travel:0,pitch:0,roll:0,kick:0,air:0},seen=new Set();
    try{
     for(let i=0;i<230;i++){
       sim+=1/60;stepRoadCar(c,1/60,true,0);
       r.peak=max(r.peak,c.y-b.bottom);r.travel=max(r.travel,abs(c.heave),...c.susp.map(x=>abs(x)));
       r.pitch=max(r.pitch,abs(c.pitch));r.roll=max(r.roll,abs(c.roll));r.kick=max(r.kick,c.kerbKick);
       if(!c.grounded)r.air++;
       if(c.kerbSupport)for(let j=0;j<4;j++)if(c.kerbSupport[j]===bed)seen.add(j);
       if(hypot(c.x-x,c.z-z)>10.3||c.sp<-.1||bed.dead)break
     }
     r.distance=hypot(c.x-x,c.z-z);r.wheels=seen.size;r.destroyed=!!bed.dead;
     if(v<10)expect(c.hull===c.hullMax&&r.distance>10&&!r.air&&!r.destroyed&&r.wheels>=2&&r.peak>.169&&r.travel>.028&&r.pitch>.036&&r.kick>.009&&(!oblique||r.roll>.026),'Bad kerb travel '+JSON.stringify(r));
     else expect(r.destroyed&&r.distance<2&&r.wheels===0,'High speed contact did not hit the bed');
     results.push([id,v,round(r.peak*1000),round(r.travel*1000),round(r.roll*1000),r.destroyed])
    }finally{pad.y=0;cars.splice(cars.indexOf(c),1);vehicle=null}
 }
 expect(!Kerbs.allowed({def:drivingProfiles[2],grounded:true,y:0,sp:1,slip:0,vx:0,vz:0},bed),'Low coupe gets an off-road pass');
 run(4,4,.12);run(26,5,.1,true);run(7,6,.1);run(4,24,.02);
 draw();return {beds:beds.length,results}
}

function checkPatchForces({expect,draw,click,tap}){
 beginGame(false,0,true);closeSheet(false);leaveLook(false);
 const gp=Circuits.gp,p=gp.at(121),weather=BasinRain.mode(),aids=Tyres.mode;
 const results={};warpDistrict(gp.pin);setHour(12,true);BasinRain.choose(1);draw();
 const reset=(id,v,m,d=0)=>{
   const x=p.x+cos(p.a)*d,z=p.z+sin(p.a)*d;
   const c=vehicle=addCar(x,z,p.a,0x1eedcb,id,false,false);
   c.y=p.y;c.sp=v;Tyres.reset(c);while(Tyres.mode!==m)Tyres.cycle();
   return c
 };
 const run=(id,v,duration,gas,turn,m=0,hand=false,offset=0,fps=60)=>{
   const c=reset(id,v,m,offset),events=new Set(),splits=[];
   let maxSlip=0,util=0,drive=0,maxTurn=0,top=0,gears=new Set(),lastRev=0,drop=0,rear=0,front=0,load=0;
   try{
     if(hand)pressed.add('Space');
     pad.y=-gas;pad.x=turn;
     for(let i=0;i<round(duration*fps);i++){
       drivePhysics(c,1/fps,0);const state=c.dynamics;
       if(c.sp*3.6>=(splits.length+1)*100)splits.push(+((i+1)/fps).toFixed(2));
       for(const k of ['spin','lock','slide','push','tc','abs'])if(state[k])events.add(k);
       maxSlip=max(maxSlip,abs(c.slip));maxTurn=max(maxTurn,abs(c.a-p.a));top=max(top,c.sp);
       for(const w of c.wheels){
         if(w.cap){util=max(util,hypot(w.fx,w.fy)/w.cap);drive=max(drive,abs(w.drive)/w.cap/c.def.r)}
         if(w.front)front=max(front,abs(w.drive));else rear=max(rear,abs(w.drive))
       }
       if(c.wheels.length===4)load=max(load,abs(c.wheels[2].load-c.wheels[3].load));
       drop=max(drop,lastRev-state.rev);lastRev=state.rev;gears.add(state.gear);
       if(gas<0&&c.sp<.1)break
     }
     expect(c.wheels.every(w=>[w.alpha,w.slip,w.load,w.fx,w.fy,w.turn,w.omega,w.phase].every(Number.isFinite))&&util<=1.0001,'Patch force outside circle '+[id,util]);
     if(m!==2)expect(drive<=.974,'Unrestricted assisted throttle '+[id,drive]);
     return {id,c,events,util,drive,maxTurn,maxSlip,top,drop,gears,front,rear,load,splits}
   }finally{pad.y=pad.x=0;pressed.delete('Space');vehicle=null;cars.splice(cars.indexOf(c),1)}
 };
 try{
   // Match the inside/outside tyre angles to a common turning centre.
   // The rear wheels stay aligned with the body but still resist slip.
   const corner=run(0,3,.45,0,.8).c,mirror=run(0,3,.45,0,-.8).c;
   const [left,right,rl,rr]=corner.wheels;
   expect(right.turn>left.turn&&left.turn>0&&rl.turn===0&&rr.turn===0,'Front rack and rear axle');
   const radius=w=>corner.def.axle/Math.tan(w.turn)+w.x;
   expect(abs(radius(left)-radius(right))<.0001&&abs(right.turn+mirror.wheels[0].turn)<.0001,'Ackermann steering differs inside vs outside both ways');
   const bite=run(0,55/3.6,.30,0,.42).c,traction=bite.wheels;
   expect(bite.dynamics.yaw>.38&&bite.dynamics.yaw<.44&&traction.every(w=>w.fy*w.alpha<=0)&&
     traction.slice(2).every(w=>abs(w.fy)>10),'Road tyre response and rear slip opposition '+bite.dynamics.yaw);
   results.steering={inside:right.turn,outside:left.turn,yaw30:bite.dynamics.yaw};
   const assisted=run(22,0,1,1,0),pro=run(22,0,1,1,0,2),kart=run(23,0,.95,1,0,2);
   expect(assisted.events.has('tc')&&!assisted.events.has('spin')&&pro.events.has('spin')&&pro.drive>1&&assisted.top>pro.top,'Launch control did not govern wheelspin');
   expect(kart.events.has('spin')&&kart.c.wheels[2].omega===kart.c.wheels[3].omega,'Kart live axle');
   const hard=run(29,23,.65,-1,0,2),absOn=run(29,23,.65,-1,0,1);
   expect(hard.events.has('lock')&&absOn.events.has('abs')&&!absOn.events.has('lock')&&hard.c.sp>absOn.c.sp,'Lock vs ABS');
   const drift=run(29,20,.65,.2,1,2,true),push=run(29,24,.85,0,1,2);
   expect(drift.events.has('slide')&&drift.maxSlip>2&&push.events.has('push')&&push.load>100,'Slide, understeer and lateral load transfer');
   const front=run(1,0,.7,1,0),rear=run(2,0,.7,1,0),all=run(28,0,.7,1,0);
   expect(front.front&&!front.rear&&!rear.front&&rear.rear&&all.front&&all.rear,'Drive selection');
   const cruise=run(24,20,1.85,.205,0);
   const car=vehicle=cruise.c,auto=car.dynamics,ratio=auto.gear;
   pad.y=-1;
   for(let i=0;i<17;i++)drivePhysics(car,1/60,0);
   pad.y=0;
   expect(auto.gear<ratio&&car.sp>22,'No automatic kickdown '+[ratio,auto.gear,car.sp]);
   const split=run(22,16,.1,.8,0,0,false,gp.width-1.13),mu=split.c.wheels.map(w=>w.mu);
   expect(split.c.wheels[0].bump===0&&split.c.wheels[1].bump>.007,'One-sided rumble strip '+JSON.stringify(split.c.wheels.map(w=>w.bump)));
   expect(mu[0]>mu[1]&&split.c.wheels[1].kind==='kerb'&&abs(split.c.wheels[2].drive)>abs(split.c.wheels[3].drive),'L/R traction split '+JSON.stringify(mu));
   const full=run(22,0,26,1,0),half=run(22,0,4,.5,0),ev=run(28,0,15,1,0);
   expect(full.gears.size===8&&full.drop>.055&&full.top>96.2&&half.top<full.top*.55&&ev.gears.size===1&&!ev.c.dynamics.shift,'Shift and EV behaviour');
   const fps=[30,60,120].map(h=>run(6,0,5,1,0,0,false,0,h).top);
   expect(max(...fps)-min(...fps)<1.32,'Integrator frame rate drift '+fps);
   // A level drum dyno. Hold the contact points fixed on dry asphalt,
   // apply full throttle, and let only the tyre solver update speed.
   for(const fps of [30,60,120]){
     const car=reset(6,34,1),key=(type,repeat=false)=>dispatchEvent(new KeyboardEvent(type,{code:'Space',repeat,bubbles:true,cancelable:true}));
     try{
       for(let cycle=0;cycle<2;cycle++){
         key('keydown');let lost=0;
         for(let i=0;i<3*fps;i++){
           if(i%9===8)key('keydown',true);
           drivePhysics(car,1/fps,0);
           if(i>=fps*.1&&(!car.dynamics.hand||car.dynamics.handPressure!==1||!car.wheels.some(w=>w.clamped)||car.wheels.some(w=>w.clamped&&w.omega!==0)))lost++
         }
         expect(!lost&&isDown('Space'),'Held Space failed '+[fps,cycle,lost]);
         key('keyup');drivePhysics(car,1/fps,0);
         expect(!car.dynamics.hand&&!car.dynamics.handPressure&&car.wheels.every(w=>!w.clamped),'Cable stuck '+[fps,cycle])
       }
     }finally{key('keyup');vehicle=null;cars.splice(cars.indexOf(car),1)}
   }
   const targets={2:[3.5,11.9],5:[2.9,8.8],6:[2.5,7.3,16.7],7:[3.3,12.2],
       22:[2.6,4.8,9.5],28:[2.8,9.7],29:[2.9,7.8],30:[5.5]};
   results.bench={};let tested=0;
   for(let id=0;id<=33;id++){
      if(id>=17&&id<=19)continue;
      const a=run(id,0,76,1,0,1),f=a.c.def,target=targets[id];
      expect(a.gears.size===f.gears&&abs(a.top-f.top)*3.6<.8,'Terminal speed or gear '+[id,a.top,f.top,a.gears.size,f.gears]);
      if(target){
        expect(target.every((v,i)=>abs(a.splits[i]-v)<(i?.45:.23)),'Acceleration curve '+[id,a.splits,target]);
        results.bench[id]=[...a.splits,round(a.top*3.6)]
      }
      tested++
   }
   results.models=tested;
   // Exercise real road samples, moving wheel patches and the draw list.
   // The lawn and paved shoulder are beside the Global Centre road.
   const savedMarks=roadTreads.splice(0),marks={};
   try{
      for(const [kind,action] of [['track','coast'],['track','lock'],['track','slip'],['gravel','lock'],['road','lock'],['dirt','lock'],['dirt','slip']]){
        const car=reset(24,18,0,kind==='gravel'?gp.width+3:0);
        try{
          if(kind==='dirt'||kind==='road')Object.assign(car,{x:kind==='dirt'?-894:-901,z:-3060,y:0,a:0});
          if(action==='lock')pressed.add('Space');
          if(action==='slip')car.slip=7;
          roadTreads.length=0;
          for(let i=0;i<26;i++)stepRoadCar(car,1/60,true,0);
          const color=kind==='gravel'?0x836341:kind==='dirt'?0xba9158:0x22232a;
          const traces=roadTreads.filter(q=>q.color===color);
          marks[kind+'-'+action]=traces.length;
          if(kind==='road')expect(traces.length===roadTreads.length,'Mud streak on a paved shoulder');
          expect(action==='coast'?!roadTreads.length:traces.length>4,
             'Surface or slip trace mismatch '+[kind,action,traces.length]);
          expect(traces.every(q=>q.w>.08&&q.d>.24&&abs(q.y-contactY(q.x,q.z,q.y))<.1),
             'Floating or broken tyre trace '+kind);
          if(kind==='track'&&action==='lock')draw();
          if((kind==='road'||kind==='dirt')&&action==='lock'){
            const before=sim,first=traces[0];
            try{
              expect(first.life===sim+60,kind+' skid lifetime');
              for(let j=0;j<180;j++){
                for(const w of car.wheels)Object.assign(w,{mark:true,ground:true,load:1000,kind,X:w.X+.35});
                tyreTrack(car)
              }
              sim+=59;drawTreads();
              expect(roadTreads.length>448&&roadTreads.includes(first),kind+' lost older marks under load');
              sim+=1;drawTreads();
              expect(!roadTreads.length,kind+' expired tread leak')
            }finally{sim=before}
          }
        }finally{pressed.delete('Space');vehicle=null;cars.splice(cars.indexOf(car),1)}
      }
      const car=reset(4,25,0);
      try{
        // Hold the axle rig on a dry test pad. Compare sustained steering
        // to losing lateral velocity at a low obstacle, using the real solver.
        pressed.add('KeyD');
        let raised=false,bank=0;
        for(let i=0;i<120;i++){
          drivePhysics(car,1/60,0);carBottom(car,1/60,true);
          bank=max(bank,abs(car.roll))
        }
        pressed.delete('KeyD');
        expect(bank<.25&&abs(car.a-p.a)>.3,'Trail scout tips on a flat turn '+[bank,car.a-p.a]);
        Tyres.trip(car,-9,0,true);
        for(let i=0;i<390;i++){
          drivePhysics(car,1/60,0);carBottom(car,1/60,true);
          if(car.wheels[1].load===0&&car.wheels[0].load>200&&car.wheels[1].omega>5)raised=true;
          bank=max(bank,abs(car.roll))
        }
        expect(raised&&bank>PI/2&&Tyres.bodyY(car)>car.y+car.def.w*.47&&abs(car.sp)<.1,
          'No wheel lift, supported rollover or side friction '+[raised,bank,car.sp]);
        draw();
        const before=[car.x,car.z,car.hull];
        pressed.add('KeyW');
        for(let i=0;i<45;i++){drivePhysics(car,1/60,0);carBottom(car,1/60,true)}
        draw();
        expect(car.wheels.every(w=>w.omega>14&&w.load===0&&w.fx===0&&w.fy===0&&!w.mark)&&
          car.dynamics.rpm>4500&&car.sp===0&&abs(car.roll)>=1.5,'Free axle, no traction or tread');
        results.trail={bank,rpm:car.dynamics.rpm,wheelRate:car.wheelRate,speed:car.sp};
        pressed.delete('KeyW');
        VehicleAssist.tick(1/60);
        expect(VehicleAssist.offer().includes('扶正'),'Overturned vehicle needs a recovery prompt');
        tap('KeyR');
        expect(!car.dynamics.tilt&&Tyres.bodyY(car)===car.y&&
          car.x===before[0]&&car.z===before[1]&&car.hull===before[2],
          'R should right the vehicle in place without repairing it or moving it')
      }finally{pressed.delete('KeyD');pressed.delete('KeyW');vehicle=null;cars.splice(cars.indexOf(car),1)}
   }finally{roadTreads.length=0;roadTreads.push(...savedMarks)}
   results.treads=marks;
   const cue=Circuits.profile(gp,drivingProfiles[22]);
   const dryCue=cue.guide(210,52),dry=run(22,0,1,1,0);BasinRain.choose(2);draw();
   const wetCue=cue.guide(210,52);
   expect(dryCue.bend&&dryCue.bend===wetCue.bend&&wetCue.target>0&&wetCue.target<dryCue.target*.85,'Wet advisory speed '+[dryCue.target,wetCue.target]);
   const wet=run(22,0,1,1,0);
   expect(rainPower()>.8&&wet.top<dry.top*.75&&wet.c.wheels[0].mu<dry.c.wheels[0].mu,'Wet grip is unchanged '+[rainPower(),wet.top,dry.top]);
   results.events=[...new Set([assisted,pro,hard,absOn,drift,push].flatMap(r=>[...r.events]))];
   results.kph=round(full.top*3.6);results.gears=full.gears.size;results.mu=mu.map(x=>+x.toFixed(2));
   results.fpsSpread=+(max(...fps)-min(...fps)).toFixed(3);return results
 }finally{
   while(Tyres.mode!==aids)Tyres.cycle();BasinRain.choose(weather);draw()
 }
}

function checkWheelPad(ops){
 return withPad(ops,({a,packet,btn,expect,draw})=>{
   const old=Tyres.mode,feedback=Controller.settings.feedback,pulses=[];
   Controller.settings.feedback=true;
   a.vibrationActuator={playEffect(type,options){pulses.push({type,...options})}};
   try{
      while(Tyres.mode)Tyres.cycle();
      btn(0);warpDistrict(Circuits.gp.pin);packet([],[],7,true);draw();
      btn(15);expect(gate==='cup'&&document.activeElement?.dataset.cup==='start','D-pad venue menu');
      btn(0);expect(race?.car.style===22,'Pad did not start F1');
      packet([],[],192,true);packet({7:.5},[],8,true);
      expect(inputY()>.38&&inputY()<.53&&!vehicle.dynamics.assist,'Analog pro mode');
      packet([7],[],42,true);
      expect(vehicle.dynamics.spin&&vehicle.sp>3,'Controller wheelspin');
      packet({7:.88,6:.71},[],5,true);
      expect(Controller.drive.throttle>.78&&Controller.drive.brake>.6&&vehicle.wheels.some(w=>w.brake>0&&w.drive>0),'Separate pedals');
      packet([7],[],48,true);packet([6],[],7,true);
      expect(vehicle.dynamics.lock&&vehicle.brake>0,'Lockup at full trigger');
      expect(pulses.length>0&&pulses.length<45&&pulses.every(p=>p.type==='dual-rumble'&&p.duration<80&&p.strongMagnitude+p.weakMagnitude>.05),'Missing or continuous rumble');
      const n=pulses.length;Controller.settings.feedback=false;packet([6],[],9,true);
      expect(n===pulses.length,'Vibration disabled');
      packet();btn(2);expect(race.me.speed===0&&vehicle.sp===0,'Controller reset');
      Tyres.cycle();packet([7],[],48,true);
      expect(vehicle.dynamics.assist&&!vehicle.dynamics.spin&&vehicle.dynamics.tc,'Assisted controller override');
      return {full:true,analog:true,tc:true,dual:true,pulses:n}
   }finally{
     Controller.settings.feedback=feedback;
     while(Tyres.mode!==old)Tyres.cycle();if(race?.cup)GrandPrix.quit(false)
   }
 })
}

// Exercise the actual hit boxes, with different touch contacts for the
// steering stick, throttle, brake and handbrake. No hardware controller.
function checkTouchCircuit({draw,expect,point,click}){
 const down=(id,n,x=0,y=0)=>{
    const b=point($(id)),touch=(type,dx=x,dy=y)=>b.el.dispatchEvent(new PointerEvent(type,{
      pointerType:'touch',pointerId:n,isPrimary:n===12,clientX:b.x+dx,clientY:b.y+dy,bubbles:true,cancelable:true
    }));
    touch('pointerdown');return (type='pointerup',...offset)=>touch(type,...offset)
 };
 const action=s=>click(point($(s)).el);
 const choose=k=>click(point($('sheet').querySelector('[data-cup="'+k+'"]')).el);
 const advance=n=>{for(let i=0;i<n;i++)simulate(1/60);draw()};
 beginGame(false,0,true);closeSheet(false);warpDistrict(Circuits.kart.pin);draw();
 expect(touchUI&&!race&&!vehicle&&!$('cupInvite').hidden,'Kart invitation on foot');
 action('cupInvite');draw();choose('ride32');draw();choose('try');draw();syncUI();
 expect($('roadBrake').querySelector('span').textContent==='刹车'&&$('roadGas').textContent==='油门'&&
   !$('mobTalk').offsetWidth&&!$('fireTouch').offsetWidth,'Trial pedal labels');
 const shots=guard.shots,clip=guard.clip;
 const right=down('roadGas',12);advance(25);const moving=vehicle.sp;
 expect($('cross').hidden&&!handFire&&guard.shots===shots&&guard.clip===clip,'Practice has no crosshair or weapon fire');
 const stop=down('roadBrake',13);advance(6);
 expect(inputY()===-1&&vehicle.sp<moving-.15,'Trial brake ignored');
 stop();right();draw();
 expect(!inputY()&&vehicle.style===32&&!gate,'Trial brake latch');
 action('cupInvite');draw();choose('start');draw();
 expect(race?.circuit===Circuits.kart&&vehicle.style===32,'Electric kart start');
 for(const key of ['menu','reset','camera'])point($('cupView').querySelector('[data-ref="'+key+'"]'));
 const accelerator=down('cupGas',12);advance(236);
 const v=vehicle.sp;
 expect(vehicle.dynamics.assist&&inputY()===1&&v>2,'Automatic touch traction');
 useAt(W/2,H/2);
 expect($('cross').hidden&&!handFire&&!aiming&&guard.shots===shots&&guard.clip===clip,'Touch gas and reticle taps do not fire in a race');
 const turn=down('stick',13);
 turn('pointermove',0,-17);expect(!inputX()&&inputY()===1,'Vertical motion changed pedal');
 turn('pointermove',23,-17);
 advance(3);
 expect(inputX()>.23&&vehicle.steer>.15&&inputY()===1,'Gas plus steering');
 const brake=down('cupBrake',14);
 expect(inputY()===-1,'Stick cancelled foot brake');advance(8);
 expect(vehicle.sp<v-.1,'Pedal did not slow kart');
 brake();expect(inputY()===1,'Throttle lost after overlapping pedals');
 const lever=down('leap',15);
 expect(isDown('handbrake'),'Handbrake lost');
 advance(96);
 expect(vehicle.dynamics.hand&&vehicle.dynamics.handPressure===1&&vehicle.wheels.some(w=>w.clamped),'Held touch handbrake');
 lever();advance(1);
 expect(!vehicle.dynamics.hand&&!vehicle.dynamics.handPressure&&!isDown('handbrake')&&inputY()===1,'Release touch handbrake and keep gas');
 const second=down('leap',16);advance(8);
 expect(vehicle.dynamics.hand&&vehicle.dynamics.handPressure===1,'Re-apply handbrake');
 second('pointercancel');turn('pointercancel');accelerator('pointercancel');advance(2);
 expect(!isDown('Space','handbrake','gas','reverse')&&!inputY()&&!inputX(),'Touch stuck after pointercancel');
 const cam=modeCam;
 click(point($('cupView').querySelector('[data-ref="camera"]')).el);draw();
 expect(cam!==modeCam,'Touch camera');
 click(point($('cupView').querySelector('[data-ref="menu"]')).el);draw();
 choose('leave');draw();expect(!race&&!gate,'Touch exit');
 return round(v*3.6)
}

// Both paddocks can be reached in ordinary free roam. Use only actual drive
// and walk inputs once each subject is on the approach. No checkpoint warp.
function checkVenueAccess({draw,expect,tap,click}){
 const weather=BasinRain.mode(),aids=Tyres.mode,passes=[];
 beginGame(false,0,true);closeSheet(false);leaveLook(false);setHour(12,true);
 BasinRain.choose(1);
 while(Tyres.mode)Tyres.cycle();
 const shiling=[[8155,-11761,0],[8155,-11675,.26],[8154,-11669,.27],[8152,-11664,.27],[8148,-11660,.27],[8142,-11659,.27],[8134,-11659,.28]];
 const tianfu=[[34158,5064,0],[34435,5064,0],[34495,5064,3.5],[34514,5067,4.2],[34530,5076,5.2],[34539,5091,6.1],[34542,5110,7.1],[34542,5130,8],[34542,5344,8],[34539,5358,8],[34531,5368,8],[34520,5374,8],[34505,5376,8],[34460,5376,8],[34433,5376,8]];
 function pass(id,raw,reverse=false){
    const gp=raw===tianfu,pts=reverse?raw.slice().reverse():raw;
    const [x,z,y]=pts[0],a=atan2(pts[1][0]-x,z-pts[1][1]);
    const c=vehicle=addCar(x,z,a,0x28cdbc,id,false,false);
    c.y=y;c.grounded=true;Tyres.reset(c);
    let prev=c.y,jump=0,summit=c.y,base=c.y,steps=0,lane=0,crossed=false;
    const path=[];
    for(let i=1;i<pts.length;i++){
      const [x,z]=pts[i-1],[X,Z]=pts[i],n=ceil(hypot(X-x,Z-z)*2);
      for(let j=0;j<n;j++)path.push({x:mix(x,X,j/n),z:mix(z,Z,j/n)})
    }
    path.push({x:pts.at(-1)[0],z:pts.at(-1)[1]});
    let at=0;
    try{
       while(blip(c,path.at(-1))>1&&++steps<60*(gp?153:43)){
          while(at+1<path.length&&blip(c,path[at+1])<=blip(c,path[at]))at++;
          lane=max(lane,blip(c,path[at]));
          const limit=gp?8:4.8,v=abs(c.sp),target=path[min(at+(gp?14:9),path.length-1)];
          const aim=ang(c.a,atan2(target.x-c.x,c.z-target.z));
          pad.x=clamp(2*max(6,v)*sin(aim)/max(3,blip(c,target))/(2*c.def.steer),-1,1);
          pad.y=-clamp(.064+(limit-v)*.57,-1,1);
          stepRoadCar(c,1/60,true,0);
          if(hullInWater(c)||carWater(c))throw Error('Wet approach '+[id,c.x,c.y,c.z]);
          if(gp&&abs(c.x-Circuits.gp.ox)<1&&c.z<5100){
             expect(abs(c.y)<.22&&abs(contactY(c.x,c.z,8)-8.02)<.25,'Wrong underpass deck '+[c.x,c.z,c.y]);
             crossed=true
          }
          summit=max(summit,c.y);base=min(base,c.y);jump=max(jump,abs(c.y-prev));prev=c.y;
          if(c.locked>0||c.sp<-.2||c.dead||lane>3)break
       }
       expect(blip(c,path.at(-1))<1.1&&lane<2.9&&jump<.1&&!c.dead&&
         (gp?crossed&&summit-base>7.8:abs(summit-Circuits.kart.level)<.08&&base<.1),
         'Venue ramp '+[id,x,z,c.x,c.z,c.y,summit,base,jump,lane,at,steps]);
       passes.push([id,round(path.length*.5),round((summit-base)*100)/100,round(jump*1000)])
    }finally{
       pad.x=pad.y=0;cars.splice(cars.indexOf(c),1);vehicle=null
    }
 }
 try{
    pass(23,shiling);pass(33,shiling,true);
    BasinRain.choose(2);
    pass(0,shiling);pass(0,shiling,true);
    BasinRain.choose(1);
    pass(0,tianfu);pass(7,tianfu,true);
    for(const q of [Circuits.kart,Circuits.gp]){
       const dest=AtlasPlaces.site(q.pin),[x,z]=q===Circuits.kart?shiling[0]:tianfu[0];
       for(const route of [RouteLine.path({x,z,y:0,a:PI,sp:0},dest),RouteLine.cab({x,z,y:0,a:PI,sp:0},dest)]){
          const end=route?.pts.at(-1);
          expect(end&&hypot(end.x-dest.a,end.z-dest.b)<(q===Circuits.kart?14:34)&&abs(end.y-q.level)<.48,
            'Missing pit approach '+[q.key,end?.x,end?.z,end?.y])
       }
    }
    Object.assign(player,{x:8155,z:-11772,y:terrainDeck(8155,-11772)+.013,a:PI,p:-.15,ground:true,fly:false,vx:0,vy:0,vz:0,speed:0});
    driveCam=PI;draw();
    expect(!Circuits.near(),'Kart invitation too early');
    pad.y=-1;for(let i=0;i<round(60*40.3/footPace(true));i++)simulate(1/60);pad.y=0;draw();
    expect(Circuits.near()===Circuits.kart&&!$('cupInvite').hidden,'Walk into the Shiling kart club '+[player.x,player.z]);
    tap('KeyE');
    const cycle=()=>$('sheet').querySelector('[data-cup="level"]'),levels=new Set();
    for(let i=0;i<3;i++){levels.add(cycle().textContent);click(cycle())}
    expect(levels.size===3,'Three difficulties');
    click($('sheet').querySelector('[data-cup="leave"]'));
    const walked=round(player.z+11772);
    acceptChallenge(true);simulate(1/60);draw();
    const inProgress=guard.phase,t=guard.time;
    expect(inProgress!=='ready','Late arrival needs an active city challenge');
    tap('KeyE');click($('sheet').querySelector('[data-cup="try"]'));draw();
    pad.y=-1;for(let i=0;i<55;i++)simulate(1/60);pad.y=0;
    expect(Circuits.practice()===Circuits.kart&&vehicle.sp>2&&guard.time===t&&guard.phase===inProgress,'Late test drive interrupted');
    draw();tap('Key'+SceneKeys.label('ride','F'));simulate(1/60);
    expect(!vehicle&&guard.time>t&&guard.phase===inProgress,'Failed to resume challenge after leaving practice');
    return {passes,walked,levels:[...levels],restored:inProgress}
 }finally{
    pad.x=pad.y=0;BasinRain.choose(weather);
    while(Tyres.mode!==aids)Tyres.cycle();
    if(gate)closeSheet(false)
 }
}
