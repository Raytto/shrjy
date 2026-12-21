// D3 side court. The two cans use the regular removable orange-pop
// item and the room's existing hit / owner / rest lifecycle.
{
 const {setup,host,hand,arm,talk}=ParkBits;
 const tins=[
   {id:'city/curb-side-930000000001',x:-89.61,z:84.8,fill:0},
   {id:'city/curb-side-930000000002',x:-89.44,z:85.74,fill:2}
 ];
 function screen(s,m,b,style,lod){
   return s===-1&&arm(s,m,b,style,lod,-.224,.256,.429,.148)
 }
 // The delivery scooter is presentation-only, never a parked car to
 // borrow or hit. Find a clear approach once, including the wheelbase.
 function kerb(q){
   let best=null;
   for(const dir of [-1,1])for(const offset of [2.47,2.18,2.81]){
     const x=q.x+offset;
     let span=0;
     for(let i=-2;i<=43;i++){
       const z=q.z+dir*i*.53,y=floorAt(x,q.y+.24,z,.22);
       if(!Number.isFinite(y)||abs(y-q.y)>.22||overWater(x,z)||obAt(x,y+.069,z,.417,1.77,.112))break;
       span=i*.53-1
     }
     if(span>2&&(!best||best.span<span))best={x,dir,span,open:true};
     if(span>17)break
   }
   if(!best){
     // Room for a pedestrian is not necessarily room for both wheels.
     // Do not invent a free path through a closed or damaged courtyard.
     const x=q.x+1.78;
     best={x,dir:-1,span:0,open:false};
     for(const dir of [-1,1])for(let i=1;i<=18;i++){
       const span=.38*i,z=q.z+dir*span,y=floorAt(x,q.y+.24,z,.22);
       if(!Number.isFinite(y)||abs(y-q.y)>.22||overWater(x,z)||obAt(x,y+.069,z,.33,1.77,.112))break;
       if(span>best.span){best.span=span;best.dir=dir}
     }
   }
   q.lane=best;
   q.surveyed=true
 }
 function pages(q){
   if(q.paged)return;
   q.paged=sim;q.beep=.88;q.lastChance=sim+14.2;
   if(blip(player,q.person)<10)sfx('chime',.23,q.person)
 }
 function leave(q,afterKick){
   const n=q.person;
   n.playLeaving=true;q.beep=0;q.lastChance=0;q.catching=0;
   q.finish=sim;q.leaveAt=sim+12.58;q.leave=12.58;
   q.lastPass=afterKick;
   if(afterKick)talk(q,['最后一脚哈，真要走了。','Last kick. I really have to go.'])
 }
 function mount(q,t){
   const n=q.person,k=clamp(t),lane=q.lane;
   n.x=mix(q.x+1.78,lane.x,k);n.z=q.z;
   n.a=-HPI+lane.dir*HPI*k;n.playPitch=.07+.23*(1-k);
   n.playArms=k>.25&&lane.open?steer:null;n.speed=0;
   q.riding=k===1&&lane.open;n.playAway=q.riding
 }
 function steer(s,m,b,style,lod){
   return arm(s,m,b,style,lod,.267*s,.21,.456,.07)
 }
 function grip(s,m,b,style,lod){
   return s===site('tin').lane.dir&&arm(s,m,b,style,lod,.481*s,.208,-.073,.092)
 }
 function drive(q,age,dt){
   const n=q.person,l=q.lane;
   const u=clamp(age/9.64);
   // Keep both wheels together when re-entering the neighbourhood.
   // The exit is an absolute-time pose, never a second autonomous car.
   const trip=min(21,l.span)*u*u;
   q.trip=trip;
   n.z=q.z+l.dir*trip;
   n.speed=u<1?2*min(21,l.span)*u/9.64:0;
   if(!l.open)n.step+=n.speed*dt*3.75
 }
 function scooter(q,d){
   const l=q.lane;
   if(!l.open)return;
   const bike=q.bike??=buildCar(l.x,q.z,l.dir<0?0:PI,0xf5ad28,16);
   bike.z=q.z+l.dir*q.trip;bike.sp=q.riding?q.person.speed:0;
   bike.motorPeople??=[null];bike.motorPeople[0]=q.riding?q.person:null;
   bike.foodBox=true;bike.light=q.riding?1:0;
   bike.brake=q.catching||q.riding&&!q.trip?1:0;
   bike.turn=q.catching?-.22:q.trip?.06:0;bike.tyrePhase=-q.trip/bike.def.r;
   if(d<23&&blip(bike,player)>.49)drawCycle(bike)
 }
 function sendBack(q,b,p){
   const n=q.person;
   if(q.catching)mount(q,0);
   if(n.streetDown||n.playAway||q.leaveAt||q.departed){b.rest=true;return}
   const dx=p.x-b.x,dz=p.z-b.z,d=hypot(dx,dz),power=min(10.8,(1.088+.36*b.fill)*(d+.154))/max(.03,d);
   b.vx=dx*power;b.vz=dz*power;b.vy=.059;
   b.yaw=atan2(dx,-dz);b.skipNPC=.74;b.age=0;b.rest=false;
   n.streetKickUntil=sim+.31;n.streetKickSide=q.count%2?-1:1;
   if(q.count===2)q.callAt=sim+1.16;
   if(q.count===3)leave(q,true)
 }
 setup('tin',-87.2,84.8,{
   range:28,reserve:3.24,r:1.55,hands:false,tins,
   init(q){
     const n=host(q,1.78,0,-HPI,60121,0xf4b433);
     Object.assign(n,{courier:true,jobStyle:2,variant:3,wait:12,playPitch:.486,playArms:screen,
       playCatch(b,p){
         if(b.ball||b.flat||b.fill>0||n.streetDown||n.playAway||n.playLeaving||q.leaveAt||q.person!==n)return false;
         q.count++;
         if(q.count===1)sendBack(q,b,p);
         else{
           b.vx=b.vy=b.vz=0;b.y=.064;b.skipNPC=.44;b.rest=false;
           // Stop the can at the shoe. The third pass catches him as he
           // starts to leave. He puts a foot down, looks back, then aims
           // for where the player actually stands at the moment of return.
           if(q.count===3){
             pages(q);q.catching=sim;q.callAt=0;n.playLeaving=true;
             n.streetKickUntil=0;
             mount(q,1)
           }
           b.passWait=q.catching?.86:.413;
           b.resumePass=()=>{if(q.person===n)sendBack(q,b,player);else b.rest=true}
         }
         return true
       }
     });
     Object.assign(q,{bench:null,count:0,side:0,beep:0,leave:0,leaveAt:0,departed:false,
       callAt:0,paged:0,catching:0,lastChance:0,finish:0,trip:0,riding:false,lastPass:false,
       bike:null,surveyed:false,lane:{dir:-1,x:q.x+2.47,span:21,open:true}})
   },
   near(){return null},
   enabled(q){
     if(!q.bench)q.bench=parkStops.find(o=>o.kind==='bench'&&abs(o.x+86.99)<.3&&abs(o.z-84.8)<.3);
     return liveStop(q.bench)
   },
   update(q,dt,p){
     const n=q.person;
     if(n.streetDown||q.departed)return;
     // The accepted order expires even when the player leaves the area.
     // A missed delivery cue shouldn't sound on returning much later.
     if(q.callAt&&sim>=q.callAt){
       if(sim-q.callAt<1.85)pages(q);
       else {q.paged=q.callAt;q.lastChance=q.callAt+14.2}
       q.callAt=0
     }
     if(q.catching&&sim-q.catching>1.1||q.lastChance&&sim>=q.lastChance){
       const start=q.catching?q.catching+1.1:q.lastChance;
       leave(q,false);q.finish=start;q.leaveAt=start+12.58
     }
     if(q.leaveAt&&sim>=q.leaveAt){
       n.playAway=q.departed=true;q.riding=false;q.bike=null;return
     }
     q.side=damp(q.side,q.count>=2?1:0,7,dt);
     if(q.beep)q.beep=max(0,q.paged+.88-sim);
     if(q.catching){
       mount(q,1-clamp((sim-q.catching-.38)/.42));
       n.playPitch=.34;
       return
     }
     if(q.leaveAt){
       q.leave=max(0,q.leaveAt-sim);
       const age=sim-q.finish;
       mount(q,(age-.64)/.76);
       if(age>1.69)drive(q,age-1.69,dt)
     }else if(q.paged){
       // Keep the receiving foot facing the bench while reaching for
       // the handlebar. The normal NPC interceptor still owns contact.
       const t=clamp((sim-q.paged-.75)/.63);
       if(q.lane.open)n.x=mix(q.x+1.78,q.lane.x-.361,t);
       n.playPitch=.486-.34*t;
       n.playArms=t<.42||!q.lane.open?screen:grip
     }
   },
   draw(q,d){
     const n=q.person;
     if(d>23||q.departed||n.streetDown)return;
     if(!q.surveyed)kerb(q);
     scooter(q,d);
     if(q.riding)return;
     const packed=q.paged?clamp((sim-q.paged-.32)/.67):0;
     const z=mix(mix(-.334,-1.16,q.side),-.694*q.lane.dir,packed);
     const y=.18+.35*sin(PI*q.side)+packed*.89+.308*sin(PI*packed);
     const x=mix(1.159,q.lane.x-q.x,packed);
     if(packed<1){
       box(q,x,y,z,.29,.339,.239,0xd7a564);
       box(q,x,y+.114,z,.297,.046,.247,0xffe18a);
       for(let i of [-1,1])rod(q,[x+i*.086,y+.16,z],[x+i*.082,y+.249,z],.018,0xa47342);
       rod(q,[x-.08,y+.25,z],[x+.08,y+.25,z],.018,0xa47342)
     }
     if(n.playArms===screen){
       const [X,Y,Z]=hand(q,n,-.224,.256,.429);
       box(q,X,Y+.064,Z,.123,.211,.029,0x202932,n.a,-.59);
       box(q,X+.017,Y+.079,Z,.091,.164,.018,q.beep?0xf9ac36:0x80d3e9,n.a,-.59)
     }
   }
 })
}
