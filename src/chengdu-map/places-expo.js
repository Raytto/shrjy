 // Two civic landmarks on opposite sides of the Xibo City station.
 function conventionDistrict(){
   place(39,'天府国际会议中心',258,12348,153,470,0,37,920,3000);
   pinSite('天府国际会议中心','秦皇湖东 · 深檐下的木色柱廊向南通往西博城站',
     -69,6,[-361,158,75,-16,-18,14,53],.16);
   const cypress=0x794634,oak=0xb78b59,metal=0x374048,sandstone=0xcabda5;
   // West porch: one continuous roof with a shallow lift at each end,
   // three landscaped light courts along the rear, and a real passage
   // between the colonnade and the glass wall.
   walk(-55,0,37,436);
   segment('a14601',()=>{
     block(9,0,85,418,0,22.4,0x605353,marble);
     box(-33.79,0,1,391,3.1,21.4,0x394e54,mirrorGlass);
     for(let j=0;j<12;j++){
       const y=.193*(j+1);
       block(-63.3+j*.82,0,.84,408,0,y,0xd5c8b5,paver)
     }
     block(-43.61,0,19.91,409,0,2.32,sandstone,paver);
     for(let j=-18;j<=18;j++){
       const z=j*11.17;
       block(-50.7,z,1.01,1.01,2.29,25.15,cypress);
       ledge(-50.7,z,1.2,1.2,2.32,stone);
       box(-50.7,z,1.3,1.37,20.5,21.1,gold,bronze);
       fine(()=>{
         for(let k=0;k<4;k++){
           box(-49-k*.71,z,6+1.62*k,1.35+1.55*k,21.4+.79*k,22.2+.79*k,oak,bronze)
         }
         for(let i=-1;i<=1;i++)box(-34.5,z+i*3.72,.45,.18,2.35,21.76,oak)
       })
     }
     for(const k of [-1,1]){
       box(-42.4,144*k,22,95,2.35,7.71,0x5d5148,marble);
       hit(-42.4,144*k,22,95,2.35,7.71);
       box(-42.4,144*k,22.3,95.6,7.71,8.07,lamp,light)
     }
     const end=j=>Math.pow(abs(j-22)/22,4)*6.3;
     const bow=j=>Math.pow(1-abs(j-22)/22,4)*2.3;
     const roof=(j,k,dy=0)=>[-67+k*98,24.9+k*4.13+end(j)+bow(j)*(1-k)+dy,-222+j*444/44];
     for(let j=0;j<44;j++){
       quad(roof(j,0),roof(j+1,0),roof(j+1,1),roof(j,1),metal,shingle);
       quad(roof(j,0),roof(j,0,-1.14),roof(j+1,0,-1.14),roof(j+1,0),metal);
       quad(roof(j,0,-1.14),roof(j,.33,-1.14),roof(j+1,.33,-1.14),roof(j+1,0,-1.14),0xa17a4d,bronze);
       rod(roof(j,0,-1.07),roof(j+1,0,-1.07),.19,0xffcd7b,light);
       fine(()=>{
         for(let k=0;k<5;k++)rod(roof(j+k/5,.024,-1.44),roof(j+k/5,.33,-1.44),.18,oak)
       })
     }
     for(const j of [0,44])quad(roof(j,0),roof(j,1),roof(j,1,-4.7),roof(j,0,-1.1),metal);
     hit(-17,0,98,441,24.5,29.42);
     screen('天府国际会议中心',-51.62,18.78,0,35,3.37,half,0x543a2c,0xffdfa0);
     fine(()=>{
       for(let j=-17;j<=17;j++){
         const z=j*11.17+5.57;
         for(let k=0;k<4;k++)box(-55-k*2.13,z,1.75,.341,23.38+.08*k,23.69+.08*k,oak,bronze);
         box(-34.61,z,.462,5.72,6,6.35,oak,bronze)
       }
     });
   });
   for(let j=-1;j<=1;j++){
     const z=j*139;
     segment('a'+(14603+j),()=>{
       block(42,z,44,136,0,14.6,0x9b9582,pane);
       box(42,z,39,119,14.63,14.95,0x5f8450,grass);
       box(50,z,3.7,107,14.97,15.04,cream,paver);
       for(let k=-2;k<=2;k++){
         box(34,z+k*20,14,13,14.96,15.43,0x779667,grass);
         drum(35,z+k*20,15.42,18,2.6,.09,0x58844d,grass,6)
       }
     });
   }
   for(const v of [-211,211])lampPost(-49,v,5.7);
   // Keep the lakeward lawn open at the axis of the main staircase.
   for(let j=-8;j<=8;j++){
     if(!j)continue;
     const z=j*23.14;
     lampPost(-65,z,4.98);
     if(j%3===0)rest(-70,z,half);
     if(abs(j)>1)tree(-72,z+6,7.2+1.2*cos(j),true)
   }

   // West Expo City. A diagonal wing and a transverse wing meet at
   // the tall glass throat. Sky slots repeat between the exhibition bays.
   place(40,'中国西部国际博览城',584,12985,742,810,0,56,1020,3410);
   pinSite('西博城','西侧内广场 · 北接西博城站，南翼靠广州路站',
     -324,120,[-594,-235,371,-59,-7,14,56],.07);
   const pearl=0xd7d9d6,shade=0x445d6a,profile=0x949fa6;
   function hall(x,z,w,d,a,h){
     const co=cos(a),si=sin(a),at=(u,y,v)=>[x+u*co-v*si,y,z+u*si+v*co];
     function plate(u,v,W,D,low,high,c,m=0){
       const p=at(u,0,v);box(p[0],p[2],W,D,low,high,c,m,a)
     }
     section(()=>{
       roundBlock(x,z,w-7,d-9,9,0,h,shade,mirrorGlass,a);
       shell(fillet(x,z,w+2,d+2,14,a),h-.44,h+2.45,profile,0,pearl);
       shell(fillet(x,z,w+2.3,d+2.3,14.1,a),h,h+.61,cream,whiteLight,pearl);
       for(let i=-1;i<=1;i++){
         const u=i*w*.275;
         plate(u,-9,w*.121,d*.61,h+2.48,h+2.79,0x596671);
         plate(u,-9,w*.09,d*.58,h+2.79,h+3.24,0x475c6d,mirrorGlass)
       }
       for(const side of [-1,1]){
         plate(0,side*(d*.5-4),w*.86,2.31,0,9.65,0x345367,lattice);
         plate(0,side*(d*.5-2),w*.85,9.41,9.65,10.56,pearl);
         fine(()=>{
           for(let j=-6;j<=6;j++)plate(j*w*.067,side*(d*.5-3.78),.55,2.4,.15,h,cream)
         })
       }
     })
   }
   // The underground cross street remains open under the shell.
   for(let i=0;i<4;i++)hall(-175+i*98,-244+i*110,149,180,.854,21.1+i*1.7);
   for(let i=0;i<4;i++)hall(-268+143*i,277,142,192,0,24.5+i*1.21);
   // Xiamen Road is below the site. Take the street-level plaza all
   // the way to the west kerb and to the two nearby station entrances.
   approach([[-410,120],[-365,120],[-311,120]],23,0xc6c4ba,.064);
   for(const k of [-1,1]){
     ribbonWalk([[-399,120+k*31],[-370,120+k*28],[-329,120+k*27],[-309,120+k*27]],6,0xe4d6b9,.066);
     for(let j=0;j<5;j++){
       const x=-390+j*16,z=120+k*19;
       lampPost(x,z,6.8);
       pocket(x+6,z,4.35,9.14-1.73*(j%2),j)
     }
   }
   // A folded silver fascia, with the maximum height at the hinge.
   const bend=(i,back=0,dy=0)=>{
     const t=i/32,a=t*1.988-1.057;
     return [41+(98+back)*cos(a),29+22*Math.pow(sin(PI*t),2)+dy,121+(103+back)*sin(a)]
   };
   segment('a14701',()=>{
     for(let j=0;j<32;j++){
       const A=bend(j),B=bend(j+1);
       quad([A[0],0,A[2]],A,B,[B[0],0,B[2]],0x456478,mirrorGlass);
       quad(bend(j,-7),bend(j,56),bend(j+1,56),bend(j+1,-7),pearl);
       quad(bend(j,-7),bend(j,-7,-2),bend(j+1,-7,-2),bend(j+1,-7),0xf1eee0);
       rod(bend(j,-7,-1.98),bend(j+1,-7,-1.98),.31,0xffe3b4,whiteLight);
       const ay=atan2(B[2]-A[2],B[0]-A[0]);
       hit((A[0]+B[0])/2,(A[2]+B[2])/2,hypot(A[0]-B[0],A[2]-B[2])+.3,2.1,0,min(A[1],B[1]),ay)
     }
     screen('中国西部国际博览城',127.7,24.6,116,54,5.4,half,0x1f5483,cream);
   });
   for(let j=0;j<3;j++){
     const z=94+j*27;
     walk(-130,z,365,23,0xc6c4ba);
     for(let k=0;k<6;k++)lampPost(-279+k*47,z+11.6,6.7)
   }
   hedgeLine(-306,-92,-306,69,13,8.3);
   hedgeLine(-274,51,-162,51,9,7.5);
   // The public forecourt widens at the centre. A row of masts,
   // twin reflecting basins and several aisles lead to the glass throat.
   ribbonWalk([[-329,-144],[-242,-64],[-145,44],[-97,77],[-30,107],[118,119]],28,0xc6c1b4);
   ribbonWalk([[-329,166],[-224,166],[-56,166],[40,153],[117,119]],25,0xc6c2b3);
   ribbonWalk([[-265,-93],[-260,-52],[-244,-17],[-199,24],[-133,41],[-84,71]],5.5,0xc5ad8a);
   for(let j=0;j<3;j++){
     const x=-210+j*87;
     ribbonWalk([[x,165],[x,33],[x-34,12]],4.7,0xc8b598,.079)
   }
   for(let j=0;j<12;j++){
     const x=-270+20*j;
     drum(x,72,0,13,.18,.141,cream,bronze,6);
     box(x+1.45,72,3,.11,10.1,13.2,[0x275b92,0xd56e32,0xe3ab31,0x3a9982][j%4],light);
     if(j%2)lampPost(x,176,7)
   }
   ring(-250,-13,.081,0,51,0xc6bdac,paver,40,.98);
   for(const [x,z,r] of [[-250,-13,25.2],[-94,48,19.3]]){
     ring(x,z,.136,.06,r+2,0xdfdbca,paver,30);
     ring(x,z,.153,.02,r,0x4498a8,water,30);
     for(let j=0;j<10;j++){
       const a=j*twice/10;
       rod(pt(x,z,r*.6,.16,a),pt(x,z,r*.29,7.46,a),.274,0x9adbd9,jet)
     }
   }
   for(let i=0;i<=20;i++){
     const x=-305+i*13.6;
     tree(x,184,8.51+i%4);
     if(i%2===0)pocket(x,58,4.27,6.46+i%4,i);
     if(i<10)tree(x,-146+i*13.97,7.57+1.45*sin(i))
   }
   for(let j=-2;j<=2;j++)for(let k=-1;k<=3;k++){
     const x=-181+j*17,z=-37+13*k;
     if(x-z> -176)continue;
     tree(x,z,7.4+(j+3*k+6)%4)
   }
 }
