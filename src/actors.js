// ─── actors.js ───
const clothes=[0xbc4a38,0x367692,0x337e62,0x724673,0xd2a157,0x31537b,0xde6e2d,0xd3d4cd,0x26384d],skins=[0xf8bc81,0xd8945a,0x9b5d3f,0xf4bc91,0xdc995c],paint=[0xbedaeb,0xda4b37,0x395a81,0x34674d,0xf4eee0,0x23536e,0xb5b8bf,0xe39e26];
let neighbor=null,nearCar=null,buddy=null,faceTime=0,waveTime=0,punchTime=0,punchSide=1,driveCam=0,lookFree=0,drift=0,carMode=false;
const blip=(o,p)=>hypot(o.x-p.x,o.z-p.z);
const localFrame=M(),partFrame=M(),joint=M(),limb=M(),headMat=M(),baseMat=M();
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
 const c={type:'car',x,y:max(0,groundAt(x,z)),z,a,color,style,bot,driver:driver?civilian(x,z,null,true):null,passenger:null,sp:bot?rr(5,8):0,vx:0,vz:0,vy:0,turn:0,roll:0,pitch:0,
 brake:0,light:0,door:0,soak:0,dmg:0,dead:false,spin:0,drag:0,trip:0,stop:0,locked:0,slip:0,steer:0};
 prepareCar(c);cars.push(c);return c;
}
function initActors(){populateMetro();specialFleet();D4Access.spawn();if(typeof AutoFlow!=='undefined')AutoFlow.reset();Motorbikes.park()}
function personMesh(o,hero=false){
 if(!hero&&o.down)StreetDamage.dizzy(o);
 const sitting=hero?!!o.stool:!!o.courtSit,a=hero?PI-(sitting?o.stool.yaw:o.a):o.a,skin=o.skin,color=o.palette,n=o.variant,t=o.step;
 const companion=!hero&&o.partner;
 const props=!hero&&(!companion||companion.native)&&o.role!=null&&abs(o.x-camera.position.x)+abs(o.z-camera.position.z)<(budget.tier>2?44:21);
 const texting=props&&wantsPhone(o),carry=props&&!o.down&&!o.panic&&!o.swim&&!o.angry&&!o.follow&&o.carry>0&&o.strike<=0;
 const pace=companion?.jog||o.speed;
 let lean=o.tilt,run=clamp(pace/4),wave=o.wave>0,sw=o.swim;
 const flying=hero&&o.fly&&!sw,bend=-1.42*lean+run*(flying?.42:.19)+sw*.59;
 let M0=trs(baseMat,o.x,o.y+(sitting?.998:.84)-(sitting?.41:0)-lean*.56+abs(sin(t))*.064*min(1,o.speed),o.z,1,1,1,a,bend,.14*lean);
 if(companion&&companion.scale<1)M0.scale(sc.setScalar(companion.scale));
 let head=headMat.multiplyMatrices(M0,trs(localFrame,0,.695,0,1,1,1,hero?0:wave?sin(sim*4)*.19:sin(sim*.97+o.id)*.15,hero?clamp(-o.p*.56-bend,-.76,.55):o.down>0?.34:texting?.314:sitting?-.07:0));
 model(M0,0,.186,0,.53,.576,.325,color);
 model(M0,0,-.104,0,.49,.157,.344,o.pants);
 model(M0,0,-.036,.012,.526,.053,.357,0x28232a);
 model(M0,0,.427,.117,.19,.12,.128,skin);
 model(M0,0,.181,.173,.035,.39,.023,0xf1d4a5);
 if(n===2||n===3){
   for(let q of [-1,1])model(M0,.161*q,.21,.179,.067,.481,.036,n===2?0x25323f:0xfbe09b);
   model(M0,0,.207,-.204,.419,.414,.19,0x283743);
 }
 if(hero)HeroLook.uniform(o,M0,head);
 if(props)workWear(o,M0);
 const rel=props&&typeof StreetRelations!=='undefined'&&StreetRelations.draw(o,M0,head);
 const umbrella=props&&rel!==2&&BasinRain.parasol(o,M0);
 model(head,0,0,0,.432,.444,.415,skin);
 model(head,0,.207,-.024,.47,.156,.479,o.hair);
 model(head,0,.082,-.152,.462,.251,.155,o.hair);
 model(head,-.124,.126,.19,.208,.125,.093,o.hair);
 if(n===0||n===3){
  model(head,0,.271,.017,.481,.15,.495,color);
  model(head,0,.203,.25,.49,.044,.271,n===3?0x192b3c:color);
 }
 if(n===2||n===5)model(head,0,-.11,-.219,.484,.48,.166,o.hair);
 if(!rel&&n===1)model(head,0,.028,.211,.48,.105,.058,0x182331);
 for(let q of [-1,1]){
   if(!rel&&n!==1)model(head,q*.112,.017,.21,.053,.056,.021,0x151e23);
   model(head,q*.221,-.007,-.02,.047,.119,.103,skin);
 }
 if(!rel)model(head,0,-.104,.214,o.panic?.086:.112,o.panic?.072:.027,.021,0x763621);
 const handsBusy=companion&&Partners.accessories(o,M0,head);
 const swing=clamp(pace*.72)*(.48+.36*run);
 for(let q of [-1,1]){
   let A=flying?.28+q*(.13+sin(sim*2.8)*.056):sin(t)*q*swing;
   let arm=sw?sim*6+q*HPI:-A+.102,sz=q*.084;
   if(sitting)arm=-.66;
   if(carry&&q===-1){
      if(texting){arm=-.61;sz=-.127}
      else if(o.carry===1){arm*=.33;sz=-.153}
      else if(o.carry===4){arm=-.233;sz=-.148}
   }
   if(o.overtime>sim&&!o.down){arm=-.37;sz=q*(2.55+sin(sim*13)*.37)}
   if(o.down>0){arm=.27;sz=q*.99}
   else if(wave&&q===1){arm=-.45;sz=2.42+.34*sin(sim*12)}
   else if(o.panic>.2&&!sw&&!(o.overtime>sim)){arm=-1.5+A;sz=.43*q}
   if(o.strike>0&&q===(hero?punchSide:1)){arm=-1.53-.49*sin(o.strike*12);sz=0}
   const held=hero&&HeroLook.rig(o,q);
   if(held){
      arm=HeroLook.arm(o,q,swing,bend);
      sz=q===1?-.53:-.155
   }else if(flying&&!wave)arm=.25;
   if(!handsBusy&&rel!==2&&!(umbrella&&q===1)){
     joint.multiplyMatrices(M0,trs(localFrame,q*.354,.358,0,1,1,1,0,arm,sz));
     model(joint,0,-.117,0,.176,.294,.235,color);
     limb.multiplyMatrices(joint,trs(localFrame,0,-.263,0,1,1,1,0,held?-.67-clamp(o.p,-1,1)*.35:q===-1&&texting?-1.47:q===-1&&carry&&o.carry===4?-1.284:o.strike>0?-.13:-(.13+run*1.05)));
     model(limb,0,-.106,0,.151,.237,.18,skin);model(limb,0,-.25,0,.17,.147,.189,hero?0x263e49:skin);
     if(held)HeroLook.hand(o,q,limb);
     if(q===-1&&carry)commuterHand(o,limb,texting);
   }
   joint.multiplyMatrices(M0,trs(localFrame,.134*q,-.116,0,1,1,1,0,sitting?-1.4:A-.11,lean*q*.34));
   model(joint,0,-.15,0,.205,.316,.246,o.pants);
   limb.multiplyMatrices(joint,trs(localFrame,0,-.306,0,1,1,1,0,sitting?1.52:flying?.36-q*.21:max(.048,run*(.61+q*cos(t)*.65))));
   model(limb,0,-.142,0,.19,.317,.217,o.pants);model(limb,0,-.32,.043,.209,.128,.326,0x242736);model(limb,0,-.368,.062,.216,.054,.34,0xd3cbb9);
 }
}
function carMesh(c){if(c?.def?.motorbike)return Motorbikes.draw(c);if(typeof GaragePlus!=='undefined'&&c&&c.style<15)return GaragePlus.draw(c,carMeshStock);return carMeshStock(c)}
function carMeshStock(c){if(typeof GarageWear!=='undefined'&&!c.dead&&c.hullMax&&c.hull<c.hullMax)return GarageWear.car(c,carMeshBase);return carMeshBase(c)}
function carMeshBase(c){
 if(c===vehicle&&(modeCam===1&&typeof drawCab==='function'||c.nearLens&&modeCam===0&&!viewer&&!director))return;
 if(c.style>=15)return drawCycle(c);
 if(c.style>=4){Motor.draw(c);return}
 if(c!==vehicle&&(camera.position.x-c.x)**2+(camera.position.z-c.z)**2>102*102){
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
   q(k*.472,.951,-.11,.53,.44,.336,actor.palette,0);q(k*.48,1.226,-.219,.39,.39,.36,actor.skin,0);q(k*.48,1.409,-.21,.416,.14,.38,actor.hair,0)
  }
 }
}

