// Cab-over three-axle tipper. The front and last axle are the suspension
// samples. The forward bogie interpolates them like the ladder truck.
const tippers=[],tipperPin=[-1.177,0,-3.858];
function tipperFace(g,level){
 const close=!level,stone=0x37393c,chrome=0xbec1b8;
 // Pressed steel cab corners wrap around to meet the door returns.
 const row=(h,z,w)=>{
   const corner=[[0,0],[.76,.006],[.91,.022],[.969,.054],[.999,.134],[1,.222]];
   return [...corner.slice(1).reverse().map(([t,f])=>[-w*t,h,z+f]),
     ...corner.map(([t,f])=>[w*t,h,z+f])]
 };
 const rings=[row(.438,-4.018,1.124),row(.509,-4.107,1.176),row(.975,-4.094,1.195),
   row(1.057,-4.023,1.192),row(1.11,-4.042,1.18),row(1.221,-4.077,1.187),
   row(1.794,-4.041,1.179),row(1.877,-4.021,1.178)];
 for(let i=1;i<rings.length;i++){
   g.s=i===4?0:2;g.link(rings[i-1],rings[i],i===4?0x302426:body)
 }
 g.s=0;
 g.box(0,.571,-3.753,1.67,.401,.533,carbon);
 g.box(0,1.231,-3.704,1.531,1.121,.481,0x50252a);
 g.box(0,1.808,-4.048,2.137,.053,.039,carbon);
 g.box(0,1.318,-4.086,1.592,.456,.063,stone);
 g.box(0,.699,-4.098,1.371,.221,.036,carbon);
 g.box(0,.692,-4.124,1.31,.038,.021,grey);
 // The two grilles share a thin crossbar. The dark cells at the closest
 // level are real hexagons inset from the silver surround.
 for(const y of [1.224,1.416]){
   g.box(0,y,-4.119,1.451,.155,.014,0x10161b);
   if(close)for(let i=-8;i<=8;i++)for(let j of both){
     const x=i*.081+j*.019,v=y+j*.033;
     g.face(Array.from({length:6},(_,a)=>[x+.042*sin(a*PI/3),v+.038*cos(a*PI/3),-4.128]),0x414344);
     g.face(Array.from({length:6},(_,a)=>[x+.036*sin(a*PI/3),v+.032*cos(a*PI/3),-4.13]),0x0a0f15)
   }
 }
 g.box(0,1.324,-4.134,1.86,.019,.018,chrome,alloy);
 g.disc(0,1.325,-4.142,.172,.028,0x353a40,2,0,close?24:12);
 g.disc(0,1.325,-4.158,.158,.014,chrome,2,alloy,close?26:12,.127);
 for(const s of both)g.pipe([.102*s,1.272,-4.167],[.011*s,1.403,-4.167],.033,.027,bright,alloy,true);
 g.box(0,.692,-4.143,.501,.176,.025,0xe8ad30);
 if(close){
   districtTag(g,39,.692,-4.161,-1,0x241e19);
   for(let i=0;i<4;i++){
     const x=-.95+.091*i;
     g.box(x,1.651,-4.069,.044,.047,.018,chrome,alloy,0,0,-.17);
     g.box(x-.007,1.691,-4.067,.063,.015,.016,chrome,alloy)
   }
 }
 for(const s of both){
   // A tapered lens with a stacked white reflector and amber indicator.
   const light=(f,z,col,mat=0)=>g.face([[.967-.192*f,.768-.178*f],[.967+.15*f,.768-.178*f],
     [.967+.15*f,.768+.182*f],[.967-.085*f,.768+.139*f]].map(([x,y])=>[s*x,y,z]),col,mat);
   light(1.09,-4.108,0x443c3b);light(1,-4.116,chrome,alloy);
   light(.87,-4.124,0xf9ebc5,led);
   g.box(s*.987,.753,-4.134,.239,.023,.015,grey);
   g.box(s*1.065,.692,-4.137,.063,.083,.023,indic);
   if(close){
     g.disc(s*.984,.841,-4.136,.068,.018,0xfaf9df,2,alloy,14,.048);
     g.box(s*.914,.691,-4.136,.136,.065,.016,bright,led);
     g.box(s*.647,2.927,-3.932,.174,.052,.073,carbon);
     g.box(s*.647,2.931,-3.975,.114,.036,.023,0xe19244);
     g.box(s*.902,1.079,-4.068,.489,.016,.036,ink,0,0,0,s*.162)
   }
 }
}
function tipperSide(g,v,s,close,hinged){
 const x=s*1.177,z=-3.858;
 // The driver's panel uses hinge-local coordinates. The passenger side is
 // baked with the rest of the shell and always has the same window rake.
 const pt=(d,y,u)=>[s*d+(hinged?0:x),y,u+(hinged?0:z)];
 const box=(d,y,u,...args)=>g.box(...pt(d,y,u),...args);
 const section=[pt(0,1.861,.022),pt(0,1.861,1.38),pt(0,2.845,1.38),pt(0,2.845,.185)];
 v.face(section,0x3a4a58,pane);
 g.rail([...section,section[0]],.058,.067,carbon);
 box(-.021,1.477,.714,.093,.761,1.398,body);
 box(.028,1.811,.723,.019,.041,1.363,0x632d2d);
 box(.032,1.354,.744,.015,.034,1.332,0xc07c54);
 box(.048,1.517,1.159,.046,.097,.217,carbon);
 box(.064,1.538,1.159,.037,.035,.191,grey);
 box(0,2.343,1.356,.083,.977,.061,body);
 if(close){
   box(.021,2.328,.323,.037,.948,.024,ink);
   box(.034,1.201,.31,.024,.07,.291,0xe0cfb3);
   for(let i=0;i<5;i++)box(.048,1.201,.204+i*.049,.008,.04,.026,0x4d3934);
   box(-.092,1.583,.663,.13,.071,.479,carbon);
   box(-.166,1.673,.611,.026,.05,.179,silver)
 }
}
function tipperCab(g,v,k,level){
 const close=!level;
 serviceCab(g,v,drivingProfiles[39],39,k,level);
 tipperFace(g,level);
 g.box(0,1.161,-2.994,2.303,.141,1.907,iron);
 g.box(0,1.964,-2.058,2.364,1.961,.116,body);
 g.box(0,2.166,-2.124,1.89,.549,.021,carbon);
 g.box(0,1.302,-2.683,1.051,.359,1.228,carbon);
 const door=new MeshKit(),glass=new MeshKit();
 tipperSide(door,glass,-1,close,true);
 tipperSide(g,v,1,close,false);
 for(const s of both){
   const X=s*1.175;
   g.box(X,1.976,-2.253,.089,1.792,.383,body);
   g.box(X,2.901,-2.946,.103,.139,1.837,body);
   g.box(X,1.431,-2.416,.097,.695,.019,0x50272a);
   g.box(X,1.539,-3.873,.092,.727,.038,0x632c28);
   g.pipe([X,1.846,-3.868],[X,2.867,-3.702],.069,.068,body);
   // Two brackets rather than a mirror hovering next to the glass.
   const a=s*1.384;
   g.rail([[X,1.921,-3.853],[a,2.063,-4.021],[a,2.823,-4.021],[X,2.876,-3.748]],.037,.034,black);
   g.box(a,2.436,-4.039,.236,.436,.151,carbon,matte,-s*.14);
   g.box(a,2.444,-3.957,.203,.389,.022,mirror,0,-s*.14);
   g.box(a,2.113,-4.026,.228,.155,.151,ink);
   g.box(s*1.054,.742,-3.579,.279,.677,.569,body);
   for(let i=0;i<2;i++){
     g.box(s*1.203,.512+i*.292,-3.58,.026,.195,.481,black);
     g.box(s*1.156,.454+i*.292,-3.58,.152,.049,.513,grey)
   }
   const arch=Array.from({length:15},(_,i)=>[s*1.184,.501+.64*sin(i*PI/14),-2.61-.64*cos(i*PI/14)]);
   g.rail(arch,.077,.095,body);
   g.box(s*1.011,.422,-1.957,.439,.563,.061,carbon);
   if(close){
     for(let j=0;j<3;j++)g.box(s*1.212,2.023+j*.084,-2.242,.029,.039,.2,ink);
     for(let j=0;j<4;j++)g.box(s*.704,3.052,-3.43+j*.382,1.011,.024,.041,0xa63a33)
   }
 }
 return {door:door.batch(24),side:glass.batch(24,true)}
}
// Dust-darkened steel box above the rails. The side gates have their own
// inner wall, recessed panels, tie hooks, corner posts and a rear pivot.
function tipperBed(g,level){
 const close=!level,far=level>1,earth=0x846853,rib=0x6a5243,lip=0x947762;
 g.box(0,.816,.291,1.234,.375,7.414,carbon);
 g.box(0,1.186,1.039,2.36,.182,5.913,0x54443a);
 g.box(0,2.016,-1.811,2.387,1.724,.143,earth);
 g.box(0,2.999,-1.857,2.408,.303,.177,rib);
 g.box(0,3.096,-2.021,2.467,.116,.487,lip);
 g.box(0,1.986,4.002,2.428,1.631,.119,earth);
 for(const z of [-2.61,1.36,2.61])g.disc(0,.516,z,.128,1.931,ink,0,0,10);
 for(const s of both){
   g.box(s*1.153,1.989,1.088,.113,1.474,5.749,earth);
   g.box(s*1.191,2.758,1.067,.114,.096,5.944,lip);
   g.box(s*1.172,1.294,1.068,.152,.165,5.92,rib);
   g.box(s*1.183,1.975,1.082,.113,.084,5.754,rib);
   for(let i=0;i<=7;i++){
     const z=-1.781+.825*i;
     g.box(s*1.204,2.005,z,.089,1.52,.099,rib);
     if(far)continue;
     g.box(s*1.222,1.324,z,.082,.252,.143,0x55483f);
     g.disc(s*1.242,1.382,z,.046,.07,grey,0,0,8);
     if(i===7)continue;
     for(let j=0;j<2;j++){
       const y=1.667+j*.604;
       g.box(s*1.21,y,z+.411,.045,.417,.565,i%3?0x785e4c:0x775e50);
       if(close){
         g.box(s*1.233,y+.197,z+.411,.02,.029,.541,lip);
         g.box(s*1.237,y-.197,z+.411,.014,.028,.552,0x584232);
         g.box(s*1.233,y+.063,z+.682,.023,.249,.027,rib)
       }
     }
     g.box(s*1.244,1.272,z+.406,.018,.062,.546,0xebe1c7);
     g.box(s*1.258,1.272,z+.292,.013,.065,.269,0xb84026);
     if(close)for(let j=0;j<2;j++)g.disc(s*1.25,2.497+j*.113,z,.024,.023,0xafa38c,0,alloy,8)
   }
   g.box(s*.977,.771,-1.283,.428,.634,1.01,s<0?0x827e70:iron);
   g.box(s*.983,.725,-.153,.415,.626,1.024,s<0?0x766f62:carbon);
   g.box(s*1.006,.836,3.757,.46,.389,.557,carbon);
   for(let i=0;i<3;i++)g.box(s*(.218+.424*i),1.957,4.083,.098,1.441,.074,rib);
   g.box(s*.956,.82,4.062,.568,.237,.072,black);
   g.box(s*.952,.824,4.111,.162,.129,.037,stop);
   g.box(s*.795,.824,4.111,.135,.128,.037,rLamp);
   g.box(s*1.127,.824,4.111,.136,.128,.037,indic);
   g.box(s*.898,.491,3.236,.717,.615,.073,0x262930);
   if(far)continue;
   for(let i=0;i<2;i++){
     g.box(s*1.129,.513+i*.209,-.685,.118,.091,2.921,grey);
     g.box(s*1.19,.514+i*.209,-.684,.024,.035,2.876,0xbcb099);
     g.box(s*1.085,.79,-1.703+i*1.992,.092,.683,.095,iron);
     g.box(s*.91,1.093,3.813+i*.166,.626,.091,.102,0x574637)
   }
   g.box(s*.966,1.121,2.006,.571,.069,2.417,iron);
   g.disc(s*1.142,1.148,3.941,.113,.197,0x4a4038);
   for(let i=0;i<4;i++){
     const z=-1.62+.589*i;
     g.box(s*1.199,.801,z,.057,.557,.042,carbon);
     g.box(s*.948,1.087,z,.509,.048,.038,carbon)
   }
   g.disc(s*.507,.797,3.826,.106,.605,grey,0,0,10)
 }
 for(let i=0;i<3;i++)g.box(0,1.257+.722*i,4.087,2.485,.095,.094,lip);
 g.box(0,.493,3.979,2.303,.132,.149,iron);
 g.box(0,.788,4.021,.51,.182,.063,0xe7b334);
 if(!far){
   districtTag(g,39,.788,4.062,1,0x241e19);
   for(let s of both){
     g.box(s*.672,.737,3.909,.157,.539,.122,grey);
     g.box(s*.791,.485,4.061,.639,.073,.025,0xf0e9d4);
     g.box(s*.812,.485,4.08,.286,.072,.019,0xb83c30);
     g.disc(s*.824,1.794,-1.979,.055,2.145,carbon,1,0,10)
   }
 }
}
function tipperDoor(c,h,m,color,hp){
 fit(m,B,...tipperPin,1,1,1,-clamp(c.door||0,0,1.31));
 put(h.door,B,color,hp);put(h.side,B,color,hp)
}
function drawTipper(c){
 if(c.dead||c===vehicle&&!viewer&&!director&&(modeCam===1||c.nearLens))return;
 const q=camera.position,d2=(q.x-c.x)**2+(q.y-c.y)**2+(q.z-c.z)**2;
 const level=c===vehicle||d2<46**2?0:d2<125**2?1:2;
 let model=tippers[level];
 if(!model){
   const k=trucks[39],g=new MeshKit(k.L),v=new MeshKit(k.L);
   tipperBed(g,level);
   let parts=null;
   if(level===2){
     g.box(0,1.451,-2.959,2.36,.849,2.174,body);
     g.box(0,2.341,-2.977,2.337,.967,2.049,0x304253);
     g.box(0,2.916,-2.946,2.36,.191,2.005,body);
     g.box(0,1.336,-4.058,1.57,.443,.057,carbon);
     g.box(0,.764,-3.781,2.346,.61,.581,body);
     for(const s of both)g.box(s*.984,.844,-4.091,.332,.277,.039,led)
   }else parts=tipperCab(g,v,k,level);
   model=tippers[level]={...parts,g:g.batch(24),v:v.batch(24,true)}
 }
 const hp=StreetDamage.mask(c)?1:c.hullMax?clamp(c.hull/c.hullMax):1;
 heavyMotion(c,model,level,hp)
}
