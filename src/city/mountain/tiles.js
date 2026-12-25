 // Surface extraction. Flat tops are merged in both X and Z. On a cut column the
 // remaining solid spans intersect only the neighbour's gaps, including tunnel roofs.
 class TileData{
  constructor(){this.p=[];this.n=[];this.a=[];this.ids=[]}
  vertex(x,y,z,nx,ny,nz,t,depth=0,w=0,s=0){
   this.p.push(x,y,z);this.n.push(round(127*nx),round(127*ny),round(127*nz));this.a.push(t,depth,w,s)
  }
  finish4(rev=false){
   const s=this.p.length/3-4;
   if(!rev)this.ids.push(s,s+1,s+2,s,s+2,s+3);
   else this.ids.push(s,s+2,s+1,s,s+3,s+2)
  }
  flat(x,z,w,d,y,t,h=y,rev=false){
    const s=rev?-1:1,r=max(0,h-y);
    this.vertex(x,y,z,0,s,0,t,r);this.vertex(x,y,z+d,0,s,0,t,r);
    this.vertex(x+w,y,z+d,0,s,0,t,r);this.vertex(x+w,y,z,0,s,0,t,r);this.finish4(rev)
  }
  slant(x,z,w,d,y,t,s=null,r=null){
    const a=(y[0]+y[1]-y[2]-y[3])/(2*w),b=(y[0]+y[3]-y[1]-y[2])/(2*d),mag=1/sqrt(1+a*a+b*b);
    for(let k=0;k<4;k++)this.vertex(k>1?x+w:x,y[k],k===1||k===2?z+d:z,a*mag,mag,b*mag,t,0,r?r[k]:71,s?s[k]:0);
    this.finish4()
  }
  wall(x,z,q,size,lo,lo2,hi,hi2,ht,ht2){
    let a=hi-lo,b=hi2-lo2;
    if(a<=.00002&&b<=.00002)return;
    let X=x+(q<2?0:size),Z=z+(q<2?size:0),d=0;
    if(a<0||b<0){
     d=a/(a-b);
     const sx=mix(x,X,d),sz=mix(z,Z,d),sy=mix(lo,lo2,d);
     if(a<0){x=sx;z=sz;lo=hi=sy;ht=mix(ht,ht2,d)}
     else{X=sx;Z=sz;lo2=hi2=sy;ht2=mix(ht,ht2,d)}
    }
    const nx=q<2?q===0?-1:1:0,nz=q>=2?q===2?-1:1:0;
    this.vertex(x,lo,z,nx,0,nz,EARTH,ht-lo);
    this.vertex(x,hi,z,nx,0,nz,EARTH,ht-hi);
    this.vertex(X,hi2,Z,nx,0,nz,EARTH,ht2-hi2);
    this.vertex(X,lo2,Z,nx,0,nz,EARTH,ht2-lo2);
    this.finish4(q===0||q===3)
  }
  sphere(bounds=true){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(new Float32Array(this.p),3));
   geo.setAttribute('normal',new T.BufferAttribute(new Int8Array(this.n),3,true));
   geo.setAttribute('land',new T.BufferAttribute(new Float32Array(this.a),4));
   const Index=this.p.length>196605?Uint32Array:Uint16Array;
   geo.setIndex(new T.BufferAttribute(new Index(this.ids),1));
   if(bounds)geo.computeBoundingSphere();
   return geo
  }
 }
 const c0=[0,3,0,1],c1=[1,2,3,2];
 const corner=(k,a)=>k===-1?floorY:k%NX<mx?crest[cellStart(k)+cornerIndex[a]]:ramp[k]?ramp[k].y[a]:bedTop(k);
 function wallFace(g,k,m,x,z,q){
   const ht=corner(k,c0[q]),ht2=corner(k,c1[q]),ot=corner(m,c0[q^1]),ot2=corner(m,c1[q^1]);
   const own=cuts.get(k),other=cuts.get(m);
   if(!own&&!other){
     if(ht>ot+.00002||ht2>ot2+.00002)g.wall(x,z,q,2,ot,ot2,ht,ht2,ht,ht2);
     return
   }
   for(let p=0,n=own?own.length:2;p<n;p+=2){
     const lo=own?floorY+own[p]:floorY,up=own?own[p+1]:bedCap(k);
     const hi=up===bedCap(k)?ht:floorY+up,hi2=up===bedCap(k)?ht2:floorY+up;
     if(!other){
       g.wall(x,z,q,2,max(lo,ot),max(lo,ot2),hi,hi2,ht,ht2);continue
     }
     let from=floorY,from2=floorY;
     for(let p2=0;p2<=other.length;p2+=2){
       const to=p2===other.length?4096:floorY+other[p2];
       if(to>lo&&(hi>from+.00002||hi2>from2+.00002)){
         g.wall(x,z,q,2,max(lo,from),max(lo,from2),min(to,hi),min(to,hi2),ht,ht2)
       }
       if(p2===other.length||to>=max(hi,hi2))break;
       const u=other[p2+1];
       from=u===bedCap(m)?ot:floorY+u;from2=u===bedCap(m)?ot2:floorY+u
     }
   }
 }
 function horiz(g,x,z,k){
   const a=ramp[k],i=k%NX;
   if(i<mx){
     const j=floor(k/NX);
     for(let c=0;c<4;c++){
       terrainVertex(g,i+(c>1?1:0),j+(c===1||c===2?1:0),bedKind(k),a?.d?.[c],a?.s?.[c])
     }
     g.finish4()
   }else if(a)g.slant(x,z,2,2,a.y,bedKind(k),a.s,a.d);
   else g.flat(x,z,2,2,bedTop(k),bedKind(k))
 }
 function fineTile(key,g=new TileData()){
  const a=key%nx*sz,b=floor(key/nx)*sz;
  const endX=min(a+sz,NX),endZ=min(b+sz,NZ),used=new Uint8Array(sz*sz);
  let any=false;
  for(let j=b;j<endZ;j++)for(let i=a;i<endX;i++){
    const k=i+NX*j,r=cuts.get(k);
    if(!r||r.length){any=true;break}
  }
  if(!any){g.flat(x0(a),z0(b),2*(endX-a),2*(endZ-b),floorY,FLOOR);return g}
  for(let j=b;j<endZ;j++)for(let i=a;i<endX;i++){
   const k=i+NX*j,x=x0(i),z=z0(j),p=i-a+(j-b)*sz,run=cuts.get(k),h=bedTop(k),t=bedKind(k);
   if(run){
     if(!run.length||run[0]!==0)g.flat(x,z,2,2,floorY,FLOOR);
     for(let q=0;q<run.length;q+=2){
       if(run[q]>0)g.flat(x,z,2,2,floorY+run[q],ROOF,h,true);
       if(run[q+1]===bedCap(k))horiz(g,x,z,k);
       else g.flat(x,z,2,2,floorY+run[q+1],EARTH,h)
     }
   }else if(ramp[k]||i<mx)horiz(g,x,z,k);
   else if(!used[p]){
     let u=1,v=1;
     const same=(l,r)=>!used[r]&&bedTop(l)===h&&bedKind(l)===t&&!cuts.has(l);
     while(i+u<endX&&same(k+u,p+u))u++;
     if(u>0){
       rows:while(j+v<endZ){for(let q=0;q<u;q++)if(!same(k+v*NX+q,p+v*sz+q))break rows;v++}
       for(let iz=0;iz<v;iz++)used.fill(1,p+iz*sz,p+iz*sz+u);
       g.flat(x,z,2*u,2*v,h,t)
     }
   }
   if(i>0&&i<mx-1&&j>0&&j<NZ-1&&!run&&!cuts.size)continue;
   wallFace(g,k,i===mx?-1:idx(i-1,j),x,z,0);wallFace(g,k,i===mx-1?-1:idx(i+1,j),x+2,z,1);
   wallFace(g,k,idx(i,j-1),x,z,2);wallFace(g,k,idx(i,j+1),x,z+2,3)
  }
  return g
 }


 // Far terrain is one indexed mesh. The active index list omits patches replaced by
 // an edited mesh. Only mixed-resolution boundaries use their precomputed stitches.
 let low=null,remote=null,loIDs=null,loRanges=[],seen=[],loaded=new Array(span),mask=new Uint8Array(span);
 const NEAR=[78,117,151],ADJ=[-1,1,-nx,nx];
 let lastX=1e6,lastZ=1e6,lastY=1e6,lastTier=-1,pending=false,peakFaces=0,peakVisible=0,vertexBytes=0,highBuilt=0,frameCost=0;
 function coarseVertex(i,j,alter=false,urban=false){
  let y=0,n=0,capH=0;
  for(let p=0;p<4;p++){
    const k=idx(i-(p>1?1:0),j-(p===1||p===2?1:0));
    if(k<0||urban!==(k%NX>=mx))continue;
    const run=alter?cuts.get(k):null;
    const upper=run?run[run.length-1]||0:bedCap(k);
    y+=upper===bedCap(k)?corner(k,p):floorY+upper;
    n++;if(upper===bedCap(k)&&ramp[k])capH++
  }
  const q=i+(mx+1)*j;
  return {y:y/max(1,n),s:urban?0:distances[q],d:urban?80:offsets[q],grade:capH}
 }
 function roughTile(g,key,alter=false){
  const i=key%nx*sz,j=floor(key/nx)*sz,t=g.ids.length;
  if(i<mx&&z0(j)<CDTerrain.westJoin)return [t,t];
  if(i<mx&&!alter){
    if(finer[key])fineTile(key,g);else intactTile(g,i,j);
    return [t,g.ids.length]
  }
  if(i>=mx&&!alter){
    if(shores[key])g.flat(x0(i),z0(j),2*min(sz,NX-i),2*min(sz,NZ-j),-11.25,EARTH);
    return [t,g.ids.length]
  }
  const urban=i>=mx,r=min(i+sz,urban?NX:mx),e=min(j+sz,NZ),dx=alter?3:5;
  const sample=(a,b)=>coarseVertex(a,b,alter,urban);
  for(let a=i;a<r;a+=dx)for(let b=j;b<e;b+=dx){
   const a2=min(r,a+dx),b2=min(e,b+dx);
   const c=[sample(a,b),sample(a,b2),sample(a2,b2),sample(a2,b)];
   const near=c.some(p=>p.grade>0),k=idx(a+floor((a2-a)*.5),b+floor((b2-b)*.5));
   const kind=bedKind(k);
   let style=kind===LOT||kind===CROWN||kind===GRAVEL?kind:near?LOW:0;
   if(kind===BAY)style=GRAVEL;
   if(alter){
     const cut=cuts.get(k);
     if(c.every(t=>t.y<floorY+.01))style=FLOOR;
     else if(urban||cut&&cut[cut.length-1]!==bedCap(k))style=EARTH
   }
   g.slant(x0(a),z0(b),(a2-a)*2,(b2-b)*2,c.map(p=>p.y),style,c.map(p=>p.s),c.map(p=>p.d))
  }
  const end=[t,g.ids.length];
  for(let q=0;q<4;q++){
    if(alter&&mask[key+ADJ[q]]!==1&&!(q===0&&(i===0||i===mx)||q===1&&r===mx||q===2&&j===0||q===3&&e===NZ))continue;
    const vertical=q<2,edge=q===0?i:q===1?r:q===2?j:e;
    const lo=vertical?j:i,hi=vertical?e:r;
    const H=u=>(vertical?sample(edge,u):sample(u,edge)).y;
    for(let a=lo;a<hi;a+=dx){
     const b=min(hi,a+dx),y0=H(a),y1=H(b);
     for(let u=a;u<b;u++){
      const hi0=mix(y0,y1,(u-a)/(b-a)),hi1=mix(y0,y1,(u-a+1)/(b-a));
      const X=vertical?edge:u,Z=vertical?u:edge;
      const m=vertical&&X===mx?-1:idx(X-(q===0?1:0),Z-(q===2?1:0));
      const run=alter?cuts.get(m):null;
      const h=run&&run[run.length-1]!==bedCap(m)?floorY+(run[run.length-1]||0):null;
      const l0=h??corner(m,c0[q^1]),l1=h??corner(m,c1[q^1]);
      const wx=urban?x0(X):slopeX(X);
      if(hi0>l0||hi1>l1)g.wall(wx,z0(Z),q,2,l0,l1,hi0,hi1,hi0,hi1);
      if(hi0<l0||hi1<l1)g.wall(wx,z0(Z),q^1,2,hi0,hi1,l0,l1,l0,l1)
     }
    }
    end.push(g.ids.length)
  }
  return end
 }
