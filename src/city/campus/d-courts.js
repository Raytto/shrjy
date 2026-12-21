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
