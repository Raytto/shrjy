// SWUN water uses the same scan-line parity contract as the Jiang'an cuts.
// Profiles are expressed in the shared SWUN local frame and transformed once.
const swunWater=(()=>{
 const swunFrame=[-10075,-2565,-.218*180/Math.PI];
 function pool(name,[x,z,angle],profiles){
  const c=Math.cos(angle*Math.PI/180),s=Math.sin(angle*Math.PI/180);
  const v=[],rings=[],wet=[],dry=[],edges=[],rows=new Set(),nodes=new Map();
  function node(X,Z){
   const k=X+','+Z;
   if(nodes.has(k))return nodes.get(k);
   v.push(X,Z);const i=v.length/2-1;nodes.set(k,i);return i
  }
  let left=Infinity,right=-Infinity;
  for(const vertices of profiles){
   const ring=vertices.map(([u,t])=>{
    const X=Math.round((x+c*u-s*t)*100)/100,Z=Math.round((z+s*u+c*t)*100)/100;
    left=Math.min(left,X);right=Math.max(right,X);rows.add(Z);return node(X,Z)
   });
   let i=ring.at(-1);
   for(const j of ring){
    if(v[2*i+1]!==v[2*j+1])edges.push([v[2*i],v[2*i+1],v[2*j],v[2*j+1]]);
    i=j
   }
   rings.push(ring)
  }
  const levels=[...rows].sort((a,b)=>a-b);
  const cross=([a,b,A,B],t)=>t===b?a:t===B?A:a+(A-a)*(t-b)/(B-b);
  for(let i=1;i<levels.length;i++){
   const lo=levels[i-1],hi=levels[i],mid=(lo+hi)/2;
   const line=edges.filter(([,a,,b])=>(a<mid)!==(b<mid)).sort((a,b)=>cross(a,mid)-cross(b,mid));
   let l=node(left,lo),L=node(left,hi);
   for(let j=0;j<=line.length;j++){
    const edge=line[j],r=node(edge?cross(edge,lo):right,lo),R=node(edge?cross(edge,hi):right,hi);
    const out=j%2?wet:dry;
    if(L!==R)out.push(l,L,R);
    if(l!==r)out.push(R,r,l);
    l=r;L=R
   }
  }
  return [name,[left,levels[0],right,levels.at(-1)],v,rings,wet,dry]
 }
 const poolProfile=[[-327.5,203.5],[-277.5,203.5],[-277.5,228.5],[-327.5,228.5]];
 const lakeProfile=[];
 for(let i=0;i<24;i++){
  const a=i*Math.PI*2/24,c=Math.cos(2*a);
  lakeProfile.push([-55.5+(34+9*c)*Math.cos(a),138.7+(46+5*c)*Math.sin(a)])
 }
 const island=[];
 for(let i=0;i<24;i++){
  const a=i*Math.PI*2/24;island.push([-55.5+9.2*Math.cos(a),138.7+9.2*Math.sin(a)])
 }
 return [
  pool('西南民大露天泳池',swunFrame,[poolProfile]),
  pool('梦云湖',swunFrame,[lakeProfile,island])
 ]
})();
