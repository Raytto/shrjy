// South landing of the Jin River. The atlas holds two main signs, four
// neighbourhood nameplates and an original repeating residential balcony.
Object.assign(civicSigns,{
  450:['育 才 竹 岛','JINJIANG    /    BAMBOO ISLAND','#384c46','#f3e8c9'],
  451:['瑞庭竹岛酒店','RUITING ZHUDAO HOTEL','#4c3d33','#ffe7a6']
});
skinRepeat[453]=[4,4];
function zhuSouthSkin(id,g){
  if(id!==452&&id!==453)return false;
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function words(t,x,y,w,h,c,bold){
    g.save();g.font=(bold?800:600)+' 96px "Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif';
    g.textBaseline='middle';g.textAlign='center';g.fillStyle=c;g.translate(x,y);
    g.scale(w/max(1,g.measureText(t).width),h/96);g.fillText(t,0,0);g.restore()
  }
  g.save();g.clearRect(0,0,512,512);
  if(id===452){
    const rows=[
      ['齐 盛 艺 境','QISHENG    •    TIANFU','#695344','#f6edd7'],
      ['远大 · 优悠风景','YUANDA    /    YOUYOU','#334d42','#f8dfb0'],
      ['远大 · 朗朗风景','YUANDA    /    LANGLANG','#774932','#ffe6b8'],
      ['远大 · 都市风景','YUANDA    /    DUSHI','#56493d','#f3e0c5']
    ];
    rows.forEach(([main,sub,bg,fg],k)=>{
      const y=128*k;rect(0,y,512,128,bg);
      for(let v of [12,113])rect(21,v+y,470,2,fg);
      words(main,256,y+48,k?384:301,56,fg,true);words(sub,256,y+94,328,22,fg,false)
    })
  }else{
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const x=128*i,y=128*j,k=(31*i+43*j+17*i*j)%23;
      rect(x,y,128,128,'#65503c');rect(x,y+16,128,95,'#463e3b');
      rect(x,y+14,12,98,'#b29269');rect(x+11,y+13,5,101,'#836142');
      const colors=['rgba(56,65,76,.59)','rgba(102,133,144,.55)','rgba(69,90,98,.54)','rgba(109,138,146,.68)'];
      for(let a=0;a<3;a++){
        const u=x+18+36*a;
        g.clearRect(u,y+19,33,87);rect(u,y+19,33,87,colors[(k+a)%4]);
        rect(u,y+19,33,6,'rgba(49,42,39,.38)');rect(u,y+32,33,2,'#62544b');
        if((k+a*7)%8===2)for(let r=0;r<5;r++)rect(u+1+r*5,y+24,4,71,r%2?'#ddcbaa':'#c3ad8b')
      }
      if(k%4===2){
        rect(x+81,y+82,32,17,'#b88b63');rect(x+78,y+81,38,4,'#965f48');
        rect(x+82,y+72,29,10,'#617544');rect(x+84,y+67,14,7,'#8a9954');rect(x+105,y+74,13,8,'#456345')
      }
      rect(x,y+72,128,35,'rgba(41,42,44,.23)');
      for(let u=0;u<8;u++)rect(x+16*u,y+73,2.5,35,'#403a36');
      rect(x,y+70,128,3.75,'#392e29');rect(x,y+70,128,1.25,'#ad9980');
      rect(x,y+94,128,2,'#5b4b42');
      rect(x,y+106,128,16,'#ece1ca');rect(x,y+112,128,9,'#d6c9af');
      rect(x,y+105,128,4,'#fff6e1');rect(x,y+121,128,3,'#b2997a');
      rect(x,y+124,128,4,'#665342')
    }
  }
  g.restore();return true
}
// Bamboo Island and the south landing. All positions come from survey 52 in
// east/south pixels, building sections and decorations are in game metres.
const ZhuSouth=(()=>{
  const scale=refPoints[52][2],P=(x,z)=>gp(52,x,z),sides=[-1,1];
  const warm=0xffdcad,stone=0xd2c7b5,ink=0x27343b,milk=0xf1ebdb,iron=0x475668,ivory=0xecdebc;

  // These streets are outside the arterial RoadReal.clearLane list. Protect these
  // right-of-ways together with the adjacent driveways in the Yuanda block.
  const paths=[
    [[1028,644],[1027.47,612],[1029.03,588],[1022.67,571],[1029.34,556.82],[1046.3,545.76],
      [1077.29,533.7],[1118.55,496.2],[1159.72,454.16],[1191.54,437.13],[1217.58,433.3],[1223.8,425.51],
      [1225.22,413.66],[1237.15,383.66],[1263.35,369.79],[1293.84,375.66],[1322.55,385.6],[1335.51,396.5],[1345.37,411.16]],
    [[1226.26,554],[1192.73,538.31],[1151.32,541.26],[1133.83,552.4],[1128.6,579.42],[1128.91,607.88],[1123.35,641.05]],
    [[1240.23,529.35],[1265.38,544.39],[1288.7,570.97],[1312.74,580.5],[1339.92,589.89],[1349.22,604.38],[1349.38,628.17],[1343.2,652.13],[1336.21,671.71]],
    [[1178.41,660.66],[1194.61,672.22],[1223.58,707.91],[1220.04,733.47],[1215.68,761.61],
      [1201.76,778.92],[1172.85,799.2],[1132.41,815.6]],
    [[1336.21,671.71],[1321.78,701.22],[1310.16,717.19],[1294.88,730.12],[1281.35,749.48],
      [1275.9,783.68],[1273.9,822.31],[1268.64,850.71],[1254.42,891.93]]
  ];
  const service=[
    [[1360.7,401.72],[1370.47,420],[1377.84,430.36],[1388,438],[1451,464]],
    [[1108.3,827.74],[1104,840],[1085,888],[1088,978]]
  ];
  function surveyStrips(data,margin){
    return data.flatMap(line=>line.slice(1).map(([x,z],i)=>{
      const [x0,z0]=P(...line[i]),[x1,z1]=P(x,z),dx=x1-x0,dz=z1-z0,L=hypot(dx,dz);
      return {x:(x1+x0)*.5,z:(z1+z0)*.5,w:L+margin*.57,d:margin*2,co:dx/L,si:-dz/L}
    }))
  }
  const corridors=[...surveyStrips(service,8.09),...surveyStrips(paths,4.887)];
  const lawn={x:gx(52,1346),z:gz(52,793),w:84.52*scale,d:102.38*scale,rot:0,co:1,si:0};
  function fits(x,z,w,d,r,pad){
    const box={x,z,w,d,rot:r,co:cos(r),si:sin(r)};
    if(!boxesClear(box,lawn,1.39)||corridors.some(o=>!boxesClear(box,o,pad)))return false;
    return freePlot(x,z,w,d,r,pad,5.479)
  }
  function siteAt(px,pz,w,d,r,pad=3.478){
    const [u,v]=P(px,pz);
    if(fits(u,v,w,d,r,pad))return [u,v];
    // Fit to the nearest open building bay if the curved road surface or a
    // neighbouring parcel has moved slightly since the aerial registration.
    for(let R of [2.64,5.537,8.329,11.19])for(let i=0;i<12;i++){
      const a=i*TAU/12,x=u+R*sin(a),z=v+R*cos(a);
      if(fits(x,z,w,d,r,pad))return [x,z]
    }
    return null
  }
  function available(x,z,R=.637,h=4.41,keep=true){
    const box={x,z,w:2*R,d:2*R,rot:0,co:1,si:0};
    return boxesClear(box,lawn,.175)&&!(keep&&corridors.some(o=>!boxesClear(box,o,.453)))&&
      !ranStep(x,z)&&RoadReal.clearLane(x,z,R+1.097)&&!obAt(x,.048,z,R,h)
  }
  const skin=k=>k<0?451:k>3?450:452+(3-k)/8192;
  const rows=[
    // Qi Sheng faces the head of the bridge.
    [[1,1004.51,598.7,62.5,17.934,18,1.54],[2,1062.654,574.3,61.626,18.422,20,-.457],[3,1060.144,620.59,54.64,17.779,19,.013]],
    // Roughly 17 to 32 residential floors along the Jin River.
    [[4,1062.82,512.11,45.136,22.948,17,.699],[5,1117.45,459.16,44.893,23.862,23,.74],
      [6,1157.88,420.41,44.495,23.653,27,.741],[7,1196.38,396.17,37.542,23.081,30,.327],
      [8,1253.57,404.86,35.131,25.515,32,-.269],[1,1251.942,450.3,36.468,23.566,26,.763],
      [2,1217.12,479.19,43.68,23.593,30,-.358],[3,1169.618,483.54,42.378,23.91,32,-.415]],
    [[36,1155.266,516.896,90.283,18.747,18,-.138],[37,1105.16,586.24,67.112,19.249,18,1.416]],
    [[28,1233.63,663.42,45.968,16.848,11,-.374],[29,1285.922,682.56,43.88,17.182,11,-.373],
      [30,1263.45,717.9,48.778,16.381,11,-.406],[31,1193.904,703.726,37.268,16.132,11,-.402],
      [32,1178.79,725.74,44.827,16.138,11,-.476],[33,1244.89,752.81,38.867,16.332,11,-.463],
      [34,1220.774,800.19,52.282,16.823,11,-.489],[35,1160.879,757.658,39.661,17.128,11,-.466]],
    // Only the north edge of the first phase is within this survey.
    [[1,1116.133,870.433,28.61,16.166,9,.091],[2,1118.114,892.269,34.168,14.977,7,.19],
      [3,1121.29,917.6,35.626,14.689,7,.203],[4,1161.446,830.276,35.747,17.377,9,-.551],
      [5,1207.51,843.433,41.692,17.143,9,-.412],[6,1246.74,847.17,26.789,15.039,9,1.268],
      [7,1166.98,879.15,32.662,14.876,7,-.478],[8,1213.84,904.751,48.748,16.815,9,-.468],
      [9,1172.35,910.819,33.29,14.677,7,-.434]]
  ];
  const towers=[
    [1,38,1155.816,606.179,31.088,34.312,33,.283],[1,39,1173.898,566.18,31.572,34.429,33,.312],
    [2,40,1314.298,471.66,30.71,32.12,31,.79],[2,41,1355.38,455.39,32.882,31.678,32,-.076],
    [2,42,1381.819,487.233,32.599,30.969,32,-.252],[2,43,1368.813,525.56,32.785,31.831,33,.362],
    [2,44,1336.149,551.85,30.665,34.073,32,.626],[2,45,1306.014,535.725,30.394,32.964,31,1.025],
    [2,46,1287.82,508.3,30.436,32.28,32,.665]
  ];
  const blocks=['齐盛艺境','育才竹岛','远大 · 优悠风景','远大 · 都市风景二期','远大 · 都市风景北街'];

  function detail(b,f,o,u,y,r,w,h,d,c,t=4,U=1,V=1,B=street,da=0,rx=0,rz=0){
    const [x,z]=f.pt(u,r);band(b,o,x,y,z,w,h,d,c,t,f.a+da,rx,rz,U,V,B)
  }
  function frontSign(b,f,l,u,y,r,w,h,k){
    const o=f.put(l,'trim',u,y,r,w+.279,h+.247,.328,k===0?0x604332:0x2d3839,4);
    detail(b,f,o,u,y,r+.18,w,h,.091,0xffffff,skin(k),1,k<0||k>3?1:.25,stat);
    f.light(o,u,y+h*.5+.102,r+.12,w+.278,.084,.266,0xffe2a6,0xffcf70);
    return o
  }
  function squarePillar(b,f,l,u,r,y,h,w,c){
    const o=f.put(l,'core',u,y+h*.5,r,w,h,w,c,48,1,h/3.6);
    f.trim(o,u,y+.263,r,w+.268,.524,w+.28,0x6c5f52,48);
    f.trim(o,u,y+h-.284,r,w+.176,.362,w+.173,ivory,48);
    detail(b,f,o,u,y+.546,r,w+.303,.091,w+.303,0xa38459,5);
    return o
  }
  function arcade(b,f,u,l,w,h,k,trim=0x685a49){
    const o=f.put(l,'wall',u,h*.5,-.252,w+.026,h,.499,0xb5c9d4,391,1,.519);
    f.trim(o,u,h-.509,.089,w+.031,1.016,.766,trim,48);
    f.trim(o,u,h-1.067,.669,w+.03,.178,1.514,ink,4);
    const t=[126,127,112,154,103,104][k%6];
    detail(b,f,o,u,h-.525,.497,min(w*.791,5.193),.736,.121,0xffffff,t,1,1,stat);
    f.trim(o,u-w*.5+.121,h*.478,.046,.266,h*.956,.65,0xb0a495,48);
    detail(b,f,o,u,h-1.176,1.234,w-.258,.056,.152,warm,7);
    if(k%2===0)detail(b,f,o,u,1.256,.099,1.587,2.536,.206,0x64818f,6);
    return o
  }
  function crown(b,q,l,y,w,d,tile=0x917458){
    const slab=blockAt(b,l,'trim',q,y+.881,-d*.149,7.719,1.803,5.545,tile,48);
    band(b,slab,q,y+1.846,-d*.149,8.242,.226,6.034,milk,48);
    for(let k=0;k<2;k++)band(b,slab,q+1.783*(k?1:-1),y+1.093,-d*.149+2.799,2.482,.896,.143,iron,58);
    if(w>30)blockAt(b,l,'trim',-w*.316,y+.823,d*.177,4.613,1.713,2.941,0x899796,58);
    return slab
  }
  function unbroken(a,box){
    const b=this;
    for(const s of sides){
      const [x,z]=worldPair(b,b.w*.336*s,0);
      box(a,x,b.H*.5,z,2.047,b.H+.141,b.d+.991,b.rot,b.frame)
    }
  }
  function slabHome(i,name,x,z,w,d,n,r,k){
    const q=i===0,island=i===1,H=3.071*n+.431,
      b=site(name,x,z,w,d,H,ceil(n/6),r,'house'),L=b.levels-1;
    const skin=island?412:413,base=q?0x826248:island?0x6b5145:0xae8052,
      trim=q?0xe0ceac:island?(k%2?0xad9482:0xa08d80):0xeac89b,
      tint=q?0xfffaf1:island?(k%3?0xe3d4cd:0xece0d2):0xffe2bf;
    b.tex=skin;b.tint=tint;b.frame=trim;b.storeys=n;b.skyTrim=unbroken;
    for(let l=0;l<=L;l++){
      const n0=round(l*n/b.levels),n1=round((l+1)*n/b.levels),h=(n1-n0)*H/n,y=n0*H/n,level=n1-n0;
      blockAt(b,l,'core',0,y+h*.5,0,6.328,h,4.616,trim,48);
      if(l===L||l%2)horizontalSlab(b,l,y+h-.173,w+.344,d+.434,trim,48,16.57,.343);
      for(let j=0;j<4;j++){
        const f=streetSide(b,j),N=ceil(f.len/(island?15.8:16.366)),W=f.len/N;
        for(let t=0;t<N;t++){
          const u=(t+.5-N*.5)*W,corr=j%2===0,store=!l&&q&&((k===1&&j===2)||(k===3&&j===0));
          if(store){
            for(let s of sides)arcade(b,f,u+s*W*.25,0,W/2,3.493,t+k+(s>0?1:0))
          }
          const low=store?3.493:0,vh=h-low,baseY=y+low+vh*.5;
          const o=towerStrip(f,l,'wall',u,baseY,W,vh,skin,level-(store?1:0),q?3.488:3.22,tint);
          if(t===0||corr){
            const post=corr?(t===0?.987:1.347):.788;
            f.trim(o,u-W/2+post*.5,baseY,.113,post,vh,.919,corr?trim:base,48);
            if(corr&&island)f.trim(o,u-W/2+post*.5,baseY,.611,post*.551,vh,.204,base,48)
          }
          if(!l&&!store){
            f.trim(o,u,.423,.066,W+.022,.856,.633,base,48);
            if(j===0&&t===(N>>1)){
              f.trim(o,u,1.478,.215,3.872,2.978,.405,0x554231,48);
              f.trim(o,u,1.32,.418,3.168,2.663,.113,0x8a9a98,6);
              f.trim(o,u,3.054,.932,5.31,.37,2.618,trim,48);
              detail(b,f,o,u,2.87,1.88,4.276,.151,.227,warm,7)
            }
          }
          if(corr){
            const x=u+(t%2?-1:1)*W*.147;
            f.trim(o,x,baseY,.406,3.126,vh,1.131,trim,48);
            detail(b,f,o,x,baseY,.994,2.617,vh,.144,tint,skin,.25,(level-(store?1:0))/4,stat);
            if(j===0&&(!l||l===L)||island&&j===2&&k<7){
              for(let m=store?1:0;m<level;m++){
                const Y=y+h*(m+1)/level;
                detail(b,f,o,x,Y-.118,.944,3.41,.222,1.181,milk,48)
              }
            }
          }else if(t===N-1){
            f.trim(o,u+W/2-1.864,baseY,.083,3.932,vh,.702,trim,48);
            if(island)f.trim(o,u+W/2-1.457,baseY,.527,.987,vh,.407,base,48)
          }
          if(l===L||island&&l===0){
            f.trim(o,u,y+h-.382,.246,W+.081,.792,1.618,base,48);
            f.trim(o,u,y+h-.186,.389,W+.088,.244,1.838,trim,48)
          }
        }
      }
    }
    crown(b,0,L,H,w,d,base);
    if(island){
      for(let s of sides){
        const v=blockAt(b,L,'trim',s*w*.311,H+1.198,.11,4.529,2.417,d*.587,trim,48);
        band(b,v,s*w*.311,H+2.511,.11,5.378,.213,d*.589+.647,base,48)
      }
    }
    return b
  }
  function hotel(){
    const w=51.275,d=23.611,H=20.764,r=.667,pt=siteAt(1300.12,410.27,w,d,r);
    if(!pt)return;
    const b=site('瑞庭竹岛酒店',...pt,w,d,H,3,r,'house'),
      glass=0xaaccd8,stone=0xddcdaf,board=0x754437,amber=0xecad4a,lg=5.924,rise=(H-lg)/4;
    b.tex=184;b.tint=0xbbcbd0;b.frame=stone;b.storeys=5;
    for(let l=0;l<3;l++){
      const y=l?lg+(l-1)*rise*2:0,h=l?rise*2:lg;
      blockAt(b,l,'core',0,y+h*.5,-5.023,6.076,h,3.781,stone,48);
      horizontalSlab(b,l,y+h-.166,w+.495,d+.495,stone,48,10.88,.316);
      for(let j=0;j<4;j++){
        const f=streetSide(b,j),N=j%2===0?7:3,W=f.len/N;
        for(let m=0;m<N;m++){
          const u=(m+.5-N*.5)*W,middle=j===0&&m===3;
          if(!l&&middle){
            for(let s of sides){
              const side=f.put(0,'wall',u+s*2.597,h*.5,-.263,2.15,h,.475,glass,391,.347,.5);
              f.trim(side,u+s*1.648,h*.5,.122,.288,h,.482,amber,5);
              f.trim(side,u+s*2.608,1.524,.111,1.84,2.969,.265,0x75a58c,6);
              f.trim(side,u+s*1.576,1.232,.404,.09,1.073,.096,ivory,5)
            }
            const o=f.put(l,'lintel',0,(h+3.047)*.5,-.163,3.142,h-3.047,.348,glass,391,.5,.5);
            f.trim(o,0,3.247,.15,W,.253,.516,amber,5);
            f.light(o,0,3.069,.233,3.129,.061,.269,0xfff8d6,0xffedb2);
            continue
          }
          const panel=middle||j===0&&(m===0||m===6),plinth=!l&&j===0&&(m===2||m===4),
            o=f.put(l,'wall',u,y+h*.5,-.239,W+.023,h,.49,l?glass:plinth?stone:0xb4cccf,
             plinth?48:391,l?.686:.729,l?1:.5);
          if(plinth){
            for(let s of sides)for(let z=0;z<2;z++){
              f.trim(o,u+s*1.774,1.13+z*3.567,.058,2.229,1.153,.177,0x664a36,51);
              for(let t=0;t<4;t++)f.trim(o,u+s*1.774,.726+t*.26+z*3.567,.157,2.211,.094,.154,0xb58654,5)
            }
          }else if(l&&!panel)for(let k=0;k<2;k++){
            const Y=y+k*rise;
            f.trim(o,u,Y+.476,.167,W+.022,.946,.548,(k+l)%2===0?board:amber,48);
            f.trim(o,u,Y+.961,.311,W+.081,.121,.511,0x5f4c3c,4);
            f.trim(o,u,Y+rise-.548,.147,W+.031,.327,.527,0xd9b171,5)
          }
          const strip=panel?0xb4bfc1:stone;
          f.trim(o,u-W*.5+.142,y+h*.5,.202,.344,h,.792,strip,48);
          if(l===2){
            f.trim(o,u,H-.25,.17,W+.144,.53,1.557,board,48);
            f.trim(o,u,H+.086,.228,W+.106,.187,1.946,stone,48)
          }
          if(!l)f.trim(o,u,.297,.152,W+.039,.608,.609,0x79543e,48)
        }
      }
    }
    const f=streetSide(b,0);
    // A warm lantern portico frames an open entrance and a furnished lobby.
    const canopy=f.put(0,'trim',0,5.355,3.498,12.98,1.376,6.78,0xa78361,48);
    for(let s of sides){
      squarePillar(b,f,0,s*5.744,6.148,0,4.763,.812,stone);
      f.light(canopy,s*6.499,5.352,3.562,.072,.946,6.541,0xffdf8b,0xffb947);
      for(let i=0;i<4;i++)detail(b,f,canopy,s*(i+1)*1.254,5.36,6.955,.069,1.015,.128,0xca9b57,5)
    }
    f.light(canopy,0,5.363,6.882,12.951,.944,.069,0xffe398,0xffb947);
    f.trim(canopy,0,4.652,3.523,12.882,.157,6.832,milk,48);
    f.trim(canopy,0,4.559,3.598,8.184,.117,5.131,0x987653,48);
    f.light(canopy,0,4.446,3.572,6.348,.115,1.162,0xfff2cc,0xffd897);
    frontSign(b,f,0,0,7.169,6.361,10.557,2.011,-1);
    frontSign(b,f,2,0,H+1.688,-.463,16.738,3.087,-1);
    for(let s of sides){
      const side=squarePillar(b,f,0,s*4.47,-5.479,0,lg-.265,.523,stone);
      f.light(side,s*4.47,lg-.286,-4.156,.21,.096,5.381,0xffffe3,0xffdd9b);
      areaBench(b,s*5.836,7.212,-s*HPI,'瑞庭竹岛酒店 · 大堂椅');
      areaBench(b,s*5.836,3.71,-s*HPI,'瑞庭竹岛酒店 · 大堂椅')
    }
    const desk=blockAt(b,0,'bench',0,.592,-.896,5.677,1.176,.873,0x7f553a,51);
    band(b,desk,0,1.234,-.905,5.92,.116,1.087,ivory,48);
    band(b,desk,0,.91,-.472,5.493,.064,.089,warm,7);
    band(b,desk,1.535,1.525,-.734,.843,.476,.137,ink,4);
    frontSign(b,f,0,0,2.573,-14.611,5.685,1.224,-1);
    for(let s of sides){
      const t=blockAt(b,0,'bench',s*9.031,.427,7.177,2.169,.899,3.872,0x7c4a36,48);
      band(b,t,s*9.031,1.171,7.177,1.98,.672,3.537,0x526e39,52);
      for(let k=0;k<4;k++)band(b,t,s*9.031,1.528,5.841+k*.88,1.538,.176,.621,0xbf7250,52);
      for(let k=0;k<3;k++){
        const o=blockAt(b,0,'trim',s*8.312,lg-.336,7.333-k*6.786,7.149,.212,.852,0x674b39,48);
        band(b,o,s*8.312,lg-.486,7.333-k*6.786,6.899,.089,.688,warm,7)
      }
    }
    crown(b,0,2,H,w,d,stone)
  }
  // Two clusters of rounded residential towers south of the river. Four
  // projecting stacks of balconies curl around a shared central stair core.
  function shell(w,d,phase,N){
    return Array.from({length:N},(_,j)=>{
      const t=(j+.5)*TAU/N,r=.466+.035*cos(4*t+phase);
      return [w*r*sin(t),d*r*cos(t)]
    })
  }
  function distant(a,box){
    a.length=0;
    const {w,d,H,x,z,phase,tint,frame,storeys}=this,P=shell(w,d,phase,12);
    for(let j=0;j<P.length;j++){
      const [u,v]=P[j],[U,V]=P[(j+1)%P.length],len=hypot(u-U,v-V),r=atan2(v-V,U-u);
      box(a,x+(u+U)*.5,H*.5,z+(v+V)*.5,len+.184,H,.373,r,tint,453,.5,storeys/4)
    }
    for(let k=0;k<3;k++)box(a,x,H-.253,z,w*.912,.58,d*.446,k*PI/3,frame);
    box(a,x,H+.911,z-2.52,8.4,1.879,5.64,0,0xbdad8e)
  }
  function lobedTower(i,k,x,z,w,d,n,phase){
    const name=(i===1?'远大 · 优悠风景':'远大 · 朗朗风景')+' · '+k+'栋',
      H=3.029*n+.658,P=shell(w,d,phase,24),b=site(name,x,z,w,d,H,5,0,'house'),
      L=b.levels-1,earth=i===1?0x9d7256:0x856249,frame=i===1?0xf7e9cc:0xf0e0c5;
    b.tex=453;b.tint=i===1?0xfff9ec:0xfffdf7;b.frame=frame;b.storeys=n;b.phase=phase;b.skyTrim=distant;
    for(let l=0;l<=L;l++){
      const a=round(l*n/b.levels),m=round((l+1)*n/b.levels)-a,y=a*H/n,h=m*H/n;
      blockAt(b,l,'core',0,y+h*.5,0,6.488,h,5.926,0x9b876f,48);
      if(l===L)cutSlab(b,l,P,H-.323,3.772,.343,0xc7bbab,48);
      for(let j=0;j<P.length;j++){
        const f=TianfuSky.ribbonSide(b,P[j],P[(j+1)%P.length]),W=f.len,
          o=towerStrip(f,l,'wall',0,y+h*.5,W+.079,h,453,m,3.864,b.tint,.492,-.227);
        if(l===L){
          f.trim(o,0,H-.324,-1.126,W+.841,.387,3.464,frame,48);
          f.trim(o,0,H+.085,.006,W+.207,.393,.319,ivory,48)
        }else f.trim(o,0,y+h-.277,.214,W+.249,.24,.693,frame,48);
        if((j+3)%6===0)f.trim(o,0,y+h*.5,.108,.616,h,.555,earth,48);
        if(!l){
          f.trim(o,0,.317,.107,W+.141,.638,.481,earth,48);
          for(let j=1;j<=3;j++)detail(b,f,o,0,H*j/n-.272,.219,W+.338,.296,.704,frame,48);
          if(j===(i===1?5:23)){
            f.trim(o,0,1.347,.203,3.171,2.726,.416,ink,4);
            f.trim(o,0,1.316,.431,2.863,2.675,.122,0x8699a4,6);
            f.trim(o,0,2.897,.858,4.772,.287,2.641,earth,48);
            f.light(o,0,2.741,1.968,4.426,.054,.227,0xffebcd,0xffca79)
          }
        }
      }
    }
    crown(b,0,L,H,w,d,earth);
    return b
  }
  function rounds(){
    for(let [i,j,u,v,w,d,h,r] of towers){
      const pos=siteAt(u,v,w,d,0);if(pos)lobedTower(i,j,...pos,w,d,h,r)
    }
  }
  // Short shops facing the boulevard and the old Chengren road make the
  // taller housing behind them legible at pedestrian height.
  const corners=[
    ['齐盛艺境 · 底商',983.09,605.732,39.168,11.458,-1.556,0],
    ['朗朗风景 · 街角商铺',1269.71,608.593,76.686,19.372,-.195,2],
    ['朗朗风景 · 茶铺里',1234.52,582.214,46.114,12.534,-2.104,2],
    ['都市风景 · 邻里店',1201.16,746.251,32.363,10.681,.712,3]
  ];
  function venues(){
    for(let [title,u,v,w,d,r,k] of corners){
      const pt=siteAt(u,v,w,d,r,2.36);if(!pt)continue;
      const H=k===2?10.657:8.467,b=site(title,...pt,w,d,H,2,r,'house'),base=4.217,
        wall=k===0?0xb29c76:k===3?0xc2ac91:0xbe8858,edge=k===3?0x68584a:0x6c4737;
      b.tex=184;b.tint=0xc8d6da;b.frame=wall;b.storeys=k===2?3:2;
      for(let l=0;l<2;l++){
        const y=l?base:0,h=l?H-base:base;
        horizontalSlab(b,l,y+h-.162,w+.519,d+.487,wall,48,14.51,.302);
        for(let j=0;j<4;j++){
          const f=streetSide(b,j),N=ceil(f.len/(j===0?6.656:9.717)),W=f.len/N;
          for(let t=0;t<N;t++){
            const q=(t+.5-N*.5)*W;
            if(!l&&j===0){arcade(b,f,q,0,W,base,k+t,t%3===2?0x3e574d:edge);continue}
            const o=f.put(l,'wall',q,y+h*.5,-.226,W+.026,h,.482,l?0xd3dfdd:0x9b917e,
              l?391:48,W/9.655,k===2&&l?1:.527);
            f.trim(o,q-W*.5+.238,y+h*.5,.129,.497,h,.621,wall,48);
            f.trim(o,q,y+.257,.114,W+.068,.526,.732,k===2?edge:wall,48);
            if(l){
              f.trim(o,q,H-.328,.089,W+.062,.686,1.016,edge,48);
              f.trim(o,q,H+.148,.218,W+.069,.254,1.187,ivory,48);
              if(!j)f.light(o,q,H-.721,.42,W-.483,.089,.294,0xffeabd,0xffb261)
            }
          }
        }
        blockAt(b,l,'core',.072,y+h*.5,0,3.293,h,2.378,wall,48)
      }
      frontSign(b,streetSide(b,0),1,0,H+1.151,-.422,9.266,1.765,k);
      crown(b,-w*.135,1,H,w,d,edge)
    }
  }
  const arches=[
    [0,'齐盛艺境',1027.717,627.28,.0167],
    [4,'育才竹岛',1328.42,390.56,.873],
    [1,'优悠风景',1126.082,624.753,-.166],
    [2,'朗朗风景',1252.33,536.574,1.031],
    [3,'都市风景东',1189.88,668.843,.941],
    [3,'都市风景南',1259.443,877.302,-.332]
  ];
  function gates(){
    for(let [k,title,x,z,r] of arches){
      const bamboo=k===4,w=bamboo?21.616:19.527,H=bamboo?5.962:5.453,
        b=site(title+' · 门楼',...P(x,z),w,4.794,H+1.727,1,r,'gate'),
        f=streetSide(b,0,w,0),bronze=bamboo?0x385343:k===2?0x794530:0x604331,
        top=bamboo?0x3c524c:0x6c5445;
      for(let s of sides){
        const side=s*7.637;
        for(let v of sides)squarePillar(b,f,0,side,v*1.519,0,H,.846,0xcab899);
        const rail=f.put(0,'wall',side,1.863,0,.457,3.718,2.884,bronze,51);
        f.trim(rail,side-s*.24,1.992,0,.105,3.069,2.221,0xb4c5c3,391);
        f.light(rail,side-s*.28,3.742,0,.235,.087,2.437,0xffeca5,0xffb564);
        f.trim(rail,side+s*.926,.311,0,1.079,.638,3.677,0x786f5b,48);
        f.trim(rail,side+s*.926,.761,0,1.018,.412,3.544,k%2?0x607437:0x556945,52);
        const a=s===1?f:streetSide(b,2,w,0);
        frontSign(b,a,0,0,H+.718,2.408,bamboo?9.393:8.663,bamboo?1.697:1.357,k)
      }
      const o=f.put(0,'trim',0,H+.589,0,w-.584,1.212,4.35,bronze,48);
      f.trim(o,0,H+1.31,0,w,.329,4.978,top,48);
      f.trim(o,0,H-.059,0,w-.152,.192,4.724,stone,48);
      for(let s of sides){
        f.trim(o,0,H+.238,s*2.222,w-.323,.131,.132,0xba9761,5);
        f.light(o,0,H-.186,s*1.979,14.378,.089,.141,0xffebbe,0xffbc72);
        for(let j=0;j<5;j++)detail(b,f,o,s*(5.083+j*.678),H+.592,0,.198,1.398,4.535,top,48)
      }
      for(let s of sides){
        if(k===0){
          const cap=f.put(0,'trim',s*7.593,H+1.745,0,3.171,.699,4.61,stone,48);
          f.trim(cap,s*7.593,H+2.18,0,3.578,.232,4.84,top,48);
          for(let v of sides)f.light(cap,s*7.593,H+1.811,v*2.34,2.361,.109,.112,warm,0xffba52)
        }else if(k===1&&s>0){
          for(let t=0;t<4;t++){
            const width=w-2.077-t*3.17;
            f.trim(o,0,H+1.458+.224*t,0,width,.269,4.73-.306*t,0xb89466,48);
            f.light(o,0,H+1.423+.222*t,2.388-.149*t,width-.331,.057,.069,warm,0xffbc74)
          }
        }else if(k===2){
          const cap=f.put(0,'trim',s*7.641,H+2.231,0,2.065,1.696,3.926,bronze,48);
          for(let v of sides)f.light(cap,s*7.641,H+2.226,v*1.996,.618,1.198,.096,warm,0xffbc69);
          f.trim(cap,s*7.641,H+3.209,0,2.361,.226,4.237,top,48)
        }else if(k===3){
          f.trim(o,s*8.371,H+1.738,0,3.628,.481,4.96,stone,48);
          band(b,o,s*3.871,H+1.788,0,8.143,.442,4.646,0x7a4337,49,0,0,-s*.089)
        }
      }
      if(bamboo)for(let s of sides){
        const t=blockAt(b,0,'trim',s*5.695,H+1.659,0,9.382,.472,4.34,top,48);
        band(b,t,s*5.788,H+2.266,.013,10.994,.478,4.736,top,49,0,0,s*.124)
      }
    }
  }
  function layout(){
    for(let [i,sites] of rows.entries())for(let [j,u,v,w,d,h,r] of sites){
      const pos=siteAt(u,v,w,d,r);if(!pos)continue;
      const name=blocks[i]+' · '+j+'栋';
      if(i<3)slabHome(i,name,...pos,w,d,h,r,j);
      else neighborhoodHome(name,...pos,w,d,h,r,{kind:'house',skin:i===3||j%3===1?413:412,
        roof:i===4?(j%2?0x835446:0x785548):0,frame:i===3?0xd5b38d:0xc0a985,tint:i===3?0xffe7c1:0xfff7e9})
    }
  }
  function lookOut(){
    const b=site('锦江绿道 · 竹影亭',...P(1307,306),22.31,22.31,10.88,1,0,'park'),
      roof=0x2b5050,shade=0x345453,cedar=0x825234,dark=0x503627,gold=0xd9b471,
      rise=r=>5.813+3.853*(1-r/9.746)**2+.222*max(0,r-8.814);
    for(let j=0;j<8;j++){
      const angle=j*TAU/8,ax=sin(angle),az=cos(angle),
        edge=angle+PI/8,cx=sin(edge),cz=cos(edge),R=8.44;
      const o=blockAt(b,0,'core',cx*R,2.553,cz*R,.432,5.102,.432,cedar,51,edge);
      band(b,o,cx*R,.267,cz*R,.794,.548,.796,0xb5a895,48,edge);
      for(let k of [0,1,2]){
        const r=R+.27*k;
        band(b,o,cx*r,4.332+.355*k,cz*r,1.142+.523*k,.385,1.137+.616*k,k%2?0x617e6f:dark,51,edge)
      }
      band(b,o,cx*R,.604,cz*R,.48,.127,.48,gold,5,edge);
      const fr=blockAt(b,0,'trim',ax*7.792,4.796,az*7.792,6.481,.574,.816,cedar,51,angle);
      band(b,fr,ax*7.78,4.586,az*7.78,6.528,.103,.857,gold,5,angle);
      const A=[-az+ax*8.942,ax+az*8.942],E=[az+ax*8.942,-ax+az*8.942],e=TianfuSky.ribbonSide(b,A,E);
      for(let k of sides){
        e.trim(fr,k*2.719,4.752,.13,.08,1.945,.08,dark,4);
        e.trim(fr,k*2.719,3.816,.13,.747,.193,.723,0x864623,51);
        e.light(fr,k*2.719,3.435,.13,.639,.637,.619,0xffe4a8,0xffaa49);
        e.trim(fr,k*2.719,3.043,.13,.736,.135,.71,dark,51);
        e.trim(fr,k*2.719,2.788,.13,.091,.406,.093,0xb24123,4)
      }
      const roofPart=blockAt(b,0,'trim',ax*6.258,6.231,az*6.258,4.139,.365,6.363,shade,49,angle);
      for(let k=0;k<9;k++){
        const a=9.83*k/9,t=9.83*(k+1)/9,r=(a+t)*.5,y=(rise(a)+rise(t))*.5,
          A=atan2(rise(a)-rise(t),t-a),D=hypot(rise(a)-rise(t),t-a);
        band(b,roofPart,ax*r,y,az*r,t*.841+.137,.366,D+.084,j%2?roof:shade,49,angle,A,0,2,.491)
      }
      band(b,roofPart,ax*9.847,5.956,az*9.847,8.258,.298,.326,dark,51,angle);
      band(b,roofPart,ax*9.922,6.096,az*9.922,8.292,.091,.326,gold,5,angle);
      for(let k=0;k<5;k++){
        const u=k*1.966,v=(k+1)*1.966,r=(u+v)*.5/cos(PI/8),y=.295+(rise(u)+rise(v))*.5,
          D=(v-u)/cos(PI/8),dy=rise(u)-rise(v);
        band(b,roofPart,cx*r,y,cz*r,.34,.277,hypot(D,dy)+.13,0x244448,49,edge,atan2(dy,D))
      }
      if(j%2===1){
        areaBench(b,ax*6.414,az*6.414,angle+PI,'竹影亭 · 长椅');
        band(b,fr,ax*7.823,.939,az*7.823,6.237,.151,.201,cedar,51,angle);
        for(let n=-2;n<=2;n++)band(b,fr,ax*7.823+n*az*1.131,.418,az*7.823-n*ax*1.131,.135,.864,.135,dark,51,angle)
      }
    }
    const cap=blockAt(b,0,'trim',0,9.855,0,1.783,.734,1.783,shade,49,PI/8);
    band(b,cap,0,10.375,0,1.133,.408,1.133,gold,5,PI/8);
    band(b,cap,0,10.844,0,.632,.584,.632,shade,49,PI/8);
    for(let k of sides){
      const sign=streetSide(b,k>0?0:2,b.w,15.942);
      frontSign(b,sign,0,0,4.612,.373,4.649,1.412,4)
    }
    return b
  }
  function trellis(x,z,a,k){
    const w=21.283,d=10.117,wood=0x826044,top=0x574531,leaf=0x557535;
    const b=site('锦江绿道 · 竹廊 '+k,...P(x,z),w,d,4.697,1,a,'park');
    const f=streetSide(b,0,w,0);
    for(let s of sides){
      const o=f.put(0,'trim',0,3.846,4.186*s,w,.468,.683,wood,51,5);
      f.trim(o,0,3.536,4.186*s,w-.167,.163,.488,top,51);
      f.light(o,0,3.524,3.943*s,w-1.257,.074,.069,0xffe3bd,0xffcb79);
      for(let j of [-1,0,1])squarePillar(b,f,0,j*8.581,s*4.242,0,3.75,.358,wood);
      for(let j of sides)areaBench(b,j*4.371,s*3.957,s>0?PI:0,'锦江绿道 · 竹廊木椅');
      for(let j of [-1,0,1]){
        f.trim(o,j*7.102,4.493,4.453*s,6.957,.516,1.214,k+j===2?0x678c36:leaf,52);
        f.trim(o,j*7.11+.372,4.23,5.018*s,.976,1.038,.541,0x74a342,52)
      }
    }
    for(let j=-7;j<=7;j++)blockAt(b,0,'trim',j*1.442,4.229,0,.362,.322,10.798,wood,51,0,1,4)
  }
  function park(){
    lookOut();
    trellis(1281,334,.178,1);
    trellis(1363.274,345.017,-.292,2);
    trellis(1181,355,.678,3)
  }
  // Keep the centre of the player's construction plot and its approach open.
  const extraClear=surveyStrips([
    [[1274,793],[1306,793]],[[1300.12,410.27],[1314.56,428.59]],
    [[1307,287],[1307,320]],[[1208,334],[1206,354]],
    [[1084,825],[1096,846]],[[1172,661],[1182,672]]
  ],5.37);
  function openSpace(){
    const plots=parcels.filter(o=>o.x>gx(52,918)&&o.x<gx(52,1502)&&o.z>gz(52,247)&&o.z<gz(52,974));
    return (X,Z,R,h=6.387)=>{
      const [x,z]=P(X,Z),b={x,z,w:2*R,d:2*R,rot:0,co:1,si:0};
      if(X<965.1||X>1407||Z<287||Z>929.85)return false;
      if(X>1356&&Z>375&&Z<461||X>1377&&Z>470&&Z<700)return false;
      if(plots.some(o=>!boxesClear(b,o,1.681))||walksClear.some(o=>!boxesClear(b,o,.387))||
         extraClear.some(o=>!boxesClear(b,o,.684)))return false;
      return available(x,z,R,h)
    }
  }
  function streetPoint(X,Z,a){
    const [x,z]=P(X,Z),co=cos(a),si=sin(a);
    const position=(u,v)=>[x+u*co+v*si,z+v*co-u*si];
    const base=(t,y,w,h,d,c,tex)=>piece(null,t,x,y,z,w,h,d,c,tex,0,a);
    function trim(o,u,y,v,w,h,d,c,t=4){
      const [p,q]=position(u,v);form(o,p,y,q,w,h,d,c,t,a)
    }
    return {base,trim}
  }
  function flowerBed(x,z,a,col){
    const {base,trim}=streetPoint(x,z,a);
    const o=base('bench',.264,4.635,.534,1.284,0xb9ad95,48);
    trim(o,0,.524,0,4.816,.148,1.473,0x6d5241,51);
    trim(o,0,.822,0,4.537,.591,1.197,0x547339,52);
    for(let k=0;k<4;k++)trim(o,(k-1.5)*1.119,1.143+(k%2)*.048,.042,.986,.286,.868,k%3?col:0x82a449,52)
  }
  function lantern(x,z,a,short=false){
    const {base,trim}=streetPoint(x,z,a),h=short?.73:3.435,pole=0x33433f;
    const o=base('lamp',h*.5,.135,h,.135,pole,4);
    trim(o,0,.212,0,.327,.432,.327,0x676655,48);
    trim(o,0,h+.038,0,.469,.187,.473,pole);
    trim(o,0,h+.394,0,.407,.556,.407,0xffde9f,7);
    trim(o,0,h+.711,0,.636,.129,.636,pole);
    trim(o,0,h+.808,0,.382,.089,.382,0x3f5350)
  }
  function bench(x,z,a){
    const {base,trim}=streetPoint(x,z,a),o=base('bench',.422,2.271,.165,.671,0xb6844f,51);
    for(let s of sides)trim(o,s*.897,.176,0,.191,.351,.644,iron);
    trim(o,0,.748,-.278,2.282,.496,.126,0x96573e,51);
    trim(o,0,.989,-.246,2.31,.108,.193,0xc18a57,51);
    if(typeof addOutdoorSeat==='function')addOutdoorSeat(o,a,'竹岛 · 路边长椅',0)
  }
  function lineSpots(line,pitch,offset,fn,start=0){
    let n=0;
    for(let k=1;k<line.length;k++){
      const [x,z]=line[k-1],[u,v]=line[k],L=hypot(u-x,v-z),
        dx=(u-x)/L,dz=(v-z)/L,r=atan2(-dz,dx);
      for(let j=start;j<L;j+=pitch){
        if(fn(x+j*dx-offset*dz,z+j*dz+offset*dx,r,n++)===false)return
      }
      start=(start-L)%pitch;if(start<0)start+=pitch
    }
  }
  function walksides(budgetStat,ok){
    const space=()=>stat.mesh.count<budgetStat-16;
    for(const [x,z,w,a,k] of [
      [1214,342,3.214,1.483,355],[1247,324,3.311,.421,450],
      [1355,321,3.545,.298,355],[1272,298,3.926,.128,96],
      [1037.11,549.59,3.661,.159,355],[1221,401,3.218,1.172,450],
      [987,571,3.09,1.641,355],[1252,387,3.711,.512,450]
    ])if(space()&&ok(x,z,w*.6))kioskSign(52,x,z,w,a,k);
    const colors=[0x8d394b,0xc57a9a,0x9d534b,0xd9a84c];
    for(let [k,x,z,a] of arches)for(let s of sides)for(let j=0;j<3;j++){
      const dist=s*(9.583+j*3.987),X=x+dist*cos(a),Z=z-dist*sin(a);
      if(ok(X,Z,2.573)&&space())flowerBed(X,Z,a,colors[k%4])
    }
    for(let [,x,z,w,d,r] of corners)for(let s of sides)for(let k of [0,1,2]){
      const L=s*w*(.476-.11*k)/scale,q=d*.5/scale+4.896,X=x+L*cos(r)+q*sin(r),Z=z-L*sin(r)+q*cos(r);
      if(ok(X,Z,2.353)&&space())flowerBed(X,Z,r,colors[(k+1)%4])
    }
    for(let s of sides){
      for(let i=0;i<3;i++){
        const u=s*(9.84+i*4.217),v=14.116,X=1300.12+u*cos(.667)+v*sin(.667),Z=410.27-u*sin(.667)+v*cos(.667);
        if(ok(X,Z,2.468)&&space())flowerBed(X,Z,.667,0xab4859)
      }
    }
    for(let [j,line] of walks.entries()){
      lineSpots(line,j<2?13.56:27.711,j%2?4.097:-4.097,(x,z,a,i)=>{
        if(!space())return false;
        if((i+j)%3===1){
          if(ok(x,z,1.531))bench(x,z,a+(j%2?PI:0))
        }else if(ok(x,z,.84))lantern(x,z,a,j>1)
      },6.979)
    }
    for(let line of paths){
      lineSpots(line,23.929,6.734,(x,z,a)=>{
        if(!space())return false;
        if(ok(x,z,.979))lantern(x,z,a)
      },11.433)
    }
  }
  function bamboo(x,z,r,k){
    const o=anchor(null,'tree',x,3.61*r,z,1.512,7.22*r,1.51,0x819338);
    const palette=[0x53733a,0x638c43,0x7c9f43,0x46804c];
    for(let j=0;j<4;j++){
      const a=j*2.39+k*.871,dx=sin(a),dz=cos(a),tilt=j?.075+.032*sin(k+j):.012,
        h=(7.632+1.763*cos(a*.61))*r,length=h/cos(tilt),b=j?.527:.038,
        shaft=b+length*.5*sin(tilt);
      form(o,x+dx*shaft,h*.5,z+dz*shaft,.136,length,.139,j%2?0x8d9f4b:0x718c35,51,a,tilt,0,1,3,1,street);
      const c=palette[(k+j)%4];
      for(let s=0;s<3;s++){
        const f=.56+s*.193,u=length*f*sin(tilt)+b,y=h*f,
          arm=a+.995*sin(s*4.06+j*3.12),extent=1.38+.36*sin(k+2*s);
        form(o,x+dx*u+.52*sin(arm),y+.247,z+dz*u+.52*cos(arm),.759*r,.772*r,extent*r,c,52,arm,-.482,.167,1,1,1,street)
      }
      form(o,x+dx*(2*shaft-b),h+.646,z+dz*(2*shaft-b),.679*r,1.781*r,.771*r,palette[(k+j+1)%4],52,a,tilt+.127,.019,1,1,1,street)
    }
    greenings.push(o);return o
  }
  function willow(x,z,r,k){
    const o=compactTree(x,z,r,k%2?8:12);
    for(let j=0;j<8;j++){
      const t=j*TAU/8+.12*k,c=j%3?0x789842:0x5a8339,h=(2.421+.653*cos(k+t*4.26))*r;
      form(o,x+sin(t)*1.805*r,4.426*r-h*.5,z+cos(t)*1.805*r,1.021*r,h,.681*r,c,52,t,-.218,.073,1,1,.93,street)
    }
  }
  function grove(budget,ok){
    let index=0;
    function plant(u,v,r,kind=0){
      if(street.mesh.count>=budget-22)return false;
      if(!ok(u,v,kind===1?1.927:kind===2?2.734:max(1.863,r*1.988),9.523))return;
      const [x,z]=P(u,v),i=index++;
      if(kind===1)bamboo(x,z,r,i);
      else if(kind===2)willow(x,z,r,i);
      else compactTree(x,z,r,i*11+2)
    }
    // Tall, pendulous crowns on the river side. The pavilion keeps a view
    // corridor due north, and both footpaths pass through its centre.
    for(let [j,line] of [
      [[1239,301],[1267,289],[1298,289]],
      [[1317,289],[1349,290],[1381,302],[1403,309]],
      [[1154,358],[1187,329],[1217,311]],
      [[1369,337],[1385,342],[1401,363]]
    ].entries())lineSpots(line,11.865,0,(x,z,a,i)=>plant(x,z,1.337+.213*sin(i*7.256+j),2),2.294);
    for(let [j,line] of [
      [[1245,329],[1256,322],[1276,318],[1292,316]],
      [[1331,318],[1357,330],[1391,331]],
      [[1211,344],[1218,351],[1237,342]],
      [[1173,371],[1186,360],[1205,346]],
      [[1279,364],[1293,368],[1307,369]],
      [[1330,369],[1348,369],[1361,380]],
      [[1349,302],[1358,316]],[[1201,431],[1227,420]]
    ].entries())lineSpots(line,6.367,0,(x,z,a,i)=>plant(x,z,1.076+.247*cos(i*3.133+j),1),.523);
    const edges=[
      [[969.3,585.9],[970.65,635.49]],[[979,633.7],[1073,635.3],[1127,631.53]],
      [[1098,641],[1104,680],[1109,726]],[[1135,635],[1181,627],[1203,579]],
      [[1208,608],[1243,544]],[[1214,617],[1224,607],[1237,553]],
      [[1268,464],[1303,433],[1341,408]],[[1278,467],[1317,432],[1347,415]],
      [[1217,627],[1247,629],[1284,641],[1341,662]],[[1210,647],[1269,665],[1341,681]],
      [[1368,725],[1399,729]],[[1381,858],[1290,854],[1288,781],[1296,755]],
      [[1187,671],[1154,719],[1110,773]],[[1157,685],[1116,731],[1104,751]],
      [[1128,814],[1124,773]],[[1162,843],[1205,864],[1248,885]],
      [[1149,851],[1172,870],[1231,895]],[[1094,854],[1095,928]],
      [[1113,851],[1120,916]],[[1142,851],[1150,928]]
    ];
    for(let line of edges){
      lineSpots(line,9.234,0,(x,z,a,i)=>plant(x,z,1.158+.167*sin(i*9.631)),1.419)
    }
    for(let [j,line] of paths.entries())for(let s of sides){
      lineSpots(line,9.347,s*7.368,(x,z,a,i)=>plant(x,z,1.173+.152*sin(i*2.392+j)),s>0?3.67:7.312)
    }
    for(let [j,line] of walks.entries()){
      lineSpots(line,j<8?8.492:11.852,j%2?-5.171:5.171,
        (x,z,a,i)=>plant(x,z,(j<8?1.342:1.061)+.193*cos(i*11.387+j)),3.729)
    }
    // Sparse tree islands. Deterministic across destruction / restart cycles,
    // without consuming the global traffic and combat random stream.
    for(let [j,line] of [
      [[1157,374],[1240,313],[1284,305]],[[1159,384],[1196,373],[1264,362],[1336,359]],
      [[1274,355],[1368,331],[1404,364]],[[1281,373],[1388,356]],
      [[1031,563],[1097,521],[1185,476]],[[1078,531],[1148,443],[1209,416]],
      [[1167,561],[1158,629]],[[1220,608],[1240,578],[1273,531]],
      [[1316,463],[1339,544]],[[1228,705],[1308,722]],
      [[1156,850],[1230,882],[1214,905]],[[1178,715],[1246,809]]
    ].entries()){
      if(street.mesh.count>=budget-22)break;
      lineSpots(line,6.316,j%2?2.197:-2.197,
        (x,z,a,i)=>plant(x+4.5*sin(9.648*i+j),z+4.697*cos(7.31*i+j),1.125+.373*cos(8.49*i)),1.37)
    }
  }
  const walks=[
    [[1105,443],[1132,410],[1151,383],[1181,355],[1209,335],[1236,321],[1262,306],[1290,306],[1324,306],[1353,309],[1383,321],[1406,328]],
    [[1173,388],[1198,374],[1228,360],[1258,343],[1281,334],[1307,334],[1346,340],[1377,349],[1392,360],[1398,373]],
    [[1209,335],[1206,356],[1213,368],[1222,383],[1238,385]],
    [[1238,302],[1236,321],[1241,335],[1258,343],[1268,371]],
    [[1307,287],[1307,306],[1307,334],[1307,356],[1324,385]],
    [[1368,296],[1353,309],[1346,340],[1330,358],[1324,385]],
    [[1151,383],[1173,388],[1162,394]],
    [[1258,343],[1281,350],[1307,356],[1330,358],[1371,374],[1379,385]],
    [[1134,553],[1157,551],[1176.5,545.8],[1197.1,571.4],[1197,591],[1182,614],[1155,626],[1126,617]],
    [[1288,571],[1322,561],[1347,574],[1364,569]],
    [[1284,482],[1321,494],[1335,509],[1351,497],[1368,465]],
    [[1376,550],[1354,536],[1346,508],[1314,506],[1303,479],[1293,472]],
    [[1306,507],[1302,521],[1287,527],[1276,529],[1263,544]],
    [[1031,587],[1054,596],[1083,603],[1091.51,598],[1091,575],[1086,551],[1098,547],[1129,529]],
    [[1146,463],[1169,456],[1188,456],[1194,462],[1193.4,481.32],[1195.1,495.47],[1179.16,503.76],[1145,493.5],[1130,493.28]],
    [[1216,434],[1202,462],[1248,424],[1274.78,418],[1275.49,403],[1281,391],[1307,375]],
    [[1346,629],[1314,615],[1301,598],[1274,586],[1253,565]],
    [[1304,793],[1276,793],[1254,789],[1215,762],[1187,781],[1156,800]],
    [[1200,676],[1247,683],[1290,707],[1317,708]],
    [[1219,723],[1234,734],[1262,742],[1280,752]],
    [[1305,761],[1294,733],[1292,708],[1311.13,702.72],[1314,687]],
    [[1265,862],[1241,866],[1202,880],[1185,891],[1148,892]],
    [[1217,820],[1191,826],[1183,841],[1180,856],[1148,867]],
    [[1096,861],[1114,850],[1135,849]]
  ];
  const walksClear=surveyStrips(walks,2.772);
  function ground(){
    const parkOutline=[[1092,458],[1127,394],[1162,349],[1194,323],[1233,296],
      [1255,287],[1367,287],[1408,301],[1408,370],[1366,394],[1337,404],
      [1288,382],[1250,375],[1225,393],[1163,409],[1121,451]];
    const plaza=[1307,306];
    plantYard(52,959,282,1414,934,e=>{
      const {box,rect,circle,path,g,v,radar}=e;
      const lawn=radar?'#415939':'#779652',sage=radar?'#3e573c':'#67934e',
        paving=radar?'#6c6a5e':'#cfc6b4',pale=radar?'#5f6156':'#b8b29f';
      function area(c,...p){
        g.beginPath();for(const q of p)g.lineTo(...v(...q));
        g.closePath();g.fillStyle=c;g.fill()
      }
      function trace(c,w,...p){
        path(radar?'#6d6f61':'#9b957d',w+.774,...p);
        if(!radar)path(c,w,...p)
      }
      function road(points){
        path(radar?'#69767b':'#c6c1ae',10.212,...points);
        path(radar?'#435562':'#93948c',7.531,...points);
        if(radar)return;
        path('#757879',6.718,...points);
        for(let j=1;j<points.length;j++){
          const [x,z]=points[j-1],[u,t]=points[j],L=hypot(u-x,t-z),dx=(u-x)/L,dz=(t-z)/L,a=atan2(dx,dz);
          for(let r=3.3;r<L-1.22;r+=7.64){
            box(x+r*dx,z+r*dz,.117,2.94,'#efdfa8',a)
          }
          for(let s of sides)box((x+u)*.5+s*dz*2.943,(z+t)*.5-s*dx*2.943,.112,L,'#d4d6cb',a)
        }
      }
      area(lawn,...parkOutline);
      for(let [x,z,w,d,a] of [
        [1198,350,26,11,.641],[1247,317,28,14,.361],[1297,301,42,10,-.11],
        [1358,346,27,19,-.061],[1274,358,22,12,-.17],[1236,357,14,19,.368],
        [1058,601,31,11,-.189],[1125,501,22,17,.656],[1190,456,25,16,-.25],
        [1168,592,38,32,.11],[1325,505,58,38,-.258],[1329,592,21,26,-.41],
        [1268,727,37,37,0],[1207,758,31,37,.429],[1177,858,19,24,-1.081]
      ])circle(x,z,w,d,sage,a);
      circle(1307,327,53.49,29.641,radar?'#618750':'#8da958',.061);
      circle(1297,329,32.47,14.266,lawn,.371);
      for(let [i,line] of walks.entries())trace(i===0?'#d9a37b':i===1?'#eee2c3':'#cfbea6',i<2?4.471:2.967,...line);
      for(let [x,z,r] of [[...plaza,14],[1198,374,10.14],[1258,343,6.99],[1346,340,9.425],
          [1209,335,6.663],[1197,591,8.22],[1335,509,16.3],[1188,456,9.533],[1215.68,761.61,11.97]]){
        circle(x,z,r,r,pale);circle(x,z,r-.783,r-.783,paving);
        if(!radar){circle(x,z,r*.633,r*.633,'#957055',0,.218);circle(x,z,r*.452,r*.452,'#b69b76',0,.536)}
      }
      if(!radar){
        for(let k=0;k<16;k++){
          const a=TAU*k/16;
          box(plaza[0]+sin(a)*10,plaza[1]+cos(a)*10,1.116,3.684,'#a68a70',a)
        }
        circle(...plaza,8.862,8.862,'#967459');circle(...plaza,8.338,8.338,'#d8c0a2')
      }
      // Stone entrance courts and a walkable open square on the lower bank.
      for(let k of rows)for(let [,x,z,w,d,f,a] of k){
        box(x,z,w/scale+6.74,d/scale+8.23,pale,a);
        if(!radar)box(x,z,w/scale+5.48,d/scale+6.85,paving,a)
      }
      for(let [,,x,z,w,d] of towers){
        const r=max(w,d)*.5/scale;
        circle(x,z,r+4.88,r+4.88,pale);
        if(!radar){
          circle(x,z,r+3.81,r+3.81,paving);
          circle(x,z,r+2.169,r+2.169,'#9f8b72',0,.321)
        }
      }
      for(let [,x,z,w,d,a] of corners){
        box(x,z,w/scale+6.38,d/scale+10.217,pale,a);
        box(x,z,w/scale+4.31,d/scale+9.211,paving,a)
      }
      box(1301.936,412.347,48.12,29.891,pale,.667);
      box(1301.936,412.347,46.537,28.283,paving,.667);
      if(!radar){
        box(1300.12,410.27,38.682,17.944,'#e0caa2',.667);
        box(1302.56,413.374,25.232,11.17,'#bb8758',.667);
        box(1302.56,413.374,24.655,10.49,'#dec7a7',.667);
        box(1303.84,415.003,3.19,11.48,'#8f4f3d',.667);
        trace('#e0cbb1',9.33,[1306.32,418.16],[1312.21,425.722])
      }
      rect(1301.17,739.31,1391.2,846.67,pale);
      rect(1303.11,741.22,1388.92,844.87,lawn);
      if(!radar){
        for(let j=0;j<7;j++)rect(1304,742+14.5*j,1388,749.3+14.5*j,'#8aa458');
        trace('#c5ba9f',6.484,[1275,793],[1303,793]);
        path('#e6dfb6',.397,[1305,743],[1311,743]);path('#e6dfb6',.397,[1305,743],[1305,749]);
        path('#e6dfb6',.397,[1387,843],[1381,843]);path('#e6dfb6',.397,[1387,843],[1387,837])
      }
      for(let [k,x,z,a] of arches)box(x,z,k===4?18.324:16.46,9.27,paving,a);
      for(let q of paths)road(q);
      if(!radar){
        for(let [,x,z,a] of arches)for(let i=-3;i<=3;i++)box(x+i*cos(a)*.753-5.316*sin(a),
          z-i*sin(a)*.753-5.316*cos(a),.369,2.656,'#dbd5c7',a)
      }
    })
  }
  ground();
  function build(){
    const stat0=stat.mesh.count,street0=street.mesh.count;
    layout();
    rounds();
    hotel();
    gates();
    venues();
    park();
    const ok=openSpace();
    walksides(stat0+10583,ok);
    grove(street0+5538,ok);
  }
  // Roads painted through plantYard also need to drive like paved roads.
  function mask(g){
    g.save();g.lineJoin=g.lineCap='round';g.strokeStyle='#fff';g.lineWidth=6.718*scale;g.setLineDash([]);
    for(let points of paths){
      g.beginPath();g.moveTo(...P(...points[0]));
      for(let j=1;j<points.length;j++)g.lineTo(...P(...points[j]));
      g.stroke()
    }
    g.restore()
  }
  return {build,mask}
})();
function zhuSouth(){ZhuSouth.build()}

function zhuSouthMask(g){ZhuSouth.mask(g)}
