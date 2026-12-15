// D4 west lobby. All interactive objects ride on their own breakable fixtures.
const WestHall=(()=>{
 const ink=0x142238,pink=0xe94862,sea=0x1da599,gold=0xffc34c,cream=0xfff0ce;
 for(let [id,a,b,bg,fg] of [
   [533,'下班突围','PRESS   START','#48214a','#ffdf67'],
   [534,'末班快车','HARD   MODE','#20315f','#56f7ed'],
   [535,'来一杆','BILLIARDS    /    D4','#0c443c','#ffdf93'],
   [536,'随便拿','SNACK    BAR','#bd4c26','#fff4d2'],
   [537,'续命咖啡','COFFEE   /   D4','#215052','#f4e6c8'],
   [538,'台球  ·  街机','←     PLAY    LOUNGE','#122e51','#fff3bf'],
   [539,'咖啡  ·  零食','BREAK    TIME      →','#3e292a','#ffdab4'],
   [540,'今天不加班','AFTER    HOURS    CLUB','#30204b','#ffe997'],
   [542,'D4  ·  乒乓','COURTYARD   /   01','#0b4061','#a8fcee'],
   [541,'拿铁    0.00','美式    0.00','#2a302a','#f1dfc8']
 ])civicSigns[id]=[a,b,bg,fg];
 function install(b,frame,cup,succulent,seat){
   const setup=(x,z,a=HPI)=>frame(b,x,z,a,true);
   // Put the service signs inside the two rooms, away from the open arcade.
   for(let s of [-1,1]){
      const f=setup(-143.595,191.2+s*5.45,s<0?0:PI),o=f.part('trim',2.976,3.138,.718,.154,ink);
      for(const a of [-1,1])f.box(o,a*1.194,3.62,0,.045,.69,.044,ink);
      f.box(o,0,2.976,0,3.13,.72,.148,ink);
      f.box(o,0,2.976,.081,3.092,.673,.042,0xffffff,s<0?538:539);
      f.box(o,0,2.621,.079,3.131,.048,.046,s<0?0x55ffe1:gold,7)
   }
   // Cabinet shells, inset screens, pixel train, joystick, coin returns and buttons.
   for(let i=0;i<2;i++){
      const f=setup(-146.04,184.98-1.24*i),{part,box,col,stop}=f;
      const body=part('wallInner',1.035,1.07,2.02,.898,ink),o=body,trim=i?0x54e6f1:0xff5776,alt=i?0x46489d:0x8f2840;
      box(o,0,.51,.038,1.03,.974,.82,alt);
      box(o,0,.143,.051,1.069,.167,.85,ink);
      box(o,0,1.453,-.176,1.02,1.128,.573,ink);
      for(let s of [-1,1]){
        box(o,s*.482,1.065,0,.084,2.013,.796,ink);
        box(o,s*.518,1.038,0,.028,1.878,.674,alt);
        box(o,s*.484,.566,.419,.052,.868,.036,trim,7);
        box(o,s*.484,1.453,.279,.04,.882,.038,trim,7,0,-.207);
        for(let k=0;k<4;k++)box(o,s*.534,.557+k*.153,0,.012,.061,.656,k%2?gold:cream,0,0,-.37)
      }
      box(o,0,1.466,.121,.964,.912,.15,0x080f22,0,0,-.203);
      box(o,0,1.464,.215,.807,.62,.023,0x2b3153,0,0,-.203);
      const led=(u,y,w,h,c)=>box(o,u,y,.259-(y-1.46)*.204,w,h,.018,c,7,0,-.203);
      // Skyline on the CRT
      for(let r=-5;r<=5;r++)led(r*.067,1.262+(r%3)*.019,.058,.117+(r%3)*.039,i?0x288db4:0x8758ba);
      led(0,1.481,.465,.14,trim);led(0,1.566,.392,.035,cream);
      for(let s of [-1,1]){led(s*.114,1.492,.168,.087,ink);led(s*.159,1.412,.092,.044,gold)}
      led(0,1.689,.56,.025,0x4eeffb);led(0,1.358,.67,.019,cream);
      box(o,0,1.963,.052,1.086,.302,.922,alt);
      box(o,0,1.978,.521,1.041,.253,.027,0xffffff,i?534:533);
      box(o,0,2.141,.058,1.104,.044,.93,trim,7);
      box(o,0,.991,.388,1.093,.138,.519,ink);
      box(o,0,.945,.641,1.095,.055,.023,trim,7);
      for(let s of [-1,1]){
         col(o,s*.236-.083,1.141,.471,.037,.214,cream);
         box(o,s*.236-.083,1.243,.471,.123,.121,.12,pink,0,0,0,0,greens);
         for(let t of [0,1])col(o,s*.236+.074+t*.093,1.075,.501-t*.099,.08,.054,t?trim:gold,7)
      }
      box(o,0,.51,.46,.394,.359,.043,ink);box(o,0,.586,.489,.25,.038,.02,gold,7);
      box(o,0,.452,.49,.189,.052,.019,0x637082);
      stop(o,'arcade',i?'末班快车 · 加速档':'下班突围 · 街机',1.42,.298,2.16,1.21);parkStops[parkStops.length-1].hard=!!i
   }
   for(let lane=0;lane<2;lane++){
     const {box,part,col,stop}=setup(-142.58,lane?180.515:185.186,HPI),o=part('wallInner',.503,2.896,.875,1.644,0x493128);
     for(let x of [-1.148,1.148])for(let z of [-.566,.566]){
       box(o,x,.386,z,.193,.719,.197,0x62392a,51);col(o,x,.159,z,.203,.081,gold,4)
     }
     box(o,0,.686,0,2.949,.35,1.688,0x703931,51);
     box(o,0,.868,0,2.767,.103,1.491,0x197661);
     for(let s of [-1,1]){
       box(o,0,.896,s*.782,2.897,.118,.119,0x412924,51);
       box(o,s*1.411,.896,0,.118,.118,1.674,0x412924,51);
       for(let i=-4;i<=4;i++)box(o,i*.293,.96,s*.792,.024,.008,.028,cream);
       for(let x of [-1.338,0,1.338]){
          col(o,x,.967,s*.719,.157,.034,0x0c1518)
       }
     }
     for(let [x,z,c] of [[-.79,0,0xfffcde],[.485,0,gold],[.574,.062,0xbb313f],[.574,-.062,0x4e75ed],[.667,0,0x382244],[.667,.112,0xfb9418],[.667,-.112,0x29bb91]]){
       box(o,x,.969,z,.092,.092,.092,c,0,0,0,0,greens)
     }
     box(o,-.326,.976,.528,1.568,.035,.035,0xffd784,4,0,0,.083);
     box(o,.337,.98,.464,.332,.037,.037,ink,4,0,0,.083);
     const lamp=part('trim',2.503,2.14,.23,.438,ink);
     box(lamp,0,2.5,0,2.194,.256,.45,0x166454);box(lamp,0,2.37,0,2.14,.054,.414,0xffebb8,7);
     box(lamp,0,2.556,.244,2.133,.402,.033,0xffffff,535);
     box(lamp,1.051,2.57,0,.236,.277,.494,0xffcb4a,7);
     for(let s of [-1,1])box(lamp,s*.718,3.24,0,.047,1.48,.051,ink);
     stop(o,'billiard','D4 · '+(lane?'二号':'一号')+'台球桌',.93,.017,3.11,1.71)
   }
   {
     const f=setup(-145.92,199.91),{box,part,col,stop}=f;
     const o=part('wallInner',.617,3.496,1.189,.974,0x275c50);
     box(o,0,.612,0,3.491,1.13,.857,0x175443);
     for(let i=-10;i<=10;i++)box(o,i*.156,.641,.451,.111,.882,.039,0x257055);
     box(o,0,1.181,0,3.579,.135,.979,0xd79859,51);
     box(o,0,1.099,.455,3.567,.037,.085,gold,7);
     box(o,-.651,1.761,-.216,1.052,.63,.384,0x111d2a);
     box(o,-.651,1.848,.047,1.043,.396,.146,0x858790,4);
     box(o,-.647,1.258,.071,1.074,.038,.363,0x222f36);
     for(let n of [-1,1]){
       const x=-.64+n*.222;
       col(o,x,1.635,.058,.105,.141,gold);box(o,x,1.85,.137,.221,.094,.035,n===1?gold:sea,7);
       cup(f,o,x,1.274,.083,pink);col(o,x,2.165,-.188,.298,.323,0x814d32);col(o,x,2.337,-.188,.314,.058,ink)
     }
     box(o,.263,1.448,0,.132,.417,.107,ink);box(o,.27,1.691,0,.585,.399,.058,0xffffff,541);
     cup(f,o,.756,1.244,.27);cup(f,o,1.019,1.244,.229,pink);succulent(f,o,1.436,1.247,-.221);
     const sign=part('trim',2.725,3.476,.732,.208,0x23363b);
     box(sign,0,2.725,0,3.481,.732,.216,0x233337);
     box(sign,0,2.72,.131,3.364,.638,.089,0xffffff,537);
     for(let s of [-1,1]){box(sign,s*1.21,3.451,0,.051,1.1,.071,ink);col(sign,s*1.243,2.302,.047,.312,.126,gold,7)}
     stop(o,'coffee','D4 · 续命咖啡',1.383,.39,2.18,1.25);
   }
   {
     const f=setup(-145.88,196.486),{box,part,col,stop}=f,o=part('wallInner',1.109,2.124,2.117,.715,0xe9a360);
     box(o,0,1.125,-.337,2.17,2.135,.079,0x7c3d25,51);
     for(let s of [-1,1])box(o,s*1.07,1.153,0,.093,2.298,.711,0x904e20,51);
     for(let j=0;j<4;j++){
       const y=.328+j*.432;
       box(o,0,y,0,2.163,.062,.681,cream);
       for(let i=0;i<8;i++){
         const x=-.865+i*.247,c=[0xd13146,0xe4a021,0x3464bd,0x1d946a,0xb45078][(i+2*j)%5];
         if(j>0){
            box(o,x,y+.222,.087,.195,.306,.196,c,0,.072*(i%3-1));
            box(o,x,y+.221,.186,.146,.108,.018,cream);box(o,x,y+.352,.199,.191,.032,.034,gold)
         }else{
            col(o,x,y+.218,.067,.18,.362,c);col(o,x,y+.407,.068,.17,.037,cream)
         }
       }
       box(o,0,y-.047,.356,2.091,.068,.041,gold,7)
     }
     box(o,0,2.253,.028,2.256,.519,.76,0x904e20);
     box(o,0,2.254,.42,2.144,.466,.041,0xffffff,536);
     stop(o,'snack','D4 · 零食架',1.364,.367,2.36,1.326);
   }
   {
     // Courtyard, west of the planting strip. Long axis is north–south.
     const {box,part,col,stop}=setup(-127.85,184.25,0),o=part('wallInner',.417,1.568,.80,2.742,0x135885);
     for(let x of [-1,1])for(let z of [-1,1]){
        box(o,.612*x,.39,.934*z,.062,.68,.066,ink,4);
        box(o,.612*x,.076,.934*z,.109,.11,.126,0x354556);
        box(o,.617*x,.375,.59*z,.049,.056,1.038,0x607692,4,0,-z*.55);
     }
     for(let x of [-1,1]){
        box(o,0,.312,.935*x,1.237,.059,.046,ink,4);
        box(o,.759*x,.765,0,.018,.008,2.738,0xe6fffd);
        box(o,0,.765,1.36*x,1.527,.008,.018,0xe6fffd);
        box(o,.799*x,.79,0,.041,.292,.047,ink);
     }
     box(o,0,.69,0,1.539,.098,2.745,0x122643);
     box(o,0,.74,0,1.526,.041,2.74,0x0978ac);
     box(o,0,.765,0,.012,.008,2.735,0xffffff);
     for(let i=-32;i<=32;i++)box(o,i*.024,.846,0,.007,.155,.006,ink);
     for(let i=0;i<6;i++)box(o,0,.771+i*.027,0,1.619,.009,.009,i===5?cream:ink);
     for(let s of [-1,1]){
       box(o,.33*s,.78,s*1.061,.161,.026,.178,s===1?pink:ink,0,0,0,.24,greens);
       box(o,.364*s,.78,s*1.182,.037,.018,.149,0xefbe85,0,0,0,.24);
     }
     box(o,.078,.789,.826,.044,.044,.044,0xffb52d,0,0,0,0,greens);
     box(o,0,.584,1.358,.949,.227,.038,0xffffff,542);
     stop(o,'ping','D4 · 中庭乒乓球',.87,.019,3.17,2.366);
   }
   seat(b,0,-23.916,10.917,PI,'D4 · 摸鱼专座',false,0x188772);
   {
     const f=setup(-141.536,200.612,PI),q=f.part('wallInner',.458,.92,.835,.92,0xcb8855);
     f.col(q,0,.803,0,1.027,.092,0xcb8855,51);f.col(q,0,.412,0,.133,.722,ink,4);
     f.col(q,0,.09,0,.52,.082,ink);cup(f,q,.24,.852,.024);succulent(f,q,-.251,.852,-.044);
     const a=f.part('trim',2.81,2.441,.708,.132,ink,0,-2.32);f.box(a,0,2.81,-2.32,2.46,.711,.134,0xffffff,540)
   }
 }
 function snack(p){
    const g=guard;
    const names=['椒盐桃酥','熊猫夹心饼','灯影豆干','糯米锅巴','冰凉魔芋爽'],name=names[(g.snacks||0)%names.length];
    const hp=plusLife(g,16,name),a=min(8,max(0,g.maxWard-g.ward));g.ward+=a;
    const msg=hp||a?name+(hp?'　生命 +'+hp:'')+(a?'　护盾 +'+ceil(a):''):'拿了'+name+' · 已经吃饱了';
    g.snacks=(g.snacks||0)+1;p.cooldown=g.time+4.5;
    g.pocketSnack=1;g.snackAfter=g.time+4.1;
    toast(msg+'　·　随身留一包',2.4);sfx('chime');cityFeat('cookie');
    floatLabel({x:p.x,y:p.y+.32,z:p.z},'零食 +1','#ffe998',1.05)
 }
 function tick(g){
    if(g.pocketSnack&&g.time>=g.snackAfter&&g.hp>0&&g.hp<=g.maxHP-14){
      g.pocketSnack=0;plusLife(g,14,'随身零食');sfx('chime',.56);toast('自动拆开零食 · 生命 +14',2.02)
    }
 }
 return {install,snack,tick}
})();

