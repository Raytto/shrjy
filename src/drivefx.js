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
     wave([0,1,.47,.67,-.27,.34,.14,-.16,-.34,.06,.21,.07,-.119,.21,.034,-.019])
   ];
   roadCurve=wave([0,1,-.122,.183,-.038,.132,.091,-.034,.056,-.039,.019]);
   hum.s.setPeriodicWave(roadCurve);identity=null;stage=-1;loaded=0;revCode=-1
 }
 function characterize(c,t,cab,wet,idle=0){
    const rig=c?.support>0,id=c?.style??-1,m=c?hypot(c.sp||0,c.slip||0):0;
    const heavy=id>=8&&id<=11||id===14,cycle=id===15,ev=id===16;
    const sport=id===2||id===5||id===6||id===12;
    const peak=c?.def?.speed||24,gas=clamp(c?.engineLoad||0),v=clamp(m/peak/1.34);
    const pos=v*6.91,gear=c&&c.sp<-.23?-1:floor(pos)+1;
    const step=gear>=0?pos-floor(pos):clamp(m/10);
    const live=!!c&&!rig&&!cycle,run=clamp(m/36);
    const load=clamp(.144+gas*.581+.233*run+idle*.225);
    const flex=sin(18*t)*.83+sin(31.9*t)*.79;
    const rev=clamp(mix(.081+v*.46,.258+.632*step,clamp(pos))+.122*gas+.117*idle+flex*.0048);
    const f=ev?178+v*381:heavy?27+rev*62+flex*.73:sport?44+(id===5?121:143)*rev+flex:34+rev*95+flex;
    const on=!!c&&!rig&&c.grounded!==false;
    const water=clamp((c?.soak||0)*1.82+wet);
    const speed=on?clamp(m/19):0;
    const gravel=c&&c.x<west&&typeof Peak!=='undefined'&&!Peak.roadAt(c.x,c.z);
    const slide=on&&!cycle?clamp((c.sliding||0)*3.35+max(0,abs(c.slip||0)-1.7)*.139+(c.brake>.04&&m>8?.12:0)):0;
    const revGain=(.066+load*.169+(sport?.027:0))*(cab?.88:1);
    const out={id,gear,curve:rig?4:ev?3:heavy?2:sport?1:0,load,rev,f,
      motor:live?revGain*(ev?.37:1):0,hz:ev?96+v*121:f*(sport?1.493:heavy?.731:1.012),
      hum:live?(ev?.028:heavy?.183:sport?.132:.121)*(.76+.48*load):0,
      cutoff:(heavy?169:sport?284:ev?570:211)+(heavy?367:ev?686:625)*load+(cab?0:76),
      tyres:speed*(cycle?.058:.103+water*.146+(gravel?.129:0))*(cab?.76:1),roadHz:gravel?391:546+water*1055+v*289,
      skid:slide*clamp(m/8)*(heavy?.09:.135)*(1-water*.39),skidHz:(sport?1160:heavy?754:991)+184*slide+164*sin(t*4.67)+64*sin(t*18.12),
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
    return out
 }
 function bystander(c,t){
   const eye=c||player,angle=c?driveCam:eye.a;
   const ax=cos(angle),az=sin(angle);
   let loud=0,pan=0,shift=0;
   if(!c?.rig&&eye.y<12)for(const car of cars){
      if(car===c||car.dead||car.style===15||abs(car.sp)<3.8)continue;
      const dx=car.x-eye.x,dz=car.z-eye.z;
      if(dx*dx+dz*dz>992||abs(car.y-eye.y)>5)continue;
      const d=hypot(dx,dz)+.58,vel=(dx*(car.sp*sin(car.a)-(c?c.sp*sin(c.a):0))+dz*(-car.sp*cos(car.a)+(c?c.sp*cos(c.a):0)))/d;
      const v=(1-clamp(d/31))**2*(.34+.66*clamp(abs(vel)/18))*(car.def.mass>=1.6?1:.72);
      if(v<=loud)continue;
      loud=v;pan=clamp((dx*ax+dz*az)/d,-.92,.92);shift=clamp(-vel/29,-1,1)
   }
   set(pass.gain,loud*(c?.091:.222),t,.137);set(pass.rate,1+.133*shift,t,.063);set(pass.filter.frequency,488+155*shift+230*loud,t,.113);
   if(pass.p)set(pass.p,pan,t,.102)
 }
 function update(c,t,wet){
   if(!ac||!master||!motor)return;
   if(ctx!==ac)setup();
   const was=identity,simNow=sim;
   if(was!==c||airAt>t){identity=c;stage=-1;mountedAt=t;bumpsAt=brakeAt=t;loaded=0}
   const p=characterize(c,t,modeCam===1,wet,clamp(1-(t-mountedAt)/.42));
   if(p.curve!==revCode){revCode=p.curve;motor.s.setPeriodicWave(driveCurve[revCode])}
   const shift=p.gear>1&&stage>0&&stage!==p.gear&&c&&!c.rig&&p.id!==15&&p.id!==16&&p.load>.5&&t-airAt>.24;
   if(shift){
      airAt=t;
      if(stage<p.gear){hiss(1374,424,.184,.115);tone(147,72,.156,.061,'sine')}
   }
   stage=p.gear;
   if(c&&!c.rig){
      if([8,9,10,11,14].includes(p.id)&&loaded>4&&p.speed<4&&t>brakeAt){
         hiss(1993,1221,.73,.136,.012,true);brakeAt=t+1.48
      }
      if(p.id===15&&p.speed>1.84&&t>brakeAt){
         hiss(2537,1347,.104,.067,0,true);tone(495,376,.061,.022,'triangle');brakeAt=t+max(.105,1.42/p.speed)
      }
      const bump=abs(c.heave||0);
      if(c.grounded&&bump>.047&&t>bumpsAt&&p.speed>3){
         tone(111,43,.172,min(.21,.066+bump*.85));hiss(447,116,.215,.144);bumpsAt=t+.197
      }
   }
   loaded=p.speed;
   set(motor.s.frequency,p.f,t,shift?.059:.087);
   set(hum.s.frequency,p.hz,t,.066);
   set(motor.low.frequency,p.cutoff,t);
   set(hum.low.frequency,min(380,p.hz*2.91),t);
   set(motor.g.gain,p.motor*(shift?.43:1),t,shift?.028:.083);
   set(hum.g.gain,p.hum,t);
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
 return {update,horn,characterize}
})();
