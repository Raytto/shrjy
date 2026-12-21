// Third to Fourth Street. The three courtyards share the survey grid,
// but not a tower silhouette, sign, window rhythm or entrance treatment.
Object.assign(civicSigns,{
 657:['易上 · OCG 国际中心','TIANFU 4TH STREET   /   158','#153a56','#fffff2'],
 658:['O C G','','#183752','#ffffff'],
 659:['花样年 · 香年广场','','#25496b','#ffffff'],
 660:['T2','','#17304a','#fafbf8'],
 661:['T3','','#17304a','#fafbf8'],
 662:['中国石油','C P E C C','#f7f4eb','#c72326'],
 663:['天合凯旋广场','','#7a4439','#f9cf95']
});
const JitaiLandmarks=(()=>{
 const chalk=0xe5e4df,mist=0xb6ccd4,ink=0x233544,pewter=0x7b94a0,steel=0x355370;
 const T=(x,z,...p)=>pavilionAt(35,x,z,...p);
 function petro(){
   // Long east wall, smaller radius on the north corners and a softened
   // southern end. The east and west screens cover a dark two-storey plinth.
   const W=36.68,D=52.3,H=126.84,F=32;
   const outline=roundedOutline(-W/2,W/2,-D/2,D/2,6.21,3);
   const tight=roundedOutline(-W/2,W/2,-D/2,D/2,1.33,3);
   for(let i=4;i<12;i++)outline[i]=tight[i];
   const b=cornerOffice(35,820,891,W,D,H,F,'中石油 · CPECC 大厦',{
     outline,skin:670,frame:chalk,top:mist,lip:.08,side:2,sign:662,floorsPer:4,glass:0xc7e3f6
   });
   for(const [i,A] of outline.entries()){
      const f=TianfuSky.ribbonSide(b,A,outline[(i+1)%outline.length]);
      const L=f.len,flat=i%4===3,n=max(1,round(L/2.31));
      for(let k=0;k<n;k++){
         const u=((k+.5)/n-.5)*L,side=i===7||i===15;
         const thick=flat&&(!k||k===n-1),w=thick?1.81:min(1.13,L*.865);
         for(let l=0;l<b.levels;l++){
            const h=b.step,Y=(l+.5)*h;
            if(!l&&side&&abs(u)<4.08)continue;
            const p=f.put(l,'trim',u,Y,.29,w,h,.805,chalk,48);
            if(l===0){
               f.trim(p,u,5.43,.421,w+.079,10.86,.98,ink,48);
               f.trim(p,u,5.43,.91,w*.58,10.86,.144,0x60737a,4)
            }
            if(thick)f.trim(p,u,Y,.681,.22,h,.154,mist,4)
         }
      }
      if(flat){
         f.put(5,'wall',0,H*.607,.118,L,2.15,.176,0x121f28,4);
         const lip=f.put(b.levels-1,'wall',0,H+.69,0,L+.04,1.43,1.6,chalk,48);
         f.light(lip,0,H+1.38,.81,L,.11,.104,mist,0xffdfaa)
      }
      if(i===3||i===11)f.board(b.levels-1,L*.19,H-3.41,.894,15.7,5.29,662,chalk)
   }
   const l=b.levels-1;
   const m=blockAt(b,l,'core',4.46,H+2.19,-1.71,15.63,4.38,30.32,0x718387,49);
   band(b,m,4.46,H+4.48,-1.71,16,.22,30.64,chalk,48);
   for(let j=0;j<5;j++)band(b,m,5.88,H+4.62,-12.72+j*5.46,5.84,.27,4.36,0x405866,58);
   const north=T(789,813,73.46,22.91,44.85,'中石油 · 2 号楼',{
      floors:11,skin:670,pitch:1.81,side:2,frame:chalk,dark:ink,cap:chalk,sign:662,chunk:4
   });
   for(const i of [0,2]){
      const f=streetSide(north,i);
      for(let j=-10;j<=10;j++)for(let l=0;l<north.levels;l++){
         if(!l&&abs(j)<2)continue;
         f.put(l,'trim',j*3.45,(l+.5)*north.step,.256,1.49,north.step,.771,chalk,48)
      }
   }
   arcadeWing(35,797,826,797,859,13.681,13.42,'中石油 · 中庭连廊',pewter,8,12);
   const f=streetSide(north,2),p=canopy(f,0,0,6.941,20.3,7.25,chalk,ink,true);
   for(let j=-4;j<=4;j++)f.trim(p,j*2.19,7.16,3.66,.138,.21,7.22,pewter);
   kioskSign(35,864,833,7.521,HPI,662);
   for(const dir of [-1,1])for(let j=-2;j<=2;j++){
      const x=-748+dir*10.6,z=-489+6.83*j;
      compactTree(x,z,1.12+.043*j,dir+11+j)
   }
 }
 function vents(b,f,l,side){
   // Tilted glass over a dark return. Asymmetry breaks the repeated
   // curtain wall pattern without advancing the global random sequence.
   const H=b.step,N=l===b.levels-1?2:3;
   for(let i=0;i<N;i++){
      const key=i*37+l*19+side*31+round(b.x),L=f.len;
      const u=.37*L*sin(key*1.387),y=H*(l+.24+i*.248);
      if(!l&&y<9)continue;
      const w=2.31+1.29*abs(cos(key*1.77)),q=f.put(l,'trim',u,y,.113,w,1.27,.221,0x182d3b);
      const [x,z]=f.pt(u,.551);
      band(b,q,x,y+.222,z,w,.96,.113,0x94c3d6,6,f.a,-.42);
      f.trim(q,u,y-.214,.769,w,.128,.117,mist)
   }
 }
 function xiang(x,z,w,d,H,number,floors,front){
   const b=T(x,z,w,d,H,'花样年香年广场 T'+number,{
     floors,chunk:5,skin:670,frame:steel,cap:pewter,dark:ink,glass:0xb3d9fe,
     side:front,sign:659,pitch:1.79,trim:0,portico:true
   });
   const last=b.levels-1;
   for(let k=0;k<4;k++){
      const f=streetSide(b,k),L=f.len,crown=(k+front)%2===0;
      const u=L*(k===front?.042:-.042),h=crown?6.88:3.18;
      // A second blue blade rises beyond the roof and extends past a
      // corner. The slot remains visible all the way down to the arcade.
      for(let l=0;l<b.levels;l++){
         const y=(l+.5)*b.step;
         if(crown){
            const p=f.put(l,'wall',u-L*.46,y,.514,L*.082,b.step,1.09,0xffffff,670,1,b.step/16);
            f.trim(p,u-L*.505,y,.433,.29,b.step,1.55,0x24384b);
            f.trim(p,u-L*.413,y,.221,.67,b.step,.83,0x122636);
            f.trim(p,u+L*.466,y,.376,.285,b.step,.84,pewter)
         }
         vents(b,f,l,k)
      }
      const blade=f.put(last,'wall',u,H+h/2,crown?.448:0,L-.16,h,.646,0xedf3fc,670,L/14,h/16);
      f.trim(blade,u,H+h,.417,L+.16,.221,.911,mist);
      for(let s of [-1,1])f.trim(blade,u+s*L*.494,H+h/2,.637,.289,h,.778,steel);
      if(crown)f.board(last,L*.177,H+3.93,.968,min(25.63,L*.56),4.12,659,steel)
   }
   const f=streetSide(b,front);
   const c=f.put(0,'lintel',0,10.75,.667,18.12,1.25,1.868,ink);
   f.board(0,0,8.38,8.29,4.88,2.09,number===2?660:661,ink);
   for(const s of [-1,1]){
      const p=f.put(0,'core',s*8.46,5.39,.786,1.57,10.78,1.874,ink);
      f.light(p,s*7.695,4.95,1.787,.145,9.85,.122,0xe6edea,0xffbf73);
      const pillar=f.put(0,'core',s*6.87,3.63,6.48,1.684,7.26,1.92,0x908379,48);
      for(let t of [-1,1]){
         const [X,Z]=f.pt(s*6.87+t*.781,6.48);
         band(b,pillar,X,3.66,Z,1.15,7.25,1.44,0xb9ab9e,48,f.a+.785)
      }
   }
   const awning=canopy(f,0,0,7.31,19.64,8.543,ink,pewter);
   for(let j=-6;j<=6;j++)f.trim(awning,j*1.54,7.59,4.26,.123,.22,8.548,mist);
   f.trim(c,0,10.74,1.641,17.42,.72,.143,0x444847)
 }
 function square(){
    xiang(614,819,83.54,31.92,135.2,3,36,2);
    xiang(599,900,51.98,41.19,155.88,2,40,0);
    const b=T(672,892,28.53,55.07,45.81,'香年广场 · 商街',{floors:12,chunk:4,retail:2,roof:false,
       side:1,frame:chalk,cap:mist,skin:670,glass:0xebddcd,sign:659});
    for(let k=0;k<4;k++){
       const f=streetSide(b,k),L=f.len,n=round(L/5.14);
       for(let l=0;l<b.levels;l++){
          for(let j=0;j<=n;j++){
             const x=(j/n-.5)*(L-.29);
             if(!l&&abs(x)<4.4&&k%2)continue;
             f.put(l,'trim',x,(l+.5)*b.step,.53,.69,b.step,.82,chalk,48)
          }
          for(let i=1;i<=4;i++)f.put(l,'trim',0,(l+i/4)*b.step,.423,L,.381,.777,chalk,48)
       }
       const q=f.put(b.levels-1,'trim',0,b.H+2.77,.25,L,.578,.716,chalk,48);
       for(let i of [-1,0,1])f.trim(q,i*L*.493,b.H+1.4,.25,.62,2.8,.735,chalk,48)
    }
    kioskSign(35,651,933,9.84,0,659)
 }
 function office(x,z,w,d,H,isB,floors){
    const b=pavilion(x,z,w,d,H,'易上·OCG国际中心 '+(isB?'B':'A')+' 座',{
       floors,chunk:5,frame:steel,cap:ink,dark:ink,glass:isB?0xc7d3f3:0xd0ddfa,
       side:3,skin:670,pitch:1.72,sign:657,roof:false,portico:true,rot:-.012
    });
    const n=b.levels;
    for(let k=0;k<4;k++){
       const f=streetSide(b,k),L=f.len,y0=H*.321;
       for(let l=0;l<n;l++){
          const y=(l+.5)*b.step;
          for(const a of [-1,1]){
             const u=a*(L*.5-1.77);
             const q=f.put(l,'wall',u,y,.312,2.78,b.step,.971,0xbad9f1,670,.25,b.step/17);
             f.trim(q,u-a*1.38,y,.687,.398,b.step,.41,0x182239);
             f.trim(q,a*(L*.5-.091),y,.462,.237,b.step,.372,ink)
          }
          vents(b,f,l,k)
       }
       if(k%2&&isB){
          for(const y of [y0,y0*2])for(const s of [-1,1]){
             const u=s*L*.224;
             const q=f.put(floor(y/b.step),'wall',u,y,.229,L*.357,1.72,.381,0x0a1623,4);
             f.trim(q,u,y-.895,.465,L*.361,.18,.54,steel);
             f.trim(q,u,y+.864,.421,L*.361,.213,.49,pewter)
          }
       }
       const cap=f.put(n-1,'wall',0,H+.729,-.189,L,1.54,.73,steel);
       f.trim(cap,0,H+1.45,.183,L,.217,.356,ink);
       if(k===3||k===(isB?2:0))f.board(n-1,isB?-L*.314:0,H-.738,.823,14.48,4.967,658,ink)
    }
    const f=streetSide(b,3),width=isB?23.6:19.43;
    const sill=f.put(0,'lintel',0,9.27,.63,width,1.87,2.48,steel);
    f.board(0,0,8.16,10.7,13.84,1.564,657,steel);
    for(let s of [-1,1]){
       const u=s*(width/2-1.622);
       const p=f.put(0,'core',u,4.617,1.61,1.624,9.23,2.22,chalk,48);
       f.trim(p,u,8.76,5.46,1.381,.84,7.61,chalk,48);
       f.light(p,u,4.239,2.739,.199,8.37,.086,0xd1f8ff,0x9bdeff)
    }
    // The transparent entrance hood sweeps from the back plate up
    // toward a silver nose. It is wide enough to shelter both doors.
    for(let j=0;j<5;j++){
       const y=8.03+.162*(j-2.26)**2,q=1.3+2.05*j;
       const awning=f.put(0,'trim',0,y,q,width+2.641,.219,2.214,0x89b8cf,6);
       for(let i=-7;i<=7;i++){
          const [u,v]=f.pt(i*(width+2.32)/14,q);
          band(b,awning,u,y+.13,v,.212,.379,2.27,mist,4,f.a,-.152*(j-2.22))
       }
       if(j===4)f.light(awning,0,y-.166,q+1.022,width+2.84,.144,.146,0xcafaff,0xa3d4ff)
    }
    f.trim(sill,0,9.04,.181,width+1.18,1.23,.42,ink);
    const roof=blockAt(b,n-1,'core',0,H+1.82,0,w*.49,3.64,d*.47,0x66818d,49);
    band(b,roof,0,H+3.72,0,w*.51,.256,d*.49,mist,48);
    for(let j=-1;j<=1;j++)band(b,roof,j*4.67,H+3.956,0,3.87,.33,5.49,0x3d5c66,58)
 }
 function ocg(){
    office(-1068,-309.98,54.71,32.46,166.4,false,40);
    office(-1057,-380.16,40.08,61.48,128.9,true,31);
    // The folded eastern arcade wraps a tree court. The skewed return
    // faces the diagonal western approach, with a through-route on both ends.
    for(const [x,z,w,d,H,a,side] of [
       [-997,-424,83.34,18.61,21.41,.028,0],
       [-952,-387,24.3,53.5,24.11,.081,3],
       [-958,-332.49,23.65,44.11,19.32,.217,3],
       [-998,-294.9,68.94,18.42,23.53,-.162,0]
    ]){
       const b=pavilion(x,z,w,d,H,'易上·OCG国际中心 · 商街',{
         floors:5,skin:670,frame:mist,dark:ink,side,dense:1,rot:a,sign:657,retail:2,roof:false
       });
       const f=streetSide(b,side);
       for(let i=-3;i<=3;i++){
          const u=i*f.len/7;
          const q=f.put(1,'wall',u,H-.68,.373,f.len/7-.22,1.56,.92,0x364c5c);
          f.light(q,u,H-.186,.852,f.len/7-.45,.108,.124,mist,0xafdfff)
       }
       greenDeck(b,b.levels-1,0,0,H+.06,min(27,w*.67),min(26,d*.65),.71)
    }
    for(let s of [-1,1])for(let j=-2;j<=2;j++){
       const x=-1002+s*16.43,z=-360+j*9.74;
       compactTree(x,z,1.26,j+17+s);
       if(j%2===0)parkBench(x-s*2.46,z,-s*HPI)
    }
    addressStone()
 }
 function triumph(){
    const brick=0x915d54,light=0xbd8676;
    for(const [i,x,z,w,d,H,a,k,floors] of [
      [2,470,823,67.54,25.92,47.34,.011,3,12],
      [3,488,913,58.932,28.53,87.62,.018,3,23],
      [1,404,885,24.897,71.43,98.69,-.104,0,26]
    ]){
       const b=T(x,z,w,d,H,'天合凯旋广场 · '+i+' 栋',{skin:180,frame:brick,cap:light,dark:ink,
         glass:0xc68983,dense:1,panel:13.9,pitch:3.13,chunk:5,side:k,rot:a,floors,roof:false,ratio:.883,sign:663,portico:true});
       const last=b.levels-1;
       for(let j=0;j<4;j++)for(let l=0;l<=last;l++){
          const r=l===last?.883:1,f=streetSide(b,j,w*r,d*r),L=f.len;
          const Y=(l+.5)*b.step;
          for(let s of [-1,1]){
             const pier=f.put(l,'wall',s*L*.389,Y,.222,L*.055,b.step,.706,brick,48);
             f.trim(pier,s*L*.49,Y,.215,1.16,b.step,.89,light,48)
          }
          if(l&&L<42){
             const slot=f.put(l,'wall',0,Y,.164,4.32,b.step,.44,0xc4d0de,i===2?49:670,.375,1);
             for(let s of [-1,1])f.trim(slot,s*2.74,Y,.626,1.34,b.step,1.88,brick,48)
          }
          if(l===last){
             const rim=f.put(l,'wall',0,H+1.304,0,L*.733,2.62,.94,brick,48);
             f.trim(rim,0,H+2.676,.053,L*.75,.314,1.02,light,48);
             for(let i of [-1,1])f.trim(rim,i*L*.31,H+1.592,.218,.672,3.34,1.061,light,48);
             if(j===k)f.board(l,0,H+.211,1.23,min(15.41,L*.677),2.591,663,brick)
          }
       }
       const f=streetSide(b,k),h=11.53;
       for(let s of [-1,1]){
          const u=s*8.74,p=f.put(0,'wall',u,h/2,2.61,3.77,h,5.31,0x4e4646,48);
          f.trim(p,u,h-1.34,5.31,3.65,2.61,.35,0x8bb0c7,6)
       }
       const head=f.put(0,'lintel',0,h-2.42,2.55,16.64,4.89,5.18,0x779cba,6);
       f.trim(head,0,6.43,5.42,17.01,.521,4.96,0xb58562,4);
       for(let t=-4;t<=4;t++)f.trim(head,t*1.92,h-2.47,5.27,.16,4.84,.145,mist)
    }
 }
 function addressStone(){
    // Flat lettering on the long carved lintel, with a shallow mirror
    // pool and a row of azaleas along the Jitai side.
    const x=-1106,z=-323;
    const base=piece(null,'bench',x,.229,z,4.62,.458,15.37,0xe0dacd,48);
    form(base,x,.459,z,4.24,.087,14.91,0x507589,6);
    for(const s of [-1,1]){
       form(base,x,.793,z+s*4.62,.76,.93,1.26,0xbcb5a7,48);
       form(base,x,1.9,z+s*5.82,1.58,1.491,1.58,0xd4c7b8,48,0,.785)
    }
    const p=piece(null,'wall',x,1.91,z,.86,1.58,11.72,0xd4c8b9,48);
    form(p,x-.453,1.89,z,9.96,1.29,.118,0xffffff,657,-HPI);
    for(let j=-4;j<=4;j++){
       form(base,x-1.83,.72,z+j*1.61,.871,.56,1.56,0x425e35,52);
       form(base,x-1.91,1.01,z+j*1.61,.55,.22,1.37,j%2?0xe97d75:0xbb4353,52)
    }
 }
 return {petro,square,ocg,triumph}
})();
plantYard(35,307,957,534,1164,({path,rect,box,pavers,circle,radar})=>{
 path('#b6ad9e',27,[323,1146],[349,1053],[378,971]);
 path('#938a79',1.2,[325,1146],[350,1053],[379,971]);
 rect(439,1005,487,1110,radar?'#45684d':'#778b5b');
 for(let i of [442,477])box(i,1062,6.3,132,'#bcb294');
 circle(462,1058,17,18,radar?'#505751':'#caba9e');
 circle(462,1058,15,16,'#947756',0,.77);
 if(!radar)pavers(320,1073,438,1157,'#786d6055',9.46)
},1);
