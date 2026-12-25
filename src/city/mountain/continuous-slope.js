 // One continuous height field for intact slopes, the road, top faces of
 // cut columns, and contact tests. Keep metre intervals only below the skin.
 const rowWidth=mx+1,finer=new Uint8Array(span),pitch=3;
 // Early city placement queries occupancy before the terrain pass.
 const crest=new Float32Array(rowWidth*(NZ+1));
 const cellStart=k=>k-(NX-rowWidth)*floor(k/NX);
 const cornerIndex=[0,rowWidth,rowWidth+1,1];
 function fourHeights(k,h){
    const u=cellStart(k);
    h[0]=crest[u];h[1]=crest[u+rowWidth];h[2]=crest[u+rowWidth+1];h[3]=crest[u+1];
    return h
 }
 function cellHigh(k){
    const u=cellStart(k);
    return max(crest[u],crest[u+1],crest[u+rowWidth],crest[u+rowWidth+1])
 }
 function* joinSlopeSteps(y){
    // Share edge values even at the outermost corner of a pull-off.
    for(let j=0;j<=NZ;j++){
      if(j%24===0)yield;
      for(let i=0;i<=mx;i++){
         const u=i+j*rowWidth;
         if(i===mx){y[u]=0;continue}
         let sum=0,num=0,locked=0,level=0;
         for(let c=0;c<4;c++){
            const a=i-(c>1?1:0),b=j-(c===1||c===2?1:0);
            if(a<0||b<0||b>=NZ)continue;
            const k=a+b*NX,m=bedKind(k);
            sum+=bedTop(k);num++;
            const rank=m===LOT||m===CROWN?3:m===BAY?2:m===ROAD?1:0;
            if(rank>locked){locked=rank;level=ramp[k]?ramp[k].y[c]:bedTop(k)}
         }
         y[u]=locked?level:sum/num
      }
    }
    // Every third vertex defines a triangle in the regular field. Subdivide
    // that same plane for local edits. Snap shared sides on the detailed
    // approach tiles to it so there are no T-junction holes or distance pops.
    for(let j=0;j<NZ;j+=pitch){
      if(j%48===0)yield;
      for(let i=0;i<mx;i+=pitch){
         if(finer[chunkID(i,j)])continue;
         const a=i+rowWidth*j,b=a+pitch*rowWidth;
         const A=y[a],B=y[b],C=y[b+pitch],D=y[a+pitch];
         for(let v=0;v<=pitch;v++)for(let u=0;u<=pitch;u++){
            if(!(u%pitch||v%pitch))continue;
            y[a+v*rowWidth+u]=A+(u<v?(B-A)*v+(C-B)*u:(D-A)*u+(C-D)*v)/pitch
         }
      }
    }
    const h=[0,0,0,0];
    for(let j=0;j<NZ;j++){
      if(j%24===0)yield;
      for(let i=0;i<mx;i++){
         const k=i+j*NX;
         fourHeights(k,ramp[k]?.y||h);
         const a=ramp[k]?.y||h;
         const layers=floor(min(a[0],a[1],a[2],a[3])-floorY-.49)+1;
         stock+=layers-bedCap(k);
         writeBed(k,(a[0]+a[2])*.5,layers,bedKind(k));
         highest=max(highest,a[0],a[1],a[2],a[3])
      }
    }
 }
 // Intact low hills use a shared indexed lattice, up close as well as at a
 // distance. Roads, pull-offs, the landing pad and cut tiles use 2 m faces.
 function terrainVertex(g,i,j,material,d=71,s=0){
    const k=i+rowWidth*j;
    const a=(crest[i?k-1:k]-crest[i<mx?k+1:k])/(i&&i<mx?4:2);
    const b=(crest[j?k-rowWidth:k]-crest[j<NZ?k+rowWidth:k])/(j&&j<NZ?4:2);
    const q=1/sqrt(1+a*a+b*b);
    g.vertex(slopeX(i),crest[k],z0(j),a*q,q,b*q,material,0,d,s)
 }
 function intactTile(g,i,j){
    // Streaming also uses this lattice for the short southern row before
    // its detailed mesh arrives. End the last interval at the real border.
    const start=g.p.length/3,dx=min(sz,mx-i),dz=min(sz,NZ-j);
    const w=ceil(dx/pitch)+1,h=ceil(dz/pitch)+1;
    for(let v=0;v<h;v++)for(let u=0;u<w;u++){
       terrainVertex(g,i+min(dx,u*pitch),j+min(dz,v*pitch),0);
       if(!u||!v)continue;
       const c=start+u+v*w;
       g.ids.push(c-w-1,c-1,c,c-w-1,c,c-w)
    }
 }
