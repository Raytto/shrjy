// Tianfu Software Park west courts and D towers. Local north is -Z.
// The survey sketch is only a coordinate reference. All art and materials below are generated.
const tfCampus=(()=>{
 const taupe=0xb5aaa3,pearl=0xf3f2ea,zinc=0x89929a,blue=0x244154,slate=0x4b535b,charcoal=0x313b45,grass=0x639043;
 const da=.03085,center=z=>-12.94+.03086*z;
 const coord=(x,y)=>[-97.6+(x-883)*.1296+(y-107)*.004,-41.6+(y-107)*.1296-(x-883)*.0024];
 const ink=0x2c4253;
 let painted=null;
 /* @include city/campus/facade-kit.js */
 /* @include city/campus/d-courts.js */

 /* @include city/campus/east-tower.js */
 function apartment(){
   const h=22.21;
   const main=towerAt(-22.06,-25.96,8.22,5.028,h,63,'软件园 D1 · 海棠公寓',{kind:'campusTower',step:h/9,roof:false,rot:da,sign:116,side:0,frame:0xc4c4bd,detail:1});
   const right=towerAt(-6.08,-25.44,6.826,3.337,h-.31,63,'软件园 D1 · 青年 1 号',{kind:'campusTower',step:(h-.31)/9,roof:false,rot:.841,sign:116,side:3,frame:0xaba9a4});
   for(let b of [main,right]){
     for(let i=1;i<b.levels;i++){
       const y=b.step*(i+.5);
       let glass=blockAt(b,i,'trim',b.w*.187,y,b.d*.5+.029,.74,b.step,.174,0x6d92ae,6);
       band(b,glass,b.w*.187,y,b.d*.5+.12,.149,b.step,.129,0x314752,4);
       band(b,glass,b.w*.187,y,b.d*.5+.127,.765,.079,.144,0x324653,4)
     }
     for(let s of [-1,1])vents(b,b.levels-1,b.w*.227*s,-.139,1.741,1.197,b.H+.171);
     sideBoard(b,1,3.191,2.675,.926,116,.393)
   }
   const cafe=towerAt(-23.53,-20.94,5.867,2.83,3.331,69,'软件园 D1 · 街角咖啡',{kind:'campusCourt',step:3.331,roof:false,frame:pearl,rot:da});
   boardAt(cafe,0,2.971,2.459,0,2.383,.878,126,HPI,0x17705a);
   for(let s of [-1,1]){
      const p=blockAt(cafe,0,'trim',s*1.713,2.64,1.696,1.951,.157,.994,0x246456,4);
      band(cafe,p,s*1.713,2.582,2.091,2.031,.173,.205,pearl,4)
   }
 }
 function planter(x,z,w,d,a=0,height=.38,accent=0xe88745){
   const box=piece(null,'bench',x,height*.5,z,w,height,d,0xb7ac9a,48,0,a);
   box.flowerBase=true;form(box,x,height+.102,z,w-.107,.207,d-.109,grass,52,a);
   let n=clamp(floor(w/.534),1,4);
   for(let j=0;j<n;j++){
     let q=(j+.5-n/2)*(w-.35)/n;
     form(box,x+q*cos(a),height+.241+.045*(j%2),z-q*sin(a),.228,.146,.239,j%3===1?0xffc965:accent,0,a)
   }
   return box
 }
 function shrub(x,z,r=1,gold=false){
   const o=anchor(null,'tree',x,1.295*r,z,.243,2.56*r,.244,0x724f31);
   form(o,x,1.156*r,z,.19*r,2.29*r,.207*r,0x6c4b31,51,.204,.007,.021);
   form(o,x,2.218*r,z,1.759*r,1.196*r,1.82*r,gold?0xd99c36:0x64963c,52,-.139,.01,.056);
   form(o,x-.27*r,2.906*r,z+.068*r,1.068*r,.859*r,1.03*r,gold?0xffcd55:0x8cb44f,52,.297,.041,.047);
   form(o,x+.55*r,2.443*r,z-.469*r,.95*r,.996*r,.804*r,gold?0xf6b942:0x568c3b,52,.071,.141,.008)
 }
 function marker(x,z,a,id,sub){
   const o=piece(null,'pole',x,1.143,z,.943,2.286,.239,0x153746,4,0,a);
   const q=(y,v,w,h,d,c,t)=>form(o,x+v*sin(a),y,z+v*cos(a),w,h,d,c,t,a);
   q(.137,0,1.154,.286,.428,0x969999,48);
   q(2.291,0,.957,.072,.253,0xfdd07e,7);
   q(1.922,.125,.846,.476,.037,0xffffff,id);
   q(1.361,.125,.859,.41,.037,0xffffff,sub);
   for(let k=0;k<4;k++)q(1.018-k*.142,.126,.671*(1-.131*(k%2)),.039,.031,k===0?0xf9af3e:0xb2cdd4,4);
   q(.302,0,.976,.076,.292,0xfaad37,4);
   form(o,x-.124*sin(a),1.657,z-.124*cos(a),.86,.462,.047,0xffffff,id,a+PI)
 }
 function d(){
    skins();const restore=seed;seed=97271;
    for(let k=0;k<3;k++){
       const b=court(k+2,[-5.68,12.33,30.09][k]);
       const a=eastTower(k+5,[-13.49,4.52,22.54][k]);
       const p=worldPair(b,2.796,.078);
       planter(p[0],p[1],1.524,1.76,.031,.279,k===1?0xf4ab49:0xd07182);
       shrub(p[0],p[1],.91+k*.081,k===1);
       for(let s of [-1,1]){
          const p=worldPair(b,.171,s*2.013);
          planter(p[0],p[1],2.281,.508,.031,.301,k?0xd4908b:0xffb35a)
       }
       // Short beds sit outside the drive envelope on the garden side of the towers.
       const p2=worldPair(a,.93,3.171);
       planter(p2[0],p2[1],1.844,.623,a.rot,.408,k===2?0xff6b6f:0xff9e35);
       const p3=worldPair(a,-.59,3.119);
       shrub(p3[0],p3[1],.773,k===0)
    }
    marker(-18.75,-4.34,1.14,80,117);
    marker(-17.48,13.81,.89,102,118);
    marker(-17.31,31.51,2.07,80,119);
    apartment();
    seed=restore
 }

 /* @include city/campus/c-blocks.js */

 /* @include city/campus/grounds.js */

 function c(){
   skins();const restore=seed;seed=19070;
   // Digitised centrelines. The alternating deep pockets and four thin connectors are essential.
   const runs=[
     [8,[1311,280],[1134,321],.98,0,0,true,false],
     [2,[1134,321],[997,352],0,1.481,0,false,false],
     [2,[997,352],[997,415],-1.384,-1.498,1,false,false],
     [2,[997,415],[1067,415],1.588,.022,2,false,true],
     [7,[1130,415],[1174,415],.056,1.574,0,true,false],
     [7,[1174,415],[1174,475],-1.48,-1.25,1,false,false],
     [7,[1174,475],[1130,486],1.62,.053,2,false,true],
     [3,[1068,501],[1005,515],.06,1.623,0,true,false],
     [3,[1005,515],[1005,578],-1.361,-1.513,1,false,false],
     [3,[1005,578],[1070,578],1.59,.034,2,false,true],
     [6,[1130,578],[1176,578],.069,1.573,0,true,false],
     [6,[1176,578],[1176,635],-1.453,-1.24,1,false,false],
     [6,[1176,635],[1131,646],1.59,.022,2,false,true],
     [4,[1071,659],[1013,673],.029,1.679,0,true,false],
     [4,[1013,673],[1013,735],-1.373,-1.482,1,false,false],
     [4,[1013,735],[1109,735],1.616,0,2,false,false],
     [5,[1109,735],[1201,735],0,1.055,0,false,true]
   ];
   const blocks=runs.map(s=>ribbon(...s));
   for(let [k,a,b] of [[1,[1067,415],[1130,415]],[2,[1130,486],[1068,501]],[3,[1070,578],[1130,578]],[4,[1131,646],[1071,659]]])skywalk(k,a,b);
   sideBoard(blocks[0],2,3.083,6.72,.965,98,.552);
   sideBoard(blocks[16],0,3.052,6.733,.874,98,.564);
   // The three tall diamond plans form the eastern edge of the C courts.
   for(let [q,u,v] of [[12,1290,401],[11,1291,551],[10,1294,705]])cTower(q,u,v);
   const [ax,az]=coord(1178,201);
   const nr=towerAt(ax,az,14.11,5.641,8.31,70,'软件园 C1 · 新经济活力区',{kind:'campusTower',rot:da,frame:pearl,roof:false,sign:98,step:2.77});
   sideBoard(nr,2,2.843,5.505,.98,80,.455);
   vents(nr,2,-3.263,.113,2.189,1.694,nr.H+.215);
   for(let [a,b] of [[1060,373],[1057,546],[1063,706],[1112,452],[1118,610]]){
     let [x,z]=coord(a,b);
     planter(x,z,1.974,1.423,da,.227,0xec977c);
     shrub(x,z,.974,a>1090)
   }
   for(let [a,b] of [[1005,461],[1058,461],[1018,623],[1067,367],[1149,358],[1081,712],[1152,703],[1218,403],[1245,467],[1218,545],[1239,736],[1054,260],[1116,272],[1237,234],[1245,515],[1249,581]]){
      let [x,z]=coord(a,b);
      if(!obAt(x,.044,z,.491,3.155))shrub(x,z,1.007+(a%5)*.117,(a+b)%5===0)
   }
   campusGrounds();
   marker(...coord(1063,451),1.12,98,80);
   marker(...coord(1160,680),-1.18,98,80);
   seed=restore
 }
 return {d,c}
})();
function campusD(){tfCampus.d()}
function campusC(){tfCampus.c()}

