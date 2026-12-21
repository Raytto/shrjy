// Decode the negotiated event shape at the boundary. Drop malformed
// compact rows in their entirety rather than replaying a partial building.
function expandBreak(m){
 if(!Array.isArray(m.b)||m.b.length!==14)return;
 const [k,s,v,x,z,life,left,pause,g,has,by,rid,f,runs]=m.b;
 if(typeof k!=='string'||![s,v,x,z,life,left,pause,g,has].every(Number.isFinite)||
    !Array.isArray(runs)||runs.length>320||!runs.length)return;
 const d=[];
 for(const u of runs){
   if(Number.isSafeInteger(u)&&d.length<320){d.push(u);continue}
   if(!Array.isArray(u)||u.length!==2||!u.every(Number.isSafeInteger))return;
   const [start,n]=u,step=Math.sign(n),len=Math.abs(n);
   if(len<4||len+d.length>320||!Number.isSafeInteger(start+n))return;
   for(let i=0;i<len;i++)d.push(start+i*step)
 }
 return {t:'rubble.break',shared:1,k,s,v,x,z,life,left,pause,g,has,by,rid:rid??undefined,f:f??undefined,d}
}
