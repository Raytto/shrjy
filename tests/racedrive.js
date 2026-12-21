// Test-only driver. Send steering and throttle through the same pad as the
// touch controls. No test step writes the car's pose or its lap counter.
function driveCupLaps(frames=60*260) {
  let high=0, low=0, uphill=0, downhill=0, lost=0;
  try {
    for(let i=0;i<frames && !paused && !race.finished;i++){
      const c=vehicle, speed=abs(c.sp), look=3.2+speed*.46;
      const h=GlobalTrack.near(c.x,c.y,c.z), aim=GlobalTrack.at(h.s+look);
      const e=ang(c.a,atan2(aim.x-c.x,c.z-aim.z));
      const rate=clamp(2.082-.031*speed,.91,2.096)*c.def.steer;
      pad.x=clamp(2*max(6,speed)/look*sin(e)/rate,-1,1);
      const feed=(.095*speed+7*sin(c.roadAngle))/(c.def.accel*(1-.23*clamp(speed/c.def.speed)));
      pad.y=-clamp(feed+(14-speed)*.19,.03,1);
      simulate(1/60);
      if(race.me.offRoute)lost++;
      uphill=max(uphill,c.roadAngle);downhill=min(downhill,c.roadAngle);
      // The same plan position is traversed on two different levels.
      if(hypot(c.x+809,c.z+2976)<3.5){
        if(c.y>6.4)high++;
        if(c.y<.5)low++;
      }
    }
  } finally {
    pad.x=pad.y=0;
  }
  return {high,low,uphill,downhill,lost};
}

function checkRaceDrive({draw,expect,stand,tap,click}) {
  beginGame(false,0,true);closeSheet(false);leaveLook(false);
  const dt=1/60;
  const key=(code,down=true,options={})=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',
    {code,bubbles:true,cancelable:true,...options}));
  const hold=(code,n,tick=simulate)=>{
    key(code);
    try {for(let i=0;i<n;i++)tick(dt)} finally {key(code,false)}
  };
  stand(-875,.24,-3061);
  key('KeyW');
  const pace=()=>{for(let i=0;i<45;i++)controlHero(dt);return player.speed};
  const walk=pace();
  expect(player.walking&&abs(walk-1.8)<.02,'W alone must walk');
  key('ShiftLeft');key('ShiftLeft',true,{repeat:true});
  const run=pace();
  expect(!player.walking&&abs(run-5.68)<.02,'Hold Shift to run');
  key('ShiftRight');key('ShiftLeft',false);
  expect(abs(pace()-run)<.02,'Right Shift remains held');
  key('ShiftRight',false);
  expect(abs(pace()-walk)<.02&&player.walking,'Releasing the last Shift restores walking during motion');
  tap('ShiftLeft');
  key('ShiftLeft');key('Digit1',true,{shiftKey:true});key('Digit1',false);key('ShiftLeft',false);
  expect(abs(pace()-walk)<.02,'A tap or shortcut must never latch running');
  key('KeyW',false);
  key('ShiftLeft');cancelInput();key('KeyW');
  expect(abs(pace()-walk)<.02,'Reset input clears sprint');
  key('KeyW',false);

  // Constant throttle on a level road isolates vehicle-specific acceleration
  // and speed limits without an obstacle or the end of the straight.
  let profiles=0;
  drivingProfiles.forEach((def,id)=>{
    if(!def)return;
    const c=vehicle=addCar(-875,-3056,0,0x2280af,id,false,false);
    const trial=code=>{
      c.sp=c.slip=c.a=c.steer=0;Tyres.reset(c);
      let first=0,half=0,maxUtil=0,driveFraction=0;
      // The W16 needs a longer run to settle above 400 km/h now that
      // power and drag, rather than a constant force, govern the approach.
      hold(code,60*(id===6?76:61),t=>{
        drivePhysics(c,t,0);
        if(!first)first=c.sp;
        if(!half&&c.sp>=def.top*.5)half=c.sp;
        for(const w of c.wheels){
          if(!w.cap)continue;
          maxUtil=max(maxUtil,hypot(w.fx,w.fy)/w.cap);
          driveFraction=max(driveFraction,abs(w.drive)/def.r/w.cap)
        }
      });
      return [first,c.sp,maxUtil,driveFraction,half,c.dynamics.gear];
    };
    const w=trial('KeyW'),up=trial('ArrowUp');
    expect(w[0]>0&&w[0]<w[4]&&abs(w[1]-def.top)<.27&&w[5]===def.gears,'Progressive full road power for style '+id+': '+w);
    expect(w[2]<=1.00001&&w[2]>.08&&w[3]<=.974&&w[3]>0,'Contact forces and assisted torque stay within grip '+id+': '+w);
    expect(abs(w[0]-up[0])+abs(w[1]-up[1])<1e-7,'ArrowUp differs from W for style '+id);
    profiles++;
    cars.splice(cars.indexOf(c),1);vehicle=null;
  });
  const rigsTested=[];
  let glide;
  for(const [support,wyrm,top] of [[1,false,28],[2,false,45],[3,false,88],[2,true,78]]){
    const trial=code=>{
      const c=vehicle={rig:true,support,wyrm,x:0,z:seaStart+810,y:64,a:PI,turn:0,trip:0,locked:0};
      RigRide.mount(c,true);
      hold(code,300,t=>RigRide.update(c,t));
      const cruise=c.sp;
      if(wyrm){
        const y=c.y;
        key('KeyC');
        try {hold(code,120,t=>RigRide.update(c,t))} finally {key('KeyC',false)}
        const drop=y-c.y;
        expect(c.sp>cruise+58&&c.sp<=138.01&&drop>9&&drop<12,'W+C and Up+C glide faster than cruise with a shallow descent');
        glide={speed:c.sp,drop};
      }
      vehicle=null;return cruise;
    };
    const w=trial('KeyW'),up=trial('ArrowUp');
    expect(abs(w-top)<.2 && abs(w-up)<1e-6,'Full throttle for support '+support+': '+[w,up]);
    rigsTested.push(round(w));
  }

  const bus=addCar(-897,-3020,0,0x358af7,8,false,false);
  stand(bus.x+3,bus.y,bus.z);board(bus);
  expect(vehicle===bus && GrandPrix.near(),'Bring a city bus into the paddock');
  const nose=bus.def.d*.5-bus.def.w*.37;
  const wall=piece(null,'wall',bus.x+1.29,bus.y+1,bus.z+nose*.5,.15,2,.14,0x556688);
  const side=x=>chassisContact(bus,bus.x+x,bus.z,0,1,nose,bus.a);
  expect(side(.09)?.o===wall && !side(-.09),'Detect a narrow post beside the rear axle and permit steering away');
  setHidden(wall);
  const raceAction=id=>click(document.querySelector('[data-cup="'+id+'"]'));
  tap('KeyE');raceAction('start');
  expect(race.cup && race.car===bus && race.riders.length===9,'Keep the same bus on entry');
  expect(race.riders.every(p=>p.me||!nearCarBody(bus,p.car,bus.x,bus.z,sin(bus.a),cos(bus.a))),'Long driver overlaps a starting-grid car');
  const grid={...bus,susp:[...bus.susp],dynamics:{...bus.dynamics},wheels:bus.wheels.map(w=>({...w}))};
  hold('KeyW',240);
  const first={x:bus.x,z:bus.z,a:bus.a,sp:bus.sp};
  expect(race.started && abs(bus.a-grid.a)<1e-8 && bus.sp>3&&bus.sp<=bus.def.pull,'No steering without direction input '+[race.started,bus.a,grid.a,bus.sp,bus.def.pull]);
  // The outside rail used to be demolished by the unsteered bus.
  // Reach it in a live race, retain the last valid position and test a
  // separate off-course drive on unobstructed grass beyond the rail.
  const railCount=()=>parts.filter(o=>o.raceRail&&!o.dead).length;
  const count=railCount();
  key('KeyW');
  try{
    for(let i=0;i<420&&bus.hull===bus.hullMax;i++)simulate(dt)
  }finally{key('KeyW',false)}
  draw();
  const p=race.me, lateral=abs(p.d), before=p.progress;
  expect(lateral>4&&lateral<8.3&&!p.offRoute&&abs(bus.a-grid.a)<.001&&abs(bus.steer)<1e-8&&
    bus.hull<bus.hullMax&&bus.y>.2&&railCount()===count,'Unsteered bus broke through the first safety rail '+[lateral,p.offRoute,bus.a-grid.a,bus.steer,bus.hull,bus.hullMax,bus.y,railCount(),count]);
  Object.assign(bus,{x:-901,z:-3060,a:grid.a,y:0,sp:8,slip:0,vx:0,vz:0,spin:0});
  Tyres.reset(bus);
  const offX=bus.x,offZ=bus.z;
  hold('KeyW',12);
  expect(p.offRoute&&abs(p.d)>10&&hypot(bus.x-offX,bus.z-offZ)>1&&p.progress===before&&abs(bus.a-grid.a)<.001,
    'Drive on grass without automatic pullback, steering or scoring');
  expect(race.riders.every(q=>q.me||q.progress>0),'All eight rivals still follow the track '+JSON.stringify(race.riders.map(q=>[q.bib,round(q.progress*10),round(q.speed*10),round(q.d*10),round((q.lane||0)*10)])));
  const read=name=>$('cupView').querySelector('[data-ref="'+name+'"]');
  draw();
  expect(+read('rank').textContent===race.place &&
    +read('lap').textContent===1 && +read('speed').textContent===speedKmh(vehicleSpeed(bus)) &&
    read('clock').textContent!=='00:00.00','Live race rank, lap, speed and timer');
  const reset=()=>tap('KeyR');
  reset();
  expect(bus.sp===0 && !p.offRoute && p.progress===before && abs(bus.y-.24)<.04,'Manual reset to the last valid road position');
  const skip=GlobalTrack.at(.76*GlobalTrack.length);
  Object.assign(bus,{x:skip.x,y:skip.y,z:skip.z,a:skip.a});
  simulate(dt);
  expect(p.offRoute && p.progress===before && race.lap===1 && !race.finished,'A shortcut across the course cannot advance a sector');
  reset();
  hold('ArrowDown',82);
  expect(bus.sp< -1 && p.progress<before-1 && race.lap===1,'Reverse under the same physics without gaining a lap');
  reset();
  const a=bus.a;
  key('ArrowRight');hold('ArrowUp',73);key('ArrowRight',false);
  expect(bus.sp>1 && bus.a>a+.05,'Arrow controls change speed and heading');
  reset();
  const oldTouch=touchUI;
  try{
    touchUI=true;draw();
    const press=type=>$('cupGas').dispatchEvent(new PointerEvent(type,{pointerId:71,bubbles:true,cancelable:true}));
    press('pointerdown');simulate(dt);
    expect(inputY()===1 && bus.sp>0,'Touch pedal provides full power');
    press('pointercancel');
    expect(inputY()===0,'Touch cancellation releases the throttle');
  } finally {touchUI=oldTouch;draw()}
  reset();
  const levels=driveCupLaps();
  expect(levels.high>0 && levels.low>0 && levels.uphill>.13 && levels.downhill<-.13 && !levels.lost,
    'Bus must climb the ramps and pass beneath the same crossing: '+JSON.stringify(levels));
  expect(race.finished && race.lap===2 && race.time>race.lastLap && race.lastLap>0 &&
    race.place>0 && race.place<=9 && gate==='cup','Classify the bus after two driven laps');
  const time=race.time,place=race.place;
  raceAction('leave');
  expect(!race && vehicle===bus && !cars.some(c=>c.cupBot),'Return the bus to the city');
  // Repeat the identical unsteered launch in ordinary driving, this time
  // using ArrowUp. The race begins on the tick that the countdown expires.
  Object.assign(bus,grid);
  const pitch=player.p;
  hold('ArrowUp',60,t=>{tickInput(t);stepRoadCar(bus,t,true,0)});
  expect(abs(bus.a-first.a)+abs(bus.sp-first.sp)+hypot(bus.x-first.x,bus.z-first.z)<1e-6 &&
    player.p===pitch,'Free and race driving must agree without moving the camera');
  return {run,walk,profiles,rigsTested,glide,lateral,place,time,levels};
}
