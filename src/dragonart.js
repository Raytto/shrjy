// 烬羽 · 天龙 — articulated ember dragon. Local +Z is forward, +Y rises from the talons.
// Two dynamic streams share the city's batch lifecycle. No scene objects remain after a kill.
const DragonArt=(()=>{
 const mat=M(),fwd=V(),camX=V(),camY=V(),look=V();
 let skin,fire,stream,phase,clock,charge,burst,pose,fold,molt,colCount=0;
 const vertex=`
 attribute vec4 plume;
 varying vec4 ink;
 varying vec3 wp,localP;
 void main(){
   ink=plume;localP=position;
   wp=(instanceMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*(viewMatrix*vec4(wp,1.));
 }`;
 const fragment=`
 uniform vec3 sun;
 uniform vec4 cycle,immersion,shower,plumeFx;
 varying vec4 ink;
 varying vec3 wp,localP;
 float hash21(vec2 p){
    vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
    p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
 }
 float noise2(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),f.x),f.y);
 }
 vec3 membrane(float day,vec3 n,float rim){
    float u=ink.r,v=ink.g;
    // The ribs occlude the light and the thin trailing skin transmits it.
    float bay=pow(max(0.,4.*u*(1.-u)),.54);
    float slope=.48+.52*abs(dot(sun,n));
    float warm=plumeFx.y*.132+plumeFx.z*.088;
    vec2 cloth=vec2(u*(.63+.37*v),v)*vec2(6.5,13.);
    float nap=noise2(cloth)*.48+noise2(cloth*2.68)*.32+noise2(cloth*7.76)*.2;
    float grain=.51+.49*sin(u*52.+2.*nap+1.16*sin(7.*v+u*5.));
    float thin=(.17+.87*v)*(.33+.67*bay)*(.92+.22*nap)*ink.b;
    float veins=smoothstep(.946,1.,grain)*(.6+.4*nap);
    float t=clamp(thin*(.72+.22*slope+.11*day)+warm*.91,0.,1.);
    vec3 c=mix(vec3(.073,.036,.072),vec3(.51,.055,.092),smoothstep(.04,.72,t));
    c=mix(c,vec3(.953,.249,.057),smoothstep(.59,1.16,t));
    c*=.77+.25*nap+.079*grain-.073*veins;
    c*=.69+.31*day;
    c*=1.-.46*smoothstep(.964,1.,v);
    return c+vec3(.17,.079,.083)*rim*rim+vec3(.074,.093,.156)*pow(max(0.,n.y),2.);
 }
 void main(){
   vec3 delta=cameraPosition-wp;
   float d=length(delta);
   vec3 eye=delta/max(d,.001);
   vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
   float rim=1.-abs(dot(eye,n));
   float day=clamp(cycle.x+.38*cycle.y,.0,1.);
   float key=clamp(dot(n,sun)*.55+.46,.0,1.);
   vec3 albedo=ink.rgb;
   float heat=clamp(ink.w,0.,1.);
   vec3 lit=albedo*(.54+.17*n.y+.23*day+.48*key+.17*day*key);
   lit+=albedo*vec3(.29,.107,.053)*max(0.,dot(n,normalize(vec3(.38,.43,.35)-localP)));
   vec3 h=normalize(eye+sun);
   float spec=pow(max(0.,dot(h,n)),18.);
   lit+=vec3(.201,.208,.237)*spec*(.54+.46*day);
   float shell=1.-smoothstep(.14,.405,max(albedo.r,albedo.b));
   vec3 refl=reflect(-eye,n);
   float horizon=smoothstep(.15,.35,refl.y)*(1.-smoothstep(.39,.76,refl.y));
   float bevel=smoothstep(.348,.51,abs(refl.x))*(1.-smoothstep(.512,.59,abs(refl.x)));
   lit+=shell*(.44+.56*day)*(vec3(.062,.096,.131)*horizon+vec3(.033,.05,.074)*bevel);
   lit+=mix(vec3(.127,.169,.201),vec3(.244,.152,.116),plumeFx.y)*rim*rim;
   float pulse=sin(13.*localP.x-18.*localP.y+6.*localP.z+plumeFx.x*7.)*.043;
   float wave=.78+.14*plumeFx.y+.18*plumeFx.z+pulse;
   vec3 fill=mix(lit,albedo*(1.+.23*wave),heat);
   fill+=vec3(1.,.405,.091)*max(.0,ink.w-1.)*(.24+wave*.5);
   fill+=vec3(.023,.033,.062)*(1.-day);
   if(ink.w<0.)fill=membrane(day,n,rim);
   fill=mix(fill,vec3(1.,.82,.65),plumeFx.w*(1.-heat*.51));
   float fog=1.-exp(-max(0.,d-22.)*(.00022+.0007*shower.x)-pow(d*.00061,2.));
   fill=mix(fill,mix(vec3(.06,.137,.204),vec3(.72,.827,.92),day),fog);
   if(immersion.x>.08)fill=mix(fill,vec3(.075,.34,.43),min(.94,immersion.x*.39));
   gl_FragColor=vec4(fill,1.);
 }`;
 const haloVS=`
 attribute vec4 plume;
 attribute vec2 disc;
 varying vec4 ink;varying vec2 uvw;
 void main(){
   ink=plume;uvw=disc;
   vec4 w=instanceMatrix*vec4(position,1.);
   gl_Position=projectionMatrix*(viewMatrix*w);
 }`;
 const haloFS=`
 varying vec4 ink;varying vec2 uvw;
 void main(){
   float m=max(.0,1.-dot(uvw,uvw));
   gl_FragColor=vec4(ink.rgb,ink.w*m*m);
 }`;
 let plumeFx;
 function batch(cap,glow){
    const geo=new T.BufferGeometry();
    const attr=(key,n)=>geo.setAttribute(key,new T.BufferAttribute(new Float32Array(n*cap),n).setUsage(T.DynamicDrawUsage));
    attr('position',3);attr('plume',4);if(glow)attr('disc',2);
    const shader=new T.ShaderMaterial({uniforms:{cycle:uniforms.cycle,sun:uniforms.sun,immersion:uniforms.immersion,shower:uniforms.shower,plumeFx},
      vertexShader:glow?haloVS:vertex,fragmentShader:glow?haloFS:fragment,side:2,depthWrite:!glow,transparent:glow,blending:glow?2:1});
    const b=new Batch(geo,2,true,!glow,true,shader);
    if(glow)b.mesh.renderOrder=6;
    const attrs=b.g.attributes;
    return {b,p:attrs.position.array,c:attrs.plume.array,d:attrs.disc?.array,
      used:[attrs.position,attrs.plume,attrs.disc].filter(Boolean),cap,n:0}
 }
 function submit(o){
    if(o.n>o.cap)throw Error('dragon stream capacity');
    for(const a of o.used){
       a.clearUpdateRanges();a.addUpdateRange(0,o.n*a.itemSize);a.needsUpdate=true
    }
    o.b.g.setDrawRange(0,o.n);
    if(o.n)o.b.add(mat)
 }
 // Temporary points are pooled, including joints of the linked fingers and tail.
 const points=[];
 function P(x,y,z){
    const p=points[colCount]||(points[colCount]=[0,0,0]);colCount++;
    p[0]=x;p[1]=y;p[2]=z;return p
 }
 function add(a,x,y,z){return P(a[0]+x,a[1]+y,a[2]+z)}
 function lerp(a,b,t){return P(mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t))}
 function unit(a,b,c){const d=1/(sqrt(a*a+b*b+c*c)||1);return P(a*d,b*d,c*d)}
 function crossN(a,b){return unit(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])}
 function xyz(p,x,a,y,b,z=0,c=null){return P(p[0]+x*a[0]+y*b[0]+(c?z*c[0]:0),p[1]+x*a[1]+y*b[1]+(c?z*c[1]:0),p[2]+x*a[2]+y*b[2]+(c?z*c[2]:0))}
 function rgb(a,b,t){
    return (round(mix(a>>16,b>>16,t))<<16)|(round(mix((a>>8)&255,(b>>8)&255,t))<<8)|round(mix(a&255,b&255,t))
 }
 function v(p,c,f=0){
    const i=stream.n++,i3=i*3,i4=i*4,A=stream.p,B=stream.c;
    A[i3]=p[0];A[i3+1]=p[1];A[i3+2]=p[2];
    B[i4]=(c>>16)/255;B[i4+1]=((c>>8)&255)/255;B[i4+2]=(c&255)/255;B[i4+3]=f
 }
 function tri(a,b,c,k,f=0,j=k,l=j,q=f,r=q){v(a,k,f);v(b,j,q);v(c,l,r)}
 function quad(a,b,c,d,k,f=0,j=k,g=f){v(a,k,f);v(b,k,f);v(c,j,g);v(a,k,f);v(c,j,g);v(d,j,g)}
 function disc(p,w,h,k,opacity,depth=0){
    stream=fire;
    const a=camX,b=camY,c=fwd;
    function vert(i,j){
       const off=stream.n*2;
       v(P(p[0]+a.x*w*i+b.x*h*j+c.x*depth,p[1]+a.y*w*i+b.y*h*j+c.y*depth,p[2]+a.z*w*i+b.z*h*j+c.z*depth),k,opacity);
       stream.d[off]=i;stream.d[off+1]=j
    }
    vert(-1,-1);vert(1,-1);vert(1,1);vert(-1,-1);vert(1,1);vert(-1,1);
    stream=skin
 }
 const uX=[1,0,0],uY=[0,1,0],uZ=[0,0,1];
 // Swept tapered polygon; elliptic sections give the hinged limbs and spines an edge.
 const circle=Array.from({length:13},(_,n)=>Array.from({length:n},(_,i)=>[cos((i+.5)*TAU/n),sin((i+.5)*TAU/n)]));
 function tube(a,b,w,h,k,j=k,f=0,g=f,n=6,flat=1,ref=null,cap=false){
    const tangent=unit(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const u=crossN(tangent,ref||(abs(tangent[2])>.86?uY:uZ)),q=crossN(u,tangent),ring=circle[n];
    let first,last,e1,e2;
    for(let i=0;i<=n;i++){
       let A,B;
       if(i===n){A=first;B=last}else{
          const x=ring[i][0],y=ring[i][1]*flat;
          A=xyz(a,x*w,u,y*w,q);B=h?xyz(b,x*h,u,y*h,q):b;
          if(!i){first=A;last=B}
       }
       if(i){
          if(h)quad(e1,A,B,e2,k,f,j,g);else tri(e1,A,b,k,f,k,j,f,g);
          if(cap){tri(e1,a,A,k,f);if(h)tri(B,b,e2,j,g)}
       }
       e1=A;e2=B
    }
 }
 function gem(p,x,y,z,k,f=0,r=0){
    const a=cos(r),b=sin(r),X=add(p,x*a,x*b,0),Y=add(p,-y*b,y*a,0),U=add(p,-x*a,-x*b,0),D=add(p,y*b,-y*a,0),F=add(p,0,0,z),B=add(p,0,0,-z);
    tri(X,Y,F,k,f);tri(Y,U,F,k,f);tri(U,D,F,k,f);tri(D,X,F,k,f);
    tri(Y,X,B,k,f);tri(U,Y,B,k,f);tri(D,U,B,k,f);tri(X,D,B,k,f)
 }
 function plate(a,b,c,d,r,k,f=0,j=k,g=f){
    tri(a,b,r,k,f,k,j,f,g);tri(b,c,r,k,f,j,j,g,g);
    tri(c,d,r,j,g,k,j,f,g);tri(d,a,r,k,f,k,j,f,g)
 }
 const black=0x050709,dark=0x08111c,ink=0x0b1421,ash=0x1a2739,red=0x2b2132,rose=0x5e3539,
  brass=0xbd5833,gold=0xffb645,honey=0xffdb73,bone=0xffe6ae,ivory=0xfff6d4,lava=0xff452b,flare=0xff8821,white=0xffffe4,ice=0x82fffc;
 // The simulation owns the stroke clock. Ray queries, planar reflections and
 // the two cameras may sample the same pose without advancing the animation.
 const mountRoll=M(),instanceSlots=[];
 // The last finger and its horn reach ~2.22 body units from the center
 // when the membranes are fully taut. Dimensions are in world meters.
 const adult=47.6,groundSize=5.24,flightSize=11.29,wingspan=50;
 function ease(a,b,v){const x=clamp((v-a)/(b-a));return x*x*(3-2*x)}
 function advance(n,dt,speed,vy,bank,air=1){
    const v=n.flight||(n.flight={at:1.23,rise:0,glide:0,bank:0,trail:0,cruise:0});
    const up=clamp(vy/(n.mount?15:6),-1,1);
    // A shallow loss of altitude is enough for the stretched gliding pose.
    // The tip keeps flexing in the wind, but the power stroke and its sound stop.
    const glide=ease(.15,n.mount?1.52:1.82,-vy)*ease(.065,.6,air);
    v.glide=damp(v.glide,glide,glide>v.glide?6.4:4.6,dt);
    v.rise=damp(v.rise,up,4.5,dt);
    v.cruise=damp(v.cruise,clamp(speed),3.5,dt);
    v.bank=damp(v.bank,clamp(bank,-1,1),4.75,dt);
    v.trail=damp(v.trail,v.bank,2.86,dt);
    const last=v.at;
    v.at+=dt*((n.mount?3.34:2.87)+1.46*max(0,v.rise)+.37*v.cruise)*(1-.64*v.glide);
    if(v.at>TAU)v.at-=TAU;
    return air>.13&&v.glide<.28&&last<2.43&&v.at>=2.43
 }
 function shape(n){
    const mount=!!n.mount,ride=mount&&n.ridden,t=Number.isFinite(n.age)?n.age:sim;
    const scale=n.height||(mount?groundSize:adult),intro=clamp(n.spawn||0),hurt=clamp((n.hurt||0)*7.3);
    const flow=n.flight,air=mount?clamp(n.airborne||0):1,glide=flow?.glide||0,pass=mount?0:clamp(n.swoop||0);
    const rise=(flow?.rise||0)*air,bank=(flow?.bank??n.bank??0)*air,trail=(flow?.trail??bank)*air;
    const speed=mount?clamp(n.speed||0):flow?.cruise||0;
    const channel=n.wind>0?clamp(((n.windTotal||1.3)-n.wind)/.89):0;
    const hot=clamp((n.breath||0)/.72),release=mount?hot:n.wind>0&&hot?clamp((1.68-n.wind)*3.4,.19,1):hot*hot;
    const alarm=channel*(1-.86*release),flare=sin(PI*clamp((n.molting||0)/1.27));
    const beat=flow?.at??(t*3.2),power=air*(1-glide)*(1-.31*speed+.36*max(0,rise));
    const turn=(mount?.49:.198)*bank+.017*sin(1.69*t)*air,cs=cos(turn),sn=sin(turn);
    const lift=-.044*sin(beat-.78)*power+.012*air*sin(1.78*t)+.052*flare-.028*intro+.009*cos(2.73*t);
    const slope=mount?(.215*rise-.065*speed-.047*glide)*air:.172+.109*rise-.103*release-.2*pass;
    const mid=(mount?.491:.51)+lift;
    let a,p;
    if(mount){
       const yaw=clamp(n.fireYaw||0,-1.32,1.32),pitch=clamp(n.firePitch||0,-1.19,.965);
       const facing=ride?.73+.27*release:release;
       const dirA=mix(.112*sin(t*.86)*(1-air)-.334*bank,yaw,facing);
       const dirP=mix(-.31+.28*air+.032*cos(t*1.7)+slope,pitch,release);
       const u=sin(dirA)*cos(dirP),v=sin(dirP),w=cos(dirA)*cos(dirP);
       a=atan2(cs*u+sn*v,w);p=-Math.asin(clamp(-sn*u+cs*v,-1,1))
    }else{
       const target=vehicle||player,dx=target.x-n.x,dz=target.z-n.z;
       const d=hypot(dx,dz);
       p=clamp(atan2(n.y+scale*.83-target.y-1.5,max(8,d-scale*.54))+.19,-.43,1.255);
       p+=.028*cos(t*2.67)-alarm*.257+.069*hurt+.083*release-.223*flare;
       a=(.194*sin(t*.91+.42)-.093*bank)*(1-max(alarm,release))+.21*ang(n.a,atan2(dx,dz));
       // Look through the turn while overtaking the player. The jaw
       // remains free for the next volley.
       p=mix(p,.147-.128*rise+.057*cos(t*2.13),pass);
       a=mix(a,-.274*bank,pass);
       if(hot>.001){
          let x=0,y=0,z=0,total=0;
          for(const h of hazards){
             if(h.dead||h.n!==n||h.kind!=='breath')continue;
             const m=.037+(h.left-.335)**2,w=1/(m*m);
             total+=w;x+=h.x*w;y+=h.y*w;z+=h.z*w
          }
          if(total){
             x=x/total-n.x;y=y/total+.35;z=z/total-n.z;
             a+=clamp(ang(n.a,atan2(x,z)),-.411,.411)*hot;
             p=mix(p,clamp(atan2(n.y+.91*scale-y,max(6,hypot(x,z)-scale*.58))-.038,-.58,1.22),release)
          }
       }
    }
    const cx=mount?.029*sin(t*1.51)*(1-air)+.294*sin(a)-.098*bank+.067*air*sin(t*1.05)*(1-release):
        .113*sin(t*.91+.42)*(1-release)+.154*sin(a)-.106*bank;
    const cy=mid+(mount?.224-.043*air+.575*slope-.053*intro-.085*release:
        .331+.146*slope+.062*alarm-.049*release-.043*hurt-.22*pass)+.012*sin(t*2.13)-.011*power*sin(beat);
    const cz=mount?.379+.371*air+.044*release-.071*abs(a):.594+.072*release-.085*alarm+.175*pass;
    const open=.043+.022*(1+cos(t*2.27))+.278*alarm+.408*release+.243*intro+.239*flare+.041*hurt;
    return {scale,t,mount,ride,first:ride&&n.first,air,glide,pass,bank,trail,speed,rise,beat,power,turn,cs,sn,mid,slope,room:(n.clearance||0)/scale,
       pivot:mid,lift,flare,alarm,release,hurt,intro,cx,cy,cz,open,cp:cos(p),sp:sin(p),ca:cos(a),sa:sin(a)}
 }
 function skull(q,x,y,z){
    const Y=q.cp*y-q.sp*z,Z=q.sp*y+q.cp*z;
    return P(q.cx+x*q.ca+Z*q.sa,q.cy+Y,q.cz+Z*q.ca-x*q.sa)
 }
 function jaw(q,x,y,z,factor=1){
    const a=q.open*factor,u=y+.038,d=z+.049;
    return skull(q,x,u*cos(a)-d*sin(a)-.038,d*cos(a)+u*sin(a)-.049)
 }
 function world(n,q,p){
    const a=cos(n.a),b=sin(n.a),X=p[0]*q.cs-(p[1]-q.pivot)*q.sn;
    const Y=q.pivot+(p[1]-q.pivot)*q.cs+p[0]*q.sn;
    return V(n.x+q.scale*(X*a+p[2]*b),n.y+q.scale*Y,n.z+q.scale*(p[2]*a-X*b))
 }
 function muzzle(n){
    const start=colCount,q=shape(n),v=world(n,q,jaw(q,0,-.031,.414,.53));
    colCount=start;return v
 }
 // For a long snout the generic upright boss ellipsoid misses the entire head.
 // Reuse the live neck, brow and jaw transforms instead of a huge invisible box.
 function features(n){
    const start=colCount,q=shape(n);
    const a=world(n,q,skull(q,0,.006,.047)),b=world(n,q,jaw(q,0,-.005,.266,.4)),
       c=world(n,q,throat(q,.48)),heart=world(n,q,core(q));
    const shoulder=world(n,q,throat(q,.06)),chest=world(n,q,P(0,q.mid,.008)),
       hip=world(n,q,P(0,q.mid-.305*q.slope-.032,-.31));
    colCount=start;return {a,b,c,heart,shoulder,chest,hip}
 }
 const basalt=0x161925,slate=0x303947,blueIron=0x465160,soot=0x19131c,jet=0x0b0910;
 const hornRoot=0x33272a,chert=0x8d6b52,tip=0xdbc19b,scaleEdge=0x5c6371;
 const pelt=k=>phase?rgb(k,0x67242a,.19):k;
 // Continuous rings instead of overlapping cylinders. The local section
 // follows the tangent at each joint so the underside never opens mid-stroke.
 function section(path,i,ref){
    const a=path[max(0,i-1)],b=path[min(path.length-1,i+1)];
    const t=unit(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const n=crossN(t,ref),u=crossN(n,t);return [u,n,t]
 }
 function ridge(path,radii,k,j,l,flat=1,ref=uX,n=7,f=0){
    let old,C=k;
    for(let i=0;i<path.length;i++){
       const r=radii[i],u=i/(path.length-1),p=path[i],N=u<=.5?rgb(k,j,2*u):rgb(j,l,2*u-1);
       if(!r&&i){
          for(let a=0;a<n;a++)tri(old[a],old[(a+1)%n],p,C,f,C,N,f,f);
          return
       }
       const [X,Y]=section(path,i,ref),next=[];
       for(let a=0;a<n;a++){
          const [x,y]=circle[n][a];next.push(xyz(p,x*r,X,y*r*flat,Y))
       }
       for(let a=0;a<n;a++){
          const b=(a+1)%n;
          if(old)quad(old[a],old[b],next[b],next[a],C,f,N,f);
          else tri(next[b],next[a],p,k,f);
          if(i===path.length-1)tri(next[a],next[b],p,N,f)
       }
       C=N;old=next
    }
 }
 function ell(p,x,y,z,k,l=k,r=0,n=8,f=0){
    const X=P(cos(r),sin(r),0),Y=P(-sin(r),cos(r),0),up=xyz(p,y,Y,0,X),dn=xyz(p,-y,Y,0,X);
    let top,low;
    for(let i=0;i<=n;i++){
       const [a,b]=circle[n][i%n],A=xyz(p,a*x*.87,X,.454*y,Y,b*z*.87,uZ),B=xyz(p,a*x*.93,X,-.395*y,Y,b*z*.93,uZ);
       if(i){tri(top,A,up,k,f);quad(top,A,B,low,k,f,l,f);tri(B,low,dn,l,f)}
       top=A;low=B
    }
 }
 // Moulded facets with a coloured bevel, used for the orbital rims, jaws and scales.
 function blade(a,b,c,d,m,k,l,shine=0){
    tri(a,b,m,k,shine,k,l,shine,shine);
    tri(b,c,m,k,shine,k,l,shine,shine);
    tri(c,d,m,k,shine,k,l,shine,shine);
    tri(d,a,m,k,shine,k,l,shine,shine)
 }
 function spike(a,b,r,bow,k=basalt,l=chert,m=tip,flat=.76){
    const mid=lerp(a,b,.526);
    ridge([a,add(mid,...bow),b],[r,r*.586,0],k,l,m,flat,uX,6)
 }
 function head(){
    const q=pose,F=(x,y,z)=>skull(q,x,y,z),J=(x,y,z)=>jaw(q,x,y,z);
    const heat=max(burst,charge,molt),col=pelt(slate),edge=pelt(blueIron);
    // [distance, half width, crown height, gum line]. The upper lip steps
    // around the fangs, while the mandible rotates around the cheek joint.
    function shell(B,rows,upper){
       let prev;
       for(let i=0;i<rows.length;i++){
          const [z,w,top,bot]=rows[i],h=top-bot;
          const pts=[B(0,top,z),B(w*.67,top-h*.13,z),B(w,bot+h*.44,z),B(.94*w,bot,z),
             B(.58*w,bot-h*.031,z),B(0,bot-h*.046,z),B(-.58*w,bot-h*.031,z),
             B(-.94*w,bot,z),B(-w,bot+h*.44,z),B(-w*.67,top-h*.13,z)];
          const k=upper?[edge,col,basalt,0x27131d,0x45191b]:[0x481923,0x391923,basalt,col,0x544149];
          for(let a=0;a<10;a++){
             const b=(a+1)%10,s=min(a,9-a);
             const c=k[s];
             if(i)quad(prev[a],prev[b],pts[b],pts[a],c,.022,c,.019);
             if(i===0||i===rows.length-1)tri(pts[a],pts[b],B(0,bot+.481*h,z),col,.024)
          }
          prev=pts
       }
    }
    shell(F,[[-.131,.094,.094,-.081],[-.052,.156,.135,-.053],[.055,.159,.117,-.038],
       [.139,.127,.091,-.044],[.197,.097,.069,-.047],[.276,.085,.052,-.033],
       [.341,.097,.066,-.041],[.381,.081,.051,-.05],[.403,.045,.029,-.051]],true);
    shell(J,[[-.086,.108,-.022,-.122],[.037,.141,-.041,-.133],[.151,.11,-.056,-.116],
       [.236,.084,-.056,-.102],[.331,.082,-.061,-.095],[.385,.045,-.063,-.086]],false);
    const mouth=rgb(0x731020,0xff6028,heat),pulp=rgb(0xa72428,0xffc662,heat);
    for(let s of [-1,1]){
       const A=(x,y,z)=>F(s*x,y,z),L=(x,y,z)=>J(s*x,y,z);
       // Stretch the corners of the mouth. Keep the dark cavity behind the teeth.
       quad(A(.128,-.032,.051),A(.114,-.036,.161),L(.097,-.063,.159),L(.129,-.056,.037),0x310f18,.085,mouth,.22+.57*heat);
       quad(A(0,-.036,.115),A(.108,-.036,.139),L(.092,-.057,.141),L(0,-.053,.123),pulp,.49+heat,mouth,.42+heat);
       quad(L(0,-.041,.085),L(.094,-.043,.116),L(.042,-.058,.337),L(0,-.051,.364),mouth,.4+.48*heat,0xb62830,.36);
       // Long canine pairs, smaller teeth continue around the tip of the snout.
       for(let i=0;i<11;i++){
          const z=.139+i*.0265,w=i<2?.115-.01*i:i<9?.084-.003*sin(i):i===9?.056:.023;
          const h=(i===1?.066:i===7?.067:i===8?.047:.022+.01*(i%3)),g=-.033+.011*sin(i*.38);
          const r=i===1||i===7?.0135:.0086;
          ridge([A(w,g,z),A(w-.002,g-h*.66,z-.003),A(w-.005,g-h-.012,z-.014)],[r,r*.59,0],chert,tip,ivory,1,uX,5,.15);
          if(i<10){
             const x=i<2?.102-.007*i:i<8?.075:.067-.025*(i-8),d=z+.013;
             tube(L(x,-.066,d),L(x+.004,i===6?-.008:-.032-.005*(i%2),d-.008),i===6?.012:.008,0,chert,ivory,.08,.19,5)
          }
       }
       // Zygomatic arch, swept cheek spurs and underside of the jaw.
       blade(A(.15,.038,.103),A(.129,.068,-.077),A(.203,-.032,-.178),A(.162,-.059,.022),A(.196,.004,-.033),basalt,edge);
       blade(A(.123,-.006,.173),A(.17,.026,.071),A(.207,-.063,-.091),A(.148,-.059,.047),A(.181,-.016,.049),ink,col);
       blade(L(.1,-.061,.174),L(.147,-.044,.04),L(.148,-.105,-.036),L(.091,-.115,.112),L(.147,-.102,.062),soot,pelt(slate));
       for(let i=0;i<3;i++){
          const x=.109+.02*i,y=.064-i*.058,z=-.054+.022*i;
          spike(A(x,y,z),A(.257-.022*i,y+.021-i*.052,z-.271+i*.028),.045-.005*i,[.012*s,-.017,-.012],soot,slate,0xb29676)
       }
       spike(L(.073,-.106,.054),L(.083,-.21,-.121),.028,[.011*s,-.018,.021],ink,slate,chert);
       // Recessed eye under an overhanging bone ridge. Small dark vertical pupil.
       const B=(x,y,z)=>A(.137+.74*x-.643*z,.034+y+.21*x,.133+.643*x+.74*z);
       const blink=pow(clamp((cos(1.303*q.t+2.9)-.994)/.006),2)*(1-heat),eyeH=1-.91*blink;
       const pupil=B(.003,-.003,.024);
       blade(B(-.069,.014,0),B(.001,.037,.007),B(.065,.014,-.003),B(.021,-.035,0),B(.01,0,.017),jet,jet);
       const iris=(x,y,z)=>B(x,y*eyeH,z);
       blade(iris(-.041,-.001,.017),iris(-.002,.012,.022),iris(.042,.01,.015),iris(.012,-.016,.021),iris(0,-.004,.026),0xff5509,0xffed70,1.27);
       tri(iris(-.031,-.002,.021),iris(.032,.006,.021),iris(.004,-.014,.025),0xffeb7c,1.19);
       quad(iris(.001,-.014,.029),iris(.006,-.004,.029),iris(.002,.009,.029),iris(-.004,-.003,.029),jet);
       disc(pupil,.084,.071,0xff6316,(.52+.23*heat)*eyeH,.008);
       blade(B(-.063,.048,-.018),B(.009,.075,.007),B(.115,.092,-.123),B(.044,.009,-.002),B(.018,.026,.037),basalt,edge);
       blade(B(-.07,.001,.006),B(-.04,.044,.009),B(.035,.051,.019),B(.057,.011,.016),B(-.008,.014,.038),soot,pelt(scaleEdge));
       spike(A(.125,.081,.047),A(.232,.162,-.189),.037,[s*.019,-.014,0],basalt,slate,chert);
       // Bridge, raised nostrils and the hook at each end of the jaw.
       blade(A(.014,.089,.161),A(.077,.076,.163),A(.092,.012,.295),A(.023,.054,.278),A(.072,.066,.214),basalt,edge);
       blade(A(.033,.069,.317),A(.087,.053,.323),A(.077,.023,.382),A(.034,.052,.391),A(.065,.074,.357),ink,edge);
       const N=A(.067,.055,.371);
       quad(A(.042,.067,.379),A(.072,.067,.362),A(.084,.048,.372),A(.056,.044,.386),black);
       tri(A(.052,.062,.382),A(.08,.052,.371),A(.058,.048,.387),0xbb3418,.49+.64*heat);
       if(heat>.018)disc(N,.055,.053,0xff4f0a,.54*heat,.018);
       // Ankle-thick paired horns grow out of the brows and rake backwards.
       const horn=[A(.076,.079,.032),A(.124,.128,-.053),A(.176,.189,-.163),
          A(.196,.207,-.279),A(.197,.245,-.399),A(.211,.293,-.477)];
       ridge(horn,[.068,.063,.046,.029,.014,0],hornRoot,0x725644,tip,.88,uX,9);
       for(let i=0;i<3;i++){
          const a=horn[i],b=horn[i+1],r=[.069,.061,.044][i];
          tube(lerp(a,b,.21),lerp(a,b,.44),r,r*1.017,i?hornRoot:basalt,i?chert:slate,.018,.044,8,.906,uX)
       }
       blade(A(.006,.12,-.098),A(.031,.114,.131),A(.106,.066,.092),A(.116,.118,-.067),A(.061,.151,-.028),basalt,edge);
       blade(A(.021,.09,.029),A(.152,.11,.001),A(.153,.118,-.125),A(.106,.143,-.175),A(.133,.152,-.076),soot,col)
    }
    for(let i=0;i<5;i++){
       const z=.259-i*.089,h=[.052,.082,.104,.122,.111][i],r=.017+.006*i;
       blade(F(0,h-.005,z+.051),F(r*1.38,h-.019,z),F(0,h+.049,z-.092),F(-r*1.38,h-.019,z),F(0,h+.024,z),ink,edge)
    }
    spike(F(0,.051,.332),F(0,.126,.304),.026,[0,.005,.009],basalt,chert,tip,.84);
    spike(J(0,-.09,.244),J(0,-.135,.145),.024,[0,-.008,.01],soot,slate,chert);
    if(heat>.015){
       const glow=jaw(q,0,-.045,.26,.5);
       disc(glow,.217,.17,0xff4514,heat*.72,.074);
       disc(jaw(q,0,-.038,.369,.48),.108,.081,0xff9d2a,heat*.86,.025)
    }
 }
 function throat(q,u){
    // Cubic S bend from the shoulder into the base of the skull.
    const v=1-u,A=v*v*v,B=3*v*v*u,C=3*v*u*u,D=u*u*u;
    const arch=q.mount?.788-.04*q.air:.934-.231*q.pass;
    return P(q.cx*(C*1.34+D)-.012*sin(q.t*1.93)*B,
       q.mid*A+(q.mid+.155+.132*q.slope)*B+(arch+q.lift+.53*q.slope+.054*q.alarm)*C+q.cy*D,
       .104*A+.336*B+(q.cz-(q.mount?.214:.239))*C+q.cz*D)
 }
 function core(q){return P(0,q.mid-.077,q.mount?.345:.362)}
 function body(curl){
    const q=pose,t=q.t,speed=q.speed,air=q.air,h=q.mid,s=q.slope;
    const armored=pelt(slate),edge=pelt(blueIron),hide=pelt(0x202430),shade=0x11121a;
    const flex=.008*sin(t*2.37)+.023*charge;
    const path=[],widths=[],depths=[];
    function knot(p,w,d){path.push(p);widths.push(w);depths.push(d)}
    // The wake travels from the hip down to the tail with a delayed
    // counter-swing on turns. Ground poses coil clear of the rider.
    const bend=1-curl*.34,hip=h-.437*s-.062;
    for(let i=19;i>=1;i--){
       const u=i/19,v=u*u,whip=t*2.04-u*5.51,hang=air*(1-speed*.52);
       const sweep=q.mount?.29*sin(whip)*air-.83*sin(PI*u*.77)*(1-air):
          -1.18*sin(u*2.68-.33)*(1-.77*q.pass)+.213*sin(whip);
       const x=u*(sweep+.547*q.trail*u-.274*q.bank*u);
       const y=hip-(q.mount?.261:.432)*sin(PI*u*.83)*(1-.56*air*speed)
           +u*(.128*sin(t*2.26-u*5.33)*air+.052*powerTail(q,u))+(q.mount?.214:.244)*v-.172*s*u;
       const z=-.446-u*(q.mount?1.517:1.39+.244*q.pass)*bend+v*((q.mount?.23:.67-.41*q.pass)*hang+.56*(1-air)+curl*.34);
       const r=.145*pow(1-u,.9)+.003;
       // Sweep the tip clear of the street even when the tail is still
       // on the low side of a bank after the shoulders have turned.
       const low=q.mount?.049-.081*air:max(-.032,h+(1.29*r+.029-q.room-h-x*q.sn)/q.cs);
       knot(P(x,max(y,low),z),r,r*1.054)
    }
    knot(P(0,hip,-.446),.15,.156);
    knot(P(0,h-.34*s-.021,-.349),.191,.191);
    knot(P(0,h-.217*s-.009,-.224),.188,.197);
    knot(P(0,h-.082*s,-.092),.204,.21);
    knot(P(0,h+.033*s,.017),.254+flex,.253+flex);
    knot(throat(q,0),.267+flex,.26+flex);
    for(let i=1;i<=8;i++){
       const u=i/8,r=.146+.104*pow(1-u,2)-.026*sin(PI*u);
       knot(throat(q,u),r,r*(1.15-.157*u))
    }
    const ring=[],n=12;
    for(let i=0;i<path.length;i++){
       const p=path[i],dir=i<19?unit(path[i+1][2]-path[max(0,i-1)][2],0,path[max(0,i-1)][0]-path[i+1][0]):uX;
       const [X,Y,Z]=section(path,i,dir);
       const bulk=q.mount?0:ease(12,21,i)*(1-ease(24,32,i));
       const w=widths[i]*(1+.103*bulk),d=depths[i]*(1+.067*bulk),last=ring[i-1];
       const F=(a,k=1,l=0)=>xyz(p,sin(a)*w*k,X,cos(a)*d*k,Y,l,Z);
       const next=ring[i]=[];
       for(let j=0;j<n;j++)next.push(F(TAU*j/n));
       const base=i<3?rgb(hornRoot,armored,i*.327):hide;
       if(i)for(let j=0;j<n;j++){
          const b=(j+1)%n,col=j>=4&&j<8?0x362c30:j===0||j===11?shade:base;
          quad(last[j],next[j],next[b],last[b],col,.016,col,.016)
       }
       // Crests rise up from a wide root. A saddle replaces the central row.
       const saddle=q.mount&&i>=21&&i<=24;
       if(i>=2&&i<path.length-1&&!saddle){
          const crest=i<19?.043+.049*i/18:i<24?.125:.144+.068*sin((i-24)*.39);
          const r=min(w*.381,.054),height=crest*(i%2?.78:1)*(1+.117*bulk);
          const ember=phase?0xe44d21:0x77392c;
          const root=F(0,.93,.008),peak=xyz(root,height,Y,-height*.85,Z,.008*sin(i*1.93),X);
          const A=F(.396,1.026,.036),B=F(-.396,1.026,.036),D=F(0,1.12,-.072);
          blade(A,B,D,F(.22,1.032,-.028),F(0,1.21,-.019),soot,armored);
          ridge([root,F(0,1.22,-r*.54),xyz(root,height*.69,Y,-height*.4,Z),peak],
                [r,r*.818,r*.437,0],basalt,armored,i%3?0x9f8877:0x6a605d,1.46,X,6);
          if(i>11)for(let a of [-1,1]){
             tri(F(a*.082,1.16,-.047),F(a*.354,1.038,.006),F(a*.33,1.049,-.041),ember,.43+.36*burst)
          }
       }
       if(i<2||i===path.length-1)continue;
       const len=(i<19?.057:i<25?.095:.057)*clamp(w/.078,.45,1);
       for(const sign of [-1,1]){
          const layers=i<13?2:saddle?2:3;
          for(let j=0;j<layers;j++){
             const a=sign*((saddle?.995:.581)+.555*j+.035*sin(i*1.64+j));
             const o=j%2?len*.41:0,rim=i>24||j===0?edge:armored;
             const A=F(a,.966,len*.83+o),B=F(a-sign*.4,1.014,o),C=F(a-sign*.083,1.18,-len*1.47+o),
                D=F(a+sign*.356,.996,o),M=F(a,1.157,-len*.45+o);
             blade(A,B,C,D,M,shade,rim);
             tri(B,C,M,hide,.031,edge,rim,.077,.04);
             if(j===0&&!saddle&&(i>=25||i%3===0)){
                const l=min(.111,w*.576);
                const end=xyz(M,-l*1.54,Z,l*.61,Y,sign*l*.47,X);
                ridge([F(a,.974),M,end],[l*.37,l*.28,0],shade,colForSpur(i),i>23?chert:scaleEdge,.87,X,5)
             }
          }
       }
       // Wider ventral scutes run uninterrupted from the jaw to the tail.
       if(i>=7){
          const a=i>24?.909:.788;
          const tint=i>24?0x89604c:0x67504a;
          const center=F(PI,1.068,-len*.46);
          for(let o of [-1,1]){
             const A=F(PI,1.015,len*.58),B=F(PI+o*a,1.016,len),C=F(PI+o*a*.82,1.043,-len*.17);
             const D=F(PI,1.107,-len*1.13),E=F(PI+o*a*.67,1.086,-len*.01);
             quad(A,B,E,center,0x422c28,.032,tint,.072);
             quad(center,E,C,D,tint,.06,0x30222a,.026);
             // A low pass exposes the seams between the overlapping
             // breastplates. Light travels out from the throat to the tail.
             if(!q.mount&&i>=13&&i<26){
                const ember=(.23+.38*q.pass+.3*charge+.27*burst)*ease(12,20,i);
                const glow=ember*(.74+.26*sin(4.7*t+i*.72));
                const rim=F(PI+o*a*.57,1.096,-len*.236);
                tri(F(PI+o*a*.089,1.116,-len*.979),rim,F(PI+o*a*.49,1.106,-len*.49),
                    0x702b21,.14,0xff6922,0xe84419,glow+.21,glow)
             }
          }
       }
    }
    const heat=max(burst,charge,molt),ember=phase?0xf24218:0xd55424;
    for(const side of [-1,1]){
       const A=(x,y,z)=>P(side*x,h+y,z);
       ell(A(.151,.002,.103),q.mount?.151:.177,q.mount?.214:.235,.173,armored,basalt,-.235*side,9);
       for(let i=0;i<3;i++){
          const y=.121-i*.077;
          blade(A(.076,y,.292),A(.212,y+.068,.194),A(.298,y+.049,.067),A(.175,y-.068,.231),A(.209,y,.26),basalt,edge);
          spike(A(.217,y+.031,.095),A(.346-i*.01,y+.115,.002-i*.01),.042,[.011*side,.012,0],basalt,armored,chert)
       }
    }
    // The weak point is an opening between the ribs, lit from behind.
    const C=core(q);
    ell(C,.068,.087,.053,ember,0xa52c14,0,10,.95);
    for(let a of [-1,1])for(let i=0;i<4;i++){
       const y=.126-.064*i,k=i*.018;
       const F=(x,u,z)=>add(C,x*a,u,z);
       const L=F(.028+.014*sin(i),y-.033,.029-k*.21),R=F(.136-k,y+.036,-.049-k);
       blade(L,R,F(.19-k,y+.025,-.124-k),F(.087-k*.61,y-.071,-.018-k),F(.085,y-.009,.018-k),soot,armored);
       tri(L,R,F(.052,y-.017,.039-k),ember,.68+.34*heat)
    }
    ell(add(C,0,0,.036),.031,.058,.027,0xff9a21,0xef500f,0,8,1.21);
    ell(add(C,0,0,.057),.016,.031,.014,0xfff0a4,0xffca37,0,7,1.46);
    disc(C,.173+.083*heat,.185+.107*heat,0xff4b0f,.43+.42*heat,.073)
 }
 function powerTail(q,u){return q.power*cos(q.beat-3.4*u)}
 function colForSpur(i){return i>24?0x45373c:slate}
 function claws(side,front,wall){
    const q=pose,air=q.air,h=q.mid,s=q.slope,fly=q.mount?air:.94;
    const tuck=q.mount?air*(.65+.28*q.speed):.211+.44*q.glide+.12*q.alarm+.058*side*sin(q.t*1.72)+q.pass*(.68-.39*q.glide);
    const lag=.031*sin(q.t*2.17+(front?0:1.81)+side*.41)+.038*q.power*sin(q.beat-1.2);
    const reach=front?.23:-.32;
    function K(x,y,z){return P(side*x,y,z)}
    function move(x,y,z,X,Y,Z){
       const dx=mix(x,max(.074,X-.046*wall),fly);
       return K(dx,mix(y,h+Y+lag+s*Z,fly),mix(z,Z,fly))
    }
    const root=K(front?.183:.132,h+(front?.008:-.036)+s*reach,reach-(front?.106:0));
    const joint=front?move(.282,.274,.033,.337,-.168+.074*tuck,-.028-.155*tuck)
        :move(.281,.293,-.199,.294,-.216+.103*tuck,-.105-.29*tuck);
    const wrist=front?move(.253,.096,.357,.39,-.328+.17*tuck,.387-.597*tuck)
        :move(.242,.138,-.517,.286,-.404+.218*tuck,-.512-.264*tuck);
    const pad=front?move(.255,.051,.389,.353,-.403+.149*tuck,.429-.658*tuck)
        :move(.227,.053,-.403,.233,-.484+.191*tuck,-.332-.525*tuck);
    // Fold the low leg into a bank, then put the toes down on landing.
    const toe=.043+.103*fly,foot=h+(pad[1]-h)*q.cs+pad[0]*q.sn+q.room;
    const lift=max(0,(toe*q.cs+.084*abs(q.sn)+(q.mount?.001:.019)-foot)/q.cs);
    pad[1]+=lift;wrist[1]+=lift*.68;joint[1]+=lift*.22;
    const k=(front?.087:.112)*(q.mount?1:1.083),c=pelt(slate),j=pelt(blueIron);
    const bicep=add(lerp(root,joint,.46),side*k*.18,.014,front?-.03:.038);
    ridge([root,bicep,joint],[k*1.19,k*1.23,k*.757],c,c,basalt,1.1,uX,8);
    ell(root,k*1.21,k*1.35,k*1.28,j,basalt,side*.25,8);
    const elbow=add(joint,.011*side,.018,-.133);
    spike(joint,elbow,k*.434,[.006*side,-.022,0],basalt,c,tip);
    const m=lerp(joint,wrist,.41);
    ridge([joint,add(m,side*.018,.013,0),wrist,pad],[k*.81,k*.84,k*.45,k*.58],basalt,c,ink,1.071,uX,8);
    ell(m,k*.75,k*.9,k*.81,c,basalt,0,7);
    for(let i=0;i<3;i++){
       const a=lerp(joint,wrist,.2+i*.238),z=.053-.007*i;
       blade(add(a,.038*side,.056,.023),add(a,.052*side,.019,-z),add(a,.098*side,.074,-.106),
          add(a,.051*side,-.042,.023),add(a,.086*side,.037,0),basalt,j)
    }
    ell(pad,.086,.048,.081,c,0x221821,0,8);
    // Digits flex back in flight and spread to support the animal on landing.
    for(let i=-1;i<=2;i++){
       const spur=i===2,X=spur?-.063:i*.041,R=spur?-.107:.147-.017*abs(i);
       const pull=tuck*(front?1.57:1.96);
       const ext=R*(1-pull),off=(spur?-.067:.06*i);
       const A=add(pad,side*X,.005,spur?-.017:.012);
       const B=add(pad,side*off,-.007-.036*fly,.57*ext);
       const C=add(pad,side*off*1.18,-.01-.065*fly,.768*ext);
       const D=add(pad,side*off*1.17,-.019-.095*fly,.981*ext);
       const E=add(pad,side*off*1.14,-toe,ext+.011-.044*fly);
       ridge([A,B,C],[.03,.026,.021],basalt,c,hornRoot,1,uX,6);
       ridge([C,D,E],[.021,.012,0],chert,tip,bone,1.25,uX,6,.07)
    }
 }
 function block(p,w,h,d,k,f=0,r=0,a=0){
    const c=cos(r),s=sin(r),ca=cos(a),sa=sin(a);
    const F=(x,y,z)=>{
       const Y=y*c-z*s,Z=z*c+y*s;
       return add(p,(x*ca+Z*sa)*.5,Y*.5,(Z*ca-x*sa)*.5)
    };
    const A=F(-w,h,d),B=F(w,h,d),C=F(w,-h,d),D=F(-w,-h,d);
    const E=F(-w,h,-d),G=F(w,h,-d),H=F(w,-h,-d),I=F(-w,-h,-d);
    quad(A,B,C,D,k,f);quad(G,E,I,H,k,f);
    quad(E,G,B,A,k,f);quad(D,C,H,I,k,f);
    quad(A,D,I,E,k,f);quad(C,B,G,H,k,f)
 }
 function ribbon(q,p,s){
    const t=q.t,fast=q.air*(.35+.65*q.speed),length=s>0?.472:.653;
    const dir=-q.bank*.31-.137;
    let top,low;
    for(let i=0;i<=14;i++){
       const u=i/14,w=t*8.22-u*10+s*.638;
       const x=s*.019+(dir+.073*sin(w*.56)+s*.101)*u;
       const y=-.038*u-(1-fast)*.092*u+.057*sin(w)*u+.077*fast*u;
       const z=-length*u*(.62+.38*fast);
       const a=add(p,x,y,z),v=.024-.008*u;
       const hi=add(a,.011*cos(w),v+.01*sin(w)*u,0);
       const lo=add(a,-.011*cos(w),-v+.01*sin(w)*u,i===14?.057:0);
       if(i){
          const k=i===12?gold:i===13?honey:(i%2===1?0xeb2022:0xf62c21);
          quad(top,hi,lo,low,k,.51,i===12?honey:0xff5827,.63);
          tube(top,hi,.0021,.0023,honey,gold,.83,.76,4)
       }
       top=hi;low=lo
    }
 }
 function tack(q){
    const a=q.air,t=q.t,v=q.speed;
    const leather=0x4d2423,velvet=0x9c3430,cloth=0x194054,blue=0x79cbd1;
    const y=q.mid+.226-.105*q.slope,z=-.113;
    const R=(x,u,w)=>P(x,y+u,z+w);
    // Conformal blanket, girth, stirrups and loose reins.
    const ridge=R(0,-.038,.017),rear=R(0,.041,-.144);
    for(let s of [-1,1]){
       const A=R(.134*s,-.045,.126),B=R(.148*s,-.087,-.151);
       const C=R(.209*s,-.213,.034),D=R(.182*s,-.168,-.182);
       const T=R(.209*s,-.268,-.122);
       const X=R(0,-.019,.12),Z=R(0,-.017,-.168);
       quad(A,B,Z,X,cloth,.17,ink,.17);
       quad(A,C,D,B,ink,.19,cloth,.34);
       tri(C,D,T,cloth,.32,cloth,0x0cbcd8,.31,.58);
       for(let [p,r] of [[A,C],[C,T],[T,D],[D,B],[B,Z]]){
          tube(p,r,.007,.006,brass,gold,.38,.53,5)
       }
       tube(R(s*.074,0,.083),R(s*.2,-.147,.082),.018,.015,leather,brass,.12,.23,6);
       tube(R(s*.189,-.109,.085),R(s*.189,-.278,.019),.016,.013,brass,leather,.31,.12,6);
       const badge=R(.213*s,-.182,-.105);
       gem(badge,.021,.044,.051,gold,.59);
       gem(add(badge,s*.013,0,0),.017,.027,.031,blue,.94);
       const bag=R(s*.123,-.085,-.128);
       block(bag,.086,.087,.118,leather,.19,.13);
       block(add(bag,0,.043,.003),.097,.029,.129,velvet,.24,.13);
       block(add(bag,0,.017,-.061),.022,.043,.014,gold,.48);
       const edge=R(s*.099,.038,-.131);
       tube(rear,edge,.018,.012,brass,honey,.3,.51);
       tube(edge,R(.084*s,.003,.091),.014,.013,velvet,gold,.36,.37);
       const a=skull(q,.163*s,-.047,.032),b=R(.108*s,.083,.104);
       const mid=lerp(a,b,.55);
       const loop=add(mid,s*.047,-.081+.02*sin(t*2.7+s),-.013);
       tube(a,loop,.0058,.0071,gold,leather,.52,.12,5);
       tube(loop,b,.0068,.0062,brass,honey,.3,.53,5);
       gem(a,.022,.023,.019,gold,.49);
       gem(add(a,.011*s,0,.007),.018,.014,.011,ice,.94)
    }
    block(ridge,.218,.086,.249,leather,.095);
    block(R(0,.008,.01),.202,.036,.233,velvet,.14);
    block(R(0,.056,-.116),.181,.101,.037,leather,.21,-.266);
    block(R(0,.089,-.126),.192,.02,.047,brass,.48,-.266);
    const key=R(0,.02,-.152);
    gem(key,.083,.09,.026,gold,.52);
    gem(add(key,0,0,-.015),.071,.071,.026,ink,.04);
    gem(add(key,0,0,-.028),.039,.058,.03,blue,.93);
    gem(add(key,0,0,-.046),.018,.038,.026,white,1.09);
    disc(key,.096,.109,blue,.16,.022);
    if(!q.ride||q.first)return;
    const k=clamp(7.45/q.scale,.968,1.183),lean=.143+.332*v+.144*burst;
    const bob=.005*sin(t*5.1)*a;
    const seat=R(0,.044,0);
    const at=(x,u,w)=>add(seat,x*k-.109*q.bank*u,u*k+bob,w*k+u*.31*lean);
    const ruby=0xdd2927,buck=0xa05931,boots=0x172337,skinTone=0xe69b67;
    const torso=at(0,.075,.013),face=at(0,.188,.023);
    block(torso,.118*k,.143*k,.091*k,cloth,.14,lean*.48);
    block(add(torso,0,-.026,-.046),.079*k,.092*k,.027,0x143854,.24,.088);
    block(add(torso,0,-.012,-.065),.049,.037,.016,blue,.89);
    block(add(torso,0,-.043,-.001),.134*k,.024,.098*k,buck,.14);
    for(let s of [-1,1]){
       const hip=at(s*.041,.004,.011),knee=at(s*.129,-.015,.072),foot=at(.158*s,-.106,.068);
       const salute=s===1?pow(sin(PI*a),2):0;
       const shoulder=at(s*.06,.125,.013),elbow=at(.094*s+.032*salute,.078+.124*salute,.049-.048*salute);
       const hand=R(.108*s+(.061+.031*sin(t*11))*salute,.084+.245*salute,.102-.101*salute);
       tube(hip,knee,.046,.034,0x31405a,boots,.17,.08,5,.91,null,true);
       tube(knee,foot,.035,.027,boots,buck,.11,.23,5,1,null,true);
       block(foot,.061,.046,.093,ink,.19);
       tube(add(foot,0,-.023,-.053),add(foot,0,-.023,.056),.007,.007,gold,honey,.32,.37,5);
       tube(shoulder,elbow,.028*k,.024*k,blue,cloth,.36,.26,6);
       tube(elbow,hand,.023,.017,leather,buck,.11,.29);
       block(hand,.039,.035,.04,boots,.21);
       block(shoulder,.049*k,.057,.074,brass,.31);
       tube(add(shoulder,0,0,-.043),at(-s*.044,.04,-.047),.007,.008,gold,buck,.45,.15,5)
    }
    const yaw=.23*q.sa-.157*q.bank;
    const F=(x,h,d)=>add(face,k*(cos(yaw)*x+sin(yaw)*d),k*h,k*(cos(yaw)*d-sin(yaw)*x));
    function hat(x,u,w,dx,dy,dz,c,e=.15){block(F(x,u,w),k*dx,k*dy,k*dz,c,e,0,yaw)}
    hat(0,0,0,.115,.108,.107,skinTone,.23);
    hat(0,.042,-.004,.129,.068,.124,boots);
    hat(0,.012,-.049,.123,.071,.046,ink);
    for(let s of [-1,1]){
       hat(s*.059,.003,-.007,.023,.055,.095,0x352330);
       hat(.064*s,.009,-.003,.013,.021,.126,gold,.43);
       hat(.031*s,.008,.058,.064,.042,.016,brass,.42);
       hat(.031*s,.009,.069,.049,.027,.01,0x39daff,.71)
    }
    hat(0,.012,-.071,.134,.021,.01,gold,.54);
    hat(0,.073,-.021,.041,.038,.063,lava,.39);
    hat(0,.1,-.041,.067,.041,.063,dark,.19);
    hat(0,.102,-.065,.048,.019,.038,ink,.1);
    const scarf=at(0,.132,.019);
    block(scarf,k*.14,k*.051,k*.126,ruby,.44);
    block(add(scarf,0,.019,0),k*.149,k*.021,k*.13,0xfe4222,.53);
    for(let s of [-1,1])ribbon(q,add(scarf,0,.013,-k*.049),s)
 }
 // One curved leading spar, a thumb and six swept fingers on each side.
 // Each pair of neighbours bounds one billowing sheet of skin. Endpoints
 // and finger joints are shared with the bone meshes, including folded poses.
 const raysAt=[
    // Outer reach, height, sweep, folded height and folded sweep.
    [2.177,.028,-.602,-.254,-1.294],
    [1.906,-.169,-1.035,-.313,-1.083],
    [1.548,-.304,-1.294,-.354,-.87],
    [1.151,-.354,-1.349,-.397,-.638],
    [.783,-.339,-1.197,-.317,-.507],
    [.458,-.302,-.985,-.269,-.397],
    [.126,-.092,-.574,-.094,-.408]
 ];
 function webPoint(p,u,v,shadow){
    const i=stream.n++,i3=i*3,i4=i*4,A=stream.p,B=stream.c;
    A[i3]=p[0];A[i3+1]=p[1];A[i3+2]=p[2];
    // Negative alpha identifies the membrane. The remaining channels hold
    // material coordinates, independent of the animated world positions.
    B[i4]=u;B[i4+1]=v;B[i4+2]=shadow;B[i4+3]=-1
 }
 function wing(s,wall){
    const q=pose,h=q.mid+.112,flex=q.power,glide=q.glide,fast=q.speed;
    const at=q.beat+.064*s,lean=s*q.bank;
    const air=q.air,open=q.mount?ease(.012,.886,air):1;
    const tuck=clamp(wall*.87+.08*fold,0,.94);
    const beat=sin(at-.12),wristBeat=sin(at-.53),tipBeat=sin(at-1.157);
    const reset=max(0,cos(at-.85))*flex,stroke=max(0,-cos(at-.69))*flex;
    const arch=.085*sin(q.t*1.72+.48*s);
    const spar=pelt(0x262431),ridgeTint=pelt(blueIron);
    // Rotate the leading arm about the shoulder. The wrist leads the tips
    // down on the power stroke and bends back against the air on recovery.
    const ar=.285+.475*flex*beat+.206*tuck+.164*q.alarm+.13*glide;
    const fore=.226+.535*flex*wristBeat-.233*glide+.472*tuck+.165*q.alarm;
    const rake=.165*fast+.139*glide+.272*tuck+.123*reset-.091*stroke;
    // Start cupping the wing before reaching the landing surface. Project
    // into the banked frame so the inside wing also clears during a turn.
    function A(x,y,z){
       const Y=h+y+q.slope*z*.33;
       const low=q.mid+(.084-q.room-q.mid-s*x*q.sn)/q.cs;
       const d=Y-low;
       if(d>.32)return P(x*s,Y,z);
       const pad=.32/(1+(.32-d)*3.125);
       const fold=max(0,pad-d)*.236;
       return P(x*s*(1-min(.234,fold)),low+pad,z-fold)
    }
    const root=A(.165,-.065,.096);
    const hinge=lerp(A(.318,.067,-.347),A(.19+.392*cos(ar)*(1-.44*tuck),.392*sin(ar)-.053,-.226-rake*.3),open);
    const elbowX=abs(hinge[0]),elbowY=hinge[1]-h;
    const knuckle=A(elbowX+.47*cos(fore)*(1-.45*tuck-.15*reset),elbowY+.47*sin(fore)+.092+.057*lean+.114*sin(PI*air),.235-rake+.04*flex*cos(at-.33));
    const wrist=lerp(A(.32+.026*beat,.635+.027*sin(q.t*1.9)-.08*q.intro,.063),knuckle,open);
    const arm=add(lerp(root,hinge,.57),.012*s,.023,.028);
    ridge([root,arm,hinge],[.118,.092,.074],basalt,ridgeTint,spar,1.07,uY,8);
    ridge([hinge,lerp(hinge,wrist,.56),wrist],[.071,.049,.061],spar,ridgeTint,basalt,1.17,uX,9);
    ell(wrist,.079,.068,.084,ridgeTint,basalt,0,8);
    ell(hinge,.081,.079,.096,spar,basalt,0,7);
    const thumb=add(wrist,s*.021,.159-.036*glide,.149);
    ridge([wrist,add(wrist,.027*s,.108,.031),thumb],[.052,.026,0],hornRoot,chert,tip,1.16,uX,7);
    spike(hinge,add(hinge,s*.127,.036,-.208),.053,[s*.015,-.019,.008],soot,slate,chert);
    for(let i=0;i<4;i++){
       const u=i*.204+.041,p=lerp(hinge,wrist,u);
       const a=add(p,.057*s,.013,.013),b=lerp(hinge,wrist,u+.215);
       blade(add(p,-.03*s,.031,.02),a,add(b,.082*s,.062,-.074),add(b,-.016*s,.044,.025),add(p,.047*s,.077,.036),basalt,ridgeTint)
    }
    const dials=[],m=8,across=7;
    for(let i=0;i<raysAt.length;i++){
       const [x,y,z,fy,fz]=raysAt[i],frac=i/6,u=ease(.113,1.81,x),outer=1-frac;
       const angle=.618*flex*tipBeat-.24*reset-.19*tuck;
       const dist=x-1.01;
       const reach=((dist>0?1.01+dist*cos(angle):x)*(1-.127*reset*u-.35*tuck)-(q.mount?0:.082*glide*u));
       const yy=y*(1-.57*fast-.65*glide)+.325*flex*wristBeat*u+
          (.764*flex*tipBeat-.123*glide+.162*tuck+.103*lean+arch*(.55+.29*glide))*u+
          .122*flex*sin(at-1.3-.147*i)*(1-u)*sin(PI*frac);
       const flight=A(reach,yy,z-rake*(.13+.86*u)-.115*reset*u+.158*stroke*u+.047*flex*cos(at-.32*i));
       const folded=A(.14+.268*outer+.037*sin(PI*frac),fy,fz);
       const end=lerp(folded,flight,open),joint=[];
       for(let j=0;j<=m;j++){
          const v=j/m,g=sin(v*PI);
          let P0;
          if(!j)P0=wrist;
          else if(j===m)P0=end;
          else if(i===6)P0=v<=.5?lerp(wrist,hinge,2*v):lerp(hinge,end,2*v-1);
          else{
             const a=lerp(wrist,end,v),bend=sin(v*PI*1.13)*g;
             const billow=.099+.038*sin(PI*frac)+.054*flex*cos(at-1.38-v)-.046*glide;
             P0=add(a,s*g*(open*(.093*outer-.047*frac)+.112*(1-open)),
                g*billow+.047*open*bend+.078*flex*g*u*sin(at-.081-v),
                g*mix(-.058,.195*outer-.044,open)+bend*.043);
          }
          joint.push(P0)
       }
       dials.push(joint);
       const wide=i===0?.052:i===6?.023:.033-.0024*i;
       const radii=joint.map((_,j)=>wide*(1-j/m*.893)*(j===3||j===6?1.123:1));
       if(i!==6)ridge(joint,radii,spar,i?0x412833:slate,0x210f18,.92,uY,6);
       else tube(hinge,end,.032,.021,basalt,soot,0,0,7);
       if(i<6){
          const R=joint[m-1],T=lerp(R,end,1.302);
          const point=add(T,.008*s,.012,-.024);
          // Limit the last centimetres of the spur, not the skin. The
          // tip-to-tip measurement includes both horns in a level glide.
          if(!i&&q.mount)point[0]=s*min(wingspan/(2*flightSize),abs(point[0]));
          spike(lerp(R,end,.766),point,i?.012:.022,[0,.001,-.008],soot,chert,tip);
          if(!i)for(let j=2;j<=5;j+=3){
             const a=joint[j];
             spike(a,add(a,.092*s,.073,.009),.022,[.01*s,.004,-.013],spar,hornRoot,chert)
          }
       }
    }
    for(let i=0;i<6;i++){
       const a=dials[i],b=dials[i+1];
       let prev;
       const shade=.986-.266*(i/5)+.044*cos(i*7);
       for(let j=0;j<=m;j++){
          const v=j/m,last=j===m,row=[];
          for(let k=0;k<=across;k++){
             const u=k/across;
             if(!j||!k||k===across){row.push(k===across?b[j]:a[j]);continue}
             const sine=sin(PI*u),pull=(i===5?.21:.119)*pow(v,3.58)*pow(sine,.739);
             const fray=last&&((k===2&&i%2===0)||(k===5&&i===3))?.027:0;
             const point=lerp(lerp(a[j],b[j],u),wrist,pull+fray);
             const tension=sine*(sin(PI*v)*(.066+.028*flex*sin(at-1.64-1.72*v))+.024*v);
             const flutter=.018*sine*v*v*sin(q.t*4.6+1.52*i+2.3*u);
             row.push(add(point,s*(1-open)*.88*tension,tension+flutter,
                       (.42-.17*fast)*tension+.011*sin(PI*4*u)*v*v))
          }
          if(j){
             const vertex=(line,k,l)=>webPoint(line[k],k/across,l/m,shade);
             for(let k=0;k<across;k++){
                vertex(prev,k,j-1);vertex(row,k,j);vertex(row,k+1,j);
                if(j>1){vertex(prev,k,j-1);vertex(row,k+1,j);vertex(prev,k+1,j-1)}
             }
          }
          prev=row
       }
    }
    const hip=A(.088,-.199,-.392);
    quad(root,hinge,dials[6][m],hip,soot,.06,0x381527,.06)
 }
 const roomCheck=new WeakMap();
 function wingRoom(n,q){
    let state=roomCheck.get(n),t=q.t;
    if(!state||t<state.last){
       state={last:t,next:t,now:[0,0,0],to:[0,0,0],fresh:true};roomCheck.set(n,state)
    }
    if(t>=state.next){
       state.next=t+.175;
       const h=q.scale,c=cos(n.a),s=sin(n.a),p=V(n.x,n.y+h*.6,n.z),dir=V();
       // Local Y is relative to a shoulder. Limit to solid scenery, not traffic.
       function lane(x,y,z){
          dir.set(x*c+z*s,y,z*c-x*s);
          const d=dir.length()*h,r=scanRay(p,dir.normalize(),d,false);
          return r.o&&(r.o.b||r.o.terrain)?clamp((1-(r.d-1.7)/d)*1.87,0,1.17):0
       }
       for(let a=0;a<2;a++){
          const u=a?1:-1;
          state.to[a]=max(lane(u*2.04,.391,-.205),lane(u*1.851,-.12,-.325),lane(u*1.327,-.413,-.474),lane(u*1.38,.371,-.763),lane(u*.964,.71,-1.125))
       }
       p.y=n.y+h*.23;
       state.to[2]=max(lane(-1.136,-.24,-1.24),lane(-.83,.13,-1.45),lane(.796,.36,-1.249));
       if(state.fresh){state.now=state.to.slice();state.fresh=false}
    }
    for(let i=0;i<3;i++)state.now[i]=damp(state.now[i],state.to[i],state.now[i]<state.to[i]?10:4.5,t-state.last);
    state.last=t;return state.now
 }
 function draw(n){
    if(!n||n.dead)return;
    const slot=n.mount?1:0,h=n.height||(slot?groundSize:adult);
    if(!instanceSlots[slot]){
       plumeFx={value:new T.Vector4()};
       instanceSlots[slot]={skin:batch(65536,false),fire:batch(1200,true),plumeFx}
    }
    ({skin,fire,plumeFx}=instanceSlots[slot]);
    skin.n=fire.n=colCount=0;stream=skin;
    const q=pose=shape(n),d=hypot(camera.position.x-n.x,camera.position.y-n.y-h*.56,camera.position.z-n.z);
    phase=n.phase>1;clock=q.t;molt=q.flare;charge=q.alarm;burst=q.release;
    fold=q.first?0:clamp(1.58-d/h*Math.tan(camera.fov*PI/360)*camera.aspect);
    mat.makeRotationY(n.a).multiply(mountRoll.makeRotationZ(q.turn));
    mat.scale(look.set(h,h,h));
    const offset=h*q.pivot*q.sn;
    mat.setPosition(n.x+cos(n.a)*offset,n.y+h*q.pivot*(1-q.cs),n.z-sin(n.a)*offset);
    const c=cos(n.a),s=sin(n.a),e=camera.matrixWorld.elements;
    const basis=(v,i)=>{
       const X=e[i]*c-e[i+2]*s,Y=e[i+1],Z=e[i]*s+e[i+2]*c;
       return v.set(q.cs*X+q.sn*Y,q.cs*Y-q.sn*X,Z)
    };
    basis(camX,0);basis(camY,4);basis(fwd,8);
    plumeFx.value.set(clock,phase?1:0,max(charge,burst,molt),q.hurt*.59);
    const roomSide=wingRoom(n,q);
    body(roomSide[2]);
    for(let a of [-1,1]){
       const near=roomSide[a>0?1:0];
       claws(a,false,near);claws(a,true,near);wing(a,near)
    }
    head();
    if(q.mount)tack(q);
    submit(skin);submit(fire)
 }
 return {draw,muzzle,features,advance,adult,groundSize,flightSize,wingspan}
})();
