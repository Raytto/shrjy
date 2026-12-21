// Surveyed centres are shared with the checkout. Never attach a moving
// actor, a street cell or a plate to the destructible building IDs.
const sites=new Map(),recent=new Map(),pool=[];
let planX=Infinity,planZ=Infinity,next=0,cursor=0,chat=0,sharedCooldown=0;
const dist2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
const en=()=>window.parkLanguage.en;
const tints=[0xad3325,0xc14d19,0x216c75,0x984726,0xc23636,0x365c45,0x923c52,0x277179,0xc7482d,0x24837c,0xca7033,0x12695a];

function local(o,u,v){
 return {x:o.x+u*o.c+v*o.s,z:o.z-u*o.s+v*o.c}
}
let survey;
function surveyGrid(){
 const bytes=atob(atlas),offset=new Map();
 let cell=0;
 for(let i=0;i<bytes.length;){
   let header=0,shift=0,b;
   do{b=bytes.charCodeAt(i++);header|=(b&127)<<shift;shift+=7}while(b&128);
   cell+=(header>>>5)+1;
   const n=header&31;
   offset.set(cell,(i<<5)|n);i+=n*5
 }
 return {bytes,offset}
}
function nearby(p,reach){
 const {bytes:raw,offset}=survey??=surveyGrid();
 const list=[];
 for(let i=floor((p.x-reach)/192);i<=floor((p.x+reach)/192);i++)
  for(let j=floor((p.z-reach)/192);j<=floor((p.z+reach)/192);j++){
   const key=(i+256)*512+j+256,bits=offset.get(key);
   if(!bits)continue;
   const start=bits>>>5,end=start+(bits&31)*5;
   for(let k=start;k<end;k+=5){
     const n=raw.charCodeAt(k+1);
     const x=i*192+(raw.charCodeAt(k)*16+(n>>4))/16;
     const z=j*192+((n&15)*256+raw.charCodeAt(k+2))/16;
     const d=(x-p.x)**2+(z-p.z)**2;
     if(d>reach*reach)continue;
     const a=raw.charCodeAt(k+3)*PI/128,tag=raw.charCodeAt(k+4);
     const legacy=tag>=128&&tag!==255,dish=tag>=254?255:tag&127;
     list.push({x,z,d,a,dish,legacy,id:base+key*256+(k-start)/5,s:sin(a),c:cos(a),r:dish===255?1.46:2.08})
   }
  }
 return list.sort((a,b)=>a.d-b.d)
}
function blocked(x,z,r=0){
 for(const o of sites.values())if((o.x-x)**2+(o.z-z)**2<(o.r+r+.45)**2)return true;
 return false
}
function vehicleIn(o){
 for(const a of [cars,parkedRigs])for(const c of a){
   if(c.dead||abs(c.y)>3.4||abs(c.x-o.x)>16||abs(c.z-o.z)>16)continue;
   if(dist2(c,o)<(o.r+max(1.02,(c.def?.d||c.d||5)*.55))**2)return true
 }
 return false
}
function opening(dish,h){
 if(dish===255)return true;
 const row=menu[dish];
 return h>=row[5]&&h<row[6]
}
function usable(o){
 // The shared exclusions cover all doors, planned objects, races, stairs,
 // job sites, metro exits, dry ground, shelves, water and the actual road.
 const seat=o.dish===255,y=CityLife.curbFloor(o.x,o.z,o.r,seat);
 if(y==null||!seat&&vehicleIn(o))return null;
 // A free counter without a path to the pavement is not a valid shop.
 const approach=local(o,0,o.dish===255?1.68:2.28);
 if(overWater(approach.x,approach.z)||CDRoads.onRoad(approach.x,approach.z)||
    abs(floorAt(approach.x,.34,approach.z,.21)-y)>.095||
    obAt(approach.x,y+.04,approach.z,.53,1.92,.04))return null;
 let street;
 if(o.legacy){
   street=local(o,0,o.dish===255?4.57:5.35);
   if(RoadReal.clearLane(street.x,street.z,.08,true)||ranStep(approach.x,approach.z)||
       !RoadReal.clearLane(approach.x,approach.z,.42,true))return null
 }else{
   street=CDRoads.nearest(o.x,o.z,0,20);
   if(!street||abs(street.y)>.23||street.s.k<3||street.s.r.link)return null
 }
 const ray=V(street.x-o.x,0,street.z-o.z),len=ray.length();
 if(len<.5||scanRay(V(o.x,y+1.27,o.z),ray.normalize(),len,false).d<len-.17)return null;
 return y
}
function install(o,y){
 o.y=y;o.gone=false;o.born=o.start=sim;o.inspect=sim+.86;o.english=en();
 const seat=o.dish===255,d=menu[o.dish],spot=local(o,0,seat?.08:.491),stand=local(o,0,seat?1.38:1.89);
 const anchor={x:o.x,y:y+(seat?.391:.634),z:o.z,h:seat?.114:.81,dead:false};
 const p=o.stop={o:anchor,...spot,a:o.a,y:y+(seat?.65:1.24),py:y,openAir:true,
   px:stand.x,pz:stand.z,seatY:y+.02,seatOffset:0,reach:seat?2.07:2.62,
   kind:seat?'bench':'food',title:seat?(en()?'Lane bench':'巷口长凳'):d[Number(en())],
   laneSite:o.id,generated:true};
 if(!seat){
   const host=local(o,0,-.68);
   o.vendor=true;o.kind='laneCart';o.showUntil=0;o.people=[];
   const id=o.id%65707+6157;
   const n=o.host={...host,type:'citizen',y,id,styleId:id,x0:host.x,z0:host.z,
     palette:tints[o.dish],jobStyle:3,variant:o.id%6,a:o.a,rest:o.a,
     step:0,tilt:0,phase:o.id%17,speed:0,down:0,wave:0,look:0,gathering:o,
     pose:o.dish===11?'pot':[2,6,7,9,10].includes(o.dish)?'syrup':'cook',u:0,v:-.68,index:0};
   o.people.push(n);
   Object.assign(p,{menu:o.dish,dish:poses[o.dish],mealId:o.id,price:d[2],hp:d[3],energy:d[4],
     host:n,cooldown:max(sharedCooldown,recent.get(o.id)||0)})
 }
 sites.set(o.id,o);
 if(typeof StreetImpacts!=='undefined')StreetImpacts.mount(o,0,fixture,retire);
 if(o.vendor){
   o.shiftAge=(inGameTime()-d[5])*(typeof daySeconds==='number'?daySeconds:360)/24;
   CityLife.market?.open(o)
 }
}
function retire(o){
 if(typeof StreetImpacts!=='undefined')StreetImpacts.unmount(o);
 CityLife.market?.retire(o);o.gone=true;o.stop.o.dead=true;if(o.host)o.host.dead=true;
 sites.delete(o.id)
}
function reset(){
 for(const o of sites.values())retire(o);
 pool.length=0;recent.clear();
 cursor=next=chat=sharedCooldown=0;planX=planZ=Infinity
}
function tick(p){
 for(const o of sites.values())if(o.pack||o.entry)CityLife.market.step(o);
 if(sim<next&&(p.x-planX)**2+(p.z-planZ)**2<46**2)return;
 next=sim+(vehicle?.109:.192);
 const hour=inGameTime();
 for(const [id,t] of recent)if(t<=guard.time)recent.delete(id);
 const high=abs(p.y)>9||CDTerrain.tubeView();
 for(const o of sites.values()){
   if(o.english!==en()){
     o.english=en();
     o.stop.title=o.vendor?menu[o.dish][Number(en())]:en()?'Lane bench':'巷口长凳'
   }
   if(player.stool?.p===o.stop)continue;
   if(!o.vendor){if(dist2(p,o)>150**2)retire(o);continue}
   if(high||dist2(p,o)>126**2){retire(o);continue}
   if(o.pack){if(o.pack.complete)retire(o);continue}
   if(!opening(o.dish,hour)){
     if(sim>=o.showUntil&&Leisure.current()?.p!==o.stop)CityLife.market?.close(o);
     continue
   }
   if(o.inspect<=sim){
     o.inspect=sim+1.41;
     // Keep existing carts when a car approaches. Reserve space around a
     // car only when initially placing a cart, never remove it on contact.
     if(currentAt(o.x,o.z).h>o.y+.16||obAt(o.x,o.y+.1,o.z,o.r,2.66,.06))retire(o)
   }
 }
 if(high)return;
 if((p.x-planX)**2+(p.z-planZ)**2>18**2||cursor>=pool.length&&sim>checkAt){
   planX=p.x;planZ=p.z;checkAt=sim+3.45;
   pool.length=cursor=0;pool.push(...nearby(p,108))
 }
 let tries=0;
 while(cursor<pool.length&&tries<3&&sites.size<20){
   const q=pool[cursor++];
   if(typeof StreetImpacts!=='undefined'&&StreetImpacts.waits(0,q.id))continue;
   // A player may log back in at the counter. Reject only the furniture
   // footprint, keeping the approach and the whole seat entry available.
   if(sites.has(q.id)||!opening(q.dish,hour)||q.dish!==255&&dist2(q,p)<1.52**2||dist2(q,p)>117**2)continue;
   // A fast travel can move the player one display frame before the road
   // tiles. Wait for their street furniture to be registered for collision.
   if(!q.legacy){
     const m=CDRoads;
     const t=m.tiles.get(m.id(floor(q.x/m.tileSpan),floor(q.z/m.tileSpan)));
     if(t&&!(t.level>=2)){checkAt=sim+.08;continue}
   }
   tries++;
   const y=usable(q);
   if(y!=null)install(q,y)
 }
 if(!vehicle&&!gate&&!player.stool&&!player.swim&&!player.fly&&sim>chat){
   for(const o of sites.values()){
     if(o.gone||o.entry||!o.host||o.host.captured||dist2(o,p)>12.7**2||dist2(o,p)<3.24**2||o.hailed>sim||stationCD(o.stop)>0)continue;
     if(CityLife.hawker(o.host,call(o,false))){
       o.hailed=sim+49;chat=sim+9.2;break
     }
   }
 }
}
let checkAt=0;
function lowerHands(){
 for(const o of sites.values()){
   if(!o.vendor||o.gone||o.entry||abs(o.y-player.y)>.65)continue;
   const dx=o.x-player.x,dz=o.z-player.z,sq=dx*dx+dz*dz;
   const facing=dx*sin(player.a)-dz*cos(player.a);
   if(sq<4.52**2&&facing>0&&facing*facing>sq*.65)return true
 }
 return false
}
function near(extend=0){
 let candidate,best=-Infinity;
 for(const o of sites.values()){
   if(o.gone||o.entry||o.host?.captured||o.host?.streetDown||typeof StreetImpacts!=='undefined'&&StreetImpacts.waits(0,o.id,1))continue;
   const p=o.stop,d=blip(player,p);
   if(d>=p.reach+extend||abs(player.y-o.y)>1.5)continue;
   const dx=p.x-player.x,dz=p.z-player.z;
   const facing=(dx*sin(player.a)-dz*cos(player.a))/max(.18,d),score=facing*2.3-d;
   if(facing<(d<.67?-.18:.38)||score<best||o.vendor&&dx*o.s+dz*o.c>.6||!stationClear(p))continue;
   best=score;candidate=p
 }
 return candidate
}
