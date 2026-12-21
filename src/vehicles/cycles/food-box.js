 // Rear carrier for the delivery version of style 16. The regular bike
 // keeps its original appearance catalogue, indices and garage upgrades.
 const insulated=[],PIPING=-11,FLASH=-12,AMBER=-13;
 function deliveryCase(){
   const canary=0xffd400,apricot=0xf6ad08,broth=0xec3e29;
   // The rack clears the seat grab rail. All fittings remain inside the
   // existing scooter envelope, including the catch and reflective tape.
   core(0,.906,.696,.556,.057,.508,coal);
   core(0,1.118,.696,.557,.381,.488,canary);
   core(0,1.333,.696,.584,.071,.517,canary);
   mid(0,1.379,.696,.566,.035,.493,canary);
   mid(0,1.148,.942,.369,.292,.012,canary);
   mid(0,.981,.944,.526,.047,.012,ink);
   mid(0,.981,.953,.508,.025,.009,PIPING);
   mid(0,1.295,.948,.553,.017,.022,ink);
   near(0,1.285,.957,.535,.011,.009,PIPING);
   near(0,1.389,.696,.275,.026,.074,coal);
   near(0,1.408,.696,.177,.023,.046,steel);
   // Stroke coordinates for 外卖. The two side inscriptions read in
   // opposite Z directions. All three are baked into the existing pool.
   const order=[
     [26,6,14,32,4,43],[19,23,49,23,43,48,31,71,8,92],
     [18,45,34,59],[64,5,64,94],[68,37,91,55],
     [119,16,188,16],[153,4,153,31],[110,33,195,33,187,46],
     [125,45,135,51],[116,55,127,61],[110,70,194,70],
     [161,44,157,63,149,77,135,86,115,94],[156,72,191,94]
   ];
   function lettering(side){
     const k=side?.00177:.00158,at=(x,y)=>side?
        [side*.295,1.148+(50-y)*k,.696-side*(x-100)*k]:
        [(x-100)*k,1.118+(50-y)*k,.958];
     for(const path of order)for(let i=2;i<path.length;i+=2)
        beam(1,...at(path[i-2],path[i-1]),...at(path[i],path[i+1]),k*9.4,k*9.4,0x101214)
   }
   lettering(0);
   // Small panda and hot pot badge. No textures or commercial marks.
   mid(0,1.29,.959,.134,.014,.103,white,5,0,HPI,0,true);
   mid(0,1.225,.963,.102,.03,.009,broth);
   mid(0,1.244,.966,.126,.012,.007,cream);
   near(0,1.271,.969,.022,.013,.007,ink);
   for(const q of sides){
     mid(.053*q,1.328,.957,.041,.014,.042,ink,5,0,HPI,0,true);
     mid(.032*q,1.293,.969,.031,.033,.007,ink,5,0,0,-q*.36);
     near(.03*q,1.296,.974,.009,.009,.004,white);
     near(.063*q,1.23,.968,.025,.026,.006,ink,5,0,0,-q*.41);
     // Two compression straps cross the lid and buckle on the rear.
     mid(q*.208,1.143,.947,.044,.302,.021,coal);
     mid(q*.208,1.397,.696,.044,.011,.502,coal);
     mid(q*.208,1.349,.955,.044,.105,.015,coal);
     near(q*.208,1.156,.961,.067,.074,.013,steel);
     near(q*.208,1.156,.97,.043,.043,.009,ink);
     near(q*.208,1.156,.974,.047,.012,.005,alloy);
     near(q*.208,1.11,.451,.044,.376,.016,coal);
     near(q*.218,.877,.676,.036,.055,.437,iron);
     mid(q*.254,1.325,.959,.044,.026,.012,FLASH);
     near(q*.158,.982,.959,.047,.026,.008,AMBER);
     lettering(q);
     mid(q*.282,1.149,.696,.012,.284,.394,canary);
     // Reflective rails and black webbing remain visible at dusk.
     for(const k of sides){
       mid(q*.277,1.116,.696+k*.227,.023,.376,.033,coal);
       near(q*.291,1.142,.696+k*.226,.008,.278,.013,PIPING);
       near(q*.291,1.333,.696+k*.193,.012,.027,.067,AMBER)
     }
     mid(q*.284,.981,.696,.015,.051,.471,coal);
     mid(q*.293,.981,.696,.009,.024,.437,PIPING);
     mid(q*.291,1.295,.695,.022,.017,.493,ink);
     near(q*.297,1.282,.695,.013,.012,.432,PIPING);
     near(q*.286,1.018,.696,.017,.015,.435,apricot)
   }
   insulated.sort((a,b)=>b.l-a.l)
 }
 function showDeliveryCase(level,hp,brake,back){
   const night=uniforms.cycle.value.z>.277,working=hp>.29;
   const active=night&&working;
   if(back){
      // Legacy two-up state: keep the passenger seat clear and sling two
      // smaller insulated bags either side of the same luggage rack.
      for(const q of sides){
         model(root,q*.331,.704,.733,.145,.245,.363,0xffd400);
         model(root,q*.331,.83,.733,.154,.044,.369,ink);
         if(level<2)model(root,q*.331,.676,.918,.127,.032,.009,active?reflector:cream,active?7:5)
      }
      return
   }
   for(const row of insulated){
      if(level>row.l)break;
      let color=row.col,id=row.id;
      if(color===PIPING){color=active?reflector:ice;id=active?7:5}
      if(color===AMBER){color=active?gold:red;id=active?7:5}
      if(color===FLASH){color=brake>.2?0xff3418:active?red:brick;id=working&&(night||brake>.2)?7:5}
      (row.disk?wheel:dyn).add(part.multiplyMatrices(root,row.m),color,id)
   }
 }
