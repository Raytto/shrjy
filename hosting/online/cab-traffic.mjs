// Keep the paid route immutable. The rider can only report which adjacent
// strips are paved and unobstructed. Speed, offset and arrival stay here.
const width=3.55;
const step=(a,b,d)=>a+Math.max(-d,Math.min(d,b-a));
// A quote does not reserve the kerb. Recheck both the room's cars and
// streamed traffic before charging for a jump. Include space to open
// either passenger door, but not the adjacent lane or an overpass.
export function cabStopBusy(c,q,cars,zone){
 const si=Math.sin(q.a),co=Math.cos(q.a);
 const side=c.style===37?1.86:2.24,front=c.style===37?1.7:c.style===25?3.18:2.99;
 function overlaps(x,y,z,a,style){
   const dx=x-q.x,dz=z-q.z;
   if(Math.abs(y-q.y)>=2.45||Math.abs(dx)>10||Math.abs(dz)>10)return false;
   const bike=style===15||style===16||style===20||style===21;
   const heavy=style>=8&&style<=14;
   const w=bike?.48:heavy?1.4:1.08,d=bike?1.2:heavy?4.8:2.9;
   const u=Math.abs(Math.cos(a-q.a)),v=Math.abs(Math.sin(a-q.a));
   return Math.abs(dx*co+dz*si)<side+w*u+d*v&&Math.abs(dz*co-dx*si)<front+w*v+d*u&&
     Math.abs(dx*Math.cos(a)+dz*Math.sin(a))<w+side*u+front*v&&
     Math.abs(dz*Math.cos(a)-dx*Math.sin(a))<d+side*v+front*u
 }
 for(const b of cars.values())if(b!==c&&b.hp>0&&overlaps(b.x,b.y,b.z,b.a,b.style))return true;
 let blocked=false;
 zone?.nearbyCars?.(q.x,q.z,10,row=>{
   if(!blocked&&row[0]!==c.id&&row[7]>0)blocked=overlaps(row[1],row[2],row[3],row[4],row[5])
 });
 return blocked
}
export function cabTraffic(c,v,dt,now,cars,zone){
 const q=v.path[v.step],si=Math.sin(q.a),co=Math.cos(q.a),side=v.offset||0;
 let normal=Infinity,margin=Infinity,lead=0,blocker=null,left=true,right=true,beside=false;
 const sense=(x,y,z,a,speed,car=null)=>{
   const dx=x-c.x,dz=z-c.z;
   if(Math.abs(y-c.y)>2.18||Math.abs(dx)>56||Math.abs(dz)>56)return;
   const d=dx*si-dz*co,off=dx*co+dz*si+side;
   if(d< -24||d>52)return;
   const angle=a-q.a,wide=2.17+1.2*Math.abs(Math.sin(angle));
   const forward=(speed||0)*Math.cos(angle);
   const approach=d<0?d+Math.max(0,forward-c.speed)*1.7:d+Math.min(0,forward-c.speed)*1.95;
   if(d<34&&d>-8||d>=34&&approach<18||d<=-8&&approach>-7){
     if(Math.abs(off+width)<wide)left=false;
     if(Math.abs(off-width)<wide)right=false
   }
   if(Math.abs(off)<wide){
     if(d>0&&d<normal){normal=d;lead=forward}
     if(d>=-8&&d<14)beside=true
   }
   if(d>0&&d<margin&&Math.abs(off-side)<wide){margin=d;blocker=car}
 };
 for(const b of cars.values())if(b!==c&&b.hp>0)sense(b.x,b.y,b.z,b.a,b.speed,b);
 zone?.nearbyCars?.(c.x,c.z,56,r=>{if(r[0]!==c.id&&r[7]>0)sense(r[1],r[2],r[3],r[4],r[9])});
 // Do not start overtaking through a hairpin or a short drop-off.
 let straight=q.d-v.into;
 for(let i=v.step+1;i<v.path.length-1&&straight<43;i++){
   const b=v.path[i];if(Math.cos(b.a-q.a)<.975)break;
   straight+=b.d
 }
 const sides=now-v.scanned<630?v.sides:0;
 let desired=v.lane||0;
 if(!desired&&normal>10&&normal<36&&lead>=-1&&lead<9&&straight>Math.max(22,normal+12)&&!side){
   if(left&&(sides&1))desired=-width;
   else if(right&&(sides&2))desired=width
 }
 if(desired){
   // If a passing vehicle closes the chosen gap, brake without
   // sweeping through it. Merge only after the rear axle is clear.
   if((!beside&&normal>23&&Math.abs(side)>2.95)||(!beside&&straight<11))desired=0;
   else if(desired<0?!left:!right){
     if(Math.abs(side)<.45)desired=0;
     else if(Math.abs(side)<width-.05)return {limit:0,room:0,offset:side}
   }
 }
 v.lane=desired;
 const offset=step(side,desired,dt*(Math.abs(desired-side)<.45?1.6:2.65));
 // When boxed in, keep enough space to steer into a later opening.
 // At the first opportunity the car must roll forward to change lanes.
 const room=Math.max(0,margin-(!desired&&!side&&lead<9?10.8:5.65));
 // Hard bound travel as well as braking. A delayed zone update cannot
 // put the nose through a newly stopped vehicle even on a long tick.
 const cross=desired&&Math.abs(side)<2.3?2.5*room/(2.3-Math.abs(side)):Infinity;
 const limit=Math.min(Math.sqrt(13*room),cross,desired||side?10.8:Infinity);
 return {limit,room,offset,blocker}
}
