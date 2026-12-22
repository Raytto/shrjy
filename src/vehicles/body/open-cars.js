// Single-seat cars. One cached chassis, a driver, and instanced slicks.
// LOD 2 includes the wheels and helmet in the silhouette. The cockpit eye
// sees the actual front suspension and steering, but not the driver's head.
const RaceBodies=(()=>{
 const cache=new Map(),rubber=new Map();
 function hull(g,steps,paint=body){
   const rows=steps.map(([z,w,b,h,t=.68])=>[
     [-w*.77,b,z],[-w,b+(h-b)*.31,z],[-w*.95,h-(h-b)*.195,z],[-w*t,h,z],
     [w*t,h,z],[w*.95,h-(h-b)*.195,z],[w,b+(h-b)*.31,z],[w*.77,b,z]]);
   g.s=9;g.strip(rows,paint,true);g.s=0;
   g.face(rows[0],paint);g.face(rows.at(-1),paint)
 }
 function wing(g,z,y,w,d,slope,c){
   const rows=[-1,-.85,-.46,0,.46,.85,1].map(x=>{
     const rise=y+.033*abs(x)**2;
     return [[w*x,rise-.014,z-d*.51],[w*x,rise+.018,z-d*.47],[w*x,rise+slope+.008,z+d*.5],[w*x,rise+slope-.026,z+d*.48]]
   });
   g.strip(rows,c,true);g.face(rows[0],c);g.face(rows.at(-1),c)
 }
 function canopy(g,x,y,z,rx,ry,rz,c,near){
   const n=near?14:8;
   const rows=[-.95,-.57,.18,.68,.918,1].map(t=>Array.from({length:n},(_,i)=>{
     const a=TAU*i/n,k=sqrt(1-t*t);
     return [x+k*rx*cos(a),y+t*ry,z+k*rz*sin(a)]
   }));
   g.s=29;g.strip(rows,c,true);g.s=0
 }
 function pilot(g,kart,near,inside){
   const z=kart?.171:.255,y=kart?.924:.908,shoulder=kart?.616:.666;
   if(!inside){
     hull(g,[[z-.169,.103,kart?.18:.37,shoulder-.18],[z,.217,.225,shoulder+.036],[z+.168,.167,.27,shoulder]],0x293145);
     canopy(g,0,y,z,.164,.188,.192,0xfff7df,near);
     canopy(g,0,y+.008,z-.052,.166,.087,.161,0x0a2139,near);
     g.box(0,y+.159,z,.058,.061,.247,body);
     g.rail([[0,y+.177,z+.09],[0,y+.128,z+.143],[0,y+.052,z+.19],[0,y-.092,z+.17]],.043,.036,body);
     g.box(0,y-.184,z,.196,.096,.172,carbon);
     g.box(0,y-.101,z,.234,.037,.266,body);
     for(const j of both){
       g.pipe([.108*j,shoulder+.026,z+.084],[.096*j,shoulder-.144,z-.15],.046,.023,0xf69420);
       g.disc(j*.159,y+.01,z,.047,.022,0x222b3d,0,0,9)
     }
   }
   if(inside)return;
   for(const j of both){
     const p=kart?-.233:-.183,Y=kart?.558:.59;
     g.rail([[j*.192,shoulder-.03,z],[j*.229,shoulder-.139,z-.19],[j*.137,Y,p]],.096,.091,0x182231);
     g.box(j*.133,Y,p,.087,.093,.103,ivoryGlove);
     if(kart){
       g.rail([[.118*j,.249,.024],[.136*j,.37,-.307],[.133*j,.116,-.623]],.137,.121,carbon);
       g.box(.126*j,.153,-.66,.112,.134,.185,0xffc43b)
     }
   }
 }
 const ivoryGlove=0xe8f8f5;
 function formula(g,level,inside,occupied){
   const near=level===0;
   hull(g,[[-2.676,.092,.206,.282],[-2.426,.144,.212,.371],[-1.84,.188,.273,.502],[-1.22,.249,.27,.629],[-.62,.333,.189,.698],[-.258,.393,.134,.659],[.347,.416,.134,.571],[.927,.377,.156,.696],[1.376,.241,.179,.588],[1.853,.18,.158,.408],[2.286,.126,.209,.319]]);
   hull(g,[[-1.221,.329,.081,.126],[-.921,.712,.074,.131],[-.619,.866,.071,.152],[.957,.879,.07,.133],[1.379,.71,.084,.137],[2.185,.534,.119,.251]],carbon);
   // Engine cover and raised air intake. Deck tapers tightly past the transaxle.
   hull(g,[[.429,.246,.33,.82],[.65,.227,.327,1.052,.45],[.98,.186,.311,.994],[1.45,.129,.281,.744],[1.999,.107,.29,.477]],body);
   g.box(0,.905,.561,.251,.186,.113,ink,0,0,-.27);
   g.box(0,1.081,.682,.332,.052,.073,0xffcf16);
   g.box(0,.948,.677,.05,.287,.103,black);
   g.box(0,.631,.071,.504,.138,.647,black);
   g.box(0,.689,-.239,.335,.06,.184,carbon,0,0,-.194);
   // Visible suspension arms converge at the four uprights.
   for(const j of both){
     const row=[[-.846,.21,.335,.569],[-.678,.368,.279,.646],[-.291,.409,.232,.605],[.481,.34,.183,.493],[.929,.244,.148,.321],[1.226,.12,.137,.218]];
     const pod=row.map(([z,w,b,h])=>[[j*.32,b,z],[j*(.391+w),b+.029,z],[j*(.45+w),h-.048,z],[j*(.366+w),h,z],[j*.275,h+.033,z]]);
     g.s=8;g.strip(pod,body,true);g.s=0;g.face(pod[0],black);
     g.box(.591*j,.476,-.73,.284,.139,.093,black,0,j*-.068);
     g.rail([[.614*j,.501,-.841],[.788*j,.483,-.473],[.784*j,.375,.289],[.64*j,.261,.887]],.026,.048,0xd3f73f);
     g.rail([[j*.35,.573,-.895],[j*.396,.627,-.494],[j*.396,.634,.271],[j*.267,.72,.565]],.084,.048,carbon);
     g.pipe([.337*j,.576,-.393],[.597*j,.72,-.469],.036,.035,carbon);
     g.box(.65*j,.722,-.463,.208,.098,.159,body);
     g.box(.661*j,.724,-.38,.174,.064,.017,mirror);
     for(const end of both){
       const Z=1.77*end;
       for(const u of both){
         const a=[j*.172,.279,Z+u*.397],b=[j*.756,.283,Z];
         g.pipe(a,b,.056,.033,carbon);
         if(level!==2)g.pipe([j*.179,.416,Z+u*.461],[j*.73,.435,Z],.043,.028,black)
       }
       if(near)g.pipe([j*.211,.533,Z-.243*end],[j*.716,.191,Z],.049,.042,alloy)
     }
     g.box(j*.973,.186,-2.435,.046,.279,.625,body,0,0,-.13);
     g.box(j*.588,.788,2.085,.058,.403,.548,body,0,0,-.157);
     g.box(j*.579,.863,2.224,.08,.128,.39,carbon);
     g.box(j*.552,.649,2.152,.056,.092,.29,carbon);
     g.pipe([.148*j,.301,2.032],[.23*j,.741,2.089],.042,.092,carbon);
     g.box(j*.826,.129,.202,.046,.079,1.947,black);
     if(near){
       for(let i=0;i<6;i++)g.box(j*.391,.581-i*.014,.013+i*.084,.168,.024,.042,carbon,0,j*.36,.119);
       for(let i=0;i<4;i++)g.box(j*(.146+i*.113),.153,2.054,.024,.159,.461,ink,0,0,-.204)
     }
     // A tubular halo leaves a centre sightline in the driver's view.
     g.rail([[.288*j,.67,.396],[.289*j,1.01,.323],[.282*j,1.087,-.13],[.171*j,1.079,-.376],[0,1.065,-.406]],.037,.038,carbon);
     g.rail([[j*.083,.29,-2.654],[j*.122,.401,-2.377],[j*.14,.515,-1.799],[j*.163,.64,-1.173],[j*.231,.702,-.633]],.023,.022,0xfffdf1)
   }
   g.pipe([0,.682,-.61],[0,1.065,-.406],inside?.008:.032,inside?.01:.041,carbon);
   wing(g,-2.516,.082,.973,.411,.027,carbon);
   wing(g,-2.313,.139,.926,.225,.073,body);
   if(level<2)wing(g,-2.225,.221,.923,.143,.052,carbon);
   wing(g,2.057,.721,.598,.455,.129,carbon);
   wing(g,2.24,.865,.597,.192,.107,body);
   wing(g,2.147,.445,.531,.212,.088,black);
   g.box(0,.256,2.294,.181,.172,.047,stop);
   g.disc(0,.461,2.071,.092,.318,alloy,2,0,12,.066);
   g.disc(0,.46,2.214,.062,.01,black,2);
   if(occupied)pilot(g,false,near,inside)
 }
 function karting(g,level,inside,id,occupied){
   const glow=id===32?0x58ffdb:0xffcb47;
   for(const j of both){
     g.rail([[j*.342,.095,.738],[j*.387,.109,.191],[j*.286,.085,-.655],[j*.357,.123,-.835]],.048,.049,body);
     g.pipe([.116*j,.117,-.444],[.536*j,.16,-.561],.029,.03,alloy);
     g.box(.506*j,.181,.051,.277,.229,.697,body,0,j*-.03);
     g.box(.506*j,.079,.051,.311,.067,.731,carbon);
     g.box(.644*j,.203,.046,.022,.072,.573,ivoryGlove,0,0,-.103);
     g.box(.659*j,.206,.091,.016,.072,.247,ink,0,0,-.103);
     g.pipe([j*.312,.109,-.747],[j*.48,.132,-.783],.042,.036,steelBright);
     g.rail([[j*.072,.131,.241],[j*.211,.341,.348],[j*.207,.642,.369]],.065,.071,carbon);
     g.box(.568*j,.189,.844,.102,.205,.129,carbon)
   }
   g.box(0,.093,-.161,.658,.041,1.272,alloy);
   g.disc(0,.147,.565,.033,1.142,bright,0,0,9);
   g.box(0,.149,-.817,1.264,.169,.223,body,0,0,-.112);
   g.box(0,.066,-.844,1.278,.057,.246,carbon);
   g.box(0,.15,-.942,.837,.069,.018,0xffffff);
   hull(g,[[-.893,.109,.076,.219],[-.604,.219,.077,.417],[-.356,.152,.117,.519]],body);
   g.box(0,.368,-.701,.22,.054,.173,glow,0,0,-.632);
   g.box(0,.398,.359,.373,.452,.089,ink,0,0,-.199);
   g.box(0,.313,.452,.268,.21,.101,glow);
   g.box(0,.132,.842,1.224,.089,.117,0x0e1821);
   g.box(0,.242,.841,1.222,.074,.139,carbon);
   g.box(0,.186,.917,.418,.147,.032,body);
   g.box(0,.221,.943,.229,.04,.023,stop);
   if(id===32){
     for(const s of both){
       g.box(s*.308,.291,.542,.218,.287,.287,carbon);
       g.box(s*.309,.418,.541,.209,.063,.269,glow)
     }
   }else{
     g.box(.292,.312,.478,.249,.276,.315,iron,0,0,.207);
     g.disc(.279,.427,.504,.086,.29,steelBright,1,0,10);
     g.disc(.32,.327,.538,.124,.188,carbon,0,0,11);
     g.box(-.327,.264,.473,.215,.184,.363,0xebe3b8);
     if(level!==2){
       for(let i=0;i<5;i++)g.box(.294,.371+i*.034,.491,.199,.016,.201,steelBright);
       g.rail([[.27,.343,.613],[.26,.304,.76],[-.019,.31,.781],[-.048,.341,.684]],.041,.043,0x907d63);
       g.disc(-.211,.253,.701,.078,.39,silver,0,0,12,.042)
     }
   }
   if(occupied)pilot(g,true,!level,inside)
 }
 const steelBright=0xb1c6d2;
 function wheel(kart,level){
   const key=+kart*10+level;
   if(rubber.has(key))return rubber.get(key);
   const g=new MeshKit(),n=level?12:26;
   const ring=(x,r)=>Array.from({length:n},(_,i)=>[x,cos(i*TAU/n)*r,sin(i*TAU/n)*r]);
   g.s=1;g.strip([ring(-.497,.83),ring(-.46,.963),ring(-.347,1),ring(.341,1),ring(.462,.963),ring(.498,.832)],0x17202a,true,tyre);g.s=0;
   g.face(ring(-.5,.841),black,tyre);g.face(ring(.499,.84),0x202834,tyre);
   const rim=kart?.53:.645;
   g.disc(0,0,0,rim,1.006,kart?alloy:0x293540,0,0,n);
   g.disc(.506,0,0,rim*.89,.008,black,0,0,n);
   g.disc(.506,0,0,.821,.011,kart?0xfcaf19:0xf54938,0,0,n,.769);
   if(!level){
     for(let i=0;i<(kart?5:12);i++){
       const a=i*TAU/(kart?5:12);
       g.pipe([.518,.097*cos(a),.097*sin(a)],[.514,.921*rim*cos(a+.11),.921*rim*sin(a+.11)],.044,kart?.086:.058,kart?alloy:grey)
     }
     g.disc(.527,0,0,.16,.072,kart?silver:0xcda95c,0,0,10);
     g.disc(.561,0,0,.078,.012,ink,0,0,9)
   }
   const result=g.batch(160);rubber.set(key,result);return result
 }
 // Beyond the middle distance combine the tyres with the silhouette.
 // Keep the wing, pod and helmet legible. Omit spokes, hoses and limbs.
 function silhouette(g,kart,occupied){
   if(kart){
      g.box(0,.124,.01,1.204,.181,1.782,body);
      g.box(0,.319,.255,.423,.525,.295,carbon);
      g.box(0,.273,-.583,.342,.324,.498,body,0,0,-.336);
      g.box(0,.22,.836,1.24,.108,.135,ink)
   }else{
      g.box(0,.135,.359,1.517,.118,2.956,carbon);
      g.box(0,.351,.153,1.544,.334,1.81,body);
      g.box(0,.285,-1.478,.321,.256,2.334,body,0,0,-.121);
      g.box(0,.639,.941,.354,.474,1.353,body,0,0,.222);
      g.box(0,.175,-2.428,1.902,.119,.455,carbon);
      g.box(0,.266,-2.336,1.784,.051,.151,body);
      g.box(0,.804,2.193,1.124,.159,.296,carbon);
      g.box(0,.891,2.192,1.143,.053,.282,body);
      g.box(0,.529,2.162,.146,.586,.175,carbon);
      g.box(0,.304,2.286,.171,.137,.082,stop)
   }
   if(occupied){
      g.box(0,.516,.184,.402,.566,.269,ink);
      g.disc(0,.905,.172,.161,.302,ivoryGlove,1,0,7);
      g.box(0,.917,.007,.277,.108,.093,ink)
   }
 }
 function build(id,level,inside,occupied){
   const key=id*10+level+(inside?4:occupied?0:7);
   if(cache.has(key))return cache.get(key);
   const f=drivingProfiles[id],g=new MeshKit(f.d*.5),k=f.kart;
   if(level===2)silhouette(g,k,occupied);
   else if(k)karting(g,level,inside,id,occupied);
   else formula(g,level,inside,occupied);
   if(!inside&&level<2)g.disc(0,k?.551:.588,k?-.238:-.188,.149,.048,carbon,2,0,12,.117)
   if(level===2)for(const j of both)for(const s of both)g.disc(j*f.track*.5,f.r,s*f.axle*.5,f.r,f.tyre,0x172029,0,3,8);
   const result=g.batch(level===2?150:54);cache.set(key,result);return result
 }
 function draw(c){
   const f=c.def,hero=c===vehicle,inside=hero&&modeCam===1&&!viewer&&!director;
   if(c.dead||hero&&c.nearLens&&!modeCam&&!viewer&&!director)return;
   const d=(c.x-camera.position.x)**2+(c.y-camera.position.y)**2+(c.z-camera.position.z)**2;
   const level=hero||d<(quality===0?28:48)**2?0:d<(quality===0?88:136)**2?1:2;
   const occupied=!!(hero||c.cupBot||c.studio||c.motorPeople?.[0]||c.driver?.seated||c.bot);
   const shape=build(c.style,level,inside,occupied),hp=clamp(c.hull/c.hullMax),paint=c.color??f.color;
   trs(O,c.x,Tyres.bodyY(c)+(c.heave||0)+pavingLift(c),c.z,1,1,1,-c.a,c.pitch,c.roll);
   put(shape,O,paint,hp+(strike(c)?.mask||0),brakeMode(c),lightPack(c),-clamp(c.door||0,0,1.44));
   if(level===2)return;
   stamps(c,d,hp);
   const kit=wheel(f.kart,level);
   let i=0;
   for(const end of both)for(const side of both){
     const patch=hero&&c.wheels?.[i],angle=patch?-patch.turn:end<0?(c.cupBot?-c.turn:c.turn):0;
     const spin=Tyres.wheelPhase(c,end<0,patch?patch.phase:c.tyrePhase||0),wide=f.tyre*(end>0?1.069:.882);
     fit(O,C,side*f.track*.5,f.r,end*f.axle*.5,1,1,1,angle);
     C.elements[13]+=(c.susp?.[i]||0)-(c.heave||0);
     fit(C,D,0,0,0,wide,f.r,f.r,side>0?0:PI,side*spin);
     put(kit,D,0xffffff,hp);i++
   }
 }
 return {draw}
})();
