// Watercraft and airborne vehicles. The original trim, controls, wash, wake,
// navigation lights and breakaway pieces are still driven by AeroBay.
const navy=0x153453,foam=0xecf8f8,orange=0xfc6e27,teal=0x13c4c6,jetBlue=0x195186,leather=0x364a5a;
function hullLoft(g,rows,skin,deck,belly,n=4){
 // z, beam at rail, beam at chine, beam at heel, crown, chine, heel.
 for(let side of both){
    let last;
    for(let i=0;i<rows.length;i++){
       const [z,a,b,c,h,k,l]=rows[i],at=(x,y)=>[x*side,y,z];
       let ring=[at(0,h+.014),at(a*.639,h+.009),at(a,h),at(mix(a,b,.618),mix(h,k,.308)),at(b,k),
          at(b*.947,mix(k,l,.351)),at(mix(b,c,.692),mix(k,l,.786)),at(c,l+.022),at(0,l)];
       if(i>0){
         for(let j=0;j<ring.length-1;j++){
            g.s=134+(j<2?1:j<4?2:j<7?3:4);
            const shade=j<2?(deck[i-1]||deck[0]):j<4?(skin[i-1]||skin[0]):belly;
            if(j===5&&n<3)continue;
            const t=n<3&&j===4?6:j+1;
            g.q(last[j],last[t],ring[t],ring[j],shade)
         }
       }
       g.s=0;if(!i||i===rows.length-1)g.face(ring,belly);last=ring
    }
 }
}
function spindle(g,rows,colors,n=14,bevel=1){
 const ring=([z,x,y,w,h])=>Array.from({length:n},(_,i)=>{
    const u=i*TAU/n,s=sin(u),c=cos(u);
    return [x+Math.sign(s)*pow(abs(s),bevel)*w,y+Math.sign(c)*pow(abs(c),bevel)*h,z]
 });
 let path=rows.map(ring);
 for(let i=1;i<path.length;i++){
    g.s=149;g.link(path[i-1],path[i],colors[min(colors.length-1,i-1)],true);g.s=0
 }
 g.face(path[0],colors[0]);g.face(path[path.length-1],colors[colors.length-1])
}
function archCanopy(g,v,rows,n,framed,closed=true){
 // The side panes join at a continuous airfoil crown.
 const rings=rows.map(([z,w,base,tall,shape=.73])=>Array.from({length:n+1},(_,i)=>{
   let a=PI*(i/n-.5),x=Math.sign(sin(a))*pow(abs(sin(a)),shape),y=pow(max(0,cos(a)),shape);
   return [w*x,mix(base,tall,y),z]
 }));
 v.s=153;v.strip(rings,0x366189,false,pane);v.s=0;
 if(closed){
    v.face(rings[0],0x366189,pane);
    v.face(rings[rings.length-1],0x366189,pane)
 }
 for(let j of framed){
   let rib=rings[j];
   g.rail(rib,.033,.046,j===0||j===rows.length-1?navy:0x7390a1,alloy)
 }
 for(let j of [0,n]){
    const rail=rings.map(row=>row[j]);
    g.rail(rail,.049,.056,ink);g.rail(rail.map(q=>upward(q,-.021)),.063,.034,silver,alloy)
 }
 return rings
}
function skiffCab(g,v,level){
 const close=!level;
 let rows=[[-3.012,.087,.124,.056,.812,.451,.245],[-2.819,.286,.307,.137,.79,.423,.187],
   [-2.517,.528,.591,.286,.761,.391,.132],[-2.248,.771,.854,.406,.734,.353,.041],
   [-1.698,1.022,1.113,.647,.679,.284,-.102],[-1.166,1.191,1.263,.772,.627,.217,-.182],
   [.538,1.209,1.281,.856,.604,.174,-.271],[1.252,1.151,1.234,.847,.568,.148,-.263],
   [2.181,1.079,1.121,.816,.547,.141,-.248]];
 hullLoft(g,rows,[orange,orange,orange,orange,0xf66527,0xe84529,0xd94227,0xc94029],[foam,foam,foam,foam,foam,carbon,navy,navy],navy,close?4:2);
 const n=close?10:6;
 let glass=[];
 for(let i=0;i<=n;i++){
   const u=i*2/n-1,q=u*u;
   glass.push([[u*.948,.882,-1.117+q*.047],[u*.918,1.134,-.997+q*.057],[u*.896,1.426,-.867+q*.056]])
 }
 v.s=160;v.strip(glass,0x365272,false,pane);v.s=0;
 g.rail(glass.map(row=>row[0]),.039,.047,ink);
 g.rail(glass.map(row=>row[2]),.041,.029,silver,alloy);
 for(let s of both){
    const a=glass[s===1?n:0],b=[1.125*s,.905,-.039];
    v.face([a[0],a[1],a[2],b],0x336075,pane);
    g.pipe(a[0],b,.059,.048,navy);
    const rail=rows.map(([z,x,w,u,y])=>[s*x,y+.081,z]);
    const stripe=rows.map(([z,x,w,u,y,t])=>[s*(w+.009),t+.009,z]);
    g.rail(rail,.052,.061,silver,alloy);g.rail(stripe,.052,.117,0x142536);
    g.rail(stripe.map(q=>shift(q,s*.021,.048)),.036,.036,0x7fe6e1,refl);
    g.rail(stripe.map(q=>shift(q,s*.017,.099)),.038,.029,amber);
    const lift=rail.slice(1,6).map(v=>upward(v,.133));
    for(let j=0;j<lift.length;j+=2)g.pipe(rail[j+1],lift[j],.024,.031,grey,alloy);
    g.rail(lift,.031,.032,silver,alloy);
    let side=[
       [s*1.181,.624,-1.032],[s*1.208,.873,-.743],[s*1.219,.988,-.434],
       [s*1.214,.963,1.314],[s*1.13,.798,1.769],[s*1.084,.604,2.136]
    ];
    g.link(side,side.map(q=>shift(q,-s*.118,.011)),foam);
    g.link(side,side.map(([x,y,z])=>[x,.589,z]),foam);
    g.rail(side.map(q=>shift(q,s*.012,.019)),.048,.061,orange);
    g.rail(side.slice(1,5).map(q=>shift(q,s*.017,-.117)),.035,.043,navy);
    const seat=s*.451;
    g.box(seat,1.071,.431,.576,.388,.109,leather,matte,0,-.132);
    g.box(seat,1.218,.459,.473,.052,.082,silver,alloy,0,-.134);
    g.box(seat,1.096,1.615,.687,.106,.244,0xd87a46,matte,0,-.131);
    g.box(seat,.879,1.266,.687,.126,.377,0xefdfc1,matte);
    for(let r of both){
       g.box(seat+.236*r,1.079,.233,.056,.366,.114,0x526c82,matte,0,-.092);
       g.box(seat+.211*r,1.081,.165,.028,.332,.019,teal);
       g.box(seat+.189*r,.902,.062,.032,.081,.529,0x728697)
    }
    if(close){
       for(let j=0;j<6;j++){
         g.box(seat,1.046+j*.033,.495,.383,.013,.021,0x29405a,matte,0,-.122);
         g.box(seat,.949,1.117+j*.059,.568,.021,.027,0xf6edda)
       }
       for(let j=0;j<5;j++){
         g.box(seat,.712,1.814+j*.069,.755,.014,.018,0x8d5a3f);
         g.box(s*1.224,.715,.453+j*.097,.021,.094,.034,0x304658,0,0,.319)
       }
       g.pipe([s*.401,.724,-1.709],[s*.378,.761,-2.151],.048,.044,grey,alloy);
       g.disc(.627*s,1.056,-.744,.088,.029,silver,2,alloy,14);
       g.disc(.627*s,1.056,-.727,.067,.017,carbon,2,matte,14);
       g.pipe([s*.627,1.056,-.715],[s*.596,1.094,-.714],.014,.014,orange);
       for(let j=0;j<4;j++)g.box(.323*s+.055*s*j,1.002,-.721,.037,.018,.027,j===1?orange:teal,refl)
    }
 }
 g.box(0,.737,-1.573,.673,.062,.483,foam,0,0,.059);
 g.box(0,.761,-1.598,.516,.046,.329,navy,0,0,.068);
 g.box(0,.787,-1.58,.471,.023,.291,0x567389,alloy,0,.064);
 g.box(0,1.079,-.778,1.627,.047,.169,navy);
 g.box(0,.94,1.531,1.641,.187,.171,0xdecfae);
 if(close)for(let i=0;i<9;i++)g.box(-.621+i*.15,.871,.876,.012,.011,.601,0x728694)
}
function rotorCab(g,v,level){
 const close=!level;
 const shell=[[-2.974,.251,.308,.217,.618,.463,.305],[-2.781,.517,.637,.413,.758,.463,.167],
   [-2.318,.98,1.06,.686,.767,.366,.004],[-1.34,1.112,1.192,.854,.722,.243,-.193],
   [.293,1.132,1.217,.898,.727,.168,-.226],[1.122,1.038,1.101,.818,.758,.216,-.112],
   [1.781,.663,.719,.454,.789,.353,.098]];
 hullLoft(g,shell,[orange,orange,orange,0xe75427,orange,orange],[amber,orange,carbon,carbon,orange,navy],navy);
 spindle(g,[[1.258,0,.948,.504,.437],[1.782,0,.989,.492,.382],[2.187,0,1.015,.407,.293],[4.427,0,1.152,.214,.172]],
    [teal,foam,navy],close?18:10,.82);
 const front=[[-2.884,.408,.716,.837],[-2.768,.589,.744,1.063],[-2.49,.881,.749,1.314],
   [-2.187,.983,.746,1.471],[-1.759,1.037,.742,1.553],[-1.251,1.059,.742,1.569],
   [-.439,1.074,.739,1.528]];
 let rings=archCanopy(g,v,front,close?16:8,[0,3,6],false);
 g.rail(rings.map(r=>r[(r.length-1)/2]),.062,.066,navy);
 spindle(g,[[-1.891,0,1.501,.736,.083],[-1.677,0,1.561,1.046,.127],[-.491,0,1.64,1.064,.169],
   [.629,0,1.682,.958,.19],[.947,0,1.57,.873,.119]],[foam,orange,orange,navy],close?18:10,.613);
 spindle(g,[[-2.484,0,.737,.432,.09],[-2.213,0,.794,.684,.121],[-1.997,0,.802,.665,.095]],[navy,iron],12,.724);
 g.disc(0,2.054,-.034,.201,.144,grey,1,alloy,18);
 g.disc(0,2.219,-.035,.24,.071,ink,1,alloy,18);
 for(let s of both){
   const x=s*1.107;
   g.box(x,1.098,.375,.047,.652,1.123,0x183650);
   g.box(x+s*.028,1.082,.384,.027,.555,1.038,0x377087,pane);
   g.pipe([s*1.098,.713,-.318],[s*1.093,1.421,-.318],.113,.089,amber);
   g.box(x+s*.063,.781,.359,.076,.028,1.125,0x36efea,refl);
   g.box(s*1.031,1.446,.212,.123,.111,1.971,0xffb23d);
   let rail=shell.map(([z,u,w,b,h,k])=>[s*(w+.011),k+.038,z]);
   g.rail(rail,.043,.047,orange);
   g.rail(rail.map(q=>upward(q,.043)),.033,.042,foam);
   g.box(s*.433,1.104,-.481,.467,.303,.096,leather);
   g.box(s*.433,1.262,-.449,.319,.103,.122,0x617380);
   g.box(s*.437,.866,-1.986,.319,.091,.142,ink,0,0,-.14);
   g.box(s*.437,.882,-1.909,.264,.037,.028,teal,refl);
   g.pipe([s*.336,.751,-1.457],[s*.356,.891,-1.473],.029,.031,grey);
   g.box(s*.334,.913,-1.468,.166,.051,.061,ink);
   g.rail([[s*.909,-.557,1.761],[s*.933,-.534,1.943],[s*.949,-.455,2.122]],.104,.116,orange);
   g.pipe([s*.948,-.486,-1.854],[s*.938,-.321,-2.14],.093,.091,orange);
   if(close){
     for(let q of both){
        g.box(s*.927,-.568,.844*q,.211,.119,.239,grey);
        g.box(s*.926,-.493,.851*q,.206,.031,.196,silver);
        g.box(s*.457+.181*q,1.313,-.489,.041,.182,.101,grey)
     }
     for(let i=0;i<6;i++){
        const z=.046+i*.167;
        g.box(s*.939,1.704,z,.129,.106,.058,0x314254,matte,0,-.233)
     }
     g.disc(s*.177,1.205,5.011,.808,.046,navy,0,alloy,28,.756);
     g.disc(s*.179,1.205,5.011,.705,.022,amber,0,alloy,28,.678);
     g.disc(s*.193,1.205,5.011,.145,.111,alloy,0,0,18);
     g.disc(s*.252,1.205,5.011,.081,.036,ink,0,alloy,12);
     for(let j=0;j<12;j++){
        const a=TAU*j/12;
        g.disc(s*.197,1.205+.781*cos(a),5.011+.781*sin(a),.019,.021,silver,0,alloy,5)
     }
     g.pipe([s*.762,.608,-2.493],[s*.891,.598,-2.38],.074,.059,led)
   }
 }
}
function jetCab(g,v,level){
 // Faceted silver body and champagne glass. Coordinates stay in the game model's frame.
 const close=!level,pearl=0xcdd6de,ash=0xa3b1bd,slate=0x677888,dark=0x394959;
 const sections=[[-4.434,.038,.068,.033,.556,.506,.457],[-4.052,.18,.242,.116,.627,.498,.344],
   [-3.411,.386,.529,.269,.733,.487,.223],[-2.662,.493,.656,.316,.772,.452,.129],
   [-1.876,.57,.81,.462,.807,.418,.019],[-.535,.732,1.039,.631,.936,.418,-.079],
   [.811,.719,1.09,.622,.976,.44,-.117],[1.874,.68,.868,.518,.948,.47,-.126],
   [2.627,.466,.56,.39,.85,.461,.067],[3.142,.334,.396,.273,.729,.435,.133]];
 hullLoft(g,sections,[dark,slate,ash,ash,slate,ash,ash,slate,dark],
   [slate,slate,pearl,pearl,slate,pearl,ash,ash,slate],0x667784);
 const hood=[[-2.786,.185,.746,.792],[-2.383,.353,.769,1.022],[-1.693,.474,.79,1.398],
   [-1.154,.498,.824,1.487],[-.712,.465,.889,1.419],[-.288,.371,.94,1.197],[.088,.236,.974,1.01]];
 const arcs=hood.map(([z,w,base,tall])=>Array.from({length:9},(_,i)=>{
   const a=PI*(i/8-.5);
   return [w*sin(a),mix(base,tall,cos(a)),z]
 }));
 // A warm inner surface keeps the canopy readable in both sunlight and shade.
 for(let i=1;i<arcs.length;i++)for(let j=0;j<8;j++){
   const u=arcs[i-1],w=arcs[i],shade=[0x735139,0xb98045,0xefbd67,0xffe1a0,0xffeabe,0xe1ae63,0xa36c3b,0x624c43][j];
   g.q(u[j],u[j+1],w[j+1],w[j],i===6?slate:shade,alloy)
 }
 for(const i of [0,4,6])g.rail(arcs[i],.036,.038,dark,alloy);
 for(const i of [0,8])g.rail(arcs.map(r=>r[i]),.079,.063,dark);
 spindle(g,[[-.422,0,1.03,.291,.151],[.21,0,1.032,.394,.097],[1.621,0,.977,.318,.076],
   [2.463,0,.863,.182,.077]],[ash,pearl,ash],8,.75);
 for(const s of both){
   const x=s*.941;
   spindle(g,[[-1.419,x,.46,.203,.2],[-1.142,x,.474,.386,.322],
      [-.678,x,.517,.431,.404],[.752,x,.55,.531,.459],[1.871,x,.524,.501,.486],
      [2.469,x,.482,.486,.444],[2.924,x,.451,.453,.411]],
      [dark,slate,ash,ash,slate,dark],close?10:8,.626);
   g.disc(x,.447,2.991,.448,.267,dark,2,alloy,12);
   g.disc(x,.447,3.127,.429,.086,ash,2,alloy,12,.377);
   g.disc(x,.447,3.158,.387,.076,0x273542,2,alloy,12,.342);
   if(!close)continue;
   g.rail(sections.slice(0,5).map(([z,u,w,a,h,j])=>[s*(w+.012),j+.027,z]),.032,.028,0x445669);
   g.rail([[s*.662,.894,-.384],[s*.747,1.005,.684],[s*.775,.966,1.388]],.043,.029,slate);
   for(let j=0;j<3;j++)g.pipe([s*.379,1.005,.347+j*.118],[s*.641,1.016,.392+j*.118],.038,.029,dark);
   for(let j=0;j<10;j++){
      const a=TAU*j/10;
      g.pipe([x+.45*sin(a),.447+.433*cos(a),2.728],[x+.437*sin(a),.447+.439*cos(a),3.109],.024,.029,slate,alloy)
   }
 }
}
function aeroPlan(k,level,parts){
 if(level>1)return null;
 const i=k*2+level;
 if(extras[i])return extras[i];
 const g=new MeshKit(),v=new MeshKit();
 if(k===1)skiffCab(g,v,level);else if(k===2)rotorCab(g,v,level);else jetCab(g,v,level);
 if(typeof AeroBay!=='undefined')AeroBay.finish?.(k,level,g,v);
 const remove=parts.map(p=>{
   if(p.shell||p.t===6)return true;
   const e=p.m.elements,x=abs(e[12]),y=e[13],z=e[14];
   if(k===1&&y<.572&&hypot(e[8],e[9],e[10])>.625&&z<2.135&&x>.33)return true;
   if(k===2&&x<.027&&y>1.221&&z<-.405&&hypot(e[0],e[1],e[2])>1.998)return true;
   if(k===2&&z< -1.754&&y>.996&&y<1.562&&x<1.119)return true;
   if(k===2&&z<-.314&&y>1.399&&y<1.689&&x<.991)return true;
   if(k===3&&y>1.019&&z<-.47&&x<.59&&z> -2.364)return true;
   if(k===3&&x>.814&&y>.346&&y<.724&&z>.721&&z<1.087&&hypot(e[8],e[9],e[10])>3.24)return true;
   return false
 });
 let attach,veil;
 if(k===2&&!level){
    let rotor=new MeshKit(),trails=new MeshKit();
    const blade=[[.277,.112,.055,0],[.571,.174,.057,0],[1.466,.17,.052,0],[2.723,.153,.039,.027],
      [3.524,.141,.033,.032],[3.941,.146,.028,.055],[4.218,.127,.027,.078],[4.645,.124,.026,.149],[4.816,.098,.021,.206]];
    const rows=blade.map(([z,w,h,x])=>[[x-w,h*.58,z],[x-w*.526,h,z],[x+w*.921,h*.19,z],[x+w,-h*.294,z],[x-w*.815,-h,z]]);
    for(let i=1;i<rows.length;i++){
       let col=i===1?silver:i===5?grey:i===7?foam:i===8?orange:carbon;
       rotor.link(rows[i-1],rows[i],col,true)
    }
    rotor.face(rows[rows.length-1],indic);
    rotor.box(0,.031,.749,.123,.081,.794,grey,alloy);
    rotor.box(0,.018,.364,.174,.094,.139,silver,alloy);
    rotor.box(-.112,.038,1.333,.031,.037,1.069,0xa1b9bd);
    for(let j=0;j<12;j++){
       const theta=-j*.053;
       const row=(t,a)=>[sin(t)*a,.009,cos(t)*a];
       const k=round(255*(1-j/12)),c=k<<16|0xbce1;
       trails.q(row(theta,.959),row(theta,4.773),row(theta-.053,4.773),row(theta-.053,.959),c,-15)
    }
    attach=rotor.batch(104);veil=trails.batch(48,true)
 }else if(k===1&&!level){
    let fin=new MeshKit();
    spindle(fin,[[-.369,0,.871,.191,.119],[-.219,0,.899,.312,.231],[.225,0,.917,.318,.235],[.322,0,.889,.243,.163]],
       [0x26334a,0x293d54,0x2b3f59],14,.633);
    fin.disc(0,.268,.364,.182,.046,alloy,2,0,18,.149);
    for(let s of both){
       fin.box(s*.308,.906,.014,.021,.046,.382,amber);
       for(let i=0;i<5;i++)fin.box(.207*s,1.104,-.092+i*.052,.109,.027,.03,silver,alloy);
       fin.box(s*.241,.553,.031,.068,.113,.519,navy);
       fin.box(s*.246,.649,.043,.071,.019,.446,teal,refl)
    }
    fin.box(0,.931,.337,.384,.076,.034,amber);
    fin.box(0,.811,.315,.217,.029,.012,ink);
    attach=fin.batch(88)
 }
 return extras[i]={remove,g:g.batch(48),v:v.batch(48,true),attach,veil}
}
function aero(c,m,k,h,s,hp,drive){
 put(h.g,m,0xffffff,hp);put(h.v,m,0xffffff,hp);
 if(k===2&&h.attach){
    for(let j=0;j<4;j++){
      const theta=s.phase+j*HPI;
      fit(m,C,0,2.321,-.03,1,1,1,theta,.018*(1-s.staff));
      put(h.attach,C,0xffffff,hp);
      if(s.staff>.148)put(h.veil,C,0xffffff,hp,s.staff)
    }
 }else if(k===1&&h.attach){
   for(let side of both){
      const broken=side>0&&hp<.53;
      fit(m,C,side*.779,0,2.427,1,1,1,-.423*s.turn,.029,broken?.157:0);
      put(h.attach,C,0xffffff,broken?hp:1)
   }
 }
 if(!drive||!h.attach&&k===1)return;
 const visor=(x,y,z,t)=>{
    cubeAt(m,x,y,z-.211,.298,.021,.017,0x4a7395,5,0,0,t*.026);
    cubeAt(m,x-.113,y+.008,z-.212,.046,.023,.018,0x9cd0e7);
    cubeAt(m,x,y-.126,z-.183,.079,.014,.013,0x743c3c);
    for(let side of both){
       cubeAt(m,x+.195*side,y-.018,z-.013,.034,.099,.071,0x7795a9);
       cubeAt(m,x+.194*side,y-.022,z-.036,.042,.036,.053,amber)
    }
 };
 if(k===1)visor(-.44,1.522,.073,s.turn);
 if(k===2)visor(-.438,1.178,-1.106,s.turn);
 if(k===3)visor(0,1.119,-1.027,s.turn)
}
