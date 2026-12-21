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
