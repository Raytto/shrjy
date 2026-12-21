// Metre-scale Art Deco tower. Every loggia and office is supported by the floor it belongs to.
function clockTower(x,z,w=43.2,d=39.6,H=208.15,rot=0){
 const levels=41,b=site('皇庭国际中心',x,z,w,d,H,levels,rot,'royal');
 const s=H/208.15,step=b.step=4.15*s;
 const stone=0xc8b393,edge=0xe1caa8,bronze=0x815c41,sand=0xedd7b9,pale=0xffe6c3,white=0xffffff,slate=0x243540;
 const signs=[-1,1];
 b.frame=edge;b.tex=669;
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
       // Keep the 41-storey office and each destructible wall panel. The
       // seven structural bays read as 2 + 6 + 2 recesses: one narrow
       // return at each corner, paired flanks and six central lights.
       const open=l>0&&(top||central&&(k!==1||l>=6)||(j===1||j===5)&&l%5===0&&k%2===0);
       const nearBase=l<6,banded=l===4||l===5||l===32||l===33;
       const s=j>3?1:-1,middle=j>=2&&j<=4;
       let o;
       if(open){
         o=f.put(l,'wall',u,y+.532,-.215,p+.015,1.064,.442,stone,48);
         f.trim(o,u,y+1.064,-.171,p+.014,.1,.619,0xffe6b8);
         const r=f.put(l,'lintel',u,t-.294,-.17,p+.015,.588,.384,stone,48);
         f.trim(r,u,t-.586,.052,p+.048,.101,.573,bronze,5);
         if(top)f.light(r,u,t-.62,-.09,p-.289,.065,.114,pale,0xffb03b)
       }else{
         o=f.put(l,'wall',u,Y,-.314,p+.012,step+.003,.418,l<3?0xc1c6c2:0xc1caca,669,.5,1/3);
         // Recessed glazing, a shadow under the head, and a sloped sill
         // above a separate bronze chevron spandrel on each floor.
         f.trim(o,u,t-.277,-.023,p+.014,.554,.471,l<3?edge:stone,48);
         f.trim(o,u,t-.622,.002,p+.014,.154,.358,0x4d4035,5);
         f.trim(o,u,y+.851,.116,p+.036,.154,.597,edge,48);
         if(l<2){
           f.trim(o,u,y+.369,.082,p+.01,.729,.489,l?edge:bronze,48);
           f.trim(o,u,y+.708,.141,p+.06,.123,.682,stone)
         }
       }
       if(middle){
          const slim=(X,main)=>{
            const wide=p*(main?.191:.171);
            f.trim(o,X,Y,.289,wide,step+.009,1.079,stone,48);
            f.trim(o,X,Y,.824,wide*.66,step+.007,.242,edge,48);
            if(banded||l===2||l===34||l===37){
              f.trim(o,X,t-.625,.636,wide*1.27,1.054,1.17,sand,48);
              f.trim(o,X,t-.184,.751,wide*1.59,.33,1.207,bronze,5);
              f.trim(o,X,t-.11,.781,wide*1.64,.164,1.325,edge,48)
            }
          };
          slim(u,central);
          if(!central)slim(s*.5*p,false);
          if(l>=2&&l<=4&&k===1){
             for(let e of [-1,1]){
                const X=u+e*p*.25;
                // The two dark brass V-shaped inlays between the six
                // narrow windows above the lobby are visible from below.
                for(let r=0;r<2;r++)for(let part of [-1,1]){
                   const [a,c]=f.pt(X,.279),[d,h]=f.pt(X+part*p*.168,.279);
                   longBeam(b,o,a,y+.133+r*.27,c,d,y+.487+r*.27,h,.094,0x6f513b,5)
                }
             }
          }
       }else{
          const broad=ends?p*(nearBase?.669:.626):p*(nearBase?.664:.609);
          const v=s*(ends?L*.5-broad*.5:1.485*p+broad*.5),d=ends?1.57:1.66;
          f.trim(o,v,Y,.497,broad,step+.009,d,stone,48);
          f.trim(o,v,Y,1.301,broad-.362,step+.006,.156,edge,48);
          const groove=v+s*(ends?-1:1)*(broad*.5-.134);
          f.trim(o,groove,Y,1.267,.184,step+.006,.317,bronze,5);
          // Thin straight joints are cut into the wide ashlar piers only.
          f.trim(o,v,y+.059,1.413,broad-.29,.065,.059,0x937e67,48);
          if(!ends){
             const X=s*2.5*p;
             f.trim(o,X,Y,.419,p*.162,step+.01,1.238,stone,48);
             f.trim(o,X,Y,1.014,p*.091,step+.014,.217,sand,48);
             if(l>=2)f.light(o,X,Y,1.142,.079,step,.052,0xd7c09d,0xf6bc71)
          }
          if(banded||l===2||l===34||l===37){
             f.trim(o,v,t-.82,.854,broad+.32,1.163,1.52,sand,48);
             f.trim(o,v,t-.305,1.243,broad+.609,.255,1.239,bronze,5);
             f.trim(o,v,t-.182,1.27,broad+.73,.274,1.48,edge,48);
             f.trim(o,v,t-1.046,1.718,broad*.46,1.015,.325,stone,48);
             if(!ends)f.trim(o,v,t-1.037,1.907,broad*.38,.812,.141,edge,48)
          }
       }
       if(strong){
          f.trim(o,u,t-.197,.32,p+.054,.416,l>=34?1.612:1.061,edge,48);
          f.trim(o,u,t-.398,.398,p+.052,.149,l>=34?1.49:1.061,bronze,5);
          if(l>=34||l===2)f.light(o,u,t-.17,l>=34?1.161:.901,p+.029,.095,.126,pale,0xffca62)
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
   // Half-round hood around the working dial. Each voussoir is fixed
   // to the clock panel so the masonry comes away with the face.
   const arch=(j,r)=>{
      const a=j*PI/16,[x,z]=f.pt(r*cos(a),.932);
      return [x,y+.17+r*sin(a),z]
   };
   for(let i=0;i<16;i++){
      longBeam(b,q,...arch(i,7.306),...arch(i+1,7.306),1.071,i%2?0xdac098:0xe6cfa9,48);
      longBeam(b,q,...arch(i,7.991),...arch(i+1,7.991),.313,dark,5);
      longBeam(b,q,...arch(i,6.633),...arch(i+1,6.633),.248,pale,48)
   }
   f.trim(q,0,y+7.468,1.429,1.32,1.754,.528,dark,5);
   f.trim(q,0,y+7.465,1.701,1.016,1.471,.319,pale,48);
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
