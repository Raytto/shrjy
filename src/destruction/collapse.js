const fallingMat=M(),turnMat=M(),shiftMat=M(),slantMat=M();
function fallTransforms(a,u){
 const {b,pivot:p,v}=a;
 if(a.mast){
   const q=u*u*a.rate+u*.029,ang=min(q,1.554),end=max(0,u-sqrt(1.35/a.rate));
   a.angle=ang;
   const sink=.695*u*u+end*end*7.1;
   fallingMat.makeTranslation(p.x+v.x*u*.64,p.y-sink,p.z+v.z*u*.64)
     .multiply(turnMat.makeRotationAxis(a.axis,ang)).multiply(shiftMat.makeTranslation(-p.x,-p.y,-p.z));
   for(let f of a.bays){
      const cr=clamp((q-f.tear)*1.47),v0=cr*cr;
      const dx=f.slip*v0*2.59,drop=v0*(.9+2.48*f.delay);
      f.elapsed=u;
      f.matrix.copy(fallingMat);
      if(cr>0){
        const y=f.bottom;
        slantMat.makeTranslation(b.x+dx,y,b.z-f.skew*v0*4.4).multiply(turnMat.makeRotationAxis(f.axis,f.skew*v0*.89)).multiply(shiftMat.makeTranslation(-b.x,-y,-b.z));
        f.matrix.multiply(slantMat);f.matrix.elements[13]-=drop
      }
   }
 }else{
    for(let f of a.bays){
      const s=f.elapsed=max(0,u-f.offset);
      if(!s){f.matrix.identity();continue}
      const pull=clamp(s*.625),bend=min(.43,s*s*f.spin),lag=min(s*s,4.7),fall=f.speed*s*s+.694*s+min(bend*1.3,.5);
      const x=f.x+f.dx*lag*1.03+pull*f.slip*1.45,z=f.z+f.dz*lag*1.03+pull*f.skew*3.9;
      f.matrix.makeTranslation(x,p.y-fall,z).multiply(turnMat.makeRotationAxis(f.axis,bend)).multiply(shiftMat.makeTranslation(-f.x,-p.y,-f.z))
    }
 }
}
function shockDust(o,a,elev){
  const f=o.bay;if(f.contact)return;
  f.contact=true;
  if((camera.position.x-o.x)**2+(camera.position.z-o.z)**2>(budget.liveDistance+23)**2)return;
  const save=seed;
  seed=(save^Math.imul(17+stats.broken,6677987))>>>0;
  const q=atan2(o.x-a.b.x,o.z-a.b.z);

  for(let i=0,n=round((a.mast?10:5)*(budget.tier*.077+.74));i<n;i++){
     const t=q+rr(-1.63,1.64),r=rr(3.87,11.39),d=rr(.36,3.85);
     smoke(o.x+sin(t)*d,elev+rr(.46,1.43),o.z+cos(t)*d,sin(t)*r,rr(.5,2.15),cos(t)*r,rr(8.31,15.61),rr(2.26,4.19),pick([0xccbfaf,0xc4b6a7,0x99938a,0xbdb6a6]),rr(.33,.62),8);
     if(!i)smoke(o.x,elev+1.8,o.z,sin(t)*3.2,3.1,cos(t)*3.2,8.67,3.31,0xaea69b,.47)
  }
  seed=save
}
function updateFalls(t){
 for(let i=cascades.length-1;i>=0;i--){
   const a=cascades[i],{v,b,pivot,list}=a;
   if(guard&&!a.secondary&&comboUntil>=sim-.067&&a.t<6.25)comboUntil=max(comboUntil,sim+1.02);
   a.t+=t*a.speed;const u=max(0,a.t-.079);
   fallTransforms(a,u);
   if(!a.remote)FallImpact.step(a);
   const baseY=a.local?a.base-.03:(b.basement||0)+a.l*(b.step||storey)-.12,co=b.co??1,si=b.si||0;
   let active=0;
   for(let k=0;k<list.length;k++){
     const o=list[k];if(o.dead)continue;
     const tr=o.bay.matrix;
     if(!o.bay.elapsed){active++;continue}
     vw.copy(o.init).applyMatrix4(tr);o.x=vw.x;o.y=vw.y;o.z=vw.z;
     if(!a.remote&&u>.42&&abs(o.z+388)<57&&abs(o.y-7.08)<1.18){
       const beam=track.find(v=>!v.dead&&abs(o.x-v.x)<5.87&&abs(o.z-v.z)<4.86);
       if(beam&&!beam.dead){
         explodePiece(beam,V(o.x,o.y+1.31,o.z),7.2);
         sfx('crash',.64);
       }
     }
     const dx=o.x-b.x,dz=o.z-b.z;
     const overBase=a.l&&abs(dx*co-dz*si)<b.w*.5+.39&&abs(dz*co+dx*si)<b.d*.5+.39;
     const floorY=a.local||overBase?baseY:Arcades.inside(o.x,o.z)?Arcades.level(o.x,o.z):.084,span=min(1.15,o.h*.364+abs(tr.elements[1])*o.w*.315+abs(tr.elements[9])*o.d*.315);
     const struck=o.y<floorY+span||u>a.duration;
     if(struck){
       const q=V(o.x-v.x*4,o.y,o.z-v.z*4);
       o.y=max((b.basement||0)+.38,o.y);shockDust(o,a,floorY);
       explodePiece(o,q,6.65,true);
       o.bay=null;
       if(!a.local&&!a.landed&&(a.mast?a.angle>1.025:u>.79)){
         a.landed=true;if(!a.remote)impactWave(a);
         const d=camera.position.distanceTo(q),scale=clamp(53/(d+15),.14,1);
         sfx('fall',scale,q);shaking=max(.24*scale,shaking)
       }
       continue
     }
     active++;
     for(const g of o.draw){g.B.mesh.setMatrixAt(g.k,m1.multiplyMatrices(tr,g.m));g.B.dirty=true}
   }
   if(u>.28&&rnd()<min(1,18*t)){
     const f=pick(a.bays);
     const x=a.mast?pivot.x:f.x,z=a.mast?pivot.z:f.z;
     if(f.elapsed>.06)smoke(x+rr(-4,4),max(.43,pivot.y),z+rr(-4,4),0,2,0,6,2.1,0xc9bbaa,.34)
   }
   if(!active){
     for(let o of a.list){o.bay=null;o.init=null}
     if(a.local){cascades.splice(i,1);shadowDirty=bedDirty=true;continue}
     if(b.fall===a)b.fall=null;
     cascades.splice(i,1);shadowDirty=bedDirty=true;
     if(a.remote)continue;
     award(1340,'楼体坍塌');if(b.active)testSupport(b,b.last||pivot,a.secondary)
   }
 }
}
