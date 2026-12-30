// Local, right-hand traffic. Vehicles travel by metres of lane arc length. Only
// the cars we create are managed here. Taking one hands it to normal physics.
const AutoFlow=(()=>{
 const {sin,cos,abs,hypot,sqrt,min,max,atan2,floor,ceil,PI}=Math;
 const sat=(v,a=0,b=1)=>max(a,min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
 const roads=new Map(),lanes=[],live=[],seats=[],birthCells=new Map(),blocks=[],openNodes=[];
 const ap=RoadReal,zone=(x,z)=>floor(x/80)*8192+floor(z/80);
 let clock=0,queueAt=0,serial=0,seed=817273,stat={},seen=0,limit=0,focus=null;
 const dice=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const active=(c)=>!c.streetMirror&&!!c.autoFlow&&c.bot&&!c.dead&&!c.rig&&!c.response&&c!==vehicle&&c.lastTaken==null&&!c.passenger&&!c.trackCar;
 const owns=c=>!!c&&!!active(c);
 const dist=(c,x,z)=>(x-c.x)**2+(z-c.z)**2;
 const normal=(x,z)=>{const d=hypot(x,z)||1;return [x/d,z/d]};
 function poly(p){
    let n=1,d=0;p[0][3]=0;
    for(let i=1;i<p.length;i++){
       const a=p[n-1],b=p[i],s=hypot(b[0]-a[0],b[1]-a[1]);
       if(s<.02)continue;
       d+=s;b[3]=d;p[n++]=b
    }
    p.length=n;return {p,len:d}
 }
 /* @include vehicles/traffic/lane-geometry.js */
 /* @include vehicles/traffic/intersections.js */
 /* @include vehicles/traffic/network.js */

 /* @include vehicles/traffic/route-selection.js */
 /* @include vehicles/traffic/population.js */

 /* @include vehicles/traffic/pedestrians.js */
 /* @include vehicles/traffic/lane-changes.js */
 /* @include vehicles/traffic/right-of-way.js */

 /* @include vehicles/traffic/vehicle-step.js */

 function reset(){
    runLine=lineCells=null;passed=0;build();clock=0;queueAt=.25;serial=seen=limit=0;seed=817273;
    stat={added:0,retired:0,boardings:0,departed:0,released:0,contact:0,stranded:0,signal:0,queue:0,foot:0,yield:0,meters:0,bump:0,taken:0};
    for(const c of live)if(cars.includes(c)&&owns(c))retire(c);
    live.length=0;
    for(let i=seats.length-1;i>=0;i--)if(!crowd.includes(seats[i]))seats.splice(i,1);
    stat.retired=0;
    blocks.length=0;blocks.push(...ap.nodes,...ap.localNodes,...openNodes);
    crossings.length=0;
    for(const n of blocks)crossings.push({n,co:cos(n.angle),si:sin(n.angle),slots:[],claim:null});
    for(const r of roads.values())r.controls=crossings.filter(j=>!j.n.open||j.n.open.includes(r));
    radius=budget.carRange+55;pinned=flashes=0;
    focus=vehicle||player;refresh(true)
 }
 function tick(t){
    clock+=t;focus=vehicle||player;
    for(let i=live.length-1;i>=0;i--){
       const c=live[i];
       if(c.bot&&typeof vortices!=='undefined'&&vortices.length)for(const v of vortices){
          if(dist(c,v.p.x,v.p.z)+(c.y-v.p.y)**2<121)c.bot=false
       }
       if(!owns(c)){
          if(c.lastTaken!=null||c===vehicle)stat.taken++;
          if(c.autoFlow){c.autoFlow=null;if(!c.response)c.bot=false}
          live.splice(i,1)
       }
    }
    reserve();borders();
    if(clock>=queueAt){queueAt=clock+.239;refresh(false)}
    clearTickets();
    for(let i=0;i<live.length;i++){
       const c=live[i];
       move(c,t);
       if(leaveAvenue(c))i--
    }
 }
 function report(){
    return {...stat,pinned,flashes,meters:Math.round(stat.meters),lanes:lanes.length,managed:live.length,seats:seats.length,seen,limit,
       rolling:live.filter(c=>c.sp>.47).length,buses:live.filter(c=>c.style===8).length}
 }

 function untrack(c){
   const i=live.indexOf(c);if(i>=0)live.splice(i,1);c.autoFlow=null
 }
 // Preserve the car, driver, current speed and online identity. Only the
 // owner of this stretch of the route changes. No vehicle is respawned.
 function leaveAvenue(c){
   const f=c.autoFlow;
   if(!f?.l.main||f.link||f.s<f.l.len-.001||Takeover.hold(c)||
      typeof CDRoads==='undefined'||!CDRoads.traffic?.takeAvenue?.(c,f.l,true))return false;
   untrack(c);return true
 }
 function enterAvenue(c,commit=false){
   const f=c.metroLane;
   if(!f||c.style!==48&&!c.driver?.seated||!c.grounded||c.autoFlow)return false;
   const l=get('avenue',f.s.si>0?1:-1,min(3,floor(f.side*4)));
   if(!l)return false;
   const p=at(l,0);
   if(CDRoads.traffic.avenueEdge(l,p)!==f.s)return false;
   for(let u=0;u<=12;u+=2){
      at(l,u,p);p.l=l;
      if(groundHazard(p,c))return false
   }
   if(!commit)return true;
   const a=l.p[0];
   if(hypot(c.x-a[0],c.z-a[1])>1.42||abs(c.y-a[2])>.42)return false;
   if(!Object.hasOwn(c,'autoFlow'))Object.defineProperty(c,'autoFlow',{value:null,writable:true,configurable:true});
   if(!restore(c,l.netIndex,0,-1,f.speed/(f.s.k<2?14.8:9.37)))return false;
   // Resolve the small miter difference progressively via the same lateral
   // drift used on ordinary lane arrivals. Do not snap to the centre line.
   c.autoFlow.driftX=c.x-a[0];c.autoFlow.driftZ=c.z-a[1];
   return true
 }
 // A hand-over retains lane arc position and any committed turn.
 function restore(c,index,s,link,pace){
   const l=lanes[index];if(!l||c.style!==48&&!c.driver||s<0||s>l.len+190)return false;
   const f={id:++serial,l,s,link:null,pace:sat(pace,.7,1.2),sense:0,lag:0,wait:0,dwell:0,shift:0,stopAt:Infinity,
      slow:0,kind:'',acc:0,age:0,close:[],driftX:0,driftZ:0,last:-15,hold:0};
   c.autoFlow=f;segue(c);if(link>=0)f.link=l.gates[link]||null;
   if(!f.link)decide(c);
   const q=future(f,0,P);
   if(dist(c,q.x,q.z)>49){c.autoFlow=null;return false}
   c.bot=true;live.push(c);return true
 }
 // Sample the announced lane and committed turn. Never roll a new
 // decision or register a traffic participant on an observer.
 function predict(r,d){
   const l=lanes[r[18]];
   if(!l||r[19]<0||r[19]>l.len+190)return;
   const f={l,s:r[19],link:l.gates[r[20]]||null};
   const b=future(f,0,{}),p=future(f,d,{});
   if(hypot(b.x-r[1],b.z-r[3])>8)return;
   return {x:p.x-b.x,y:p.y-b.y,z:p.z-b.z,a:atan2(p.dx,-p.dz)}
 }
 return {reset,tick,owns,bump,report,visible,draw,restore,untrack,predict,enterAvenue,clearGrid(c){if(!retire(c))return false;untrack(c);return true}}
})();
