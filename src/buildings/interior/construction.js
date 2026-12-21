 function box(o,u,y,w,W,H,D,tint,tex=0,ry=0,rz=0,detail=0){
   if(!o)return;
   const b=o.b,[x,z]=worldPair(b,u,w),m=trs(M(),x,y,z,W,H,D,b.rot+ry,0,rz);
   o.draw.push({B:record,k:m.clone(),m,c:tint,t:tex,detail});
   cost++
 }
 function part(c,kind,x,y,z,w,h,d,tint,t=0,solid=true,rot=0){
   const obj=host(c,kind,x,y,z,w,h,d,tint,solid,rot);box(obj,x,y,z,w,h,d,tint,t,rot);return obj
 }
 function paint(c,base,lift){
    const idx=(Math.imul(c.doc.id+5,227)+19*c.i+37*c.j+c.n*13+lift)>>>0;
    return base[idx%base.length]
 }
 function slab(c,x0,z0,x1,z1){
   const w=x1-x0,d=z1-z0;
   if(w<.14||d<.14)return;
   const x=(x0+x1)*.5,z=(z0+z1)*.5,y=c.a.y;
   const t=part(c,'floor',x,y-.129,z,w+.005,.258,d+.005,paint(c,c.doc.store?[0xe8e1d4,0xe4dccf]:[0xb9bfbe,0xb2b5b1,0xadb6bc],2),48);
   if(!t)return;
   const edge=0x747e82;
   box(t,x,y-.304,z+d*.5-.18,w,.145,.28,edge,48);
   if(d>2.9)box(t,x+w*.5-.16,y-.317,z,.3,.162,d,0x818a8f,48);
   if(w>3.5&&d>3.5||c.doc.office&&w>2.95&&d>2.95){
     box(t,x,y-.314,z,1.79,.089,.45,0x4d575e,5);
     box(t,x,y-.366,z,1.66,.034,.365,CeilingLight.tint(c.doc.b,c.X,c.Z,c.n),7)
   }
 }
 function splitRect(x0,z0,x1,z1,x,z,w,d,fn){
   const L=max(x0,x-w*.5),R=min(x1,x+w*.5),A=max(z0,z-d*.5),B=min(z1,z+d*.5);
   if(L>=R||A>=B){fn(x0,z0,x1,z1);return false}
   fn(x0,z0,L,z1);fn(R,z0,x1,z1);fn(L,z0,R,A);fn(L,B,R,z1);return true
 }

 // Cut a real opening through plain legacy slabs at the stairwell only. The
 // children remain ordinary game parts when this page goes out of range.
 function openFlight(c,s){
  const {doc,a}=c,b=doc.b;
  if(!a.real||!a.i||doc.cut.has(c.key)||stat.mesh.count>stat.cap-17000)return;
  doc.cut.add(c.key);
  for(const t of a.real){
   if(t.o.dead||t.o.falling||t.o.draw[0].B!==stat)continue;
   // Keep the slab in its own coordinate frame. Diagonal slabs in a curved
   // building need a stepped opening, not a cut through their full AABB.
   if(t.o.draw.length>1&&!t.o.draw.slice(1).every(q=>{
    const m=q.m.elements;
    return abs(m[5])<.24&&abs(m[13]-t.o.y)<.41
   }))continue;
   const u=(s.x-t.x)*t.c-(s.z-t.z)*t.s,v=(s.z-t.z)*t.c+(s.x-t.x)*t.s;
   const W=abs(t.c)*s.W+abs(t.s)*s.D,D=abs(t.s)*s.W+abs(t.c)*s.D;
   if(abs(u)>=(t.w+W)*.5||abs(v)>=(t.d+D)*.5)continue;
   const pool=[],add=(l,h,r,f)=>{if(r-l>.05&&f-h>.05)pool.push([l,h,r,f])};
   if(abs(sin(t.a*2))<.013){
    splitRect(-t.w*.5,-t.d*.5,t.w*.5,t.d*.5,u,v,W,D,add)
   }else{
    const l=-t.w*.5,r=t.w*.5,h=max(-t.d*.5,v-D*.5),f=min(t.d*.5,v+D*.5);
    add(l,-t.d*.5,r,h);add(l,f,r,t.d*.5);
    const N=ceil((f-h)/.42);
    for(let i=0;i<N;i++){
     const y=mix(h,f,i/N),z=mix(h,f,(i+1)/N),q=(y+z)*.5-v,k=(z-y)*.5;
     const R=(s.W*.5+abs(t.s)*k)/abs(t.c),S=(s.D*.5+abs(t.c)*k)/abs(t.s);
     const g=u-q*t.s/t.c,m=u+q*t.c/t.s;
     add(l,y,min(r,max(g-R,m-S)),z);
     add(max(l,min(g+R,m+S)),y,r,z)
    }
   }
   const o=t.o;setHidden(o);
   for(const [l,h,r,f] of pool){
    const dx=(l+r)*.5,dz=(h+f)*.5,X=t.x+t.c*dx+t.s*dz,Z=t.z-t.s*dx+t.c*dz;
    const [x,z]=worldPair(b,X,Z);
    const p=piece(b,'floor',x,o.y,z,r-l,o.h,f-h,o.color,o.draw[0].t,o.l,b.rot+t.a);
    p.oc=cos(b.rot+t.a);p.os=sin(b.rot+t.a);p.ow=r-l;p.od=f-h;
    // The stair opening is generated when a room is first paged in, so
    // other clients may still have the intact slab in their scene.
    p.openingParent=o;(o.openingChildren??=[]).push(p);
    if(b.kind==='campusWing'&&a.i===1)wingLights(b,p,X,Z,r-l,f-h)
   }
  }
 }
 function steps(c,s,roof){
   const {doc,a,n,x,z}=c,rotate=s.vertical?HPI:0,
     pos=(u,r)=>s.vertical?[x+r,z-u]:[x+u,z+r],N=ceil(a.h/.515),rise=a.h/(2*N),run=4.06/N;
   const stair=(u,r,y,w,h,d,col)=>{
     const [X,Z]=pos(u,r);
     return part(c,'step',X,y,Z,w,h,d,col,48,true,rotate)
   };
   const pad=stair(2.28,0,a.y+a.h*.5-.088,1.51,.176,3.81,0x929ba2);
   const [X,Z]=pos(2.88,0);
   box(pad,X,a.y+a.h*.5+.5,Z,.093,.986,3.64,0x54616a,5,rotate);
   for(let k=0;k<2;k++){
     const sign=k?-1:1,offset=k?.926:-.926;
     for(let j=1;j<=N;j++){
        const u=sign*((j-.5)*run-2.03)-.493,y=a.y+rise*(j+k*N);
        const q=stair(u,offset,y-rise*.5,run+.014,rise,1.767,0xb2b8b9);
        const [u0,v0]=pos(u-sign*(run*.5-.047),offset);
        box(q,u0,y+.009,v0,.066,.02,1.76,j%N?0x747980:0xffba41,5,rotate,0,1);
        if(j%4===1||j===N){
          const [a0,b0]=pos(u,-sign*1.79);
          box(q,a0,y+.451,b0,.054,.916,.056,0x455465,5,rotate);
        }
     }
     const [u,v]=pos(-.491,-sign*1.79);
     box(pad,u,a.y+a.h*(k?.75:.25)+.956,v,hypot(4.06,a.h*.5),.095,.089,0xf0b34a,5,rotate,sign*atan2(a.h*.5,4.06));
   }
   if(roof||n>0){
     const landing=stair(-2.804,0,a.y-.093,.567,.186,3.82,0xbfc1b9);
     const [u,v]=pos(-2.88,0);box(landing,u,a.y+.006,v,.142,.019,3.72,0xffb341,5,rotate)
   }
 }
 function column(c,X,Z){
    const {a,doc}=c,y=a.y,h=a.h,steel=a.h>4.5?.79:.71;
    const stem=part(c,'bearing',X,y+h*.484,Z,steel,h*.968,steel,0xb7bdbe,48);
    const band=paint(c,[0xe4903d,0x158c91,0xc05442,0x2c729e],0);
    box(stem,X,y+.18,Z,steel+.194,.36,steel+.194,0x5a646c,48);
    box(stem,X,y+h-.353,Z,steel+.29,.302,steel+.29,0x929a99,48);
    box(stem,X,y+1.153,Z,steel+.023,.215,steel+.023,band,4,0,0,1);
    box(stem,X,y+1.344,Z,steel+.027,.054,steel+.027,0xf1eacb,4,0,0,1);
 }
