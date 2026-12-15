// QA-only. Inject after test.js and rallyPilot.js in the game closure.
// Four independent 240-frame drives at 30fps. frame(n) supports forward seeking.
// The pre-roll lets the driver board and accelerate before the first frame.
// Driving uses the native controls and suspension. Camera cues follow the actual car.
window.drive9shots=(()=>{
 const cuts=[123,113,77,142];
 const takes=[
  {name:'天府大道 · 三街夜景',id:6,hour:18.92,route:0,near:[-585,-638],speed:49.5,pre:74},
  {name:'远大购物中心 · 双馆',id:5,hour:8.7,route:0,near:[-531,1407],speed:44.6,shift:3.7,pre:68},
  {name:'西岭 · 雪峰观景台',id:4,hour:14.4,route:3,near:[-2305,-1297],speed:20.1,pre:50},
  {name:'南湾 · 飞跃入海',id:2,hour:17.4,route:5,near:[-452,1787],speed:40,pre:57}
 ];
 const num=n=>+(n||0).toFixed(2),step=(n,l,r)=>clamp((n-l)/(r-l));
 const move=(n,l,r)=>{let u=step(n,l,r);return u*(.38+.62*u*(3-2*u))};
 const interpolate=(a,b,t)=>a.map((x,k)=>mix(x,b[k],t));
 let heading,i,take,n,c,r,m,opts,peak,air,endAir,skid,cab,clean,startTrip,best;
 function resetKeys(){pressed.clear();pad.x=pad.y=0;fireKey=false;aiming=false}
 function start(k){
  if(!Number.isInteger(k)||!takes[k])throw Error('drive9shots.start(0…3)');
  i=k;take=takes[i];n=-1;m={};peak=0;skid=0;air=endAir=-1;cab=false;best=0;
  capturing=true;denied=true;resetKeys();now=0;adjustBudget(6,'film');
  qa.start();armed=true;freeCursor=false;mouseMode=true;gate='';director=viewer=null;touchUI=false;mutedUI=true;
  adjustBudget(6,'film');setHour(take.hour,true);BasinRain.choose(1);
  r=rallyRoutes[take.route];if(take.shift)r={...r,guide:r.guide.map(([x,z])=>[x+take.shift,z])};const p=r.guide;
  let ix=0,d=1e6;
  for(let j=0;j<p.length-2;j++){
    const u=p[j],dist=hypot(u[0]-take.near[0],u[1]-take.near[1]);
    if(dist<d){d=dist;ix=j}
  }
  const [x,z]=p[ix],target=p[ix+2],a=atan2(target[0]-x,z-target[1]);
  Object.assign(player,{x,y:terrainDeck(x,z),z,a,p:-.214,fly:false,swim:false,vx:0,vy:0,vz:0,ground:true});
  c=addCar(x,z,a,drivingProfiles[take.id].color??0xff3329,take.id,false,false);
  board(c);if(c!==vehicle)throw Error('Missing QA car');
  opts={top:take.speed,turbo:true,lateral:11.4};
  modeCam=0;syncUI();resetKeys();camera.fov=72;
  for(let j=0;j<take.pre;j++)drive(-1);
  // A stalled vehicle sets up the cross-street collision. Physics resolves it.
  if(i===1)addCar(-537.03,1120.45,-.84,0x21bec6,2,false,false);
  heading=c.a;startTrip=c.trip;best=c.y;clean=stats.broken;shadowDirty=reflectDirty=true;
  return 240
 }
 function drive(k){
   resetKeys();
   rallyPilot(r,c,1/60,m,opts);
   simulate(1/60);
   if(k<0)return;
   heading+=.069*ang(heading,c.a);
   const speed=hypot(c.sp,c.slip)*3.6;
   peak=max(speed,peak);best=max(c.y,best);skid=max(c.sliding||0,skid);
   if(!c.grounded&&air<0)air=k;
   if(c.grounded&&air>=0&&endAir<0)endAir=k;
 }
 function inside(yaw,pitch){
   cab=true;viewer=null;modeCam=1;mutedUI=false;lookFree=1;
   driveCam=c.a+yaw;player.p=pitch+(c.roadSight||0)*.72;
   camera.fov=66+clamp(abs(c.sp)*.24,0,9)+rush*5.8
 }
 // Camera offsets are right, up, forward, aim-right, aim-up, aim-forward and FOV.
 function follow(lens,angle=c.a){
   const [x,y,z,u,v,w,f]=lens,s=sin(angle),b=cos(angle);
   cab=false;modeCam=0;mutedUI=true;c.nearLens=false;
   viewer={t:0,pos:[c.x+b*x+s*z,c.z+s*x-b*z,c.y+y,c.x+b*u+s*w,c.z+s*u-b*w,c.y+v,f]}
 }
 function lens(n){
   const glide=(a,b,l,r)=>interpolate(a,b,move(n,l,r));
   if(i===0){
    if(n<cuts[i])return inside(0,-.157);
    return follow(glide([2.4,1.33,-8.3,0,1.18,1.3,63],[-1,3.7,-8.5,0,1.84,2.5,69],123,239))
   }
   if(i===1){
    if(n<cuts[i])return follow(glide([-.35,.934,7.39,.21,1.33,-.23,61],[-8.83,2.221,6.48,.12,1.92,.16,64],0,112));
    if(n<150)return follow(glide([-6.06,2.4,-8.48,0,1.86,.62,64],[-2.4,1.55,-8.57,0,1.56,1.35,64],113,149));
    const portrait=innerWidth<innerHeight;
    return follow(glide(portrait?[2.31,4.4,-10.15,-.29,1.7,2.71,69]:[5.73,2.95,-7.91,-.84,1.29,1.58,65],
               portrait?[-2.12,3.25,-10.45,.48,1.62,3.21,66]:[-6.61,2.28,-6.89,.17,1.72,2.75,63],150,239),heading)
   }
   if(i===2){
    if(n<cuts[i])return inside(clamp(c.steer*.22,-.14,.14),-.152);
    const close=glide([-3,3.24,-7.99,0,1.14,1.09,65],[.74,2.27,-7.39,0,1.64,1.8,64],77,160);
    const crane=glide([-2,4.16,-9.64,0,1.81,1,62],[-3.15,9.87,-14.43,-.13,2.45,4.4,65],154,239);
    const u=step(n,137,189);
    return follow(interpolate(close,crane,u*u*(3-2*u)),heading)
   }
   if(n<cuts[i])return follow(glide([1.3,3.54,-8.9,0,1.14,1.5,65],[-.64,2.01,-8.05,0,1.37,1.01,69],0,141),heading);
   const u=move(n,142,239),angle=mix(.58,2.78,u),radius=9.7+sin(angle)*2.55;
   return follow([-sin(angle)*radius,mix(2.96,2.44,u),-cos(angle)*radius,0,mix(1.37,1.57,u),0,mix(65,59,u)],-PI)
 }
 function frame(k){
   if(!c||!Number.isInteger(k)||k<0||k>=240||k<n)throw Error('drive9shots requires start(i) then ascending frames 0…239');
   if(k!==n+1||k===cuts[i])shadowDirty=reflectDirty=true;
   while(n<k){n++;for(let j=0;j<2;j++)drive(n)}
   lens(k);
   try{display(1/30)}finally{viewer=null}
   return [i,k,cab,round(c.sp*3.6),c.grounded,renderer.getContext().getError()]
 }
 function report(){
   if(!c)return null;
   return {i,index:n,name:take.name,car:carNames[c.style],cab,hand:false,airborne:!c.grounded,kmh:num(hypot(c.sp,c.slip)*3.6),peak:num(peak),meters:num(c.trip-startTrip),ymax:num(best),air,endAir,skid:num(skid),pos:[num(c.x),num(c.y),num(c.z)],hull:num(c.hull/c.hullMax),broken:stats.broken-clean,a:num(c.a),gap:num(m.peakError),j:m.j,live:c===vehicle&&!c.dead}
 }
 return {start,frame,report}
})();
