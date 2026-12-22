// A local street reaction. Neither the owner of a pedestrian lease nor
// the shooter's wallet, health or kill count changes when somebody flees.
const StreetAlarm=(()=>{
 const running=new Set(),sounds=[];
 let scene,identity,next=0;
 const visit=()=>Online.active?Online.me?.id:null;
 const point=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z);
 const people=()=>typeof StreetAlarmPeople!=='undefined'?StreetAlarmPeople:null;
 function available(){
   return alive()&&!race&&!shootout&&!Takeover.active()&&!CampusCS.active()&&
     (!Online.active||Online.connected&&Online.me&&!Online.me.activity)
 }
 function guarded(a,b){
   return SchoolGuard.target(null,b)||SchoolGuard.intercept(a,b,null,null,false)||
     RaceProtection.inside(b)||RaceProtection.line(a,b)
 }
 function each(fn){
   StreetPets.alarmEach((h,p)=>fn('pet',h,p));
   people()?.each((n,p)=>fn('person',n,p||n))
 }
 // Slab intersection in the animal's own axes. A dog walking across the
 // pavement presents a longer profile than a dog facing the player.
 function ray(origin,dir,limit,opts={}){
   if(!available()||!point(origin)||!point(dir)||!(limit>0))return null;
   const len=hypot(dir.x,dir.y,dir.z);
   if(!(len>0))return null;
   const dx=dir.x/len,dy=dir.y/len,dz=dir.z/len,pad=clamp(opts.radius||0,0,1);
   let found=null;
   each((kind,actor,p)=>{
     if(actor.alarm||!point(p))return;
     const x=origin.x-p.x,z=origin.z-p.z;
     if(x*x+z*z>(limit+2)**2)return;
     const a=p.a||0,c=cos(a),s=sin(a),r=p.r??.32,h=p.h??1.76;
     let lo=.045,hi=limit;
     function slab(u,v,w){
       if(abs(v)<1e-9)return abs(u)<=w;
       const t=(-w-u)/v,T=(w-u)/v;
       lo=max(lo,min(t,T));hi=min(hi,max(t,T));
       return hi>=lo
     }
     if(!slab(origin.y-p.y-h*.5,dy,h*.5+pad)||!slab(x*c-z*s,dx*c-dz*s,r+pad)||
        !slab(x*s+z*c,dx*s+dz*c,(p.depth??r)+pad)||lo>=limit)return;
     if(guarded(opts.source||origin,p))return;
     limit=lo;found={kind,actor,d:lo,x:origin.x+dx*lo,y:origin.y+dy*lo,z:origin.z+dz*lo,
       scene:guard,identity:visit(),id:actor.id}
   });
   return found
 }
 function start(kind,n,p,source,reason,followOwner=false){
   if(n.alarm||!point(p)||guarded(source,p))return false;
   const pet=kind==='pet';
   if(!pet&&!people()?.can(n))return false;
   const a=atan2(p.x-source.x,p.z-source.z);
   const s={actor:n,kind,reason,followOwner,x:p.x,y:p.ground??p.y,z:p.z,a:p.a??n.a??a,escape:a,
     threat:{x:source.x,y:source.y,z:source.z},elapsed:0,fall:0,fleeing:false,speed:0,
     x0:p.x,z0:p.z,done:false,travelled:0,side:1,heading:a,rethink:Infinity,retry:0};
   if(reason==='gun'||reason==='collapse'){
     // A witness turns and runs without playing the injury animation.
     // Allow a carried companion to reach the pavement first.
     s.turnTime=p.y>s.y+.05?.28:.095+.027*(abs(n.id|0)%5)
   }
   // Detach companions before the original walker becomes hidden.
   if(!pet&&n.hound)StreetPets.alarmEach((h,b)=>{
     if(b.owner===n)start('pet',h,b,source,reason,true)
   });
   n.alarm=s;
   if((pet?StreetPets.alarmStart(n,s,p):people().start(n,s))===false){n.alarm=null;return false}
   running.add(s);
   CityLife.alarm?.({n:s,kind:pet?(n.cat?'cat':'dog'):'person',source:reason,
     head:pet?undefined:people().head});
   return true
 }
 function hit(contact,source){
   if(!available()||!contact?.actor||contact.actor.alarm||!point(source))return false;
   if(contact.scene&&(guard!==contact.scene||contact.identity!==visit()||contact.actor.id!==contact.id))return false;
   let applied=false;
   each((kind,n,p)=>{
     if(!applied&&n===contact.actor&&kind===contact.kind&&point(contact)&&
       hypot(contact.x-p.x,contact.z-p.z)<2.2&&abs(contact.y-p.y)<3)
       applied=start(kind,n,p,source,'shot')
   });
   return applied
 }
 // Collect a short burst once. Resolve it after the direct ray contacts
 // for the frame, even when a gun and a building fail on the same tick.
 function noise(p,reason,loud=false){
   const building=reason==='collapse';
   if((!building&&reason!=='gun')||!p||!available()||gate||paused)return false;
   const x=p.x,z=p.z,y=building?0:p.y;
   if(!Number.isFinite(x+y+z))return false;
   const r=building?32:loud?25:19,listener=vehicle||player;
   // Authored buildings use full spans and clockwise yaw. The streamed
   // city uses half extents and the opposite yaw, or a survey polygon.
   const fixed=building&&p.H!=null,k=fixed?.5:1;
   const w=building?(p.w||0)*k:0,d=building?(p.d||0)*k:0;
   const extent=hypot(w,d);
   if(!Number.isFinite(extent)||(listener.x-x)**2+(listener.z-z)**2>(60+r+extent)**2)return false;
   const id=visit();
   for(let i=sounds.length-1;i>=0;i--){
     const q=sounds[i];
     if(q.scene!==guard||q.id!==id||sim<q.at||sim-q.at>.39){sounds.splice(i,1);continue}
     if(q.reason===reason&&q.r>=r&&(q.x-x)**2+(q.z-z)**2+(q.y-y)**2<=16)return false
   }
   if(sounds.length>=8){
     const old=sounds.findIndex(q=>q.done);
     if(old<0)return false;
     sounds.splice(old,1)
   }
   sounds.push({x,y,z,w,d,r,reason,scene:guard,id,at:sim,co:p.co??1,si:(p.si||0)*(fixed?-1:1),
     polygon:building&&p.rings&&typeof p.distance==='function'?p:null});
   return true
 }
 function gap(q,p){
   const x=p.x-q.x,z=p.z-q.z;
   if(q.reason==='gun')return x*x+z*z+(q.y-p.y)**2;
   if(q.polygon)return q.polygon.distance(p.x,p.z)**2;
   return max(0,abs(q.co*x+q.si*z)-q.w)**2+max(0,abs(q.co*z-q.si*x)-q.d)**2
 }
 function hear(p){
   const fresh=[];
   for(let i=sounds.length-1;i>=0;i--){
     const q=sounds[i];
     if(sim<q.at||sim-q.at>.39||q.scene!==guard||q.id!==visit()){sounds.splice(i,1);continue}
     if(!q.done&&sim-q.at<=.22&&!gate&&!paused)fresh.push(q);
     q.done=true
   }
   if(!fresh.length)return;
   people()?.each((n,pos)=>{
     if(n.alarm||!point(pos)||(pos.x-p.x)**2+(pos.z-p.z)**2>60**2)return;
     for(const q of fresh){
       if(abs(pos.y-q.y)>(q.reason==='gun'?6:10)||gap(q,pos)>q.r*q.r||guarded(q,pos))continue;
       if(q.reason==='gun'){
         // A shot in a different room must not empty the whole block.
         const a=V(q.x,q.y+1.42,q.z),v=V(pos.x,pos.y+min(1.42,pos.h*.83),pos.z).sub(a),d=v.length();
         if(d>.5&&scanRay(a,v.normalize(),d,false).d<d-.25)continue
       }
       if(start('person',n,pos,q,q.reason))break
     }
   })
 }
 function danger(p){
   const list=Online.active?FieldNet.units:monsters;
   let threat,nearest=Infinity;
   for(const n of list){
     if(!point(n)||n.dead||n.captured||n.hp<=0||n.spawn>.36)continue;
     const range=n.dragon?23:n.captain?15:9;
     const dx=n.x-p.x,dz=n.z-p.z,d=dx*dx+dz*dz;
     if(d>=nearest||d>range*range||abs(n.y-p.y)>(n.dragon?18:5)||guarded(n,p))continue;
     // A closer creature behind a wall must not mask a visible one.
     const from=V(n.x,n.y+1.13,n.z);
     const dir=V(p.x,p.y+min(1.17,(p.h??1.76)*.61),p.z).sub(from),len=dir.length();
     if(len>=.5&&scanRay(from,dir.normalize(),len,false).d<len-.25)continue;
     nearest=d;threat=n
   }
   return threat
 }
 function footing(s,a,d,r,h){
   const count=ceil(d/.21),dx=sin(a)*d/count,dz=cos(a)*d/count;
   let floor=s.y;
   for(let i=1;i<=count;i++){
     const x=s.x+dx*i,z=s.z+dz*i,y=floorAt(x,floor+.3,z,r);
     if(!Number.isFinite(y)||abs(floor-y)>.26||overWater(x,z)||obAt(x,y+.045,z,r,h,.12)||
        SchoolGuard.target(null,{x,y,z})||RaceProtection.inside({x,y,z}))return null;
     floor=y
   }
   return floor
 }
 // Only search at an obstruction or the end of a short sidestep. Include
 // exact street axes so a nearly head-on runner can slide along a wall.
 const turns=[0,1,-1,2,-2,3,-3];
 function detour(s,r,h){
   const dx=s.x-s.threat.x,dz=s.z-s.threat.z,d=hypot(dx,dz);
   const away=atan2(dx,dz),axis=round(away/(PI/4));
   // Keep following the same edge until there's a clear route out. A
   // single free step back toward the corner is not enough to turn.
   if(s.rethink!==Infinity){
     if(abs(ang(s.heading,away))<1.95&&footing(s,away,1.2,r,h)!==null){
       s.heading=away;s.rethink=Infinity;
       return true
     }
     if(footing(s,s.heading,.6,r,h)!==null){s.rethink=s.travelled+.6;return true}
   }
   for(const offset of turns){
     const a=(axis+s.side*offset)*PI/4,turn=ang(away,a);
     if(abs(ang(s.heading,a))>2.5||abs(turn)>2.6)continue;
     if(footing(s,a,.6,r,h)===null)continue;
     if(turn)s.side=turn>0?1:-1;
     s.heading=a;s.rethink=s.travelled+.6;
     return true
   }
   return false
 }
 function flee(s,dt){
   if(s.retry>s.elapsed)return;
   const pet=s.kind==='pet',r=pet?.19:.28,h=pet?.69:1.72;
   const pace=pet?s.actor.cat?5.6:6.1:4.65;
   const step=min(dt,.06)*pace;
   let a=s.heading,y=s.travelled>=s.rethink?null:footing(s,a,step,r,h);
   if(y===null){
     if(detour(s,r,h)){a=s.heading;y=footing(s,a,step,r,h)}
     if(y===null){s.speed=0;s.retry=s.elapsed+.24;return}
   }
   s.a+=clamp(ang(s.a,a),-12*dt,12*dt);
   s.x+=sin(a)*step;s.z+=cos(a)*step;s.y=y;s.speed=pace;s.travelled+=step
 }
 function finish(s,clear){
   const n=s.actor;s.done=true;
   if(s.kind==='pet')StreetPets.alarmFinish(s,clear);
   else people().finish(n,s,clear);
   if(n.alarm===s)n.alarm=null;
   running.delete(s)
 }
 function reset(){
   for(const s of running)finish(s,true);
   people()?.reset?.();StreetPets.alarmReset();
   sounds.length=0;next=0;scene=identity=undefined
 }
 function tick(dt,p){
   if(scene!==guard||identity!==visit()){
     if(scene!==undefined)reset();
     scene=guard;identity=visit()
   }
   if(!available()){sounds.length=0;for(const s of running)finish(s,false);return}
   for(const s of running){
     if(s.done){finish(s,false);continue}
     s.elapsed+=dt;
     const ready=s.turnTime??.76;
     s.alarmFall=s.fall=s.turnTime?0:min(clamp(s.elapsed/.18),clamp((.76-s.elapsed)/.28));
     if((s.turnTime||s.elapsed>.48)&&s.elapsed<ready)s.a+=ang(s.a,s.escape)*min(1,dt*13);
     if(s.elapsed>=ready){
       s.fleeing=true;
       flee(s,dt)
     }
     if(s.claimed){finish(s,true);continue}
     if(s.elapsed>=8||hypot(s.x-s.x0,s.z-s.z0)>=(s.kind==='pet'?18:22)){
       finish(s,false);continue
     }
     if(s.kind==='person'&&people().tick(s.actor,s,dt)===false)finish(s,false)
   }
   if(sounds.length)hear(p);
   if(sim<next)return;
   next=sim+.18;
   if(!(Online.active?FieldNet.units:monsters).length)return;
   const pending=[];
   each((kind,n,pos)=>{
     if(n.alarm||!point(pos)||(pos.x-p.x)**2+(pos.z-p.z)**2>60**2)return;
     const source=danger(pos);
     if(source)pending.push([kind,n,pos,source])
   });
   for(const [kind,n,pos,source] of pending)start(kind,n,pos,source,'monster')
 }
 return {ray,hit,tick,reset,danger,available,noise}
})();
