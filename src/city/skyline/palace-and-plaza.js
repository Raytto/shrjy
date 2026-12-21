 // Discrete changes only. Storing references on the building makes map resets cheap.
 function night(v=0){
   v=round(clamp(v)*24)/24;if(v===dusk)return;dusk=v;
   for(const b of parcels)if(b.skyLamps)for(const l of b.skyLamps){
     if(l.o.dead)continue;
     const r=l.r;
     r.B.mesh.setColorAt(r.k,col.setHex(lit(l.day,l.night,v),T.LinearSRGBColorSpace));
     r.B.dirty=true
   }
 }
 function neon(b,o,x,y,z,w,h,d,a,day=0xffdb92,night=0xffbd5a){
   const n=o.draw.length;
   band(b,o,x,y,z,w,h,d,lit(day,night,dusk),7,a);
   if(o.draw.length>n)(b.skyLamps||(b.skyLamps=[])).push({o,r:o.draw[n],day,night})
 }
 // Side-local coordinates use positive distance out from the center, positive u to the viewer's right.
 function sideAt(b,j,W,D){
   const a=j*HPI,s=round(sin(a)),c=round(cos(a)),len=j%2?D:W,R=(j%2?W:D)*.5;
   return ribbonSide(b,[s*R-c*len*.5,c*R+s*len*.5],[s*R+c*len*.5,c*R-s*len*.5])
 }
 function portal(face,w,dy,tint,id,artDeco=false){
   const h=min(2.81,dy*.702),p=face.put(0,'lintel',0,(h+dy)*.5,-.15,w+.02,dy-h,.35,tint,4);
   face.trim(p,0,h+.051,artDeco?.025:.25,w+.22,.108,artDeco?.935:1.302,artDeco?bronze:deep,5);
   face.light(p,0,h+.014,artDeco?.45:.856,w+.222,.052,.084,0xffdd97,0xffc568);
   for(const s of sides){
     face.trim(p,s*(w*.5-.092),h*.5,.04,.191,h,.464,tint,4);
     face.light(p,s*(w*.5-.092),h*.5,.281,.058,h*.876,.04,0xeed4aa,0xffb243);
     if(artDeco){
       face.trim(p,s*(w*.5-.14),.297,.123,.42,.592,.62,bronze,5);
       face.trim(p,s*(w*.5-.14),h-.177,.115,.431,.31,.544,paleGold,4)
     }
   }
   if(id)face.board(0,0,h+(dy-h)*.516,.168,min(w*1.125,5.981),min(1.069,(dy-h)*.659),id,artDeco?bronze:deep);
   return p
 }


 // This tower can be instantiated an arbitrary number of times. No site furniture,
 // global coordinates or neighboring support pieces are referenced from this function.
 function royal(x,z,w,d,H,rot){
   const tiers=[.981,.966,.932,.932,.932,.932,.932,.932,.932,.932,.899,.831,.689,.488,.338];
   const b=site('皇庭国际中心',x,z,w,d,H,tiers.length,rot,'royal'),dy=b.step;
   const stone=0xd7ad72,edge=0xf5cf8f,shadow=0x996c40;
   b.tex=180;b.frame=stone;
   for(let l=0;l<tiers.length;l++){
     const y=l*dy,t=y+dy,Y=y+dy*.5,W=w*tiers[l],D=d*tiers[l],last=l===14;
     const collar=l===0||l===1||l===9||l>=10;
     if(l<12&&typeof RoyalRooms!=='undefined')RoyalRooms.slab(b,l,t,W+.22,D+.22);
     else horizontalSlab(b,l,t-.119,W+.22,D+.22,l===14?bronze:0xcab995,48,8.4,.238);
     if(!l)horizontalSlab(b,l,.061,W+.72,D+.72,0xd6c5a4,48,7.52,.122);
     if(l<13){
       for(const s of sides){
          const X=s*(l===12?2.74:W*.203),Z=-s*(l===12?2.585:D*.203);
          const o=blockAt(b,l,'core',X,Y,Z,.89,dy,.89,l?stone:0xd5b384,48);
          if(!l){
             band(b,o,X,.33,Z,1.157,.659,1.157,0x896443,4);
             band(b,o,X,dy-.559,Z,1.342,.633,1.342,edge,48);
             neon(b,o,X,dy-.867,Z,1.14,.166,1.14,0,0xffe6bb,0xffc571);
             neon(b,o,X,dy-.322,.097,1.23,.118,2.437,0,0xfaf4d7,0xffd094)
          }
       }
     }else blockAt(b,l,'core',0,Y,0,1.19,dy,1.19,stone,48);
     for(let k=0;k<4;k++){
       const F=sideAt(b,k,W,D),L=F.len;
       if(l===13){
          const a=min(L-.66,dy-.362);
          const o=F.put(l,'wall',0,Y,-.142,L,dy,.288,stone,4);
          F.trim(o,0,Y,.07,a+.303,a+.303,.152,shadow,5);
          F.trim(o,0,Y,.175,a,a,.069,white,181);
          for(const s of sides){
            F.trim(o,s*(a*.5+.169),Y,.136,.233,dy,.408,edge);
            F.light(o,s*(a*.5+.169),Y,.348,.061,dy*.925,.032,0xffeac2,0xffde78)
          }
          F.trim(o,0,t-.077,.019,L+.22,.154,.429,paleGold);
          continue
       }
       if(last){
          const o=F.put(l,'wall',0,Y,-.16,L,dy,.305,0xf2d8ad,180);
          F.trim(o,0,t-dy*.29,-.029,L+.245,dy*.58,.393,stone);
          F.trim(o,0,t-dy*.537,.091,L+.304,.135,.331,shadow);
          F.trim(o,0,t-.158,0,L+.36,.316,.472,edge);
          for(const s of sides)F.trim(o,s*(L*.5-.19),Y,.018,.396,dy,.469,edge);
          F.light(o,0,t-.355,.171,L-.32,.093,.139,0xffe6ac,0xffad4e);
          for(let i=-2;i<=2;i++){
            F.trim(o,i*(L-.84)*.193,t-dy*.31,.191,.238,dy*.349,.153,edge,5)
          }
          continue
       }
       const num=l===12?2:3,p=L/num;
       for(let j=0;j<num;j++){
          const u=p*(j-(num-1)*.5);
          if(!l&&j===1){
             portal(F,p,dy,stone,k===1||k===0?88:0,true);
             continue
          }
          // Slender brass-framed openings in the occupied levels make a real sightline onto the avenue.
          if(l===12||l>=1&&j===1&&(k!==2||l%3===0)&&!(l===11&&k===1)){
            const lounge=l===12,height=lounge?.934:1.018;
            const glass=F.put(l,'wall',u,y+height*.5,-.132,p+.01,height,.284,lounge?bronze:white,lounge?4:180);
            F.trim(glass,u,y+height,-.134,p+.04,.121,.47,paleGold);
            const rail=F.put(l,'lintel',u,t-.357,-.148,p+.01,.714,.317,stone);
            F.trim(rail,u,t-.144,.059,p+.04,.288,.368,edge);
            const thick=lounge?.39:.51;
            F.trim(rail,u-(p-thick)*.5,Y,.024,thick,dy,.454,edge);
            if(lounge||l%2===0)F.trim(rail,u,Y,-.052,.081,dy,.133,bronze);
            if(lounge)F.light(rail,u,t-.458,.131,p,.083,.07,paleGold,0xffcd7e);
            continue
          }
          const o=F.put(l,'wall',u,Y,-.124,p+.004,dy,.251,white,180);
          const bandWidth=j===0?.675:.524,offset=u-p*.5+bandWidth*.5;
          F.trim(o,offset,Y,.013,bandWidth,dy,.453,j===0?edge:stone);
          if(j===0||l<2||l>=11)F.trim(o,offset+.047,Y,.249,bandWidth*.43,dy,.092,j===0?stone:paleGold);
          if(j===num-1)F.trim(o,L*.5-.258,Y,.027,.53,dy,.447,edge);
          if(!l){
            F.trim(o,u,.328,.029,p,.656,.54,shadow);
            F.trim(o,u,.747,.019,p,.182,.712,edge)
          }
          if(collar){
            F.trim(o,u,t-.15,.018,p+.019,.302,.584,l===9?shadow:edge);
            if(l===0||l===9||l===12)F.light(o,u,t-.347,.19,p-.041,.064,.22,paleGold,0xffc256)
          }
       }
       if(l===11&&k===1)F.board(l,0,Y,.46,min(6.18,L*.74),min(1.57,dy*.5),88,bronze)
     }
     if(l<=12&&typeof RoyalRooms!=='undefined')RoyalRooms.room(b,l,W,D,tiers[l]);
   }
   return b
 }
 // General chamfered footprints, oriented counter-clockwise when seen from above.
 function oct(x1,x2,z1,z2,r){
   return [[x1+r,z2],[x2-r,z2],[x2,z2-r],[x2,z1+r],
           [x2-r,z1],[x1+r,z1],[x1,z1+r],[x1,z2-r]]
 }
 function ribbonSide(b,A,B){
   const dx=B[0]-A[0],dz=B[1]-A[1],L=hypot(dx,dz),a=-atan2(dz,dx),s=sin(a),c=cos(a);
   const pt=(u,e=0)=>[(A[0]+B[0])*.5+c*u+s*e,(A[1]+B[1])*.5-s*u+c*e];
   return {a,len:L,pt,
     put:(l,t,u,y,e,w,h,d,color,id=4,repeat=1,high=1)=>{
       const [x,z]=pt(u,e);return blockAt(b,l,t,x,y,z,w,h,d,color,id,a,repeat,high)
     },
     trim:(o,u,y,e,w,h,d,color,id=4)=>{
       const [x,z]=pt(u,e);band(b,o,x,y,z,w,h,d,color,id,a)
     },
     light:(o,u,y,e,w,h,d,c0,c1)=>{
       const [x,z]=pt(u,e);neon(b,o,x,y,z,w,h,d,a,c0,c1)
     },
     board:(l,u,y,e,w,h,id,bg)=>{
       const [x,z]=pt(u,e);return boardAt(b,l,x,y,z,w,h,id,a,bg)
     }
   }
 }


 function lowGarden(b,x,z,w,d,pink=false){
   const o=blockAt(b,0,'bench',x,.251,z,w,.502,d,0xbeb8a6,48);
   band(b,o,x,.553,z,w+.082,.139,d+.083,0x756044,51);
   band(b,o,x,.643,z,w-.188,.251,d-.188,0x557433,52);
   const n=clamp(floor(max(w,d)*.944),2,9);
   for(let k=0;k<n;k++){
     const u=(k+.5)/n-.5,h=(k*13%5)*.083+.453;
     const dx=x+(w>d?u*w:0),dz=z+(w>d?0:u*d);
     band(b,o,dx,.691+h*.47,dz,.998,h,.928,k%2?0x658f3b:0x7fa941,52,0,0,0,1,1,greens);
     if(pink&&k%2===0)band(b,o,dx,.723+h*.81,dz,.748,.336,.651,0xdc6e78,0,0,0,0,1,1,greens)
   }
 }
 function seat(b,x,z,a,title){
   const o=blockAt(b,0,'bench',x,.456,z,2.012,.142,.581,0xa87544,51,a);
   for(const s of sides){
     band(b,o,x+.738*s*cos(a),.203,z-.738*s*sin(a),.109,.406,.462,deep,4,a)
   }
   band(b,o,x-.247*sin(a),.746,z-.247*cos(a),1.993,.438,.109,0xb88252,51,a);
   addOutdoorSeat(o,b.rot+a,title||b.name+' · 长椅');return o
 }
 function plaque(b,x,z,w,a,id){
   const o=blockAt(b,0,'trim',x,.883,z,w,1.766,.628,0x38414a,48,a);
   band(b,o,x,.174,z,w+.238,.348,.874,0x797e81,48,a);
   for(let j=0;j<(id===160?2:1);j++){
      const r=a+j*PI;
      band(b,o,x+.329*sin(r),.979,z+.329*cos(r),w-.305,1.015,.046,white,id,r);
      neon(b,o,x+.336*sin(r),1.572,z+.336*cos(r),w-.282,.052,.047,r,0xf2daaf,0xffbe59)
   }
 }
 function square(u,v,w,d,name,tile){
   const b=site(name,MX(u),MZ(v),w*.8,d*.8,.132,1,0,'plaza');
   horizontalSlab(b,0,.047,b.w,b.d,tile,48,6.8,.094);
   // This block is a public square. The surface cannot trigger building collapse.
   b.counts[0]=b.left[0]=0;
   return b
 }
 function forecourt(){
   const b=square(365.59,390.9,8.35,29.2,'皇庭钟楼前庭',0xd0c7b2);
   const z=-2.117;
   // Shallow stepped stone fountain, dry paths on both sides. Breaks each tier separately.
   for(let i=0;i<3;i++){
     const w=3.86-i*.875,d=5.48-i*1.35,y=.097+i*.565;
     const o=blockAt(b,0,'bench',0,y+.293,z,w,.588,d,0x775944,48);
     band(b,o,0,y+.552,z,w+.207,.175,d+.229,0xe6d1a4,4);
     band(b,o,0,y+.646,z,w-.039,.073,d-.044,0x75c2c4,6);
     for(const s of sides){
       band(b,o,s*w*.503,y+.297,z,.051,.583,d*.583,0x81c7d0,6);
       band(b,o,0,y+.297,z+s*d*.502,w*.615,.583,.053,0x83c2c9,6);
       neon(b,o,w*.45*s,y+.659,z+d*.472,.193,.094,.146,0,0xfaf6d6,0xffc76b)
     }
   }
   for(let s of sides){
     lowGarden(b,2.611,z+s*4.415,1.034,2.673,true);
     lowGarden(b,-2.71,z+s*4.415,1.034,2.673,true)
   }
   seat(b,-2.093,5.985,HPI);
   plaque(b,-1.475,-8.585,3.16,0,88)
 }
 function plaza(){
   const b=square(351.45,430.27,32,16.02,'蜀都赢品广场',0xc2c0b3);
   for(let s of sides){
     lowGarden(b,s*7.01,4.896,7.2,1.754,true);
     lowGarden(b,s*11.612,.204,1.547,6.618);
     lowGarden(b,s*6.931,-4.752,7.195,1.694,true);
     seat(b,s*7.55,-3.456,0);seat(b,s*7.55,3.558,PI)
   }
   plaque(b,10.062,.163,5.093,HPI,160);
   plaque(b,-.143,-4.96,6.19,PI,160);
   // Three shallow circular pavers and an empty center leave the square crossable on foot or by car.
   const o=blockAt(b,0,'floor',0,.111,0,6.493,.054,6.493,0x938b81,48,0,1,1,1,pillars);
   band(b,o,0,.149,0,5.653,.027,5.653,0xebe2cd,48,0,0,0,1,1,pillars);
   band(b,o,0,.177,0,3.95,.039,3.95,0xc9b494,48,0,0,0,1,1,pillars);
   for(let i=0;i<12;i++){
      const a=i*PI/6;
      neon(b,o,sin(a)*2.377,.171,cos(a)*2.377,.347,.042,.143,a,0xfaf4d4,0xffde8e)
   }
 }
