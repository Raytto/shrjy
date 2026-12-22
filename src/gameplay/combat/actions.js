function fireGuard(x,y){
 const g=guard;if(!g||paused||gate||RaceProtection.banned()||cool>0||g.reload>0||g.finish>0)return;
 if(SchoolGuard.banned(vehicle||player))return;
 if(Online.active&&(!Online.canFire()||!FieldNet.ready(g)))return;
 if(g.clip<=0){refill();return}
 const a=g.gear,k=g.path,rig=vehicle?.support,bonus=(g.buff>0?1.45:1)*(rig>=0?rigs[rig].mult:1);
 const shot=streetShot(k),world=shot.gear;
 const origin=camera.position,v=V(x/W*2-1,1-y/H*2,.15).unproject(camera).sub(origin).normalize();
 const emit=V(.33,-.27,.16).unproject(camera).sub(origin).normalize().multiplyScalar(.78).add(origin);
 if(Online.arena&&!vehicle)ArenaLoot.muzzle(emit,k);
 if(vehicle&&!modeCam)emit.set(vehicle.x,vehicle.y+1.39,vehicle.z).addScaledVector(v,1.61);
 SchoolGuard.muzzle(emit,vehicle||player);
 const energy=k==='rail'||k==='arc'||k==='glaze';
 const streak=g.time-(g.lastCast??-10)<.24;
 g.stacked=streak?min(5,(g.stacked||0)+1):0;g.lastCast=g.time;
 g.shots++;StreetRelations.report(g,k==='shell'||!!vehicle);if(!g.rushMode)g.clip--;cool=a.interval*(k==='rapid'?1-.044*g.stacked:1);g.flash=.081;kick=energy?.23:k==='shell'?.89:.51;
 if(ac&&soundOn)TownSound.tool(k);
 tone(energy?731:k==='bolt'?1090:471,energy?396:86,energy?.11:.166,.072,k==='bolt'?'sine':'triangle');
 if(!energy)hiss(k==='shell'?1400:2750,187,k==='shell'?.231:.098,.125);
 if(k==='shell')tone(141,37,.246,.21,'sine');
 let sent=true;
 const hitOne=(dir,lead,idx)=>{
  const weight=energy||k==='rift'||k==='orbit'?0:k==='shell'?6.3:k==='bolt'?4.6:2.55;
  const shooter=vehicle||player;
  const {wall,hits,rival,alarm}=gameCast(origin,dir,220,weight,k==='shell'?.374:lead&&touchUI&&!mouseMode?.28:energy?.088:0,true,k==='bolt',Online.active&&lead,shooter);
  // A flinch cannot swallow a piercing round, a blast or a duel hit.
  const burst=lead&&(a.crowns>=3&&(k==='bolt'||k==='fan'||g.shots%5===0)||k==='storm'&&g.shots%5===0);
  const through=burst||rig===1||rig===3||k==='bolt'||k==='arc'||k==='shell'||k==='glaze'||k==='rift'||k==='orbit';
  const stop=alarm&&!rival&&!through;
  const front=stop?null:hits[0],spot=stop?V(alarm.x,alarm.y,alarm.z):front?front.p:wall.p;
  if(lead&&!stop&&!front&&wall.o?.parcel)shot.parcel=wall.o.parcel;
   // Resolve the boundary before sending any target, effects or damage.
   // Empty space beyond the campus is protected along the path as well.
   const blocked=SchoolGuard.intercept(emit,rival?.p||spot,stop?alarm.actor:(rival&&Online.peers?.get(rival.id))||rival||front?.n||wall.o,shooter)||
      (!rival&&front&&(k==='rift'||k==='orbit')&&SchoolGuard.intercept(emit,enemyCenter(front.n),front.n,shooter));
   if(blocked){
     if(Online.active&&lead){sent=FieldNet.fire(k,blocked.p,null,null,true);if(!sent)return}
     trace(blocked.from,blocked.p,a.color,.135,.042);return
   }
   // The reticle can be several metres behind a shoulder or a driver.
   // Cast the actual firing line too, especially along an outer corner.
   if(RaceProtection.active()){
     const c=vehicle||player;
     const h=RaceProtection.line({x:c.x,y:c.y+1.42,z:c.z},rival?.p||spot,k==='shell'?.375:.015)||
       (!stop&&!rival&&!front&&wall.shield)||
       (Online.active&&RaceWard.radius(k)&&RaceProtection.contact(rival?.p||spot,RaceWard.radius(k)));
     if(h){
       const at=V(h.p.x,h.p.y,h.p.z);
       if(Online.active&&lead){sent=FieldNet.fire(k,at);if(!sent)return}
       trace(emit,at,a.color,.155,.045);RaceProtection.flash(h);return
     }
   }
   if(Online.active&&lead){
     if(rival){
       sent=FieldNet.fire(k,rival.p,null,rival.id);if(sent)trace(emit,rival.p,a.color,.135,.042);
       return
     }
     sent=stop?FieldNet.fire(k,spot,null,null,true):FieldNet.fire(k,spot,front?.n);if(!sent)return;
     if(!stop&&RubbleNet.shoot(origin,dir,front?.d??wall.d,k==='shell'?5:k==='glaze'?3.8:0)){
       trace(emit,spot,a.color,.135,.042);return
     }
   }
   if(alarm&&!rival)CityLife.alarmHit(alarm,shooter);
   if(stop){trace(emit,spot,a.color,.095,.04);return}
   if(lead&&typeof catchOnRay==='function'&&catchOnRay(origin,dir,front?.d||wall.d,a,emit))return;
   if(!front&&!wall.o){
      if(!weight)trace(emit,spot,a.color,.158,.065);
      else fadeCast(emit,spot,a.color,weight,wall.d,k==='shell'?.85:k==='bolt'?.55:.32);
      return
   }
   if(!front&&wall.o?.type==='citizen'){
     trace(emit,spot,a.color,.095,.04);
     return
   }
   const streetCar=!front&&lead&&wall.o?.type==='car'?wall.o:null;
   if(streetCar&&(k==='rift'||k==='glaze'))StreetDamage.strike(streetCar,spot,world.hit*.733);
   if(k==='rift'){
     let pos=front?enemyCenter(front.n):spot;
      if(!inPlaySpace(pos)){trace(emit,spot,a.color,.19,.076);return}
     trace(emit,pos,a.color,.22,.111);
     singularity(pos,{dmg:a.hit*bonus,r:5.1+a.rank*.452,shot});
     ring(pos,7.7,a.color,.4);tone(248,49,.77,.18);return
   }
   if(k==='orbit'){
     const p=front?enemyCenter(front.n):spot;
     for(let i of [-1,1]){
       const time=i>0?.64:.412;
       const P=V(p.x+i*5,p.y+19.4,p.z-i*3.31);
       if(SchoolGuard.intercept(P,p))continue;
       podShots.push({local:true,start:P,end:p.clone(),p:P.clone(),time,life:time,h:4.7,dmg:a.hit*bonus*.5,r:2.5+a.rank*.27,c:a.color,tgt:front?.n,hit:front?.n||wall.o,lock:true,streetCar,shot})
     }
     trace(emit,p,a.color,.105,.028);ring(p,5.92,0xffac36,.54);tone(1478,656,.41,.069);return
   }
   if(k==='glaze'){
     let radius=3.6+a.rank*.23;
     blastAt(spot,a.hit*bonus,radius,a.color,'ice',front?.n);
     for(let n of monsters)if(!n.dead&&n.kind!=='king'&&blip(n,spot)<radius+n.radius&&!SchoolGuard.target(n)){
        n.frozen=n.captain?.33:.864;n.timer=max(n.timer,.36)
     }
     if(!front&&wall.o)weaponStrain(spot,.51+.29*world.rank,4.51,shot);
     // The blast already releases cut road and earth geometry. Reserve the
     // emissive ice spikes for freezing a target, including props and vehicles.
     if(front||!wall.o?.terrain&&wall.o?.type!=='pave')for(let i=0;i<7;i++){let u=TAU*i/7;chip(spot.x+sin(u)*1.4,spot.y+.5,spot.z+cos(u)*1.4,sin(u)*1.94,3.88,cos(u)*1.94,.31,i%2?0x62eeff:0xd3fdff,7,2,.73,3.62,.65,1.23)}
     trace(emit,spot,a.color,.15,.092);tone(1301,2094,.11,.063);return
   }
  if(k==='shell'){
    const time=clamp(origin.distanceTo(spot)/82,.17,.87);
    podShots.push({local:true,start:emit,end:spot.clone(),p:emit.clone(),time,life:time,h:0,weight,span:front?.d??wall.d,dmg:a.hit*bonus,r:mortarRange(a)+(g.rushMode?2.25:0),c:a.color,tgt:front?.n,hit:front?.n||wall.o,streetCar,shot});
    return
  }
  let end=spot;
  if(front){
    let count=k==='bolt'?min(2+a.tier,hits.length):1;
    for(let j=0;j<count;j++){
     const h=hits[j];
     if(j>0){
       const edge=SchoolGuard.intercept(end,h.p,h.n);
       if(edge){end=edge.p;break}
     }
     const crit=h.crit||nextRoll()<g.crit;let val=a.hit*bonus*(crit?2:1);
     if(k==='rail'){
        g.beamTime=g.beam===h.n&&streak?min(1,(g.beamTime||0)+a.interval*1.72):0;
        g.beam=h.n;val*=1+g.beamTime*.61;
      }
      if(k==='fan')val*=clamp(1.15-h.d*.016,.42,1);
     wound(h.n,val,k,crit,h.p);end=h.p;
     if(k==='bolt'&&h.n.kind!=='king')h.n.frozen=h.n.kind==='shell'?.43:.89;
    }
    if(k==='arc'||rig===1){
     let chain=[front.n],from=front.p,limit=k==='arc'?2+floor(a.tier*.6):1;
     for(let j=0;j<limit;j++){
       const b=closestEnemy(from,9.82,chain);if(!b)break;
       const next=enemyCenter(b);
       const edge=SchoolGuard.intercept(from,next,b);
       if(edge){trace(from,edge.p,a.color,.135,.042);break}
       if(RaceProtection.flash(RaceProtection.line(from,next)))break;
       chain.push(b);sparkArc(from,next,a.color);wound(b,a.hit*bonus*.64,'arc');from=next
     }
    }
    if(rig===3&&lead)blastAt(front.p,a.hit*.38,4.1,0xff9542,'jet',null,shot);
    else if(burst){
       blastAt(front.p,a.hit*(k==='storm'?.79:k==='bolt'?.29:.225),2.14+a.crowns*.68,a.color,'burst');
       if(world.crowns>=4)weaponStrain(spot,world.crowns*.423,5,shot)
    }
  }else if(wall.o&&lead){
    const c=wall.o;
    if(c.type==='car'){
      StreetDamage.strike(c,spot,world.hit*.733)
    }else{
     const tierForce=.17*world.crowns*(1+.17*world.crowns),r=(k==='bolt'?1.38:energy?.482:k==='fan'?1.43:.54)+tierForce;
     const count=(r<1.06&&k!=='storm'||k==='pulse')?smallHit(c,spot,r,shot):weaponStrain(spot,k==='storm'&&g.shots%5===0?r+1.49:r,3.6,shot);
     if(count>0&&typeof dustOnHit==='function')dustOnHit(spot,c,count,a);
     if(count>0){award(count*8,'破拆');hitTick=now+.093}
    }
    for(let j=0;j<4;j++)spark(spot,rr(1,4.91),a.color)
  }
  if(weight&&origin.distanceTo(end)>82){
     const d=origin.distanceTo(end);
     let prev=emit;
     for(let j=1;j<=5;j++){
        const next=emit.clone().lerp(end,j/5);next.y+=curveFX(d,j/5,weight);
        trace(prev,next,a.color,k==='bolt'?.2:.085,k==='bolt'?.069:.042);prev=next
     }
  }else if(k==='arc')sparkArc(emit,end,a.color);else trace(emit,end,a.color,energy?.127:k==='bolt'?.2:.08,energy?.052+(g.beamTime||0)*.036:k==='bolt'?.069:.042);
 };
 hitOne(v,true,0);
 if(!sent){if(!g.rushMode)g.clip++;g.shots--;return}
 if(typeof CityLife!=='undefined')CityLife.alarmNoise?.(vehicle||player,'gun',k==='shell'||!!vehicle);
 afterShot();
 if(k==='fan'){
   for(let b=1;b<a.pellets;b++){
    const offset=(b%2?1:-1)*ceil(b*.5)*.049;
    hitOne(V((x/W*2-1)+offset/max(.44,camera.aspect*.66),1-y/H*2+.034*sin(3.921*b),.15).unproject(camera).sub(origin).normalize(),false,b)
   }
 }
 if(!g.clip)refill()
}
