// WGS84 survey in the Chunxi / Hongxing street frame. One metre per unit.
// Public lanes survive demolition. Only overlapping generic lots are retired.
// See tests/chunxi.md for references, survey offsets and tested clearances.
 const theta=.505,X0=400,Z0=-12500,groups=[];
 const replacedLots=new Set([
   'l1.-392.2y','l13.-407.3y','l15.-386.5n','l18.-390.5e','l19.-386.04','l19.-386.42',
   'l19.-392.22','l2.-392.1y','l2.-393.4e','l20.-387.61','l20.-394.2c','l23.-393.5t',
   'l24.-383.3g','l24.-383.45','l25.-383.5i','l25.-393.05','l25.-394.0s','l26.-385.6s',
   'l26.-387.2m','l27.-389.5w','l27.-392.3b','l27.-392.69','l28.-390.32','l28.-391.6w',
   'l29.-392.2j','l3.-396.6j','l4.-397.3h','l4.-398.3q','l5.-397.66','l5.-399.4s',
   'l5.-400.6x','l5.-401.2w','l5.-402.08','l6.-396.13','l6.-398.20','l6.-398.6q',
   'l6.-400.4e','l6.-402.0k','l7.-398.6a','l7.-401.3w','l7.-403.1w','l8.-401.3v',
   'l9.-403.3a'
 ]);
 function replaced(key){return replacedLots.has(key)}
 let U=0,V=0;
 function district(i,name,u,v,w,d,h,near=442,far=2590){
   U=u;V=v;
   const zone=i===74?135:i>=75&&i<=81?i+1:i; // 74 is telecom, 75 the old residential leases.
   place(zone,name,X0+u*cos(theta)-v*sin(theta),Z0+v*cos(theta)+u*sin(theta),w,d,theta,h,near,far);
   const site=model;
   site.infill=true;site.chunxiMark=i;site.chunxi=[];groups.push(site);
   // No procedural grove through doors, decks or windows. The nominal
   // site rectangle includes public roads and is deliberately not used.
   site.detailReserve=(x,z,r)=>site.chunxi.some(({b})=>{
     const dx=x-b.x,dz=z-b.z;
     return abs(dx*site.c+dz*site.t)<=b.w+r&&abs(dz*site.c-dx*site.t)<=b.d+r
   })
 }
 function point(u,v){return [u-U,v-V]}
 function destination(short,hint,aliases,u,v,tx,tz,h,eye,pitch=.25,index=model.chunxiMark){
   const [a,b,y,x,z,H,fov=52]=eye;
   mark(index,index===model.chunxiMark?model.name:short,short,hint,h,...point(u,v),[a-U,b-V,y,x-U,H,z-V,fov],pitch,0,...point(tx,tz));
   Object.assign(marks[marks.length-1],{avenue:true,aliases})
 }
 // Explicit suffixes keep old online damage records attached to the same
 // wing. The map silhouette goes away and returns with that exact parcel.
 function parcel(n,u,v,w,d,fn,ink='#a0bbc8',a=0){
   const key='a'+(model.avenue*100+n),[x,z]=point(u,v);
   section(()=>fn(x,z),key);
   const b=plots.get(key)?.lots[0];
   if(b)model.chunxi.push({b,x,z,w,d,a,ink})
 }
 function drawMap(g,x,z,rx,rz,alpha){
   if(alpha<=0)return;
   for(const s of groups){
     if(abs(x-s.x)>rx+s.rx||abs(z-s.z)>rz+s.rz)continue;
     g.save();g.globalAlpha*=alpha;g.translate(s.x,s.z);g.rotate(s.angle);
     for(const o of s.chunxi)if(!o.b.down){
       g.save();g.translate(o.x,o.z);g.rotate(o.a);
       g.fillStyle=o.ink;g.fillRect(-o.w/2,-o.d/2,o.w,o.d);g.restore()
     }
     g.restore()
   }
 }
 function court(u,v,w,d,c=0xd1c9be,y=.036,a=0){schools.patch(...point(u,v),w,d,y,c,paver,a)}
 // Retail ground, stair flights, entry cuts and storeys use the same
 // interior generator as the rest of the city. Facades start above doors.
 function retail(x,z,w,d,levels,step,tint,trim,skin=false,doors=[0,1,2,3],portal=8){
   return mallInteriors.space(x,z,w,d,{levels,step,tint,trim,skin,doors,portal}).top
 }
 // Local facade axis. At 0 we face south, at -pi/2 east.
 function face(x,z,a){
   const c=cos(a),s=sin(a);
   const pos=(u,b)=>[x+c*u-s*b,z+s*u+c*b];
   function wall(u,b,w,d,lo,hi,col,m=0,solid=false){box(...pos(u,b),w,d,lo,hi,col,m,a,solid)}
   function type(t,u,y,b,w,h,col=cream){
     const [X,Z]=pos(u,b);sign(t,X,y,Z,w,h,col,a)
   }
   function canopy(length,y=4.61,reach=3.36,accent=gold){
     wall(0,reach/2,length,reach,y-.23,y,0x405967,mirrorGlass,true);
     wall(0,reach,length,.17,y-.32,y+.085,accent,bronze);
     fine(()=>{
       const count=ceil(length/2.35);
       for(let k=0;k<=count;k++)wall((k/count-.5)*length,reach/2,.108,reach,y-.26,y+.091,silver,bronze);
       wall(0,reach-.3,length-.52,.12,y-.29,y-.242,lamp,whiteLight)
     })
   }
   return {pos,wall,type,canopy}
 }
 // An ellipsoid with facet normals, also used for small custom figures.
 function oval(x,y,z,a,h,d,c,m=0,N=12,L=8){
   for(let j=0;j<L;j++){
     const b=PI*(j/L-.5),B=b+PI/L,l=y+h*sin(b),r=y+h*sin(B);
     let p,q;
     for(let i=0;i<=N;i++){
       const u=a*cos(twice*i/N),v=d*sin(twice*i/N);
       const P=[x+u*cos(b),l,z+v*cos(b)],Q=[x+u*cos(B),r,z+v*cos(B)];
       if(i)quad(p,q,Q,P,c,m);
       p=P;q=Q
     }
   }
 }
 // Continuous luminous canvas. Arc lengths, rather than per-quad UVs,
 // keep a moving object intact as it wraps around the actual street corner.
 function led(path,y,h){
   let span=0;
   const s=[0];
   for(let i=1;i<path.length;i++){
     span+=hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);s.push(span)
   }
   for(let i=1;i<path.length;i++){
     const [x,z]=path[i-1],[X,Z]=path[i],start=target.v.length/3;
     const a=round(s[i-1]*255/span),b=round(s[i]*255/span);
     for(const [u,v,r] of [[x,z,a],[X,Z,b]]){
       vertex([u,y,v],silver,244,r,0);vertex([u,y+h,v],silver,244,r,255)
     }
     target.i.push(start,start+1,start+3,start,start+3,start+2);
     const w=s[i]-s[i-1],ang=atan2(Z-z,X-x);
     box((x+X)/2,(z+Z)/2,w+.04,.212,y-.39,y,carbon,0,ang);
     box((x+X)/2,(z+Z)/2,w+.04,.22,y+h,y+h+.39,carbon,0,ang);
     hit((x+X)/2,(z+Z)/2,w+.04,.2,y-.39,y+h+.39,ang)
   }
 }
 // Original orbital panorama and the triangular, colour-changing light
 // mesh on Wangfujing's silver globe. Both share the city shader and LOD.
 const shader=`
       if(f==244.){
         vec2 a=st-.5;
         // A single projective painting traverses all twelve facets.
         // The sphere is round from the plaza viewing mark, despite
         // different depths and foreshortening on both street faces.
         vec2 pc=p.xz-vec2(400.,-12500.);
         vec3 eye=vec3(dot(pc,vec2(.875175,.483807))-237.,dot(pc,vec2(-.483807,.875175))-47.,p.y-1.72);
         float depth=max(2.,dot(eye,vec3(-.634,.647,.423)));
         vec2 q=2.93*vec2(dot(eye.xy,vec2(.714,.700)),dot(eye,vec3(.296,-.302,.906)))/depth;
         float t=clock*.52,spin=sin(t);
         float v=max(abs(a.x),abs(a.y));
         float frame=1.-smoothstep(.010,.016,abs(v-.445));
         vec2 room=vec2(4.46*a.x,a.y);
         vec2 rays=room/max(.1,.6-v);
         float bars=1.-smoothstep(.012,.028,abs(fract(rays.x*.78)-.5));
         c=vec3(.016,.044,.092)+vec3(.014,.31,.48)*(.09+v*v+.41*bars*smoothstep(.25,.46,v));
         c+=vec3(.24,.87,1.)*frame;
         vec2 smoke=vec2(q.x+.109*spin,q.y+.046-.018*sin(t*1.2));
         float rad=.339+.041*spin;
         vec2 xy=smoke/rad;
         float edge=dot(xy,xy),zz=sqrt(max(.0,1.-edge));
         c+=vec3(.024,.61,1.)*.45/(1.+15.*abs(edge-1.));
         vec2 orbit=vec2(xy.x*.975+xy.y*.22,(xy.y*.975-xy.x*.22)*3.82);
         float ring=1.-smoothstep(.072,.18,abs(length(orbit)-1.82));
         float band=1.-smoothstep(.012,.036,abs(length(orbit)-1.64));
         vec3 shell=vec3(1.,.63,.18)*ring+vec3(.93,.85,.68)*band;
         c+=shell;
         float glint=clamp(dot(vec3(xy,zz),vec3(-.52,.69,.48)),.0,1.);
         float sea=.5+.5*sin(14.*xy.y+2.1*cos(5.*xy.x+2.4*zz+.95*t));
         vec3 world=mix(vec3(.055,.19,.56),vec3(.147,1.,.94),sea)*(.24+.86*glint);
         world+=vec3(.28,.62,.99)*pow(1.-zz,3.)+shell*step(orbit.y,.0);
         c=mix(c,world,1.-smoothstep(.976,1.024,edge));
         float star=max(0.,sin(138.28*st.x+2.05*clock)*sin(68.54*st.y));
         c+=vec3(.6,.91,1.)*smoothstep(.947,.999,star)*smoothstep(1.14,1.53,edge);
         c*=.86+.19*night;
       }else if(f==245.){
         float wave=.5+.5*sin(clock*.46+p.y*.32+p.x*.23+p.z*.22);
         vec3 glow=mix(vec3(.6,.025,.47),vec3(.016,.76,.87),wave);
         c=mix(c+spec*.9+vec3(.1,.19,.24)*fresnel,glow,night*.93);
         // Pressed triangular skins catch light differently on each
         // edge. Fade the relief to a uniform globe before it aliases.
         vec2 q=fract(st.yx*2.);
         bool flipped=q.y>q.x;
         if(flipped)q=1.-q;
         vec3 tri=vec3(1.-q.x,q.y,q.x-q.y);
         float rib=min(tri.x,min(tri.y,tri.z)),nearby=1.-smoothstep(126.,348.,d);
         float relief=tri.x==rib?.045:(tri.y==rib?-.17:.125);
         float wire=1.-smoothstep(.016,.042+min(.14,d*.00045),rib);
         c+=vec3(.92,.8,.64)*relief*(flipped?-1.:1.)*nearby*day;
         c=mix(c,vec3(.21,.195,.174)*day+vec3(.16,.81,.97)*night,wire*nearby);
       }else `;
 function* sections(){
   yield* west();
   yield* international();
   yield* southEast();
   yield* lanes();
   yield* monastery()
 }
