// Road vehicles. SI units inside the solver, game body mass outside it is a
// collision weight. 17–19 remain reserved for the water and flight views.
const Tyres=(()=>{
 const variants=[
 // name, paint, width, length, roof, axles, track, radius, tyre, steering, durability, weight
 ['凌风 F1',0x05d6c6,2.00,5.52,1.01,3.54,1.61,.36,.36,1.04,82,.81],
 ['小旋风 · 卡丁车',0xff5330,1.39,1.99,1.04,1.13,1.09,.147,.222,1.38,74,.34],
 ['云庭 S',0x2c405d,1.95,5.32,1.509,3.19,1.65,.365,.26,.93,113,1.62],
 ['星幕 · 长轴',0x201f32,2.04,5.78,1.661,3.51,1.71,.398,.272,.84,145,1.99],
 ['山海 U8',0xa0aa99,2.12,5.34,1.951,3.05,1.783,.438,.318,.91,186,2.23],
 ['流光 3',0xe3eaed,1.87,4.72,1.444,2.88,1.595,.344,.242,1.075,97,1.37],
 ['海湾 SU',0x37bdcf,1.974,4.988,1.448,3.00,1.682,.36,.277,1.104,108,1.55],
 ['绯羽 8',0xe32325,1.98,4.611,1.21,2.657,1.661,.351,.313,1.13,84,1.04],
 ['星河 ME',0xcfdae3,1.97,5.34,1.853,3.302,1.692,.37,.257,.892,127,1.86],
 ['钧座 · 双境',0x39202b,1.934,5.47,1.529,3.39,1.656,.369,.262,.917,132,1.81],
 ['电光 E · 卡丁车',0x09e8ce,1.37,1.947,.989,1.089,1.06,.149,.226,1.33,76,.37],
 ['赤星 100 · 卡丁车',0xffbf24,1.343,1.92,.986,1.07,1.052,.143,.213,1.28,70,.32],
 null, // 34 is the dragon mount.
 ['蓉光 · 面包车',0xdedfd8,1.66,4.39,1.75,2.72,1.433,.3,.175,.994,100,1.02],
 ['赶场 · 货运电三轮',0x3584ad,1.34,3.04,1.77,2.014,1.08,.264,.108,1.27,73,.57],
 ['蓉巷 · 客运电三轮',0xb52e31,1.32,2.782,1.817,1.861,1.052,.251,.115,1.19,82,.61],
 ['闪电 · 碰碰车',0xff5d3a,1.68,1.96,1.18,1.08,1.17,.146,.18,1.65,125,.36],
 ['川岳 · 渣土车',0xbc4135,2.50,8.32,3.16,5.22,2.032,.516,.304,.78,282,3.85],
 ['AE86 · 藤原豆腐店',0xf4f2e9,1.625,4.205,1.335,2.4,1.35,.293,.185,1.17,84,.86]
 ];
 // Styles 41–46 are installed by the motorcycles module before this table.
 variants[47-22]=['青江 · 栏板轻卡',0x217ac4,2.11,5.995,2.52,3.36,1.59,.389,.184,.879,146,1.87];
 for(let i=0;i<variants.length;i++){
  if(!variants[i])continue;
  const [name,color,w,d,h,axle,track,r,tyre,steer,hull,mass]=variants[i],id=22+i;
  carNames[id]=name;
  drivingProfiles[id]={name,color,w,d,h,axle,track,r,tyre,steer,hull,mass,trike:id===36||id===37,kart:id===23||id===32||id===33,bumper:id===38,open:id===38||id<=23||id===32||id===33||id===36,smokeX:.4,smokeY:h*.48,smokeZ:-d*.28}
 }
 // 48: 赛博出租 · Cybercab（纯电双座无方向盘自动驾驶出租车）
 carNames[48]='赛博出租 · Cybercab';
 drivingProfiles[48]={name:'赛博出租 · Cybercab',color:0xcba45a,w:1.92,d:4.22,h:1.36,axle:2.60,track:1.67,r:.38,tyre:.23,steer:1.08,hull:118,mass:1.48,autonomous:true,smokeX:0,smokeY:.52,smokeZ:1.9};
 // Game tuning by model. kg, static front load, front drive split, CoG height,
 // peak dry mu, axle torque/r/m, electronic cut (km/h), rev limit, gears,
 // synth voice, aerodynamic load at 60 m/s (weight fraction), spring frequency.
 const tables=[
 [1590,.51,0,.50,1.10,5.61,250,6900,8,'six',.03,30],
 [1460,.61,1,.55,.99,3.94,185,5750,6,'hybrid',0,27],
 [1480,.392,0,.421,1.381,9.54,308,8200,7,'boxer',.14,36],
 [2080,.54,0,.762,.993,4.94,182,5360,6,'truck',0,25],
 // TF05: open roll hoops over a heavy low chassis. 1.661 m track and
 // a 0.68 m mass centre give a static stability factor of 1.22.
 [1960,.528,.5,.68,1.02,4.64,156,6320,6,'trail',0,23],
 [1595,.432,.28,.371,1.4,10.95,350,8700,7,'v12',.41,40],
 [1880,.45,.41,.387,1.39,13.84,407,6750,7,'w16',.33,37],
 [2150,.54,.38,.617,1.228,11.13,305,6770,8,'v8',.06,28],
 [10700,.405,0,1.035,1.034,3.57,100,2320,5,'bus',0,21],
 [16500,.50,.50,.99,.86,2.6,48,2010,1,'hydraulic',0,20],
 [6330,.53,.49,.879,1.02,4.71,123,2950,6,'rescue',0,24],
 [21000,.50,.50,.839,1.02,4.41,78,2550,5,'tracks',0,23],
 [1850,.532,.365,.515,1.162,8.69,248,7030,8,'patrol',.04,32],
 [3190,.572,1,.905,.987,4.02,165,4200,6,'van',0,24],
 [12900,.437,0,1.19,1.04,3.8,113,2730,5,'fire',0,21],
 [93,.44,0,.83,.912,2.86,46,130,1,'pedal',0,33],
 [184,.45,0,.634,.963,3.58,62,5900,1,'moped',0,31],
 null,null,null,
 [269,.51,0,.583,1.29,14.73,298,13900,6,'sportbike',.21,38],
 [411,.43,0,.546,1.128,9.52,196,6180,6,'twin',.008,26],
 [806,.455,0,.297,1.748,23.4,349,13500,8,'formula',1.41,48],
 [171,.437,0,.235,1.337,9.31,99,12800,1,'kart',0,49],
 [2070,.535,.337,.521,1.079,6.34,250,6530,9,'silk',.021,24],
 [2670,.517,0,.619,1.021,8.56,250,5850,8,'twelve',0,20],
 [3420,.496,.5,.815,1.032,10.7,200,12400,1,'quad',0,23],
 [1810,.477,0,.42,1.097,5.67,201,15300,1,'electric',.06,32],
 [2180,.48,.334,.413,1.241,12.06,265,20100,1,'dual',.16,36],
 [1450,.395,0,.356,1.47,14.61,340,8270,7,'rosso',.356,42],
 [2790,.511,.413,.641,1.06,5.92,180,16100,1,'shuttle',.016,23],
 [2345,.539,.339,.551,1.09,7.23,250,6160,9,'limo',.039,21],
 [192,.456,0,.211,1.37,11.12,86,12400,1,'ekart',0,47],
 [156,.443,0,.223,1.302,4.64,77,10900,1,'club',0,50],
 null,[1220,.535,0,.763,.954,4.33,155,6100,5,'van',0,24],
 [573,.365,0,.612,.893,2.99,43,4350,1,'electric',0,24],
 [602,.416,0,.641,.917,3.16,48,4850,1,'electric',0,26],
 [260,.47,0,.25,1.23,7.4,31,6200,1,'electric',0,37],
 [14800,.41,0,1.21,.98,3.36,92,2350,8,'bus',0,20],
 [940,.53,0,.457,1.046,5.06,180,7600,5,'twincam',0,30],
 [165,.45,0,.51,1.12,5.1,125,8800,1,'tx250',.022,33],
 [375,.44,0,.53,1.15,8.6,185,5800,6,'roadking',.012,24],
 [202,.45,0,.52,1.32,13.8,275,10200,6,'ktm1290',.075,34],
 [193,.46,0,.49,1.28,11.2,255,14000,6,'zx820',.102,36],
 [192,.45,0,.54,1.16,6.6,150,8200,1,'advscooter',.025,31],
 [191,.46,0,.48,1.38,16.2,315,16500,6,'v4',.19,38],
 [2580,.555,0,.744,.996,3.93,90,3600,6,'diesel4',0,23],
 [1580,.48,0,.41,1.16,6.2,180,14000,1,'cybercab',.06,31]
 ];
 // Wheel speed at the limiter in each gear, expressed as a fraction
 // of design speed. Long first gears for the superbike and formula car,
 // a close top stack for track cars and wide intermediate ratios for vans.
 const stacks={
   1:[1],5:[.198,.371,.544,.757,1],6:[.221,.37,.521,.668,.851,1],
   7:[.241,.373,.502,.634,.773,.9,1],8:[.197,.314,.437,.56,.694,.799,.911,1],
   9:[.18,.291,.401,.494,.61,.719,.822,.919,1]
 };
 const sports={
    2:[.256,.417,.576,.719,.835,.922,1],
    5:[.268,.424,.572,.71,.831,.931,1],
    6:[.238,.346,.479,.636,.782,.905,1],
    7:[.204,.319,.462,.587,.724,.834,.926,1],
   20:[.472,.596,.718,.834,.922,1],21:[.312,.474,.615,.748,.877,1],
   22:[.309,.448,.569,.671,.765,.852,.93,1],
   29:[.247,.397,.536,.675,.806,.926,1],
   39:[.126,.205,.294,.402,.527,.668,.829,1],
   40:[.28,.469,.663,.855,1],
   42:[.32,.50,.65,.78,.90,1],
   43:[.37,.53,.68,.80,.91,1],
   44:[.42,.56,.70,.81,.91,1],
   46:[.46,.59,.71,.83,.92,1],
   47:[.155,.263,.397,.568,.788,1]
 };
 // Effective power at the driven tyres in kW and the fraction used
 // to overcome drag at the speed limiter. A limited luxury car has
 // more headroom at its top speed than an aerodynamic-limited coupe.
 const powerMap=[
   [176,0.76],[93,0.56],[281,0.892],[157,0.63],[173,0.51],
   [412,0.883],[574,0.917],[378,0.858],[185,0.57],[112,0.45],
   [167,0.6],[294,0.53],[304,0.59],[116,0.65],[273,0.52],
   [0.96,0.57],[4.28,0.59],null,null,null,
   [126,0.846],[64,0.805],[618,0.837],[19.8,0.85],[273,0.57],
   [377,0.554],[731,0.57],[190,0.559],[493,0.656],[451,0.876],
   [358,0.531],[341,0.479],[18.4,0.788],[10.3,0.83],null,[62,.8],
   [4.6,.66],[5.4,.59],[5.6,.64],[218,.54],[82,.72],
   [15.1,.71],[63,.75],[118,.76],[90,.78],[24,.72],[145,.79],[68,.714],[185,.56]
 ];
 // Passenger vehicles act on the rear axle. Tracked vehicles alone
 // require both tracks to stop, with no independent rear caliper.
 const FRONT=1,REAR=2,BOTH=3;
 const parkingByModel={9:BOTH,11:BOTH};
 // Bank limit (rad), response frequency and the share of tyre capacity
 // reserved for balance under a hard combined braking/turning request.
 const riders={
   16:{bank:.759,rate:22,rollOff:.12,brakeLean:.62,reserve:.295},
   20:{bank:.86,rate:25,rollOff:.71,brakeLean:.625,reserve:.363},
   21:{bank:.765,rate:20,rollOff:.67,brakeLean:.53,reserve:.19},
   41:{bank:.779,rate:24,rollOff:.42,brakeLean:.56,reserve:.22},
   42:{bank:.765,rate:20,rollOff:.65,brakeLean:.53,reserve:.19},
   43:{bank:.875,rate:26,rollOff:.75,brakeLean:.60,reserve:.34},
   44:{bank:.853,rate:24,rollOff:.70,brakeLean:.60,reserve:.32},
   45:{bank:.786,rate:22,rollOff:.49,brakeLean:.55,reserve:.23},
   46:{bank:.892,rate:26,rollOff:.77,brakeLean:.60,reserve:.36}
 };
 let mode=0;
 function assisted(f){return mode===1||mode===0&&(!padActive||!!f.rider)}
 for(let id=0;id<tables.length;id++){
  if(!tables[id])continue;
  const f=drivingProfiles[id],[kg,front,drive,cg,mu,pull,kph,limit,gears,voice,aero,spring]=tables[id],top=kph/3.6;
  const bike=id===15||id===16||!!f.motorbike,ev=f.trike||id===16||[26,27,28,30,32,38,48].includes(id),trail=[3,4,7,9,10,11,26,45].includes(id);
  const ratios=sports[id]||stacks[gears];
  const [kW,dragShare]=powerMap[id],specific=1000*kW/kg;
  f.specificPower=specific;
  f.dragAtTop=max(.027,(specific/top-.137)*dragShare);
  const shiftTime=id===47?.205:id===40?.235:id===22?.038:id===20?.052:id===46?.075:id===44?.085:id===43?.105:id===42?.165:id===5?.063:gears===1?0:kg>3600?.18:sports[id]?.078:kg>2000?.138:.115;
  Object.assign(f,{kg,front,drive,cg,mu,pull,top,limit,gears,voice,aero,spring,bike,ev,trail,ratios,shiftTime,manual:id===40,
    // The long-wheelbase V12 has a separate straight-line service-brake
    // calibration. Keep its rear drive, wheelspin and cornering unchanged.
    brakePatch:id===25?.023:0,
    parking:parkingByModel[id]||REAR,rider:riders[id],
    rollStop:bike?0:f.open?.038:trail?.119:kg>3000?.108:.084,
    layout:drive===0?'RWD':drive===1?'FWD':'AWD',speed:top/1.34,accel:pull,
    bias:bike||f.open||parkingByModel[id]?clamp(front+cg/f.axle*.66,.52,.78):.65,inertia:kg*(f.axle*f.axle*(id===8?.133:.221)+f.track*f.track*.081),
    wheelI:kg*(bike?.023:f.kart?.021:.0109)*f.r*f.r})
 }
 // Share one specification between the showroom read-out and the road.
 // Only owned cars with changed parts get a private profile. Spawn traffic,
 // one-make time trials and pursuit AI retain the untouched fleet profiles.
 function tuned(id,mods={}){
   const f=drivingProfiles[id];
   if(!f||id===39||!mods||!Object.keys(mods).length)return f;
   const index=(key,values)=>values[mods[key]]??values[0];
   const pipe=f.ev?1:index('exhaust',[1,.995,1.016,1.034]);
   const motor=index('engine',[1,1.074,1.164,1.29])*pipe;
   // Flares increase tyre clearance and contact width, trading frontal
   // drag for grip. Front lips and rear diffusers load different axles.
   const stance=index('wide',[0,.013,.033]);
   const nose=index('front',[0,.016,.041]),diffuser=index('rear',[0,.013,.034]);
   const aero=index('wing',[0,.036,.086,.167])*(f.kg<1750?1:.84)+diffuser;
   const maximum=f.top*index('engine',[1,1.023,1.051,1.082])*Math.cbrt(pipe)/(1+aero*.14+nose*.1+stance*.43);
   // Rain compounds trade a little dry grip for drainage. Semi-slicks
   // get the opposite curve, and mixed terrain tyres retain bite on dirt.
   const dry=index('rubber',[1,1.053,.978,1.122,.963]);
   const rain=index('rubber',[1,1.035,1.166,.822,1.065]);
   const drop=index('spring',[0,.032,.059]);
   // Keep the outer radius fixed. The carcass rotates with the rim. Rain
   // channels need a deeper cap, and block tread has the most rotating mass.
   const rims=index('rim',[1,.965,.919,1.049,.885])*index('rubber',[1,1.012,1.018,.977,1.087]);
   const kW=f.specificPower*motor;
   return {...f,top:maximum,speed:maximum/1.34,pull:f.pull*(1+.84*(motor-1)),accel:f.accel*(1+.84*(motor-1)),
     specificPower:kW,dragAtTop:f.dragAtTop*(maximum/f.top)**2*(1+aero*.35+nose*.22+stance*.84),
     gripDry:dry*(1+stance),gripRain:rain*(1+stance*.44),gripDirt:mods.rubber===4?1.2:mods.rubber===3?.81:1,
     inertia:f.inertia*(1+(rims-1)*.038),wheelI:f.wheelI*rims,
     bias:index('bias',[f.bias,.55,.60,.70,.75]),brakeGain:index('brakes',[1,1.079,1.161,1.252]),
     rearAero:aero,frontAero:nose,cg:f.cg-drop,rideDrop:drop,spring:f.spring*(1+drop*3.2),
     rollStop:f.rollStop*(1-drop*4.1)}
 }
 function mount(c,mods){
   if(!c||c.rig||!drivingProfiles[c.style])return;
   // Workshop edits use a mutable draft. A live vehicle must keep its
   // mounted visuals and physics together until the next approved revision.
   c.mods=mods?{...mods}:null;c.def=tuned(c.style,c.mods);
   // A stationary fitting must not carry the old tyre inertia into a new run.
   if(c.dynamics&&!c.dynamics.tilt&&abs(c.sp)<1.7)reset(c)
 }
 // A lateral impact can trip the chassis over the outside tyre. The speed
 // lost to the obstacle bounds the angular momentum. No roll from a head-on
 // hit, riding the kerb slowly or steering while airborne.
 function trip(c,before,after,low=false){
   const f=c.def,d=c.dynamics;
   if(!d||d.tilt||f.bike||f.open||!c.grounded||!Number.isFinite(before+after))return;
   const delta=max(0,abs(before)-max(0,Math.sign(before)*after));
   if(delta<3.25||abs(before)<4)return;
   const side=-Math.sign(before),B=f.track*.5,H=f.cg;
   const I=(f.w*f.w+f.h*f.h)*.067+B*B+H*H;
   const omega=delta*H*(low?.91:.68)/I;
   const roll=omega+max(0,side*d.transferRate*f.rollStop)*.62;
   if(roll<.84)return;
   d.transfer=side;d.transferRate=0;d.tilt=side*f.rollStop;d.tiltRate=side*min(roll,6.1)
 }
 // A stopped road vehicle can change simulator (driver, mirror or street
 // lease). Restore its actual support face from the shared body angle and
 // preserve the road bank separately. The wire y is always the road surface.
 function park(c,roll=c.roll,pitch=c.pitch){
   c.parkTilt=c.wheelRate=0;
   if(!c.def?.rollStop||c.def.bike||!Number.isFinite(roll)||abs(roll)<1.26||abs(roll)>3.15)return false;
   const tilt=Math.sign(roll)*(abs(roll)>=PI*.75?PI:PI*.5);
   const bank=abs(roll-tilt)<.001?0:clamp(roll-tilt,-.29,.29);
   c.parkTilt=tilt;c.roll=clamp(tilt+bank,-PI,PI);c.crossFall=sin(bank);
   c.pitch=c.roadAngle=Number.isFinite(pitch)?clamp(pitch,-.37,.37):0;
   c.heave=c.springV=c.wobble=c.brakePitch=0;c.susp?.fill(0);
   return true
 }
 function reset(c,boarding=false){
  const tilt=boarding&&park(c)?c.parkTilt:0;
  c.parkTilt=c.wheelRate=0;c.freeWheelPhase=null;
  const f=c.def;
  c.kerbSupport=c.nextKerb=c.tyreHeights=null;c.kerbKick=0;
  const wheels=Array.from({length:f.bike?2:f.trike?3:4},(_,i)=>{
   const front=i<(f.bike||f.trike?1:2),single=f.bike||f.trike&&front;
   return {front,x:single?0:((f.trike?i-1:i)%2?.5:-.5)*f.track,z:f.axle*(front?1-f.front:-f.front),
    omega:c.sp/f.r,phase:c.trackTravel?-c.trackTravel[i%2]/f.r:c.tyrePhase||0,fx:0,fy:0,load:0,drive:0,brake:0,slip:0,alpha:0,turn:0,
    power:(front?f.drive:1-f.drive)/(single?1:2),ground:1,kind:'road'}
  });
  c.wheels=wheels;
  let gear=1;
  while(gear<f.gears&&c.sp>f.top*f.ratios[gear-1]*.95)gear++;
  c.ptrail=null;c.reverseHold=0;
  return c.dynamics={ax:0,ay:0,yaw:0,rev:0,gear,rpm:0,shift:0,effect:'',hold:0,skid:0,press:0,
    transfer:0,transferRate:0,tilt,tiltRate:0,pitchLoad:0,pitchRate:0,handPressure:0,hand:false,pedal:0,assist:true,previous:c.sp,air:0,
    reverse:false,straightHold:0,frontHelp:0,lean:0,leanRate:0}
 }
 // Lateral load transfer is a sprung response to *measured* contact force.
 // At rest the inside wheels unload at a_y / g = track / (2 * cg).
 // Beyond this support polygon the chassis pivots around the outside tyre
 // line, then around the roof edge. Moments and inertia are per unit mass.
 function rollStep(c,f,d,h,ay,down){
   if(f.bike)return;
   // A single front contact narrows the support polygon at the centre
   // of gravity. The rear track still carries lateral load transfer.
   const B=f.track*.5*(f.trike?1-f.front:1),H=f.cg,g=9.81*(cos(c.roadAngle)+down);
   // Isolate ordinary road crown and seams from the steering load. A real
   // bank still contributes its gravity component when cornering.
   const slope=c.crossFall||0,bank=Math.sign(slope)*max(0,abs(slope)-.025);
   if(!d.tilt){
     const rate=f.spring*.49;
     const offset=sin(d.transfer*f.rollStop)*H*.62;
     const target=c.grounded?((ay+9.81*bank)*H/g+offset)/B:0;
     d.transferRate+=h*rate*(rate*(target-d.transfer)-.87*d.transferRate);
     d.transfer+=d.transferRate*h;
     if(abs(d.transfer)<1)return;
     d.transfer=Math.sign(d.transfer);
     d.tilt=f.rollStop*d.transfer;
     d.tiltRate=d.transferRate*f.rollStop;
     d.transferRate=0
   }
   const sign=Math.sign(d.tilt),side=PI*.5;
   let angle=abs(d.tilt),speed=sign*d.tiltRate;
   if(c.grounded){
     const I=(f.w*f.w+f.h*f.h)*.067;
     if(angle<side){
       const arm=B*cos(angle)-H*sin(angle),height=H*cos(angle)+B*sin(angle);
       const lateral=sign*(ay+9.81*bank);
       speed+=h*((lateral*height-g*arm)/(I+B*B+H*H)-.68*speed)
     }else{
       const upper=f.h-H,theta=angle-side;
       const moment=9.81*(B*sin(theta)-upper*cos(theta));
       speed+=h*(moment/(I+B*B+upper*upper)-.55*speed)
     }
   }
   const next=angle+h*speed;
   if(next<=f.rollStop){
      // Catch the body on its suspension rather than bouncing straight
      // onto the opposite pair of tyres after a small lift.
      d.transferRate=sign*speed*.46/f.rollStop;
      d.tilt=d.tiltRate=0;return
   }
   if(c.grounded&&angle<side&&next>=side){
     // The side strike dissipates rotation. Outward sliding at the new
     // contact can still carry the body over its roof edge. Transfer that
     // impulse out of lateral momentum rather than adding a scripted spin.
     speed*=.54;
     const lever=f.w*.5,inertia=(f.w*f.w+f.h*f.h)*.067+(f.h-H)**2;
     const slip=max(0,-sign*c.slip-speed*lever);
     const impulse=min(slip/(1+lever*lever/inertia),f.h*speed*1.16);
     c.slip+=sign*impulse;speed+=impulse*lever/inertia
   }
   if(c.grounded&&angle>=side&&next<=side){angle=side;speed=0}
   else if(next>=PI){angle=PI;speed=0}
   else angle=next;
   d.tilt=sign*angle;d.tiltRate=sign*speed
 }
 // c.y remains the road reference for wheel, collision and network queries.
 // Rotate the rendered body about its supporting edge, not into the road.
 function bodyY(c){
   const f=c.def;
   if(!f?.rollStop||abs(c.roll||0)<.03)return c.y;
   const a=abs(c.roll-Math.asin(c.crossFall||0));
   if(a<=f.rollStop)return c.y;
   const side=clamp((a-f.rollStop)/1.26);
   const width=.5*(f.track+(f.w-f.track)*side);
   return c.y+max(0,sin(a)-sin(f.rollStop)*(1-side))*width+max(0,-cos(a))*f.h
 }
 // Only a driver simulates the shaft. Replicas carry one signed angular
 // speed in rad/s and apply it to the driven axle(s) in the existing mesh.
 function mirrorSpin(c,rate,t){
   if(c.rig||c.def.bike||abs(c.roll||0)<1.26){c.freeWheelPhase=null;return}
   if(Number.isInteger(rate)&&abs(rate)<=320&&rate)
     c.freeWheelPhase=((c.freeWheelPhase??c.tyrePhase??0)-rate*t)%(2*PI)
 }
 function wheelPhase(c,front,base){
   return c.freeWheelPhase!=null&&(front?c.def.drive>0:c.def.drive<1)?c.freeWheelPhase:base
 }
 function surface(c,w,rain,depth,si,co){
  const f=c.def,a=f.axle*(w.front?.5:-.5),x=c.x+si*a+co*w.x,z=c.z-co*a+si*w.x;
  const base=contactY(x,z,c.y,true),y=Kerbs.wheel(c,x,z,base);
  const deck=y>.04&&(abs(y-bridgeTop(x,z,c.y+1.3))<.17||
    typeof jianganCrossingY==='function'&&jianganCrossingY(x,z,c.y)===base);
  const clearance=c.y+sin(c.roadAngle)*a+(c.crossFall||0)*w.x-y;
  w.bump=0;
  if(w.campusRow)w.campusRow=0;
  const lap=typeof Circuits!=='undefined'&&Circuits.surface(x,y,z,w);
  const mountain=x<west||x>=east;
  const flooded=(depth>.18||!deck&&overWater(x,z))&&!CDRoads.inTube(x,c.y,z);
  const snow=y>52&&x<west&&!deck&&CDTerrain.xiling(x,z);
  const looseSnow=snow&&!lap&&!CDRoads.onRoad(x,z,y)&&!Peak.roadAt(x,z);
  // Probe each patch, including the two different surfaces under a car
  // straddling a kerb. Longquan and the west pass use Peak's road cut.
  let material=flooded?'water':lap||(snow?'snow':null);
  w.treadLift=lap?.066:.037;
  if(!material){
     material=CDRoads.wheelSurface?CDRoads.wheelSurface(x,z,y):CDRoads.onRoad(x,z,y)?'asphalt':null;
     // CDRoads.pavement is drawn 56 mm above its support plane. Keep
     // the decal just above that surface without raising the suspension.
     if(material==='asphalt')w.treadLift=.066;
     if(y>base+.02)material='stone';
     if(!material){
       const ground=typeof CDTerrain!=='undefined'&&Math.abs(y)<.14&&CDTerrain.paving?.(x,z);
       if(deck)material='asphalt';
       else if(ground)material=ground;
       else if(mountain)material=Peak.roadAt(x,z)?'asphalt':'grass';
       else if(ranStep(x,z)||!RoadReal.clearLane(x,z,0))material='asphalt';
       else material=RoadReal.clearLane(x,z,0,true)?'grass':'concrete'
     }
  }
  if(!lap&&!flooded&&z>=400&&z<560&&typeof FlightPark!=='undefined'&&FlightPark.onApron?.(x,y,z)){
    material='asphalt';w.treadLift=.049
  }
  if(!lap&&!flooded&&c.grounded&&abs(c.y)<.19&&typeof CDPlaces!=='undefined')
    CDPlaces.campusBumps?.wheel(x,y,z,w);
  w.material=material;
  const grass=material==='grass',stone=material==='stone',concrete=material==='concrete';
  const kind=w.kind=flooded?'water':lap||(snow?'snow':grass?'dirt':rain>.3?'wet':'road');
  const factor=flooded?.43:kind==='gravel'?.48:kind==='kerb'?.82:snow?(f.trail?.81:.57):
    grass?(f.trail?.463:.397):stone?.841:concrete?.925:1;
  // Compound and drainage gains apply on pavement only. Keep loose
  // surfaces distinct and the race compounds on their own calibration.
  const paved=!f.open&&(kind==='road'||kind==='wet');
  const mix=paved?(f.gripDry||1)*(1-rain)+(f.gripRain||1)*rain:kind==='dirt'||kind==='gravel'?(f.gripDirt||1):1;
  const wetLoss=grass?.398:stone?.429:concrete?.358:looseSnow?.18:f.open?.39:paved?.263:.294;
  w.mu=f.mu*mix*factor*(paved?1.054:1)*(1-rain*wetLoss);
  // The raised part compresses the tyre. Extension after the crest
  // slightly unloads the patch. A stationary tyre still supports the car.
  const rise=clamp((w.bump-(w.wasBump||0))*6.1,-.16,.16);
  w.ground=c.grounded?clamp((.37-clearance+w.bump)/.21)*(1+rise):0;
  w.wasBump=w.bump;w.y=y+w.bump;w.X=x;w.Z=z;
  // Soft ground dissipates energy even when coasting. A fully locked
  // patch slides instead of rolling: don't add full turf rolling losses
  // to measured locked-wheel deceleration a second time.
  const rolling=grass?clamp(abs(w.omega*f.r)/max(.65,abs(c.sp))):0;
  w.drag=kind==='gravel'?2.8:kind==='water'?2.4:looseSnow&&!f.trail?1.08:
    grass&&w.ground?(.411+.148*rain)*(f.trail?.87:1)*rolling/(1+.041*abs(c.sp)):0;
 }
 // Fractional throttle short-shifts in town. A strong demand kicks
 // down only when the lower gear has headroom, so ratios cannot hunt.
 function shiftGear(c,d,f,t,v,request,brake,spin){
   const shaft=c.wheels.reduce((a,w)=>a+w.power*abs(w.omega*f.r),0);
   const band=max(v,shaft)/f.top;
   const demand=clamp(request);
   const schedule=(f.open||f.motorbike?.72:.49)+(f.open||f.motorbike?.244:.474)*sqrt(demand);
   d.shift=max(0,d.shift-t);
   // The assisted driver stays in gear through a handbrake turn. Keep
   // the engine ready for a throttle catch on corner exit.
   const hold=f.manual&&v>5&&(d.hand||d.freeTurn>0);
   if(!d.shift&&f.gears>1&&!hold){
     const rpm=band/f.ratios[d.gear-1];
     if(c.sp<0)d.gear=1;
     else if(d.gear<f.gears&&!spin&&brake<.02&&(!f.manual||demand>.03)&&rpm>schedule){
        d.gear++;d.shift=f.shiftTime
     }else if(d.gear>1&&band<f.ratios[d.gear-2]*(brake>.12?.793:schedule-.143)){
        d.gear--;d.shift=f.shiftTime*.78
     }
   }
   const rev=c.sp<-.09?band*f.top/min(10,f.top*.35):band/f.ratios[d.gear-1];
   // The scooters hold a load-dependent engine speed while the belt runs
   // through its ratio range. Once fully extended, revs follow the wheel.
   const belt=f.cvt&&c.sp>=0?min(band*3.8,.34+.51*sqrt(demand)):0;
   const target=max(f.ev?0:(f.voice==='diesel4'?.216:.112)+.068*abs(request),rev,belt);
   d.rev=damp(d.rev,clamp(target-.046*!!d.shift),f.open?33:23,t);
   d.rpm=round(f.limit*d.rev)
 }
 // Only networked road vehicles have a metered tank. An EV derates
 // continuously. Combustion engines also miss intermittently near empty.
 function supply(c,t){
  const n=c.motorEnergy;
  if(n==null||n>=20)return 1;
  if(n<=0)return 0;
  if(c.motorElectric??c.def.ev)return .2+.8*sqrt(n/20);
  c.fuelTime=(c.fuelTime||0)+t;
  const phase=c.fuelTime;
  const miss=clamp((sin(phase*5.7)+.39*sin(phase*12.3)+.1)*2.1);
  return (1-.3*(1-n/20))*(1-.8*clamp((10-n)/8)*miss)
 }
 // Low-speed turns use the fork directly. At road speeds the rider requests
 // a bank. The balance loop steers the fork, leaving all yaw to the patches.
 function rideTurn(c,d,f,h,brake,speed,curve,blend,manual){
   const {bank,rate,brakeLean}=f.rider;
   const maxLat=min(9.81*Math.tan(bank),curve*(1-brakeLean*brake));
   // Keep analogue control near centre, including small corrections in a fast bend.
   const gain=1+clamp((speed-7)/24)*1.75;
   const intent=c.steer*gain/sqrt(1+(gain*gain-1)*c.steer*c.steer);
   const target=atan2(maxLat*intent,9.81)*blend;
   d.leanRate+=h*rate*(rate*(target-d.lean)-1.91*d.leanRate);
   d.lean+=h*d.leanRate;
   if(!blend)return manual;
   // Balance v * yaw against g * tan(bank). Unwind the fork when the
   // rear patch starts sliding out, including on a sudden lift or reversal.
   const rear=atan2(c.slip+c.wheels[1].z*d.yaw,max(4,c.sp));
   const goal=9.81*Math.tan(d.lean)/max(4,speed)+5.25*(rear-clamp(rear,-.048,.048));
   const beta=atan2(c.slip,max(4,c.sp));
   const error=goal-d.yaw;
   const angle=atan2(f.axle*goal,max(4,speed))+error*.235+beta*.85+goal*speed*(.0069+.022*abs(c.steer));
   // Aim just below the front slip warning (~7 degrees) with assistance.
   // At full lock let an unassisted rider scrub more of the front tyre.
   const lead=atan2(c.slip+c.wheels[0].z*d.yaw,max(4,c.sp));
   const limit=d.assist?.115:.165,fork=clamp(angle,lead-limit,lead+limit);
   return manual+blend*(clamp(fork,-.5,.5)-manual)
 }
 function wingBrake(c){
   if(c.style!==6||c.mods?.wing||c.sp<=3.1||!(c.brakePitch<0))return 0;
   const hp=c.hullMax?c.hull/c.hullMax:1;
   if(hp<.29)return 0;
   if(hp<1&&typeof GarageWear!=='undefined'){
     const hit=GarageWear.stamp?.(c),roof=hit?.roof;
     if(hit?.buckled&&hit.back>.4&&hp<.53||roof&&roof.tail*clamp((1-hp)/max(.001,roof.loss))>=.18)return 0
   }
   return clamp(-c.brakePitch*17.2-.092)*clamp((c.sp-3.1)/7.9)
 }
 function solve(c,t,wet,pilot){
  const f=c.def;
  let d=c.dynamics;
  if(!d||!d.tilt&&abs(c.sp-d.previous)>max(3,abs(c.sp)*.25))d=reset(c);
  const padMode=!pilot&&padActive,assist=d.assist=!!pilot||assisted(f);
  const raw=pilot?pilot.steer:inputX(),gas=pilot?pilot.gas:inputY(),parking=!pilot&&isDown('Space','handbrake');
  // At the keyboard an overlapping W and S otherwise adds up to neutral.
  // Keep independent analogue pedals in pro mode. A parking brake is
  // a separate mechanical constraint even with the steering centred.
  const foot=!pilot&&!padMode&&isDown('KeyS','ArrowDown','reverse');
  const overlap=foot&&(isDown('KeyW','ArrowUp','gas')||pad.y<-.01);
  const hand=parking;
  const dual=padMode&&Controller.drive.throttle>.01&&Controller.drive.brake>.01;
  const throttle=dual?Controller.drive.throttle:max(0,gas),neg=foot?1:dual?Controller.drive.brake:max(0,-gas);
  const prev=c.sp,v=abs(c.sp),speed=hypot(prev,c.slip),steerTime=raw===0?17:padMode?15:10.9;
  c.steer=damp(c.steer,raw,steerTime,t);
  const crawler=c.style===11,pivot=c.style===9||crawler;
  // Keep the independently tuned bike, crawler and open-wheel handling.
  const streetTyres=!pivot&&!f.bike&&!f.open;
  const vRef=max(v,5.9),rate=clamp(2.082-.031*v,.91,2.096)*f.steer;
  // Preserve the low-speed steering lock. At speed the steering rack gets
  // longer. The request is still an angle, never a target trajectory.
  const wetness=clamp(rainPower()||0),si=sin(c.a),co=cos(c.a),wheels=c.wheels;
  let drag=0;
  for(const w of wheels){surface(c,w,wetness,wet,si,co);drag+=w.drag/wheels.length}
  const blade=wingBrake(c),flow=(v*v+.18*c.slip*c.slip)/3600;
  const rearDown=((f.rearAero||0)+blade*.14)*flow,frontDown=(f.frontAero||0)*flow,down=f.aero*flow+rearDown+frontDown;
  const sail=!pilot?clamp(c.calendarDrag||0):0;
  d.frontDown=frontDown*f.kg*9.81;d.rearDown=rearDown*f.kg*9.81;d.hand=hand;
  const steerLimit=atan2(rate*f.axle,vRef)+.043*clamp(v/13);
  const safe=atan2(f.axle*f.mu*10.3*(1+down)*(1-.2*wetness),max(5,v*v))+.101;
  // A two-wheeler can turn its front fork into a developing slide. Model
  // caster trail through the steering axis, never by setting path or yaw.
  // The rider has less leverage at speed. The rear brake can override it.
  const trail=f.bike&&!hand&&prev>3.5?clamp(atan2(c.slip,max(v,5))*(assist?.79:.41),-.154,.154)*clamp((v-3.5)/8):0;
  // Keyboard / touch stability aid. Feed a small measured sideslip
  // correction to the steering rack during load transfer. It has no
  // knowledge of lanes, target headings or the circuit. Leave intentional
  // handbrake rotation alone until the driver has had time to catch it.
  d.freeTurn=hand?.38:max(0,(d.freeTurn||0)-t);
  const beta=atan2(c.slip,max(6,v));
  const recover=assist&&!f.bike&&!d.freeTurn&&prev>6?
      clamp(beta*.66,-.18,.18)*clamp((abs(beta)-.019)/.072)*clamp((v-6)/14):0;
  const manual=pivot?0:c.steer*min(f.bike?.534:.624,steerLimit,assist&&!hand?safe:.75)+trail+recover;
  let steer=manual;
  // A slide can take longitudinal velocity through zero while the vehicle
  // is still moving fast. Latch R only after a stop, then allow coasting
  // and reapplying the pedal without treating normal reversing as a slide.
  const stopped=c.grounded&&speed<.125;
  if(prev>.125||stopped&&neg<.06)d.reverse=false;
  if(neg<.06||!stopped)c.reverseHold=0;
  else if(c.reverseHold>0)c.reverseHold=max(0,c.reverseHold-t);
  const tipped=abs(d.tilt)>=PI*.5;
  const reversing=!tipped&&neg>0&&!dual&&!overlap&&!parking&&(d.reverse||stopped)&&!c.reverseHold;
  if(reversing)d.reverse=true;
  const brake=overlap?1:dual?neg:reversing?0:!tipped&&prev<-.12&&throttle?throttle:neg;
  const digital=foot&&brake>0;
  if(!digital)d.press=0;
  // Cable pressure stays independent of pedal pressure and ABS.
  const power=c.motorPower=supply(c,t);
  const balance=f.rider&&c.grounded&&!hand?clamp((prev-1.7)/3):0;
  const curve=f.rider?9.81*(1+down)*min(wheels[0].mu,wheels[1].mu):0;
  // Reserve front load for steering, progressively. A light throttle
  // and straight-line acceleration pass through unmodified.
  const corner=assist&&balance?balance*clamp(abs(c.steer)*1.18):0;
  const drive=corner?min(throttle,1-corner*f.rider.rollOff):throttle;
  const request=power*(parking||brake&&(!dual||assist||tipped)?0:reversing?-neg:drive);
  // Each side of the armoured carrier has one driven belt. The steering
  // transmission adds torque to the outer side and subtracts it from the
  // inner one, including in neutral. At speed the differential backs off
  // to stay inside the available lateral grip. Do not impose a heading:
  // the four normal loads and the contact forces still determine yaw.
  const steering=crawler&&!brake&&!hand&&!tipped&&c.grounded&&power>0;
  const traction=steering?clamp(wheels.reduce((sum,w)=>sum+w.mu*w.ground,0)*.25):0;
  const targetYaw=steering?c.steer*min(1.21*sqrt(traction),6.25*traction/max(v,1)):0;
  if(neg||hand||brake)c.brake=.18;
  const top=f.top*(c.hull<c.hullMax*.19?.79:1)*(drag>0&&drag!==2.8&&(!f.trail||wet>.18)?.79:1);
  const cut=request<0?min(10,f.top*.35):top;
  const neutral=!request&&!brake&&!hand;
  // The tank running dry cuts drive, not momentum. Give the player time
  // to steer to the kerb and brake. Rolling resistance parks even on grades.
  const coast=!power&&c.grounded?(1-brake)*(1.35+.3*v+.009*v*v):0;
  const damping=.137+(neutral&&power?(f.ev?1.78:.66):0)+coast+sail*(.0038*v*v+.062*v)+f.dragAtTop*(v/f.top)**2+drag*(1+.054*v)+blade*.95*flow;
  const grade=c.grounded?9.81*sin(c.roadAngle):0;
  const resistance=clamp(c.sp*3,-damping,damping)+(power||grade*c.sp>0?grade:0);
  // Unloaded driven wheels can hit the limiter ahead of the car. Reduce
  // torque with shaft speed, not just with chassis speed, so grip returns.
  const rimSpeed=wheels.reduce((a,w)=>a+w.power*abs(w.omega*f.r),0);
  const windup=clamp((rimSpeed-v)/max(6,f.top*f.ratios[d.gear-1]*.57));
  // Torque-limited launch, power-limited straight. Bound axle power
  // by the actual driven wheel speed, including slip on a wet launch.
  // A manual gearbox limits axle torque at low rpm in the taller gears.
  const peakSpeed=f.manual?.86*f.top*f.ratios[d.gear-1]:.1;
  const capacity=min(f.pull,f.specificPower/max(peakSpeed,v,rimSpeed))*(request<0?.63:1)*(1-windup*.77);
  // Torque rises with rpm up to the broad midrange. During a shift
  // the clutch unloads, then re-engages progressively.
  const torqueBand=f.gears===1||v<.1?1:1-.072*clamp((.57-d.rev)/.43)**2-.036*clamp((d.rev-.834)/.17)**2;
  const clutch=d.shift<=0?1:1-(f.manual||f.motorbike&&c.style>=41?1:f.open?.2:f.motorbike?.31:.545)*clamp(2*d.shift/f.shiftTime);
  const torque=f.kg*f.r*request*capacity*clamp((cut-v)/max(.126,min(capacity,6)*t*.75))*torqueBand*clutch;
  const n=ceil(t*180),h=t/n;
  let slipMax=0,lock=false,spin=false,push=false,slide=false,tc=false,absOn=false,rotation=0,mark=false;
  for(let k=0;k<n;k++){
   if(f.rider)steer=rideTurn(c,d,f,h,brake,speed,curve,balance,manual);
   const reserve=corner?f.rider.reserve*clamp(max(corner*1.38,abs(d.lean)*1.73)):0;
   // Long straight parking-brake holds can also use part of the front
   // service circuit. Never build this pressure during a flick or drift.
   const straight=hand&&assist&&streetTyres&&!f.trike&&!brake&&c.grounded&&!d.tilt&&
      c.sp>1&&abs(c.steer)<.10&&abs(raw)<.10&&abs(d.yaw)<.14&&abs(c.slip)<max(.3,c.sp*.065);
   d.straightHold=straight?min(.52,d.straightHold+h):0;
   d.frontHelp=.26*clamp((d.straightHold-.30)/.22);
   // The service pedal builds pressure over 155 ms. The parking cable
   // bites immediately, reaches full lock in 45 ms and releases on key-up.
   const gain=f.brakeGain||1;
   if(digital)d.press=min(.16,d.press+h);
   const ramp=clamp((d.press-.014)*gain/.141);
   const pedal=d.pedal=digital?.063+.937*ramp*ramp*(3-2*ramp):brake;
   // Split one hydraulic demand at the balance bar. Each wheel then
   // receives its share before ABS. A locked cable is still independent.
   const circuit=pedal*f.kg*f.r*(f.bike?19.5:21.6+down*17)*gain;
   const frontCircuit=circuit*f.bias,rearCircuit=circuit-frontCircuit;
   d.handPressure=hand?min(1,d.handPressure+h/.045):0;
   const antiLock=assist||digital&&mode!==2;
   const weight=f.kg*9.81,vert=weight*(cos(c.roadAngle)+down);
   // Pitch follows the measured longitudinal force, with spring/damper
   // lag and rebound. Split the *same* total normal force across both axles.
   const rate=f.spring*.81,load=c.grounded?d.ax*f.cg/(9.81*f.axle):0;
   d.pitchRate+=h*rate*(rate*(load-d.pitchLoad)-1.43*d.pitchRate);
   d.pitchLoad=clamp(d.pitchLoad+d.pitchRate*h,-.36,.36);
   const transfer=clamp(weight*d.pitchLoad,-vert*.36,vert*.36);
   const frontLoad=clamp((vert-d.rearDown-d.frontDown)*f.front+d.frontDown-transfer,vert*.053,vert*.947);
   d.frontLoad=frontLoad;d.rearLoad=vert-frontLoad;
   const onSide=abs(d.tilt)>=PI*.5;
   const diff=steering&&!onSide?clamp((targetYaw-d.yaw)*19+targetYaw*4.6,-9,9)*f.kg*f.r*.25*power:0;
   let sumX=0,sumZ=0,moment=0,frontSlip=0,rearSlip=0;
   for(const w of wheels){
    const share=w.front?f.front:1-f.front;
    const axle=w.front?frontLoad:vert-frontLoad;
    const single=f.bike||f.trike&&w.front;
    const normal=w.load=onSide?0:(single?axle:axle*.5*(1-Math.sign(w.x)*d.transfer))*w.ground;
    // Full ABS on tarmac keeps the patch near peak longitudinal grip.
    // Ease the benefit away as steering uses up the friction circle.
    const cable=hand&&(f.parking&(w.front?FRONT:REAR));
    const clamped=w.clamped=!!cable&&d.handPressure>=.999;
    const asphalt=streetTyres&&w.material==='asphalt';
    const brakeBonus=asphalt&&!request?(f.brakePatch||0)*(1+.74*wetness):0;
    const grip=pedal&&!clamped&&!f.open&&!f.bike&&(w.kind==='road'||w.kind==='wet')?
      1+pedal*(brakeBonus+(antiLock?(asphalt?.033+.059*wetness:.025+.057*wetness):0))*clamp(1-abs(steer)*4):1;
    const limit=w.cap=normal*w.mu*grip;
    const turn=w.turn=w.front?Math.atan(Math.tan(steer)/(1-w.x*Math.tan(steer)/f.axle)):0;
    const sn=sin(turn),cs=cos(turn);
    const u=c.sp-w.x*d.yaw,b=c.slip+w.z*d.yaw;
    const longitudinal=cs*u+sn*b,lateral=cs*b-sn*u;
    const roll=clamped?0:w.omega*f.r,scale=max(3.4,abs(longitudinal));
    const ratio=w.slip=(roll-longitudinal)/scale;
    // A long belt scrubs across the ground during a pivot. Resist its
    // centre's sideways velocity but let pads slide round that centre.
    // Using four independent steering tyres here arrests a turn at rest.
    const alpha=w.alpha=atan2(crawler?c.slip+.024*w.z*d.yaw:lateral,scale);
    const lateralGain=crawler?12.4:(f.open?14.9:c.style===8?15:f.bike?12.2:13.3)*(w.front?1:1.13);
    // Cornering stiffness grows more slowly than load. In particular a
    // lightly loaded rear tyre under braking still provides directional
    // stability until its smaller friction circle is exhausted.
    const loadGain=f.bike?clamp(vert*share/axle,.56,2.78)**.83:sqrt(clamp(vert*share/axle,.72,1.72));
    // Quicker initial bite at the front and a gentler follow-through
    // at the rear. Taper off beyond ~5 degrees of slip. The same patch
    // still has to share a single friction circle with drive and brakes.
    const bite=streetTyres?1+(w.front?.14:.05)/(1+(alpha/.09)**2):1;
    const response=alpha*lateralGain*loadGain*bite;
    let side=-limit*response/sqrt(1+response*response);
    if(antiLock&&pedal&&!clamped){
       const corner=limit*(1-.32*pedal);
       side=clamp(side,-corner,corner)
    }
    const available=sqrt(max(0,limit*limit-side*side));
    let motor=torque*w.power;
    if(onSide){
      // With no contact patch neither TC nor ABS has a road speed to
      // follow. Hold first gear, let unloaded shafts wind up against the
      // rev limiter, and retain the real axle split and brake circuits.
      const target=sqrt(max(0,request))*f.top*f.ratios[0]/f.r;
      motor=w.power&&request>0?min(f.kg*f.r*f.pull*w.power*request,
        max(0,target-w.omega)*f.wheelI*8):0
    }else if(crawler){
      const maxTorque=.973*available*f.r;
      motor=clamp(motor-Math.sign(w.x)*diff,-maxTorque,maxTorque)
    }else if(pivot&&!brake&&!hand)motor-=Math.sign(w.x)*c.steer*f.kg*f.r*2.36*power;
    let stop=(w.front?frontCircuit:rearCircuit)/(single?1:2);
    if(assist&&!onSide){
      const cap=available*f.r;
      if(abs(motor)>cap*.973){tc=true;motor=Math.sign(motor)*cap*.973}
    }
    if(cable)stop=max(stop,f.kg*f.r*16*d.handPressure);
    else if(d.frontHelp&&w.front)stop=available*f.r*d.frontHelp;
    else if(!onSide&&antiLock&&stop>available*f.r*(.986-reserve)){
      absOn||=normal>20&&abs(longitudinal)>.8;stop=available*f.r*(.986-reserve)
    }
    w.drive=motor;w.brake=stop;
    // Implicit relaxation couples shaft inertia and the tyre patch, including
    // the reaction torque. Static braking cannot reverse a locked wheel.
    const ih=h/f.wheelI;
    const torqueFree=w.omega+ih*motor;
    const predicted=torqueFree-clamp(torqueFree,-ih*stop,ih*stop);
    const spring=limit*13.4/scale;
    let req=(predicted*f.r-longitudinal)*spring/(1+spring*ih*f.r*f.r);
    // Beyond the slip peak the tread slides. Reserve the lower drive
    // curve for wheelspin; braking still shares one longitudinal/lateral
    // friction circle and cannot bypass the weight transfer above.
    const loss=stop&&ratio*longitudinal<0?(asphalt?.116+.014*wetness:w.material==='grass'?.151:.196):.196;
    let kinetic=1-loss*clamp((abs(ratio)-.122)*2.3)-.091*clamp((abs(alpha)-.195)*2.46);
    // Once the calliper can hold a fully stopped rim, slide against the
    // patch velocity for both kinds of lock. Keep each compound's loss.
    const speedAtLock=clamped||stop>0&&abs(roll)<.02?hypot(longitudinal,lateral):0;
    if(clamped||!antiLock&&speedAtLock>.44&&stop>=abs(torqueFree/ih+limit*kinetic*f.r*longitudinal/speedAtLock)){
       // A locked tyre slides opposite *patch* velocity, with no steering
       // stiffness or lateral grip left over for free. Blend near standstill.
       if(clamped)kinetic=asphalt?.944-.034*wetness:w.kind==='dirt'?.849:w.kind==='gravel'?.81:.89-.034*wetness;
       const drag=limit*kinetic/max(.18,speedAtLock);
       req=-drag*longitudinal;side=-drag*lateral
    }else if(speedAtLock>0&&speedAtLock<.9&&!request){
       // The rolling slip denominator softens the patch at walking speed.
       // A stopped rim can instead hold a grade, limited by both the
       // calliper torque and the friction remaining after lateral force.
       const hold=min(available,max(0,stop-abs(torqueFree)/ih)/f.r);
       const target=-hold*clamp(longitudinal/.18,-1,1);
       req+=(target-req)*clamp((.9-speedAtLock)/.48)
    }
    const correction=min(1,limit*kinetic/max(.00001,hypot(req,side)));
    const longitudinalForce=w.fx=req*correction;
    w.fy=side*=correction;
    const free=torqueFree-ih*longitudinalForce*f.r;
    w.omega=clamped?0:clamp(free-clamp(free,-ih*stop,ih*stop),-38/f.r,(f.top+23)/f.r);
    if(!normal)w.omega*=exp(-h*(onSide&&w.power&&request<=0?2.7:.32));
    if(onSide&&!motor&&abs(w.omega)<.15)w.omega=0;
    w.phase-=h*w.omega;
    const fx=cs*side+sn*longitudinalForce,fz=cs*longitudinalForce-sn*side;
    sumX+=fx;sumZ+=fz;moment+=w.z*fx-w.x*fz;
    if(!k){w.scuff=0;w.mark=false;w.ink=0}
    if(normal>20){
      const skid=abs(alpha);
      if(w.front)frontSlip=max(frontSlip,skid);else rearSlip=max(rearSlip,skid);
      if(stop&&abs(longitudinal)>3.3&&abs(w.omega*f.r)<abs(longitudinal)*.14)lock=true;
      if(abs(motor)>1&&abs(roll)>abs(longitudinal)+3&&abs(ratio)>.19)spin=true;
      // ABS releases below walking pace. Do not stamp a dark block or
      // emit smoke at its stop. A stationary burnout still has high roll.
      const motion=clamp((max(abs(roll),abs(longitudinal),abs(lateral))-1.94)*.86);
      w.scuff=max(w.scuff,abs(ratio)*clamp(abs(roll-longitudinal)/3.4)*motion,skid*clamp(v/6)*1.34);
      // Abrasion needs actual sliding work. ABS can leave light traces
      // at high utilisation without locking or producing a smoke cloud.
      const speedSlip=hypot(roll-longitudinal,lateral);
      const shear=hypot(longitudinalForce,side)/max(1,limit);
      if(w.kind!=='water'&&speedSlip>.44){
        // Frictional work at the contact patch, not brake pressure.
        // A rolling ABS patch at ~7% slip leaves a very faint trace at
        // speed. Locked rubber, wheelspin and lateral scrubbing dig in.
        const slide=clamp((max(abs(ratio),skid*1.34)-.088)*2.14);
        const polish=clamp((speedSlip-1.31)*1.39)*clamp((shear-.884)*14);
        const loose=w.kind==='dirt'||w.kind==='gravel'||w.kind==='snow';
        const scrub=slide*clamp((speedSlip-.44)*.64)*clamp((shear-.19)*2.4);
        w.ink=max(w.ink,motion*(loose?.82*scrub:(.63*scrub+.086*polish)*(1-.65*wetness)));
        if(w.ink>=.022)mark=w.mark=true
      }
      slipMax=max(slipMax,w.scuff)
    }
   }
   // A kart has a live rear axle. Both rear wheels carry the same
   // angular speed after the torque exchange, the inside tyre unloads.
   if(f.kart)wheels[2].omega=wheels[3].omega=.5*(wheels[2].omega+wheels[3].omega);
   if(crawler)for(let side=0;side<2;side++){
     const nose=wheels[side],tail=wheels[side+2];
     nose.omega=tail.omega=.5*(nose.omega+tail.omega);
     nose.phase=tail.phase=.5*(nose.phase+tail.phase)
   }
   // Side/roof contact replaces wheel traction with sliding body friction.
   const scrape=onSide&&c.grounded?min(1/h,6.6/max(.01,hypot(c.sp,c.slip))):0;
   const ax=sumZ/f.kg-(onSide?0:resistance)-scrape*c.sp;
   const ay=sumX/f.kg-scrape*c.slip;
   if(sail&&c.grounded&&!onSide)moment+=sail*f.kg*f.axle*clamp((c.slip-d.yaw*f.axle*.46)*v*.0035,-.7,.7);
   rollStep(c,f,d,h,ay,down);
   d.ax=damp(d.ax,ax,13,h);d.ay=damp(d.ay,ay,16,h);
   d.yaw+=h*moment/f.inertia;
   const slowRate=clamp(1-abs(c.sp)/5);
   const yawDrag=crawler&&!onSide?.38+(hand||brake?slowRate*6:0):
     .29+slowRate*6+(onSide?3:assist&&!hand?.72:0)+(f.bike?clamp(v/27)*1.39:0);
   d.yaw=clamp(d.yaw*exp(-h*yawDrag),-3.5,3.5);
   const rot=h*d.yaw,s=sin(rot),a=cos(rot),forward=c.sp+ax*h,across=c.slip+ay*h;
   c.sp=forward*a+across*s;c.slip=across*a-forward*s;
   if(!request&&!dual&&(brake||hand)&&prev*c.sp<0)c.sp=0;
   rotation+=rot;
   push||=v>7&&frontSlip>.121&&frontSlip>rearSlip*1.24&&abs(steer)>.05;
   slide||=v>4.2&&rearSlip>.155&&abs(c.slip)>max(1.25,v*.098)&&rearSlip>frontSlip*.84
  }
  if((!request||hand)&&abs(c.sp)<.125&&c.grounded){c.sp=0;if(abs(c.slip)<.12)c.slip=0}
  // Include the ground snap above. Otherwise a frame ending at 0.10 m/s
  // can skip the dwell between braking and reverse under a held pedal.
  if(!dual&&neg>.09&&!d.reverse&&!stopped&&c.grounded&&hypot(c.sp,c.slip)<.125){
    c.sp=c.slip=0;c.reverseHold=.16
  }
  c.turn=c.steerOut=-steer;
  c.a+=rotation;c.spinSteer=d.yaw;
  if(c===vehicle&&modeCam===1&&!director){driveCam+=rotation;player.a+=rotation}
  const pitch=d.pitchLoad*9.81*f.axle/max(.16,f.cg);
  c.brakePitch=damp(c.brakePitch,clamp(pitch*(f.open?.0011:.00345),-.076,.048),14,t);
  d.previous=c.sp;d.lock=lock;d.spin=spin;d.slide=slide;d.push=push;d.tc=tc;d.abs=absOn;
  d.skid=clamp((slipMax-.137)*3.31);
  const event=slide?'DRIFT':spin?'SPIN':lock?'LOCK':push?'PUSH':absOn?'ABS':tc?'TC':'';
  if(event){d.effect=event;d.hold=.32}else if((d.hold-=t)<0)d.effect='';
  c.wheelRate=0;
  if(abs(d.tilt)>=PI*.5){
    const shaft=wheels.reduce((n,w)=>n+w.power*w.omega,0);
    const rev=abs(shaft)*f.r/(f.top*f.ratios[0]);
    d.gear=1;d.shift=0;
    d.rev=power?damp(d.rev,clamp(max(f.ev?0:.112,rev)),23,t):0;
    d.rpm=round(f.limit*d.rev);
    c.wheelRate=round(clamp(shaft,-320,320))
  }else if(power)shiftGear(c,d,f,t,v,request,brake,spin);
  else d.rpm=d.rev=d.shift=0;
  if(crawler){
    const travel=c.trackTravel??=[0,0];
    travel[0]=-wheels[0].phase*f.r;travel[1]=-wheels[1].phase*f.r
  }
  c.engineLoad=max(abs(request),abs(targetYaw)*.57);
  if(pilot)return slide;
  if(c.grounded&&(mark||c.ptrail)&&!carWater(c)){
    if(mark&&d.skid>.113&&rnd()<t*(spin?33:17)*d.skid)roadSmoke(c,f,drag>.5);
    tyreTrack(c);
    if(!mark)c.ptrail=null
  }else c.ptrail=null;
  if(slide){
    c.sliding=(c.sliding||0)+t;
    if(c.sliding>.35){c.drift=(c.drift||0)+t*v;stats.drift=(stats.drift||0)+t*v}
  }else{
    if(c.sliding>.47&&c.drift>3.3){award(round(c.drift*14),'漂移 '+round(c.drift)+' m');sfx('chime',.37)}
    c.sliding=0;c.drift=0
  }
  stats.meters+=v*t;stats.maxSpeed=max(stats.maxSpeed,v);rush=damp(rush,throttle>.85&&v>13?1:0,4,t);
  return slide
 }
 return {solve,reset,park,bodyY,mirrorSpin,wheelPhase,tuned,mount,trip,wingBrake,assisted,cycle(){mode=(mode+1)%3},get mode(){return mode},label(){return ['自动','辅助','专业'][mode]}}
})();
function drivePhysics(c,t,wet,pilot=null){
 const result=Tyres.solve(c,t,wet,pilot);
 if(!pilot&&typeof Tofu!=='undefined')Tofu.load(c,t);
 return result
}
