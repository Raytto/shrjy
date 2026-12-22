// A cell is a candidate, never a guarantee. Re-test the actual world instead
// of planting a prop in a road on the strength of the centre sample alone.
const cells=new Map(),keepOut=new Map(),ring=[],groups=[],drinks=[];
// One tested site per garden cluster (seed 20261220, garden indices
// 2/3/8/13). Freeze the sample: destruction IDs cannot depend on which
// road meshes were streamed first, or on local cars and other players.
const lawnDates=[[3281,-11396,2],[-3467,-16259,1],[0,4933,0],[368,12437,0]]
 .map(([x,z,q])=>({x,z,y:.018,a:q*HPI}));
function matchLawns(){return lawnDates}
const span=22, maxDistance=78, sector=(i,j)=>i*16384+j;
const keyOf=(x,z)=>sector(floor(x/16),floor(z/16));
const polar=Array.from({length:8},(_,i)=>[sin(i*TAU/8),cos(i*TAU/8)]);
const spotDistance=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
let checked=false,lastX=Infinity,lastZ=Infinity,lastPlan=-1,passes=0,epoch=0;
const guixi0=GuixiGarden.P(0,463),guixi1=GuixiGarden.P(2180,1115);
const guixi=(x,z)=>x>guixi0[0]&&x<guixi1[0]&&z>guixi0[1]&&z<guixi1[1];
function reserve(x,z,r){
 if(!Number.isFinite(x)||!Number.isFinite(z))return;
 const o={x,z,r},w=r+5;
 for(let i=floor((x-w)/16);i<=floor((x+w)/16);i++)
  for(let j=floor((z-w)/16);j<=floor((z+w)/16);j++){
    const k=sector(i,j);if(!keepOut.has(k))keepOut.set(k,[]);
    keepOut.get(k).push(o)
  }
}
function exclusions(){
 checked=true;
 // Avoid the ground-floor entrance and the standing point, which are not
 // always the same. A reserve job never assigns a building or furniture ID.
 for(const p of parkStops.concat(guiStops,Daylife.food)){
   reserve(p.x,p.z,3.3);reserve(p.px,p.pz,3.5)
 }
 for(const p of MetroMap.stops)for(const e of p.exits)reserve(e.x,e.z,12);
 for(const m of districts){
   reserve(m[2],m[3],6.7);reserve(m[4],m[5],6.7);
   if(m.regatta||m.venue==='legou'){reserve(m.x,m.z,6.7);reserve(m.a,m.b,6.7)}
 }
 // Keep both the D4 kart ramp and the pedestrian crossing at its foot
 // clear of mobile vendors, spare stools and street furniture.
 for(let z=264;z<=344;z+=8)reserve(-204,z,8.4);
 for(const m of parkDestinations.concat(CDPlaces.marks)){reserve(m.a,m.b,6.7);reserve(m.x,m.z,5.2)}
 for(const site of [[64,278],[-101,-2067],[-814,-3184],[-873,-4595],[-975,-11808],[-857,-12758],
                    [-551,-1090],[-629,-7183],[703,-12485]])reserve(...site,18);
 // West gate, commuting taxi point, courtyard and the south gatehouse.
 reserve(-165,191,48);reserve(-151.8,224.2,9);
 for(const site of lawnDates)reserve(site.x,site.z,4.6);
 if(typeof Hotpot!=='undefined')for(const p of Hotpot.sites())reserve(p.x,p.z,4.2);
 if(typeof MaltCandy!=='undefined')for(const p of MaltCandy.sites())reserve(p.x,p.z,4.2);
 if(typeof EarCare!=='undefined')for(const p of EarCare.sites())reserve(p.x,p.z,3.1);
 for(const p of Daylife.food)if(p.o)reserve(p.o.x,p.o.z,4.6)
}
function roadOrWater(x,z){
 return ranStep(x,z)!==0||CDRoads.onRoad(x,z)||overWater(x,z)||Angling.pondLevel(x,z)>.068
}
// Roadside objects can be much longer than a stool. Include the live group
// and its approach, even when the group was here before the vehicle.
function curbReserved(x,z,r,fixed=false){
 if(!checked)exclusions();
 const row=keepOut.get(keyOf(x,z));
 if(row&&row.some(p=>(p.x-x)**2+(p.z-z)**2<(r+p.r)**2))return true;
 if(!fixed&&(FixedBenches.blocked(x,z,r)||groups.some(o=>(o.x-x)**2+(o.z-z)**2<(r+o.r+1)**2)||
    drinks.some(o=>(o.x-x)**2+(o.z-z)**2<(r+.46)**2)))return true;
 for(let i=floor((x-r-3)/32);i<=floor((x+r+3)/32);i++)
  for(let j=floor((z-r-3)/32);j<=floor((z+r+3)/32);j++)
   if(streetSeats.get(i*8192+j)?.some(p=>(p.x-x)**2+(p.z-z)**2<(r+2.83)**2))return true;
 return false
}
function occupiedPatch(x,z,r){
 if(FixedBenches.blocked(x,z,r)||StreetCast.reserved(x,z,r)||gate==='cake'&&CakeCart.busy(x,z,r))return true;
 const visitor=gate==='bottle'&&BottleWitness.person();
 if(visitor&&spotDistance(visitor,{x,z})<(r+1.6)**2)return true;
 if(r>.5&&drinks.some(d=>(d.x-x)**2+(d.z-z)**2<(r+.57)**2))return true;
 if(RaceProtection.inside({x,y:0,z},r+1.1))return true;
 for(const p of cars)if(!p.dead&&abs(p.y)<3&&(x-p.x)**2+(z-p.z)**2<(r+3.3)**2)return true;
 return false
}
function blockedSite(x,z,r){
 // Preserve the approach and the braking lane after the Jinjiang jump.
 // Include the rider, the stall frame and the surrounding seats.
 if(typeof FlightPark!=='undefined'&&FlightPark.clearway(x,z,9,9))return true;
 if(typeof StreetPlay!=='undefined'&&StreetPlay.reserved(x,z,r))return true;
 if(ChengduStalls.blocked(x,z,r)||typeof ClothesMarket!=='undefined'&&ClothesMarket.near(x,z,r)||
    typeof SportsHalls!=='undefined'&&SportsHalls.near(x,z,r+1.28))return true;
 if(!CDTerrain.inBounds(x,z,r+12))return true;
 if(x>west-6&&x<east+6&&z>north-6&&z<coast+6){
   if((x>-159-r&&x< -73+r&&z>143-r&&z<240+r)||abs(x-avenueX(z))<42+r||
      !RoadReal.clearLane(x,z,r+.77,true)||GlobalTrack.reserved(x,z,2*r,2*r)||
      guixi(x,z)&&!GuixiGarden.spaceAt(x,z,r+.35))return true
 }else if(!CDTerrain.plain(x,z))return true;
 if(roadOrWater(x,z)||!CDRoads.streetSpace(x,z,r)||SouthLakes.near(x,z,r+.95))return true;
 const row=keepOut.get(keyOf(x,z));if(row)for(const p of row)if((p.x-x)**2+(p.z-z)**2<(r+p.r)**2)return true;
 // The landmark's coarse culling box encloses the whole People's Park.
 // Only the park's walkable grass may ignore that box. Other footprints,
 // actual colliders, water, slope and overhead clearance still apply.
 if((CDPlaces.reserve(x,z,r+1.2)||CDPlaces.distance(x,z)<r+.7)&&!CDPlaces.parkLawn?.(x,z,r+.3)||
    MetroMap.reserved(x,z,r+1.3,true))return true;
 const seats=streetSeats.get(floor(x/32)*8192+floor(z/32));
 if(seats&&seats.some(p=>(p.x-x)**2+(p.z-z)**2<(r+2.83)**2))return true;
 return false
}
function baseAt(x,z,r,fixed=false){
 if(blockedSite(x,z,r)||!fixed&&occupiedPatch(x,z,r))return null;
 const y=floorAt(x,.32,z,.19);
 if(!Number.isFinite(y)||abs(y)>.143||currentAt(x,z).h>y+.12||obAt(x,y+.009,z,r,2.65,.072))return null;
 if(r>.5){
   for(const [u,v] of polar){
     const X=x+u*r,Z=z+v*r;
     if(roadOrWater(X,Z)||abs(floorAt(X,.32,Z,.17)-y)>.078)return null
   }
   // Some sculpted terraces are not registered as buildings.
   if(scanRay(V(x,y+.16,z),V(0,1,0),16,false).o)return null
 }
 return y+.018
}
// A cart needs room on both sides of the griddle, as well as a short
// unobstructed walk-in for the guest. The owner stays in this street.
// A camera cut, never a server teleport, frames their side of the cart.
function stallSite(p){
 if(!checked)exclusions();
 const test=(x,z)=>{
   if(FixedBenches.blocked(x,z,5.4)||groups.some(o=>(o.x-x)**2+(o.z-z)**2<(o.r+5.4)**2))return null;
   if(drinks.some(o=>(o.x-x)**2+(o.z-z)**2<16))return null;
   const y=baseAt(x,z-.94,3.41);
   if(y==null)return null;
   for(const dz of [-3.86,-1.32,.05,1.58]){
     if(roadOrWater(x,z+dz)||abs(floorAt(x,.38,z+dz,.36)-y)>.09||
        obAt(x,y+.025,z+dz,dz< -1?.6:1.5,2.56,.074))return null
   }
   return {x,y,z,a:0}
 };
 for(let i=1;i<=14;i++){
   const r=i*4.76,k=4+i*3;
   for(let j=0;j<k;j++){
     const a=(j+.381*i)*TAU/k;
     const site=test(p.x+sin(a)*r,p.z-cos(a)*r);
     if(site)return site
   }
 }
 return null
}
function directSun(x,y,z){
 const dir=sunlight;
 if(!isBright()||dir.y<.28)return false;
 // The ray is cast in the actual shadow-map direction. Check foliage,
 // canopy, walls and towers. A roof-free point can still be in shade.
 const reach=min(280,116/dir.y);
 return scanRay(V(x,y+.57,z),dir,reach,false).d>=reach-.04
}
function seatsInSun(o){
 if(!directSun(o.x,o.y,o.z))return false;
 // The first real seat on the riverbank or blanket can lie on the
 // shaded side of a wall even when the centre is bright.
 const q=local(o,o.kind==='tent'||o.kind==='mat'?-.76:-1,o.kind==='tent'||o.kind==='mat'?.46:-.38);
 return directSun(q.x,o.y,q.z)
}
function isBright(){
 const h=inGameTime(),v=uniforms.shower.value;
 return h>6.3&&h<19.7&&uniforms.solar.value.y>.154&&v.x<.032&&v.z<.2&&BasinRain.mode()!==2
}
function phase(){
 const h=inGameTime();
 return h>=21||h<5?'night':uniforms.shower.value.x>.14||BasinRain.mode()===2?'rain':isBright()?'sun':'mild'
}
function nightMarket(){
 const h=inGameTime();
 return h>=21&&h<23.25&&uniforms.shower.value.x<.14&&BasinRain.mode()!==2
}
function survey(x,z,y,key,r){
 let bank=null;
 for(const d of [5.7,11,19,30]){
   for(const [u,v] of polar)if(overWater(x+u*d,z+v*d)){
     // A riverside group faces the water on its own side of the street.
     let road=false;
     for(let f=2.5;f<d;f+=2.5)if(ranStep(x+u*f,z+v*f)===2||CDRoads.onRoad(x+u*f,z+v*f)){road=true;break}
     if(!road){bank=atan2(u,v);break}
   }
   if(bank!==null)break
 }
 const s=CDRoads.nearest(x,z,0,44);
 const parkLawn=!!CDPlaces.parkLawn?.(x,z,r);
 const garden=parkLawn||guixi(x,z)||CDRoads.gardenAt(x,z)||bank!==null||SouthLakes.near(x,z,63);
 // The ground outside surveyed parcels is grass too. A wide grass verge
 // is enough, without building a city-wide list of invisible spawners.
 const open=s?s.d>s.s.half+9:RoadReal.clearLane(x,z,10,true)&&!ranStep(x,z);
 const lawn=garden||open;
 const a=bank!==null?bank:s?atan2(s.x-x,s.z-z):unit(key+71)*TAU;
 return {x,y,z,key,r,a,park:lawn,lawn,parkLawn,meadow:lawn&&!garden&&!s&&CDTerrain.plain(x,z),bank:bank!==null,nearStreet:!!s&&s.d<s.s.half+16}
}
// Place a single neighbour against the shop side. Check the lane from
// street level as well as the footprint. A courtyard behind a solid wall
// mustn't take the place of a pedestrian on this section of pavement.
function frontage(cell,p,s){
 if(!s||s.s.k<=0||s.s.r.link||abs(s.y)>.25||s.d>s.s.half+16||
    groups.some(g=>!g.gone&&spotDistance(g,cell)<13**2))return;
 const {key}=cell,sign=(p.x-s.x)*s.s.si-(p.z-s.z)*s.s.co<0?-1:1;
 const shift=unit(key+931)*5.5-2.75;
 const sx=s.x+shift*s.s.co,sz=s.z+shift*s.s.si;
 for(const side of [sign,-sign]){
   const w=(s.s.half+2.54+unit(key+86)*.18)*side;
   const X=sx+s.s.si*w,Z=sz-s.s.co*w;
   const pt={x:X,z:Z};
   if(spotDistance(cell,pt)>18**2||spotDistance(p,pt)<4.2**2||
       groups.some(g=>spotDistance(g,pt)<13.8**2))continue;
   const r=.712,Y=baseAt(X,Z,r);
   if(Y==null)continue;
   const v=V(sx-X,0,sz-Z).normalize();
   if(scanRay(V(X,Y+1.44,Z),v,abs(w),false).d<abs(w)-.15)continue;
   return {...survey(X,Z,Y,key,r),solo:true}
 }
}
function candidate(cell,p){
 let {key,x,z}=cell;
 // Try different offsets in the same block. If the first point is in
 // asphalt, sample the outside of that carriageway, not its centre.
 const s=CDRoads.nearest(x,z,0,31);
 const streetFirst=s?.s.laneWalk&&s.d<s.s.half+7.7;
 const points=[[x,z]];
 if(s&&s.s.k>0&&!s.s.r.link&&abs(s.y)<.4&&s.d<s.s.half+6.3){
   const sign=(x-s.x)*s.s.si-(z-s.z)*s.s.co<0?-1:1;
   for(const side of [sign,-sign]){
     const w=(s.s.half+5.7+unit(key-54)*2.9)*side;
     const X=s.x+s.s.si*w,Z=s.z-s.s.co*w;
     if(abs(X-x)<15&&abs(Z-z)<15)points.push([X,Z])
   }
 }
 for(let i=0;i<3;i++)points.push([x+(unit(key+37*i+8)-.5)*14,z+(unit(key+43*i+18)-.5)*14]);
 const r=unit(key+6)<.23?2.64:3.65;
 // Pick the canonical lawn before considering transient obstructions.
 // A car or a viewer standing on the spot must not move the same group's
 // furniture several metres for just that one client.
 const shared=Online.active&&(!s||s.d>s.s.half+9);
 let solo=null;
 for(const [X,Z] of points){
   const c={x:X,z:Z};
   const busy=spotDistance(c,p)<(r+1.4)**2||groups.some(o=>spotDistance(c,o)<15.2**2);
   if(busy&&!shared)continue;
   const Y=baseAt(X,Z,r,shared);
   if(Y!=null){
     if(shared&&(busy||occupiedPatch(X,Z,r)))return {waiting:true};
     if(streetFirst){
       // Keep a full stall if the pavement actually affords a view.
       const v=V(s.x-X,0,s.z-Z),reach=v.length();
       if(reach>1&&scanRay(V(X,Y+1.46,Z),v.normalize(),reach,false).d<reach-.2)continue
     }
     return survey(X,Z,Y,key,r)
   }
   if(!busy&&!solo&&unit(key-1)<.79&&drinks.every(o=>spotDistance(c,o)>8**2)){
      const b=baseAt(X,Z,.45);if(b!=null)solo={x:X,z:Z,y:b,key,loose:true}
   }
 }
 return frontage(cell,p,s)||solo
}
function plan(p){
 const moving=vehicle&&abs(vehicle.sp)>4,look=moving?min(43,abs(vehicle.sp)*1.25):0;
 const dx=moving?sin(vehicle.a)*Math.sign(vehicle.sp):0,dz=moving?-cos(vehicle.a)*Math.sign(vehicle.sp):0;
 lastX=p.x;lastZ=p.z;lastPlan=sim;
 const center={x:p.x+dx*look,z:p.z+dz*look};
 ring.length=0;
 for(let i=floor((center.x-75)/span);i<=floor((center.x+75)/span);i++)
  for(let j=floor((center.z-75)/span);j<=floor((center.z+75)/span);j++){
    const key=sector(i,j);
    if(cells.has(key)||StreetCast.booked.has(key))continue;
    const x=(i+.24+.52*unit(key+51))*span,z=(j+.24+.52*unit(key+2201))*span;
    const d=(x-center.x)**2+(z-center.z)**2;
    if(d<75**2)ring.push({key,x,z,d})
  }
 ring.sort((a,b)=>a.d-b.d);
 for(const [k,o] of cells)if(spotDistance(p,o)>125**2||o.until<sim)cells.delete(k)
}
function clearSpots(){
 FixedBenches.clear();
 for(const o of groups)retire(o);
 groups.length=ring.length=drinks.length=0;
 cells.clear();keepOut.clear();CurbDrinks.reset();checked=false;passes=epoch=0;
 lastX=lastZ=Infinity;lastPlan=-9
}
function publish(){
 const sites=drinks.slice();
 for(const o of groups)if(!o.gone&&!o.entry&&o.bottle)sites.push(o.bottle);
 BottleFlip.sites(sites)
}
function visit(p){
 if(!checked)exclusions();
 FixedBenches.tick(p);
 const leap=(p.x-lastX)**2+(p.z-lastZ)**2>140**2;
 let changed=false;
 const cap=budget.tier<=1?6:budget.tier<4?9:12;
 for(let i=drinks.length-1;i>=0;i--){
   const d=drinks[i];
   if(spotDistance(p,d)>maxDistance**2||overWater(d.x,d.z)||abs(floorAt(d.x,.35,d.z,.1)-d.y)>.22){
     drinks.splice(i,1);cells.delete(d.key);changed=true
   }
 }
 const stage=phase();
 StreetTalk.sky(stage,p,leap);
 if(stage!==season){epoch++;season=stage}
 for(let i=groups.length-1;i>=0;i--){
   const o=groups[i],dist=spotDistance(o,p);
   const seated=o===player.stool?.p?.streetScene;
   if(!seated&&(dist>(vehicle?112:maxDistance)**2||(o.pack?o.pack.complete:o.gone&&sim-o.gone>3.05)||o.gone&&dist>54**2)){
     retire(o);groups.splice(i,1);changed=true;
     if(dist<50**2&&!(o.kind==='rain'&&stage==='sun'))cells.set(o.key,{x:o.x,z:o.z,until:sim+6+unit(o.key)*13});else cells.delete(o.key);
     continue
   }
   if(o.gone)continue;
   if(o.inspect<=sim){
     o.inspect=sim+1.35+unit(o.key)*.48;
     const closing=o.saying?!StreetSayings.open(stage):o.parkTea||o.parkShow?!StreetCast.openPark(o):o.streetCast&&o.site!=null?!StreetCast.exhibits(inGameTime()):(o.sun&&(!isBright()||!seatsInSun(o)))||
       ((stage==='night'&&!(o.lawn&&nightMarket()&&!o.streetCast)||stage==='rain')&&o.kind!=='late'&&o.kind!=='rain'&&o.people.length>0)||
       o.kind==='rain'&&stage!=='rain'||o.kind==='late'&&stage!=='night';
     const lost=closing||(o.marketUntil!=null?MarketMoves.clock()>=o.marketUntil:sim>=o.expiry)||currentAt(o.x,o.z).h>o.y+.13||
       abs(floorAt(o.x,.34,o.z,.13)-o.y)>.2||obAt(o.x,o.y+.02,o.z,o.r-.3,2.06,.12)||
       RaceProtection.inside(o,o.r+.4);
     if(lost&&(!busy(o)||closing&&seated&&!MarketMoves.equipped(o))){
       if(closing&&o.kind==='sun')StreetTalk.shade(o,p);
       if(MarketMoves.equipped(o))MarketMoves.close(o,stage==='rain');else o.gone=sim||.001;
       changed=true
     }
   }
 }
 let featured=StreetCast.expo(p)||StreetCast.park(p,stage)||groups.length<cap&&StreetPets.place(p,stage);
 if(featured)changed=true;
 if(leap&&(!voice||voice.priority<3||!able(voice.n)))nextLine=min(nextLine,sim+1.4);
 if(leap||sim-lastPlan>.77||abs(p.x-lastX)+abs(p.z-lastZ)>8.4)plan(p);
 // A full ring left behind by a moving player must not starve the next
 // street. Retire at most one distant, off-screen group on each visit.
 if(groups.length>=cap&&ring.length&&ring[0].d<39**2){
   let far=vehicle?46**2:37**2,slot=-1;
   for(let i=0;i<groups.length;i++){
     const o=groups[i],d=spotDistance(p,o);
     if(d<far||(o.streetCast&&o.site!=null||o.parkTea||o.parkShow||o.sayingSpot)&&d<65**2||busy(o)||voice?.n?.gathering===o&&sim<voice.end)continue;
     const a=vehicle&&abs(vehicle.sp)>4?vehicle.a:player.a;
     const facing=((o.x-p.x)*sin(a)-(o.z-p.z)*cos(a))*(vehicle&&vehicle.sp<0?-1:1);
     if(facing>0||projected(o.x,o.y+1,o.z).in)continue;
     far=d;slot=i
   }
   if(slot>=0){
     const o=groups.splice(slot,1)[0];
     retire(o);changed=true;cells.set(o.key,{x:o.x,z:o.z,until:sim+3.2})
   }
 }
 // A walker arriving with a full group budget may have freed one slot
 // above. Give the named street corner a turn before ordinary candidates.
 if(!featured&&groups.length<cap&&StreetCast.corner(p,stage))featured=changed=true;
 // Budget the search while driving. An unsuccessful test never runs again
 // in the same frame. A turn of the head never removes a nearby scene.
 // Fill the remaining slots only after the scheduled cast has arrived.
 // A low tier should still see six groups on arrival, including the show.
 let left=featured?0:vehicle?5:4,added=0;
 while(left--&&ring.length&&groups.length<cap){
   const c=ring.shift();if(cells.has(c.key))continue;
   if(typeof StreetImpacts!=='undefined'&&StreetImpacts.waits(2,c.key))continue;
   passes++;
   let at=candidate(c,p);
   if(at?.waiting){cells.set(c.key,{x:c.x,z:c.z,until:sim+4.5});continue}
   // If a full table does not fit the closest block, look for a safe
   // standing point inside that block before moving to another one.
   if((!at||at.loose)&&c.d<32**2&&groups.every(o=>spotDistance(c,o)>17**2)){
     for(const [dx,dz] of polar){
       const pt={x:c.x+dx*7.6,z:c.z+dz*7.6};
       if(spotDistance(pt,p)<4.2**2||groups.some(o=>spotDistance(pt,o)<13.8**2))continue;
       const Y=baseAt(pt.x,pt.z,1.04);
       if(Y==null)continue;
       at={...survey(pt.x,pt.z,Y,c.key,1.04),solo:true};break
     }
   }
   // A walk in an empty field should not have a whole shopping street
   // follow it. Sparse sites beyond urban frontages are stable per cell.
   if(at?.lawn&&!at.loose&&(at.meadow&&unit(c.key+432)<.83||
       stage==='night'&&!nightMarket()&&unit(c.key+744)<.92))at=null;
   cells.set(c.key,{x:c.x,z:c.z,until:at?Infinity:sim+24});
   if(!at)continue;
   if(at.loose){
     if(drinks.length<14){drinks.push({...at,id:'curb-'+at.key,kind:bottleKind(at.key)});changed=true}
     else cells.set(c.key,{x:c.x,z:c.z,until:sim+4.6})
   }else{
     const o=StreetCast.occasional(at,stage)||sceneAt(at,stage);
     if(!o){cells.set(c.key,{x:c.x,z:c.z,until:sim+4.5});continue}
     groups.push(o);changed=true;
     if(typeof StreetImpacts!=='undefined')StreetImpacts.mount(o,2,furnishings,disperse)
     if(!vehicle&&o.lawn&&++added>=2)break
   }
 }
 if(CurbDrinks.visit(p)||changed||leap)publish()
}
