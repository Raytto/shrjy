 // The arena shell has three changing pitches above the glass foyer. The
 // upper seams and the graphic ribbons are children of their own removable bay.
 function performanceCentre(){
   const b=at('成都金融城演艺中心',1335.4,147.61,148,152,46.6,4);
   const N=40,T=TAU/N,hw=Math.tan(T*.5),sx=74/76;
   shadeCurve(b,9,.99,43.72,11.93,.711);
   b.storeys=6;b.frame=silver;b.tex=438;
   const profile=(a,r)=>[sx*sin(a)*r,cos(a)*r];
   for(let i=0;i<N;i++){
      const a=i*T,s=sin(a),c=cos(a),yaw=atan2(s,sx*c),S=sin(yaw),C=cos(yaw),q=2*hw*hypot(sx*c,s);
      const put=(l,key,r,y,w,h,d,color,t=4,u=1,v=1)=>{
         const [x,z]=profile(a,r);return blockAt(b,l,key,x,y,z,w,h,d,color,t,yaw,u,v)
      };
      const rim=(o,r,y,w,h,d,color,t=4,tilt=0)=>{
         const [x,z]=profile(a,r);band(b,o,x,y,z,w,h,d,color,t,yaw,tilt)
      };
      const lit=(o,r,y,w,h,d,day,night)=>{
         const [x,z]=profile(a,r);tintRibbon(b,o,x,y,z,w,h,d,yaw,day,night)
      };
      const door=min(i,N-i)<=1||abs(i-30)<=1||i===10,r=54.261,w=q*r;
      const p=door?put(0,'lintel',r,8.977,w+.061,5.881,.901,ink):
          put(0,'wall',r,5.95,w+.144,11.92,.917,0xfdfbf7,437,1,.75);
      rim(p,r+.313,10.43,w+.274,2.56,.912,ink);
      rim(p,r+.522,11.74,w+.299,.429,1.487,pale,48);
      rim(p,r+.427,8.88,w+.235,.496,.872,slate,5);
      if(!door){
        rim(p,r+.271,.628,w+.19,1.26,.823,pale,48);
        rim(p,r+.412,4.72,w+.128,.372,.661,silver,5);
        const [x,z]=profile(a,r+.421);
        band(b,p,x-w*.5*C,4.51,z+w*.5*S,.42,9.015,.696,silver,5,yaw)
      }
      if(door||i%3===0)lit(p,r+.996,8.55,w-.09,.098,.216,snow,ice);
      for(let j=1;j<4;j++){
         const [r0,r1,y0,y1]=[[0,0,0,0],[54.34,62.8,11.9,21.08],[61.34,69.13,21.08,30.94],[67.73,75.35,30.94,40.96]][j];
         const L=y1-y0,Y=(y1+y0)*.5,R=(r1+r0)*.5,W=q*r1,tilt=atan2((r1-r0)*hypot(s*sx,c),L);
         const part=put(j,'wall',r0-.356,Y,q*r0+.17,L+.045,1.244,j===1?slate:0x91a3b1,5);
         // Roof pitch and cassette joints are visible in a close street view.
         rim(part,R+.092,Y-.036,W+.305,L/cos(tilt)+.33,1.271,j===1?0xc5cdd3:j===2?0xe1e7eb:0xf7f8ef,438,tilt);
         rim(part,r0+.762,y0+.568,q*(r0+.75)+.36,.832,2.12,ink,5);
         rim(part,r0+.159,y0+.058,q*r0+1.117,.58,3.974,0x334957,4);
         lit(part,r0+2.016,y0+.88,q*(r0+1.92)+.036,.249,.335,j===2?0xe9dbc1:0xa2b9c3,j===2?0xffac67:0x76e3ff);
         if(j===1)rim(part,r0-.543,11.764,q*r0+.078,.47,2.971,ink,4);
         if(j===3){
            rim(part,75.014,40.742,W+.167,.688,1.929,edge,5);
            rim(part,72.437,41.348,W+.183,1.104,6.628,slate);
            lit(part,75.69,41.124,W+.059,.192,.182,frost,ice);
         }
         if(j===2&&(i>=27&&i<=33||i<2||i===39)){
            rim(part,R+1.253,Y+.046,W-.147,6.978,.082,0xfdfcf8,197,tilt)
         }
         if(j===2&&i%2===0)lit(part,R-1.544,Y-.841,q*R*.74,.256,.219,0xf4eadf,0x87cdff)
      }
      // Three aisles run between blocks of raked seating, leaving a clear plaza axis.
      if(i%10<=1||i%10>=9||abs(i-20)<7)continue;
      for(let j=0;j<5;j++){
         const r=29.8+j*3.78,w=q*r-.233,H=1.42+1.195*j;
         const p=put(0,'wall',r,H*.5,w,H,3.714,ink);
         rim(p,r,H+.134,w,.25,3.691,0x617086);
         for(let t=0;t<2;t++){
            const pulse=(i+t)%4===0;
            rim(p,r+(t-.5)*1.576,H+.503+.229*t,w-.271,.642,1.132,pulse?0xa34e5c:0x5a7394);
            rim(p,r+(t-.5)*1.576+.21,H+.846+.229*t,w-.29,.66,.223,pulse?0xc35761:0x4473ab)
         }
      }
   }
   // Level public access, through both the southern and the avenue entrances.
   for(let side of [0,3,1]){
      const yaw=side*HPI,x=sin(yaw)*sx*59.43,z=cos(yaw)*59.43,W=side===1?8.187:23.72;
      const p=blockAt(b,0,'trim',x,6.514,z,W,.616,11.86,0x78979e,6,yaw);
      const trim=(d,y,w,h,D,c,t=4)=>band(b,p,x+sin(yaw)*d,y,z+cos(yaw)*d,w,h,D,c,t,yaw);
      trim(5.75,6.522,W+.281,1.337,.619,silver,5);
      trim(6.104,6.096,W-.171,.193,.284,warm,7);
      trim(2.82,6.044,W-.264,.191,.564,ink);
      for(let s of [-1,1]){
         const X=x+s*(W*.5-.648)*cos(yaw)+sin(yaw)*4.31,Z=z-s*(W*.5-.648)*sin(yaw)+cos(yaw)*4.31;
         const o=blockAt(b,0,'wall',X,3.102,Z,.421,6.211,.442,edge,5,yaw);
         band(b,o,X,.518,Z,.754,1.034,.793,pale,48,yaw);
         tintRibbon(b,o,X+.263*sin(yaw),3.617,Z+.263*cos(yaw),.137,4.724,.217,yaw,warm,0xffc473)
      }
      boardAt(b,0,x+sin(yaw)*5.68,side===1?7.366:7.911,z+cos(yaw)*5.68,side===1?8.25:18.68,side===1?1.47:2.61,161,yaw,ink)
   }
   // A shallow silver drum roof, plated in short chords, with sweeping seams.
   const step=5.28,tops=[];
   for(let i=-13;i<=13;i++){
      const x=i*step,L=2*76*sqrt(max(.021,1-((abs(x)+2.016)/74.1)**2)),n=ceil(L/16.74),W=L/n;
      for(let k=0;k<n;k++){
         const z=(k+.5-n*.5)*W,r2=((abs(x)+step*.5)/74)**2+((abs(z)+W*.5)/76)**2;
         const H=46.19-4.56*r2,p=blockAt(b,3,'floor',x,H-.511,z,step+.023,1.022,W+.033,0x8497a6,5);
         tops.push({x,z,p})
      }
   }
   const nearest=(x,z)=>{
      let best=null,d=1e9;
      for(let t of tops){let q=(t.x-x)**2+(t.z-z)**2;if(q<d){d=q;best=t}}
      return best.p
   };
   const plate=(j,k)=>{const a=(j+.5)*T,r=k*.249;
      return [74.082*r*sin(a),46.51-4.56*r*r,76.081*r*cos(a)]};
   for(let j=0;j<N;j++)for(let k=1;k<=4;k++){
      const A=plate(j,k),B=plate(j+1,k),C=plate(j+1,k-1),D=plate(j,k-1);
      const p=nearest((A[0]+C[0])*.5,(A[2]+C[2])*.5);
      triPanel(b,p,A,B,C,0x8297a4,5);
      if(k>1)triPanel(b,p,A,C,D,0x8095a2,5);
   }
   for(let j=0;j<2;j++)for(let i=0;i<31;i++){
      const a=.23+i*.161+.153*j,r=28.33+j*14.816+.286*i,[x,z]=profile(a,r);
      band(b,nearest(x,z),x,46.575-4.56*(r/76)**2,z,r*.169,.189,1.03,j?0x93a5b3:0x798d9c,5,a)
   }
   // An original stage and suspended ring array. Accessible from all three aisles.
   for(let i=-3;i<=3;i++){
      const x=i*6.61,s=blockAt(b,0,'wall',x,1.017,-27.46,6.623,2.038,14.91,ink);
      band(b,s,x,2.161,-27.46,6.619,.233,14.981,0x455572);
      tintRibbon(b,s,x,1.911,-19.944,6.611,.131,.208,0xf2b09e,0xff6676);
      const p=blockAt(b,0,'wall',x,9.249,-34.41,6.633,14.147,1.989,ink);
      if(i===0)band(b,p,0,9.414,-33.284,32.219,11.18,.402,0xffffff,197);
      if(abs(i)===3)for(let j=0;j<7;j++){
         const z=-33.352;
         band(b,p,x,3.84+1.821*j,z,5.771,.718,.264,j%2===0?0xff9988:0x6ccfef,7,0,0,.117*Math.sign(x))
      }
   }
   for(let i=0;i<9;i++){
      const p=blockAt(b,0,'floor',0,.126+i*.246,-15.49-i*.541,8.527,.249,.565,slate,48);
      if(i%3===0)band(b,p,0,.16+i*.246,-15.196-i*.541,8.492,.067,.087,0xf9ca8b,7)
   }
   for(let j=0;j<24;j++){
      const a=j*TAU/24,x=24*sin(a),z=24*cos(a);
      const q=blockAt(b,3,'trim',x,27.44,z,6.414,1.519,2.341,ink,4,a);
      if(j%3===0)band(b,q,x,36.19,z,.113,16.42,.114,slate,4,a);
      tintRibbon(b,q,x,26.522,z,5.349,.372,1.34,a,j%2?ice:warm,j%2?0x62e8fd:0xff6b86)
   }
   return b
 }
 performanceCentre();
