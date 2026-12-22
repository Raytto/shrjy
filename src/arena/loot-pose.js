// Find both grips from the same transform as the wielded prop. This keeps
// the item attached during a swing and across first/third person changes.
const arms=M(),grip=M(),rig=M(),bone=M(),unit=V(0,1,0),ax=V(),mid=V(),dim=V(),orientation=new T.Quaternion();
const swingAmount=age=>age>=0&&age<.49?sin(PI*clamp(age/.49))**2:0;
const isTool=id=>longTools.has(id)||props.has(id);
function customHand(){
 // The street's generic tool fallback is a glowing power orb. Survival
 // has no such tool: an empty selection is a pair of fists.
 return active()
}
function cap(o,hero,body,head){
 if(!active()||!hero&&!o.streetPeer)return false;
 const suit=hero?ArenaKit.kit?.gear:null;
 const hat=hero?Online.me?.hat:o.arenaHat;
 const helmet=hero?suit?.helmet?.tier:o.arenaHelmet;
 const tint=o.palette||gold;
 if(helmet){
   const c=colour(helmet);
   model(head,0,.215,-.014,.54,.231,.529,coal);
   model(head,0,.301,-.017,.486,.103,.487,steel);
   model(head,0,.219,.247,.545,.065,.137,c,7);
   for(const q of [-1,1]){
     model(head,.247*q,.079,-.048,.072,.269,.368,steel);
     model(head,.286*q,.042,.021,.03,.127,.169,coal);
     model(head,.254*q,-.087,.012,.019,.167,.052,c);
     for(let j=0;j<helmet;j++)model(head,.276*q,.216,-.154+.076*j,.036,.062,.043,c,7)
   }
 }else if(hat==='bucket'){
   model(head,0,.243,-.018,.485,.17,.492,tint);
   model(head,0,.182,-.011,.624,.055,.629,coal);
   model(head,0,.234,-.017,.493,.051,.502,ivory)
 }else if(hat==='sport'){
   model(head,0,.154,-.009,.483,.079,.481,tint);
   model(head,0,.169,.235,.165,.03,.022,ivory,7);
   model(head,-.234,.125,-.187,.074,.138,.204,tint,0,.21,.029,.43)
 }else if(hat==='cap'){
   model(head,0,.263,-.004,.475,.147,.495,tint);
   model(head,0,.201,.251,.511,.045,.298,coal);
   model(head,0,.271,.242,.096,.074,.024,ivory,7,0,0,.785)
 }
 const vest=hero?suit?.vest?.tier:o.arenaVest,bag=hero?suit?.bag?.tier:o.arenaBag;
 if(vest){
   model(body,0,.204,.184,.509,.438,.089,coal);
   model(body,0,.274,.232,.314,.04,.024,colour(vest),7);
   for(let j=-1;j<=1;j++)model(body,.15*j,.102,.238,.129,.146,.039,steel)
 }
 if(bag){
   model(body,0,.188,-.255,.449,.488,.217,coal);
   model(body,0,.139,-.38,.365,.214,.099,steel);
   model(body,0,.22,-.437,.304,.04,.021,colour(bag),7)
 }
 return true
}
function beam(a,b,w,col,lit=0,paint=null,d=w){
  const len=ax.copy(b).sub(a).length();if(len<.0001)return;
  bone.compose(mid.copy(a).lerp(b,.5),orientation.setFromUnitVectors(unit,ax.normalize()),dim.set(w,len+.013,d));
  if(paint)paint(bone,col,lit);else dyn.add(bone,col,lit)
}
function shapeAt(mat,item,paint=null){
 shape(item.id,item.tier,(x,y,z,w,h,d,c,t=0,ry=0,rx=0,rz=0)=>{
   if(!paint)return model(mat,x,y,z,w,h,d,c,t,ry,rx,rz);
   paint(arms.multiplyMatrices(mat,trs(pivot,x,y,z,w,h,d,ry,rx,rz)),c,t)
 })
}
function gripAt(item,i){
 const id=item.id;
 if(longTools.has(id))return V(i>0?-.409:-.589,id==='trunk'?.134:.06,0);
 if(id==='chair')return V(i*.206,.417,.104);
 if(id==='laptop')return V(i*.217,.019,.057);
 if(id==='arcade')return V(i*.296,.044,.087);
 if(id==='treadmill')return V(i*.49,.161,.218);
 if(id==='pingpong'||id==='mahjong')return V(i*.434,.689,.252);
 return V(i*.438,.386,.024)
}
const scaleFor=id=>({bench:.815,pingpong:.686,mahjong:.733,arcade:.705,treadmill:.735,trunk:.87,chair:.969,laptop:1})[id]||.85;
function pose(o,hero,body,supply=null){
 if(supply)return shortPose(o,hero,body,supply);
 if(!active()||!hero&&!o.streetPeer||o.swim||o.fly||o.stool||o.courtSit||o.down||o.racket||hero&&Leisure.current())return false;
 const item=hero?ArenaKit.current():o.arenaItem;
 if(hero&&cast)return true;
 // A pose datagram and the reliable inventory can arrive in either order.
 // The reliable selection wins for every local and remote survival player.
 if(item&&firearms[item.id])return thirdGun(o,hero,body,item);
 if(!item||!isTool(item.id))return shortPose(o,hero,body,item);
 const amt=swingAmount(striking(item,hero,o)),s=scaleFor(item.id),log=longTools.has(item.id);
 const large=item.id==='arcade'||item.id==='treadmill';
 if(log){
   trs(pivot,-.113+.18*amt,.754-.54*amt,.601+.26*amt,s,s,s,-1.914+amt*.866,.08,.981-amt*1.26)
 }else{
   const y=1.055-gripAt(item,1).y*s;
   trs(pivot,.059*sin(sim*1.22),y-.81*amt,.057+.54*amt,s,s,s,.08-.27*amt,large?.05+amt*.74:.014+amt*.41,-.052+.37*amt)
 }
 grip.multiplyMatrices(body,pivot);
 for(const side of [-1,1]){
   const palm=gripAt(item,side).applyMatrix4(grip);
   const shoulder=V(side*.351,.36,0).applyMatrix4(body);
   const elbow=V(side*(log?.334:.436),log?.22-.09*amt:.578-.417*amt,log?.261:.047+amt*.25).applyMatrix4(body);
   People.art.arm(People.of(o,hero,{},true),null,side,shoulder,elbow,palm,People.detail(o,hero),false,
     hero&&typeof BodyFacing!=='undefined'?-BodyFacing.yaw(o):o.a);
   model(grip,gripAt(item,side).x,gripAt(item,side).y,gripAt(item,side).z,.193,.178,.183,coal)
 }
 shapeAt(grip,item);
 return true
}
function hand(supply=null){
 for(const b of handMeshes)b.count=0;
 hcam.aspect=W/H;hcam.updateProjectionMatrix();
 const ink=(m,c,t=0)=>{
   const b=t===7?bright:hard;
   if(b.count>=b.instanceMatrix.count)return;
   b.setMatrixAt(b.count,m);b.setColorAt(b.count++,col.setHex(c))
 };
 const item=supply||ArenaKit.current(),size=clamp(hcam.aspect/1.42,.56,1);
 glowHand.intensity=.026;glowHand.color.setHex(0xffde98);glowHand.position.set(0,-.07,-.374);
 if(supply)firstSupply(supply,ink,size);
 else if(cast){
   const base=V(.226,-.239,-.365),tip=V(.091,-.026,-1.07);
   beam(base,tip,.028,coal,0,ink);
   beam(base,V(.18,-.167,-.581),.041,gold,7,ink);
   beam(V(.219,-.255,-.372),V(.378,-.429,-.167),.109,steel,0,ink)
 }else if(!item)firstFists(ink,size);
 else if(firearms[item.id])firstGun(item,ink,size);
 else if(smallItems[item.id])firstSupply(item,ink,size);
 else{
   const id=item.id,log=longTools.has(id),q=swingAmount(striking(item,true)),beat=.007*sin(player.step)*clamp(player.speed*.28);
   const s=(log?.459*size:id==='chair'?.535*size:id==='laptop'?.79*size:id==='arcade'?.323*size:.356*size);
   const a=size*.219;
   if(log){
     trs(grip,a+.062-q*.366,-.045+beat+.131*q,-.68-q*.091,s,s,s,.31+.71*q,.023,.96-1.38*q)
   }else{
     const top=({arcade:.56,treadmill:.608,pingpong:.305,chair:.445,laptop:.261})[id]||.312;
     trs(grip,.14*size-q*.262,-.307+beat-.424*top*size+.264*q,-.686-.212*q,s,s,s,-.285+.408*q,.185+.467*q,.091-q*.334)
   }
   for(const side of [-1,1]){
     const palm=gripAt(item,side).applyMatrix4(grip),elbow=V(.31*size*side,-.347,-.246);
     const wrist=elbow.clone().lerp(palm,.694);
     beam(elbow,wrist,.115,player.palette||gold,0,ink,.131);
     beam(wrist,palm,.095,steel,0,ink);
     ink(trs(pivot,palm.x,palm.y,palm.z,.119,.105,.13,.18*side,.16),coal);
     for(let i=0;i<3;i++)ink(trs(pivot,palm.x+.033*(i-1),palm.y+.045,palm.z-.031,.028,.039,.071,0,.187),ivory)
   }
   shapeAt(grip,item,ink)
 }
 for(const b of handMeshes){b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true}
 renderer.clearDepth();renderer.render(hands,hcam)
}
function drawFloat(c){
 const t=nowTime(),bite=t>=c.bite,rat=clamp((t-c.at)/420);
 const a=atan2(c.x-player.x,player.z-c.z),X=sin(a),Z=-cos(a);
 const ang=V(player.x-Z*.39,player.y+.948,player.z+X*.39);
 const tip=V(ang.x+X*2.4,player.y+1.87+.36*sin(rat*PI),ang.z+Z*2.4);
 if(modeCam===0){
   // Hands and world use different projections. Start the world-space
   // fishing line exactly at the tip of the first-person rod.
   hcam.aspect=W/H;hcam.updateProjectionMatrix();hcam.updateMatrixWorld();
   camera.updateMatrixWorld();
   tip.set(.091,-.026,-1.07).project(hcam).unproject(camera)
     .sub(camera.position).normalize().multiplyScalar(1.4).add(camera.position)
 }
 const float=tip.clone().lerp(V(c.x,c.y+(bite?.056:.185)+sin(sim*(bite?18:5))*.046,c.z),rat);
 float.y+=sin(PI*rat)*1.68;
 if(modeCam!==0){
   beam(ang,tip,.035,coal);beam(ang,ang.clone().lerp(tip,.24),.053,gold);
   for(const i of [-1,1]){
     const shoulder=V(player.x-.344*Z*i,player.y+1.21,player.z+.344*X*i);
     const elbow=shoulder.clone().add(V(.15*X,-.213,.15*Z));
     People.art.arm(People.of(player,true,{},true),null,i,shoulder,elbow,ang.clone().lerp(tip,.09-i*.042),0,true,player.a)
   }
 }
 beam(tip,float,.011,ivory,7);
 dyn.add(trs(art,float.x,float.y,float.z,.117,.342,.116),bite?gold:0xfe7141,7);
 dyn.add(trs(art,float.x,float.y+.069,float.z,.13,.086,.13),ivory,7);
 if(rat===1)AnglingArt.ring(c.x,c.y+.076,c.z,.51+.29*sin(sim*.97)**2,bite?gold:0x78e2d8,18,true)
}
