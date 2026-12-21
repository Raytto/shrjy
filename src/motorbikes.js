// Ground styles 20 and 21. Indices 17..19 are reserved for boat and aircraft cockpits.
const Motorbikes=(()=>{
 const specs=[
   {name:'赤影 · 赛摩',color:0xdc2730,w:.872,d:2.154,h:1.343,axle:1.448,track:.193,r:.326,tyre:.194,
    speed:37.8,accel:20.7,steer:1.147,hull:92,mass:.553,smokeX:.161,smokeY:.512,smokeZ:.235,motorbike:true},
   {name:'铁隼 · 美式巡航',color:0x333d4d,w:.989,d:2.541,h:1.369,axle:1.739,track:.222,r:.348,tyre:.215,
    speed:30.4,accel:17.2,steer:1.035,hull:119,mass:.762,smokeX:.19,smokeY:.53,smokeZ:.174,motorbike:true}
 ];
 function register(profiles,names){
    for(let i=0;i<2;i++){profiles[i+20]=specs[i];names[i+20]=specs[i].name}
 }
 function park(){
    // Append these after the original traffic so existing car handles stay stable.
    for(const [x,z,a,id,color] of [
       [-62.1,166.4,.03,20],[-58.8,166.4,.03,21],[-56.2,166.4,.03,20,0x1783be],
       [-787,-3101,-HPI,21,0x8b2924],[-787,-3104.5,-HPI,20],[-787,-3108,-HPI,21]
    ]){
       const [X,Z]=openParking(x,z,a,id);
       if(Number.isFinite(X))addCar(X,Z,a,color??specs[id-20].color,id,false,false)
    }
 }
 const ink=0x101825,black=0x111519,slate=0x35404c,steel=0x717e8b,chrome=0xc6d5db,ice=0xdeedec,
       rubber=0x1d222a,gold=0xffae37,amber=0xf27a22,red=0xe92525,leather=0x312127,brown=0x825338;
 const root=M(),fork=M(),spin=M(),body=M(),helmet=M(),local=M(),grip=V(),sides=[-1,1];
 let tire,rim,oval,metal;
 const states=new WeakMap();
 function meshes(){
    tire=new Batch(new T.TorusGeometry(.424,.076,8,24).rotateY(HPI),160,true);
    rim=new Batch(new T.TorusGeometry(.479,.021,5,24).rotateY(HPI),320,true);
    oval=new Batch(new T.SphereGeometry(.5,12,8),768,true);
    metal=new Batch(barrel,1080,true)
 }
 // Both the chase model and the cockpit sample the same bank. The race driver
 // may supply just a path tangent, with no steering input or road-physics tick.
 function motion(c){
    let s=states.get(c);
    if(!s){s={last:-Infinity,a:c.a,x:c.x,z:c.z,roll:0,wheel:0,rest:1};states.set(c,s)}
    const t=sim-s.last;
    const rider=!!(c===vehicle||c.cupBot||c.motorPeople?.[0]||c.driver||c.bot);
    if(t===0&&s.occupied===rider)return s;
    const reset=t<0||t>.54||s.occupied!==rider,v=abs(c.sp),cruise=c.style===21;
    s.occupied=rider;
    const yaw=c.cupBot&&!reset?clamp(ang(s.a,c.a)/t,-3.2,3.2):c.spinSteer||0;
    const circuit=c.cupBot;
    const steer=clamp((circuit?-c.turn:c.turn)||-yaw*.224,-.52,.52);
    const bank=yaw?-.84*Math.atan(yaw*c.sp/(cruise?27:21)):steer*clamp(v/8)*1.29;
    const rest=c.grounded===false?0:clamp(1-v*.76);
    const limit=cruise?.456:.635;
    const roll=clamp((c.roll||0)*.35+bank,-limit,limit)+(rider?.031:.131)*rest;
    s.roll=reset?roll:damp(s.roll,roll,8.1,t);
    s.rest=reset?rest:damp(s.rest,rest,11.3,t);
    s.steer=steer+(rider?0:.174)*s.rest;
    if(!c.cupBot||reset)s.wheel=c.tyrePhase||0;
    else s.wheel-=min(4,hypot(c.x-s.x,c.z-s.z))/c.def.r;
    s.a=c.a;s.x=c.x;s.z=c.z;s.last=sim;
    return s
 }
 function eye(c,o){
    const s=motion(c),tour=c.style===21,v=clamp(abs(c.sp)/30),grade=c.roadSight??c.roadAngle??0;
    const h=tour?1.527:1.496-.086*v,forward=tour?-.104:.238+.103*v,side=-sin(s.roll)*h*.78;
    camera.position.set(c.x+sin(c.a)*forward+cos(c.a)*side,c.y+h+.53*h*(cos(s.roll)-1)+sin(c.pitch)*forward,c.z-cos(c.a)*forward+sin(c.a)*side);
    camera.rotation.set(clamp(o.p+.142+grade*.31+(c.pitch-grade)*.22,-1.05,.83),-driveCam,s.roll*.214,'YXZ');
    c.eyeAt=sim;return true
 }
 function box(m,x,y,z,w,h,d,col,id=5,p=0,r=0,a=0,b=dyn){model(m,x,y,z,w,h,d,col,id,a,p,r,b)}
 function roundPart(m,x,y,z,w,h,d,col,id=5,p=0,r=0){model(m,x,y,z,w,h,d,col,id,0,p,r,oval)}
 function tube(m,x,y,z,w,h,d,col,p=0,r=0,id=5){model(m,x,y,z,w,h,d,col,id,0,p,r,metal)}
 function rod(m,x,y,z,X,Y,Z,w,col,h=w,id=5){
    const dx=X-x,dy=Y-y,dz=Z-z;
    model(m,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,w,h,hypot(dx,dy,dz)+.011,col,id,atan2(dx,dz),-atan2(dy,hypot(dx,dz)))
 }
 function link(m,x,y,z,X,Y,Z,w,col,id=5){
    const dx=X-x,dy=Y-y,dz=Z-z;
    model(m,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,w,hypot(dx,dy,dz)+.009,w,col,id,atan2(dx,dz),atan2(hypot(dx,dz),dy),0,metal)
 }
 function wheelSet(c,s,tour,front,level,color){
    const f=c.def,r=f.r,z=(front?-1:1)*f.axle*.5,w=f.tyre*(front?.782:1);
    const j=front?0:2,dy=clamp(((c.susp?.[j]||0)+(c.susp?.[j+1]||0))*.5,-.078,.095);
    const parent=front?fork:root;
    spin.multiplyMatrices(parent,trs(local,0,r+dy,z,1,1,1,0,c===vehicle&&c.wheels?c.wheels[front?0:1].phase:s.wheel));
    box(spin,0,0,0,w/.152,r*2,r*2,rubber,4,0,0,0,tire);
    if(level===2){tube(spin,0,0,0,r*1.42,w*.61,r*1.42,steel,0,HPI);return}
    if(!level&&c.mods?.rubber)GaragePlus.bikeCompound(c,spin,w,r,true);
    const radius=r*(tour?.654:.731),custom=c.mods?.rim,finish=custom===1?0xe3b769:custom===2?0x86bccb:null;
    for(const k of sides){
       box(spin,k*w*.352,0,0,1.26,2*radius,2*radius,finish??(tour?chrome:color),5,0,0,0,rim);
       if(!level){
          box(spin,k*w*.392,0,0,.56,radius*1.944,radius*1.944,tour?0xe8dac8:ice,5,0,0,0,rim);
          box(spin,k*w*.475,0,0,.58,radius*1.28,radius*1.28,steel,5,0,0,0,rim)
       }
    }
    const count=level?5:custom===1?5:custom===2?10:tour?13:7;
    for(let i=0;i<count;i++){
       const u=TAU*i/count,v=u+(tour?.118:.236);
       rod(spin,0,.033*sin(u),.033*cos(u),0,radius*sin(v),radius*cos(v),tour?.024:.054,finish??(tour?chrome:slate),tour?.013:.031);
       if(!level&&!tour)rod(spin,0,.102*sin(u),.102*cos(u),0,radius*sin(u-.108),radius*cos(u-.108),.036,steel,.019)
    }
    tube(spin,0,0,0,.153,w*.945,.153,slate,0,HPI);
    tube(spin,0,0,0,.086,w+.096,.086,chrome,0,HPI);
    if(!level){
       const side=front?-1:1;
       tube(spin,w*.41*side,0,0,.241,.018,.241,steel,0,HPI);
       tube(spin,w*.482*side,0,0,.107,.016,.107,ink,0,HPI);
       const grade=c.mods?.brakes||0;
       box(parent,w*.526*side,r+dy+.076,z+.105,.057,.127+.014*grade,.057,grade?[0,0x539de0,0xfe5034,0xffbe48][grade]:tour?slate:gold,5,-.42);
       for(let i=0;i<8;i++){
          const u=TAU*i/8;
          box(spin,w*.47*side,.096*sin(u),.096*cos(u),.018,.019,.029,ink,4,-u)
       }
    }
 }
 function fender(m,x,y,z,r,w,start,stop,color,segments){
    let last=start;
    for(let i=1;i<=segments;i++){
       const a=mix(start,stop,i/segments);
       rod(m,x,y+r*cos(last),z+r*sin(last),x,y+r*cos(a),z+r*sin(a),w,color,.039);last=a
    }
 }
 function motor(tour,level,color){
    const r=root;
    roundPart(r,0,.448,.029,.464,.46,.582,black);
    for(const k of sides){
       const x=k*.196;
       tube(r,x,.413,.079,.309,.083,.309,tour?chrome:slate,0,HPI);
       if(!level){
          tube(r,k*.24,.413,.079,.243,.025,.243,tour?steel:ink,0,HPI);
          tube(r,k*.26,.413,.079,.162,.024,.162,tour?chrome:gold,0,HPI);
          for(let j=0;j<6;j++){
             const a=j*TAU/6;
             box(r,k*.259,.413+.103*sin(a),.079+.103*cos(a),.021,.018,.018,chrome)
          }
       }
       const p=tour?k*.529:-.445;
       const z=tour?.018+k*.129:-.122;
       box(r,tour?0:k*.093,.571,z,tour?.386:.167,.279,.183,slate,4,p);
       box(r,tour?0:k*.093,.696,z+.127*sin(p),tour?.406:.183,.076,.192,tour?chrome:steel,5,p);
       if(!level)for(let j=-2;j<=2;j++){
          const dy=j*.032;
          box(r,tour?0:k*.093,.562+dy*cos(p),z+dy*sin(p),tour?.421:.193,.014,.194,tour?chrome:steel,5,p)
       }
    }
    if(level)return;
    if(tour)for(let j=0;j<2;j++){
       const a=j?.141:-.232,h=j?.36:.243,x=.27+j*.026;
       link(r,x,.607,a,x,h,a-.074,.069,chrome);
       link(r,x,h,a-.074,x,h,.418,.067,chrome);
       tube(r,x,h,.653,.103,j?.637:.812,.103,chrome,HPI);
       tube(r,x,h,.658+(j?.316:.404),.076,.017,.076,ink,HPI);
       if(!j)roundPart(r,-.236,.547,-.061,.086,.24,.245,chrome)
    }else{
       link(r,.09,.527,-.213,.139,.207,-.304,.052,steel);
       link(r,.139,.207,-.304,.214,.238,.331,.063,steel);
       link(r,.214,.238,.331,.265,.392,.746,.142,slate);
       link(r,.257,.369,.68,.27,.406,.766,.148,chrome);
       link(r,.27,.406,.766,.272,.417,.798,.109,ink)
    }
 }
 function bodywork(c,s,tour,level,paint,light,stop){
    const f=c.def,r=root,z=f.axle*.5,bright=light?7:5,tail=stop?0xff3924:light?0xd52227:0x8c252d;
    const saddle=tour?leather:black;
    // Chassis, swingarm, split seat and tail.
    box(r,0,tour?.549:.643,-.007,.319,.243,tour?1.009:.909,ink,4,-.11);
    box(r,0,tour?.682:.799,.208,.396,.132,tour?.539:.396,saddle,4,tour?-.043:.068);
    box(r,0,tour?.761:.889,tour?.67:.589,.371,.13,.413,saddle,4,tour?.13:-.134);
    for(const k of sides){
       rod(r,k*.131,.426,.199,k*.134,f.r,z,.073,tour?steel:slate,.068);
       if(level===2)continue;
       const x=k*.166;
       rod(r,x,.441,.226,x,.753,tour?-.329:-.39,.049,tour?steel:paint);
       rod(r,x,.43,.233,x,.747,.443,.052,tour?slate:steel);
       if(!level){
          link(r,x,.358,z-.087,x,.706,.4,.069,black);
          link(r,x,.481,z-.185,x,.663,.466,.08,tour?chrome:gold);
          rod(r,x,.49,.159,x,.287,tour?-.3:.198,.032,steel);
          box(r,k*.231,.288,tour?-.305:.198,.185,.039,.072,ink);
          rod(r,k*.196,.425,-.337,k*.214,.342,-.221,.047,steel)
       }
    }
    if(tour){
       roundPart(r,0,.837,-.201,.531,.378,.749,paint,5,.148);
       roundPart(r,0,.982,-.253,.244,.076,.331,ink,5,.122);
       for(const k of sides){
          roundPart(r,k*.228,.843,-.189,.082,.184,.453,amber,5,.166);
          roundPart(r,k*.243,.853,-.162,.068,.123,.32,black,5,.173);
          if(!level){
             for(let i=0;i<3;i++)box(r,k*.281,.855-i*.021,-.18+i*.016,.015,.011,.151-i*.033,chrome,5,.205);
             tube(r,k*.286,.84,-.111,.063,.014,.063,amber,0,HPI);
             rod(r,k*.382,.672,.468,k*.382,.695,.934,.018,chrome);
             box(r,k*.383,.512,.704,.019,.021,.421,amber,5,.057)
          }
          box(r,k*.092,.657,.884,.045,.468,.049,chrome,5,.175);
          box(r,k*.263,.528,.701,.224,.319,.523,leather,4,.054);
          box(r,k*.267,.666,.704,.243,.083,.535,brown,4,.054);
          if(!level)for(const side of sides){
             box(r,k*.383,.556,.701+side*.14,.026,.26,.045,black);
             box(r,k*.397,.565,.701+side*.14,.019,.044,.058,chrome);
             box(r,k*.402,.565,.701+side*.14,.017,.021,.035,brown);
             box(r,k*.375,.528+side*.126,.701,.012,.016,.485,brown,5,.054);
             box(r,k*.265,.619,.969,.159,.037,.017,tail,stop||light?7:5)
          }
       }
       box(r,0,.926,.909,.336,.171,.096,leather,4,.162);
       box(r,0,.64,1.11,.212,.094,.089,tail,stop||light?7:5,.198);
       if(level<2){
          fender(r,0,f.r,z,f.r+.057,.246,-1.069,1.394,paint,level?5:10);
          tube(r,0,1.025,-.289,.108,.053,.108,chrome);
          tube(r,0,1.059,-.289,.092,.016,.092,ink);
          for(const k of sides)tube(r,k*.181,.639,1.116,.074,.086,.074,amber,HPI)
       }
    }else{
       roundPart(r,0,.88,-.172,.53,.393,.673,paint,5,.17);
       box(r,0,.741,-.383,.378,.416,.461,paint,5,.238);
       box(r,0,.294,-.037,.435,.175,.714,paint,5,-.054);
       box(r,0,.759,.591,.373,.131,.743,paint,5,-.246);
       box(r,0,.868,.785,.273,.127,.321,paint,5,-.168);
       box(r,0,.843,.947,.212,.047,.035,tail,stop||light?7:5,-.145);
       box(r,0,.754,.961,.174,.083,.025,ice,5,-.34);
       box(r,0,.946,-.676,.411,.24,.394,paint,5,-.312);
       box(r,0,1.111,-.583,.344,.326,.054,0x203549,5,.538);
       for(const k of sides){
          box(r,k*.204,.683,-.404,.113,.487,.337,paint,5,.385,k*-.017,k*.09);
          box(r,k*.166,.91,-.779,.177,.166,.247,paint,5,.201,k*.135,-k*.334);
          box(r,k*.158,.918,-.902,.145,.051,.038,ink,4,-.01,k*.296,-k*.232);
          box(r,k*.158,.919,-.921,.132,.021,.026,light?ice:steel,bright,-.01,k*.296,-k*.232);
          if(level===2)continue;
          box(r,k*.256,.728,-.411,.021,.123,.346,ice,5,.395);
          box(r,k*.268,.742,-.403,.024,.043,.348,ink,5,.395);
          box(r,k*.264,.585,-.315,.023,.047,.234,black,4,.382);
          box(r,k*.268,.514,-.33,.023,.041,.2,black,4,.382);
          box(r,k*.195,.775,.628,.041,.044,.493,ice,5,-.231);
          box(r,k*.287,.822,-.723,.185,.033,.17,ink,4,.15,.173*k);
          if(!level){
             rod(r,k*.158,1.065,-.691,k*.334,1.186,-.532,.027,ink);
             box(r,k*.279,.703,-.405,.012,.021,.257,0xe6ff59,5,.395);
             box(r,k*.207,.811,.75,.018,.023,.218,0xe6ff59,5,-.219);
             box(r,k*.119,.907,-.917,.047,.013,.024,ice,bright,-.01,k*.286,-k*.232);
             box(r,k*.37,1.177,-.525,.147,.067,.081,ink,4,.067,-.11*k,.177*k);
             box(r,k*.37,1.177,-.481,.123,.048,.016,steel,5,.067,-.11*k,.177*k);
             rod(r,k*.17,.467,-.512,k*.19,.223,-.31,.042,paint);
             box(r,k*.226,.287,.013,.021,.043,.461,ice,5,-.078)
          }
       }
       if(level<2){
          tube(r,0,1.061,-.139,.138,.038,.138,steel);
          box(r,0,.819,-.797,.205,.094,.093,black,4,-.213);
          box(r,0,.946,-.952,.11,.027,.042,light?0x95ebfe:slate,bright);
          fender(r,0,f.r,z,f.r+.047,.188,-1.06,.336,black,4)
       }
    }
    // Front suspension and handlebars pivot with the steering head.
    const m=fork;
    for(const k of sides){
       const x=k*.121;
       if(level===2)rod(m,x,f.r,-z,x,1.034,-.439,.059,tour?chrome:gold);
       else{
          link(m,x,f.r,-z,x,.863,-.526,.062,tour?chrome:gold);
          link(m,x,f.r,-z,x,.558,tour?-.721:-.649,.083,steel);
          link(m,x,.813,-.55,x,1.049,-.426,.054,tour?steel:gold);
          link(m,x,1.044,-.431,k*(tour?.392:.313),tour?1.155:1.017,tour?-.137:-.351,.037,tour?chrome:ink);
          box(m,k*(tour?.384:.302),tour?1.157:1.018,tour?-.123:-.327,.143,.044,.047,rubber,4,0,.01,k*.187)
       }
       if(!level){
          box(m,k*(tour?.378:.318),tour?1.172:1.031,tour?-.182:-.398,.14,.016,.019,chrome,5,0,0,k*.239);
          const signal=light&&s.steer*k<-.127&&sin(sim*10)>.093;
          box(m,k*.208,tour?.905:.868,tour?-.648:-.769,.06,.034,.071,signal?0xff9814:amber,signal?7:5);
          box(r,k*.175,tour?.637:.784,tour?1.144:.936,.072,.036,.04,signal?0xff9814:amber,signal?7:5)
       }
    }
    if(tour){
       tube(m,0,.948,-.621,.282,.242,.282,steel,HPI);
       tube(m,0,.948,-.746,.247,.031,.247,chrome,HPI);
       tube(m,0,.948,-.768,.203,.027,.203,light?0xffefc2:ice,HPI,0,bright);
       for(let k of sides){
          if(level===2)continue;
          tube(m,k*.179,.951,-.68,.093,.13,.093,chrome,HPI);
          tube(m,k*.179,.951,-.751,.078,.025,.078,light?0xffdf89:steel,HPI,0,bright);
          link(m,k*.314,1.147,-.203,k*.396,1.322,-.291,.026,chrome);
          roundPart(m,k*.404,1.325,-.286,.159,.107,.068,chrome)
       }
    }
    if(level<2){
       fender(m,0,f.r,-z,f.r+.05,tour?.192:.171,tour?-1.164:-.926,tour?1.18:.849,paint,level?4:7);
       box(m,0,1.024,-.419,.288,.065,.137,steel);
       box(m,0,1.071,-.491,.212,.094,.076,ink,4,.256);
       if(!level)box(m,0,1.067,-.449,.157,.056,.02,light?0x78e8f4:slate,bright,.256);
       motor(tour,level,paint)
    }
 }
 function rider(c,s,tour,level,paint,back=false){
    const hero=c===vehicle&&!back,v=clamp(abs(c.sp)/30),brace=back?0:s.rest,lean=s.roll*(back||tour?.052:.154);
    const person=c.motorPeople?.[back?1:0]||(back?c.passenger:hero?player:c.driver)||c;
    const style=People.of(person),art=People.art;
    const stripe=style.trim;
    const py=back?(tour?.831:.956):tour?.757:.873,pz=back?(tour?.626:.553):tour?.237:.169;
    const bend=back?-.171:tour?-.057-v*.11:-.594-v*.193;
    body.multiplyMatrices(root,trs(local,0,py,pz,1,1,1,0,bend,lean*1.49));
    const jacket=BModel.frame(body,0,91,0,0,0,PI).scale(V(.812,.835,.862));
    art.torso(style,jacket,jacket,level,true);
    if(style.bag&&!back&&!c.passenger)art.backpack(style,jacket,level);
    // Retain the protective full-face helmet with the rider's colourway.
    const neck=V(0,.642,-.026).applyMatrix4(trs(local,0,py,pz,1,1,1,0,bend,lean*1.49));
    helmet.multiplyMatrices(root,trs(local,neck.x,neck.y,neck.z,1,1,1,-s.steer*.432,-.056-.09*v,-s.roll*.42));
    roundPart(helmet,0,.021,0,.365,.362,.389,style.hat?style.cap:style.coat);
    box(helmet,0,-.078,-.029,.302,.133,.312,black,4);
    roundPart(helmet,0,.017,-.072,.359,.173,.29,ink);
    roundPart(helmet,0,.026,-.113,.336,.109,.219,hero?0x206282:0x213c50);
    if(level<2){
       box(helmet,0,.104,-.153,.263,.029,.067,hero?stripe:ice,5,.057);
       box(helmet,0,-.086,-.153,.182,.061,.107,hero?ice:paint,5,-.23);
       box(helmet,0,-.077,-.211,.106,.024,.011,ink,4);
       box(helmet,0,.188,.004,.078,.024,.153,stripe);
       box(helmet,0,.143,.125,.076,.024,.156,stripe,5,.674);
       box(helmet,0,.051,.173,.077,.119,.026,stripe,4);
       for(const k of sides){
          tube(helmet,k*.162,.001,-.028,.089,.029,.089,steel,0,HPI);
          tube(helmet,k*.179,.001,-.028,.057,.012,.057,ink,0,HPI);
          box(helmet,k*.071,.041,-.214,.103,.014,.012,0x84e0ed,5,0,0,-.337*k);
          if(!level)box(helmet,k*.074,-.04,.162,.133,.019,.016,hero?gold:ice,5,0,k*.123,k*.271)
       }
    }
    for(const k of sides){
       const shoulder=V(k*.269,.394,0).applyMatrix4(trs(local,0,py,pz,1,1,1,0,bend,lean*1.49));
       if(back)grip.set(k*.223,py+.129,pz-.237);
       else grip.set(k*(tour?.391:.306),tour?1.151:1.023,tour?-.144:-.342)
          .sub(stem).applyAxisAngle(up,s.steer).add(stem);
       const ax=k*(back?.249:tour?.335:.346)+lean*.144,ay=(shoulder.y+grip.y)*.5-(back?.113:tour?.103:.087);
       const az=(shoulder.z+grip.z)*.5+(back?.053:tour?.048:.112);
       art.arm(style,root,-k,shoulder,V(ax,ay,az),grip,level,false,PI);
       roundPart(root,grip.x,grip.y,grip.z,.15,.115,.151,black,4);
       if(level<2){
          roundPart(root,ax,ay,az,.146,.143,.158,stripe);
          box(root,grip.x,grip.y+.042,grip.z,.093,.048,.083,stripe)
       }
       // A stationary rider drops the left foot, then draws it back to the peg.
       const down=k===-1?brace:0;
       const fx=k*mix(back?.299:.255,.374,down);
       const fy=mix(back?.451:.351,.079,down),fz=mix(back?.443:tour?-.316:.189,.114,down);
       const kx=k*(back?.298:tour?.26:.291)+lean*.11,ky=mix(py-.186,py*.558,down);
       const kz=mix(back?pz-.275:tour?-.119:-.149,.005,down);
       const sole=BModel.frame(root,fx*1000,fy*1000+24,fz*1000,-.087*k,0,PI).scale(V(.816,.816,.816));
       art.leg(style,root,-k,V(k*.122,py+.027,pz),V(kx,ky,kz),V(fx,fy+.045,fz),sole,level,PI);
       if(level<2)box(root,kx+k*.097,ky,kz,.034,.081,.112,tour?steel:stripe,5,-.181)
    }
 }
 const stem=V(0,0,-.448),up=V(0,1,0);
 function draw(c){
    if(c.dead||c===vehicle&&!viewer&&!director&&(modeCam===1||c.nearLens))return;
    if(!tire)meshes();
    const tour=c.style===21,hero=c===vehicle,occupied=hero||c.motorPeople?.[0]||c.driver||c.bot||c.cupBot;
    const range=(camera.position.x-c.x)**2+(camera.position.z-c.z)**2+(camera.position.y-c.y)**2;
    const level=hero?0:range>108*108||dyn.mesh.count>dyn.cap-378||metal.mesh.count>metal.cap-91?2:range>38*38?1:0;
    const hp=c.hullMax?clamp(c.hull/c.hullMax):1;
    const paint=hp<.31?0x59443e:c.color??c.def.color;
    const s=motion(c),roll=s.roll,r=c.def.r;
    // The tread contact patch rolls toward the shoulder of the tyre.
    const bead=.152*r*cos(roll),lift=hypot(bead,.46*c.def.tyre*sin(roll))-bead;
    trs(root,c.x,c.y+lift,c.z,1,1,1,-c.a,c.pitch||0,roll);
    fork.multiplyMatrices(root,trs(local,sin(s.steer)*.448,0,.448*(cos(s.steer)-1),1,1,1,s.steer));
    const lights=hp>.28&&(occupied||uniforms.cycle.value.z>.27);
    wheelSet(c,s,tour,false,level,paint);wheelSet(c,s,tour,true,level,paint);
    bodywork(c,s,tour,level,paint,lights,c.brake>.025);
    if(c.mods?.stripe&&level<2)for(const side of sides){
       const accent=c.mods.stripe===1?0xfbf4db:0x17212e;
       if(tour)box(root,side*.384,.569,.699,.02,.07,.49,accent,5,.054);
       else box(root,side*.264,.682,-.399,.019,.064,.337,accent,5,.385);
       box(root,side*.101,.981,-.276,.049,.037,.24,accent,5,.117)
    }
    if(!occupied&&level<2){
       link(root,-.147,.286,.197,-.349,.078,.316,.034,steel);
       box(root,-.346,.065,.319,.104,.022,.081,ink,4)
    }
    if(occupied&&!Takeover.leaving(c))rider(c,s,tour,level,paint);
    if(c.motorPeople?.[1]||c.passenger)rider(c,s,tour,level,paint,true)
 }
 return {register,park,draw,eye,motion}
})();
