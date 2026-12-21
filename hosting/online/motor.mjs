import {driverJobs} from './driver-jobs.mjs';
import {motorOrb} from './motor-orb.mjs';
import {valetService,drivewayTraffic} from './motor-valet.mjs';
import {cabTraffic,cabStopBusy} from './cab-traffic.mjs';
import sites from './motor-stops.mjs';
import tracks from './race-tracks.mjs';
import {partsFor,fitParts,partBill,restoreParts,finishes} from './motor-tuning.mjs';
import {catalog,byStyle,fare,taxiKinds,skipFee,repairFee,refill} from './motor-market.mjs';

const washCost=30,washWait=30000;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const near=(a,b,r)=>a&&b&&Math.abs(a.y-(b.y??0))<4.5&&dist(a,b)<=r;
const valid=(x,y,z)=>[x,y,z].every(Number.isFinite)&&x>=-17200&&x<=37800&&z>=-30500&&z<=20500&&y>=-100&&y<=900;
const pose=({x,y,z,a})=>({x,y,z,a});
const curb=(p,q,r)=>q&&valid(q.x,q.y,q.z)&&Number.isFinite(q.a)&&Math.abs(q.a)<100000&&near(p,q,r);
const round=n=>Math.round(n*100)/100;
const pct=n=>Math.max(0,Math.min(100,round(n)));
const empty=c=>!c.people.some(Boolean);
const aiding=c=>!!c?.rescue&&!c.rescue.done;
const stopped=c=>c.fuel<=0&&!c.coast||c.hp<=0||aiding(c)||!!c.valet;
const dispatchFee=200;
function rescuePrice(c){
 if(!c||!(c.hp>0)||c.weekend||c.cab||c.valet||c.fuel>15)return 0;
 const s=byStyle.get(c.style);
 if(!s?.range||s.flight)return 0;
 const ref=refill(s,c.fuel,s.power==='ev'?'charge':'fuel',100);
 return ref?.cost>0?ref.cost+dispatchFee:0
}
// Road banking is at most .29 radians. A car resting on a banked side
// can therefore be below PI/2. Never persist aircraft bank or bike lean.
const tipped=(style,r)=>Number.isFinite(r)&&Math.abs(r)>=1.26&&Math.abs(r)<=3.15&&
 !byStyle.get(style)?.flight&&![15,16,20,21].includes(style);
const incline=v=>Number.isFinite(v)?Math.max(-.37,Math.min(.37,v)):0;
const stats=c=>({hp:pct(c.hp),fuel:pct(c.fuel),color:c.color,...(c.revision?{revision:c.revision,mods:c.mods}:{})});
const clean=text=>String(text||'').replace(/[<>\x00-\x1f]/g,'').slice(0,36);
const limit=72; // bounded even if a player keeps stealing cars
// Actual paid travel can outlast the general ten-minute idle limit. The
// exception expires for the whole trip, including later boarding passengers.
const maximumRideGrace=30*60*1000;

// The G318 pass reaches 304.9 m. Keep the normal street height ceiling
// outside its surveyed lanes. The race shares the same 2 m centreline,
// except for the short runout beyond the timing gate at the summit.
let summitLanes;
function mountainLane(x,y,z){
 if(y>308)return false;
 const key=(x,z)=>Math.floor(x/24)*65536+Math.floor(z/24);
 if(!summitLanes){
   summitLanes=new Map();
   function mark(x,y,z){
     const k=key(x,z),list=summitLanes.get(k)||[];
     list.push([x,y,z]);summitLanes.set(k,list)
   }
   const line=tracks.up.line;
   for(const [x,y,z] of line)if(y>155)mark(x,y,z);
   const [u,h,v,a]=line.at(-1);
   for(let d=2;d<=44;d+=2)mark(u+Math.sin(a)*d,h,v-Math.cos(a)*d)
 }
 const k=key(x,z);
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const rows=summitLanes.get(k+i*65536+j);
   if(rows?.some(([u,h,v])=>Math.abs(y-h)<3&&(x-u)**2+(z-v)**2<81))return true
 }
 return false
}

// Retain the road corners, not a stream of client-authored taxi positions.
// Validate the submitted itinerary once; motion, pricing and arrival run here.
function road(p,m,valet=false){
 const pts=m.route;
 if(!Array.isArray(pts)||pts.length<2||pts.length>1100)return null;
 const path=[];
 let length=0,last=null;
 for(const pt of pts){
   if(!Array.isArray(pt)||pt.length!==3||!valid(...pt))return null;
   const [x,y,z]=pt;
   if(y< -24||y>160&&!mountainLane(x,y,z))return null;
   const q={x,y,z};
   if(!last){if(!near(p,q,16))return null}
   else{
     const d=dist(last,q);
     if(d<.35)continue;
     if(d>1200||Math.abs(last.y-y)>Math.min(35,4+d*.3))return null;
     length+=d;
     if(length>110000)return null;
     last.a=Math.atan2(x-last.x,last.z-z);
     last.d=d;
   }
   path.push(q);
   last=q;
 }
 // A ramp can loop around several blocks even with both endpoints
 // stacked over the very same junction. At grade, allow a return via
 // the next median opening on the older divided boulevard.
 const separated=Math.abs(path[0].y-last.y)>2.4;
 if(length<(valet?4:22)||length>Math.max(separated?8500:1850,dist(path[0],last)*6))return null;
 last.a=path[path.length-2].a;
 prepareBends(path);
 return {path,length,name:clean(m.name)||'目的地',fare:taxiKinds.map((_,i)=>fare(i,length))};
}
// A single turn may occupy several very short route legs. Carry the
// speed limit backwards so the driver can brake before the junction.
// Keep the original polyline for the odometer, price and arrival time.
function prepareBends(path){
 const last=path.length-1;
 path[last].approach=0;
 for(let i=last-1;i>=0;i--){
   const a=path[i],p=path[i+1];
   const delta=Math.atan2(Math.sin(p.a-a.a),Math.cos(p.a-a.a)),bend=Math.abs(Math.sin(delta*.5));
   if(i+1<last&&bend>.016){
     // Symmetric quadratic turn. The greatest offset from a supplied
     // corner is span*sin(angle/2)/2, capped at 72 cm. Do not cross
     // a carriageway to smooth a hairpin. Never overlap adjacent turns.
     const span=Math.min(6.4,1.44/bend,.44*a.d,.44*p.d);
     const b=path[i+2];
     p.bend={span,delta,yaw:a.a,
       x0:(a.x-p.x)*span/a.d,z0:(a.z-p.z)*span/a.d,
       x1:(b.x-p.x)*span/p.d,z1:(b.z-p.z)*span/p.d};
     p.approach=Math.min(p.approach,(4.2+17.8*(1-bend)**1.72)**2)
   }
   a.approach=Math.min(22**2,p.approach+12*a.d)
 }
}
function turnPose(c,v,heading,dt){
 const a=v.path[v.step],b=v.path[v.step+1];
 const corner=v.into<(a.bend?.span||0)?a:a.d-v.into<(b.bend?.span||0)?b:null;
 let target=a.a;
 if(corner){
   const q=corner.bend,f=.5+(corner===a?v.into:v.into-a.d)/(2*q.span);
   c.x=corner.x+(1-f)**2*q.x0+f**2*q.x1;
   c.z=corner.z+(1-f)**2*q.z0+f**2*q.z1;
   target=q.yaw+q.delta*f
 }
 const diff=Math.atan2(Math.sin(target-heading),Math.cos(target-heading));
 c.a=heading+Math.max(-2.35*dt,Math.min(2.35*dt,diff))
}
export default function create(ctx){
 const {players,send,notice,save,teleport}=ctx,clock=ctx.clock||Date.now;
 const rideShift=new WeakMap();
 const cars=new Map(),plans=new WeakMap(),orders=new WeakMap(),lastCmd=new WeakMap(),claims=[];
 let serial=0,nextFrame=0,nextClean=0;
 const garage=p=>p.data.motor.garage;
 // An installation on a borrowed vehicle belongs to this room session
 // and physical car. Never put this token, its kit or its paint in a save.
 const sessions=new WeakMap();
 const rideOf=p=>cars.get(p.ride?.id);
 const ownerCar=(p,style)=>[...cars.values()].find(c=>c.owner===p.id&&(style===undefined||style===c.style));
 const fareCar=p=>[...cars.values()].find(c=>c.cab?.for===p.id);
 const jobs=driverJobs(ctx,{rideOf,fareCar,publish,plans});
 const orbs=motorOrb(ctx,{cars,ownerCar,garage,stats,empty,aiding,add,remove,publish,garageUpdate,limit,valid});
 const veto=(p,text,reason)=>{send(p,{t:'motor.error',text,...(reason?{reason}:{})});return false};
 function buy(p,amount,label){
   if(amount>p.cash)return veto(p,'余额不足，还差 ¥'+(amount-p.cash));
   return !amount||ctx.pay(p,amount,label)||veto(p,'未能扣款，请稍后重试');
 }
 function publicCar(c){
   const v=c.cab,d=players.get(c.people[0]);
   const price=rescuePrice(c);
   return {id:c.id,style:c.style,owner:c.owner,...pose(c),...stats(c),roll:c.roll||0,people:c.people,coasting:!!c.coast,
     ...(c.wheelRate?{wheelRate:c.wheelRate}:{}),
     ...(price?{roadPrice:price,roadFee:dispatchFee}:{}),
     ...(c.rescue?{rescue:{...c.rescue}}:{}),
     ...(c.wash&&clock()-c.wash.at<5000?{wash:c.wash}:{}),
     ...(c.valet?{valet:{...pose(c.valet),at:c.valet.at,take:c.valet.take,fee:c.valet.fee,site:c.valet.site,name:c.valet.name}}:{}),
     ...(c.pitch?{pitch:c.pitch}:{}),
     ...(d?.meshCity?{moveN:c.driveN||0,shift:d.shift||0}:{}),
     ...(c.weekend?{weekend:c.weekend}:{}),
     ...(c.style===16&&c.owner&&ctx.modules?.field?.isTakeout?.(players.get(c.owner))?{foodBox:true}:{}),
     cab:v?{for:v.for,paid:v.paid,name:v.name,fee:v.fee,tier:v.tier,remaining:Math.round(v.remaining),
       ...(v.street?{street:true}:{}),...(v.valet?{valet:true,site:v.valet.site,...(v.valet.escort?{escort:true}:{})}:{})}:null};
 }
 // State lives in cars, never in this per-socket set. Losing sight of a
 // vehicle must not unseat its occupants, return a loan or sell a garage car.
 const views=new WeakMap();
 const watching=p=>!p.hidden&&!p.disconnected&&!p.transit&&p.hp>0&&
   (!p.activity||ctx.modules?.activity?.raceQueue?.(p));
 function close(p,c){
   // A coarse focus is a subscription hint, never an authoritative pose.
   // Passengers share the driver's current view, not their last checkpoint.
   const eye=p.zView||p.ride?.seat>0&&players.get(rideOf(p)?.people[0])?.zView||p;
   const target=players.get(c.people[0])?.zView||c;
   return (eye.x-target.x)**2+(eye.z-target.z)**2<265**2
 }
 const visible=(p,c,street)=>p.ride?.id===c.id||c.owner===p.id||c.cab?.for===p.id||
   street&&close(p,c)||(!p.meshCity&&typeof c.id==='string');
 function syncCar(p,c,street,full=null,claim=false){
   const seen=views.get(p);
   if(!seen)return;
   if(visible(p,c,street)){
     if(full||!seen.has(c.id)){
       seen.add(c.id);send(p,full||{t:'motor.car',car:publicCar(c)})
     }
   }else if(seen.delete(c.id)){
     // A borrowed bike remains unavailable at its original rack. Only
     // remove() below gives its stable street id back to the simulator.
     send(p,{t:'motor.remove',id:c.id,...(typeof c.id==='string'?{held:true}:{})})
   }else if(claim)send(p,{t:'motor.held',id:c.id})
 }
 function publish(c){
   const full={t:'motor.car',car:publicCar(c)};
   const claim=typeof c.id==='string'&&!c.announced;
   if(claim)c.announced=true;
   for(const p of players.values())syncCar(p,c,watching(p),full,claim)
 }
 function garageUpdate(p){send(p,{t:'motor.garage',garage:garage(p)})}
 function store(c,force=false){
   const p=players.get(c.owner);if(!p)return;
   const old=garage(p)[c.style],s=stats(c);
   if(old?.hp!==s.hp||old?.fuel!==s.fuel||old?.color!==s.color||old?.revision!==s.revision){
     garage(p)[c.style]=s;save(p);
   }
   if(force)garageUpdate(p);
 }
 function add(style,at,opts={}){
   const s=byStyle.get(style);
   const c={id:++serial,style,...pose(at),speed:0,people:Array(s.seats).fill(null),
     hp:100,fuel:100,color:s.color,owner:null,changed:clock(),...opts};
   cars.set(c.id,c);
   return c;
 }
 function full(){
   if(cars.size<limit)return false;
   let old;
   for(const c of cars.values())if(empty(c)&&!c.owner&&!c.cab&&
     (!old||(!!old.sessionKit===!!c.sessionKit?c.changed<old.changed:!c.sessionKit)))old=c;
   if(!old)return true;
   remove(old);return false;
 }
 function remove(c,destroyed=false,alreadyStored=false){
   if(!cars.has(c.id))return;
   for(const id of c.people){const p=players.get(id);if(p)stand(p,c)}
   if(!alreadyStored)store(c,true);
   cars.delete(c.id);
   if(typeof c.id==='string')ctx.modules?.zone?.suppress?.(c.id,clock()+150000);
   for(const p of players.values()){
     if(views.get(p)?.delete(c.id))send(p,{t:'motor.remove',id:c.id,destroyed});
     else if(typeof c.id==='string'&&p.meshCity)send(p,{t:'motor.remove',id:c.id})
   }
   // Cancelling from the back seat returns the untouched taxi with its
   // original driver and traffic lease. It must not turn into a free car.
   if(c.cab?.source&&!c.cab.paid&&!destroyed)ctx.modules?.zone?.park?.(c.cab.source)
 }
 function sit(p,c,seat,claimed=false){
   const unused=fareCar(p);
   if(unused&&unused!==c&&!unused.cab.paid){
     remove(unused);notice(p,'已换乘，原叫车订单自动取消，未扣款');
   }
   c.people[seat]=p.id;c.changed=clock();c.unclaimedCab=false;
   p.ride={id:c.id,seat,style:c.style};rideShift.set(p,p.shift);
   Object.assign(p,pose(c));
   p.allow=0;p.stamp=clock();p.driveTravel=0;p.zView=null;
   if(!seat){p.driveRoll=c.roll||0;p.wheelRate=c.wheelRate=0;c.driveAt=p.stamp;c.driveN=p.moveN||0;c.rest=null}
   publish(c);
   send(p,{t:'motor.seat',ride:p.ride,claimed});
 }
 function stand(p,c){
   if(p.ride?.id!==c.id)return;
   if(aiding(c)&&c.rescue.for===p.id)stopRescue(c);
   if(c.valet?.for===p.id)c.valet=null;
   visits.delete(p);
   jobs.stand(p);
   const seat=p.ride.seat;
   c.people[seat]=null;c.changed=clock();
   p.ride=null;p.driveRoll=p.wheelRate=0;p.driveTravel=0;p.zView=null;p.allow=p.hp<=0?0:6;p.stamp=clock();
   // A hospital warp must never be overwritten by delayed seat cleanup.
   if(p.hp>0||rideShift.get(p)===p.shift)Object.assign(p,pose(c));
   rideShift.delete(p);
   if(p.hp>0)p.lastSafe=pose(p);
   save(p);
   if(!seat){
     c.speed=c.wheelRate=0;c.coast=null;c.driveAt=null;c.rest=null;
     if(!tipped(c.style,c.roll))c.roll=c.pitch=0
   }
   send(p,{t:'motor.seat',ride:null,id:c.id});
   if(p.activity==='queue')ctx.modules?.activity?.unseat?.(p,c.id);
 }
 // Internal-only event loans use ordinary seats and damage. No garage key,
 // delivery charge or wallet entry, and no takeover by passing players.
 function weekendDrop(p){
   const loan=[...cars.values()].find(c=>c.weekend===p.id);
   if(!loan)return false;
   remove(loan);return true
 }
 function weekendRide(p,style){
   if((style!==15&&style!==35)||!p?.id||!p.started||p.hp<=0||p.transit||p.activity||p.hidden||
      p.ride||fareCar(p)||jobs.driving(p)||p.data.field?.job||!valid(p.x,p.y,p.z))return false;
   if([...cars.values()].some(c=>!c.weekend&&near(c,p,1.15)))return false;
   weekendDrop(p);
   if(full())return false;
   const loan=add(style,p,{weekend:p.id,color:style===35?0x72cdc1:0xf4b942});
   sit(p,loan,0);return true
 }
 function release(p,c){
   if(!c||c.id!==p.ride?.id)return;
   if(c.cab?.source&&!c.cab.paid){plans.delete(p);remove(c);return}
   if(c.cab?.for===p.id){arrive(c,false);return}
   stand(p,c);store(c,true);publish(c);
 }
 // Use a race copy with the installed parts and paint. Check
 // the server seat even for passengers, never accept a client-sent paint,
 // garage key or condition. Do not move that car to the race coordinates.
 function raceCar(p){
   const c=rideOf(p);
   if(!c||c.weekend||c.people[p.ride.seat]!==p.id||!c.hp||c.fuel<=0||byStyle.get(c.style)?.flight)return null;
   return {id:c.id,style:c.style,color:c.color,...(c.mods?{mods:{...c.mods}}:{})}
 }
 // The garage record establishes ownership. The actual car, if out,
 // takes precedence over a possibly stale saved condition or paint.
 function garageCar(p,style){
   if(orbs.stored(p,style))return null;
   const spec=byStyle.get(style),saved=garage(p)[style];
   if(!Number.isInteger(style)||!spec||spec.flight||!saved||!spec.price&&!(saved.revision>0))return null;
   const live=ownerCar(p,style),c=live||garage(p)[style];
   if(!(c.hp>0&&c.fuel>0)||live?.people.some(id=>id&&id!==p.id))return null;
   return {id:'garage:'+style,style,color:c.color,...(c.mods?{mods:{...c.mods}}:{})}
 }
 // Move the street vehicle and its occupants together. Preserve ownership,
 // paid taxi rides, passengers, fuel and ongoing driver jobs. The movement
 // revision prevents the client's last pre-grid pose undoing this warp.
 function clearCourse(q,out){
   for(const c of cars.values()){
     const driver=players.get(c.people[0]);
     if(driver&&driver.ride?.id===c.id&&!c.cab)syncDriver(c,driver,0);
     if(empty(c)||!q.inside(c.x,c.y,c.z))continue;
     const target=out(c,4.5);
     if(c.cab?.paid){
       const v=c.cab,yaw=v.path[v.step].a;
       v.offset=(v.offset||0)+(target.x-c.x)*Math.cos(yaw)+(target.z-c.z)*Math.sin(yaw)
     }
     Object.assign(c,target,{speed:0,coast:null,changed:clock()});
     for(const id of c.people){
       const p=players.get(id);
       if(!p||p.ride?.id!==c.id)continue;
       teleport(p,c.x,c.y,c.z,c.a,true);rideShift.set(p,p.shift);
       p.driveTravel=0;p.zView=null;if(!p.ride.seat)c.driveAt=p.stamp;
       notice(p,q.moveHint||'比赛即将开始，已移到赛道外')
     }
     publish(c)
   }
 }
 function gridExit(p){
   plans.delete(p);
   const waiting=fareCar(p);
   if(waiting&&!waiting.cab.paid)remove(waiting);
   const c=rideOf(p);if(!c)return;
   const driver=!p.ride.seat;
   if(driver)syncDriver(c,p,0);
   // A paid ride shared with a non-racer continues without charging the
   // remaining passenger again. Its fare cannot follow the driver to the grid.
   if(c.cab?.for===p.id){
     const next=c.people.map(id=>players.get(id)).find(q=>q&&q!==p&&q.hp>0);
     if(next){
       c.cab.for=next.id;
       notice(next,'同行人已去参赛，行程继续，车费已付')
     }else{c.cab=null;c.speed=0}
   }
   const side=p.ride.seat%2?1.95:-1.95,forward=p.ride.seat<2?0:-1.3;
   stand(p,c);store(c,true);publish(c);
   if(driver)for(const id of c.people){
     const q=players.get(id);
     if(q&&!q.activity)
       notice(q,c.owner?'车主已参赛，车辆已停靠，可下车换乘':'驾驶员已参赛，车辆已停靠，可接手驾驶')
   }
   const x=c.x+side*Math.cos(c.a)+forward*Math.sin(c.a);
   const z=c.z+side*Math.sin(c.a)-forward*Math.cos(c.a);
   if(valid(x,c.y,z))Object.assign(p,{x,z});
   p.lastSafe=pose(p);
 }
 // Resolve the person hit before impact() changes the seating layout.
 // Passengers share a position. The field module chooses the one struck
 // by a direct shot and applies falloff separately for area damage.
 function cover(attacker,target){
   const c=rideOf(target);
   if(!c)return 1;
   if(c.cab||c.id===attacker.ride?.id)return 0;
   if([15,16,20,21,23,32,33].includes(c.style))return .9;
   return [8,9,10,13,14].includes(c.style)?.28:.52
 }
 // Called synchronously when the server registers a knockout. The next
 // position allowed for the patient is the hospital, never the old car.
 function down(p){
   if(p.hp>0||players.get(p.id)!==p)return;
   jobs.cancel(p,'驾驶员受伤，订单已取消');jobs.leave(p);
   plans.delete(p);
   const waiting=fareCar(p);
   if(waiting&&!waiting.cab.paid)remove(waiting);
   const c=rideOf(p);
   if(c){
     const driver=p.ride.seat===0;
     if(driver&&rideShift.get(p)===p.shift&&!stopped(c))syncDriver(c,p,0);
     stand(p,c);
     if(c.cab?.for===p.id){
       // The car has already been paid for. Hand over the remaining
       // ride to a living companion; never debit or refund a second fare.
       const next=c.people.map(id=>players.get(id)).find(q=>q?.hp>0);
       if(next){
         c.cab.for=next.id;
         notice(next,'同行人离车，行程继续，车费已付')
       }else{c.cab=null;c.speed=0}
     }else if(driver){
       // Stop at the last accepted position. No surprise transfer of
       // driving controls, and no passenger left blocking private delivery.
       for(const id of c.people){
         const q=players.get(id);
         if(!q)continue;
         stand(q,c);
         if(q.hp>0)notice(q,'驾驶员受伤，车辆已停靠，请重新上车或换乘')
       }
     }
     store(c,true);publish(c)
   }
   send(p,{t:'motor.down'})
 }
 function wreck(c){
   for(const id of c.people){const p=players.get(id);if(p)notice(p,c.owner===id?'车辆损坏，已安全下车 · 用手机在我的载具里送修':'车辆损坏，已安全下车')}
   remove(c,true);
 }
 // A negotiated node resolves the visible hull against its latest direct
 // sample. Only consider subscribed ids and plausible distances. Neither a
 // client price, a damage value nor an asserted owner crosses this boundary.
 function impact(p,{x,y,z,power,radius=0,cars:hits}){
   if(p.hp<=0||players.get(p.id)!==p||![x,y,z,power,radius].every(Number.isFinite)||
      power<=0||power>200||radius<0||radius>10||Math.hypot(x-p.x,y-p.y,z-p.z)>240)return;
   const t=clock(),node=p.nodeHits===true,seen=views.get(p);
   if(node&&(!watching(p)||!seen||!Array.isArray(hits)||!hits.length||hits.length>limit))return;
   const used=node?new Set():null;
   for(const row of node?hits:cars.values()){
     let c=row,gap;
     if(node){
       if(!Array.isArray(row)||row.length!==2)continue;
       const [id,d]=row;
       if(used.has(id)||!seen.has(id)||!Number.isFinite(d)||d<0||d>radius+.12)continue;
       c=cars.get(id);if(!c)continue;
       gap=d;used.add(id)
     }
     if(c.cab||c.id===p.ride?.id||c.protectedUntil>t)continue;
     const bike=[15,16,20,21,23,32,33].includes(c.style),heavy=[8,9,10,13,14].includes(c.style);
     const dx=x-c.x,dz=z-c.z,dy=y-c.y;
     if(node){
       // Cheap broad phase only. A parked vehicle has no travel credit.
       // A moving driver's validated 64 m view and last position bound
       // the uncertainty between authoritative checkpoints.
       const driver=players.get(c.people[0]),focus=driver?.zView;
       const lag=driver?Math.max(0,t-((focus?driver.zFocusAt:driver.stamp)??t)):0;
       const drift=driver?Math.min(focus?80:65,lag*.18+Math.min(18,Math.abs(c.speed)*.25)):0;
       const slack=gap+.14+drift;
       const outer=(bike?1.2:c.style===8?4.81:heavy?3.82:2.79)+slack+(focus?46:0);
       const ex=focus?x-focus.x:dx,ez=focus?z-focus.z:dz;
       if(ex*ex+ez*ez>outer*outer||dy< -slack||dy>(heavy?3.1:1.92)+slack)continue
     }else{
       // A legacy socket never supplies hit rows. Preserve its exact OBB.
       const width=bike?.46:heavy?1.4:1.1;
       const length=bike?1.1:c.style===8?4.6:heavy?3.55:2.56;
       const co=Math.cos(c.a),si=Math.sin(c.a);
       gap=Math.hypot(Math.max(0,Math.abs(dx*co+dz*si)-width),
         Math.max(0,Math.abs(dz*co-dx*si)-length),Math.max(0,-dy,dy-(heavy?3.1:1.92)));
     }
     if(gap>radius+.12||ctx.ward?.inside(c)||ctx.ward?.hit({x,y,z},c)||ctx.school?.hit({x,y,z},c))continue;
     const privateTarget=!!c.owner&&p.id!==c.owner;
     const amount=power*(bike?.23:heavy?.063:.119)*(privateTarget?.45:1)*
       (gap<.12?1:.67*(1-gap/(radius+.12)));
     // Street fire can damage a private car but cannot total it for its owner.
     const next=pct(Math.max(privateTarget?Math.min(c.hp,15):0,c.hp-amount));
     if(next>=c.hp)continue;
     c.hp=next;c.changed=t;store(c);
     if(!c.hp)wreck(c);else publish(c);
     if(!radius)break;
   }
 }
 function claim(p,m){
   const spec=byStyle.get(m.style);
   if(!spec||spec.flight||m.style===31||m.style===11||p.ride||!curb(p,m,8))return veto(p,'请靠近一辆可以接管的街车');
   if(!Number.isFinite(m.hp)||m.hp<=0||m.hp>100)return veto(p,'这辆车已经损坏');
   const now=clock();
   const street=ctx.modules?.zone?.get(m.street);
   // Adjacent dockless bikes are less than a metre apart. Only waive the
   // broad duplicate-car radius for distinct, validated rack IDs. Keep the
   // close overlap guard for a couple of claims on the very same object.
   const rack=m.style===15&&street?.[5]===15&&street[0].startsWith('cb.')&&
     Math.hypot(m.x-street[1],m.y-street[2],m.z-street[3])<.6;
   const adjacent=c=>rack&&c.style===15&&typeof c.id==='string'&&c.id.startsWith('cb.')&&
     c.id!==street[0]&&!near(c,m,.67);
   if(claims.some(r=>r.time>now&&r.style===m.style&&!adjacent(r)&&near(r,m,2.85))||
      [...cars.values()].some(c=>!adjacent(c)&&near(c,m,2.2)))return veto(p,'这辆车已经有人接管，靠近后可尝试同乘');
   if(full())return veto(p,'街区车辆繁忙，请稍后再试');
   if(p.zones&&ctx.modules?.zone&&(!street||street[5]!==m.style||!street[7]||
     Math.hypot(street[1]-p.x,street[2]-p.y,street[3]-p.z)>10))return veto(p,'车辆位置已变化，请靠近后重试');
   const color=Number.isInteger(m.color)&&m.color>=0&&m.color<=0xffffff?m.color:spec.color;
   // A parked roll belongs to the previous lease, not to the claimant.
   // Keep its exact road layer even if a new driver is standing on the kerb.
   const parked=street&&street[17]===0&&tipped(m.style,street[12]);
   const at=parked?{x:street[1],y:street[2],z:street[3],a:street[4]}:m;
   if(parked&&!curb(p,at,8))return veto(p,'车辆位置已变化，请靠近后重试');
   const c=add(m.style,at,street?{id:street[0],hp:pct(Math.min(m.hp,street[7])),color:street[6],
     ...(parked?{pitch:incline(street[11]),roll:street[12]}:{}),
     fuel:spec.range?pct(street[8]):100}:{hp:pct(m.hp),color,fuel:spec.range?Math.floor(Math.random()*91)+8:100});
   claims.push({time:now+4500,style:m.style,id:c.id,...pose(m)});
   sit(p,c,0,true);
   if(street)ctx.modules?.zone.take(street[0],Infinity);
 }
 // A street passenger takes the existing vehicle. The observed driver,
 // condition, seat count and position all come from the current zone lease.
 function hail(p,m){
   if(!p.zones||p.ride||fareCar(p)||p.hidden||p.transit||jobs.driving(p))
     return veto(p,'请先结束当前行程');
   const zone=ctx.modules?.zone,s=typeof m.street==='string'&&zone?.get(m.street);
   if(!s||s[0]!==m.street||cars.has(s[0])||s[5]!==m.style||![1,37].includes(s[5])||
     !(s[10]&1)||!(s[7]>0&&s[8]>0)||tipped(s[5],s[12]))
     return veto(p,'这辆车暂时不能载客，请另选一辆');
   const at={x:s[1],y:s[2],z:s[3],a:s[4]};
   if(!curb(p,at,9)||Math.abs(p.y-at.y)>2.8)return veto(p,'车辆位置已变化，请靠近后重试');
   if(full())return veto(p,'街区车辆繁忙，请稍后再试');
   const cab={for:p.id,street:true,source:s.slice(),paid:false,name:'请选择目的地',fee:0,tier:0,remaining:0,expires:clock()+120000};
   const c=add(s[5],at,{id:s[0],hp:pct(s[7]),fuel:pct(s[8]),color:s[6],cab});
   plans.delete(p);
   sit(p,c,2);
   zone.take(s[0],Infinity)
 }
 function board(p,m){
   const c=cars.get(m.id);
   if(p.ride||!c||!near(p,c,8))return veto(p,'请靠近要乘坐的车');
   if(c.valet||c.cab?.valet)return veto(p,'私人代驾途中，暂不接受同乘');
   if(c.weekend&&(p.id!==c.weekend||p.activity||jobs.driving(p)||p.data.field?.job))return veto(p,'活动用车仅供领用者使用');
   if(c.speed>5)return veto(p,'车辆行驶中，请等它停稳');
   if(byStyle.get(c.style)?.flight){
     if(c.owner!==p.id||c.people[0])return veto(p,'仅限本人驾驶，请在我的车中召唤');
     if(jobs.driving(p)||p.data.field?.job||p.activity)return veto(p,'请先完成当前订单或活动')
   }
   if(jobs.driving(p)&&(c.cab||c.people[0]||c.owner&&c.owner!==p.id))return veto(p,'接单期间请乘坐驾驶位');
   let seat=0;
   if(c.cab){
     const v=c.cab;
     if(!v.paid&&clock()>=v.expires){remove(c);return veto(p,'等候已结束，请重新叫车')}
     if(!v.paid&&v.for!==p.id)return veto(p,'这辆车已被预约，请等叫车人先上车');
     if(m.driver){
       const side=(p.x-c.x)*Math.cos(c.a)+(p.z-c.z)*Math.sin(c.a);
       const row=(p.z-c.z)*Math.cos(c.a)-(p.x-c.x)*Math.sin(c.a);
       if(v.paid||v.for!==p.id||side>-.6||side< -2.8||row< -1.65||row>.5)
         return veto(p,'行程受保护，只有候车时明确站在驾驶门旁才能接管');
       c.cab=null;
     }else{
       seat=c.people.indexOf(null,1);
       if(seat<0)return veto(p,'没有空座了');
       if(!v.paid){
         if(!buy(p,v.fee,taxiKinds[v.tier].name+' · '+v.name))return;
         v.paid=true;v.start=clock()+4000;
       }
     }
   }else if(c.people[0]||c.owner&&c.owner!==p.id){
     if(!c.people[0])return veto(p,'这是私人车辆，请等车主上车');
     seat=c.people.indexOf(null,1);
     if(seat<0)return veto(p,'没有空座了');
   }
   sit(p,c,seat);
 }
 function wear(p,m){
   const c=rideOf(p);
   if(!c||m.id!==c.id||p.ride.seat!==0||!Number.isFinite(m.hp)||m.hp<0||m.hp>=c.hp)return;
   c.hp=pct(m.hp);store(c);
   if(!c.hp)wreck(c);else publish(c);
 }
 function seatedTaxi(p,m){
   const c=rideOf(p),v=c?.cab;
   return v?.street&&!v.paid&&v.for===p.id&&clock()<v.expires&&c.id===m.street&&
     p.ride.seat===2&&c.people[2]===p.id?c:null
 }
 // A map booking may replace a stopped, stranded vehicle. Reading a price
 // never releases a seat. Recheck the same driver and car at dispatch;
 // failed, stale and duplicate orders must leave both untouched.
 function switching(p,m){
   const c=rideOf(p);
   return c&&c.id===m.park&&p.ride.seat===0&&c.people[0]===p.id&&rideShift.get(p)===p.shift&&
     !c.cab&&!c.valet&&!c.weekend&&!aiding(c)&&!byStyle.get(c.style)?.flight&&
     Math.abs(c.speed||0)<=1.6?c:null
 }
 // A requested curb may be occupied by a parked vehicle. Walk back over
 // the approved path, never sideways through an adjoining wall or median.
 // Recompute the path, price, headings and braking curve for the new end.
 function cityRide(from,m,privateCar=false){
   const r=road(from,m,privateCar);
   if(!r||m.mapRef==null)return r;
   if(!Number.isSafeInteger(m.mapRef)||m.mapRef<=0)return null;
   const end=r.path.at(-1);
   if(m.goal!=null||privateCar){
     if(!Array.isArray(m.goal)||m.goal.length!==3||!valid(...m.goal)||
        Math.hypot(m.goal[0]-end.x,m.goal[2]-end.z)>1800)return null
   }
   const full=q=>privateCar?[...cars.values()].some(c=>c!==from&&c.hp&&near(c,q,4.9)&&Math.abs(c.y-q.y)<2.45):
     cabStopBusy(from,q,cars,ctx.modules?.zone);
   if(!full(end))return r;
   let step=6,left=120;
   for(let i=r.path.length-2;i>=0&&left>0;i--){
     const a=r.path[i],b=r.path[i+1];
     while(step<=a.d&&left>0){
       const k=step/a.d,q={x:b.x+k*(a.x-b.x),y:b.y+k*(a.y-b.y),z:b.z+k*(a.z-b.z),a:a.a};
       if(dist(end,q)>120)return null;
       if(!full(q))return road(from,{name:r.name,route:[...r.path.slice(0,i+1).map(p=>[p.x,p.y,p.z]),[q.x,q.y,q.z]]},privateCar);
       step+=6;left-=6
     }
     step-=a.d
   }
   return null
 }
 function plan(p,m){
   const c=seatedTaxi(p,m),park=switching(p,m);
   if(!c&&(m.street!==undefined||p.ride&&!park||fareCar(p))||m.park!=null&&(!park||!m.mapRef))
     return veto(p,'请先停稳车辆并结束当前行程');
   const r=cityRide(c||p,m);
   if(!r)return veto(p,'未找到合适的行车路线，请靠近道路再选择目的地');
   if(park)r.park=park.id;
   if(c){
     if(dist(c,r.path[0])>.25||Math.abs(c.y-r.path[0].y)>.25)return veto(p,'车辆位置已变化，请重新选点');
     r.street=c.id
   }
   r.token=++serial;r.until=clock()+90000;
   plans.set(p,r);
   const turns=r.path.reduce((n,q,i,path)=>i&&Math.cos(q.a-path[i-1].a)<.45?n+1:n,0);
   const eta=Math.ceil(9+r.length/(c?.style===37?9:21)+turns*1.2);
   send(p,{t:'motor.fares',token:r.token,distance:Math.round(r.length),eta,name:r.name,fares:r.fare,
      ...(Number.isSafeInteger(m.mapRef)?{mapRef:m.mapRef,stop:pose(r.path.at(-1))}:{})});
 }
 function book(p,m){
   const ride=seatedTaxi(p,m),park=switching(p,m);
   if(!ride&&(m.street!==undefined||p.ride&&!park||fareCar(p))||m.park!=null&&!park)
     return veto(p,'您已经在车上或有一张订单');
   const r=plans.get(p);
   if(!r||r.park!==park?.id||r.street!==ride?.id||ride&&m.tier!==0||r.token!==m.token||r.until<clock()||!near(p,r.path[0],18)||
     !Number.isInteger(m.tier)||!taxiKinds[m.tier])return veto(p,'行程报价已失效，请重新选点');
   const fee=r.fare[m.tier];
   if(p.cash<fee)return veto(p,'本次车费 ¥'+fee+'，余额不足');
   if(ride){
     if(!buy(p,fee,(ride.style===37?'客运三轮':'街边出租')+' · '+r.name))return;
     plans.delete(p);
     Object.assign(ride.cab,{paid:true,source:null,fee,name:r.name,path:r.path,remaining:r.length,step:0,into:0,start:clock()+650});
     publish(ride);
     send(p,{t:'motor.ok',text:'出发 · '+r.name+' · ¥'+fee});
     return
   }
   if([...cars.values()].some(c=>near(c,r.path[0],2.7)))return veto(p,'接客位置有车占用，请换个位置再试');
   if(full())return veto(p,'暂无空车，请稍后再试');
   plans.delete(p);
   if(park)release(p,park);
   const cab={for:p.id,paid:false,name:r.name,fee,tier:m.tier,path:r.path,remaining:r.length,
     expires:clock()+90000,step:0,into:0};
   const c=add(taxiKinds[m.tier].style,r.path[0],{cab});
   publish(c);
   send(p,{t:'motor.ok',text:'车已到，乘客侧坐车 · ¥'+fee+'，等候 90 秒',id:c.id});
 }
 function arrive(c,done,skip=false){
   const v=c.cab;
   if(v.valet){
     if(done)return valet.finish(c,0);
     store(c,true)
   }
   if(skip)Object.assign(c,pose(v.path[v.path.length-1]));
   c.cab=null;c.speed=0;c.changed=clock();c.unclaimedCab=done;
   for(const id of c.people){
     const p=players.get(id);
     if(p){
       // Move the cab first so the client can eject riders beside the door,
       // even when the final sample is kilometres from their previous one.
       if(skip||dist(p,c)>12)teleport(p,c.x,c.y,c.z,c.a);
       stand(p,c);
       if(!skip||p.id!==v.for)notice(p,done?'已到达 '+v.name:'行程已结束');
     }
   }
   if(v.valet?.escort)c.people.length=1;
   publish(c);
 }
 function cabStep(c,dt,now){
   const v=c.cab;
   if(!v.paid){
     if(now>=v.expires){
       const p=players.get(v.for);if(p)notice(p,'等候超时，订单已取消，未扣款');
       remove(c);
     }
     return;
   }
   if(now<v.start||dt<=0)return;
   const q=v.path[v.step],n=v.path[v.step+1];
   const heading=c.a;
   const turning=v.valet&&v.remaining<22;
   const move=turning?drivewayTraffic(c,v,cars,ctx.modules?.zone):cabTraffic(c,v,dt,now,cars,ctx.modules?.zone);
   const limit=Math.min(move.limit,c.style===37?10:turning?4.2:22,Math.max(2,Math.sqrt(n.approach+12*Math.max(0,q.d-v.into))));
   c.speed=Math.min(move.room/dt,Math.max(0,c.speed+Math.max(-dt*9,Math.min(dt*5,limit-c.speed))));
   let d=c.speed*dt;
   const side=v.offset||0;
   // The previous taxi can have stopped short of the kerb. Retire the
   // actual blocker only, and only if nobody has ever taken it over.
   if(d<.0001&&move.room<.01){
     const other=move.blocker;
     if(other?.unclaimedCab&&!other.cab&&!other.owner&&empty(other)&&now-other.changed>=4000){
       remove(other);v.atKerb=null;return
     }
     // Include the 10.8 m following distance and room for a truck at the
     // kerb. Only cut the ride short when the actual drop-off is blocked.
     const end=v.path.at(-1);
     if(Math.abs(c.y-end.y)<1.8&&(v.valet?v.remaining<=22:
       v.remaining<=11||v.remaining<=20&&cabStopBusy(c,end,cars,ctx.modules?.zone))){
       v.atKerb??=now;
       if(now-v.atKerb>=(v.valet?4200:1800))arrive(c,true);
       return
     }
   }
   v.atKerb=null;
   if(!d)return;
   // A stopped car cannot slide sideways. Limit the path slope at walking
   // speed, then allow the steering rate to govern the rest of the pass.
   move.offset=side+Math.max(-.54*d,Math.min(.54*d,move.offset-side));
   v.remaining=Math.max(0,v.remaining-d);
   if(v.valet)valet.consume(c);
   while(d>0){
     const from=v.path[v.step],to=v.path[v.step+1],left=from.d-v.into;
     if(d>=left){
       Object.assign(c,pose(to));d-=left;v.step++;v.into=0;
       if(v.step===v.path.length-1){arrive(c,true);return}
     }else{
       v.into+=d;const t=v.into/from.d;
       c.x=from.x+(to.x-from.x)*t;c.y=from.y+(to.y-from.y)*t;c.z=from.z+(to.z-from.z)*t;
       d=0;
     }
   }
   const yaw=v.path[v.step].a;
   turnPose(c,v,heading,dt);
   if(side||move.offset){
     c.x+=Math.cos(yaw)*move.offset;c.z+=Math.sin(yaw)*move.offset;
     const steer=Math.atan2((move.offset-side)/dt,Math.max(c.speed,8));
     c.a=heading+Math.max(-2.35*dt,Math.min(2.35*dt,Math.atan2(Math.sin(yaw+steer-heading),Math.cos(yaw+steer-heading))));
     v.offset=move.offset
   }
 }
 function skip(p){
   const c=rideOf(p),v=c?.cab;
   if(!v?.paid||v.for!==p.id)return veto(p,'只有叫车人可以跳过行程');
   if(v.valet)return valet.finish(c,skipFee);
   if(cabStopBusy(c,v.path.at(-1),cars,ctx.modules?.zone))return veto(p,'落客点正被占用，请稍后再试');
   if(!buy(p,skipFee,'跳过行驶过程 · '+v.name))return;
   arrive(c,true,true);
   send(p,{t:'motor.ok'});
 }
 // The rider benefit is one real garage entry. The box follows the order,
 // never the save, the client or the scooter's next user.
 const scooterOut=p=>ownerCar(p,16);
 function finishTakeout(p){
   const c=scooterOut(p);if(c)publish(c)
 }
 function grantScooter(p){
   if(garage(p)[16])return false;
   garage(p)[16]={hp:100,fuel:100,color:byStyle.get(16).color};
   return true
 }
 function takeout(p,point,manual=false){
   if(!ctx.modules?.field?.isTakeout?.(p))return;
   const j=p.data.field.job;if(j.bikeReady)return;
   if(orbs.stored(p,16))return notice(p,'电瓶车在精灵球中，请先放出');
   const gift=grantScooter(p),active=ownerCar(p),spec=garage(p)[16];
   if(gift)garageUpdate(p);
   const prefix=gift?'电瓶车已送你，永久入库。':'';
   const later=text=>notice(p,prefix+text);
   function here(c){
     j.bikeReady=true;publish(c);
     send(p,{t:'motor.rider',id:c.id,text:prefix+(p.ride?'外卖箱已装好':'电瓶车在附近，靠近就能骑')})
   }
   if(active?.style===16){
     if(rideOf(p)===active||empty(active)&&near(p,active,10)&&!stopped(active))return here(active);
     publish(active)
   }
   if(!spec.hp||!spec.fuel)return later('请先在载具里给电瓶车送修或补能');
   if(p.ride||fareCar(p)||active&&(!empty(active)||active.style!==16&&!manual))
     return later('保留当前用车，空车后可在外卖订单免费送车');
   if(!curb(p,point,14)||dist(p,point)<2||Math.abs(p.y-point.y)>2.2||
      [...cars.values()].some(c=>c!==active&&near(c,point,byStyle.get(c.style)?.flight?6.1:2.7)))
     return later('请到路边，在外卖订单免费送车');
   if(!active&&full())return later('车辆繁忙，稍后可在外卖订单免费送车');
   if(active)remove(active);
   here(add(16,point,{owner:p.id,...garage(p)[16],protectedUntil:clock()+90000}))
 }
 function delivery(p,m){
   if(p.ride||fareCar(p))return veto(p,'请先下车或取消叫车');
   if(!curb(p,m,16))return veto(p,'请在平稳的空地或路边接车');
   const s=byStyle.get(m.style),active=ownerCar(p),isNew=m.t==='motor.buy';
   if(!s||!s.price&&(isNew||!garage(p)[s.style]?.revision))return veto(p,'当前车型暂未发售');
   if(s.flight&&(jobs.driving(p)||p.data.field?.job||!p.started||p.hidden))
     return veto(p,'请回到街区并先完成当前订单');
   const record=garage(p)[s.style];
   if(isNew&&record)return veto(p,'车库中已有此车，可直接选择送车');
   if(!isNew&&!record)return veto(p,'请先购买此车');
   if(!isNew&&record.hp<=0)return veto(p,'车辆损坏，请在车库送修后再呼叫');
   if(active&&!empty(active))return veto(p,'请先让车内乘客下车，再呼叫送车');
   if([...cars.values()].some(c=>c!==active&&near(c,m,s.flight||byStyle.get(c.style)?.flight?6.1:
      s.style===11||c.style===11?5.9:2.7)))return veto(p,'送车位置被占用，请稍微挪一下');
   if(full())return veto(p,'目前送车繁忙，请稍后再试');
   const label=s.flight?(isNew?'购入飞行载具':'召唤飞行载具'):(isNew?'购车 · 首次送车免费':'送车上门');
   if(!buy(p,isNew?s.price:s.delivery,label))return;
   if(active)remove(active);
   if(isNew)garage(p)[s.style]={hp:100,fuel:100,color:s.color};
   const c=add(s.style,m,{owner:p.id,...garage(p)[s.style],protectedUntil:clock()+(isNew?90000:20000)});
   save(p);garageUpdate(p);publish(c);
   send(p,{t:'motor.ok',id:c.id,text:s.flight?(s.flight==='dragon'?'烬羽已到，靠近后骑乘':'已停在附近，靠近后登机'):
     isNew?'新车已上牌，首次送车免费':'爱车已送到，靠近后上车'});
 }
 // Reserve only the vehicle, never the balance. A disconnected or departing
 // driver can lose no funds. At completion, re-price the actual missing fuel
 // and commit the account and the garage in the same room turn.
 function dispatch(p,m){
   const c=rideOf(p);
   if(!c||c.id!==m.id||p.ride.seat!==0||c.people[0]!==p.id||p.disconnected||p.transit)
     return veto(p,'请在驾驶位呼叫道路救援');
   if(aiding(c))return veto(p,'救援车已出发，请勿重复呼叫');
   if(c.speed>1.6||c.coast)return veto(p,'请停稳后再呼叫救援');
   const price=rescuePrice(c);
   if(!price)return veto(p,'道路救援适用于油量或电量低至 15% 的车辆');
   if(m.price!==price){publish(c);return veto(p,'补能费用已更新，请核对后重试')}
   if(p.cash<price)return veto(p,'余额不足，还差 ¥'+(price-p.cash));
   const at=clock();
   c.speed=0;c.coast=null;c.changed=at;
   c.rescue={for:p.id,at,pump:at+3000,end:at+8000,away:at+11100,price,from:pct(c.fuel),...pose(c)};
   publish(c);send(p,{t:'motor.ok',text:'救援车已出发 · 补能完成后支付 ¥'+price})
 }
 function stopRescue(c){
   const p=players.get(c.rescue.for);
   c.rescue=null;
   if(p&&!p.disconnected&&p.hp>0)notice(p,'道路救援已取消，未扣款')
 }
 function rescueStep(c,p,now){
   const r=c.rescue;
   if(r.done){
     if(now>=r.away){c.rescue=null;publish(c)}
     return
   }
   if(!p||r.for!==p.id||p.hp<=0||p.disconnected||p.transit||p.activity||p.ride?.id!==c.id||
       p.ride.seat!==0||rideShift.get(p)!==p.shift||rescuePrice(c)!==r.price){
     stopRescue(c);publish(c);return
   }
   if(now<r.end)return;
   const owner=players.get(c.owner),saved=owner&&garage(owner)[c.style],before=c.fuel;
   const work=byStyle.get(c.style).power==='ev'?'充电':'加油';
   c.fuel=100;
   if(owner)garage(owner)[c.style]=stats(c);
   if(!buy(p,r.price,'道路救援 · '+work+'至 100%（含救援费 ¥'+dispatchFee+'）')){
     c.fuel=before;
     if(owner)garage(owner)[c.style]=saved;
     stopRescue(c);publish(c);return
   }
   r.done=true;c.changed=now;c.speed=0;c.coast=null;
   if(owner){save(owner);garageUpdate(owner)}
   publish(c);notice(p,work+'完成 · 已补满，支付 ¥'+r.price)
 }
 function service(p,m){
   // Charge against the live car, never a caller-provided balance or percentage.
   const s=byStyle.get(m.style),remote=m.site===null;
   if(!s)return veto(p,'未找到车辆');
   const site=Number.isInteger(m.site)&&sites[m.site];
   const c=remote?ownerCar(p,m.style):rideOf(p);
   if(aiding(c))return veto(p,'道路救援中，请等本次补能结束');
   if(c?.weekend)return veto(p,'活动用车由主办方养护，不用付费');
   if(c&&(!empty(c)&&c.people[0]!==p.id||c.speed>1.6||c.cab))
     return veto(p,'请停稳车辆并由驾驶员办理');
   if(!remote&&(!c||m.id!==c.id||c.style!==m.style||!site||!near(p,site,24)||site.kind==='dealer'))
     return veto(p,'请把车开到服务点，再办理养护');
   const item=c||garage(p)[m.style];
   if(!item||remote&&!garage(p)[m.style])return veto(p,'车库内没有这辆车');
   if(site?.kind==='wash'){
     if(m.action!=='wash'||m.price!==washCost||s.flight||!c.hp||!near(c,site,16)||c.people[0]!==p.id)
        return veto(p,'请在洗车点停好车，再确认洗车费用');
     const at=clock();
     if(c.wash&&at-c.wash.at<washWait)return veto(p,'刚洗过车，稍后再来');
     if(!buy(p,washCost,'自助洗车'))return;
     c.wash={at,...pose(c)};publish(c);
     send(p,{t:'motor.ok',text:'正在洗车 · 已付 ¥'+washCost+'，请稍候'});
     return
   }
   let cost,work,ref;
   if(m.action==='repair'){
     cost=repairFee(s,item.hp);
     if(!cost)return veto(p,'车况良好，无需维修');
     work=remote?'上门维修':'车辆维修';
   }else if(m.action==='fill'||m.action==='top'){
     const kind=remote?s.power==='ev'?'charge':'fuel':site.kind;
     ref=refill(s,item.fuel,kind,m.action==='top'?25:100);
     if(!ref)return veto(p,'此处无法为该车型补能，或能源已满');
     cost=ref.cost+(remote?35:0);
     work=(remote?'上门':'')+(kind==='charge'?'充电':'加油');
   }else return veto(p,'请选择养护服务');
   if(!Number.isSafeInteger(m.price)||m.price!==cost)return veto(p,'车况已变化，请重新查看费用');
   if(!buy(p,cost,work))return;
   if(ref){
     item.fuel=pct(item.fuel+ref.add);
     if(c)c.coast=null;
   }else item.hp=100;
   if(c){store(c,true);publish(c)}else{save(p);garageUpdate(p)}
   send(p,{t:'motor.ok',text:work+'完成 · ¥'+cost});
 }
 function rates(p,m){
   const s=byStyle.get(m.style),remote=m.site===null;
   if(!s)return veto(p,'未找到车辆');
   const site=Number.isInteger(m.site)&&sites[m.site];
   const c=remote?ownerCar(p,m.style):rideOf(p);
   if(c?.weekend)return veto(p,'活动用车由主办方养护，不用付费');
   const item=c||garage(p)[m.style];
   if(!item||remote&&!garage(p)[m.style]||!remote&&(!c||c.style!==m.style||!site||!near(p,site,24)||site.kind==='dealer'))
     return veto(p,'请在车内靠近维修、加油或充电服务点');
   if(c&&(!empty(c)&&c.people[0]!==p.id||c.speed>1.6||c.cab))return veto(p,'请驾驶员停好车再办理');
   const kind=remote?s.power==='ev'?'charge':'fuel':site.kind;
   if(kind==='wash'){
     if(s.flight||!c.hp||!near(c,site,16)||c.people[0]!==p.id)return veto(p,'请将车停在洗车点');
     if(c.wash&&clock()-c.wash.at<washWait)return veto(p,'刚洗过车，稍后再来');
     send(p,{t:'motor.rates',site:m.site,id:c.id,style:m.style,kind,...stats(item),wash:washCost});
     return
   }
   const rate=n=>{const f=refill(s,item.fuel,kind,n);return f?f.cost+(remote?35:0):0};
   send(p,{t:'motor.rates',site:m.site,id:c?.id,style:m.style,kind,...stats(item),
     repair:repairFee(s,item.hp),fill:rate(100),top:item.fuel<75?rate(25):0});
 }
 // A visit is a server-chosen roadside bay. Never accept a world pose, a
 // torque value or a price table from the customer's screen.
 const visits=new WeakMap();
 const valet=valetService({players,cars,clock,send,teleport,notice,near,dist,pose,buy,veto,road:cityRide,store,sit,
    publish,jobs,rideShift,visits,serial:()=>++serial});
 function workshop(p,m){
   const s=byStyle.get(m.style),book=partsFor(m.style,true),saved=garage(p)[m.style],driver=rideOf(p),active=ownerCar(p);
   // Possession and a same-model garage record are independent. A street
   // order must always use the current vehicle's own revision and parts.
   const street=!!driver&&driver.owner==null&&!driver.weekend&&!driver.cab&&driver.people[0]===p.id&&
     driver.id===m.id&&m.site!=null&&rideShift.get(p)===p.shift;
   if(!book||!street&&!saved)return veto(p,'请驾驶街区陆地载具到店，或选择车库中的车辆');
   if(!p.started||p.hidden||p.transit||p.activity||jobs.driving(p)||fareCar(p)||p.data.field?.job)
     return veto(p,'请回到街区并结束当前行程或订单');
   if(driver&&(!street&&driver!==active||p.ride.seat!==0||driver.style!==s.style)||!street&&active&&!empty(active)&&active!==driver)
     return veto(p,'请先结束其他车辆行程，停稳要改装的车');
   if(street&&driver.sessionKit&&driver.sessionKit.session!==sessions.get(p))
     return veto(p,'这辆车装有其他玩家的临时配件，请换车进店');
   const current=street?driver:active;
   if(current?.people.some(id=>id&&id!==p.id)||Math.abs(current?.speed||0)>1.6||current?.valet||aiding(current))
     return veto(p,'请停稳并等乘客下车后进店');
   const baseColor=street?driver.sessionKit?.baseColor??driver.color:s.color;
   if(m.t==='motor.tune'){
     const stay=visits.get(p),site=stay&&sites[stay.site];
     if(!driver||!site||driver.id!==stay.id||m.id!==driver.id||m.site!==stay.site||
         !near(p,site,24)||!near(driver,site,24)||!driver.hp||driver.cab||
         stay.street!==street||stay.revision!==(driver.revision||0)||
         m.revision!==(driver.revision||0)||!street&&m.revision!==(saved.revision||0))
       return veto(p,'车辆或报价已变化，请重新进店');
     const mods=fitParts(book,m.mods);
     if(!mods||typeof m.repair!=='boolean')return veto(p,'当前车型不支持所选配件');
     const bill=partBill(book,driver.mods,mods),fee=m.repair?repairFee(s,driver.hp):0;
     if(!bill.count&&!fee)return veto(p,'车况与配置没有变化');
     const value=bill.price+fee;
     if(!Number.isSafeInteger(m.price)||value!==m.price)return veto(p,'价格有变，请重新进店确认');
     const changes={mods,color:finishes[mods.paint]??baseColor,revision:m.revision+1,hp:m.repair?100:driver.hp};
     // An owned car and its debit must be saved atomically. Street orders
     // only debit the wallet, even inside the synchronous pay callback.
     if(!street)garage(p)[s.style]=stats({...driver,...changes});
     if(!buy(p,value,m.repair?'改装店 · 施工与维修':'改装店 · 车辆施工')){
       if(!street)garage(p)[s.style]=saved;
       return
     }
     if(street){
       if(Object.keys(mods).length)driver.sessionKit={session:sessions.get(p),baseColor};
       else delete driver.sessionKit
     }
     visits.set(p,{...stay,revision:changes.revision});
     Object.assign(driver,changes);save(p);if(!street)garageUpdate(p);publish(driver);
     // The next order can be confirmed before the batched wallet push.
     send(p,{t:'motor.fitted',id:driver.id,style:s.style,site:site.id,price:value,cash:p.cash,street,...(street?{baseColor}:{}),...stats(driver),repair:repairFee(s,driver.hp)});
     return
   }
   const driveIn=m.site!==null;
   const site=driveIn?Number.isInteger(m.site)&&sites[m.site]:
     sites.filter(o=>o.kind==='shop').sort((a,b)=>dist(a,p)-dist(b,p)||a.id-b.id)[0];
   if(!site||site.kind!=='shop'||driveIn&&(!driver||driver.id!==m.id||!near(p,site,24)||!near(driver,site,24)))
     return veto(p,'请将车辆开到改装店，或在车库预约');
   if(street?!driver.hp:!saved.hp||active?.style===s.style&&!active.hp)return veto(p,'请先修复损坏的车辆');
   const park=site.front||site;
   if(!driveIn&&[...cars.values()].some(c=>c!==active&&near(c,park,4.7)))
     return veto(p,'最近的工位有车，请稍后再试');
   if(!driveIn&&active?.style!==s.style&&cars.size>=limit&&!active&&full())
     return veto(p,'当前送车繁忙，稍后再试');
   let c=current;
   if(!driveIn){
     if(teleport(p,park.x,park.y||0,park.z,park.a,true)===false)return veto(p,'暂时无法进入工位');
     if(c&&c.style!==s.style){remove(c);c=null}
     if(!c)c=add(s.style,p,{owner:p.id,...saved});
     Object.assign(c,pose(p),{speed:0,coast:null,roll:0,pitch:0,protectedUntil:clock()+30000});
     p.driveRoll=p.wheelRate=c.wheelRate=0;p.driveTravel=0;p.zView=null;
     if(driver){p.driveRoll=0;c.driveAt=p.stamp;rideShift.set(p,p.shift);publish(c)}else sit(p,c,0)
   }
   store(c,true);visits.set(p,{site:site.id,id:c.id,street,revision:c.revision||0});
   send(p,{t:'motor.workshop',id:c.id,site:site.id,style:c.style,...stats(c),
     ...(street?{street:true,baseColor,existing:!!saved,mods:c.mods||{},revision:c.revision||0}:{}),
     repair:repairFee(s,c.hp),parts:book,finishes})
 }
 function handle(p,m){
   if(p.hp<=0){
     if(m.t==='motor.wear'||m.t==='motor.exit'||m.t==='motor.cancel')return;
     return veto(p,'复活后再使用车辆服务')
   }
   if(m.t==='motor.driver'){
     if(rideOf(p)?.valet)return veto(p,'正在等代驾，请稍后再试');
     return jobs.handle(p,m)
   }
   if(jobs.driving(p)&&(m.t==='motor.plan'||m.t==='motor.book'))return veto(p,'请先结束网约车订单');
   const c=rideOf(p);
   if(m.t==='motor.clearance'){
     const v=c?.cab,t=clock();
     if(v?.paid&&v.for===p.id&&c.id===m.id&&Number.isInteger(m.sides)&&m.sides>=0&&m.sides<=3&&
        (!v.scanned||t-v.scanned>=90)){v.sides=m.sides;v.scanned=t}
     return
   }
   if(m.t==='motor.exit'){
     if(c?.id===m.id){
       if(!p.ride.seat){
         syncDriver(c,p,0);
         if(tipped(c.style,c.roll))c.pitch=incline(m.pitch);
         wear(p,m)
       }
       if(p.ride)release(p,c);
     }
     return;
   }
   if(m.t==='motor.wheel'){
     if(!c||p.activity&&!ctx.modules?.activity?.raceQueue?.(p)||p.ride.seat<1||c.id!==m.id||c.cab||c.owner&&c.owner!==p.id||
       c.speed>1.6||c.people[0]||!c.hp||c.people[p.ride.seat]!==p.id)
       return veto(p,'请等驾驶位空出、车辆停稳后再接手');
     c.people[p.ride.seat]=null;sit(p,c,0);notice(p,'已坐上驾驶位');return
   }
   if(m.t==='motor.wear'){wear(p,m);return}
   if(c?.valet)return veto(p,'代驾已接单，请等待师傅到达或下车取消');
   if(m.t==='motor.cancel'){
     const taxi=fareCar(p);
     plans.delete(p);
     if(taxi&&!taxi.cab.paid)remove(taxi);
     return;
   }
   const gathering=p.activity==='queue'&&ctx.modules?.activity?.raceQueue?.(p);
   if(aiding(c)&&['motor.workshop','motor.tune'].includes(m.t))return veto(p,'道路救援中，请等本次补能结束');
   if(p.activity&&!(gathering&&['motor.claim','motor.board'].includes(m.t)))return veto(p,'当前状态无法使用车辆服务');
   const t=clock();
   if(m.t==='motor.plan'||m.t==='motor.valetPlan'){
     if(t-(lastCmd.get(p)??-Infinity)<350)return veto(p,'正在计算路线，请稍后');
     lastCmd.set(p,t);
   }
   // One idempotency sequence per socket session for all orders that can spend money.
   if(['motor.buy','motor.deliver','motor.service','motor.rescue','motor.skip','motor.board','motor.hail','motor.book','motor.workshop','motor.tune','motor.valet'].includes(m.t)){
     if(!Number.isSafeInteger(m.seq)||m.seq<1||m.seq<=(orders.get(p)??0))
       return veto(p,'订单已处理，请勿重复提交');
     orders.set(p,m.seq);
   }
   if(orbs.stored(p,m.style)&&(['motor.buy','motor.deliver'].includes(m.t)||
      ['motor.workshop','motor.tune'].includes(m.t)&&(!c||c.owner!=null||m.site==null||c.id!==m.id)||
      m.site===null&&['motor.rates','motor.service'].includes(m.t)))return veto(p,'爱车在精灵球中，请先放出');
   switch(m.t){
     case 'motor.claim':return claim(p,m);
     case 'motor.valetPlan':case 'motor.valet':
       if(c&&p.ride.seat===0)syncDriver(c,p,.05);
       return valet.request(p,c,m);
     case 'motor.hail':return hail(p,m);
     case 'motor.board':return board(p,m);
     case 'motor.plan':return plan(p,m);
     case 'motor.book':return book(p,m);
     case 'motor.skip':return skip(p);
     case 'motor.buy':case 'motor.deliver':return delivery(p,m);
     case 'motor.rates':return rates(p,m);
     case 'motor.workshop':case 'motor.tune':return workshop(p,m);
     case 'motor.service':return service(p,m);
     case 'motor.rescue':return dispatch(p,m);
     default:return veto(p,'未知的车辆请求');
   }
 }
 // A full sign-in normally returns private cars to the garage. Reopen
 // only a nearby tipped car its owner actually left here, and never evict
 // or place it over a car already on that layer. A resume uses live cars.
 function restoreTip(p,q){
   if(orbs.stored(p,q.style))return;
   const g=garage(p)[q.style];
   if(!g?.hp||!Number.isInteger(q.style)||!tipped(q.style,q.roll)||!curb(p,q,12)||
      !p.hp||p.activity||p.ride||cars.size>=limit||ownerCar(p))return;
   const blocks=o=>Math.abs(o.y-q.y)<2.6&&dist(o,q)<4.6;
   if([...cars.values()].some(blocks))return;
   let taken=false;
   ctx.modules?.zone?.nearbyCars?.(q.x,q.z,4.6,row=>{
     if(blocks({x:row[1],y:row[2],z:row[3]}))taken=true
   });
   if(!taken)publish(add(q.style,q,{owner:p.id,...g,roll:q.roll,pitch:incline(q.pitch)}))
 }
 function join(p){
   sessions.set(p,{live:true});
   const old=p.data.motor?.garage||{},tip=p.data.motor?.tipped;
   p.data.motor={garage:{}};
   for(const s of catalog){
     const o=old[s.style];
     if(!o||!Number.isFinite(o.hp)||!Number.isFinite(o.fuel))continue;
     const kit=restoreParts(s,o);
     if(!s.price&&!kit.revision)continue;
     garage(p)[s.style]={hp:pct(o.hp),fuel:pct(o.fuel),...kit};
   }
   orbs.rejoin(p);
   if(tip){restoreTip(p,tip);save(p)}
   if(ctx.modules?.field?.isTakeout?.(p)&&grantScooter(p))save(p);
   resume(p);
 }
 function resume(p){
   const driver=jobs.resume(p);
   const nearby=[],held=[...orbs.held],street=watching(p);
   for(const c of cars.values()){
     if(visible(p,c,street))nearby.push(publicCar(c));
     if(p.meshCity&&typeof c.id==='string')held.push(c.id)
   }
   views.set(p,new Set(nearby.map(c=>c.id)));
   send(p,{t:'motor.start',catalog,sites,taxiKinds,skipFee,streetRide:1,garage:garage(p),seq:orders.get(p)||0,
     cars:nearby,...(p.meshCity||held.length?{held}:{}),orbOwned:orbs.owned(p),ride:p.ride,driver});
 }
 function leave(p){
   visits.delete(p);weekendDrop(p);jobs.leave(p);
   if(p.hp<=0)down(p);
   const c=rideOf(p);
   if(c&&p.ride.seat===0)syncDriver(c,p,0);
   if(c)release(p,c);
   // A transient disconnect uses resume() and retains the same session.
   // A true departure restores the borrowed vehicle for everyone else.
   const session=sessions.get(p);
   if(session){
     session.live=false;sessions.delete(p);
     for(const car of cars.values())if(car.sessionKit?.session===session){
       car.color=car.sessionKit.baseColor;
       delete car.sessionKit;delete car.mods;delete car.revision;
       publish(car)
     }
   }
   const owned=ownerCar(p),cab=fareCar(p);
   if(owned){
     if(owned.hp&&p.hp>0&&!p.activity&&near(p,owned,12)&&tipped(owned.style,owned.roll)){
       p.data.motor.tipped={style:owned.style,...pose(owned),roll:owned.roll,pitch:incline(owned.pitch)};
       save(p)
     }
     remove(owned)
   }
   if(cab)remove(cab);
   plans.delete(p);views.delete(p);
 }
 // Let the current driver finish a short coast without an authoritative
 // warp. Neither waiting, reconnecting, nor changing seats renews it.
 function rolling(c,d,now){
   return now<c.coast.until&&now-c.coast.moved<1600&&d<=c.coast.left;
 }
 function moveAllowed(p,m){
   if(p.hp<=0)return false;
   const c=rideOf(p);
   if(!c||p.ride.seat!==0)return true;
   if(stopped(c))return dist(c,m)<.05;
   if(c.coast)return rolling(c,dist(c,m),clock());
   return true;
 }
 function syncDriver(c,p,dt){
   c.roll=p.driveRoll||0;
   // Only the current driver can animate an unloaded axle. Drop a stale
   // sample without carrying this transient into the parked vehicle.
   c.wheelRate=p.wheelRate&&tipped(c.style,c.roll)&&!stopped(c)&&c.fuel&&
     !p.disconnected&&clock()-p.stamp<1800?p.wheelRate:0;
   if(c.pitch&&!tipped(c.style,c.roll))c.pitch=0;
   // The room has already bounded this path by elapsed travel credit.
   // Drain it exactly once, including a closed loop and a same-tick exit.
   const travel=p.meshCity&&Number.isFinite(p.driveTravel)?p.driveTravel:0;
   p.driveTravel=0;
   const elapsed=p.meshCity&&p.stamp>c.driveAt?(p.stamp-c.driveAt)/1000:dt;
   if(p.stamp!=null)c.driveAt=p.stamp;
   c.driveN=p.moveN||0;
   if(stopped(c)){c.speed=0;Object.assign(p,pose(c));return}
   const d=dist(c,p),path=Math.max(d,travel),now=clock();
   if(c.coast){
     if(!rolling(c,path,now)){
       c.coast=null;c.speed=0;Object.assign(p,pose(c));publish(c);return
     }
     c.coast.left-=path;
     if(path>.01)c.coast.moved=now;
   }
   // Estimate translation from the two authoritative samples, not from
   // their separation divided by one 50 ms server tick.
   if(dt>0)c.speed=Math.max(c.speed*Math.exp(-dt*5),Math.min(180,d/Math.max(.08,elapsed)));
   if(path>.001||p.y!==c.y||p.a!==c.a){
     const range=byStyle.get(c.style).range;
     Object.assign(c,pose(p));
     if(range&&path>.001){
       const before=c.fuel;
       c.fuel=Math.max(0,c.fuel-100*path/range);
       if(c.fuel<.005)c.fuel=0;
       if(before>15&&c.fuel<=15)notice(p,'能源低于 15% · 在手机里查找附近补给');
       if(before>0&&!c.fuel){
         // A long discontinuity is not evidence of remaining momentum.
         // Allow some slack for pose sampling and network delay.
         if(c.speed>.15&&d<150)c.coast={left:Math.min(210,10+2.85*c.speed),moved:now,until:now+9500};
         else c.speed=0;
         store(c,true);publish(c);
         notice(p,(byStyle.get(c.style).power==='ev'?'电量':'油量')+'耗尽 · 停稳后可呼叫道路救援');
       }else if(p.meshCity)store(c);
     }
     c.changed=now;
   }
 }
 // A socket can close between an accepted position and the next simulation
 // step. Drain its verified path before committing position and garage together.
 function checkpoint(p){
   if(!p.meshCity||!(p.driveTravel>0)||p.ride?.seat!==0)return;
   const c=rideOf(p);
   if(c&&c.people[0]===p.id&&rideShift.get(p)===p.shift)syncDriver(c,p,.05)
 }
 let directFrame=0;
 function tick(dt,now=clock()){
   const frame=now>=nextFrame,cleaning=now>=nextClean;
   if(cleaning){
     nextClean=now+2000;
     while(claims.length&&claims[0].time<now)claims.shift();
   }
   // Safety net for a knockout outside the usual combat path. Clean up
   // first, so neither the cab nor syncDriver can move a downed player.
   for(const p of players.values())if(p.hp<=0&&(p.ride||plans.has(p)||fareCar(p)))down(p);
   const states=new Map();
   for(const c of cars.values()){
     if(c.valet)valet.meet(c,now);
     const before=c.cab?.remaining;
     if(c.cab)cabStep(c,dt,now);
     const riding=c.cab?.paid&&before>c.cab.remaining&&now>=c.cab.start&&now-c.cab.start<maximumRideGrace;
     if(!cars.has(c.id))continue;
     let driver=players.get(c.people[0]);
     // A lost direct link alone never evicts the driver. Wait out the
     // room reconnect grace. Do not let a passenger take private cars.
     if(driver?.disconnected&&now-driver.disconnected>=1550&&!jobs.driving(driver)&&!c.owner&&!c.cab&&
        c.people.slice(1).some(id=>players.get(id)?.ws)){
       stand(driver,c);publish(c);driver=null;
       for(const id of c.people)if(players.get(id)?.ws)notice(players.get(id),'驾驶员已离线，可在车内接手')
     }
     if(driver){
       syncDriver(c,driver,dt);
       // Keep the quoted amount current as a low tank drains. No price
       // broadcasts during normal driving or once the bill is locked.
       if(!c.rescue&&c.fuel<=15&&c.speed<=1.6){
         const price=rescuePrice(c);
         if(price&&price!==c.lastQuote){c.lastQuote=price;publish(c)}
       }else if(c.fuel>15)c.lastQuote=0;
       if(cleaning)store(c);
     }
     if(c.rescue)rescueStep(c,driver,now);
     for(const id of c.people){
       const p=players.get(id);
       if(!p)continue;
       if(p.hp<=0||p.activity&&!ctx.modules?.activity?.raceQueue?.(p)){release(p,c);continue}
       if(p!==driver)Object.assign(p,pose(c));
       if(riding&&p.started&&!p.hidden&&!p.disconnected&&p.ws?.readyState===1&&now-p.lastSeen<12000){
         p.lastInput=now;p.warning='';
       }
     }
     if(typeof c.id==='string'&&!c.owner&&!c.sessionKit&&!c.cab&&empty(c)&&now-c.changed>560&&ctx.modules?.zone){
       const row=[c.id,c.x,c.y,c.z,c.a,c.style,c.color,pct(c.hp),pct(c.fuel),0,0,c.pitch||0,c.roll||0,0,0,0,0,0,0];
       remove(c);
       if(ctx.modules.zone.park(row)){
         // Once the same ID is genuinely parked again, it can be boarded
         // immediately. The live-car/zone checks still reject a double claim.
         const i=claims.findIndex(r=>r.id===c.id);
         if(i>=0)claims.splice(i,1)
       }
       continue
     }
     if(cleaning&&!c.owner&&!c.sessionKit&&!c.cab&&empty(c)&&now-c.changed>180000){remove(c);continue}
     if(frame&&(driver||c.cab?.paid)){
       const state=[c.id,round(c.x),round(c.y),round(c.z),round(c.a),round(c.speed),pct(c.fuel),pct(c.hp),c.cab?Math.round(c.cab.remaining):0,driver?.moveN||0];
       // Retain the compact ten-field v2 packet for ordinary traffic.
       // A significant bank needs the optional final value. Older clients
       // can still decode it via the existing JSON fallback.
       if(Math.abs(c.roll)>.09)state.push(round(c.roll));
       if(c.wheelRate)state.push(c.wheelRate);
       // Stationary drivers still increment moveN. A small heartbeat
       // keeps a parked occupant visible (client expiry is 1.8 seconds).
       if(!state[5]){
         if(now<c.restUntil&&state.length===c.rest?.length&&
           state.every((v,i)=>i===9||v===c.rest[i]))continue;
         c.rest=state;c.restUntil=now+700
       }else c.rest=null;
       states.set(c,state);
     }
   }
   jobs.tick(now);
   if(!frame)return;
   nextFrame=now+95;directFrame++;
   if(cars.size)for(const p of players.values()){
     if(p.disconnected)continue;
     const street=watching(p),list=[];
     for(const c of cars.values()){
       // Re-evaluate parked cars too. A newly interested peer must see the
       // full cab/seats/appearance record before the first compact frame.
       syncCar(p,c,street);
       const row=states.get(c);
       if(!row||!street&&p.ride?.id!==c.id||p.hidden||p.transit||
          p.ride?.id!==c.id&&!close(p,c))continue;
       const src=players.get(c.people[0]);
       if(!src||!row[5]||!row[6]||!row[7]||!(directFrame%4)||!(now-src.meshReported<310)||
          src.meshLinks?.get(p.slot)!==p||!((p.slot<30?src.meshMask:src.meshHigh)&(1<<(p.slot%30))))
         list.push(row)
     }
     if(list.length){
       const msg={t:'motor.frame',list};
       const packet=p.wire&&p.zVersion===2&&list.length>=4&&ctx.modules?.zone?.framePacket?.(msg,2);
       send(p,packet||msg,true)
     }
   }
 }
 // Between simulation steps, the driver's latest validated checkpoint
 // may be newer than the vehicle and its other occupants.
 function rideInside(p,contains){
   const car=rideOf(p);
   return !!car&&(contains(car)||contains(players.get(car.people[0])))
 }
 return {join,resume,leave,handle,tick,checkpoint,rideInside,weekendRide,weekendDrop,weekendDriving:p=>!!rideOf(p)?.weekend,moveAllowed,impact,cover,down,raceCar,garageCar,gridExit,clearCourse,
   orbTarget:orbs.orbTarget,orbRelease:orbs.orbRelease,
   takeout,finishTakeout,scooterOut,hasCab:p=>!!fareCar(p),driving:jobs.driving,driverMoved:jobs.moved,disconnect(p){weekendDrop(p);visits.delete(p);jobs.disconnect(p)}};
}
