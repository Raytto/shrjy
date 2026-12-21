const stallMatrix=M(),timber=0x805234,porcelain=0xffefd0,steel=0x64777c,rail=0x263c45;
function fixture(o,d,emit=model){
 const f=trs(stallMatrix,o.x,o.y,o.z,1,1,1,o.a);
 const fine=d<20*20,mid=d<39*39;
 const box=(x,y,z,w,h,l,col,tex=0,p=0,a=0,r=0)=>emit(f,x,y,z,w,h,l,col,tex,a,p,r);
 const disc=(x,y,z,w,h,c,m=0)=>emit(f,x,y,z,w,h,w,c,m,0,0,0,wheel);
 if(!o.vendor){
   const classic=o.id%3!==0,wood=classic?(o.id%2?0x985730:0xb5793c):0xba9f77,base=classic?rail:0x817964;
   for(const q of [-1,1]){
     box(q*.83,.216,0,classic?.095:.23,.432,.53,base);
     if(classic){
       box(q*.83,.474,-.243,.065,.872,.065,rail,0,-.13);
       if(mid){
         box(q*.89,.584,.139,.043,.277,.044,rail);
         box(q*.89,.721,.017,.057,.062,.468,rail,0,-.067)
       }
     }
   }
   if(!mid){box(0,.46,0,2.24,.083,.54,wood);if(classic)box(0,.758,-.28,2.19,.298,.082,wood);return}
   for(let i=-2;i<=2;i++)box(0,.465,.115*i,2.24,.064,.101,wood);
   if(classic)for(let j=0;j<3;j++)box(0,.659+j*.117,-.263-j*.019,2.214,.096,.053,wood,0,-.14);
   box(0,.305,.032,1.733,.064,.113,base);
   if(fine)for(const s of [-1,1])for(const j of [-2,0,2])box(.827*s,.5,.115*j,.022,.009,.022,steel);
   return
 }
 const k=o.dish,tint=tints[k],cloth=0xffedc2,shade=0x3a2921,black=0x242625;
 const parasol=[0,9,11].includes(k),wooden=[2,3,6,10].includes(k);
 const metal=wooden?timber:steel,bright=0xffbf4a;
 box(0,.566,0,2.156,.68,.844,wooden?0xb97948:tint);
 box(0,.949,0,2.333,.112,1.041,wooden?0xce965c:0xc3c9bd);
 for(const q of [-1,1]){
   emit(f,q*.847,.228,.31,.459,.144,.459,black,4,0,HPI,0,wheel);
   if(mid){
     emit(f,q*.847,.228,.389,.235,.026,.235,0xb6c6bc,0,0,HPI,0,wheel);
     box(q*.958,.547,.428,.054,.634,.032,metal);
     box(q*.958,.524,-.407,.075,.977,.066,metal)
   }
 }
 box(0,.633,.426,1.72,.453,.037,shade);
 box(0,.632,.449,1.662,.406,.019,tint);
 if(mid)for(const j of [-1,0,1]){
   box(j*.461,.639,.469,.166,.166,.019,0xffda88,0,0,0,.785);
   box(j*.461,.639,.484,.096,.096,.016,tint,0,0,0,.785)
 }
 if(parasol){
   box(-.91,1.681,-.326,.082,1.643,.082,timber);
   disc(-.111,2.346,-.112,2.94,.142,tint);
   disc(-.111,2.459,-.112,2.368,.095,cloth);
   disc(-.111,2.551,-.112,1.788,.107,tint);
   disc(-.111,2.64,-.112,.968,.078,cloth);
   disc(-.111,2.721,-.112,.208,.116,tint);
   if(mid)for(let j=0;j<10;j++){
     const a=TAU*j/10;
     box(-.111+sin(a)*1.379,2.271,-.112+cos(a)*1.379,.392,.11,.046,cloth,0,0,a)
   }
 }else{
   for(const s of [-1,1])box(s*1.038,1.641,-.268,.079,1.57,.082,metal);
   if(!mid)box(0,2.325,-.023,2.666,.17,1.73,tint);
   else{
     box(0,2.345,-.567,2.651,.104,.822,tint,0,-.24);
     for(let i=-4;i<=4;i++){
       const c=wooden?i%2?tint:0xeab766:i%2?cloth:tint;
       box(i*.296,2.336,.341,.298,.084,1.067,c,0,.197);
       box(i*.296,2.147,.866,.284,.207,.05,c)
     }
     box(0,2.182,-.248,2.54,.079,.106,metal)
   }
 }
 if(!mid)return;
 // One small nameboard, a lit paper shade and a working surface,
 // all part of the same instanced draw as the hawker.
 const top=parasol?2.169:2.21;
 box(parasol?-.267:0,top,.896,1.46,.47,.064,shade);
 if(emit===model)nameplate(o,parasol?-.267:0,top,.938);
 box(.928,2.132,.391,.024,.322,.025,timber);
 disc(.928,1.946,.391,.232,.278,0xf05c31,7);
 disc(.928,1.816,.391,.155,.041,shade);
 disc(.928,2.081,.391,.158,.043,shade);
 disc(.928,1.742,.391,.046,.117,bright);
 if(wooden)for(let i=-4;i<=4;i++)box(i*.216,.57,.421,.011,.621,.018,0x68442b);
 for(let i=0;i<3;i++){
   const x=-.859+.248*i;
   disc(x,1.076,.288,.227,.144,porcelain);
   disc(x,1.154,.288,.197,.029,[0x74ad48,0xca3d1b,0xffcc90][i])
 }
 const pot=(x,w,r,c)=>{
   disc(x,1.101,.005,w,.194,r);disc(x,1.194,.005,w+.021,.029,0xe6dbbc);
   disc(x,1.218,.005,w-.039,.026,c)
 };
 if(k===0||k===10){
   pot(.324,.694,k===0?0xad3521:0x4d3731,k===0?0xdb5728:0xc17b32);
   for(let j=0;j<(fine?11:5);j++){
     const x=.335+.212*cos(j*2.399),z=.171*sin(j*2.399),a=.35*cos(j*2.399);
     box(x,1.409,z,.015,.464,.016,0xffde9d,0,.12,0,-a);
     if(fine)for(let i=0;i<2;i++)emit(f,x+a*i*.061,1.234+i*.076,z,.081,.076,.084,
       k===10?0xae5524:[0x6c9d44,0xffb152,0xbd4423,0xe2cca4][j%4],0,0,.12,-a,loose)
   }
 }else if(k===3||k===6||k===8||k===2){
   box(.349,1.071,0,.843,.132,.618,black);
   for(let j=0;j<6;j++){
     const x=.09+.246*(j%3),z=j<3?-.124:.124;
     if(k===3||k===2)disc(x,1.172,z,.212,.074,k===2?0xe2c787:0xf3af4b);
     else box(x,1.169,z,.189,.067,.135,k===6?0xd88835:0xb54d20,0,0,.15);
     if(fine)for(let h=0;h<3;h++)box(x+.036*(h-1),1.212,z+.049*cos(j*8+h),.026,.013,.021,k===8?0x6dab48:0xc47332)
   }
   if(wooden){disc(-.55,1.142,-.177,.422,.275,0xba783a);disc(-.55,1.285,-.177,.45,.045,0xe5b779)}
 }else if(k===11||k===9){
   disc(.546,1.344,-.038,.53,.682,k===11?0x508489:0x40576b);
   disc(.546,1.691,-.038,.555,.053,porcelain);
   box(.546,1.215,.256,.044,.044,.162,steel);
   for(let j=0;j<3;j++){
     disc(-.182+j*.146,1.134,.131,.138,.252,0xf7e1a9);
     disc(-.182+j*.146,1.261,.131,.148,.014,0x9e5c27)
   }
 }else{
   pot(.393,.729,steel,k===7?0xf4dfb9:k===5?0xb74b27:0xc56d29);
   for(const q of [-1,1])box(.395+q*.389,1.149,.028,.115,.055,.088,black);
   if(fine)for(let j=0;j<13;j++){
     const x=.399+.227*cos(j*2.399),z=.206*sin(j*2.399);
     if(k===7)emit(f,x,1.24,z,.119,.094,.119,0xfff4d1,0,0,0,0,loose);
     else box(x,1.239,z,.156,.023,.046,j%4?0xffcd89:0x578639,0,0,j*.676)
   }
 }
 for(let i=0;i<4;i++)disc(.94,1.033+i*.056,.173,.247+i*.008,.069,i%2?porcelain:0x59a7a3);
 if(fine){
   disc(-.925,1.164,-.12,.163,.315,0x954e31);
   for(let i=-2;i<=2;i++)box(-.924+i*.027,1.329,-.119,.015,.384,.015,0xeabc73,0,.085,0,.066*i);
   if(k!==0&&k!==9&&k!==11)for(let j=0;j<4;j++){
     const a=(sim*.93+.219*j)%1;
     emit(f,.281+.121*sin(j*1.64+a*4),1.27+a*.556,.087*cos(j*1.9),.046*(1-a*.57),.074,.042,0xfff6df,0,0,.35,0,frag)
   }
 }
}
// Each serving travels with the player's hands during the three bites.
// The lid stays with the cup. Skewers lose pieces from their top ends.
function serving(frame,q,grip){
 const k=q.p.menu,{y,z,raise}=grip,mouth=q.mouth;
 const part=(u,v,w,dx,dy,dz,color,mesh,pitch=0,roll=0)=>model(frame,u,y+v,z+w,dx,dy,dz,color,0,0,pitch,roll,mesh);
 const roundPart=(u,v,w,d,h,c)=>part(u,v,w,d,h,d,c,wheel);
 if(k===11){
   const pitch=-.55*raise;
   const band=(v,d,h,c)=>part(0,v*cos(pitch),v*sin(pitch),d,h,d,c,wheel,pitch);
   band(0,.159,.226,0xf7d689);band(-.006,.162,.086,0x128687);
   band(.12,.176,.027,porcelain);band(.141,.152,.017,0xab5224);band(.016,.167,.024,0xffe5ac);
   part(0,.192*cos(pitch),.192*sin(pitch),.013,.116,.013,0x693519,wheel,pitch);
   return
 }
 if(k===0||k===10){
   const ball=k===10;
   for(const s of [-1,1]){
     const angle=.16*s,shade=ball?0xbc6427:0xd85a26;
     part(.036*s,.044,0,.012,.284,.012,0xe8c27b,wheel,0,-angle);
     for(let i=0;i<3-mouth;i++)part(.036*s+angle*(.042+.057*i),.042+.057*i,0,.059,.057,.057,
       ball?shade:[0x80a543,0xf3ad3d,shade][i],loose,0,-angle)
   }
   return
 }
 if(k===3){
   const w=.239-.026*mouth;
   roundPart(0,.038,0,w,.089,0xe8953b);
   roundPart(0,.041,0,w+.005,.022,0xb25c21);
   for(let i=-2;i<=2;i++)part(.03*i,.084,.033*sin(i*7),.017,.005,.012,0xffcf7c);
   return
 }
 if(k===8){
   const w=.194-.031*mouth;
   part(0,.057,0,.126,w,.124,0xd4722d,undefined,-.23);
   part(0,.051,0,.131,w*.42,.129,0xffdf94,undefined,-.23);
   for(let i=-1;i<=1;i++)part(i*.031,.057+w*.48,-.023,.03,.018,.036,i?0x659837:0xc44019);
   return
 }
 const sweet=k===2||k===6||k===7;
 roundPart(0,0,0,.224,.089,tints[k]);roundPart(0,.053,0,.252,.031,porcelain);
 roundPart(0,.071,0,.224,.014,sweet?0xe8bd8d:k===9?0xf2b343:0xbe4b26);
 if(sweet){
   for(let i=-1;i<2-mouth;i++)part(.063*i,.092,.029*sin(i*4),.057,.046,.064,
      k===7?0xfff2db:k===2?0xe2b856:0xd37428,k===6?undefined:loose,0,.25*i);
   part(.096,.135,0,.014,.132,.017,porcelain,undefined,-.18,-.3)
 }else{
   for(let i=-2;i<3-mouth;i++)part(.036*i,.086,.029*sin(i*4),.032,.024,.056,i%3?0xffc676:0x65963b);
   for(const i of [-1,1])part(.086+i*.013,.157,0,.011,.215,.011,0x683e27,undefined,-.225,-.32)
 }
}
function draw(){
 labels=0;if(plates)plates.mesh.visible=false;
 if(!guard||Online.arena||director||viewer||Subway.active()||gate==='home')return;
 for(const o of sites.values()){
   const p=camera.position,d=dist2(o,p)+(o.y-p.y)**2;
   if(d>(o.vendor?(budget.tier<=1?44:73):budget.tier<=1?83:99)**2)continue;
   if(d>83){
     const h=V(o.x,o.y+1.12,o.z).project(camera);
     if(h.z>1||abs(h.x)>1.4||abs(h.y)>1.55)continue
   }
   if(o.pack||o.entry){CityLife.market.draw(o,d,fixture);continue}
   fixture(o,d);
   if(o.host&&!o.host.captured&&!o.host.streetDown){
      o.host.a=o.a+.058*sin(sim*.92+o.id);
      personMesh(o.host)
   }
 }
 flushSigns()
}
function shadows(blob){
 if(!guard||Online.arena||director)return;
 for(const o of sites.values())if(dist2(o,camera.position)<40**2){
   if(o.pack||o.entry){
     const q=o.pack||o.entry;
     if(q.mobile&&!q.car&&!q.mirror)blob(q.x,o.y,q.z,1.27,q.trike?2.55:1.43,-q.a);
     if(q.t>5.44)blob(o.x,o.y,o.z,2.42,1.244,-o.a);
     if(!o.host.onTrike&&!o.host.streetDown&&!o.host.captured)blob(o.host.x,o.y,o.host.z,.69,.62,-o.a);
     continue
   }
   blob(o.x,o.y,o.z,2.42,o.vendor?1.244:.683,-o.a);
   if(o.host&&!o.host.captured&&!o.host.streetDown)blob(o.host.x,o.y,o.host.z,.69,.62,-o.a)
 }
}
