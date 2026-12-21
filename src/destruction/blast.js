function affected(p,r,force){
 for(const b of rubble){
  let dx=b.x-p.x,dy=b.y-p.y,dz=b.z-p.z;
  const d=hypot(dx,dy,dz);if(d>r)continue;
  const f=force*(1-d/r)/max(1,d);
  b.vx+=f*dx;b.vy=max(b.vy,rr(2,6)+f*dy);b.vz+=dz*f;b.rest=false;b.bounce=0;

 }
}
function detonate(p,r=5.25,amp=12,quiet=false,directHit=null,shot=null){
 // Nova and the vehicle cannon resolve their monster damage separately.
 // Keep debris and nearby vehicle impacts inside the same structural blast.
 if(shot){r=shellReach(r,shot);amp=sceneDamage.shellImpulse}
 if(RaceProtection.absorb(p,r)||SchoolGuard.target(directHit,p))return;
 splashCatch(p,r);
 affected(p,r*1.84,amp);
 const n=shot?weaponStrain(p,r,amp,shot):strain(p,r,amp,quiet);
 if(!quiet)Shatter.shower(p,r,n);
 if(n)award(38*n,n>10?'连锁破坏':'冲击命中');
 if(!quiet&&n>=4&&p.y>-.4)kindle(p);
 let dist=camera.position.distanceTo(p),f=clamp(42/(dist+10),.18,1);
 shaking=max(shaking,(quiet?.037:.151)*f);
 hitActors(p,r*1.51,amp,directHit);
 if(!quiet){
  sfx('impact',f,p);
  ring(p,r*2.716,0xffdf9f,.338);glow(p,r*2.653,0xff9241,.32);
   if(!overWater(p.x,p.z)||p.y>1.81)flameBurst(p,r);
  uniforms.fire.value.set(p.x,p.y,p.z,4.6);
  for(let j=0;j<19;j++){
   const a=rr(0,TAU),dx=sin(a),dz=cos(a),s=rr(1.9,8.6);
   smoke(p.x+dx,p.y+.12,p.z+dz,dx*s,rr(1.6,5.9),dz*s,rr(1.75,5.23),rr(.46,1.84),j<6?0xfe963d:pick([0xd8b996,0xa68e78,0x797574]),.69);
  }
  for(let j=0;j<61;j++)spark(p,rr(4,21),pick([0xff772e,0xffd03d,0xffecbc]));
 }
}
function spark(p,rate,c){
 const dir=forward(rr(0,TAU),rr(-.9,1.55));
 glints.push({p:p.clone(),v:dir.multiplyScalar(rate),t:rr(.16,.8),c})
}
