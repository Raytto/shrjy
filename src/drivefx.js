// Synthesised vehicle mix. Levels are sampled from the same road, tyre contact,
// speed, rev band and weight data that drive the instruments.
const DriveTone=(()=>{
 let tyres,skid,air,pass,driveCurve,roadCurve,identity=null,stage=0,loaded=0,airAt=-1,brakeAt=0,bumpsAt=0,ctx=null,mountedAt=0,revCode=0;
 const set=(p,n,t,d=.084)=>p.setTargetAtTime(n,t,d);
 function setup(){
   ctx=ac;
   const stream=(type,f,q,pan=false)=>{
     const s=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
     s.buffer=noiseBuffer;s.loop=true;filter.type=type;filter.frequency.value=f;filter.Q.value=q;
     gain.gain.value=0;let p=pan&&ac.createStereoPanner?.();
     s.connect(filter);filter.connect(gain);if(p){gain.connect(p);p.connect(master)}else gain.connect(master);
     s.start(0,.17+Math.random()*1.37);
     return {filter,gain:gain.gain,p:p?.pan,rate:s.playbackRate}
   };
   tyres=stream('bandpass',499,.83);skid=stream('bandpass',1222,5.97);air=stream('lowpass',310,.51);pass=stream('bandpass',477,1.62,true);
   const wave=a=>ac.createPeriodicWave(new Float32Array(a.length),Float32Array.from(a));
   driveCurve=[
     wave([0,1,.42,.083,-.36,.099,.31,.079,-.09,.08,.14,-.06,.065,.07,0,.035,.075]),
     wave([0,.47,1,-.33,.24,-.41,.055,.2,.156,.14,-.1,-.076,.185,.018,.09,.08,.03,-.054]),
     wave([0,1,.28,.59,-.43,.21,.07,-.15,-.087,.127,0,.046,.018,-.016]),
     wave([0,1,-.046,.134,-.04,.036,0,.009]),
     wave([0,1,.14,-.312,.21,.25,-.12,.075,-.08,.05,-.09]),
     wave([0,.51,.91,.214,.45,-.15,.28,.106,-.21,.085,.043,-.072,.049]),
     wave([0,1,.47,.67,-.27,.34,.14,-.16,-.34,.06,.21,.07,-.119,.21,.034,-.019]),
     wave([0,.84,.39,-.09,.74,.098,-.142,.32,.12,-.24,.065,.02,-.116,-.009,.03,.041]),
     wave([0,.72,1,.133,.37,.207,.015,-.201,.182,-.004,.053,.13,.045,.012]),
     wave([0,1,.924,.26,-.55,.107,.123,-.21,.213,.084,-.042,.091,.04,-.085,.021,.03]),
     wave([0,1,.67,.521,.495,-.172,.22,-.123,.061,.087,.034,.026]),
     wave([0,.93,.546,.721,.109,.571,.587,.294,.175,-.119,-.307,.047,.113,-.123,.121,.069]),
     wave([0,1,.093,.018,.109,.029,.065,.018,-.018,.058]),
     wave([0,1,.18,-.056,.043,.012,-.013]),
     wave([0,.95,.74,.35,-.19,.27,.098,.015,.092,.04,.027]),
     wave([0,.76,.89,-.17,.58,.41,-.15,.37,.1,.28,.08,-.1,.12,.055,.089,-.076,.043,.051])
   ];
   roadCurve=wave([0,1,-.122,.183,-.038,.132,.091,-.034,.056,-.039,.019]);
   hum.s.setPeriodicWave(roadCurve);identity=null;stage=-1;loaded=0;revCode=-1
 }
 // Fundamental order, secondary order, amplitude, high-pass detail.
 // Orders multiply crank frequency. Traction motors use their rotor speed
 // and stay continuous through the entire range. No per-car audio assets.
 const voices={
    six:[0,1.51,3,.91,830],hybrid:[0,2,1,.64,666],boxer:[7,1.5,.995,1.07,1210],
    truck:[2,1,1.99,1.04,602],trail:[6,1.49,1.011,1,818],v12:[8,3,1.5,1.09,1900],
    w16:[9,2,1,1.15,1294],v8:[6,1,1.98,1.077,1044],bus:[2,1.5,.99,1.08,424],
    hydraulic:[2,1.921,1,1.01,508],rescue:[2,1.5,1.068,1.06,575],tracks:[2,1.13,2,1.12,591],
    patrol:[1,1.52,1,.917,971],van:[0,1.986,1,.93,591],fire:[2,1.148,1.5,1.12,479],
    moped:[3,5.56,.96,.42,963],sportbike:[5,2,1,.982,1750],twin:[6,1,.763,1.17,737],
    formula:[10,3,1.5,1.067,3300],kart:[11,1,2.015,.984,2510],club:[11,.974,.499,.857,1584],
    silk:[0,1.5,.978,.612,701],twelve:[8,1.5,1,.689,641],quad:[12,2.07,.509,.658,878],
    electric:[3,2.895,.641,.433,1000],dual:[12,2.52,.826,.53,1340],
    rosso:[8,2,1.007,1.052,1850],shuttle:[3,1.872,.569,.36,917],
    limo:[9,1.497,1,.569,633],ekart:[12,4.168,1.02,.61,1431]
 };
 function characterize(c,t,cab,wet,idle=0){
    const rig=c?.support>0,id=c?.style??-1,m=c?hypot(c.sp||0,c.slip||0):0;
    const heavy=id>=8&&id<=11||id===14,cycle=id===15,ev=!!c?.def?.ev||id===16,drive=c?.dynamics;
    const sport=id===2||id===5||id===6||id===12||id===22||id===29;
    const peak=c?.def?.speed||24,gas=clamp(c?.engineLoad||0),v=clamp(m/peak/1.34);
    const pos=v*6.91,gear=c&&c.sp<-.23?-1:drive?.gear??(ev?1:floor(pos)+1);
    const step=gear>=0?pos-floor(pos):clamp(m/10);
    const live=!!c&&!rig&&!cycle,run=clamp(m/36);
    const load=clamp(.144+gas*.581+.233*run+idle*.225);
    const flex=sin(18*t)*.83+sin(31.9*t)*.79;
    const rev=drive?.rev??clamp(mix(.081+v*.46,.258+.632*step,clamp(pos))+.122*gas+.117*idle+flex*.0048);
    const f=ev?178+v*381:heavy?27+rev*62+flex*.73:sport?44+(id===5?121:143)*rev+flex:34+rev*95+flex;
    const on=!!c&&!rig&&c.grounded!==false;
    const water=clamp((c?.soak||0)*1.82+wet);
    const speed=on?clamp(m/19):0;
    const gravel=drive?c.wheels.some(w=>w.kind==='dirt'||w.kind==='gravel'):c&&(c.x<west||c.x>=east)&&typeof Peak!=='undefined'&&!Peak.roadAt(c.x,c.z)&&!CDRoads.onRoad(c.x,c.z,c.y);
    const slide=on&&!cycle?max(c.railRub||0,drive?.skid??clamp((c.sliding||0)*3.35+max(0,abs(c.slip||0)-1.7)*.139+(c.brake>.04&&m>8?.12:0))):0;
    const revGain=(.066+load*.169+(sport?.027:0))*(cab?.88:1);
    const out={id,gear,curve:rig?4:ev?3:heavy?2:sport?1:0,load,rev,f,
      motor:live?revGain*(ev?.37:1):0,hz:ev?96+v*121:f*(sport?1.493:heavy?.731:1.012),
      hum:live?(ev?.028:heavy?.183:sport?.132:.121)*(.76+.48*load):0,
      cutoff:(heavy?169:sport?284:ev?570:211)+(heavy?367:ev?686:625)*load+(cab?0:76),
      tyres:speed*(cycle?.058:.103+water*.146+(gravel?.129:0))*(cab?.76:1),roadHz:gravel?391:546+water*1055+v*289,
      skid:slide*(drive?.spin?.86:clamp(m/8))*(heavy?.09:.135)*(1-water*.39),skidHz:(sport?1160:heavy?754:991)+184*slide+164*sin(t*4.67)+64*sin(t*18.12),
      draft:rig&&c.support>=2?.082*v:run**1.3*(cab?.121:.18),edge:319+v*423+(cab?0:252),speed:m};
    if(c?.def?.motorbike){
       const tour=id===21,beat=sin(18.7*t)+.41*sin(39.1*t);
       out.curve=tour?6:5;
       out.f=tour?29+67*rev+beat*1.61:68+202*rev+flex;
       out.hz=out.f*(tour?.81:1.51);
       out.motor=revGain*(tour?1.15+beat*.119:1.041);
       out.hum=(tour?.164:.079)*(.78+.47*load);
       out.cutoff=tour?314+476*load:536+1256*load;
       out.draft=.182*run**1.29;out.tyres*=.67
    }
    const sound=live&&voices[c.def?.voice];
    if(sound){
      const [curve,order,sub,gain,filter]=sound;
      const rot=(drive?.rpm??c.def.limit*rev)/60,osc=ev?rot:max(c.def.limit*.00191,rot);
      const variation=ev?.12:id===21?1.82:c.def.kart?2.14:heavy?1:.63;
      const shift=drive?.shift>0,cut=shift?.54:rev>.99?.88+.1*cos(t*112):1;
      const on=ev?clamp(v*4+.78*gas):1;
      out.curve=curve;
      out.f=max(20,(ev?94:0)+osc*order+variation*flex);
      out.hz=max(22,(ev?56:0)+osc*sub+variation*.35*sin(26*t));
      out.motor=revGain*gain*cut*on;
      out.hum=on*gain*(ev?.052:heavy?.192:c.def.open?.078:.123)*(.64+load*.54);
      out.cutoff=max(out.f*1.28,116+filter*(.28+load*.91)*(cab?.829:1));
      if(shift)out.hum*=.63;
      if(drive?.lock)out.skidHz*=.83;
      if(drive?.spin)out.skidHz*=1.14;
      if(c.wheels?.some(w=>w.kind==='kerb')){out.roadHz=236+v*175;out.tyres*=1.51}
    }
    // Resonator, sport and high-flow options. Preserve engine firing
    // order; vary attenuation, overtones, pulse and response to throttle.
    const kit=!ev&&live&&c.mods?.exhaust;
    if(kit===1){
       out.curve=13;out.motor*=.65;out.hum*=.73;out.cutoff=max(110,out.cutoff*.63)
    }else if(kit===2){
       out.curve=14;out.motor*=1.013+load*.103;
       out.hum*=1.26+.07*sin(t*26+rev*7);out.cutoff*=1.08
    }else if(kit===3){
       out.curve=15;out.motor*=1.31+load*.24+.066*sin(t*89)*sin(t*41);
       out.hum*=1.09;out.cutoff=min(7800,out.cutoff*(1.34+.63*load)+240)
    }
    // A stalled car can still have tyre, wind and brake sounds.
    const power=c?.motorEnergy===0||c?.motorHold?0:(c?.motorPower??1);
    out.motor*=power;out.hum*=power;
    if(!power)out.load=out.rev=0;
    return out
 }
 function bystander(c,t){
   const eye=c||player,angle=c?driveCam:eye.a;
   const ax=cos(angle),az=sin(angle);
   let loud=0,pan=0,shift=0,band=488;
   if(!c?.rig)for(const car of cars){
      if(car===c||car.dead||car.style===15||car.motorEnergy===0||abs(car.sp)<3.8)continue;
      const dx=car.x-eye.x,dz=car.z-eye.z;
      if(dx*dx+dz*dz>992||abs(car.y-eye.y)>5)continue;
      const d=hypot(dx,dz)+.58,vel=(dx*(car.sp*sin(car.a)-(c?c.sp*sin(c.a):0))+dz*(-car.sp*cos(car.a)+(c?c.sp*cos(c.a):0)))/d;
      const v=(1-clamp(d/31))**2*(.34+.66*clamp(abs(vel)/18))*(car.def.mass>=1.6?1:.72);
      if(v<=loud)continue;
      loud=v;band=car.style===22?1436:car.def.kart?946:car.def.ev?699:car.def.mass>2?318:488;pan=clamp((dx*ax+dz*az)/d,-.92,.92);shift=clamp(-vel/29,-1,1)
   }
   set(pass.gain,loud*(c?.091:.222),t,.137);set(pass.rate,1+.133*shift,t,.063);set(pass.filter.frequency,band+155*shift+230*loud,t,.113);
   if(pass.p)set(pass.p,pan,t,.102)
 }
 // Street bikes keep their rack ID when claimed online. For unnumbered
 // bikes sample the stand or first position only once, never per pedal stroke.
 const chainNoise=new WeakMap();
 function rattles(c){
   if(!chainNoise.has(c)){
     const rack=c.originRack??c;
     const key=String(c.motorId??c.streetId??(typeof rack==='string'?rack:rack.x+','+rack.z));
     let hash=0;
     for(let i=0;i<key.length;i++)hash=(Math.imul(hash,31)+key.charCodeAt(i))>>>0;
     chainNoise.set(c,hash%3===0)
   }
   return chainNoise.get(c)
 }
 function update(c,t,wet){
   if(!ac||!master||!motor)return;
   if(ctx!==ac)setup();
   const was=identity,simNow=sim;
   if(was!==c||airAt>t){identity=c;stage=-1;mountedAt=t;bumpsAt=brakeAt=t;loaded=0}
   const p=characterize(c,t,modeCam===1,wet,clamp(1-(t-mountedAt)/.42));
   if(p.curve!==revCode){revCode=p.curve;motor.s.setPeriodicWave(driveCurve[revCode])}
   const shift=p.motor&&p.gear>0&&stage>0&&stage!==p.gear&&c&&!c.rig&&!c.def?.ev&&c.def?.gears>1&&t-airAt>.128;
   if(shift){
      airAt=t;
      if(stage<p.gear){
         const fast=c.def.spring>=36;
         hiss(fast?1813:1187,424,fast?.077:.151,.118*p.load);tone(147,72,fast?.093:.137,.067*p.load,'sine')
      }else tone(p.f*.8,p.f*1.17,.116,.04,'triangle')
   }
   stage=p.gear;
   if(c&&!c.rig){
      if([8,9,10,11,14].includes(p.id)&&loaded>4&&p.speed<4&&t>brakeAt){
         hiss(1993,1221,.73,.136,.012,true);brakeAt=t+1.48
      }
      if(p.id===15&&p.speed>1.84&&t>brakeAt&&rattles(c)){
         hiss(2537,1347,.104,.067,0,true);tone(495,376,.061,.022,'triangle');brakeAt=t+max(.105,1.42/p.speed)
      }
      const bump=abs(c.heave||0);
      if(c.grounded&&bump>.047&&t>bumpsAt&&p.speed>3){
         tone(111,43,.172,min(.21,.066+bump*.85));hiss(447,116,.215,.144);bumpsAt=t+.197
      }
   }
   loaded=p.speed;
   set(motor.s.frequency,p.f,t,shift?.023:c?.def?.open?.031:.063);
   set(hum.s.frequency,p.hz,t,.066);
   set(motor.low.frequency,p.cutoff,t);
   set(hum.low.frequency,min(380,p.hz*2.91),t);
   set(motor.g.gain,p.motor*(shift?.43:1),t,!p.motor?.022:shift?.028:.083);
   set(hum.g.gain,p.hum,t,p.hum?.08:.022);
   set(tyres.gain,p.tyres,t);set(tyres.filter.frequency,p.roadHz,t,.11);
   set(skid.gain,p.skid,t,.067);set(skid.filter.frequency,p.skidHz,t);
   set(air.gain,p.draft,t,.135);set(air.filter.frequency,p.edge,t,.154);
   bystander(c,t)
 }
 function horn(c){
   if(c?.def?.motorbike){
      const note=c.style===21?318:488;
      tone(note,note*.989,.286,.169,'triangle');tone(note*1.3,note*1.27,.241,.086,'square');return
   }
   if(c?.style===15){
      tone(1479,1475,.51,.168);tone(2226,2230,.368,.078);tone(1867,1864,.61,.156,'sine',.147);return
   }
   const low=c?.def?.mass>2,root=low?207:c?.style===5?386:339;
   tone(root,root*.981,.46,low?.25:.165,'triangle');tone(root*1.254,root*1.249,.398,.124,'square',.019);
   tone(root*2,root*2.003,.39,.053,'sine')
 }
 // A short throttle sweep uses the same oscillators and filters as the
 // installed exhaust. The preview is local and never alters the live car.
 let audition=null;
 function stopPreview(){
   const q=audition;if(!q)return;
   audition=null;
   const t=q.context.currentTime;
   q.bus.gain.cancelScheduledValues(t);q.bus.gain.setTargetAtTime(0,t,.012);
   for(const osc of q.sources)try{osc.stop(t+.055)}catch{}
 }
 function releasePreview(){
   const q=audition;
   if(!q?.held)return;
   q.held=false;
   // Keep the initial blip audible even on a very quick tap.
   const t=max(q.context.currentTime,q.began+.47);
   for(const [param,idle] of q.tail){
     if(param.cancelAndHoldAtTime)param.cancelAndHoldAtTime(t);
     else {param.cancelScheduledValues(t);param.setValueAtTime(param.value,t)}
     param.linearRampToValueAtTime(idle,t+.54)
   }
   q.bus.gain.setValueAtTime(.71,t+.3);q.bus.gain.linearRampToValueAtTime(0,t+.61);
   for(const osc of q.sources)osc.stop(t+.65)
 }
 function preview(style,mods,held=false){
   stopPreview();
   bootSound();
   const f=Tyres.tuned(style,mods);
   if(!ac||!master||!motor||!f||f.ev)return;
   if(ctx!==ac)setup();
   const t=ac.currentTime,bus=ac.createGain();
   const q=audition={bus,context:ac,sources:[],ended:0,held,began:t,tail:[]};
   bus.connect(master);
   bus.gain.setValueAtTime(0,t);bus.gain.linearRampToValueAtTime(.71,t+.04);
   if(!held){bus.gain.setValueAtTime(.71,t+1.09);bus.gain.linearRampToValueAtTime(0,t+1.38)}
   const sample=(rev,gas,dt)=>characterize({style,mods,def:f,grounded:false,engineLoad:gas,wheels:[],
      dynamics:{rpm:rev*f.limit,rev,gear:1,skid:0}},t+dt,false,0);
   const states=[[0,.16,.11],[.17,.28,.67],[.46,.63,.91],[.63,.789,.87],[.75,.68,.12],[1.02,.39,.04],[1.36,.17,.02]];
   if(held)states.splice(4,3,[.88,.89,.8],[1.12,.868,.61]);
   const frames=states.map(([dt,r,g])=>[dt,sample(r,g,dt)]);
   for(const low of [false,true]){
     const osc=ac.createOscillator(),lp=ac.createBiquadFilter(),g=ac.createGain();
     osc.setPeriodicWave(low?roadCurve:driveCurve[frames[0][1].curve]);lp.type='lowpass';lp.Q.value=.45;
     for(const [dt,v] of frames){
       const k=dt?'linearRampToValueAtTime':'setValueAtTime';
       osc.frequency[k](low?v.hz:v.f,t+dt);
       g.gain[k](low?v.hum:v.motor,t+dt);
       lp.frequency[k](low?min(380,v.hz*2.91):v.cutoff,t+dt)
     }
     if(held){
       const v=sample(.15,.02,1.65);
       q.tail.push([osc.frequency,low?v.hz:v.f],[g.gain,low?v.hum:v.motor],[lp.frequency,low?min(380,v.hz*2.91):v.cutoff])
     }
     osc.connect(lp);lp.connect(g);g.connect(bus);q.sources.push(osc);
     osc.onended=()=>{osc.disconnect();lp.disconnect();g.disconnect();
       if(++q.ended===2){bus.disconnect();if(audition===q)audition=null}};
     osc.start(t);if(!held)osc.stop(t+1.41)
   }
 }
 return {update,horn,characterize,preview,stopPreview,releasePreview}
})();
