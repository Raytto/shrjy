// Tianfu Software Park west courts and D towers. Local north is -Z.
// The survey sketch is only a coordinate reference. All art and materials below are generated.
const tfCampus=(()=>{
 const taupe=0xb5aaa3,pearl=0xf3f2ea,zinc=0x89929a,blue=0x244154,slate=0x4b535b,charcoal=0x313b45,grass=0x639043;
 const da=.03085,center=z=>-12.94+.03086*z;
 const coord=(x,y)=>[-97.6+(x-883)*.1296+(y-107)*.004,-41.6+(y-107)*.1296-(x-883)*.0024];
 const ink=0x2c4253;
 let painted=null;
 function skins(){
   const tex=uniforms.imageMap.value;
   if(!tex?.image||painted===tex)return;
   const source=tex.image,n=source.width/8,g=source.getContext('2d');
   if(!g)return;
   const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   for(let i=62;i<=63;i++){
     const X=(i%8)*n,Y=floor(i/8)*n,row=i===62;
     g.save();g.translate(X,Y);g.scale(n/512,n/512);
     g.beginPath();g.rect(0,0,512,512);g.clip();
     const tone=row?['#ad9f98','#b3a7a1','#b2a6a1','#b8aba6']:['#afb9bd','#b4bfc4','#bbc3c7','#b1bcc1'];
     fill(0,0,512,512,row?'#726960':'#848f95');
     for(let j=0;j<11;j++)for(let a=0;a<9;a++){
       let u=a*512/9,y=j*512/11;
       fill(u+1,y+1,55.75,45.44,tone[(a*3+j*5+(a*j%3))%4]);
       fill(u+1,y+1,55,.93,'#ffffff2a')
     }
     const panes=[];
     const tiers=row?1:2,across=row?3:4;
     for(let j=0;j<tiers;j++)for(let k=0;k<across;k++){
       const cx=(k+.5)*512/across,w=row?73:86,x=cx-w*.5,y=j*512/tiers+(row?37:25),h=row?427:181;
       fill(x-6,y-6,w+12,h+14,'#383b3f');
       fill(x-6,y+h+1,w+12,9,'#dedbd0');
       let sky=g.createLinearGradient(x,y,x+8,y+h);
       sky.addColorStop(0,row?'#a7c6d5':'#8eafc3');sky.addColorStop(.38,'#5c7995');
       sky.addColorStop(.41,'#374e65');sky.addColorStop(1,'#223951');
       fill(x,y,w,h,sky);panes.push([x,y,w,h]);
       const layers=row?6:3;
       for(let a=0;a<layers;a++){
         const t=y+a*h/layers;
         if((a+2*k+j)%5===4)fill(x,t,w,h/layers,'#f6cc843b');
         if((k*2+a+j)%3===0)fill(x+1,t+3,w-2,h/layers*.44,'#cadfe235');
         fill(x,t,w,row?4:5,'#18293b');fill(x,t+4,w,1.7,'#b9cbd6');
         if((a+2*k)%4===0)fill(x+6,t+14,w-14,2.3,'#ffe4ae93')
       }
       if(!row){fill(x+w*.35,y,4.2,h,'#293b49');fill(x+w*.35,y,1.15,h,'#c9d7de')}
       if(row&&k!==1){
         const s=y+(k===0?1:4)*h/6;
         fill(x,s,w,66,'#132531');fill(x+1,s,w-2,54,k===2?'#8aa7b7':'#97b1c3');
         fill(x+1,s+51,w-2,3,'#d8e1e2');fill(x+11,s+26,5,22,'#b6ccdb')
       }
       if(!row){fill(x-6,y+h+16,w+12,7,'#798991');fill(x-6,y+h+22,w+12,1.93,'#e6e1d8')}
     }
     g.restore();
     const buf=g.getImageData(X,Y,n,n);
     for(let [x,y,w,h] of panes){
       const x0=ceil((x+1)*n/512),x1=floor((x+w-1)*n/512),z0=ceil(y*n/512),z1=floor((y+h)*n/512);
       for(let z=z0;z<z1;z++)for(let k=x0;k<x1;k++)buf.data[(z*n+k)*4+3]=160
     }
     g.putImageData(buf,X,Y)
   }
   tex.needsUpdate=true;painted=tex
 }
 // A facade reference frame. Face 0 points south, 1 east, 2 north, 3 west.
 function face(b,j,r,sx=0,sz=0){
   let a=j*HPI,nx=round(sin(a)),nz=round(cos(a));
   return {
    panel(l,k,u,y,v,w,h,d,c,t=0,U=1,V=1){
      const o=blockAt(b,l,k,sx+u*nz+nx*(r+v),y,sz-u*nx+nz*(r+v),w,h,d,c,t,a,U,V);
      if(t===62||t===63)o.color=t===62?0xa0968f:0x7e94a7;
      return o
    },
    style(o,u,y,v,w,h,d,c,t=0,p=0,g=0,U=1,V=1){
      band(b,o,sx+u*nz+nx*(r+v),y,sz-u*nx+nz*(r+v),w,h,d,c,t,a,p,g,U,V)
    },
    sign(l,u,y,v,w,h,id,c){
      return boardAt(b,l,sx+u*nz+nx*(r+v),y,sz-u*nx+nz*(r+v),w,h,id,a,c)
    }
   }
 }
 // White extruded building letters, including the small raised D court number.
 function letters(f,o,u,y,v,s,k,no){
   const glyph={
    C:['0111','1000','1000','1000','1000','1000','0111'],
    D:['1110','1001','1001','1001','1001','1001','1110'],
    0:['111','101','101','101','111'],1:['010','110','010','010','111'],
    2:['111','001','111','100','111'],3:['111','001','111','001','111'],
    4:['101','101','111','001','001'],5:['111','100','111','001','111'],
    6:['111','100','111','101','111'],7:['111','001','010','010','010'],
    8:['111','101','111','101','111'],9:['111','101','111','001','111']
   };
   const str=k+no;
   let px=u-(str.length-1)*s*1.91-s*1.79;
   for(let c of str){
     const rows=glyph[c],step=c===k?s:s*.92;
     for(let j=0;j<rows.length;j++){
       for(let a=0;a<rows[j].length;a++){
         if(rows[j][a]==='0')continue;
         let e=a+1;while(rows[j][e]==='1')e++;
         f.style(o,px+(a+e-1)*step*.5,y+(rows.length-1-j)*step,v,step*(e-a)+.004,step+.006,.091,0xf6f6ea,7);
         a=e-1
       }
     }
     px+=step*(rows[0].length+1)
   }
 }
 function vents(b,l,x,z,w,d,h){
    const o=blockAt(b,l,'trim',x,h+.259,z,w,.531,d,0xc1c4c4,49);
    band(b,o,x,h+.546,z,w+.04,.052,d+.04,slate,58);
    band(b,o,x,h+.592,z,min(.67,w*.7),.058,min(.67,d*.7),0x293743,58,0,0,0,1,1,pillars)
 }
 function lobby(b,x,z,k){
    const q=blockAt(b,0,'wallInner',x,.52,z,1.98,1.025,.613,0x875439,51);
    band(b,q,x,1.074,z,2.09,.13,.69,0xb4a893,48);
    band(b,q,x-.57,1.33,z-.02,.62,.397,.106,0x102632);
    band(b,q,x-.57,1.353,z+.043,.564,.35,.029,0x63b0ca,7);
    band(b,q,x+.67,1.291,z,.319,.36,.359,0xbbc2c6,48);
    band(b,q,x+.688,1.621,z,.494,.383,.445,0x71a14f,52);
    const a=blockAt(b,0,'wallInner',x,.53,z-1.021,.559,.78,.553,0x244055,4);
    band(b,a,x,.941,z-1.226,.55,.569,.122,0x25333b);
    if(k>0)band(b,a,x,.95,z-1.304,.42,.321,.052,0xffcd68)
 }
 function awning(f,l,x,y,w,id=-1,depth=.86,clr=blue){
    const a=f.panel(l,'lintel',x,y,depth*.5,w,.19,depth+.25,clr,4);
    f.style(a,x,y-.09,depth*.74,w-.16,.049,.12,0xffde92,7);
    if(id>0)f.sign(l,x,y+.36,depth+.125,w-.12,.61,id,clr);
    return a
 }
 // D2–4 are inward-facing courtyards. They share supports per storey across three wings.
 function court(no,z){
   const x=center(z)-8.48,h=10.26;
   const b=site('软件园 D'+no,x,z,8.43,11.56,h,3,da,'campusCourt');
   b.tex=62;b.frame=taupe;
   const west=-2.652,deep=4.237;
   const segments=[
     [west,0,3.124,11.56],[1.57,-deep,5.278,3.083],[1.57,deep,5.278,3.083]
   ];
   for(let l=0;l<b.levels;l++){
     let y=b.step*l,t=y+b.step,span=b.step;
     for(let [sx,sz,w,d] of segments){
       const m=d>9?3:2;
       for(let j=0;j<m;j++){
         const px=d>9?sx:sx+w*((j+.5)/m-.5),pz=d>9?sz+d*((j+.5)/m-.5):sz;
         const ww=d>9?w:w/m,dd=d>9?d/m:d;
         let slab=blockAt(b,l===2?3:l+1,'floor',px,t-.094,pz,ww+.027,.187,dd+.023,l===2?0x737474:0x8d8480,48);
         if(l===2){
           band(b,slab,px,t+.054,pz,ww-.07,.109,dd-.05,0x616f72,58);
           if(j===0)band(b,slab,px,t+.198,pz,ww*.45,.199,dd*.48,0x8a918e,49)
         }else if(l===0){
           band(b,slab,px,t-.206,pz,ww-.083,.054,dd-.064,0xbcb3a6,49);
           band(b,slab,px,t-.246,pz,.31,.069,.979,0xffebb0,7)
         }
       }
     }
     for(let s of [-1,1]){
       for(let dx of [-3.35,-1.62,1.62,3.71])blockAt(b,l,'core',dx,y+span/2,deep*s,(l===0?.36:.284),span,.394,l===0?0xc6c0b5:0x928782,48);
     }
     if(!l){
       // Recesses at the two sides leave a line of sight right through the courtyard.
       for(let s of [-1,1]){
         let f=face(b,s>0?0:2,5.16);
         for(let i=0;i<3;i++){
           let u=(i-1)*2.227;
           if(i===1){awning(f,0,0,2.77,2.315,-1,.56,charcoal);continue}
           let q=f.panel(0,'wall',u,1.445,0,2.236,2.89,.17,0x92a5ab,6);
           f.style(q,u,1.55,.096,.094,3.056,.154,0x354c59,4);
           f.style(q,u,2.184,.104,2.241,.078,.131,0x273e48,4);
           f.style(q,u,1.043,.097,2.229,.091,.091,0xa3b5bd,5);
           f.style(q,u,.173,.097,2.234,.346,.169,0x514c48,4);
           f.style(q,u-1.078,1.47,.118,.087,2.947,.123,0x384b53,4)
         }
         const f2=face(b,1,.87,0,deep*s);
         const glass=f2.panel(0,'wall',0,1.492,0,2.526,2.98,.11,0x7192a0,6);
         f2.style(glass,0,2.057,.15,2.587,.08,.211,zinc,5);
         f2.sign(0,0,2.46,.129,1.92,.602,s>0?126:102);
         f2.style(glass,.793,.48,.38,.43,.73,.44,0x526776,49);
         f2.style(glass,.793,.974,.38,.64,.61,.58,0x568048,52)
       }
       const back=face(b,3,3.812),inside=face(b,1,-1.443);
       for(let i=-1;i<=1;i++)for(let q of [back,inside]){
          if(!i){awning(q,0,0,2.687,2.326,-1,.55);continue}
          const o=q.panel(0,'wall',i*2.44,1.465,0,2.44,2.932,.143,0x94abae,6);
          q.style(o,i*2.44,1.508,.111,.119,2.961,.158,0x354c59,4);
          q.style(o,i*2.44,2.129,.104,2.438,.109,.129,slate,4);
          q.style(o,i*2.44,.225,.112,2.442,.452,.15,0x62564e,4)
       }
       lobby(b,-2.61,-2.77,no);
       continue
     }
     // Exterior and return walls are built independently so the opening can be widened.
     const spans=[[3,4.07,0,11.56],[1,-1.196,0,5.407]];
     for(let s of [-1,1]){
       spans.push([s>0?0:2,5.62,0,8.43],[s>0?2:0,-2.84,-s*1.57,5.328],[1,4.053,-s*deep,3.111])
     }
     for(const [j,r,u,w] of spans){
       const f=face(b,j,r),n=max(1,round(w/2.78)),len=w/n;
       for(let k=0;k<n;k++){
         let q=u+(k+.5-n/2)*len;
         if(typeof parkCourtPanel==='function'&&parkCourtPanel(b,no,f,j,r,l,k,q,len,y,span))continue;
         const o=f.panel(l,'wall',q,y+span*.5-.065,0,len+.021,span-.105,.307,0xffffff,62);
         f.style(o,q,y+.036,.149,len,.095,.051,0x948d87,5);
         if(l===2)f.style(o,q,h+.047,.095,len+.043,.272,.275,0x928d87,4);
         // Projecting awning lights give the glass a readable rhythm from the road.
         if((k+l+j+no)%3===0){
           f.style(o,q-len/3,y+span*.671,.24,len*.138,.403,.043,0xa4bfcd,6,.32);
           f.style(o,q-len/3,y+span*.61,.304,len*.155,.042,.047,0x243d54,4)
         }
         if(l===1&&k===0&&((j===0||j===2)&&r>0||j===1&&r>0)){
            letters(f,o,q-len*.143,y+.062,.219,.083,'D',no)
         }
       }
     }
   }
   // Roof lanterns, maintenance hatches and restrained white lettering.
   for(let s of [-1,1]){
     vents(b,2,-2.64,s*3.96,1.27,1.413,h+.08);
     vents(b,2,1.85,s*4.37,1.42,.99,h+.08)
   }
   boardAt(b,0,-1.026,2.367,0,2.94,.88,115+no,HPI);
   const gate=face(b,1,4.097);
   gate.sign(1,no===3?1.13:4.15,4.58,.35,2.84,.932,115+no);
   return b
 }

 function eastTower(no,z){
   const a=.73,x=center(z)+7.99,w=7.54,d=3.684,n=9,h=[23.94,24.84,24.48][no-5];
   const b=site('软件园 D'+no,x,z,w,d,h,n,a,no===6?'spawn':'campusTower');
   b.tex=63;b.frame=0x84909a;
   const stone=[0xa7a7a8,0xaab0b5,0xb5b6b7][no-5],glass=[0xa6bed5,0x9bc3d5,0xaebfc5][no-5];
   for(let l=0;l<n;l++){
     const y=l*b.step,H=b.step,t=y+H,mid=y+H*.5;
     const bay=l>=2&&l<=4,last=l===n-1;
     const width=bay?w-1.15:w,xoff=(w-width)*.5;
     horizontalSlab(b,last?n:l+1,t-.072,width+.039,d+.046,last?0xb3b4ad:0x768390,48,4.07,.153,xoff,0);
     for(let sx of [-1,1])for(let sz of [-1,1]){
        const u=(sx>0?3.29:bay?-1.99:-2.414);
        blockAt(b,l,'core',u,mid,sz*1.256,.291,H,.334,0xaab2b4,48);
     }
     for(let j=0;j<4;j++){
       const r=(j%2?width:d)*.5-.086,side=!!(j%2);
       const f=face(b,j,r,xoff,0);
       const span=side?d:width,count=side?2:3,len=span/count;
       if(l===0){
          if(j===3||j===1){
             const a=awning(f,0,0,H-.24,d+.29,-1,j===3?.608:.401,slate);
             f.style(a,0,H-.149,.147,d+.39,.128,.44,0xbbc8cf,5);
             for(let s of [-1,1]){
               const support=f.panel(0,'core',s*1.43,mid,-.235,.203,H,.396,0xd9d6cf,48);
               f.style(support,s*1.43,mid,.005,.094,H,.108,0xe3c592,7)
             }
             continue
          }
          for(let k=0;k<count;k++){
            const u=(k-1)*len;
            if(k===1){
              const a=awning(f,0,u,H-.236,2.427,-1,.65,zinc);
              f.style(a,u,H-.151,.041,2.516,.155,.46,pearl,4);
              continue
            }
            // The ground panes have short collision boxes. A long box around a diagonal
            // glass wall would close both of the lobby's end doors to a walking player.
            for(let p of [-1,0,1]){
              const q=u+p*len/3;
              const o=f.panel(0,'wall',q,mid,-.18,len/3+.013,H-.027,.169,0x97aebb,6);
              f.style(o,q-len/6+.044,mid,-.077,.088,H-.01,.136,0x344a56,4);
              if(p===1)f.style(o,q+len/6-.044,mid,-.077,.088,H-.01,.136,0x344a56,4);
              f.style(o,q,.312,-.056,len/3+.009,.61,.164,0x475c6b,5)
            }
          }
          continue
       }
       for(let k=0;k<count;k++){
         const u=(k+.5-count*.5)*len;
         const spine=(j===0&&k===0||j===2&&k===2)&&l>=5;
         const dark=bay&&j===3||l===1&&j===3;
         if(typeof parkTowerPanel==='function'&&parkTowerPanel(b,no,f,j,l,k,u,len,y,H,spine,dark))continue;
         const o=f.panel(l,'wall',u,mid,0,len+.014,H-.017,.184,dark||spine?glass:stone,dark||spine?6:63);
         if(spine||dark){
           f.style(o,u,mid,.11,.076,H,.079,0x263e4d,5);
           for(let q of [-1,1])f.style(o,u,mid+q*H*.25,.102,len,.073,.081,0x668093,4)
         }
         f.style(o,u,t-.039,.088,len+.018,.123,.117,0x889296,4);
         if(k===0||k===count-1){
           f.style(o,u+(k>0?1:-1)*(len*.5-.036),mid,.094,.105,H+.018,.122,0x99a3a5,4)
         }
         if(last)f.style(o,u,h+.15,.028,len+.027,.32,.17,0xe6e9e3,4);
         if(l===1&&j===3&&k===0)letters(f,o,-.042,y+.361,.175,.178,'D',no)
       }
       if(j===3&&bay){
         for(let s of [-1,1]){
            const o=f.panel(l,'trim',s*(d*.5-.16),mid,.718,.141,H,.181,0x7e949f,4);
            f.style(o,s*(d*.5-.16),mid-.051,.83,.052,H-.14,.043,0xa4dfe9,7)
         }
         const w=f.panel(l,'wall',0,y+.331,.692,d-.29,.534,.089,0x7d929e,6);
         f.style(w,0,y+.616,.704,d-.17,.088,.113,0x516572,5)
       }
     }
     if(l===0){
       const desk=blockAt(b,0,'wallInner',1.04,.503,-.636,1.48,.99,.526,0xb9ae96,48);
       band(b,desk,1.04,1.017,-.636,1.66,.116,.578,ink);
       band(b,desk,1.487,1.223,-.621,.419,.321,.075,0x4eafdb,7);
       for(let t of [-1,1])band(b,desk,.42,H-.236,.803*t,1.76,.046,.174,0xffdda1,7)
     }
     if(l===2||l===4){
       const s=blockAt(b,l,'trim',-3.156,l===2?y+.034:t-.036,0,1.24,.192,d-.037,0xdae1dd,48);
       band(b,s,-3.68,l===2?y+.141:t-.144,0,.157,.068,d-.19,0x859eae,5)
     }
   }
   // Cantilevered framed crown, distinctive setback on the southwest ends and plant rooms.
   const faceNE=face(b,2,d*.5),sw=face(b,3,w*.5);
   faceNE.sign(1,0,3.292,.168,4.59,.94,no===6?80:115+no);
   faceNE.sign(n-1,0,h-1.254,.193,4.66,1.47,115+no);
   sw.sign(n-1,0,h-1.335,.144,3.372,1.21,115+no);
   const back=face(b,0,d*.5);
   back.sign(1,.382,3.37,.133,4.4,1.033,no===6?102:115+no);
   const corner=blockAt(b,n-1,'trim',-1.152,h+.473,0,3.998,.887,1.818,0x68727c,49);
   band(b,corner,-1.152,h+.962,0,4.11,.112,1.908,0x97a3a1,4);
   for(let i=0;i<4;i++){
     let s=i%2?1:-1,k=i<2?-1:1;
     const roof=blockAt(b,n-1,'trim',s*3.364,h+.614,k*1.402,.087,1.235,.093,0x667478,4);
     band(b,roof,0,h+1.237,k*1.402,6.816,.091,.101,0x89979d,4);
     band(b,roof,s*3.364,h+1.237,0,.104,.091,2.816,0x89979d,4)
   }
   for(let s of [-1,1])vents(b,n-1,1.82,s*.632,1.58,1.078,h+.06);
   const pole=blockAt(b,n-1,'trim',1.2,h+1.547,.35,.09,3.31,.09,0x434d55);
   band(b,pole,1.2,h+3.199,.35,.163,.149,.163,0xff7047,7);
   return b
 }
 function apartment(){
   const h=22.21;
   const main=towerAt(-22.06,-25.96,8.22,5.028,h,63,'软件园 D1 · 海棠公寓',{kind:'campusTower',step:h/9,roof:false,rot:da,sign:116,side:0,frame:0xc4c4bd,detail:1});
   const right=towerAt(-6.08,-25.44,6.826,3.337,h-.31,63,'软件园 D1 · 青年 1 号',{kind:'campusTower',step:(h-.31)/9,roof:false,rot:.841,sign:116,side:3,frame:0xaba9a4});
   for(let b of [main,right]){
     for(let i=1;i<b.levels;i++){
       const y=b.step*(i+.5);
       let glass=blockAt(b,i,'trim',b.w*.187,y,b.d*.5+.029,.74,b.step,.174,0x6d92ae,6);
       band(b,glass,b.w*.187,y,b.d*.5+.12,.149,b.step,.129,0x314752,4);
       band(b,glass,b.w*.187,y,b.d*.5+.127,.765,.079,.144,0x324653,4)
     }
     for(let s of [-1,1])vents(b,b.levels-1,b.w*.227*s,-.139,1.741,1.197,b.H+.171);
     sideBoard(b,1,3.191,2.675,.926,116,.393)
   }
   const cafe=towerAt(-23.53,-20.94,5.867,2.83,3.331,69,'软件园 D1 · 街角咖啡',{kind:'campusCourt',step:3.331,roof:false,frame:pearl,rot:da});
   boardAt(cafe,0,2.971,2.459,0,2.383,.878,126,HPI,0x17705a);
   for(let s of [-1,1]){
      const p=blockAt(cafe,0,'trim',s*1.713,2.64,1.696,1.951,.157,.994,0x246456,4);
      band(cafe,p,s*1.713,2.582,2.091,2.031,.173,.205,pearl,4)
   }
 }
 function planter(x,z,w,d,a=0,height=.38,accent=0xe88745){
   const box=piece(null,'bench',x,height*.5,z,w,height,d,0xb7ac9a,48,0,a);
   form(box,x,height+.102,z,w-.107,.207,d-.109,grass,52,a);
   let n=clamp(floor(w/.534),1,4);
   for(let j=0;j<n;j++){
     let q=(j+.5-n/2)*(w-.35)/n;
     form(box,x+q*cos(a),height+.241+.045*(j%2),z-q*sin(a),.228,.146,.239,j%3===1?0xffc965:accent,0,a)
   }
   return box
 }
 function shrub(x,z,r=1,gold=false){
   const o=anchor(null,'tree',x,1.295*r,z,.243,2.56*r,.244,0x724f31);
   form(o,x,1.156*r,z,.19*r,2.29*r,.207*r,0x6c4b31,51,.204,.007,.021);
   form(o,x,2.218*r,z,1.759*r,1.196*r,1.82*r,gold?0xd99c36:0x64963c,52,-.139,.01,.056);
   form(o,x-.27*r,2.906*r,z+.068*r,1.068*r,.859*r,1.03*r,gold?0xffcd55:0x8cb44f,52,.297,.041,.047);
   form(o,x+.55*r,2.443*r,z-.469*r,.95*r,.996*r,.804*r,gold?0xf6b942:0x568c3b,52,.071,.141,.008)
 }
 function marker(x,z,a,id,sub){
   const o=piece(null,'pole',x,1.143,z,.943,2.286,.239,0x153746,4,0,a);
   const q=(y,v,w,h,d,c,t)=>form(o,x+v*sin(a),y,z+v*cos(a),w,h,d,c,t,a);
   q(.137,0,1.154,.286,.428,0x969999,48);
   q(2.291,0,.957,.072,.253,0xfdd07e,7);
   q(1.922,.125,.846,.476,.037,0xffffff,id);
   q(1.361,.125,.859,.41,.037,0xffffff,sub);
   for(let k=0;k<4;k++)q(1.018-k*.142,.126,.671*(1-.131*(k%2)),.039,.031,k===0?0xf9af3e:0xb2cdd4,4);
   q(.302,0,.976,.076,.292,0xfaad37,4);
   form(o,x-.124*sin(a),1.657,z-.124*cos(a),.86,.462,.047,0xffffff,id,a+PI)
 }
 function d(){
    skins();const restore=seed;seed=97271;
    for(let k=0;k<3;k++){
       const b=court(k+2,[-5.68,12.33,30.09][k]);
       const a=eastTower(k+5,[-13.49,4.52,22.54][k]);
       const p=worldPair(b,2.796,.078);
       planter(p[0],p[1],1.524,1.76,.031,.279,k===1?0xf4ab49:0xd07182);
       shrub(p[0],p[1],.91+k*.081,k===1);
       for(let s of [-1,1]){
          const p=worldPair(b,.171,s*2.013);
          planter(p[0],p[1],2.281,.508,.031,.301,k?0xd4908b:0xffb35a)
       }
       // Short beds sit outside the drive envelope on the garden side of the towers.
       const p2=worldPair(a,.93,3.171);
       planter(p2[0],p2[1],1.844,.623,a.rot,.408,k===2?0xff6b6f:0xff9e35);
       const p3=worldPair(a,-.59,3.119);
       shrub(p3[0],p3[1],.773,k===0)
    }
    marker(-18.75,-4.34,1.14,80,117);
    marker(-17.48,13.81,.89,102,118);
    marker(-17.31,31.51,2.07,80,119);
    apartment();
    seed=restore
 }

 // Continuous folding plan. Each run has independent 3-D supports and street-level doors.
 function ribbon(no,A,B,beg=0,end=0,section=0,capA=true,capB=true){
   let [x,z]=coord(...A),[x1,z1]=coord(...B),dx=x1-x,dz=z1-z,L=hypot(dx,dz),ox=dx/L,oz=dz/L;
   let angle=atan2(-oz,ox),w=L+beg+end,d=3.49,n=4,h=10.948;
   let b=site('软件园 C'+no,(x+x1+ox*(end-beg))*.5,(z+z1+oz*(end-beg))*.5,w,d,h,n,angle,'campusRibbon');
   b.tex=70;b.frame=pearl;
   const count=max(2,round(w/2.58)),bay=w/count,trim=0xf3efe4;
   const wing=Math.abs(oz)>.77;
   const signSide=wing?(oz>0?0:2):(ox<0?2:0);
   for(let l=0;l<n;l++){
      const y=l*b.step,H=b.step,mid=y+H*.5,last=l===n-1;
      for(let k=0;k<count;k++){
         const u=(k+.5-count*.5)*bay;
         const floorMat=blockAt(b,last?n:l+1,'floor',u,y+H-.063,0,bay+.014,.15,d+.483,trim);
         if(last){
           // White border, dark vent mesh strip, white access strips and service openings.
           band(b,floorMat,u,h+.023,0,bay+.005,.062,2.183,0x829297,49,0,0,0,2,1);
           for(let s of [-1,1])band(b,floorMat,u,h+.088,s*1.701,bay+.028,.176,.376,0xf7f5e8);
           band(b,floorMat,u-bay*.5,h+.076,0,.082,.09,2.118,pearl,4);
           if(k===1&&count>=4)band(b,floorMat,u+.234,h+.069,0,.741,.067,.978,0x263542,58)
         }
         if((k&1)===0||k===count-1){
           let ux=u+(k===0?-.31:k===count-1?.31:0);
           blockAt(b,l,'core',ux,mid,0,.219,H,.472,0x905f4d,48)
         }
         for(let j of [0,2]){
           const f=face(b,j,d*.5-.12);
           const q=j===0?u:-u;
           if(l===0&&k===floor(count/2)&&bay>=1.997){
             const p=awning(f,l,q,H-.245,bay+.103,-1,.634,slate);
             f.style(p,q,H-.148,.252,bay+.12,.095,.791,0xf6eddf);
             for(let s of [-1,1])f.style(p,q+s*(bay*.5-.102),1.208,.035,.143,2.441,.331,0x9b604c,48);
             if(j===signSide&&section===1)f.sign(1,q,H+.422,.276,bay+.52,.717,98);
             continue
           }
           const frameOnly=k===0||k===count-1;
           const dark=(l===0&&no===8&&j===signSide)||(section===1&&no===7);
           const o=f.panel(l,'wall',q,mid,0,bay+.012,H-.062,.219,dark?0xe9e6d9:0xb8bcb9,dark&&l===0?22:70);
           const flange=frameOnly?.702:.143;
           let steel=frameOnly?0xa6634c:0x364a52;
           f.style(o,q+(k===0?-1:1)*(j===0?1:-1)*(bay*.5-flange*.5),mid,.116,flange,H-.03,.107,steel,frameOnly?48:4);
           if(l>0){
             f.style(o,q,mid-.007,.229,bay+.03,.087,.39,0xf4f2ed);
             f.style(o,q,y+.043,.139,bay+.03,.064,.28,0xeae9e0);
             if(section===1&&j===signSide){
                 f.style(o,q,mid-.222,.157,bay+.018,.32,.149,0x6d3d32,48);
                 f.style(o,q+.28,mid+.647,.135,.103,1.148,.165,0xf1f0e3,4)
             }
             if(j===signSide&&section===1&&k===0&&l===1)letters(f,o,q,mid+.157,.255,.081,'C',no)
           }else f.style(o,q,.24,.099,bay,.473,.248,0x7e4a38,48)
         }
      }
      for(let j of [1,3]){
        if(j===3&&!capA||j===1&&!capB)continue;
        const f=face(b,j,w*.5-.105);
        if(!l&&w>5){
          for(let s of [-1,1])f.panel(l,'core',1.121*s,mid,0,.263,H,.41,0x7d4638,48);
          awning(f,l,0,H-.268,2.817,-1,.542,blue);
          continue
        }
        let o=f.panel(l,'wall',0,mid,0,d-.03,H-.033,.218,0xd1d0cc,70);
        for(let s of [-1,1])f.style(o,1.57*s,mid,.129,.33,H,.203,0x98503e,48);
        if(l>0)f.style(o,0,mid+.019,.119,d+.435,.114,.436,trim);
        if(last)f.style(o,0,h+.066,.004,d+.521,.2,.281,trim)
      }
   }
   return b
 }
 function skywalk(n,A,B){
   const [x,z]=coord(...A),[x1,z1]=coord(...B),L=hypot(x1-x,z1-z)+.222,d=1.433,y=5.428;
   let b=site('C 区 · 空中连廊 '+n,(x+x1)*.5,(z+z1)*.5,L,d,y+1.59,1,atan2(z-z1,x1-x),'link');
   b.tex=70;
   for(let i=-1;i<=1;i++){
     const u=i*L/3;
     const o=blockAt(b,0,'wall',u,y+.641,0,L/3+.026,1.281,d,0xa3bbc4,6);
     band(b,o,u,y-.077,0,L/3+.031,.179,d+.121,pearl);
     band(b,o,u,y+1.313,0,L/3+.032,.141,d+.17,pearl);
     for(let s of [-1,1]){
       band(b,o,u,y+.45,s*d*.5,L/3+.025,.08,.126,blue,4);
       band(b,o,u-L*.158,y+.611,s*d*.5,.088,1.348,.103,0x293946,4)
     }
   }
   for(let s of [-1,1])blockAt(b,0,'core',s*(L*.5-.257),y*.5,0,.369,y,.719,0xc5c1b9,48)
 }
 function cTower(no,xx,zz){
   const [x,z]=coord(xx,zz),w=6.39,d=5.962,levels=10,H=24.96;
   const b=site('软件园 C'+no,x,z,w,d,H,levels,.734,'campusTower');
   b.tex=63;b.frame=pearl;
   for(let l=0;l<levels;l++){
     let y=l*b.step,h=b.step,t=y+h,mid=y+h*.5,last=l===levels-1;
     const slab=blockAt(b,last?levels:l+1,'floor',0,t-.069,0,w+.119,.158,d+.138,last?0xcac7bd:0xb1aaa2,48);
     if(!l)band(b,slab,0,t-.154,0,w-.48,.078,d-.48,0x675d56,49);
     for(let s of [-1,1])for(let r of [-1,1]){
       const q=blockAt(b,l,'core',s*2.38,mid,r*2.233,.305,h,.38,0xd6d5ca,48);
       if(!l)band(b,q,s*2.38,.238,r*2.233,.423,.531,.519,0x878278,48)
     }
     for(let j=0;j<4;j++){
       const length=j%2?d:w;
       const f=face(b,j,(j%2?w:d)*.5-.089);
       for(let i=-1;i<=1;i++){
          let span=length/3,u=i*span;
          if(l===0&&!i){awning(f,l,0,h-.235,2.53,-1,.669,0x526677);continue}
          const o=f.panel(l,'wall',u,mid,l===0?-.514:0,span+.009,h-.042,.172,l===0?0x8bacbe:0xffe2c7,l?63:6);
          if(l>0&&i===1&&(j===0||j===3)){
            f.style(o,u+.419,mid,.087,.561,h+.014,.086,0x355061,6);
            f.style(o,u+.066,mid,.109,.115,h,.087,0xd4c7b8,4);
            f.style(o,u+.755,mid,.109,.104,h,.087,0xd4c7b8,4)
          }
          if(l===1&&i===0&&(j===0||j===3)){
            f.style(o,0,h+.747,.13,2.216,1.182,.133,ink,4);
            letters(f,o,.05,h+.391,.228,.108,'C',no)
          }
          if(last)f.style(o,u,H+.311,.03,span+.017,.687,.149,0x99948a,49)
       }
     }
   }
   for(let i of [-1,0,1]){
      vents(b,9,i*1.658,-1.218,1.309,1.16,H+.08);
      vents(b,9,i*1.658,1.361,1.319,1.128,H+.08)
   }
   sideBoard(b,3,H-1.57,4.969,1.289,98,.452)
 }

 // Five shared courtyards, a narrow north-south green, two small courts and the roadside tree belt.
 // Grass is kept just below the walking threshold so the whole spine can be crossed without jumping.
 function campusGrounds(){
   const yaw=.03085;
   const grassPatch=(u,v,w,d,c=0x75a24f)=>{
      const [x,z]=coord(u,v),W=w*.1296,D=d*.1296;
      const o=piece(null,'bench',x,.051,z,W,.102,D,0xada891,48,0,yaw);
      form(o,x,.113,z,W-.146,.035,D-.133,c,52,yaw);return o
   };
   const plant=(u,v,scale=.933,gilt=false)=>{
      const [x,z]=coord(u,v);
      if(!obAt(x,.052,z,.451,3.694))shrub(x,z,scale,gilt)
   };
   const seat=(u,v,a)=>{
      const [x,z]=coord(u,v);
      if(obAt(x,.129,z,.689,2.325))return;
      const base=piece(null,'bench',x,.443,z,1.618,.164,.663,0x825339,51,0,a);
      for(let s of [-.578,.578])form(base,x+s*cos(a),.209,z-s*sin(a),.116,.412,.542,0x273544,4,a);
      form(base,x-.289*sin(a),.786,z-.289*cos(a),1.631,.386,.124,0x965835,51,a,.098)
   };
   const field=(u,v)=>{
      const [x,z]=coord(u,v),w=3.917,d=5.259;
      const pad=piece(null,'bench',x,.036,z,w,.081,d,0x477d68,4,0,yaw);
      const add=(p,dx,y,dz,W,H,D,c)=>form(p,x+dx*cos(yaw)+dz*sin(yaw),y,z+dz*cos(yaw)-dx*sin(yaw),W,H,D,c,0,yaw);
      add(pad,0,.094,0,w-.148,.047,d-.14,0x3ab090);
      add(pad,0,.122,0,.039,.017,3.801,pearl);
      for(let s of [-1,1]){
         add(pad,1.613*s,.122,0,.043,.017,4.644,pearl);
         add(pad,0,.122,2.302*s,3.269,.017,.047,pearl);
         add(pad,0,.122,.73*s,3.189,.017,.043,pearl)
      }
      const net=piece(null,'pole',x,.61,z,3.729,.054,.054,0xe5e5d4,4,0,yaw);
      add(net,0,.421,0,3.616,.035,.037,0x2f5362);
      for(let s of [-1,1])add(net,1.782*s,.381,0,.072,.668,.073,0x215653)
   };
   field(1032,457);field(1043,623);
   for(let [v,d] of [[370,32],[454,31],[538,47],[611,34],[691,36]]){
      for(let s of [-1,1]){
         grassPatch(1097+s*15,v,11.1,d,s===1?0x588842:0x69954c);
         plant(1097+s*15,v+s*4,.822+(v%5)*.063,(s+v)%4===0)
      }
   }
   for(let [v,d] of [[340,31],[386,42],[437,36],[486,39],[540,43],[592,39],[645,43],[695,39]]){
      for(let u of [1211,1242]){
         grassPatch(u,v,13.1,d,u===1211?0x628c47:0x7c9e4e);
         plant(u,v+(u===1211?6:-5),.828+(v%3)*.087,v===437||v===645)
      }
   }
   for(let [i,v] of [327,355,402,436,466,498,528,565,601,633,668,702,738].entries()){
      let u=965+round(i*.7);
      grassPatch(u,v,13.12,19.3,0x598541);
      plant(u,v,1.039+(i%3)*.091,i===1||i===10)
   }
   for(let [u,v,w,d] of [[1126,251,82,16],[1238,251,72,16],[1039,383,32,12],[1144,459,21,12],[1042,551,33,12],[1149,621,20,12],[1051,694,29,12],[1033,304,36,13]]){
      grassPatch(u,v,w,d,0x6f9850);
      plant(u-w*.294,v,.903,u%3===1);
      if(w>40)plant(u+w*.294,v,1.114)
   }
   seat(1080,394,HPI);seat(1113,517,PI);seat(1087,657,HPI);seat(1211,464,HPI);
   seat(1123,264,0);seat(1234,268,0);seat(1048,536,PI);seat(1146,603,PI)
 }

 function c(){
   skins();const restore=seed;seed=19070;
   // Digitised centrelines. The alternating deep pockets and four thin connectors are essential.
   const runs=[
     [8,[1311,280],[1134,321],.98,0,0,true,false],
     [2,[1134,321],[997,352],0,1.481,0,false,false],
     [2,[997,352],[997,415],-1.384,-1.498,1,false,false],
     [2,[997,415],[1067,415],1.588,.022,2,false,true],
     [7,[1130,415],[1174,415],.056,1.574,0,true,false],
     [7,[1174,415],[1174,475],-1.48,-1.25,1,false,false],
     [7,[1174,475],[1130,486],1.62,.053,2,false,true],
     [3,[1068,501],[1005,515],.06,1.623,0,true,false],
     [3,[1005,515],[1005,578],-1.361,-1.513,1,false,false],
     [3,[1005,578],[1070,578],1.59,.034,2,false,true],
     [6,[1130,578],[1176,578],.069,1.573,0,true,false],
     [6,[1176,578],[1176,635],-1.453,-1.24,1,false,false],
     [6,[1176,635],[1131,646],1.59,.022,2,false,true],
     [4,[1071,659],[1013,673],.029,1.679,0,true,false],
     [4,[1013,673],[1013,735],-1.373,-1.482,1,false,false],
     [4,[1013,735],[1109,735],1.616,0,2,false,false],
     [5,[1109,735],[1201,735],0,1.055,0,false,true]
   ];
   const blocks=runs.map(s=>ribbon(...s));
   for(let [k,a,b] of [[1,[1067,415],[1130,415]],[2,[1130,486],[1068,501]],[3,[1070,578],[1130,578]],[4,[1131,646],[1071,659]]])skywalk(k,a,b);
   sideBoard(blocks[0],2,3.083,6.72,.965,98,.552);
   sideBoard(blocks[16],0,3.052,6.733,.874,98,.564);
   // The three tall diamond plans form the eastern edge of the C courts.
   for(let [q,u,v] of [[12,1290,401],[11,1291,551],[10,1294,705]])cTower(q,u,v);
   const [ax,az]=coord(1178,201);
   const nr=towerAt(ax,az,14.11,5.641,8.31,70,'软件园 C1 · 新经济活力区',{kind:'campusTower',rot:da,frame:pearl,roof:false,sign:98,step:2.77});
   sideBoard(nr,2,2.843,5.505,.98,80,.455);
   vents(nr,2,-3.263,.113,2.189,1.694,nr.H+.215);
   for(let [a,b] of [[1060,373],[1057,546],[1063,706],[1112,452],[1118,610]]){
     let [x,z]=coord(a,b);
     planter(x,z,1.974,1.423,da,.227,0xec977c);
     shrub(x,z,.974,a>1090)
   }
   for(let [a,b] of [[1005,461],[1058,461],[1018,623],[1067,367],[1149,358],[1081,712],[1152,703],[1218,403],[1245,467],[1218,545],[1239,736],[1054,260],[1116,272],[1237,234],[1245,515],[1249,581]]){
      let [x,z]=coord(a,b);
      if(!obAt(x,.044,z,.491,3.155))shrub(x,z,1.007+(a%5)*.117,(a+b)%5===0)
   }
   campusGrounds();
   marker(...coord(1063,451),1.12,98,80);
   marker(...coord(1160,680),-1.18,98,80);
   seed=restore
 }
 return {d,c}
})();
function campusD(){tfCampus.d()}
function campusC(){tfCampus.c()}

