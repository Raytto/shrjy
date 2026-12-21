function hopeTowers(){
 const bronze=0x875e49,copper=0xb18460,graphite=0x233437,slate=0x525961;
 const twin=(X,Z,idx)=>{
   const w=46.752,d=49.039,H=219,F=45,n=12;
   const b=site('东方希望天祥广场 · '+idx+' 号楼',...gp(42,X,Z),w,d,H,n,.0229,'twin');
   b.tex=363;b.storeys=F;b.frame=bronze;
   // Street lobby, 37 x 3.9 m modules, six double-height upper floors,
   // the 6.3 m top storey and a louvred crown.
   const heights=[0,23.7,39.3,54.9,70.5,86.1,101.7,117.3,132.9,156.3,175.35,194.4,219];
   for(let k=0;k<4;k++){
     const f=streetSide(b,k),L=f.len,cols=5,width=L/cols;
     for(let l=0;l<n;l++){
       const lo=heights[l],hi=heights[l+1],dy=hi-lo,y=(lo+hi)*.5;
       const rows=l===0?4:l<8?4:l===8?6:l<11?3:1;
       for(let j=-2;j<=2;j++){
          const u=width*j,field=k%2===0,lead=j===2||j===-2;
          let o;
          if(l===0){
             if(j===0&&(k===1||k===0))arcadeDoor(f,0,u,width,6.676,349,graphite);
             else towerStrip(f,0,'wall',u,3.338,width,6.676,184,2,1.516,0xd4ddea);
             o=towerStrip(f,0,'wall',u,(hi+6.676)/2,width,hi-6.676,363,rows,1.549,0xc1bec0);
             const item=f.put(0,'trim',u,11.559,1.342,width+.08,.881,2.951,slate,48);
             f.light(item,u,11.296,2.825,width,.111,.125,0xffdb99,0xffca73)
          }else if(l===11){
             o=towerStrip(f,l,'wall',u,lo+3.15,width,6.3,184,rows,1.34,0xc4c5cb);
             const top=f.put(l,'wall',u,209.85,-.15,width+.072,18.3,.418,0xb8bbba,363,width/13.39,1.133);
             for(let i=-1;i<=1;i++)f.trim(top,u+i*width/3,209.883,.147,.334,18.34,.871,0xb6ad9f,4);
             for(let i of [201.3,210.9,218.57]){
                f.trim(top,u,i,.117,width+.081,.677,.843,slate,48);
                f.light(top,u,i+.253,.546,width+.086,.107,.196,0xe2d7b0,0xffedbb)
             }
          }else{
             o=towerStrip(f,l,'wall',u,y,width,dy,field?184:363,rows,1.483,field?0xb4cae6:0xcebbad);
          }
          for(let m=0;m<3;m++){
            const m0=u+(m-1.5)*width/3,rib=lead?.633:.317;
            if(!l&&j===0&&m!==0&&(k===1||k===0))continue;
            f.trim(o,m0,y,.167,rib,dy,.747,field?(m===0?slate:bronze):copper,48)
          }
          if(lead){
             const side=Math.sign(j),x=(L*.5-.821)*side;
             f.trim(o,x,y,.132,1.782,dy+.014,1.012,field?graphite:bronze,48);
             f.trim(o,x+.742*side,y,.718,.282,dy+.017,.219,copper,4);
             f.light(o,x-.579*side,y,.66,.133,dy,.134,0xffeac4,0xffba60)
          }
          if((l===4||l===8)&&!lead){
             const vent=f.put(l,'trim',u,hi-1.93,.618,width+.093,3.77,.982,0x1f252d,48);
             for(let r=0;r<5;r++)f.trim(vent,u,hi-.554-r*.657,1.147,width+.073,.116,.124,0x31333a,4)
          }
       }
     }
   }
   for(let l=0;l<n;l++){
      const Y=heights[l],hi=heights[l+1],dy=hi-Y;
      for(let a of [-1,1])blockAt(b,l,'core',7.93*a,Y+dy*.5,-6.44*a,3.3,dy,4.28,slate,48);
      if(l===0||l===11||l%2===0)horizontalSlab(b,l,hi-.144,w-.33,d-.35,0xb2b2ad,48,11.922,.287);
      if(l===11)horizontalSlab(b,l,200.52,w-.12,d-.16,0x878784,48,12.4,.31)
   }
   const face=streetSide(b,1);
   face.board(10,0,188.65,.917,23.536,4.431,349,graphite);
   TianfuSky.lowGarden(b,w*.5+3.1,15.4,1.627,10.21,true);
   TianfuSky.lowGarden(b,w*.5+3.1,-15.4,1.627,10.21,true)
 };
 twin(910.27,1115.561,1);
 twin(917.434,967.21,2);
 const home={skin:180,frame:0xbe8a63,cap:0x664b42,dark:0x463539,pitch:1.663,trim:2,pent:2.72,ratio:.982,side:3};
 pavilionAt(42,832.69,1015.59,29.174,41.645,131.1,'东方希望天祥广场 · 3 号楼',{...home,skin:412,floors:41,glass:0xe4d4c5,rot:.012});
 pavilionAt(42,846.141,1190.625,54.427,32.663,96.88,'东方希望天祥广场 · 天荟',{...home,skin:413,floors:30,glass:0xffeee4,rot:.012,side:0});
 pavilionAt(42,830.987,897.996,61.39,29.622,96.88,'东方希望天祥广场 · 北座',{...home,skin:413,floors:30,glass:0xf3d9bc,side:3,rot:.016});
 const canyon={skin:363,frame:bronze,cap:0x947259,dark:graphite,trim:1,retail:2,pitch:1.437,floors:4,side:1,banding:.367};
 const podium=pavilionAt(42,828.773,1109.34,32.143,71.26,19.44,'东方希望 · 天祥峡谷',{...canyon,sign:349});
 greenDeck(podium,0,12.009,0,19.399,6.714,44.608);
 pavilionAt(42,909.71,1193.93,39.2,30.18,18.75,'东方希望 · 南庭',{...canyon,side:0});
 pavilionAt(42,883.95,1044.34,45.7,24.63,16.89,'东方希望 · 天府店街',{...canyon,side:1,sign:349,floors:3});
 const high=arcadeWing(42,832.58,1040,843.426,1066,11.39,16.31,'天祥 · 商业连廊',0xb89463,7.39,2);
 const outer=arcadeWing(42,820.45,919.62,828.662,983.636,19.921,18.005,'天祥西门',0x6c584a,8.54,2);
 streetSide(outer,0).board(0,0,11.395,.609,16.592,3.58,349,graphite);
 for(let f of [streetSide(podium,1),streetSide(podium,3)]){
   for(let k=-3;k<=3;k++){
      const o=f.put(0,'trim',k*9.836,7.218,1.011,9.877,.692,2.598,0xc59e7a,48);
      f.light(o,k*9.836,6.914,2.332,9.874,.099,.127,0xfff7e7,0xffce74)
   }
 }
 for(let [x,z,X,Z,r] of [[947,889,958,1167,1.04],[872,1190,875,1210,.763],[815,970,830,962,.781],[862,1172,949,1170,.94],[945,1034,944,1076,.922]])hedgerow(42,x,z,X,Z,r,123,11.3,1);
 for(let [x,z,X,Z] of [[956,943,958,985],[953,1032,953,1064],[855,1102,855,1134],[875,1103,876,1123]])rowBed(42,x,z,X,Z,1.21,1);
 kioskSign(42,945,1178,6.79,1.019,349);
 parkBench(...gp(42,945.567,1050.2),-HPI,'天祥广场 · 中庭');
}
