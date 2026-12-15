// Arcadey four-corner suspension. All wheel contacts sample the same destructible surface as pedestrians and roads.
const drivingProfiles=[
 {w:1.846,d:4.624,h:1.513,axle:2.768,track:1.576,speed:23.4,accel:12.8,steer:.99,hull:92,mass:1.04,r:0.337},
 {w:1.848,d:4.699,h:1.728,axle:2.78,track:1.576,speed:23.7,accel:13.1,steer:1.022,hull:98,mass:1.06,r:0.338},
 {w:1.92,d:4.565,h:1.331,axle:2.681,track:1.631,speed:31.4,accel:17.4,steer:1.05,hull:85,mass:.95,r:0.354},
 {w:1.91,d:5.08,h:1.785,axle:3.071,track:1.599,speed:23.2,accel:13.5,steer:.97,hull:121,mass:1.28,r:0.378},
 ...Motor.spec.slice(4,15),cycleSpec,scooterSpec
];
for(let id=4;id<drivingProfiles.length;id++)carNames[id]=drivingProfiles[id].name;
Motorbikes.register(drivingProfiles,carNames);
const roadTreads=[],roadProbes=new Float32Array(4);
function prepareCar(c){
 const f=c.def=drivingProfiles[c.style];
 c.hull=c.hullMax=f.hull;c.idle=0;c.susp=[0,0,0,0];c.brakePitch=0;c.steerOut=0;c.tyrePhase=0;c.grounded=true;c.support=-1;c.spinSteer=0;
 c.siren=c.style===14;c.boom=0;c.scoopT=0;c.spray=0;c.jetYaw=c.a;c.jetPitch=.1;c.action=0;c.wobble=0;c.splash=0;
 c.edgeDrop=0;c.ptrail=null;c.roadAngle=0;c.lean=0;c.heave=c.springV=c.travelPeak=c.roadSight=c.tailHold=0;
 c.y=terrainDeck(c.x,c.z,max(1,c.y+1,bridgeTop(c.x,c.z,5.1)));c.facade=false;
 return c
}
function contactY(x,z,y){
 if(z>=coast)return (typeof CoastLife!=='undefined'?CoastLife.surface(x,z,y+1.34):null)??(-.066+sin(3.7*sim+x*.51)*.073);
 const deck=bridgeTop(x,z,y+1.34);
 if(deck>0&&deck<=y+1.34)return deck;
 if(isRiver(x,z))return currentAt(x,z).h-.243+.062*sin(3.7*sim+x*.5);
 const h=groundAt(x,z,y+1.54),pile=pileMap[pileAt(x,z)]||0,w=currentAt(x,z);
 // A cut flooded from the bank can be deep before it reaches street height.
 if(w.bank)return max(h+min(.29,pile*.24),w.h-.263+.049*sin(sim*3.7+x*.5));
 return max(h+min(.29,pile*.24),w.h>.23?w.h-.494+.117*sin(sim*3.7+x):Peak.floorY)
}
function carWater(c){
 if(c.z>=coast)return overWater(c.x,c.z);
 if(isRiver(c.x,c.z))return !(c.y>.46&&bridgeTop(c.x,c.z,c.y+1)>0);
 const bank=BankFlow.at(c.x,c.z);
 return !!bank&&bank.depth>.26&&c.y<bank.h+.28
}
// For a missing short strip, check the supporting lips on both sides of
// the lowered axle. Both lips must fit inside one wheelbase. A large gap,
// a cliff, or a vehicle already down in a hole still gets the full drop.
function spansRoadGap(c,si,co,side,high){
 const f=c.def,reach=.968*f.axle,rx=co*f.track*.37,rz=si*f.track*.37;
 for(let i=1;i<=7;i++){
    const d=side*(f.axle*.5+reach*i/7);
    const x=c.x+si*d,z=c.z-co*d;
    if(abs(contactY(x,z,c.y)-high)>.204)continue;
    const u=x-si*side*reach,v=z+co*side*reach;
    if(abs(contactY(u,v,c.y)-high)>.204)return false;
    if(abs(contactY(x-rx,z-rz,c.y)-high)>.214||abs(contactY(x+rx,z+rz,c.y)-high)>.214)continue;
    return abs(contactY(u-rx,v-rz,c.y)-high)<.214&&abs(contactY(u+rx,v+rz,c.y)-high)<.214
 }
 return false
}
function carBottom(c,t,full){
 const f=c.def,X=c.x,Z=c.z,si=sin(c.a),co=cos(c.a);
 const h=contactY(X,Z,c.y),lo=c.y-1.22,hi=c.y+1.28;
 let bottom=h,roadPitch=0,roadRoll=0;
 const amp=c.soak;
 if(full){
    for(let i=0;i<4;i++){
      const a=(i<2?.5:-.5)*f.axle,r=(i%2?.5:-.5)*f.track;
      roadProbes[i]=contactY(X+si*a+co*r,Z-co*a+si*r,c.y)
    }
    let s0=roadProbes[0],s1=roadProbes[1],s2=roadProbes[2],s3=roadProbes[3],s=(s0+s1+s2+s3)*.25;
    const low=min(s0,s1,s2,s3),high=max(s0,s1,s2,s3);
    if(high-low>1.25){
      // One wheel over a hole still leaves the chassis supported. A full-width gap makes it drop.
      s=max(s,high-.55);
      if(h<high-.84&&high<lo)s=h
    }
    // Three corners can still hold the body when just one wheel leaves the road.
    // Keep the actual four probes and collision heights for full-width gaps.
    if(high-low>.39&&h>high-.28){
       let supported=0;
       for(let i=0;i<4;i++)if(roadProbes[i]>high-.28)supported++;
       if(supported===3){
          const lip=high-.287;
          s0=max(s0,lip);s1=max(s1,lip);s2=max(s2,lip);s3=max(s3,lip);
          s=(s0+s1+s2+s3)*.25
       }
    }
    // A continuous grade puts the centre probe halfway between the axles.
    if(high-low>.417&&abs(h-.5*(high+low))>.129&&abs(high-c.y)<.34&&(c.style<=7||c.style===12)){
       const axle=max(s0,s1)<high-.417&&min(s2,s3)>high-.18?1:
                  max(s2,s3)<high-.417&&min(s0,s1)>high-.18?-1:0;
       if(axle&&spansRoadGap(c,si,co,axle,high)){
          const lip=high-(c.style===4||c.style===7?.179:.149);
          if(axle>0)s0=s1=lip;else s2=s3=lip;
          s=(s0+s1+s2+s3)*.25
       }
    }
    bottom=max(h-.10,s,high-(c.style===4?.47:.29));
    roadPitch=clamp(Math.atan(((s0+s1)-(s2+s3))*.5/f.axle),-.37,.37);
    roadRoll=clamp(Math.atan(((s1+s3)-(s0+s2))*.5/f.track),-.29,.29)
 }
 const float=carWater(c);
 const oldY=c.y,startedGrounded=c.grounded,startedVy=c.vy||0;
 // Horizontal speed is preserved over the crest until gravity brings the chassis back to the surface.
 if(c.grounded){
    if(bottom<c.y-.18&&c.vy>-.55){c.grounded=false;c.vy=max(-1.35,min(5.3,sin(c.pitch)*c.sp))}
    else if(bottom<=c.y+1.36){c.y=bottom;c.vy=0}
 }
 if(!c.grounded){
    c.vy=max(-38,c.vy-t*21.8);c.y+=t*c.vy;
    if(c.y<=bottom){
      if(c.vy<-4.8&&c===vehicle){shaking=max(shaking,min(.17,-c.vy*.008));sfx(float?'splash':'bonk',.51);c.wobble=clamp(c.vy*.023,-.23,0)}
      c.y=bottom;c.vy=0;c.grounded=true
    }
 }
 if(c.y<Peak.floorY)c.y=Peak.floorY;
 if(c.grounded&&c.vy>2.3)c.grounded=false;
 const impact=clamp(oldY-c.y,-.26,.26);
 // Support the passenger cell on the four sampled heights without damping
 // the collision floor. Feed a continuous grade through. Only a step, pothole
 // or landing excites the body spring. The analytic update is frame-rate safe.
 const sprung=(c.style<=7||c.style===12)&&full&&!float;
 const speed=abs(c.sp);
 if(sprung){
    const trail=c.style===4||c.style===7||c.style===3;
    const rate=trail?26.1:f.speed>28?34.5:30.9;
    const step=c.y-oldY,grade=sin(.5*(c.roadAngle+roadPitch))*c.sp*t;
    const follow=clamp(1-abs(step-grade)/.079);
    const feed=step*grade>0?Math.sign(step)*min(abs(step),abs(grade))*follow:0;
    const landing=!startedGrounded&&c.grounded;
    const lag=(c.heave||0)-clamp((c.grounded?step-feed:0),-.159,.159);
    const raw=landing?min(lag,max(-.091,startedVy*.011)):lag;
    const v=landing?clamp(startedVy*.218,-2.4,0):c.springV||0;
    const inertia=v+rate*raw,decay=exp(-rate*t);
    c.heave=clamp((raw+t*inertia)*decay,trail?-.125:-.083,trail?.147:.101);
    c.springV=clamp((v-rate*t*inertia)*decay,-4.2,4.2);
    if(abs(c.heave)<.0002&&abs(c.springV)<.004)c.heave=c.springV=0;
    c.travelPeak=max((c.travelPeak||0)*exp(-t*3.2),abs(c.heave));
    c.roadSight=damp(c.roadSight||0,roadPitch,11.8,t)
 }else{c.heave=c.springV=c.travelPeak=0;c.roadSight=roadPitch}
 const bounce=(float?.038:.004)*sin(sim*(float?2.89:14.78)+c.x*.431)*clamp(speed/9);
 const lean=clamp(c.spinSteer*c.sp*.0044,-.122,.122)*(f.mass>2?.78:1);
 c.wobble=damp(c.wobble,0,8,t);
 c.roadAngle=roadPitch;
 c.pitch=damp(c.pitch,roadPitch+c.brakePitch+bounce+clamp(c.vy*.01,-.14,.18)+(amp*.057*sin(sim*3.55+X))+(c.wobble*.31),13.4,t);
 c.roll=damp(c.roll,roadRoll+lean+c.spin*.18+amp*.047*cos(sim*4.28+Z),11,t);
 if(full)for(let i=0;i<4;i++){
   const a=(i<2?.5:-.5)*f.axle,r=(i%2?.5:-.5)*f.track;
   const ofs=roadProbes[i]-c.y-sin(c.pitch)*a-sin(c.roll)*r+(sprung?0:.17*impact-c.wobble*.36);
   const desired=clamp(ofs,-.212,.21);
   // Follow a returning contact quickly. Extension keeps the existing damping.
   c.susp[i]=sprung?clamp(damp(c.susp[i],desired,41.8,t),desired-.018,desired+.023):
      max(desired-.065,damp(c.susp[i],desired,20.2,t))
 }
 c.tyrePhase-=c.sp*t/f.r;
 if(c===vehicle&&abs(c.vy)<2&&speed<3&&c.grounded&&!float&&!c.dead&&!isRiver(c.x,c.z)&&bottom>-1.2){
    c.safeRoad=[X,bottom,Z,c.a]
 }
}
function drivePhysics(c,t,wet){
 const f=c.def,gas=inputY(),raw=inputX(),fast=isDown('ShiftLeft','ShiftRight','turbo'),brake=isDown('Space','handbrake');
 const tail=abs(c.sp),flow=carWater(c),adhesion=c.grounded?(flow?.64:1):.154,offroad=c.style===4||c.style===7||c.style===9||c.style===10||c.style===11;
 const soft=c.x<west?!Peak.roadAt(c.x,c.z):ranStep(c.x,c.z)===0&&!flow&&!(c.y>.05&&abs(c.y-bridgeTop(c.x,c.z,c.y+1.1))<1.2);
 const sprung=c.style<=7||c.style===12;
 const sports=f.speed>28&&sprung;
 const top=f.speed*(fast?1.34:1)*(c.hull<c.hullMax*.19?.81:1)*(soft&&!offroad?.78:1);
 // Arcade stops still leave a little weight to the heavy vehicles. A short
 // detent only follows a forward stop under S. Reversing from rest is immediate.
 const decel=c.style===15?10.7:c.style===16?14.4:f.mass>2?17.8:
      c.style===4||c.style===7||c.style===3?19.8:f.speed>28?24.3:21.7;
 const action=gas>0?gas*(c.sp<0?25.2:f.accel*(fast?1.34:1)*(1-.23*clamp(c.sp/top))):gas<0?gas*(c.sp>0?decel:clamp(f.accel*.67,6,11)):0;
 const prev=c.sp;
 c.sp+=t*action*adhesion;
 c.sp-=sin(c.roadAngle)*t*(gas?7:4);
 c.sp*=exp(-t*(gas===0?.81:.095));
 if(gas<-.12&&prev>0&&c.sp<=0)c.reverseHold=.15;
 if(c.reverseHold){
    if(gas<-.12)c.sp=0;
    c.reverseHold=gas<-.12?max(0,c.reverseHold-t):0
 }
 if(gas===0&&abs(c.sp)<.28)c.sp=0;
 if(gas<0||brake)c.brake=.18;
 if(brake){
    const u=clamp((abs(raw)-.1)/.28)*clamp((tail-4.4)/2.37);
    const slidingBrake=sprung&&c.grounded&&!flow&&c.sp>0?(sports?.931:1.12):1.26;
    c.sp*=exp(-t*mix(4.7,slidingBrake,u*u*(3-2*u)))
 }
 if(c.sp>top)c.sp=damp(c.sp,top,5.8,t);
 c.sp=clamp(c.sp,-min(11,f.speed*.49),max(top,prev));
 const steerSign=(c.style===9||c.style===11)&&tail<.3?1:Math.sign(c.sp||1);
 const turnSpeed=clamp(2.082-.031*tail,.91,2.096)*f.steer;
 const pivot=c.style===9||c.style===11,roadCar=!pivot&&c.style<15;
 // Vary the response by wheelbase. A handbrake turn retains the old pivot.
 const power=clamp(tail/(roadCar&&!brake?clamp(f.axle*2.21,5.63,7.22):3.77),pivot?.77:0,1);
 const precision=roadCar&&!brake?clamp((tail-12)*.07):0;
 const turn=raw===0?damp(c.steer,0,14+precision*2,t):damp(c.steer,raw,8.36-precision*1.65*clamp((abs(raw)-.72)/.28),t);c.steer=turn;
 const visual=clamp(.53-.008*tail,.19,.53);
 c.turn=-turn*(roadCar?mix(visual,clamp(atan2(power*turnSpeed*f.axle,max(.35,tail)),.11,.575),.44):visual);
 // Ease the rear tyres back in after a deliberate handbrake turn. Let
 // countersteering cancel the extra glide, with no steering assistance.
 const hold=sprung&&c.grounded&&!flow&&tail>5.1&&c.sp>0;
 const steerOut=hold&&raw*c.slip>.25;
 const slipAngle=abs(c.slip)/max(5.7,tail);
 const push=clamp((slipAngle-.344)*1.82);
 const slide=hold&&brake&&abs(turn)>.175;
 c.tailHold=hold?damp(c.tailHold||0,slide?1:0,slide?13.4:steerOut?12.7:3.91,t):0;
 const boost=slide?1.654-.313*push:1.68;
 c.spinSteer=power*turn*turnSpeed*steerSign*(brake?boost:1)*adhesion;
 const rot=c.spinSteer*t;
 const longitudinal=c.sp*cos(rot)+c.slip*sin(rot),lat=c.slip*cos(rot)-c.sp*sin(rot);
 const dry=flow?3.2:soft?(offroad?6.7:4.7):10.6;
 const grip=(brake?1.31+(slide?1.951*push:0):mix(dry,1.73,c.tailHold))*adhesion;
 c.sp=mix(c.sp,longitudinal,brake?(slide?.51:.61):.34);
 c.slip=clamp(lat*exp(-t*grip),-16.59,16.59);
 c.a+=rot;
 // A turn carries the driver's head with the seat, preserving manual look.
 if(c===vehicle&&modeCam===1&&!director){driveCam+=rot;player.a+=rot}
 c.brakePitch=damp(c.brakePitch,clamp((c.sp-prev)/(t||.016)*.0025,-.079,.048),8.2,t);
 // A locked tyre can draw rubber without earning drift distance.
 const skid=(abs(c.slip)>2.83||brake&&tail>5.9)&&c.grounded&&!flow;
 const sliding=skid&&abs(c.slip)>max(1.38,tail*.084)&&(abs(c.slip)>2.83||brake&&abs(c.steer)>.14);
 if(skid){
    if(rnd()<t*19)roadSmoke(c,f,soft);
    tyreTrack(c)
 }else c.ptrail=null;
 if(sliding){
    c.sliding=(c.sliding||0)+t;
    if(c.sliding>.52){c.drift=(c.drift||0)+t*tail;stats.drift=(stats.drift||0)+t*tail}
 }else{
    if(c.sliding>.6&&c.drift>3.3){award(round(c.drift*14),'漂移 '+round(c.drift)+' m');sfx('chime',.37)}
    c.sliding=0;c.drift=0
 }
 stats.meters+=tail*t;stats.maxSpeed=max(stats.maxSpeed,tail);
 rush=damp(rush,fast&&tail>13?1:0,4,t);
 c.engineLoad=abs(gas);return sliding
}
function roadSmoke(c,f,soft){
 const u=(c.puffSide=c.puffSide===1?-1:1),r=c.style>=15?0:f.track*.5*u;
 const s=sin(c.a),k=cos(c.a),x=c.x-s*f.axle*.5+k*r,z=c.z+k*f.axle*.5+s*r;
 const floor=contactY(x,z,c.y);
 if(abs(floor-c.y)>max(.38,abs(c.roadAngle)*f.axle*.64))return;
 const rain=typeof rainPower==='function'?clamp(rainPower()||0):0;
 const force=clamp((abs(c.slip)-1.08)/8),size=.614+.634*force;
 const drift=.014*c.sp,slide=.069*c.slip+.202*u;
 const hue=rain>.39?0xbadcee:soft?0xc5aa81:0xc8d0da;
 smoke(x,floor+.181,z,s*drift+k*slide,.56+rain*.43,k*-drift+s*slide,
    size,.54+.21*force,hue,.229+.142*force-.044*rain,0)
}
function tyreTrack(c){
 const si=sin(c.a),co=cos(c.a),f=c.def,xx=c.x-si*f.axle*.5,zz=c.z+co*f.axle*.5;
 const r=c.ptrail;
 if(r&&hypot(r[0]-xx,r[1]-zz)<.39)return;
 const bike=c.style>=15,next=[xx,zz,co*f.track,si*f.track,0,0];
 for(let i=0;i<(bike?1:2);i++){
   const s=bike?0:i-.5,x2=xx+s*next[2],z2=zz+s*next[3];
   const y2=next[4+i]=contactY(x2,z2,c.y);
   if(!r)continue;
   const x1=r[0]+s*r[2],z1=r[1]+s*r[3],y1=r[4+i];
   const d=hypot(x1-x2,z1-z2),x=(x1+x2)*.5,z=(z1+z2)*.5,dh=y2-y1;
   if(!(d>.042&&d<2.8)||abs(dh)>.052+d*.465||abs(c.y-y2)>max(.38,abs(c.roadAngle)*f.axle*.64))continue;
   roadTreads.push({x,z,y:(y1+y2)*.5+.045,d:hypot(d,dh)+.044,a:atan2(x2-x1,z2-z1),
      p:-atan2(dh,d),w:clamp((f.tyre||.214)*.863,bike?.045:.116,.256),life:sim+12.4})
 }
 c.ptrail=next;
 if(roadTreads.length>176)roadTreads.splice(0,roadTreads.length-176)
}
function drawTreads(){
 while(roadTreads.length&&roadTreads[0].life<sim)roadTreads.shift();
 for(let q of roadTreads){
   if((q.x-camera.position.x)**2+(q.z-camera.position.z)**2>76*76)continue;
   if(abs(q.y-contactY(q.x,q.z,q.y))>.31)continue;
   dyn.add(trs(m1,q.x,q.y,q.z,q.w*clamp((q.life-sim)*.51),.024,q.d,q.a,q.p),0x343740,0)
 }
}
function nearCarBody(a,b,x,z,si,co){
 if(abs(a.y-b.y)>max(a.def.h,b.def.h)*.91)return false;
 const dx=b.x-x,dz=b.z-z;
 if(abs(dx)>8.3||abs(dz)>8.3)return false;
 const p=a.def,q=b.def;
 const ca=cos(b.a),sa=sin(b.a),u=abs(co*ca+si*sa),v=abs(co*sa-si*ca);
 return abs(dx*co+dz*si)<(p.w+q.w*u+q.d*v)*.475&&abs(dx*si-dz*co)<(p.d+q.d*u+q.w*v)*.475&&abs(dx*ca+dz*sa)<(q.w+p.w*u+p.d*v)*.475&&abs(dx*sa-dz*ca)<(q.d+p.d*u+p.w*v)*.475
}
function hitCar(c,amount,emit=true,from=null){
 if(!c||c.dead||!c.hullMax||!(amount>0))return;
 c.hull=max(0,c.hull-amount);c.dmg=26*(1-hullRatio(c));
 if(typeof GarageWear!=='undefined')GarageWear.impact(c,amount,from);
 if(emit){
   const p=V(c.x,c.y+c.def.h*.59,c.z);for(let i=0;i<min(9,1+amount*.13);i++)spark(p,3+rr(0,4),i%2?0xffbc45:0xeee2b9)
 }
 if(!c.hull&&vehicle!==c)wreck(c)
}
function repairCar(c,n){
 if(c&&!c.dead&&c.hullMax){c.hull=min(c.hullMax,c.hull+n);c.dmg=26*(1-hullRatio(c))}
}
function specialFleet(){
 roadTreads.length=0;
 for(let [id,u,v,a,reference] of [
 [5,409,626,.02],[6,954.17,-50.83,3.000,27],[8,401,569,PI],[7,441,551,HPI],[14,493,663,PI-.03],
 [12,455,648,HPI],[13,417,678,-.03],[9,340,479,-HPI],[11,534,7,PI],[10,517,14,PI],
 [8,361,465,-HPI],[7,485,621,0],[4,476,752,HPI],[6,397,93,PI],[7,360,129,HPI],
 [12,400,340,PI],[13,421,432,0],[14,398,477,PI],[8,415,896,PI],[10,589,1040,0],[9,643,1044,0],
 [12,475,1034,0],[13,423,942,PI],[14,441,990,-.1],[7,589,817,-.4],[6,433,921,0],[5,419,972,PI],
 [14,369,169,PI],[8,422,157,0],[9,112,455,0],[4,446,270.6,0],[5,363,107,PI]
 ]){
   // The marked B4 bay sits just off the avenue-side walk.
   let [x,z]=reference?gp(reference,u,v):openParking(MX(u),MZ(v),a,id);
   if(Number.isFinite(x))addCar(x,z,a,drivingProfiles[id].color,id,false,id===8)
 }
 for(let [id,x,z,a] of [[4,...gp(27,1108,201),-HPI],[5,...gp(27,1108,211),-HPI],[6,...gp(27,1108,221),-HPI],[9,...gp(27,1108,231),-HPI],[7,...gp(42,1352,351),HPI],[10,...gp(42,1386,368),-HPI],[12,...gp(42,1642,212),PI],[5,...gp(35,666,517),HPI]]){
   let [X,Z]=openParking(x,z,a,id);
   if(Number.isFinite(X))addCar(X,Z,a,drivingProfiles[id].color,id,false,false)
 }
 if(typeof CoastLife!=='undefined')CoastLife.park();
 if(typeof hotelCars==='function')hotelCars()
}
function openParking(cx,cz,a,id){
 const f=drivingProfiles[id],s=sin(a),c=cos(a);
 for(let i=0;i<248;i++){
    const ang=i*2.39996,d=1.29*sqrt(i);
    const x=cx+d*sin(ang),z=cz+d*cos(ang),y=terrainDeck(x,z);
    if(x<worldLeft+4||x>east-4||z<north+3||z>coast-2||overWater(x,z)||abs(x-avenueX(z))<42||ranStep(x,z))continue;
    if(ranStep(x+s*f.d*.49,z-c*f.d*.49)||ranStep(x-s*f.d*.49,z+c*f.d*.49)||ranStep(x+c*f.w*.61,z+s*f.w*.61)||ranStep(x-c*f.w*.61,z-s*f.w*.61))continue;
    let buried=false;
    for(const b of parcels){
       if(b.active===0||b.kind==='span'||b.kind==='bridge'||b.kind==='amphi'||b.H<2.34)continue;
       const X=x-b.x,Z=z-b.z;
       if(abs(X)>b.w+b.d+6||abs(Z)>b.w+b.d+6)continue;
       if(!boxesClear(b,{x,z,w:f.w,d:f.d,rot:-a,si:-s,co:c},.12)){buried=true;break}
    }
    if(buried)continue;
    if(obAt(x,y,z,f.w*.55,f.h)||obAt(x+s*f.d*.32,y,z-c*f.d*.32,f.w*.51,f.h)||obAt(x-s*f.d*.32,y,z+c*f.d*.32,f.w*.51,f.h))continue;
    if(cars.some(m=>!m.dead&&hypot(m.x-x,m.z-z)<(f.d+m.def.d)*.5+.64))continue;
    return [x,z]
 }
 return []
}

