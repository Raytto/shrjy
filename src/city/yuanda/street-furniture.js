  const clear=(x,z,r=.52)=>abs(x-RoadReal.avenueX(z))>39.984+r&&!isRiver(x,z)&&RoadReal.clearLane(x,z,r+.81)&&!inLane(x,z,r+.471)&&!obAt(x,.054,z,r,4.471,.049);
  function marker(x,z,a,k,h=5.37){
    const [u,v]=p(x,z);if(!clear(u,v,2.264))return;
    const F=frame(null,u,v,a,4.447);
    const o=F.put(0,'trim',0,h*.5,0,4.416,h,.693,0x222e36,4,1,1,2,street);
    strip(o,F,0,.311,0,4.851,.635,.998,0x9b907a,48);
    for(let s of sides){
      strip(o,F,2.021*s,h*.538,0,.114,h*.872,.781,warm,7);
      const [X,Z]=F.loc(0,.373*s);
      add(o,X,h*.704,Z,3.827,.909,.141,W,sign(k),a+(s<0?PI:0),1,.25,2,street);
      add(o,X,h*.392,Z,2.816,h*.289,.124,W,panel(k%4),a+(s<0?PI:0),.5,.5,2,street)
    }
    strip(o,F,0,h-.156,0,4.587,.229,.838,bronze,5)
  }
  function lantern(x,z,kind=0){
    const [u,v]=p(x,z),tall=kind===2,h=tall?6.583:kind?3.312:1.148;
    if(!clear(u,v,tall?.87:.671))return;
    const o=piece(null,'pole',u,h*.5,v,.233,h,.232,0x344042,4,0,0,1,1,1,pillars);
    form(o,u,.225,v,.415,.45,.415,0x58554f,48,0,0,0,1,1,1,pillars);
    form(o,u,h-.327,v,tall?.513:.279,.58,tall?.513:.285,kind?warm:cool,7,.456,0,0,1,1,1,street);
    form(o,u,h+.057,v,tall?.857:.376,.109,tall?.857:.378,0x3d4846,4,.46,0,0,1,1,1,street);
    if(tall||kind===1)lamps.push({o,x:u,y:h-.327,z:v});
    return o
  }
  function bench(x,z,a=0){
    const [u,v]=p(x,z);if(!clear(u,v,1.686))return;
    const F=frame(null,u,v,a,2.904),q=F.put(0,'bench',0,.164,0,2.936,.329,.786,0x999a91,48,1,1,0,street);
    for(let i=-1;i<=1;i++)strip(q,F,0,.397,i*.268,3.101,.127,.233,0xa97b4b,51);
    for(let s of sides)strip(q,F,s*1.247,.568,-.246,.132,.873,.129,slate,4);
    F.trim(q,0,.827,-.261,3.128,.379,.126,0x99633b,51,1,1,0,street,0,-.133);
    addOutdoorSeat(q,a,'远大 · 林荫长椅')
  }
  function flower(x,z,a=0,w=6.275,d=1.85,k=0){
    const [u,v]=p(x,z);
    const r=max(w,d)*.54;
    if(!clear(u,v,r))return;
    const F=frame(null,u,v,a,w),q=F.put(0,'bench',0,.276,0,w,.553,d,k%2?0x81796b:0xb8b2a5,48,1,1,0,street);
    q.flowerBase=true;strip(q,F,0,.557,0,w-.211,.217,d-.195,0x518149,52);
    strip(q,F,0,.166,0,w+.131,.108,d+.102,0xdbab71,4);
    for(let j=0;j<4;j++){
      const x=(j-1.5)*w*.222;
      F.trim(q,x,.719+.083*cos(k+j),sin(2.84*j)*d*.111,w*.237,.517,d*.683,j%2?0x759746:0x457d46,52,1,1,0,greens,0,.126,.153);
      F.trim(q,x+.211,.937,-.154,w*.132,.227,d*.256,[0xffb547,0xf0c974,0xd35d47,0xe68e77][(j+k)%4],52,1,1,0,greens,0,.086,-.122)
    }
  }
  function parasol(x,z,k=0){
    const [u,v]=p(x,z);if(!clear(u,v,3.065))return;
    const F=frame(null,u,v,k*.472,4.29),c=[0xa13730,0x3d7267,0xdf9834,0x337a90][k%4];
    const q=F.put(0,'pole',0,1.642,0,.139,3.284,.139,bronze,5,1,1,0,pillars);
    F.trim(q,0,.866,0,1.547,.151,1.547,0x9b6947,51,1,1,0,pillars);
    for(let i=0;i<6;i++){
      const a=i*PI/3;
      F.trim(q,1.041*sin(a),3.166,1.041*cos(a),1.514,.097,2.626,i%2?frost:c,48,1,1,0,street,a,.244);
      F.trim(q,2.276*sin(a),2.815,2.276*cos(a),1.522,.294,.199,i%2?frost:c,48,1,1,0,street,a)
    }
    F.trim(q,0,3.534,0,.381,.271,.381,bronze,4,1,1,0,pillars);
    for(let s of sides){
      const o=F.put(0,'bench',s*1.196,.243,0,.57,.486,1.017,0x776c60,48,1,1,0,street);
      strip(o,F,s*1.211,.512,0,.634,.111,1.092,c,4);
      strip(o,F,s*1.454,.744,0,.132,.74,1.091,c,4)
    }
  }
  function fountain(x,z,r){
    // Low mirror pool with an open gold knot. Each beam belongs to a short
    // pedestal, so breaking one part does not orphan a floating halo.
    const [u,v]=p(x,z),F=frame(null,u,v,0,r*2),n=20;
    const base=F.put(0,'bench',0,.071,0,r*1.8,.141,r*1.8,0x728a8a,48,1,1,2,pillars);
    F.trim(base,0,.216,0,r*1.808,.16,r*1.808,0x479caa,6,1,1,2,pillars);
    for(let j=0;j<n;j++){
      const a=j*TAU/n,s=sin(a),c=cos(a),X=r*s,Z=r*c;
      const q=F.put(0,'bench',X,.242,Z,2*PI*r/n+.163,.486,r*.248,j%2?0xd0bd9c:0xcaac8c,48,1,1,1,street,a);
      F.trim(q,X,.382,Z,2*PI*r/n+.154,.049,r*.256,j%4===0?cool:warm,7,1,1,0,street,a);
      if(j%2===0)waterSteps.push({o:q,w:1.514,a:a+PI,jet:3})
    }
    const b=start('远大广场 · 金环',x,z,r*.81,r*.81,8.32,2,0,'art'),M=mid(b);
    for(let j=0;j<3;j++){
      const a=j*TAU/3,s=sin(a),c=cos(a),r0=r*.339;
      for(let k=0;k<16;k++){
        const t=TAU*(k+.5)/16;
        const R=r0*cos(t),y=4.154+3.368*sin(t),L=2*PI/16*width(3.368*cos(t),r0*sin(t));
        const F=frame(b,b.x+r0*.149*s,b.z+r0*.149*c,a+r0*.183,j);
        const q=F.put(y<4.164?0:1,'wall',R,y,s*.474,.273,.431,.271,0xb27943,4,1,1,1);
        const angle=atan2(3.368*cos(t),-r0*sin(t));
        F.trim(q,R,y,s*.474,L+.191,.372,.617,0xe4a55c,5,1,1,2,stat,0,0,angle);
        F.trim(q,R,y,s*.474+.328,L+.089,.097,.066,warm,7,1,1,0,street,0,0,angle)
      }
    }
    const pillar=M.put(0,'core',0,.681,0,3.398,.829,3.398,slate,4,1,1,2,pillars);
    M.trim(pillar,0,.886,0,3.461,.119,3.461,cool,7,1,1,1,pillars)
  }
  const driveways=[
    [[1360.7,401.72],[1370.47,420],[1377.84,430.36],[1388,438],[1451,464],[1541,496],[1630,528],[1659.6,543]],
    [[1520,489],[1486,569],[1453,650],[1433,710]],
    [[1695.9,456.45],[1659,545],[1616,627],[1580,709],[1564,739],[1558.53,745],[1551.93,747],[1542,744]],
    [[1108.3,827.74],[1104,840],[1085,888],[1088,978],[1092,1062],[1102,1088],[1113.2,1098],[1124,1101.8],[1138,1099.44],[1175,1086]],
    [[670,1108],[674,1159],[754,1170],[868,1167],[907,1163],[916,1117]]
  ];
  const strips=driveways.flatMap(lane=>lane.slice(1).map(([x,z],i)=>{
    const [a,b]=lane[i],dx=x-a,dz=z-b;return [a,b,dx,dz,1/(dx*dx+dz*dz)]
  }));
  function inLane(x,z,pad){
    const [a,b]=refPixel(52,x,z),r=4.42+pad/scale;
    for(let i=0;i<strips.length;i++){
      const [u,v,dx,dz,inv]=strips[i],s=a-u,t=b-v,k=clamp((s*dx+t*dz)*inv);
      if((s-dx*k)**2+(t-dz*k)**2<r*r)return true
    }
    return false
  }
  function grove(x,z,X,Z,N,h,seed=0,rand=.24){
    for(let i=0;i<N;i++){
      const t=N>1?i/(N-1):0,j=seed*17+i*3,scale=h*(.954+.167*cos(j*1.821)),jitter=rand*sin(2.156*j),
        a=mix(x,X,t)+jitter,b=mix(z,Z,t)+rand*cos(3.681*j);
      // The ponds are part of the tile artwork. Reserve their waterline and approaches explicitly.
      if(((a-717)/16.55)**2+((b-939)/21.91)**2<1||((a-893)/10.11)**2+((b-1131)/12.61)**2<1)continue;
      if(abs(a-697.7)<5&&b>987&&b<1027||abs(a-912.138)<4.77&&b>1060&&b<1103||abs(a-987.438)<4.33&&b>1052&&b<1100)continue;
      const [u,v]=p(a,b);
      if(!clear(u,v,max(1.57,1.68*scale)))continue;
      const warm=j%17===0||j%11===1||seed%13===0,
        leaf=warm?[0xcf8834,0xe9aa47,0xf8c35e,0xffcf68]:j%7<3?[0x347751,0x629645,0x588c43,0x78aa55]:[0x386b45,0x4e8445,0x477d4d,0x689b43];
      const o=anchor(null,'tree',u,2.667*scale,v,.426*scale,5.334*scale,.443*scale,0x5c432f);
      form(o,u,1.894*scale,v,.349*scale,3.789*scale,.352*scale,0x65442c,51,j*.22,.083,.012,1,3,1,pillars);
      for(let k=0;k<4;k++){
        const a=j*.233+k*2.087,d=(k===3?3.656:2.951)*scale;
        const r=k===3?.119:1.249;
        form(o,u+scale*r*cos(a),(k===3?5.421:3.644+.422*sin(k*3.48+j))*scale,v+scale*r*sin(a),
          d,d*(warm?1.216:.982),d*.936,leaf[k],52,a,.118+.09*sin(a),.24*cos(a),1,1,.908+.031*k,greens)
      }
      greenings.push(o)
    }
  }
