// Metre-scale Art Deco tower. Every loggia and office is supported by the floor it belongs to.
function clockTower(x,z,w=43.2,d=39.6,H=208.15,rot=0){
 const levels=41,b=site('皇庭国际中心',x,z,w,d,H,levels,rot,'royal');
 const s=H/208.15,step=b.step=4.15*s;
 const stone=0xc8b393,edge=0xe1caa8,bronze=0x815c41,sand=0xedd7b9,pale=0xffe6c3,white=0xffffff,slate=0x243540;
 const signs=[-1,1];
 b.frame=edge;b.tex=180;
 for(let l=0;l<levels;l++){
   const y=l*step,t=y+step,Y=y+step*.5,top=l===40;
   const frac=l<3?1.044:l<6?1.016:l<35?1:l<38?.944:l<40?.87:.803;
   const W=w*frac,D=d*frac;
   if(l===0)horizontalSlab(b,0,.061,W+.66,D+.66,0x88796c,48.125,7.9,.122);
   if(!top)RoyalRooms.slab(b,l,t,W+.14,D+.14);
   else horizontalSlab(b,l,t-.135,W+.258,D+.258,stone,48,7.35,.27);
   for(let i of signs)for(let j of signs){
     const u=i*9.38,v=j*8.37;
     const post=blockAt(b,l,'core',u,Y,v,.98,step,1.05,edge,48);
     band(b,post,u,t-.274,v,1.378,.46,1.36,sand,4);
     if(!l||top){
        band(b,post,u,y+.43,v,1.217,.867,1.209,bronze,4);
        band(b,post,u,y+.867,v,1.24,.086,1.287,pale,7);
        band(b,post,u,t-.535,v,1.19,.095,1.19,pale,7)
     }
   }
   for(let k=0;k<4;k++){
     const f=streetSide(b,k,W,D),L=f.len;
     const n=7,p=L/n,strong=l===2||l===5||l===17||l===30||l===34||l===37||l===39||top;
     for(let j=0;j<n;j++){
       const u=p*(j-3),ends=j===0||j===6,central=j===3;
       if(l<2&&k===1&&j>=2&&j<=4){
          if(!l&&j===3)clockPortico(b,f,p);
          continue
       }
       if(!l&&central){
         // Clear walk-through opening on all facades. The principal portals face the plazas.
         const lintel=f.put(l,'lintel',0,3.821,-.112,p+.1,.641,.68,bronze,4);
         f.trim(lintel,0,3.507,.26,p+.8,.117,.934,0xefddba);
         f.light(lintel,0,3.436,.44,p-.078,.04,.237,0xf2ddaf,0xffdb8c);
         for(let side of signs){
           const jamb=f.put(l,'wall',side*(p*.5-.284),1.746,-.082,.572,3.493,1.07,edge,48);
           f.trim(jamb,side*(p*.5-.284),.33,-.079,.696,.663,1.237,bronze);
           f.trim(jamb,side*(p*.5-.287),2.035,.501,.389,1.33,.16,0x543829);
           f.light(jamb,side*(p*.5-.287),2.035,.638,.237,1.167,.144,0xffefcc,0xffd271);
           f.trim(lintel,side*(p*.5-.662),1.752,-.333,.105,3.506,.226,0x674337);
           f.trim(lintel,side*(p*.5-.641),3.257,.199,.88,.12,.821,bronze);
         }
         for(const n of [-1,1])f.trim(lintel,n*p*.204,3.648,-.273,.065,.682,.259,edge);
         continue
       }
       const open=l>0&&(top||central||(j===1||j===5)&&l%5===0&&k%2===0);
       let o;
       if(open){
         o=f.put(l,'wall',u,y+.532,-.215,p+.015,1.064,.442,stone,48);
         f.trim(o,u,y+1.064,-.171,p+.014,.1,.619,0xffe6b8);
         const r=f.put(l,'lintel',u,t-.294,-.17,p+.015,.588,.384,stone,48);
         for(let q of (top?[0]:[-1,1]))f.trim(r,u+q*p*.212,Y,-.164,top?.072:.122,step-.592,.197,0x815d44);
         if(top)f.light(r,u,t-.62,-.09,p-.289,.065,.114,pale,0xffb03b)
       }else{
         o=f.put(l,'wall',u,Y,-.226,p+.012,step+.003,.388,l===0?0xe1dfdf:white,180,1,1/3);
         f.trim(o,u,t-.21,-.047,p+.01,.397,.426,l<3?edge:stone,48);
         if(l<3){
           f.trim(o,u,y+.346,.082,p+.01,.686,.489,l?edge:bronze,48);
           f.trim(o,u,y+.738,.105,p+.06,.114,.684,stone);
           if(!l)for(let q of [-1,1])f.trim(o,u+p*.17*q,Y,.065,.118,step,.337,0x765339)
         }
       }
       const fin=ends?.74:j===2||j===5?.655:.435;
       // Projecting corner piers continue vertically. Smaller stacked setbacks flank the clock.
       if(ends){
          const s=j>0?1:-1,x0=s*(L*.5-(l<6?1.725:1.351));
          f.trim(o,x0,Y,.434,l<6?3.458:2.693,step+.011,1.036,stone,48);
          f.trim(o,x0+s*.83,Y,.921,.338,step+.003,.327,edge,48);
          f.trim(o,x0-s*1.102,Y,.89,.184,step+.011,.28,bronze,5);
          if(strong||l===33||l===4)f.trim(o,x0,t-.21,.733,l<6?3.701:3.109,.496,.983,edge,48)
       }
       if(j===1||j===5){
         const s=j===5?1:-1,q=u+s*p*.2235;
         f.trim(o,q,Y,.114,l<6?1.754:1.33,step+.021,1.122,edge,48);
         f.trim(o,q,Y,.621,.822,step,.453,stone,48);
         if(l>=34||l===4||l===5||l===33||l===32){
           f.trim(o,q,t-.329,.452,2.231,.748,1.34,bronze,48);
           f.trim(o,q,t-.164,.51,2.308,.269,1.487,edge,48);
           f.trim(o,q,t-.761,.431,1.956,.156,1.113,edge,4)
         }
       }
       if(j>=2&&j<=4&&l>=3&&l<35){
          for(let s of [-1,1]){
             const X=u+s*p*.251;
             f.trim(o,X,Y,.093,.387,step+.021,.723,stone,48);
             if(l===3||l===4||l===32||l===34||l===19)f.trim(o,X,t-.321,.23,.741,.67,.926,sand,4)
          }
       }
       const u0=u-p*.5+fin*.5;
       f.trim(o,u0,Y,.012,fin,step+.013,ends?.839:.575,ends?edge:stone,48);
       if(j===6)f.trim(o,L*.5-.352,Y,.021,.732,step+.008,.778,edge,48);
       if((j===1||j===6||j===3||j===4)&&l>=2){
         f.trim(o,u0,Y,.249,fin*.666,step+.012,.458,sand,48);
         if(j===1||j===6)f.light(o,u0+.019,Y,.514,.085,step,.066,0xe0c698,0xf8b560)
       }
       if(strong){
          f.trim(o,u,t-.144,.137,p+.066,.312,l>=34?1.1:.81,edge,48);
          if(l!==17)f.trim(o,u,t-.327,.243,p+.044,.119,l>=34?.879:.627,bronze,5);
          if(l>=34||l===2)f.light(o,u,t-.146,.689,p+.049,.09,.112,pale,0xffca62)
       }
       if(l>=35&&(j===1||j===5||ends)){
          f.trim(o,u+(ends?(j===6?1:-1):0)*p*.236,Y,.011,ends?1.18:.83,step,.914,edge,4)
       }
     }
     if(l===1&&k!==1){
       const fascia=f.put(l,'lintel',0,y+.8,.092,p+1.44,1.6,.913,edge,48);
       f.trim(fascia,0,y+.791,.591,5.24,1.117,.143,white,341);
       f.light(fascia,0,y+.018,.296,p+.54,.038,.316,0xffffff,pale)
     }
     if(l===3){
       const lintel=f.put(l,'trim',0,t-.487,.023,L+.65,.972,.827,stone,48);
       f.trim(lintel,0,t-.079,.183,L+.837,.183,1.148,pale,4)
     }
   }
   stat.inside=true;
   try{RoyalRooms.room(b,l,W,D,frac);clockApartment(b,l,W,D)}finally{stat.inside=false}
 }
 clockCrown(b);
 stat.inside=true;try{clockHall(b);clockStairs(b)}finally{stat.inside=false}
 clockFountain(b);
 return b
}
function clockCrown(b){
 const l=b.levels-1,Y=b.step*b.levels;
 const gold=0xe3b97c,pale=0xffdfa5,dark=0x8b643c,white=0xffffff;
 const ring=(t,ht,w,d,c,top=false)=>{
   const o=blockAt(b,l,'core',0,t+ht*.5,0,w,ht,d,c,48);
   for(let k=0;k<4;k++){
     const f=streetSide(b,k,w,d);
     f.trim(o,0,t+ht*.22,.036,f.len+.354,ht*.19,.39,dark);
     f.trim(o,0,t+ht*.86,.028,f.len+.74,ht*.31,.883,pale);
     if(top)f.light(o,0,t+ht*.729,.416,f.len+.219,.15,.111,pale,0xffbc40)
   }
   return o
 };
 ring(Y,2.81,33.8,31,0xdbbb89,true);
 ring(Y+2.81,1.724,31.06,28.95,gold);
 const base=Y+4.534,top=196.36;
 for(let k=0;k<4;k++){
   const f=streetSide(b,k,23.2,21.93);
   const w=f.len,h=top-base,y=(base+top)*.5;
   const q=f.put(l,'wall',0,y,-.32,14.3,h,.707,0xd6b886,48);
   f.trim(q,0,y+.17,.084,13.588,13.588,.307,dark);
   f.trim(q,0,y+.17,.249,12.697,12.697,.208,pale);
   f.trim(q,0,y+.17,.478,12.025,12.025,.33,white,181);
   f.trim(q,0,base+1.718,.169,13.43,1.181,.109,dark);
   for(let i=-6;i<=6;i++)f.trim(q,i*.971,base+1.718,.285,.34,1.189,.256,gold);
   for(let s of [-1,1]){
     let offset=(w-14.3)*.25+7.15;
     const o=f.put(l,'wall',s*offset,y,-.43,w*.5-7.15,h,.834,gold,48);
     for(let m=-1;m<=1;m++){
       const u=s*(offset+m*.877);
       f.trim(o,u,y,.201,.523,h+.08,.591,m===0?dark:pale);
       if(m!==0)f.light(o,u,y,.532,.086,h-.27,.1,0xf6de97,0xffce5f)
     }
     f.trim(o,s*(w*.5-.58),top-.192,.107,1.283,2.26,1.209,pale);
     f.trim(o,s*(w*.5-.58),top+1.672,.117,.481,2.093,.53,gold);
     f.light(o,s*(w*.5-.58),top+2.574,.282,.244,.27,.227,white,0xf34f30)
   }
 }
 ring(196.36,1.47,23.9,22.9,0xd2ad76,true);
 ring(197.83,2.021,21.04,19.841,gold);
 ring(199.851,.938,19.496,18.469,pale);
 const o=ring(200.789,5.785,15.795,14.704,0xd9b480,true);
 for(let k=0;k<4;k++){
   let f=streetSide(b,k,15.795,14.704);
   for(let i=-3;i<=3;i++){
     f.trim(o,i*1.928,203.536,.117,1.371,3.314,.319,0x785332,5);
     f.trim(o,i*1.928,203.621,.238,1.078,3.04,.283,gold);
   }
 }
 ring(206.574,b.H-206.574,16.5,15.574,pale,true)
}
function palaceDistrict(){
 clockTower(...clockSite,43.2,39.6,208.15,.007);
 if(typeof clockSquare==='function')clockSquare();
}

// Low furniture repeats at the scale of a real office. Clear central route from both lobbies to the lift.
function clockApartment(b,l,W,D){
 const y=l*b.step+(l?0:.122),top=l===40,gold=0xf3c983,coal=0x2a3c41,leaf=0x397353;
 const stove=(x,z,w,d,h,c=0xd2c3a9)=>blockAt(b,l,'trim',x,y+h*.5,z,w,h,d,c,48);
 for(let s of [-1,1])for(let j of [-1,1]){
   const x=s*(W*.5-6.31),z=j*(D*.5-6.72);
   const a=blockAt(b,l,'trim',x,y+3.751,z,6.426,.11,.571,0x443a30,4);
   band(b,a,x,y+3.68,z,6.311,.055,.419,l%3===0?0xfff0bf:0xd8f0ff,7);
   if(l===0||top){
     const seat=stove(x,z,5.41,1.7,.43,top?0x304e5c:0x9f734e);
     band(b,seat,x,y+.563,z,5.54,.263,1.754,top?0x397683:0xc38d67,51);
     band(b,seat,x,y+.837,z+.757*j,5.54,.762,.221,top?0x2d6275:0x995f3b,51);
     for(let i of [-1,1])band(b,seat,x+i*2.555,y+.82,z,.45,.445,1.76,top?0x254154:0x8a5036,51);
     const fern=stove(x+s*3.83,z,1.039,1.039,.88,0x655543);
     band(b,fern,x+s*3.83,y+.893,z,1.087,.088,1.087,gold,4);
     band(b,fern,x+s*3.83,y+1.34,z,.17,1.13,.17,0x765035);
     for(let i=-1;i<=1;i++)band(b,fern,x+s*3.83+i*.286,y+1.97+.151*(i===0),z,.626,.992,.726,i===0?0x356448:leaf,0,0,.104*i,-.41*i);
     const rug=stove(x,z-j*1.863,6.496,6.226,.027,l?0xa37f57:0x315058);
     for(let i of [-1,1])band(b,rug,x+i*3.12,y+.035,z-j*1.863,.091,.017,6.201,gold,4);
     if(top){
        const table=stove(x,z-j*2.43,2.612,1.312,.51,0x324346);
        band(b,table,x,y+.558,z-j*2.43,2.78,.095,1.463,0xb58059,51)
     }
   }else{
     const c=l%3===1?0x39727c:l%3===2?0xa4653d:0x59646f;
     for(let n of [-1,1]){
       const v=z+n*2.405,desk=stove(x,v,6.27,1.27,.752,0xd9d7ce);
       band(b,desk,x,y+.754,v,6.46,.086,1.384,0xb68759,51);
       band(b,desk,x,y+1.093,v+n*.52,6.306,.627,.063,c);
       for(let q of [-1,0,1]){
          const u=x+q*1.944;
          band(b,desk,u,y+1.082,v+n*.214,.094,.594,.107,coal);
          band(b,desk,u,y+1.291,v+n*.227,.892,.532,.083,coal);
          band(b,desk,u,y+.535,v-n*.895,.626,.153,.543,coal);
          band(b,desk,u,y+.79,v-n*1.14,.622,.623,.121,0x44545d)
       }
     }
   }
 }
 if(!l||top){
    for(let s of [-1,1]){
      const a=blockAt(b,l,'trim',0,y+3.23,s*8.57,4.61,.714,.121,0x222c2e,4);
      band(b,a,0,y+3.234,s*8.671,4.493,.645,.09,0xffffff,top?342:205,s===1?0:PI);
      for(let i of [-1,1])band(b,a,i*1.619,y+3.81,s*8.57,.04,.699,.045,gold,4)
    }
 }
}

plantYard(42,515,642,744,850,({box,rect,path,circle,pavers,radar})=>{
 rect(515,642,744,850,radar?'#495a57':'#c0b3a2');
 if(!radar){
   pavers(517,649,744,850,'#a19585',3.67);
   for(let x of [526,612,642,690,715,739])box(x,750,.81,206,'#877d6d');
   for(let z of [664,697,721,764,788,842])box(627,z,224,.761,'#71675a');
   box(631,731,12.68,128,'#766b63');box(631,731,10.4,128,'#928885');
   for(let i=0;i<14;i++)box(631,675+8*i,.21,4,'#f2d89f');
   path('#817366',1.74,[719,692],[735,692],[735,780],[678,780],[678,841]);
   for(let s of [-1,1]){
     box(690+s*7,792,.568,52,'#84755e');
     box(660,665+s*8,141,.78,'#74634c')
   }
   for(let r of [8.5,12.09])circle(690,795,r,r,'#948169',0,1.1);
 }
 for(let i=0;i<5;i++)box(544+i*41,653,29,4,radar?'#4f7060':'#849d62');
 for(let s of [-1,1]){
   box(729,734+s*28.55,10,26.44,radar?'#49685c':'#84975c');
   box(690+s*21,798,17,6,radar?'#49685c':'#8d995f')
 }
});
plantYard(42,756,643,966,898,({box,rect,path,pavers,radar})=>{
 rect(758,647,969,861,radar?'#48575a':'#b3b2aa');
 if(!radar){
   pavers(771,657,966,857,'#83847b89',8.3);
   rect(783,685,943,837,'#95a18b');
   path('#657377',10,[934,636],[938,718],[937,817],[919,842],[850,842],[779,819],[774,650]);
   path('#ded4c4',7,[771,760],[947,758],[977,751]);
   rect(782,664,912,678,'#799466')
 }
});
function fountainsDraw(){
 const eye=camera.position;
 for(let entry of waterSteps){
   const {o,w,a,jet}=entry;if(o.dead||o.falling||abs(eye.x-o.x)>117||abs(eye.z-o.z)>117)continue;
   for(let i=0;i<jet;i++){
     const u=w*((i+.5)/jet-.5),h=o.y+o.h*.5+.071;
     const rise=entry.bronze?.13+.057*abs(sin(i*.596+sim*2.72)):.42+.204*abs(sin(i*.545+sim*3.8));
      const X=o.x+cos(a)*u+sin(a)*(entry.dist||0),Z=o.z-sin(a)*u+cos(a)*(entry.dist||0);
      if(entry.bronze){
         const d2=(eye.x-X)**2+(eye.z-Z)**2+(eye.y-h)**2;
         if(d2>4287)continue;
         const len=d2<181?7:d2<700?5:3,near=(i+2*jet)*1.114+sim*2.337;
         let x=X-.17*sin(a),y=h,z=Z-.17*cos(a);
         const metal=i%3?0x95b2ba:0x9e956d;
         for(let k=1;k<=len;k++){
           const t=k/len,R=-.17+.467*t;
           const px=X+sin(a)*R,pz=Z+cos(a)*R,py=h+3.993*rise*t*(1.-t)-.28*t*t;
           const A=px-x,B=py-y,C=pz-z,l=hypot(A,B,C),thick=.023+.017*t;
           drops.add(trs(m1,(px+x)*.5,(py+y)*.5,(pz+z)*.5,thick,thick*1.128,l+.022,a,-Math.asin(clamp(B/l,-1,1))),k===1||k===len?0xf1cc9b:metal,k===1||sin(2.6*k+near*2.41)>.59?7:4);
           x=px;y=py;z=pz;
           if(k===len&&d2<156&&sin(near)>0)drops.add(trs(m1,x+.041*cos(near*2.6),y+.054+.073*sin(near*1.64),z+.064*sin(near*3.71),.033,.041,.03,a,near,.72),0xadd1d1,7)
         }
         continue
      }
     const vv=[.25,.72,.58][i%3];
     drops.add(trs(m1,X,h+rise*.24,Z,.081,rise*.58,.093),0xc1e2da,6);
     let q=(sim*1.76+vv)%1,r=.69*q+.085;
     drops.add(trs(m1,X+sin(a)*r,h+.267+q*(1.14-1.967*q),Z+cos(a)*r,.083,.167,.089),0xb3e6e5,7)
   }
 }
}
function civicPool(px,pz,rot=0,W=13.7,D=4.92,n=3){
 let group=[];
 for(let i=0;i<n;i++){
   let w=W-i*1.594,d=D-i*1.09,h=i*.365+.342;
   const o=piece(null,'bench',px,h-.175,pz,w,.35,d,0xa17c52,48,0,rot);
   form(o,px,h-.063,pz,w+.078,.164,d+.089,0xc4ac81,48,rot);
   form(o,px,h+.031,pz,w-.185,.079,d-.17,0x599fa7,6,rot);
   for(let j of [-1,1]){
     for(let v=-3;v<=3;v++){
       let x=v*w/7,z=d*.499*j;
       form(o,px+cos(rot)*x+sin(rot)*z,h-.142,pz+cos(rot)*z-sin(rot)*x,.72*w/7,.304,.068,0x9ccfcd,6,rot);
       if(!i)form(o,px+cos(rot)*x+sin(rot)*(z+j*.089),.298,pz+cos(rot)*(z+j*.089)-sin(rot)*x,.139,.083,.098,0xfff4cd,7,rot)
     }
   }
   if(i===n-1)waterSteps.push({o,a:rot,w,jet:9});
   group.push(o)
 }
 return group
}
function clockSquare(){
 const [x,z]=clockSite;
 
 for(let j of [-1,1]){
   const v=z+j*22.83;
   for(let i=-1;i<=1;i++){
     const zz=v+i*6.166;
     const p=piece(null,'bench',x+31.2,.231,zz,3.16,.452,5.716,0x998570,48);
     form(p,x+31.2,.472,zz,3.31,.152,5.89,0xc6b295,48);
     form(p,x+31.2,.576,zz,3.093,.124,5.75,0x4a682d,52);
     for(let k=-1;k<=1;k++){
       form(p,x+30.421,.806,zz+k*1.59,.901,.547,1.461,k===0?0xde746c:0x87a047,52,.05,0,.132,1,1,.994,greens)
     }
     compactTree(x+31.3,zz,1.114+.07*i,1+i+(j===1?4:0))
   }
   for(let i of [-1,1])parkBench(x+29,v+5.62*i,-HPI);
   for(let i=0;i<2;i++){
      const px=x+13.641*j+i*4.603;
      compactTree(px,z+52.31,1.186,6+i);
      parkBench(px,z+50.213,PI)
   }
   const o=piece(null,'pole',x+j*6.21,3.02,z+26.07,.174,6.05,.179,0x413b39,4);
   for(let i of [-1,1]){
      form(o,o.x+i*.401,6.13,o.z,.92,.124,.19,0x414047,4);
      form(o,o.x+i*.821,5.816,o.z,.473,.61,.274,0xfbe5b8,7);
      form(o,o.x+i*.821,5.521,o.z,.54,.112,.29,0x302e2a,4)
   }
   lamps.push({o,x:o.x,y:5.91,z:o.z})
 }
 kioskSign(42,729,781,6.22,HPI,341);
 stripTrees(42,533,657,722,657,8.342,1.27,5);
 stripTrees(42,529,674,530,833,12.514,1.23,5);
 kioskSign(42,696,840,5.82,0,347);
 for(const [u,v,w,d,h,face,name] of [
   [558,719,33.2,40.6,103.33,1,'环球时代中心 B 座'],
   [558,817,35.3,34.7,109.25,0,'环球时代中心 C 座'],
   [602,702,27.8,30.7,92.86,2,'环球时代中心 · 西塔']
 ]){
   const b=pavilionAt(42,u,v,w,d,h,name,{floors:19,skin:67,frame:0xba997b,dark:0x5d4939,cap:0xdac4a5,sign:344,side:face,dense:2,rot:.011,trim:2,ratio:.96,banding:.23,retail:1});
   for(let k=0;k<4;k++){
      const q=streetSide(b,k,w*.96,d*.96);
      const a=q.put(b.levels-1,'trim',0,h+1.36,-.032,q.len,2.706,.588,0xa4815e,48);
      q.trim(a,0,h+1.51,.217,q.len-2.01,1.823,.261,0x403b36,5);
      q.trim(a,0,h+2.901,0,q.len+.625,.314,.867,0xccae8d,48);
      for(let i=-3;i<=3;i++)q.trim(a,i*q.len*.151,h+1.71,.257,.471,3.376,.578,0xe2d3b7,48)
   }
 }
 for(let [u,v,w,d,a] of [[600,816,25.8,33.6,0],[644,826,30,14,0],[588,760,42,13,1],[704,826,29.5,15,0],[706,684,33.2,14.6,2]]){
   pavilionAt(42,u,v,w,d,12.7,'皇庭里 · 商业街',{floors:3,rot:.01,retail:2,skin:67,frame:0xc6af98,side:a,sign:347,trim:2,dense:2,roof:false})
 }
 for(let i=0;i<6;i++){
   let [X,Z]=gp(42,651+14.4*i,839);
   const o=piece(null,'trim',X,2.812,Z,9.74,.364,3.02,0x485359,4);
   for(let j of [-1,1]){
      form(o,X+j*4.46,1.352,Z,.168,2.709,.167,0x887763,4);
      form(o,X+j*4.58,2.551,Z,.092,.073,2.906,0xffca8a,7)
   }
 }
 metroHeadquarters()
}
function metroHeadquarters(){
 // High glass slab, an offset lower wing, enclosed garden and the two western metro portals.
 const outline={frame:0xc0ced6,cap:0xe1ebeb,dark:0x356584,skin:187,ratio:.987,trim:1};
 const a=pavilionAt(42,863,715,84.96,32.9,104.6,'成都地铁大厦 A 座',{...outline,step:4.06,floors:26,side:1,sign:89,dense:2,rot:.024,chunk:4,pent:2.86});
 const b=pavilionAt(42,815,807,40.16,35.9,78.6,'成都地铁大厦 B 座',{...outline,floors:19,side:0,sign:345,dense:2,rot:.015,pent:2.1});
 for(const k of [0,2]){
    const f=streetSide(a,k);
    const banner=f.board(a.levels-1,4.21,98.68,.614,18.98,4.186,89,0x223c51);
    const x=4.21*k;
    for(let i=0;i<5;i++)f.trim(banner,-9.043+i*.57,98.426-i*.21,.692,.391,2.31-i*.21,.099,i<2?0x2d8ac1:0xffffff)
 }
 for(let f of [a,b]){
   for(let j of [-1,1])for(let i=0;i<f.levels;i++){
      const c=blockAt(f,i,'wall',j*(f.w/2-.21),f.step*(i+.5),-f.d*.5,1.461,f.step+.01,.612,0xe4eeee,4);
      band(f,c,j*(f.w/2-.21),f.step*(i+.5),-f.d*.5-.354,.292,f.step,.176,0x7ac9ea,7)
   }
 }
 pavilionAt(42,883,792,51,22.46,18.2,'成都地铁大厦 · 交流中心',{...outline,floors:4,dense:1,side:1,sign:345});
 pavilionAt(42,786,734,20,48.6,14.5,'地铁大厦 · 西厅',{...outline,floors:3,dense:1,side:2});
 parkMetro(...gp(42,941,714),0,95,'世纪城站','A');parkMetro(...gp(42,947,831),PI,95,'世纪城站','B');
 kioskSign(42,926,727,8.351,HPI,89);
 stripTrees(42,778,665,930,665,8.82,1.23,1);
 stripTrees(42,923,682,923,717,6.154,1.032,2);
 stripTrees(42,924,758,927,834,8.74,1.262,4);
 for(let u of [782,848,872,906])stripTrees(42,u,746,u+10,746,5,1.05,3);
 for(let j=0;j<4;j++)parkBench(...gp(42,799+j*28,750),0)
}

// Main entrance: a deep stone reveal with a bronze storefront behind it.
// Two side doorways and a broad accessible central lane lead to the double-height hall.
function clockPortico(b,f,p){
 const half=1.5*p,tan=0xdecbae,frame=0x4c4141,slate=0x252c30,cream=0xf7e2bb;
 for(const s of [-1,1]){
   for(let l=0;l<2;l++){
     const X=s*(half-1.508),y=(l+.5)*b.step,t=(l+1)*b.step;
     const panel=f.put(l,'core',X,y,.094,3.064,b.step+.013,1.528,tan,48);
     f.trim(panel,X,y,.792,2.824,4.159,.569,tan,48);
     f.trim(panel,X-s*1.491,y,.587,.194,4.16,1.413,0xe1cfb4,48);
     for(let k=0;k<4;k++){
        f.trim(panel,X+k*.836*s-1.287*s,y,1.073,.014,4.145,.022,0x9f8764);
        f.trim(panel,X,t-.052-k*1.061,.962,3.006,.033,.302,0x8e755a);
     }
     if(!l){
        f.trim(panel,X,.264,.826,3.275,.536,.963,0xb69a73,48);
        const side=s*7.791;
        f.trim(panel,side,2.239,1.178,.656,1.041,.342,frame);
        f.light(panel,side,2.226,1.369,.476,.91,.136,cream,0xffbd6a);
        f.trim(panel,side,2.813,1.314,.871,.121,.698,frame);
        f.trim(panel,side,1.714,1.314,.804,.103,.623,frame);
        for(let r of [-1,1])f.trim(panel,side+r*.107,2.224,1.449,.049,.932,.068,0x72532f)
     }
   }
   for(let j=0;j<2;j++){
      const x=s*(2.283+j*3.216);
      const o=f.put(0,'wall',x,1.692,-.34,j?2.436:1.197,3.31,.332,0x574b3e,5);
      f.trim(o,x,1.76,-.165,j?2.199:.947,2.977,.143,0x6b8087,6);
      f.trim(o,x,.334,-.09,j?2.208:1.061,.316,.171,0x403c36);
      for(let r of [-1,1]){
         f.trim(o,x+r*(j?1.09:.484),1.736,-.065,.117,3.122,.224,frame);
         f.trim(o,x+r*(j?.963:.331),1.328,.101,.052,.757,.081,0xcdab74,5)
      }
      f.trim(o,x,1.424,-.073,j?2.116:.952,.089,.195,0xd7c8a7);
      if(j===0)f.light(o,x,3.211,-.023,1.038,.063,.135,0xd1ba94,0xffbb54)
   }
 }
 const h=f.put(0,'lintel',0,3.527,.066,13.416,.777,1.129,frame,4);
 for(let j=0;j<7;j++){
   f.trim(h,(j-3)*1.897,3.511,.642,1.79,.493,.071,0x3c3734);
   f.light(h,(j-3)*1.897,3.114,.337,.232,.05,.218,cream,0xffcb85);
   for(let s of [-1,1])f.trim(h,(j-3)*1.897+.093*s,3.514,.753,.029,.417,.055,0xc8a572,4,0,0,s*.586)
 }
 const top=f.put(1,'lintel',0,4.521,.31,13.346,1.301,1.716,tan,48);
 f.trim(top,0,3.906,.232,13.663,.144,2.031,0x917a5d,48);
 f.trim(top,0,4.012,.418,13.572,.11,1.951,cream,48);
 f.trim(top,0,4.561,1.187,6.517,1.086,.081,0xffffff,341);
 f.light(top,0,3.814,1.069,12.876,.039,.106,0xfff2cb,0xffbd64);
 for(let s of [-1,1]){
    const w=6.625,x=s*3.313;
    const o=f.put(1,'wall',x,6.613,-.253,w,2.957,.287,0x658da2,6);
    f.trim(o,0,6.628,-.227,.731,3.316,.847,tan,48);
    f.trim(o,x,8.015,-.011,w+.057,.438,1.438,tan,48);
    for(let i=0;i<5;i++)f.trim(o,x+(i-2)*1.313,6.593,-.055,.046,2.83,.068,0xabc0bf);
    for(let i=0;i<17;i++)f.trim(o,x+(i-8)*.381,8.029,.744,.111,.464,.215,0xb79e7b,4)
 }
 const crest=f.put(1,'trim',0,5.853,.341,.721,1.3,.24,tan,48);
 f.trim(crest,0,5.873,.476,.492,1.007,.074,0xbba482,4);
 for(let i=-2;i<=2;i++)f.trim(crest,i*.076,5.766,.543,.043,.86-abs(i)*.153,.085,0x715638)
}
// Bronze waterfall and two stair-flights to the forecourt. Every tier is on its own collision slab.
function clockFountain(b){
 const f=streetSide(b,1,b.w*1.044,b.d*1.044),stone=0xb5926f,honey=0xd3b684,pale=0xffebbe;
 const t=f.put(0,'step',0,.062,1.289,13.931,.124,2.587,0xa6a49e,48);
 f.trim(t,0,.141,2.481,13.956,.048,.231,0x56575a);
 for(let side of [-1,1]){
   const tree=f.put(0,'bench',side*5.357,.566,.822,.839,.907,1.028,0x4c4942,48);
   f.trim(tree,side*5.357,.973,.813,.934,.069,1.14,stone);
   f.trim(tree,side*5.357,1.258,.817,.184,.886,.19,0x644a37);
   for(let i=0;i<5;i++)f.trim(tree,side*5.357+.138*cos(i*2.25),1.47+.209*i,.897+.12*sin(i*2.25),1.225-.167*i,.35,.934-.089*i,i%2?0x244c31:0x395834,52);
   const island=f.put(0,'bench',side*5.717,.37,6.702,1.693,.743,3.056,0xb69a75,48);
   f.trim(island,side*5.717,.736,6.702,1.81,.188,3.232,0xd5ba96,48);
   for(let i=0;i<11;i++){
     const x=side*5.717+.53*cos(2.4*i),z=6.702+1.139*sin(i*2.4);
     f.trim(island,x,.961,z,.586,.392+.17*cos(1.4*i),.614,i%3?0x577344:0x365133,52);
     f.trim(island,x-.037,1.17+.074*cos(1.4*i),z+.072,.21,.208,.268,i%2?0xd5474c:0xc54852,52)
   }
   const a=f.put(0,'bench',side*5.671,.704,8.36,1.246,1.431,1.127,stone,48);
   f.trim(a,side*5.671,1.411,8.36,1.456,.193,1.317,honey,48);
   f.trim(a,side*5.671,1.737,8.36,.61,.697,.658,0x453730);
   f.light(a,side*5.671,1.874,8.36,.526,.716,.542,pale,0xffb349);
   f.trim(a,side*5.671,2.23,8.36,.775,.11,.78,0x544032);
   for(let s of [-1,1])for(let v of [-1,1])f.trim(a,side*5.671+s*.263,1.865,8.36+v*.27,.054,.668,.06,0x46352b)
   for(let i=0;i<4;i++){
      const q=f.put(0,'step',side*7.911,.13+.066*i,8.89-i*.508,2.287,.26+.132*i,.521,0xcbb497,48);
      f.trim(q,side*7.911,.215+.132*i,9.135-i*.508,2.26,.046,.083,0x846548,4)
   }
   for(let i=0;i<3;i++)f.put(0,'step',side*7.911,.2835-.0735*i,6.862-i*.536,2.287,.567-.147*i,.546,0xb39576,48)
 }
 for(let i=0;i<4;i++){
    const W=10.243-i*.748,D=3.971-i*.937,q=8.676-i*.365,Y=.284+i*.278;
    const a=f.put(0,'bench',0,Y-.143,q,W,.287,D,i===3?0xb67b49:stone,48);
    f.trim(a,0,Y-.016,q,W+.08,.08,D+.064,honey,48);
    f.trim(a,0,Y+.037,q,W-.041,.073,D-.044,i===3?0xe19c4e:0xbe9160,48.375);
    const d=q+D*.5,tint=i===3?0xddab69:0xd9be91;
    f.trim(a,0,Y-.066,d+.046,W-.266,.254,.075,tint,48.375);
    const n=10-i;
    for(let j=0;j<n;j++){
       const x=(W-.59)*((j+.5)/n-.5);
       f.trim(a,x,Y-.188,d+.107,.154,.084,.122,0x725944,4);
       f.light(a,x,Y-.181,d+.171,.091,.041,.039,0xffe6bb,0xffc462)
    }
    waterSteps.push({o:a,a:HPI+b.rot,w:W-.584,jet:i===3?0:10-i,bronze:true,dist:D*.5})
 }
}

// The public stairs around the lobby have two quarter turns, separate from the continuous core stair.
function clockStairs(b){
 const chrome=0x48454a,marble=0xead9bd,brass=0xab7c47,railing=0x353344,cream=0xffe5b9;
 const base=.122,dY=(b.step-base)/20;
 function balustrade(o,A,B,n){
    const lerp=(t,h=0)=>[mix(A[0],B[0],t),mix(A[1],B[1],t)+h,mix(A[2],B[2],t)];
    longBeam(b,o,...lerp(0,.861),...lerp(1,.861),.071,chrome);
    longBeam(b,o,...lerp(0,.924),...lerp(1,.924),.084,brass);
    longBeam(b,o,...lerp(0,.177),...lerp(1,.177),.063,railing);
    for(let i=0;i<=n;i++){
      const j=i/n;
      longBeam(b,o,...lerp(j),...lerp(j,.88),.057,railing);
      if(i<n){
        const u=i/n,v=(i+1)/n;
        const middle=(u+v)*.5;
        longBeam(b,o,...lerp(u,.518),...lerp(middle,.239),.047,chrome);
        longBeam(b,o,...lerp(middle,.239),...lerp(v,.518),.047,chrome);
        longBeam(b,o,...lerp(u,.518),...lerp(middle,.803),.047,railing);
        longBeam(b,o,...lerp(middle,.803),...lerp(v,.518),.047,railing)
      }
    }
 }
 const step=(x,z,w,d,j)=>{
   const y=base+dY*j;
   const a=blockAt(b,0,'step',x,y-.149,z,w,.298,d,marble,48);
   band(b,a,x,y-.261,z,w+.019,.087,d+.014,0xcebfac,48);return a
 };
 const F=7.03,H=9.296,L=10.747,I=12.941,J=16.373,R=18.577,K=4.615;
 const j1=base+dY*7,j2=base+dY*15;
 for(let i=0;i<7;i++){
   const z=F-(6.5-i)*.438,x=(L+I)*.5;
   const o=step(x,z,I-L,.443,1+i),y=base+(i+1)*dY;
   band(b,o,x,y-.043,z-.22,I-L-.05,.071,.046,i%2?cream:brass,i%2?7:4);
   for(let s of [L+.034,I-.034])balustrade(o,[s,y-dY,z-.219],[s,y,z+.219],1)
 }
 for(let i=0;i<8;i++){
   const x=I+(i+.5)*(J-I)/8,z=(F+H)*.5,d=(J-I)/16;
   const o=step(x,z,d*2+.008,H-F,8+i),y=base+(i+8)*dY;
   band(b,o,x-d,y-.036,z,.048,.057,H-F-.102,brass,4);
   for(let q of [F+.036,H-.036])balustrade(o,[x-d,y-dY,q],[x+d,y,q],1)
 }
 for(let i=0;i<5;i++){
   const x=(J+R)*.5,z=F-(i+.5)*(F-K)/5,d=(F-K)/10;
   const o=step(x,z,R-J,d*2+.011,16+i),y=base+(i+16)*dY;
   band(b,o,x,y-.036,z+d,R-J-.095,.06,.046,brass,4);
   for(let s of [J+.032,R-.032])balustrade(o,[s,y-dY,z+d],[s,y,z-d],1)
 }
 for(const [x,t,y,j] of [[L,I,j1,7],[J,R,j2,15]]){
   const o=step((x+t)*.5,(F+H)*.5,t-x,H-F,j);
   const u=j===7?x:t;
   balustrade(o,[u,y,F],[u,y,H],4);balustrade(o,[x,y,H],[t,y,H],4);
   const p=blockAt(b,0,'trim',u+(j===7?.145:-.145),y*.5,H-.166,.311,y-.153,.311,0xd2bb9e,48);
   band(b,p,u+(j===7?.145:-.145),.309,H-.166,.556,.48,.511,0xa17e54,4)
 }
 const rail=(x,z,X,Z)=>{
    const l=hypot(X-x,Z-z),h=b.step,N=max(1,ceil(l/4.83));
    for(let k=0;k<N;k++){
       const at=t=>[mix(x,X,t),h,mix(z,Z,t)];
       const p=at(k/N),q=at((k+1)/N),u=at((k+.5)/N);
       const o=blockAt(b,1,'trim',u[0],h+.033,u[2],abs(q[0]-p[0])+.075,.154,abs(q[2]-p[2])+.075,0x543c35,4);
       band(b,o,u[0],h-.126,u[2],abs(q[0]-p[0])+.102,.276,abs(q[2]-p[2])+.109,0xe7d8c4,48);
       balustrade(o,p,q,max(1,ceil(l/N/.683)))
    }
 };
 rail(10.052,-9.61,10.052,9.605);rail(10.052,-9.61,18.591,-9.61);
 rail(18.591,-9.61,18.591,1.72);rail(18.591,1.72,16.372,1.72);
 rail(16.372,1.72,16.372,4.626);rail(18.591,4.641,18.591,9.611);
 rail(10.052,9.62,18.591,9.62);
 // Material marker on the first riser and the destination.
 for(let i=0;i<2;i++){
   const px=i?17.45:11.79,z=i?4.342:3.817,Y=i?b.step:base;
   const o=blockAt(b,i,'trim',px,Y+.037,z,1.83,.045,.276,0x614338,4);
   for(let s of [-1,1])band(b,o,px+s*.066,Y+.071,z,.19,.033,.047,cream,7,s*.692*(i?1:-1))
 }
}
// Champagne stone, book-matched wall panels, brass rails and the grid in the polished marble.
function clockHall(b){
 const ivory=0xf1e5d1,bright=0xffedc5,marble=0xd4c3a8,wine=0x674f41,gold=0xc39b67,lead=0x41454b;
 const S=[-1,1],base=.122;
 function downlight(x,y,z,w,d,h=.047){
    const o=blockAt(b,1,'trim',x,y,z,w,h,d,ivory,48.25);
    band(b,o,x,y-h*.6,z,w*.862,h*.511,d*.861,bright,7);return o
 }
 const warm=(o,x,y,z,w,h,d,t=0xffdfa3)=>band(b,o,x,y,z,w,h,d,t,7);
 function coffer(z,size){
    const x=14.311,y=7.985;
    const o=blockAt(b,1,'trim',x,y-.16,z,.321,.361,.321,gold,4);
    for(let i=0;i<5;i++){
       const seg=(i*1.032+.615)*size,Y=y-.244+i*.043,ink=i%2?ivory:0xc9baa8;
       for(let j=0;j<4;j++){
          const t=j*HPI+PI*.25;
          band(b,o,x+sin(t)*seg*.5,Y,z+cos(t)*seg*.5,seg+.09,.227,.133,ink,48.25,t)
       }
    }
    for(let k=0;k<4;k++){
       const Y=7.517-k*.292,w=size*(2.047-k*.392);
       band(b,o,x,Y,z,w,.171,w,gold,4,PI*.25);
       band(b,o,x,Y-.125,z,w*.831,.181,w*.823,k===3?0xfff8df:0xffdea1,7,PI*.25);
       for(let i=0;i<8;i++){
          const a=.785398*i,w0=w*(i%2?.671:.519);
          warm(o,x+w0*sin(a),Y-.11,z+w0*cos(a),.083,.328,.084,k%2?0xfff1d1:0xffedb4)
       }
    }
    for(let s of S)for(let t of S)downlight(x+2.988*s,7.876,z+2.414*t,.235,.232)
 }
 coffer(.17,1);coffer(-6.289,.8);coffer(6.68,.82);
 for(let side of S){
    // The return behind the arcade is open in the centre to give access to the office lift.
    const x=9.413;
    for(let l=0;l<2;l++){
       const t=b.step*(l+1),yb=l*b.step;
       for(let j=0;j<3;j++){
          const z=side*(2.966+j*1.988),o=blockAt(b,l,'wall',x,yb+b.step*.5,z,.388,b.step,1.982,ivory,48.25);
          band(b,o,x+.259,yb+b.step*.5,z,.119,b.step,1.448,0xe2d4ba,48.25);
          for(let s of S){
             band(b,o,x+.376,yb+b.step*.5,z+s*.771,.124,b.step,.126,marble,48.25);
             band(b,o,x+.351,yb+b.step*.5,z+s*.658,.073,b.step,.056,gold,4)
          }
          if(!l)band(b,o,x+.363,.297,z,.236,.419,2,0xc6b899,48.25);
          band(b,o,x+.419,t-.136,z,.315,.274,2.006,ivory,48.25);
          if(l)warm(o,x+.569,t-.216,z,.046,.062,1.76)
       }
    }
    const y=4.18;
    const col=blockAt(b,1,'trim',x+.036,y,side*8.336,.861,8.102,1.086,marble,48.25);
    band(b,col,x+.051,7.609,side*8.336,1.301,.55,1.414,ivory,48.25);
    const fascia=blockAt(b,0,'trim',8.921,3.276,side*3.208,.214,.601,1.91,lead,5);
    band(b,fascia,9.046,3.286,side*3.208,1.854,.484,.088,0xffffff,205,HPI);
    for(let j=0;j<3;j++){
        const z=-(2.235+j*1.164);
        if(side<0)continue;
        // Narrow brushed-steel fins and a handrail leave the wider central walk clear.
        const p=blockAt(b,0,'trim',10.712,.674,z,1.472,1.086,.185,0x7f8585,4);
        band(b,p,10.737,1.215,z,1.43,.084,.222,0x273c40,5);
        warm(p,11.376,1.287,z,.167,.042,.226,0x79ffbb);
        band(b,p,10.87,.52,z,1.03,.747,.215,0x4e4e4f,5)
    }
    const x0=21.98;
    for(let i=0;i<3;i++){
       const rail=blockAt(b,1,'trim',x0,4.312,side*(1.426+2.69*i),.126,.31,2.683,0xe3d6ba,48.25);
       band(b,rail,x0-.019,5.095,side*(1.426+2.69*i),.113,.113,2.704,0x504436,5);
       for(let n=0;n<8;n++)band(b,rail,x0-.019,4.674,side*(.218+2.69*i+.332*n),.041,.853,.044,0x4e443b,5)
    }
    for(let j=0;j<6;j++){
       const z=side*(1.388+j*2.978);
       const o=blockAt(b,0,'trim',14.256,.139,z,8.665,.019,.102,0xdcc9ae,48.25);
       band(b,o,14.256,.148,z+.083,8.655,.018,.029,0x755c46,4);
       band(b,o,14.256,.149,z-.082,8.66,.019,.029,0x725539,4)
    }
    const w=blockAt(b,0,'trim',14.325+side*4.147,.146,0,.123,.024,19.64,0xdcc9ae,48.25);
    band(b,w,14.325+side*4.001,.152,0,.052,.022,19.64,0xdfc196,4)
 }
 for(let i=0;i<2;i++){
    const x=13.02+i*3.291;
    const o=blockAt(b,0,'trim',x,2.243,-9.871,3.31,4.21,.369,0xd3c6aa,48.25);
    for(let k=-2;k<=2;k++)band(b,o,x+k*.638,2.242,-9.657,.091,4.214,.154,ivory,48.25);
    band(b,o,x,2.237,-9.56,3.176,1.627,.107,0xcfb886,48.25);
    for(let k=-1;k<=1;k++)band(b,o,x+k*.836,2.235,-9.485,.461,1.166,.047,k===0?gold:ivory,4,0,0,PI*.215)
 }
 const desk=blockAt(b,0,'bench',14.355,.695,-8.146,5.446,1.149,.792,ivory,48.25);
 band(b,desk,14.35,1.273,-8.146,5.721,.1,.931,0x987b61,5);
 band(b,desk,14.35,.193,-7.727,5.323,.125,.055,0xffd48b,7);
 band(b,desk,14.35,.814,-7.703,2.051,.39,.037,0xffffff,341);
 for(let s of S){
   band(b,desk,14.36+s*1.187,1.48,-8.089,.682,.387,.039,lead,5);
   const x=14.36+s*3.432;
   const p=blockAt(b,0,'trim',x,.67,-8.211,.801,1.094,.822,ivory,48.25,PI*.25);
   band(b,p,x,1.274,-8.21,.911,.184,.94,ivory,48.25,PI*.25);
   for(let j=0;j<7;j++)band(b,p,x+.234*cos(j),1.766,-8.21+.274*sin(j),.191,1.163,.185,j%2?0x527541:0x425439,52,j*.88,.51,.59)
 }
 const hi=blockAt(b,0,'lintel',9.364,3.592,0,.401,.676,4.051,marble,48.25);
 band(b,hi,9.616,3.573,0,2.835,.528,.087,0xffffff,205,HPI);
 warm(hi,9.619,3.243,0,.137,.038,3.863)
}

