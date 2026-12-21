// Span a triangular or concave outline with walkable strips. The visual skin is kept separate.
// The thin strip edges are recessed behind the curtain wall to avoid z fighting.
function cutSlab(b,l,outline,y,cell=6.46,slab=.21,paint=0xabb7bf,skin=48){
 const lo=min(...outline.map(q=>q[1])),hi=max(...outline.map(q=>q[1])),cnt=max(1,ceil((hi-lo)/cell)),d=(hi-lo)/cnt;
 for(let j=0;j<cnt;j++){
   const sample=z=>{
     const v=[];
     for(let i=0;i<outline.length;i++){
       const [x0,z0]=outline[i],[x1,z1]=outline[(i+1)%outline.length];
       if(z>=min(z0,z1)&&z<max(z0,z1)&&abs(z1-z0)>.0001)v.push(mix(x0,x1,(z-z0)/(z1-z0)))
     }
     return v.sort((x,y)=>x-y)
   };
   const z=lo+(j+.5)*d,a=sample(z-d*.5+.03),c=sample(z+d*.5-.03),M=sample(z);
   for(let k=0;k+1<M.length;k+=2){
     const L=max(a[k]??M[k],c[k]??M[k],M[k]),R=min(a[k+1]??M[k+1],c[k+1]??M[k+1],M[k+1]);
     if(R-L>.78)horizontalSlab(b,l,y,R-L-.36,d-.015,paint,skin,cell*1.55,slab,(R+L)*.5,z);
   }
 }
}
function solidOutline(b,l,outline,y,owner,paint,skin=48){
 const px=outline.reduce((v,p)=>v+p[0],0)/outline.length,pz=outline.reduce((v,p)=>v+p[1],0)/outline.length;
 for(let k=0;k<outline.length;k++){
    const A=outline[k],B=outline[(k+1)%outline.length];
    triPanel(b,owner,[A[0],y,A[1]],[B[0],y,B[1]],[px,y,pz],paint,skin)
 }
}
function longTint(b,o,A,D,w,color,lit){
 const dx=D[0]-A[0],dy=D[1]-A[1],dz=D[2]-A[2],L=hypot(dx,dy,dz);
 if(L<.123)return;
 const n=o.draw.length;
 longBeam(b,o,...A,...D,w,color,lit?7:4);
 if(lit&&o.draw.length>n)(b.skyLamps||(b.skyLamps=[])).push({o,r:o.draw[n],day:color,night:lit})
}
