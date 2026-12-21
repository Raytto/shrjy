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
