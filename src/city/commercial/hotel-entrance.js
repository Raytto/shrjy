// A folded glass porte-cochère set back from the boulevard. Glass faces are
// in local metres. Ribs are breakable at the foot as well as at roof height.
function xidunFan(){
 const b=site('希顿国际广场 · 水晶庭',...gp(35,799,290),73.76,67,14.82,2,0,'atrium');
 const metal=0x7c91a9,rim=0xa8b8ca,night=0xffce82,slate=0x263c54;
 const lerp=(a,c,q)=>a.map((v,k)=>mix(v,c[k],q));
 const attach=(P,Q,K,y=1)=>{
   const C=[0,1,2].map(i=>[P[i],Q[i],K[i]]),H=C.map(x=>(max(...x)+min(...x))*.5);
   const [x,z]=worldPair(b,H[0],H[2]),dim=C.map(a=>max(...a)-min(...a)+.165);
   const o=anchor(b,'trim',x,H[1],z,...dim,0x7095af,y);return o
 };
 function skin(A,B,C,albedo=0xdcebf0,divs=4){
   const o=attach(A,B,C);
   triPanel(b,o,A,B,C,albedo,401.25,.71,.695);
   longBeam(b,o,...A,...C,.291,metal);
   longBeam(b,o,...A,...B,.185,0x506982);
   longBeam(b,o,...B,...C,.176,0x9aaebe);
   for(let j=1;j<divs;j++){
     const a=lerp(A,C,j/divs),c=lerp(B,C,j/divs);
     longBeam(b,o,...a,...c,.094,slate);
     if(j===1&&divs>3)longTint(b,o,a,c,.047,0xfbf3cb,night)
   }
   if(divs>3)longBeam(b,o,...C,...lerp(A,B,.5),.105,0x526576);
   return o
 }
 // Three highs per side, alternating the tilt so the six facets meet on the ridge.
 const zstep=8.04,usp=[-1,1];
 for(const s of usp){
   for(let j=0;j<4;j++){
     const k=j%2?j:j+1,r=j%2?j+1:j;
     const A=[38.46-(k-1)*1.89,.309,k*zstep*s],B=[33.21-r*r*.365,9.04+.54*sin(r*1.2),s*r*zstep],
       C=[29.54-k*.478,11.94+.6*cos(k),s*k*zstep],D=[24.356-.216*r,10.39+s*.042,s*r*zstep],
       E=[19.18,9.8,s*k*zstep],F=[18.44,8.5,s*r*zstep];
     const T=lerp(A,B,.56),M=lerp(A,C,.56);
     skin(T,M,C,0xa1c6e0,3);skin(T,C,B,0xc3daea,4);
     skin(C,B,D,0x91bad0);skin(C,D,E,0xe3eeef);skin(D,E,F,0xcddeee);
     const rail=attach(T,C,B);
     // Front fascia tapers to a shoe, with a smaller illuminated rail under the lip.
     const truss=(o,U,V,thick)=>{
       longBeam(b,o,...U,...V,thick,metal);
       const move=P=>[P[0]+.044,P[1]-.283,P[2]];
       longBeam(b,o,...move(U),...move(V),thick*.32,0x45566b);
       longTint(b,o,[U[0],U[1]-.346,U[2]],[V[0],V[1]-.346,V[2]],.061,0xffdeac,night)
     };
     truss(rail,T,B,.783);truss(rail,M,C,.568);
     const jaw=blockAt(b,0,'wall',A[0],.204,A[2],1.316,.411,1.228,0x758593,49);
     let prev=A;
     for(let j=1;j<=3;j++){
       const V=lerp(A,T,j/3),U=lerp(prev,V,.5);
       const o=anchor(b,'trim',b.x+U[0],U[1],b.z+U[2],abs(prev[0]-V[0])+.421,abs(prev[1]-V[1])+.58,abs(prev[2]-V[2])+.398,metal,0);
       truss(o,prev,V,.781);prev=V
     }
     skin(A,T,M,0xe8eef3,4).l=0;
     truss(jaw,A,M,.657);
     for(let j=1;j<=2;j++){
       const u=lerp(A,M,j*.307),v=lerp(A,T,j*.307);
       longBeam(b,jaw,...u,...v,.106,0x425077)
     }
     longTint(b,jaw,[A[0]+.534,.39,A[2]+.283],[A[0]+.534,.39,A[2]-.281],.147,0xffefcf,0xffd079);
     longTint(b,rail,C,B,.148,0xcee3ea,0x9ad2fa);
     longTint(b,rail,C,D,.103,rim,0xffbb6f)
   }
 }
 // Raise a high, faceted roof over the lobby, tucked between the three towers.
 for(const s of usp){
    for(let j=0;j<4;j++){
       const u=19-j*5.717,v=u-5.717,outer=u>12?6.46:(20-u)*.88+5.86,next=v>12?6.46:(20-v)*.88+5.86;
       const p=[u,10.15+.68*cos(j*1.3),s*outer],q=[v,10.15+.68*cos((j+1)*1.3),s*next];
       const a=[u,13.217+.79*sin(j*1.4),0],c=[v,13.217+.79*sin((j+1)*1.4),0];
       const t=lerp(lerp(a,c,.5),lerp(p,q,.5),.53);
       t[1]+=1.75;skin(a,p,t);skin(p,q,t,0x9eb8d6);skin(q,c,t);skin(c,a,t,0xf6ddb4);
       if(j===3){
          const h=blockAt(b,0,'core',q[0],4.963,q[2],.56,9.926,.56,0x7f92a0,48);
          band(b,h,q[0],1.03,q[2],.753,2.07,.753,0x464951,48);
          longBeam(b,h,...q,...c,.453,0xd6d1c0)
       }
    }
 }
 for(const s of usp){
   for(let j=0;j<2;j++){
     const z=zstep*(1+2*j)*s,dx=40.81-j*3.78;
     const g=blockAt(b,0,'bench',dx,.117,z,4.12,.234,4.811,0x969389,48);
     band(b,g,dx,.265,z,3.861,.121,4.617,0x4b783c,52);
     for(let i=0;i<10;i++){
       const a=i*2.39996,r=1.14+.581*sin(i*11.37);
       band(b,g,dx+cos(a)*r,.476,z+sin(a)*r,.903,.61+.26*sin(i*.36),1.103,i%2?0x4d7739:0x275442,52,a,0,.181,1,1,greens);
       if(i%3)band(b,g,dx+cos(a)*r,.811,z+sin(a)*r,.319,.296,.396,[0xa91d34,0xe44757,0xe8c38d][i%3],52,a,0,.163,1,1,greens)
     }
   }
 }
 xtGlassDoor(b);xtLounge(b);
 return b
}
function xtGlassDoor(b){
 const f=TianfuSky.ribbonSide(b,[16.97,6.58],[16.97,-6.58]);
 const cream=0xf1deb6,steel=0x403333,bronze=0x9c774f,warm=0xffb45e;
 for(const s of [-1,1]){
    const q=f.put(0,'core',s*5.965,4.974,0,.656,9.948,.844,0x746455,48);
    f.trim(q,s*5.965,1.662,.362,.713,3.323,.463,0x453b35,5);
    f.trim(q,s*5.965,.237,.377,.929,.486,.541,0x231c23,5);
    const lateral=f.put(0,'wall',s*3.93,1.991,0,3.72,3.982,.184,0xffe4ca,20);
    for(let j=0;j<3;j++){
       const u=(2.184+j*1.199)*s;
       f.trim(lateral,u,1.985,.11,.103,3.97,.223,bronze,4);
       f.trim(lateral,u,1.264,.22,.075,.671,.072,cream,4)
    }
    for(let y of [.145,2.792,3.862])f.trim(lateral,s*3.93,y,.107,3.71,.182,.146,bronze,4);
    f.light(lateral,s*3.93,3.187,.224,3.716,.069,.09,cream,warm);
    f.trim(q,2.12*s,1.663,-.59,.218,3.31,1.277,0x7c5940,48);
    f.light(q,2.12*s,1.874,.212,.062,3.171,.054,0xffeaaa,0xffc86d);
    const pot=f.put(0,'bench',s*5.873,.549,2.575,.709,1.094,.708,0x242325,48);
    f.trim(pot,s*5.873,1.166,2.575,.952,.249,.961,0x524234,4);
    for(let i=0;i<5;i++){
      const u=s*5.873+sin(i*2.4)*.45,e=2.575+.44*cos(i*2.4),[x,z]=f.pt(u,e);
      band(b,pot,x,1.721+.143*i,z,.765,1.69-.074*i,.779,i%2?0x4c783e:0x2d5343,52,0,0,s*.12*i,1,1,greens)
    }
    // The bronze ribs inside carry continuous warm backlighting.
    for(let j=0;j<4;j++){
       const x=12.87-j*4.13,z=(6.072+j*1.919)*s;
       const p=blockAt(b,0,'wall',x,3.945,z,.687,7.89,.653,0x978377,48);
       band(b,p,x,2.88,z,.829,5.76,.876,0x987852,4);
       band(b,p,x,4.11,z,.848,.138,.888,0xffe5ab,7);
       band(b,p,x,.256,z,.934,.532,.943,0x3f3732,4)
    }
 }
 const cap=f.put(0,'lintel',0,3.892,.431,13.3,.684,2.329,steel,5);
 for(let y of [3.614,4.175])f.light(cap,0,y,1.618,13.31,.071,.052,cream,warm);
 f.board(0,0,4.097,1.67,6.349,1.168,351,0x302929);
 const p=f.put(1,'wall',0,6.955,-.268,11.585,5.502,.173,0xfbe5c8,185,1.52,.738);
 for(let i=-4;i<=4;i++)f.trim(p,i*1.328,6.955,.028,.112,5.597,.331,0x534840);
 for(let i=0;i<4;i++)f.trim(p,0,4.43+i*1.706,-.126,11.568,.121,.407,0xe3c9a7);
 const bracket=blockAt(b,1,'trim',7.695,11.054,0,.204,3.944,.194,bronze,4);
 for(let j=0;j<3;j++){
    const h=6.671+j*.741,r=1.088+j*.567;
    for(let i=0;i<12;i++){
       const a=i*PI/6,cx=7.695+r*sin(a),cz=r*cos(a);
       band(b,bracket,cx,h,cz,2*r*.278,.215,.412,0xbc8d51,4,a);
       band(b,bracket,cx,h-.269,cz,.223,.48+.238*sin(i*1.272),.249,i%3?0xffcd85:0xffffde,7,a);
       if(i%3===0)longBeam(b,bracket,cx,h,cz,7.695,10.75,0,.072,bronze)
    }
 }
 for(let s of [-1,1]){
    const desk=blockAt(b,0,'bench',-.448,.59,s*4.281,1.627,1.19,5.784,0x6e5140,48);
    const inn=addOutdoorSeat(desk,HPI,s>0?'酒店 · 睡到清晨':'酒店 · 睡到日落');
    Object.assign(inn,{x:desk.x+.723,y:1.134,kind:'inn',openAir:false,reach:3.65,when:s>0?6.33:17.667});
    band(b,desk,-.448,1.239,s*4.281,1.906,.156,5.996,0xe4ceac,48);
    band(b,desk,.441,.342,s*4.281,.138,.081,5.572,0xffd386,7);
    for(let j=0;j<9;j++)band(b,desk,.384,.816,s*4.281+(j-4)*.661,.124,.653,.064,cream,4);
    band(b,desk,-.61,1.528,s*3.863,.111,.45,.753,0x171d22,4,.18*s,0,.18)
 }
 const wall=blockAt(b,0,'core',-3.876,2.756,0,.554,5.51,8.175,0xba946d,48);
 for(let i=-9;i<=9;i++)band(b,wall,-3.548,2.657,i*.436,.144,5.314,.091,0x745740,4);
 localSign(b,-3.23,2.915,0,5.68,1.816,352,HPI,0,steel)
}
