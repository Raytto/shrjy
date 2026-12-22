 // Ground queries and turning run only on the current lease holder, using
 // the very same ramps, steps, craters and debris that a player collides with.
 function createHunt(current,send){
   let species={},seq=0,next=0,targets=0,targetsHi=0;
   const q=v=>round(v*1000)*.001;
   const mesh=typeof window!=='undefined'?window.parkOnline?.mesh:null;
   function reset(){targetsHi=targets=seq=next=0;species={}}
   function setup(m){species=m.kinds||{};seq=max(seq,m.sequence||0)}
   function find(m){
     const l=ZoneNet.lease(m.x,m.z);
     if(!l?.mine||l.epoch!==m.e)return;
     const choices=[];
     for(let i=0;i<26&&choices.length<6;i++){
       const a=m.a+(Math.random()-.5)*(m.patch||i>=12?6.28:2.17),len=m.patch?(i?Math.random()*m.patch:0):12+Math.random()*23;
       const x=m.x+len*sin(a),z=m.z-len*cos(a);
       const y=floorAt(x,m.y+.77,z,.55);
       if(!Number.isFinite(y)||abs(y-m.y)>3.8||obAt(x,y+.1,z,.68,1.26)||!ZoneNet.lease(x,z))continue;
       if([...Online.peers.values(),Online.me].some(p=>hypot(x-p.x,z-p.z)<8.2))continue;
       choices.push([q(x),q(y),q(z)])
     }
     send('place',{id:m.id,e:m.e,choices})
   }
   function target(n){
     let who=null,d=Online.arena?22:n.kind==='ram'?19:16;
     for(const p of [Online.me,...Online.peers.values()]){
       if(!((p.slot<30?targets:targetsHi)&(1<<(p.slot%30)))||p.ride||p.activity||!p.hp||abs(p.y-n.ground)>5)continue;
       const r=hypot(p.x-n.tx,p.z-n.tz);
       if(r>=d)continue;
       if(!Online.arena){
         let blocked=false;
         for(let s=1.4;s<r-.6;s+=1.4){
           const u=s/r;
           if(obAt(n.tx+(p.x-n.tx)*u,n.ground+.7+(p.y-n.ground)*u,n.tz+(p.z-n.tz)*u,.24,.55)){blocked=true;break}
         }
         if(blocked)continue
       }
       who=p;d=r
     }
     return [who,d]
   }
   // The approach samples are too far apart to see a wall between two
   // adjacent bodies. Sweep the last short reach, including the endpoint,
   // on the elected street client with the same solids used for pursuit.
   function contact(n,p,d){
     if(Online.arena||Online.nodeHits!==true)return true;
     const dy=p.y-n.ground;
     if(abs(dy)>3)return false;
     const count=max(1,Math.ceil(hypot(d,dy)/.35));
     for(let i=1;i<=count;i++){
       const u=i/count;
       if(obAt(n.tx+(p.x-n.tx)*u,n.ground+.7+dy*u,n.tz+(p.z-n.tz)*u,.19,.55,.05))return false
     }
     return true
   }
   function step(n,dt){
     const [who,d]=target(n),spec=species[n.kind];
     if(!who||!spec||Online.serverNow<n.stop)return;
     const angle=atan2(who.x-n.tx,who.z-n.tz),reach=spec[2]*.4+1.25;
     n.ta=angle;
     let swing=-1;
     if(d>reach){
       const sign=n.side||(n.id%2?1:-1),len=min(d-.5,spec[1]*dt);
       const radius=n.kind==='ram'?.72:n.kind==='moth'?.32:.42;
       for(const turn of [0,.52,1.06,1.42,1.78,-.67,-1.24,-1.7]){
         const a=angle+turn*sign,x=n.tx+len*sin(a),z=n.tz+len*cos(a);
         const floor=floorAt(x,n.ground+.52,z,radius);
         if(!Number.isFinite(floor)||floor< -89||floor>199||abs(floor-n.ground)>.63||
            obAt(x,floor+(n.kind==='moth'?2.0:.09),z,radius,min(spec[2],1.85)))continue;
         n.ground=floor;n.tx=x;n.tz=z;n.ty=floor+(n.kind==='moth'?2.4:0);n.ta=a;
         n.side=turn===0?0:Math.sign(turn)*sign;
         break
       }
     }else if(contact(n,who,d))swing=who.slot;
     return [n.id,n.epoch,q(n.tx),q(n.ground),q(n.tz),q(n.ta),swing]
   }
   function tick(){
     const units=current();
     if(!ZoneNet.ready||!Online.connected||!units.length)return;
     const now=performance.now();if(now<next)return;
     const dt=clamp((now-next+156)/1000,.1,.32);next=now+156;
     // Keep the existing 30-row wire limit even if a single keeper owns
     // more than half of a room's roaming population after a handoff.
     const list=[],fast=new Map();
     function flush(){
       send('move',{seq:++seq,list:list.slice()});
       for(const [slot,batch] of fast)mesh.send(slot,[2,seq,batch]);
       list.length=0;fast.clear()
     }
     for(const n of units){
       if(n.owner!==Online.me.slot)continue;
       const l=ZoneNet.lease(n.tx,n.tz);
       if(!l?.mine||n.epoch!==l.epoch)continue;
       const row=step(n,dt);if(!row)continue;
       n.decision=now;n.number=seq+1;list.push(row);
       if(mesh?.active)for(const s of l.members)if(s!==n.owner){
         if(Online.cityLink){
           const peer=Online.bySlot.get(s);
           if(!peer||!peer.hp||peer.activity||hypot(peer.x-n.tx,peer.z-n.tz)>=160)continue
         }
         if(!fast.has(s))fast.set(s,[]);
         fast.get(s).push(row)
       }
       if(list.length===30)flush()
     }
     if(list.length)flush()
   }
   function fast(slot,num,list){
     const units=current();
     if(!Online.connected||!Number.isSafeInteger(num)||num<1||!Array.isArray(list)||list.length>30)return;
     for(const r of list){
       if(!Array.isArray(r)||r.length!==7||!r.every(Number.isFinite))continue;
       const [id,e,x,y,z,a]=r,n=units.find(n=>n.id===id);
       if(!n||n.owner!==slot||n.epoch!==e||n.number>=num||hypot(n.tx-x,n.tz-z)>3.9||
         abs(n.ground-y)>1.8||abs(a)>32||Online.serverNow<n.stop)continue;
       const l=ZoneNet.lease(n.tx,n.tz);
       if(l?.slot!==slot||l.epoch!==e)continue;
       n.decision=performance.now();n.number=num;
       Object.assign(n,{tx:x,tz:z,ground:y,ty:y+(n.kind==='moth'?2.4:0),ta:a})
     }
   }
   return {setup,find,fast,reset,tick,update(v,hi=0){targets=v;targetsHi=hi}}
 }
