 function wakeLine(c,s,speed){
   // Fixed-distance samples retain a turn after the helm straightens. The foam uses
   // the water surface rather than the banked deck, including shallow dam spillways.
   const x=c.x,z=c.z,sign=c.sp<0?-1:1,co=cos(c.a),si=sin(c.a);
   const nMax=24,step=.833,flow=currentAt(x,z);
   if(!s.wake)s.wake={p:new Float32Array(nMax*5),i:0,n:0,time:sim,sign};
   const q=s.wake,p=q.p;
   if(speed<.028||(!overWater(x,z)&&flow.h<.141)){q.n=0;return}
   let at=q.i*5;
   if(!q.n||q.sign!==sign||hypot(x-p[at],z-p[at+1])>11||sim-q.time>.7){
      q.n=1;q.i=0;q.sign=sign;at=0;
      p[at]=x;p[at+1]=z;p[at+2]=co;p[at+3]=si;p[at+4]=sim
   }
   q.time=sim;
   const X=p[at],Z=p[at+1],C=p[at+2],S=p[at+3],t=p[at+4],d=hypot(x-X,z-Z);
   for(let j=1;j<=nMax&&j*step<=d;j++){
      const k=j*step/d;
      q.i=(q.i+1)%nMax;q.n=min(q.n+1,nMax);at=q.i*5;
      p[at]=mix(X,x,k);p[at+1]=mix(Z,z,k);p[at+2]=mix(C,co,k);p[at+3]=mix(S,si,k);p[at+4]=mix(t,sim,k)
   }
   // The oldest point is discarded with distance or time, whichever comes first.
   const count=q.n,fade=clamp(speed*3.28),travel=hypot(x-p[q.i*5],z-p[q.i*5+1]);
   const strength=clamp(speed*1.277),length=min(nMax*step,2.1+speed*17.576);
   beginWater();
   for(let k of both)for(let lane=0;lane<2;lane++){
     let px=0,py=0,pz=0,ux=0,uz=0,prevTime=0,prevLife=0;
     for(let j=0;j<=count;j++){
        const i=((q.i+nMax+1-j)%nMax)*5;
        const dist=j?travel+(j-1)*step:0,age=j?sim-p[i+4]:0;
        const t=clamp(max(dist/length,age/1.26));
        const cx=j?p[i]:x,cz=j?p[i+1]:z,tx=j?p[i+2]:co,tz=j?p[i+3]:si;
        const wiggle=(.018+.012*t*dist)*sin(cx*2.71+cz*2.04+k+sim*5.37);
        const side=k*(lane===0?1.211+dist*(.347-.062*strength)+wiggle:.715+dist*.043+wiggle*2.57);
        const offset=sign>0?(lane===0?.13:2.324):(lane===0?-.15:-1.248);
        const xx=cx+tx*side-tz*offset,zz=cz+tz*side+tx*offset;
        const h=washLevel(xx,zz);
        const y=h+.044+.021*sin(xx*.87+zz*.662+sim*1.48);
        const width=lane===0?.27+.082*dist+.181*strength:.329+.092*dist+.088*strength;
        const life=h<-.32?0:fade*(lane===0?min(.867,dist*.627+.147):.931*(1-.248*t))*(.637+.43*strength);
        if(j&&life>0&&prevLife>0)waterPatch(px,py,pz,ux,uz,prevTime,prevLife,xx,y,zz,tx*width,tz*width,t,life);
        px=xx;py=y;pz=zz;ux=tx*width;uz=tz*width;prevTime=t;prevLife=life;
        if(t>=1)break;
        if(lane===1&&j<7&&life>.186&&j%2===1)
           billboard(xx,y+.066,zz,.718+.954*speed,foam,life*.54,0,j*.42+sim*.713,.1,.375)
     }
   }
   endWater();
   const Y=washLevel(x,z);
   trs(stage,x,Y,z,1,1,1,-c.a);
   for(let k of both){
      for(let j=0;j<13;j++){
         const seed=sin(j*17.689+k*4.39),a=(sim*(1.671+.58*speed+seed*.211)+j*.35161+k*.245+1)%1;
         const r=(.044+.044*seed+.057*(1-a))*fade;
         const xx=k*(1.173+a*(.494+.488*speed+seed*.315)),yy=.047+fade*(.031+a*(1-a)*(1.14+speed*1.17+seed*.947)*(1-.419*k*s.turn)*(1+.31*(s.ride?.crest||0)));
         const zz=sign*(-.808+a*(2.04+speed*1.754))+.263*sin(j*3.723)+seed*.211;
         model(stage,xx,yy,zz,r,.057*fade+r*.343,(.061+.079*(1-a))*fade,j%3?foam:0x81e8ed,5,k*.368,(a-.5)*.97,k*.21,ridges);
         if(j%3===0){
           point.set(xx,yy,zz).applyMatrix4(stage);
           billboard(point.x,point.y,point.z,.544+speed*.854,foam,fade*.58*(1-a),0,sim+j,.071,.687)
         }
      }
   }
 }
 function boat(c,s,hp,level,drive,n){
   const speed=clamp(abs(c.sp||0)/27),turn=s.turn,spin=s.phase;
   const wave=.5+.5*sin(sim*6+s.seed);
   if(!level&&drive){
      head(-.44,1.492,.073,orange,player,1,turn);
      if(c.passenger)head(.449,1.492,.073,orange,c.passenger,1,turn);
      local(-.444,1.124,-.318,.317,.049,.049,steel,5,0,0,-turn*.826);
      wakeLine(c,s,speed)
   }
   if(level===2)return;
   for(let k of both){
      const x=k*.779,az=-turn*.423,z=2.427;
      const lossy=k>0&&hp<.53;
      local(x,.378,z,.461,.756,.572,lossy?soot:ink,4,az,.027,lossy?.106:0,wheel);
      local(x,.568,z,.531,.226,.619,lossy?edge:carbon,5,az,.038,lossy?.129:0,wheel);
      if(level||typeof GaragePlus==='undefined'){
         local(x,.891,z-.032,.619,.438,.677,lossy?edge:carbon,5,az,.054,lossy?.157:0,wheel)
      }
      const xx=x+sin(az)*.302,zz=z+cos(az)*.302;
      local(xx,.922,zz,.367,.079,.075,lossy?brick:gold,5,az);
      local(xx,.271,zz,.393,.095,.41,edge,4,az,HPI,0,wheel);
      const light=lossy?0x612a23:drive?cyan:mint;
      local(x+sin(az)*.364,.271,z+cos(az)*.364,.259,.041,.249,light,7,az,HPI,0,wheel);
      if(!level){
        local(x,1.093,z-.011,.41,.054,.462,lossy?soot:edge,5,az);
        for(let j=-1;j<2;j++){
          const off=.053+.081*j;
          local(x+sin(az)*off,1.124,z+cos(az)*off,.323,.025,.041,ink,4,az)
        }
        for(let j=0;j<2;j++)local(x+sin(az)*.399,.265,z+cos(az)*.399,.059,.24,.029,carbon,4,az,0,spin*1.91+j*HPI);
        local(x,.687,z+.002,.559,.054,.632,lossy?soot:aqua,5,az,0,0,wheel);
        if(!lossy)glowAt(xx,.26,zz+.097,.483+speed*.42,light,.116+n*.653)
      }
      const blink=k<0?red:cyan;
      local(k*1.127,1.029,-.348,.109,.073,.194,hp<.29&&k>0?ink:blink,hp<.29&&k>0?4:7);
      if(!level&&(!lossy||k<0))glowAt(k*1.151,1.069,-.347,.714,blink,n*.807)
   }
   if(!level&&hp>=.53)glowAt(.916,1.886,1.415,.801,warm,(.149+.709*n)*(.67+wave*.33))
 }
