// Re-use both triangles of each tile quad. Heights, weapon intersections
// and normals refer to that exact pitch, including the curled corners.
// One broad contact per roof keeps the tile tessellation out of the room
// mask and out of ground-level walking and vehicle queries.
function roofShape(x,z,w,d,y,a){
  hit(x,z,w,d,y-.24,y,a);
  const o=model.hit[model.hit.length-1],faces=[];
  function triangle(A,B,C){
    const [X,H,Z]=A,u=B[0]-X,v=B[2]-Z,s=C[0]-X,t=C[2]-Z;
    const D=u*t-s*v;
    if(abs(D)<1e-9)return;
    const l=t/D,r=-s/D,p=-v/D,q=u/D;
    const nx=(B[1]-H)*l+(C[1]-H)*p,nz=(B[1]-H)*r+(C[1]-H)*q;
    const y0=H-X*nx-Z*nz;
    const left=min(X,B[0],C[0]),right=max(X,B[0],C[0]);
    const near=min(Z,B[2],C[2]),far=max(Z,B[2],C[2]);
    faces.push({X,Z,l,r,p,q,nx,nz,y0,left,right,near,far});
    o.top=max(o.top,H,B[1],C[1])
  }
  function contains(f,u,v){
    if(u<f.left-1e-6||u>f.right+1e-6||v<f.near-1e-6||v>f.far+1e-6)return false;
    const dx=u-f.X,dz=v-f.Z,b=f.l*dx+f.r*dz,c=f.p*dx+f.q*dz;
    return b>=-1e-6&&c>=-1e-6&&b+c<=1.000001
  }
  function height(X,Z){
    // A capsule can stand with its centre slightly beyond the drip line.
    const dx=X-x,dz=Z-z,u=max(-o.w,min(o.w,dx*o.c+dz*o.t)),v=max(-o.d,min(o.d,dz*o.c-dx*o.t));
    X=x+u*o.c-v*o.t;Z=z+v*o.c+u*o.t;
    for(const f of faces)if(contains(f,X,Z))return f.y0+X*f.nx+Z*f.nz;
    return -Infinity
  }
  function ray(X,Y,Z,dx,dy,dz,lo,hi){
    let found;
    for(const f of faces){
      const m=dy-dx*f.nx-dz*f.nz;
      if(abs(m)<1e-9)continue;
      const t=(f.y0+X*f.nx+Z*f.nz-Y)/m;
      if(t<=.04||t<lo-1e-6||t>hi+1e-6||!contains(f,X+t*dx,Z+t*dz))continue;
      hi=t;found=f
    }
    if(!found)return null;
    const {nx,nz}=found,len=hypot(nx,1,nz);
    return [hi,-nx/len,1/len,-nz/len]
  }
  o.roof={height,ray};
  return (A,B,C,D)=>{triangle(A,B,C);triangle(A,C,D)}
}
