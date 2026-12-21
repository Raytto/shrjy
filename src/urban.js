// Secondary compounds, derived from satellite building rows and the shared road grid.
// One floor module is kept coherent when fractured. Vertical segmentation is in metres.
const UrbanBlocks=(()=>{
 let built=0,skip=0,short=0,home=0;
 const lost=[];
 const family={
   ivory:[413,0xf0e2d3,0xc4b695,3.092,3.38],
   ash:[412,0xf5f8fb,0xb9c3c6,3.17,3.49],
   clay:[437,0xf6eae3,0xb59176,3.045,3.58],
   sky:[436,0xe3eef4,0x9fa6a7,3.105,3.415],
   warm:[71,0xefdbbf,0xdec4a5,3.44,2.579],
   white:[182,0xf6f4ef,0xd6d5cf,3.98,1.82],
   gold:[187,0xffead1,0xc5a880,4.29,1.757],
   ink:[185,0xb2c6d0,0x435765,4.03,1.78],
   blue:[184,0xe5f4ff,0xb5c5c7,4.11,1.7],
   fog:[364,0xc6d1d2,0x93a1a4,4.148,1.82],
   black:[183,0xa2b6c4,0x556877,4.23,1.66],
   pearl:[186,0xf7fbfa,0xcad3d4,4.206,1.96],
   olive:[74,0xe0eee3,0x89a79b,4.18,1.905]
 };
 function unit(title,x,z,w,d,F,a,style,HH=0,k=0){
    const yard=courtyardFit(title,x,z,w,d,a);
    if(yard)[x,z,w,d,a]=yard.shell;
    const [skin,tint,rim,fm,pitch]=family[style]||family.ivory;
    const flat=skin>=400,slim=min(w,d)<21,low=F<6;
    const H=HH||F*fm+(!flat?1.36:.48),n=ceil(F/(F>37?7:6));
    const b=site(title,x,z,w,d,H,n,a,'outer');
    if(yard)b.yard=yard;
    b.storeys=F;b.tex=skin;b.tint=tint;b.frame=rim;
    const roof=flat?0xbcbcaa:0x888f91,rise=H/F;
    const side=k%2===0?0:2;
    for(let l=0;l<n;l++){
       const t=floor(F*l/n),u=floor(F*(l+1)/n),rows=u-t,dy=rise*rows,y0=t*rise,Y=y0+dy*.5,top=l===n-1;
       for(let j=0;j<4;j++){
          const f=streetSide(b,j),W=f.len;
          const m=max(1,ceil(W/31.88)),two=m>1,step=W/m;
          for(let index=0;index<m;index++){
            const U=(index+.5)*step-W*.5,q=towerStrip(f,l,'wall',U,Y,step,dy,skin,rows,pitch,tint);
            if(!l){
               const sash=flat?.625:3.596;
               f.trim(q,U,.5*sash,.055,step,sash,.23,!flat?0x465666:0x818074,!flat?183:48,step/11.85,.2);
               if(j===side&&index===(k%2?m-1:0)){
                  const dw=min(step*.74,flat?3.941:7.72),ht=flat?2.71:3.943;
                  f.trim(q,U,.5*ht,.17,dw,ht,.41,0x2b4045,5);
                  f.trim(q,U,.456*ht,.367,dw-.324,ht-.61,.117,0x8d9d9f,6);
                  f.trim(q,U,ht-.05,1.145,dw+2.13,.234,2.931,rim,4);
                  f.trim(q,U,ht-.185,2.361,dw*.577,.084,.248,0xffe3a4,7)
               }
            }
            if(j===side&&(!low||W>35)&&!slim){
              const du=U+(index%2?.279:-.273)*step;
              f.trim(q,du,Y,.33,flat?3.903:1.068,dy,.768,rim,48);
              if(flat)f.trim(q,du,Y,.718,3.02,dy,.166,tint,skin,.25,rows/4)
            }
            if((top||!flat&&n>4&&l===2)&&step>6)f.trim(q,U,y0+dy-.258,.102,step+.052,.502,.474,rim,48)
          }
       }
       if(!low)blockAt(b,l,'core',.02,Y,0,1.887,dy,1.72,0x848b87,48);
       if(top||l%2===1)horizontalSlab(b,l,y0+dy-.175,w+.21,d+.21,top?roof:rim,48,27.42,.35)
    }
    const L=n-1;
    if(min(w,d)>10.6){
      const u=w*((k%3)-1)*.153,v=-d*.176,dw=min(w*.414,12.11),dd=min(d*.45,13.41),dh=low?1.311:flat?3.161:5.03;
      const obj=blockAt(b,L,'trim',u,H+dh*.5,v,dw,dh,dd,rim,48);
      band(b,obj,u,H+dh+.016,v,dw+.42,.303,dd+.42,0xe3e1d9,48);
      if(!low&&w>20){
        const x0=-u+.054*w;
        band(b,obj,x0,H+.747,d*.225,dw*.76,1.491,d*.187,0x6e7777,49);
        if(!flat)band(b,obj,u,H+dh*.55,v+dd*.5,dw*.812,dh*.65,.149,0x455767,6)
      }
    }
    if(low)++short;
    if(flat)++home;
    ++built;
    return b
 }
 const steps=[[0,0],[0,-3],[0,3],[-4,0],[4,0],[0,7],[0,-7],[7,7],[7,-7],[-7,-7],[-7,7],[-12,0],[12,0],[0,13],[0,-13],[12,12],[-12,12],[12,-12],[-12,-12]];
 // Anonymous buildings keep their room type and index. Never append a
 // block number or offer their internal usage label as a destination.
 function row(id,name,style,F,w,d,a,points,adapt=1,unmarked=false){
    let k=0;
    for(const p of points){
       const [u,v,f=F,rot=a,W=w,D=d,m=style,H=0]=p,[X,Z]=gp(id,u,v);
       const co=cos(rot),si=sin(rot);k++;
       let ok=false;
       place:for(const q of adapt>1?[1,.876,.72]:adapt?[1,.891]:[1]){
         for(let j=0;j<(adapt?steps.length:1);j++){
           const [dx,dz]=steps[j],x=X+co*dx+si*dz,z=Z+co*dz-si*dx;
           if(!freePlot(x,z,W*q,D*q,rot,f>7?4.01:2.83,4.326))continue;
           if(z< -4593&&abs(x)<127+hypot(W,D)*.5)continue;
           if(z>1600&&z<1690||typeof Peak!=='undefined'&&x<west+32)continue;
           const title=unmarked||points.length===1?name:name+' · '+k+' 栋';
           const b=unit(title,x,z,W*q,D*q,f,rot,m,H,k);
           if(unmarked)b.unmarked=true;
           ok=true;break place
         }
       }
       if(!ok){++skip;lost.push([name,u,v])}
    }
 }
 // Consistent set-back, slightly different heights, alternating building wings.
 function array(id,name,style,f,w,d,rot,xs,zs,variant=0,skipCell=null){
    let i=1,pts=[];
    for(const z of zs)for(const u of xs){
       const k=i++,v=z+sin(k*50.16)*variant,x=u+cos(k*9.7)*variant;
       if(skipCell&&skipCell(u,z,k))continue;
       pts.push([x,v,f+(k%4===0?1:k%3===0?-1:0),rot+sin(k*7.33)*variant*.012,w+(k%3-1)*variant,d])
    }
    row(id,name,style,f,w,d,rot,pts)
 }
 function build(){for(const _ of buildSteps()){}}
 function* buildSteps(){
   built=skip=short=home=0;lost.length=0;
   dayuanGroup();yield;
   northernBlocks(row,array);yield;
   if(typeof eastNorthBlocks==='function'){eastNorthBlocks(row,array);yield}
   if(typeof westSideBlocks==='function'){westSideBlocks(row,array);yield}
   if(typeof urbanSouth==='function'){urbanSouth(row,array);yield}
   if(typeof RiverSport!=='undefined')RiverSport.build(row,array)
 }
 return {row,array,unit,build,buildSteps,lost,stats:()=>({built,skip,short,home})}
})();
function urbanFill(){UrbanBlocks.build()}

/* @include city/urban/north-and-dam.js */

/* @include city/urban/lake-districts.js */
/* @include city/urban/chengdu-and-dayuan.js */

/* @include city/urban/west.js */
/* @include city/urban/intime-block.js */

// The north & south G clusters are separated by Tianfu Fifth Street.
// Campus façades have dark mullions, a brise-soleil and a white overhanging edge.
/* @include city/urban/tianfu-west.js */
function westernCampus(){
 SoftwareWest.gCampus();
 const block=(x,z,w,d,H,F,a=0,side=1,sign=0,skin=184)=>{
    const b=pavilionAt(91,x,z,w,d,H,'软件园 G 区 · 南苑配套',{floors:F,dense:1,trim:0,side,sign,skin,rot:a,frame:0xbcb9b0,cap:0xcfcfc4,chunk:5,banding:.187,pitch:1.977});
    for(const k of [side,(side+2)%4]){
       const f=streetSide(b,k),W=f.len;
       for(let l=0;l<b.levels;l++){
         const y=b.step*(l+.5);
         const lower=l===0?min(4.34,b.step*.84):0,N=ceil(W/5.037);
         for(let j=0;j<N;j++){
            const x=W*((j+.5)/N-.5);
            f.put(l,'trim',x,y+lower*.5,.21,.38,b.step-lower,1.097,j%3?0xd6d6d0:0xb2aa99,48)
         }
         if(l!==b.levels-1)continue;
         const e=f.put(l,'trim',0,H+.233,.26,W+2.37,.619,2.26,0xe0dfd5,4);
         f.trim(e,0,H-.213,1.001,W+.239,.287,.324,0x74706a,48)
       }
    }
 };
 for(const p of [
   [160.74,231.569,145.321,23.289,24.33,5,.018,0,0,186],
   [154.834,240.54,60.73,22.491,23.99,5,.006,0,0,182],[170.3,241.1,72.52,25.37,24.81,5,.018,1,509,186],
   [132.8,239.52,47.38,84.16,14.43,3,.031,0,0,74]
 ])block(...p);
}
for(let [x,z,X,Z,n,m=1] of [
 [128,120,171,164,46],[128,170,172,195,7],[129,204,175,247,8],
 [194,119,262,145,6,0],[186,170,244,193,15],[134,254,174,270,14],[129,276,177,348,2,0],
 [124,367,162,410,12],[180,368,252,416,24],[253,325,273,376,18],
 [125,427,161,455,13],[175,429,258,453,8],[322,442,389,454,32]
])lawnCompound(91,x,z,X,Z,n,m);
for(let [w,...pts] of [
 [14.9,[126,167],[148,167],[164,167],[178,168]],
 [6.97,[155.36,168],[155.48,181.21],[167.32,181.12],[174.66,181.12],[175.08,197]],
 [8.36,[126.5,200],[126.54,220],[126.61,240],[126.71,249],[145,250],[172,250],[182,250]],
 [7.14,[179,217],[168,217],[152,217],[135,217],[126,217]],
 [6.73,[146.87,217],[146.78,222],[146.78,233],[146.43,243],[149,254],[149,269]],
 [8.62,[130,274],[158,277],[180,281]],
 [12.53,[127,352],[141,354],[158,356],[172,358]],
 [10.76,[124,390],[144,390],[158,395],[167,398]],
 [8.668,[146,276],[144,303],[142,327],[141,353],[141,381]],
 [13.68,[181,170],[209,169],[230,166.9],[244,163.1],[266,157.63]],
 [13.43,[238,198],[235,184],[232,171],[230,167]],
 [7.04,[250.24,113.963],[250.24,132.149],[248.967,139.242],[247.694,150.335],[245.33,161.61]],
 [11.39,[186,223],[189,258],[188,271]],
 [9.38,[185,368],[199,368],[216,368],[247,367],[256,363]],
 [8.38,[184,386],[203,386],[228,385],[243,385],[260,381]],
 [11.174,[181,404],[206,404],[220,403],[246,401],[264,401]],
 [10.84,[202,372],[202,400],[201,417]],
 [9.44,[222,364],[222,384],[221,402]],
 [7.443,[240,318],[246,335],[248,358],[248,384],[248,407]],
 [7.543,[233,388],[232,405],[230,419]],
 [13.69,[168,438],[198,440],[233,440],[255,437]],
 [9.486,[181,451],[185,437],[192,423]],
 [7.93,[250,442],[241,438],[227,423]]
])breezeway(91,w,...pts);
function urbanSouth(row,array){
 IntimeBlock.build();westernCampus();
 const R=(n,m,f,w,d,points,a=.016,b=1)=>row(91,n,m,f,w,d,a,points,b);
 R('银泰城 · 住宅','sky',29,43.67,22.968,[[197,178],[208,177.16,27],[218,176.78],[244.73,165.74,28,.393],[239.4,191.6,29],[218.58,187.05,31],[225.184,191.37,29],[196.13,187.52],[209.91,191,24]]);
 R('益州文化方洲','warm',3,30.18,17.68,[[135.31,126.42],[145.28,125.11,3,.037,57.88,22.04,'pearl'],[164.92,150.35,2,.152,28.923,24.36,'white'],[148.09,156,2,.08,61.78,13.97,'white']]);
 R('软件园配套 · 北苑','ivory',19,47.482,17.967,[[150,135],[160.28,134.78],[134.82,138.519],[134.76,156.77],[153.48,151.36,3,.091,34,17.7,'fog']]);
 R('嘉祥瑞街','gold',3,52.45,23.893,[[135.77,256.337],[158.722,258],[170.73,257.416],[137.433,265.714],[159.302,268,5,.028,84.694,28.67,'fog']]);
 const low=(n,ps,a=.01,w=44.73,d=13.31,F=6,opt={})=>EastBank.row(91,n,ps,w,d,F,a,{skin:413,roof:0x705546,...opt});
 const cells=(x0,z0,x1,z1,sx,sz,d,m=0)=>{
    let a=[];for(let j=z0;j<=z1;j+=sz)for(let i=x0;i<=x1;i+=sx)a.push([i+sin(j*7.1)*m,j+d*(i-x0)]);return a
 };
 low('伏龙安置小区',cells(130.81,282,172,349,10.3,6.86,.08),-.078,43.92,13.76,6,{roof:0x797b7a,skin:412});
 low('伏龙 · 南院',cells(130,361,163,386,10.3,6.87,.08),-.078,39.78,14.36,6,{roof:0x635f59,skin:436});
 low('益州社区',cells(129,397,163,413,9.53,6.36,.08),-.085,34.94,13.275,5,{roof:0x797c79,skin:436});
 low('蜀郡 · 东苑',cells(244,319,265,363,8.82,5.91,-.016,.096),.041,37.864,13.675,4,{roof:0x735040});
 low('蜀郡 · 南苑',cells(182,372,239,408,9.73,5.88,.01,.71),-.021,32.73,13.16,5);
 low('蜀郡 · 河岸',cells(255,361,266,411,8.542,6.332,.11,.986),-.131,33.749,14.23,4,{roof:0x533d37});
 R('益州国际','pearl',18,42.528,35.2,[[157.92,402,20],[184,410,14],[192.17,411.51,5,.082,58.24,21.733,'warm'],[158,363.72,18,-.063,52.09,22.486,'ink']]);
 array(91,'绿水康城','ash',25,47.237,18.52,.068,[134.77,147.69,157.34],[430.77,443.32,449.421],1.397);
 R('绿地 · 临江组团','ivory',23,41.977,21.74,[[199.91,431.52,15],[211.15,431.93],[223.873,432.112],[238.067,428.94],[196,447.76],[182.85,449.612],[212.633,447.78],[226.738,447.199],[238.19,448.14]]);
 const avoid=shelteredPlots(91,/^银泰城 · |^天府软件园 G|^软件园 G 区/);
 for(const [x,z,X,Z,n,r] of [[130,118,178,200,446,1.332],[132,205,176,280,166,1.283],[189,121,248,191,227,1.21],[127,277,175,355,224,1.295],[131,352,175,410,161,1.255],[180,372,268,414,302,1.245],[125,432,266,449,334,1.369],[221,365,265,415,111,1.185]])grove(91,x,z,X,Z,n,x+z,r,avoid);
 for(const a of [[185.886,119,185.533,192],[174.222,116,173.24,163],[182.13,288,175.39,339],[143.36,350,166.8,353.65],[188.66,369,234,367.55],[162.23,411,124.22,410.364],[269.52,115,255.77,143.473]])hedgerow(91,...a,1.108,653,9.159,0,avoid);
 if(typeof southernManor==='function')southernManor(row,array)
}

// Southern bank. Keep the rectangular green clear for a player's whole new tower.
// Rows of pitched roofs follow the diagonal garden lane. The airport apron begins outside this block.
for(const [w,...pts] of [
  [6.642,[1538,744],[1524,781],[1508,829],[1483,903],[1457,970],[1438,1029],[1424,1062]],
  [6.615,[1486,898],[1457,882],[1412,869],[1378,860],[1349,848]],
  [6.481,[1377,860],[1364,895],[1349,940],[1338,960]],
  [6.724,[1454,883],[1435,941],[1423,973]],
  [8.241,[1111,975],[1117,1006],[1138,1021],[1168,1019],[1234,1033],[1286,1050],[1352,1059],[1401,1071]],
  [6.71,[1267,900],[1253,937],[1246,963],[1230,1027]],
  [5.978,[1178,925],[1216,931],[1251,946],[1300,966],[1356,984],[1397,1013],[1438,1023]],
  [5.331,[1410,768],[1403,821],[1395,857]],
  [5.26,[1399,828],[1456,851],[1495,862]],
  [5.171,[1610,605],[1654,607],[1677,623],[1748,623]],
  [5.47,[1569,795],[1603,813],[1658,808],[1674,801],[1686,770],[1692,748],[1705,741],[1752,746]],
  [5.13,[1686,770],[1656,768],[1640,782],[1638,804],[1638,848]],
  [5.352,[1551,837],[1572,852],[1609,862],[1672,884],[1691,905],[1689,940],[1679,954]],
  [6.157,[1563,1031],[1599,1043],[1620,1056],[1642,1066],[1713,1066],[1751,1051]]
])breezeway(52,w,...pts);
plantYard(52,1101,704,1743,1096,({circle,path,box,radar,pavers})=>{
   const lane=radar?'#52705d':'#c8c5ae',grass=radar?'#446857':'#719650';
   box(1453,801,76,84,grass,-.31);
   for(let j=0;j<9;j++){
      const x=1426-j*6.705,z=881+j*17.461;
      box(x,z,114,10.928,grass,-.338);
      box(x,z-.53,115,1.96,lane,-.338);
   }
   for(let i=0;i<6;i++){
      const x=1537-i*12.918,z=773+i*41.39;
      box(x,z,6.85,43.989,grass,-.309)
   }
   for(let [u,v,rx,rz] of [[1687,922,58,39],[1648,678,42,32],[1677,999,37,21]]){
      circle(u,v,rx,rz,grass);circle(u,v,rx*.77,rz*.851,lane,0,2.522);
      circle(u,v,rx*.337,rz*.52,'#85a457');
      path(lane,2.45,[u-rx*.932,v+6],[u-rx*.3,v],[u-rx*.16,v-rz*.48],[u+rx*.3,v-rz*.18],[u+rx,v-5.54]);
      path(lane,1.936,[u,v-rz*.961],[u-1,v-rz*.4],[u+rx*.27,v+4.31],[u+1,v+rz*.932]);
   }
});
function southernManor(row,array){
   const opts={skin:413,roof:0x583f39,frame:0xbaa088};
   const slabs=[];
   for(let j=0;j<10;j++){
      const x=1426-j*6.705,z=881+j*17.461,a=-.338;
      for(let i of [-2,-1,0,1,2]){
         const X=x+i*22.936*cos(a),Z=z-i*22.936*sin(a);
         if(Z>1061)continue;
         slabs.push([X,Z,4,a,(i===1?24.488:23.161),13.48])
      }
   }
   EastBank.row(52,'南郡七英里 · 联排',slabs,23.161,13.48,4,-.338,{...opts,pitch:3.04,window:3.07});
   const low=(name,pts,w,d,f=5,a=-.352)=>EastBank.row(52,name,pts,w,d,f,a,opts);
   low('鑫阳花园',[[1445,743],[1477.1,755],[1438.1,767],[1469.2,778],[1428.24,791],[1460.4,805],[1424.33,818],[1459.58,828]],32.441,14.69,6);
   low('远大街 · 商铺',[[1169.32,892.71,3,.035],[1206,911.7,3,-.163],[1223,974.83,4,1.212],[1192.67,948.66,4,-.166],[1187.12,999.07],[1284.16,930.17,4,-.416,22.1,14.03],[1280.3,1023.62],[1312,1035.73],[1351,1040.4]],31.481,19.21,3,-.332);
   row(52,'远大 · 后街','ivory',17,47.31,22.52,.019,[[1107.47,1038.21,15,-.043],[1116.371,978.993,24,-.216],[1129.843,923.444,15,.254,40,18],[1235,960,13,1.38,41,23],[1277.1,986.27,11,-.216]]);
   const towers=[[1590.53,723.03,28,-.377],[1629.1,742.961,28,-.274],[1730.79,677.236,24,.006],[1704,689,23,.016],[1582.65,880.311,28,.006],[1624.36,883.42,26,.006],[1745.22,902.24,28,.013],[1644,941.15,27,.067],[1576.813,983.77,32,.037],[1648,986.32,30,.007],[1744.829,1032.22,22,.02],[1675.339,1103.14,26,-.059]];
   EastBank.row(52,'中德 · 英伦联邦花园',towers,40.067,23.518,27,.01,{skin:413,roof:0x554a44,frame:0xae8d76,tint:0xfcf5e2});
   // The low western street has a vehicular cut through to the mall, no buildings across the runway.
   for(const [x,z,X,Z,n,a] of [
      [1412,751,1520,863,81,1.03],[1355,860,1478,978,111,1.11],[1284,911,1418,1051,161,.977],
      [1170,890,1278,1021,104,1.137],[1097,878,1142,1038,83,1.176],[1556,646,1732,875,141,1.414],[1556,887,1744,1097,149,1.247]
   ])grove(52,x,z,X,Z,n,x+z,a);
   for(let a of [[1287,1005,1326,906],[1383,973,1416,876],[1384,998,1421,1013],[1444,808,1492,825],[1494,829,1516,762],[1322,904,1354,857],[1739,890,1746,1051],[1262,849,1149,807]])hedgerow(52,...a,1.037,746,7.05);
   kioskSign(52,1463.75,880.167,7.919,1.242,511);
   kioskSign(52,1544.45,812.24,7.938,-1.936,512);
}

