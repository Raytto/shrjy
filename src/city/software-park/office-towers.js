 function court(no,U,V,lot=null){
   const step=4.125,w=64.8,d=72.8,H=5*step,west=-11.6,cut=15.017,k=no-2;
   const b=site('软件园 D'+no,...(lot?[lot.x,lot.z]:gp(27,U,V)),w,d,H,5,lot?.a||0,'campusCourt');
   if(!lot)low.push(b);
   b.tex=no===4?236:224;b.frame=no===4?0x93979c:stone;
   const nz=-25.765,depth=21.732;
   for(let l=0;l<=5;l++){
     const y=step*l,c=l===5?0x737a7b:l?0xb8b0a7:0xaaa398;
     if(no===4&&l&&l<5)D4Office.decks(b,l,plates,c);
     else if(no===4&&!l){
       plates(b,0,-32.4,-36.4,-30.007,36.4,11.1,0,c);
       plates(b,0,-13.565,-36.4,west,36.4,11.1,0,c);
       plates(b,0,-30.007,-4.19,-13.565,4.19,11.1,0,c);
       for(const s of [-1,1])plates(b,0,-30.007,s<0?-36.4:34.005,-13.565,s<0?-34.005:36.4,11.1,0,c);
       D4Office.decks(b,0,plates,c)
     }else plates(b,l,-32.4,-36.4,west,36.4,11.1,y,c);
     if(no===4&&l>0&&l<5){
       plates(b,l,west,cut,19.11,36.4,11.1,y,c);
       plates(b,l,19.11,cut,25.81,20.344,11.1,y,c);
       plates(b,l,19.11,25.416,25.81,36.4,11.1,y,c);
       plates(b,l,25.81,cut,32.4,36.4,11.1,y,c)
     }else plates(b,l,west,cut,32.4,36.4,11.1,y,c);
     let landing=null;
     if(!l||l===5)landing=plates(b,l,west,-36.4,32.4,-cut,11.1,y,c,[15.6,-25.184]);
     else{
       landing=plates(b,l,west,-36.4,19.11,-cut,11.1,y,c,[15.6,-25.184]);
       plates(b,l,19.11,-36.4,25.81,-25.416,11.1,y,c);
       plates(b,l,19.11,-20.344,25.81,-cut,11.1,y,c);
       plates(b,l,25.81,-36.4,32.4,-cut,11.1,y,c);
     }
     if(l===5)break;
     if(typeof shaft==='function')shaft(b,l,15.6,-26.76,landing,['接待大厅','创意工作室','程序组','产品组','园景书吧'][l]);
     const col=no===4?(l?.82:.90):(l?.74:.8),entryCol=no===4?col:.70;
     for(let s of [-1,1]){
       for(let x of [-30.67,-12.653,3.822,16.716,30.784])for(let z of [15.736,35.121]){
          const p=blockAt(b,l,'core',x,y+step*.5,z*s,col,step,col,l?0xb2a598:0xc8c1b4,48);
          if(!l)band(b,p,x,.337,z*s,no===4?.94:.811,.677,no===4?.94:.785,matte,48)
       }
       const post=blockAt(b,l,'core',-30.771,y+step*.5,s*5.162,entryCol,step,entryCol,cream,48);
       if(no===4&&!l)band(b,post,-30.771,.337,s*5.162,.94,.677,.94,matte,48)
     }
     if(!l){
       for(let s of [-1,1]){
         const j=s>0?0:2;
         const side=face(b,j,34.16);
         slidingDoor(side,0,7.917,lobbyWall(side,l,y,step,60.011,0,7.917,115+no));
         lobbyWall(face(b,2-j,-17.283,8.313),l,y,step,43.506,-s*14.285,5.387,115+no);
         const east=face(b,1,30.028,0,s*25.717),main=no===4&&s<0;
         const lintel=lobbyWall(east,l,y,step,16.924,s*4.042,s<0?7.389:5.634,main?0:115+no,!main);
         if(main)eastArrival(east,-4.042,lintel)
         slidingDoor(east,s*4.042,s<0?7.389:5.634,lintel)
       }
       const westFront=face(b,3,30.007);
       if(no===4){
         // A five-bay colonnade extends past both return ramps (±18.4 m).
         // Recess the shop windows behind the piers, leaving a continuous walk.
         const header=lobbyWall(westFront,0,0,step,68.428,0,41.6,0,false);
         const rear=face(b,3,26.64);
         rear.arcade=true;
         lobbyWall(rear,0,0,step,18.47133,0,8.48,0,false);
         westApproach(westFront);
         westGallery(b,westFront,header)
       }else lobbyWall(westFront,0,0,step,68.428,0,5.436,115+no);
       lobbyWall(face(b,1,-13.424),0,0,step,34.525,0,no===4?7.746:5.725,no===4?0:115+no,no!==4)
     }else{
       const spans=[
         [face(b,3,32.24),72.8,10,1],
         [face(b,1,-11.782),30.12,4,2]
       ];
       for(let s of [-1,1]){
         spans.push([face(b,s<0?2:0,36.237),64.8,10,3]);
         spans.push([face(b,s<0?0:2,-15.179,10.402),43.988,7,4]);
         spans.push([face(b,1,32.235,0,s*25.698),21.402,3,5,s])
       }
       for(const [a,width,n,tag,side] of spans){
         const span=width/n;
         for(let j=0;j<n;j++){
           const u=span*(j+.5-n*.5);
           const name=tag===5&&j===(no===4&&side<0?0:1)||tag===3&&j===2;
           const art=no===4?(tag===4&&j===5&&a.lz<0||tag===3&&j===6):tag===5&&j===1&&side<0||tag===3&&j===6||tag===4&&j===5;
           const windowed=tag===1&&(j===4||j===5)||tag===3&&(j===4||j===8)||tag===4&&(j===1||j===4)||tag===5&&j===2&&side>0;
           const notch=no===4&&tag===1&&j===2&&l>=3;
           const pier=no===4&&(tag===1&&j===0||tag===3&&j===9&&a.lz<0-35);
           const glazed=no===4&&(tag===4&&a.lz>0+14&&l===4||
             tag===5&&side>0&&(j===0||l===4)||tag===3&&a.lz>0+35&&j>=8);
           const wall=glazed?EastCourt.ribbon(a,l,u,y,span,step,tag===3&&j===9):no===4&&tag===1?westWindows(a,l,u,y,span,step,j,windowed):pier?d4EndPier(a,l,u,y,span,step):name&&l===1?a.p(l,'wall',u,y+step*.5,0,span+.009,step-.024,.32,b.frame,48):
             notch?d4Recess(a,l,u,y,span,step):
             no===4&&windowed?d4View(a,l,u,y,span,step):
             no===4?d4Window(a,l,u,y,span,step,art,j):outside(a,l,u,y,span,step,224,windowed,b.frame);
           if(no!==4&&!windowed&&!name&&(tag===1||tag===3)&&(j*19+l*3+no)%5<2){
             const x=u-span*.333,y0=y+step*.645,w=span*.143;
             a.f(wall,x,y0,.194,w,1.364,.105,0x17232d);
             a.f(wall,x,y0+.126,.424,w,1.096,.095,0xabbfca,6,0,-.327);
             a.f(wall,x,y0-.413,.608,w+.033,.063,.106,alum)
           }
           if(l===1&&name&&!glazed){
             a.f(wall,u,y+1.545,.239,span-.094,3.072,.146,no===4?0x666d76:stone,48);
             letters(a,wall,u,y+.391,.359,.334,'D'+no,lit,7,true)
           }
           if(l===4&&!notch)a.f(wall,u,y+step+.199,.023,span+.008,.452,.33,no===4?0xb8bcbe:0xb0a59c,48)
         }
       }
     }
   }
   stairwell(b,no);
   if(!lot)dCornice(b,no);
   if(no===4){
     stairwell(b,no,22.88);
      reception(b);
      D4Office.stairs(b,local,lift,flatNumber)
   }
   for(let s of [-1,1]){
     for(let x of [-25.32,-15.81,2.428,8.628,17.391])airPlant(b,5,x,26.425*s,H,1.398);
     const room=blockAt(b,5, 'trim',-23.22,H+1.201,s*16.339,7.971,2.443,4.54,0x959ea1,49);
     band(b,room,-23.22,H+2.437,s*16.339,8.093,.177,4.755,ivory,4)
   }
   const lantern=blockAt(b,5,'trim',22.539,H+.633,-22.887,7.461,1.198,5.771,0x7093a1,6);
   for(let i=-2;i<=2;i++)band(b,lantern,22.539+i*1.806,H+1.245,-22.887,.129,.105,5.909,alum,5);
   return b
 }

 function* dzone(){
   for(const pair of [[2,397],[3,534],[4,670]]){court(pair[0],1472,pair[1]);yield}
   if(typeof officeTower==='function')for(const pair of [[5,340],[6,479],[7,614]]){officeTower(pair[0],1590,pair[1]);yield}
 }

 function shaft(b,l,x,z,deck,label){
    const y=b.step*l,h=b.step;
    const rear=blockAt(b,l,'core',x,y+h*.5,z-2.843,4.273,h,1.124,0x95a2a3,48);
    for(let s of [-1,1])blockAt(b,l,'wallInner',x+s*1.707,y+h*.5,z-1.197,.897,h,2.217,0x95a2a3,48);
    band(b,rear,x,y+h-.493,z-.033,4.396,.874,.317,dark,5);
    band(b,rear,x,y+h-1.031,z+.137,4.169,.073,.19,lit,7);
    for(let s of [-1,1])band(b,rear,x+s*1.662,y+1.511,z-.007,.947,2.996,.201,0xac985d,51);
    return lift(b,l,x,z,0,deck,label)
 }
 function skyWindow(a,l,u,y,w,h){
   const {p,f}=a;
   let sill;
   for(let k of [-1,0,1]){
      const x=u+k*w/3,o=p(l,'wall',x,y+.336,0,w/3+.003,.672,.264,0x8c999b,48);
      f(o,x,y+.678,-.118,w/3+.012,.093,.516,0xb0805e,51);
      if(!k)sill=o
   }
   const cap=p(l,'lintel',u,y+h-.25,0,w+.011,.5,.263,0xb3b9b9,48);
   for(let s of [-1,1]){
      f(cap,u+s*(w*.5-.178),y+h*.5,0,.359,h,.323,0x617d92);
      f(cap,u+s*(w*.5-.364),y+h*.5,.068,.091,h,.221,matte)
   }
   f(cap,u,y+h-.654,-.235,w+.029,.137,.329,dark);
   f(cap,u,y+h-.736,-.316,w-.766,.055,.138,amber,7);
   return sill
 }
 function towerTerrace(b,no,deck){
   const y=b.H,l=b.levels;
   const hut=blockAt(b,l,'trim',-12.18,y+1.749,-6.373,6.412,3.497,.961,0x829ca8,49);
   for(let s of [-1,1]){
     blockAt(b,l,'trim',-12.18+s*2.431,y+1.749,-4.359,1.57,3.497,3.068,0x829ca8,49);
     band(b,hut,-12.18+s*1.389,y+1.716,-3.163,.591,3.418,.39,alum,49)
   }
   band(b,hut,-12.18,y+3.042,-3.104,4.226,.931,.421,alum,4);
   band(b,hut,-12.179,y+3.541,-4.44,7.282,.243,5.41,ivory);
   band(b,hut,-12.18,y+3.405,-1.92,6.592,.053,.134,lit,7);
   lift(b,l,-12.18,-2.739,0,deck,'屋顶露台',y,true);
   for(let s of [-1,1])for(let j of [0,1]){
     const a=face(b,(s>0?0:2)+j,j?27.288:11.269);
     const width=j?22.574:54.642,n=j?5:11;
     for(let i=0;i<n;i++){
        const u=(i+.5-n*.5)*width/n;
        // Use the published 68.10 m height for this lip; retain the roof
        // walking plane and shaft head unchanged.
        const lip=68.1-y;
        const r=a.p(l,'trim',u,y+lip*.5,0,width/n+.058,lip,.187,0x74868c,5);
        a.f(r,u,y+lip-.0525,0,width/n+.067,.105,.229,0xbbc6c6,5);
        if(i%3===0||i===n-1)a.f(r,u-width/n*.44,y+1.791,0,.126,3.552,.128,0x71858f,5);
        a.f(r,u,y+3.531,0,width/n+.071,.224,.173,0x667581,5)
     }
   }
   for(let s of [-1,1]){
     for(let i=0;i<3;i++)airPlant(b,l,3.214+i*6.128,s*5.293,y,1.663);
     const stack=blockAt(b,l,'trim',18.63,y+1.583,s*3.129,4.274,3.146,4.906,0x8c9090,49);
     band(b,stack,18.661,y+3.213,s*3.129,4.414,.161,5.122,0xb4babc,5)
   }
   for(let s of [-1,1]){
      const post=blockAt(b,l,'trim',-24.17,y+1.142,s*7.591,.153,2.234,.17,metal,5);
      band(b,post,-24.17,y+2.322,s*7.591,.291,.199,.288,0xf55c34,7)
   }
   const pole=blockAt(b,l,'trim',16.92,y+4.175,.277,.156,8.312,.15,metal,5);
   band(b,pole,16.92,y+8.347,.277,.289,.227,.297,0xfc6d54,7);
   // Put the additional building number on the short roof edge, clear of the 17F view.
   const front=face(b,3,27.278);
   const mark=front.p(l,'trim',0,y+1.846,0,6.939,2.992,.223,dark);
   front.f(mark,0,y+1.847,.129,6.839,2.931,.053,0xffffff,115+no)
 }
 function officeTower(no,U,V){
   const levels=17,step=3.956,H=step*levels;
   const b=site('软件园 D'+no,...gp(27,U,V),55.2,23.15,H,levels,.73,no===6?'spawn':'campusTower');
   high.push(b);b.tex=225;b.frame=metal;
   const labels=['接待大厅','双屏工作室','露台会议室','协作工位','产品部','开发工位','调试组','休息廊','灯光组','动画组','场景组','声音组','档案室','创意组','设计组','安静层','落日书吧'];
   for(let l=0;l<=levels;l++){
     const y=step*l,lo=(l>=3&&l<=7)?-22.024:-27.6;
     const deck=plates(b,l,lo,-11.575,27.6,11.575,11.79,y,l===levels?0xa5a9a5:l?0xa3abae:0xb2b2a9,[-12.18,-1.163]);
     if(l===levels){towerTerrace(b,no,deck);break}
     shaft(b,l,-12.18,-2.739,deck,labels[l]);
     const inset=l>=2&&l<=7,off=inset?2.788:0,width=55.2-off*2;
     for(let s of [-1,1]){
       for(let x of [-24.769,-4.826,10.89,24.598]){
         const col=blockAt(b,l,'core',inset&&x< -22?-20.931:x,y+step*.5,s*9.704,.694,step,.697,l?0xb1b8b8:0xd2d3cc,48);
         if(l===0)band(b,col,x,.488,s*9.704,.83,.978,.847,matte,48)
       }
     }
     if(!l){
       for(let s of [-1,1]){
         const a=face(b,s>0?1:3,24.221);
         const gap=s>0?6.857:7.842;
         slidingDoor(a,0,gap,lobbyWall(a,0,0,step,19.213,0,gap,115+no));
         lobbyWall(face(b,s>0?0:2,9.515),0,0,step,48.313,0,5.838,115+no);
         for(let end of [-1,1]){
           const pillar=a.p(0,'core',end*8.797,step*.5,2.803,.877,step,.779,cream,48);
           a.f(pillar,end*8.797,step*.5,3.211,.179,step-.372,.034,lit,7)
         }
       }
       continue
     }
     for(let j=0;j<4;j++){
       const end=!!(j%2),d=face(b,j,end?width*.5-.165:11.412,off),span=end?23.15:width,n=end?4:8,len=span/n;
       if(j===3&&inset){
         lobbyWall(d,l,y,step,23.137,l===2?0:null,3.528,0,false);
         for(let s of [-1,1]){
            const spine=d.p(l,'trim',s*10.722,y+step*.5,5.649,.683,step,.842,0x8a9298,48);
            d.f(spine,s*10.701,y+step*.5,6.098,.195,step,.071,0xb8ddef,7)
         }
         if(l===2)for(let i=0;i<5;i++){
            const u=(i-2)*4.376;
            const rail=d.p(l,'trim',u,y+.491,5.448,4.408,.99,.149,0x86aec3,6);
            d.f(rail,u,y+1.046,5.491,4.444,.111,.183,alum,5)
         }
         continue
       }
       for(let k=0;k<n;k++){
         const u=len*(k+.5-n*.5),open=(!end&&(k===1&&j===0||j===2&&k===2||j===2&&k===6));
         const cap=j===2&&k===6&&l===16;
         const closest=j===3&&k===1&&l===1;
         const border=(j===0&&k===0||j===2&&k===n-1)&&l>=8||j===3&&(k===0||k===n-1)&&l>=9;
         const o=cap?skyWindow(d,l,u,y,len,step):border?
            d.p(l,'wall',u,y+step*.5,0,len+.012,step-.016,.262,0x7895aa,6):
            outside(d,l,u,y,len,step,225,open);
         if(border){
           d.f(o,u,y+.375,.121,len+.016,.464,.053,0x516878,5);
           d.f(o,u,y+step*.5,.163,.114,step,.093,0x547384,5)
         }
         if(closest){
           d.f(o,u,y+1.736,.181,len-.012,3.426,.087,0x728994,48);
           letters(d,o,u,y+.493,.391,.358,'D'+no,lit,7,true)
         }
         if((l===1||l===8||l===16)&&!closest)d.f(o,u,y+step-.246,.162,len+.039,.288,.156,0x9caaad,5)
       }
     }
   }
   return b
 }
