// ─── motion.js ───
const pressed=new Set(),pad={x:0,y:0},isDown=(...keys)=>keys.some(k=>pressed.has(k));
const inputX=()=>padActive?Controller.drive.x:clamp((isDown('KeyD')||vehicle&&isDown('ArrowRight')?1:0)-(isDown('KeyA')||vehicle&&isDown('ArrowLeft')?1:0)+pad.x,-1,1);
const inputY=()=>padActive?Controller.drive.y:touchUI&&isDown('reverse','gas')?(isDown('reverse')?-1:1):clamp((isDown('KeyW','gas')||vehicle&&isDown('ArrowUp')?1:0)-(isDown('KeyS','reverse')||vehicle&&isDown('ArrowDown')?1:0)-pad.y,-1,1);
const fullThrottle=gas=>gas>=.95||gas>0&&isDown('turbo');
const carNames=['旅行轿车','海湾出租车','赤焰跑车','港口皮卡'];
let jumps=0,lastJump=-10,grace=0,vanish=0,rush=0,notice='',until=0,stun=0,lastHorn=-10;
const initialAppearance={skin:0xe9a169,palette:0xffae22,pants:0x263a51,hair:0x202530,variant:3};
function initPlayer(){
 if(typeof SkateStreet!=='undefined')SkateStreet.reset();
 player={...courtStart,y:.012,step:0,swim:false,speed:0,vy:0,vx:0,vz:0,ground:true,fly:false,walking:true,
 ...initialAppearance,down:0,tilt:0,strike:0,id:42,wave:0,panic:0};
 grace=0;vehicle=null;hudPause=false;restorePerspective(null);lastJump=lastHorn=-10;stun=0;rush=0;jumps=0;lookFree=0;
}
const terrainSolid={type:'rock',terrain:true,solid:true,color:0x8a7865};
// Use one footprint for the hedge sides and top, including beds whose
// foliage is non-solid for vehicles. Never drop a .319 m shoulder through
// the .29 m foot probe when stepping off an edge.
function hedgeBed(o){return o.type==='hedge'||o.type==='shrub'&&o.h>=.48}
function hedgeTop(o,x,z,r){
 const [u,v]=o.ow?planGap(o,x,z):[max(0,abs(x-o.x)-o.w*.5),max(0,abs(z-o.z)-o.d*.5)];
 if(u*u+v*v>=r*r)return -Infinity;
 return o.y+(o.roadHeight||o.h)*.5+(o.roadGrade?o.roadGrade*clamp((x-o.x)*o.oc-(z-o.z)*o.os,-o.ow*.5,o.ow*.5):0)
}
function obAt(x,y,z,r=.32,h=1.72,step=.39,chassis=null,query=region){
 if(typeof WorkshopFront!=='undefined'){
   const bay=WorkshopFront.hit(x,y,z,r,h,step);if(bay)return bay
 }
 let found=null,terrain=null;
 if(typeof HospitalNet!=='undefined'&&HospitalNet.blocked(x,y,z,r,h,step))return terrainSolid;
 const roadHit=CDRoads.blocked(x,y,z,r,h,step,chassis?2:true);
 if(roadHit)return roadHit.cityProp||roadHit.roadFace||roadHit.parcel?roadHit:terrainSolid;
 if(typeof CDPlaces!=='undefined'){
   const place=CDPlaces.blocked(x,y,z,r,h,step,!!chassis);
   if(place)return place.parcel?place:terrainSolid
 }
 if(x+r>=east||z+r>=coast&&x>=196){
   const level=Longquan.ground(x,z);
   if(level!==null&&y+max(.37,step)<level)terrain=terrainSolid
 }
 if((x<west+r+.1||y<-.07||ParkRelief.near(x,z)&&ParkRelief.get(x,z))&&!CDRoads.inTube(x,y,z)){
   // Check corners too, so we cannot walk through a terraced hillside or an uncut tunnel roof.
   const blocked=(a,b)=>{
     if(Peak.occupied(a,y+step,b)||Peak.occupied(a,y+h-.052,b)||h>1.41&&Peak.occupied(a,y+h*.55,b))return true;
     if(a>=west&&y+step<0&&y+h> -1.1&&!D4Access.inside(a,b)){
       const q=paving.get(gkey(a,b));if(!q?.dead&&!ParkRelief.get(a,b)&&!Arcades.inside(a,b)&&a<east&&b>=north&&b<coast&&!isRiver(a,b)&&!portalSlot(a,b))return true
     }
     return false
   };
   let k=r*.75;
   if(blocked(x,z)||blocked(x-k,z-k)||blocked(x+k,z-k)||blocked(x-k,z+k)||blocked(x+k,z+k))terrain=terrainSolid
 }
 query(x,z,r+.2,o=>{
  if(found||o.type==='pave')return;
  if(!chassis&&hedgeBed(o)){
    const top=hedgeTop(o,x,z,r);
    if(top>y+min(.07,step)&&top-(o.roadHeight||o.h)<y+h-.04)found=o;
    return
  }
  if(!o.solid&&!o.roadLow&&!o.lowSolid)return;
  if(o.playRamp){
    const top=ParkSlides.deck(o,x,z,r);
    if(top>y+(o.playSide?min(step,.11):step)&&top-(o.playSide ? .437:.117)<y+h-.04)found=o;
    return
  }
  if(chassis&&o.stepBase&&Kerbs.allowed(chassis,o))return;
  if(o.multi&&o.type!=='floor'&&o.type!=='trim'||o.member||o.faceted||o.oriented){
    if(Members.touches(o,x,y,z,r,h,step))found=o;
    return
  }
  if(o.roadBounds){if(Streetscape.touches(o,x,y,z,r,h,step))found=o;return}
  const rise=o.roadGrade?o.roadGrade*clamp((x-o.x)*o.oc-(z-o.z)*o.os,-o.ow*.5,o.ow*.5):0;
  const high=o.y+rise,half=(o.roadHeight||o.h)*.5;
  const clearance=o.roadLow||o.lowSolid?min(.13,step):step;
  if(o.deck&&y>=o.top+rise-1.25||high+half<y+clearance||high-half>y+h-.04)return;
  if(o.ow){
    const [u,v]=planGap(o,x,z);
    if(u*u+v*v<r*r)found=o;
    return
  }
  const dx=max(0,abs(x-o.x)-o.w*.5),dz=max(0,abs(z-o.z)-o.d*.5);
  if(dx*dx+dz*dz<r*r)found=o;
 },y);
 return found||terrain;
}
function floorAt(x,y,z,r=.29){
 const road=CDRoads.support(x,z,y,.61);
 let top=road??(groundAt(x,z,y+.66)+(RubbleNet.active?0:min(.57,pileMap[pileAt(x,z)]*.38)));
 top=max(top,CDRoads.lotFloor(x,y,z,r));
 if(typeof HospitalNet!=='undefined')top=max(top,HospitalNet.floor(x,y,z,r));
 if(typeof CDPlaces!=='undefined')top=max(top,CDPlaces.floor(x,y,z,r));
 region(x,z,r+.11,o=>{
  if(hedgeBed(o)){
    const deck=hedgeTop(o,x,z,max(.322,r));
    if(deck>top&&deck<=y+.073)top=deck;
    return
  }
  if(o.type==='pave'||!o.solid||o.noDeck)return;
  if(o.playRamp){
    const deck=ParkSlides.deck(o,x,z,r);
    if(deck<=y+.472)top=max(top,deck);
    return
  }
  if(o.deck)return;
  if(o.faceted){top=Members.deck(o,x,y,z,r,top);if(o.draw[0].B.prism)return}
  let a=o.y+o.h*.5;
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
 });
 if(RubbleNet.any)top=RubbleNet.surface(x,z,y,top);
 if(road!==null)return top;
 const b=bridgeTop(x,z,y+.61);return b>0&&b<y+.61?max(top,b):top;
}
function cross(o,dx,dz,r=.319,h=1.7){
 let z=clamp(o.z+dz,CDTerrain.top+.11,CDTerrain.bottom),x=clamp(o.x+dx,CDTerrain.left+1,CDTerrain.right-1);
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
 const shop=o===player&&typeof ClothesMarket!=='undefined'&&ClothesMarket.near(o.x,o.z,r+abs(dx)+abs(dz));
 const chess=o===player&&typeof Xiangqi!=='undefined';
 if(!obAt(x,o.y,o.z,r,h)&&!(shop&&ClothesMarket.blocked(x,o.y,o.z,r,h))&&!(chess&&Xiangqi.blocked(x,o.y,o.z,r,h)))o.x=x;
 if(!obAt(o.x,o.y,z,r,h)&&!(shop&&ClothesMarket.blocked(o.x,o.y,z,r,h))&&!(chess&&Xiangqi.blocked(o.x,o.y,z,r,h)))o.z=z;
}
// Approach to the revolving doors in the three low-rise campus buildings.
// Steer a straight approach into the nearer gap. Keep the collision checks
// and input speed intact, ending the assist as soon as the hub is cleared.
function parkDoorStride(o,dx,dz){
 const v=hypot(dx,dz);
 if(o.swim||v<.0002||abs(o.y)>.48||(o.x< -151||o.x> -84||o.z< -100||o.z>196.12)&&!D4Access.inside(o.x,o.z)){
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
 return !vehicle&&!o.swim&&!o.fly&&o.y<-.73&&!CDTerrain.plain(o.x,o.z)&&!CDRoads.inTube(o.x,o.y,o.z)&&!Arcades.inside(o.x,o.z)&&!D4Access.inside(o.x,o.z)&&o.z<coast&&!overWater(o.x,o.z)&&o.y<(tunnelLevel(o.x,o.z)??0)-.73
}
// Personal flight uses the same intact walls, doorways and holes as
// walking. At 78 m/s the body can cross an entire room in one frame.
// Keep each trial shorter than a shoulder radius and slide along faces.
function flyAcross(o,x,z){
 const dx=x-o.x,dz=z-o.z;
 const n=ceil(hypot(dx,dz)/.28);
 if(!n)return;
 const u=dx/n,v=dz/n;
 const free=(a,b)=>!obAt(a,o.y,b,.305,1.78,.045);
 for(let i=0;i<n;i++){
   const a=o.x+u,b=o.z+v;
   if(free(a,b)){o.x=a;o.z=b;continue}
   if(u&&free(a,o.z))o.x=a;
   else if(v&&free(o.x,b))o.z=b;
   else break
 }
}
// Probe the entire head sweep, not just the last position. Ground contact
// handles the other direction. Respect the underside of elevated walkways.
function flyCeiling(o,from,to){
 if(to<=from)return to;
 const feet=from,blocked=y=>obAt(o.x,feet,o.z,.305,1.78+y-feet,.045);
 if(!blocked(to))return to;
 // Do not imprison an avatar restored just inside a repaired trim piece.
 if(blocked(from)&&!obAt(o.x,to,o.z,.305,1.78,.045))return to;
 for(let i=0;i<8;i++){
   const mid=(from+to)*.5;
   if(blocked(mid))to=mid;
   else from=mid
 }
 o.vy=0;o.waterLift=null;
 return from
}
function canFreeFly(){
 return !Online.active&&!Online.arena&&(!guard||!playing(guard))
}
// A low edge can put both feet on land between the two presses. Keep
// that brief gesture across the transition, but never through a warp.
function waterDoubleTap(o){
 const hit=o.swimTap;
 return hit&&now>=hit.at&&now-hit.at<.335&&(o.x-hit.x)**2+(o.z-hit.z)**2<11
}
function leaveWaterByAir(o){
 const level=o.swimTap?.level??currentAt(o.x,o.z).h;
 o.swim=false;o.fly=true;o.ground=false;o.depth=null;o.bankKick=null;o.bankPress=0;
 o.swimTap=null;o.swimExit=0;o.swimDip=o.swimPose=o.swimDrive=0;
 // Finish clearing a normal quay even when the second tap was brief.
 o.waterLift=Math.max(o.y+.61,level+1.72);
 o.vy=7.85;grace=0;lastJump=-10;flightNotice()
}
function jump(){
 if(player?.skate)return;
 if(vehicle||paused)return;
 if(Takeover.active())Takeover.cancel(true);
 if(player.stool)standUp(true);
 if(!player.fly&&waterDoubleTap(player)&&canFreeFly()){leaveWaterByAir(player);return}
 if(player.swim){
   lastJump=-10;
   player.swimTap=canFreeFly()?{at:now,x:player.x,z:player.z,level:currentAt(player.x,player.z).h}:null;
   player.bankPress=.37;
   if(player.depth!=null)player.depth=min(currentAt(player.x,player.z).h-.79,player.y+.21);
   return
 }
 if(canFreeFly()&&now-lastJump<.335){player.fly=!player.fly;player.waterLift=null;player.vy=0;flightNotice();lastJump=-2;sfx('click');return}
 lastJump=now;if(player.fly)return;
 if(player.ground||grace>0){
   sfx('jump');player.vy=7.85;
   player.y+=.07;player.ground=false;grace=0;
 }
}
// While climbing, do not step under a ledge if the current column reaches open air.
// A reconnect, a repaired bed or a streamed city tile may put the
// avatar inside an already solid volume. Resolve before applying input.
function releaseHedge(o){
 let top=o.y;
 region(o.x,o.z,.33,b=>{
   if(!hedgeBed(b))return;
   const h=hedgeTop(b,o.x,o.z,.319);
   if(h>top&&h-b.h<=o.y+.18)top=h
 });
 if(top<=o.y+.001)return;
 if(!obAt(o.x,top,o.z,.319,1.72,.06)){
   o.y=top;o.vy=max(0,o.vy);return
 }
 // Under a canopy with no headroom step out to the nearest open edge.
 for(let i=1;i<=8;i++)for(let j=0;j<12;j++){
   const x=o.x+.31*i*cos(j*PI/6),z=o.z+.31*i*sin(j*PI/6);
   const h=floorAt(x,o.y,z);
   if(abs(h-o.y)<.43&&!obAt(x,h,z,.322,1.72,.06)){o.x=x;o.z=z;o.y=h;return}
 }
}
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
// On land, Shift slows keyboard movement. In water it still boosts the stroke.
const footRun=(keys,stick,swimming=false)=>{
 if(padActive)return Controller.drive.sprint;
 if(stick.x||stick.y)return true;
 const shift=keys.has('ShiftLeft')||keys.has('ShiftRight');
 return swimming?shift:!shift
};
const footPace=running=>running?8.52:1.8;
// One cycle drives propulsion, breathing, arm recovery and the camera.
// The collision reference remains 79 cm below water at the surface.
const SwimMotion=(()=>{
 function stroke(o,flow,forward,side,fast,t){
   const effort=clamp(hypot(forward,side));
   const depth=clamp((flow-o.y-.94)/.64);
   const drive=o.swimDrive=damp(o.swimDrive||0,effort,effort?6:3.7,t);
   o.swimDip=depth;
   o.swimPose=damp(o.swimPose||0,1,10,t);
   o.swimPhase=((o.swimPhase||0)+TAU*t*(.23+drive*(fast?.8:.59)))%TAU;
   // Two pulls per cycle. At depth, the kick takes over and the glide
   // between strokes is longer. A backstroke or side sweep is slower.
   const pull=1+.17*cos(2*o.swimPhase-3.7)*(1-.53*depth);
   const pace=(fast?5.7:4.27)*(1-.19*depth)*(1-.29*max(0,-forward)-.12*abs(side));
   return pace*pull*(.8+.2*drive)
 }
 function buoyancy(o,ground,surface,t){
   const up=isDown('Space'),down=isDown('KeyC','ControlLeft');
   // Keep a *world height* when the controls are released. Do not keep
   // accumulating a dive request against a shallow bed or a low ceiling.
   const low=min(surface,ground+.055);
   if(up||down||o.depth!=null){
     const dy=up===down?0:up?4.7:-5.6;
     const target=clamp(o.depth??o.y,o.y-.71,o.y+.62);
     o.depth=clamp(target+dy*t,low,surface);
     if(up&&o.depth>=surface-.055||low>=surface-.02)o.depth=null
   }
   const target=o.depth??surface;
   o.vy=damp(o.vy,clamp((target-o.y)*15,-5.65,4.8),20,t);
   // Do not overshoot a held depth at low frame rates.
   if((o.depth!=null||o.vy>0)&&t>0&&abs(o.vy*t)>abs(target-o.y)&&o.vy*(target-o.y)>0)o.vy=(target-o.y)/t;
   return o.depth==null&&o.y>=surface-.11?max(ground,surface):ground
 }
 // A short kick toward an exposed bank. Test at feet and at standing
 // height so a railing or a house across the water is never a target.
 // The launch and landing are resolved by normal physics, including in
 // a street room. A tap without a direction favours the facing bank.
 function bank(o,w,dx,dz,t){
   const tap=o.bankPress>0;
   o.bankPress=max(0,(o.bankPress||0)-t);
   const walking=hypot(dx,dz)>.24;
   if(o.bankKick){
     const k=o.bankKick;
     if(o.fly||o.ground||o.y<k.water-1.34||o.y>k.water+3||(k.left-=t)<=0||
        (o.x-k.x)**2+(o.z-k.z)**2>9)o.bankKick=null;
     else if(!walking){o.vx=k.vx;o.vz=k.vz}
     return
   }
   if(!o.swim||!w.city||o.y<w.h-1.015||o.vy< -2.5||o.vy>3.9||
      isDown('KeyC','ControlLeft')||!walking&&!tap||o.depth!=null&&!isDown('Space')&&!tap)return;
   const rise=tap||isDown('Space'),distance=rise?1.95:1.43;
   const look=walking?atan2(dx,-dz):o.a;
   for(let j=0;j<(walking?1:12);j++){
     const a=look+(j%2?1:-1)*ceil(j*.5)*PI/6,u=sin(a),v=-cos(a);
     const X=o.x+distance*u,Z=o.z+distance*v;
     if(overWater(X,Z))continue;
     const floor=floorAt(X,w.h+1.77,Z,.299);
     if(floor<w.h-.04||floor>w.h+1.78||obAt(X,floor+.024,Z,.32,1.78,.07)||
        obAt(o.x,floor+.024,o.z,.303,1.78,.07))continue;
     o.depth=null;o.ground=false;o.bankPress=0;
     // Compensate for semi-implicit gravity (21 m/s²), even at 20 Hz.
     o.vy=sqrt(42*(floor-o.y+.325))+10.5*t+.1;
     o.bankKick={x:o.x,z:o.z,water:w.h,left:.58,vx:4.16*u,vz:4.16*v};
     if(!walking){o.vx=4.16*u;o.vz=4.16*v}
     return
   }
 }
 return {stroke,buoyancy,bank}
})();
// The shortest walk-up stairs rise almost a metre per metre of run.
// Keep the cheap road case. For a steeper or longer descent, check the
// same support layer between both contacts. An isolated drop, missing
// stair or sudden sideways displacement is not a ramp.
function followsDescent(o,x,z,ground){
 const dx=o.x-x,dz=o.z-z,d=hypot(dx,dz),fall=o.y-ground;
 if(fall<=min(.12,.002+.52*d))return true;
 if(o.skate||fall>min(.39,.002+d)||d>.75)return false;
 const n=max(2,ceil(d/.118)),limit=.002+d/n;
 let y=o.y;
 for(let i=1;i<=n;i++){
   const next=i===n?ground:floorAt(x+dx*i/n,o.y,z+dz*i/n);
   if(next>y+.002||next<y-limit)return false;
   y=next
 }
 return true
}
function controlHero(t){
 const o=player;
 o.strike=max(0,o.strike-t);o.wave=max(0,o.wave-t);punchTime=max(0,punchTime-t);waveTime=max(0,waveTime-t);stun=max(0,stun-t);
 // These modes can start and finish between renders and skip the gait
 // update. Release the walker before restoring the view on departure.
 if((o.stool||o.playSlide||o.fly)&&typeof BodyFacing!=='undefined')BodyFacing.pose(o);
 // A restored exploration state must not carry personal flight into the street.
 if(Online.active&&!Online.arena&&o.fly){o.fly=false;o.vy=min(o.vy,0);lastJump=-10}
 if(!Online.active)MotorNet.curb.tick(t);
 if(Takeover.tick(t)||vehicle){if(o.playSlide)ParkSlides.leave(o);return}
 if(o.playSlide&&ParkSlides.tick(o,t))return;
 if(typeof RiverSport!=='undefined'&&RiverSport.control(t))return;
 Interior.prime(o,0);
 const x=inputX(),z=inputY(),k=1/max(1,hypot(x,z));
 if(o.stool&&resting(x,z,t))return;
 const w=currentAt(o.x,o.z),flow=w.h;
 const wasSwimming=o.swim,inTube=CDRoads.inTube(o.x,o.y,o.z);
 o.swim=!inTube&&(w.bank?w.depth>.66:overWater(o.x,o.z)||flow>.96)&&o.y<flow-.31&&!o.fly;
 const m=o.fly?isDown('ShiftLeft','ShiftRight','turbo'):footRun(pressed,pad,o.swim);
 o.walking=!m;
 // On the bank the camera rises with the swimmer straightening up,
 // instead of snapping from horizontal to standing eye height.
 if(!o.fly)o.waterLift=null;
 if(o.swimTap&&(o.fly||!waterDoubleTap(o)||!canFreeFly()))o.swimTap=null;
 if(!o.swim)o.bankPress=0;
 if(o.swim||o.fly)o.swimExit=0;
 else if(wasSwimming)o.swimExit=o.swimPose??1;
 else if(o.swimExit)o.swimExit=o.swimExit>.001?damp(o.swimExit,0,9,t):0;
 if(!o.swim||!wasSwimming){
   o.swimPhase=o.swimDrive=o.swimPose=o.swimDip=0;
   if(!o.swim)o.depth=null
 }
 if(o.swim&&!wasSwimming){
   lastJump=-10;
   ring(V(o.x,flow+.034,o.z),1.62,0xc5f6fc,.46);
   sfx('splash',.45)
 }
 let speed=o.fly?m?26:12:o.swim?SwimMotion.stroke(o,flow,z*k,x*k,m,t):footPace(m);
 if(stun>0)speed*=.53;if(guard)speed*=1+guard.haste+(guard.espresso>0&&!o.fly&&!o.swim?.28:0);
 // Only the free-flying character cruises and descends at triple speed.
 // Keep ordinary takeoff, climbing and the match parachute unchanged.
 const soloFlight=o.fly&&!Online.active&&!Online.arena,cruise=soloFlight?speed*3:speed;
 const dx=(z*sin(o.a)+x*cos(o.a))*cruise*k,dz=(-z*cos(o.a)+x*sin(o.a))*cruise*k;
 o.speed=damp(o.speed,hypot(dx,dz),11,t);
 // River and sea elevations can be negative. Use the submerged length
 // there so the mapped current is still felt away from flooded streets.
 const wind=!o.fly&&flow>o.y+.17?clamp((w.bank?min(w.depth,flow-o.y):o.swim&&flow<=0?min(1.5,flow-o.y):flow)*.34,0,.79):0;
 const launched=o.partyLift>sim&&!o.ground&&!o.swim&&!o.fly;
 const drag=launched?.52:o.swim?(x||z?5.4:3.45):o.ground?15:6.9;
 if(o.skate)SkateStreet.drive(o,x,z,t);
 else{
   o.vx=damp(o.vx,dx+w.vx*wind,drag,t);o.vz=damp(o.vz,dz+w.vz*wind,drag,t);
 }
 if(o.fly){
   const descending=isDown('KeyC','ControlLeft');
   if(descending||!soloFlight||o.waterLift!=null&&o.y>=o.waterLift)o.waterLift=null;
   const vertical=(isDown('Space')||o.waterLift!=null?1:0)-(descending?1:0);
   o.vy=damp(o.vy,vertical*(vertical<0?cruise:speed),12,t);
   const X=clamp(o.x+o.vx*t,CDTerrain.left,CDTerrain.right),Z=clamp(o.z+o.vz*t,CDTerrain.top,CDTerrain.bottom);
   if(soloFlight)flyAcross(o,X,Z);
   else{o.x=X;o.z=Z}
   const minY=max(groundAt(o.x,o.z)+.04,Peak.floorY+.12);
   // Sweep the feet from the previous height. This also catches a thin deck
   // during a fast descent. Only still-standing parts participate in region().
   const from=o.y,contact=o.vy<=0?max(minY,floorAt(o.x,from,o.z,soloFlight?.305:.29)):minY;
   // Taking off from a taller roof or reloading above the new ceiling
   // must never snap the player down through the structure.
   const ceiling=soloFlight?max(515*2/3,from):515;
   let to=clamp(from+o.vy*t,contact,max(contact,ceiling));
   if(o.vy>0&&soloFlight)to=flyCeiling(o,from,to);
   else if(o.vy>0){
     region(o.x,o.z,.45,part=>{
       if(!part.solid||part.type!=='floor')return;
       const face=part.y-part.h*.5-1.74;
       if(face<from-.015||face>=to)return;
       const [u,v]=part.ow?planGap(part,o.x,o.z):[max(0,abs(o.x-part.x)-part.w*.5),max(0,abs(o.z-part.z)-part.d*.5)];
       if(u*u+v*v<.0784){to=max(from,face);o.vy=0}
     })
   }
   if(soloFlight&&to>=ceiling&&o.vy>0)o.vy=0;
   o.y=to;o.ground=o.vy<=0&&to<=contact+.001;
   if(o.ground){o.fly=false;o.vy=0;grace=.11;lastJump=-10;o.walking=!footRun(pressed,pad);flightNotice()}
   return;
 }
 if(o.swim||o.bankKick)SwimMotion.bank(o,w,dx,dz,t);
 releaseHedge(o);
 const beforeX=o.x,beforeZ=o.z;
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
 const swimming=!inTube&&overWater(o.x,o.z)&&ground<flow-.66,atSurface=flow-.79+sin(sim*4)*.07;
 // Holding climb at a low river bank clears the lip without requiring a second jump.
 if(swimming&&flow<-.25&&o.y>=atSurface-.16&&o.y<flow-.15&&isDown('Space')&&abs(x)+abs(z)>.13&&o.vy<2){
   const d=.89/max(.01,hypot(dx,dz)),X=o.x+dx*d,Z=o.z+dz*d;
   // A beach step or pier can stand slightly above land. A lowered
   // sea must still allow a swimmer to climb back up to that deck.
   const seaLip=CDTerrain.sea(o.x,o.z),lift=seaLip?1.76:1.22;
   const rim=groundAt(X,Z,flow+lift+.1);
   if(!overWater(X,Z)&&rim>flow&&rim<flow+lift&&!obAt(X,rim+.019,Z,.268,1.73,.08)){
      o.vy=seaLip?max(9.31,sqrt(42*(rim-o.y+.19))+.23):9.31;o.depth=null;o.ground=false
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
   ground=SwimMotion.buoyancy(o,ground,atSurface,t);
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
 // A ramp can descend farther in one tick than gravity moves a resting
 // avatar. Follow only a short, continuous drop from an existing contact.
 // A jump, a swimming stroke and a walk off a ledge remain airborne.
 const follow=o.ground&&o.vy<=0&&!o.swim&&!swimming&&o.y>ground&&
   followsDescent(o,beforeX,beforeZ,ground);
 o.y+=o.vy*t;
 if(o.y<=ground||follow){
   if(o.vy<-10)shaking=max(shaking,min(.17,-o.vy*.006));
   o.vy=0;o.ground=true;grace=.11;o.y=ground;o.partyLift=0;
 }else{o.ground=false;grace=max(0,grace-t)}
 if(o.skate){SkateStreet.after(o,beforeX,beforeZ,t);return}
 Footwork.advance(o,beforeX,beforeZ,t,true,dx,dz);
 if((x||z)&&o.ground&&typeof ParkSlides!=='undefined'&&ParkSlides.walk(o,beforeX,beforeZ))return;
 if((x||z)&&o.ground&&!o.swim&&!o.stool)Subway.walk(beforeX,beforeZ);
}
// A driver standing on the pier can use a kart. A swimmer underneath it
// cannot enter through the deck, even when the vertical gap is small.
function acrossKartDeck(c,who=player){
 if(c.rig||typeof Circuits==='undefined'||!Circuits.onLegou?.(c.x,c.y,c.z))return false;
 return !!who.swim||overWater(who.x,who.z)&&!Circuits.onLegou(who.x,who.y,who.z)
}
function closestActors(){
 const who=vehicle||player;neighbor=null;nearCar=null;
 const street=!vehicle&&Online.active&&!Online.arena;
 let md=Infinity,np=6.75,blockedCar=null,blockedRank=Infinity;
 const rideRank=c=>{
    if(c.rig&&c.motorId&&c.motorOwner!==Online.me?.id)return;
    if(c.dead||abs(c.y-who.y)>3.35||c===vehicle)return;
    const d=blip(who,c);if(d>(c.rig?7.52:6.66)||typeof acrossKartDeck==='function'&&acrossKartDeck(c,who))return;
    const front=((c.x-who.x)*sin(who.a)-(c.z-who.z)*cos(who.a))/max(.4,d);
    const rank=d-(c.wyrm?7.62:0)-front*3.62-(sim-c.lastOut<1.44&&d<3.34?4.36:0)-(c===guard?.newRide&&guard?.rideHold>0?2.94:0)-(c.rig?.92:0);
    if(rank>=md)return;
    // An unavailable car can explain why boarding failed, but must not
    // mask an accessible street car in this same pass over nearby traffic.
    if(street&&!MotorNet.seatVerb(c)){
      if(rank<blockedRank){blockedRank=rank;blockedCar=c}
      return
    }
    md=rank;nearCar=c
 };
 for(const c of cars)rideRank(c);
 if(!vehicle&&guard)for(const c of parkedRigs)rideRank(c);
 nearCar??=blockedCar;
 for(const n of crowd){
  if(n.seated||n.streetDown||abs(n.y-who.y)>3.17)continue;
  const d=blip(who,n),front=((n.x-who.x)*sin(who.a)-(n.z-who.z)*cos(who.a))/max(.5,d);
  const spent=street&&d<=6.36&&!n.rescuedDown&&!n.streetTask&&CityLife.finishedChat(n);
  const rank=d-(vehicle?0:front*4.15)+(front<.16?3:0)+(spent?5.8:0);
  if(d<=6.36&&rank<np){neighbor=n;np=rank}
 }
}
function eject(c,n,side){
 n.seated=false;const gap=c.def.w*.5+.81,zpad=c.def.d*.5+.75;
 // Only a rider on the intact Jiang'an span may use it for dismounting.
 // A clear landing across a railing can be open water or a broken tile.
 const deck=typeof jianganCrossingY==='function'?jianganCrossingY(c.x,c.z,c.y):null;
 const onSpan=deck!=null&&abs(c.y-deck)<.55;
 const co=cos(c.a),si=sin(c.a);let best=-1e4;
 for(const [l,d] of [[side*gap,0],[-side*gap,0],[0,-zpad],[0,zpad],[gap,-zpad],[-gap,-zpad],[0,0]]){
   const x=c.x+co*l+si*d,z=c.z+si*l-co*d;
   const y=onSpan?jianganCrossingY(x,z,c.y):terrainDeck(x,z,c.y+1.3);
   if(onSpan&&y==null)continue;
   if(x<CDTerrain.left+.34||x>CDTerrain.right-.34||z<CDTerrain.top+.34||z>CDTerrain.bottom-.34||obAt(x,max(c.y,y),z,.44,1.84))continue;
   let score=-abs(y-c.y)+(l||d?3:-2);
   if(score>best){n.x=x;n.z=z;best=score}if(score>2.7)break
 }
 if(best===-1e4){n.x=c.x;n.z=c.z;n.y=c.y+c.def.h;return}
 n.y=max(c.y+.132,floorAt(n.x,c.y,n.z));
 n.a=c.a;n.vx=0;n.vz=0;n.vy=1.45;
}
// The world prompt, touch control and keyboard hint all describe the same boarding target.
function boardingTarget(){
 return !vehicle&&!player.stool&&Online.active&&!Online.arena?MotorNet.candidateRide():nearCar
}
function boardingVerb(c){
 if(!c||c.dead)return '';
 if(Online.active&&!Online.arena)return MotorNet.seatVerb(c);
 if(c.wyrm)return '骑乘';
 if(c.support===1)return '上艇';
 if(c.support>=2)return '登机';
 if(!c.rig&&(c.driver||c.style===48))return MotorNet.curb?.eligible(c)?(c.style===48?'乘坐':'坐车'):'借车';
 return c.style===15?'骑车':'驾驶'
}
function board(target=null){
 if(player?.skate)return SkateStreet.off();
 if(vehicle?.bumperRide)return BumperPark.leave();
 if(Takeover.active())return Takeover.cancel(true);
 standUp(true);
 if(vehicle?.rig)return returnRig();
 if(typeof Online!=='undefined'&&Online.active){
   if(!vehicle)return MotorNet.ride(target);
   if(vehicle.motorId)MotorNet.exit(vehicle)
 }
 if(vehicle){
   const c=vehicle;vehicle=null;c.circuitTest=null;c.lastOut=sim;c.door=1.38;c.sp*=.41;c.bot=false;
   eject(c,player,c.motorSeat>0&&c.motorSeat%2?1:-1);
   if(c.passenger){const n=c.passenger;eject(c,n,1);n.wave=2;say(n,c.trip>12?'谢啦，回头见！':'就在这儿下吧。');n.wait=2.3;n.look=2.23;c.passenger=null;
    if(c.trip>12){award(1600,'顺风车送达');stats.rides++}}
   player.p=-.074;driveCam=0;restorePerspective(null);player.fly=false;sfx('door');
   const localCab=!!c.motorRemote&&!c.motorId;
   if(localCab)MotorNet.curb.leave(c);
   toast(c.motorId||localCab?'已下车':touchUI?'已下车 · 点上车继续驾驶':'已下车 · 靠近后按提示上车');
   return;
 }
 closestActors();
 const c=target||nearCar;
 if(!c){if(neighbor)greet();else toast(touchUI?'靠近车辆后点上车':'靠近车辆后按提示接管驾驶');return}
 if(c.dead||blip(c,player)>(c.rig?7.6:6.71)||acrossKartDeck(c))return;
 if(c.jinjiang)return JinjiangBoats.board(c);
 if(c.rig)return takeParked(c);
 if((c.driver||c.style===48)&&MotorNet.curb.eligible(c))return MotorNet.curb.boardCar(c);
 if(c.style===48){toast('赛博出租 · Cybercab 为无方向盘全自动驾驶车型');return}
 if(c.driver)return Takeover.begin(c);
 enterRoadVehicle(c,false)
}
function enterRoadVehicle(c,taken,tour=false,showHint=true){
 if(!c.motorId&&!c.motorRemote&&c.style!==15&&c.style!==11&&!c.def.open&&!c.passenger&&buddy&&!buddy.seated&&blip(c,buddy)<8){c.passenger=buddy;buddy.seated=true;buddy.follow=false;buddy=null}
 c.trip=0;c.bot=false;if(c.response){c.response.f.truck=null;c.response=null;c.siren=false}c.lastTaken=sim;c.steer=c.slip=0;c.door=taken?0:1.5;vehicle=c;driveCam=c.a;lookFree=0;c.light=.46;
 player.a=c.a;player.p=-.214;player.fly=false;player.swim=false;restorePerspective(c);stun=0;
 if(!tour){stats.entered++;if(!taken)award(250,'接管驾驶')}
 if(taken)globalThis.ParkStats?.hijack(c);
 if(!taken)sfx('door');if(c.style!==15&&c.motorEnergy!==0)sfx('engine');
 Tyres.reset(c,true);
 // Boarding and readying a car are a single action. The atlas supplies
 // its own driving instructions when it provides a rental.
 if(!showHint)return;
 if(c.style===11)return toast(window.parkLanguage?.en?'Release pedals and steer to pivot':touchUI?
   '松开踏板 · 左右滑动方向盘原地转向':padActive?'松开踏板 · 左右推摇杆原地转向':
   '松开油门和刹车 · A / D 原地转向 · 按提示下车',3);
 if(guard&&!touchUI&&!c.rig)
   toast(c.style>=15?carNames[c.style]+' · W / ↑ 加速 · 按提示下车':(followBack?'跟车视角 · 按 X 进车内':'已进入车内 · 按 X 切到车外')+' · 按提示下车',3);
 else toast(carNames[c.style]+(c.style===15?' · 向前加速':touchUI?' · 点右上角按钮切换视角':' · 按 X 切换车内和车外视角'),3);
}
function greet(){
 closestActors();
 if(vehicle){
  const c=vehicle;if(c.rig){openFleet();return}
  const rehearsal=typeof StreetEvents!=='undefined'&&StreetEvents.active()==='hornBand';
  if(!rehearsal&&!Online.active&&!c.motorId&&!c.motorRemote&&c.style!==15&&c.style!==11&&!c.def.open&&neighbor&&!neighbor.streetDown&&!neighbor.rescuedDown&&!c.passenger&&abs(c.sp)<5.5){
    const n=neighbor;n.seated=true;n.follow=false;n.angry=n.panic=0;c.passenger=n;c.trip=0;c.door=1;
    if(buddy===n)buddy=null;
    toast(NeighTalk.nickname(n)+' 上车了，行驶 12 米后下车送达');sfx('door');return;
  }
  if(now-lastHorn>(rehearsal?.245:.56)){
    if(typeof Saturday!=='undefined')Saturday.horn();
    sfx('horn');lastHorn=now;c.light=.64;for(let p of crowd)if(!p.seated&&!p.streetDown&&blip(p,c)<9){
    CityLife.hornHeard?.(p,c);
    if(p.walkId)WalkNet.scare(p,p.x-c.x,p.z-c.z);else p.panic=1.95
  }}
  if(c.passenger)toast(NeighTalk.nickname(c.passenger)+' · '+(c.trip>=12?'按提示下车送达':'再行驶 '+ceil(12-c.trip)+' 米'));
  return;
 }
 if(neighbor?.streetDown)neighbor=null;
 if(Online.active&&!buddy&&neighbor&&!CityLife.hello(neighbor))return;
 player.wave=waveTime=1.3;sfx('click');
 if(buddy){buddy.wave=1.84;buddy.wait=1.45;buddy.follow=false;toast(NeighTalk.nickname(buddy)+' 和你挥手道别');buddy=null;return}
 if(!neighbor){toast(guard?'靠近行人后按提示打招呼':'靠近行人后按 G 打招呼');return}
 if(Online.active){
   if(neighbor.walkId)WalkNet.wave(neighbor);else neighbor.wave=1.6;
   return
 }
 let n=neighbor;n.angry=n.panic=0;n.wave=n.look=1.6;n.wait=.39;n.follow=true;buddy=n;CityLife.hello(n);stats.greet++;
 toast(NeighTalk.nickname(n)+' 会跟着你，上车可以捎一程');award(320,'结伴同行');
}
function bop(target=null,stick=null){
 if(RaceProtection.banned()||!vehicle&&SchoolGuard.banned(player))return;
 if(OrbTeam.held())return OrbTeam.cast(W*.5,H*.5);
 if(guard&&tool!==3&&!stick){pulseGuard();return}

 if(vehicle){greet();return}
 if(punchTime>.037)return;
 punchTime=.333;
 if(!stick){punchSide*=-1;player.strike=punchTime}
 kick=.117;sfx('swing');
 // Hand-held melee items share the fist's protection and damage rules.
 // A spent hawthorn strike still counts on a miss.
 const hit=msg=>stick?stick(msg):Online.send({t:'field.punch',...msg});
 const contact=p=>stick?.impact?stick.impact(p):sfx('bonk');
 if(guard){
   const o=camera.position,v=camera.getWorldDirection(V()),d=modeCam?o.distanceTo(V(player.x,player.y+1.727,player.z)):0;
   const r=scanRay(o,v,3.82+d,false),h=hitRay(o,v,r.d,.42)[0];
   if(RaceProtection.flash(RaceProtection.hit(o,v,min(r.d,h?.d??Infinity),.04)))return;
   if(Online.active&&!Online.arena){
     const rival=FieldNet.peerHit(o,v,min(r.d,h?.d??Infinity),.31,r.o);
     if(!stick&&Online.boards?.punch(o,v,min(r.d,h?.d??Infinity,rival?.d??Infinity)))return;
     const p=rival&&Online.peers.get(rival.id);
     if(p&&!p.ride&&blip(p,player)<=3.25&&abs(p.y-player.y)<1.86){
       if(SchoolGuard.intercept(player,rival.p,p))return;
       if(hit({rival:p.id,x:p.x,y:p.y+1,z:p.z})){
         contact(rival.p);ring(rival.p,1.1,0xffdfac,.19)
       }
       return
     }
   }
   if(h&&SchoolGuard.intercept(player,h.p,h.n))return;
   if(h?.n?.net){if(hit({id:h.n.id})){contact(h.p);ring(h.p,1.4,0xffc368,.22)}return}
   if(h&&stick&&!stick())return;
   if(h){wound(h.n,21+guard.level*3,'fist',false,h.p);h.n.kx=sin(player.a)*8;h.n.kz=-cos(player.a)*8;contact(h.p);ring(h.p,1.4,0xffc368,.22);return}
 }
 // A cup attaches at the reticle. Do not auto-lunge past the object
 // under it or grab a passerby behind a wall.
 const trace=()=>scanRay(camera.position,camera.getWorldDirection(V()),3.68+(modeCam?camera.position.distanceTo(V(player.x,player.y+1.727,player.z)):0));
 const aimed=stick?.impact?trace():null;
 let n=aimed?.o&&crowd.includes(aimed.o)?aimed.o:target;
 if(n?.streetDown)return;
 if(!n&&!aimed){
  let dist=5.92;
  for(let p of crowd){
   if(p.seated||p.streetDown||abs(p.y-player.y)>2.2)continue;
   const d=blip(p,player);
   if(d<dist&&((p.x-player.x)*sin(player.a)-(p.z-player.z)*cos(player.a)>d*.1||d<1.67)){n=p;dist=d}
  }
 }
 if(n&&!n.seated&&blip(n,player)<5.96){
  if(RaceProtection.flash(RaceProtection.line(player,n))||SchoolGuard.intercept(player,n,n))return;
  if(!aimed&&!Online.active&&player.speed<.1&&!inputX()&&!inputY()&&blip(n,player)>3.19){
    let dx=n.x-player.x,dz=n.z-player.z,k=1-2.61/max(.01,hypot(dx,dz));
    if(!obAt(player.x+dx*k,player.y,player.z+dz*k)&&!obAt(player.x+dx*k*.5,player.y,player.z+dz*k*.5)){cross(player,dx*k,dz*k);player.a=atan2(dx,-dz);player.p=-.109}
  }
  if(blip(n,player)>3.83){toast('靠近一点再出拳');return}
  if(stick&&!stick())return;
  let a=atan2(n.x-player.x,n.z-player.z);
  if(n.walkId){
    if(WalkNet.punch(n,a)){contact(aimed?.p);shaking=.074;ring(V(n.x,n.y+1.29,n.z),1.4,0xffe8ae,.28)}
    return
  }
  if(n===buddy){buddy=null;until=0}
  n.follow=false;n.panic=0;n.angry=5.4;say(n,pick(['嘿！','看招！','我可要还手了！']),1.21);n.down=.985;n.vx=sin(a)*6.61;n.vz=cos(a)*6.61;n.vy=3.57;
  n.wait=0;n.look=0;n.wave=0;stats.punch++;
  contact(aimed?.p);shaking=.074;ring(V(n.x,n.y+1.29,n.z),1.4,0xffe8ae,.28);return
 }
 if(n&&blip(n,player)>=5.96){toast('再靠近一些');return}
 const ray=aimed||trace();
 if(SchoolGuard.intercept(player,ray.p,ray.o))return;
 if(stick&&!stick())return;
 if(ray.o?.draw){let num=meleeStrain(ray.p);if(num||aimed)contact(ray.p);if(num)award(55,aimed?(window.parkLanguage.en?'Plunger smash':'搋子拆除'):'徒手拆除')}
 else if(ray.o?.type==='car'){ray.o.vx+=sin(player.a)*4;ray.o.vz-=cos(player.a)*4;contact(ray.p)}
}
function hitActors(pos,r,f,directHit=null){
 for(let o of crowd){
  if(!StreetDamage.canFall(o))continue;
  let x=o.x-pos.x,z=o.z-pos.z,d=hypot(x,z,o.y+1.1-pos.y);
  if(d>r*2.8||RaceProtection.inside(o)||RaceProtection.line(pos,o)||SchoolGuard.target(o))continue;
  if(o.walkId){
    if(d<r)StreetDamage.knock(o,{x,z},true);else WalkNet.scare(o,x,z);
    continue
  }
  o.heading=atan2(x,z);o.panic=rr(2.3,4.5);o.wave=o.look=o.wait=0;
  if(d<r)StreetDamage.knock(o,{x,z},true);
 }
 for(let c of cars){
   if(c.dead)continue;
   let x=c.x-pos.x,z=c.z-pos.z,d=hypot(x,z,c.y+.89-pos.y);
   if(d>r*1.5||RaceProtection.inside(c)||RaceProtection.line(pos,c)||SchoolGuard.target(c))continue;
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
 if(c.dead||c.motorRemote)return;
 if(Takeover.involves(c))Takeover.cancel();
 if(c===vehicle){returnRig(true);return}
 c.dead=true;c.bot=false;
 for(let n of [c.driver,c.passenger])if(n){eject(c,n,1);n.panic=4.2;n.down=1.01}
 c.driver=c.passenger=null;
 if(c.style!==15&&guard&&!carWater(c))kindle(V(c.x,c.y+.67,c.z),true);
 GarageWear.wreck(c);
 for(let j=0;j<(c.style===15?2:10);j++)smoke(c.x,c.y+1,c.z,rr(-1,1),rr(1,3),rr(-1,1),2.44,2.6,0x5f5d55);
 award(320,'车体解体');
}

