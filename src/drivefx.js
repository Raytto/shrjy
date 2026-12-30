// Synthesised vehicle mix. Levels are sampled from the same road, tyre contact,
// speed, rev band and weight data that drive the instruments.
const DriveTone=(()=>{
 let tyres,skid,air,pass,driveCurve,roadCurve,identity=null,stage=0,loaded=0,airAt=-1,brakeAt=0,bumpsAt=0,ctx=null,mountedAt=0,revCode=0;
 let idleBike=null,mtSources=[],mtUntil=0,rkUntil=0;
 let rkBus=null,rkShaper=null,rkLp=null,rkOut=null,rkPan=null,rkFloor=null,rkSub=null,rkFloorLp=null,rkFloorG=null;
 let rkNext=0,rkCyl=0,rkPrevRpm=730,rkPopAt=0,rkDriveKey=-1,rkCurves=null,rkLastT=0,rkSmokeAt=0;
 let mtBus=null,mtShaper=null,mtEq=null,mtLp=null,mtOut=null,mtO1=null,mtO2=null,mtO3=null,mtG1=null,mtG2=null,mtG3=null;
 let mtAirBp=null,mtAirG=null,mtChopOsc=null,mtChopG=null,mtRaspBp=null,mtRaspG=null;
 let mtClG=null,mtClLfo=null,mtClLfoG=null;
 let mtNext=0,mtCyl=0,mtPrevRpm=1400,mtPopAt=0,mtStyle=-1,mtCurveKey='',mtGearPrev=0,mtBlipUntil=0;
 // 赛博出租 · Cybercab 独立纯电永磁电机嗡鸣总线（按需创建，默认绝对静音，仅车内开启“模拟声浪”后激活！）
 let cybLp=null,cybOut=null,cybFund=null,cybMain=null,cybHarm=null,cybAvas=null,cybFundG=null,cybMainG=null,cybHarmG=null,cybAvasG=null,cybPrevSp=0,cybUntil=0;
 const mtCurveCache={};
 const mtSpecs={
   46:{idle:1400,max:16500,angles:[90,200,90,340],gain:.52,baseLoad:.28},
   45:{idle:1550,max:8200,angles:[720],gain:.44,baseLoad:.26},
   41:{idle:1650,max:8800,angles:[720],gain:.40,baseLoad:.22},
   43:{idle:1350,max:10200,angles:[285,435],gain:.54,baseLoad:.30},
   44:{idle:1450,max:14000,angles:[240,240,240],gain:.52,baseLoad:.28}
 };
 const mtCurve=amt=>{
   const k=round(amt*10);
   return mtCurveCache[k]||(mtCurveCache[k]=rkWave(k/10))
 };
 const rkKits=[
   {gain:1,lp:1,drive:1,bark:1,pop:1},
   {gain:.68,lp:.6,drive:.72,bark:.55,pop:.25},
   {gain:1.14,lp:1.24,drive:1.22,bark:1.3,pop:1.45},
   {gain:1.32,lp:1.72,drive:1.55,bark:1.75,pop:2.15}
 ];
 const rkWave=amt=>{
   const n=1024,c=new Float32Array(n),den=Math.tanh(amt);
   for(let i=0;i<n;i++){const x=i*2/n-1;c[i]=(x>=0?Math.tanh(x*amt):Math.tanh(x*amt*.88))/den}
   return c
 };
 const set=(p,n,t,d=.084)=>p.setTargetAtTime(n,t,d);
 const wave=a=>ac.createPeriodicWave(new Float32Array(a.length),Float32Array.from(a));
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
     wave([0,.76,.89,-.17,.58,.41,-.15,.37,.1,.28,.08,-.1,.12,.055,.089,-.076,.043,.051]),
     wave([0,1,.57,.42,-.31,.26,.19,-.29,.2,.14,-.09,.08,.067,-.082,.062,.039,-.026])
   ];
   roadCurve=wave([0,1,-.122,.183,-.038,.132,.091,-.034,.056,-.039,.019]);
   hum.s.setPeriodicWave(roadCurve);identity=null;stage=-1;loaded=0;revCode=-1;
   rkOut=mtOut=cybOut=null;
 }
 function cyberBus(){
   cybLp=ac.createBiquadFilter();cybLp.type='lowpass';cybLp.frequency.value=1200;cybLp.Q.value=.72;
   cybOut=ac.createGain();cybOut.gain.value=0;
   cybLp.connect(cybOut);cybOut.connect(master);
   cybFund=ac.createOscillator();cybFund.type='sine';
   cybMain=ac.createOscillator();cybMain.type='sine';
   cybHarm=ac.createOscillator();cybHarm.type='triangle';
   cybAvas=ac.createOscillator();cybAvas.type='sine';
   cybFundG=ac.createGain();cybFundG.gain.value=0;
   cybMainG=ac.createGain();cybMainG.gain.value=0;
   cybHarmG=ac.createGain();cybHarmG.gain.value=0;
   cybAvasG=ac.createGain();cybAvasG.gain.value=0;
   cybFund.connect(cybFundG);cybFundG.connect(cybLp);
   cybMain.connect(cybMainG);cybMainG.connect(cybLp);
   cybHarm.connect(cybHarmG);cybHarmG.connect(cybLp);
   cybAvas.connect(cybAvasG);cybAvasG.connect(cybLp);
   cybFund.start();cybMain.start();cybHarm.start();cybAvas.start();cybPrevSp=0
 }
 // Synthesis uses persistent noise and oscillator sources only while in range.
 function cruiserBus(){
   rkCurves??=rkKits.map(k=>rkWave(3.1*k.drive));rkDriveKey=0;
   rkBus=ac.createGain();rkShaper=ac.createWaveShaper();rkShaper.curve=rkCurves[0];rkShaper.oversample='2x';
   rkLp=ac.createBiquadFilter();rkLp.type='lowpass';rkLp.Q.value=1.15;rkLp.frequency.value=1450;
   rkOut=ac.createGain();rkOut.gain.value=0;
   rkPan=ac.createStereoPanner?.()||null;
   rkBus.connect(rkShaper);rkShaper.connect(rkLp);rkLp.connect(rkOut);
   if(rkPan){rkOut.connect(rkPan);rkPan.connect(master)}else rkOut.connect(master);
   rkFloor=ac.createOscillator();rkSub=ac.createOscillator();
   rkFloorLp=ac.createBiquadFilter();rkFloorLp.type='lowpass';rkFloorLp.frequency.value=180;
   rkFloorG=ac.createGain();rkFloorG.gain.value=0;
   rkFloor.setPeriodicWave(wave([0,1,.58,.34,.22,.12,.08,.05]));rkSub.type='triangle';
   rkFloor.connect(rkFloorLp);rkSub.connect(rkFloorLp);rkFloorLp.connect(rkFloorG);rkFloorG.connect(rkBus);
   rkFloor.start();rkSub.start();rkNext=0;rkCyl=0;rkPrevRpm=730;rkPopAt=0;rkLastT=0;rkSmokeAt=0;
 }
 function bikeBus(){
   mtBus=ac.createGain();mtBus.gain.value=.88;
   mtShaper=ac.createWaveShaper();mtShaper.curve=mtCurve(2.6);mtShaper.oversample='2x';
   mtEq=ac.createBiquadFilter();mtEq.type='peaking';mtEq.frequency.value=165;mtEq.Q.value=.95;mtEq.gain.value=5.0;
   mtLp=ac.createBiquadFilter();mtLp.type='lowpass';mtLp.frequency.value=1600;mtLp.Q.value=.85;
   mtOut=ac.createGain();mtOut.gain.value=0;
   mtBus.connect(mtShaper);mtShaper.connect(mtEq);mtEq.connect(mtLp);mtLp.connect(mtOut);mtOut.connect(master);
   mtO1=ac.createOscillator();mtO2=ac.createOscillator();mtO3=ac.createOscillator();
   mtO1.setPeriodicWave(wave([0,.85,.72,.58,.46,.39,.28,.24,.19,.14,.11,.08]));
   mtO2.setPeriodicWave(wave([0,.42,.68,.95,.54,.48,.36,.28,.22,.16,.12,.09]));
   mtO3.type='sawtooth';
   mtG1=ac.createGain();mtG2=ac.createGain();mtG3=ac.createGain();
   mtG1.gain.value=0;mtG2.gain.value=0;mtG3.gain.value=0;
   mtO1.connect(mtG1);mtG1.connect(mtBus);mtO2.connect(mtG2);mtG2.connect(mtBus);mtO3.connect(mtG3);mtG3.connect(mtBus);
   const airS=ac.createBufferSource();airS.buffer=noiseBuffer;airS.loop=true;
   mtAirBp=ac.createBiquadFilter();mtAirBp.type='bandpass';mtAirBp.frequency.value=580;mtAirBp.Q.value=.75;
   mtAirG=ac.createGain();mtAirG.gain.value=0;
   mtChopOsc=ac.createOscillator();mtChopOsc.type='sawtooth';mtChopOsc.frequency.value=50;
   mtChopG=ac.createGain();mtChopG.gain.value=0;
   airS.connect(mtAirBp);mtAirBp.connect(mtAirG);mtAirG.connect(mtBus);
   mtChopOsc.connect(mtChopG);mtChopG.connect(mtAirG.gain);
   // 排气管中高频沙哑撕裂气流层（Rasp）
   const raspS=ac.createBufferSource();raspS.buffer=noiseBuffer;raspS.loop=true;
   mtRaspBp=ac.createBiquadFilter();mtRaspBp.type='bandpass';mtRaspBp.frequency.value=1250;mtRaspBp.Q.value=.85;
   mtRaspG=ac.createGain();mtRaspG.gain.value=0;
   raspS.connect(mtRaspBp);mtRaspBp.connect(mtRaspG);mtRaspG.connect(mtBus);
   // 迪卡杜 V4 干式离合器宽带低 Q 金属轻颤
   const clS=ac.createBufferSource();clS.buffer=noiseBuffer;clS.loop=true;
   const clB1=ac.createBiquadFilter(),clB2=ac.createBiquadFilter();
   clB1.type='bandpass';clB1.frequency.value=2850;clB1.Q.value=2.2;
   clB2.type='bandpass';clB2.frequency.value=4600;clB2.Q.value=2.6;
   mtClG=ac.createGain();mtClG.gain.value=0;
   mtClLfo=ac.createOscillator();mtClLfo.type='sawtooth';mtClLfo.frequency.value=22;
   mtClLfoG=ac.createGain();mtClLfoG.gain.value=0;
   clS.connect(clB1);clS.connect(clB2);clB1.connect(mtClG);clB2.connect(mtClG);
   mtClLfo.connect(mtClLfoG);mtClLfoG.connect(mtClG.gain);mtClG.connect(mtOut);
   mtSources=[mtO1,mtO2,mtO3,airS,raspS,mtChopOsc,clS,mtClLfo];
   for(const source of mtSources)source.start();
   mtNext=0;mtCyl=0;mtPrevRpm=1400;mtPopAt=0;mtStyle=-1;mtCurveKey='';mtGearPrev=0;mtBlipUntil=0
 }
 function rkStarter(t){
   if(!ac||!rkOut)return;
   for(let i=0;i<3;i++){
     const s=t+i*.125,o=ac.createOscillator(),bp=ac.createBiquadFilter(),g=ac.createGain();
     o.type='sawtooth';o.frequency.setValueAtTime(165+i*12,s);o.frequency.exponentialRampToValueAtTime(118,s+.09);
     bp.type='bandpass';bp.frequency.value=420;bp.Q.value=1.6;
     g.gain.setValueAtTime(.001,s);g.gain.linearRampToValueAtTime(.22,s+.018);g.gain.exponentialRampToValueAtTime(.001,s+.105);
     o.connect(bp);bp.connect(g);g.connect(rkPan||master);o.start(s);o.stop(s+.115)
   }
 }
 function rkPuff(m,cyl,revving){
   if(typeof smoke!=='function'||!m)return;
   const a=m.a,back=m.def?.smokeZ??1.18,side=(cyl?1:-1)*(m.def?.smokeX??.26);
   const x=m.x-sin(a)*back+side*cos(a),z=m.z+cos(a)*back+side*sin(a),y=m.y+(m.def?.smokeY??.25);
   const spd=revving?2.6:.85;
   smoke(x,y,z,-sin(a)*spd+(Math.random()-.5)*.22,.22+Math.random()*.16,cos(a)*spd+(Math.random()-.5)*.22,revving?.21:.13,revving?.54:.38,0xdce2e8,revving?.28:.15)
 }
 function toggleIdle(car){
   if(!car||car.style!==42||car.dead||car.motorEnergy===0)return false;
   bootSound();
   if(ac&&ctx!==ac)setup();
   if(ac&&!rkOut)cruiserBus();
   if(car.idleRun){
     idleBike=null;
     car.idleRun=false;car.idleRev=false;car.idleBlipUntil=0;car.light=0;
     if(typeof toast==='function')toast(window.parkLanguage.en?'Engine off':'路王已熄火',1.8);
     return true
   }
   if(idleBike){idleBike.idleRun=idleBike.idleRev=false;idleBike.light=0}
   idleBike=car;
   const now=ac?.currentTime??0;
   car.idleRun=true;car.idleRev=false;car.idleBlipUntil=0;car.idleRpm=1480;car.idleLoad=.52;car.light=.45;
   if(ac){rkStarter(now);rkNext=now+.34;rkCyl=0;rkPrevRpm=1480}
   if(typeof toast==='function')toast(window.parkLanguage.en?'Engine on · Hold to rev':'路王已着车 · 按住提示键轰油门',2.2);
   return true
 }
 function revIdle(car,on){
   if(!car?.idleRun)return false;
   if(on){
     bootSound();
     car.idleRev=true;car.idleBlipUntil=(ac?.currentTime??0)+.42
   }else car.idleRev=false;
   return true
 }
 function rkPulse(bus,t,cyl,rpm,gas,kit){
   const rev=clamp((rpm-650)/5150),jit=.93+Math.random()*.14;
   const pm=(cyl?1.11:1)*(1+rev*.85)*(.985+Math.random()*.03);
   const am=(cyl?.98:1)*kit.gain*jit*(.72+gas*.55),tight=1/(1+rev*1.65);
   const th=ac.createOscillator(),tg=ac.createGain(),dT=max(.018,.042*tight);
   th.type='triangle';
   th.frequency.setValueAtTime(152*pm*(1+gas*.24),t);
   th.frequency.exponentialRampToValueAtTime(max(32,50*(cyl?1.06:1)*(1+rev*.62)),t+dT);
   tg.gain.setValueAtTime(.0001,t);tg.gain.linearRampToValueAtTime(.84*am,t+.0045);
   tg.gain.exponentialRampToValueAtTime(.0008,t+dT*1.45);
   th.connect(tg);tg.connect(bus);th.start(t);th.stop(t+dT*1.55);
   const ns=ac.createBufferSource(),bp=ac.createBiquadFilter(),ng=ac.createGain(),dP=max(.015,.044*tight);
   ns.buffer=noiseBuffer;bp.type='bandpass';bp.Q.value=1.35;
   bp.frequency.setValueAtTime(420*(cyl?1.12:.94)*(1+rev*.95+gas*.45),t);
   ng.gain.setValueAtTime(.0001,t);ng.gain.linearRampToValueAtTime(.56*am*(.75+gas*.65),t+.0035);
   ng.gain.exponentialRampToValueAtTime(.0008,t+dP);
   ns.connect(bp);bp.connect(ng);ng.connect(bus);ns.start(t,Math.random()*1.5,dP+.015);
   const bk=ac.createOscillator(),bf=ac.createBiquadFilter(),bg=ac.createGain(),dB=max(.014,.036*tight);
   bk.type='sawtooth';
   const bHz=210.8*pm*(1+gas*.16);
   bk.frequency.setValueAtTime(bHz,t);bk.frequency.exponentialRampToValueAtTime(max(45,bHz*.68),t+dB);
   bf.type='bandpass';bf.Q.value=1.6;
   bf.frequency.setValueAtTime(min(6200,620*(1+rev*1.15+gas*.75)*kit.lp),t);
   bg.gain.setValueAtTime(.0001,t);bg.gain.linearRampToValueAtTime(.48*kit.bark*am*(.45+gas*1.15),t+.003);
   bg.gain.exponentialRampToValueAtTime(.0008,t+dB);
   bk.connect(bf);bf.connect(bg);bg.connect(bus);bk.start(t);bk.stop(t+dB+.01)
 }
 function rkPop(bus,t,kit){
   const gv=.52*kit.pop*(.65+Math.random()*.55);
   if(gv<.05)return;
   const ns=ac.createBufferSource(),bp=ac.createBiquadFilter(),ng=ac.createGain();
   ns.buffer=noiseBuffer;bp.type='bandpass';bp.Q.value=1.1;bp.frequency.setValueAtTime(220+Math.random()*280,t);
   ng.gain.setValueAtTime(.0001,t);ng.gain.linearRampToValueAtTime(gv,t+.003);
   ng.gain.exponentialRampToValueAtTime(.0008,t+.055+Math.random()*.03);
   ns.connect(bp);bp.connect(ng);ng.connect(bus);ns.start(t,Math.random()*1.4,.11);
   const o=ac.createOscillator(),og=ac.createGain();
   o.type='triangle';o.frequency.setValueAtTime(140+Math.random()*50,t);
   o.frequency.exponentialRampToValueAtTime(48,t+.05);
   og.gain.setValueAtTime(gv*.55,t);og.gain.exponentialRampToValueAtTime(.001,t+.055);
   o.connect(og);og.connect(bus);o.start(t);o.stop(t+.06)
 }
 function rkUpdate(c,p,t,shift,idleFlare){
   if(idleBike&&(!idleBike.idleRun||idleBike.dead||idleBike.motorEnergy===0||idleBike.motorHold||
      idleBike.motorRemote||c||!cars.includes(idleBike)||blip(player,idleBike)>34)){
     idleBike.idleRun=idleBike.idleRev=false;idleBike.light=0;idleBike=null
   }
   if(soundOn&&(c?.style===42||idleBike)){
     if(!rkOut)cruiserBus();
     rkUntil=t+.4
   }else if(!rkOut)return false;
   else if(t>rkUntil){
     rkFloor.stop();rkSub.stop();rkOut.disconnect();rkPan?.disconnect();rkOut=null;return false
   }
   const dt=rkLastT?clamp(t-rkLastT,.001,.08):.016;rkLastT=t;
   const power=c?.motorEnergy===0||c?.motorHold?0:(c?.motorPower??1);
   const riding=!!c&&!c.rig&&c.style===42&&power>0&&soundOn;
   if(riding){
     if(c.idleRun){c.idleRun=false;c.idleRev=false;c.idleBlipUntil=0}
     const kIdx=clamp(c.mods?.exhaust|0,0,3),kit=rkKits[kIdx];
     if(rkDriveKey!==kIdx){rkDriveKey=kIdx;rkShaper.curve=rkCurves[kIdx]}
     const revNorm=clamp((p.rev-.112)/.888);
     const rpm=clamp(730+revNorm*5070+idleFlare*620,680,5800);
     const rawGas=clamp(c.engineLoad||0);
     const shifting=(c.dynamics?.shift||0)>0||shift;
     const coast=rpm>1750&&rawGas<.08&&rkPrevRpm-rpm>14;
     const gas=shifting?.10:coast?.12:(.30+rawGas*.70);
     if(shift&&t>rkPopAt){
       rkPop(rkBus,t+.03,kit);rkPopAt=t+.22
     }else if(coast&&t>rkPopAt&&Math.random()<.34){
       rkPop(rkBus,t+.02+Math.random()*.05,kit);rkPopAt=t+.14+Math.random()*.17
     }
     rkPrevRpm=rpm;
     const crank=rpm/60,cut=shifting?.20:1;
     set(rkFloor.frequency,max(24,crank),t,.03);
     set(rkSub.frequency,max(20,crank*.5),t,.03);
     set(rkFloorLp.frequency,145+revNorm*320+gas*160,t,.04);
     set(rkFloorG.gain,.24*kit.gain*(.28+revNorm*.95)*(.68+gas*.48)*cut,t,shifting?.015:.04);
     set(rkLp.frequency,min(5400,1450*kit.lp*(.72+revNorm*1.15+gas*.95)),t,.035);
     set(rkOut.gain,.48*power*cut*(modeCam===1?.92:1),t,shifting?.015:.05);
     if(rkPan)set(rkPan.pan,0,t,.05);
     if(rkNext<t-.04||rkNext>t+.35){rkNext=t+.01;rkCyl=0}
     let guard=0;
     while(rkNext<t+.075&&guard++<8){
       const idleFac=max(0,1-revNorm*3.2);
       const lope=1+idleFac*.045*(sin(rkNext*TAU*1.45)*.7+sin(rkNext*TAU*3.4365)*.3);
       const cycle=120/max(520,rpm*lope);
       if(!shifting)rkPulse(rkBus,rkNext,rkCyl,rpm,gas,kit);
       rkNext+=rkCyl===0?cycle*(304/720):cycle*(416/720);
       rkCyl=1-rkCyl
     }
     return true
   }
   const stand=soundOn&&idleBike;
   if(stand){
     const dx=stand.x-player.x,dz=stand.z-player.z,dy=(stand.y-player.y)*1.5;
     const dist=hypot(dx,dz,dy);
     if(dist>4.6)stand.idleRev=false;
     stand.light=max(stand.light||0,.25);
     const revving=!!(stand.idleRev||t<(stand.idleBlipUntil||0));
     let rpm=stand.idleRpm||730,gas=stand.idleLoad??.30;
     if(revving){
       rpm=min(5400,rpm+(3200+(5400-rpm)*.65)*dt);
       gas=mix(gas,.95,clamp(dt*12))
     }else{
       const drop=rpm>2000?1950:1100;
       rpm=max(730,rpm-drop*dt);
       gas=mix(gas,.30,clamp(dt*6))
     }
     const kIdx=clamp(stand.mods?.exhaust|0,0,3),kit=rkKits[kIdx];
     if(rkDriveKey!==kIdx){rkDriveKey=kIdx;rkShaper.curve=rkCurves[kIdx]}
     const coast=!revving&&rpm>1750&&rkPrevRpm-rpm>12;
     const effGas=coast?.12:gas;
     stand.idleRpm=rpm;stand.idleLoad=gas;
     const att=dist>=34?0:(1-clamp((dist-2)/32))**1.8;
     if(coast&&att>.02&&t>rkPopAt&&Math.random()<.42){
       rkPop(rkBus,t+.02+Math.random()*.05,kit);rkPopAt=t+.13+Math.random()*.15
     }
     rkPrevRpm=rpm;
     const revNorm=clamp((rpm-650)/5150),crank=rpm/60;
     set(rkFloor.frequency,max(24,crank),t,.04);
     set(rkSub.frequency,max(20,crank*.5),t,.04);
     set(rkFloorLp.frequency,145+revNorm*320+effGas*160,t,.05);
     set(rkFloorG.gain,.24*kit.gain*(.28+revNorm*.95)*(.68+effGas*.48),t,.05);
     set(rkLp.frequency,min(5400,1450*kit.lp*(.72+revNorm*1.15+effGas*.95)),t,.04);
     set(rkOut.gain,.52*att,t,.055);
     if(rkPan){
       const ax=cos(player.a),az=sin(player.a);
       set(rkPan.pan,clamp((dx*ax+dz*az)/max(.6,dist),-.88,.88),t,.06)
     }
     if(att>.015){
       if(rkNext<t-.04||rkNext>t+.45){rkNext=t+.01;rkCyl=0}
       let guard=0;
       while(rkNext<t+.075&&guard++<8){
         const idleFac=max(0,1-revNorm*3.2);
         const lope=1+idleFac*.045*(sin(rkNext*TAU*1.45)*.7+sin(rkNext*TAU*3.4365)*.3);
         const cycle=120/max(520,rpm*lope);
         rkPulse(rkBus,rkNext,rkCyl,rpm,effGas,kit);
         if(dist<22&&t>=rkSmokeAt){
           rkPuff(stand,rkCyl,revving);
           rkSmokeAt=t+(revving?.055:.14)
         }
         rkNext+=rkCyl===0?cycle*(304/720):cycle*(416/720);
         rkCyl=1-rkCyl
       }
     }else rkNext=0;
     return false
   }
   set(rkOut.gain,0,t,.025);set(rkFloorG.gain,0,t,.025);
   if(rkPan)set(rkPan.pan,0,t,.05);
   rkNext=0;rkPrevRpm=730;return false
 }
 function mtPop(bus,st,t,kit,strength=1){
   const ns=ac.createBufferSource(),bp=ac.createBiquadFilter(),ng=ac.createGain();
   ns.buffer=noiseBuffer;bp.type='bandpass';
   const fb=st===46?1050:st===44?920:st===43?520:380;
   bp.frequency.setValueAtTime(fb*(.85+Math.random()*.34),t);
   bp.Q.value=st===43?1.15:1.8;
   const amp=.52*strength*kit.pop;
   ng.gain.setValueAtTime(.0008,t);ng.gain.linearRampToValueAtTime(amp,t+.003);
   ng.gain.exponentialRampToValueAtTime(.0008,t+(st===43?.082:.056));
   ns.connect(bp);bp.connect(ng);ng.connect(bus);ns.start(t,Math.random()*1.4,.11);
   const th=ac.createOscillator(),tg=ac.createGain();
   th.type='triangle';th.frequency.setValueAtTime(st===46?280:st===43?195:165,t);
   th.frequency.exponentialRampToValueAtTime(42,t+.052);
   tg.gain.setValueAtTime(.0008,t);tg.gain.linearRampToValueAtTime(amp*.58,t+.003);
   tg.gain.exponentialRampToValueAtTime(.0008,t+.062);
   th.connect(tg);tg.connect(bus);th.start(t);th.stop(t+.072)
 }
 function mtPulse(bus,outNode,st,t,cyl,rpm,gas,kit){
   const sp=mtSpecs[st],rev=clamp((rpm-sp.idle)/(sp.max-sp.idle)),jit=.92+Math.random()*.16;
   if(st===46){
     const pw=clamp(1.12-rev*.45,.45,1),tight=1/(1+rev*2.8),dT=max(.008,.026*tight);
     const bp=(cyl===1||cyl===3)?1.09:.95;
     const th=ac.createOscillator(),tg=ac.createGain();
     th.type='triangle';th.frequency.setValueAtTime((148+gas*48)*bp*(1+rev*1.15),t);
     th.frequency.exponentialRampToValueAtTime(max(46,56*bp*(1+rev*.75)),t+dT);
     tg.gain.setValueAtTime(.0001,t);tg.gain.linearRampToValueAtTime(.52*pw*kit.gain*jit*(.62+gas*.56),t+.0022);
     tg.gain.exponentialRampToValueAtTime(.0008,t+dT*1.25);
     th.connect(tg);tg.connect(bus);th.start(t);th.stop(t+dT*1.32);
     const ns=ac.createBufferSource(),f=ac.createBiquadFilter(),ng=ac.createGain(),dP=max(.008,.025*tight);
     ns.buffer=noiseBuffer;f.type='bandpass';f.frequency.setValueAtTime(640*bp*(1+rev*1.65+gas*.55),t);f.Q.value=1.05;
     ng.gain.setValueAtTime(.0001,t);ng.gain.linearRampToValueAtTime(.42*pw*kit.bark*(.44+gas*.82),t+.0022);
     ng.gain.exponentialRampToValueAtTime(.0008,t+dP);
     ns.connect(f);f.connect(ng);ng.connect(bus);ns.start(t,Math.random()*1.4,dP+.016);
     if(rpm<4800&&outNode){
       const dry=clamp(1-(rpm-1400)/3400)*.9;
       const cl=ac.createBufferSource(),cf=ac.createBiquadFilter(),cg=ac.createGain();
       cl.buffer=noiseBuffer;cf.type='bandpass';cf.frequency.value=3100+cyl*320;cf.Q.value=2.0;
       cg.gain.setValueAtTime(.0001,t);cg.gain.linearRampToValueAtTime(.14*dry,t+.0015);
       cg.gain.exponentialRampToValueAtTime(.0006,t+.015);
       cl.connect(cf);cf.connect(cg);cg.connect(outNode);cl.start(t,Math.random()*1.4,.022)
     }
   }else if(st===45){
     // 绅士 368G：368cc 大单缸厚实鼓点
     const tight=1/(1+rev*1.9),dT=max(.014,.038*tight);
     const th=ac.createOscillator(),tg=ac.createGain();
     th.type='triangle';th.frequency.setValueAtTime((138+gas*42)*(1+rev*1.15),t);
     th.frequency.exponentialRampToValueAtTime(max(44,52*(1+rev*.85)),t+dT);
     tg.gain.setValueAtTime(.0001,t);tg.gain.linearRampToValueAtTime(.66*kit.gain*jit*(.68+gas*.55),t+.0035);
     tg.gain.exponentialRampToValueAtTime(.0008,t+dT*1.35);
     th.connect(tg);tg.connect(bus);th.start(t);th.stop(t+dT*1.45);
     const ns=ac.createBufferSource(),f=ac.createBiquadFilter(),ng=ac.createGain(),dP=max(.012,.036*tight);
     ns.buffer=noiseBuffer;f.type='bandpass';f.frequency.setValueAtTime(340*(1+rev*1.2+gas*.55),t);f.Q.value=1.2;
     ng.gain.setValueAtTime(.0001,t);ng.gain.linearRampToValueAtTime(.36*kit.bark*(.45+gas*.85),t+.004);
     ng.gain.exponentialRampToValueAtTime(.0008,t+dP);
     ns.connect(f);f.connect(ng);ng.connect(bus);ns.start(t,Math.random()*1.4,dP+.02)
   }else if(st===41){
     // 天影 TX250：250cc 温润清脆四气门摩旅单缸
     const tight=1/(1+rev*2.1),dT=max(.011,.028*tight);
     const th=ac.createOscillator(),tg=ac.createGain();
     th.type='sine';th.frequency.setValueAtTime((168+gas*36)*(1+rev*1.35),t);
     th.frequency.exponentialRampToValueAtTime(max(58,68*(1+rev*.95)),t+dT);
     tg.gain.setValueAtTime(.0001,t);tg.gain.linearRampToValueAtTime(.44*kit.gain*jit*(.62+gas*.50),t+.003);
     tg.gain.exponentialRampToValueAtTime(.0008,t+dT*1.25);
     th.connect(tg);tg.connect(bus);th.start(t);th.stop(t+dT*1.35);
     const ns=ac.createBufferSource(),f=ac.createBiquadFilter(),ng=ac.createGain(),dP=max(.010,.026*tight);
     ns.buffer=noiseBuffer;f.type='bandpass';f.frequency.setValueAtTime(460*(1+rev*1.2+gas*.4),t);f.Q.value=1.4;
     ng.gain.setValueAtTime(.0001,t);ng.gain.linearRampToValueAtTime(.22*kit.bark*(.38+gas*.72),t+.003);
     ng.gain.exponentialRampToValueAtTime(.0008,t+dP);
     ns.connect(f);f.connect(ng);ng.connect(bus);ns.start(t,Math.random()*1.4,dP+.015)
   }else if(st===43){
     const tight=1/(1+rev*2.2),dT=max(.011,.036*tight),ct=cyl?1.13:.95;
     const th=ac.createOscillator(),tg=ac.createGain();
     th.type='triangle';th.frequency.setValueAtTime((165+gas*55)*ct*(1+rev*1.05),t);
     th.frequency.exponentialRampToValueAtTime(max(42,50*ct*(1+rev*.75)),t+dT);
     tg.gain.setValueAtTime(.0001,t);tg.gain.linearRampToValueAtTime(.82*kit.gain*jit*(.70+gas*.62),t+.0025);
     tg.gain.exponentialRampToValueAtTime(.0008,t+dT*1.32);
     th.connect(tg);tg.connect(bus);th.start(t);th.stop(t+dT*1.42);
     const ns=ac.createBufferSource(),f=ac.createBiquadFilter(),ng=ac.createGain(),dP=max(.010,.034*tight);
     ns.buffer=noiseBuffer;f.type='bandpass';f.frequency.setValueAtTime(520*ct*(1+rev*1.45+gas*.55),t);f.Q.value=.95;
     ng.gain.setValueAtTime(.0001,t);ng.gain.linearRampToValueAtTime(.56*kit.bark*(.44+gas*.92),t+.0028);
     ng.gain.exponentialRampToValueAtTime(.0008,t+dP);
     ns.connect(f);f.connect(ng);ng.connect(bus);ns.start(t,Math.random()*1.4,dP+.02)
   }else if(st===44){
     const pw=clamp(1.15-rev*.48,.42,1),tight=1/(1+rev*2.7),dT=max(.008,.024*tight);
     const ct=cyl===1?1.04:cyl===2?.96:1;
     const th=ac.createOscillator(),tg=ac.createGain();
     th.type='triangle';th.frequency.setValueAtTime((152+gas*44)*ct*(1+rev*1.25),t);
     th.frequency.exponentialRampToValueAtTime(max(50,60*ct*(1+rev*.82)),t+dT);
     tg.gain.setValueAtTime(.0001,t);tg.gain.linearRampToValueAtTime(.46*pw*kit.gain*jit*(.58+gas*.60),t+.002);
     tg.gain.exponentialRampToValueAtTime(.0008,t+dT*1.22);
     th.connect(tg);tg.connect(bus);th.start(t);th.stop(t+dT*1.30);
     const ns=ac.createBufferSource(),f=ac.createBiquadFilter(),ng=ac.createGain(),dP=max(.008,.024*tight);
     ns.buffer=noiseBuffer;f.type='bandpass';f.frequency.setValueAtTime(680*ct*(1+rev*1.75+gas*.50),t);f.Q.value=1.05;
     ng.gain.setValueAtTime(.0001,t);ng.gain.linearRampToValueAtTime(.40*pw*kit.bark*(.42+gas*.85),t+.0022);
     ng.gain.exponentialRampToValueAtTime(.0008,t+dP);
     ns.connect(f);f.connect(ng);ng.connect(bus);ns.start(t,Math.random()*1.4,dP+.016)
   }
 }
 function motoUpdate(c,p,t,shift,idleFlare){
   const st=c&&!c.rig?c.style:-1,sp=mtSpecs[st];
   const power=c?.motorEnergy===0||c?.motorHold?0:(c?.motorPower??1);
   if(!sp||power<=0||!soundOn){
     if(!mtOut)return false;
     if(t>mtUntil){
       for(const source of mtSources)source.stop();
       mtSources=[];mtOut.disconnect();mtOut=null;return false
     }
     set(mtOut.gain,0,t,.025);set(mtClG.gain,0,t,.025);set(mtClLfoG.gain,0,t,.025);
     set(mtAirG.gain,0,t,.025);set(mtChopG.gain,0,t,.025);set(mtRaspG.gain,0,t,.025);
     mtNext=0;mtStyle=-1;mtGearPrev=0;return false
   }
   const kIdx=clamp(c.mods?.exhaust|0,0,3),kit=rkKits[kIdx];
   if(!mtOut)bikeBus();
   mtUntil=t+.4;
   if(mtStyle!==st){mtStyle=st;mtNext=t+.01;mtCyl=0;mtPrevRpm=sp.idle;mtGearPrev=p.gear||1;mtBlipUntil=0}
   const rawGear=c.dynamics?.gear||p.gear||1;
   const shifting=(c.dynamics?.shift||0)>0;
   const upShift=mtGearPrev>0&&rawGear>mtGearPrev&&st!==45&&st!==41;
   const downShift=mtGearPrev>0&&rawGear<mtGearPrev&&st!==45&&st!==41&&p.speed>5;
   mtGearPrev=rawGear;
   if(upShift&&t>mtPopAt){
     mtPop(mtBus,st,t+.018,kit,st===43?1.05:.92);mtPopAt=t+.14
   }else if(downShift){
     // 降档自动补油拉转 + 短促回火
     mtBlipUntil=t+.14;
     if(t>mtPopAt){mtPop(mtBus,st,t+.025,kit,.78);mtPopAt=t+.16}
   }
   const blip=t<mtBlipUntil?clamp((mtBlipUntil-t)/.14)*.24:0;
   const revNorm=clamp((p.rev-.112)/.888+blip);
   const rpm=clamp(sp.idle+revNorm*(sp.max-sp.idle)+idleFlare*750,sp.idle*.9,sp.max);
   const rawGas=clamp(c.engineLoad||0);
   const coast=!shifting&&rpm>sp.idle+1300&&rawGas<.08&&mtPrevRpm-rpm>(st===43?18:28);
   const gas=shifting?.08:coast?.10:(sp.baseLoad+rawGas*(1-sp.baseLoad));
   if(!upShift&&coast&&t>mtPopAt){
     if(st===43&&Math.random()<.46){
       mtPop(mtBus,st,t+.015,kit,1.02);
       if(Math.random()<.55)mtPop(mtBus,st,t+.085,kit,.78);
       mtPopAt=t+.16+Math.random()*.12
     }else if((st===46||st===44)&&Math.random()<.36){
       mtPop(mtBus,st,t+.02,kit,.85);mtPopAt=t+.18+Math.random()*.15
     }else if(st===45&&kIdx>=2&&Math.random()<.24){
       mtPop(mtBus,st,t+.02,kit,.55);mtPopAt=t+.26
     }
   }
   mtPrevRpm=rpm;
   const crank=rpm/60,cut=shifting?(st===46||st===44?.10:.14):1;
   const wob=1+.007*sin(t*29.3)+.005*sin(t*47.1);
   let drv=2.6,eqF=160,eqG=5,lpF=1600,lpQ=.85;
   let f1=crank,f2=crank*2,f3=crank*.5,a1=0,a2=0,a3=0;
   let chopHz=crank,airF=520,airA=.18,chopA=.14,raspF=1200,raspA=.06;
   if(st===46){
     drv=(3.0+revNorm*1.8)*kit.drive;eqF=145+revNorm*260;eqG=5.5;
     lpF=(1150+revNorm*3400+gas*950)*kit.lp;lpQ=.82;
     f1=crank*1.0*wob;f2=crank*2.025*wob;f3=crank*.505;
     a1=(.10+revNorm*.09+gas*.06)*kit.gain;a2=(.05+pow(revNorm,1.25)*.11+gas*.05)*kit.gain;a3=(.06+revNorm*.04)*kit.gain;
     chopHz=crank*2.0;airF=360+revNorm*1050+gas*260;airA=(.22+revNorm*.38+gas*.18)*kit.gain;chopA=airA*.78;
     raspF=1150+revNorm*1950;raspA=(.05+pow(revNorm,1.15)*.22+gas*.09)*kit.bark
   }else if(st===45){
     drv=2.3*kit.drive;eqF=128+revNorm*110;eqG=5.5;
     lpF=(820+revNorm*1700+gas*600)*kit.lp;lpQ=.85;
     f1=crank*.5*wob;f2=crank*1.015*wob;f3=crank*.5;
     a1=(.13+revNorm*.14+gas*.08)*kit.gain;a2=(.06+revNorm*.10+gas*.06)*kit.gain;a3=0;
     chopHz=crank*.5;airF=260+revNorm*520;airA=(.12+revNorm*.20+gas*.10)*kit.gain;chopA=airA*.65;
     raspF=780+revNorm*720;raspA=(.03+revNorm*.07)*kit.bark
   }else if(st===41){
     drv=1.55*kit.drive;eqF=160+revNorm*120;eqG=2.8;
     lpF=(740+revNorm*1550+gas*480)*kit.lp;lpQ=.78;
     f1=crank*.5*wob;f2=crank*1.012*wob;f3=crank*.5;
     a1=(.10+revNorm*.12+gas*.06)*kit.gain;a2=(.05+revNorm*.09+gas*.05)*kit.gain;a3=0;
     chopHz=crank*.5;airF=320+revNorm*580;airA=(.09+revNorm*.16+gas*.08)*kit.gain;chopA=airA*.55;
     raspF=860+revNorm*680;raspA=(.02+revNorm*.05)*kit.bark
   }else if(st===43){
     drv=3.8*kit.drive;eqF=108+revNorm*135;eqG=6.8;
     lpF=(980+revNorm*2450+gas*900)*kit.lp;lpQ=.88;
     f1=crank*1.0*wob;f2=crank*.506*wob;f3=crank*1.97;
     a1=(.09+revNorm*.11+gas*.07)*kit.gain;a2=(.14+revNorm*.09+gas*.07)*kit.gain;a3=(.02+revNorm*.07*kit.bark);
     chopHz=crank*1.0;airF=260+revNorm*760+gas*240;airA=(.24+revNorm*.36+gas*.20)*kit.gain;chopA=airA*.82;
     raspF=820+revNorm*1280;raspA=(.07+revNorm*.20+gas*.11)*kit.bark
   }else if(st===44){
     drv=(2.8+revNorm*1.6)*kit.drive;eqF=195+revNorm*340;eqG=4.8;
     lpF=(1200+revNorm*3600+gas*1000)*kit.lp;lpQ=.85;
     f1=crank*1.5*wob;f2=crank*.992*wob;f3=crank*3.03;
     a1=(.10+revNorm*.12+gas*.06)*kit.gain;a2=(.08+revNorm*.06+gas*.04)*kit.gain;a3=(.02+pow(revNorm,1.4)*.08)*kit.bark;
     chopHz=crank*1.5;airF=410+revNorm*1180+gas*280;airA=(.22+revNorm*.40+gas*.19)*kit.gain;chopA=airA*.80;
     raspF=1100+revNorm*2100;raspA=(.06+pow(revNorm,1.2)*.24+gas*.10)*kit.bark
   }
   const ck=st+'_'+round(drv*5);
   if(mtCurveKey!==ck){mtCurveKey=ck;mtShaper.curve=mtCurve(drv)}
   set(mtEq.frequency,eqF,t,.035);set(mtEq.gain,eqG,t,.04);
   set(mtLp.frequency,min(6800,lpF),t,.03);set(mtLp.Q,lpQ,t,.04);
   set(mtO1.frequency,max(18,f1),t,.015);set(mtO2.frequency,max(18,f2),t,.015);set(mtO3.frequency,max(18,f3),t,.015);
   set(mtG1.gain,a1*cut,t,shifting?.012:.025);set(mtG2.gain,a2*cut,t,shifting?.012:.025);set(mtG3.gain,a3*cut,t,shifting?.012:.025);
   set(mtChopOsc.frequency,max(12,chopHz),t,.015);
   set(mtAirBp.frequency,airF,t,.025);set(mtAirG.gain,airA*cut,t,shifting?.012:.025);set(mtChopG.gain,chopA*cut,t,shifting?.012:.025);
   set(mtRaspBp.frequency,raspF,t,.03);set(mtRaspG.gain,raspA*cut,t,shifting?.012:.025);
   if(st===46){
     const dryEnv=clamp(1.05-revNorm*2.4,.02,1)*.92;
     set(mtClLfo.frequency,19+revNorm*26,t,.04);
     set(mtClLfoG.gain,.026*dryEnv,t,.04);set(mtClG.gain,.042*dryEnv,t,.04)
   }else{
     set(mtClG.gain,0,t,.03);set(mtClLfoG.gain,0,t,.03)
   }
   set(mtOut.gain,sp.gain*power*cut*(modeCam===1?.92:1),t,shifting?.010:.04);
   if(mtNext<t-.03||mtNext>t+.35){mtNext=t+.008;mtCyl=0}
   const degPerSec=max(1600,(rpm/60)*360);
   const minStep=.009;
   let guard=0;
   while(mtNext<t+.065&&guard++<10){
     if(!shifting)mtPulse(mtBus,mtOut,st,mtNext,mtCyl,rpm,gas,kit);
     let dtStep=sp.angles[mtCyl%sp.angles.length]/degPerSec;
     if(dtStep<minStep){
       const skip=Math.ceil(minStep/dtStep);
       dtStep*=skip;mtCyl=(mtCyl+skip)%sp.angles.length
     }else mtCyl=(mtCyl+1)%sp.angles.length;
     mtNext+=dtStep
   }
   return true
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
    moped:[3,5.56,.96,.42,963],sportbike:[5,2,1,.982,1750],v4:[8,2,1,1.08,1950],twin:[6,1,.763,1.17,737],
    advscooter:[5,1.05,.52,.86,980],tx250:[5,1.22,.61,.82,1140],roadking:[6,.88,.66,1.24,680],ktm1290:[6,1.18,.72,1.16,1180],zx820:[5,1.5,.75,1.08,1980],
    formula:[10,3,1.5,1.067,3300],kart:[11,1,2.015,.984,2510],club:[11,.974,.499,.857,1584],
    silk:[0,1.5,.978,.612,701],twelve:[8,1.5,1,.689,641],quad:[12,2.07,.509,.658,878],
    electric:[3,2.895,.641,.433,1000],dual:[12,2.52,.826,.53,1340],
    rosso:[8,2,1.007,1.052,1850],shuttle:[3,1.872,.569,.36,917],
    limo:[9,1.497,1,.569,633],ekart:[12,4.168,1.02,.61,1431],
    twincam:[16,2,1,.983,1530],
    diesel4:[2,2,1,.913,604]
 };
 function characterize(c,t,cab,wet,idle=0){
    const rig=c?.support>0,id=c?.style??-1,m=c?hypot(c.sp||0,c.slip||0):0;
    const heavy=id>=8&&id<=11||id===14||id===47,cycle=id===15,ev=!!c?.def?.ev||id===16,drive=c?.dynamics;
    const sport=id===2||id===5||id===6||id===12||id===22||id===29||id===40;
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
    const gravel=drive?c.wheels.some(w=>w.kind==='dirt'||w.kind==='gravel'):c&&(c.x<west||c.x>=east)&&typeof Peak!=='undefined'&&!Peak.roadAt(c.x,c.z)&&!CDRoads.onRoad(c.x,c.z,c.y)&&
      !(typeof CDTerrain!=='undefined'&&CDTerrain.paving?.(c.x,c.z));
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
       const tour=id===21||id===42,adv=id===45,tx=id===41,ktm=id===43,zx=id===44,beat=sin(18.7*t)+.41*sin(39.1*t);
       out.curve=tour||ktm?6:5;
       out.f=zx?74+218*rev+flex:ktm?46+148*rev+beat*1.25:tx?48+108*rev+beat*.62:adv?42+96*rev+beat*.72:tour?(id===42?25:29)+67*rev+beat*1.75:68+202*rev+flex;
       out.hz=out.f*(tx?.58:adv?.54:tour?.78:1.51);
       out.motor=revGain*(tx?.84:adv?.88:tour?1.20+beat*.13:1.041);
       out.hum=(tx?.092:adv?.105:tour?.185:.079)*(.78+.47*load);
       out.cutoff=tx?460+810*load:adv?420+740*load:tour?305+460*load:536+1256*load;
       out.draft=.182*run**1.29;out.tyres*=.67
    }
    const sound=live&&voices[c.def?.voice];
    if(sound){
      const [curve,order,sub,gain,filter]=sound;
      const rot=(drive?.rpm??c.def.limit*rev)/60,osc=ev?rot:max(c.def.limit*.00191,rot);
      const variation=ev?.12:id===21||id===42?1.82:id===43?1.25:c.def.kart?2.14:heavy?1:.63;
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
 function cyberChime(kind='ready'){
   if(!ac||!master)return;
   const t=ac.currentTime,notes=kind==='arrive'?[659.25,783.99,1046.5]:[523.25,659.25];
   notes.forEach((hz,i)=>{
     const s=t+i*.095,o=ac.createOscillator(),g=ac.createGain();
     o.type='sine';o.frequency.setValueAtTime(hz,s);
     g.gain.setValueAtTime(.0001,s);
     g.gain.linearRampToValueAtTime(kind==='arrive'?.075:.095,s+.016);
     g.gain.exponentialRampToValueAtTime(.0008,s+.28);
     o.connect(g);g.connect(master);o.start(s);o.stop(s+.3)
   })
 }
 function cyberUpdate(c,p,t){
   const isCyb=!!(c&&!c.rig&&c.style===48&&!c.dead&&c.motorEnergy!==0);
   const simOn=isCyb&&soundOn&&!!(typeof window!=='undefined'&&window.CybercabUI?.simAudio);
   if(simOn){
     if(!cybOut)cyberBus();
     cybUntil=t+.4
   }else{
     if(cybOut){
       set(cybOut.gain,0,t,.04);
       if(t>cybUntil){
         for(const o of [cybFund,cybMain,cybHarm,cybAvas])try{o.stop()}catch{}
         cybOut.disconnect();cybOut=null
       }
     }
     cybPrevSp=isCyb?abs(c.sp||0):0;
     return isCyb
   }
   const sp=abs(c.sp||0),move=clamp(sp/26,0,1),acc=clamp((sp-cybPrevSp)*8,0,1);
   const regen=cybPrevSp>sp+.08?clamp((cybPrevSp-sp)*6,0,1):0;
   cybPrevSp=sp;
   const torque=clamp(.22+move*.65+acc*.55+regen*.38,0.16,1.15);
   const avasEnv=clamp(move*5.5,0,1)*clamp(1.22-move*2.2,0,1);
   set(cybOut.gain,.32,t,.05);
   set(cybLp.frequency,860+move*1380+acc*360,t,.05);
   set(cybFund.frequency,62+move*210,t,.04);
   set(cybMain.frequency,128+move*540,t,.04);
   set(cybHarm.frequency,(192+move*815)*(1-regen*.03),t,.04);
   set(cybAvas.frequency,256+move*162,t,.05);
   set(cybFundG.gain,.004+move*.165*torque,t,.045);
   set(cybMainG.gain,.003+Math.pow(move,.74)*.175*torque,t,.04);
   set(cybHarmG.gain,Math.pow(move,.86)*.062*(.62+acc*.55+regen*.42),t,.04);
   set(cybAvasG.gain,avasEnv*.068,t,.05);
   return true
 }
 function update(c,t,wet){
   if(!ac||!master||!motor)return;
   if(ctx!==ac)setup();
   const was=identity;
   if(was!==c||airAt>t){identity=c;stage=-1;mountedAt=c?.idleRun?t-1:t;bumpsAt=brakeAt=t;loaded=0}
   const idleFlare=clamp(1-(t-mountedAt)/.42);
   const p=characterize(c,t,modeCam===1,wet,idleFlare);
   if(p.curve!==revCode){revCode=p.curve;motor.s.setPeriodicWave(driveCurve[revCode])}
   const shift=p.motor&&p.gear>0&&stage>0&&stage!==p.gear&&c&&!c.rig&&!c.def?.ev&&c.def?.gears>1&&t-airAt>.128;
   const customBike=c&&!c.rig&&(c.style===42||!!mtSpecs[c.style]);
   if(shift){
      airAt=t;
      if(!customBike){
         if(stage<p.gear){
            const fast=c.def.spring>=36;
            hiss(fast?1813:1187,424,fast?.077:.151,.118*p.load);tone(147,72,fast?.093:.137,.067*p.load,'sine')
         }else tone(p.f*.8,p.f*1.17,.116,.04,'triangle')
      }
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
   const rkLive=rkUpdate(c,p,t,shift,idleFlare);
   const mtLive=motoUpdate(c,p,t,shift,idleFlare);
   const cybLive=!rkLive&&!mtLive&&cyberUpdate(c,p,t);
   const customLive=rkLive||mtLive||cybLive;
   const cybQuiet=cybLive&&!(typeof window!=='undefined'&&window.CybercabUI?.simAudio);
   set(motor.s.frequency,p.f,t,shift?.023:c?.def?.open?.031:.063);
   set(hum.s.frequency,p.hz,t,.066);
   set(motor.low.frequency,p.cutoff,t);
   set(hum.low.frequency,min(380,p.hz*2.91),t);
   set(motor.g.gain,customLive?0:p.motor*(shift?.43:1),t,!p.motor||customLive?.022:shift?.028:.083);
   set(hum.g.gain,customLive?0:p.hum,t,p.hum&&!customLive?.08:.022);
   set(tyres.gain,cybQuiet?0:cybLive?p.tyres*.32:p.tyres,t);set(tyres.filter.frequency,p.roadHz,t,.11);
   set(skid.gain,cybQuiet?0:p.skid,t,.067);set(skid.filter.frequency,p.skidHz,t);
   set(air.gain,cybQuiet?0:cybLive?p.draft*.42:p.draft,t,.135);set(air.filter.frequency,p.edge,t,.154);
   bystander(c,t)
 }
 function horn(c){
   if(c?.def?.motorbike){
      const note=c.style===42?290:c.style===21?318:c.style===44?520:c.style===43?450:c.style===45?420:c.style===41?460:488;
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
   if(q.timer){clearInterval(q.timer);setTimeout(()=>q.bus.disconnect(),100)}
   const t=q.context.currentTime;
   q.bus.gain.cancelScheduledValues(t);q.bus.gain.setTargetAtTime(0,t,.012);
   for(const osc of q.sources)try{osc.stop(t+.055)}catch{}
 }
 function releasePreview(){
   const q=audition;
   if(!q?.held)return;
   q.held=false;
   if(q.rk){q.releaseAt=max(q.context.currentTime,q.began+.47);return}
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
   if(style===42){
     const kIdx=clamp(mods?.exhaust|0,0,3),kit=rkKits[kIdx];
     const inBus=ac.createGain(),sh=ac.createWaveShaper(),lp=ac.createBiquadFilter();
     rkCurves??=rkKits.map(k=>rkWave(3.1*k.drive));
     sh.curve=rkCurves[kIdx];sh.oversample='2x';lp.type='lowpass';lp.Q.value=1.15;lp.frequency.value=1450*kit.lp;
     inBus.connect(sh);sh.connect(lp);lp.connect(bus);bus.connect(master);
     bus.gain.setValueAtTime(0,t);bus.gain.linearRampToValueAtTime(.52,t+.035);
     const q=audition={bus,context:ac,sources:[],ended:0,held,began:t,tail:[],rk:true,releaseAt:held?Infinity:t+.68,next:t+.01,cyl:0,popped:false};
     const tick=()=>{
       if(audition!==q){clearInterval(q.timer);return}
       const now=ac.currentTime,dt=now-q.began;
       const endAt=q.releaseAt+.66;
       if(now>endAt){
         clearInterval(q.timer);bus.gain.setTargetAtTime(0,now,.02);
         setTimeout(()=>{try{bus.disconnect();inBus.disconnect()}catch{}},80);
         if(audition===q)audition=null;return
       }
       if(now>q.releaseAt+.35)bus.gain.setTargetAtTime(0,now,.09);
       let rpm,gas;
       if(now<q.releaseAt){
         const u=clamp(dt/.62);
         rpm=730+u*u*(3-2*u)*3650;gas=.30+clamp(u*1.2)*.65
       }else{
         const u=clamp((now-q.releaseAt)/.55);
         rpm=4380-u*3650;gas=.12+u*.18;
         if(!q.popped&&u>.12&&u<.48){q.popped=true;rkPop(inBus,now+.02,kit);if(kIdx>=2)rkPop(inBus,now+.17,kit)}
       }
       const rev=clamp((rpm-650)/5150);
       lp.frequency.setTargetAtTime(min(5400,1450*kit.lp*(.72+rev*1.15+gas*.95)),now,.03);
       while(q.next<now+.075){
         const cycle=120/max(520,rpm);
         rkPulse(inBus,q.next,q.cyl,rpm,gas,kit);
         q.next+=q.cyl===0?cycle*(304/720):cycle*(416/720);
         q.cyl=1-q.cyl
       }
     };
     tick();q.timer=setInterval(tick,25);return
   }
   if(mtSpecs[style]){
     const sp=mtSpecs[style],kIdx=clamp(mods?.exhaust|0,0,3),kit=rkKits[kIdx];
     const inBus=ac.createGain(),sh=ac.createWaveShaper(),lp=ac.createBiquadFilter();
     sh.curve=mtCurve((style===43?3.4:style===41?1.45:2.3)*kit.drive);sh.oversample='2x';
     lp.type='lowpass';lp.Q.value=.95;lp.frequency.value=1400*kit.lp;
     inBus.connect(sh);sh.connect(lp);lp.connect(bus);bus.connect(master);
     bus.gain.setValueAtTime(0,t);bus.gain.linearRampToValueAtTime(.50,t+.035);
     const o1=ac.createOscillator(),o2=ac.createOscillator(),g1=ac.createGain(),g2=ac.createGain();
     o1.type='sawtooth';o2.type='triangle';g1.gain.value=.07*kit.gain;g2.gain.value=.05*kit.gain;
     o1.connect(g1);g1.connect(inBus);o2.connect(g2);g2.connect(inBus);
     const airS=ac.createBufferSource(),airBp=ac.createBiquadFilter(),airG=ac.createGain();
     airS.buffer=noiseBuffer;airS.loop=true;airBp.type='bandpass';airBp.Q.value=.8;airBp.frequency.value=520;airG.gain.value=.22*kit.gain;
     airS.connect(airBp);airBp.connect(airG);airG.connect(inBus);
     o1.start(t);o2.start(t);airS.start(t);
     const q=audition={bus,context:ac,sources:[o1,o2,airS],ended:0,held,began:t,tail:[],rk:true,releaseAt:held?Infinity:t+.72,next:t+.01,cyl:0,popped:false};
     const tick=()=>{
       if(audition!==q){clearInterval(q.timer);return}
       const now=ac.currentTime,dt=now-q.began,endAt=q.releaseAt+.66;
       if(now>endAt){
         clearInterval(q.timer);bus.gain.setTargetAtTime(0,now,.02);
         for(const o of q.sources)try{o.stop(now+.05)}catch{}
         setTimeout(()=>{try{bus.disconnect();inBus.disconnect()}catch{}},90);
         if(audition===q)audition=null;return
       }
       if(now>q.releaseAt+.35)bus.gain.setTargetAtTime(0,now,.09);
       let rpm,gas;
       const span=(sp.max-sp.idle)*.72;
       if(now<q.releaseAt){
         const u=clamp(dt/.62);rpm=sp.idle+u*u*(3-2*u)*span;gas=sp.baseLoad+clamp(u*1.2)*(1-sp.baseLoad)
       }else{
         const u=clamp((now-q.releaseAt)/.55);rpm=sp.idle+span*(1-u);gas=.10+u*sp.baseLoad;
         if(!q.popped&&u>.12&&u<.48&&(style===46||style===43||style===44||kIdx>=2)){
           q.popped=true;mtPop(inBus,style,now+.02,kit,style===43?1.05:.85);
           if(style===43||kIdx>=2)mtPop(inBus,style,now+.12,kit,.72)
         }
       }
       const rev=clamp((rpm-sp.idle)/(sp.max-sp.idle)),crank=rpm/60;
       o1.frequency.setTargetAtTime(max(20,crank*(style===44?1.5:style===46?1:style===43?1:.5)),now,.02);
       o2.frequency.setTargetAtTime(max(20,crank*(style===44?1:style===46?2.02:style===43?.505:1.01)),now,.02);
       airBp.frequency.setTargetAtTime(340+rev*1150+gas*240,now,.025);
       lp.frequency.setTargetAtTime(min(6400,(1050+rev*3400+gas*900)*kit.lp),now,.03);
       const degPerSec=max(1600,crank*360),minStep=.009;
       let guard=0;
       while(q.next<now+.065&&guard++<10){
         mtPulse(inBus,bus,style,q.next,q.cyl,rpm,gas,kit);
         let dtStep=sp.angles[q.cyl%sp.angles.length]/degPerSec;
         if(dtStep<minStep){const skip=Math.ceil(minStep/dtStep);dtStep*=skip;q.cyl=(q.cyl+skip)%sp.angles.length}
         else q.cyl=(q.cyl+1)%sp.angles.length;
         q.next+=dtStep
       }
     };
     tick();q.timer=setInterval(tick,25);return
   }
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
 return {update,horn,characterize,preview,stopPreview,releasePreview,toggleIdle,revIdle,cyberChime}
})();
