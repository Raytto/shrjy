 // The metro portal is a covered public shortcut. There is no train simulation below the deck.
 function metroPortal(){
  const b=site('锦城广场站 · E2',MX(368.73),MZ(138.6),3.74,5.84,3.44,1,.053,'metroEntrance');
  for(let z of [-1.92,0,1.92]){
   const f=blockAt(b,0,'floor',0,.067,z,3.71,.121,1.916,0xacb1ae,48);
   for(let j of [-1,0,1])band(b,f,0,.144,z+j*.615,.35,.046,.558,0xf9b93b,5);
   for(let s of [-1,1]){
    const x=s*1.633,t=blockAt(b,0,'wall',x,1.412,z,.164,2.754,1.971,0x91b6c9,6);
    band(b,t,x,.51,z,.289,1,1.961,slate,4);
    band(b,t,x,1.052,z,.328,.082,1.974,alum,5);
    band(b,t,x,1.428,z+s*.91,.224,2.873,.115,ivory,5);
    band(b,t,s*1.469,2.623,z,.078,.11,1.929,ice,7);
    const roof=blockAt(b,0,'trim',.929*s,2.804,z,1.89,.178,1.944,0x90afba,6);
    band(b,roof,.93*s,2.933,z,2,.143,2.012,0xdbe0df,5,0,0,-.109*s);
    band(b,roof,1.899*s,2.814,z,.11,.222,2.044,0x286187,4)
   }
  }
  for(let s of [-1,1])boardAt(b,0,0,2.924,2.899*s,3.84,.896,195,s>0?0:PI);
  boardAt(b,0,1.83,2.577,0,3.85,.924,195,HPI);
  boardAt(b,0,-1.83,2.577,0,3.85,.924,195,-HPI);
  for(let v of [85.7,95.5,125.5,148.49]){
   let x=MX((v>116?368.88:366.7)+.043*(v-118)),z=MZ(v),a=.046;
   const bed=piece(null,'bench',x,.17,z,3.74,.34,6.06,0xc8b9a1,48,0,a);
   form(bed,x,.401,z,3.46,.144,5.83,0x799d47,52,a);
   for(let s of [-1,1]){
    form(bed,x+cos(a)*1.878*s,.271,z-sin(a)*1.878*s,.071,.043,6.055,warm,7,a);
    form(bed,x+.369*s,.635,z+1.89*s,2.483,.347,1.441,s<0?0x658b46:0x4c8251,52,a);
    for(let i=-2;i<=2;i++)form(bed,x+i*.441+.369*s,.868,z+1.86*s+.33*sin(i*2),.272,.194,.238,(i+s)%2?0xffb6b2:0xffdd62,0,a)
   }
  }
 }
 metroPortal();
 function skpWalk(){
  const X=MX(425.8),Z=MZ(101),towers=houses.filter(o=>o.kind==='waterTower');
  if(towers.length!==6)return;
  // Wrap low bands of stone and light around the individual, still destructible fountain coping.
  const edge=[];
  region(X,Z,11.71,o=>{
   if(o.b||o.type!=='trim'||abs(o.y-.21)>.002)return;
   let u=(o.x-X)/10,v=(o.z-Z)/9.12;
   if(abs(hypot(u,v)-1)<.003)edge.push([o,atan2(u,v)])
  });
  for(let [o,a] of edge){
   const dot=(r,y,w,h,d,c,t)=>form(o,o.x+sin(a)*r,y,o.z+cos(a)*r,w,h,d,c,t,a);
   dot(.666,.088,2.355,.128,1.046,0xb8ae99,48);
   dot(.971,.167,2.321,.056,.08,warm,7);
   dot(.268,.241,2.242,.161,.166,0xece8dc,5)
  }
  // Reuse the existing planter supports. Inner and outer bronze folds disappear with each wall.
  for(let b of houses)if(b.kind==='sunken'){
   const ring=b.all.filter(p=>p.type==='wall');
   for(let o of ring){
    const x=o.x-b.x,z=o.z-b.z,a=atan2(x,z/.761),w=.264*b.w/2.18,h=o.h;
    for(let s of [-1,1])pair(b,o,x,h*.46,z,w+.049,h*.81,.055,0xffe6bc,194,a,s*.201);
    if(h>1)pair(b,o,x,h-.177,z,w+.1,.061,.12,warm,7,a,-.22);
    if(h<.83||h>1.62){
     pair(b,o,x,h+.646,z,w+.12,.046,.071,brass,4,a,-.46);
     pair(b,o,x,h+.419,z,.057,.49,.059,brass,4,a,-.46)
    }
   }
  }
  // Smoothly flared west passage. Rise the planted edges in lieu of cutting a tunnel into the river bed.
  const b=site('成都 SKP · 西门步廊',MX(409.28),MZ(114.68),5.12,9.29,3.81,1,-HPI,'mallGate');
  for(let k=-3;k<=3;k++){
   let z=k*1.32;
   const f=blockAt(b,0,'floor',0,.053,z,4.12,.09,1.314,k%2?0xafa593:0xbcb3a5,48);
   for(let s of [-1,1]){
    const narrow=k<=0&&s<0;
    const r=narrow?1.65+(k===0?.1:0):(s>0?1.704:1.858)+.105*max(0,abs(k)-1)**2,x=r*s,a=narrow?k===0?-.081:0:.182*k*s,h=2.517-.149*abs(k)**1.3,w=1.373/cos(a),rot=a+HPI;
    const wall=blockAt(b,0,'wall',x,h*.5,z,w,h,.328,0xffe4bd,194,rot);
    pair(b,wall,x,h-.104,z,w+.083,.078,.381,warm,7,rot);
    pair(b,wall,x,h+.078,z,w+.107,.253,.617,ivory,5,rot);
    pair(b,wall,x,h+.215,z,w+.131,.062,.589,brass,4,rot);
    pair(b,wall,x,h+.602,z,w+.079,.055,.05,brass,4,rot,-.05);
    pair(b,wall,x,h+.411,z,.043,.402,.042,brass,4,rot,-.05);
    pair(b,wall,x,.171,z,w+.082,.202,.413,0x927252,4,rot);
    if(abs(k)>1)pair(b,wall,x,h+.363,z,w+.052,.272,.562,k>0?0x599347:0x94af48,52,rot,s*.185);
    band(b,f,s*1.427,.114,z,.051,.038,1.313,warm,7);
    band(b,f,s*1.02,.108,z,.043,.029,1.313,brass,4);
    if(abs(k)===1){
     const p=blockAt(b,0,'trim',s*1.891,2.986,z,.51,1.213,1.368,0xc98f57,194);
     band(b,p,s*1.853,3.583,z,.684,.174,1.42,ivory,5)
    }
   }
   if(abs(k)<=1){
    const arch=blockAt(b,0,'lintel',0,3.079,z,4.026,.963,1.337,0xdbad6c,194);
    band(b,arch,0,3.563,z,4.35,.149,1.389,ivory,5);
    band(b,arch,0,3.724,z,3.96,.262,1.28,0x70984b,52);
    for(let j of [-1,0,1])band(b,arch,0,2.567,z+j*.437,3.626,.064,.071,j?brass:warm,j?4:7)
   }
  }
  for(let s of [-1,1])boardAt(b,0,0,3.12,2.158*s,4.378,.97,196,s>0?0:PI,0x6f5530);
  // Broad walk between the curb and water, with the original west-side destination kept clear.
  for(let k=0;k<4;k++){
   let x=MX(403.116+2.887*k),z=MZ(101.61);
   let f=piece(null,'floor',x,.061,z,2.299,.104,3.534,k%2?0xc9bda5:0xd1c4ae,48);
   for(let s of [-1,1]){
    form(f,x,.126,z+s*1.487,2.307,.027,.069,brass,4);
    form(f,x,.13,z+s*1.604,2.292,.038,.083,warm,7)
   }
  }
  const x=MX(408.18),z=MZ(106.34),a=-HPI-.078;
  let sign=piece(null,'bench',x,.642,z,3.34,1.287,.581,0x473b32,4,0,a);
  form(sign,x-.319,.729,z,3.17,1.024,.047,0xffffff,92,a);
  form(sign,x,.136,z,3.57,.261,.809,0xbea180,48,a);
  form(sign,x,1.299,z,3.416,.057,.635,warm,7,a);
  for(let [u,v,h] of [[405.87,93.39,1.29],[408.25,95.44,.62],[405.54,109.83,0],[411.03,108.17,.81],[412.87,134.15,1.31],[429.72,70.61,1.33]]){
   let x=MX(u),z=MZ(v);
   let o=piece(null,'bench',x,.256,z,1.322,.512,1.322,0xd4ccb4,48,0,0,1,1,1,pillars);
   form(o,x,.457,z,1.35,.052,1.35,warm,7,0,0,0,1,1,1,pillars);
   form(o,x,.72+h*.31,z,1.254,.654+h,1.254,0x72a848,52,0,0,0,1,1,1,greens)
  }
 }
 skpWalk();
