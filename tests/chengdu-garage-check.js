// Use the real wheel, wall, slot and suspension paths. Drive through the
// building in both directions, without warps or resetting at the turns.
function checkGarage(){
 const b=D4Access.lots.find(o=>!o.placed);
 const {x:x0,z:z0}=b;
 if(!b.southGate)throw Error('Missing south driveway');
 const probes=[];
 for(const [gate,z,end,cover] of [[-47.5,-27.45,-24,-32.39],[-32.3,42.72,-7.5,-13.6]]){
   for(let sign of [-1,1])for(let j=0;j<=44;j++){
     const u=mix(gate,end,j/44),v=z+sign*1.45,grade=-4.125*j/44;
     const y=contactY(x0+u,z0+v,grade);
     if(abs(y-grade)>.12||j>0&&D4Access.open(x0+u,z0+v)!==(u<cover))probes.push({u,v,y,grade})
   }
 }
 const rows=[],bad=[],parked=cars.filter(c=>!c.dead&&c.homeGarage===b).map(c=>[c.x-x0,c.z-z0]);
 function through(start,speed){
  const pts=[],west=start==='west',H=-4.125;
  const at=(u,v,y=H)=>pts.push([x0+u,z0+v,y]);
  const arc=(x,z,r,t1,t2)=>{
   for(let j=1;j<=9;j++){
    const t=mix(t1,t2,j/9);
    at(x+r*cos(t),z+r*sin(t))
   }
  };
  if(west){
   at(-58,-26.67,0);at(-47.5,-26.67,0);at(-24,-26.67);
   at(-8.25,-26.67);arc(-8.25,-20.32,6.35,-HPI,0);
   at(-1.9,35.2);arc(-7.5,35.2,5.6,0,HPI);
   at(-32.3,40.8,0);at(-58,40.8,0)
  }else{
   at(-58,44.64,0);at(-32.3,44.64,0);at(-7.5,44.64);
   arc(-7.5,35.24,9.4,HPI,0);at(1.9,-20.6);
   arc(-6.5,-20.6,8.4,0,-HPI);at(-24,-29);
   at(-47.5,-29,0);at(-58,-29,0)
  }
  const route=[];
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz);
   route.push({a,b,y:a[2],dy:b[2]-a[2],co:dx/len,si:dz/len,len,r:{id:0,name:start}})
  }
  window.chassisHit=null;window.roadTrace=[];
  const row=driveLeg(route,speed,1.5);
  row.speed=speed;
  if(window.chassisHit)row.hit=window.chassisHit;
  if(window.roadTrace.length)row.trace=window.roadTrace;
  if(row.oops||row.wet||row.locked||row.len<row.goal-1||row.grade>.7)bad.push(row);
  rows.push(row)
 }
 for(const speed of [4.8,6.3])for(const side of ['west','south'])through(side,speed);
 return {summary:{total:rows.length,bad:bad.length,probes:probes.length,parked:parked.length,first:bad[0]?.oops},probes,failed:!!probes.length||!!bad.length||parked.length!==16,rows,parked}
}
