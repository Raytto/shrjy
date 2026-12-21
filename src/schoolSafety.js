// No visibility or player-distance tests here. A damaged school cannot start
// its event halfway through the afternoon just because a player arrived late.
const SchoolSafety=(()=>{
 const epsilon=1e-7,shops=new Set(['l-54.-384.1z','l-54.-391.4f']);
 let campus,parcels,props,keys,contacts,addresses;
 let room=null,cancelled=false,dismiss,wasOpen=false,lastHour,lastDay,origin;
 let lastStep,lastCheck,revision,lastScan,pending;

 function site(){
   if(campus)return campus;
   if(typeof CDPlaces==='undefined')return;
   const s=CDPlaces.sites?.find(t=>t.avenue===69);
   if(!s?.school?.ink)return;
   campus=s;
   parcels=s.plots.flatMap(t=>t.lots);
   keys=new Set(parcels.map(b=>b.key));
   contacts=new WeakSet(s.hit);
   props=[];addresses=new Set();
   for(const mesh of [s.base,s.detail])for(const o of mesh?.cityProps||mesh?.props||[]){
     // The two railings at the rear gate project onto the approach. The
     // eleven trees planted along the public Wenweng pavement are outside.
     if(o.roadPiece==='tree'&&!inside(o.x,o.z))continue;
     props.push(o);addresses.add(o.k+'#'+o.uid)
   }
   return s
 }
 // Local east/south survey outline, including concave returns and the edges.
 function contains(s,u,v,r){
   const border=s.school.border,rr=(r+epsilon)**2;
   let odd=false;
   for(let i=0,j=border.length-1;i<border.length;j=i++){
     const a=border[j],b=border[i],x=u-a[0],z=v-a[1],dx=b[0]-a[0],dz=b[1]-a[1];
     if((a[1]>v)!==(b[1]>v)&&x<dx*z/dz)odd=!odd;
     const t=Math.max(0,Math.min(1,(x*dx+z*dz)/(dx*dx+dz*dz)));
     if((x-t*dx)**2+(z-t*dz)**2<=rr)return true
   }
   return odd
 }
 function overlap(x,z,r=0){
   const s=site();
   if(!s||!Number.isFinite(x+z+r)||r<0)return false;
   const a=x-s.x,b=z-s.z;
   if(Math.abs(a)>s.rx+r||Math.abs(b)>s.rz+r)return false;
   return contains(s,a*s.c+b*s.t,b*s.c-a*s.t,r)
 }
 function inside(x,z){return overlap(x,z,0)}
 // Return a boolean for damage tests or the first hit fraction for tracers.
 // A segment can pass through a concave corner with both ends off campus.
 function segment(x,z,X,Z,ratio=false){
   const s=site(),miss=ratio?null:false;
   if(!s||!Number.isFinite(x+z+X+Z)||Math.min(x,X)>s.x+s.rx+epsilon||Math.max(x,X)<s.x-s.rx-epsilon||
      Math.min(z,Z)>s.z+s.rz+epsilon||Math.max(z,Z)<s.z-s.rz-epsilon)return miss;
   const u=(x-s.x)*s.c+(z-s.z)*s.t,v=(z-s.z)*s.c-(x-s.x)*s.t;
   const dx=(X-x)*s.c+(Z-z)*s.t,dz=(Z-z)*s.c-(X-x)*s.t;
   if(contains(s,u,v,0))return ratio?0:true;
   const border=s.school.border;
   let first=Infinity;
   for(let i=0,j=border.length-1;i<border.length;j=i++){
     const a=border[j],b=border[i],ax=a[0]-u,az=a[1]-v,ex=b[0]-a[0],ez=b[1]-a[1];
     const det=dx*ez-dz*ex;
     if(Math.abs(det)<1e-12)continue;
     const t=(ax*ez-az*ex)/det,q=(ax*dz-az*dx)/det;
     if(t>=-epsilon&&t<=1+epsilon&&q>=-epsilon&&q<=1+epsilon){
       if(!ratio)return true;
       first=Math.min(first,Math.max(0,Math.min(1,t)))
     }
   }
   if(first!==Infinity)return first;
   if(contains(s,u+dx,v+dz,0))return ratio?1:true;
   return miss
 }
 function protectedTarget(o){
   if(!o||!site())return false;
   if(typeof o==='string')return keys.has(o)||shops.has(o)||addresses.has(o);
   if(contacts.has(o))return true; // CDPlaces collision boxes use local x,z.
   const b=o.parcel||o.accessory||o;
   return keys.has(b.key)||shops.has(b.key)||!!(b.k&&addresses.has(b.k+'#'+b.uid))||inside(b.x,b.z)
 }

 // A localised cut may only have a score or a scar. Conversely cutRev is
 // monotonic, so using it as damage would reject a fully repaired wing.
 function damagedJob(j){
   const kind=j.k[0];
   if(kind==='l'||kind==='a'){
     const v=j.lot;
     return !!(v&&(v.score||v.down||v.hits?.length||v.scars?.size)&&
       (keys.has(j.k)||shops.has(j.k)||inside(j.x,j.z)))
   }
   if(kind!=='e'&&kind!=='v')return false;
   const x=j.ix*12,z=j.iz*12;
   if(Math.abs(x+6-campus.x)>campus.rx+9||Math.abs(z+6-campus.z)>campus.rz+9)return false;
   // Several cells share a job. Never infer school damage from the first
   // street impact or from the centre of a 12 m tile straddling the wall.
   pending=true;
   if(kind==='e'){
     for(const c of j.cuts||[])if(overlap(c.x,c.z,Math.SQRT2))return true;
     for(const id of j.seen){
       const col=id%36;
       if(overlap(x+col%6*2+1,z+Math.floor(col/6)*2+1,Math.SQRT2))return true
     }
   }else for(const uid of j.seen){
     if(addresses.has(j.k+'#'+uid))return true;
     const o=typeof CityProps!=='undefined'&&CityProps.find(j.k,uid);
     if(o?inside(o.x,o.z):inside(x+(Math.floor(uid/128)%128+.5)/10,z+(uid%128+.5)/10))return true
   }
   return false
 }
 function damaged(step,rev){
   for(const b of parcels)if(b.down||b.collapse||b.ruptures?.length)return true;
   for(const o of props)if(o.dead)return true;
   if(typeof RubbleNet==='undefined'||!RubbleNet.schoolDamage)return false;
   if(!wasOpen||rev==null||revision!==rev||pending&&(step==null||step-lastScan>=.5)){
     revision=rev;lastScan=step;pending=false;
     if(RubbleNet.schoolDamage(damagedJob)){revision=undefined;return true}
   }
   return false
 }
 function stop(){
   wasOpen=false;
   if(dismiss){const clear=dismiss;dismiss=null;clear()}
   return false
 }
 function reset(){
   room=null;cancelled=false;lastHour=lastDay=origin=lastStep=lastCheck=revision=lastScan=undefined;
   pending=false;stop()
 }
 function online(allowed){
   if(allowed==null){reset();return}
   if(room!==allowed){room=allowed;lastStep=undefined;cancelled=false;stop()}
 }
 function check(force){
   if(typeof inGameTime!=='function'||!site())return false;
   const h=inGameTime(),step=typeof sim==='number'?sim:undefined;
   if(room===null){
     // A lighting preset is not a new calendar day. Natural midnight is
     // tracked here. The phone explicitly advances past midnight below.
     if(typeof localDayTicks==='function'&&step!=null){
       const day=Math.floor(localDayTicks()/dayTicks);
       if(origin===skyTime.offset&&day>lastDay)cancelled=false;
       origin=skyTime.offset;lastDay=day
     }else if(lastHour-h>12||h===0&&lastHour>0)cancelled=false;
     lastHour=h
   }
   if(!(h>=11.5&&h<14)||room===false||cancelled)return stop();
   const rev=typeof RubbleNet!=='undefined'?RubbleNet.schoolRevision:undefined;
   // Online.hour reads a moving wall clock. Reuse the current simulation
   // step only after checking both edges of the time window on every call.
   if(!force&&wasOpen&&step!=null&&step===lastStep&&(room===true||h===lastCheck)&&rev===revision)return true;
   lastStep=step;lastCheck=h;
   if(damaged(step,rev)){
     // An online snapshot may arrive ahead of the final repair packet.
     // The room decides which day is skipped. Never latch stale peer state.
     if(room===null)cancelled=true;
     return stop()
   }
   return wasOpen=true
 }
 function advanceDay(){
   if(room!==null)return;
   cancelled=false;lastHour=lastDay=origin=lastStep=lastCheck=revision=lastScan=undefined;
   pending=false;stop()
 }
 return {inside,overlap,segment,protectedTarget,reset,online,advanceDay,
   active:()=>check(false),tick:()=>check(true),onClose:fn=>{dismiss=fn}}
})();
