 // A disconnected light can settle on the bridge or fall through a
 // missing panel. Keep the tunnel below street level when there is no deck.
 function restingSurface(x,z,ceiling){
    const floor=groundAt(x,z,ceiling),deck=bridgeTop(x,z,ceiling);
    return deck>0?max(floor,deck):floor
 }
 function poleTick(t,dt){
    const {tag}=t,o=tag.o;
    if(!t.lean&&PropDebris.far(o.x,o.z))return false;
    if(t.lean){
       if(o.dead||t.age>.91){
          if(!o.dead)mask(o,false);
          return false
       }
       // A springy tap leaves the collision and lamp anchor in place.
       t.angle=sin(t.age*13.46)*exp(-t.age*5.42)*t.amplitude;
       return true
    }
    if(t.rest&&t.parts.body.length&&vehicle&&abs(vehicle.sp)>2.7&&
       recontact(t,t.parts.body,swing(t,transform)))t.parts.body.length=0;
    if(!t.rest){
       const d=restingSurface(o.x,o.z,tag.y0+.54)-tag.y0;
       if(d<-.37)t.dip=max(d,t.dip-dt*(2.5+t.age*10));
       t.vel+=dt*(2.31+4.39*sin(t.angle));
       t.angle+=t.vel*dt;
       if(!t.loose&&t.angle>(tag.kind==='signal'?.37:.598))separate(t);
       if(t.angle>1.522){
          t.angle=1.522;t.vel*=-.19;t.bounces++;
          if(t.bounces===1){
             const distance=o.h*.774;
             TownSound.debris?.({x:o.x+t.dx*distance,y:tag.y0+t.dip+.29,z:o.z+t.dz*distance,material:'metal',size:distance*.5},-t.vel*distance/.19);
             burst(t,o.x+t.dx*distance,tag.y0+t.dip+.29,o.z+t.dz*distance,'ground',8,true)
          }
          if(t.bounces>1||abs(t.vel)<.17){t.rest=true;settled++}
       }
    }
    return true
 }
 function scatterTick(g,dt){
    g.life+=dt;
    if(PropDebris.far(g.x,g.z)||g.y<Peak.floorY-1.24)return false;
    const q=g.b;
    if(g.rest){
       if(vehicle&&abs(vehicle.sp)>2.7&&
          recontact(g.t,g.list,hinge(transform,g.dx,g.dz,g.a,q.x,q.y,q.z,g.x,g.y,g.z)))return false;
       if(g.life<g.next)return true;
       g.next=g.life+.27;
       if(restingSurface(g.x,g.z,g.y+.64)>g.floor-.21)return true;
       g.rest=false;g.bounces=1
    }
    const oldY=g.y;
    g.vy-=17.2*dt;
    const nx=g.x+g.vx*dt,nz=g.z+g.vz*dt;
    if(obAt(nx,g.y,nz,.124,.23,.067)){
       g.vx*=-.31;g.vz*=-.31
    }else{g.x=nx;g.z=nz}
    g.y+=g.vy*dt;
    if(!g.bounces){
       g.a+=g.spin*dt;
       if((g.goal===0&&g.list.length>6||g.t.tag.kind==='lamp')&&g.a>.58)g.spin*=exp(-dt*6)
    }else{
       const final=g.goal+PI*round((g.a-g.goal)/PI);
       g.a=damp(g.a,final,8.92,dt)
    }
    const thick=thickness(g,g.a);
    const floor=restingSurface(g.x,g.z,max(g.y,oldY)+.49);
    const y=floor+thick+.023;
    if(g.y<=y&&g.vy<=0){
       if(!g.bounces&&g.vy<-2)TownSound.debris?.({x:g.x,y,z:g.z,material:g.t.tag.kind==='bench'?'wood':'metal',size:max(q.w,q.h,q.d)},-g.vy);
       g.y=y;g.vy*=-.316;g.vx*=.59;g.vz*=.59;
       g.bounces++;
       if(g.bounces===1&&(g.t.tag.kind==='lamp'||g.t.tag.kind==='signal'||g.t.tag.kind==='stop')){
          burst(g.t,g.x,g.y,g.z,g.list.length>3?'glass':'ground',5,true)
       }
       if(g.bounces>=4||abs(g.vy)<.25&&g.bounces>=2){
          const final=g.goal+PI*round((g.a-g.goal)/PI);
          if(abs(final-g.a)<.087||g.bounces>=28){
             g.a=final;g.y=floor+.022+thickness(g,final);
             g.rest=true;g.floor=floor;g.next=g.life+.3
          }
       }
    }
    return true
 }
