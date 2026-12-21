let guard=null,gate='',difficulty=1,hasControl=false;
const hexColor=c=>'#'+c.toString(16).padStart(6,'0');
function enemyCenter(n){return n.giant?GiantArt.center(n):V(n.x,n.y+n.height*(n.kind==='seer'?.71:n.kind==='king'?.52:.55),n.z)}
function floatLabel(o,s,c,life=.68,em=false){
 if(labels.length>=56)labels.shift();
 labels.push({x:o.x,y:o.y+.33,z:o.z,text:s,c,age:0,life,drift:rr(-.58,.58),em})
}
/* @include gameplay/combat/school-guard.js */
/* @include gameplay/combat/street-impact.js */
/* @include gameplay/combat/hit-detection.js */
/* @include gameplay/combat/actions.js */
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
   if(SchoolGuard.crossing(m.start,m.end,0,clamp(1-m.life/m.time),m.p)||
      m.life<=0&&SchoolGuard.target(m.hit||m.shot?.parcel,m.end)){
     podShots.splice(j,1);continue
   }
   if(RaceProtection.active()){
     const s=clamp(1-m.life/m.time),to=m.start.clone().lerp(m.end,s);
     to.y+=m.weight?curveFX(m.span,s,m.weight):m.h*s*(1-s)*4;
     const h=RaceProtection.line(m.p,to,.18);
     if(h){trace(m.p,V(h.p.x,h.p.y,h.p.z),m.c,.13,.08);RaceProtection.flash(h);podShots.splice(j,1);continue}
   }
   if(m.life<=0){
     if(m.streetCar&&!m.streetCar.dead&&blip(m.end,m.streetCar)<m.streetCar.def.d*.5+.41)
       StreetDamage.strike(m.streetCar,m.end,m.dmg,true);
     if(m.heavy){detonate(m.end,m.r*.938,13.1,false,null,m.shot);ring(m.end,m.r*2.21,0x52deff,.47)}
     blastAt(m.end,m.dmg,m.r,m.c,m.heavy?'pulse':'shell',m.tgt&&!m.tgt.dead&&blip(m.end,m.tgt)<m.r+m.tgt.radius?m.tgt:null,m.shot);
     podShots.splice(j,1);continue
   }
   const q=1-m.life/m.time;let p=m.p.clone();m.p.lerpVectors(m.start,m.end,q);m.p.y+=m.weight?curveFX(m.span,q,m.weight):m.h*q*(1-q)*4;
   trace(p,m.p,0xffb346,.11,.099)
 }
 if(g.reload>0){
   g.reload=max(0,g.reload-t);
   if(g.reload===0){g.clip=Online.active?FieldNet.load(g):g.gear.cap;tone(552,899,.103,.078,'sine')}
 }
 for(const k of ['buff','flash','tripCD','safe','pulse','hurt','tag','xpFlash','alarmTime','pickFor','bloom','tipLeft','medic','chain'])g[k]=max(0,(g[k]||0)-t);
 if(!Online.active&&g.lastHit+7.9<g.time)g.ward=min(g.maxWard,g.ward+t*2.62)
}
function drawShots(){
 for(let l of rays){
   const d=l.b.clone().sub(l.a),v=l.a.clone().lerp(l.b,.5),r=l.w*clamp(l.left/l.life,.23,1);
   drops.add(trs(m1,v.x,v.y,v.z,r,d.length(),r,atan2(d.x,d.z),atan2(hypot(d.x,d.z),d.y)),l.c,7);
 }
 for(const p of podShots){ridges.add(trs(m1,p.p.x,p.p.y,p.p.z,.33,.33,.33,sim,sim),0xffc955,7);billboard(p.p.x,p.p.y,p.p.z,1.5,0xff9145,.88,3)}
}
function hurtHero(value,x,z,kind){
 if(Online.active&&!vehicle)return;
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
  if(n.seated||n.rescuedDown>0||hypot(x-n.x,z-n.z)>r||SchoolGuard.target(n))continue;
  if(n.walkId){WalkNet.hurt(n,amount);continue}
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
 for(const n of crowd)if(n.rescuedDown>0&&(!n.walkId||ZoneNet.local(n.walkId))){
  n.rescuedDown-=t;if(n.rescuedDown<=0){n.vital=ceil(n.life*.5);n.down=0;n.panic=2.4}
 }
 if(buddy&&!buddy.seated&&g.medic===0&&blip(buddy,vehicle||player)<9&&g.hp<g.maxHP){
  const aid=plusLife(g,5,'援护');if(aid)floatLabel(buddy,'援护 +'+aid,'#62ffb2');g.medic=5.84
 }
 for(const c of cars)if(!c.dead)smokeDamage(c,t);
 if(vehicle?.rig)smokeDamage(vehicle,t)
}
