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
