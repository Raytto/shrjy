// The public stairs around the lobby have two quarter turns, separate from the continuous core stair.
function clockStairs(b){
 const chrome=0x48454a,marble=0xead9bd,brass=0xab7c47,railing=0x353344,cream=0xffe5b9;
 const base=.122,dY=(b.step-base)/20;
 function balustrade(o,A,B,n){
    const lerp=(t,h=0)=>[mix(A[0],B[0],t),mix(A[1],B[1],t)+h,mix(A[2],B[2],t)];
    longBeam(b,o,...lerp(0,.861),...lerp(1,.861),.071,chrome);
    longBeam(b,o,...lerp(0,.924),...lerp(1,.924),.084,brass);
    longBeam(b,o,...lerp(0,.177),...lerp(1,.177),.063,railing);
    for(let i=0;i<=n;i++){
      const j=i/n;
      longBeam(b,o,...lerp(j),...lerp(j,.88),.057,railing);
      if(i<n){
        const u=i/n,v=(i+1)/n;
        const middle=(u+v)*.5;
        longBeam(b,o,...lerp(u,.518),...lerp(middle,.239),.047,chrome);
        longBeam(b,o,...lerp(middle,.239),...lerp(v,.518),.047,chrome);
        longBeam(b,o,...lerp(u,.518),...lerp(middle,.803),.047,railing);
        longBeam(b,o,...lerp(middle,.803),...lerp(v,.518),.047,railing)
      }
    }
 }
 const step=(x,z,w,d,j)=>{
   const y=base+dY*j;
   const a=blockAt(b,0,'step',x,y-.149,z,w,.298,d,marble,48);
   band(b,a,x,y-.261,z,w+.019,.087,d+.014,0xcebfac,48);return a
 };
 const F=7.03,H=9.296,L=10.747,I=12.941,J=16.373,R=18.577,K=4.615;
 const j1=base+dY*7,j2=base+dY*15;
 for(let i=0;i<7;i++){
   const z=F-(6.5-i)*.438,x=(L+I)*.5;
   const o=step(x,z,I-L,.443,1+i),y=base+(i+1)*dY;
   band(b,o,x,y-.043,z-.22,I-L-.05,.071,.046,i%2?cream:brass,i%2?7:4);
   for(let s of [L+.034,I-.034])balustrade(o,[s,y-dY,z-.219],[s,y,z+.219],1)
 }
 for(let i=0;i<8;i++){
   const x=I+(i+.5)*(J-I)/8,z=(F+H)*.5,d=(J-I)/16;
   const o=step(x,z,d*2+.008,H-F,8+i),y=base+(i+8)*dY;
   band(b,o,x-d,y-.036,z,.048,.057,H-F-.102,brass,4);
   for(let q of [F+.036,H-.036])balustrade(o,[x-d,y-dY,q],[x+d,y,q],1)
 }
 for(let i=0;i<5;i++){
   const x=(J+R)*.5,z=F-(i+.5)*(F-K)/5,d=(F-K)/10;
   const o=step(x,z,R-J,d*2+.011,16+i),y=base+(i+16)*dY;
   band(b,o,x,y-.036,z+d,R-J-.095,.06,.046,brass,4);
   for(let s of [J+.032,R-.032])balustrade(o,[s,y-dY,z+d],[s,y,z-d],1)
 }
 for(const [x,t,y,j] of [[L,I,j1,7],[J,R,j2,15]]){
   const o=step((x+t)*.5,(F+H)*.5,t-x,H-F,j);
   const u=j===7?x:t;
   balustrade(o,[u,y,F],[u,y,H],4);balustrade(o,[x,y,H],[t,y,H],4);
   const p=blockAt(b,0,'trim',u+(j===7?.145:-.145),y*.5,H-.166,.311,y-.153,.311,0xd2bb9e,48);
   band(b,p,u+(j===7?.145:-.145),.309,H-.166,.556,.48,.511,0xa17e54,4)
 }
 const rail=(x,z,X,Z)=>{
    const l=hypot(X-x,Z-z),h=b.step,N=max(1,ceil(l/4.83));
    for(let k=0;k<N;k++){
       const at=t=>[mix(x,X,t),h,mix(z,Z,t)];
       const p=at(k/N),q=at((k+1)/N),u=at((k+.5)/N);
       const o=blockAt(b,1,'trim',u[0],h+.033,u[2],abs(q[0]-p[0])+.075,.154,abs(q[2]-p[2])+.075,0x543c35,4);
       band(b,o,u[0],h-.126,u[2],abs(q[0]-p[0])+.102,.276,abs(q[2]-p[2])+.109,0xe7d8c4,48);
       balustrade(o,p,q,max(1,ceil(l/N/.683)))
    }
 };
 rail(10.052,-9.61,10.052,9.605);rail(10.052,-9.61,18.591,-9.61);
 rail(18.591,-9.61,18.591,1.72);rail(18.591,1.72,16.372,1.72);
 rail(16.372,1.72,16.372,4.626);rail(18.591,4.641,18.591,9.611);
 rail(10.052,9.62,18.591,9.62);
 // Material marker on the first riser and the destination.
 for(let i=0;i<2;i++){
   const px=i?17.45:11.79,z=i?4.342:3.817,Y=i?b.step:base;
   const o=blockAt(b,i,'trim',px,Y+.037,z,1.83,.045,.276,0x614338,4);
   for(let s of [-1,1])band(b,o,px+s*.066,Y+.071,z,.19,.033,.047,cream,7,s*.692*(i?1:-1))
 }
}
// Champagne stone, book-matched wall panels, brass rails and the grid in the polished marble.
function clockHall(b){
 const ivory=0xf1e5d1,bright=0xffedc5,marble=0xd4c3a8,wine=0x674f41,gold=0xc39b67,lead=0x41454b;
 const S=[-1,1],base=.122;
 function downlight(x,y,z,w,d,h=.047){
    const o=blockAt(b,1,'trim',x,y,z,w,h,d,ivory,48.25);
    band(b,o,x,y-h*.6,z,w*.862,h*.511,d*.861,bright,7);return o
 }
 const warm=(o,x,y,z,w,h,d,t=0xffdfa3)=>band(b,o,x,y,z,w,h,d,t,7);
 function coffer(z,size){
    const x=14.311,y=7.985;
    const o=blockAt(b,1,'trim',x,y-.16,z,.321,.361,.321,gold,4);
    for(let i=0;i<5;i++){
       const seg=(i*1.032+.615)*size,Y=y-.244+i*.043,ink=i%2?ivory:0xc9baa8;
       for(let j=0;j<4;j++){
          const t=j*HPI+PI*.25;
          band(b,o,x+sin(t)*seg*.5,Y,z+cos(t)*seg*.5,seg+.09,.227,.133,ink,48.25,t)
       }
    }
    for(let k=0;k<4;k++){
       const Y=7.517-k*.292,w=size*(2.047-k*.392);
       band(b,o,x,Y,z,w,.171,w,gold,4,PI*.25);
       band(b,o,x,Y-.125,z,w*.831,.181,w*.823,k===3?0xfff8df:0xffdea1,7,PI*.25);
       for(let i=0;i<8;i++){
          const a=.785398*i,w0=w*(i%2?.671:.519);
          warm(o,x+w0*sin(a),Y-.11,z+w0*cos(a),.083,.328,.084,k%2?0xfff1d1:0xffedb4)
       }
    }
    for(let s of S)for(let t of S)downlight(x+2.988*s,7.876,z+2.414*t,.235,.232)
 }
 coffer(.17,1);coffer(-6.289,.8);coffer(6.68,.82);
 for(let side of S){
    // The return behind the arcade is open in the centre to give access to the office lift.
    const x=9.413;
    for(let l=0;l<2;l++){
       const t=b.step*(l+1),yb=l*b.step;
       for(let j=0;j<3;j++){
          const z=side*(2.966+j*1.988),o=blockAt(b,l,'wall',x,yb+b.step*.5,z,.388,b.step,1.982,ivory,48.25);
          band(b,o,x+.259,yb+b.step*.5,z,.119,b.step,1.448,0xe2d4ba,48.25);
          for(let s of S){
             band(b,o,x+.376,yb+b.step*.5,z+s*.771,.124,b.step,.126,marble,48.25);
             band(b,o,x+.351,yb+b.step*.5,z+s*.658,.073,b.step,.056,gold,4)
          }
          if(!l)band(b,o,x+.363,.297,z,.236,.419,2,0xc6b899,48.25);
          band(b,o,x+.419,t-.136,z,.315,.274,2.006,ivory,48.25);
          if(l)warm(o,x+.569,t-.216,z,.046,.062,1.76)
       }
    }
    const y=4.18;
    const col=blockAt(b,1,'trim',x+.036,y,side*8.336,.861,8.102,1.086,marble,48.25);
    band(b,col,x+.051,7.609,side*8.336,1.301,.55,1.414,ivory,48.25);
    const fascia=blockAt(b,0,'trim',8.921,3.276,side*3.208,.214,.601,1.91,lead,5);
    band(b,fascia,9.046,3.286,side*3.208,1.854,.484,.088,0xffffff,205,HPI);
    for(let j=0;j<3;j++){
        const z=-(2.235+j*1.164);
        if(side<0)continue;
        // Narrow brushed-steel fins and a handrail leave the wider central walk clear.
        const p=blockAt(b,0,'trim',10.712,.674,z,1.472,1.086,.185,0x7f8585,4);
        band(b,p,10.737,1.215,z,1.43,.084,.222,0x273c40,5);
        warm(p,11.376,1.287,z,.167,.042,.226,0x79ffbb);
        band(b,p,10.87,.52,z,1.03,.747,.215,0x4e4e4f,5)
    }
    const x0=21.98;
    for(let i=0;i<3;i++){
       const rail=blockAt(b,1,'trim',x0,4.312,side*(1.426+2.69*i),.126,.31,2.683,0xe3d6ba,48.25);
       band(b,rail,x0-.019,5.095,side*(1.426+2.69*i),.113,.113,2.704,0x504436,5);
       for(let n=0;n<8;n++)band(b,rail,x0-.019,4.674,side*(.218+2.69*i+.332*n),.041,.853,.044,0x4e443b,5)
    }
    for(let j=0;j<6;j++){
       const z=side*(1.388+j*2.978);
       const o=blockAt(b,0,'trim',14.256,.139,z,8.665,.019,.102,0xdcc9ae,48.25);
       band(b,o,14.256,.148,z+.083,8.655,.018,.029,0x755c46,4);
       band(b,o,14.256,.149,z-.082,8.66,.019,.029,0x725539,4)
    }
    const w=blockAt(b,0,'trim',14.325+side*4.147,.146,0,.123,.024,19.64,0xdcc9ae,48.25);
    band(b,w,14.325+side*4.001,.152,0,.052,.022,19.64,0xdfc196,4)
 }
 for(let i=0;i<2;i++){
    const x=13.02+i*3.291;
    const o=blockAt(b,0,'trim',x,2.243,-9.871,3.31,4.21,.369,0xd3c6aa,48.25);
    for(let k=-2;k<=2;k++)band(b,o,x+k*.638,2.242,-9.657,.091,4.214,.154,ivory,48.25);
    band(b,o,x,2.237,-9.56,3.176,1.627,.107,0xcfb886,48.25);
    for(let k=-1;k<=1;k++)band(b,o,x+k*.836,2.235,-9.485,.461,1.166,.047,k===0?gold:ivory,4,0,0,PI*.215)
 }
 const desk=blockAt(b,0,'bench',14.355,.695,-8.146,5.446,1.149,.792,ivory,48.25);
 band(b,desk,14.35,1.273,-8.146,5.721,.1,.931,0x987b61,5);
 band(b,desk,14.35,.193,-7.727,5.323,.125,.055,0xffd48b,7);
 band(b,desk,14.35,.814,-7.703,2.051,.39,.037,0xffffff,341);
 for(let s of S){
   band(b,desk,14.36+s*1.187,1.48,-8.089,.682,.387,.039,lead,5);
   const x=14.36+s*3.432;
   const p=blockAt(b,0,'trim',x,.67,-8.211,.801,1.094,.822,ivory,48.25,PI*.25);
   band(b,p,x,1.274,-8.21,.911,.184,.94,ivory,48.25,PI*.25);
   for(let j=0;j<7;j++)band(b,p,x+.234*cos(j),1.766,-8.21+.274*sin(j),.191,1.163,.185,j%2?0x527541:0x425439,52,j*.88,.51,.59)
 }
 const hi=blockAt(b,0,'lintel',9.364,3.592,0,.401,.676,4.051,marble,48.25);
 band(b,hi,9.616,3.573,0,2.835,.528,.087,0xffffff,205,HPI);
 warm(hi,9.619,3.243,0,.137,.038,3.863)
}
