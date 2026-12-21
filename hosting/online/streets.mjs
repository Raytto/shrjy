// Saturating local queries only. This index shares the stable building ids used
// for demolition. It contains footprints, not meshes or particle physics.
import landmarks from './rubble-map.mjs';
const cell=64,index=new Map();
const bucket=(x,z)=>Math.floor(x/cell)*4096+Math.floor(z/cell);
for(let i=0;i<landmarks.length;i++){
 const [x,z,r]=landmarks[i];
 if(!Number.isFinite(r)||r<0||r>2000)continue;
 for(let u=Math.floor((x-r)/cell);u<=Math.floor((x+r)/cell);u++){
   for(let v=Math.floor((z-r)/cell);v<=Math.floor((z+r)/cell);v++){
     const k=u*4096+v;
     if(!index.has(k))index.set(k,[]);
     index.get(k).push(i);
   }
 }
}
export function streets(ctx){
 function blocked(x,z,y,margin=.7){
   const list=index.get(bucket(x,z));if(!list)return false;
   for(const i of list){
     const [cx,cz,,,,,w,d,cos,sin,h]=landmarks[i];
     const dx=x-cx,dz=z-cz;
     if(y>h+.5||Math.abs(dx*cos-dz*sin)>=w*.5+margin||Math.abs(dz*cos+dx*sin)>=d*.5+margin)continue;
     if(!ctx.modules.rubble?.down(i))return true;
   }
   return false;
 }
 function visible(a,b){
   const steps=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/2.4);
   for(let n=1;n<steps;n++){
     const k=n/steps;
     if(blocked(a.x+(b.x-a.x)*k,a.z+(b.z-a.z)*k,a.y+(b.y-a.y)*k,.06))return false;
   }
   return true;
 }
 function point(p){
   if(blocked(p.x,p.z,p.y,-.1)||p.y< -2)return;
   for(let i=0;i<18;i++){
     const yaw=p.a+(Math.random()-.5)*(i<7?2.45:6.28),d=12+Math.random()*24;
     const o={x:p.x+d*Math.sin(yaw),y:p.y,z:p.z-d*Math.cos(yaw)};
     if(!blocked(o.x,o.z,o.y,1.2)&&visible(o,p))return o;
   }
 }
 function move(n,target,step){
   const d=Math.hypot(n.x-target.x,n.z-target.z);
   const nextY=n.y+(target.y-n.y)*Math.min(1,step/Math.max(1,d));
   // Commit briefly to one side when encountering a corner so monsters do
   // not alternate left and right every frame. Keep tall roofs passable.
   const sign=n.side||(n.id%2?1:-1);
   const advance=Math.atan2(target.x-n.x,target.z-n.z);
   for(const k of [0,.62,1.18,1.62,-.65,-1.18,-1.62]){
     const a=advance+k*sign,x=n.x+Math.sin(a)*step,z=n.z+Math.cos(a)*step;
     if(blocked(x,z,nextY,n.kind==='ram'?1.05:.6))continue;
     n.x=x;n.z=z;n.a=a;n.y=nextY;
     n.side=k===0?0:Math.sign(k)*sign;return
   }
 }
 return {blocked,visible,point,move}
}
