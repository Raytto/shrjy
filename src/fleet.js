/* @include vehicles/jinjiang-shapes.js */
const rigs=[
 {name:'山雀越野',hull:141,get hint(){return touchUI?'高速撞开怪群，按住手刹漂移':'高速撞开怪群，空格手刹'},mult:1.12,cd:31},
 {name:'破浪快艇',hull:137,hint:'在河道、积水或南湾下水，自带连锁',mult:1.27,cd:26},
 {name:'阿帕奇 · 巡风',hull:146,hint:'悬停支援，附带追踪光弹',mult:1.25,cd:40},
 {name:'隼翼战斗机',hull:164,hint:'高速巡航，命中附带爆破',mult:1.46,cd:48}
];
// Low-altitude arcade handling. Keep parking separate from temporary support
// craft and leave all game actions on the existing hotbar and interaction keys.
const RigRide=(()=>{
 const states=new WeakMap(),read=c=>states.get(c);
 const helicopter=c=>c.support===2&&!c.wyrm;
 const heel=i=>i===2?.64:i===3?.38:.04;
 const ease=(v,target,step)=>v+clamp(target-v,-step,step);
 const sea=(x,z,h)=>CDTerrain.sea(x,z)&&typeof StreamEffects!=='undefined'&&(h<6||overWater(x,z))?StreamEffects.seaLevel(x,z):h;
 const surface={floor:0,wet:false,roof:false};
 /* @include vehicles/dispatch/boarding.js */
 /* @include vehicles/dispatch/navigation.js */
 /* @include vehicles/dispatch/traffic-and-landing.js */
 /* @include vehicles/dispatch/dragon-flight.js */
 /* @include vehicles/dispatch/flight.js */
  /* @include vehicles/dispatch/instruments.js */
 return {surfaceAt:support,dials,panel,mount,read,hint,exitKey,leave,settle,update,sound,trafficAt,body}
})();

// Search around the requested layer. A ground-level driver standing
// under a viaduct must not be recalled to the highest crossing above.
function dispatchSpot(x,z,y,a,rad,blocked){
 const si=sin(a),co=cos(a),cut=y+1.35;
 const truck=rad>1.3;
 let result=null,score=Infinity;
 for(let i=0;i<186;i++){
   const d=i<82?1.2*sqrt(i):11+(i-82)*.8,theta=i*2.4;
   if(d>=score)break;
   const X=x+d*sin(theta),Z=z+d*cos(theta);
   if(!CDTerrain.inBounds(X,Z,rad+1))continue;
   const Y=CDRoads.support(X,Z,y,1.35)??terrainDeck(X,Z,cut);
   if(Y>cut||overWater(X,Z)&&Y<=.05&&!CDRoads.inTube(X,Y,Z)||obAt(X,Y+.09,Z,rad,2.2))continue;
   if(truck){
     let stable=true;
     for(const at of [-1.69,1.69]){
       const bx=X+si*at,bz=Z-co*at;
       if(abs((CDRoads.support(bx,bz,Y,.65)??terrainDeck(bx,bz,Y+.65))-Y)>.56||obAt(bx,Y+.09,bz,.98,1.86)){stable=false;break}
     }
     if(!stable||blocked?.(X,Z,Y))continue
   }
   const cost=d+min(40,abs(Y-y)*3)+(truck&&!CDRoads.onRoad(X,Z,Y)?2.6:0);
   if(cost<score){result=[X,Z,Y];score=cost}
 }
 return result
}
function clearSpot(x,z,rad=.65){
 if(CDTerrain.plain(x,z)){
   const pt=dispatchSpot(x,z,terrainDeck(x,z),0,rad);
   if(pt)return [pt[0],pt[1]];
   return [clamp(x,CDTerrain.left+2,CDTerrain.right-2),clamp(z,CDTerrain.top+2,CDTerrain.bottom-2)]
 }
 for(let i=0;i<85;i++){
   const d=i===0?0:1.3*sqrt(i),a=i*2.4;
   let aX=clamp(x+sin(a)*d,CDTerrain.left+2,CDTerrain.right-2),aZ=clamp(z+cos(a)*d,CDTerrain.top+2,CDTerrain.bottom-1);
   if(!isRiver(aX,aZ)&&!obAt(aX,terrainDeck(aX,aZ)+.09,aZ,rad,2.2))return [aX,aZ]
 }
 return [avenueX(z),clamp(z,north+5,coast-6)]
}
function rideKey(scene=false,target=null){
 if(scene!==true&&typeof StreetPlay!=='undefined'&&StreetPlay.tap('f'))return;
 if(vehicle?.bumperRide)return BumperPark.leave();
 if(Online.active&&((scene!==true&&ActivityNet.ride())||MotorNet.ride(target)))return;
 if(!guard)return;
 if(player.stool){standUp();return}
 if(Takeover.active())return Takeover.cancel(true);
 if(vehicle?.rig){if(!RigRide.exitKey(vehicle))returnRig();return}
 if(!vehicle&&!target){closestActors();if(!nearCar){openFleet();return}}
 board(target);
 if(!Takeover.active())rideReady()
}
function rideReady(){
 if(vehicle){
  const c=vehicle;c.hullMax=c.hullMax||82;c.hull=c.hull||c.hullMax;c.support??=-1;
  if(guard.slot!==2)guard.slot=0;tool=0;guard.safe=1.35
 }
 syncUI()
}
function returnRig(broken=false){
 const c=vehicle,g=guard||libre;if(!c||!g)return;
 const from=c.support;let afloat=false;
 if(from>=0&&rigs[from]&&g.tipLeft>0&&g.lastSupport?.startsWith((c.style===35?carNames[35]:rigs[from].name)+' · '))g.tipLeft=0;
 if(!c.rig){board();if(broken)wreck(c)}
 else{
   vehicle=null;afloat=RigRide.leave(c,broken);
 }
 if(!c.wyrm&&!c.jinjiang&&from>=0&&guard&&!g.free)g.ready[from]=max(g.ready[from],broken?rigs[from].cd:6);
 restorePerspective(null);rush=0;g.safe=2;tool=0;lookFree=0;shaking=.08;
 if(c.wyrm){c.fireEnd=-1;c.airMix=0;toast(broken?'烬羽暂时离开 · 可重新召唤':parkedRigs.includes(c)?'已落地 · 靠近可再次骑乘':'天龙已收回 · 随时可以重新召唤');viewCamera(.04);syncUI();return}
 if(broken){if(c.rig&&!c.jinjiang&&typeof GarageWear!=='undefined')GarageWear.wreck(c);ring(V(c.x,c.y+1,c.z),5,0xfcb235,.46);sfx('impact');toast('载具损坏 · 已安全撤离')}
 else if(afloat)toast(parkedRigs.includes(c)?'已下水 · 游近可再登乘':c.park?'已下水 · 载具已收回':touchUI?'已下水 · 点调度可再呼叫':'已下水 · G 可再调度');
 else if(c.rig&&parkedRigs.includes(c)&&RigRide.read(c)?.resting)toast(touchUI?'已停在屋顶 · 靠近点登机':'已停在屋顶 · 靠近后按提示再登机');
 else toast('已返回地面');
 viewCamera(.04);syncUI()
}
// A recalled Solo delivery stays independent from stored keys and Online
// ownership. Its four-wheel support slot shares the original car cooldown.
const dispatchedVans=new WeakMap();
function deploy(i){
 if(Online.active)return Online.home();
 if(i===4)return Firefriend.summon();
 const van=i===5;if(van)i=0;
 if(i>3||i<0)return;

 const g=guard||libre;if(gate!=='fleet'||!g||!g.rides[i]||g.ready[i]>0||vehicle?.support===i&&!vehicle.wyrm)return;
 if(vehicle)returnRig();
 let a=player.a,x=player.x,z=player.z,def=van?drivingProfiles[35]:rigs[i],reach;
 // A dispatched craft may wait on a roof. Recalling that type only retires
 // its previous temporary craft, never a vehicle placed with a key.
 if(i>=2)for(let j=parkedRigs.length-1;j>=0;j--){
    const old=parkedRigs[j];
    if(old.roofSupport&&old.support===i)parkedRigs.splice(j,1)
 }
 if(!i){
   let deck;
   if(van){
      const old=dispatchedVans.get(g),retire=old&&!old.dead&&!old.driver&&!old.passenger&&!old.motorId&&!old.bot;
      const blocked=(X,Z,Y)=>cars.some(c=>!c.dead&&!(retire&&c===old)&&abs(c.y-Y)<1.92&&
         abs(c.x-X)<11&&abs(c.z-Z)<11&&hypot(c.x-X,c.z-Z)<2.41+(c.def?.d||4.5)*.52);
      const pt=dispatchSpot(x,z,player.y,a,1.67,blocked);
      if(!pt){toast('附近没有平稳路面 · 请靠近岸边或道路');return}
      [x,z,deck]=pt;
      const j=retire?cars.indexOf(old):-1;
      if(j>=0){cars.splice(j,1);if(nearCar===old)nearCar=null}
   }else if(CDTerrain.metro(x,player.y,z)){
      const pt=dispatchSpot(x,z,player.y,a,1.67);
      if(!pt){toast('附近没有平稳路面 · 请靠近岸边或道路');return}
      [x,z,deck]=pt
   }else if(!overWater(x,z))[x,z]=clearSpot(x,z,1.67);
   const c=addCar(x,z,a,van?def.color:Motor.spec[4].color,van?35:4,false,false);
   if(deck!==undefined)c.y=deck;
   player.x=x;player.z=z;player.y=c.y;
   if(van){standUp(true);dispatchedVans.set(g,c);enterRoadVehicle(c,false,true,false)}
   else board(c);
   vehicle.support=0;if(g.rushMode)vehicle.invOrigin='cheat';
 }else{
   let h=currentAt(x,z).h;
   if(i===1&&(!CDTerrain.sea(x,z)||!overWater(x,z)||obAt(x,h+.03,z,1.17,1.64))){
      let heading;[x,z,h,heading,reach]=floodLaunch(x,z);
      if(heading!==undefined)a=heading;
      else if(z>=seaStart)a=PI;
      else if(isRiver(x,z)&&!CDRoads.water?.(x,z))a=riverBearing(x,z)
   }
   const ferry=g.free&&i>1&&z>=seaStart&&g.ringIndex<12&&overWater(x,z);
   const y=i===1?h:ferry?h+5.8:min(505,max(11,terrainDeck(x,z)+10,player.y+7));
   vehicle={type:'rig',support:i,rig:true,x,y,z,a,sp:0,turn:0,roll:0,pitch:0,vx:0,vy:0,vz:0,slip:0,door:0,bot:false,drive:0,step:0,trip:0,shot:1.3,dmg:0,light:0,locked:0};
   if(g.rushMode)vehicle.invOrigin='cheat';
   driveCam=a;lookFree=1.6;player.a=a;player.fly=player.swim=false;player.p=i===1?-.136:-.456;
   if(i>1)while(obAt(x,vehicle.y,z,1.51,1.55)&&vehicle.y<505)vehicle.y+=.82;
 }
 if(vehicle.rig)RigRide.mount(vehicle,true);
 vehicle.hull=vehicle.hullMax=def.hull;g.safe=2.5;restorePerspective(vehicle);tool=0;viewCamera(.12);
 g.trips[i]++;if(race)race=null;closeSheet(true);until=0;const guide=touchUI?i>=2?'↑ / 降 控制高度':'上推摇杆加速，推满全速':i>=2?'空格上升 / C 下降':'WASD 驾驶';
 g.lastSupport=def.name+' · '+(i===0?(touchUI?'点右上角按钮切换视角':'按 X 切换车内和车外视角'):guide);g.tipLeft=4.2;
 if(!guard)toast(g.lastSupport+(touchUI?'':' · E 离开'),3);sfx('engine');ring(V(vehicle.x,vehicle.y+.4,vehicle.z),5.8,0x47ddff,.53);
 if(i===1){g.hintBoat=0;toast(CDRoads.water?.(x,z)?(reach||SouthLakes.at(x,z)?.name||'城市河道')+' · 快艇已下水':z>=seaStart?'快艇已在外港下水':isRiver(x,z)?JinYueLakes.basins.some(b=>b.p.some(p=>abs(x-p[0])<13&&abs(z-p[1])<=p[2]*.5+8))?'锦城湖 · 环湖巡游':'锦江航道 · 沿河巡游':'洪水航行 · 沿积水前进')}
}
function fleetTick(t){
 JinjiangBoats.tick(t);
 RigRide.settle(t);
 const g=guard||libre;
 for(let i=0;i<4;i++)g.ready[i]=max(0,g.ready[i]-t);
 const c=vehicle;if(!c)return;
 if(!c.hullMax){c.support=-1;c.hull=c.hullMax=82}
 if(c.rig){
   RigRide.update(c,t);if(c!==vehicle)return;
   const i=c.support,boat=i===1,s=sin(c.a),b=cos(c.a);
   c.shot-=t;
   if(c.wyrm)Firefriend.update(c,t);
   if(i===2&&!c.wyrm&&c.shot<=0&&monsters.length){
    let n=closestEnemy(c,49);
    if(n){
     c.shot=1.51;const point=enemyCenter(n),from=V(c.x,c.y+.2,c.z);
     // The support turret aims itself. Never post a player warning for it.
     const edge=SchoolGuard.intercept(from,point,n,null,false);
     if(!edge||from.distanceTo(edge.p)>.001)trace(from,edge?.p||point,0x72ebff,.22,.097);
     if(!edge)wound(n,26+g.level*4,'rig',true);
    }
   }
   if(boat&&!c.parkId&&c.jinjiang!=='kayak'&&abs(c.sp)>3&&rnd()<t*25){
     for(let a of [-1,1])spark(V(c.x-s*1.69+b*a,c.y+.36,c.z+b*1.69+s*a),2.9,0x7efbff)
   }
 }
 for(let n of monsters){
  if(n.dead||n.spawn>0||abs(c.sp)<4.1||n.rammed>0)continue;
  if(n.giant?GiantArt.gap(n,c)<2.1:abs(n.y-c.y)<=2.2&&blip(n,c)<n.radius+2.1){
    wound(n,round(abs(c.sp)*(c.support===0?8.7:5.31)), 'ram',false);
    n.rammed=.83;c.sp*=.73;shaking=.118;c.hull-=n.kind==='king'?23:3;sfx('bonk')
  }
 }
 if(c.hull<=0)returnRig(true)
}
function rigCamera(t){
 const c=vehicle,i=c.support,boat=i===1,jet=i===3;
 viewChanged=false;
 if(c.jinjiang&&typeof JinjiangShapes!=='undefined')return JinjiangShapes.camera(c,t);
 if(c.wyrm)return Firefriend.lens(c,t);
 const pitch=clamp(player.p,-1.25,.64),f=forward(driveCam,pitch);
 const ride=RigRide.read(c),pulse=ride?.bump||0;
 // Extend the exterior view smoothly at speed. Keep both view angles under
 // the same heading and manual look controls as the fixed cockpit seat.
 const chase=(i===2||jet)&&!modeCam&&ride;
 if(chase){
   ride.boom=damp(ride.boom||0,clamp(abs(c.sp)/(jet?83:43)),4.62,t);
   ride.lead=damp(ride.lead||0,clamp(c.vy/18,-1,1),5.2,t)
 }
 const speed=chase?ride.boom:0;
 const p=V(c.x,c.y+(boat?2.46:jet?2.47:3.04)-pulse*.058,c.z);
 if(chase)p.y+=speed*.77+ride.lead*.52;
 p.addScaledVector(forward(driveCam),max(.31,-f.y)*(boat?3.66:5.37)+speed*1.06);
 const d=modeCam?0:boat?10.87:jet?15.94+speed*4.38:15.17+speed*3.52;
 if(!modeCam){
   const room=followSpace(p,f.clone().negate(),d+.28);
   camera.position.copy(p).addScaledVector(f,-max(.31,min(d,room-.28)));
   camera.position.y=max(camera.position.y,currentAt(camera.position.x,camera.position.z).h+.53,.56);
   camera.lookAt(p.copy(camera.position).add(f))
 }else{
   const eye=V(c.x,c.y+(boat?1.6:1.38)-pulse*.091,c.z);
   // Pivot at the driver's seat. Looking around must not move the seat.
   const axis=forward(c.a,c.pitch||0),hit=scanRay(eye,axis,2.71,false),low=(ride?.floor??0)+.294;
   const reach=min(2.54,max(.031,hit.d-.168),axis.y<-.025?max(.031,(eye.y-low)/-axis.y):2.54);
   camera.position.copy(eye).addScaledVector(axis,reach);
   camera.rotation.set(pitch,-driveCam,-c.roll*.17,'YXZ')
 }
 camera.fov=damp(camera.fov,aiming?44:67+min(9,abs(c.sp)*.23),9,max(.002,t));
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
const rigBase=M();
function drawRig(c=vehicle){
 if(c?.jinjiang&&typeof JinjiangShapes!=='undefined'){
   if(!JinjiangBoats.peerOverlaps(c))JinjiangShapes.draw(c);
   return
 }
 if(c?.wyrm)return Firefriend.show(c);
 if(c&&typeof drawAero==='function'&&drawAero(c))return;
 if(!c?.rig||c===vehicle&&modeCam)return;
 const k=c.support,blue=0x135b74,steel=0x212e43,orange=0xff9931,white=0xe5e6d6,glass=0x154468,led=0x64ffff;
 const b=trs(rigBase,c.x,c.y,c.z,1,1,1,-c.a,c.pitch,c.roll);
 const box=(x,y,z,w,h,d,color,a=0,p=0,r=0,tex=5,B=dyn)=>model(b,x,y,z,w,h,d,color,tex,a,p,r,B);
 if(k===1){
   box(0,.16,0,2.42,.7,4.78,blue);box(0,.38,-.26,2.21,.46,5.41,orange);box(0,.68,.47,1.92,.232,3.61,white);
   box(0,.85,-1.71,1.81,.524,1.42,white,0,-.14);box(0,1.14,-1.38,1.87,.611,.264,glass,0,.32);
   box(0,1.02,.34,1.35,.632,.894,steel);box(0,1.16,1.53,1.56,.32,.56,steel);
   for(let a of [-1,1]){
    box(a*1.08,.46,-.141,.39,.42,4.78,steel);box(a*.81,.43,-2.43,.721,.35,1.721,orange,a*.56);
    box(a*1.1,.52,-1.237,.41,.14,1.313,led,0,0,0,7);
    box(a*.74,.44,2.49,.39,1.04,.58,steel);
    for(let j=0;j<8&&abs(c.sp)>2;j++)box(a*(1.1+j*.211),.114,1.6+j*.54,.16+.05*cos(j+sim*22),.041,.73,0xa7faff,.31*a,0,0,7)
   }
 }else if(k===2){
   box(0,.741,-.2,2.47,1.76,3.57,blue);box(0,.455,-1.93,2.28,1.28,1.92,orange,0,.191);
   box(0,1.033,-1.82,2.36,1.09,1.77,glass,0,.252);box(0,.67,3.11,.68,.697,4.521,blue,0,-.113);
   box(0,1.39,5.2,.262,1.68,1.077,orange,0,-.369);box(0,1.74,4.89,2.55,.157,.63,white);
   box(0,1.812,0,.302,.946,.302,steel);box(0,2.32,0,.731,.21,.731,orange);
   for(let j=0;j<4;j++){
    let a=sim*(c===vehicle?23:1.09)+j*HPI;
    box(sin(a)*2.45,2.26,cos(a)*2.45,.296,.079,4.62,steel,a);
    box(sin(a)*4.57,2.26,cos(a)*4.57,.31,.09,.531,orange,a);
    box(.24,1.39+sin(a)*.59,5.26+cos(a)*.59,.154,.137,1.08,steel,0,-a)
   }
   for(let a of [-1,1]){
     box(a*.924,-.492,0,.149,.125,4.46,steel);box(a*1.551,.477,-.117,.91,.27,1.943,orange);
     box(a*1.252,.929,-.227,.087,.7,1.13,glass);
     for(let f of [-1,1])box(a*.92,-.16,f,.148,.67,.18,steel)
     box(a*.733,.84,1.538,.362,.34,.12,led,0,0,0,7)
   }
 }else{
   box(0,.374,0,1.681,1.032,5.421,steel);box(0,.396,-2.67,1.293,.884,3.482,white,0,0,0,5,hides);
   box(0,.893,-1.113,1.346,.87,2.67,glass,0,.057,0,6,hides);
   for(let a of [-1,1]){
    box(a*1.969,.416,.7,4.381,.271,1.916,white,-a*.59);
    box(a*2.73,.552,1.383,3.049,.076,.644,orange,-a*.59);
    box(a*3.522,.628,1.913,.228,.48,1.47,blue,-a*.24,0,a*.33);
    box(a*.952,.449,1.063,.866,.831,3.602,blue);
    box(a*1.114,1.072,2.06,.213,1.89,1.41,orange,0,-.492,-a*.282);
    box(a*.911,.45,3.004,.77,.65,.314,steel);box(a*.911,.45,3.224,.556,.471,.43,led,0,0,0,7);
    box(a*.911,.45,3.86,.361,.36,1.5+.38*sin(sim*37),0x78eeff,0,0,0,7,ridges)
   }
 }
}
