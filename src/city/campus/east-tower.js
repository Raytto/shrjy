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
