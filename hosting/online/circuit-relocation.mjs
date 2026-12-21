// Apply once to a pre-expansion position on read. No account or vehicle writes.
// The old timing lines are independent of today's course definitions.
import prior from './circuit-prior.mjs';
import tracks from './race-tracks.mjs';

const mix=(a,b,t)=>a+(b-a)*t;
const angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
const pose=(p,x,y,z,turn=0)=>({...p,x,y,z,...(Number.isFinite(p.a)?{a:angle(p.a+turn)}:{})});
function apron(p,id){
 const [x,y,z]=tracks[id].zones[1];
 return pose(p,x,y+.046,z,Math.PI*.5)
}
// Project onto the actual deck, including its vertical grade. Bridges have
// public roads and water directly underneath them. Never relocate that layer.
function onLine(p,id,halfWidth){
 const old=prior[id],target=tracks[id],line=target.line;
 let best=null,gap=halfWidth;
 for(let i=1;i<old.length;i++){
   const a=old[i-1],b=old[i],dx=b[0]-a[0],dz=b[2]-a[2];
   const x=p.x-a[0],z=p.z-a[2];
   const t=Math.min(1,Math.max(0,(x*dx+z*dz)/(dx*dx+dz*dz)));
   const d=Math.hypot(x-t*dx,z-t*dz);
   if(d>gap)continue;
   const h=p.y-mix(a[1],b[1],t);
   best={u:mix(a[3],b[3],t),a:Math.atan2(dx,-dz),h,side:(dx*z-dz*x)/Math.hypot(dx,dz)};
   gap=d
 }
 // Test height only on the nearest planar segment. A point underneath
 // a climb must not be matched to a lower segment farther along it.
 if(!best||best.h<-.25||best.h>.48)return p;
 const s=best.u*(line.length-1),i=Math.min(line.length-2,Math.floor(s)),a=line[i],b=line[i+1],t=s-i;
 const facing=a[3]+angle(b[3]-a[3])*t,margin=target.w-1.6,d=Math.max(-margin,Math.min(margin,best.side));
 return pose(p,mix(a[0],b[0],t)+d*Math.cos(facing),mix(a[1],b[1],t)+Math.max(.046,best.h),
    mix(a[2],b[2],t)+d*Math.sin(facing),facing-best.a)
}

export function relocateCircuit(p){
 if(!p||![p.x,p.y,p.z].every(Number.isFinite))return p;
 const {x,y,z}=p;
 if(x>=-245&&x<=-130&&z>=270&&z<=414){
   // No change for swimmers, riverbank users or traffic on the old D4 street.
   if(z>=338.6&&z<=348.1&&x>=-229.5&&x<=-184.5&&Math.abs(y-.706)<.32)return apron(p,'kart');
   if(z>283&&z<=339&&Math.abs(x+204)<=5.2&&y>.18&&
      Math.abs(y-(.036+.67*Math.min(1,(z-270)/57.2)))<.21)return apron(p,'kart');
   if(z>=347.5&&y>.44)return onLine(p,'kart',5.2)
 }
 if(x>=-1177&&x<=-63&&z>=1620&&z<=2886){
   if(z>=1918.8&&z<=1959.8&&Math.abs(x+708)<=119&&Math.abs(y-15.979)<.42||
      z>=1988&&z<=2016.1&&Math.abs(x+708)<=107.5&&Math.abs(y-15.94)<.42)return apron(p,'gp');
   if(z<1924&&Math.abs(x+632)<=7.05&&y>.36){
     const t=(z-1620)/303;
     if(Math.abs(y-(.066+15.91*t*t*(3-2*t)))<.29)return apron(p,'gp')
   }
   if(z>=1958&&y>15.5)return onLine(p,'gp',14.7)
 }
 if(x>=4370&&x<=5133&&z>=-47&&z<=1770)return onLine(p,'up',8.35);
 return p
}
