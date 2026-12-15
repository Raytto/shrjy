// Tianfu Avenue. Plan coordinates follow the north-up, compressed basin grid.
// All permanently visible details belong to the wall, slab or street object supporting them.
const skylineSigns=[
 ['环球时代中心','GLOBAL TIMES CENTER','#614538','#f5dfbd'],
 ['蜀都中心','SHUDU CENTRE','#504236','#f7ddac'],
 ['东方希望天祥广场','TIANXIANG PLAZA','#1e3844','#fff8de'],
 ['世纪城 · A 口','地铁  1   18  号线','#005e96','#ffffff'],
 ['腾讯成都 A 楼','TIANFU 3RD ST.   198','#224c81','#eef9ff'],
 ['腾讯成都 B 楼','TIANFU 3RD ST.   219','#224c81','#eef9ff'],
 ['通威国际中心','TONGWEI','#1c3d5b','#f5faf9'],
 ['中国成达','CHENGDA','#1b4a63','#ddf2f5'],
 ['四川观察','SICHUAN','#193e52','#fafefa'],
 ['棕榈泉酒店','PALM SPRINGS','#4a3432','#e8ce99'],
 ['天府二街','TIANFU 2ND STREET','#266250','#f7f6e4'],
 ['吉瑞三路','JIRUI 3RD ROAD','#166c54','#f2f8ee'],
 ['大源国际中心','ICON  /  SADI','#405561','#fff9eb'],
 ['锦城花舍','FLOWER SHOP','#e1cba6','#7f402b'],
 ['窗畔书店','PAGES   /   COFFEE','#154b46','#f9edd2'],
 ['上闲里 · 南门','COURTYARD   /   SOUTH','#7e3530','#ffe6b4']
];
// Called with a clipped, translated atlas cell. The unscaled drawing area is 512 x 512.
// Glass is semi-opaque in the atlas only. Its alpha selects the engine's reflection path.
function skylineSkin(id,g){
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function line(x,y,u,v,w,c){
   g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 const circle=(r,c)=>{g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,TAU);g.fill()};
 g.save();g.clearRect(0,0,512,512);
 if(id===181){
    const bg=g.createLinearGradient(0,0,512,512);
    for(const [k,c] of [[0,'#f0ca86'],[.46,'#bc8a51'],[1,'#926233']])bg.addColorStop(k,c);
    box(0,0,512,512,bg);
    for(let i of [12,23,42]){
       g.lineWidth=i===12?8:3;g.strokeStyle=i===23?'#f6dc9e':'#644127';g.strokeRect(i,i,512-i*2,512-i*2)
    }
    g.translate(256,256);
    for(let i=0;i<4;i++){
       box(178,177,27,27,'#6d4934');box(184,183,15,15,'#fbe1a2');g.rotate(HPI)
    }
    circle(248,'#5a3b2d');circle(242,'#f2d397');circle(235,'#805332');circle(228,'#3f332f');circle(218,'#fff8db');
    circle(170,'#bd9452');circle(166,'#fff8df');circle(144,'#ecdbb8');circle(141,'#fff9e3');
    g.textAlign='center';g.textBaseline='middle';g.font='bold 34px Georgia,serif';
    for(let k=0;k<60;k++){
       let a=k*TAU/60;
       g.save();g.rotate(a);box(k%5?-2:-4,-218,k%5?4:8,k%5?11:15,'#453a32');g.restore();
       if(k%5===0){
         let s=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][k/5];
         g.fillStyle='#3a2d25';g.fillText(s,sin(a)*188,-cos(a)*188,47)
       }
    }
    g.fillStyle='#9b7142';g.font='bold 18px Georgia';g.fillText('TIANFU',0,83);
    circle(19,'#2f2927');circle(10,'#d59e43');g.restore();return
 }
 const profile={
  // columns, rows, glass at sky and sill, mullion, spandrel, mullion width, sill height
  180:[4,3,'#82929a','#374450','#dfbd87','#b9905e',36,18],
  182:[6,3,'#859eac','#2a435b','#9eafbb','#f6f7f5',3.4,52],
  183:[7,5,'#90b9d8','#274d70','#b8d5e2','#537796',3,12],
  184:[9,4,'#507f9b','#0d2e45','#93b3c4','#18425a',2.1,4],
  185:[7,4,'#4c7495','#173453','#3a607b','#213856',1.35,8],
  186:[5,3,'#436d91','#122746','#8da8c5','#1d334b',3,6],
  187:[6,4,'#aad2e3','#56819e','#d3dfe1','#a5c0ca',4,6]
 }[id];
 if(!profile){box(0,0,512,512,'#a5b6bd');g.restore();return}
 const [nc,nr,sky,sill,mull,spand,pw,ph]=profile,dx=512/nc,dy=512/nr;
 for(let j=0;j<nr;j++){
   const y=j*dy,F=g.createLinearGradient(0,y,0,y+dy-ph);
   F.addColorStop(0,sky);F.addColorStop(.84,sill);F.addColorStop(1,sill);
   g.globalAlpha=.64;box(0,y,512,dy,F);g.globalAlpha=1;
   for(let i=0;i<nc;i++){
     const x=i*dx,k=(i*17+j*13+i*j*5+id*3)%29;
     if(k<7)box(x+1,y+2,dx-1,dy-ph-3,k<2?'#fee0a532':k<5?'#15253238':'#c4e6fa2c');
     if(k===7||k===11||k===14)box(x+pw,y+5,dx-pw-2,(dy-ph)*.45,'#eff6ee24');
     if(k%6===0)box(x+pw+4,y+dy*.17,dx-pw-9,3.8,'#fff2b484');
     box(x,y,pw,dy,mull);box(x,y,1.8,dy,'#eeffff80');box(x+pw,y,2,dy,'#08141f7f');
     if(id===180){
       box(x+5,y,7,dy,'#ffe1a6');box(x+pw-6,y,5,dy,'#8e693c');box(x+pw*.57,y,3,dy,'#cb985f');
       box(x+pw+7,y+7,dx-pw-15,2,'#c0c8bd');box(x+pw+6,y+22,dx-pw-11,2,'#435568');
       box(x+pw+(dx-pw)*.5,y+2,3,dy-ph,'#a8a098')
     }
     if(id===187&&k%12===0)box(x+pw+1,y+dy-ph-11,dx-pw-2,10,'#1d344e')
   }
   box(0,y+dy-ph,512,ph,spand);
   box(0,y+dy-ph,512,2.8,id===182?'#c9d7df':'#f1f5f57f');
   box(0,y+dy-3,512,3,'#07193199');
   if(id===182){
     box(0,y+dy-ph+6,512,7,'#c4d0d4');box(0,y+dy-10,512,7,'#d6e2e3');
     for(let m=0;m<3;m++)box(m*171+13,y+dy-ph,2,ph-3,'#ccd3d7')
   }
 }
 if(id===183){
   for(let i of [-1,1]){
     line(256-i*256,0,256+i*256,512,8.21,'#264e724f');
     line(256-i*256,0,256+i*256,512,4.9,'#e5f3fbe1')
   }
 }
 if(id===184)for(let j=0;j<9;j++)box((j+.5)*dx,0,1.947,512,'#c0d6d991');
 if(id===185)for(let j=1;j<nr*2;j++)box(0,j*dy*.5,512,2.1,'#d9efef4d');
 if(id===186)for(let j of [0,1,4]){
    box(j*dx,0,14,512,'#b5cddc');box(j*dx+9,0,6,512,'#55748c');box(j*dx,0,3,512,'#f5f9fa')
 }
 g.restore()
}

const TianfuSky=(()=>{
 const ivory=0xeff1e8,deep=0x1c3247,bronze=0x906039,
   paleGold=0xf6d59b,slate=0x738690,white=0xffffff,azure=0x8cddef;
 const sides=[-1,1];
 let dusk=0;
 const lit=(a,b,v)=>((round(mix(a>>16,b>>16,v))<<16)|(round(mix((a>>8)&255,(b>>8)&255,v))<<8)|round(mix(a&255,b&255,v)));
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
 function mall(u,v,width,depth,name,south,north){
   const w=width*.8,d=depth*.8,H=4.032,b=site(name,MX(u),MZ(v),w,d,H,1,-.029,'arcade');
   horizontalSlab(b,0,.062,w+.54,d+.54,0xdccfb9,48,6.81,.124);
   horizontalSlab(b,0,H,w+.78,d+.78,0xddc6a3,48,6.81,.267);
   for(let s of sides){
     blockAt(b,0,'core',s*w*.5,H*.5,0,.404,H,d,0xc4aa84,48);
     const F=sideAt(b,s>0?0:2,w,d),n=5,p=w/n;
     for(let j=0;j<n;j++){
       const u=(j-2)*p;
       if(j===2){portal(F,p,H,0xdac099,s>0?south:north,true);continue}
       const o=F.put(0,'wall',u,H*.5,-.15,p,H,.301,white,20+j%4);
       F.trim(o,u-p*.5,.5*H,.026,.31,H,.52,0xc7aa87,48);
       F.trim(o,u,3.306,.037,p,.971,.292,0xa4825d,4);
       F.trim(o,u,3.31,.198,p*.76,.832,.084,white,[177,112,114,103,178][j]);
       F.trim(o,u,2.75,.281,p-.114,.104,1.06,0x414d54);
       F.light(o,u,2.732,.804,p-.101,.081,.073,0xffe2ae,0xffd673)
     }
   }
   return b
 }
 function buff(u,v,w,d,h,name,id,face,shudu=false){
   const b=tower(u,v,w,d,h,180,name,{sign:id,side:face,frame:shudu?0xc69675:0xccac86,cap:0x9a8d78,roof:false,tint:shudu?0xf5e1cb:0xefe8dc,rot:-.03,step:4.13});
   const color=shudu?0xc99365:0xc6aa82;
   for(let l=0;l<b.levels;l++){
     const o=b.all.find(o=>o.type==='wall'&&o.l===l);
     if(!o)continue;
     const t=(l+1)*b.step,Y=t-b.step*.5;
     for(let k=0;k<4;k++){
       const F=sideAt(b,k,b.w,b.d);
       const p=F.pt(F.len*.5-.239,-.084),[X,Z]=worldPair(b,...p);
       let own=o,dist=1e5;
       for(const a of b.all)if(a.l===l&&a.type==='wall'){
         const r=(X-a.x)**2+(Z-a.z)**2;
         if(r<dist){dist=r;own=a}
       }
       F.trim(own,F.len*.5-.235,Y,-.153,.522,b.step,.527,color,48);
       if(l===b.levels-1){
         F.trim(own,0,t-.264,.039,F.len+.421,.535,.488,color);
         F.light(own,0,t-.602,.088,F.len-.083,.072,.167,0xffdba6,0xffbd60)
       }
     }
   }
   return b
 }


 function pane(f,b,l,id,door,sign){
   const L=f.len,dy=b.step,y=dy*l,Y=y+dy*.5,t=y+dy;
   const palm=id===186,metro=id===187,tencent=id===182,top=l===b.levels-1;
   const n=!l&&door?3:ceil(L/(tencent?5.97:5.29));
   const opening=door&&l===0?min(4.658,L*.485):0;
   const p=opening?(L-opening)*.5:L/n;
   for(let j=0;j<n;j++){
      if(opening&&j===1){portal(f,opening,dy,palm?0xd7d6ca:ivory,sign);continue}
      const u=opening?(j-1)*(L-p)*.5:(j+.5-n*.5)*p;
      const o=f.put(l,'wall',u,Y,-.118,p+.018,dy,.258,white,id);
      if(metro||tencent||!l||top){
        const h=tencent?.172:top?.226:.092;
        f.trim(o,u,t-h*.5,.021,p+.035,h,.19,tencent?0xeaf3fa:0xbacfd6);
      }
      if(!l){
        f.trim(o,u,.218,.021,p,.437,.261,metro?slate:deep);
        if(L>2.3)f.trim(o,u-p*.5+.141,Y,.067,.262,dy,.358,metro?0xb9c9ca:ivory);
        if(tencent||metro)f.light(o,u,t-.229,.047,p-.02,.067,.169,0xd7e7f4,0xffe4a1);
      }
      if(palm&&L>2.077){
        const q=.254*p;
        if(l>0&&l%5===0&&l<b.levels-1)f.trim(o,u,y+.126,.012,p+.035,.254,.104,0x3d5871,4);
        for(let s of sides)f.trim(o,u+s*q,Y,.049,.157,dy,.231,0xd4dde1);
        if(top){
          f.trim(o,u,t-.479,.034,p,.693,.193,deep);
          f.light(o,u,t-.135,.054,p-.03,.132,.235,0xb0cbe4,0xd4f4fe);
          for(let i=-2;i<=2;i++){
             f.trim(o,u+i*p*.187,t-.432,.182,.087,1.158,.157,0xc8d5df,4)
          }
        }
      }
      if(metro&&L>3&&l>0&&l<b.levels-1&&j%2===0){
        f.trim(o,u-p*.5+.121,Y,.036,.088,dy,.158,0xc1dbde)
      }
   }
 }
 function ringGlass(u,v,w,d,H,name,id,sign,front,rot=-.028){
   const W=.8*w,D=.8*d,n=round(H/4.454);
   const b=site(name,MX(u),MZ(v),W,D,H,n,rot,id===187?'metro':'palm');
   b.tex=id;b.frame=0xbccfd5;
   const dy=b.step;
   for(let l=0;l<n;l++){
     const y=dy*l,top=l===n-1;
     const k=id===186&&n>=9?(l===n-1?.852:l>=n-3?.938:1):1;
     const w=W*k,d=D*k,r=min(w,d)*(id===186?.118:.145);
     const p=oct(-w*.5,w*.5,-d*.5,d*.5,r);
     for(let j=0;j<p.length;j++){
       const F=ribbonSide(b,p[j],p[(j+1)%p.length]);
       const door=!(j%2)&&(j===front*2||j===(front*2+4)%8)&&F.len>3.18;
       pane(F,b,l,id,door,j===front*2?sign:0);
       if(top&&j===front*2&&sign)F.board(l,0,H-1.59,.281,min(F.len*.93,8.61),min(1.988,F.len*.287),sign,id===187?0x2d5b81:deep)
     }
     // Square core with chamfered perimeter. Narrow gussets belong to the nearest floor slab.
     horizontalSlab(b,l,y+dy-.112,w-2*r,d-.11,0xacb8bb,48,8.88,.216);
     for(const s of sides){
        const x=s*(w-r)*.5;
        const o=blockAt(b,l,'floor',x,y+dy-.112,0,r+.01,.216,d-2*r,0xa0b2bd,48);
        for(const t of sides){
          const Y=y+dy-.017,x2=s*(w*.5-r),z2=t*(d*.5-r);
          triPanel(b,o,[x2,Y,z2],[x2+s*r,Y,z2],[x2,Y,z2+t*r],0xa4b7be,48)
        }
     }
     blockAt(b,l,'core',w*.191,y+dy*.5,d*.171,.84,dy,.855,0xa6bdc1,48);
     blockAt(b,l,'core',-w*.191,y+dy*.5,-d*.171,.84,dy,.855,0xa6bdc1,48)
   }
   return b
 }
 function metro(){
   const a=ringGlass(379,388.27,17.61,13.32,28.76,'成都地铁大厦 A 座',187,89,1);
   const b=ringGlass(376.58,401.56,10.86,8.79,22.59,'成都地铁大厦 B 座',187,89,0);
   plaque(a,a.w*.5+.635,3.28,2.89,HPI,89);
   for(let s of sides)lowGarden(a,3.365*s,-a.d*.5-.723,4.348,1.03);
   lowGarden(b,-b.w*.5-.593,0,1.089,4.15);
 }
 function palms(){
   ringGlass(423.27,404.17,12.77,13.15,56.02,'棕榈泉国际中心',186,162,3);
   ringGlass(422.19,390.94,10.62,8.38,29.531,'棕榈泉国际中心 · 北楼',186,0,3);
   ringGlass(438.26,400.87,11.042,14.431,28.03,'棕榈泉 · 公寓',186,0,0);
   ringGlass(424.15,431.704,12.031,8.011,23.865,'棕榈泉酒店',186,173,3)
 }
 function campus(u,v,w,d,H,second){
   const X=MX(u),Z=MZ(v),W=w*.8,D=d*.8,front=second?2:0;
   const b=site(second?'腾讯成都 B 楼':'腾讯成都 A 楼',X,Z,W,D,H,6,-.014,'courtyard');
   b.tex=182;b.frame=0xf3f7f7;
   const dy=b.step,sgn=second?-1:1;
   const xl=-W*.134,xr=W*.157,zl=-D*.161,zh=D*.167;
   const inner=[[xl,zh],[xr,zh],[xr,zl],[xl,zl]];
   for(let l=0;l<6;l++){
      const y=l*dy,t=y+dy,r=1.47;
      const setback=l===5?.217:l===4?.103:0;
      const west=-W*.5+W*setback,east=W*.5,north=-D*.5+(second?D*setback*.77:0),south=D*.5-(second?0:D*setback*.77);
      const cx=(west+east)/2,cz=(north+south)/2;
      const p=oct(west,east,north,south,r);
      for(let j=0;j<8;j++){
        const F=ribbonSide(b,p[j],p[(j+1)%8]);
        pane(F,b,l,182,j===0||j===4,j===front*2?(second?169:168):0);
        if(l===5&&j===front*2)
          F.board(l,-sgn*F.len*.249,H-1.017,.157,min(5.215,F.len*.481),1.196,87,0x2e4d68)
      }
      // The court stays open all the way to the ground, including both entrance axes.
      for(let j=0;j<4;j++){
        const F=ribbonSide(b,inner[(j+1)%4],inner[j]);
        pane(F,b,l,182,j===0||j===2,0)
      }
      for(const off of [[north,zl],[zh,south]]){
        const z=(off[0]+off[1])*.5,depth=off[1]-off[0];
        horizontalSlab(b,l,t-.099,east-west-r*2,depth,0xdbe0df,48,7.85,.188,cx,z);
        for(const s of sides){
           const x=s<0?west+r*.5:east-r*.5;
           const f=off[0]===north?-1:1;
           const o=blockAt(b,l,'floor',x,t-.098,z-f*r*.5,r,.192,depth-r,0xdce1df,48);
           const Y=t-.015,X=x-s*r*.5,Z=z+f*(depth*.5-r);
           triPanel(b,o,[X,Y,Z],[X+s*r,Y,Z],[X,Y,Z+f*r],0xdce1df,48)
        }
      }
      for(const off of [[west,xl],[xr,east]]){
        const x=(off[0]+off[1])*.5;
        horizontalSlab(b,l,t-.098,off[1]-off[0],zh-zl,0xdce1df,48,7.85,.188,x,(zh+zl)*.5);
        for(let s of sides){
           const z=s<0?zl-1.031:zh+1.031;
           blockAt(b,l,'core',x,y+dy*.5,z,.548,dy,.548,0xcdedef,48)
        }
      }
      if(l>=3){
        const terrace=(x,z,w,d)=>{
          const o=blockAt(b,l,'trim',x,t+.151,z,w,.322,d,0xd7dfdc,48);
          band(b,o,x,t+.381,z,w-.074,.287,d-.061,0x578439,52);
          for(let i=0;i<5;i++){
             const h=.673+(i*3%4)*.19,u=(i-2)*.177;
             band(b,o,x+u*w,t+.544+h*.337,z+u*d,.981,h,.992,i%2?0x8bae4a:0x71a242,52,.5*i,0,0,1,1,greens)
          }
        };
        terrace(west+.762,cz,1.06,(south-north)*.596);
        terrace(cx+.539,(sgn>0?south:north)-sgn*.698,(east-west)*.54,.986)
      }
   }
   horizontalSlab(b,0,.062,xr-xl,zh-zl,0xc3d1cf,48,6.5,.124,(xl+xr)*.5,(zh+zl)*.5);
   lowGarden(b,xl+.63,0,.878,3.16,true);
   lowGarden(b,xr-.63,0,.878,3.16,true);
   plaque(b,W*.248,sgn*(D*.5+.998),4.585,front*HPI,87);
   return b
 }


 // Planar triangles for folded curtain walls. An explicit support anchor owns both
 // triangles of each bay. Local points are transformed before the broad-phase bounds.
 function fold(b,l,A,B,C,D,tex,c,c2){
   const [a,h,i,j]=[A,B,C,D].map(p=>worldPair(b,p[0],p[2]));
   const xx=[a[0],h[0],i[0],j[0]],zz=[a[1],h[1],i[1],j[1]];
   const x0=min(...xx),x1=max(...xx),z0=min(...zz),z1=max(...zz);
   const o=anchor(b,'wall',(x0+x1)*.5,(A[1]+C[1])*.5,(z0+z1)*.5,max(.318,x1-x0),C[1]-A[1],max(.318,z1-z0),0x617a8a,l);
   b.left[l]=++b.counts[l];
   triPanel(b,o,A,B,C,c,tex);triPanel(b,o,C,D,A,c2,tex,1,-1);
   return o
 }
 function chengda(){
   const n=9,H=39.45,dy=H/n,W=13.31,D=17.49;
   const b=site('成达大厦 · 成达综合楼',MX(430.88),MZ(448.363),W,D,H,n,-.049,'diamond');
   b.tex=184;b.frame=0xb8d1dc;
   const p=oct(-W*.5,W*.5,-D*.5,D*.5,2.083);
   for(let i=0;i<8;i++){
      const f=ribbonSide(b,p[i],p[(i+1)%8]);
      pane(f,b,0,187,i===6||i===2,i===6?90:0)
   }
   horizontalSlab(b,0,dy-.157,W-.13,D-.13,0xb3c8cc,48,7.2,.308);
   for(let s of sides){
      const L=n-(s>0?1:0),z=s*4.182;
      const point=(k,l)=>{
         const a=k*TAU/6+(l%2)*PI/6;
         const sx=l%2?.937:1,sz=l%2?1:.938;
         return [sin(a)*5.912*sx,dy*l,z+cos(a)*4.343*sz]
      };
      for(let l=0;l<L;l++){
         const y=l*dy;
         blockAt(b,l,'core',0,y+dy*.5,z,1.558,dy,1.366,0x658394,48);
         if(!l)continue;
         for(let i=0;i<6;i++){
            const j=l%2;
            const A=point(i,l),B=point(i+1,l),C=point(i+j,l+1),D=point(i+j-1,l+1);
            const o=fold(b,l,A,B,C,D,184,i%2?0x9dc4d2:0xe8f9fd,i%2?white:0xaacee9);
            longBeam(b,o,...A,...C,.071,0xb4cada);
            longBeam(b,o,...A,...D,.065,0x96bac4);
            if(l===L-1){
               triPanel(b,o,C,D,[0,L*dy,z],0x597c92,48);
               longBeam(b,o,...C,...D,.205,0xa8c2c7)
            }
         }
         if(l<L-1)blockAt(b,l,'floor',0,y+dy-.084,z,7.018,.166,5.72,0x95b2b7,48)
      }
   }
   // The white folded spine faces the west sidewalk of Tianfu Avenue.
   for(let l=1;l<n-1;l++){
      const X=-4.821,y=l*dy;
      const o=blockAt(b,l,'wall',X,y+dy*.5,0,2.514,dy,.604,0xadd7dc,187,HPI);
      for(let s of sides)band(b,o,X-.361,y+dy*.5,s*1.208,.169,dy,.139,0xccf7f9);
      for(let j=0;j<3;j++){
         const a=(j+l)%2===0?1:-1;
         longBeam(b,o,X-.434,y+dy*j/3,a*1.226,X-.434,y+dy*(j+1)/3,-a*1.226,.122,0xf7ffff)
      }
   }
   const f=sideAt(b,3,W,D);
   const lintel=b.all.find(o=>o.type==='lintel'&&o.x<b.x);
   if(lintel){
      f.trim(lintel,0,2.654,1.033,7.391,.187,2.089,0x6fa4b5,6);
      f.light(lintel,0,2.642,2.102,7.639,.084,.108,white,0xffd99a);
      for(const s of sides){
         const A=f.pt(s*3.02,.202),B=f.pt(s*3.91,1.901);
         longBeam(b,lintel,A[0],3.677,A[1],B[0],2.657,B[1],.087,0xd5e2e6)
      }
   }
   plaque(b,-W*.5-.784,5.497,4.237,-HPI,171);
   return b
 }
 function tv(){
   const u=420.9,v=339.31,H=37.8,n=8,dy=H/n;
   const b=site('四川广播电视台',MX(u),MZ(v),8.692,8.418,H,n,-.035,'sctv');
   b.tex=185;b.frame=0x4f5f6d;
   const scales=[1,.959,.91,.846,.783,.848,.924,.979,1];
   function point(k,l){
      const t=k*PI/4-PI*.25+(l-4)*.016;
      const r=(k%2?1:1.414214)*scales[l];
      return [sin(t)*4.141*r,l*dy,cos(t)*4.107*r]
   }
   for(let l=0;l<n;l++){
      const y=l*dy;
      for(let j=0;j<8;j++){
         const A=point(j,l),B=point(j+1,l),C=point(j+1,l+1),D=point(j,l+1);
         const o=fold(b,l,A,B,C,D,185,0xe0f4fe,0xe9f4f9);
         longBeam(b,o,...A,...D,j%2?.047:.111,j%2?0x688596:0x2e4557);
         longBeam(b,o,...C,...D,l===3||l===7?.288:.099,l===3||l===7?0x162c42:0x516d83);
         const tween=(p,q)=>p.map((v,i)=>(v+q[i])*.5);
         longBeam(b,o,...tween(A,B),...tween(C,D),.062,0x7892a6);
         triPanel(b,o,C,D,[0,y+dy,0],0x6d7e88,48)
      }
      blockAt(b,l,'core',0,y+dy*.5,0,1.91,dy,1.91,0x3f5463,48);
      blockAt(b,l,'floor',0,y+dy-.112,0,5.89,.218,5.89,0x8c9caa,48)
   }
   sideBoard(b,3,H-1.691,6.516,1.49,163,.266);
   sideBoard(b,0,3.125,6.177,1.309,163,.351);
   const p=tower(419.734,314.351,11.117,31.327,7.84,185,'四川广播电视台 · 演播厅',{rot:-.029,step:3.92,sign:172,side:3,frame:0x505764,roof:false,tint:0x8597a3});
   tower(419.236,294.024,11.86,7.13,6.52,185,'四川广播电视台 · 北馆',{rot:-.027,step:3.26,side:3,frame:0x65707b,roof:false,tint:0x9aa6ad});
   for(let s of sides){
      const f=sideAt(p,3,p.w,p.d),z=s*(p.d*.5-2);
      for(let l=0;l<p.levels;l++){
         const y=p.step*(l+.5);
         const o=f.put(l,'wall',z,y,.273,3.926,p.step,.582,0x585b65,48);
         f.trim(o,z-s*1.663,y,.536,.42,p.step,.448,0x3c4854,48);
         f.light(o,z-s*1.631,y,.773,.093,p.step,.061,azure,0x98edff)
      }
   }
   lowGarden(p,-p.w*.5-1.127,-7.55,1.091,5.152);
   lowGarden(p,-p.w*.5-1.127,6.096,1.091,5.152);
   // Street sculpture assembled from independent painted metal letters.
   const letters=[['111','100','111','001','111'],['111','100','100','100','111'],['111','010','010','010','010'],['101','101','101','101','010']];
   const colors=[0xec554a,0xffbd37,0x12baac,0x3688ce],F=sideAt(b,3,b.w,b.d);
   for(let i=0;i<letters.length;i++){
      const center=1.815+(i-1.5)*1.063;
      const o=F.put(0,'trim',center,.157,.844,1.055,.314,.706,0x506170,48);
      for(let y=0;y<5;y++)for(let x=0;x<3;x++)if(letters[i][y][x]==='1'){
         const begin=x;
         while(x<2&&letters[i][y][x+1]==='1')x++;
         F.trim(o,center+.256*((x+begin)*.5-1),.429+.257*(4-y),.844,.263+.256*(x-begin),.263,.237,colors[i],4)
      }
   }
   return b
 }
 function crystal(coords,H,name,sign,front,slope){
   const xs=coords.map(p=>p[0]),zs=coords.map(p=>p[1]);
   const U=(min(...xs)+max(...xs))*.5,V=(min(...zs)+max(...zs))*.5;
   const w=(max(...xs)-min(...xs))*.8,d=(max(...zs)-min(...zs))*.8;
   const p=coords.map(q=>[(q[0]-U)*.8,(q[1]-V)*.8]);
   const n=9,dy=H/n,b=site(name,MX(U),MZ(V),w,d,H,n,0,'profile');
   b.tex=183;b.frame=0xb7c7ca;b.poly=p;
   const cx=p.reduce((x,q)=>x+q[0],0)/p.length,cz=p.reduce((z,q)=>z+q[1],0)/p.length;
   const top=x=>H+.365+slope*(x/w+.5);
   for(let l=0;l<n;l++){
      const y=l*dy,t=y+dy;
      for(let i=0;i<p.length;i++){
        const A=p[i],B=p[(i+1)%p.length],f=ribbonSide(b,A,B),L=f.len;
        const door=i===front&&l===0,opening=door?min(4.173,L*.55):0;
        const nBay=door?3:ceil(L/4.907),pitch=door?(L-opening)*.5:L/nBay;
        for(let j=0;j<nBay;j++){
           if(door&&j===1){
             const o=portal(f,opening,dy,0xd5e1e5,sign);
             const A=f.pt(-opening*.727,.102),B=f.pt(opening*.727,.102),C=f.pt(0,1.897);
             const a=[A[0],2.871,A[1]],c=[C[0],2.783,C[1]],e=[B[0],2.871,B[1]];
             triPanel(b,o,a,e,c,0xb4e2e6,6);
             longBeam(b,o,...a,...c,.095,0xc1d7d9);longBeam(b,o,...e,...c,.095,0xc1d7d9);
             continue
           }
           const u=door?(j-1)*(pitch+opening)*.5:(j+.5-nBay*.5)*pitch;
           const o=f.put(l,'wall',u,y+dy*.5,-.107,pitch+.018,dy,.248,white,183);
           if(!j)f.trim(o,-L*.5+.065,y+dy*.5,-.054,.141,dy,.257,0xbbced3);
           if(!l||l===4||l===8){
              f.trim(o,u,t-.263,.023,pitch+.026,.524,.148,l?0x243b54:0x4f6577,4);
              f.light(o,u,t-.071,.104,pitch-.014,.058,.036,0xbcced7,0xffdfa5)
           }
           if(!l)f.trim(o,u,.331,-.033,pitch,.663,.369,0x516577,48)
        }
        const x=(A[0]+B[0]+cx)*.333,z=(A[1]+B[1]+cz)*.333;
        const floor=blockAt(b,l,'floor',x,t-.113,z,max(.619,L*.453),.179,1.164,0xc2d1d8,48,f.a);
        triPanel(b,floor,[B[0],t-.024,B[1]],[A[0],t-.024,A[1]],[cx,t-.024,cz],0xa7b9c2,48);
        if(l===n-1){
           const a=[A[0],H,A[1]],c=[B[0],H,B[1]],e=[B[0],top(B[0]),B[1]],g=[A[0],top(A[0]),A[1]];
           triPanel(b,floor,a,c,e,0xbdd5dc,183);triPanel(b,floor,e,g,a,0xd2e8ec,183,1,-1);
           triPanel(b,floor,e,g,[cx,top(cx),cz],0xa7b6bd,48);
           longBeam(b,floor,...e,...g,.174,0xdbe7e8);
           longBeam(b,floor,...a,...g,.126,0xc1cfd3);
           if(i===front&&sign)f.board(l,0,H-1.472,.177,min(L*.907,6.626),min(1.655,L*.247),sign,0x1e344e)
        }
      }
      blockAt(b,l,'core',cx,y+dy*.5,cz,1.392,dy,1.455,0xaac1c7,48)
   }
   return b
 }
 function hilton(){
   crystal([[380.15,501.662],[387.609,501.126],[386.481,495.611],[375.541,494.299],[379.41,501.047]],43.271,'希顿国际广场 · A 座',86,1,3.162);
   crystal([[368.347,512.462],[377.392,504.543],[368.496,495.504]],43.038,'希顿国际广场 · B 座',86,2,3.29);
   const c=crystal([[375.42,513.568],[389.046,513.074],[389.018,504.342],[384.627,504.12],[375.756,512.922]],43.49,'希尔顿酒店 · C 座',85,1,3.392);
   const [p,q]=c.poly;
   const F=ribbonSide(c,p,q);
   F.board(c.levels-1,0,c.H-1.468,.183,7.063,1.655,85,0x173856);
   tower(379.11,536.28,17.688,14.4,12.161,187,'ICON 大源国际中心',{sign:176,side:1,rot:-.036,frame:0x637c8d,step:4.054,roof:false});
 }


 function row(){
   royal(MX(352.177),MZ(388.652),13.8,12.8,65.1,-.031);
   buff(336.983,382.462,11.375,12.51,33.01,'环球时代中心 · B 座',164,2);
   buff(336.907,399.476,11.211,11.983,29.878,'环球时代中心 · C 座',164,0);
   buff(353.295,403.087,13.717,6.604,24.881,'环球时代中心 · D 座',-1,0);
   mall(354.84,370.827,31.521,7.489,'上闲里 · 商街',114,179);
   forecourt();metro();plaza();
   buff(344.071,451.751,12.264,16.591,34.684,'蜀都中心 · 西塔',165,2,true);
   buff(358.754,451.189,12.302,17.456,36.942,'蜀都中心 · 东塔',-1,0,true);
   tower(378.645,432.901,16.82,14.286,31.447,67,'东方希望天祥广场 · 北塔',{side:1,sign:166,rot:-.042,frame:0xb8ced1,step:4.492,roof:false});
   tower(378.42,451.392,16.04,14.358,27.71,67,'东方希望天祥广场 · 南塔',{side:1,rot:-.05,frame:0xb8ced1,step:4.616,roof:false});
   tower(290,381,18,26,25.8,64,'高新商务中心',{side:1,frame:0xc5bbad});
   tower(270,397,16,18,22.5,67,'大源商务区',{frame:0xd5c0ab});
   tower(252,377.261,19,12,15.13,69,'大源商务区',{frame:0xf0e4d1});
   tv();palms();chengda();hilton();
   campus(299.474,536.693,27.042,20.497,21.21,false);
   campus(246.602,576.613,21.984,16.588,21.473,true)
 }
 function name(u,v){
   if(u>411&&u<429&&v>288&&v<347)return '四川广播电视台';
   if(u>413&&u<448&&v>383&&v<422)return '棕榈泉国际中心';
   if(u>415&&u<434&&v>=422&&v<438.27)return '棕榈泉酒店';
   if(u>415&&u<449&&v>=438.27&&v<464)return '成达大厦';
   if(u>327&&u<390&&v>358&&v<414){
      if(v<377)return '上闲里商街';
      if(u>369)return '成都地铁大厦';
      return u<343||v>401?'环球时代中心':'皇庭国际中心'
   }
   if(u>327&&u<391&&v>=414&&v<466)
      return u>=369?'东方希望天祥广场':v<441?'蜀都赢品广场':'蜀都中心';
   if(u>364&&u<395&&v>490&&v<520)return '希顿国际广场';
   if(u>364&&u<395&&v>=520&&v<550)return '大源国际中心';
   if(u>278&&u<322&&v>517&&v<558)return '腾讯成都 A 楼';
   if(u>231&&u<268&&v>558&&v<590)return '腾讯成都 B 楼';
   return ''
 }
 return {row,royal,night,name,ribbonSide,oct,portal,sideAt,neon,plaque,seat,lowGarden}
})();
function skylineRow(){TianfuSky.row()}
function royalTower(x,z,w=43.2,d=39.6,H=208.15,rot=0){return clockTower(x,z,w,d,H,rot)}
function skylineDusk(v=0){TianfuSky.night(v)}
function skylineName(u,v){return TianfuSky.name(u,v)}
// End Tianfu Avenue.


