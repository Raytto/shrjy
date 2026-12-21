 // Online street only. Each projectile has one casting client. A player
 // under the reticle confirms against their own motion, never a five-second
 // map position. A peer message alone cannot spend ammunition or alter HP.
 function streetContacts(){
   const trail=[],seen=new Map();
   let stroke=0;
   function reset(){trail.length=0;seen.clear()}
   function sample(n,o,now){
     trail.push({n,x:o.x,y:o.y,z:o.z,t:now,shift,ride:me.ride?.id});
     while(trail.length>9)trail.shift()
   }
   function distance(q,x,y,z){
     const dy=y-q.y;
     return hypot(x-q.x,z-q.z,max(0,-dy,dy-(q.ride?2.35:1.95)))
   }
   function sight(o,q){
     const end={x:q.x,y:q.y+1.12,z:q.z};
     if(RaceProtection.line(o,end))return false;
     const len=hypot(end.x-o.x,end.y-o.y,end.z-o.z);
     for(let s=.48;s<len-.35;s+=.56){
       const u=s/len;
       if(obAt(o.x+(end.x-o.x)*u,o.y+(end.y-o.y)*u,o.z+(end.z-o.z)*u,.08,.08))return false
     }
     return true
   }
   function cast(m){
     const fist=m.t==='field.punch',k=fist?'fist':m.gun,o=vehicle||player;
     if(fist&&m.rival==null)return;
     const {x,y,z}=m,radius=fist?0:RaceWard.radius(k);
     if(![x,y,z].every(Number.isFinite))return;
     const index=++stroke;
     m.stroke=index;
     let lo=0,hi=0;
     const targets=[];
     for(const q of peers.values()){
       if(q.offline||!q.hp||q.activity||q.ride&&q.ride.id===me.ride?.id)continue;
       if(fist&&q.id!==m.rival||hypot(q.x-o.x,q.z-o.z)>=230)continue;
       const mode=q.id===m.rival?1:radius&&distance(q,x,y,z)<radius&&sight(m,q)?2:0;
       const step=q.lastN||0;
       if(mode)targets.push([q.id,q.warp,mode,step]);
       if(q.hits!==1||!mesh?.active)continue;
       if(mesh.send(q.slot,[5,index,k,x,y,z,o.x,o.y,o.z,o.a,shift,mode,q.warp,step])){
         if(q.slot<30)lo|=1<<q.slot;
         else hi|=1<<(q.slot-30)
       }
     }
     if(lo)m.traceLo=lo;
     if(hi)m.traceHi=hi;
     if(targets.length)m.contacts=targets;
     if(!fist){
       if(radius){
         const splash=[];
         for(const u of FieldNet.units){
           if(u.id===m.hit||!u.hp)continue;
           const dy=y-u.y;
           if(hypot(x-u.x,z-u.z,max(0,-dy,dy-u.height))<=radius&&sight(m,u))splash.push(u.id)
         }
         if(splash.length)m.splash=splash
       }
       const cars=MotorNet.impacts?.(m,radius);
       if(cars?.length)m.cars=cars
     }
   }
   function review(slot,d,reliable=false){
     const p=bySlot.get(slot);
     if(!nodeHits||!p||p.hits!==1||!p.hp||p.activity||!Array.isArray(d)||d.length!==14)return;
     const [,id,k,x,y,z,sx,sy,sz,a,epoch,mode,life,step]=d;
     if(!Number.isSafeInteger(id)||id<=0||!Number.isSafeInteger(step)||epoch!==p.warp||life!==shift||
       (k!=='fist'&&(typeof k!=='string'||!Object.hasOwn(arsenal,k)))||
       ![x,y,z,sx,sy,sz,a].every(Number.isFinite)||![0,1,2].includes(mode))return;
     const now=performance.now(),self=vehicle||player;
     if(hypot(sx-self.x,sz-self.z)>280||hypot(x-sx,y-sy,z-sz)>240)return;
     const key=p.id+'/'+epoch+'/'+id;
     // Data channels are unordered. A socket retry can race or overtake
     // the original proposal. Never repeat the trace or authorise new damage.
     if(seen.has(key)){
       const prior=seen.get(key);
       if(reliable&&prior)send(prior);
       return
     }
     if(seen.size>=192)seen.delete(seen.keys().next().value);
     seen.set(key,null);
     if(!reliable&&k!=='fist')FieldNet.receive({t:'field.trace',slot,k,x,y,z});
     if(!mode||!me.hp||me.activity)return;
     const ride=me.ride?.id,fist=k==='fist',radius=fist?0:RaceWard.radius(k);
     const recent=trail.filter(v=>v.shift===shift&&v.ride===ride&&now-v.t<450);
     const point=recent.find(v=>v.n===step);
     const places=point?[point,...recent.filter(v=>v.n<step&&point.t-v.t<=200)]:[self,...recent];
     let strength=0;
     for(const v of places){
       const dx=v.x-sx,dz=v.z-sz,r=hypot(dx,dz),facing=dx*Math.sin(a)-dz*Math.cos(a);
       if(fist?(ride||r>3.25||abs(v.y-sy)>1.86||r>.84&&facing<r*.27):
         r>227||!p.ride&&r>3.8&&facing<r*.62)continue;
       const gap=distance({x:v.x,y:v.y,z:v.z,ride},x,y,z);
       if(mode===1){
         if(gap<=(ride!=null?3.1:1.03)){strength=1000;break}
       }else if(radius&&gap<radius&&sight({x,y,z},v)){
         strength=max(strength,round(770*(1-gap/radius)))
       }
     }
     const reply={t:'field.decision',v:[p.id,id,k,x,y,z,epoch,mode,life,strength]};
     seen.set(key,reply);send(reply)
   }
   return {cast,sample,review,reset}
 }
 const contacts=streetContacts();
