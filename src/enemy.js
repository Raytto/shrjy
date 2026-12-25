function warnAt(n,x,y,z,r,t,damage,kind='impact',offset=0){
 const boss=n.kind==='king',loud=kind==='flare'||boss,src=enemyCenter(n);
 // Keep the record for the callers that attach a block or a dragon muzzle.
 const dead=SchoolGuard.crossing(src,{x,z});
 hazards.push({n,x,y,z,r,t,life:t,left:t+offset,damage,kind,boss,loud,dead,src,c:boss?0xff434d:kind==='spore'?0xff8c34:0xff6657})
}
function windUp(n,t){
 if(ac&&soundOn)TownSound.wind(n);n.windTotal=n.wind=t;n.atk++;n.act='wait';
}
// A warning can outlive the panel it hit. Both the bite and the flame
// recheck the first lot on their original line at the time of impact.
function creatureCoverStrike(origin,end,expected,power){
  if(Online.active||!expected?.creatureCover||expected.down)return 0;
  const v=V(end.x,end.y,end.z).sub(origin),d=v.length();
  if(!(d>.04)||SchoolGuard.crossing(origin,end,0,1,null,expected))return 0;
  const hit=scanRay(origin,v.normalize(),d+.18,false);
  if(hit.o?.parcel!==expected)return 0;
  return RubbleNet.lotHit(expected,hit.p,power)
}
// Resolve the actual first solid in reach. A wind-up belongs to that
// member, even if another attacker opens the way before contact.
function strikeObstacle(n,c,low=false,dash=false){
 if(n.dead||n.dragon||n.wind>0||!dash&&(n.turn>0||n.timer>0)||n.frozen>=.42||n.spawn>0)return false;
 const origin=enemyCenter(n),dx=c.x-origin.x,dz=c.z-origin.z;
 const reach=clamp(n.radius*1.29+.94,1.84,13.4);
 if(low)origin.y=n.y+.44;
 const aim=V(dx,0,dz),d=aim.length();
 if(d<.05)return false;
 aim.multiplyScalar(1/d);
 const h=scanRay(origin,aim,min(reach,d+.035),false,true,
   o=>o.falling||o.deck||o.type==='pave'||!o.draw.length||!(o.solid||o.lowSolid||o.roadLow));
 // Campus walls come from the terrain ray, even above the ground.
 const coverLot=n.kind==='web'&&!Online.active&&h.o?.parcel?.creatureCover?h.o.parcel:null;
 if(!h.o||h.o.terrain&&!coverLot||h.o.type==='pave'||h.o.deck)return false;
 const r=clamp(.245*n.height+.263*n.radius,.49,6.2);
 const t=dash?.083:clamp(.39+.12*r,.44,1.07);
 if(dash)n.turn=0;
 n.a=n.heading=atan2(dx,dz);n.think=t+.05;
 windUp(n,t);n.act='bash';n.timer=t+.88+min(.85,r*.17);
 n.tx=h.p.x;n.tz=h.p.z;
 warnAt(n,h.p.x,h.p.y-.4,h.p.z,r,t,0,'bite');
 Object.assign(hazards.at(-1),{block:h.o,coverLot,contact:{origin,aim,d:h.d,x:n.x,y:n.y,z:n.z}});
 return true
}
function beginAttack(n,c){
 if(strikeObstacle(n,c)||!n.flying&&strikeObstacle(n,c,true))return;
 const g=guard,k=n.kind,boss=k==='king',harm=fauna[k][6]*(n.elite?1.36:1);
 const high=c.y-n.y>3.15,range=n.d;
 const wide=vehicle?1:0;
 if(k==='web'&&(abs(c.y-n.y)>max(1.41,n.height*.93)||range>(n.giant?.reach??fauna.web[5])+(vehicle&&c===vehicle?1.5:0)))return;
 if(boss){
  const a=n.atk%3,enraged=n.phase===2;
  windUp(n,1.18);n.timer=enraged?2.09:2.92;
  if(a===0&&range<17&&!high){
    warnAt(n,n.x,n.y,n.z,enraged?16:13,1.4,harm,'stomp');
    g.alarm='钳击震荡';g.alarmDetail='离开巨兽脚下的红圈'
  }else{
    const count=a===1?3:enraged?5:3;
    const face=atan2(c.x-n.x,c.z-n.z);
    for(let j=0;j<count;j++){
     const offset=j===0?0:(j%2===1?1:-1)*ceil(j/2)*6.43;
     let aX=c.x+cos(face)*offset,aZ=c.z-sin(face)*offset;
     warnAt(n,aX,c.y,aZ,(enraged?4.61:4.11)+wide,1.66,harm*(a===1?.8:.7),'flare',j*(enraged?.13:.23));
    }
    g.alarm=a===1?'深海齐鸣':'裂潮陨落';g.alarmDetail='移动躲开红色落点'
  }
  g.alarmTime=1.13;tone(127,42,.69,.14,'triangle');return
 }
 if(k==='ram'&&!high&&range>2.9){
  windUp(n,.83);n.act='dash';n.tx=c.x;n.tz=c.z;n.timer=3.62;return
 }
 if(k!=='web'&&(k==='moth'||k==='seer'||high||range>(n.giant?.reach??fauna[k][5])+1)){
   const time=high?1.75:k==='seer'?1.49:1.28;
   windUp(n,.67);n.timer=high?4.7:k==='seer'?3.61:3.46;
   warnAt(n,c.x,c.y,c.z,(k==='seer'?3.21:1.99)+wide,time,harm,'spore');
   if(k==='seer')for(const a of [-1,1])warnAt(n,c.x+a*4.59,c.y,c.z,2.12+wide,time+.25,harm*.65,'spore',.166);
   return
 }
 let t=k==='shell'?1.16:k==='pup'?.515:.76;
 windUp(n,t);n.timer=k==='shell'?3.4:k==='pup'?2.06:2.43;
 if(k==='shell'){
   warnAt(n,c.x,c.y,c.z,4.33+wide,t,harm,'stomp');
 }else{
   n.act='bite';n.tx=c.x;n.tz=c.z;
   warnAt(n,c.x,c.y,c.z,(k==='web'?1.69:k==='glob'?2.47:k==='ram'?2.61:1.854)+wide,t,harm,'bite')
 }
}
function tickHazards(t,c){
 for(let i=hazards.length-1;i>=0;i--){
  const h=hazards[i],k=h.n.kind;
  if(h.dead||h.n.dragon&&h.n.dead||h.n.dead&&!h.boss&&(h.kind==='bite'||h.left>h.life*.65)||h.n.frozen>.48&&h.kind==='bite'||
     SchoolGuard.crossing(h.src||h.n,h,0,1,null,h.block)){
   hazards.splice(i,1);continue
  }
  h.left-=t;
  if(h.kind==='breath')Emberwing.sweep(h);
  if(h.left>0)continue;
  const air=h.y>max(currentAt(h.x,h.z).h,groundAt(h.x,h.z))+2.16,p=V(h.x,h.y+.4,h.z);
  if(h.block){
    const q=h.contact,n=h.n;
    if(!h.block.dead&&!h.block.falling&&!n.dead&&n.frozen<=0&&n.act==='bash'&&
       hypot(n.x-q.x,n.z-q.z,n.y-q.y)<max(.95,n.radius*.58)&&
       (h.coverLot||scanRay(q.origin,q.aim,q.d+.04,false,true,o=>o!==h.block).o===h.block)){
      // A small bite chips one panel. Intact load-bearing posts take
      // repeated blows, so a spider cannot remove an entire pier at once.
      const b=h.block,post=b.type==='core'&&h.r<1.02;
      const held=post&&(b.battering=(b.battering||0)+h.r)<clamp(min(b.w,b.d)*1.74,1.15,5);
      const num=h.coverLot?creatureCoverStrike(q.origin,p,h.coverLot,clamp(round(h.r*1.17),1,7)):
          held?0:h.r<1.02?smallHit(b,p,h.r):monsterStrike(p,h.r,clamp(3.1+1.88*h.r,4,13));
      if(held||num){
        guard.enemyBreak+=num;ring(p,1.79*h.r,h.c,.22);
        for(let v=0;v<min(13,4+2*h.r);v++)spark(p,rr(1.2,4),h.c);
        TownSound.material?.(h.coverLot?p:h.block,4+h.r,h.coverLot?'stone':PropDebris.material(h.block))
      }
    }
    hazards.splice(i,1);continue
  }
  const d=hypot(h.x-c.x,h.z-c.z,(h.y-c.y)*.9);
  if(d<h.r&&h.n.frozen<=0)hurtHero(h.damage,h.n.x,h.n.z,k);
  if(!air||h.cover){
   const strike=h.kind!=='bite'||!!h.n.quarry?.wall||k!=='web'&&rnd()<.45;
   if(strike){
    const r=h.boss?min(6.34,h.r*.84):h.r*.59;
    if(h.coverLot){
      guard.enemyBreak+=creatureCoverStrike(h.src,p,h.coverLot,h.boss?7:4)
    }else guard.enemyBreak+=monsterStrike(p,r,h.boss?12:5)
   }
   if(!air)hurtPeople(h.x,h.z,h.r,h.damage);
  }
  if(h.kind==='breath'){Emberwing.ignite(h,p);shaking=max(shaking,.057);ring(p,h.r*1.88,h.c,.28)}
  else if(h.kind!=='bite'||d<h.r){
   ring(p,h.r*1.88,h.c,.25);for(let q=0;q<(h.boss?20:5);q++)spark(p,rr(2,8),h.c);
   if(h.boss||k==='shell'){shaking=max(shaking,.104);sfx('impact',.6)}
  }
  hazards.splice(i,1)
 }
}
function clearPursuit(n,c){
 const ray=V(c.x,c.y+1.47,c.z),dir=enemyCenter(n).sub(ray),d=dir.length();
 return d<1.55||scanRay(ray,dir.normalize(),d,false).d>=d-max(.48,n.radius*.72)
}
// Re-enter only when left far behind, or out of sight behind rubble for a
// sustained interval. HP, status, summons and rewards belong to the same actor.
function closePursuit(n,c){
 if(n.captain)return championSpot(n.giant?captains.find(def=>def[0]===n.kind):guard.activeChampion||captains[4],c);
 const a=vehicle?driveCam:player.a;
 for(let j=0;j<18;j++){
   const r=rr(6.71,15.22),b=a+(j<8?rr(-1.07,1.07):rr(-PI,PI));
   const x=c.x+r*sin(b),z=c.z-r*cos(b);
   if(z<CDTerrain.top+3||z>CDTerrain.bottom-3||x<CDTerrain.left+3||x>CDTerrain.right-3)continue;
   const y=terrainDeck(x,z)+n.air;
   if(obAt(x,y+.11,z,.43*n.radius,max(1.35,n.height*.75))||monsters.some(o=>o!==n&&hypot(o.x-x,o.z-z)<n.radius+o.radius))continue;
   const p=V(c.x,c.y+1.47,c.z),d=V(x,y+n.height*.48,z).sub(p),l=d.length();
   if(scanRay(p,d.normalize(),l,false).d>l-.43)return [x,z]
 }
 return spawnLocation(n.kind,c)
}
function creatureMotion(n,t,c){
 if(n.dragon)return Emberwing.fly(n,t,c);
 const k=n.kind,g=guard,high=n.flying,boss=k==='king',tank=k==='shell'||boss;
 n.age+=t;n.hurt=max(0,n.hurt-t);n.smash=max(0,n.smash-t);n.rammed=max(0,n.rammed-t);n.frozen=max(0,n.frozen-t);n.timer-=t;
 if(n.spawn>0){n.spawn=max(0,n.spawn-t);return}
 if(n.molting>0){
   n.molting-=t;
   if(n.molting<=0){g.alarm='渊冠 · 狂暴';g.alarmDetail='核心再次暴露，躲开连续冲击';g.alarmTime=1.22;g.bossRage=true}
   return
 }
 const dx=c.x-n.x,dz=c.z-n.z,dist=hypot(dx,dz);
 n.d=dist;
 const heading=atan2(dx,dz),wet=currentAt(n.x,n.z).h;
 const surface=overWater(n.x,n.z)?max(bridgeTop(n.x,n.z),wet-.04):terrainDeck(n.x,n.z);
 let height=surface+(high?n.air+.31*sin(n.id+sim*2.48)+min(10,max(0,c.y-surface-2)*.74):0);
 if(high)height=max(height,n.air-.35);
 n.y=damp(n.y,height,7,t);
 if(wet>.49&&!high&&n.z<coast&&!boss){
   n.salt+=t;if(n.salt>=1.1){n.salt=0;wound(n,min(13,round(wet*3.13)),'flood');if(n.dead)return}
 }
 const hero=vehicle||player,range=c===hero?dist:blip(n,hero),last=lastHunters(g);
 // An aircraft can pass the arena several times. Keep the captain in the scene
 // on those long arcs. Resume ground recovery on landing or leaving the craft.
 const onPass=(n.captain||boss)&&vehicle?.rig&&vehicle.support>=2&&!RigRide.read(vehicle)?.ground;
 const giant=n.giant,roaming=n.roamer&&n.age<n.leaveAfter||onPass;
 n.far=!roaming&&range>(giant?max(72,giant.entry*1.69):boss?87:last?36:62)?n.far+t:0;
 if(!roaming&&(last||n.captain||n.age>16&&n.timer< -5)&&n.age>5.4){
   n.visionWait=(n.visionWait||0)-t;
   if(n.visionWait<=0){
     n.visionWait=.51;
     n.wedged=n.provoke>g.time||clearPursuit(n,hero)?0:n.wedged+.51
   }
 }else n.wedged=0;
 if(!roaming&&(n.far>(boss?5.1:last?2.48:3.6)||n.wedged>(giant?boss?18.3:10.7:boss?9.5:n.captain?6.6:4.16)||!boss&&n.age>31&&range>23&&n.atk===0&&n.wedged>0)&&!(n.provoke>g.time)){
    const [x,z]=last||n.captain?closePursuit(n,hero):spawnLocation(k,hero);
    n.x=x;n.z=z;n.y=terrainDeck(x,z)+n.air;n.a=atan2(hero.x-x,hero.z-z);n.heading=n.a;
    n.spawn=.85;n.far=n.wedged=n.stick=n.kx=n.kz=0;n.steps=null;n.age=1;n.timer=1.17;n.wind=n.turn=n.think=0;n.quarry=null;n.chaseUntil=0;n.roamer=false;
    ring(V(x,n.y+.23,z),n.radius*2.85,0xff8b4d,.67);
    if(n.captain||boss){nibble(n,boss?9:2.58);g.alarm=(n.name||'巨兽')+' · 追击';g.alarmTime=1.72;g.alarmDetail='注意身边的动静'}return
 }
 if(n.wind>0){
   n.wind=max(0,n.wind-t);
   if(n.act==='bite'&&n.wind<n.windTotal*.49){
    const space=n.giant?n.giant.stop*.954:n.radius*.86+.46;
    const hold=n.captain?min(1,space/max(.01,hypot(n.x-n.tx,n.z-n.tz))):0;
    n.x=damp(n.x,n.tx+(n.x-n.tx)*hold,4*tank+2,t);
    n.z=damp(n.z,n.tz+(n.z-n.tz)*hold,4*tank+2,t);
    if(!n.giant)n.y+=t*.64;
   }
   if(n.wind===0&&n.act==='dash'){
     n.turn=.81;n.a=atan2(n.tx-n.x,n.tz-n.z);n.hitDash=false
   }
   return
 }
 const rushing=n.turn>0;
 n.turn=max(0,n.turn-t);
 const airTarget=c.y-n.y>3.12;
 const reach=(giant?giant.reach:boss?max(29,n.height*1.43):airTarget&&k!=='web'?19:fauna[k][5])+(vehicle&&c===vehicle?1.5:0);
 let stop=giant?giant.stop*(boss&&n.phase===2?.88:1):boss?max(13,n.height*(n.phase===2?.78:1.02)):high?(k==='moth'?n.captain?13:7:11):tank?max(3.41,n.radius+1.45):k==='ram'?max(2.18,n.radius+.73):n.radius+.67;
 const away=(high||giant)&&dist<stop*(giant?.744:.53);
 if(!rushing&&(!giant||abs(ang(n.a,heading))<.104)&&dist<reach&&n.timer<=0&&n.frozen<.42&&(k!=='web'||abs(c.y-n.y)<=max(1.41,n.height*.93))){
   n.a=heading;beginAttack(n,c);return
 }
 if(!rushing){
    n.think-=t;
    if(n.think<=0){n.heading=c===(vehicle||player)?pathHeading(n,c,heading):heading;n.think=rr(.18,.32)}
    const angle=ang(n.a,giant?heading:n.heading??heading),limit=t*(boss?.825:3.17);
    n.a+=giant?clamp(angle,-limit,limit):angle*clamp(t*(boss?2.7:14))
 }
 let move=rushing?(giant?23.6:18.4):dist>stop||away?n.speed*(away?-.69:1)*(n.frozen>0?.36:1)*(wet>.38&&!high&&n.z<coast?.51:1)*(boss&&n.phase===2?1.56:last&&dist>10?1.34:1):0;
 if(high)move+=.34*sin(sim*2.24+n.id);
 let ax=sin(n.a)*move+n.kx,az=cos(n.a)*move+n.kz;
 n.kx*=exp(-t*6);n.kz*=exp(-t*6);
 if(!rushing&&!boss)for(let b of monsters){
  if(b===n||b.dead||abs(b.y-n.y)>2.65)continue;
  const xx=n.x-b.x,zz=n.z-b.z,D=hypot(xx,zz),gap=(n.radius+b.radius)*.96-D;
  if(gap>0&&D>.001){ax+=xx/D*min(3,gap*3);az+=zz/D*min(3,gap*3)}
 }
 n.walk+=giant?t*move*TAU/giant.stride:t*(1.04+min(abs(move),7)*2.5);
 let x=n.x+ax*t,z=n.z+az*t;
 
 z=clamp(z,CDTerrain.top+.61,CDTerrain.bottom-.28);x=clamp(x,CDTerrain.left+.5,CDTerrain.right-.5);
 if(rushing){
    if(!giant&&obAt(x,n.y,z,n.radius*.74,n.height*.75)){
       const face={x:n.x+sin(n.a)*5,z:n.z+cos(n.a)*5};
       if(strikeObstacle(n,face,false,true)||strikeObstacle(n,face,true,true))return;
       n.turn=0;return
    }
    const reach=giant?n.height*.989:2.28;
    if(c===(vehicle||player)&&!n.hitDash&&dist<reach+(vehicle?1:0)&&!airTarget&&(!giant||abs(dx*cos(n.a)-dz*sin(n.a))<4.64)){
       n.hitDash=true;hurtHero(16,n.x,n.z,k)
    }
    if(giant&&dist<giant.stop*.774)n.turn=0;
    hurtPeople(x,z,1.6,1);
 }
 if(giant)giantFootfall(n,abs(move)>.051);
 else if(boss&&move&&n.z<coast)nibble(n,5.51);
 if(!giant&&!boss&&!rushing&&z<coast){
   let r=clamp(n.radius*.57,.34,1.04);
   // Give a player-cut hole a wide berth. Bridges and shorelines use their own surfaces.
  if(!high&&move>0&&n.stick<.4&&n.spawn<=0&&n.age>1.2&&!overWater(n.x,n.z)){
    const margin=r+.46,dx=sin(n.a),dz=cos(n.a);
    if(terrainDeck(n.x+margin*dx,n.z+margin*dz)<surface-1.35){
      const side=n.skirt??(n.skirt=n.id&1?1:-1);
      for(const turn of [side,-side]){
        const a=n.a+turn*1.26,ux=sin(a),uz=cos(a);
        if(terrainDeck(n.x+margin*ux,n.z+margin*uz)>=surface-1.35&&!obAt(n.x+ux*margin,n.y,n.z+uz*margin,r,1.21)){
          x=n.x+move*t*ux;z=n.z+move*t*uz;n.heading=a;n.think=.22;n.skirt=turn;break
        }
      }
    }
  }
  if(obAt(x,n.y,z,r,max(1.08,n.height*.78))){
    if(!obAt(n.x,n.y,z,r,1.27))x=n.x;else if(!obAt(x,n.y,n.z,r,1.27))z=n.z;else{x=n.x;z=n.z}
    n.stick+=t;
    if(n.stick>.12&&n.timer<=0&&n.frozen<.42&&!(n.probeAt>n.age)){
      n.probeAt=n.age+.18;
      const forward={x:n.x+sin(n.a)*6,z:n.z+cos(n.a)*6};
      if(strikeObstacle(n,forward)||strikeObstacle(n,forward,true)||strikeObstacle(n,c)){n.stick=0;return}
    }
    if(n.stick>2.51){n.stick=0;n.think=.36;n.heading=heading+(n.id&1?1:-1)*1.38;return}
   }else n.stick=max(0,n.stick-t*.86)
 }
 n.x=x;n.z=z;
 if(k!=='web'&&!high&&dist>reach&&dist<16&&n.age>9&&n.timer< -2.16)beginAttack(n,c);

}
function drawDanger(){
 for(const h of hazards){
   if(h.dead||h.left>h.life)continue;
   const u=1-h.left/h.life;
   const y=h.y+.081,steps=h.boss?33:18;
   for(let i=0;i<steps;i++){
    let a=i*TAU/steps;
    drops.add(trs(m1,h.x+h.r*sin(a),y,h.z+h.r*cos(a),h.r*5.94/steps,.049+.066*u,.102+h.r*.011,a),(i%2||u>.75)?h.c:0xffbc48,7)
   }
   if(h.kind==='bite')continue;
   if(h.kind==='breath'){Emberwing.stream(h,u);continue}
   const l=1-u,x=mix(h.src.x,h.x,u),z=mix(h.src.z,h.z,u);
   const v=h.kind==='flare'?y+26*l:h.kind==='stomp'?y+.29:mix(h.src.y,y,u)+9*l*u;
   if(h.kind==='flare')drops.add(trs(m1,h.x,y+10,h.z,.09,20,.09),h.c,7);
   const r=h.boss?1.25:.55;
   ridges.add(trs(m1,x,v,z,r,r,r,sim*4,sim*2),h.c,7);billboard(x,v,z,2.76*r,h.c,.72,3);
 }
 for(let n of monsters){
   if(n.wind>0&&n.act==='dash'){
     const a=atan2(n.tx-n.x,n.tz-n.z);
     const width=n.giant?4.64:1.04;
     for(let i=0;i<(n.giant?23:10);i++)for(let s of [-1,1])drops.add(trs(m1,n.x+1.5*i*sin(a)+s*width*cos(a),n.y+.19,n.z+1.5*i*cos(a)-s*width*sin(a),.116,.06,1,a),0xff6433,7)
   }
 }
}
function drawInvaders(){
 for(let n of monsters)if(!n.dead){if(n.dragon&&typeof DragonArt!=='undefined')DragonArt.draw(n);else beast(n)}
 for(let c of parkedRigs)if(!c.dead&&hypot(camera.position.x-c.x,camera.position.z-c.z)<182)drawRig(c);
 drawRig();if(!guard){if(vehicle?.rig)scuff(vehicle);return}
 drawShots();drawDanger();drawCargo();drawRoute();
 for(let c of cars)if(!c.dead)scuff(c);
 if(vehicle?.rig)scuff(vehicle);
}

