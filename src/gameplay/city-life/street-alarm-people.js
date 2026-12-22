// The town owns each route, online lease, seat and appointment. Animate a
// separate appearance while streetDown hides the original mesh and prompt.
const StreetAlarmPeople=(()=>{
 const present=new Set();
 function reserved(n){
   return n.dead||n.captured||n.pooled||n.seated||n.hidden||n.outOfWorld||n.streetPeer||n.follow||n.partner||n===buddy||
      n.driver||n.passenger||n.guest||n.mate||n.streetTask||n.overtime>sim||n.rescuedDown>0||
      n.vendor||n.onTrike||n.courtPass||n.racket||n.volley||n.stool||n.swim||n.playAway||n.playLeaving||
      n.courtSit&&!n.gathering&&!n.playExtra||n.playBusy?.()
 }
 function can(n){
   if(!n||n.type!=='citizen'||n===player||n.streetDown||n.down>0||reserved(n)||
      !Number.isFinite(n.x)||!Number.isFinite(n.y)||!Number.isFinite(n.z))return false;
   const o=n.gathering;
   if(o&&(o.gone||o.entry||o.pack||o.tableInUse||o.stop?.o?.dead||o.kind==='angler'||o.kind==='recipient'||
       o.kind==='laneCart'||o.kind==='ear'||o.vendor&&n.jobStyle===3||o.stop?.o&&busy(o)))return false;
   return typeof SchoolGuard==='undefined'||!SchoolGuard.target(n)
 }
 function each(fn){
   function add(n){
     if(!can(n))return;
     const k=n.playScale||1;
     fn(n,{x:n.x,y:n.y,z:n.z,r:.32*k,h:(n.lie?.56:n.courtSit?1.43:1.76)*k})
   }
   for(const n of crowd)add(n);
   StreetActors.each(add)
 }
 function start(n,s){
   if(!can(n))return false;
   // Preserve the outfit but disconnect gestures, leg planting, props and
   // the owner's lead. The animal follows its own flight and cooldown.
   const b={...n,alarmed:true,alarm:null,streetDown:null,gathering:null,hound:null,skate:null,
     gait:null,rn:null,roadWalk:null,walkStun:0,playArms:null,playSlide:null,pose:'',lie:false,bringStool:false,
     courtSit:false,streetKickUntil:0,backAt:null,strike:0,angry:0,wave:0,look:0,
     panic:1,down:0,tilt:0,speed:0,step:n.step||0,vx:0,vy:0,vz:0};
   s.body=b;s.actor=n;n.streetDown=b;present.add(s);
   StreetActors.silence(n);
   if(n===neighbor)neighbor=null;
   if(n===sayWho)talkEnd=now;
   return tick(n,s,0)
 }
 function belongs(n,b){
   return n.streetDown===b&&n.walkId===b.walkId&&n.extraBorn===b.extraBorn&&!reserved(n)
 }
 function release(s){
   if(s.actor.streetDown===s.body)s.actor.streetDown=null;
   present.delete(s)
 }
 function tick(n,s,dt){
   const b=s.body;
   if(!belongs(n,b)){release(s);return false}
   const t=s.elapsed||0;
   b.x=s.x;b.y=s.y;b.z=s.z;b.a=s.a;
   b.tilt=max(s.fall||0,n.lie?clamp(1-t*1.74):0);
   b.courtSit=!!n.courtSit&&!s.fleeing&&b.tilt<.08&&t<.13;
   b.down=b.tilt>.02?b.tilt:0;
   b.speed=s.fleeing&&!b.down?s.speed:0;
   b.step+=dt*b.speed*2.82;
   return true
 }
 function head(s){
   const b=s.body||s,k=b.playScale||1,lean=b.tilt||0;
   const bend=-1.42*lean+.19*clamp((b.speed||0)/4),reach=.87*k*sin(bend);
   return {x:b.x+sin(b.a)*reach,z:b.z+cos(b.a)*reach,
     y:b.y+k*((b.courtSit?.588:.84)-.56*lean+.87*cos(bend)+.24)}
 }
 function finish(n,s,reset){
   if(!present.has(s))return;
   if(reset||!belongs(n,s.body)||n.gathering?.gone){release(s);return}
   s.body.hidden=true;
   s.returnAt=sim+12+abs(n.id||0)%5;s.checkAt=s.returnAt
 }
 function recover(p){
   for(const s of present){
     const n=s.actor,b=s.body;
     if(!belongs(n,b)){release(s);continue}
     if(!b.hidden)continue;
     if(n.gathering?.gone||spotDistance(n,p)>110**2){release(s);continue}
     if(sim<s.checkAt)continue;
     // A long siege must not respawn the same bystander in a monster's
     // path over and over. Stagger returns and favour off-camera arrivals.
     if(sim<s.returnAt+16&&spotDistance(n,p)<=55**2&&nearView(n.x,n.z,.16)){
       s.checkAt=sim+.32;continue
     }
     if(StreetAlarm.danger(n)){s.checkAt=sim+1.26;continue}
     release(s)
   }
 }
 function draw(){
   for(const {body:b} of present)if(!b.hidden&&spotDistance(b,camera.position)<83**2)personMesh(b)
 }
 function shadows(blob){
   for(const {body:b} of present)if(!b.hidden&&spotDistance(b,camera.position)<38**2){
     const k=b.playScale||1;
     blob(b.x,b.y,b.z,.87*k,(.71+.79*b.tilt)*k,-b.a)
   }
 }
 function near(x,y,z,r){
   for(const {body:b} of present)if(!b.hidden&&abs(b.y-y)<1.77&&(b.x-x)**2+(b.z-z)**2<(r+.34)**2)return true;
   return false
 }
 function reset(){for(const s of present)release(s)}
 return {can,each,start,tick,finish,head,draw,shadows,near,recover,reset}
})();
