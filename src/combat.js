let guard=null,gate='',difficulty=1,hasControl=false;
const hexColor=c=>'#'+c.toString(16).padStart(6,'0');
function enemyCenter(n){return n.giant?GiantArt.center(n):V(n.x,n.y+n.height*(n.kind==='seer'?.71:n.kind==='king'?.52:.55),n.z)}
function floatLabel(o,s,c,life=.68,em=false){
 if(labels.length>=56)labels.shift();
 labels.push({x:o.x,y:o.y+.33,z:o.z,text:s,c,age:0,life,drift:rr(-.58,.58),em})
}
function closestEnemy(o,range,skip=[]){
 let best=null,m=range;
 for(let n of monsters){
   if(n.dead||n.spawn>.23||skip.includes(n))continue;
   const d=hypot(n.x-o.x,n.z-o.z,n.y+n.height*.49-o.y)-n.radius;
   if(d<m){m=d;best=n}
 }
 return best
}
function trace(a,b,c,t=.127,w=.037){if(rays.length>145)rays.shift();rays.push({a:a.clone(),b:b.clone(),c,left:t,life:t,w})}
// Use the same moving landmarks as the animated dragon. Keeping the jaw,
// neck and ribcage separate leaves the air between a raised head and a wing clear.
function dragonVolumes(n,visit){
 const a=DragonArt.features(n),h=n.height;
 visit(a.a,h*.166,false);visit(a.b,h*.127,false);visit(a.c,h*.148,false);
 visit(a.shoulder,h*.258,false);visit(a.chest,h*.247,false);visit(a.hip,h*.197,false);
 visit(a.heart,h*.083,true)
}
function dragonHit(n,origin,v,limit,expand){
 let d=Infinity,crit=false;
 const speed2=v.lengthSq();
 if(!speed2)return null;
 dragonVolumes(n,(q,size,weak)=>{
   const dx=q.x-origin.x,dy=q.y-origin.y,dz=q.z-origin.z,r=size+expand+.04;
   const b=dx*v.x+dy*v.y+dz*v.z,c=dx*dx+dy*dy+dz*dz-r*r;
   const disc=b*b-speed2*c;
   if(disc<0||b<0&&c>0)return;
   const t=max(.04,(b-sqrt(disc))/speed2);
   if(t>=d||t>limit+.08)return;
   d=t;crit=weak
 });
 return Number.isFinite(d)?{n,d,p:origin.clone().addScaledVector(v,d),crit}:null
}
function hitRay(origin,v,limit,expand=0){
 const hits=[];
 for(let n of monsters.concat(OrbWild.list)){
   if(n.dead||n.captured||n.spawn>.24)continue;
   if(n.dragon){const hit=dragonHit(n,origin,v,limit,expand);if(hit)hits.push(hit);continue}
   if(n.giant){const hit=GiantArt.hit(n,origin,v,limit,expand);if(hit)hits.push(hit);continue}
   let q=enemyCenter(n),dx=q.x-origin.x,dy=q.y-origin.y,dz=q.z-origin.z;
   let w=n.radius+expand+.14,h=n.height*(n.kind==='king'?.408:.547)+expand+.125;
   const ix=1/(w*w),iy=1/(h*h),a=(v.x*v.x+v.z*v.z)*ix+v.y*v.y*iy;
   const b=((dx*v.x+dz*v.z)*ix+dy*v.y*iy),c=(dx*dx+dz*dz)*ix+dy*dy*iy-1;
   let disc=b*b-a*c;
   if(disc<0||b<0&&c>0)continue;
   const d=max(.04,(b-sqrt(disc))/a);
   if(d>limit+.08)continue;
   const p=origin.clone().addScaledVector(v,d);
   let crit=n.kind==='king'?abs(p.y-q.y)<n.height*.105&&hypot(p.x-q.x,p.z-q.z)>1.3&&abs((p.x-q.x)*cos(n.a)-(p.z-q.z)*sin(n.a))<2.41:p.y>n.y+n.height*.775;
   hits.push({n,d,p,crit});
 }
 return hits.sort((a,b)=>a.d-b.d);
}
function wound(n,amount,source='direct',crit=false,pt){
 if(!n||n.dead||n.captured||n.spawn>.24)return;
 if(n.wild)return OrbWild.hurt(n,amount);
 const g=guard;
 if(n.kind==='king'){
  if(n.molting>0)amount*=.16;
  else if(source==='shell')amount*=1.37;
  else amount*=crit?.76:.83;
 }
 amount=max(1,round(amount));
 n.hp=max(0,n.hp-amount);n.hurt=.114;
 if(source!=='flood'){n.provoke=g.time+4.46;g.engaged=true;g.lastFight=g.time}
 hitTick=now+.149;
 if(source!=='flood')g.hits++;
 g.lastTarget=n;g.tag=1.65;
 const p=pt||enemyCenter(n);
 if(source!=='flood'||n.hp===0)floatLabel(p,String(amount)+(crit?'!':''),crit?'#ffe34a':source==='flood'?'#78ecff':'#ffffff',.61,crit);
 for(let j=0;j<(crit?5:2);j++)spark(p,rr(1.6,4.3),crit?0xffd448:0xd2faff);
 if(n.hp>0){
  if(n.kind==='king'&&n.phase===1&&n.hp<n.top*.49){
    if(n.dragon)return Emberwing.breakShell(n);
    n.phase=2;n.wind=0;n.timer=2.09;n.molting=1.91;g.alarm='沉钟正在蜕甲';g.alarmTime=1.93;g.alarmDetail='短暂减伤 · 立刻离开红圈';
    g.enemyBreak+=monsterStrike(V(n.x,n.y+3.4,n.z),9.8,16);
    const c=vehicle||player;
    warnAt(n,c.x,c.y,c.z,5.2,1.69,23,'flare');
    for(let side of [-1,1])spawnMob('moth',n.x+side*7,n.z+2);
    sfx('fall');ring(enemyCenter(n),32,0xff7032,.91)
  }
  return;
 }
 n.dead=true;OrbTeam.reward(n);g.kills++;g.waveKills++;g.streak=now<g.chainEnd?g.streak+1:1;g.best=max(g.best,g.streak);g.chainEnd=now+3.21;
 plusLife(g,g.drain);const family=n.dragon?'dragon':n.kind;g.kinds[family]=(g.kinds[family]||0)+1;
 if(n.dragon)Emberwing.slain(n);
 award(n.dragon?16200:n.kind==='king'?12500:fauna[n.kind][7]*13,'驱散 '+(n.name||fauna[n.kind][0]));
 const center=enemyCenter(n),isKing=n.kind==='king';
 if(!n.captain)dropsFor(n);
 for(let i=0;i<(isKing?80:11);i++){
   let a=i*2.37;
   chip(center.x+rr(-.4,.4)*n.radius,center.y,center.z+rr(-.4,.4)*n.radius,sin(a)*rr(1,6),rr(1.2,6),cos(a)*rr(1,6),rr(.141,.347)*min(4,n.radius+.2),n.dragon?[0x281c35,0xd64524,0xffac40][i%3]:fauna[n.kind][8+i%3],i%3===2?7:5,1,1.15,.76,1,0)
 }
 ring(center,n.height*1.61,n.dragon?0xff6442:fauna[n.kind][10],.35);tone(270,76,.163,.085,'triangle');
 if(n.kind==='glob'&&!n.small&&!g.ended&&!n.captain&&monsters.length<19){
  g.quota+=2;
  for(let v of [-1,1])spawnMob('web',n.x+v*.774,n.z-v*.531,.68,true)
 }
 if(n.captain){if(g.phase==='infinite'){g.boss=null;g.alarm=n.dragon?'天火散去':'巨兽退潮';g.alarmDetail='战斗继续 · 援助已抵达';g.alarmTime=2.2;dropAt(n,'med');dropAt(n,'plan',50);dropAt(n,'burst');syncGuard()}else finishChallenge(n)}
}
function blastAt(p,dmg,r,color,source,primary=null){
 if(source!=='nova')splashCatch(p,r);
 ring(p,r*2.07,color,.37);
 for(let n of monsters.concat(OrbWild.list)){
  if(n.dead||n.captured)continue;
  let v=enemyCenter(n),d=n.giant?GiantArt.gap(n,p):max(0,v.distanceTo(p)-n.radius);
  if(n.dragon)dragonVolumes(n,(q,size)=>{const gap=max(0,q.distanceTo(p)-size);if(gap<d){v=q;d=gap}});
  if(d<r||n===primary)wound(n,dmg*(1-.43*clamp(d/r)),source,n===primary,v);
 }
 for(let i=0;i<13;i++)spark(p,rr(1,7),color);
 if(source==='shell'||source==='jet'){
  const num=strain(p,r*.62,7.4,true);
  if(num)award(num*14,'掩体破坏');
  shaking=max(shaking,.066);sfx('impact',.56);
  for(let i=0;i<5;i++)smoke(p.x,p.y,p.z,rr(-1,1),rr(.42,2),rr(-1,1),rr(1.94,4.9),rr(.34,.82),i<3?0xffb738:0xff6242,.68)
 }
}
function relief(){
 if(!guard||guard.free)return;
 if(!vehicle&&neighbor?.rescuedDown>0){
  neighbor.rescuedDown=0;neighbor.vital=neighbor.life;neighbor.down=0;neighbor.wave=1.41;guard.aided++;if(typeof cityFeat==='function')cityFeat('rescue',1);
  const gain=plusLife(guard,13,'救援');toast('援助成功'+(gain?' · 生命 +'+gain:''));sfx('chime');return
 }
 if(!vehicle&&!neighbor&&!buddy){toast('靠近蓝色标记的市民可邀请同行');return}
 greet();if(buddy)guard.aided++
}
function pulseGuard(){
 const g=guard;if(!g||g.pulse>0||paused||g.free)return;
 const c=vehicle||player,p=V(c.x,c.y+1,c.z);
 const R=8.2;g.pulse=7*g.coolFactor;g.safe=max(.89,g.safe);
 blastAt(p,26+g.level*4.6,R,0x70eaff,'pulse');
 for(const n of monsters){
   if(n.dead||blip(n,c)>R+n.radius||n.kind==='king')continue;
   const d=max(.1,blip(n,c));
   n.kx=(n.x-c.x)*14/d;n.kz=(n.z-c.z)*14/d;n.frozen=.93;n.wind=0;n.timer=1.12;
 }
 for(let h of hazards)if(blip(h,c)<5.3&&!h.boss)h.dead=true;
 for(let i=0;i<37;i++){
   let a=i*TAU/37;
   spark(V(p.x+3.1*sin(a),p.y,p.z+3.1*cos(a)),6.45,0x56eaff)
 }
 strain(p,2.07,4.6,true);sfx('vortex',.77);shaking=.085
}
function fireGuard(x,y){
 const g=guard;if(!g||paused||gate||cool>0||g.reload>0||g.finish>0)return;
 if(g.clip<=0){refill();return}
 const a=g.gear,k=g.path,rig=vehicle?.support,bonus=(g.buff>0?1.45:1)*(rig>=0?rigs[rig].mult:1);
 const origin=camera.position,v=V(x/W*2-1,1-y/H*2,.15).unproject(camera).sub(origin).normalize();
 const emit=V(.33,-.27,.16).unproject(camera).sub(origin).normalize().multiplyScalar(.78).add(origin);
 if(vehicle&&!modeCam)emit.set(vehicle.x,vehicle.y+1.39,vehicle.z).addScaledVector(v,1.61);
 const energy=k==='rail'||k==='arc'||k==='glaze';
 const streak=g.time-(g.lastCast??-10)<.24;
 g.stacked=streak?min(5,(g.stacked||0)+1):0;g.lastCast=g.time;
 g.shots++;StreetRelations.report(g,k==='shell'||!!vehicle);if(!g.rushMode)g.clip--;cool=a.interval*(k==='rapid'?1-.044*g.stacked:1);g.flash=.081;kick=energy?.23:k==='shell'?.89:.51;
 if(ac&&soundOn)TownSound.tool(k);
 tone(energy?731:k==='bolt'?1090:471,energy?396:86,energy?.11:.166,.072,k==='bolt'?'sine':'triangle');
 if(!energy)hiss(k==='shell'?1400:2750,187,k==='shell'?.231:.098,.125);
 if(k==='shell')tone(141,37,.246,.21,'sine');
 const hitOne=(dir,lead,idx)=>{
  const weight=energy||k==='rift'||k==='orbit'?0:k==='shell'?6.3:k==='bolt'?4.6:2.55;
  const {wall,hits}=gameCast(origin,dir,220,weight,k==='shell'?.374:lead&&touchUI&&!mouseMode?.28:energy?.088:0,true,k==='bolt');
  const front=hits[0],spot=front?front.p:wall.p;
   if(lead&&typeof catchOnRay==='function'&&catchOnRay(origin,dir,front?.d||wall.d,a,emit))return;
   if(!front&&!wall.o){
      if(!weight)trace(emit,spot,a.color,.158,.065);
      else fadeCast(emit,spot,a.color,weight,wall.d,k==='shell'?.85:k==='bolt'?.55:.32);
      return
   }
   if(!front&&wall.o?.type==='citizen'){
     if(lead)StreetDamage.knock(wall.o,dir);
     trace(emit,spot,a.color,.095,.04);
     return
   }
   const streetCar=!front&&lead&&wall.o?.type==='car'?wall.o:null;
   if(streetCar&&(k==='rift'||k==='glaze'))StreetDamage.strike(streetCar,spot,a.hit*.733);
   if(k==='rift'){
     let pos=front?enemyCenter(front.n):spot;
      if(!inPlaySpace(pos)){trace(emit,spot,a.color,.19,.076);return}
     trace(emit,pos,a.color,.22,.111);
     singularity(pos,{dmg:a.hit*bonus,r:5.1+a.rank*.452});
     ring(pos,7.7,a.color,.4);tone(248,49,.77,.18);return
   }
   if(k==='orbit'){
     const p=front?enemyCenter(front.n):spot;
     for(let i of [-1,1]){
       const time=i>0?.64:.412;
       const P=V(p.x+i*5,p.y+19.4,p.z-i*3.31);
       podShots.push({start:P,end:p.clone(),p:P.clone(),time,life:time,h:4.7,dmg:a.hit*bonus*.5,r:2.5+a.rank*.27,c:a.color,tgt:front?.n,lock:true,streetCar})
     }
     trace(emit,p,a.color,.105,.028);ring(p,5.92,0xffac36,.54);tone(1478,656,.41,.069);return
   }
   if(k==='glaze'){
     let radius=3.6+a.rank*.23;
     blastAt(spot,a.hit*bonus,radius,a.color,'ice',front?.n);
     for(let n of monsters)if(!n.dead&&n.kind!=='king'&&blip(n,spot)<radius+n.radius){
        n.frozen=n.captain?.33:.864;n.timer=max(n.timer,.36)
     }
     if(!front&&wall.o)strain(spot,.51+.29*a.rank,4.51,true);
     for(let i=0;i<7;i++){let u=TAU*i/7;chip(spot.x+sin(u)*1.4,spot.y+.5,spot.z+cos(u)*1.4,sin(u)*1.94,3.88,cos(u)*1.94,.31,i%2?0x62eeff:0xd3fdff,7,2,.73,3.62,.65,1.23)}
     trace(emit,spot,a.color,.15,.092);tone(1301,2094,.11,.063);return
   }
  if(k==='shell'){
    const time=clamp(origin.distanceTo(spot)/82,.17,.87);
    podShots.push({start:emit,end:spot.clone(),p:emit.clone(),time,life:time,h:0,weight,span:front?.d??wall.d,dmg:a.hit*bonus,r:3.85+a.tier*.644+(g.rushMode?2.25:0),c:a.color,tgt:front?.n,streetCar});
    return
  }
  let end=spot;
  if(front){
    let count=k==='bolt'?min(2+a.tier,hits.length):1;
    for(let j=0;j<count;j++){
     const h=hits[j],crit=h.crit||nextRoll()<g.crit;let val=a.hit*bonus*(crit?2:1);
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
       chain.push(b);const next=enemyCenter(b);sparkArc(from,next,a.color);wound(b,a.hit*bonus*.64,'arc');from=next
     }
    }
    if(rig===3&&lead)blastAt(front.p,a.hit*.38,4.1,0xff9542,'jet');
    else if(lead&&(a.crowns>=3&&(k==='bolt'||k==='fan'||g.shots%5===0)||k==='storm'&&g.shots%5===0)){
       blastAt(front.p,a.hit*(k==='storm'?.79:k==='bolt'?.29:.225),2.14+a.crowns*.68,a.color,'burst');
       if(a.crowns>=4)strain(spot,a.crowns*.423,5,true)
    }
  }else if(wall.o&&lead){
    const c=wall.o;
    if(c.type==='car'){
      StreetDamage.strike(c,spot,a.hit*.733)
    }else{
     const tierForce=.17*a.crowns*(1+.17*a.crowns),r=(k==='bolt'?1.38:energy?.482:k==='fan'?1.43:.54)+tierForce+(g.rushMode?.83:0);
     const count=(r<1.06&&k!=='storm'||k==='pulse'&&!g.rushMode)?smallHit(c,spot,r):strain(spot,k==='storm'&&g.shots%5===0?r+1.49:r,3.6,true);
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
 if(k==='fan'){
   for(let b=1;b<a.pellets;b++){
    const offset=(b%2?1:-1)*ceil(b*.5)*.049;
    hitOne(V((x/W*2-1)+offset/max(.44,camera.aspect*.66),1-y/H*2+.034*sin(3.921*b),.15).unproject(camera).sub(origin).normalize(),false,b)
   }
 }
 if(!g.clip)refill()
}
function sparkArc(from,to,color){
 let a=from;
 for(let i=1;i<=6;i++){
    let b=i===6?to:from.clone().lerp(to,i/6).add(V(rr(-.287,.287),rr(-.252,.252),rr(-.222,.222)));
    trace(a,b,color,.212,.083);trace(a,b,0xc8ffff,.132,.044);a=b
 }
}
function battleEffects(t){
 const g=guard;
 for(let i=rays.length-1;i>=0;i--)if((rays[i].left-=t)<=0)rays.splice(i,1);
 for(let i=labels.length-1;i>=0;i--)if((labels[i].age+=t)>labels[i].life)labels.splice(i,1);
 for(let j=podShots.length-1;j>=0;j--){
   const m=podShots[j];m.life-=t;
   if(m.lock&&m.tgt&&!m.tgt.dead)m.end.lerp(enemyCenter(m.tgt),min(1,t*16));
   if(m.life<=0){
     if(m.streetCar&&!m.streetCar.dead&&blip(m.end,m.streetCar)<m.streetCar.def.d*.5+.41)
       StreetDamage.strike(m.streetCar,m.end,m.dmg,true);
     if(m.heavy){detonate(m.end,m.r*.938,13.1);ring(m.end,m.r*2.21,0x52deff,.47)}
     blastAt(m.end,m.dmg,m.r,m.c,m.heavy?'pulse':'shell',m.tgt&&!m.tgt.dead&&blip(m.end,m.tgt)<m.r+m.tgt.radius?m.tgt:null);
     podShots.splice(j,1);continue
   }
   const q=1-m.life/m.time;let p=m.p.clone();m.p.lerpVectors(m.start,m.end,q);m.p.y+=m.weight?curveFX(m.span,q,m.weight):m.h*q*(1-q)*4;
   trace(p,m.p,0xffb346,.11,.099)
 }
 if(g.reload>0){
   g.reload=max(0,g.reload-t);
   if(g.reload===0){g.clip=g.gear.cap;tone(552,899,.103,.078,'sine')}
 }
 for(const k of ['buff','flash','tripCD','safe','pulse','hurt','tag','xpFlash','alarmTime','pickFor','bloom','tipLeft','medic','chain'])g[k]=max(0,(g[k]||0)-t);
 if(g.lastHit+7.9<g.time)g.ward=min(g.maxWard,g.ward+t*2.62)
}
function drawShots(){
 for(let l of rays){
   const d=l.b.clone().sub(l.a),v=l.a.clone().lerp(l.b,.5),r=l.w*clamp(l.left/l.life,.23,1);
   drops.add(trs(m1,v.x,v.y,v.z,r,d.length(),r,atan2(d.x,d.z),atan2(hypot(d.x,d.z),d.y)),l.c,7);
 }
 for(const p of podShots){ridges.add(trs(m1,p.p.x,p.p.y,p.p.z,.33,.33,.33,sim,sim),0xffc955,7);billboard(p.p.x,p.p.y,p.p.z,1.5,0xff9145,.88,3)}
}
function hurtHero(value,x,z,kind){
 const g=guard;if(!g||g.free||g.rushMode||g.safe>0||g.finish>0||g.hp<=0)return;
 const c=vehicle||player;
 const damage=max(1,round(value*g.setting.harm*(g.loop===0&&g.wave<3?(g.wave===1?.57:.8):1)));
 g.lastHit=g.time;g.safe=.49;g.hurt=.58;g.hurtAngle=atan2(x-c.x,-(z-c.z));g.received+=damage;g.from=kind;
 shaking=max(shaking,.072);sfx('bonk',.64);
 if(vehicle){damageHull(vehicle,damage);return}
 const absorbed=min(damage,g.ward);g.ward-=absorbed;
 g.hp=max(0,round(g.hp-(damage-absorbed)));
 if(g.hp<=0)g.ended='lost'
}
function hurtPeople(x,z,r,amount){
 for(const n of crowd){
  if(n.seated||n.rescuedDown>0||hypot(x-n.x,z-n.z)>r)continue;
  n.vital=max(0,n.vital-amount);
  if(n.vital===0){n.rescuedDown=13;n.down=13;n.follow=false;if(buddy===n)buddy=null}
  else {n.panic=2.45;n.wave=0}
 }
 for(const c of cars)if(c!==vehicle&&!c.dead&&hypot(c.x-x,c.z-z)<r+1.43){
  StreetDamage.strike(c,V(x,c.y+c.def.h*.49,z),amount*1.22)
 }
}
function bystanders(t){
 const g=guard;
 for(const n of crowd)if(n.rescuedDown>0){
  n.rescuedDown-=t;if(n.rescuedDown<=0){n.vital=ceil(n.life*.5);n.down=0;n.panic=2.4}
 }
 if(buddy&&!buddy.seated&&g.medic===0&&blip(buddy,vehicle||player)<9&&g.hp<g.maxHP){
  const aid=plusLife(g,5,'援护');if(aid)floatLabel(buddy,'援护 +'+aid,'#62ffb2');g.medic=5.84
 }
 for(const c of cars)if(!c.dead)smokeDamage(c,t);
 if(vehicle?.rig)smokeDamage(vehicle,t)
}
