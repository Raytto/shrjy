// Dockless cycles. A bay is tied to a surveyed location, not to the
// player's path or graphics budget. The same street ID travels with the
// rider and becomes a parked street object again on dismount.
const SharedBikes=(()=>{
 const free=new Map(),cool=new Map(),plans=new Map();
 const blue=0x198eee,gold=0xffbc13,spacing=.978;
 let delay=0;
 function reset(){free.clear();cool.clear();plans.clear();delay=0}
 function bay(id,x,z,a,n,variant){
   const rows=[];
   for(let i=0;i<n;i++){
     const u=(i-(n-1)*.5)*spacing,v=((i*5+variant)%7-3)*.034;
     rows.push({id:id+'.'+i,x:x+cos(a)*u+sin(a)*v,z:z+sin(a)*u-cos(a)*v,
       a:a+((i*3+variant)%5-2)*.023,color:((variant+i*7)%11<5)?gold:blue})
   }
   return {x,z,rows}
 }
 // Keep the lobby apron, crosswalk, garage approach, existing rack and
 // both main pedestrian routes clear. Face the open side of each bay.
 const campus=[
   // D4 west. The east verge of Tuoxin East St is 4.5 m across, leaving
   // a continuous walking strip behind all five cycles. Retain slot IDs.
   bay('cb.p0',-196.18,179.8,-HPI,5,2),
   bay('cb.p1',-166.28,148.5,-HPI,4,0),
   bay('cb.p2',-163.23,211,HPI,4,8)
 ];
 const eligible=s=>s.k>=2&&s.k<=6&&!s.inside&&!s.r.link&&!s.taper&&s.half<14&&
   !s.dy&&!s.y&&s.len>8&&s.r.kind!=='pedestrian';
 function margin(p){
   const s=p.s,r=s.half+7;
   // Keep original placements around authored sites, entrances and services.
   if(!s.laneWalk&&(s.k>4||s.r.traced)||CDPlaces.distance(p.x,p.z)<r||
      CDPlaces.reserve(p.x,p.z,r)||MetroMap.reserved(p.x,p.z,r,true))return 1.53;
   return s.laneWalk?2.84:3.04
 }
 function site(i,j){
   const key=i*1024+j;
   if(plans.has(key))return plans.get(key);
   const cx=i*128+64,cz=j*128+64;
   let rack=null;
   if(CDTerrain.plain(cx,cz)&&CDTerrain.inBounds(cx,cz,10)){
     const p=CDRoads.nearest(cx,cz,0,49,eligible);
     if(p&&!(typeof SwunMobility!=='undefined'&&SwunMobility.near(p,0))){
       const s=p.s,verge=margin(p),rnd=(Math.imul(i,9719)^Math.imul(j,54851))>>>0;
       const along=clamp((p.x-s.a[0])*s.co+(p.z-s.a[1])*s.si,3.42,s.len-3.42);
       // A rack on a corner can retreat along this same block. Try both
       // shoulders at its original station first; never move to a new zone.
       search:for(const delta of verge>1.53?[0,6,-6,12,-12,18,-18]:[0]){
         const u=along+delta;
         if(delta&&(u<3.42||u>s.len-3.42))continue;
         for(const side of [rnd%2?1:-1,rnd%2?-1:1]){
           // Both the 1.74 m and 1.92 m sidewalks leave room for the full
           // cycle and the player's shoulder outside the walking line. The
           // 128 m ownership cell, slot IDs and existing campus bays stay put.
           const r=side*(s.half+verge);
           const x=s.a[0]+u*s.co-r*s.si,z=s.a[1]+u*s.si+r*s.co;
           // Keep all slots on one side of a zone boundary. This prevents
           // different authorities from each choosing a different shoulder.
           if(max(abs(x-cx),abs(z-cz))>59||!CDTerrain.plain(x,z)||!CDTerrain.inBounds(x,z,5))continue;
           if(delta&&(CDPlaces.distance(x,z)<4.4||CDPlaces.reserve(x,z,4.4)||MetroMap.reserved(x,z,4.4,true)))continue;
           const candidate=bay('cb.'+i.toString(36)+'.'+j.toString(36),x,z,atan2(side*s.si,side*s.co),4+((rnd>>>3)&1),rnd%11);
           if(verge>1.53&&candidate.rows.some(q=>!CDRoads.streetSpace(q.x,q.z,2)))continue;
           if(candidate.rows.some(q=>CDRoads.onRoad(q.x+sin(q.a)*.86,q.z-cos(q.a)*.86,0)||CDRoads.water(q.x,q.z)))continue;
           rack=candidate;break search
         }
       }
     }
   }
   if(plans.size>=100)plans.delete(plans.keys().next().value);
   plans.set(key,rack);return rack
 }
 const nearby=(p,q,r)=>abs(p.x-q.x)<r&&abs(p.z-q.z)<r&&(p.x-q.x)**2+(p.z-q.z)**2<r*r;
 function clear(q){
   if(typeof WorkshopFront!=='undefined'&&WorkshopFront.reserve(q.x,q.z,.9))return false;
   const {x,z,a}=q;
   for(const d of [-.63,0,.63]){
     const u=x+d*sin(a),v=z-d*cos(a);
     if(abs(groundAt(u,v,.4))>.15||obAt(u,.06,v,.405,1.42,.18)||overWater(u,v))return false
   }
   return !cars.some(c=>!c.dead&&abs(c.y)<1.9&&nearby(c,q,c.style===15?.81:2.48))
 }
 function supply(b,network){
   if(network&&!ZoneNet.owns(b.x,b.z))return false;
   const required=[];
   for(const q of b.rows){
     if(network?!FleetNet.bayOpen(q.id):free.has(q.id)||cool.has(q.id))continue;
     required.push(q)
   }
   // A parked moving vehicle, a tree, a missing kerb or a player taking
   // cover on the sidewalk can postpone a complete, previously empty bay.
   if(!required.length||required.some(q=>!clear(q)||abs(player.y)<2.1&&nearby(player,q,1.5)))return false;
   // SMU campus stations must remain discoverable even when
   // other campuses have already filled the shared free-bike budget.
   // Preserve the global cap for procedural street bays.
   if(!network&&free.size+required.length>38&&!required[0]?.id?.startsWith('cb.sw'))return false;
   for(const q of required){
     const c=addCar(q.x,q.z,q.a,q.color,15,false,false);
     c.y=groundAt(q.x,q.z,.4);c.originRack=q.id;
     if(network)FleetNet.parkCycle(c,q.id);
     else free.set(q.id,c)
   }
   return true
 }
 function trim(who){
   for(const [id,t] of cool)if(sim>=t)cool.delete(id);
   for(const [id,c] of free){
     if(c===vehicle)continue;
     if(c.dead||!cars.includes(c)){free.delete(id);cool.set(id,sim+120);continue}
     if(nearby(c,who,221)||c.lastTaken!=null||c.hull<c.hullMax||abs(c.sp)>.25)continue;
     free.delete(id);
     if(nearCar===c)nearCar=null;
     cars.splice(cars.indexOf(c),1)
   }
 }
 function tick(dt){
   if((delay-=dt)>0||!player||Online.arena)return;
   delay=.63;
   const network=Online.active,who=vehicle||player;
   if(network&&(!ZoneNet.ready||!Online.connected))return;
   if(!network)trim(who);
   let left=2;
   function around(p){
     const need=b=>b&&nearby(p,b,156)&&supply(b,network)&&!--left;
     for(const b of campus)if(need(b))return;
     if(!CDRoads.active)return;
     if(typeof WangjiangMobility!=='undefined'&&WangjiangMobility.near(p,156))
       for(const b of WangjiangMobility.bikes(bay))if(need(b))return;
     if(typeof JianganMobility!=='undefined'&&JianganMobility.near(p,156))
       for(const b of JianganMobility.bikes(bay))if(need(b))return;
     if(typeof SwunMobility!=='undefined'&&SwunMobility.near(p,156))
       for(const b of SwunMobility.bikes(bay))if(need(b))return;
     const u=floor(p.x/128),v=floor(p.z/128);
     for(let i=u-1;i<=u+1;i++)for(let j=v-1;j<=v+1;j++)if(need(site(i,j)))return
   }
   around(who);
   if(network&&left)for(const p of Online.peers.values()){
     if(!nearby(who,p,110)&&nearby(who,p,460))around(p);
     if(!left)break
   }
 }
 return {tick,reset}
})();
