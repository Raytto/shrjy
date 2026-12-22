// Short, parallel parking pockets on surveyed local streets. Each 64 m cell
// belongs to a single 256 m traffic authority. Its address, kerb and markings
// do not depend on who approaches first, the frame rate or the graphics tier.
const SideParking=(()=>{
 const plans=new Map(),held=new Map(),pause=new Map(),pads=new Map();
 const finishes=[0xf0efea,0xd9dde1,0x333d48,0xe8e7e3,0x9ca4aa,0x26364b,0x67989d,
                 0xc8cac8,0x404e56,0x9c433a,0x587365,0x4d7595,0xefe7d9];
 const carsInTown=[0,27,35,28,0,7,27,35,0,4,28,30,0,35,7,27,0,3,24,28];
 const workStreet=[35,3,0,35,27,7,4,35,0,28];
 const distance2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
 let delay=0,lastX=1e6,lastZ=1e6;
 function reset(){
   plans.clear();held.clear();pause.clear();pads.clear();delay=0;lastX=lastZ=1e6
 }
 function hash(n){
   n=Math.imul(n^n>>>16,0x7feb352d);
   n=Math.imul(n^n>>>15,0x846ca68b);
   return (n^n>>>16)>>>0
 }
 const eligible=s=>s.k>=4&&s.k<=6&&!s.inside&&!s.r.link&&!s.taper&&!s.y&&!s.dy&&s.len>21&&
    s.r.kind!=='pedestrian'&&s.half>=1.96&&s.half<=4.15&&s.r.lanes<=2&&!s.r.name.includes('公交');
 function slot(s,u,side,id,n){
   const walk=s.laneWalk?1.74:s.k===4?1.92:0,margin=walk?walk+1.43:1.55;
   const si=side*s.co,co=-side*s.si,a=atan2(si,co);
   const x=s.a[0]+s.co*u+co*(s.half+margin),z=s.a[1]+s.si*u+si*(s.half+margin);
   const range=s.k===6?workStreet:carsInTown,style=hash(n+96)%67===0?38:range[hash(n)%range.length];
   const shade=hash(n+1),color=style===38?[0xff6032,0x18ccd4,0xf5bb2a][shade%3]:style===35?[0xdedfd8,0xcfd4d7,0xeceee4,0xb7bec6,0x657685][shade%5]:
     finishes[shade%finishes.length];
   const f=(hash(n+2)%41-20)*.01,r=(hash(n+3)%19-9)*.01;
   return {id,x,z,a,si,co,walk,margin,style,color,street:s.netIndex,
     X:x+co*r+si*f,Z:z+si*r-co*f,A:a+(hash(n+4)%53-26)*.001}
 }
 function reserved(q,s){
   const {x,z}=q;
   if(!CDTerrain.inBounds(x,z,12)||!CDTerrain.plain(x,z)||!CDRoads.streetSpace(x,z,6.15,s)||
       CDRoads.gardenAt(x,z)||SouthLakes.near(x,z,4)||CDPlaces.reserve(x,z,4.6)||
       CDPlaces.distance(x,z)<4.2||MetroMap.reserved(x,z,5,true))return true;
   if(CDRoads.brtStops.some(p=>distance2(p,q)<24**2))return true;
   return RaceProtection.inside({x,y:0,z},5)
 }
 // Test the entire car, the door and the way out. On footway streets the
 // full paving remains on the driver's left. Otherwise keep a walking line
 // outside the pocket. Centres alone can straddle a tree or a corner wall.
 function clear(q){
   const {x,z,si,co,walk}=q;
   for(const v of [-2.78,-1.39,0,1.39,2.78]){
     const u=x+si*v,b=z-co*v;
     if(abs(contactY(u,b,0))>.065||overWater(u,b)||obAt(u,.015,b,1.53,2.3,.116))return false;
     const d=walk?-1.97:2.05,X=u+co*d,Z=b+si*d;
     if(abs(groundAt(X,Z,.51))>.091||obAt(X,.015,Z,.69,1.88,.144))return false
   }
   for(const d of [-2.8,0,2.8]){
     const X=x+si*d-co*1.85,Z=z-co*d-si*1.85;
     if(obAt(X,.018,Z,.53,1.83,.136)||abs(contactY(X,Z,0))>.091||overWater(X,Z))return false
   }
   // The nose still sweeps forward as the wheels turn out to the left.
   // Check that path separately from the static footprint. A tree just
   // beyond the painted corner used to trap the first car on Yulin East.
   for(const [ahead,left] of [[4.12,.18],[5.39,.65],[6.37,1.61]]){
     const X=x+si*ahead-co*left,Z=z-co*ahead-si*left;
     if(obAt(X,.018,Z,1.42,2.12,.116)||abs(contactY(X,Z,0))>.091||overWater(X,Z))return false
   }
   return true
 }
 function layout(i,j){
   const key=i*4096+j;
   if(plans.has(key))return plans.get(key);
   const cx=i*64+32,cz=j*64+32,seed=hash(Math.imul(i,17197)^Math.imul(j,63853)^0x35becf);
   let best=[];
   if(CDTerrain.plain(cx,cz)&&CDTerrain.inBounds(cx,cz,8)){
     const p=CDRoads.nearest(cx+(seed%13-6),cz+((seed>>>8)%13-6),0,43,eligible);
     if(p){
       const s=p.s,pct=hash(seed+1)%100;
       // Single vehicles on narrow service lanes. Short irregular pairs
       // and trios on residential streets leave stretches of open frontage.
       if(pct>=(s.k===4?34:s.k===6?24:7)){
         const count=min(s.k===6?2:3,1+floor((s.len-21)/7.7),1+floor(hash(seed+2)%100/39));
         const point=(p.x-s.a[0])*s.co+(p.z-s.a[1])*s.si;
         const along=clamp(point+(hash(seed+3)%161-80)*.08,10.4,s.len-10.4);
         const first=s.r.oneway||seed&1?1:-1;
         const base='cp.'+i.toString(36)+'.'+j.toString(36)+'.';
         outer:for(const offset of [0,8.2,-8.2]){
           for(const side of s.r.oneway?[1]:[first,-first]){
             const row=[];
             for(let k=0;k<count;k++){
               const u=along+offset+(k-(count-1)*.5)*7.7;
               if(u<10.1||u>s.len-10.1)continue;
               const q=slot(s,u,side,base+k,seed+19*k);
               if(max(abs(q.x-cx),abs(q.z-cz))>27.75||reserved(q,s)||!clear(q))continue;
               row.push(q)
             }
             if(row.length>best.length)best=row;
             if(best.length===count)break outer
           }
         }
       }
     }
   }
   if(plans.size>=160)plans.delete(plans.keys().next().value);
   plans.set(key,best);return best
 }
 function occupied(q,who,network){
   if(typeof WorkshopFront!=='undefined'&&WorkshopFront.reserve(q.x,q.z,3.7))return true;
   const {x,z}=q;
   if(abs(who.y)<3.2&&distance2(who,q)<4.26**2)return true;
   if(network)for(const p of Online.peers.values())if(abs(p.y)<3.2&&distance2(p,q)<4.26**2)return true;
   if(CityLife.curbReserved(x,z,4.5)||gate==='cake'&&CakeCart.busy(x,z,4.5)||
      typeof ChengduStalls!=='undefined'&&ChengduStalls.blocked(x,z,4.5)||
      typeof ClothesMarket!=='undefined'&&ClothesMarket.near(x,z,4.5))return true;
   for(const v of cars){
     if(v.dead||abs(v.y)>2.8||abs(v.x-x)>12||abs(v.z-z)>12)continue;
     if(distance2(q,v)<(3.54+v.def.d*.5)**2)return true
   }
   for(const v of parkedRigs)if(!v.dead&&abs(v.y)<4.5&&distance2(v,q)<(4.2+(v.def?.d??8)*.5)**2)return true;
   for(const n of crowd)if(!n.seated&&abs(n.y)<2.52&&distance2(n,q)<3.67**2)return true;
   return false
 }
 function spawn(q,network){
   const c=addCar(q.X,q.Z,q.A,q.color,q.style,false,false);
   c.sidePark=true;c.originBay=q.id;c.y=contactY(c.x,c.z,0);
   if(network&&!FleetNet.spawn(c,q.id)){
     // addCar appends synchronously. A lost lease must never leave a
     // client-only copy enterable on top of another authority's object.
     cars.splice(cars.indexOf(c),1);return
   }
   held.set(q.id,c);pads.set(q.id,q)
 }
 function trim(who,network,far){
   for(const [id,t] of pause)if(t<=sim)pause.delete(id);
   for(const [id,q] of pads)if(distance2(who,q)>far*far||abs(contactY(q.x,q.z,0))>.075)pads.delete(id);
   for(const [id,c] of held){
     if(c===vehicle||c.lastTaken!=null||c.motorId||c.dead||c.streetMirror||!cars.includes(c)||
        c.hull<c.hullMax||c.driver||c.passenger||c.tagged||c.trip>.08||abs(c.sp)+abs(c.vx)+abs(c.vz)+abs(c.vy)>.12){
       // Once a driver, collision or other player takes control, never
       // teleport or recycle their vehicle. A destroyed bay can refill later.
       held.delete(id);pause.set(id,sim+120);continue
     }
     if(distance2(who,c)<far*far)continue;
     if(network&&c.streetId){
       if(!ZoneNet.local(id)||c.streetPending>performance.now())continue;
       let seen=false;
       for(const p of Online.peers.values())if(distance2(p,c)<far*far){seen=true;break}
       if(seen)continue;
       FleetNet.retire(c)
     }
     if(nearCar===c)nearCar=null;
     held.delete(id);cars.splice(cars.indexOf(c),1)
   }
 }
 function tick(dt){
   if((delay-=dt)>0||!player||Online.arena||!CDRoads.active)return;
   delay=.26;
   const network=Online.active,who=vehicle||player;
   if(network&&(!ZoneNet.ready||!Online.connected))return;
   const range=2*clamp((budget.carPhysics??budget.carRange)+72,136,215),far=range+45;
   trim(who,network,far);
   if(abs(who.y)>18||!CDTerrain.plain(who.x,who.z))return;
   const jump=(lastX-who.x)**2+(lastZ-who.z)**2>range**2;
   lastX=who.x;lastZ=who.z;
   const limit=ceil(range/7.4),todo=[];
   if(held.size>=limit+4)return;
   for(let i=floor((who.x-range-28)/64);i<=floor((who.x+range+28)/64);i++)
    for(let j=floor((who.z-range-28)/64);j<=floor((who.z+range+28)/64);j++){
      const d=(i*64+32-who.x)**2+(j*64+32-who.z)**2;
      if(d<(range+38)**2)todo.push({i,j,d})
    }
   todo.sort((a,b)=>a.d-b.d);
   let scans=jump?12:6,added=jump?13:5;
   for(const {i,j} of todo){
     // Each cell fits a 448 m stream tile. Its street trees mount at
     // detail level 2. Never cache a bay against an unloaded street.
     const sector=CDRoads.tiles.get(CDRoads.id(floor(i*64/CDRoads.tileSpan),floor(j*64/CDRoads.tileSpan)));
     if(sector&&sector.level<2)continue;
     if(!plans.has(i*4096+j)&&--scans<0)continue;
     for(const q of layout(i,j)){
       const d=distance2(q,who);
       if(held.has(q.id)||d>range*range||held.size>=limit&&d>65**2)continue;
       if(network){
         const row=ZoneNet.get(q.id);
         if(row){
           if((row[1]-q.x)**2+(row[3]-q.z)**2<.45**2)pads.set(q.id,q);
           continue
         }
         if(!ZoneNet.owns(q.X,q.Z)||!FleetNet.bayOpen(q.id))continue
       }
       if(pause.has(q.id)||occupied(q,who,network)||!clear(q))continue;
       spawn(q,network);
       if(!--added||held.size>=limit+4)return
     }
   }
 }
 // Pockets stay at the original location when a car pulls out. Use the
 // existing instance batch, below the contact shadow and clear of footways.
 function draw(){
   if(Online.arena||!pads.size)return;
   const p=camera.position;
   for(const q of pads.values()){
     const d=distance2(q,p)+p.y*p.y*.64;
     if(d>326**2)continue;
     const stripe=(u,v,y,w,l,col)=>dyn.add(trs(m1,q.x+q.co*u+q.si*v,y,q.z+q.si*u-q.co*v,w,.004,l,-q.a),col);
     const stone=q.walk?0x85898a:0x646a70,white=q.walk?0xdddcd0:0xc6c9c3;
     // margin also measures the existing footway. Only the pocket is
     // resurfaced, never the footway or an extra strip toward the building.
     const halfBay=q.margin-q.walk;
     stripe(0,0,.016,2*halfBay-.08,7.66,stone);
     if(d>84**2)continue;
     stripe(halfBay-.083,0,.021,.068,7.55,0x505559);
     for(const u of [-1,1])for(const v of [-1,1]){
       stripe(u*1.21,v*2.86,.025,.075,.83,white);
       stripe(u*.949,v*3.24,.025,.465,.071,white)
     }
     if(d>30**2)continue;
     // Short slotted gutter aligned with the kerb, never a physical wall.
     stripe(1.05,-3.53,.023,.37,.29,0x43494d);
     for(const t of [-1,0,1])stripe(1.05,-3.53+t*.076,.028,.295,.03,0x797f7d)
   }
 }
 return {reset,tick,draw}
})();
