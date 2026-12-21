// Public map + movement used by the street server and the isolated A match.
// Local metres are relative to the real A block. The campus road, subway
// and outdoor boss path stay outside these boundaries.
export function campusField(){
 const {abs,min,max,hypot,sin,cos,atan2}=Math;
 const site={x:-536,y:0,z:-997,a:Math.PI/2,id:'campus-a',title:'软件园 A 区 · 真人 CS',
   name:'软件园 A 区 · 真人 CS',hint:'西门报名点 · 八人场 · 报名 ¥100'};
 const cx=-451,cz=-1044,w=76,d=142,fee=100,seats=8,prizes=[1000,500,300];
 const blocks=[],starts=[],items=[];
 const solid=(type,x,z,width,depth,h)=>blocks.push({type,x,z,w:width*.5,d:depth*.5,h});
 // Three surveyed west courtyards open to the central walk. East blocks
 // face the courtyards across the tree line. Fences end at the outer roads.
 for(const [i,z] of [-99,0,99].entries()){
  const x=i?-61:-64;
  solid('west',x,z,16,65,19);
  for(const side of [-1,1])solid('wing',x+26,z+side*24.5,36,16,19);
  solid('east',38,z-6,56,46,26);
  solid('bed',-27,z+9,13,2.6,1);
  solid('booth',-8,z+20,4,5,2.65);
  solid('planter',4,z-19,3.6,8,2);
  solid('crate',-8,z-28,3,3,1.85);
  solid('crate',69,z,3.1,3.1,1.85);
 }
 for(const z of [-49.5,49.5]){
  solid('kiosk',-43,z-4,8,4,3.3);solid('crate',-15,z+5,4,4,2.1);
  solid('crate',19,z-7,4,4,1.8);solid('kiosk',48,z+4,7,5,3.3);
  solid('booth',-67,z+5,3,4,2.4);solid('planter',34,z-3,4,6,2);
 }
 solid('booth',-36,-135,4,3,2.5);
 solid('planter',29,-134,7,3,2);
 solid('booth',37,130,4,4,2.5);
 solid('crate',-20,135,4,4,2);
 // weapon, colour, magazine, reserve, fire interval, damage, useful range,
 // reload time, rays and spread. The supply bag never reads an arena kit.
 const guns=[
  {name:'拳套',en:'Gloves',ink:'#f8cb76',size:0,reserve:0,wait:.42,power:19,range:2.8,reload:0,n:1,spread:0},
  {name:'巡场冲锋枪',en:'SMG',ink:'#82e6c6',size:26,reserve:104,wait:.117,power:15,range:59,reload:1.35,n:1,spread:.012},
  {name:'哨兵步枪',en:'Carbine',ink:'#8ec6ff',size:18,reserve:72,wait:.183,power:23,range:88,reload:1.52,n:1,spread:.006},
  {name:'破门霰弹枪',en:'Shotgun',ink:'#e3b2fd',size:6,reserve:30,wait:.75,power:15,range:27,reload:1.85,n:6,spread:.092},
  {name:'长弓点射枪',en:'Marksman',ink:'#ffc88b',size:10,reserve:40,wait:.49,power:48,range:144,reload:1.72,n:1,spread:.002},
  {name:'护甲',en:'Vest',ink:'#98dbff'},
  {name:'急救包',en:'Medkit',ink:'#94edb4'},
  {name:'补给弹药',en:'Ammo',ink:'#ebc689'}
 ];
 const supply=(x,z,k)=>items.push({x,z,k,id:items.length});
 for(const [i,[x,z]] of [[-40,-99],[0,-117],[67,-49],[-39,-1],[-68,47],[3,65],[62,126],[-40,100]].entries()){
  const a=atan2(-x,z);
  starts.push({x,z,a});
  supply(x+sin(a)*1.72,z-cos(a)*1.72,1+i%2)
 }
 for(const z of [-99,0,99]){
  supply(-22,z-6,5);supply(-5,z-17,6);supply(4,z+8,7);
  supply(-47,z+5,3);supply(70,z+9,6)
 }
 for(const z of [-49,49]){
  supply(-58,z,7);supply(-36,z+5,4);supply(-18,z-5,5);
  supply(0,z,6);supply(18,z+4,3);supply(40,z,7);supply(57,z-7,5)
 }
 supply(-1,-135,4);supply(0,133,4);supply(53,133,6);
 const uid=(p)=>Number.isInteger(p?.idx)&&p.idx>=0&&p.idx<seats;
 const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const clamp=(v,l,h)=>min(h,max(l,v));
 function free(x,z,r=.46){
  return abs(x)<=w-r&&abs(z)<=d-r&&!blocks.some(b=>abs(x-b.x)<b.w+r&&abs(z-b.z)<b.d+r)
 }
 function move(p,u,v,dt,fast=false){
  const scale=(fast?9:6)*dt/max(1,hypot(u,v));
  const x=clamp(p.x+u*scale,-w+.5,w-.5);
  if(free(x,p.z))p.x=x;
  const z=clamp(p.z+v*scale,-d+.5,d-.5);
  if(free(p.x,z))p.z=z
 }
 // Slab intersection. Return the distance to the nearest wall. Use the
 // same barriers for the view, the shot trace and AI navigation.
 function barrier(p,u,v,reach,r=0,y=1.38){
  const ax=1/(abs(u)<1e-7?1e-7:u),az=1/(abs(v)<1e-7?1e-7:v);
  let nearest=reach;
  for(const b of blocks){
   if(b.h<y)continue;
   const x=(b.x-p.x)*ax,z=(b.z-p.z)*az,dx=(b.w+r)*abs(ax),dz=(b.d+r)*abs(az);
   const lo=max(x-dx,z-dz,0),hi=min(x+dx,z+dz);
   if(lo<nearest&&lo<hi)nearest=lo
  }
  return nearest
 }
 function clear(a,b,r=.57){
  const t=gap(a,b);
  return t<.01||barrier(a,(b.x-a.x)/t,(b.z-a.z)/t,t,r,.1)>=t-.004
 }
 function circle(elapsed,side){
  // Alternate the final crossroads. Keep all centres on an open path.
  const t=clamp(elapsed,0,151),rows=[[0,164,0],[9,164,0],[33,116,14],[61,77,28],
   [91,45,40],[116,24,48],[135,9,49],[151,0,49]];
  for(let i=1;i<rows.length;i++)if(t<=rows[i][0]){
   const [a,r,z]=rows[i-1],[b,next,goal]=rows[i],q=(t-a)/(b-a);
   return {x:0,z:(z+(goal-z)*q)*side,r:r+(next-r)*q,damage:t<61?4:t<116?8:t<145?14:28,remaining:151-t}
  }
 }
 function inside(p,extra=0){
  return p.y> -2.3&&p.y<31&&abs(p.x-cx)<=w+extra&&abs(p.z-cz)<=d+extra
 }
 function edge(p){
  const x=p.x-cx,z=p.z-cz,end=w-abs(x)<d-abs(z);
  // Keep clear of the west road median. The four outer strips at 4 m
  // are clear of the A-campus hedges for a vehicle-sized footprint.
  return end?{x:cx+(x<0?-1:1)*(w+4),z:p.z,y:.1,a:p.a}:
   {x:p.x,z:cz+(z<0?-1:1)*(d+4),y:.1,a:p.a}
 }
 return {site,cx,cz,w,d,fee,seats,prizes,blocks,starts,items,guns,uid,gap,clamp,free,move,barrier,clear,circle,inside,edge}
}
