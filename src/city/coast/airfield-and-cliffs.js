 function windmill(x,z,h,y=surface(x,z)??0){
   const o=tie(x,z,obj('turbine',x,y+h*.52,z,2.03,h*1.044,1.98,white));
   for(let k=0;k<4;k++)post(o,x,y+(k+.5)*h/4,z,2.66-.52*k,h/4+.03,k===0?0xd1dfdc:white);
   post(o,x,y+3.35,z,2.83,.91,red);post(o,x,y+.65,z,4.18,1.35,navy);
   box(o,x,y+h,z,3.2,3.66,6.37,white,48);
   box(o,x,y+h+2,z,.51,.56,.49,0xff4429,7);
   box(o,x,y+h,z+3.75,2.32,2.32,2.078,jade,4);
   rotors.push({x,y:y+h,z:z+3.92,r:h*.615,o})
 }
 function climbSky(cam){
   for(let q of wheels){
     if(q.o.dead||abs(q.x-cam.x)>1440||abs(q.z-cam.z)>1420)continue;
     const near=hypot(q.x-cam.x,q.z-cam.z)<480;
     for(let i=0;i<24;i++){
       let a=i*TAU/24+sim*.0467,x=q.x+sin(a)*q.r,y=q.y+cos(a)*q.r,z=q.z,c=stripe(i);
       if(q.rim[round((a/TAU%1)*48)%48]?.dead)continue;
       pulse((q.x+x)/2,(q.y+y)/2,z,.15,q.r,.15,white,4,0,0,-a);
       if(near)pulse((q.x+x)/2,(q.y+y)/2,z,.05,q.r,.051,i%3?ice:sun,7,0,0,-a);
       pulse(x,y,z,.283,.345,4.34,ink,4);
       pulse(x,y-.661,z+1.846,.136,1.47,.14,steel,4);
       pulse(x,y-1.476,z+2.42,2.08,.37,2.31,c,4);
       pulse(x,y-2.122,z+2.42,1.94,1.19,2.12,0x5398b4,6);
       pulse(x,y-3.07,z+2.42,2.024,.811,2.27,c,4);
       if(near){
         pulse(x,y-2.696,z+2.42,2.041,.11,2.287,0xffe99f,7);
         pulse(x,y-2.15,z+2.42,.12,1.45,2.212,white,4);
         pulse(x,y-3.391,z+2.42,1.56,.24,1.78,ink,4)
       }
     }
   }
   for(let q of rotors){
      if(q.o.dead||abs(cam.x-q.x)>1550||abs(cam.z-q.z)>1550)continue;
      for(let i=0;i<3;i++){
         const a=i*TAU/3+sim*(.411+q.r*.0024)+q.x*.152,c=cos(a),s=sin(a),r=q.r;
         pulse(q.x+s*r*.293,q.y+c*r*.293,q.z,r*.068,r*.596,.518,white,5,0,0,-a);
         pulse(q.x+s*r*.763+.22*c,q.y+c*r*.763-.22*s,q.z,r*.043,r*.367,.44,white,5,0,0,-a);
         pulse(q.x+s*r*.958+.22*c,q.y+c*r*.958-.22*s,q.z,r*.042,r*.074,.446,red,5,0,0,-a)
      }
   }
 }
 function runway(){
   for(let z of [1694,1722]){
      for(let x=-371;x<=160;x+=18){
         const o=obj('beacon',x,.133,z,.56,.266,.435,ink,true);
         box(o,x,.089,z,.56,.158,.435,steel,4);
         box(o,x,.201,z,.42,.13,.317,x< -351||x>137?0xff6644:ice,7)
      }
   }
   for(let x of [-342,-300,114,152]){
      for(let s of [-1,1]){
         let o=solid('hangar',x+s*15.05,4.32,1737,.57,8.67,14.81,white,48);
         for(let j=0;j<5;j++){
            const X=x+s*j*3.38;
            box(o,X,10.44-.135*j*j,1737,3.63,.44,15.31,white,49,0,0,-s*.065*j);
            box(o,X,10.121-.135*j*j,1729.33,3.68,.53,.31,j>1?jade:navy,4,0,0,-s*.065*j)
         }
         box(o,x+s*7.53,3.81,1744.27,15.39,8.35,.83,steel,49);
         for(let j=0;j<4;j++)box(o,x+s*(2+j*3.74),5.78,1744.67,3.39,2.19,.136,0x4388ac,6)
      }
   }
   let x=-233,z=1738;
   const o=solid('control',x,10,z,7.63,20,7.61,white,48);
   for(let j=0;j<4;j++){
      box(o,x,2.433+j*4.84,z,7.8,.51,7.77,j%2?jade:ink);
      box(o,x,3.665+j*4.75,z,6.216,.931,7.89,0x4384a2,6)
   }
   box(o,x,20.5,z,14.21,1.2,11.343,ink,4);
   box(o,x,23,z,13.77,4.3,10.56,0x31869d,6);
   for(let j=0;j<7;j++)box(o,x+(j-3)*2.151,23.1,z,.204,4.27,10.93,white,4);
   box(o,x,25.36,z,15.61,.719,11.92,white,4);
   for(let s of [-1,1])for(let j of [-1,1])box(o,x+s*7.25,25.96,z+j*5.47,.53,.73,.518,red,7);
   for(let i=0;i<9;i++)box(o,x+2.011,28+i*.11,z,3.26-.2*i,4.34-.21*i,3.22-.21*i,white,52,.186*i,.034*i,.01*i,greens);
   own(o,antenna(x-5,z,9,25.54,jade));
   plaque(o,x,14,z+3.92,7.53,2.17,483);
   banner(-28,1743,483,0,10.6,3.01,5.87);
   for(let j=0;j<6;j++)streetLamp(-164+j*31,1751,j);
 }
 function skyline(){
   tideEye();runway();
   for(const [x,z,h] of [[-2025,Y(-40),49],[-1918,Y(-26),42],[-1724,Y(-28),39],[-1265,Y(-150),68],[-1425,Y(-164),52],[-1587,Y(-156),48],[-1818,Y(1116),46],[606,Y(631),32],[-760,Y(710),48]])windmill(x,z,h);
 }

 function passRock(){
   // The seventh gate runs below a natural arch. Segmented rock keeps the channel open to boats and low flights.
   const x=87,z=Y(455),legs=[];
   for(let s of [-1,1]){
      const Z=z+s*46,X=x-26*s,w=24.16,h=s>0?36:41;
      let o=mark(X,Z,.273,27,28,'shore',sand,-16.39);
      const p=own(o,obj('reef',X,h/2,Z,20.72,h,21.55,0x8b7666));legs.push(p);
      for(let j=0;j<8;j++){
         const Y=h*(j+.5)/8,U=X+2.2*cos(.85*j),V=Z-3*s*sin(.63*j),r=w-j*.77;
         box(p,U,Y,V,r,h*.161,r*.83,j%3===0?0x83806b:j%3===1?0x978477:0xb59a79,52,.024*j,.024*sin(j),.091*cos(j));
         box(p,U,Y+.074*h,V,r+.51,.811,r*.85,j===7?0x8db74b:0xc2b392,52,.024*j,.012*j)
      }
      for(let n=0;n<5;n++){
         const X0=X+9.9*sin(n*1.93),Z0=Z+7.64*cos(n*1.93);
         box(p,X0,h+1.124,Z0,7.12,4.046,6.75,n%2?0x658845:0x7eb740,52,n*.11,.127,.16,greens)
      }
   }
   const stones=[];
   for(let i=-7;i<=7;i++){
      const u=i/7,X=x-u*25.138,H=35.27-11.31*u*u-hypot(u)*.52,Z=z+i*5.003;
      const h=7.11+2.669*abs(u),w=15.65-3.756*cos(i*.859);
      const o=obj('reef',X,H,Z,w,h,5.58,0x958371);stones.push(o);
      box(o,X,H,Z,w+1.22,h,6.75,i%3?0xab8f74:0x956f56,52,-.478,.433*u,0);
      box(o,X,H+h*.49,Z,w+.42,1.347,6.739,0xd2bf86,52,-.478,.422*u);
      if(i%3!==0)box(o,X,H+h*.6,Z,w*.94,1.56,6.596,0x8eb144,52,-.49,.465*u)
   }
   for(let i=0;i<stones.length;i++){
      const o=stones[i];o.supports=legs;track.push(o)
   }
   for(let [x,z,a,c] of [[118,171,.48,red],[259,291,-.42,jade],[-82,223,1.27,sun],[-243,343,.7,red],[488,490,1.18,red],[-623,802,.217,jade],[-1215,278,.121,sun],[-1650,972,2.028,jade]])yacht(x,Y(z),c,true,a)
 }
 function cliffs(){
    for(let [x,d,h,s] of [[223,306,36,1],[239,303,27,1],[211,317,20,-1],[218,292,15,1],
          [-196,249,37,1],[-178,243,23,-1],[-211,255,18,-1],[510,654,28,1],[566,654,35,-1],
          [-720,664,57,-1],[-740,659,42,1],[-700,646,36,1],[-751,640,29,1],
          [-1890,1147,64,-1],[-1871,1134,32,1],[-1930,1149,41,-1],[-1821,1167,32,-1],
          [-2198,524,32,1],[-2174,573,33,1],[-1326,425,19,-1],[-1226,412,23,1]]){
        const z=Y(d),h0=surface(x,z);if(h0==null)continue;
        crag(x,z,h0,h,s)
    }
    passRock()
 }

 // Bare-foot beaches have a shallow, rolling seabed. Keep the ferry entrance and river navigation channel deep.
 const shoals=[[-2097,-1192],[-725,-586],[-396,-244],[225,498],[579,1065]];
 function shelf(x,z,raw){
   const d=z-seaStart;if(d< -3.2||d>=34)return raw;
   for(let [a,b] of shoals){
      if(x<=a||x>=b)continue;
      const k=clamp(min(x-a,b-x)/21)*clamp((34-d)/14);
      const s=clamp(d/7),p=max(0,d),edge=seaDatum-.227-p*(.152+.0026*p)+s*(.195*sin(x*.084+z*.219)+.125*cos(x*.31-z*.322));
      return raw+max(0,edge-raw)*k*k*(3-2*k)
   }
   return raw
 }
 function estuaryShore(x,z,n){
   for(let i=-n;i<=n;i++){
      let X=x+i*5,k=1-(i/(n+.41))**2,r=floor(k*(2.61+2*sin(i*.41+4)+.44*sin(i*1.22+3)));
      if(r<1)continue;
      for(let j=0;j<r;j++){
         const Z=seaStart+j*4+2,top=.201+.059*min(1,k)*rng(X,Z);
         const o=mark(X,Z,top,5,4,'shore',j===r-1?0xd6be82:0xf1d394,-7.7);
         if(j===r-1&&i%3===0){
            let s=abs(i)%5;
            box(o,X-.63,top+.172,Z+.62,1.19,.59,1.151,s%2?0x978673:0xb29e77,52,.74*s,.12,.33);
            box(o,X+.15,top+.098,Z+1.12,.75,.416,.813,0xc6ac86,52,.54,.082,-.031);
         }
         if(j===0&&r>3&&i%7===0)palm(X,Z,4.97,top)
      }
   }
 }
