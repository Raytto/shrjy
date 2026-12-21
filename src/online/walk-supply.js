// Only designated map pedestrians and our own commuters enter this pool.
 // Street drivers, seats, passengers, sports guests and mission actors remain
 // attached to their original system, even while temporarily on foot.
 const ordinary=n=>!n.seated&&!n.pooled&&(!n.partner||n.walkFriend&&!n.partner.out)&&!n.guest&&!n.mate&&!n.follow&&n!==buddy&&
    !n.courtPass&&!n.courtSit&&!n.captured&&!n.streetTask&&!n.dead;
 function visibleToPeer(x,z,r){
    for(const p of Online.peers.values())if(!p.activity&&p.hp>0&&(p.x-x)**2+(p.z-z)**2<r*r)return true;
    return false
 }
 function borrow(x,z){
    const n=idle.pop()||civilian(x,z,null,true);
    Object.assign(n,{x,z,y:0,path:null,gait:null,goal:0,walkId:null,walkKind:0,walkStun:0,walkLast:0,
       walkRow:null,walkAt:0,walkAge:0,extra:false,seated:false,pooled:false,life:64,vital:64,
       down:0,rescuedDown:0,angry:0,strike:0,panic:0,wait:0,look:0,stuck:0,wave:0,swim:false,tilt:0,
       stay:0,stayQuiet:0,overtime:0,sleep:0,follow:false,rn:null});
    return n
 }
 function park(n){
    if(n.orbMasked&&typeof Partners!=='undefined')Partners.unbind?.(n);
    if(n.streetDown?.borrowed)n.streetDown=null;
    if(n.roadWalk)RoadWalks.release(n);
    if(n===neighbor)neighbor=null;
    if(n===sayWho)talkEnd=now;
    n.walkId=n.walkRow=null;n.walkStun=0;n.gait=null;n.seated=n.pooled=true;
    if(n.walkHome){
       const h=homes.get(n.walkHome);
       if(h){Object.assign(n,h.start);h.retry=performance.now()+1750}
    }else{
       n.rn=null;n.path=null;
       if(!idle.includes(n))idle.push(n)
    }
 }
 function drop(id){
    const n=active.get(id);
    if(n){active.delete(id);park(n)}
 }
 function retire(n){
    if(!n.walkId||n.walkHome||!ZoneNet.end(n.walkId))return false;
    drop(n.walkId);return true
 }
 function spawn(n,kind){
    const id=n.walkHome||ZoneNet.uid('n');
    n.walkKind=kind;n.walkId=id;
    if(!ZoneNet.owns(n.x,n.z)||ZoneNet.has(id)||!ordinary(n)){park(n);return false}
    const r=pack(n);
    if(!valid(r)||!ZoneNet.put(r)){park(n);return false}
    active.set(id,n);n.walkRow=r;n.walkAt=performance.now()+n.id%11*13;
    if(typeof Partners!=='undefined')Partners.bind?.(n);
    return true
 }
 function reset(){
    for(const id of active.keys())drop(id);
    for(const h of homes.values())Object.assign(h.n,h.start,{seated:false,pooled:false,walkId:null});
    homes.clear();idle.length=0;next=0
 }
 function join(){
    reset();
    for(const n of crowd){
       if(!n.walkHome||!ordinary(n))continue;
       const {x,y,z,a,heading,goal,wait,look,wave,life,vital}=n;
       homes.set(n.walkHome,{n,start:{x,y,z,a,heading,goal,wait,look,wave,life,vital,panic:0,down:0,vx:0,vy:0,vz:0,tilt:0,
           speed:0,angry:0,rescuedDown:0,stuck:0,swim:false},retry:0});
       n.seated=n.pooled=true
    }
    for(const n of locals.people)if(ordinary(n)){n.pooled=n.seated=true;n.path=null}
 }
 function fixed(t){
    for(const [id,h] of homes){
       const n=h.n;
       if(t<h.retry||active.has(id)||ZoneNet.has(id)||!ZoneNet.owns(h.start.x,h.start.z))continue;
       n.seated=n.pooled=false;spawn(n,0)
    }
 }
 // Outside the original campus, use the tapered surveyed road edges instead
 // of sampling street rectangles. Avoid junction mouths and raised ramps.
 function sidewalk(n,c){
    if(!CDRoads.active||c.y>9||c.y< -1.2)return false;
    const solo=!Online.active;
    const reach=solo?clamp(budget.walkRange*.61,59,145):max(80,min(198,budget.walkRange*.93));
    const clear=([x,z])=>!CDRoads.onRoad(x,z,0)&&!isRiver(x,z)&&!obAt(x,.03,z,.35,1.72,.39)&&abs(terrainDeck(x,z,.79))<.36;
    const eligible=s=>s.k>=2&&s.k<=5&&!s.r.link&&!s.y&&!s.dy&&s.r.kind!=='pedestrian'&&s.len>21&&
       (!solo||s.k<5||s.laneWalk);
    for(let i=0;i<6;i++){
       const a=++locals.key*2.39996,rad=23+((locals.key*233)%673)/673*(reach-23);
       const found=CDRoads.nearest(c.x+sin(a)*rad,c.z+cos(a)*rad,0,52,eligible);
       if(!found)continue;
       const {s}=found,side=locals.key%2?1:-1;
       // The narrowest strip is 1.74 m. Stagger solo walkers within it
       // and vary turnaround points without consuming the world seed.
       const v=side*(s.half+(solo?.71+(locals.key*7%13)*.048:.96));
       const span=min(.26,(solo?6.2+(locals.key*31%17)*.29:10)/s.len);
       const d=clamp(((found.x-s.a[0])*s.co+(found.z-s.a[1])*s.si)/s.len,.13+span,.87-span);
       const end=t=>[s.a[0]+t*s.co*s.len+mix(s.x1,s.x2,t)*v,s.a[1]+t*s.si*s.len+mix(s.z1,s.z2,t)*v];
       const [x,z]=end(d-side*span),[tx,tz]=end(d+side*span),distance=hypot(x-c.x,z-c.z);
       if(!Number.isFinite(distance)||distance<19||distance>reach||nearView(x,z,.21))continue;
       if(!solo&&(!ZoneNet.owns(x,z)||visibleToPeer(x,z,25)))continue;
       if(crowd.some(p=>p!==n&&!p.seated&&(p.x-x)**2+(p.z-z)**2<(solo?6.2:3.6)**2)||
          cars.some(p=>!p.dead&&(p.x-x)**2+(p.z-z)**2<3.3**2))continue;
       let y=.029;
       if(solo){
          // Use the actual floor, not the road centreline. A shifted road
          // edge can end on stairs, a crater rim or a crossing.
          const start=floorAt(x,0,z,.23);
          if(!Number.isFinite(start)||abs(start)>.23)continue;
          let safe=true;
          for(let j=0;j<=12;j++){
             const X=mix(x,tx,j/12),Z=mix(z,tz,j/12);
             const surface=CDRoads.wheelSurface(X,Z,0);
             if((surface!=='stone'&&surface!=='concrete')||!clear([X,Z])||
                !(abs(floorAt(X,0,Z,.23)-start)<=.23)){safe=false;break}
          }
          if(!safe)continue;
          y=start;
          Object.assign(n,{goal:0,vital:64,wait:0,stuck:0,look:0,seated:false,pooled:false,sleep:0,
             tilt:0,swim:false,extraBorn:sim})
       }else if(![d-span,d-span*.5,d,d+span*.5,d+span].every(t=>clear(end(t))))continue;
       const h=atan2(tx-x,tz-z);
       Object.assign(n,{x,z,y,a:h,heading:h,vy:0,vx:0,vz:0,speed:1.21,path:[[tx,tz],[x,z]],stay:sim+3.6});
       locals.serial++;locals.added++;dress(n,solo);return true
    }
    return false
 }
 function supply(){
    if(Online.arena||!ZoneNet.ready||!Online.connected||Online.me?.activity||race)return;
    const c=vehicle||player,target=clamp(budget.bonus,5,19),reach=max(138,min(248,budget.walkRange*.87));
    let nearby=0,removed=0,mine=0;
    for(const n of active.values())if(n.walkKind===1){
       const local=ZoneNet.local(n.walkId),d=blip(n,c);
       if(local&&removed<3&&d>reach&&!visibleToPeer(n.x,n.z,reach+33)&&!n.down&&!n.rescuedDown&&!n.panic&&
          sim>n.stay&&d>38&&(d>budget.walkRange+35||!nearView(n.x,n.z,.23))&&retire(n)){
          removed++;locals.removed++;continue
       }
       if(local)mine++;
       if(d<=reach)nearby++
    }
    for(let i=0;i<2&&nearby<target&&mine<38;i++){
       const n=borrow(c.x,c.z);n.extra=true;
       if(!popExtra(n,c)&&!sidewalk(n,c)){park(n);break}
       if(spawn(n,1)){nearby++;mine++}
    }
    locals.near=nearby
 }
