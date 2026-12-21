 // Stone wraps around the north-west corner. Keep the inset distinct from
 // the first pair of tall opening lights and keep the blank pier unbranded.
 function d4EndPier(d,l,u,y,w,h){
    const p=d.p(l,'wall',u,y+h*.5,0,w+.009,h-.024,.321,0xafabb1,48,0,2,1);
    for(let k=1;k<=4;k++)d.f(p,u,y+h*k*.25-.014,.161,w,.021,.027,0x8f9094,48);
    for(let k of [-1,0,1])d.f(p,u+w*k*.25,y+h*.5,.162,.023,h,.024,0x93969c,48);
    return p
 }
 function d4Window(d,l,u,y,w,h,art,j){
   const code=art?239:236,span=art?4:2;
   const o=d.p(l,'wall',u,y+h*.5,0,w+.009,h-.024,.32,0xffffff,code+((l-1)%span)/8192,0,1,1/span);
   o.color=art?0xd3713c:0x92989d;
   if(l&1){
     d.f(o,u,y+.107,.142,w+.009,.207,.069,art?0xdededa:0x909497);
     if(art){
       d.f(o,u,y+.852,.224,w*.839,.109,.187,0x908d89,5);
       d.f(o,u,y+.921,.217,w*.84,.017,.161,0xf58943,7)
     }else{
       // A staggered group of projecting, top-hinged opening lights. Their
       // lower edges catch the light even when seen obliquely from the road.
       const n=(j*5+l+floor(abs(d.Z+d.X)))%3;
       for(let m of n===1?[0,1]:[n-1]){
          const x=u+w*m/3,h0=1.273+.077*((j+l)%3);
          d.f(o,x,y+h0,.383,w*.111,1.246,.092,0x668295,6,0,-.336);
          d.f(o,x,y+h0-.59,.576,w*.127,.071,.141,ivory,5);
          d.f(o,x,y+h0-.54,.504,w*.128,.109,.196,0x2b3a4f)
       }
     }
   }else if(art)d.f(o,u,y+h-.193,.17,w+.012,.289,.134,ivory);
   if(art)for(let k of [-1,1])d.f(o,u+k*w*.424,y+h*.5,.179,.095,h+.008,.191,ivory,5);
   return o
 }
 // The real west elevation has one cut-in bay above three contiguous lights.
 // The interior and the exact mullion pitch are fictional.
 function d4Recess(d,l,u,y,w,h){
   const {f,p}=d;
   const q=d.clear(l,'wall',u,y+h*.5,-.638,w-.088,h,.181,159);
   for(let i of [-1,1]){
      const r=p(l,'wall',u+i*(w*.5-.085),y+h*.5,-.247,.188,h,.896,0x82848b,48);
      f(r,u+i*(w*.5-.086),y+h*.5,.217,.142,h,.065,0xc0c1bf,5)
   }
   for(let i=0;i<=5;i++)f(q,u+w*(i/5-.5),y+h*.5,-.6,.069,h,.164,matte,5);
   for(let i of [0,1,2])f(q,u,y+h*i*.5,-.587,w,.073,.179,matte,5);
   f(q,u,y+.215,-.562,w,.431,.176,0x405467,6);
   f(q,u,y+h-.124,-.501,w,.231,.381,metal);
   if(l===3)f(q,u,y+.028,-.031,w,.091,.651,0xabb3bb,5);
   return q
 }
 function d4View(d,l,u,y,w,h){
   const {f}=d,a=d.clear(l,'wall',u,y+h*.5,0,w+.005,h-.017,.208,114);
   // Keep the two west viewing bays in line with the seats. The transom
   // sits above seated eye height and does not cut through the horizon.
   const lounge=d.lx<-31.9;
   const pier=w*(lounge?.125:.213),space=w/3,base=(l&1)?.562:.272,hat=(l&1)?.305:.553;
   f(a,u,y+base*.5,0,w,base,.344,0xb7b8bb,48);
   f(a,u,y+h-hat*.5,0,w,hat,.344,0xb7b8bb,48);
   for(let i=0;i<4;i++){
      const x=u+(i-1.5)*space,edge=i===0||i===3,offset=i===0?1:i===3?-1:0;
      f(a,x+offset*pier*.25+(lounge&&!edge?Math.sign(x-u)*.259:0),y+h*.5,0,edge?pier*.5:pier,h-.013,.337,0xb9babe,48)
   }
   for(let i of [-1,0,1]){
      const x=u+i*(space+(lounge?.1295:0)),v=space-pier+(lounge?(i?-.259:.518):0);
      f(a,x,y+base+.042,.049,v+.055,.091,.298,alum,5);
      f(a,x,y+(lounge?2.523:1.423),.049,v,.079,.187,matte,5);
      f(a,x+v*.48,y+h*.5,.111,.066,h-base-hat,.138,dark,5);
      f(a,x-v*.51,y+(base+h-hat)*.5,.164,.052,h-base-hat,.108,ivory,5);
      if(lounge&&!i)f(a,x,y+(h-hat+2.523)*.5,.119,.05,h-hat-2.523,.093,dark,5)
   }
   // The two inner lights above the west portal form a narrow coloured
   // ribbon. Both viewing seats keep their own full-height clear window.
   if(lounge&&l<=2){
      const x=u-Math.sign(u)*(space+.128);
      f(a,x,y+h*.5,.158,1.953,h-.249,.048,0xffffff,239+(l-1)/8192,0,0,0,1,.25);
      f(a,x,y+.243,.193,2.013,.224,.086,alum,5)
   }
   if(l&1){
      const x=u+(u<0?-1:1)*(space+(lounge?.1295:0));
      f(a,x,y+1.315,.364,w*.108,1.224,.092,0x647d95,6,0,-.329);
      f(a,x,y+.748,.558,w*.124,.081,.146,ivory,5)
   }
   return a
 }
 // The west facade is a rhythm of three narrow, recessed windows per bay.
 // Keep the two viewing bays transparent and all facade pieces breakable.
 function westWindows(d,l,u,y,w,h,j,clear){
    const {f}=d,shade=[0x565860,0x5a5b61,0x595b62,0x5c5c63][(j+l)%4];
    const pier=0x67696e,alloy=0xb4b9bd,ink=0x30363e;
    const sign=l===4&&(j<2||j>=8);
    const bottom=sign?.261:l===1?1.355:.537,top=sign?1.715:h-.337,glassH=top-bottom;
    const o=clear?d.clear(l,'wall',u,y+h*.5,0,w+.009,h-.021,.304,121)
      :d.p(l,'wall',u,y+h*.5,-.082,w+.009,h-.021,.163,shade,48,0,3,2);
    const pitch=w/3,ww=clear?1.267:1.019;
    f(o,u,y+bottom*.5,.064,w+.008,bottom,.198,shade,48,0,0,0,3,1);
    if(sign){
      f(o,u,y+(top+h)*.5,.064,w+.008,h-top+.005,.198,0x49454a,48,0,0,0,3,1);
      D4Identity.west(d,o,u,y,w,j)
    }else f(o,u,y+h-.168,.064,w+.008,.341,.198,shade,48);
    f(o,u,y+h-.012,.166,w+.013,.036,.037,0x383d43,5);
    if(l===1){
      f(o,u,y+.025,.196,w+.021,.133,.254,0x33383e,5);
      f(o,u,y-.022,.302,w+.023,.052,.093,alloy,5)
    }
    for(let i=0;i<4;i++){
       const edge=i===0||i===3,dx=(pitch-ww)*(edge?.5:1);
       const x=u+(i-1.5)*pitch+(i===0?.5:i===3?-.5:0)*dx;
       f(o,x,y+(bottom+top)*.5,.062,dx+.01,glassH+.009,.202,shade,48,0,0,0,1,2);
       if(!edge)f(o,x,y+h*.5,.159,.019,h-.027,.021,pier,5)
    }
    for(let i=-1;i<=1;i++){
       const x=u+i*pitch,cy=y+(bottom+top)*.5;
       const pane=(l*7+j+i+11)%4,palette=[0x516777,0x617382,0x485e71,0x6a7d89];
       if(!clear)f(o,x,cy,.009,ww-.055,glassH,.058,palette[pane],6);
       for(let sign of [-1,1]){
         f(o,x+sign*(ww*.5-.027),cy,.077,.067,glassH,.148,ink,5);
         f(o,x+sign*(ww*.5+.016),cy,.135,.029,glassH,.053,alloy,5)
       }
       const sill=bottom+.988;
       for(let z of [bottom,sill,top])f(o,x,y+z,.087,ww+.027,.062,.151,ink,5);
       f(o,x,y+bottom-.014,.196,ww+.102,.072,.222,alloy,5);
       if(pane!==3||j===4||j===5){
         const a=-.31-.047*((j+i+4)%3),cy=y+sill-.481*cos(a);
         const v=.135-.481*sin(a),bcy=cy-.477*cos(a),bv=v-.477*sin(a);
         f(o,x,cy,v,ww-.079,.956,.057,pane===1?0x8596a9:0x677f96,6,0,a);
         for(let q of [-1,1])f(o,x+q*(ww*.5-.044),cy,v+.032,.043,.992,.064,alloy,5,0,a);
         f(o,x,bcy,bv,ww+.027,.078,.092,0xd9dddf,5,0,a);
         f(o,x,bcy-.037,bv-.013,ww+.024,.037,.079,ink,5,0,a)
       }
    }
    return o
 }
