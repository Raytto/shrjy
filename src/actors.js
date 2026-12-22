// ─── actors.js ───
/* @include people/catalog.js */
/* @include people/model.js */
/* @include people/world.js */
/* @include people/view.js */
/* @include people/studio.js */
const clothes=[0xbc4a38,0x367692,0x337e62,0x724673,0xd2a157,0x31537b,0xde6e2d,0xd3d4cd,0x26384d],skins=[0xf8bc81,0xd8945a,0x9b5d3f,0xf4bc91,0xdc995c],paint=[0xbedaeb,0xda4b37,0x395a81,0x34674d,0xf4eee0,0x23536e,0xb5b8bf,0xe39e26];
let neighbor=null,nearCar=null,buddy=null,faceTime=0,waveTime=0,punchTime=0,punchSide=1,driveCam=0,lookFree=0,drift=0,carMode=false;
const blip=(o,p)=>hypot(o.x-p.x,o.z-p.z);
const localFrame=M(),partFrame=M(),joint=M(),limb=M(),headMat=M(),baseMat=M(),torsoFrame=M();
// The standing pelvis is 840 mm above the floor. A level shoe needs
// 121.5 mm from sole to ankle. Share the remaining reach across both
// leg segments, keeping the same slight forward bend at the knee.
const plantedLegs=[-1,1].map(q=>[V(q*.134,-.116,0),V(q*.134,-.433,.034),V(q*.134,-.7185,.052)]);
function model(frame,x,y,z,w,h,d,color,id=0,a=0,p=0,r=0,B=dyn,u=1,v=1,ao=1){
 const local=trs(partFrame,x,y,z,w,h,d,a,p,r);B.add(m1.multiplyMatrices(frame,local),color,id,u,v,ao);
}
const genders=['阿橙','小谷','阿澈','米娅','杰克','阿嘉','乔伊','路易','诺拉','森森','瑞安','莫莉','萨姆','麦克','辛迪','艾比','凯文','伊万','里奇','艾拉','莱恩','乔治','小杰','莉亚','戴维','安东','小苏','卢卡'];
function civilian(x,z,path=null,seated=false){
 const id=crowd.length,a=rr(-PI,PI),n={type:'citizen',name:genders[id%genders.length],id,x,y:max(0,groundAt(x,z)),z,a,vy:0,vx:0,vz:0,path,goal:0,
 seated,palette:pick(clothes),skin:pick(skins),hair:pick([0x261c19,0x532c19,0x181b24,0xc58748,0x693321]),pants:pick([0x202938,0x334858,0x664735,0x353639]),variant:id%6,
 step:rr(0,6),speed:0,panic:0,look:0,down:0,angry:0,strike:0,wait:rr(0,2),wave:0,follow:false,swim:false,stuck:0,heading:a,tilt:0};
 crowd.push(n);return n;
}
function addCar(x,z,a,color,style=0,bot=false,driver=true){
 const c=buildCar(x,z,a,color,style,bot,driver);
 cars.push(c);return c
}
// Presentation-only vehicles never join traffic, collisions or the seat registry.
function buildCar(x,z,a,color,style,bot=false,driver=false){
 const c={type:'car',x,y:max(0,groundAt(x,z)),z,a,color,style,bot,driver:driver?civilian(x,z,null,true):null,passenger:null,sp:bot?rr(5,8):0,vx:0,vz:0,vy:0,turn:0,roll:0,pitch:0,
 brake:0,light:0,door:0,soak:0,dmg:0,dead:false,spin:0,drag:0,trip:0,stop:0,locked:0,slip:0,steer:0};
 return prepareCar(c);
}
/* @include vehicles/shared-bikes.js */
/* @include vehicles/side-parking.js */
/* @include vehicles/street-trikes.js */
/* @include vehicles/street-trike-art.js */
function initActors(){SharedBikes.reset();SideParking.reset();StreetTrikes.reset();populateMetro();specialFleet();D4Access.spawn();if(typeof AutoFlow!=='undefined')AutoFlow.reset();CDRoads.traffic.reset();Motorbikes.park();Tennis.walkers()}
// The rig faces local +Z, with its spine along +Y. Preserve the same eye
// height while going from treading water to the horizontal crawl. Peers
// infer cadence from speed, so the existing swim flag is sufficient.
function swimPose(o,hero){
 const effort=hero?o.swimDrive||0:clamp((o.speed||0)*.235);
 const dip=hero?o.swimDip||0:clamp((currentAt(o.x,o.z).h-o.y-.94)/.64);
 const phase=hero?o.swimPhase||0:sim*4.8;
 const angle=.46+.86*effort+dip*(.45-.27*effort)-.23*clamp((o.vy||0)/4,-1,1);
 const roll=.16*effort*cos(phase-1.11)*(1-.47*dip);
 const hip=.933-.695*cos(angle)+.019*cos(phase*2-.8)*(1-dip);
 return {effort,dip,phase,angle,roll,hip}
}
function swimArm(p,q){
 const wave=p.phase+(q<0?0:PI),pull=sin(wave),reach=cos(wave),drive=p.effort;
 // Sweep outwards while sculling. Reach, pull and recover at pace;
 // blending the direction avoids a full turn as the stroke wraps.
 const x=mix(.79+.13*reach,.18+.33*max(0,-pull),drive);
 const y=mix(-.31+.1*pull,reach,drive);
 const z=mix(.29+.24*pull,pull*(pull<0?1-.38*p.dip:1),drive);
 return {arm:atan2(-z,-y),spread:q*atan2(x,hypot(y,z)),
    elbow:mix(-.86,-.13-.84*abs(pull)-.28*max(0,-pull),drive)}
}
function personMesh(o,hero=false){
 if(hero&&typeof DanceHall!=='undefined'&&DanceHall.hero(o))return;
 if(hero&&CityLife.sugar.focused())return;
 if(hero&&(gate==='bottle'||gate==='cake'||gate==='pebble'))return;
 if(hero&&gate==='deskPC'&&Workday.focused())return;
 if(!hero&&o.down)StreetDamage.dizzy(o);
 if(o.skate&&typeof SkateArt!=='undefined'&&SkateArt.rider(o,hero))return;
 const outfit=hero||o.racket?.side===1?guard?.kit?.wear:o.outfit;
 const slide=o.playSlide,seat=slide?.seat||0;
 const view=hero&&typeof BodyFacing!=='undefined'?BodyFacing.pose(o):o;
 const facing=view.a,pitch=view.p||0;
 const sitting=!!slide||(hero?!!o.stool:!!o.courtSit),a=hero?PI-(o.stool?o.stool.yaw:facing):o.a,t=o.step||0;
 const lod=People.detail(o,hero),art=People.art,seed=Number.isFinite(o.id)?o.id:0;
 const companion=!hero&&o.partner;
 const props=!hero&&(!companion||companion.native)&&o.role!=null&&abs(o.x-camera.position.x)+abs(o.z-camera.position.z)<(budget.tier>2?44:21);
 const texting=props&&wantsPhone(o),carry=props&&!o.down&&!o.panic&&!o.swim&&!o.angry&&!o.follow&&o.carry>0&&o.strike<=0;
 const gait=!sitting&&!o.swim&&!o.fly&&!o.down&&o.gait;
 const pace=gait?gait.speed:companion?.jog||o.speed;
 let lean=o.tilt||0,run=clamp((pace||0)/4),wave=o.wave>0,sw=!!o.swim;
 const crawl=sw&&(hero||o.streetPeer)&&!sitting&&!o.down?swimPose(o,hero):null;
 const forwardWeight=hero&&gait?(gait.forward??1):1,bank=hero&&gait?-(gait.side||0)*run*.092:0;
 const flying=hero&&o.fly&&!sw,bend=slide?-.114*seat:crawl?crawl.angle:-1.42*lean-(o.flinch||0)*.59+run*(flying?.42:.19*forwardWeight)+sw*.59;
 let M0=trs(baseMat,o.x,slide?o.y+.84-.558*seat:crawl?o.y+crawl.hip:o.y+(sitting?.998:.84)-(sitting?.41:0)-lean*.56+(gait?gait.rise:abs(sin(t))*.064*min(1,o.speed||0)),o.z,1,1,1,a,bend,.14*lean+bank);
 const activity=hero?Leisure.current():(o.stool?.p?.kind==='ear'||o.stool?.p?.kind==='classSeat'||o.stool?.p?.kind==='flatSeat')&&o.stool,pose=activity&&Leisure.body(o,activity);
 if(pose)M0=pose.matrix;
 const phoneLift=(hero||o.streetPeer)&&HeroLook.phoneLift?.(o,hero,pose)||0;
 if(phoneLift){wave=false;if(pose)pose.phoneLift=phoneLift}
 if(o.playScale){
   M0.elements[13]-=(M0.elements[13]-o.y)*(1-o.playScale);
   M0.scale(sc.setScalar(o.playScale))
 }
 if(companion&&companion.scale<1)M0.scale(sc.setScalar(companion.scale));
 // Pelvis and feet follow travel. Aiming, recoil and punches apply
 // above the belt only, so changing hands never moves a planted foot.
 const pelvis=M0,combat=(hero||o.streetPeer)&&!pose&&!sitting&&!sw&&!flying&&!o.down;
 const punch=combat&&!phoneLift&&o.strike>0?sin(PI*clamp(o.strike/.333)):0;
 if(crawl)M0=torsoFrame.multiplyMatrices(pelvis,trs(localFrame,0,0,0,1,1,1,crawl.roll));
 const jumping=hero&&!o.ground&&!sw&&!flying&&!sitting&&!pose&&!o.down;
 const side=hero?punchSide:o.punchSide||1;
 const supply=hero&&combat&&!phoneLift&&!o.volley&&!punch&&!shootout&&AutoEquip.art(guard);
 const armed=combat&&!phoneLift&&!o.volley&&!punch&&!supply&&(hero?guard&&tool===0&&!shootout:o.heldGun);
 const recoil=armed?(hero?clamp(kick*1.7):o.recoil||0):0;
 const focus=hero&&armed&&aimBlend&&!Online.arena&&HeroLook.rig(o,-1)?aimBlend:0;
 if(punch||armed){
   const twist=punch?-side*punch*.34:-focus*.167;
   M0=torsoFrame.multiplyMatrices(pelvis,trs(localFrame,0,0,punch*.046-recoil*.028,1,1,1,
     twist,punch*.089-recoil*.073-run*.093+focus*.047,-focus*.036))
 }
 // Pelvis/foot anchors stay in world space. Shoulders counter-rotate
 // against the stride, and unloaded shoulders rise with the breath.
 if(!pose&&!sitting&&!sw&&!flying&&!o.down&&!punch&&!armed&&!o.heldGun&&!phoneLift&&!o.racket){
   const phase=sim*2.67+seed*.77;
   M0=torsoFrame.multiplyMatrices(pelvis,trs(localFrame,0,.006*sin(phase),0,1,1,1,
     (gait?cos(t):sin(t))*run*.105-(view!==o?view.turn:0),.014*cos(phase),jumping?-.044:run*.028*sin(t)))
 }
 const glance=hero||pose?0:wave?sin(sim*4)*.19:sin(sim*.97+seed)*.15;
 const nod=hero||o.streetPeer?clamp(-pitch*.56-bend,-.76,.55):o.down>0?.34:texting?.314:sitting?-.07:0;
 let head=headMat.multiplyMatrices(M0,trs(localFrame,0,.695,0,1,1,1,
   mix(glance,-.17,phoneLift),mix(pose?pose.head:nod,.37,phoneLift)));
 if(crawl){
   const breathe=clamp((cos(crawl.phase-1.16)-.28)*1.41)*crawl.effort*(1-crawl.dip);
   const neck=clamp(-bend+.11+.34*crawl.dip-(o.p||0)*.44,-1.17,.41);
   head.multiplyMatrices(M0,trs(localFrame,0,.695,0,1,1,1,-.46*breathe,neck,crawl.roll*.5))
 }
 if(o.playPitch&&!phoneLift)head.multiplyMatrices(M0,trs(localFrame,0,.695,0,1,1,1,0,o.playPitch));
 const matchOutfit=(hero||o.streetPeer)&&typeof ArenaLoot!=='undefined'&&ArenaLoot.cap(o,hero,M0,head);
 const style=People.of(o,hero,outfit,matchOutfit);
 art.torso(style,M0,pelvis,lod,!!(sitting||pose||slide||sw||flying||o.down),sim);
 if(style.bag&&!matchOutfit)art.backpack(style,M0,lod);
 if(!matchOutfit&&flying)HeroLook.uniform(o,M0);
 if(props)workWear(o,M0);
 const face={lod,covered:matchOutfit&&!!(hero?(Online.me?.hat||ArenaKit.kit?.gear?.helmet):(o.arenaHat||o.arenaHelmet)),offset:seed*.317,expression:o.down?'down':o.panic?'panic':punch||o.strike>0?'punch':wave?'wave':o.flinch?'hurt':''};
 const rel=!hero&&typeof CityLife!=='undefined'&&CityLife.gesture(o,M0,head,face)||props&&typeof StreetRelations!=='undefined'&&StreetRelations.draw(o,M0,head,face);
 const umbrella=props&&rel!==2&&BasinRain.parasol(o,M0);
 art.head(style,head,sim,face);
 const handsBusy=(matchOutfit||supply)&&ArenaLoot.pose(o,hero,M0,supply)||companion&&Partners.accessories(o,M0,head);
 const candy=hero&&!phoneLift&&!handsBusy&&!pose&&CityLife.sugar.body(o,M0,style,lod);
 const parkArms=!phoneLift&&!pose&&!o.down&&!punch&&
   (hero?typeof StreetPlay!=='undefined'&&StreetPlay.pose():o.playArms);
 const swing=gait?gait.swing:clamp(pace*.72)*(.48+.36*run);
 const planted=hero&&combat&&o.ground&&!run&&!bend&&!lean&&!gait?.slope&&!gait?.rise&&
   !o.playScale&&!punch&&!o.volley&&!o.racket&&!shootout&&!parkArms&&!activity&&!Online.arena&&!Subway.active();
 for(let q of [-1,1]){
   if(pose){Leisure.limbs(o,q,pose,style);continue}
   let A=flying?.28+q*(.13+sin(sim*2.8)*.056):(gait?cos(t):sin(t))*q*swing;
   let arm=sw?sim*6+q*HPI:-A+.102,sz=q*.084;
   if(sitting)arm=-.66;
   if(slide){arm=-.48*seat;sz=q*(.082+.41*seat)}
   if(jumping){arm=-.31+q*.52;sz=q*(.38+.14*clamp(o.vy/6))}
   const sweep=crawl&&swimArm(crawl,q);
   if(sweep){arm=sweep.arm;sz=sweep.spread}
   else if(sw)sz=q*(.25+.12*sin(arm));
   if(carry&&q===-1){
      if(texting){arm=-.61;sz=-.127}
      else if(o.carry===1){arm*=.33;sz=-.153}
      else if(o.carry===4){arm=-.233;sz=-.148}
   }
   if(o.overtime>sim&&!o.down){arm=-.37;sz=q*(2.55+sin(sim*13)*.37)}
   if(o.down>0){arm=.27;sz=q*.99}
   else if(wave&&q===1){arm=-.45;sz=2.42+.34*sin(sim*12)}
   else if(o.panic>.2&&!sw&&!(o.overtime>sim)){arm=-1.5+A;sz=.43*q}
   if(punch){
      arm=q===side?-.55-punch*1.06-bend*.6-clamp(pitch,-1,1)*.6:-.41+punch*.17;
      sz=q===side?q*.16*punch:-q*.17
   }else if(o.strike>0&&q===1){arm=-1.53-.49*sin(o.strike*12);sz=0}
   const shared=q===-1&&!punch&&!phoneLift&&o.heldGun;
   if(shared){
     arm=-.79-clamp(o.p||0,-1,1)*.64-bend+.028*sin(t)*swing;
     sz=-.16
   }
   const held=hero&&!phoneLift&&!o.volley&&!candy&&HeroLook.rig(o,q);
   if(held){
      arm=HeroLook.arm(view,q,swing,bend,o.step);
      sz=q===1?-.53:mix(-.155,.284,focus)
   }else if(flying&&!wave)arm=.25;
   if(armed&&(held||shared))arm+=run*.09-recoil*.11;
   if(o.volley){const lift=sin(PI*clamp(o.volley.hit/.38));arm=-.58-lift*1.41;sz=-q*(.14+.26*lift)}
   const shooting=hero?shootout&&(!shootout.b||shootout.b.elapsed<.42):o.basketLift!=null;
   if(shooting){
     const lift=!hero?o.basketLift:shootout.b?1-clamp(shootout.b.elapsed*2.38):courtLaunch(shootout).value;
     arm=-1.71-.75*lift;sz=-q*.49
   }
   if(phoneLift&&q===-1)HeroLook.phoneArm(M0,style,lod,phoneLift);
   else if(!handsBusy&&!(candy&&q===-1)&&rel!==2&&!(umbrella&&q===1)&&!(o.racket&&Tennis.arm(o,q,M0))&&
      !(parkArms&&parkArms(q,M0,art,style,lod))){
     joint.multiplyMatrices(M0,trs(localFrame,q*.354,.358,0,1,1,1,0,arm,sz));
     limb.multiplyMatrices(joint,trs(localFrame,0,-.263,0,1,1,1,0,sweep?sweep.elbow:shooting?-.63:punch?(q===side?-1.07+.96*punch:-1.62):held||shared?-.67-clamp(pitch,-1,1)*.35:q===-1&&texting?-1.47:q===-1&&carry&&o.carry===4?-1.284:o.strike>0?-.13:-(.13+run*1.05)));
     if(focus&&q===1)HeroLook.support(view,style,joint,limb,lod,focus);
     else{
       art.upper(style,joint,lod);
       art.lower(style,limb,lod);
       art.palm(style,BModel.frame(limb,0,-250,0),q,lod);
       if(shared)HeroLook.peer(o,limb);
       if(held)HeroLook.hand(view,q,limb);
       if(q===-1&&carry)commuterHand(o,limb,texting);
     }
   }
   if(o.streetKickUntil>sim&&CityLife.npcs.leg(o,q,pelvis,style,lod))continue;
   if(gait&&Footwork.leg(o,q,pelvis,a,style,lod))continue;
   if(planted){
     const [hip,knee,ankle]=plantedLegs[q===1?1:0];
     art.leg(style,pelvis,q,hip,knee,ankle,BModel.frame(pelvis,134*q,-718.5,52),lod);
     continue
   }
   const flutter=crawl?crawl.phase*3:0;
   const thigh=slide?mix(-.11,-1.51+slide.slope,seat):sitting?-1.4:crawl?-.08+.24*q*sin(flutter):sw?.46+q*.28*sin(sim*8):jumping?(q>0?-.82:.09):A-.11;
   const shin=slide ? .08+.194*seat:sitting?1.52:crawl?.21+.16*q*sin(flutter-1.24):sw?.31+q*.24*cos(sim*8):jumping?(q>0?.68:.98):flying?.36-q*.21:max(.048,run*(.61+q*cos(t)*.65));
   joint.multiplyMatrices(pelvis,trs(localFrame,.134*q,-.116,0,1,1,1,0,thigh,lean*q*.34));
   art.thigh(style,joint,q,lod);
   limb.multiplyMatrices(joint,trs(localFrame,0,-.306,0,1,1,1,0,shin));
   art.shin(style,limb,q,lod);
   art.shoe(style,BModel.frame(limb,0,-275,0,sw?.48:jumping?.28:0),q,lod)
 }
}
function carMesh(c){if(c?.def?.bumper)return BumperPark.drawCar(c);if(c?.def?.trike)return TrikeArt.draw(c);if(c?.def?.motorbike)return Motorbikes.draw(c);if(typeof GaragePlus!=='undefined'&&c&&(c.style<15||c.style>=22))return GaragePlus.draw(c,carMeshStock);return carMeshStock(c)}
function carMeshStock(c){if(typeof GarageWear!=='undefined'&&!c.dead&&c.hullMax&&c.hull<c.hullMax)return GarageWear.car(c,carMeshBase);return carMeshBase(c)}
function carMeshBase(c){
 if(c===vehicle&&(modeCam===1&&typeof drawCab==='function'||c.nearLens&&modeCam===0&&!viewer&&!director))return;
 if(c.style>=15)return drawCycle(c);
 if(c.style>=4){Motor.draw(c);return}
 if(c!==vehicle&&(camera.position.x-c.x)**2+(camera.position.z-c.z)**2>204*204){
    const m=trs(baseMat,c.x,c.y,c.z,1,1,1,-c.a,c.pitch,c.roll);
    model(m,0,.61,0,2.06,.93,4.28,c.color,5);
    model(m,0,1.26,.12,1.88,.761,2.46,0x173143,5);model(m,0,c.def.h-.08,.13,1.84,.2,2.36,c.color,5);
    model(m,0,.65,-2.147,1.74,.185,.095,0xffebb2,7);model(m,0,.65,2.147,1.74,.18,.09,0xe03933,5);
    for(let side of [-1,1])for(let t of [-1,1])model(m,side*.997,.378,t*1.43,.27,.677,.74,0x223039,5);return
 }
 const a=c.a,ride=c===vehicle,paint=c.hullMax&&c.hull<c.hullMax*.34?0x664f4a:c.color,glass=0x193445,accent=0x253343,rich=c.style===2,pickup=c.style===3,taxi=c.style===1;
 const chassis=trs(baseMat,c.x,c.y,c.z,1,1,1,-a,c.pitch,c.roll);
 const q=(x,y,z,w,h,d,col,id=5,ang=0,rx=0,rz=0)=>model(chassis,x,y,z,w,h,d,col,id,ang,rx,rz);
 q(0,.43,0,1.87,.34,4.32,accent);q(0,.674,0,2.04,.451,4.31,paint);
 q(0,.91,-1.43,1.97,.15,1.34,paint,5,0,-.052);
 q(0,.856,1.61,1.976,.268,1.09,paint);
 q(0,.843,.16,1.947,.16,2.28,paint);
 const top=pickup?1.82:rich?1.49:1.64,d=pickup?1.28:1.73;
 q(0,top,0,1.765,.129,d,paint);
 q(0,(top+.89)/2,-.92,1.79,top-.8,.082,glass,6,0,.478);
 q(0,(top+.89)/2,pickup?.63:1.135,1.775,top-.8,.065,glass,6,0,pickup?0:-.413);
 q(0,.51,-2.21,1.98,.178,.14,rich?accent:0xb6bfbd);
 q(0,.51,2.21,1.98,.178,.13,rich?accent:0xb6bfbd);
 q(0,.72,-2.16,.86,.29,.089,0x18252d,58);
 q(0,.64,2.172,.54,.182,.036,0xfdedc7);
 q(0,.63,2.199,.414,.077,.018,0x3b424b,58);q(0,.765,2.199,.105,.078,.03,0xe3c882,5);
 q(0,.363,2.188,1.617,.074,.096,0x0f1e27);
 q(0,.446,2.275,1.589,.035,.036,0xabbbc5);
 q(0,.445,-2.244,.491,.121,.034,0xebdba3);
 q(0,.84,2.192,.69,.042,.042,0xe6e4db);
 if(rich){q(0,1.142,1.99,1.97,.081,.305,accent);for(let j of [-1,1])q(j*.6,1.024,1.93,.091,.23,.11,accent)}
 if(pickup){q(0,1.013,1.513,1.56,.28,1.2,0x343942,58);for(let j of [-1,1])q(.91*j,1.17,1.49,.18,.45,1.38,paint);q(0,1.18,2.114,1.91,.37,.18,paint)}
 if(taxi){q(0,1.871,.011,.83,.318,.383,0xffffff,31);q(0,1.718,0,.94,.072,.429,0x242c32)}
 for(let j of [-1,1]){
   q(j*.71,.756,-2.161,.547,.234,.069,0x27292d);q(j*.721,1.015,-1.345,.051,.023,.725,rich?0x8a2021:paint,5,0,-.056);
   q(.688*j,.757,-2.171,.419,.183,.083,c.light>0?0xffeb8b:0xfff2d6,7);
   q(.663*j,.792,2.178,.646,.231,.067,0x202c37,5);
   q(.683*j,.812,2.183,rich?.55:.461,.162,.07,c.brake>0?0xff503a:0xbe2019,c.brake>0?7:5);
   q(.42*j,.808,2.218,.081,.114,.036,c.light>0?0xffe791:0xff9d21,7);
   q(j*.778,.329,2.214,.217,.077,.173,0x1a1f25);
   const door=j<0&&c.door>0?c.door:0;
   const u=j*(.942+.49*sin(door)),az=.17-.57*(1-cos(door));
   const open=c.driver||ride||c.passenger;
   if(open){
     q(u,1.031,az,.052,.156,pickup?1.33:1.95,glass,6,j*door);
     if(!pickup)q(u,(top+.93)/2,az+.51,.056,top-.91,.929,glass,6,j*door);
   }else q(u,1.213,az,.049,top-.91,pickup?1.36:1.94,glass,6,j*door);
   q(u,.686,az,.112,.462,1.947,paint,5,j*door);
   if(door>0)q(u+j*.17,.69,az,.111,.51,1.62,paint,5,j*door);
   q(j*.922,(top+.89)/2,-.94,.104,top-.76,.119,paint,5,0,.491);
   q(j*.913,(top+.88)/2,pickup?.66:1.089,.131,top-.769,.168,paint,5,0,pickup?0:-.53);
   q(j*.961,top-.052,.071,.046,.051,pickup?1.31:1.722,0x202d32,4);
   q(j*1.022,.521,.044,.06,.056,2.031,accent);
   q(j*.957,(top+.9)/2,.167,.067,top-.87,.092,accent);
   q(j*1.076,1.113,-.73,.278,.163,.187,paint);
   q(j*1.013,.721,.43,.052,.048,.26,0xaeb7b6);
   if(taxi)q(j*1.026,.751,.142,.054,.11,1.977,0xffffff,47);
   for(let k of [-1,1]){
     const spin=k<0?c.turn:0,z=1.409*k,yy=.39+c.susp[(j>0?1:0)+(k>0?2:0)];
     model(chassis,j*.999,yy,z,.798,.242,.798,0x192126,58,spin,0,HPI,wheel);
     model(chassis,j*1.128,yy,z,.476,.044,.476,rich?0x828d91:0xb5babb,5,spin,0,HPI,wheel);
     model(chassis,j*1.159,yy,z,.238,.049,.238,0x2b3741,5,spin,0,HPI,wheel);
     for(let m=0;m<3;m++)q(j*1.162,yy,z,.025,.049,.413,0xd2d2d3,5,spin,c.tyrePhase+m*PI/3)
   }
 }
 if(c.driver||ride||c.passenger){
  for(let k of [-1,1]){const actor=k===1?c.passenger:ride?player:c.driver;if(!actor)continue;
   People.chair(actor,chassis,k*.472,.92,-.145,{driver:k<0,scale:rich?.632:.712,wheel:1.83*(c.turn||0),belt:-k})
  }
 }
}

