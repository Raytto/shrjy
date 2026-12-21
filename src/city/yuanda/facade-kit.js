  function frame(b,x,z,a,len){
    const co=cos(a),si=sin(a),loc=(u,r)=>[x+co*u+si*r,z-si*u+co*r];
    function trim(o,u,y,r,w,h,d,c,t=0,U=1,V=1,K=0,B=stat,da=0,rx=0,rz=0){
      const [X,Z]=loc(u,r);return add(o,X,y,Z,w,h,d,c,t,a+da,U,V,K,B,rx,rz)
    }
    function put(l,type,u,y,r,w,h,d,c,t=0,U=1,V=1,K=0,B=stat,da=0){
      const [X,Z]=loc(u,r),C=abs(cos(a+da)),S=abs(sin(a+da));
      const o=anchor(b,type,X,y,Z,C*w+S*d,h,C*d+S*w,c,l);
      if(b&&hitTypes[type])b.left[l]=b.counts[l]+=hitTypes[type];
      return add(o,X,y,Z,w,h,d,c,t,a+da,U,V,K,B)
    }
    function plaque(l,u,y,r,w,h,id,c=night){
      let q=put(l,'trim',u,y,r,w+.21,h+.23,.335,c,4,1,1,3);
      trim(q,u,y,r+.18,w,h,.069,W,sign(id),1,.25,3);
      trim(q,u,y+h*.5+.123,r+.113,w+.184,.061,.18,id===1?warm:cool,7);
      return q
    }
    function poster(o,u,y,r,w,h,id){
      trim(o,u,y,r,w+.203,h+.224,.185,iron,4);
      trim(o,u,y,r+.098,w,h,.063,W,panel(id),.5,.5,2)
    }
    return {b,a,len,x,z,loc,put,trim,plaque,poster}
  }
  const mid=b=>frame(b,b.x,b.z,b.rot,b.w);
  function plane(b,i,r=0){
    const a=b.rot+i*HPI,L=i%2?b.d:b.w,c=(i%2?b.w:b.d)/2+r;
    return frame(b,b.x+c*sin(a),b.z+c*cos(a),a,L)
  }
  // A clock-wise survey ring. Each segment's +z faces away from the interior.
  function edge(b,A,B){
    const x=(A[0]+B[0])/2,z=(A[1]+B[1])/2,dx=B[0]-A[0],dz=B[1]-A[1];
    return frame(b,...p(x,z),atan2(dz,-dx),width(dx,dz)*scale)
  }
  function skins(id,w,stories,spacing=1.87){
    const [c,y]=skinRepeat[id]||(id===391?[6,2]:[1,1]);
    return [max(1,round(w/spacing))/c,stories/y]
  }
  function shell(f,l,type,u,y,r,w,h,d,t,stories,K=4,color=W,pitch=1.87){
    const [U,V]=skins(t,w,stories,pitch);
    return f.put(l,type,u,y,r,w,h,d,color,t,U,V,K)
  }
  function shellAll(b,l,y,h,n,skin=68,span=12,space=1.88,tint=W){
    for(let j=0;j<4;j++){
      const F=plane(b,j),N=ceil(F.len/span),w=F.len/N;
      for(let k=0;k<N;k++)shell(F,l,'wall',(k+.5)*w-F.len*.5,y,-.246,w+.012,h,.501,skin,n,4,tint,space)
    }
  }
  function cap(b,l,y,w,d,h,c,mat=48,r=0,z=0,span=15){
    const F=mid(b),nx=ceil(w/span),nz=ceil(d/span);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
      F.put(l,'floor',r+w*((i+.5)/nx-.5),y,z+d*((j+.5)/nz-.5),w/nx+.017,h,d/nz+.017,c,mat,1,1,4)
  }
  function plant(b,l,x,z,y,w=5.4,d=4.82,h=2.12){
    const F=mid(b);
    const a=F.put(l,'trim',x,y+h/2,z,w,h,d,alum,49);
    F.trim(a,x,y+h+.01,z,w+.072,.173,d+.079,slate,58);
    for(let s of sides)F.trim(a,x+s*w*.239,y+h+.125,z,min(w*.442,d*.79),.179,min(w*.442,d*.79),0x839097,4,1,1,0,pillars)
  }
  function post(F,l,u,r,y,h,w,c=iron){
    const a=F.put(l,'wall',u,y+h/2,r,w,h,w,c,4);
    F.trim(a,u,y+.388,r,w+.159,.773,w+.159,slate,48);return a
  }
  function boxCore(b,l,x,z,y,h,w=5.8,d=5.8){
    return mid(b).put(l,'core',x,y+h/2,z,w,h,d,0x59636b,49)
  }
  function beam(F,o,u1,r1,u2,r2,y,w,h,c,t=4){
    const a=atan2(u2-u1,r2-r1);
    F.trim(o,(u1+u2)/2,y,(r1+r2)/2,w,h,width(u1-u2,r1-r2)+.039,c,t,1,1,0,stat,a)
  }
  function diagonal(F,o,u,y,v,w,h,d,a,c,t=4){
    F.trim(o,u,y,v,w,h,d,c,t,1,1,0,stat,0,0,a)
  }
  // Convex podium fill. Each narrow strip remains a proper, breakable slab.
  function plate(b,ring,l,y,h,c,step=9.4){
    const levels=Array.from(new Set(ring.map(q=>q[1]))).sort((x,z)=>x-z);
    const range=z=>{
      let left=1e6,right=-1e6;
      for(let i=0;i<ring.length;i++){
        const [x0,z0]=ring[i],[x1,z1]=ring[(i+1)%ring.length];
        if(z<min(z0,z1)||z>max(z0,z1)||z0===z1)continue;
        const x=mix(x0,x1,(z-z0)/(z1-z0));
        left=min(left,x);right=max(right,x)
      }
      return [left,right]
    };
    for(let i=1;i<levels.length;i++){
      const z0=levels[i-1],z1=levels[i],count=ceil((z1-z0)*scale/step),d=(z1-z0)/count;
      for(let j=0;j<count;j++){
        const z=z0+d*(j+.5),[a,r]=range(z),[a0,r0]=range(z-d*.499),[a1,r1]=range(z+d*.499);
        if(r-a<.01)continue;
        const n=ceil((r-a)*scale/14.27);
        for(let k=0;k<n;k++){
          const t=(k+.5)/n,w=(r-a)*scale/n,[X,Z]=p(mix(a,r,t),z);
          // An oblique last tile covers the chamfer without a stair-stepped roof.
          const sk=(mix(a1,r1,t)-mix(a0,r0,t))*scale,
           extra=max(abs(r0-r1),abs(a0-a1))*scale/(n*2),
           o=anchor(b,'floor',X,y,Z,w+abs(sk)+extra,h,d*scale,c,l);
          m1.set(w+extra+.019,0,sk,X,0,h,0,y,0,0,d*scale+.021,Z,0,0,0,1);
          const id=stat.add(m1,c,48,2,2,1,4);
          if(id>=0)o.draw.push({B:stat,k:id,m:m1.clone(),c,t:48})
        }
      }
    }
  }
  const windows=[103,104,112,154,126,127,114,104,126,112];
  function strip(o,F,u,y,r,w,h,d,c,t=4,K=0){F.trim(o,u,y,r,w,h,d,c,t,1,1,K,street)}
