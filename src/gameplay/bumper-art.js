// Offsets from the People's Park model root. The rail's inside face is
// also the exact playing bound used for rubber rebound in bumperRules().
function build(box,sign){
 if(!box)return;
 const cream=0xffefce,red=0xee533c,amber=0xffca48,navy=0x173246,mint=0x61e5d3;
 const slab=(x,z,w,d,y,h,c,a=0,solid=false)=>box(x-205,z-10,w,d,y,y+h,c,0,a,solid);
 const board=(s,x,y,z,w,h)=>sign(s,x-205,y,z-10,w,h,0xffffff);
 slab(0,0,32,22,0,.083,navy);
 for(let i=-3;i<=3;i++){
   slab(i*4.4,0,4.38,20.8,.083,.007,i%2?0x447588:0x416e81);
   for(const j of [-1,1]){
     slab(i*4.4,9.82*j,4.39,.15,.09,.007,mint);
     slab(i*4.4,10.9*j,4.44,.6,.08,.9,navy,0,true);
     slab(i*4.4,10.9*j,4.4,.673,.61,.28,(i+j)%2?amber:cream);
     slab(i*4.4,10.9*j,4.4,.22,.95,.08,mint)
   }
 }
 for(const j of [-1,1]){
   slab(j*15.9,0,.6,22.4,.08,.9,navy,0,true);
   for(let i=-3;i<=3;i++)slab(j*15.9,i*3.16,.68,3.11,.6,.28,(i+j)%2?red:cream);
   slab(j*15.9,0,.22,22.4,.95,.08,mint);
   slab(14.93*j,0,.15,19.74,.09,.007,mint);
   for(let k=-1;k<=1;k+=2){
     slab(15.7*j,k*10.7,.68,.68,0,3.76,red,0,true);
     slab(15.7*j,k*10.7,.83,.83,3.76,.44,amber);
     slab(15.7*j,k*10.7,1.12,1.12,4.2,.2,navy);
     slab(9.35*j,k*4.34,4.3,.23,.09,.012,amber,-.65);
     slab(8.83*j,k*4.72,2.38,.115,.09,.012,cream,-.65)
   }
   slab(3.98*j,-10.96,.31,.37,.08,3.7,navy,0,true);
   slab(3.98*j,-10.74,.12,.08,.4,2.87,mint);
   slab(3.89*j,11.23,.96,.92,.02,1.31,red,0,true);
   slab(3.89*j,11.23,1.1,.99,1.33,.14,amber);
   slab(3.89*j,11.28,.81,.56,1.47,.21,navy);
   slab(3.89*j,11.28,.56,.39,1.68,.04,mint)
 }
 // Central target and the two staggered start ranks.
 for(let i=0;i<28;i++){
   const a=i*PI/14;
   slab(3.3*sin(a),3.3*cos(a),.752,.14,.09,.01,i%2?amber:cream,-a)
 }
 for(let i=-5;i<=5;i++)slab(0,i*1.69,.115,1.21,.09,.009,cream);
 slab(0,-10.95,9.13,.57,3.17,1.12,navy);
 slab(0,-10.95,9.32,.69,4.29,.16,red);
 slab(0,-10.95,9.32,.69,3.03,.14,amber);
 board('闪电碰碰车',0,3.75,-10.656,5.04,.91);
 for(let i=-11;i<=11;i++)slab(i*.395,-10.56,.115,.105,4.31,.108,i%2?mint:cream);
 for(const j of [-1,1])for(let k=0;k<3;k++)slab(j*(2.98+k*.42),-10.61,.177,.085,3.45,.63,k===1?amber:red);
 slab(-6.4,10.96,3.72,.25,.99,1.05,navy);
 board(R.fee+' 币 · '+R.seconds+' 秒',-6.4,1.53,11.096,3.39,.57)
}
const body=M(),paintwork=[0xff6047,0x0fcabd,0xffc035,0x6386ff,0xe475ac,0x98cf39,0xff8034,0x9e7eef];
function drawCar(c){
 if(c.dead)return;
 const range=(camera.position.x-c.x)**2+(camera.position.z-c.z)**2;
 const low=range>62**2||dyn.mesh.count>dyn.cap-550;
 const far=range>110**2;
 const f=c.color,ink=0x192334,rubber=0x202531,trim=0xfff5db,lamp=c.bumpLight?0xffe373:0x90ebf6;
 trs(body,c.x,c.parkSlot!=null?c.y:Tyres.bodyY(c)+(c.heave||0),c.z,1,1,1,-c.a,c.pitch||0,c.roll||0);
 const part=(...args)=>model(body,...args);
 if(c.parkSlot!=null&&!far)part(0,.021,.03,1.51,.009,1.82,0x2c4b5b);
 if(low){
   part(0,.238,0,1.59,.306,1.85,rubber);
   part(0,.502,-.19,1.24,.321,1.15,f);
   part(0,.59,.51,.773,.687,.226,ink)
 }else{
   // Soft continuous bumper, chrome seam and recessed wheel housings.
   for(let j=0;j<14;j++){
     const a=j*PI/7,x=.726*sin(a),z=.847*cos(a);
     part(x,.252,z,.422,.269,.251,rubber,0,a);
     part(x,.375,z,.415,.049,.202,c.bumpLight?0xffd148:0x5e7283,0,a)
   }
   part(0,.185,0,1.34,.216,1.49,ink);
   part(0,.392,0,1.26,.105,1.57,f);
   part(0,.53,-.503,1.16,.237,.57,f);
   part(0,.608,-.44,.955,.132,.485,f,0,0,-.164);
   part(0,.667,-.44,.174,.033,.485,trim,0,0,-.164);
   part(0,.501,-.79,.44,.118,.03,ink);
   part(0,.565,.628,1.19,.258,.262,f);
   part(0,.707,.485,.82,.599,.218,ink,0,0,.159);
   part(0,.754,.597,.65,.399,.059,f,0,0,.159);
   part(0,.957,.663,.699,.077,.067,trim,0,0,.159);
   part(0,.619,.77,.48,.077,.035,0xffad3c);
   for(const side of [-1,1]){
     const x=.539*side;
     part(x,.478,.125,.228,.274,1.169,f);
     part(x,.62,.147,.232,.039,1.07,trim);
     part(x*.79,.532,-.793,.199,.101,.051,lamp);
     part(x*.79,.541,.767,.156,.09,.047,0xff5542);
     for(const z of [-.536,.536])part(x,.142,z,.188,.272,.277,ink);
     part(x*.74,.722,.429,.09,.375,.184,ink)
   }
   part(0,.66,-.213,.084,.363,.074,ink,0,0,.667);
   part(0,.789,-.164,.417,.051,.076,ink,0,0,0,(c.steer||0)*.55);
   part(-.307,1.267,.669,.029,1.329,.029,0x607586);
   part(-.307,1.728,.669,.069,.278,.069,ink);
   part(-.307,1.883,.669,.155,.106,.155,lamp);
   part(-.307,1.976,.669,.105,.077,.105,trim)
 }
 if(far||!c.driver&&!c.parkDriver&&c!==vehicle&&!c.motorPeople?.[0]||c===vehicle&&!c.bumperRide&&modeCam===1)return;
 const skin=0xebaa78,coat=c===vehicle?0x278acb:paintwork[((c.parkSlot||0)+2)%8];
 part(0,.805,.124,.447,.524,.319,coat);
 part(0,1.176,.079,.355,.355,.309,skin);
 part(0,1.35,.084,.39,.123,.347,ink);
 if(low)return;
 part(0,1.255,.222,.377,.179,.11,ink);
 part(0,1.365,-.104,.43,.052,.205,f);
 part(0,1.322,.079,.405,.069,.378,f);
 for(const side of [-1,1]){
   part(side*.092,1.183,-.08,.039,.06,.022,ink);
   part(side*.256,.879,.01,.107,.142,.258,coat);
   part(side*.211,.795,-.153,.103,.108,.135,skin)
 }
}
