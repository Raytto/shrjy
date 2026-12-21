 // The riverside group has a stepped skyline, pale vertical blades and deep blue balcony bands.
 function riverside(){
   const beds=[
     [1450,415,6.461,4.66,32.794,.071],[1492,398,6.386,4.467,36.02,-.019],
     [1533,402,6.223,4.413,35.733,-.042],[1575,430,6.493,4.534,36.659,-.083],
     [1617,450,6.391,4.377,33.204,-.119],[1470,447,6.674,4.443,31.045,.012],
     [1511,437,6.696,4.353,32.381,-.114],[1552,460,6.206,4.178,31.9,-.137]
   ];
   for(let i=0;i<beds.length;i++){
      let [u,v,w,d,h,angle]=beds[i],n=i===1||i===2||i===3?10:9;
      const b=plot('远大海湾云锦一期 · '+(i+1),u,v,w,d,h,n,angle);
      b.tex=146;b.frame=pearl;
      for(let l=0;l<n;l++){
         const last=l===n-1,H=b.step,y=l*H,mid=y+H*.5,t=y+H;
         let slab=blockAt(b,last?n:l+1,'floor',0,t-.082,0,w+.163,.183,d+.32,0xd8e0e0,48);
         if(last)band(b,slab,0,h+.211,0,w-.263,.467,d-.296,0xbfcacc,49);
         for(let s of [-1,1])blockAt(b,l,'core',s*1.556,mid,0,.364,H,.326,0xdcdbd5,48);
         for(let j=0;j<4;j++){
            const f=face(b,j),front=j%2===0,span=front?w:d;
            if(!l){
               if(front){
                  for(let s of [-1,1]){
                     const u=s*(w*.5-.951),o=f.put(0,'wall',u,mid,-.254,1.917,H,.314,0x96a8a9,6);
                     f.add(o,u,.378,-.061,1.921,.748,.172,0x756960,49);
                     f.add(o,u+s*.114,mid,-.051,.101,H,.134,0x3a4449,4);
                     f.add(o,u-s*.85,mid,-.073,.221,H,.208,0xc3baa7,48);
                     f.add(o,u,H-.782,-.079,1.917,.138,.182,slate,4)
                  }
                  const shade=f.put(0,'lintel',0,H-.412,.173,w+.296,.201,.925,ink,4);
                  f.add(shade,0,H-.37,.679,w+.324,.095,.08,top,7);
                  if(j===2&&(i===1||i===3))f.sign(1,0,H+.367,.262,4.651,1.08,133,0x294149)
               }else f.put(0,'wall',0,mid,-.35,d,H-.1,.311,0x91adba,6);
               continue
            }
            if(front){
               const s=(j===0?1:-1)*(i%2===0?1:-1);
               const tone=[0xe8f6f7,0xf2f9fb,0xf8f8f1,0xe4efea,0xf5efea][i%5];
               for(let q of [-1,1]){
                  const a=q*w*.247;
                  const o=f.put(l,'wall',a,mid,-.129,w*.5+.026,H-.021,.255,tone,146);
                  f.add(o,a+q*(w*.25-.278),mid,.074,.399,H+.012,.233,0xdcdfdf,4);
                  if(q===s){
                    f.add(o,q*.213,mid,.106,.326,H,.268,0xebece7,4);
                    if(l%3===0||i%3===0)f.add(o,q*.546,mid,.105,.147,H,.265,0xc5d3d7,4);
                    // Asymmetric balcony returns and silver vertical blades are visible from the bridge.
                    if(j===2){
                       const edge=abs(q*w*.248);
                       f.add(o,q*(edge+.077),y+H*.486,.114,w*.475,.112,.268,0xe5e8e6,4);
                       if(i%3!==2)f.add(o,q*(w*.5-.578),mid,.154,.142,H+.02,.273,0xafc1c9,5)
                    }
                  }
                  if(last)f.add(o,a,h+.289,.016,w*.5+.168,.633,.316,pearl,4);
               }
            }else{
               let o=f.put(l,'wall',0,mid,-.148,d+.016,H-.015,.282,0xc7dcdf,146);
               f.add(o,.078,mid,.122,d*.247,H+.011,.204,0xe9ebe7,49);
               f.add(o,-.574,mid,.142,.147,H,.277,0xa0abad,4)
            }
         }
      }
      airRoom(b,n-1,.287,-.097,h+.397,2.517,1.615);
      const e=face(b,2);
      for(let side of [-1,1]){
         let cap=e.put(n-1,'trim',side*(w*.5-.34),h+.641,-.15,.317,1.303,.441,0xcfdadf,4);
         e.add(cap,side*(w*.5-.33),h+1.211,-.869,.358,.152,1.953,0xe3e2dd,4)
      }
   }
   const h=4.293,club=plot('远大海湾云锦 · 蓝钻会所',1508,468,9.165,4.392,h,1,-.181);
   club.tex=65;
   const roof=blockAt(club,1,'floor',0,h-.092,0,9.741,.238,4.938,pearl,49);
   band(club,roof,0,h+.106,0,8.918,.191,4.172,0x6d9965,52);
   for(let j=0;j<4;j++){
      let span=j%2?club.d:club.w,N=j%2?2:3;const f=face(club,j);
      for(let k=0;k<N;k++){
        let q=(k+.5-N*.5)*span/N;
        if(j%2===0&&k===1){
           const a=f.put(0,'lintel',q,h-.682,.238,3.149,.201,1.169,slate,4);
           f.add(a,q,h-.721,.841,3.17,.128,.121,0xe9c77d,7);
           continue
        }
        const o=f.put(0,'wall',q,h*.5,-.192,span/N+.034,h-.037,.34,0xc7e4de,65);
        if(j%2===0)f.add(o,q,h*.5,.061,.115,h*1.18,.155,pearl,4,0,k?-.491:.491)
      }
   }
   sideBoard(club,0,3.842,4.146,.787,142,.276);
   panel(...map(1541,481),-.435,2.471,133,1.628,blue);
   for(let [x,z] of [[1430,438],[1440,444],[1470,419],[1492,420],[1490,437],[1521,420],[1540,431],[1554,439],[1567,449],[1597,453],[1594,465],[1628,477]]){
      const [sx,sz]=map(x,z);
      if(!obAt(sx,.05,sz,.559,3.71))ashTree(sx,sz,x%3===1,.864)
   }
 }


 function westHomes(){
    // White walk-ups, brick plinths and projecting glazed winter gardens at the bend of the river.
    const pts=[[582,894,8.675],[648,903,10.273],[719,899,10.558],[582,930,8.667],[646,939,10.971],[715,940,9.79],
      [572,968,8.226],[638,974,10.591],[711,976,9.218],[577,998,9.447],[642,997,10.715],[716,997,9.704]];
    for(let i=0;i<pts.length;i++){
       let [u,v,w]=pts[i],d=3.866,h=6.629+(i%4)*.273;
       let b=plot('左岸花都',u,v,w,d,h,2,northAngle-.038+(i%3)*.043);
       b.tex=69;b.frame=pearl;
       for(let l=0;l<2;l++){
          let t=b.step*(l+1),y=b.step*l,mid=y+b.step*.5;
          let top=blockAt(b,l+1,'floor',0,t-.114,0,w+.234,.224,d+.247,l?0x8a8277:0xe8e1d5,48);
          if(l){
             band(b,top,0,t+.176,0,w-.36,.363,d-.439,0x706962,49);
             band(b,top,-w*.207,t+.493,0,1.662,.56,1.787,0xada498,48)
          }
          for(let j=0;j<4;j++){
             let f=face(b,j),N=j%2?1:3,len=(j%2?d:w)/N;
             for(let k=0;k<N;k++){
                let q=len*(k+.5-N*.5);
                if(!l&&k===1&&j%2===0){
                   let p=f.put(0,'lintel',0,b.step-.447,.067,len+.128,.725,.727,0x62564f,49);
                   f.add(p,0,b.step-.841,.417,len*.664,.071,.191,0xffe0a6,7);
                   for(let s of [-1,1])f.put(0,'core',s*(len*.5-.24),mid,0,.342,b.step,.357,0x8d755c,48);
                   continue
                }
                const o=f.put(l,'wall',q,mid,-.137,len+.017,b.step-.041,.264,j%2?0xe1d2bf:0xfffffa,j%2?48:69);
                if(!l)f.add(o,q,.472,.017,len,.936,.103,0x6d5b50,48);
                if(j===0&&k!==1){
                   f.add(o,q,mid+.114,.236,len*.451,b.step-.383,.496,0xc3d2cf,64);
                   f.add(o,q-len*.327,mid,.081,len*.203,b.step,.224,0xe2d8c4,48);
                   f.add(o,q,t-.184,.208,len*.487,.217,.583,0xe9e4d9,48)
                }
             }
          }
       }
       if((i%3)!==2)ashTree(...map(u+27,v+6),i%4===0,.874)
    }
    panel(...map(749,995),.391,1.971,134);
    for(let [i,u,v,w,d,h] of [[1,805,918,6.432,5.367,23.783],[2,844,914,6.619,5.296,24.604],[3,876,934,6.003,5.927,23.742],[4,840,966,6.096,5.442,22.607],[5,794,976,6.436,6.499,20.916]]){
       let b=towerAt(...map(u,v),w,d,h,69,'景茂城果 '+i+' 栋',{step:h/8,rot:northAngle,detail:1,roof:false,kind:'south',frame:0xc8bda8,tint:0xd9d7d5});
       for(let l=0;l<b.levels;l++){
          const q=face(b,i===3?1:0);
          q.put(l,'trim',-w*.269,b.step*(l+.5),.139,1.291,b.step,.282,0x6c685f,69);
          if(l===0){
             q.put(0,'trim',0,b.step*.892,.383,w-.062,.164,.823,0xbbac94,4);
             if(i===3||i===4)q.sign(1,.01,b.step+1.038,.381,3.688,1.014,135)
          }
          for(let j of [0,2]){
             const f=face(b,j),s=(i%2?1:-1)*(j===0?1:-1),mid=b.step*(l+.5);
             const p=f.put(l,'trim',s*w*.424,mid,.027,.472,b.step+.01,.335,0xddd4c1,48);
             if(j===2||i%2===0){
                f.add(p,s*w*.264,mid,.091,w*.185,b.step+.013,.288,0x767369,69);
                f.add(p,s*w*.264,mid+.293,.247,w*.184,.122,.139,0x8a7c69,4)
             }
          }
       }
       airRoom(b,b.levels-1,.223,.671,h+.219,2.026,2.436)
    }
    panel(...map(826,995),.139,2.299,135);
    // A modest inward-facing reading court, set back from the through road.
    for(let j=0;j<3;j++){
       const east=j===1,w=j===0?12.785:3.611,d=j===0?3.813:8.432;
       const b=plot(j===0?'璞锦书院':'书院 · 边廊',j===0?636:east?657:615,j===0?1084:1116,w,d,4.015,1);
       b.tex=71;b.frame=0x8c5a45;
       const roof=blockAt(b,1,'floor',0,b.H-.109,0,w+.41,.216,d+.401,0x554940,49);
       for(let s of [-1,1]){
          if(!j)band(b,roof,0,b.H+.344,s*d*.297,w+1.101,.289,d*.683,0x39424a,58,0,s*.276,0,3,1);
          else band(b,roof,s*w*.287,b.H+.332,0,w*.69,.289,d+1.115,0x39424a,58,0,0,-s*.276,1,3)
       }
       band(b,roof,0,b.H+.783,0,!j?w+1.04:.253,.248,!j?.253:d+1.018,0x575a56,4);
       for(let f=0;f<4;f++){
          let p=face(b,f),span=f%2?d:w,N=max(1,round(span/2.612)),len=span/N;
          for(let k=0;k<N;k++){
             let q=(k+.5-N*.5)*len;
             p.put(0,'core',q-len*.5+.117,b.H*.5,-.037,.251,b.H,.239,0x7e4530,51);
             if(N>1&&k===floor(N*.5)||N===1&&j!==0)continue;
             let wall=p.put(0,'wall',q,b.H*.469,-.267,len,.92*b.H,.148,0xae9278,6);
             p.add(wall,q,.512,-.178,len,1.019,.136,0x9e7758,48);
             p.add(wall,q,2.712,-.107,len,.126,.146,0x6e432c,51);
             p.add(wall,q,1.913,-.217,.086,3.671,.091,0x643c25,51)
          }
       }
       if(j===0)sideBoard(b,0,3.339,4.427,.936,136,.238)
    }
    for(let [x,z] of [[557,1067],[563,1083],[561,1099],[563,1111],[557,1134],[638,1128],[636,1104],[654,1086],[676,1097],[674,1132],[694,1156],[723,1166],[783,1151],[858,1155],[866,1151],[875,1153],[822,943],[840,944],[774,947],[765,978],[763,921],[667,958],[590,948]]){
       const p=map(x,z);if(!obAt(p[0],0,p[1],.807,3.7))ashTree(...p,x%2===0,.81+(x%3)*.136)
    }
    flowers(...map(635,1117),3.41,1.257,northAngle,0xf08c6e);
    flowers(...map(818,950),2.614,1.323,-.197,0xe6a546)
 }
