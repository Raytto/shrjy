 function eastHall(b){
  // The shallow ribbed shell is built in the existing hall's coordinates. No change to supports.
  const base=b.d*.5;
  const arc=(n,rad,v,depth,fn)=>{
   for(let i=0;i<n;i++){
    const p=i*2/n-1,q=(i+1)*2/n-1,x0=p*rad,x1=q*rad,z0=v+depth*(1-p*p),z1=v+depth*(1-q*q);
    fn((x0+x1)/2,(z0+z1)/2,hypot(x1-x0,z1-z0),atan2(z0-z1,x1-x0),i,x0,z0,x1,z1)
   }
  };
  for(let k=0;k<13;k++){
   const f=k/12,r=18.46*sqrt(1-.933*f*f),h=9.51+.949*k,depth=5.2-3.28*f*f;
   arc(7,r,base+.34+.65*f,depth,(x,z,w,a,i)=>{
    const o=blockAt(b,h<11.4?1:h<15.9?2:h<20.3?3:4,'trim',x,h,z,w+.125,1.01,.29,0x334650,4,a);
    pair(b,o,x,h+.38,z,w+.22,.183,.84,k%3===0?ivory:alum,4,a,.226);
    pair(b,o,x,h+.29,z,w+.16,.079,.29,0x767f80,5,a,.41);
    if(k===12||k%3===1)pair(b,o,x,h+.32,z,w+.16,.037,.061,k===12?warm:0xfff1d1,7,a,.66)
   })
  }
  arc(13,20.8,base-.31,7.256,(x,z,w,a,i,x0,z0,x1,z1)=>{
   const o=blockAt(b,1,'trim',x,8.66,z,w+.13,.34,.37,ivory,5,a);
   pair(b,o,x,8.455,z,w+.23,.096,.21,0xffffdc,7,a,.152);
   pair(b,o,x,8.91,z,w+.28,.12,.61,0xebf4f4,4,a,-.16);
   band(b,o,x,8.957,(z+32.61)*.5,3.33,.14,max(.39,z-33.69),0x6a919f,6);
   const Z=min(35.83,z-.65);
   longBeam(b,o,x0,8.83,z0,x1,8.21,Z,.14,ivory);
   longBeam(b,o,x1,8.81,z1,x0,8.11,Z,.13,ivory);
   longBeam(b,o,x1,8.76,z1,x1,8.065,33.14,.097,alum);
   pair(b,o,x,8.175,z,w+.17,.073,.15,alum,4,a)
  });
  const plaque=blockAt(b,1,'trim',0,10.18,39.63,17.76,2.04,.19,0x232e3a,4);
  front(b,plaque,0,10.18,39.63,17.71,2,192,0,.116);
  for(let x=-8.6;x<9;x+=2.15)band(b,plaque,x,9.02,39.44,.06,.57,.09,alum,4);
  const tv=blockAt(b,0,'trim',0,6.601,36.24,16.79,2.85,.35,0x142939,4);
  front(b,tv,0,6.61,36.24,16.62,2.735,193,0,.204);
  for(let s of [-1,1]){
   const a=.36*s;
   const o=blockAt(b,0,'trim',10.33*s,6.608,35.5,4.22,2.83,.31,slate,4,a);
   pair(b,o,10.33*s,6.6,35.5,4.13,2.7,.055,0xffecd5,194,a,.195);
   {
    const x=s*15.31,z=33.68;
    let t=blockAt(b,0,'trim',x,3.81,z,4.212,4.56,.33,0x324b5b,4);
    front(b,t,x,3.82,z,4.072,4.39,198,0,.188);
    band(b,t,x,1.55,z,4.212,.076,.41,ice,7)
   }
   for(let j=0;j<3;j++){
    const x=s*(23.3+6.7*j),m=blockAt(b,0,'trim',x,6.72,34.66,5.34,.31,.57,ivory,5);
    band(b,m,x,6.566,34.786,5.29,.063,.375,warm,7)
   }
  }
  // Keep the original door bays open, including the exact clear width between each pair of posts.
  for(let o of b.all){
   const x=(o.x-b.x)*b.co-(o.z-b.z)*b.si,z=(o.x-b.x)*b.si+(o.z-b.z)*b.co;
   if(o.type==='lintel'&&z>30){
    band(b,o,x,4.401,32.86,4.09,.69,.26,brass,4);
    band(b,o,x,4.416,33.023,3.8,.48,.19,0x364b54,6);
    band(b,o,x,4.073,32.99,4.12,.078,.39,warm,7);
    band(b,o,x,4.905,36.83,4.12,.267,.28,ivory);
    band(b,o,x,4.74,36.912,4.14,.057,.14,0xffede1,7);
    for(let s of [-1,1]){
     const xx=x+s*1.898;
     band(b,o,xx,2.024,32.86,.156,4.046,.288,brass,4);
     band(b,o,xx,2.184,33.013,.047,3.77,.029,0xffdf9a,7);
     band(b,o,xx,4.43,32.968,.061,.63,.34,alum,4);
     band(b,o,xx,4.478,34.57,.06,.073,3.56,warm,7);
     band(b,o,x+s*.59,4.42,32.994,.062,.655,.39,brass,4)
    }
   }
   if(o.type==='core'&&o.l<=2){
    const side=abs(z)>26.1&&abs(x)<32.4;
    if(!side&&(abs(x)<34||abs(z)>25))continue;
    const yy=o.y+o.h*.5-.2,xx=side?x:(x>0?31.89:-31.89),zz=side?(z>0?22.899:-22.899):z,a=side?0:HPI,w=side?8.26:8.45;
    band(b,o,xx,yy,zz,w,.224,.15,0xfff6e5,4,a);
    band(b,o,xx,yy-.104,zz,w,.061,.153,warm,7,a);
    if(o.l===0){
     band(b,o,xx,yy+.57,zz,w,.83,.11,0x8196a1,6,a);
     band(b,o,xx,yy+.986,zz,w,.071,.15,brass,4,a)
    }
   }
   if(o.type==='floor'&&o.l===0&&z>40.17&&abs(x)>10.7){
    for(let s of [-1,1]){
     band(b,o,x,.357,z+s*1.277,6.97,.06,.132,ice,7);
     band(b,o,x+3.432*s,.347,z,.14,.082,2.65,0xbed5df,4)
    }
   }
  }
  // A low interior return step bridges the existing 54 cm drop on both portals.
  for(let s of [-1,1])for(let i=-2;i<=2;i++){
   const x=i*7.12,o=blockAt(b,0,'floor',x,.127,34.567*s,7.123,.27,1.173,0xd9d0b9,48);
   band(b,o,x,.266,34.093*s,7.119,.02,.079,brass,4)
  }
  // White stone paving and brass inlays frame the east axis without obstructing the drive aisle.
  for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
   let x=i*4.06,z=39.368+3.25*j;
   let o=blockAt(b,0,'floor',x,.048,z,4.052,.075,3.238,0xd5cfc2,48);
   if(!j)band(b,o,x,.094,z-1.389,4.072,.021,.07,0x8a6943,5);
   if(abs(i)===2){
    band(b,o,x,.093,z,.39,.024,3.22,0xb09972,5);
    band(b,o,x,.112,z,.085,.021,3.22,0xffe1b0,7)
   }
  }
  // Short, independent pool islands leave the through route and the original central atrium clear.
  for(let s of [-1,1]){
   const x=13.9*s;
   for(let j=-1;j<=1;j++){
    const z=j*4.39,o=blockAt(b,0,'floor',x,.219,z,6.38,.419,4.38,0xeae3d9,48);
    band(b,o,x,.449,z,5.88,.067,4.39,0x328ba3,6);
    for(let t of [-1,1])band(b,o,x+3.05*t,.464,z,.093,.079,4.38,ice,7);
    if(j)band(b,o,x,.49,z+2.04*j,6.28,.087,.245,ivory,5);
    const a=(j+1)*.6+1.11;
    for(let k=0;k<6;k++){
     let xx=x+(k-2.5)*.778,h=.719+1.87*(1+cos(k*.61+a));
     band(b,o,xx,.481+h*.5,z,.643,h,.67,0x297397,6);
     band(b,o,xx,.52+h,z,.684,.084,.684,ice,7)
    }
   }
   for(let i of [-1,1])pot(b,x,8.32*i,.86,2.38)
  }
 }
