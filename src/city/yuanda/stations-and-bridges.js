  function metroGate(x,z,r,side){
    const b=start('华府大道站 · '+(side>0?'A':'C2')+'口',x,z,6.751,15.493,4.472,1,r,'canopy'),M=mid(b);
    // Glass pedestrian pavilions. This is the visible entrance structure only.
    // Letterforms are attached to the fascia on both faces of the pylon.
    function exitTag(q,f,u,y,z,ratio){
      function stroke(x1,y1,x2,y2){
        const x=u+.5*(x1+x2)*ratio,Y=y+.5*(y1+y2)*ratio;
        f.trim(q,x,Y,z,(width(x2-x1,y2-y1)+.082)*ratio,.138*ratio,.063,0xfff0b4,7,1,1,0,street,0,0,atan2(y2-y1,x2-x1))
      }
      if(side>0){
        stroke(-.375,-.442,-.027,.442);stroke(.375,-.442,.027,.442);stroke(-.236,-.097,.236,-.097)
      }else{
        stroke(-.13,.422,-.597,.422);stroke(-.599,.422,-.599,-.422);stroke(-.599,-.422,-.116,-.422);
        stroke(.114,.422,.589,.422);stroke(.59,.422,.59,.004);stroke(.584,0,.111,0);
        stroke(.111,0,.111,-.422);stroke(.111,-.422,.602,-.422)
      }
    }
    for(let d of sides){
      const f=plane(b,d>0?1:3);
      for(let k=-1;k<=1;k++){
        const u=k*5.155;
        const q=f.put(0,'wall',u,.329,-.076,5.182,.661,.601,0x657070,48);
        f.trim(q,u,.651,-.012,5.227,.152,.711,0x9f9d93,4);
        const g=f.put(0,'wall',u,2.095,.033,5.168,2.782,.147,0xb7d3dd,391,1,.441,2);
        for(let j=-1;j<=1;j++){
          f.trim(g,u-2.553+1.721*(j+1),2.039,.152,.111,2.761,.166,alum,5)
        }
        f.trim(g,u,1.542,.131,5.165,.138,.074,0xe4e8e0,4);
        f.trim(g,u,3.614,.041,5.188,.442,.415,iron,4);
        const t=f.put(0,'floor',u,3.867,-1.393,5.177,.271,4.692,slate,4);
        f.trim(t,u,4.071,-1.398,5.226,.219,4.806,alum,5);
        f.trim(t,u,3.762,.826,5.199,.093,.295,cool,7);
        strip(t,f,u,3.631,-1.722,4.996,.079,.358,0xfff1ce,7)
      }
      const name=f.put(0,'trim',0,3.025,.256,7.688,.955,.346,0x042858,4);
      f.trim(name,.792,3.033,.443,5.723,.817,.095,W,158);
      exitTag(name,f,-2.95,3.062,.479,.722);
      const sign=plane(b,d>0?0:2);
      const q=sign.put(0,'trim',0,3.513,-.028,7.674,1.161,.447,0x11293c,4);
      sign.trim(q,.674,3.549,.241,5.784,1.023,.129,W,158);
      exitTag(q,sign,-2.996,3.521,.255,.874);
      for(let s of sides)post(sign,0,s*3.216,-.194,0,3.754,.337,slate)
    }
    for(let k=-7;k<=7;k++){
      const stone=M.put(0,'floor',0,.023,k*.992,5.537,.045,.948,0x99978a,48);
      strip(stone,M,-.994,.047,k*.992,.421,.021,.957,0xe6bf63,48)
    }
    const q=M.put(0,'trim',side*4.202,2.585,7.333,.581,5.177,.561,slate,4);
    M.trim(q,side*4.202,5.198,7.332,.611,1.773,1.873,0x004ca2,4);
    for(let a of sides){
      const [X,Z]=M.loc(side*4.202+a*.32,7.332);
      exitTag(q,frame(b,X,Z,r+a*HPI,1.872),0,5.226,.019,1.083);
      M.trim(q,side*4.202,5.186,7.332+a*.948,.124,1.096,.087,0xfff0b4,7)
    }
    M.trim(q,side*4.212,4.433,7.324,.723,.152,1.951,cool,7);
  }
  function footbridge(){
    const a=start('左岸花都 · 映水廊',717.6,936.039,39.63,3.738,3.821,1,.166,'canopy'),f=mid(a);
    for(let k=-4;k<=4;k++){
      const x=k*4.326;
      const plank=f.put(0,'floor',x,.127,0,4.343,.254,3.742,0xbd8355,51,6,2);
      for(let j=-2;j<=2;j++)strip(plank,f,x+j*.871,.269,0,.057,.044,3.729,0x885e43,51);
      for(let s of sides){
        const q=f.put(0,'wall',x,.777,1.668*s,4.327,1.042,.116,0x704838,4);
        f.trim(q,x,1.312,1.668*s,4.352,.123,.183,0xcd8657,51);
        strip(q,f,x,1.227,1.671*s,4.333,.073,.237,0xffdf9f,7);
        for(let d of sides)strip(q,f,x+1.917*d,.87,1.675*s,.217,1.191,.222,bronze)
      }
    }
    for(let x of [-6.328,0,6.328]){
      const q=f.put(0,'trim',x,3.772,0,.261,.311,5.511,0x674638,51);
      for(let s of sides){
        const t=f.put(0,'wall',x,2.166,1.663*s,.22,3.401,.231,0x704939,51);
        f.trim(t,x,2.967,2.287*s,.516,.894,.541,0xffd685,7,1,1,0,pillars);
        strip(t,f,x,3.518,2.287*s,.061,.327,.056,iron)
      }
      for(let j=-3;j<=3;j++)strip(q,f,x,3.927,j*.819,6.487,.216,.268,0x724638,51)
    }
    // The tiled pond remains visible after a local chip, while the low rim,
    // sprays, floating leaves and reflective strips break away independently.
    const [u,v]=p(717,939),N=48,W=20.47,D=27.07;
    for(let j=0;j<N;j++){
      const t=(j+.5)*TAU/N,X=W*sin(t),Z=D*cos(t);
      if(abs((X-.794)*.165+(Z+3.921)*.986)<3.14)continue;
      const a=atan2(D*sin(t),W*cos(t)),w=TAU/N*hypot(W*cos(t),D*sin(t));
      const E=frame(null,u+X,v+Z,a,w),o=E.put(0,'trim',0,.097,0,w+.067,.193,.542,0x92876c,48,1,1,0,street);
      strip(o,E,0,.198,0,w+.076,.077,.593,0xd1bf96,48);
      if(j%4===2)strip(o,E,0,.147,-.31,w*.702,.079,.079,warm,7);
      if(j%6===3){
        for(let k of [-1,0,1]){
          const r=2.96+sin(k*.73+j)*.713;
          E.trim(o,k*1.186,.079,-r,.953,.058,1.231,k?0x609450:0x35765a,52,.5,.5,0,pillars,1.741+k);
          if(k===0)E.trim(o,0,.263,-r,.466,.317,.511,0xf4c6c7,4,1,1,0,street,.164,-.213,.37)
        }
      }
    }
    for(let j=0;j<32;j++){
      const s=(j-15.5)/16,w=40.782*Math.sqrt(1-s*s),z=s*26.96;
      const t=piece(null,'trim',u,.023,v+z,w,.046,1.697,0x46909c,0,0,0,2,1,1,street);
      if(j%2===0)continue;
      for(let k of [-1,1]){
        const dx=k*w*(.238+.141*sin(j*4.31+k)),m=min(3.641,w*.146);
        add(t,u+dx,.054,v+z+k*.481,m,.012,.071,j%3===0?0xdae3d8:0x8bc6ca,6,.033,1,1,0,street)
      }
    }
    const [x,z]=p(718,949);
    for(let j=0;j<10;j++){
      const q=TAU*j/10,v=4.993*sin(q),u=4.992*cos(q);
      const t=piece(null,'trim',x+v,.075,z+u,.924,.149,.319,0x719694,4,0,q,1,1,1,street);
      waterSteps.push({o:t,w:.866,a:q+PI,jet:2})
    }
  }
  function parkGate(){
    const b=start('左岸花都 · 华府门',697.7,1009.818,24.845,5.26,7.1,1,.003,'gate'),F=mid(b);
    for(let s of sides){
      const x=s*9.665;
      const q=F.put(0,'core',x,2.522,0,4.189,5.046,4.545,0xe7d6ac,48);
      F.trim(q,x,.841,0,4.416,1.688,4.838,0x987655,48);
      F.trim(q,x,5.475,0,4.588,1.126,4.98,0x724a3b,4);
      F.trim(q,x,3.818,2.315,3.539,1.493,.229,0xa4b5bd,391,1,.398);
      F.trim(q,x,6.12,0,4.797,.217,5.071,warm,7);
      for(let j of sides){
        F.trim(q,x+j*1.573,3.497,2.373,.267,3.149,.29,frost,4)
      }
    }
    const top=F.put(0,'trim',0,5.496,0,22.84,.762,3.393,slate,4);
    F.trim(top,0,5.982,0,22.824,.247,3.732,0xcfac7d,5);
    F.trim(top,0,5.131,0,22.837,.178,3.73,warm,7);
    for(let k of [0,2])plane(b,k,-.878).plaque(0,0,5.733,.124,10.394,1.827,5)
  }
  function civic(){
    metroGate(912.138,1086.826,.025,1);
    metroGate(987.438,1081.046,.025,-1);
    footbridge();parkGate()
  }
