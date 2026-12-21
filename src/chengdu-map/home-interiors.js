// A common circulation plan keeps a clear path from the stair to the
// lounge, bedroom and terrace; each property has its own furnishing set.
const textiles={
 fuqin:    [0xffead1,0xaa633f,0x955339,0x566e64,0xc89870,0xe2ba66],
 xiangnian:[0xdce4e3,0x9a806a,0x334756,0x4b7481,0xb0c7c9,0xc07042],
 yuanda:   [0xfff1dc,0xbc8e62,0x634b41,0x59847e,0xd2d6c1,0xd09658],
 yintai:   [0xf8eddb,0x956d4f,0x39333b,0xbd8259,0xd1b8a2,0xc79d5e],
 parkc:    [0xf3eedc,0xb49872,0x3a534c,0x1c8f84,0xc3d7bc,0xe7b437],
 xidun:    [0xffffef,0x89705b,0x242d44,0x314b64,0xb4c9ce,0xb68239],
 royal:    [0xfcead0,0xa3784f,0x47272a,0x823a36,0xd7c196,0xe2aa42],
 luhu:     [0xfff1d6,0xd3ad86,0x634c3c,0x939754,0xe6d4b5,0xb45237]
};
function apartment(h){
 const {id,y}=h,[wall,wood,base,sofa,rug,accent]=textiles[id];
 const old=id==='fuqin',loft=id==='xidun',pent=id==='royal',lake=id==='luhu';
 // Furniture helpers take the bottom coordinate and height from the
 // finished floor; slabs, tables and major fittings have real colliders.
 const piece=(x,z,w,d,b,t,c,m=interior,a=0)=>box(x,z,w,d,y+b,y+b+t,c,m,a);
 const solid=(x,z,w,d,b,t,c,m=interior)=>block(x,z,w,d,y+b,y+b+t,c,m);
 const cylinder=(x,z,b,t,r,R,c,m=interior,n=10)=>drum(x,z,y+b,y+b+t,r,R,c,m,n);
 function plant(x,z,b,H){
   cylinder(x,z,b,H*.27,H*.112,H*.161,porcelain,interior,9);
   cylinder(x,z,b+H*.265,H*.024,H*.146,H*.148,base);
   for(let k=0;k<7;k++){
     const a=twice*k/7,top=b+H*(.812+.191*cos(k*2.73));
     const from=[x,y+b+.26*H,z],tip=pt(x,z,.24*H,y+top,a);
     const p=pt(x,z,.156*H,y+top-.13*H,a-.451),q=pt(x,z,.156*H,y+top-.13*H,a+.451);
     quad(from,p,tip,q,k%2?0x588455:0x345c49,interior)
   }
 }
 function nightstand(x,z){
   solid(x,z,.59,.58,.072,.45,base);
   piece(x,z,.63,.61,.512,.053,wood);
   cylinder(x,z,.565,.26,.06,.041,sand,bronze);
   cylinder(x,z,.81,.264,.185,.128,0xffde99,light)
 }
 function lightbar(x,z,w,d){
   piece(x,z,w+.077,d+.072,3.11,.046,base);
   piece(x,z,w,d,3.09,.025,0xffe0a8,whiteLight)
 }
 solid(-3.48,.61,11.16,14.017,-.205,.205,wood,oak);
 solid(5.5,3.87,6.96,4.977,-.203,.203,porcelain,interior);
 piece(-3.45,-.88,11.15,10.98,3.154,.014,porcelain);
 piece(5.47,3.83,6.91,4.95,3.154,.014,porcelain);
 solid(8.861,3.785,.19,5.19,0,3.16,wall);
 solid(5.487,6.248,6.94,.19,0,3.17,base);
 piece(5.84,6.11,3.6,.1,.61,1.81,porcelain);
 piece(5.84,6.029,3.41,.07,.711,1.59,sofa);
 piece(5.84,5.978,3.39,.041,.72,.71,accent);
 piece(5.84,5.94,.29,.08,.72,1.57,base);
 // Apartment threshold and open door. The passage is deliberately wider
 // than a shoulder and separated from the lift trigger in the corridor.
 solid(2.037,2.48,.22,.605,0,3.16,base);
 solid(2.037,5.492,.22,1.735,0,3.16,base);
 piece(2.037,3.704,.22,1.93,2.49,.67,base);
 piece(2.173,3.704,.054,2.117,2.522,.067,accent,light);
 sign(h.floors+'01',2.163,y+1.65,5.187,.57,.286,cream,-PI/2);
 if(id==='xiangnian'||id==='yintai')return furnishedPlan(h);
 piece(1.106,4.466,1.691,.131,0,2.441,wood);
 piece(.531,4.374,.31,.09,1.068,.061,sand,bronze);
 solid(-3.48,-6.247,11.16,.214,0,3.176,wall);
 solid(-8.91,-.847,.238,10.875,0,3.16,wall);
 solid(-4.266,-2.043,.17,8.267,0,3.16,wall);
 piece(-4.252,3.359,.227,2.562,2.522,.637,base);
 for(const x of [-8.79,-4.217,1.942]){
   solid(x,4.58,.208,.246,0,3.165,base);
   piece(x,4.428,.066,.064,.031,2.976,accent)
 }
 // Sliding glass panels stack at the sides, leaving two real openings.
 for(const [x,w] of [[-7.73,1.94],[-4.692,.748],[-3.52,1.171],[1.22,1.336]]){
   piece(x,4.466,w,.07,2.81,.195,base);
   piece(x,4.463,w,.084,.025,.052,steel);
   for(const s of [-1,1])piece(x+s*(w*.5-.028),4.46,.052,.083,.052,2.781,steel)
 }
 for(const x of [-8.45,-4.656,-3.728,1.548]){
   for(let j=-2;j<=2;j++)piece(x+j*.118,4.264+(j%2)*.071,.152,.109,.084,2.89,j%2===0?wall:rug)
 }
 piece(-3.47,4.435,10.923,.35,2.986,.155,porcelain);
 // Kitchen: timber storage, sink, twin hob, fridge and breakfast bar.
 solid(-1.06,-5.738,5.961,.764,0,.858,base);
 piece(-1.064,-5.725,6.04,.838,.855,.062,porcelain);
 for(let i=0;i<7;i++){
   const x=-3.658+i*.693;
   piece(x,-5.347,.67,.036,.098,.701,i%2?wood:base);
   piece(x,-5.315,.35,.033,.68,.036,sand,bronze);
   piece(x,-5.924,.666,.421,1.767,.907,loft?base:porcelain);
   piece(x,-5.924,.676,.422,1.722,.051,0xffedc4,light)
 }
 piece(-1.09,-6.12,5.96,.066,.919,.795,rug);
 for(const x of [-3.511,-2.977]){
   cylinder(x,-5.766,.918,.026,.202,.196,graphite);
   cylinder(x,-5.766,.943,.016,.11,.111,steel)
 }
 piece(-3.224,-5.801,1.28,.666,1.673,.142,steel);
 piece(-1.403,-5.739,1.064,.532,.918,.017,steel);
 piece(-1.403,-5.739,.888,.431,.937,.01,graphite);
 piece(-1.39,-6.017,.061,.057,.936,.343,steel);
 piece(-1.39,-5.896,.061,.276,1.226,.053,steel);
 solid(1.319,-5.691,1.103,.932,0,2.232,loft||pent?graphite:0xb4c2c3);
 piece(1.313,-5.216,1.1,.043,.731,.041,graphite);
 piece(.931,-5.17,.062,.074,.851,.869,porcelain);
 piece(1.491,-5.184,.287,.036,1.424,.387,accent);
 solid(-2.612,-3.563,2.32,.696,0,.884,wood);
 piece(-2.612,-3.563,2.514,.847,.878,.071,porcelain);
 cylinder(-3.397,-3.565,.95,.199,.263,.318,accent);
 for(let j=0;j<4;j++)cylinder(-3.58+j*.12,-3.54+(j%2)*.1,1.142,.135,.088,.068,j%2?0xd35333:0x9eaa45);
 for(const x of [-3.22,-2.09]){
   cylinder(x,-2.883,0,.551,.12,.047,graphite);
   cylinder(x,-2.883,.551,.116,.28,.253,sofa);
   cylinder(x,-3.56,2.418,.722,.018,.019,base);
   cylinder(x,-3.56,2.22,.26,.211,.083,accent);
   cylinder(x,-3.56,2.195,.055,.174,.176,lamp,whiteLight)
 }
 lightbar(-1.712,-4.848,4.14,.091);
 plant(.415,-5.667,.917,.604);
 // Recessed TV wall and a low credenza, with soundbar, books and lamp.
 piece(-4.128,.55,.128,4.394,.154,2.804,base);
 for(let k=0;k<6;k++)piece(-4.014,2.182+k*.117,.126,.071,.253,2.673,wood);
 solid(-3.841,.563,.524,4.068,.089,.48,wood);
 piece(-3.819,.559,.594,4.114,.566,.056,base);
 piece(-3.524,.57,.037,3.63,.161,.284,base);
 piece(-3.836,.54,.243,1.476,.625,.091,graphite);
 piece(-3.985,.55,.153,2.914,.84,1.699,0x11161e);
 piece(-3.901,.55,.016,2.755,.904,1.569,0x1e2932);
 piece(-3.892,1.839,.026,.041,.868,.016,0xbcfac9,light);
 for(let k=0;k<5;k++)piece(-3.762,1.637+.096*k,.26,.085,.625,.25+.079*(k%3),k%2?accent:wall);
 plant(-3.786,-1.116,.628,.707);
 plant(-3.643,3.796,0,lake?1.67:1.124);
 // Clear seats and armrests. The table is low enough to leave sight lines.
 piece(-1.503,.602,3.805,3.32,.012,.026,rug);
 for(const s of [-1,1])piece(-1.503,.602+s*1.529,3.668,.047,.038,.017,accent);
 solid(.846,.55,1.121,2.86,.031,.338,base);
 solid(1.306,.55,.253,2.86,.356,.697,sofa);
 for(let j=0;j<3;j++){
   const z=.55+(j-1)*.786;
   piece(.711,z,.945,.751,.367,.176,sofa);
   piece(1.123,z,.219,.756,.539,.497,sofa)
 }
 for(const s of [-1,1]){
   piece(.837,.55+s*1.292,1.091,.242,.356,.393,sofa);
   piece(.889,.55+s*.945,.346,.383,.533,.336,s===1?accent:rug,interior,s*.083)
 }
 solid(-1.607,.55,.727,1.585,.038,.332,base);
 piece(-1.607,.55,.82,1.704,.37,.051,wood);
 piece(-1.569,.264,.274,.434,.423,.046,accent,interior,.26);
 piece(-1.392,.647,.138,.298,.423,.027,graphite,interior,.085);
 cylinder(-1.796,1.038,.422,.144,.076,.091,cream);
 lightbar(-1.144,.55,1.853,.294);
 // The bedroom opens to the terrace separately from the lounge.
 const bx=old?-6.91:-6.678;
 solid(bx,-3.743,2.168,3.452,.048,.391,base);
 piece(bx,-3.743,2.079,3.374,.438,.215,porcelain);
 piece(bx,-3.325,2.112,2.426,.652,.119,rug);
 piece(bx,-2.43,2.136,.507,.768,.059,sofa);
 piece(bx,-5.52,2.309,.183,.313,.836,wood);
 for(const s of [-1,1]){
   piece(bx+s*.499,-4.93,.832,.502,.651,.181,wall);
   nightstand(bx+s*1.501,-5.072)
 }
 piece(bx,-6.106,2.298,.064,1.397,1.051,base);
 piece(bx,-6.063,2.121,.056,1.484,.886,porcelain);
 piece(bx,-6.023,1.967,.035,1.531,.534,sofa);
 piece(bx+.195,-5.992,1.567,.035,1.551,.268,accent);
 solid(-8.411,-.143,.681,2.627,0,2.697,base);
 for(let j=0;j<4;j++){
   piece(-8.059,-1.142+.668*j,.065,.638,.089,2.518,j===1?steel:wood);
   piece(-8.003,-.954+.668*j,.053,.047,.899,.522,sand,bronze)
 }
 piece(-6.667,.683,2.173,1.507,.008,.023,rug);
 lightbar(-6.649,-2.989,.68,.68);
 if(loft||pent){
   solid(-4.714,.19,.606,2.07,0,.717,wood);
   piece(-4.72,.23,.111,.118,.717,.218,graphite);
   piece(-4.73,.23,.35,.48,.717,.037,graphite);
   piece(-4.807,.231,.067,.981,.853,.619,graphite);
   piece(-4.849,.231,.052,.901,.897,.532,0x567793,mirrorGlass);
   cylinder(-5.562,.318,.023,.49,.286,.254,base)
 }else plant(-5.161,1.199,0,1.463);
 // A walk-in wet room occupies the return behind the shorter wardrobe.
 // Keep both the bedroom passage and the original opening to the terrace.
 const tile=old?0xc7d6b2:lake?0xcad7d4:0xddd8cc;
 solid(-7.821,1.556,2.041,.151,0,3.159,tile);
 solid(-7.821,4.341,2.041,.147,0,3.159,tile);
 for(const z of [1.901,3.994])solid(-6.817,z,.139,.771,0,3.159,tile);
 piece(-6.817,2.94,.16,1.424,2.381,.777,base);
 piece(-7.81,2.94,2.009,2.738,.014,.032,0xa6b5bf,paver);
 piece(-7.83,2.94,.7,.38,3.112,.035,0xe1f5ff,whiteLight);
 solid(-8.417,2.19,.262,.518,.032,.791,porcelain);
 cylinder(-8.103,2.19,.059,.377,.151,.236,porcelain);
 cylinder(-8.103,2.19,.436,.051,.254,.244,porcelain);
 cylinder(-8.103,2.19,.487,.009,.16,.16,0x909f9f);
 solid(-7.62,3.96,1.308,.516,.031,.735,wood);
 piece(-7.62,3.96,1.342,.566,.767,.078,porcelain);
 piece(-7.62,3.96,.671,.312,.846,.018,steel,bronze);
 piece(-7.62,4.151,.066,.061,.864,.246,sand,bronze);
 piece(-7.62,4.225,1.14,.046,1.301,1.121,steel,mirrorGlass);
 piece(-8.681,3.277,.095,.1,.682,1.703,steel,bronze);
 piece(-8.454,3.277,.481,.082,2.3,.08,steel,bronze);
 cylinder(-8.299,3.277,2.266,.052,.154,.142,steel);
 if(id==='parkc'){
   // Cork board, shift notes and access lanyard beside the door.
   piece(1.741,1.802,.108,1.21,1.13,.875,wood,oak);
   for(let i=0;i<6;i++)piece(1.68,1.401+.361*(i%3),.022,.201,1.29+.312*(i%2),.218,i%3?0xf5e59b:0x8de4cf)
 }
 if(id==='royal'||id==='xidun'){
   for(const x of [-4.762,-8.176]){
     piece(x,-5.978,.282,.123,1.492,1.165,base);
     piece(x,-5.901,.074,.047,1.53,1.082,0xffdd98,light)
   }
 }
 terrace(h,piece,solid,cylinder,plant)
}
function terrace(h,piece,solid,cylinder,plant){
 const lake=h.id==='luhu',old=h.id==='fuqin',tone=styles[h.id][2];
 piece(-3.479,6.045,11.098,3.052,.016,.041,old?stone:0xb3a18c,paver);
 solid(-3.48,7.494,11.141,.154,.045,old?.889:.194,tone);
 // Open slats let a first-person player look down as well as out.
 hit(-3.48,7.5,11.182,.142,h.y,h.y+1.125);
 for(let j=-11;j<=11;j++)piece(-3.48+.489*j,7.49,.033,.052,.166,.95,steel,bronze);
 piece(-3.479,7.49,11.165,.078,1.055,.061,tone,bronze);
 for(const x of [-8.971,2.037]){
   solid(x,6.061,.153,3.063,.043,.943,tone);
   piece(x,6.061,.161,3.063,1.044,.087,steel,bronze)
 }
 if(lake||old){
   solid(-8.28,6.911,1.164,.496,.049,.405,tone);
   for(let j=-1;j<=1;j++)plant(-8.299+j*.333,6.889,.458,j===1?.724:.615)
 }else plant(-8.242,6.603,.071,1.559);
 cylinder(.414,6.137,.055,.614,.077,.057,steel);
 cylinder(.414,6.137,.662,.073,.474,.475,porcelain);
 cylinder(.527,6.023,.731,.148,.079,.081,0xedc36a);
 for(const x of [-.351,1.218]){
   cylinder(x,6.121,.064,.37,.159,.13,textiles[h.id][2]);
   cylinder(x,6.121,.437,.087,.29,.272,tone)
 }
 if(lake)plant(-7.334,6.311,.066,1.121)
}
