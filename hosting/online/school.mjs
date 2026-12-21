// Site 69, Wenmiao campus. Keep the surveyed outline in step with
// places-schools-wenmiao.js (covered by school-online.test.mjs). The school
// extends above and below grade, and the west side has several recesses.
const cx=-1644,cz=-12325,c=Math.cos(.603),s=Math.sin(.603);
const border=[[-67.6,97.5],[111.8,98],[128.4,77.6],[107.1,-91.7],[95,-97.7],[-38,-105.6],
 [-38,-127.3],[-98.6,-131.8],[-153.6,-131.4],[-154.4,-70.4],[-107.8,-65.3],
 [-110.4,-41.8],[-69.8,-41.2],[-71.1,-30.6],[-53.3,-29],[-61,35],[-61,51]]
 .map(([u,v])=>[cx+c*u-s*v,cz+s*u+c*v]);
const sides=border.map(([x,z],i)=>{
 const [a,b]=border[(i+1)%border.length],dx=a-x,dz=b-z;
 return {x,z,dx,dz,len2:dx*dx+dz*dz}
});
const xmin=Math.min(...border.map(a=>a[0])),xmax=Math.max(...border.map(a=>a[0]));
const zmin=Math.min(...border.map(a=>a[1])),zmax=Math.max(...border.map(a=>a[1]));
const eps=1e-6;
export function onCampus(x,z,r=0){
 r+=eps;
 if(!(x>=xmin-r&&x<=xmax+r&&z>=zmin-r&&z<=zmax+r))return false;
 let inRing=false;
 for(const edge of sides){
   const {dx,dz}=edge,u=x-edge.x,v=z-edge.z;
   const t=Math.min(1,Math.max(0,(u*dx+v*dz)/edge.len2));
   if((u-t*dx)**2+(v-t*dz)**2<=r*r)return true;
   if((v<0)!==(v<dz)&&u<v*dx/dz)inRing=!inRing
 }
 return inRing
}
const here=p=>!!p&&onCampus(p.x,p.z);
// A ray can enter and leave a concave campus even when both endpoints
// are outside. Stop its trace at the first boundary, never at the far wall.
function intersect(a,b){
 if(!a||!b||Math.max(a.x,b.x)<xmin-eps||Math.min(a.x,b.x)>xmax+eps||
    Math.max(a.z,b.z)<zmin-eps||Math.min(a.z,b.z)>zmax+eps)return null;
 const ux=b.x-a.x,uz=b.z-a.z,uy=(b.y??0)-(a.y??0);
 let first=here(a)?0:Infinity;
 if(first)for(const {x,z,dx,dz} of sides){
   const det=ux*dz-uz*dx;
   if(Math.abs(det)<1e-12)continue;
   const u=x-a.x,v=z-a.z,t=(u*dz-v*dx)/det,f=(u*uz-v*ux)/det;
   if(t>=-eps&&t<=1+eps&&f>=-eps&&f<=1+eps&&t<first)first=Math.max(0,Math.min(1,t))
 }
 if(!Number.isFinite(first)){
   if(!here(b))return null;
   first=1
 }
 return {p:{x:a.x+first*ux,y:(a.y??0)+first*uy,z:a.z+first*uz},d:Math.hypot(ux,uy,uz)*first}
}
// Use the canonical street address. A caller may move the reported impact
// within a 12 m square, and the same square can straddle the school fence.
export function campusPiece(k,a,ids){
 if(/^a69\d\d$/.test(k)||k==='l-54.-384.1z'||k==='l-54.-391.4f')return true;
 if(!a)return false;
 if(k[0]!=='v'&&k[0]!=='e')return here(a);
 if(!ids||!onCampus(a.x,a.z,12))return false;
 for(const id of ids){
   if(k[0]==='e'){
     const col=id%36;
     if(onCampus(a.x-5+2*(col%6),a.z-5+2*Math.floor(col/6),Math.SQRT2))return true
   }else{
     // The north gate's two outer fixtures extend beyond the line.
     if(k==='v-140.-1043'&&id===140523637||k==='v-139.-1042'&&id===140518066)return true;
     if(onCampus(a.x-6+(Math.floor(id/128)%128+.5)/10,a.z-6+(id%128+.5)/10))return true
   }
 }
 return false
}
export default function school(ctx){
 const relevant=new WeakSet(),noticeAt=new WeakMap();
 let damagedUntil=-Infinity,lastOpen=true;
 function allowed(t=ctx.clock(),except,hour=ctx.dayHour(t)){
   // One street hour is 15 s. Before opening, repairs can still qualify.
   // From 11:30 onward, freeze the cutoff at today's opening instant.
   // Midnight and a fresh lobby both advance it, a reconnection does not.
   const cutoff=t-Math.round(Math.max(0,hour-11.5)*15000);
   const open=damagedUntil<=cutoff;
   if(open!==lastOpen){
     lastOpen=open;
     ctx.broadcast({t:'school.gate',open},except)
   }
   return open
 }
 function active(){
   const t=ctx.clock(),hour=ctx.dayHour(t);
   return hour>=11.5&&hour<14&&allowed(t,null,hour)
 }
 // Repair deadlines can only be extended, including when an unrelated
 // object in a shared square is hit or an existing repair is interrupted.
 // Keep the deadline after cleanup to cover a tick spanning the opening.
 function observe(j,a,ids,now){
   if(!relevant.has(j)){
     if(!campusPiece(j.k,a,ids))return;
     relevant.add(j)
   }
   damagedUntil=Math.max(damagedUntil,j.end);
   if(now!=null)allowed(now)
 }
 const occupant=p=>here(p)||!!(p?.ride&&ctx.modules.motor?.rideInside?.(p,here));
 function denied(p){
   if(!active()||!occupant(p))return false;
   const t=ctx.clock();
   if(!(noticeAt.get(p)>t)){noticeAt.set(p,t+850);ctx.notice(p,'神秘力量正在保护学生')}
   return true
 }
 return {allowed,observe,denied,
   inside:p=>active()&&occupant(p),
   hit:(a,b)=>active()?intersect(a,b):null,
   damage:(p,m,a)=>active()&&(occupant(p)||campusPiece(m.k,a,m.d))}
}
