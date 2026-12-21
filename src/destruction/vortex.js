function singularity(p,focus=null){
 if(RaceProtection.absorb(p,focus?.r||2.45)||SchoolGuard.target(focus?.shot?.parcel,p))return;
 let center=p.clone();center.y=max(4.75,p.y+1.68);center.lerp(camera.position,.071);
 if(vortices.length>1)vortices[0].t=min(.06,vortices[0].t);
 const len=focus?1.21:2.67;
  vortices.push({p:center,t:len,born:len,next:0,orig:p.clone(),focus});
 sfx('vortex',1);stats.swirls++;ring(center,6,0x64e5ff,.87);
}
function updateVortex(t){
 const blue=uniforms.blue.value;
 blue.w*=exp(-t*6);
 for(let i=vortices.length-1;i>=0;i--){
   const a=vortices[i],p=a.p;a.t-=t;a.next-=t;
   if(RaceProtection.absorb(a.orig,a.focus?.r||2.45)||SchoolGuard.target(a.focus?.shot?.parcel,a.orig)){vortices.splice(i,1);continue}
   let age=a.born-a.t,rad=clamp(age*2)*clamp(a.t*4);
   blue.set(p.x,p.y,p.z,1.64*rad);
   if(a.focus&&guard){
       for(let n of monsters){
           if(n.dead||n.captain||n.kind==='king')continue;
           const d=blip(n,p);
           if(d<a.focus.r&&d>.64){n.kx=(p.x-n.x)*min(3.03,11/d);n.kz=(p.z-n.z)*min(3.03,11/d);n.frozen=.24}
       }
    }
    if(a.next<=0&&age<1.88){
    const reach=a.focus?.shot?5.1+a.focus.shot.gear.rank*.452:a.focus?.r;
    let r=a.focus?reach*(.27+.56*age):guard&&!guard.rushMode?(1.51+1.52*age):2.45+2.05*age;
     if(a.focus&&guard)blastAt(a.orig,a.focus.dmg*.103,a.focus.r,0xafa6f3,'gravity');
    let num=weaponStrain(a.orig,r,4,a.focus?.shot);a.next=.225;
    if(num)award(num*40,'引力撕裂');
   }
   if(a.t<=0){
     if(a.focus&&guard)blastAt(a.orig,a.focus.dmg*.49,a.focus.r,0x64efff,'gravity');
     affected(p,15,25);hitActors(p,10,19);ring(p,24,0x67e8ff,.58);glow(p,15,0x35ddff,.7);
     for(let k=0;k<66;k++)spark(p,rr(3,19),0x5cdfff);
     sfx('impact',.85,p);shaking=.23;vortices.splice(i,1);continue;
   }
   for(const b of rubble){
     let dx=p.x-b.x,dy=p.y-b.y,dz=p.z-b.z,dist=hypot(dx,dy,dz);
     if(dist>17.5)continue;
     const f=1/max(.55,dist),k=min(1,t*6);
     b.vx=mix(b.vx,(dx*min(24,(dist-1.4)*5)-dz*13)*f,k);
     b.vz=mix(b.vz,(dz*min(24,(dist-1.4)*5)+dx*13)*f,k);
     const lift=sin(age*5.46+b.size*17.5+b.w*2.43)*1.48+cos(age*3.21+b.t)*.92;
     b.vy=mix(b.vy,clamp((dy+lift)*5.77,-20,28)+4.27,k);
     b.rest=false;b.bounce=0;
   }
 }
}
function drawVortices(){
 for(const a of vortices){
  const p=a.p,r=clamp((a.born-a.t)*2)*clamp(a.t*3);
  billboard(p.x,p.y,p.z,8*r,0x2de3ff,.47,3,0,0);
  billboard(p.x,p.y,p.z,3.84*r,0x44e9ff,.98,4);
  for(let i=0;i<155;i++){
    let k=(sim*.78+i*.2135)%1,rad=1.47+(1-k)*7.87,rot=i*2.857+sim*1.63+k*k*3.83,rise=(1-k)*min(6,p.y-.23);
    drops.add(trs(m1,p.x+cos(rot)*rad,p.y-rise+1.05*sin(rot),p.z+sin(rot)*rad,.046+.06*k,.042,.18+.34*k,-rot,.28),i%3?0x8ddfff:0x29c7fc,7)
  }
  loose.add(trs(m1,p.x,p.y,p.z,2.49*r,2.49*r,2.49*r,sim*4,sim*2),0x090f1c,60);
  for(let j=0;j<158;j++){
    const ang=sim*(4+j%5*.5)+j*1.86,q=(1.55+.084*(j%32))*r,u=(j%5-2)*.19;
    drops.add(trs(m1,p.x+sin(ang)*q,p.y+u+sin(ang+j%3)*1.12,p.z+cos(ang)*q,.04+.21*r,.046,.069,-ang,ang*.3),j%2?0x34d5ff:0xbfffff,7)
  }
 }
}
