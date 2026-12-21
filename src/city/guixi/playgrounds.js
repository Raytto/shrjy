 // All props use the same breakable anchors as the streets. Local X is right, local Z faces the visitor.
 function local(u,v,angle=0){
   const x=MX(u),z=MZ(v),co=cos(angle),si=sin(angle);
   function at(a,b){return [x+co*a+si*b,z-si*a+co*b]}
   function body(type,a,y,b,W,H,D,c,solid=true){
     const [xx,zz]=at(a,b);
     return anchor(null,type,xx,y,zz,abs(co)*W+abs(si)*D,H,abs(si)*W+abs(co)*D,c,0,solid)
   }
   function draw(o,a,y,b,W,H,D,c,t=0,p=0,r=0,B=stat,yaw=0){
     const [xx,zz]=at(a,b);
     return form(o,xx,y,zz,W,H,D,c,t,angle+yaw,p,r,1,1,1,B)
   }
   return {at,body,draw}
 }
 function panda(){
   const {body,draw:f}=local(362,218,.173),white=0xfff6dd,black=0x162535,jade=0x23756b;
   const p=body('bench',0,.245,0,5.18,.49,4.81,jade);
   f(p,0,.125,0,5.89,.25,5.19,0xb5ab92,48,0,0,pillars);
   f(p,0,.33,0,5.47,.187,4.98,0x325a52,4,0,0,pillars);
   f(p,0,.477,0,5.3,.12,4.74,0xebb047,5,0,0,pillars);
   f(p,0,.692,2.3,3.1,.83,.133,0x344e4f,4);
   f(p,0,.703,2.394,2.96,.73,.053,0xffffff,111);
   const o=body('tree',0,2.04,-.22,2.88,3.02,2.34,white);
   const b=(...a)=>f(o,...a);
   b(0,1.62,-.18,2.38,1.86,2.11,white);
   b(0,2.314,-.23,2.66,.811,2.27,black);
   b(0,1.72,.71,1.72,1.571,.68,0xfffcf2,0,.185);
   b(0,2.71,.09,2.37,.246,2.18,jade);
   b(.964,2.189,1.165,.469,1.01,.226,0x23a688,0,-.092,.133);
   b(0,2.613,1.174,2.319,.213,.205,0x209e81,4);
   b(.977,1.824,1.208,.56,.166,.224,0xffc040,4,0,.133);
   for(let s of [-1,1]){
      b(s*.994,1.013,.86,.908,.83,1.66,black,0,-.137,0,stat,s*.292);
      b(s*1.143,1.013,1.69,.53,.459,.093,0x506170,4,0,0,stat,s*.292)
   }
   b(1.38,2.119,.266,.736,1.46,1.02,black,0,.4,.39);
   b(-1.61,2.685,.432,.74,1.78,1.02,black,0,-.259,.513);
   b(-2.058,3.564,.276,.812,.83,.899,black,0,-.092,.172);
   b(-2.123,3.49,.742,.453,.482,.09,0xf49a85,0,-.13,.23);
   for(let i=-1;i<=1;i++)b(-2.104+i*.237,3.851-.048*abs(i),.738,.151,.142,.081,0xf4b29d);
   const q=body('tree',0,3.869,-.03,3.39,2.53,2.46,white);
   const head=(...a)=>f(q,...a);
   head(0,3.816,-.043,3.28,2.23,2.52,white);
   head(0,4.829,-.04,2.62,.446,2.26,white);
   head(0,3.57,1.201,1.134,.696,.468,0xfffdf1);
   head(0,3.698,1.477,.391,.219,.098,black);
   head(0,3.458,1.489,.171,.114,.071,black);
   for(let s of [-1,1]){
     head(1.479*s,5.233,.18,1.078,1.078,1.15,black,0,.135,-s*.241);
     head(1.46*s,5.256,.794,.597,.534,.094,0x415460,0,.09,-s*.241);
     head(.853*s,3.977,1.217,.855,.922,.215,black,0,0,s*.254);
     head(.74*s,4.028,1.339,.244,.253,.09,0xfffcf5);
     head(.717*s,4.009,1.4,.144,.151,.043,0x354653);
     head(1.133*s,3.379,1.247,.47,.134,.116,0xf9a88d);
     head(.188*s,3.481,1.486,.259,.066,.058,0x322626,0,0,.26*s)
   }
   for(let j=0;j<8;j++){
     const a=-.92+1.84*j/7,X=sin(a)*3.7,Z=-cos(a)*3.49,h=2.7+1.67*sin(j*1.91)**2;
     const arm=body('tree',X,h*.5,Z,.157,h,.157,0x527540);
     f(arm,X,h*.5,Z,.136,h,.139,0x527940,4);
     for(let i=1;i<=3;i++){
       const s=i%2?-1:1;
       f(arm,X,h*.235*i,Z,.153,.079,.16,0x91b64c);
       f(arm,X+.374*s,h*.226*(1+i),Z,.992,.214,.471,i===2?0x699836:0x9fbf39,52,-.247,.523*s)
     }
   }
 }
 function sculpture(){
    const {body,draw:f}=local(441.6,204.9,-.268),sides=[0xc2385e,0xed5c53,0xf79143,0xffc664,0xffda7e];
    const arch=(s,u)=>[s*(3.86*cos(u)+.079),.529+4.13*sin(u),s*1.08+.474*cos(1.5*u)];
    for(const s of [-1,1]){
     const p=body('trim',0,3.83,s*1.12,7.8,1.06,1.16,0xf9663d);
     for(let d of [-1,1]){
       const x=d*3.94,z=s*1.08+(d===s?.47:0);
       const base=body('pole',x,1.39,z,1.15,2.68,1.13,0xce4b48);
       f(base,x,.149,z,1.46,.29,1.37,0xbead9d,48);
       f(base,x,.376,z,1.09,.31,1.11,0x823c36,4)
     }
     for(let i=0;i<20;i++){
       const u=i*PI/20,v=u+PI/20,[x,y,z]=arch(s,u),[X,Y,Z]=arch(s,v);
       const turn=atan2(Y-y,X-x),L=hypot(X-x,Y-y),th=.241+.22*sin(v*2.04)**2;
       f(p,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,L+.076,th,.787,sides[floor(i/4)],4,.06,turn);
       f(p,(x+X)*.5,(y+Y)*.5-.084,(z+Z)*.5+.417,L+.028,.091,.046,0xffe5ad,7,.061,turn);
       if(i%2===1){
          const b=arch(-s,PI-v);
          if(s>0)f(p,X,Y,Z*.5+b[2]*.5,.151,.154,abs(Z-b[2])+.12,0xd38b61,4)
       }
     }
    }
 }
 function parkGate(u,v,a){
    const {body,draw:f}=local(u,v,a),red=0x965338,gold=0xe9ac4d;
    for(let s of [-1,1]){
      const p=body('pole',s*3.22,1.94,0,.437,3.89,.595,red);
      f(p,3.22*s,1.919,0,.43,3.84,.562,red,51);
      f(p,3.22*s,.236,0,.812,.475,.87,0xc4b79e,48);
      for(let d of [-1,1])f(p,3.22*s,3.257,d*.278,1.42,.277,.231,gold,5);
      f(p,3.22*s,2.981,0,1.04,.261,.631,0x9a6840,51);
      f(p,3.22*s,3.683,0,1.53,.258,.61,0x3a7466,4);
      const lantern=body('trim',3.929*s,2.68,0,.531,.671,.567,0xf24829);
      f(lantern,3.929*s,3.16,0,.054,.69,.063,0x5e3a26);
      f(lantern,3.929*s,2.686,0,.495,.623,.506,0xe83c29,7,0,0,pillars);
      for(const dy of [-.285,.285])f(lantern,3.929*s,2.686+dy,0,.497,.074,.514,gold,5);
      f(lantern,3.929*s,2.19,0,.118,.289,.142,gold,4)
    }
    const g=body('trim',0,3.998,0,9.54,1.88,1.72,0x214c4a);
    f(g,0,3.679,0,8.94,.253,.436,red,51);
    for(let j=0;j<4;j++)f(g,0,4.14+j*.174,0,9.49-j*.401,.183,1.924-j*.475,j%2===0?0x275754:0x35706d,5);
    for(let s of [-1,1]){
       f(g,4.358*s,4.374,0,1.23,.165,1.886,0x305f5e,4,0,s*.243);
       f(g,0,3.583,.341*s,4.84,1.11,.096,0xffffff,111,0,0,stat,s<0?PI:0)
    }
    f(g,0,3.619,0,4.96,1.23,.563,0xf8be57,4)
 }

 function games(){
   const [u,v,a]=soccer,{body,draw:f}=local(u,v,-a);
   for(let s of [-1,1]){
     const x=s*10.32,paint=0xfeffea;
     for(let k of [-1,1]){
       let post=body('pole',x,.946,k*2.01,.167,1.925,.161,paint);
       f(post,x,.955,k*2.01,.164,1.91,.165,paint,4);
       f(post,x+.582*s,.875,k*2.01,.096,2.23,.091,paint,4,0,s*.585)
     }
     const net=body('trim',x+s*1.15,.88,0,.133,1.835,4.02,0x426769);
     f(net,x,1.879,0,.163,.162,4.161,paint,4);
     f(net,x+s*1.15,.049,0,.141,.098,4.12,paint);
     for(let i=-6;i<=6;i++)f(net,x+.587*s,.976,.309*i,.028,2.221,.029,0xc4e2df,0,0,s*.554);
     for(let i=1;i<6;i++)f(net,x+1.167*s*(1-i/6),1.86*i/6,0,.032,.026,4.06,0xc4e2df);
     for(let k of [-1,1]){
       const y=4.09,Z=7.48*k,X=s*11.13;
       const mast=body('pole',X,y,Z,.131,2*y,.13,0x273c4b);
       f(mast,X,y,Z,.135,2*y,.135,0x344959,4);
       f(mast,X,.34,Z,.491,.68,.498,0x7a8181,48);
       f(mast,X,2*y,Z,1.43,.92,.177,0x1e3a48,4,-.35*k);
       for(let j of [-.45,0,.45])for(let n of [-1,1])f(mast,X+j,2*y+n*.208,Z-.13*k,.336,.308,.105,0xffe6ad,7,-.35*k);
       const flag=body('cone',X*.919,.59,k*6.221,.07,1.19,.072,0xe8622d,false);
       f(flag,X*.919,.59,k*6.221,.055,1.18,.051,0xffe2bf);
       f(flag,X*.919+.231,1.031,k*6.221,.451,.297,.059,0xfc652b,7)
     }
     const score=body('bench',s*3.99,.46,-7.74,6.29,.97,1.692,0x81a5bb);
     for(let q=0;q<2;q++){
      f(score,s*3.99,.197+q*.194,-7.36-.782*q,6.24,.407+q*.397,.792,0x9caeb2,48);
      for(let j=-3;j<=3;j++){
        let X=s*3.99+j*.857,H=.511+q*.459,Z=-7.355-.782*q;
        f(score,X,H,Z,.766,.12,.465,q%2?0xffb647:0x1869a2,4);
        f(score,X,H+.212,Z-.218,.766,.428,.116,q%2?0xf58534:0x276ca1,4,.109)
      }
     }
   }
   const ball=body('bench',.04,.208,0,.382,.413,.394,0xf8faf7,false);
   f(ball,.04,.202,0,.399,.396,.399,0xfffded,0,.27,.19,greens);
   for(let j=0;j<5;j++)f(ball,.04+.158*cos(j*TAU/5),.21+.058*(j%2),.158*sin(j*TAU/5),.103,.134,.115,0x21404c,0,.13,.12);
   for(let [x,z,t] of tennis){
      const {body:b,draw:d}=local(x,z,-t);
      for(let s of [-1,1]){
        const o=b('pole',0,.525,s*3.565,.092,1.06,.091,0x315163);
        d(o,0,.519,s*3.565,.09,1.039,.091,0x324756,4)
      }
      const q=b('bench',0,.53,0,.079,.93,7.11,0x315464);
      for(let i=0;i<5;i++)d(q,0,.221+.176*i,0,.041,.039,7.14,i===4?0xf4eee4:0x436975);
      for(let i=-9;i<=9;i++)d(q,0,.559,.363*i,.035,.822,.038,0x29485a);
      d(q,3.66,.135,-2.22,.22,.22,.22,0xe1fe43,0,0,0,greens)
   }
 }
 function playground(u,v,a,small=false){
   const {body,draw:f,at}=local(u,v,a),teal=0x328589,red=0xe45f3b,sun=0xffbc41;
   for(const t of (small?[0]:[-1,1])){
      const X=t*1.716,[x,z]=at(X,-.464);
      const s=ParkSlides.build('桂溪儿童乐园',x,z,a-HPI,1.45,small?4.36:5.73,
        t>0?0x4ba2c8:sun,t>0?teal:red,0,null,true);
      f(s.platform,X,4.282,-.464,.108,.765,.103,0xfdebd9);
      f(s.platform,X+.31,4.48,-.464,.588,.303,.104,t<0?red:sun,7)
   }
   if(!small){
      const p=body('trim',0,1.386,-.452,1.91,.21,1.15,0xb68458);
      for(let k=-2;k<=2;k++)f(p,k*.349,1.34+.04*abs(k),-.452,.331,.141,1.14,0xac7844,51);
      for(let j of [-1,1])f(p,0,1.97,-.46+j*.548,1.971,.079,.083,teal,4)
   }
 }
