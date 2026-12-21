 function seat(b,l,x,z,a,title,sunset=false,hue=0x926045){
   const d=local(b,x,z,a),{f,p}=d,Y=l?b.step*l:.042;
   const o=p(l,'bench',0,Y+.411,0,1.958,.152,.563,hue,51);
   for(let s of [-1,1]){
     f(o,s*.739,Y+.221,-.019,.087,.416,.473,matte,5);
     f(o,s*.742,Y+.599,-.237,.065,.647,.083,matte,5)
   }
   for(let i=0;i<2;i++)f(o,0,Y+.68+i*.172,-.273,1.958,.157,.108,hue,51,0,-.094);
   if(title)d.stop(o,'bench',title,Y+.512,.211,1.94,1.101,0,l?{py:Y,level:l+1,seatY:Y+.091,sunset}:{seatY:Y+.061});
   return o
 }
 function plant(b,l,x,z,y,s=1){
   const d=local(b,x,z),{p,f,round}=d;
   const o=Scenery.furniture(p(l,'trim',0,y+.238*s,0,.486*s,.463*s,.486*s,0xd5c8ad,48));
   round(o,0,y+.46*s,0,.669*s,.128*s,.669*s,ivory);
   for(let k=0;k<5;k++){
      const r=k*TAU/5;
      f(o,.136*sin(r)*s,y+(.77+.078*k)*s,.136*cos(r)*s,.149*s,(.652+k*.133)*s,.207*s,k%2?0x79a349:0x418461,52,r,.29)
   }
   return o
 }
 function social(extra=null){
 const iron=0x293b46,coal=0x192939,ice=0xb9cdd1,cream=0xffefcd,oak=0xc08757,teal=0x137e71,mint=0x49efcf,amber=0xffb634;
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
   const f=frame(b,no<5?27.28:-18.794,no<5?-27.274:4.028,no<5?.38:-HPI),{part,box,stop}=f;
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
   return o
 }
 function workstation(b,no){
   const f=frame(b,7.871,-26.908,0),{part,box,col,stop}=f;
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
 }
 function vending(b,x,z,a,title,hue,abs=false){
   const f=frame(b,x,z,a,abs),{part,box,stop}=f;
   const o=part('wallInner',1.021,1.162,2.04,.759,hue);
   box(o,0,1.042,0,1.13,1.958,.704,hue);
   box(o,0,.079,0,1.087,.143,.686,iron);
   box(o,0,1.998,0,1.149,.064,.729,0xf3eadd);
   box(o,0,1.931,.359,1.044,.045,.039,0xffdd8f,7);
   box(o,-.106,1.272,.36,.854,1.215,.045,ice);
   box(o,-.106,1.269,.388,.806,1.16,.025,0xffffff,188);
   box(o,.427,1.1,.375,.207,1.02,.071,iron);
   box(o,.427,1.421,.412,.169,.218,.036,0x7cb9cc,7);
   box(o,.427,1.235,.412,.124,.047,.045,coal);
   for(let i=0;i<3;i++)box(o,.427,1.113-i*.09,.421,.114,.045,.036,i===2?mint:ice,i===2?7:0);
   box(o,.427,.749,.418,.136,.157,.039,coal);
   box(o,-.085,.399,.368,.741,.291,.058,coal);
   box(o,-.085,.442,.398,.672,.168,.026,0x466079,4);
   box(o,-.085,.511,.413,.678,.022,.023,amber,7);
   for(let s of [-1,1]){
      box(o,.563*s,1.43,0,.037,1.003,.417,0xf5ebd7);
      box(o,.584*s,1.454,0,.022,.53,.272,hue);
      box(o,.585*s,1.134,0,.026,.078,.271,hue);
      for(let j=0;j<3;j++)box(o,.567*s,.316+.069*j,0,.039,.031,.486,iron)
   }
   stop(o,'vending',title,1.345,.368,1.87,1.124)
 }
 function coffee(b){
   const f=frame(b,22.599,21.137,PI),{part,box,col,stop}=f;
   const o=part('wallInner',.791,1.947,1.581,.637,oak);
   box(o,0,.562,-.02,1.863,1.024,.535,0x197064);
   box(o,0,.13,-.013,1.884,.171,.552,iron);
   box(o,0,1.067,0,1.948,.108,.639,0xe4a56a,51);
   box(o,0,.991,.26,1.876,.045,.028,0xffdb86,7);
   for(let j=-1;j<2;j++){
      let x=j*.476;
      box(o,x,.516,.277,.286,.181,.048,cream);
      box(o,x,.623,.281,.299,.045,.041,amber);
      box(o,x+.163,.527,.279,.068,.12,.046,cream);
      box(o,x,.367,.281,.348,.043,.042,cream);
      for(let s of [-1,1])box(o,x+s*.058,.739,.273,.028,.099,.037,0xffd98e,7,-.183)
   }
   for(let s of [-1,1])box(o,s*.829,.578,.255,.059,.668,.047,amber);
   // Espresso machine, twin brass outlets, glass bean hopper, serving cups, napkins and menu.
   box(o,-.46,1.162,-.047,.747,.081,.469,iron,4);
   box(o,-.46,1.328,-.186,.728,.335,.165,coal);
   box(o,-.46,1.519,-.032,.78,.198,.471,0xe0d9c5,5);
   box(o,-.46,1.536,.206,.66,.067,.034,coal);
   for(let k of [-1,1]){
      const x=-.46+k*.171;
      box(o,x,1.538,.227,.083,.029,.017,k>0?mint:amber,7);
      col(o,x,1.393,.052,.093,.089,0xc49a5a,5);
      col(o,x,1.272,.063,.148,.133,cream);
      col(o,x,1.34,.063,.119,.013,0x6c351d)
   }
   col(o,-.669,1.718,-.099,.27,.219,0x744e36);
   col(o,-.669,1.838,-.099,.293,.041,iron);
   box(o,.17,1.151,-.006,.216,.065,.179,coal);
   box(o,.17,1.301,-.046,.075,.299,.072,iron);
   box(o,.17,1.397,-.017,.336,.263,.068,coal,0,0,-.168);
   box(o,.17,1.397,.026,.294,.228,.024,0xffffff,189,0,-.168);
   cup(f,o,.511,1.12,.137,teal);cup(f,o,.692,1.12,.087,0xd6733c);
   succulent(f,o,.773,1.12,-.146);
   stop(o,'coffee','D3 · 锦江咖啡',1.332,.267,2.03,1.206,.117);
   // A counter-high display shelf along the back. Keep both side doorways clear.
   const shelf=part('wallInner',.756,1.551,1.508,.355,teal,0,-1.06);
   box(shelf,0,.531,-1.06,1.547,.955,.348,0x18473f);
   box(shelf,0,1.033,-1.06,1.608,.101,.433,oak,51);
   for(let j=0;j<5;j++){
      const x=(j-2)*.313;
      box(shelf,x,1.27,-1.064,.22,.36-(j%2)*.044,.196,[amber,cream,teal,0xc75b36,0x9fb977][j]);
      box(shelf,x,1.267,-.963,.141,.119,.014,cream)
   }
   const sign=part('trim',2.486,2.19,.83,.192,teal,0,-.078);
   box(sign,0,2.484,-.078,2.177,.825,.181,0x293a32,4);
   box(sign,0,2.492,.024,2.101,.763,.039,0xffffff,189);
   for(let s of [-1,1]){
      box(sign,.799*s,3.052,-.078,.045,.319,.061,iron);
      box(sign,1.149*s,2.843,-.527,.036,.741,.036,coal);
      col(sign,1.149*s,2.462,-.527,.255,.148,0xe29a42);
      col(sign,1.149*s,2.379,-.527,.211,.046,0xffd683,7)
   }
   const blade=frame(b,25.419,16.151,PI),flag=blade.part('trim',2.422,1.489,.669,.111,teal);
   blade.box(flag,0,2.43,0,1.478,.64,.095,teal);
   blade.box(flag,0,2.434,.059,1.433,.581,.04,0xffffff,189);
   blade.box(flag,0,2.988,0,.067,.469,.057,coal);
   for(let s of [-1,1])blade.box(flag,.464*s,2.457,-.055,.267,.024,.021,amber,7);
   blade.box(flag,0,2.42,-.052,.331,.172,.029,cream);
   blade.box(flag,-.18,2.427,-.052,.071,.123,.029,cream);
   blade.box(flag,0,2.26,-.052,.379,.041,.029,cream);
   for(let s of [-1,1])blade.box(flag,.072*s,2.605,-.052,.036,.127,.029,cream,7,.137)
 }

 function shelf(b){
   const f=frame(b,-15.062,-7.166,-HPI),{part,box}=f;
   const o=part('wallInner',.901,1.298,1.798,.406,oak);
   box(o,0,.873,-.147,1.294,1.717,.073,0x58433d);
   for(let s of [-1,1])box(o,.604*s,.874,.005,.086,1.688,.394,oak,51);
   for(let j=0;j<4;j++)box(o,0,.132+j*.494,0,1.274,.064,.397,oak,51);
   box(o,0,1.714,0,1.359,.137,.449,0x326659);
   box(o,0,1.634,.183,1.156,.024,.069,0xffdf94,7);
   const colors=[0xfdba57,0xe77756,0x6ac0b4,cream,0x689baa,0xba9561];
   for(let j=0;j<3;j++)for(let k=0;k<7;k++){
      const xs=(k-3)*.148,h=.241+((j*5+k*13)%9)*.017;
      if(j===2&&k>4||j===0&&k===0)continue;
      box(o,xs,.164+j*.494+h/2,.044,.131,h,.238,colors[(j*3+k)%6]);
      if(k%2===1)box(o,xs,.242+j*.494,.168,.105,.023,.017,cream)
   }
   succulent(f,o,.369,1.153,.027);
   // Open-book pictogram.
   for(let s of [-1,1])box(o,s*.069,1.72,.229,.124,.079,.022,cream,7,s*.178)
 }

 function bike(x,z,a,paint,title,rear=false){
   const f=frame(null,x,z,a),{part,box,stop}=f,o=part('bench',.556,1.682,1.112,.531,paint);
   const line=(x0,y0,x1,y1,h,d,c,v=0,t=0)=>box(o,(x0+x1)/2,(y0+y1)/2,v,hypot(x1-x0,y1-y0)+.012,h,d,c,t,atan2(y1-y0,x1-x0));
   // Wheel rims and spokes are small flat bars instead of a solid disc.
   for(let i of [-1,1]){
      const u=i*.526;
      for(let j=0;j<10;j++){
         const q=(j+.5)*TAU/10;
         box(o,u+.296*sin(q),.32+.296*cos(q),0,.195,.045,.058,0x273139,0,-q)
      }
      for(let q of [0,PI/3,PI*2/3])box(o,u,.32,0,.563,.014,.022,ice,0,q);
      box(o,u,.32,0,.126,.117,.083,paint);
   }
   line(-.526,.317,-.018,.31,.069,.099,paint);
   line(-.526,.317,-.198,.716,.052,.079,paint);
   line(-.021,.299,-.252,.858,.072,.072,paint);
   line(-.055,.359,.383,.713,.101,.085,paint);
   line(.525,.316,.352,.84,.055,.091,paint);
   line(.352,.84,.339,1.032,.043,.067,iron);
   line(-.204,.739,.363,.738,.036,.059,paint);
   box(o,-.253,.887,0,.249,.089,.184,coal);
   box(o,.329,1.036,0,.054,.056,.522,iron);
   for(let s of [-1,1])box(o,.327,1.038,.192*s,.063,.062,.142,coal);
   box(o,.582,.806,0,.321,.234,.322,0x344652);
   box(o,.582,.922,0,.348,.052,.338,paint);
   box(o,.582,.954,0,.292,.025,.274,coal);
   box(o,.585,.809,.163,.201,.068,.024,cream);
   box(o,-.521,.633,0,.424,.065,.15,paint);
   box(o,-.739,.608,0,.044,.084,.089,0xe55339,7);
   box(o,-.018,.313,0,.154,.171,.149,iron);
   line(-.021,.301,-.136,.151,.043,.04,ice,.087);
   box(o,-.139,.147,.119,.134,.046,.117,iron);
   line(-.198,.315,-.339,.018,.04,.079,coal,-.087);
   (rear?frame(null,x,z,a+PI).stop:stop)(o,'bike',title,.749,.202,1.69,.982)
 }
 function rack(x,z,a,name,two=true){
   const f=frame(null,x,z,a),[k,h]=f.pos(.148,-.772);
   bike(x,z,a,0x1aced3,name+' · 青柠单车');
   if(two)bike(k,h,a+.073,amber,name+' · 蜂蜜单车',true);
   const t=f.part('pole',.768,.163,1.536,.182,teal,1.162,-.336);
   f.box(t,1.162,.661,-.336,.092,1.322,.082,iron);
   f.box(t,1.162,1.371,-.336,.393,.407,.074,teal);
   // Parking P in small raised white pixels, readable from either side.
   for(let [u,y,w,d] of [[-.078,0,.056,.278],[.015,.11,.16,.052],[.015,-.012,.16,.049],[.089,.047,.059,.142]]){
     f.box(t,1.162+u,1.371+y,-.294,w,d,.027,cream,7)
   }
   f.box(t,1.162,.921,-.336,.105,.126,.096,amber);
   const v=two?-.367:0,d=two?1.516:.91;
   const plinth=f.part('floor',.016,2.119,.032,d,0xa5a29b,0,v);
   f.box(plinth,0,.016,v,2.118,.032,d,0x9f9e97,48);
   for(let s of [-1,1])f.box(plinth,.014,.039,v+s*(d/2-.042),2.047,.019,.071,0xffdf7d);
   for(let s of [-1,1])f.box(plinth,s*1.019,.039,v,.069,.019,d-.122,0xffdf7d)
 }

   function sharedD4(b){
     const pickup=d4PickupBanks(b,frame);
     if(!extra){courtProps.locker=pickup;courtProps.block=b}
     badge(b,4);shelf(b);WestHall.install(b,frame,cup,succulent,seat);
     if(typeof D4Access!=='undefined')D4Access.lobby(b,local,frame,cup,succulent);
     if(typeof D4Club!=='undefined')D4Club.install(b,local,seat,plant,frame,cup,succulent)
   }
   if(extra){sharedD4(extra);D4Office.install(extra,local,workIsland,seat,plant,printer,teaWall);return}
   const [d2,d3,d4]=low,[d5,d6,d7]=high;
   // All legacy services keep their order. Each marker belongs to a destructible object.
   badge(d6,6);badge(d5,5);badge(d7,7);
   workstation(d3,3);coffee(d3);vending(d3,26.078,21.764,PI,'D3 · 冰饮机',0x2b9f94);
   workstation(d2,2);seat(d2,0,27.364,16.753,PI,'D2 · 廊下长椅');
   vending(d2,6.03,-26.824,0,'D2 · 冰饮机',0x247fa9);

   vending(null,...gp(27,1152,464),PI,'C7 · 运动补给',0x268880);
   rack(...gp(27,1544,509),-HPI,'D6');
   rack(...gp(27,1543,314),-HPI,'D1',false);
   rack(...gp(27,1251,569),HPI,'C11');
   seat(null,0,...gp(27,1510,537),HPI,'D3 · 街角长椅');
   seat(null,0,...gp(27,1580,655),0,'D7 · 午休长椅');
   seat(null,0,...gp(27,1039,382),0,'C2 · 林下长椅');
   seat(null,0,...gp(27,1153,605),-HPI,'C6 · 读书长椅');
   seat(null,0,...gp(27,1154,443),-HPI,'C7 · 银杏长椅');
   sharedD4(d4);
   for(let b of low){
     if(b===d4)continue;
      shelf(b);
      plant(b,0,4.572,-26.712,.043,1.344);plant(b,0,9.887,-26.784,.043,1.319);
      if(b!==d4){
        badge(b,b===d2?2:3);
        const d=local(b,25.276,-30.319),{p,f}=d;
        const reception=p(0,'wallInner',0,.593,0,4.018,1.173,1.146,0x976b4a,51);
        f(reception,0,1.183,0,4.173,.097,1.249,0xe9e2cd);
        f(reception,0,.906,.591,3.83,.059,.116,0xffd18e,7);
        for(let s of [-1,1])f(reception,s*.955,1.432,.078,.754,.478,.089,dark);
        f(reception,0,.651,.613,1.553,.392,.063,0xffffff,115+(b===d2?2:3));
        plant(b,0,22.48,-30.125,.039,1.749)
      }
   }
   for(let i=0;i<3;i++){
      const b=high[i],d=local(b,-17.867,5.764,-HPI),{p,f}=d;
      const sign=p(0,'wallInner',0,.565,0,2.594,1.119,.889,Hcol[i]);
      f(sign,0,1.149,0,2.751,.102,.937,ivory);
      f(sign,0,.756,.462,1.677,.449,.079,0xffffff,120+i);
      f(sign,0,.225,.457,2.461,.043,.095,amber,7);
      for(let s of [-1,1]){
         const gate=local(b,-16.668,s*2.71,-HPI),o=gate.p(0,'trim',0,.57,0,.288,1.113,1.335,ice,5);
         gate.f(o,0,1.11,0,.294,.123,1.376,iron);
         gate.f(o,0,1.19,.457,.228,.055,.261,mint,7);
         gate.f(o,0,.772,.653,.226,.136,.048,mint,7);
         seat(b,0,7.276,s*8.569,s>0?PI:0);
         plant(b,0,9.127,s*8.714,.042,1.31)
      }
      const panda=frame(b,-17.943,5.198,-HPI),t=panda.box;
      t(sign,0,1.371,0,.255,.249,.211,0xf4f0dc);t(sign,0,1.591,.016,.324,.254,.238,cream);
      t(sign,0,1.551,.146,.067,.051,.031,coal);
      for(let s of [-1,1]){
        t(sign,.126*s,1.726,.021,.097,.114,.101,coal);t(sign,.081*s,1.621,.143,.079,.096,.029,coal,0,.36*s);
        t(sign,.071*s,1.632,.159,.025,.028,.021,cream,7);t(sign,.148*s,1.4+s*.05,.019,.102,.171,.108,coal,0,s<0?.376:-.843);
        t(sign,.072*s,1.293,.074,.123,.091,.156,coal)
      }
   }
   if(typeof fitout==='function')fitout();
   // Both sides of each station are accessible. Board the bicycle where it stands.
   rack(...gp(27,1424.15,675.93),PI,'D4 西门');
   rack(...gp(27,1547.86,691.52),0,'D7 林荫道');
   seat(null,0,...gp(27,1590.143,699.944),-HPI,'D7 · 木樨小径')
 }
