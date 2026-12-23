// Four-corner suspension. All wheel contacts sample the same destructible surface as pedestrians and roads.
const drivingProfiles=[
 {w:1.846,d:4.624,h:1.513,axle:2.768,track:1.576,speed:23.4,accel:12.8,steer:.99,hull:92,mass:1.04,r:0.337},
 {w:1.848,d:4.699,h:1.728,axle:2.78,track:1.576,speed:23.7,accel:13.1,steer:1.022,hull:98,mass:1.06,r:0.338},
 {w:1.92,d:4.565,h:1.331,axle:2.681,track:1.631,speed:31.4,accel:17.4,steer:1.05,hull:85,mass:.95,r:0.354},
 {w:1.91,d:5.08,h:1.785,axle:3.071,track:1.599,speed:23.2,accel:13.5,steer:.97,hull:121,mass:1.28,r:0.378},
 ...Motor.spec.slice(4,15),cycleSpec,scooterSpec
];
for(let id=4;id<drivingProfiles.length;id++)carNames[id]=drivingProfiles[id].name;
Motorbikes.register(drivingProfiles,carNames);
// A tyre's physical support can lie below paint, tiles, track and court
// surfaces. Sample the permanent receiver only at grade. Never pull a
// car or its shadow out of a cut, up to a bridge, or onto a roof.
function groundPrint(x,z,h,clearance,road=false){
 const top=abs(h)<.012&&typeof CDPlaces!=='undefined'?CDPlaces.pavingDecal?.(x,z)||0:0;
 if(road&&(typeof CDRoads!=='undefined'&&CDRoads.wheelSurface?.(x,z,h)==='asphalt'||
    typeof Circuits!=='undefined'&&Circuits.inBounds?.(x,z)&&Circuits.surface(x,h,z)))clearance=.066;
 return top?max(h+clearance,top):h+clearance
}
function renderedPaving(c,x,z){
 const top=CDPlaces.pavingHeight(x,z);
 if(!c.def?.open||typeof CDRoads==='undefined'||CDRoads.wheelSurface?.(x,z,c.y)!=='asphalt')return top;
 return max(top,.056)
}
function pavingLift(c){
 // Interpolate in world space. A painted stripe under one tyre must not
 // jerk the chassis, even after a teleport or an out-of-order replay.
 if(c.studio||c.y<-.012||c.y>.19||typeof CDPlaces==='undefined'||!CDPlaces.pavingHeight)return 0;
 const x=floor(c.x),z=floor(c.z);
 const height=mix(mix(renderedPaving(c,x,z),renderedPaving(c,x+1,z),c.x-x),
                  mix(renderedPaving(c,x,z+1),renderedPaving(c,x+1,z+1),c.x-x),c.z-z);
 return max(0,height-abs(c.y))
}
const roadTreads=[],roadProbes=new Float32Array(4);
function prepareCar(c){
 const f=c.def=drivingProfiles[c.style];
 c.hull=c.hullMax=f.hull;c.idle=0;c.susp=[0,0,0,0];c.brakePitch=0;c.steerOut=0;c.tyrePhase=0;c.grounded=true;c.support=-1;c.spinSteer=0;
 c.siren=c.style===14;c.boom=0;c.scoopT=0;c.spray=0;c.jetYaw=c.a;c.jetPitch=.1;c.action=0;c.wobble=0;c.splash=0;
 c.edgeDrop=0;c.ptrail=null;c.roadAngle=0;c.lean=0;c.heave=c.springV=c.travelPeak=c.roadSight=c.tailHold=0;
 c.y=terrainDeck(c.x,c.z,max(1,c.y+1,bridgeTop(c.x,c.z,5.1)));c.facade=false;
 return c
}
function contactY(x,z,y,wheel=false){
 const base=roadContactY(x,z,y,wheel);
 return RubbleNet.any?RubbleNet.surface(x,z,y,base):base
}
function roadContactY(x,z,y,wheel=false){
 // Both race surfaces are breakable decks. A wheel on the service road
 // under Tianfu stays below the grid, even when the deck above it is live.
 if(typeof Circuits!=='undefined'&&Circuits.inBounds?.(x,z)){
   const race=deckBrowser(x,z,y+1.34);
   if(race!==null&&race>0&&race>=y-1.55)return race
 }
 if(z>seaStart-70&&z<seaStart){
   const ramp=FlightPark.top(x,z,y+1.34);
   if(ramp>0)return ramp
 }
 const road=CDRoads.support(x,z,y,1.34,wheel);if(road!==null)return road;
 if(CDTerrain.plain(x,z)&&CDRoads.active){
   const deck=CDRoads.deck(x,z,y+1.34);
   if(deck!==null)return deck;
   // Suspension can no longer reach the road after a deep strike. Stay
   // in the dry bore below a river instead of snapping to its surface.
   if(CDRoads.water(x,z))return CDRoads.inTube(x,y,z)?CDRoads.ground(x,z,y): -1.42;
   return CDRoads.ground(x,z,y+1.54)
 }
 if(CDTerrain.sea(x,z)&&!Longquan.land(x,z)){
   const high=bridgeTop(x,z,y+1.34);if(high>0)return high;
   return CoastLife.surface(x,z,y+1.34)??(seaDatum-.066+sin(3.7*sim+x*.51)*.073);
 }
 const deck=bridgeTop(x,z,y+1.34);
 if(deck>0&&deck<=y+1.34)return deck;
 if(isRiver(x,z))return currentAt(x,z).h-.243+.062*sin(3.7*sim+x*.5);
 const h=groundAt(x,z,y+1.54),pile=RubbleNet.active?0:pileMap[pileAt(x,z)]||0,w=currentAt(x,z);
 // A cut flooded from the bank can be deep before it reaches street height.
 if(w.bank)return max(h+min(.29,pile*.24),w.h-.263+.049*sin(sim*3.7+x*.5));
 return max(h+min(.29,pile*.24),w.h>.23?w.h-.494+.117*sin(sim*3.7+x):Peak.floorY)
}
function carWater(c){
 if(CDRoads.inTube(c.x,c.y,c.z)||CDTerrain.plain(c.x,c.z)&&c.y>=-.1&&CDRoads.onRoad(c.x,c.z,c.y))return false;
 if(c.z>=seaStart)return overWater(c.x,c.z)&&!(c.y>.35&&bridgeTop(c.x,c.z,c.y+1)>0);
 if(isRiver(c.x,c.z))return (c.grounded||c.y<=currentAt(c.x,c.z).h+.36)&&!dryRiverDeck(c);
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
 if(c.parkTilt)full=true;
 const h=contactY(X,Z,c.y),lo=c.y-1.22,hi=c.y+1.28;
 let bottom=h,roadPitch=0,roadRoll=0;
 const amp=c.soak;
 if(full){
    const centre=abs(h-c.y)<.69&&CDTerrain.metro(X,c.y,Z)?h:c.y;
    for(let i=0;i<4;i++){
      // Share one centre probe between the two front suspension slots.
      if(f.trike&&i===1){roadProbes[i]=roadProbes[0];continue}
      const a=(i<2?.5:-.5)*f.axle,r=f.trike&&i<2?0:(i%2?.5:-.5)*f.track;
      const x=X+si*a+co*r,z=Z-co*a+si*r;
      const patch=c===vehicle&&c.wheels?.[f.bike?i>>1:f.trike&&i>1?i-1:i];
      roadProbes[i]=Kerbs.wheel(c,x,z,contactY(x,z,centre,true),i)+(patch?.bump||0)
    }
    if(f.trail&&c===vehicle)Kerbs.settle(c,t,roadProbes);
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
    roadRoll=clamp(Math.atan(((s1+s3)-(s0+s2))*(f.trike?1:.5)/f.track),-.29,.29)
 }
 const float=carWater(c);
 const oldY=c.y,startedGrounded=c.grounded,startedVy=c.vy||0;
 // Horizontal speed is preserved over the crest until gravity brings the chassis back to the surface.
 if(c.grounded){
    if(bottom<c.y-.18&&c.vy>-.55&&!c.kerbSupport?.some(Boolean)){c.grounded=false;c.vy=max(-1.35,min(5.3,sin(c.pitch)*c.sp))}
    else if(bottom<=c.y+1.36){c.y=bottom;c.vy=0}
 }
 if(!c.grounded){
    c.vy=max(-38,c.vy-t*21.8);c.y+=t*c.vy;
    if(c.y<=bottom){
      if(c.vy<-4.8&&c===vehicle){shaking=max(shaking,min(.17,-c.vy*.008));sfx(float?'splash':'bonk',.51);c.wobble=clamp(c.vy*.023,-.23,0)}
      c.y=bottom;c.vy=0;c.grounded=true
    }
 }
 if(c.y<Peak.floorY&&!CDRoads.inTube(c.x,c.y,c.z))c.y=Peak.floorY;
 if(c.grounded&&c.vy>2.3)c.grounded=false;
 if(c.kerbKick)c.kerbKick*=exp(-t*14);
 const impact=clamp(oldY-c.y,-.26,.26);
 // Support the passenger cell on the four sampled heights without damping
 // the collision floor. Feed a continuous grade through. Only a step, pothole
 // or landing excites the body spring. The analytic update is frame-rate safe.
 const sprung=!f.bike&&full&&!float;
 const speed=abs(c.sp);
 if(sprung){
    const trail=f.trail;
    const rate=f.spring;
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
 const roll=c.dynamics,tilt=roll?.tilt||c.parkTilt;
 const lean=roll&&!f.bike&&(c===vehicle||c.cupBot||roll.tilt)?roll.transfer*f.rollStop:
    clamp((roll?.ay??(c.spinSteer*c.sp))*(f.open?.0011:f.trail?.0061:.0039),-.122,.122)*(f.mass>2?.78:1);
 c.wobble=damp(c.wobble,0,8,t);
 c.crossFall=sin(roadRoll);c.roadAngle=roadPitch;
 c.pitch=damp(c.pitch,roadPitch+c.brakePitch+bounce+clamp(c.vy*.01,-.14,.18)+(amp*.057*sin(sim*3.55+X))+(c.wobble*.31),13.4,t);
 c.roll=tilt?clamp(roadRoll+tilt,-PI,PI):
    // A yaw impulse can spin the whole car. Suspension roll is travel
    // limited, independent of an actual rollover (tilt above).
    damp(c.roll,roadRoll+lean+clamp(c.spin*.18,-.245,.245)+amp*.047*cos(sim*4.28+Z),11,t);
 const rise=full?Tyres.bodyY(c)-c.y:0;
 if(full)for(let i=0;i<4;i++){
   const a=(i<2?.5:-.5)*f.axle,r=f.trike&&i<2?0:(i%2?.5:-.5)*f.track;
   const ofs=roadProbes[i]-c.y-rise-sin(c.pitch)*a-sin(c.roll)*r+(sprung?0:.17*impact-c.wobble*.36);
   const desired=clamp(ofs,tilt?-.127:f.trail?-.327:-.248,f.trail?.331:.245)*clamp(2-abs(c.roll));
   // Follow a returning contact quickly. Extension keeps the existing damping.
   c.susp[i]=sprung?clamp(damp(c.susp[i],desired,41.8,t),desired-.016,desired+.018):
      max(desired-.065,damp(c.susp[i],desired,20.2,t))
 }
 c.tyrePhase=c.dynamics&&c===vehicle?c.wheels.at(-1).phase:c.tyrePhase-c.sp*t/f.r;
 if(c===vehicle&&!roll?.tilt&&abs(c.vy)<2&&speed<3&&c.grounded&&!float&&!c.dead&&!isRiver(c.x,c.z)&&bottom>-1.2){
    c.safeRoad=[X,bottom,Z,c.a]
 }
}
/* @include vehicles/kerbs.js */
/* @include vehicles/dynamics.js */
function roadSmoke(c,f,soft){
 // Emit at a tyre that actually slipped. Brake lock and a front-drive
 // burnout can be on the front axle. Keep one shared particle budget.
 const wheels=c.wheels;
 let w;
 for(let i=0;i<wheels.length;i++){
    c.puffSide=((c.puffSide||0)+1)%wheels.length;
    w=wheels[c.puffSide];if(w.scuff>.167)break
 }
 if(!w||w.scuff<=.167||!w.ground||w.load<=20||w.kind==='water')return;
 const u=Math.sign(w.x),s=sin(c.a),k=cos(c.a),x=w.X,z=w.Z,floor=w.y;
 soft=w.kind==='dirt'||w.kind==='gravel';
 const rain=typeof rainPower==='function'?clamp(rainPower()||0):0;
 const force=max(c.dynamics?.skid||0,clamp((abs(c.slip)-1.08)/8)),size=.614+.634*force;
 const drift=.014*c.sp,slide=.069*c.slip+.202*u;
 const hue=rain>.39?0xbadcee:soft?0xc5aa81:0xc8d0da;
 smoke(x,floor+.181,z,s*drift+k*slide,.56+rain*.43,k*-drift+s*slide,
    size,.54+.21*force,hue,.229+.142*force-.044*rain,0)
}
// Light-coloured ruts expose the ground underneath soft cover. Hard
// surfaces collect rubber instead. Colours receive normal scene lighting.
const treadColors={road:0x22232a,wet:0x202430,kerb:0x453e39,dirt:0xba9158,
                   gravel:0x836341,snow:0x8c9ba2};
function tyreTrack(c){
 const f=c.def,points=c.ptrail||(c.ptrail=[]);
 for(let i=0;i<c.wheels.length;i++){
   const w=c.wheels[i];
   if(!w.ground||w.load<=20||w.kind==='water'){points[i]=null;continue}
   const x2=w.X,z2=w.Z,y2=w.y,old=points[i];
   if(!old){if(w.mark)points[i]=[x2,y2,z2,w.kind,w.ink,w.treadLift];continue}
   // Samples precede chassis integration. Flush the last short segment
   // on release, even if the hard slide lasted a single physics frame.
   const [x1,y1,z1,kind,ink,lift]=old,d=hypot(x1-x2,z1-z2);
   if(!w.mark)points[i]=null;
   if(d<(w.mark?.25:.05))continue;
   old[0]=x2;old[1]=y2;old[2]=z2;old[3]=w.kind;old[4]=w.ink;old[5]=w.treadLift;
   const dh=y2-y1;
   if(d>5.35||abs(dh)>.067+d*.465||abs(c.y-y2)>max(.39,abs(c.roadAngle)*f.axle*.64))continue;
   const loose=kind==='dirt'||kind==='gravel'||kind==='snow';
   const opacity=(ink+w.ink)*.5;
   const width=(f.tyre||.214)*(loose?1.14:w.clamped||w.scuff>.19?.93:.71);
   const x=(x1+x2)*.5,z=(z1+z2)*.5;
   roadTreads.push({x,z,y:groundPrint(x,z,(y1+y2)*.5,max(lift,w.treadLift)),d:hypot(d,dh)+.022,opacity,loose,
      a:atan2(x2-x1,z2-z1),p:-atan2(dh,d),w:clamp(width,f.bike?.051:.116,.46),
      color:treadColors[kind]??treadColors.road,life:sim+60,probe:sim+.15+roadTreads.length%41*.013,clear:true})
 }
}
function drawTreads(){
 // A countdown in world seconds survives a long drift, even when the camera
 // has moved to another chunk. Expire one prefix, never shift once per tyre.
 let n=0;
 while(n<roadTreads.length&&roadTreads[n].life<=sim)n++;
 if(n)roadTreads.splice(0,n);
 // Recheck the substrate after a street cut or repair. Spread those queries
 // across frames so driving a tight circle does not recast every mark at once.
 let left=96;
 const seen=roadTreads.length>1800?new Set():null;
 for(let i=roadTreads.length-1;i>=0&&dyn.mesh.count<dyn.cap-1200;i--){
   const q=roadTreads[i];
   if((q.x-camera.position.x)**2+(q.z-camera.position.z)**2>76*76)continue;
   if(seen){
     const id=((round(q.x*8)*524288+round(q.z*8))*4096+round(q.y*2))*8+(round(q.a*2.546)&7);
     if(seen.has(id))continue;
     seen.add(id)
   }
   if(q.probe<=sim&&left>0){
     left--;q.probe=sim+.4+i%23*.013;q.clear=abs(q.y-contactY(q.x,q.z,q.y))<=.31
   }
   if(!q.clear)continue;
   const batch=treadBatch??=makeTreadBatch();
   if(batch.mesh.count>=batch.cap)break;
   batch.add(trs(m1,q.x,q.y,q.z,q.w,1,q.d,q.a,q.p),q.color,q.opacity*clamp((q.life-sim)*.19),+q.loose)
 }
}
// Transparent, feathered road deposits. One lazily allocated instanced
// plane batch replaces opaque blocks that hid road markings and cast
// rectangular shadows. World-space grain stays fixed as the car moves.
let treadBatch;
function makeTreadBatch(){
 const ground=new T.PlaneGeometry(1,1).rotateX(-PI*.5);
 const paint=new T.ShaderMaterial({
   uniforms,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-2,
   vertexShader:worldInstanceClip+`
     attribute vec4 detail;
     varying vec2 road;
     varying vec3 tint;
     varying vec4 data;
     void main(){
       vec4 p=instanceMatrix*vec4(position,1.);
       gl_Position=groundInstanceClip(instanceMatrix,position);
       road=p.xz;
       data=vec4(uv*2.-1.,detail.xy);
       tint=instanceColor;
     }`,
   fragmentShader:`
     uniform vec4 cycle;
     varying vec2 road;
     varying vec3 tint;
     varying vec4 data;
     void main(){
       vec3 f=fract(floor(road.xyx*46.)*vec3(.1031,.103,.0973));
       f+=dot(f,f.yzx+33.33);
       float grain=fract((f.x+f.y)*f.z);
       float u=abs(data.x);
       float tread=1.-.41*(1.-smoothstep(.017,.084,min(abs(u-.22),abs(u-.62))));
       float edge=1.-smoothstep(.65,1.,u+grain*.071);
       float end=1.-smoothstep(.941,1.,abs(data.y));
       float a=data.z*mix(tread,1.,data.w)*edge*end*(.49+grain*.51);
       gl_FragColor=vec4(tint*(.12+.79*cycle.x),a);
     }`
 });
 const batch=new Batch(ground,4096,true,false,false,paint);
 ground.dispose();
 batch.mesh.renderOrder=1;
 return batch
}
function nearCarBody(a,b,x,z,si,co){
 const p=a.def,q=b.def;
 if(a.y>b.y+q.h-.08||b.y>a.y+p.h-.08)return false;
 const dx=b.x-x,dz=b.z-z;
 if(abs(dx)>9||abs(dz)>9)return false;
 const ca=cos(b.a),sa=sin(b.a),u=abs(co*ca+si*sa),v=abs(co*sa-si*ca);
 // Keep only bumper clearance on the long bus. The usual 5% body trim
 // otherwise lets a pair of buses overlap by forty centimetres.
 const k=a.style===8||b.style===8?.495:.475;
 return abs(dx*co+dz*si)<(p.w+q.w*u+q.d*v)*k&&abs(dx*si-dz*co)<(p.d+q.d*u+q.w*v)*k&&abs(dx*ca+dz*sa)<(q.w+p.w*u+p.d*v)*k&&abs(dx*sa-dz*ca)<(q.d+p.d*u+p.w*v)*k
}
function hitCar(c,amount,emit=true,from=null){
 if(!c||c.dead||!c.hullMax||!(amount>0))return;
 if(c.streetMirror&&FleetNet.hit(c,amount))return;
 if(amount>=c.hull){
   c.breakHull=c.hull;
   if(from&&Number.isFinite(from.x+from.y+from.z))
      c.breakPoint=V(from.x,from.y,from.z)
 }
 c.hull=max(0,c.hull-amount);c.dmg=26*(1-hullRatio(c));
 if(typeof GarageWear!=='undefined')GarageWear.impact(c,amount,from);
 if(emit){
   const p=V(c.x,c.y+c.def.h*.59,c.z);for(let i=0;i<min(9,1+amount*.13);i++)spark(p,3+rr(0,4),i%2?0xffbc45:0xeee2b9)
 }
 if(!c.hull&&vehicle!==c)wreck(c);
 if(c.streetId)FleetNet.damage(c)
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
 if(typeof hotelCars==='function')hotelCars();
 // Leave a straight exit between the two riverside trees on Financial Island.
 const [x,z]=openParking(76.98,-3375.96,PI,39);
 if(Number.isFinite(x))addCar(x,z,PI,drivingProfiles[39].color,39,false,false)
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

