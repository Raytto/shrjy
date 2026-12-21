// The local sprint and the room use the same metre-based waterline checks.
// No wallet, DOM, random stream or browser clock is read from this module.
export function regattaRules(){
 const {abs,cos,sin,hypot,max,min,floor,ceil}=Math;
 const entry=20,rental=100,prizes=[500,300,100],top=30;
 const fee=entry+rental;
 const ahead=(v,[x,,z,a])=>(v.x-x)*sin(a)-(v.z-z)*cos(a);
 // Intersect the travelled segment with the active crossbar. The clearance
 // is the projected beam of a 2.6 x 5.7 m hull plus the buoy post itself.
 function cross(v,m,g){
   const [x,y,z,a,,width]=g;
   const from=ahead(v,g),to=ahead(m,g),normal=to-from;
   if(!(from<=0&&to>0&&(m.speed>0||m.speed===0&&v.speed>0)&&normal>.36*hypot(m.x-v.x,m.z-v.z)))return false;
   const t=-from/normal,angle=m.a-a;
   if(!(cos(angle)>.42&&abs(v.y+(m.y-v.y)*t-y)<.56))return false;
   const lateral=(v.x+(m.x-v.x)*t-x)*cos(a)+(v.z+(m.z-v.z)*t-z)*sin(a);
   return abs(lateral)+1.3*abs(cos(angle))+2.85*abs(sin(angle))+.12<width
 }
 // The chart follows the navigable channel, including the opening between
 // bridge piers. A timed gate is NOT an invitation to cut across the bank.
 // Project only onto the active reach, allowing room to turn around a miss.
 function water(q,v,next){
   const points=q.line,n=points.length-1,scale=n/q.length;
   const start=next?q.stations[next-1][4]:0,end=q.stations[next]?.[4]??q.length;
   const lo=max(0,floor((start-45)*scale)),hi=min(n,ceil((end+64)*scale));
   let best=Infinity,limit=0;
   for(let i=lo;i<hi;i++){
     const p=points[i],b=points[i+1];
     const dx=b[0]-p[0],dz=b[2]-p[2],x=v.x-p[0],z=v.z-p[2];
     const t=min(1,max(0,(x*dx+z*dz)/(dx*dx+dz*dz||1)));
     const d=(x-dx*t)**2+(z-dz*t)**2;
     if(d>=best)continue;
     const side=x*dz-z*dx>0?4:5;
     const l=p[side]??q.corridor,h=b[side]??q.corridor;
     best=d;limit=abs(v.y-p[1]-(b[1]-p[1])*t)<.56?l+(h-l)*t:0
   }
   return best<limit*limit
 }
 function segment(q,v,m,next){
   const dx=m.x-v.x,dz=m.z-v.z,d=hypot(dx,dz);
   if(!(d<=9&&water(q,m,next)))return false;
   // Probe the interior as well as the destination so a short corner on
   // dry land cannot be hidden between two legitimate water samples.
   for(let j=1,n=ceil(d/1.6);j<n;j++){
     const t=j/n;
     if(!water(q,{x:v.x+t*dx,z:v.z+t*dz,y:v.y+t*(m.y-v.y)},next))return false
   }
   return true
 }
 // Replay missed samples if a server tick runs late. Finishing the spline
 // alone cannot promote a boat that missed a buoy.
 function opponent(q,pilot,ms){
   const state=pilot.chart??={at:0,v:pilot.sample(0),next:0};
   const until=min(ms,pilot.finish);
   while(state.at<until){
     state.at=min(state.at+140,until);
     const v=pilot.sample(state.at);
     if(state.next<q.stations.length&&cross(state.v,v,q.stations[state.next]))state.next++;
     state.v=v
   }
   return state
 }
 return {entry,rental,prizes,fee,top,ahead,cross,water,segment,opponent}
}
