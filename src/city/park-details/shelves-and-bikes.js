 function shelf(b){
   const f=frame(b,-59.73,21.473,-HPI+.031,true),{part,box}=f;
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
 function existingBench(x,z,a,title,style){
   const o=parts.find(p=>!p.b&&p.type==='bench'&&abs(p.x-x)<.026&&abs(p.z-z)<.026&&p.h<.22);
   if(!o)return;
   const f=frame(null,o.x,o.z,a),y=o.y+o.h/2;
   if(style){
     f.box(o,.512,y+.036,.024,.334,.07,.262,0xc26241,0,0,0,.253);
     f.box(o,.511,y+.088,.023,.32,.045,.239,0xffe2b1,0,0,0,.253);
     f.box(o,.512,y+.12,.024,.331,.021,.253,teal,0,0,0,.253)
   }else cup(f,o,.576,y,.021,teal);
   f.stop(o,'bench',title,y-.021,.06,1.76,1.046,-.123)
 }
 function gardenSeat(b,x,z,a,title){
   const f=frame(b,x,z,a),{part,box,stop}=f;
   const o=part('bench',.452,1.651,.903,.623,oak);
   for(let i of [-1,1])box(o,.654*i,.226,0,.117,.449,.548,iron);
   for(let i of [-1,0,1])box(o,0,.49,.197*i,1.653,.103,.177,oak,51);
   for(let y of [.696,.871])box(o,0,y,-.254,1.653,.149,.081,oak,51,0,-.07);
   cup(f,o,.598,.545,.069,0xf6b133);
   stop(o,'bench',title,.66,.145,1.74,.866,.119)
 }
