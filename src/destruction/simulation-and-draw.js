function runDebris(t){
 const map=pileMap;
 retireDebris(debrisMaximum());
 clearPiles();PropDebris.piles();
 for(let i=rubble.length-1;i>=0;i--){
   const b=rubble[i];
   // After contact, absorb large sheets into the compacted core. Keep
   // scattered bricks and the occasional window frame visible on top.
   if(b.rigid&&b.rest&&b.life>=1&&b.workSite?.mass&&(b.indoor||b.earth&&b.workSite.gravel.size)){
     const age=sim-b.born;
     if(age>2.61){
       const rank=b.keepRank??=(abs(sin(b.source.elements[12]*35.6+b.source.elements[13]*23.77+b.source.elements[14]*72.49)));
       if(age>2.71+rank*2.24&&(b.size>.83||rank<.858||b.on||b.extent>1.1)){
         b.life=.515;b.absorb=true
       }
     }
   }
   if(b.priority&&b.life>=1){
     if(PropDebris.far(b.x,b.z))b.life=.46
   }else b.life-=t;
   if(b.life<=0||b.y<Peak.floorY-2||b.x<CDTerrain.left-46||b.x>CDTerrain.right+46||b.z<CDTerrain.top-48||b.z>CDTerrain.bottom+46){const end=rubble.pop();if(i<rubble.length)rubble[i]=end;continue}
   if(b.rest&&!vortices.length&&(b.x-camera.position.x)**2+(b.z-camera.position.z)**2>budget.liveDistance**2)continue;
   if(b.rigid){
     if(b.absorb){b.y-=b.extent*t*1.95;continue}
     PropDebris.step(b,t);
     if(b.rest&&b.kind!=='crown'){
       const j=pileAt(b.x,b.z,true);
       map[j]=max(map[j],min(1.38,b.top+b.extent+(b.on?.top||0)))
     }
     continue
   }
   let w=currentAt(b.x,b.z);
   if(b.rest&&w.h>.21&&b.size<.72&&abs(w.vx)+abs(w.vz)>2.2)b.rest=false;
   if(!b.rest){
     b.vy-=t*20;
     if(w.h>.16&&b.y<w.h&&b.size<.84){b.vx=damp(b.vx,w.vx,4,t);b.vz=damp(b.vz,w.vz,4,t);b.vy=damp(b.vy,(w.h-b.y)*6,10,t)}
     b.x+=b.vx*t;b.y+=b.vy*t;b.z+=b.vz*t;
     b.a+=b.s*t;b.b+=b.t*t;if(b.wr)b.roll+=b.wr*t;
     let j=pileAt(b.x,b.z),minY=groundAt(b.x,b.z,b.y+1.03)+map[j]+max(.064,b.h*.4);
     if(b.y<minY&&b.vy<0){
       b.y=minY;b.vy*=-.32;b.vx*=.55;b.vz*=.55;b.bounce++;
       if(b.bounce>=3||abs(b.vy)<.83){b.rest=true;b.vy=0;b.b=clamp(sin(b.b)*.53,-.432,.432);if(b.wr)b.roll=sin(b.roll)*min(.46,.383*b.h/b.w+.045)}
     }
   }
   if(b.rest){
     const j=pileAt(b.x,b.z,true),base=groundAt(b.x,b.z,b.y+.68),height=b.y-base;
     if(height>map[j]+.65+b.h*.51){b.rest=false;b.vy=-1;b.bounce=1;continue}
     map[j]=min(2.68,max(map[j],height+.38*b.h))
   }
 }
 PropDebris.endFrame()
}
function runEffects(t){
 for(let i=fumes.length-1;i>=0;i--){const a=fumes[i];a.life-=t;if(a.life<0){fumes.splice(i,1);continue}
   a.x+=a.vx*t;a.y+=a.vy*t;a.z+=a.vz*t;a.vx*=1-.85*t;a.vz*=1-.85*t;
 }
 for(let i=glints.length-1;i>=0;i--){let a=glints[i];a.t-=t;if(a.t<=0){glints.splice(i,1);continue}a.p.addScaledVector(a.v,t);a.v.y-=t*16}
 for(let i=leaks.length-1;i>=0;i--){leaks[i].t-=t;if(leaks[i].t<=0)leaks.splice(i,1)}
 uniforms.fire.value.w*=exp(-t*5.55);
}
function drawEffects(){
 puffMesh.count=0;
 for(const b of rubble){
   const dx=b.x-camera.position.x,dz=b.z-camera.position.z,dist2=dx*dx+dz*dz;
   if(dist2>budget.liveDistance**2||b.size<.6&&dist2>budget.minorDistance**2)continue;
   let k=clamp(b.life*2);
   if(dist2<5&&b.size>.37){const ey=camera.position.y-b.y;k*=clamp((dist2+ey*ey-.07)/max(.47,(b.w*b.w+b.d*b.d)*.314))}
   if(k<.012)continue;
   if(b.rigid){SourceCut.draw(b,k);continue}
   (b.shape===0?dyn:b.shape===1?frag:loose).add(trs(m1,b.x,b.y,b.z,b.w*k,b.h*k,b.d*k,b.a,b.b),b.col,b.id)
 }
 for(const a of fumes){
   const r=1-a.life/a.max;
   billboard(a.x,a.y,a.z,a.size*(.19+.96*sqrt(r)),a.c,a.a*clamp((1-r)*1.55)*(1-r*.53),a.kind,a.r,r*1.2,a.kind===8?.59+.31*r:1)
 }
 for(const a of glints){
   const v=a.v,p=a.p;drops.add(trs(m1,p.x,p.y,p.z,.033,.036,min(.44,a.t*2),atan2(v.x,v.z),-atan2(v.y,hypot(v.x,v.z))),a.c,7);
 }
 for(const a of leaks){
   for(let j=0;j<54;j++){
     const u=(j/54+sim*.85)%1,s=j*17.57;
     drops.add(trs(m1,a.x+sin(s)*u,a.t/8*13*u*(1-u)+.1,a.z+cos(s)*u,.063,.22,.071,s,u),0x9edffc,7)
   }
 }
 drawVortices();puffMesh.instanceMatrix.needsUpdate=puffMesh.instanceColor.needsUpdate=puffAttr.needsUpdate=true;
}
