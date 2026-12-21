 function officeSeat(c,x,z,side,accent,small){
   const y=c.a.y,dark=0x253949;
   const o=host(c,'chair',x,y+.559,z,.645,1.118,.647,dark);
   box(o,x,y+.482,z,.646,.138,.596,small?accent:dark,4);
   box(o,x,y+.824,z+.254*side,.639,.592,.126,accent,4);
   box(o,x,y+.236,z,.113,.384,.117,0x909fa6,5);
   box(o,x,y+.063,z,.565,.115,.473,dark,5,0,0,1);
   if(!small)box(o,x,y+1.034,z+.254*side,.653,.093,.157,dark,4,0,0,1);
   return o
 }
 function desk(c,x,z,side,style){
   const y=c.a.y,wood=paint(c,[0xebd6b3,0xe8bd87,0xf0dfc5,0xe0e3df],1);
   const ink=0x203646,steel=0x4e5966,cloth=paint(c,[0x209592,0x3e789a,0x588c61,0xd1833f],5);
   const tint=style%3===1?0xffc85a:0x79e2dd;
   const o=host(c,'desk',x,y+.727,z,1.79,1.454,.85,wood);
   box(o,x,y+.76,z,1.79,.099,.847,wood,51);
   box(o,x-.637,y+.36,z,.372,.72,.698,0x9cabb2,5);
   box(o,x+.76,y+.36,z,.087,.72,.711,steel,5);
   // Matching acoustic panels and tops connect a pair visually. Each station
   // still has its own support and takes its display and keyboard down with it.
   box(o,x,y+1.027,z-.386*side,1.787,.475,.068,cloth,4);
   box(o,x+.073,y+1.188,z-.124*side,.934,.533,.1,ink,5);
   box(o,x+.073,y+.912,z-.124*side,.122,.209,.09,steel,5);
   if(c.doc.office){
     const face=side>0?0:PI;
     box(o,x+.073,y+1.188,z-.066*side,.855,.462,.018,0xffffff,[190,190,202,190,203][style%5],face);
     box(o,x+.11*side,y+.815,z+.212*side,1.02,.012,.333,ink,4,0,0,1);
     box(o,x+.47*side,y+.85,z+.23*side,.097,.062,.147,0xe3e9df,4,0,0,2);
     if(style%3===1){
       box(o,x+.689,y+1.161,z-.078*side,.266,.557,.079,ink,5,-side*.25,0,1);
       box(o,x+.677,y+1.164,z-.031*side,.237,.511,.018,0xffffff,190,face-side*.25,0,1);
       box(o,x+.687,y+.871,z-.078*side,.065,.125,.076,steel,5,0,0,1)
     }
   }else{
     box(o,x+.073,y+1.188,z-.066*side,.845,.446,.018,style%4===1?0x315879:0x14294a,4);
     box(o,x-.075*side,y+1.267,z-.052*side,.307,.044,.014,tint,7,0,0,1);
     box(o,x+.047*side,y+1.149,z-.052*side,.477,.047,.014,0xd4f8ff,7,0,0,1)
   }
   box(o,x+.064,y+.837,z+.209*side,.551,.055,.208,steel,4,0,0,1);
   if(c.doc.office&&style%5===1){
     box(o,x-.633,y+.906,z-.04*side,.211,.192,.213,0xe3ece1,4,0,0,1);
     for(let k of [-1,1])box(o,x-.637+k*.047,y+1.051,z-.04*side,.102,.239,.137,k<0?0x3b985d:0x85be49,4,0,-k*.641,2)
   }else if(c.doc.office&&style%5===2){
     for(let i=0;i<3;i++)box(o,x-.649,y+.839+.056*i,z-.097*side,.284,.054,.407,[cloth,0xf9eed7,0xf0b45e][i],4,.128*i,0,1)
   }else{
     box(o,x-.617,y+.921,z+.145*side,.163,.223,.157,style%3?tint:0xfbf4d7,4,0,0,1);
     if(c.doc.office)box(o,x-.617,y+1.034,z+.145*side,.121,.008,.115,0x573e2e,4,0,0,2)
   }
   const seat=officeSeat(c,x+.064,z+.958*side,side,cloth,false);
   if(seat&&o)seat.workSeat={desk:o,a:c.doc.b.rot+(side<0?PI:0),py:y}
 }
 function shelf(c,x,z,side){
   const y=c.a.y;
   const q=part(c,'cabinet',x,y+.862,z,1.176,1.723,.466,0x788b91,5);
   for(let k of [-1,1]){
     box(q,x+.289*k,y+.86,z+.244*side,.55,1.635,.037,0xdadfdb,4);
     box(q,x+.11*k,y+.84,z+.282*side,.048,.311,.049,0x4b6571,5,0,0,1);
     box(q,x+.29*k,y+1.486,z+.274*side,.22,.064,.017,0x32727c,4,0,0,1)
   }
   box(q,x,y+1.786,z,1.218,.13,.505,0xa5adad,5)
 }
 function planter(c,x,z){
   const y=c.a.y,pot=paint(c,[0xe8dbbc,0xb66546,0xebeee8],5);
   const o=host(c,'cabinet',x,y+.683,z,.548,1.366,.548,pot);
   box(o,x,y+.262,z,.466,.524,.466,pot,4);
   box(o,x,y+.498,z,.529,.114,.529,pot,4,0,0,1);
   box(o,x,y+.548,z,.407,.066,.407,0x544133,4,0,0,1);
   box(o,x,y+.999,z,.224,.932,.229,0x498446,4);
   for(let s of [-1,1]){
      box(o,x+.183*s,y+.902,z,.208,.743,.24,s>0?0x77b94c:0x31895b,4,0,-s*.45);
      box(o,x,y+.799,z+.195*s,.175,.635,.226,s>0?0x5da245:0x85bb4c,4,HPI,s*.61)
   }
 }
 function waterCooler(c,x,z,side){
   const y=c.a.y,o=host(c,'cabinet',x,y+.777,z,.533,1.554,.502,0xc9e4ef);
   box(o,x,y+.564,z,.521,1.128,.493,0xe0eeee,4);
   box(o,x,y+.788,z+.248*side,.41,.372,.06,0x375065,5);
   box(o,x,y+.594,z+.279*side,.442,.061,.128,0xa2bbc3,5,0,0,1);
   box(o,x,y+1.134,z,.539,.092,.51,0x5887a9,5);
   box(o,x,y+1.368,z,.383,.38,.378,0x47b8ea,4);
   box(o,x,y+1.48,z,.399,.048,.396,0xa8e5ed,4,0,0,1);
   for(let k of [-1,1])box(o,x+k*.103,y+.937,z+.297*side,.094,.109,.067,k===1?0xf06a43:0x51c5f2,4,0,0,1)
 }
 // Independent floor-standing partitions. The continuous lower panel and the
 // stripe across the clear view line mark the full extent of the collider.
 function screen(c,x,z,len,accent){
   const y=c.a.y,ink=0x253c48;
   const q=host(c,'cabinet',x,y+1.286,z,.118,2.572,len,ink);
   for(let k of [-1,0,1])box(q,x,y+1.286,z+(len-.07)*.5*k,.094,2.572,.072,ink,5);
   box(q,x,y+.353,z,.093,.702,len,0xb2c6c5,4);
   box(q,x,y+.717,z,.109,.059,len,ink,5);
   box(q,x,y+1.296,z,.054,.159,len,0xddeae0,4);
   box(q,x,y+1.415,z,.055,.059,len,accent,4);
   box(q,x,y+2.516,z,.117,.112,len,ink,5)
 }
 function purifier(c,x,z,side){
   const y=c.a.y,ink=0x29444f;
   const q=host(c,'cabinet',x,y+.461,z,.543,.922,.462,0xe6ece7);
   box(q,x,y+.459,z,.543,.828,.462,0xf3f4eb,4);
   box(q,x,y+.043,z,.492,.086,.411,ink,5);
   box(q,x,y+.889,z,.459,.061,.357,ink,5);
   for(let k=-2;k<=2;k++)box(q,x,y+.924,z+k*.062,.428,.022,.024,0xacbbc0,5,0,0,1);
   box(q,x,y+.676,z+.234*side,.239,.121,.015,ink,4);
   box(q,x,y+.682,z+.247*side,.163,.025,.014,0x67f6bd,7);
   for(let k=0;k<4;k++)box(q,x,y+.144+k*.062,z+.232*side,.409,.027,.011,0x7a9199,4,0,0,1)
 }
 function meeting(c,x,z,side,room=false){
   const y=c.a.y,wood=0xeac693,dark=0x254051;
   const accent=paint(c,[0x308781,0x3d7896,0xce7140],3);
   const o=host(c,'desk',x,y+.407,z,2.914,.814,1.108,wood);
   box(o,x,y+.756,z,2.913,.115,1.108,wood,51);
   for(let u of [-1,1])box(o,x+u*1.038,y+.357,z,.123,.714,.881,dark,5);
   box(o,x-.739,y+.833,z-.265*side,.517,.043,.318,dark,5);
   box(o,x-.739,y+.986,z-.414*side,.517,.322,.036,dark,5);
   box(o,x-.739,y+.989,z-.391*side,.461,.257,.014,0x63bbda,7,0,0,1);
   box(o,x+.768,y+.83,z+.257*side,.351,.03,.429,0xf5f4e9,4,.21,0,1);
   box(o,x+.5,y+.921,z-.216*side,.156,.214,.155,0xf1af33,4,0,0,1);
   for(let u of [-1,1])for(let v of [-1,1])officeSeat(c,x+u*.778,z+v*.953,v,accent,true);
   if(room){
     const back=z-side*2.024;
     const q=host(c,'cabinet',x,y+1.286,back,4.588,2.572,.168,dark);
     box(q,x,y+1.286,back,4.588,2.572,.158,0x916044,51);
     box(q,x,y+1.511,back+.108*side,2.998,1.744,.094,dark,5);
     box(q,x,y+1.512,back+.167*side,2.892,1.646,.026,0xffffff,202,side>0?0:PI);
     box(q,x,y+.558,back+.196*side,3.158,.089,.256,0xe5c194,51,0,0,1);
     box(q,x,y+2.507,back+.083*side,4.557,.052,.049,0xffd892,7);
     box(q,x,y+1.413,back-.086*side,4.578,.192,.035,accent,4);
     for(let s of [-1,1])screen(c,x+2.235*s,z-.199*side,3.49,accent);
     return
   }
   // A freestanding chart uses a single destructible cabinet, including its feet.
   const back=z-2.069*side;
   const q=host(c,'cabinet',x,y+1.018,back,2.166,2.036,.435,dark);
   box(q,x,y+1.445,back,2.166,1.18,.087,dark,5);
   box(q,x,y+1.445,back+.049*side,2.016,1.033,.021,0xeff4e9,4);
   for(let u of [-1,1]){
     box(q,x+.825*u,y+.455,back,.063,.903,.064,dark,5);
     box(q,x+.825*u,y+.048,back,.132,.095,.433,dark,5,0,0,1)
   }
   box(q,x-.411*side,y+1.787,back+.067*side,.833,.073,.02,0x247594,4,0,0,1);
   for(let k=0;k<4;k++){
     const h=[.192,.381,.271,.557][k];
     box(q,x+(k-1.5)*.387*side,y+1.077+h*.5,back+.067*side,.272,h,.021,k===3?0xf69c38:0x239b9c,4,0,0,1)
   }
 }
 // Register only while the room is resident. The socket lives on the
 // same piece as the mesh and is pruned with the bay.
 function loungeSeat(o,y,angle,sofa,offset){
   if(!o)return;
   const b=o.b,a=b.rot+angle,s=sin(a),f=cos(a),x=o.x+f*offset,z=o.z-s*offset;
   (b.indoorStops||(b.indoorStops=[])).push({o,b,x,y:y+.65,z,a,px:x+s*.91,pz:z+f*.91,py:y+.03,
     seatY:y+.064,sofa,seatOffset:offset,kind:'bench',title:sofa?'休息区 · 沙发':'休息区 · 单人椅',reach:2.08})
 }
 function lounge(c,x,z,side){
   const y=c.a.y,cloth=paint(c,[0xd26443,0xd69b34,0x258c89],2),base=0x324653;
   const back=z-.858*side;
   const sofa=host(c,'chair',x,y+.512,back,2.62,1.024,.944,cloth);
   loungeSeat(sofa,y,side>0?0:PI,true,side*.581);
   box(sofa,x,y+.146,back,2.46,.291,.811,base,4);
   box(sofa,x,y+.407,back+.115*side,2.287,.272,.704,cloth,4);
   for(let k of [-1,1]){
     box(sofa,x+.563*k,y+.725,back-.312*side,1.105,.594,.311,cloth,4);
     box(sofa,x+1.207*k,y+.463,back,.206,.612,.921,cloth,4);
     box(sofa,x+.869*k,y+.731,back-.006*side,.39,.367,.201,k>0?0xffe3a6:0x4b747b,4,0,k*.109,1)
   }
   const u=x-.259,v=z+.555*side;
   const coffee=host(c,'desk',u,y+.263,v,1.461,.526,.721,0xe9c296);
   box(coffee,u,y+.477,v,1.461,.097,.721,0xe9c296,51);
   for(let k of [-1,1])box(coffee,u+.49*k,y+.218,v,.103,.435,.582,base,5);
   box(coffee,u-.227,y+.564,v,.468,.079,.324,0x2b778b,4,.209,0,1);
   box(coffee,u-.203,y+.623,v,.374,.051,.297,0xffedd6,4,-.136,0,1);
   box(coffee,u+.445,y+.633,v,.153,.215,.158,0xd78242,4,0,0,1);
   const X=x+1.274,Z=z+.977*side;
   const seat=host(c,'chair',X,y+.48,Z,.89,.96,.879,0x397d86);
   loungeSeat(seat,y,-HPI,false,0);
   box(seat,X,y+.161,Z,.74,.322,.71,base,4);
   box(seat,X,y+.424,Z,.884,.273,.863,0x397d86,4);
   box(seat,X+.337,y+.702,Z,.204,.512,.864,0x397d86,4);
   planter(c,x-1.836,z-.705*side);
   waterCooler(c,x+1.836,z-.778*side,side)
 }
