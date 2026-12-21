 // Survey coordinates already projected by tools/chengdu/south_extract.py.
 // The angle is measured from +X towards +Z. Individual parcels can be
 // breached and restored without losing the street, trees or other tenants.
 function place(i,name,x,z,w,d,a,h,near=630,far=2480){
   start(i,name,104.073+x/95540,30.5425-z/109600,0,0,w,d,a,h,1,near,far)
 }
 function pinSite(short,hint,u,v,frame,pitch=.16){
   // Local survey and atlas cameras both use (east, south, elevation).
   // The legacy stop helper takes its target in (east, elevation, south).
   const [ax,az,ay,bx,bz,by,angle]=frame;
   stop(short,hint,[ax,az,ay,bx,by,bz,angle],u,v,pitch)
 }
 // Four real circular fillets, shared between the mesh and the touch
 // shape. The dark reveal beneath the upper skin stays open at entrances.
 function fillet(x,z,w,d,r,a=0,n=3){
   const chain=[],co=cos(a),si=sin(a);
   for(let j=0;j<4;j++){
     const left=j===1||j===2,up=j<2;
     const bx=(w/2-r)*(left?-1:1),bz=(d/2-r)*(up?1:-1);
     for(let k=0;k<=n;k++){
       const f=half*(j+k/n),u=bx+r*cos(f),v=bz+r*sin(f);
       chain.push([x+u*co-v*si,z+v*co+u*si])
     }
   }
   return chain
 }
 function shell(poly,lo,hi,color,skin,cap=color,roof=0){
   let x=0,z=0;
   for(const [u,v] of poly){x+=u;z+=v}
   x/=poly.length;z/=poly.length;
   let [a,b]=poly.at(-1);
   for(const [u,v] of poly){
     quad([a,lo,b],[a,hi,b],[u,hi,v],[u,lo,v],color,skin);
     quad([a,hi,b],[x,hi,z],[u,hi,v],null,cap,roof);
     if(lo>.15)quad([a,lo,b],[u,lo,v],[x,lo,z],null,cap,roof);
     a=u;b=v
   }
 }
 function roundBlock(x,z,w,d,r,lo,hi,c,m=0,a=0,roof=cream){
   shell(fillet(x,z,w,d,r,a),lo,hi,c,m,roof);
   hit(x,z,w-2*r,d,lo,hi,a);hit(x,z,w,d-2*r,lo,hi,a);
   for(const l of [-1,1])for(const k of [-1,1]){
     const u=(w*.5-r)*l,v=(d*.5-r)*k;
     diskHit(x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a),r,lo,hi)
   }
 }
 function ribLine(p,q,n,height,w,col,m=0){
   for(let j=0;j<=n;j++){
     const t=j/n;
     box(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,w,w,0,height,col,m)
   }
 }
 function hedgeLine(x,z,X,Z,n,h=7,slim=false){
   for(let j=0;j<=n;j++)tree(x+(X-x)*j/n,z+(Z-z)*j/n,h*(.93+.12*sin(3.08*x+4*j)),slim)
 }
 function ledge(x,z,w,d,y,paint=cream,m=0,a=0){
   box(x,z,w,d,y,y+.42,paint,m,a)
 }
 function skyHome(x,z,w,d,h,a=0,col=0x889398){
   section(()=>{
     block(x,z,w,d,0,h,col,balcony,a);
     box(x,z,w*.46,d+.41,4,h+1.5,0xc2bcb1,marble,a);
     ledge(x,z,w+2,d+1.7,h,cream,0,a);
     block(x,z,w*.37,d*.59,h,h+3,0x9e9a95,0,a);
     fine(()=>{
       for(let y=4;y<h-1;y+=6.6)ledge(x,z,w+.78,d+.75,y,0xdad6c9,0,a);
       // Leave a structural centre band on each gable. The side bays
       // and their slab edges are visible from the avenue approaches.
       for(const side of [-1,1]){
         for(const k of [-1,1]){
           const t=side*(w/2+.45),b=k*d*.247,X=x+t*cos(a)-b*sin(a),Z=z+t*sin(a)+b*cos(a);
           box(X,Z,.86,d*.297,2.8,h-.15,0x5c7884,balcony,a);
           for(let y=4;y<h-1;y+=9.9)box(X,Z,1.62,d*.314,y,y+.51,cream,0,a)
         }
         const u=(w/2-.68)*side;
         box(x+u*cos(a),z+u*sin(a),1.55,d+1.03,.15,h+.52,0xd9d2c3,balcony,a)
       }
     })
   })
 }
 function screen(text,x,y,z,w,h,t=0,bg=0x153e53,fg=0xffedb8){
   box(x,z,w+1.25,.47,y-h*.67,y+h*.67,bg,0,t);
   sign(text,x-.391*sin(t),y,z+.391*cos(t),w,h,fg,t)
 }
 // Join variable-length spans with mitred edges. Ground details share
 // the site's origin and disappear with the near/far visibility groups.
 function approach(points,w,color,y){
   ribbonWalk(points,w,color,y);
   let [x,z]=world(...points[0]);
   for(let i=1;i<points.length;i++){
     const [X,Z]=world(...points[i]),dx=X-x,dz=Z-z,r=w*.5+.6;
     if(dx*dx+dz*dz>.01)footpaths.push({x,z,dx,dz,r,len2:dx*dx+dz*dz,
       l:min(x,X)-r,h:max(x,X)+r,n:min(z,Z)-r,s:max(z,Z)+r});
     x=X;z=Z
   }
 }
 function ribbonWalk(points,w,color=0xd1b693,y=.062,edge=0xe8dac5,trim=.28){
   const rows=points.map(([x,z],i)=>{
     const a=points[max(i-1,0)],b=points[min(i+1,points.length-1)];
     const f=atan2(z-a[1],x-a[0]),g=atan2(b[1]-z,b[0]-x);
     const angle=i===0?g:i===points.length-1?f:atan2(sin(f)+sin(g),cos(f)+cos(g));
     const k=1/max(.65,cos(angle-(i===0?g:f)));
     return r=>[x-r*k*sin(angle),y,z+r*k*cos(angle)]
   });
   for(let i=0;i<rows.length-1;i++){
     const a=rows[i],b=rows[i+1],r=w*.5;
     quad(a(-r),a(r),b(r),b(-r),color,paver);
     if(trim)for(const s of [-1,1])quad(a(r*s),a((r+trim)*s),b((r+trim)*s),b(r*s),edge,paver)
   }
 }
 function pocket(x,z,r,h,seed=0){
   const tone=[0x90ab59,0x739a45,0x609052,0x5e8c3b][seed%4];
   ring(x,z,.106,0,r+.35,0xe1d9ba,paver,10,.85);
   drum(x,z,.097,.17,r,r-.058,tone,grass,10,.85);
   tree(x,z,h);
   fine(()=>{
     const f=sin(x*1.035+z);
     for(let i=0;i<3;i++){
       const a=f+.61*i,u=x+r*.66*cos(a),v=z+r*.57*sin(a),s=.48+.11*i;
       drum(u,v,.15,.77,s,s*1.12,i%2?0x58843b:0x426e47,grass,6);
       drum(u,v,.75,1.09,s*1.13,s*.42,i===0&&seed%3===0?0xd6895f:0x88a450,0,6)
     }
   })
 }
 function rest(x,z,a){
   const d=0x6e5440;
   box(x,z,3.8,.77,.36,.49,0xae7752,0,a);
   box(x-.32*sin(a),z+.32*cos(a),3.78,.085,.46,.93,d,0,a);
   for(const s of [-1,1])box(x+1.34*s*cos(a),z+1.34*s*sin(a),.18,.69,0,.375,carbon,0,a)
 }
