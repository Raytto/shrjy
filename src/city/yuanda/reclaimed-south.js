  // Former access ramp. This lies north of the streamed survey, in the
  // fixed 2 m city grid. Coordinates below are already in the world frame.
  const southDrives=[
    [[-567,1767],[-610,1767],[-617,1769],[-622,1774],[-624,1782],[-624,1793],
      [-622,1801],[-617,1806],[-610,1808],[-567,1808]],
    [[-610,1767],[-603,1769],[-598,1774],[-596,1782],[-596,1793],[-598,1801],[-603,1806],[-610,1808]]
  ];
  const parkWays=[
    [[-853,1717],[-831,1730],[-814,1744],[-802,1758],[-790,1783],[-777,1803],
      [-768,1824],[-752,1845],[-732,1858],[-710,1865],[-680,1866],[-645,1860],[-611,1847],[-570,1847]],
    [[-817,1742],[-790,1744],[-762,1738],[-727,1724],[-708,1722],[-573,1722]],
    [[-777,1803],[-765,1786],[-750,1779],[-729,1778],[-712,1773],[-701,1763],
      [-698,1752],[-702,1732],[-708,1722]],
    [[-732,1858],[-720,1844],[-716,1823],[-719,1804],[-729,1778]],
    [[-611,1847],[-592,1825],[-577,1820]]
  ];
  plantYard(52,...refPixel(52,-884,1697),...refPixel(52,-562,1879),({g,radar})=>{
    cityStroke(g,[[-875,1706],[-577,1706],[-573,1878],[-737,1878],[-797,1808]],radar?'#365746':'#7d9d63',0,true);
    for(const [i,p] of parkWays.entries()){
      cityStroke(g,p,radar?'#706f5b':'#b39e89',i===0?6.7:4.2);
      if(!radar)cityStroke(g,p,i?'#e3d6ba':'#d2c4ae',i===0?5.9:3.5)
    }
    yard(g,-657,1787,78,102,radar?'#62686a':'#bab7ab',.023);
    yard(g,-605,1788,61,52,radar?'#606566':'#c6c1ae',.023);
    for(const line of southDrives){
      cityStroke(g,line,radar?'#777775':'#ebe6d5',8.5);
      if(!radar)cityStroke(g,line,'#666a6b',7.5)
    }
    if(!radar){
      for(let j=0;j<11;j++){
        const z=1743+j*8.7;
        yard(g,-632,z,10,.12,'#958f85')
      }
      g.beginPath();g.ellipse(-610,1787.5,8.3,15.5,0,0,TAU);
      g.fillStyle='#6c9047';g.fill()
    }
  });
  // Three flush volumes reproduce the stepped outline of OSM w656711482.
  // The height is the matching CMAB model (137970), floors are inferred.
  function civicBlock(){
    const angle=.023,base=frame(null,-666,1786.9,angle,49.3);
    for(const [name,x,z,w,d] of [['四川天府新区管委会',13.15,-.1,22.9,84.6],
      ['天府新区 · 西翼',-2.4,12.9,8.2,58.6],['天府新区 · 南翼',-15.6,34.15,18.2,16.1]]){
      const b=site(name,...base.loc(x,z),w,d,22,5,angle);
      b.storeys=5;b.frame=0xd8cebb;b.tex=68;b.tint=0xe9e4dc;
      for(let l=0;l<5;l++){
        const y=4.4*l;
        boxCore(b,l,0,0,y,4.27,4.2,4.7);
        shellAll(b,l,y+2.2,4.4,1,68,13,2.14,b.tint);
        cap(b,l,y+4.28,w,d,.24,0xb4b7b4);
        const front=plane(b,1),N=ceil(d/13);
        for(let k=0;k<N;k++){
          const u=(k+.5-N*.5)*d/N;
          const o=front.put(l,'trim',u,y+4.08,.13,d/N,.62,.49,chalk,423);
          front.trim(o,u-d/N*.5+.18,y+2.09,.24,.42,4.18,.56,frost,48)
        }
      }
      plant(b,4,0,d*.18,22,min(5.3,w-.9),4,1.46);
      if(d<80)continue;
      const F=plane(b,1),canopy=F.put(0,'trim',-.7,4.06,3.26,16.85,.37,7.42,slate,4);
      F.trim(canopy,-.7,4.32,3.26,17.12,.22,7.6,alum,4);
      for(const side of sides){
        post(F,0,-.7+side*7.4,6.38,0,3.94,.55,alum);
        F.trim(canopy,-.7+side*4.5,3.84,3.1,.24,.09,5.8,warm,7)
      }
      for(let k=-2;k<=2;k++){
        const u=-.7+k*2.34;
        const glass=F.put(0,'wall',u,1.86,.34,2.34,3.72,.25,0x365563,6);
        F.trim(glass,u+1.12,1.86,.51,.122,3.72,.173,alum,5);
        F.trim(glass,u,2.98,.51,2.36,.14,.188,alum,5);
        if(abs(k)<2)F.trim(glass,u+.86,1.26,.63,.079,.96,.086,0xe0d6bd,4)
      }
    }
  }
  // Hand-drawn raised lettering, facing east towards Tianfu Avenue.
  function civicWall(){
    const F=frame(null,-585,1787.5,HPI+.023,21);
    const wall=F.put(0,'wall',0,1.11,0,21,2.22,1.12,0xebe2cb,423);
    F.trim(wall,0,.145,0,21.26,.29,1.36,0x90826c,48);
    F.trim(wall,0,2.21,0,21.24,.13,1.32,0xf7eedb,48);
    for(let k=-4;k<=4;k++)F.trim(wall,2.12*k,1.22,.561,.029,1.89,.018,0xb1a690,4);
    const glyphs=[
      '11 81 88 18 11|31 35 26|51 55 66 76',
      '11 16 08|41 47|81 89',
      '11 81|04 94|41 44 36 18 09|54 65 88',
      '40 51|92 12 16 08|43 26|34 39|46 96|83 89 79|57 68',
      '20 21|02 42|13 14|33 34|05 45|25 29|17 08|37 48|91 52 56 49|55 95|75 79',
      '91 11 18 98|32 77|72 55 27'
    ];
    for(let j=0;j<glyphs.length;j++)for(const path of glyphs[j].split('|')){
      const points=path.split(' ');
      for(let k=1;k<points.length;k++){
        const [x,y]=points[k-1].split('').map(Number),[u,v]=points[k].split('').map(Number);
        F.trim(wall,(j-2.5)*1.96+(x+u-9)*.073,1.25+(9-y-v)*.073,.64,
          hypot(u-x,y-v)*.146+.108,.13,.17,0xb67b2d,5,1,1,0,street,0,0,atan2(y-v,u-x))
      }
    }
    for(const [x,z,w,d] of [[-610,1787.5,5.42,12.35],[-582,1787.5,1.62,8.52]]){
      for(let i=0;i<22;i++){
        const a=i*TAU/22,X=x+w*sin(a),Z=z+d*cos(a),l=hypot(w*cos(a),d*sin(a))*TAU/22;
        const o=anchor(null,'hedge',X,.16,Z,.88,.32,.88,0x636744);
        const r=atan2(d*sin(a),w*cos(a));
        form(o,X,.11,Z,l+.19,.22,1.51,0xbab8a4,48,r);
        form(o,X,.28,Z,l+.08,.25,1.25,0x58733f,52,r);
        form(o,X,.44,Z,l,.233,1.12,i%3?0xb22e36:0xdf5950,52,r,0,0,1,1,1,greens)
      }
    }
  }
  function parkTrees(){
    // Exclude every path, driveway and active collision shape. A local
    // pattern keeps the city's global random sequence unchanged.
    function beside(x,z){
      for(const [i,path] of parkWays.entries())for(let j=1;j<path.length;j++){
        const [u,v]=path[j-1],dx=path[j][0]-u,dz=path[j][1]-v;
        const t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz));
        if((x-u-dx*t)**2+(z-v-dz*t)**2<(i?18:32))return true
      }
      return false
    }
    function shade(x,z,i,road=false){
      if(isRiver(x,z)||beside(x,z)||!clear(x,z,1.37))return;
      const h=8.39+sin(i*17.31)*1.39,w=h*(road?.62:.82);
      const o=streetTrunk(x,z,.4,h*.72,0x644936,w,h*.4,h);
      form(o,x,h*.31,z,.423,h*.62,.422,0x70583d,51,0,0,0,1,3,1,pillars);
      if(road)form(o,x,.67,z,.443,1.34,.44,0xefe8db,48,0,0,0,1,1,1,pillars);
      const tone=i%19===0?[0x8c793a,0xbf9632]:i%3?[0x315c3d,0x507c44]:[0x4b6a34,0x689443];
      form(o,x,h*.64,z,w,h*.52,w,tone[0],52,i,0,.13,2,1,1,greens);
      form(o,x+.64*sin(i),h*.81,z-.54*cos(i),w*.77,h*.39,w*.75,tone[1],52,i*.7,.13,0,2,1,1,greens)
    }
    let n=0;
    for(let z=1710;z<1875;z+=10.8)for(let x=-860+.69*(z-1706);x< -577;x+=11.1){
      n++;
      const X=x+sin(n*32.4)*3.5,Z=z+cos(n*16.6)*3.1;
      if((X> -703&&Z>1731&&Z<1842)||n%5===0||Z<1707)continue;
      shade(X,Z,n)
    }
    for(let i=0;i<9;i++)for(const z of [1757,1818])shade(-582-i*6.27,z,50+i,true);
    for(const [x,z,a] of [[-774,1736,-.23],[-755,1785,.52],[-740,1857,-.35],[-664,1859,.2]])
      bench(...refPixel(52,x,z),a)
  }
  function buildSouth(){
    civicBlock();civicWall();parkTrees()
  }
