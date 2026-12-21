// The node reports only segments that crossed timing gates, NOT a complete
// stream of physics. Replay those segments against the room's immutable track.
// Do not commit partial traces or accept a finish based on a peer's standings.
import {cross,station} from './activity-pace.mjs';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
export function verifyDrive(q,v,m,count,elapsed,limit,budget){
 if(!Number.isSafeInteger(m.ms)||m.ms<0||m.ms<(v.ms||0)||m.ms>elapsed+500||
    !Number.isSafeInteger(m.next)||m.next<v.next||m.next>count||
    !Array.isArray(m.gates)||m.gates.length>64)return;
 let previous=v,ms=v.ms||0,next=v.next,travel=0,prior=null;
 for(const row of m.gates){
   if(!Array.isArray(row)||row.length!==9||!row.every(Number.isFinite))return;
   const [i,t0,x0,y0,z0,t1,x1,y1,z1]=row;
   if(!Number.isInteger(i)||i<0)return;
   if(i<v.next)continue; // A previous reliable upload is awaiting its ACK.
   if(i!==next||i>=count||!Number.isSafeInteger(t0)||!Number.isSafeInteger(t1)||
      t1<t0||t1>m.ms||t0<0)return;
   const a={x:x0,y:y0,z:z0},b={x:x1,y:y1,z:z1};
   const again=prior&&row.slice(1).every((n,j)=>n===prior[j+1]);
   if(!again){
     if(t0<ms||distance(previous,a)>limit*(t0-ms)/1000+5||
        distance(a,b)>limit*(t1-t0)/1000+5)return;
     travel+=distance(previous,a)+distance(a,b);
     previous=b;ms=t1;prior=row
   }
   if(!cross(a,b,q.stations[i%q.stations.length],q)||
      station(q,i)-v.grid[4]>limit*Math.min(t1,elapsed)/1000+5)return;
   next++
 }
 const tail=distance(previous,m);
 if(next!==m.next||tail>limit*(m.ms-ms)/1000+5||travel+tail>budget)return;
 return {next,credit:budget-travel-tail,ms:m.ms}
}
// Compare against the actual order of accepted finish events and the room's
// prize schedule. The client clock is usable only near the room clock.
export function checkTicket(ticket,elapsed,ms,place,gain){
 if(Array.isArray(ticket)&&ticket.length===3&&ticket[0]===ms&&Math.abs(ms-elapsed)<=500&&
    ticket[1]===place&&ticket[2]===gain)return {time:ticket[0],place:ticket[1],gain:ticket[2],node:true};
 return {time:elapsed,place,gain,node:false}
}
