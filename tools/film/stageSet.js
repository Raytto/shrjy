// QA-only, inside the game's closure after test.js.
// 5 portrait takes at 30 fps. No engine patch, HUD CSS or file I/O.
// start(0..4) restarts the game and returns 360 (540 for the finale).
// frame(0..count-1) renders in ascending order, simulating through skipped frames.
// report().hand is true for the native first-person view. Finale title-safe hold 450..539.
window.stageSet=(()=>{
 const cuts=[
   ['中国—欧洲中心 · 云端塔',8.58,'rail',84,116,172],
   ['新世纪环球中心',15.95,'nova',85,121,193],
   ['皇庭国际中心',17.53,'rift',102,125,187],
   ['成都希尔顿酒店 · 希顿 A 座',19.55,'storm',90,117,178],
   ['都江堰 · 北岸七号大坝',6.66,'nova',68,95,175]
 ];
 const secondaryCuts=[[244,310],[255],[57,258],[227],[245,308,384]];
 let duration=360;
 let which,at,cut,building,fall,impact,take,truck;
 const progress=(t,a,b)=>clamp((t-a)/(b-a));
 const smooth=(t,a,b)=>{const v=progress(t,a,b);return v*v*(3-2*v)};
 const path=(A,B,v)=>A.map((n,j)=>mix(n,B[j],v));
 const glide=(t,a,b)=>.41*progress(t,a,b)+.59*smooth(t,a,b);
 const pos=(x,y,z)=>V(building.x+x,y,building.z+z);
 const view={t:0,last:0,cam:V(),tar:V(),fov:60,cinema:true,label:''};
 function movie(lens){
   view.cam.fromArray(lens);view.tar.fromArray(lens,3);view.fov=lens[6];
   director=view;camera.fov=lens[6];mutedUI=true;
 }
 function start(i){
   if(!Number.isInteger(i)||i<0||i>=cuts.length)throw Error('stageSet.start(0…4)');
   which=i;duration=i===4?540:360;cut=cuts[i];at=-1;fall=null;impact=-1;take=[];
   capturing=true;denied=true;pressed.clear();pad.x=pad.y=0;now=0;
   adjustBudget(6,'film');
   qa.start();armed=true;freeCursor=false;mouseMode=true;gate='';director=viewer=null;touchUI=false;
   adjustBudget(6,'film');setHour(cut[1],true);
   if(typeof BasinRain!=='undefined')BasinRain.choose(1);
   if(i<4)toggleRampage();else qa.tap('KeyT');
   if(cut[2]==='nova')beltPick(2);else equip(cut[2]);
   building=houses.find(b=>b.name===cut[0]);
   truck=i===4?cars.find(c=>!c.dead&&c.style===3&&abs(c.x+13)<5&&abs(c.z-DZ+34)<6):null;
   if(i<4&&(!building||building.active<building.levels))throw Error('stageSet requires a fresh Chengdu QA scene');
   Object.assign(player,{speed:0,step:0,vx:0,vy:0,vz:0,ground:false,swim:false,fly:true});
   modeCam=0;aiming=false;mutedUI=true;lifting=0;syncUI();
   const c=action(cut[3]);setEye(c,false);
   shadowDirty=reflectDirty=true;
   return duration
 }
 function atDam(u){
   u[2]+=DZ;u[5]+=DZ;return u
 }
 function ending(n){
   if(n<68)return atDam(path([7.5,15,-32,0,16.9,-59,61],[-5.5,18.9,-20,0,14.9,-59,57],glide(n,0,67)));
   if(n<245){
     // Follow the vehicle as the game carries it. The lens is independent of the suspension.
     const u=glide(n,175,244),x=truck?.x??mix(-13,-20,u),z=truck?truck.z-DZ:mix(-34,-28,u);
     const y=2+.87*smooth(n,178,207);
     return atDam([x-mix(3.5,8.1,u),mix(5.1,9.6,u),z+mix(12.1,14.7,u),x+.36,y,z-.5,mix(61,64,u)])
   }
   if(n<308)return atDam(path([-21,43,-49,-9,4,-23,68],[15,18,-42,0,5,-19,67],glide(n,245,307)));
   if(n<384)return atDam(path([24,15.5,-45,3,9,-53,69],[7,8.7,-21,0,7.4,-54,65],glide(n,308,384)));
   const u=.95*smooth(n,380,463)+.05*progress(n,384,539);
   return atDam(path([7,8.7,-21,0,7.4,-54,65],[.4,24,52,0,32,-53,62],u))
 }
 function opening(n){
   const u=glide(n,0,cut[3]-1);
   if(which===0)return path([-242,102,499,-470,90,347,51],[-353,56,493,-482,85,350,66],u);
   if(which===1)return path([-455,192,-3346,-1090,50,-3183,67],[-710,57,-3118,-1030,53,-3151,63],u);
   if(which===2){
     if(n<57)return path([-787,186,-1620,-884,186,-1658,42],[-808,210,-1585,-884,181,-1658,43],glide(n,0,56));
     return path([-715,167,-1500,-884,107,-1658,58],[-746,171,-1543,-884,113,-1658,68],glide(n,57,101))
   }
   return path([-554,106,-1047,-729,88,-980,69],[-521,82,-979,-732,78,-976,63],u);
 }
 function action(n){
   const u=n-cut[4],a=smooth(n,cut[3],cut[4]);
   if(which===4){
     const c=path([-7.25,11,-14],[8,13.2,-9],glide(n,68,174));
     let d=path([0,15.8,-59.7],[0,8,-59.7],a);
     if(u>0)d=path(d,[-9,6,-59.7],smooth(u,5,30));
     if(u>30)d=path(d,[9,6,-59.7],smooth(u,34,60));
     return atDam([...c,...d]);
   }
   if(which===0){
     const q=path([-458,55,350],[-508,55,371],progress(u,0,103));
     return [...path([-401,61,460],[-428,52,456],a),...path([-475,93,363],q,a)]
   }
   if(which===1){
     const q=path([-973,45,-3180],[-973,45,-3119],progress(u,0,96));
     return [...path([-781,51,-3129],[-803,42,-3142],a),...path([-987,73,-3158],q,a)]
   }
   if(which===2){
     const q=path([-863,48,-1646],[-863,47,-1674],progress(u,0,103));
     return [...path([-812,59,-1621],[-818,55,-1625],a),...path([-869,58,-1648],q,a)]
   }
   const q=path([-704,63,-989],[-711,63,-1026],progress(u,0,83));
   return [...path([-601,87,-983],[-619,78,-981],a),...path([-704,97,-993],q,a)]
 }
 function setEye(p,live){
   const d=V(p[3]-p[0],p[4]-p[1],p[5]-p[2]);
   Object.assign(player,{x:p[0],y:p[1]-1.727,z:p[2],a:atan2(d.x,-d.z),p:Math.asin(d.y/d.length())});
   director=null;camera.fov=64;mutedUI=false;viewCamera(1/60);
   if(!live)return;
   fireKey=false;
   if(at<cut[4]||fall||cool>1/60+.000001)return;
   // Use the actual centered input, provided the current ray still sees the landmark.
   const h=scanRay(camera.position,camera.getWorldDirection(V()),cut[2]==='nova'?243:220,true);
   if(which===4)fireKey=h.o?.type==='dam'&&(at===95||at===125||at===155);
   else fireKey=h.o?.b===building;
 }
 function follow(n){
   const b=building,a=fall;
   if(which===1){
     if(n<255)return path([-858,65,-3089,-990,51,-3145,58],[-913,76,-3202,-1018,48,-3167,60],glide(n,cut[5],254));
     const t=glide(n,255,359);
     return path([-937,43,-3178,-994,44,-3158,57],[-985,45,-3136,-1010,43,-3151,70],t)
   }
   const ang=a?.angle||0,q=sin(ang),v=ang/1.554;
   const dx=a?.v.x||0,dz=a?.v.z||1;
   const y0=a?.pivot.y||55,L=b.H-y0;
   if(which===0){
     if(n<244){
       const z=glide(n,cut[5],243),p=pos(dx*L*.53*q,110-59*v,dz*L*.53*q);
       return [...path([-294,136,188],[-276,112,215],z),...p.toArray(),mix(58,60,z)]
     }
     if(n<310)return path([-361,163,104,-405,51,308,59],[-327,98,201,-384,14,301,63],glide(n,244,309));
     return path([-257,125,191,-401,19,309,58],[-304,185,176,-417,10,311,58],glide(n,310,359))
   }
   if(which===2){
     if(n<258){
       const z=glide(n,cut[5],257),ratio=innerWidth<innerHeight?.66:.5,p=pos(dx*L*ratio*q,115-62*v,dz*L*ratio*q);
       return [...path([-704,188,-1512],[-674,232,-1551],z),...p.toArray(),mix(60,59,z)]
     }
     const z=glide(n,258,359);
     return [...path([-956,212,-1868],[-863,111,-1841],z),...path([-778,48,-1735],[-769,11,-1735],smooth(n,277,352)),mix(55,61,z)]
   }
   if(n<227){
     const z=glide(n,cut[5],226),p=pos(dx*L*.48*q,88-14*v,3+dz*L*.48*q);
     return [...path([-551,102,-1108],[-588,143,-1137],z),...p.toArray(),mix(57,56,z)]
   }
   const z=glide(n,227,359),a1=smooth(n,235,350);
   return [...path([-915,199,-1042],[-828,113,-1054],z),...path([-797,73,-1060],[-802,12,-1063],a1),mix(60,64,z)]
 }
 function tick(n){
   const live=n>=cut[3]&&n<cut[5];
   for(let j=0;j<2;j++){
     director=null;fireKey=false;
     if(live)setEye(action(n+.5*j),true);
     const before=guard.shots;
     simulate(1/60);
     if(guard.shots!==before)take.push(n+.5*j);
     if(which===4&&impact<0&&stats.holes)impact=n;
     if(!fall&&building?.fall){fall=building.fall;impact=n}
   }
   fireKey=false;
   if(!live){
     movie(which===4?ending(n):n<cut[3]?opening(n):follow(n));viewCamera(1/30);
     director=null;
   }else viewCamera(1/30);
   if(n===cut[3]||n===cut[5]||secondaryCuts[which].includes(n))shadowDirty=reflectDirty=true;
 }
 function renderFrame(n){
   if(!cut||!Number.isInteger(n)||n<0||n>=duration||n<at)throw Error('stageSet requires start(i), then ascending frames 0…'+(duration-1));
   const skipped=n>at+1;
   while(at<n)tick(++at);
   if(skipped)shadowDirty=reflectDirty=true;
   if(mutedUI)director=view;
   try{display(1/30)}finally{director=null}
   return [which,n,guard.shots,stats.broken,stats.toppled,impact,renderer.getContext().getError()]
 }
 function report(){return {i:which,name:cut?.[0],gear:cut?.[2],hand:!!cut&&at>=cut[3]&&at<cut[5],index:at,shots:take.slice(),impact,v:fall?.v.toArray(),speed:fall?.speed,angle:fall?.angle,active:building?.active,broken:stats.broken,toppled:stats.toppled,budget:budget.tier,holes:stats.holes,wet:wetCells,out:round(out),pool:+pool.toFixed(2)}}
 return {start,frame:renderFrame,report}
})();
