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
 function advance(n,dt,speed,vy,bank,air=1,wing=null){
    const v=n.flight||(n.flight={at:1.23,rise:0,glide:0,bank:0,trail:0,cruise:0});
    const up=clamp(vy/(n.mount?15:6),-1,1);
    // A shallow loss of altitude is enough for the stretched gliding pose.
    // The tip keeps flexing in the wind, but the power stroke and its sound stop.
    const glide=ease(.15,n.mount?1.52:1.82,-vy)*ease(.065,.6,air);
    v.glide=wing?wing.glide:damp(v.glide,glide,glide>v.glide?6.4:4.6,dt);
    v.rise=damp(v.rise,up,4.5,dt);
    v.cruise=damp(v.cruise,clamp(speed),3.5,dt);
    v.bank=damp(v.bank,clamp(bank,-1,1),4.75,dt);
    v.trail=damp(v.trail,v.bank,2.86,dt);
    if(wing){
       v.at=wing.at;v.coast=wing.coast;
       const pulse=wing.pulse;wing.pulse=false;
       return pulse&&air>.13
    }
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
    const lift=-(ride?.073:.044)*sin(beat-.78)*power+.012*air*sin(1.78*t)+.052*flare-.028*intro+.009*cos(2.73*t);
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
