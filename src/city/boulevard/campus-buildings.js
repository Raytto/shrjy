// Covered colonnade. Columns stand beside the public walkway, never through its middle.
function gallery(ref,x,z,X,Z,W,name,rail=false){
 const a=gp(ref,x,z),u=gp(ref,X,Z),dx=u[0]-a[0],dz=u[1]-a[1],L=hypot(dx,dz);
 const h=rail?4.45:3.79;
 const b=site(name,mix(a[0],u[0],.5),mix(a[1],u[1],.5),L,W,h,1,-atan2(dz,dx),'span');
 const N=ceil(L/7.83),dw=L/N,stone=0xe6e4de,steel=0x5a6e72;
 for(let i=0;i<N;i++){
    const px=(i+.5)*dw-L*.5;
    const bolt=blockAt(b,0,'floor',px,h,0,dw+.004,.355,W,stone,48);
    for(const side of [-1,1]){
      const edge=side*(W*.5-.244),postx=px+.5*dw-.162;
      if(i===0)blockAt(b,0,'core',px-.5*dw+.162,h*.5,edge,.346,h,.376,stone,48);
      const pole=blockAt(b,0,'core',postx,h*.5,edge,.346,h,.376,stone,48);
      band(b,pole,postx,.342,edge,.442,.684,.463,0xa4a9a7,48);
      band(b,pole,postx,h-.432,edge,.647,.537,.66,stone,48);
      band(b,bolt,px,h-.219,edge,dw+.026,.292,.545,steel,48);
      tintRibbon(b,bolt,px,h-.38,edge*.722,dw-.294,.057,.111,0,0xf6f7f5,0xffe2bc);
      if(rail){
        band(b,bolt,px,h+.61,edge,dw,.797,.069,0x7a9c9d,6);
        band(b,bolt,px,h+1.07,edge,dw,.114,.116,steel,48);
        for(let j of [-1,1])band(b,bolt,px+j*dw*.246,h+.636,edge,.087,.919,.157,steel,4)
      }
    }
 }
 return b
}
function annexe(u,v,w,d,n,tag,rot,side=3){
 const X=tag.startsWith('B'),H=n*4.5+.42;
 const b=pavilionAt(35,u,v,w,d,H,'软件园 '+tag,{skin:407,frame:0xc5c1b7,cap:0xeceae2,dark:0x675f5c,chunk:3,pitch:2.32,side,floors:n,rot,banding:.156,dense:1,roof:true,portico:true});
 for(let k=0;k<4;k++){
   const f=streetSide(b,k),count=round(f.len/5.36),L=f.len;
   for(let i=0;i<=count;i++){
      const x=(i/count-.5)*(L-.409);
      for(let l=0;l<b.levels;l++){
         const skip=!l&&k%2===side%2&&abs(x)<3.194,base=skip?4.85:0,y=(l+.5)*b.step+base*.5;
         const a=f.put(l,'trim',x,y,.418,i===0||i===count?.527:.31,b.step-base,.863,0xd6d0c6,48);
         if(i%3===1)f.trim(a,x,y,.889,.109,b.step-base,.109,0x626361)
      }
   }
   if(k===side)f.board(b.levels-1,L*.367,H-2.322,1.001,min(6.933,L*.213),2.4,X?406:405,0x345564)
 }
 CampusNorth.annexe(b,tag,side);
 return b
}
function campusCourt(u,v,w,d,n,tag,face=1,sidewalk=true){
 const h=4.5*n+.328,flank=min(w*.292,14.9),thick=min(14.52,d*.33);
 const opt={skin:665,frame:0xc3b7a4,cap:0xd6c8b1,dark:0x5e5952,side:face,floors:n,dense:1,chunk:3,trim:0,panel:12.19,roof:false,banding:.143,pitch:3.42};
 const b=pavilionAt(35,u-(w-flank)/1.6,v,flank,d,h,'软件园 '+tag,{...opt,side:3,portico:true});
 CampusNorth.court(b,tag);
 for(const s of [-1,1]){
   const t=pavilionAt(35,u+(flank+.015)/1.6,v+s*(d-thick)/1.6,w-flank-.05,thick,h,'软件园 '+tag+' · '+(s>0?'南楼':'北楼'),{...opt,side:s>0?0:2,roof:false,sign:s>0?0:tag==='B2'?406:tag==='A1'?405:0});
   if(s>0)greenDeck(t,t.levels-1,0,.8,h+.037,w*.512,thick*.5,.61)
 }
 const e=u+(w*.5-.57)/.8;
 if(sidewalk)gallery(35,e,v-(d*.5-thick)*1.25,e,v+(d*.5-thick)*1.25,4.45,'软件园 '+tag+' · 架空花园',true);
 const a=streetSide(b,3),L=a.len;
 for(let j of [-1,1])for(let l=0;l<b.levels;l++){
    const o=a.put(l,'trim',j*(L*.5-2.118),(l+.5)*b.step,.247,4.33,b.step,.639,0xc1c0b7,48);
    a.trim(o,j*(L*.5-.19),(l+.5)*b.step,.597,.35,b.step,.279,0xe3e2dc,48)
 }
}
function softwareNorth(){
 CampusNorth.ground();
 for(let j=0;j<4;j++){
    const z=78+j*123.4;
    campusCourt(j===0?1082:1086,z,50.71,64.187,4,'A'+(j+1));
    annexe(1182,z-(j===3?16.7:7.52),j===0?52.37:51.816,j===3?36.12:43.587,8,'A'+(j+5),-.007);
    rowBed(35,1146,z-20,1146,z+18,1.236,j===1?0xe1b663:0xd8857b);
    stripTrees(35,1067,z-13,1067,z+15,8.56,.831,j+1)
 }
 const t=pavilionAt(35,1186,475,47.45,23.4,8.71,'软件园 A9 · 小剧场',{skin:182,frame:0xf3f1e8,side:0,floors:2,roof:false,retail:2});
 gallery(35,1160,270,1225,270,3.56,'软件园 A 区 · 连廊');
 kioskSign(35,1056,504,7.84,-.08,405);
 pavilionAt(35,1091,659,62.74,21.16,5.39,'软件园 B1 · 服务中心',{skin:182,frame:0xd1d2cc,side:2,floors:1,retail:1,sign:406});
 for(let j=0;j<3;j++){
   const z=745+j*141;
   campusCourt(1093,z,68.962,70.13,5,'B'+(j+2),1);
   rowBed(35,1143.95,z-32,1143.95,z-11,1.33,j===1?0xd1ba4d:0);
   rowBed(35,1143.95,z+4,1143.95,z+32,1.14,0);
   stripTrees(35,1108,z-17,1108,z+18,6.77,.955,j+3)
 }
 for(let j=0;j<4;j++){
   const z=[667,799,920,1049][j];
   const u=j===0?1204:j===1?1206:1209;
   annexe(u,z,j===0?44.61:45.714,44.235,9,'B'+(5+j),-.43633,3);
   for(let i=0;i<7;i++)avenueSapling(35,1166,z-33+i*10.8,.86+(i%3)*.044,j*7+i,1)
 }
 // Primary pedestrian axis and two cross connections.
 gallery(35,1140,690,1140,1096,3.85,'软件园 B 区 · 空中步道',true);
 for(let k=0;k<47;k++){
    const z=689+k*8.651;
    if(abs(z-820)<8||abs(z-966)<8)continue;
    avenueSapling(35,1144+.0003*(z-690),z,.85+.14*cos(5.28*k),k,2)
 }
 gallery(35,1054,821,1137,814,3.21,'软件园 B2 · 南廊',true);
 gallery(35,1143,966,1171,967,3.39,'软件园 B3 · 东廊',true);
 kioskSign(35,1064,1139,10.14,-.205,406);
 for(const q of [[1017,32,1023,475,9.47,1.323,11],[1050,23,1050,432,7.644,1.036,6],[1119,35,1122,498,7.62,.887,8],[1235,62,1235,493,7.46,1.12,5],[1021,639,1028,1071,7.361,1.113,3],[1037,1117,1080,1148,7.551,1.139,7],[1254,673,1255,1116,7.78,1.27,2]])stripTrees(35,...q)
}
