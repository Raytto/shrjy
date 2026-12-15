// ─── motion.js ───
const pressed=new Set(),pad={x:0,y:0},isDown=(...keys)=>keys.some(k=>pressed.has(k)),inputX=()=>clamp((isDown('KeyD')?1:0)-(isDown('KeyA')?1:0)+pad.x,-1,1),inputY=()=>clamp((isDown('KeyW','gas')?1:0)-(isDown('KeyS','reverse')?1:0)-pad.y,-1,1);
const carNames=['旅行轿车','海湾出租车','赤焰跑车','港口皮卡'];
let jumps=0,lastJump=-10,grace=0,footstep=0,vanish=0,rush=0,lastCrash=-10,notice='',until=0,stun=0,lastHorn=-10;
function initPlayer(){
 player={...courtStart,y:.012,step:0,swim:false,speed:0,vy:0,vx:0,vz:0,ground:true,fly:false,
 skin:0xe9a169,palette:0xffae22,pants:0x263a51,hair:0x202530,variant:3,down:0,tilt:0,strike:0,id:42,wave:0,panic:0};
 grace=0;footstep=0;vehicle=null;hudPause=false;restorePerspective(null);lastJump=lastCrash=lastHorn=-10;stun=0;rush=0;jumps=0;lookFree=0;
}
const terrainSolid={type:'rock',terrain:true,solid:true,color:0x8a7865};
function obAt(x,y,z,r=.32,h=1.72,step=.39){
 let found=null;
 if((x<west+r+.1||y<-.07)){
   // Check corners too, so we cannot walk through a terraced hillside or an uncut tunnel roof.
   const blocked=(a,b)=>{
     if(Peak.occupied(a,y+step,b)||Peak.occupied(a,y+h-.052,b)||h>1.41&&Peak.occupied(a,y+h*.55,b))return true;
     if(a>=west&&y+step<0&&y+h> -1.1){
       const q=paving.get(gkey(a,b));if(!q?.dead&&a<east&&b>=north&&b<coast&&!isRiver(a,b)&&!portalSlot(a,b))return true
     }
     return false
   };
   let k=r*.75;
   if(blocked(x,z)||blocked(x-k,z-k)||blocked(x+k,z-k)||blocked(x-k,z+k)||blocked(x+k,z+k))return terrainSolid
 }
 region(x,z,r+.2,o=>{
  if(found||!o.solid||o.type==='pave'||o.deck&&y>=o.top-1.25||o.y+o.h*.5<y+step||o.y-o.h*.5>y+h-.04)return;
  if(o.ow){
    const [u,v]=planGap(o,x,z);
    if(u*u+v*v<r*r)found=o;
    return
  }
  const dx=max(0,abs(x-o.x)-o.w*.5),dz=max(0,abs(z-o.z)-o.d*.5);
  if(dx*dx+dz*dz<r*r)found=o;
 });
 return found;
}
function floorAt(x,y,z,r=.29){
 let top=groundAt(x,z,y+.66)+min(.57,pileMap[pileAt(x,z)]*.38);
 region(x,z,r+.11,o=>{
  if(o.type==='pave'||!o.solid)return;
  if(o.deck)return;let a=o.y+o.h*.5;
  if((a<=top&&!o.cover)||a>y+.472)return;
  if(o.ow){
    const [u,v]=planGap(o,x,z);
    if(u*u+v*v<=r*r){
       top=max(top,a);
       if(o.cover){
         const c=o.cover,X=x-c.x,Z=z-c.z;
         if(c.top<=y+.472&&abs(X*o.oc-Z*o.os)<c.w*.5+r&&abs(X*o.os+Z*o.oc)<c.d*.5+r)top=max(top,c.top)
       }
    }
  }else if(abs(x-o.x)<o.w*.5+r&&abs(z-o.z)<o.d*.5+r)top=a;
 });let b=bridgeTop(x,z,y+.61);return b>0&&b<y+.61?max(top,b):top;
}
function cross(o,dx,dz,r=.319,h=1.7){
 let z=clamp(o.z+dz,north+.11,south),x=clamp(o.x+dx,worldLeft+1,east-1);
 if(o===player&&o.swim&&o.y> -1.22&&o.y<0){
   // Allow a shoulder or foot to intersect the last half-metre of water while climbing ashore.
   const reach=.414/(hypot(dx,dz)||1),x1=x+dx*reach,z1=z+dz*reach;
   // A bank can cross a diagonal shoulder even when the centre line stays over water.
   // Probe both the footprint and the leading edge. Check chest room before lifting.
   const k=r*.78+.013;
   const rim=(a,b)=>!overWater(a,b)&&groundAt(a,b)>=-.07&&groundAt(a,b)<.36;
   if((rim(x1,z1)||rim(x1-k,z1-k)||rim(x1+k,z1-k)||rim(x1-k,z1+k)||rim(x1+k,z1+k)
     ||rim(x-k,z-k)||rim(x+k,z-k)||rim(x-k,z+k)||rim(x+k,z+k))
     &&!obAt(x,.04,z,r,h)&&(!obAt(x1,.04,z1,r,h)||obAt(x,o.y,z,r,h)===terrainSolid)){
     o.y=.04;o.x=x;o.z=z;o.depth=null;o.vy=max(.122,o.vy);return
   }
 }
 if(!obAt(x,o.y,o.z,r,h))o.x=x;
 if(!obAt(o.x,o.y,z,r,h))o.z=z;
}
// Approach to the revolving doors in the three low-rise campus buildings.
// Steer a straight approach into the nearer gap. Keep the collision checks
// and input speed intact, ending the assist as soon as the hub is cleared.
function parkDoorStride(o,dx,dz){
 const v=hypot(dx,dz);
 if(o.swim||v<.0002||abs(o.y)>.48||o.x< -151||o.x> -84||o.z< -100||o.z>196.12){
    o.doorPass=null;return cross(o,dx,dz)
 }
 for(const d of parkEstate.spinners){
    const x=o.x-d.x,z=o.z-d.z;
    if(abs(x)>2.4||abs(z)>3||d.o.dead||d.o.falling||d.o.b?.kind!=='campusCourt')continue;
    const sx=sin(d.A),cx=cos(d.A),a=x*sx+z*cx,b=x*cx-z*sx;
    const f=dx*sx+dz*cx,s=dx*cx-dz*sx;
    if(abs(a)>1.69||abs(f)<v*.69)continue;
    let q=o.doorPass;
    if(q?.d!==d||q.f*f<=0){
       if(a*f>=0)continue;
       const aim=b-a*s/f;
       if(abs(aim)>1.84||abs(b)>2.668)continue;
       const sign=abs(aim)>.142?Math.sign(aim):b<0?-1:1;
       o.doorPass=q={d,f,target:sign*.744}
    }
    if(a*f>0&&abs(a)>.53)continue;
    const side=clamp((q.target-b)*abs(f)/max(.211,abs(a)-.493),-.78*v,.78*v);
    const along=Math.sign(f)*sqrt(max(0,v*v-side*side));
    return cross(o,along*sx+side*cx,along*cx-side*sx)
 }
 o.doorPass=null;return cross(o,dx,dz)
}
function inBreak(o){
 return !vehicle&&!o.swim&&!o.fly&&o.y<-.73&&o.z<coast&&!overWater(o.x,o.z)&&o.y<(tunnelLevel(o.x,o.z)??0)-.73
}
function jump(){
 if(vehicle||paused)return;
 if(player.stool)standUp(true);
 if(player.swim&&player.y<currentAt(player.x,player.z).h-1.19){player.vy=3.83;player.depth=null;lastJump=-1;return}
 if((!guard||!playing(guard))&&now-lastJump<.335){player.fly=!player.fly;player.vy=0;flightNotice();lastJump=-2;sfx('click');return}
 lastJump=now;if(player.fly)return;
 if(player.ground||player.swim||grace>0){
   sfx('jump');player.vy=player.swim?(currentAt(player.x,player.z).h<-.28?9.28:6.86):7.85;
   player.y+=.07;player.ground=false;grace=0;
 }
}
// While climbing, do not step under a ledge if the current column reaches open air.
function kickSafeStep(o,dx,dz){
 const x=o.x,z=o.z;
 parkDoorStride(o,dx,dz);
 if((x===o.x&&z===o.z)||o.y>=-.12||!isDown('Space')||!inBreak(o)||tunnelLevel(x,z)!=null)return;
 const open=(u,v)=>{
    for(let y=-.058;y>o.y;y-=.77)if(obAt(u,y,v,.268,1.82,.56))return false;
    return true
 };
 if(open(o.x,o.z)||!open(x,z))return;
 if(open(o.x,z))o.z=z;
 else if(!obAt(x,o.y,o.z)&&open(x,o.z))o.x=x;
 else{o.x=x;o.z=z}
}
function controlHero(t){
 const o=player;
 o.strike=max(0,o.strike-t);o.wave=max(0,o.wave-t);punchTime=max(0,punchTime-t);waveTime=max(0,waveTime-t);stun=max(0,stun-t);
 if(vehicle)return;
 Interior.prime(o,0);
 const x=inputX(),z=inputY(),k=1/max(1,hypot(x,z)),m=isDown('ShiftLeft','ShiftRight','turbo');
 if(o.stool&&resting(x,z))return;
 const w=currentAt(o.x,o.z),flow=w.h;
 const wasSwimming=o.swim;
 o.swim=(w.bank?w.depth>.66:overWater(o.x,o.z)||flow>.96)&&o.y<flow-.31&&!o.fly;
 if(w.bank&&o.swim&&!wasSwimming){
   ring(V(o.x,flow+.034,o.z),1.62,0xc5f6fc,.46);
   sfx('splash',.45)
 }
 let speed=o.fly?m?26:12:o.swim?5.7:m?10.68:5.68;
 if(stun>0)speed*=.53;if(guard)speed*=1+guard.haste+(guard.espresso>0&&!o.fly&&!o.swim?.28:0);
 const dx=(z*sin(o.a)+x*cos(o.a))*speed*k,dz=(-z*cos(o.a)+x*sin(o.a))*speed*k;
 o.speed=damp(o.speed,hypot(dx,dz),11,t);
 const wind=!o.fly&&flow>o.y+.17?clamp((w.bank?min(w.depth,flow-o.y):flow)*.34,0,.79):0;
 o.vx=damp(o.vx,dx+w.vx*wind,o.ground?15:6.9,t);o.vz=damp(o.vz,dz+w.vz*wind,o.ground?15:6.9,t);
 if(o.fly){
   o.vy=damp(o.vy,((isDown('Space')?1:0)-(isDown('KeyC','ControlLeft')?1:0))*speed,12,t);
   o.x=clamp(o.x+o.vx*t,worldLeft,east);o.z=clamp(o.z+o.vz*t,north-35,south);
   const minY=abs(o.x)<41.8&&o.z<DZ-59?pool+.69:max(groundAt(o.x,o.z)+.04,Peak.floorY+.12);
   // Sweep the feet from the previous height. This also catches a thin deck
   // during a fast descent. Only still-standing parts participate in region().
   const from=o.y,contact=o.vy<=0?max(minY,floorAt(o.x,from,o.z)):minY;
   let to=clamp(from+o.vy*t,contact,515);
   if(o.vy>0){
     region(o.x,o.z,.45,part=>{
       if(!part.solid||part.type!=='floor')return;
       const face=part.y-part.h*.5-1.74;
       if(face<from-.015||face>=to)return;
       const [u,v]=part.ow?planGap(part,o.x,o.z):[max(0,abs(o.x-part.x)-part.w*.5),max(0,abs(o.z-part.z)-part.d*.5)];
       if(u*u+v*v<.0784){to=max(from,face);o.vy=0}
     })
   }
   o.y=to;o.ground=o.vy<=0&&to<=contact+.001;
   if(o.ground){o.vy=0;grace=.11}
   return;
 }
 if(abs(o.x)<42.85&&o.z<DZ-58.53&&o.y<19.45)o.z=DZ-58.45;
 kickSafeStep(o,o.vx*t,o.vz*t);
 for(let c of cars){
  if(c.dead||abs(c.y-o.y)>1.32)continue;
  const dx=o.x-c.x,dz=o.z-c.z,co=cos(c.a),si=sin(c.a);
  let a=dx*co+dz*si,b=dz*co-dx*si;
  const side=c.def.w*.5+.287,front=c.def.d*.5+.277;
   if(abs(a)<side&&abs(b)<front){
    if(abs(c.sp)>4.6&&stun<=0){o.vy=4.1;o.vx+=si*c.sp*.73;o.vz-=co*c.sp*.73;stun=.624;shaking=.122;sfx('bonk');c.sp*=.36}
    if(side-abs(a)<front-abs(b))a=(a>0?1:-1)*(side+.009);else b=(b>0?1:-1)*(front+.009);
    const xx=c.x+a*co-b*si,zz=c.z+b*co+a*si;
    if(!obAt(xx,o.y,zz)){o.x=xx;o.z=zz}
  }
 }
 let ground=floorAt(o.x,o.y,o.z);
// Land on either foot when a held jump comes down at the lip of a dug road.
// The previous centre-only floor sample could wedge both shoulders below it.
 if(ground<-.73&&o.y>-.52&&o.y<.53&&o.vy<=0&&isDown('Space')&&o.x>=west&&o.z<coast&&!o.swim&&!overWater(o.x,o.z)&&tunnelLevel(o.x,o.z)==null){
   const r=.242,x=o.x,z=o.z;
   const lip=(u,v)=>groundAt(u,v,.036)>=-.023;
   if((lip(x-r,z-r)||lip(x+r,z-r)||lip(x-r,z+r)||lip(x+r,z+r))&&!obAt(x,.024,z,.319,1.72))ground=0;
 }
 const swimming=overWater(o.x,o.z)&&ground<flow-.66,atSurface=flow-.79+sin(sim*4)*.07;
 // Holding climb at a low river bank clears the lip without requiring a second jump.
 if(swimming&&flow<-.25&&o.y>=atSurface-.16&&o.y<flow-.15&&isDown('Space')&&abs(x)+abs(z)>.13&&o.vy<2){
   const d=.89/max(.01,hypot(dx,dz)),X=o.x+dx*d,Z=o.z+dz*d;
   const rim=groundAt(X,Z,flow+1.32);
   if(!overWater(X,Z)&&rim>flow&&rim<flow+1.22&&!obAt(X,rim+.019,Z,.268,1.73,.08)){
      o.vy=9.31;o.depth=null;o.ground=false
   }
 }
 if(swimming&&o.y<flow-.29&&(o.vy<=3.98||o.y<atSurface-.23)){
   // Keep both feet over the stepped riverbed while descending. The centre
   // can be one voxel deeper than a corner, which would jam the next ascent.
   if(o.z<coast&&o.y<-.22&&ground<-.82){
     const k=.319*.75,limit=min(o.y+.43,flow-.87);
     for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){
       const u=o.x+i*k,v=o.z+j*k,h=Peak.ground(u,v,limit);
       if(h>ground&&(isRiver(u,v)||w.bank&&overWater(u,v)))ground=h
     }
   }
   const up=isDown('Space'),down=isDown('KeyC','ControlLeft');
   if(down||up||o.depth!=null){
     if(o.depth==null)o.depth=clamp(o.y,ground+.03,atSurface);
     o.depth=clamp(o.depth+((up?1:0)-(down?1:0))*(m?7.4:4.33)*t,ground+.05,atSurface);
     if(up&&o.depth>atSurface-.14)o.depth=null
   }
   const y=o.depth??atSurface;
   o.vy=damp(o.vy,clamp((y-o.y)*13,-6.6,6.6),18,t);
   if(o.depth==null&&o.y>=atSurface-.11)ground=max(ground,atSurface)
 }else{
   o.depth=null;
   if((flow>.02||swimming)&&flow>ground+.59)ground=max(ground,atSurface);
   o.vy=max(-37,o.vy-21*t)
 }
 // Craters can be deeper than the jump height. Kick upwards while jump is held,
 // using the normal head and foot contacts so intact ceilings are respected.
 if(isDown('Space')&&!swimming&&!o.swim&&(inBreak(o)||o.kickOut&&o.y<.08)){
   if(!o.kickOut){o.kickOut=true;o.kickPulse=0;if(o.vy<3.8)sfx('jump',.69)}
   o.vy=max(o.vy,damp(o.vy,9.76,15,t));o.kickPulse-=t;
   if(o.kickPulse<=0&&o.vy>.95){
     o.kickPulse=.206;
     for(let i=-1;i<=1;i+=2)smoke(o.x+i*.21,o.y+.17,o.z,i*.41,.47,.29,.52,.41,0xe1c391,.28)
   }
 }else o.kickOut=false;
 if(o.vy>0&&obAt(o.x,o.y+o.vy*t,o.z,.268,1.82,.56)){o.vy=0}
 o.y+=o.vy*t;
 if(o.y<=ground){
   if(o.vy<-10)shaking=max(shaking,min(.17,-o.vy*.006));
   o.vy=0;o.ground=true;grace=.11;o.y=ground;
 }else{o.ground=false;grace=max(0,grace-t)}
 if(o.ground||o.swim)o.step+=t*max(.5,o.speed*1.63);
 footstep-=t;
 if(o.ground&&o.speed>2.2&&footstep<0){sfx(o.swim?'splash':'step',.31);footstep=2.36/o.speed}
}
function closestActors(){
 const who=vehicle||player;neighbor=null;nearCar=null;
 let md=Infinity,np=6.75;
 const rideRank=c=>{
    if(c.dead||abs(c.y-who.y)>3.35||c===vehicle)return;
    const d=blip(who,c);if(d>(c.rig?7.52:6.66))return;
    const front=((c.x-who.x)*sin(who.a)-(c.z-who.z)*cos(who.a))/max(.4,d);
    const rank=d-(c.wyrm?7.62:0)-front*3.62-(sim-c.lastOut<1.44&&d<3.34?4.36:0)-(c===guard?.newRide&&guard?.rideHold>0?2.94:0)-(c.rig?.92:0);
    if(rank<md){md=rank;nearCar=c}
 };
 for(const c of cars)rideRank(c);
 if(!vehicle&&guard)for(const c of parkedRigs)rideRank(c);
 for(const n of crowd){
  if(n.seated||abs(n.y-who.y)>3.17)continue;
  const d=blip(who,n),front=((n.x-who.x)*sin(who.a)-(n.z-who.z)*cos(who.a))/max(.5,d);
  const rank=d-(vehicle?0:front*4.15)+(front<.16?3:0);if(d<=6.36&&rank<np){neighbor=n;np=rank}
 }
}
function eject(c,n,side){
 n.seated=false;const gap=c.def.w*.5+.81,zpad=c.def.d*.5+.75;
 const co=cos(c.a),si=sin(c.a);let best=-1e4;
 for(const [l,d] of [[side*gap,0],[-side*gap,0],[0,-zpad],[0,zpad],[gap,-zpad],[-gap,-zpad],[0,0]]){
   const x=c.x+co*l+si*d,z=c.z+si*l-co*d,y=terrainDeck(x,z,c.y+1.3);
   if(x<worldLeft+.34||x>east-.34||z<north+.34||z>south-.34||obAt(x,max(c.y,y),z,.44,1.84))continue;
   let score=-abs(y-c.y)+(l||d?3:-2);
   if(score>best){n.x=x;n.z=z;best=score}if(score>2.7)break
 }
 if(best===-1e4){n.x=c.x;n.z=c.z;n.y=c.y+c.def.h;return}
 n.y=max(c.y+.132,floorAt(n.x,c.y,n.z));
 n.a=c.a;n.vx=0;n.vz=0;n.vy=1.45;
}
function board(target=null){
 standUp(true);
 if(vehicle?.rig)return returnRig();

 if(vehicle){
   const c=vehicle;vehicle=null;c.lastOut=sim;c.door=1.38;c.sp*=.41;c.bot=false;
   eject(c,player,-1);
   if(c.passenger){const n=c.passenger;eject(c,n,1);n.wave=2;say(n,c.trip>12?'谢啦，回头见！':'就在这儿下吧。');n.wait=2.3;n.look=2.23;c.passenger=null;
    if(c.trip>12){award(1600,'顺风车送达');stats.rides++}}
   player.p=-.074;driveCam=0;restorePerspective(null);player.fly=false;sfx('door');toast(touchUI?'已下车 · 点上车继续驾驶':'已下车 · F 可再次上车');
   return;
 }
 closestActors();
 const c=target||nearCar;
 if(!c){if(neighbor)greet();else toast(touchUI?'靠近车辆后点上车':'靠近车辆后按 F 接管驾驶');return}
 if(c.dead||blip(c,player)>(c.rig?7.6:6.71))return;
 if(c.rig)return takeParked(c);
 let taken=false;
 if(c.driver){
   const n=c.driver;eject(c,n,-1);n.panic=1.12;n.look=.7;n.wait=.25;n.down=.41;n.angry=4.6;n.vx=-cos(c.a)*3.18;n.vz=-sin(c.a)*3.18;
   c.driver=null;stats.jacked++;taken=true;say(n,'喂！我的车！',1.91);
 }
 if(c.style!==15&&buddy&&!buddy.seated&&blip(c,buddy)<8){c.passenger=buddy;buddy.seated=true;buddy.follow=false;buddy=null}
 c.trip=0;c.bot=false;if(c.response){c.response.f.truck=null;c.response=null;c.siren=false}c.lastTaken=sim;c.steer=c.slip=0;c.door=1.5;vehicle=c;driveCam=c.a;lookFree=0;c.light=.46;
 player.a=c.a;player.p=-.214;player.fly=false;player.swim=false;restorePerspective(c);stun=0;
 stats.entered++;award(taken?840:250,taken?'夺车成功':'接管驾驶');sfx('door');if(c.style!==15)sfx('engine');
 toast(carNames[c.style]+(c.style===15?' · 向前加速':touchUI?' · 点右上角按钮切换视角':' · 按 X 切换车内和车外视角'),3);
}
function greet(){
 closestActors();
 if(vehicle){
  const c=vehicle;if(c.rig){openFleet();return}
  if(c.style!==15&&neighbor&&!neighbor.rescuedDown&&!c.passenger&&abs(c.sp)<5.5){
    const n=neighbor;n.seated=true;n.follow=false;n.angry=n.panic=0;c.passenger=n;c.trip=0;c.door=1;
    if(buddy===n)buddy=null;
    toast(n.name+' 上车了，行驶 12 米后下车送达');sfx('door');return;
  }
  if(now-lastHorn>.56){sfx('horn');lastHorn=now;c.light=.64;for(let p of crowd)if(!p.seated&&blip(p,c)<9)p.panic=1.95}
  if(c.passenger)toast(c.passenger.name+' · '+(c.trip>=12?'按 E 下车送达':'再行驶 '+ceil(12-c.trip)+' 米'));
  return;
 }
 player.wave=waveTime=1.3;sfx('click');
 if(buddy){buddy.wave=1.84;buddy.wait=1.45;buddy.follow=false;toast(buddy.name+' 和你挥手道别');buddy=null;return}
 if(!neighbor){toast(guard?'靠近行人后按 E 打招呼':'靠近行人后按 G 打招呼');return}
 let n=neighbor;n.angry=n.panic=0;n.wave=n.look=1.6;n.wait=.39;n.follow=true;buddy=n;say(n,pick(['走吧，我跟着你！','带我兜一圈？','去大坝那边看看吧。']));stats.greet++;
 toast(n.name+' 会跟着你，上车可以载他一程');award(320,'结伴同行');
}
function lightSwing(){
 const o=camera.position,v=camera.getWorldDirection(V()),d=modeCam?o.distanceTo(V(player.x,player.y+1.727,player.z)):0;
 const r=scanRay(o,v,2.69+d),front=hitRay(o,v,r.d,.23)[0],c=r.o;
 let p=front?front.p:r.p;
 if(front){wound(front.n,8,'bamboo',false,p);front.n.kx=sin(player.a)*1.4;front.n.kz=-cos(player.a)*1.4}
 else if(c){
    if(c.type==='citizen'){
       if(!c.rescuedDown){
          c.vital=max(1,(c.vital||64)-3);StreetDamage.knock(c,v);
          say(c,pick(['道具组的？','好了，算你赢。','我还没打卡！']),1.72);
          floatLabel({x:c.x,y:c.y+1.28,z:c.z},'−3','#ffe3aa')
       }
    }else if(c.type==='car')StreetDamage.strike(c,p,4);
    else if(c.terrain)cutStone(r.p,.31,2.1,true);
    else if(c.draw?.length){
       smallHit(c,p,.317);dustOnHit(p,c,1,guard.gear);
       award(9,'小块拆除')
    }
 }else return;
 for(let i=0;i<5;i++)spark(p,rr(1.45,3.61),i%2?0xe8ffe1:0x80ffcb);
 hitTick=now+.078;sfx('bonk',.27)
}
function bop(target=null){
 if(guard&&tool!==3){pulseGuard();return}

 if(vehicle){greet();return}
 if(punchTime>.037)return;
 punchSide*=-1;player.strike=punchTime=.333;kick=.117;sfx('swing');
  if(guard?.blade&&guard.slot===4)return lightSwing();
 if(guard){
   const o=camera.position,v=camera.getWorldDirection(V()),d=modeCam?o.distanceTo(V(player.x,player.y+1.727,player.z)):0;
   const r=scanRay(o,v,3.82+d,false),h=hitRay(o,v,r.d,.42)[0];
   if(h){wound(h.n,21+guard.level*3,'fist',false,h.p);h.n.kx=sin(player.a)*8;h.n.kz=-cos(player.a)*8;sfx('bonk');ring(h.p,1.4,0xffc368,.22);return}
 }
 let n=target;
 if(!n){
  let dist=5.92;
  for(let p of crowd){
   if(p.seated||abs(p.y-player.y)>2.2)continue;
   const d=blip(p,player);
   if(d<dist&&((p.x-player.x)*sin(player.a)-(p.z-player.z)*cos(player.a)>d*.1||d<1.67)){n=p;dist=d}
  }
 }
 if(n&&!n.seated&&blip(n,player)<5.96){
  if(blip(n,player)>3.19){
    let dx=n.x-player.x,dz=n.z-player.z,k=1-2.61/max(.01,hypot(dx,dz));
    if(!obAt(player.x+dx*k,player.y,player.z+dz*k)&&!obAt(player.x+dx*k*.5,player.y,player.z+dz*k*.5)){cross(player,dx*k,dz*k);player.a=atan2(dx,-dz);player.p=-.109}
  }
  if(blip(n,player)>3.83){toast('靠近一点再出拳');return}
  let a=atan2(n.x-player.x,n.z-player.z);
  if(n===buddy){buddy=null;until=0}
  n.follow=false;n.panic=0;n.angry=5.4;say(n,pick(['嘿！','看招！','我可要还手了！']),1.21);n.down=.985;n.vx=sin(a)*6.61;n.vz=cos(a)*6.61;n.vy=3.57;
  n.wait=0;n.look=0;n.wave=0;stats.punch++;
  sfx('bonk');shaking=.074;ring(V(n.x,n.y+1.29,n.z),1.4,0xffe8ae,.28);award(140,'近身击退');return
 }
 if(n&&blip(n,player)>=5.96){toast('再靠近一些');return}
 const ray=scanRay(camera.position,camera.getWorldDirection(V()),3.68+(modeCam?camera.position.distanceTo(V(player.x,player.y+1.727,player.z)):0));
 if(ray.o?.draw){let num=strain(ray.p,1.04,4.73,true);if(num){sfx('bonk');award(55,'徒手拆除')}}
 else if(ray.o?.type==='car'){ray.o.vx+=sin(player.a)*4;ray.o.vz-=cos(player.a)*4;sfx('bonk')}
}
function hitActors(pos,r,f,directHit=null){
 for(let o of crowd){
  if(!StreetDamage.canFall(o))continue;
  let x=o.x-pos.x,z=o.z-pos.z,d=hypot(x,z,o.y+1.1-pos.y);
  if(d>r*2.8)continue;
  o.heading=atan2(x,z);o.panic=rr(2.3,4.5);o.wave=o.look=o.wait=0;
  if(d<r)StreetDamage.knock(o,{x,z},true);
 }
 for(let c of cars){
   if(c.dead)continue;
   let x=c.x-pos.x,z=c.z-pos.z,d=hypot(x,z,c.y+.89-pos.y);
   if(d>r*1.5)continue;
   let s=f*1.23*(1-d/(1.7*r));
   if(c===vehicle||c.response||race?.car===c||RideEvents.busy(c))continue;
   if(directHit===c)continue;
   if(s>3.1){
     c.vx=x/max(d,1)*s;c.vz=z/max(d,1)*s;c.vy=s*.64;c.spin=rr(-2,2);c.bot=false
   }
   StreetDamage.splash(c,pos,s*2.83,directHit);
 }
}
function wreck(c){
 if(c.dead)return;
 if(c===vehicle){returnRig(true);return}
 c.dead=true;c.bot=false;
 for(let n of [c.driver,c.passenger])if(n){eject(c,n,1);n.panic=4.2;n.down=1.01}
 c.driver=c.passenger=null;
 if(c.style!==15&&guard&&!carWater(c))kindle(V(c.x,c.y+.67,c.z),true);
 if(typeof GarageWear!=='undefined')GarageWear.wreck(c);
 for(let i=0;i<(typeof GarageWear!=='undefined'?(c.style>=15?7:15):c.style>=15?22:48);i++)chip(c.x+rr(-1,1),c.y+.93,c.z+rr(-2,2),rr(-4,4),rr(2,8),rr(-4,4),rr(.16,c.style>=15?.39:.84),i%2?c.color:0x2b3843,5,i%2,1.48,.48);
 for(let j=0;j<(c.style===15?2:10);j++)smoke(c.x,c.y+1,c.z,rr(-1,1),rr(1,3),rr(-1,1),2.44,2.6,0x5f5d55);
 award(320,'车体解体');
}

