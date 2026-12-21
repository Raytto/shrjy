 // Laochengren Road crossing. The two inverted lily membranes flank the shipping channel.
 function lily(o,x,z,y,side){
   const h=3.86,N=16,R=2.633;
   const stalk=piece(null,'pole',x,y+h*.5,z,.385,h,.385,ash,4,.0,.22);
   o.footRails.push(stalk);
   const cyl=(yy,w,hh,d,c,t=0)=>form(stalk,x,yy,z,w,hh,d,c,t,0,0,0,1,1,1,pillars);
   cyl(y+.196,1.05,.379,1.065,ink,4);
   cyl(y+.419,.982,.078,.979,0xffec9c,7);
   cyl(y+.52,.693,.148,.688,0xd7c59d);
   const radial=(a,s)=>[x+s*cos(a),z+s*sin(a)];
   const radius=t=>.198+.188*t+2.247*pow(t,2.21);
   let joints=[0,.36,.61,.79,.915,1];
   for(let k=0;k<N;k++){
      let a=TAU*k/N+.137*side,tw=HPI-a;
      for(let i=0;i<joints.length-1;i++){
        const b=joints[i],c=joints[i+1],r0=radius(b),r1=radius(c),t=(b+c)*.5;
        const dh=h*(c-b),dr=r1-r0,pitch=atan2(dr,dh);
        const [ax,az]=radial(a,(r0+r1)*.5);
        form(stalk,ax,y+h*t,az,2.065*r1*Math.tan(PI/N),hypot(dr,dh)+.038,.061,(k+i)%3===0?0xeadbc6:0xfff7e5,0,tw,pitch);
        if(k%2===0){
          const [ux,uz]=radial(a,(r0+r1)*.5+.051);
          form(stalk,ux,y+h*t-.025,uz,.036,hypot(dr,dh)+.063,.029,0xffe6aa,7,tw,pitch)
        }
      }
      const [ax,az]=radial(a,R-.008);
      form(stalk,ax,y+h+.015,az,2.026*R*Math.tan(PI/N),.085,.076,0x394651,4,tw)
   }
   // Tension wheel seen from the roofs and from a low flying aircraft.
   cyl(y+h-.054,R*1.989,.066,R*1.989,0xe9d9c1);
   cyl(y+h+.04,.39,.126,.39,slate);
   for(let j=0;j<4;j++){
      const a=j*PI/4+.137*side;
      form(stalk,x,y+h+.026,z,2*R,.047,.046,0x3d4349,4,-a)
   }
   for(let i=0;i<8;i++){
      const a=(i+.5)*PI/4+.137*side,[u,v]=radial(a,R*.623);
      form(stalk,u,y+h+.019,v,R*.514,.021,.032,0xa69280,4,HPI-a)
   }
   const s=piece(null,'pole',x,y*.5-.505,z,.813,y-.209,.834,0xabb5b2,48,0,.07,1,1,1,pillars);
   o.footRails.push(s);
   form(s,x,y-.623,z,1.276,.811,1.353,0xd2d8d2,48,.073,0,0,1,1,1,pillars)
 }
 function footbridge(){
   const N=46,profile=[];
   const widen=(y,k)=>(1+cos(PI*clamp(abs(y-k)/21)))*.5;
   for(let i=0;i<=N;i++){
     let v=i<15?174+37*i/15:i<=31?211+59*(i-15)/16:270+54*(i-31)/15;
     let u=1475-.025*(v-158)-6*sin((v-165)*TAU/159);
     let [x,z]=map(u,v),t=clamp(min(i,N-i)/15),y=.063+4.12*(t-.093*sin(TAU*t)/TAU);
     const w=3.194+2.073*(widen(v,205)+widen(v,277));
     profile.push({x,y,z,w})
   }
   const edges=[];
   for(let i=0;i<=N;i++){
      const q=profile[i],prev=profile[max(0,i-1)],next=profile[min(N,i+1)];
      const a=atan2(next.z-prev.z,next.x-prev.x);
      edges.push([-1,1].map(s=>[q.x-s*sin(a)*(q.w*.5-.093),q.z+s*cos(a)*(q.w*.5-.093)]))
   }
   for(let i=0;i<N;i++){
     let a=profile[i],b=profile[i+1],x=(a.x+b.x)/2,z=(a.z+b.z)/2,y=(a.y+b.y)/2,w=(a.w+b.w)/2;
     const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y,len=hypot(dx,dz),beam=hypot(dx,dy,dz),angle=atan2(dz,dx),rise=atan2(dy,len);
     let o=footDeck(x,z,angle,len+.095,w-.018,y);
     o.footRails=o.footRails||[];
     form(o,x,y-.138,z,beam+.088,.267,w+.095,i%3===2?0xd7cec2:0xddd6ca,48,-angle,0,rise);
     form(o,x,y-.304,z,beam+.063,.141,w-.179,0x647782,4,-angle,0,rise);
     // Lit edge ribbons, dark steel handrails and inset blue pavement lights.
     for(let k=0;k<2;k++){
       const [x0,z0]=edges[i][k],[x1,z1]=edges[i+1][k];
       const h=hypot(x1-x0,z1-z0),r=atan2(z1-z0,x1-x0),v=atan2(dy,h);
       const cx=(x0+x1)/2,cz=(z0+z1)/2,sl=hypot(h,dy);
       const rail=anchor(null,'pole',cx,y+.529,cz,abs(cos(r))*(h+.038)+abs(sin(r))*.081,.975,abs(sin(r))*(h+.038)+abs(cos(r))*.081,0x98a7ad);
       o.footRails.push(rail);
       // Keep the collision solid but leave the river visible between the three rails.
       const q=(parent,Y,W,H,D,C,T=4)=>form(parent,cx,y+Y,cz,W,H,D,C,T,-r,0,v);
       q(o,-.176,sl+.072,.139,.434,0xffe2a3,7);
       q(rail,.058,sl+.036,.147,.164,0x727880);
       q(rail,.547,sl+.053,.046,.059,0x8c9ba4);
       q(rail,1.036,sl+.051,.074,.116,ink);
       q(rail,.962,sl+.036,.053,.091,0xffe4a8,7);
       if(i%2===0)form(rail,x0,a.y+.528,z0,.112,1.042,.127,slate,4,-r);
       if(i%2===0||w>4){
         const c=k===0?.685:.318;
         form(o,x+(cx-x)*c,y+.016,z+(cz-z)*c,.113,.025,.117,0x67d8fa,7,-angle,0,rise);
       }
     }
     if(i===12||i===32){
       const s=i===12?1:-1;
       lily(o,x+s*1.023,z,y,s)
     }
   }
   let first=profile[0],last=profile[N];
   panel(first.x+2.825,first.z+.024,PI+.123,2.148,138,1.509,blue);
   panel(last.x-2.986,last.z-.373,.071,1.592,139,1.54,ink)
 }
