// A player may be rendered one interpolation buffer behind an earlier
// network hop. Keep less than half a second of recent *accepted* positions.
// This index is per match and never goes into account data.
const windowMs=390;
export function remember(p,t){
 const path=p.trail??=[],r=path.at(-1);
 if(r&&(r.shift!==p.shift||r.ride!==p.ride?.id||t-r.at>windowMs||r.at>t))path.length=0;
 else if(r&&t-r.at<45)return;
 path.push({x:p.x,y:p.y,z:p.z,at:t,shift:p.shift,ride:p.ride?.id});
 while(path.length>9||t-path[0].at>windowMs)path.shift()
}
export function gap(v,hit,riding=false){
 const dx=hit.x-v.x,dz=hit.z-v.z,dy=hit.y-v.y;
 return Math.hypot(dx,dz,Math.max(0,dy-(riding?2.35:1.95),-dy))
}
// No client time, death, prior floor, cab, or previous life can create a
// historical hit. Rewind only the specific actor claimed under the reticle.
export function contact(target,m,t,radius=target.ride?3.1:1.03){
 const ride=!!target.ride;
 if(gap(target,m,ride)<=radius)return target;
 const path=target.trail||[];
 let b=target;
 for(let i=path.length-1;i>=0;i--){
   const a=path[i];
   if(t-a.at>windowMs||t<a.at||target.shift!==a.shift||target.ride?.id!==a.ride)break;
   const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y;
   if(Math.abs(dy)>3.3&&!ride)break;
   const n=dx*dx+dz*dz+dy*dy;
   const u=n?Math.min(1,Math.max(0,((m.x-a.x)*dx+(m.z-a.z)*dz+(m.y-a.y)*dy)/n)):0;
   const pt={x:a.x+u*dx,y:a.y+u*dy,z:a.z+u*dz};
   if(gap(pt,m,ride)<=radius)return pt;
   b=a
 }
}
// The readyAt debt is always based on the server clock. A client interval
// can explain one bunched pair; it can never buy a higher sustained rate.
export function onTime(p,m,t,tolerance){
 const early=(p.readyAt||0)-t;
 if(early<=tolerance)return true;
 if(!Number.isSafeInteger(m.cast)||!Number.isSafeInteger(p.cast)||!p.cadence)return false;
 const elapsed=m.cast-p.cast;
 return early<=Math.min(240,p.cadence)&&elapsed>=p.cadence*.82&&elapsed<=p.cadence+400
}
export function spend(p,m,t,interval){
 p.cast=Number.isSafeInteger(m.cast)?m.cast:null;p.cadence=interval;
 p.readyAt=Math.max(t,p.readyAt||0)+interval
}
