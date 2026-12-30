 // Nearby city traffic uses the game's own cars and drivers. Only
 // undisturbed cars are recycled. A takeover, impact or passenger removes
 // a vehicle from this manager and leaves it to the normal simulator.
 const traffic=(()=>{
   const local=[],pool=[],colours=[0xf0eee3,0xe0e3e6,0x263645,0x4c6d82,0x763739,0xe6ebee,0x627579,0x286c65];
   let primed=false,delay=0,lastX=0,lastZ=0,serial=0,dice=cityRand(3477),vicinity=null,routeWait=0;
   const owns=c=>!c.streetMirror&&!!c.metroLane&&c!==vehicle&&c.bot&&!c.dead&&!c.passenger&&c.lastTaken==null&&
     !c.response&&!c.trackCar&&c.hull===c.hullMax&&!c.tagged;
   function release(c){
     c.metroLane=null;if(!c.response)c.bot=false
   }
   function retire(c){
     if(!owns(c)||c.style!==48&&!c.driver?.seated||c.driver===buddy)return false;
     const j=cars.indexOf(c);if(j<0)return false;
     if(nearCar===c)nearCar=null;
     if(Online.active)FleetNet.retire(c);
     if(c.driver)pool.push(c.driver);c.driver=null;release(c);
     cars.splice(j,1);return true
   }
   function reset(){
     rental=null;
     for(const c of local)retire(c);
     local.length=0;primed=false;delay=0;serial=0;lastX=lastZ=0;dice=cityRand(3477);
     vicinity=null;routeWait=0;
     for(let i=pool.length-1;i>=0;i--)if(!crowd.includes(pool[i]))pool.splice(i,1)
   }
   // A directed view avoids mutating the survey geometry. -(id + 1)
   // keeps the direction through a zone handoff, including segment zero.
   const through=s=>s&&s.k>=0&&s.k<=5&&!s.inside&&s.r.kind!=='pedestrian'&&
     // The launch ramp is a player stunt. Local traffic returns north
     // through the adjacent loop and remains available for handoff.
     s.half>=(s.r.oneway?2.51:2.9)&&s.r.lanes>0&&s.r.name!=='海风之门'&&!s.r.name.includes('公交')&&
     (typeof wangjiangRoutes==='undefined'||!wangjiangRoutes.replaces(s));
   const mirrors=new WeakMap();
   function reverse(s){
     if(!s||s.r.oneway)return null;
     if(s.original)return s.original;
     let v=mirrors.get(s);
     if(!v){
       // A spread copies own fields only. Keep the derived centre and
       // explicitly reverse the start height and grade with the endpoints.
       v={...s,len:s.len,half:s.half,off:s.off,x:s.x,z:s.z,original:s,netIndex:-1-s.netIndex,a:s.b,b:s.a,co:-s.co,si:-s.si,
         x1:-s.x2,z1:-s.z2,x2:-s.x1,z2:-s.z1,y:s.b[2],dy:-s.dy,next:null,prev:null};
       mirrors.set(s,v)
     }
     return v
   }
   function next(s,upstream=false){
     const direct=upstream?(s.original?reverse(s.original.next):s.prev):s.original?reverse(s.original.prev):s.next;
     if(through(direct)&&s.co*direct.co+s.si*direct.si>.62)return direct;
     const [x,z,y]=upstream?s.a:s.b,q=fine.get(cell(x,z));
     let best=null,top=.65;
     if(q)for(const raw of q.ways){
       if(raw===(s.original||s)||!through(raw))continue;
       const a=upstream?raw.b:raw.a,b=upstream?raw.a:raw.b;
       const v=abs(a[0]-x)+abs(a[1]-z)<=.24?raw:
         abs(b[0]-x)+abs(b[1]-z)<=.24?reverse(raw):null;
       if(!v||abs((upstream?v.b[2]:v.y)-y)>.35)continue;
       const cos=s.co*v.co+s.si*v.si;
       const score=cos+(s.r.name&&s.r.name===v.r.name?.15:0)-(v.r.link?.07:0);
       if(score>top&&cos>.55){top=score;best=v}
     }
     return best
   }
   const laneCount=s=>s.guidance?.lanes??s.sectionLanes??clamp(s.r.oneway?s.r.lanes:floor(s.r.lanes*.5),1,5);
   function offset(s,side){
     // This simulation follows the through branch. Never send it
     // straight through a painted turn-only lane on a signed approach.
     const n=laneCount(s),row=s.guidance?.straight;
     const index=row?row[min(row.length-1,floor(side*row.length))]:min(n-1,floor(side*n));
     if(!s.r.oneway)return clamp((index+.5)*s.half/n,1.4,s.half-1.35);
     // A newly spawned car or a zone handoff may start a few centimetres
     // before the raised deck narrows. Its first frame has no earlier
     // steering history, so keep the outer wheels inside the next rail.
     const b=s.next;
     const limit=b&&b.half<s.half&&b.y>.42&&through(b)&&s.co*b.co+s.si*b.si>.91?
       min(s.half-1.55,b.half-1.24):s.half-1.55;
     return clamp(((index+.5)/n-.5)*(2*s.half-.67),-limit,limit)
   }
   // Narrowing must begin before a lane disappears. On a wider road do
   // the reverse: first cross the seam, then steer towards the new lane.
   // All inputs are part of the zone snapshot, so handing a car to the
   // next driver simulation mid-turn needs no extra interpolation state.
   function laneAt(s,u,side){
     let v=offset(s,side),d=s.len-u,b=s;
     const prev=s.arrival||s.prev;
     if((s.guidance||prev?.guidance)&&prev&&u<23){
       const w=offset(prev,side)*(prev.taper?prev.taper[1]/prev.half:1)*(s.taper?s.half/s.taper[0]:1);
       const t=clamp(u/min(23,s.len*.24));
       if(abs(w)<=abs(v))v=mix(w,v,t*t*(3-2*t))
     }
     for(let j=0;j<8&&d<23&&abs(v)>.01;j++){
       b=next(b);if(!b)break;
       const w=offset(b,side);
       if(abs(w)<abs(v)){
         const span=clamp(abs(w-v)*5,7,23),t=clamp(1-d/span);
         v=mix(v,w,t*t*(3-2*t))
       }
       d+=b.len
     }
     return strip(s,u,v,s.y+s.dy*clamp(u/s.len))
   }
   function aimAt(s,u,side,d){
     u+=d;
     for(let j=0;j<8&&u>s.len;j++){
       const b=next(s);if(!b)break;
       u-=s.len;s=b
     }
     return laneAt(s,min(u,s.len),side)
   }
   // Only these four directed main-road segments meet the hand-built
   // Tianfu lanes at the district boundary. Verify their permanent network
   // addresses against the actual lane end, including its height. A future
   // survey which changes an endpoint must fail closed.
   function avenueEdge(l,p){
     if(!l?.main||!l.ax||l.i<0||l.i>3||l.road.id!=='avenue')return null;
     const south=l.dir===1,exit=!p||(south?p.z>coast-4:p.z<north+4);
     const s=segments[south?(exit?166308:87378):(exit?87363:165030)];
     if(!through(s)||s.r.link||!s.r.oneway||s.r.lanes!==4||s.si*l.dir<.97||s.y||s.dy)return null;
     const a=l.p[exit?l.p.length-1:0],b=laneAt(s,exit?0:s.len,(l.i+.5)/4);
     if(hypot(a[0]-b[0],a[1]-b[2])>1.04||abs(a[2]-b[1])>.15)return null;
     if(p&&(abs(p.x-a[0])>1.15||abs(p.z-a[1])>4.1))return null;
     return s
   }
   function takeAvenue(c,l,commit=false){
     const s=avenueEdge(l);
     if(!s||c.style!==48&&!c.driver?.seated||c.hull!==c.hullMax||c.tagged||!c.grounded||c.metroLane)return false;
     const side=(l.i+.5)/4;
     // The normal fixed-grid lookahead ends at the seam. Check the
     // receiving strip as well, including missing pavement and flooding.
     for(let u=0;u<=12;u+=2){
       const [x,y,z]=laneAt(s,u,side),deck=contactY(x,z,y);
       if(!Number.isFinite(deck)||abs(deck-y)>.42||currentAt(x,z).h>y+.87||
          obAt(x,deck+.065,z,c.def.w*.46,c.def.h*.94,.71))return false
     }
     if(!commit)return true;
     const a=l.p.at(-1);
     if(hypot(c.x-a[0],c.z-a[1])>.82||abs(c.y-a[2])>.42)return false;
     const speed=(s.k<2?14.8:9.37)*c.autoFlow.pace;
     if(!Object.hasOwn(c,'metroLane'))Object.defineProperty(c,'metroLane',{value:null,writable:true});
     if(!restore(c,s.netIndex,clamp(along(s,c.x,c.z),0,.8),side,speed))return false;
     // AutoFlow already advanced this car earlier in this simulation tick.
     c.metroLane.arrived=true;
     return true
   }
   function enlist(s,u,side,speed,x,y,z,a,pitch,color,style,sp){
     const unmanned=style===48;
     const seat=unmanned?null:pool.pop(),c=addCar(x,z,a,color,style,true,!unmanned&&!seat);
     Object.defineProperty(c,'metroLane',{value:{s,u,side,speed,serial:++serial,idle:0},writable:true});
     if(!unmanned){
       if(seat)c.driver=seat;
       Object.assign(c.driver,{x,y,z,a:c.a,seated:true,life:64,vital:64,rescuedDown:0,pooled:false})
     }else c.driver=null;
     c.sp=sp;c.y=y;c.pitch=c.roadAngle=pitch;
     // The surface trunk in Huayang also has controlled cross streets.
     if(!s.loopStep&&(s.k>=2||tianfuCross(s)))c.sp=min(c.sp,signalSpeed(c,c.metroLane,next));
     if(Online.active&&!FleetNet.spawn(c)){retire(c);return false}
     local.push(c);return true
   }
   function enterLoop(s,p){
     return enlist(s,p.u,.6,s.speed,p.x,p.y,p.z,p.a,p.pitch,s.color,s.style,p.cap)
   }
   function create(s,u){
     const lanes=laneCount(s),side=(floor(dice()*(lanes-(lanes>2?1:0)))+(lanes>2?1:0)+.5)/lanes;
     const [x,y,z]=s.guidance||s.arrival||s.prev?.guidance||s.next?.guidance?
       laneAt(s,u,side):strip(s,u,offset(s,side),s.y+s.dy*u/s.len);
     if(!TrafficLead.safe(x,z,y)||!CDTerrain.plain(x,z)||abs(contactY(x,z,y)-y)>.28||obAt(x,y+.05,z,1.05,1.84,.47)||
        obAt(x+s.co*4.2,y+.05,z+s.si*4.2,.98,1.71,.51))return false;
     if(cars.some(c=>!c.dead&&abs(c.y-y)<2.75&&(c.x-x)**2+(c.z-z)**2<17**2))return false;
     const roll=dice();
     const style=!Online.active&&roll<.08?48:roll<.26?1:dice()<.6?0:dice()<.5?3:2;
     const color=style===48?0xcba45a:style===1?0xf6b831:colours[floor(dice()*colours.length)];
     const speed=(s.k<2?14.8:9.37)*(.84+dice()*.24);
     return enlist(s,u,side,speed,x,y,z,atan2(s.co,-s.si),Math.atan(s.dy/s.len),color,style,speed*.78)
   }
   // Every candidate lies inside its segment's midpoint circle. A circle
   // wholly outside the spawn annulus cannot pass the distance test. Cull
   // it before allocating the reverse lane or walking a long straight line.
   function outsideSupply(s,p,inner,outer){
     const d=(s.x-p.x)**2+(s.z-p.z)**2,h=s.len*.5;
     return d>(outer+h)**2||inner>h&&d<(inner-h)**2
   }
   // Follow both streams into the same bend. Upstream is a search
   // direction only. Cars on divided roads keep their legal lane and
   // network id, also when the player is driving against that lane.
   function corridor(p,r,incoming){
     const near=fine.get(cell(p.x,p.z)),route=new Set();
     let lane=null,best=90;
     if(near)for(const road of near.ways){
       if(!through(road))continue;
       const reverseView=(road.co*p.dx+road.si*p.dz<0)!==incoming;
       const s=reverseView?reverse(road):road;
       if(!s||abs(s.co*p.dx+s.si*p.dz)<.46)continue;
       const u=clamp((p.x-s.a[0])*s.co+(p.z-s.a[1])*s.si,0,s.len);
       const d=hypot(s.a[0]+u*s.co-p.x,s.a[1]+u*s.si-p.z)+abs(p.y-s.y-s.dy*u/s.len)*3;
       if(d<best){best=d;lane=s}
     }
     // A slower vehicle is overtaken from behind. A same-direction car
     // born at the far front would just drive out of range.
     const upstream=incoming||p.speed<(lane?.k<2?11:7);
     for(let d=0;lane&&d<r+80&&!route.has(lane)&&route.size<80;lane=next(lane,upstream)){route.add(lane);d+=lane.len}
     return route
   }
   function supply(p,first,range,limit,fast=null){
     const sparse=!fast&&Online.active&&local.length<4;
     const r=fast?p.spawn+17:range+61,choices=[],incoming=[];
     const inner=first?42:sparse?82:range+5;
     const cruise=!fast&&!first&&TrafficLead.cruise;
     // At city speeds even cars behind the player can travel alongside for
     // minutes. Count those too before the last free slots are occupied.
     const plan=fast||cruise&&TrafficLead.demand(cruise,local,limit,null,r+30);
     const flow=fast?p:cruise;
     const ahead=flow&&corridor(flow,r,false),against=flow&&corridor(flow,r,true);
     for(let i=floor((p.x-r)/tileSpan)-1;i<=floor((p.x+r)/tileSpan)+1;i++)
     for(let j=floor((p.z-r)/tileSpan)-1;j<=floor((p.z+r)/tileSpan)+1;j++){
       const t=tiles.get(id(i,j));if(!t)continue;
       for(const road of t.lines){
         if(!through(road)||road.len<12||road.r.link&&road.len<32)continue;
         // The directed scan always samples its initial offset, even if
         // it finds no car. Keep those draws in the same order on a skip.
         if(outsideSupply(road,p,inner,r)){
           dice();if(!road.r.oneway)dice();
           continue
         }
         for(let dir=0;dir<(road.r.oneway?1:2);dir++){
         const s=dir?reverse(road):road;
         for(let u=5+dice()*min(39,s.len-9);u<s.len-3;u+=57.5){
           const x=s.a[0]+u*s.co-p.x,z=s.a[1]+u*s.si-p.z,dist=hypot(x,z);
           if(dist>r||dist<inner)continue;
           const align=flow?s.co*flow.dx+s.si*flow.dz:0;
           const route=flow&&(ahead.has(s)||against.has(s));
           if(fast&&!route&&(abs(align)<.43||TrafficLead.sector(flow,x+p.x,z+p.z)<0))continue;
           const level=abs(p.y-s.y-s.dy*u/s.len);
           const w=dice()+(.22*(3-s.k))+(level<2.8?.76:0);
           const rank=fast?(route?6:1.4*abs(align))+dist/r-abs(x*p.dz-z*p.dx)*.021:
             route?4:0;
           const facing=x*s.co+z*s.si;
           const focus=!fast&&abs(x*s.si-z*s.co)<s.half+9&&level<2.6;
           const list=flow&&align<0?incoming:choices;
           list.push({s,u,w:w+rank+(first||sparse?1.25*(1-dist/r):0)+(focus?1.45:0)+(!fast&&facing<0?.27:0)})
         }
         }
       }
     }
     if(plan)return TrafficLead.fill(plan,choices,incoming,limit-local.length,a=>create(a.s,a.u));
     choices.sort((a,b)=>b.w-a.w);
     let spawned=0;
     for(const a of choices){
       if(local.length>=limit||!first&&spawned>=3)break;
       if(create(a.s,a.u))spawned++
     }
   }
   function advance(c,dt){
     if(Takeover.hold(c))return;
     const f=c.metroLane;
     if(f.s.loopStep)return f.s.loopStep(c,dt);
     if(f.arrived){f.arrived=false;return}
     let s=f.s;
     c.brake=max(c.brake-dt,0);c.stop=max(0,c.stop-dt);c.door=max(0,c.door-dt*2);
     let target=c.stop>0?0:f.speed*(s.r.link?.61:1);
     if(target>0&&(s.k>=2||tianfuCross(s)))target=min(target,signalSpeed(c,f,next));
     function yieldTo(o,walking){
       if(o===c||o.dead||abs(c.y-o.y)>2.21)return;
       const x=o.x-c.x,z=o.z-c.z,d=s.co*x+s.si*z;
       if(d<=0||d>42||abs(x*s.si-z*s.co)>(walking?1.71:2.18))return;
       const speed=walking?0:max(0,o.sp*(s.co*sin(o.a)-s.si*cos(o.a)));
       const gap=d-(walking?4.8:7.4);
       target=min(target,gap<=0?0:sqrt(speed*speed+max(0,gap)*7.82))
     }
     for(const b of cars)yieldTo(b,false);
     if(!vehicle)yieldTo(player,true);
     const ahead=clamp(c.sp*.8,3,12);
     if(f.u+ahead<s.len&&obAt(c.x+ahead*s.co,c.y+ahead*s.dy/s.len+.04,c.z+ahead*s.si,1.04,1.68,.54))target=0;
     let join=false;
     if(s.len-f.u<29&&!next(s)){
       if((s.netIndex===87378||s.netIndex===165030)&&typeof AutoFlow!=='undefined')
         join=AutoFlow.enterAvenue?.(c);
       if(!join)target=min(target,sqrt(6*max(0,s.len-f.u-2.95)))
     }
     const before=c.sp;c.sp=max(0,c.sp+clamp(target-c.sp,-8.8*dt,2.12*dt));
     if(c.sp<before-.002||target<.25)c.brake=.27;
     f.idle=c.sp<.25?f.idle+dt:0;
     const travel=dt*c.sp;
     if(travel<.000001)return;
     let u=f.u+travel;
     for(let j=0;j<8&&u>s.len;j++){
       const b=next(s);
       if(!b){
         if(join&&AutoFlow.enterAvenue(c,true)){untrack(c);return}
         c.sp=0;c.brake=.27;return
       }
       u-=s.len;s=b
     }
     const [X,y,Z]=laneAt(s,u,f.side);
     const [tx,,tz]=aimAt(s,u,f.side,clamp(c.sp*.48,3.6,7.4));
     const turn=min(1.85*dt,travel*.21);
     let a=c.a+clamp(ang(c.a,atan2(tx-c.x,c.z-tz)),-turn,turn);
     if(abs(a)>PI)a+=a>0?-TAU:TAU;
     let x=c.x+sin(a)*travel,z=c.z-cos(a)*travel;
     const dx=X-x,dz=Z-z,d=hypot(dx,dz),gain=min(1-exp(-8*dt),travel*.25/max(.00001,d));
     x+=dx*gain;z+=dz*gain;
     if(abs(y-c.y)>.78||obAt(x,y+.04,z,.94,c.def.h,.57)){c.sp=0;c.brake=.27;return}
     f.s=s;f.u=u;c.trip+=travel;c.x=x;c.y=y;c.z=z;c.a=a;c.pitch=c.roadAngle=Math.atan(s.dy/s.len);
     c.tyrePhase+=travel/c.def.r;
     if(c.driver)Object.assign(c.driver,{x,y,z,a:c.a})
   }
   function tick(dt){
     const p=vehicle||player;
     if(!ready||!p)return;
     const range=budget.carRange+55,first=(lastX-p.x)**2+(lastZ-p.z)**2>max(175,range)**2;
     const allowed=CDTerrain.plain(p.x,p.z)&&(!race||race.cup&&race.course&&race.started)&&!director&&!p.rig&&p.y<68&&!p.swim;
     const pass=typeof Longquan!=='undefined'&&Longquan.traffic;
     const region=pass&&pass.near(p)&&!p.rig&&(!race||race.course?.mountain&&race.started)?pass:
       !race&&typeof wangjiangRoutes!=='undefined'&&wangjiangRoutes.near(p)?wangjiangRoutes:null;
     const here=region&&(!Online.active||ZoneNet.owns(p.x,p.z,true))?region:null;
     if(here&&((routeWait-=dt)<=0||first||here!==vicinity)){
       here.supply(p,first||here!==vicinity,enterLoop);routeWait=.31
     }
     vicinity=here;
     lastX=p.x;lastZ=p.z;
     if(!local.length&&!allowed)return;
     for(let i=local.length-1;i>=0;i--){
       const c=local[i],far=(c.x-p.x)**2+(c.z-p.z)**2>(range+84)**2;
       if(!owns(c)||c.style!==48&&!c.driver?.seated||vortices.some(v=>(v.p.x-c.x)**2+(v.p.z-c.z)**2<110)){
         release(c);local.splice(i,1);continue
       }
       if(c.metroLane.s.loopStep){
         if((c.x-p.x)**2+(c.z-p.z)**2>(c.metroLane.s.pass?485:315)**2&&!TrafficLead.nearOther(c)&&retire(c)){local.splice(i,1);continue}
         advance(c,dt);continue
       }
       if(!TrafficLead.keep(c)&&!TrafficLead.nearOther(c)&&(far||!allowed&&(race||first))&&retire(c)){local.splice(i,1);continue}
       advance(c,dt)
     }
     // Never consume the first wave before this client actually owns
     // the area. Distant replenishment lies outside some zone leases.
     if(!allowed||first||Online.active&&!ZoneNet.owns(p.x,p.z,true))primed=false;
     const start=!primed&&allowed&&(!Online.active||ZoneNet.owns(p.x,p.z,true));
     delay-=dt;
     if((allowed||TrafficLead.requests.length)&&(delay<=0||first||start)){
       const limit=clamp(7+budget.tier*2,7,isTouch?11:19);
       for(const fast of TrafficLead.requests){
         const upper=limit+min(13,ceil(fast.speed/9)+3);
         const plan=local.length<upper&&TrafficLead.demand(fast,local,3+ceil(fast.speed/26),fast.range*.5,fast.spawn+44);
         if(plan)supply(fast,false,fast.display+14,upper,plan)
       }
       if(allowed&&local.length<limit&&!TrafficLead.local)supply(p,start,range,limit);
       if(start)primed=true;
       delay=TrafficLead.local?.19:.36
     }
   }
   // A tour starts from a selected road level. The same unoccupied test
   // vehicle follows a second explicit request. Never take over an occupied
   // car, a stored vehicle, a race car or a vehicle that the user has changed.
   let rental=null;
   function tour(d,previous){
     if(!guard||guard.phase!=='ready'||!guard.rides[0]||guard.ready[0]>0||vehicle||race||
       gate||Takeover.active()||!d||!(d.roadStop||d.drivable)||!Number.isFinite(d.yaw))return false;
     const a=d.yaw,si=sin(a),co=cos(a),y=d.feet;
     let c=rental;
     if(!c||!cars.includes(c)||c.dead||c.captured||c.passenger||c.driver||c.trackCar||
        c.response||c.tagged||c.hull<c.hullMax||c!==previous&&abs(c.sp)>1)c=null;
     for(const dist of [0,7,-7,14,-14,21,-21]){
       const x=d.a+si*dist,z=d.b-co*dist,h=contactY(x,z,y);
       if(abs(h-y)>1.1||!onRoad(x,z,h)||overWater(x,z)&&h<.09&&!inTube(x,h,z))continue;
       if(cars.some(v=>v!==c&&!v.dead&&abs(v.y-h)<2.49&&(v.x-x)**2+(v.z-z)**2<6.7**2))continue;
       let safe=true;
       for(const t of [-1.77,0,1.77]){
         const X=x+si*t,Z=z-co*t,Y=contactY(X,Z,h);
         if(abs(Y-h)>.42||obAt(X,Y+.055,Z,1.14,2.16,.49)){safe=false;break}
       }
       if(!safe)continue;
       if(!c)c=addCar(x,z,a,0x3a87a3,4,false,false);
       rental=c;
       Object.assign(c,{x,z,y:h,a,sp:0,brake:0,locked:0,stop:0,vx:0,vy:0,vz:0,turn:0,slip:0,roll:0,pitch:0});
       Object.assign(player,{x,z,y:h,a});
       enterRoadVehicle(c,false,true,false);rideReady();
       if(vehicle!==c)return false;
       guard.touring=true;
       viewCamera(.016);syncUI();
       tip(window.parkLanguage.en?
         touchUI?'Free drive · Push the stick up':'Free drive · W accelerate · X view · F exit':
         touchUI?'自驾漫游 · 按油门起步 · 自动挑战暂停':'自驾漫游 · W 加速 · X 视角 · 按提示下车');
       return true
     }
     return false
   }
   function untrack(c){
     const i=local.indexOf(c);if(i>=0)local.splice(i,1);
     c.metroLane=null
   }
   function loop(index){
     if(typeof Longquan!=='undefined'&&Longquan.traffic?.slot(index))return Longquan.traffic;
     if(typeof wangjiangRoutes!=='undefined')return wangjiangRoutes.get(index)
   }
   function restore(c,index,u,side,speed){
     const s=loop(index)?.resume(index,u,c.x,c.y,c.z)||
       (index<0?reverse(segments[-1-index]):segments[index]);
     if(!s||c.style!==48&&!c.driver||u<0)return false;
     if(s.loopStep){
       if(c.style!==s.style)return false
     }else if(!through(s)||u>s.len+3||hypot(c.x-s.a[0]-u*s.co,c.z-s.a[1]-u*s.si)>s.half+5)return false;
     c.metroLane={s,u,side:clamp(side),speed:clamp(speed,2,28),serial:++serial,idle:0};
     c.bot=true;local.push(c);return true
   }
   function clearGrid(c){if(retire(c))untrack(c)}
   function predict(r,d){
     const lane=loop(r[18]);if(lane)return lane.predict(r,d);
     const i=r[18],s=i<0?reverse(segments[-1-i]):segments[i];
     if(!s||!through(s)||r[19]<0||r[19]>s.len+5||r[20]<0||r[20]>1)return;
     const point=h=>aimAt(s,r[19],r[20],h);
     const [x,y,z]=point(0);
     if(Math.hypot(x-r[1],z-r[3])>8)return;
     const [X,Y,Z]=point(d),[u,,v]=point(d+1);
     return {x:X-x,y:Y-y,z:Z-z,a:abs(u-X)+abs(v-Z)>.05?Math.atan2(u-X,Z-v):r[4]}
   }
   return {reset,tick,owns,tour,restore,untrack,predict,avenueEdge,takeAvenue,clearGrid,
     get active(){return local.length},get spare(){return pool.length}}
 })();
