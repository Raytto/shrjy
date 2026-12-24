 // Work in a common local frame (+Z forward). Feet meet the belt or
 // pedal first; the knees and elbows then follow the two limb lengths.
 const poseFrame=M(),shaft=M(),jointWorld=M(),axis=V(0,1,0),rotation=new T.Quaternion();
 const direction=V(),centre=V(),extent=V();
 function link(a,b,w,d,c){
   direction.subVectors(b,a);
   const len=direction.length();if(len<.001)return;
   rotation.setFromUnitVectors(axis,direction.multiplyScalar(1/len));
   centre.addVectors(a,b).multiplyScalar(.5);
   shaft.compose(centre,rotation,extent.set(w,len+.052,d));
   dyn.add(jointWorld.multiplyMatrices(poseFrame,shaft),c,0)
 }
 function hinge(start,end,length,side){
   const dy=end.y-start.y,dz=end.z-start.z,r=max(.001,hypot(dy,dz));
   const p=start.clone().lerp(end,.5),height=sqrt(max(.001,length*length-start.distanceToSquared(end)*.25));
   p.y+=side*height*dz/r;p.z-=side*height*dy/r;
   return p
 }
 function body(o,q){
   const k=q.mode,f=q.phase,depth=sin(q.stroke*PI)**2;
   const rest=smooth(q.age/.68),cycle=sin(f),run=clamp(q.speed/16);
   let h=.854,z=0,bend=0,head=0,grip;
   if(q.p.gym){
     ({h,z,bend,head}=CityGym.pose(q))
   }else if(q.p.kind==='ear'){
     ({h,z,bend,head}=EarArt.body(q))
   }else if(q.p.kind==='flatSeat'&&q.p.fixture==='bed'){
     h=.862+.007*sin(q.age*2.24);bend=-1.526;head=.07
   }else if(q.p.kind==='classSeat'){
     // The thigh is 259 mm deep. Rest its underside on the cushion, with
     // the torso between the chair back and the near lip of the desk.
     h=q.p.o.seatY-q.base+.224;z=-.005;
     bend=.068+.012*sin(q.age*2.2);head=-bend-.026
   }else if(k==='bench'&&(!q.p.parkTrain||q.parkSeat!=null)){
     const slope=q.p.recline?.405:q.p.sofa?.155:.061;
     h=.642-.017*rest;z=.071-.041*rest;
     bend=.094-(slope+.094)*rest+.013*sin(q.age*2.28);head=q.p.recline?.018:.045;
     if(q.scoot>sim){
       const push=clamp((q.scoot-sim)*6);
       h+=.026*push*(.5+.5*sin(q.scootPhase));bend+=.16*push
     }
     if(q.office){bend=.16+.015*sin(3.5*q.age);head=.05+.028*sin(2*q.age);z=.089}
   }else if(k==='tread'){
     h=.835+.066*abs(cycle);bend=.094+run*.16;head=-bend*.76
   }else if(k==='spin'){
     h=1.364+.023*abs(cycle);bend=.39+.059*run;z=.028;head=-.174
   }else if(k==='yoga'){
     h=.19;z=.016;bend=.104+.913*depth;head=.175
   }else if(k==='curl'){
     bend=.048*sin(q.stroke*TAU);head=.113*depth
   }else if(k==='food'){
     const progress=q.bites??clamp(q.age/q.duration);
     const raise=sin(PI*progress*3)**2;
     grip={raise,x:0,y:1.107+.276*raise,z:.407-.088*raise};
     bend=.045+.04*raise;head=.235-.1*raise+.026*sin(progress*TAU*9)
   }else if(k==='vending'){
     grip=drinkPose(q.age);head=-.41*grip.tilt-.094*grip.raise+.14*(1-grip.raise);
     bend=.073*(1-grip.raise)
   }
   trs(poseFrame,q.x,q.base+(q.p.bunkLift||0),q.z,1,1,1,q.face,q.trainPitch||0,q.trainBank||0);
   const matrix=baseMat.multiplyMatrices(poseFrame,trs(localFrame,0,h,z,1,1,1,0,bend));
   return {matrix,h,z,bend,head,depth,grip,q}
 }
 function limbs(o,s,P,style){
   const {h,z,bend,depth,grip,q}=P,k=q.mode,f=q.phase;
   const hip=V(s*.135,h-.111*cos(bend),z-.111*sin(bend));
   const shoulder=V(s*.343,h+.35*cos(bend),z+.35*sin(bend));
   let foot=V(s*.153,.101,0),hand=V(s*.356,.695,.089),knee,elbow,tilt=0;
   if(q.p.gym){
     ({knee,elbow,tilt}=CityGym.limbs(q,s,poseFrame,hip,shoulder,foot,hand))
   }else if(q.p.kind==='ear'){
     const r=smooth(q.age/.83);
     foot.set(s*.164,mix(.13,.298,r),mix(.559,.797,r));tilt=-r*.765;
     knee=V(s*.151,.569,.436);
     hand.set(s*.394,.732,.286);
     elbow=V(s*.373,.746,-.028)
   }else if(q.p.kind==='flatSeat'&&q.p.fixture==='bed'){
     foot.set(s*.151,.784,.804);knee=V(s*.172,.895,.476);tilt=-1.47;
     elbow=V(s*.371,.814,-.134);hand.set(s*.252,.971,.055)
   }else if(q.p.kind==='classSeat'){
     foot.set(s*.152,.101,.262);knee=V(s*.151,.588,.248);
     hand.set(s*.275,.882,.394);elbow=V(s*.328,.915,.072)
   }else if(k==='tread'){
     const swing=s*cos(f),lift=max(0,-s*sin(f)),rate=clamp(q.speed/16);
     foot.z=(.21+.127*rate)*swing;foot.y+=lift*lift*(.103+.142*rate);tilt=lift*.29;
     hand.set(s*.346,1.066-.191*swing,.303-.276*swing);
     elbow=V(s*.424,h+.102,.028-.195*swing);
     // Raised stripes move with the actual step cycle.
     const u=((f/TAU*2+(s<0?.5:0))%1)*1.68-.74;
     model(poseFrame,0,.4,u,.75,.012,.025,0x70d9c6,4)
   }else if(k==='spin'){
     foot.set(s*.202,.629+s*cos(f)*.168,.251+s*sin(f)*.168);
     hand.set(s*.29,1.335,.706);
     const pedal=foot.clone();pedal.y-=.096;
     link(V(s*.161,.535,.251),pedal,.053,.067,0x526577);
     model(poseFrame,pedal.x,pedal.y,pedal.z,.203,.041,.137,0x243246);
     model(poseFrame,s*.079,.528+.197*cos(f),.724+.197*sin(f),.021,.069,.059,0xffe794,7)
   }else if(k==='bench'&&(!q.p.parkTrain||q.parkSeat!=null)){
     const r=q.p.recline?smooth(q.age/.67):0;
     foot.set(s*.179,mix(max(.092,.1-q.base),.193,r),mix(.45,.755,r));
     const edge=q.p.sofa?.118:q.p.recline?.105:0;
     knee=V(s*.174,h-.107+.057*r,.351+edge);
     foot.z+=edge+.075*r;tilt=-r*.55;
     hand.set(s*mix(.22,.409,r),h+.024+.1*r,.317+.033*r);
     elbow=V(s*.357,h+.087+.046*r,.024);
     if(q.parkSeat!=null){
       hand.set(s*.206,.851,.367);
       elbow=V(s*.301,.79,.077)
     }
     if(q.scoot>sim){
       const push=clamp((q.scoot-sim)*6),step=max(0,s*sin(q.scootPhase))*push;
       foot.y+=step*.074;foot.x+=.085*push*cos(q.scootPhase);
       knee.y+=step*.058;hand.z+=push*.054
     }
     if(q.office){
       const typing=sin(q.age*3.5)>-.64?sin(q.age*18+s):0;
       hand.set(s*(.16+.018*sin(q.age*6.5+s)),.884+.017*typing,.548+.021*cos(q.age*11+s));
       elbow=V(s*.342,.813+.011*typing,.216)
     }
   }else if(k==='yoga'){
     foot.set(s*.152,.123,.743);
     knee=V(s*.143,.142+.031*(1-depth),.37);tilt=-1.16;
     hand.set(s*.247,.215-.052*depth,.364+.422*depth);
     elbow=V(s*.362,.295+.12*(1-depth),.241+.29*depth)
   }else if(k==='curl'){
     const lift=depth*2.39+.171;
     elbow=V(s*.395,h+.073,.077);
     hand.set(s*.419,elbow.y-.312*cos(lift),elbow.z+.312*sin(lift));
     model(poseFrame,hand.x,hand.y,hand.z,.068,.387,.068,0x8e9ca1,5,0,0,HPI,wheel);
     for(const v of [-1,1])model(poseFrame,hand.x+.154*v,hand.y,hand.z,.195,.089,.195,0x43ae9f,4,0,0,HPI,wheel)
   }else if(k==='food'){
     const bun=q.dish===1||q.dish===2||q.dish===7;
     const lane=q.p.laneSite,kitchen=q.p.menu;
     const half=lane?(kitchen===0||kitchen===10?.071:kitchen===11||kitchen===8?.107:.14):bun?.103:.14;
     const shrink=1-q.mouth*.12;
     hand.set(s*half,grip.y-.026,grip.z+.014);
     elbow=V(s*.371,.969+.205*grip.raise,.177+.092*grip.raise);
     if(s===-1&&!q.cooking){
       const {y,z}=grip,w=half*2*shrink;
       if(lane)ChengduStalls.serving(poseFrame,q,grip);
       else if(q.p.burger){
         const size=.269*(1-.124*q.mouth);
         // Two toasted patties, cheese corners and an offset top bun.
         for(const [dy,r,t,tone] of [[-.011,.98,.044,0xd6802f],[.017,1.04,.021,0x88b741],[.039,1,.026,0x73341f],
           [.061,.98,.019,0xffce47],[.079,1,.023,0x953b21],[.098,1.01,.015,0xe6452c],
           [.124,1,.04,0xffb23b],[.15,.87,.024,0xffb84f],[.168,.66,.014,0xffc160]]){
           model(poseFrame,0,y+dy,z,size*r,t,size*r,tone,0,0,0,0,wheel)
         }
         model(poseFrame,0,y+.054,z,.86*size,.009,.86*size,0xffc832,0,.47);
         for(let i=0;i<9;i++){
           const r=(.31-.05*(i%3))*size;
           model(poseFrame,sin(i*2.13)*r,y+.177,z+cos(i*2.13)*r,.024,.004,.009,0xffefac,0,i)
         }
       }
       else if(bun){
         model(poseFrame,0,y+.017,z,w,.041,.165,0xed9d41);
         model(poseFrame,0,y+.053,z,w+.014,.025,.169,q.dish===1?0x7d341c:0xfff5d6);
         if(q.dish===1)model(poseFrame,0,y+.074,z,w+.022,.019,.168,0xffda57);
         model(poseFrame,0,y+(q.dish===1?.1:.079),z,w,.04,.163,0xffbd5f);
         for(const i of [-1,0,1])model(poseFrame,i*w*.26,y+(q.dish===1?.122:.101),z+.019*i,.018,.006,.01,0xffefb9)
       }else{
         model(poseFrame,0,y,z,.235,.091,.184,0xd64932);
         model(poseFrame,0,y+.053,z,.261,.034,.212,0xfff3df);
         model(poseFrame,0,y+.072,z,.228,.05*shrink,.187,q.dish===6?0xb36335:q.dish===4?0xffebbf:0xf4ad46);
         for(const i of [-1,0,1])model(poseFrame,i*.052,y+.094,z+.04*sin(i*2),.032,.016,.03,i?0x55a740:0xf16c3e);
         for(const i of [-1,1])model(poseFrame,.104+i*.012,y+.16,z,.011,.23,.011,0x683e27,0,0,-.21,-.36)
       }
     }
   }else if(k==='vending'&&s===-1&&!q.dropped){
     hand.set(grip.x-.035,grip.y-.052,grip.z-.014);
     elbow=V(-.437,.943+.217*grip.raise,.212+.075*grip.raise);
     bottle(poseFrame,grip.x,grip.y,grip.z,grip.pitch,grip.full)
   }
   knee||=hinge(hip,foot,.36,1);
   elbow||=hinge(shoulder,hand,.31,-1);
   const shoe=BModel.frame(poseFrame,foot.x*1000,foot.y*1000+20,foot.z*1000,tilt);
   People.art.leg(style,poseFrame,s,hip,knee,foot,shoe);
   if(P.phoneLift&&s===-1){
     HeroLook.phoneArm(P.matrix,style,0,P.phoneLift,P,elbow,hand);return
   }
   // A seated player bypasses the standing arm pass. Only a regular
   // bench can lend one hand to a prop, never a meal, ride or hotpot.
   if(!P.phoneLift&&k==='bench'&&q.p.kind==='bench'&&o.stool===q&&typeof StreetPlay!=='undefined'&&
     StreetPlay.pose()?.(s,P.matrix,People.art,style,0))return;
   People.art.arm(style,poseFrame,s,shoulder,elbow,hand);
 }
