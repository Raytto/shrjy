 // The ordinary town walkers already own their own velocity, AI, zone
 // handoff and recovery. Test against the swept car body, then let their
 // existing systems take over. A seated market extra is an actor batch,
 // so it needs a short independent flight before rejoining its group.
 function push(n,vx,vz){
   const speed=hypot(vx,vz),force=clamp(speed/26);
   n.vx=vx;n.vz=vz;n.vy=1.1+7.64*sqrt(force);
   n.down=.71+.99*force;n.panic=n.down+2.44;
   n.heading=atan2(vx,vz);n.wave=n.wait=n.look=n.strike=n.angry=0
 }
 function toss(source,vx,vz,flee=false,quiet=false,borrowed=false){
   if(source.streetDown||source.dead||source.onTrike||source.captured)return;
   const b={...source,source,gathering:null,pose:'',look:0,lie:false,bringStool:false,courtSit:false,
     speed:0,tilt:0,age:0,landed:false,step:0};
   const speed=hypot(vx,vz);
   if(flee){
     b.a=source.a;b.heading=source.a+PI;
     b.down=0;b.panic=2.32;b.vx=b.vz=b.vy=0
   }else{
     const k=min(.78,32/max(.01,speed));
     push(b,vx*k,vz*k);b.a=b.heading+PI;b.tilt=.14;
     if(!quiet)sfx('bonk',clamp(.14+speed*.018,.16,.72),b)
   }
   b.borrowed=borrowed;source.streetDown=b;
   if(!borrowed)source.down=1;
   moving.push(b);
   return b
 }
 // A new observer may receive the room's recovery snapshot before the
 // local crowd streams in. Bring only that one actor forward, silently.
 function restoreActor(n,vx,vz,age,x,z){
   if(age<0||age>=4.4)return;
   const b=toss(n,vx,vz,false,true);if(!b)return;
   b.x=x;b.z=z;
   while(age>0&&n.streetDown===b){
     const dt=min(age,1/30);advance(dt,b);age-=dt
   }
 }
 // Slab intersection in the vehicle's rotating frame. Split only turns
 // with a long corner arc. A fast straight pass still costs one test.
 function swept(c,n,x,z,oldAngle,turn,span){
   const dx=x-c.x,dz=z-c.z,X=n.x-c.x,Z=n.z-c.z;
   if(abs(X)>abs(dx)+span||abs(Z)>abs(dz)+span)return false;
   const f=c.def;
   const dy=n.y-c.y;
   if(dy>f.h-.05||dy< -(n.lie?.48:n.courtSit?1.25:1.68))return false;
   const steps=max(1,ceil(abs(turn)*span/.24));
   const margin=.228+abs(turn)*span/(2*steps),w=f.w*.5+margin,d=f.d*.5+margin;
   for(let i=0;i<steps;i++){
     const a=oldAngle+turn*(i+.5)/steps,s=sin(a),co=cos(a);
     const u=X*co+Z*s,v=X*s-Z*co,du=dx*co+dz*s,dv=dx*s-dz*co;
     let lo=i/steps,hi=(i+1)/steps;
     if(abs(du)<1e-8){if(abs(u)>w)continue}
     else{
       const l=(u-w)/du,h=(u+w)/du;
       lo=max(lo,min(l,h));hi=min(hi,max(l,h));if(lo>hi)continue
     }
     if(abs(dv)<1e-8){if(abs(v)>d)continue}
     else{
       const l=(v-d)/dv,h=(v+d)/dv;
       lo=max(lo,min(l,h));hi=min(hi,max(l,h))
     }
     if(lo<=hi)return true
   }
   return false
 }
 function people(c,x,z,oldAngle,t,hero){
   if(t<=0||c.dead||c.motorRemote||c.streetMirror||Online.arena||race?.cup&&!racer(c))return;
   const dx=x-c.x,dz=z-c.z,turn=ang(oldAngle,c.a),f=c.def,span=hypot(f.d,f.w)*.5+.34;
   const distance=hypot(dx,dz),travel=distance+abs(turn)*span;
   // Never sweep a teleport or a wrapped AI lane through the city.
   if(travel<.52*t||distance>t*192+.16)return;
   let hits=0;
   function contact(n,set){
     if(n.seated||n.pooled||n.dead||n.captured||n.onTrike||n.streetDown||n.down>0||n.rescuedDown>0||
        !swept(c,n,x,z,oldAngle,turn,span))return;
     const vx=(dx-(n.z-c.z)*turn)/t,vz=(dz+(n.x-c.x)*turn)/t,v=hypot(vx,vz);
     // At parking speeds walkTown moves ordinary walkers aside. Scripted
     // extras have no avoidance steering and still have to get clear.
     if(v<(set?.52:3.31))return;
     if(set){
       const q=set.o.entry||set.o.pack;
       // A trolley cannot keep rolling by itself after its only operator
       // is hit. Treat this as one combined collision, just like a rider.
       const towing=q?.lead===n&&q.mobile&&!q.trike&&q.t<3.72;
       const part=set.area===3||towing?0:n.index+1;
       if(!waits(set.area,set.id,part)&&send(set,part,n,vx,vz,c))hits++;
       return
     }
     const side=(n.x-c.x)*vz-(n.z-c.z)*vx<0?-1:1;
     const k=min(.806,35/max(.001,v)),s=side*min(1.38,.175*v)/v;
     const u=vx*k+vz*s,w=vz*k-vx*s;
     // A delivery recipient belongs only to this player's completed order.
     // There is no public NPC to update or monetary event to send.
     if(n.playExtra||n.gathering?.kind==='recipient'||n.streetKey&&n.backAt!=null)toss(n,u,w);
     else if(race?.online){
       // Do not mutate the public walker lease or ask its owner to move.
       // Its ordinary mesh is hidden only while this local body is airborne.
       if(!toss(n,u,w,false,false,true))return;
       const walk=n.walkId||n.walkHome;
       if(walk)report(c,{walk,x:q(n.x),y:q(n.y),z:q(n.z),vx:q(u),vz:q(w)})
     }
     else if(n.walkId){if(!WalkNet.car(n,c,u,w,hero))return}
     else push(n,u,w);
     hits++;
     if(hero)sfx('bonk',clamp(.19+v*.018,.22,.79),n)
   }
   if(travel>3.3*t)for(const n of crowd)contact(n,null);
   const diner=hero&&CityLife.recipient?.();
   if(diner)contact(diner,null);
   if(hero)CityLife.npcs?.released(n=>contact(n,null));
   if(hero&&typeof StreetPlay!=='undefined')StreetPlay.forPeople(n=>contact(n,null));
   if(mounted.size&&!director&&!viewer&&(race?.cup||!Online.active||hero&&Online.me?.ride?.seat===0)){
     for(const set of mounted.values()){
       const o=set.o;
       const reach=span+distance+(o.entry||o.pack?9.56:5);
       if(!o.people?.length||abs(o.x-x)>reach||abs(o.z-z)>reach)continue;
       for(const n of o.people)contact(n,set)
     }
   }
   if(hero&&hits){
     const keep=clamp(1-hits*36/max(280,f.kg),.83,.995);
     c.sp*=keep;c.slip*=keep;
     shaking=max(shaking,min(.065,travel/t*.002))
   }
 }
 function advance(dt,only=null){
   if(!dt)return;
   for(let i=moving.length-1;i>=0;i--){
     const b=moving[i],n=b.source;
     if(only&&only!==b)continue;
     if(b.borrowed&&(n.streetDown!==b||n.seated||n.captured||n.dead||!race?.online)){
       if(n.streetDown===b)n.streetDown=null;
       moving.splice(i,1);continue
     }
     b.age+=dt;b.down=max(0,b.down-dt);
     const gone=n.dead||n.gathering?.gone;
     if((b.x-camera.position.x)**2+(b.z-camera.position.z)**2>135**2||
        gone&&b.age>5.2||!gone&&b.age>10){
       if(!b.borrowed)n.down=0;
       n.streetDown=null;moving.splice(i,1);continue
     }
     b.tilt=damp(b.tilt,clamp(b.down*4.8),13,dt);
     const airborne=!b.landed||b.down>0;
     if(!airborne){
       const d=hypot(n.x-b.x,n.z-b.z);
       if(!gone&&d<.23){if(!b.borrowed)n.down=0;n.streetDown=null;moving.splice(i,1);continue}
       b.a+=ang(b.a,gone?b.heading:atan2(n.x-b.x,n.z-b.z))*min(1,dt*9);
       b.speed=damp(b.speed,gone?3.92:min(4.5,1.1+1.8*d),9,dt);
       b.step+=dt*b.speed*2.7
     }
     const dx=(b.vx+sin(b.a)*b.speed)*dt,dz=(b.vz+cos(b.a)*b.speed)*dt;
     const steps=max(1,ceil(hypot(dx,dz)/.33));
     for(let j=0;j<steps;j++)cross(b,dx/steps,dz/steps,.237,airborne?.78:1.59);
     const floor=floorAt(b.x,b.y,b.z,.23);
     b.vy=max(-17,b.vy-19*dt);b.y+=b.vy*dt;
     if(b.y<=floor){
       b.y=floor;
       if(!b.landed&&b.vy< -3.1){
         b.vy*=-.21;if(!only)sfx('bonk',.16,b)
       }else b.vy=0;
       b.landed=true
     }
     const drag=exp(-dt*(b.landed?4.7:1.71));
     b.vx*=drag;b.vz*=drag
   }
 }
 function draw(){
   for(const b of moving)if((b.x-camera.position.x)**2+(b.z-camera.position.z)**2<83**2)personMesh(b)
 }
 function shadows(blob){
   for(const b of moving)if((b.x-camera.position.x)**2+(b.z-camera.position.z)**2<38**2)blob(b.x,b.y,b.z,.92,.71,-b.a)
 }
