   function kitchen(){
     // Oven bank and refrigerator on the back wall, with a clear staff aisle
     // behind the central island where the player can collect a meal.
     const q=at(-8.068,18.109);
     const back=q.block(0,1.809,0,9.615,3.467,.652,0x3f4447);
     q.f(back,0,.174,.36,9.594,.22,.091,coal);
     for(let x of [-3.93,-2.639,3.791]){
       q.f(back,x,1.355,.422,1.232,2.511,.317,steel,5);
       q.f(back,x,1.744,.596,1.173,1.524,.072,0x647279,5);
       q.f(back,x-.48,1.432,.675,.056,.696,.097,ivory);
       q.f(back,x,.593,.594,1.164,.699,.092,0x596168,5)
     }
     for(let j=0;j<4;j++)for(let k=0;k<2;k++){
       const u=-1.344+j*.947,y=1.337+k*.631;
       q.f(back,u,y,.358,.897,.578,.429,0xbcc2c1,5);
       q.f(back,u,y,.583,.853,.514,.046,0xffffff,580)
     }
     q.f(back,.194,.982,.392,4.917,.107,.659,maple,51);
     q.f(back,.192,2.354,.387,4.903,.109,.614,ivory);
     q.f(back,.192,2.286,.642,4.878,.044,.083,warm,7);
     q.f(back,.19,2.983,.363,3.044,.893,.104,0xffffff,565);
     const bar=at(-8.383,20.618),s=bar.block(0,.522,0,6.389,.939,1.056,0x4c4949);
     bar.f(s,0,1.026,0,6.534,.117,1.151,ivory,48);
     bar.f(s,0,.211,.537,6.369,.052,.054,brass,5);
     for(let k=-2;k<=2;k++)bar.f(s,k*1.245,.662,.539,.025,.641,.046,coal);
     bar.f(s,-2.128,1.099,-.039,1.11,.042,.61,steel,5);
     bar.f(s,-2.13,1.121,-.064,.94,.018,.471,0x334653,5);
     bar.f(s,-2.141,1.267,-.393,.048,.341,.057,steel,5);
     bar.f(s,-2.139,1.427,-.228,.048,.052,.349,steel,5);
     for(let k of [-1,0,1]){
       const x=.615+k*.889;
       bar.round(s,x,1.098,.096,.542,.049,.54,ivory);
       bar.round(s,x,1.153,.091,.346,.11,.35,[0xc96038,0xffc463,0x54a259][k+1]);
       bar.round(s,x+.057,1.225,.054,.19,.069,.139,k?0xfce8c3:0x81ba64)
     }
     const F=frame(b,-8.383,20.618);
     succulent(F,s,2.682,1.088,-.122);cup(F,s,2.18,1.091,.221,red);
     // A small seasonal arrangement sits between the sink and the dishes.
     bar.round(s,-1.143,1.146,0,.462,.124,.448,brass,5);
     for(let i=0;i<7;i++){
       const a=TAU*i/7;
       bar.f(s,-1.143+.144*sin(a),1.437,.144*cos(a),.167,.635,.179,i%2?sage:0x21503a,52,a,.435);
       bar.round(s,-1.143+.261*sin(a),1.355+.196*(i%3),.261*cos(a),.154,.155,.154,i%2?red:amber,5)
     }
     for(let i of [-1,1])bar.f(s,-1.143+.085*i,1.765,.035,.196,.107,.084,red,4,0,0,i*.461);
     bar.stop(s,'food','D4 · 今日午餐',1.165,.398,1.966,1.073,.42,{food:0});
     for(let x of [-10.63,-8.327,-6.118])pendant(x,20.642,.51,2.639);
     strip(-8.198,18.952,7.482);
     pane(-13.141,20.411,HPI,5.316);
     mat(-8.083,20.063,9.774,4.512,0xaaaaac,48)
   }
   function cafe(){
     const x=-11.18,z=30.947,q=at(x,z,HPI),F=frame(b,x,z,HPI);
     const back=q.block(0,1.803,-2.074,5.767,3.516,.533,cocoa,51);
     q.f(back,0,1.967,-1.787,5.575,2.251,.063,0xffffff,582);
     q.f(back,0,2.009,-1.729,2.423,1.429,.103,0xffffff,574);
     for(let s of [-1,1]){
       for(let k=0;k<2;k++){
         const y=1.191+.697*k;
         q.f(back,s*1.974,y,-1.538,1.402,.074,.429,oak,51);
         for(let j=-2;j<=2;j++){
           const u=s*1.993+j*.252;
           q.round(back,u,y+.252,-1.503,.184,.424,.184,[mint,0xa04b36,ivory,0xe79f48,0x422c24][j+2]);
           q.round(back,u,y+.481,-1.503,.114,.099,.114,coal);
           q.round(back,u,y+.247,-1.502,.19,.136,.19,ivory)
         }
       }
     }
     q.f(back,0,1.026,-1.55,5.533,.104,.582,maple,51);
     q.f(back,0,3.102,-1.68,3.761,.791,.166,0xffffff,564);
     q.f(back,0,2.677,-1.602,4.896,.032,.072,amber,7);
     const o=q.block(0,.604,0,4.905,1.078,.983,0x253e39);
     q.f(o,0,1.163,0,5.061,.127,1.12,oak,51);
     q.f(o,0,.588,.511,4.851,.884,.08,0xffffff,582);
     q.f(o,0,1.073,.523,4.913,.046,.077,0xffc767,7);
     q.f(o,0,.613,.564,1.426,.44,.058,0xffffff,537);
     q.f(o,-.958,1.646,-.148,1.248,.813,.487,coal);
     q.f(o,-.958,1.805,.123,1.222,.415,.208,steel,5);
     q.f(o,-.96,1.251,.097,1.177,.066,.563,coal);
     for(let k of [-1,1]){
       const u=-.968+k*.309;
       q.round(o,u,1.562,.156,.129,.181,.158,brass,5);
       q.round(o,u,1.837,.245,.233,.051,.094,k<0?mint:warm,7,HPI,HPI);
       q.round(o,u,2.152,-.159,.361,.269,.359,0x553128);
       q.round(o,u,2.307,-.158,.38,.058,.372,coal);
       cup(F,o,u,1.281,.193,k<0?red:mint)
     }
     q.f(o,.311,1.423,-.057,.139,.406,.149,coal);
     q.f(o,.312,1.61,-.031,.717,.456,.112,0xffffff,541,0,-.088);
     for(let i=0;i<3;i++)cup(F,o,1.029+i*.245,1.236,.232,i===1?red:mint);
     succulent(F,o,1.982,1.228,-.197);
     q.stop(o,'coffee','D4 · 廊下咖啡',1.388,.43,2.188,1.279,.643);
     for(let dz of [-1.717,0,1.717])pendant(x,z+dz,.562,2.571);
     ribbon(x+.88,z,HPI,4.866);
     strip(-12.36,z,4.56,ivory,HPI);
     for(let dz of [-1.541,0,1.541]){
       const r=at(x+1.062,z+dz,-HPI),h=r.host(0,.484,0,.479,.794,.479,cocoa,'bench');
       r.round(h,0,.806,0,.503,.131,.503,walnut,51);
       r.round(h,0,.401,0,.097,.718,.091,coal,5);
       r.round(h,0,.119,0,.456,.082,.457,coal);
       if(dz!==0){
         const [px,pz]=r.uv(0,-1.076);
         r.stop(h,'bench','D4 · 吧台高脚凳',.803,-.02,1.511,1.005,0,{px,pz,seatY:.388,py:Y})
       }
     }
     for(const [i,u] of [-10.378,-6.664].entries()){
       table(u,35.519,i+1,true);strip(u,35.519,2.534)
     }
     sign(-8.49,34.619,0,564,3.021,.743,2.686);
     ribbon(-8.492,34.744,0,6.371);
     plant(b,0,-8.474,35.375,.054,1.316)
   }
