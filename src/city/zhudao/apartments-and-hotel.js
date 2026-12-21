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
