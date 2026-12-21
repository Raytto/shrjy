 // Object-local front is +Z. Artwork, interaction face and standing points share a frame.
 function frame(b,x,z,a=0,absolute=false){
   if(!absolute&&b){[x,z]=worldPair(b,x,z);a+=b.rot}
   const s=sin(a),c=cos(a),S=abs(s),C=abs(c);
   const pos=(u,v)=>[x+c*u+s*v,z+c*v-s*u];
   const part=(type,y,w,h,d,color,u=0,v=0)=>{
     const [X,Z]=pos(u,v);
     return anchor(b,type,X,y,Z,C*w+S*d,h,S*w+C*d,color,0)
   };
   const box=(o,u,y,v,w,h,d,color,t=0,roll=0,pitch=0,turn=0,B=stat)=>{
     const [X,Z]=pos(u,v);form(o,X,y,Z,w,h,d,color,t,a+turn,pitch,roll,1,1,1,B)
   };
   const col=(o,u,y,v,d,h,color,t=0)=>box(o,u,y,v,d,h,d,color,t,0,0,0,pillars);
   const stop=(o,kind,title,y,v,reach=1.96,stand=1.09,u=0)=>{
     const [x,z]=pos(u,v),[px,pz]=pos(u,v+stand);
     parkStops.push({title,kind,x,y,z,a,px,pz,reach,o,b})
   };
   return {part,box,col,stop,pos}
 }
 function cup(f,o,x,y,z,c=teal){
   f.col(o,x,y+.083,z,.122,.166,cream);
   f.col(o,x,y+.081,z,.125,.078,c);
   f.col(o,x,y+.17,z,.144,.027,coal)
 }
 function succulent(f,o,x,y,z){
   f.box(o,x,y+.085,z,.204,.167,.195,0xf0d2b5);
   f.box(o,x,y+.229,z,.244,.152,.184,0x3a9164,52,.28);
   f.box(o,x-.043,y+.312,z,.116,.15,.182,0x91c157,52,-.31)
 }
 function badge(b,no){
   const f=frame(b,-1.836,-.935,-.575),{part,box,stop}=f;
   const o=part('wallInner',.857,.435,1.714,.327,iron);
   box(o,0,.064,0,.44,.13,.345,0x33414c,5);
   box(o,0,.643,0,.211,1.046,.189,0x344456,4);
   box(o,0,.69,.102,.072,.89,.026,mint,7);
   box(o,0,1.396,0,.443,.634,.263,0xe8d9bd,4);
   box(o,0,1.431,.138,.406,.512,.047,coal);
   box(o,0,1.439,.166,.389,.454,.026,0xffffff,191);
   box(o,0,1.113,.045,.418,.116,.349,coal);
   box(o,0,1.177,.136,.298,.03,.171,mint,7);
   box(o,0,1.704,0,.37,.043,.164,amber,7);
   stop(o,'checkin','D'+no+' · 打卡机',1.434,.152,1.75,.957);
   // Light strip and fictional visitor folders belong to reception.
   const d=b.all.find(q=>q.type==='wallInner'&&q.y<.51&&q.l===0);
   if(!d)return;
   const p=frame(b,0,0).box;
   p(d,1.045,.887,-.366,1.388,.049,.037,0xffd594,7);
   p(d,1.491,1.227,-.576,.38,.28,.034,0xffffff,190);
   if(no!==6){
     p(d,.668,1.103,-.62,.442,.049,.347,0xc35239);
     p(d,.661,1.141,-.622,.42,.037,.323,cream);
     p(d,.674,1.178,-.628,.443,.032,.331,no===5?teal:amber,0,0,0,-.161);
   }
   if(no===6){
     // A small pixel panda greets visitors, facing the west entrance.
     const t=frame(b,.61,-.604,-HPI).box;
     t(d,0,1.223,0,.254,.269,.202,0xf4f0dc);
     t(d,0,1.411,.018,.324,.253,.239,0xfaf9e9);
     t(d,0,1.357,.146,.073,.051,.036,coal);
     for(let s of [-1,1]){
       t(d,.127*s,1.526,.021,.095,.112,.104,coal);
       t(d,.079*s,1.431,.142,.078,.094,.029,coal,0,.362*s);
       t(d,.072*s,1.446,.158,.023,.028,.018,cream,7);
       t(d,.146*s,1.245+s*.049,.02,.101,.162,.11,coal,0,s<0?.374:-.853);
       t(d,.073*s,1.121,.072,.122,.087,.152,coal)
     }
   }
   const f2=frame(b,1.914,.883),vase=f2.part('wallInner',.553,.299,1.105,.301,0xc8bdb2);
   f2.box(vase,0,.324,0,.296,.633,.297,0xe4ded1,48);
   f2.box(vase,0,.601,0,.337,.073,.342,0xbc8a54);
   for(let j=0;j<5;j++){
     const a=j*TAU/5;
     f2.box(vase,.105*sin(a),.756+j*.045,.105*cos(a),.172,.613,.181,j%2?0x73a751:0x2e815a,52,0,.49,a)
   }
   const gate=frame(b,-3.442,.005,-HPI),plate=gate.part('trim',2.223,1.183,.327,.112,iron);
   gate.box(plate,0,2.223,0,1.182,.326,.109,0x2c4b5a,4);
   gate.box(plate,0,2.223,.06,1.118,.289,.021,0xffffff,115+no);
   for(let s of [-1,1])gate.box(plate,s*.429,2.47,0,.034,.208,.041,iron)
 }
 function workstation(b,no){
   const f=frame(b,-2.632,2.944,PI),{part,box,col,stop}=f;
   const o=part('wallInner',.742,1.842,1.483,.715,oak),accent=no===3?0xf29648:no===2?0x439ebc:0x63bc9b;
   // Worksurface, acoustic felt, twin screens, desk mat, keyboard, mug and desk lamp.
   box(o,0,.753,0,1.842,.09,.705,oak,51);
   for(let i of [-1,1])box(o,i*.792,.371,-.018,.085,.735,.563,iron,4);
   box(o,0,.473,-.238,1.558,.304,.091,0x34545e,4);
   box(o,0,1.012,-.314,1.816,.48,.076,0x36887f);
   box(o,0,1.244,-.317,1.828,.049,.086,ice);
   box(o,-.234,.825,-.126,.29,.056,.166,iron);
   box(o,-.234,1,-.146,.076,.301,.109,coal);
   box(o,-.234,1.217,-.14,.892,.518,.069,coal);
   box(o,-.234,1.226,-.094,.841,.449,.029,0xffffff,190);
   box(o,.178,.982,-.094,.035,.022,.042,mint,7);
   box(o,.424,1.133,-.105,.383,.636,.063,coal,0,0,0,-.224);
   box(o,.414,1.137,-.064,.34,.578,.026,0xffffff,190,0,0,-.224);
   box(o,-.125,.809,.145,1.035,.02,.367,iron);
   box(o,-.241,.848,.139,.51,.059,.19,0xa8b8b6);
   for(let i=0;i<3;i++)box(o,-.27,.881,.077+.061*i,.393,.015,.029,cream);
   box(o,-.035,.892,.102,.063,.025,.103,accent);
   box(o,.192,.852,.177,.098,.064,.14,cream);
   cup(f,o,.653,.8,.149,accent);
   col(o,-.795,.823,-.146,.165,.049,iron);
   col(o,-.795,1.244,-.146,.039,.836,iron);
   box(o,-.687,1.66,-.136,.278,.045,.067,iron);
   box(o,-.527,1.607,-.127,.195,.128,.179,accent,0,-.183);
   box(o,-.521,1.536,-.127,.172,.025,.148,0xffdb8b,7);
   stop(o,'desk','D'+no+' · 双屏工位',1.22,.247,1.87,1.056,-.249);
   const x=.536,v=.736,p=part('bench',.586,.548,1.153,.524,iron,x,v);
   col(p,x,.292,v,.094,.523,0x828f91,5);
   for(let i of [0,HPI])box(p,x,.104,v,.582,.065,.08,iron,0,0,0,i);
   box(p,x,.527,v,.542,.156,.448,coal,4);
   box(p,x,.883,v+.239,.535,.569,.115,0x37495c,4,0,.087);
   box(p,x,.953,v+.301,.409,.086,.049,accent,0,0,.086);
   box(p,x,1.218,v+.274,.373,.155,.153,iron);
   // Existing lobby desk on the opposite side of the walk-through.
   const q=b.all.find(q=>q.type==='wallInner'&&q.y===.52&&q.l===0);
   if(q){
      const g=frame(b,-2.61,-2.77);
      g.box(q,-.57,1.353,.065,.542,.343,.024,0xffffff,190);
      g.box(q,0,.91,.332,1.94,.047,.04,0xffd694,7);
      g.box(q,.034,1.172,-.029,.363,.07,.395,accent);
      g.box(q,.024,1.213,-.026,.314,.02,.324,cream)
   }
 }
