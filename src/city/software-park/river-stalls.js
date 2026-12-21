 // River-facing vendors look across the north bank walk. The matching
 // counter, hotplate and signs all belong to one breakable wheeled cart.
 function riverCart([x,z,a,k,title,price,hp],id){
   const co=cos(a),si=sin(a),style=[0xbb3c27,0xe09929,0xb82e3c,0x137667,0x24567f][k];
   const silver=0xcdd1c7,cream=0xffebbe,sign=643+k;
   const o=piece(null,'bench',x,.583,z,2.31,.738,.95,style,5,0,a);
   o.fracture='metal';
   const f=(u,y,v,w,h,d,c,t=4,r=0,B=stat,yaw=0)=>form(o,x+co*u+si*v,y,z+co*v-si*u,w,h,d,c,t,a+yaw,r,0,1,1,1,B);
   const round=(u,y,v,w,h,c,r=0)=>f(u,y,v,w,h,w,c,5,r,pillars);
   const rim=(u,y,v,w,h,d,c)=>f(u,y,v,w,h,d,c,5);
   const board=(u,y,v,w,h,t,turn=0)=>f(u,y,v,w,h,.039,0xffffff,t,0,stat,turn);
   // Three-wheel food cart with a folded tow handle and two outriggers.
   rim(0,.965,0,2.43,.124,1.095,silver);
   rim(0,.268,0,2.34,.086,1.028,iron);
   for(const s of [-1,1]){
     for(const side of [-1,1]){
       round(s*.86,.229,side*.459,.453,.135,iron,HPI);
       round(s*.86,.229,side*.541,.236,.046,silver,HPI)
     }
     rim(s*1.108,1.655,-.376,.054,1.5,.052,silver);
     rim(s*.972,.591,.485,.073,.61,.059,cream);
     rim(1.236,1.012,s*.382,.289,.047,.047,iron);
   }
   rim(1.393,1.012,0,.057,.059,.814,wood);
   board(0,.598,.489,1.655,.536,sign);
   // A short menu-light, scalloped valance or steel rain hood by vendor.
   const striped=k===1||k===2;
   if(striped){
     for(let j=-5;j<=5;j++){
       const tone=j%2?cream:style;
       f(j*.24,2.422,-.061,.244,.096,1.779,tone,4,.128);
       f(j*.24,2.224,.806,.242,j%2?.224:.273,.053,tone)
     }
   }else{
     f(0,2.405,-.006,2.64,.134,1.749,style,5,.089);
     rim(0,2.288,.856,2.592,.122,.072,cream);
     for(const u of [-1.143,1.143])rim(u,2.122,.043,.051,.067,1.417,iron)
   }
   const H=striped?2.564:2.409;
   rim(.014,H,.834,2.208,.703,.11,iron);
   board(.014,H,.906,2.143,.634,sign);
   board(.014,H,.764,2.143,.634,sign,PI);
   f(.013,H-.361,.859,2.049,.033,.128,0xffda8c,7);
   // A glowing paper lamp, printed takeaway bowls, sauces and cooking surface.
   const lamp=striped?0xffbd32:0xe73826;
   rim(-1.174,2.135,.532,.026,.437,.026,iron);
   round(-1.174,1.878,.533,.12,.519,iron);
   f(-1.174,1.888,.533,.273,.371,.273,lamp,7,0,pillars);
   for(let s of [-1,1])round(-1.174,1.888+s*.156,.533,.271,.03,cream);
   for(let j=0;j<4;j++)round(-.917,1.069+j*.047,.113,.301,.062,j===1?style:cream);
   for(let j=0;j<3;j++){
     const u=-.738+j*.163;
     round(u,1.135,-.236,.119,.227,[0xf5be43,0xcc351e,0x6b3620][j]);
     round(u,1.284,-.236,.065,.087,cream)
   }
   for(let j=0;j<3;j++){
     const u=-.505+j*.253;
     rim(u,1.081,.215,.244,.113,.314,0x999e98);
     f(u,1.145,.207,.215,.023,.271,[0xcc4a26,0x609847,0xf9dc96][j])
   }
   if(k===2||k===1){
     rim(.669,1.114,.021,.843,.181,.622,iron);
     for(let j=0;j<6;j++){
       const u=.421+(j%3)*.247,v=j<3?.155:-.124;
       round(u,1.205,v,.229,.022,0x433c37);
       if(j!==4){
         round(u,1.238,v,.195,.049,0xf5bd5b);
         if(k===1){round(u,1.274,v,.19,.042,0x934126);round(u,1.314,v,.199,.053,0xf8da82)}
         else round(u,1.271,v,.087,.021,j%2?0xb5472d:cream)
       }
     }
   }else{
     round(.681,1.117,0,.64,.173,0x333941);
     round(.681,1.257,0,.708,.157,k===4?silver:iron);
     round(.681,1.339,0,.62,.029,[0xf1b74e,0,0,0xffdf91,0xb65225][k]);
     rim(1.094,1.252,0,.373,.054,.062,wood);
     for(let j=0;j<8;j++){
       const t=j*2.399,r=.077+(j%4)*.049;
       f(.681+r*cos(t),1.369,r*sin(t),k===0?.206:.095,.033,.055,j%4===1?0x649739:j%3?cream:0xe76424,4,0,stat,t)
     }
   }
   const p=addOutdoorSeat(o,a,title);
   Object.assign(p,{kind:'food',menu:id,mealId:id,apron:style,price,hp,reach:2.55,y:1.278,x:x+si*.472,z:z+co*.472,smx:x+co*.671,smz:z-si*.671});
   food.push(p)
 }
