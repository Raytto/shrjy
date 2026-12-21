// West gallery, facing south towards the rotating door. The central opening
// remains the through route to the north stair. Both D4 builds use these frames.
function d4PickupBanks(b,frame){
 const iron=0x424b52,coal=0x151d24,ivory=0xe1ded2,oak=0xc08757;
 function install(x0,n,accent,parcel=false){
   const {part,box}=frame(b,x0,-3.798,0),w=n*.422+.084;
   const back=part('wallInner',1.081,w,2.16,.144,iron,0,-.254);
   back.lockerBack=true;back.fracture='metal';
   box(back,0,1.081,-.254,w,2.16,.144,iron,4);
   for(const s of [-1,1])box(back,s*(w*.5-.021),1.081,.072,.042,2.16,.508,ivory,4);
   box(back,0,.069,.072,w-.084,.138,.508,iron,4);
   box(back,0,2.079,.072,w-.084,.162,.508,accent,4);
   box(back,0,2.079,.334,w-.12,.084,.022,accent,7);
   // One metal drawer per cell, including its inset handle and terminal.
   for(let j=0;j<6;j++)for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*.422,y=.293+j*.310,col=parcel?(j%2?0x97b935:0xa7c847):ivory;
      const bin=part('wallInner',y,.409,.296,.506,col,u,.072);
      bin.lockerBin=true;bin.fracture='metal';
      box(bin,u,y,.072,.409,.296,.506,col,4);
      if(j===4&&i===1){
        box(bin,u,y,.336,.299,.214,.036,coal);
        box(bin,u,y+.039,.362,.242,.097,.018,0x96f5ff,7);
        for(let k=-1;k<=1;k++)box(bin,u+k*.058,y-.069,.364,.032,.031,.021,k===1?accent:ivory)
      }else box(bin,u,y+.021,.334,.154,.079,.026,coal)
   }
   if(parcel){
      const pack=part('bench',.219,.401,.421,.419,oak,.614,.601);
      box(pack,.614,.217,.601,.398,.418,.417,oak,48);
      box(pack,.614,.222,.601,.087,.425,.424,0xeabc73)
   }
   return back
 }
 install(-24.314,4,0xe6393f);
 const lunch=install(-22.499,4,0xffbd19);
 install(-17.947,5,0x9cc334,true);
 return lunch
}
