// Ground-floor amenities of D4. Coordinates and player stops are local to
// the building. All signs, book spines and game screens are drawn in the atlas.
const D4Club=(()=>{
 function skin(id,g){
   if(id<572||id>583)return false;
   g.save();
   const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
   const word=(s,x,y,n,c,w=490)=>{g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font='800 '+n+'px "Microsoft YaHei",sans-serif';g.fillText(s,x,y,w)};
   const stroke=(p,w,c)=>{g.beginPath();for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1]);g.lineCap='round';g.lineJoin='round';g.lineWidth=w;g.strokeStyle=c;g.stroke()};
   const grad=(a,b)=>{const t=g.createLinearGradient(0,0,0,512);t.addColorStop(0,a);t.addColorStop(1,b);rect(0,0,512,512,t)};
   const milk='#ffefc9',amber='#ffb640',jade='#68e8cc';
   if(id===572){
     // Four shelves per panel. Singles, stacks and bookends share one draw.
     const cloth=['#e9e5d9','#e6b981','#743f35','#f7f8ee','#6f9091','#474762','#b5834d','#eedad3','#b85e43','#46817f','#544338'];
     grad('#322320','#1b161b');
     for(let row=0;row<4;row++){
       const floor=125+128*row;
       for(let i=0;i<2;i++){
         const start=10+i*251;
         let x=start;
         for(let j=0;j<17&&x<start+216;j++){
           const code=(row*137+i*53+j*9+j*row*3)%43;
           if(j===4&&((i+row)%3===1)){
             let y=floor;
             for(let k=0;k<5;k++){y-=13;rect(x+(k%2)*4,y,78-k*3,11,cloth[(row+k)%11]);rect(x+7,y+2,39,2,'#fff8')}
             x+=84;continue
           }
           const h=62+code,w=10+code%12;
           rect(x,floor-h,w,h,cloth[(code+j)%11]);
           rect(x+2,floor-h+6,w-4,3,'#fff7');rect(x+4,floor-h+17,2,h*.39,'#28121888');
           if(code%3!==0)rect(x+1,floor-13,w-2,6,'#f7e9cabc');
           x+=w+1
         }
       }
       rect(0,floor,512,11,'#6b4437');rect(0,floor,512,2,'#ba8961')
     }
     for(let x of [0,249,504])rect(x,0,13,512,'#664235')
   }else if(id===573){
     rect(0,0,512,512,'#c39b65');rect(12,12,488,488,'#4a3025');
     for(let i=0;i<8;i++)for(let j=0;j<8;j++){
       const x=20+i*59,y=20+j*59;
       rect(x,y,59,59,(i+j)%2?'#4b6252':'#f5e5c3');
       rect(x+1,y+2,57,2,'#fff1')
     }
   }else if(id===574){
     grad('#123f3a','#092423');
     rect(18,21,476,6,amber);rect(18,482,476,5,amber);
     word('D4   /   COFFEE',256,82,54,milk);
     for(const [i,v] of ['AMERICANO','CAFFÈ LATTE','FLAT WHITE','MATCHA','ICED TEA'].entries()){
       const y=164+i*63;
       dot(46,y,9,i%2?jade:amber);word(v,204,y,29,milk,253);word('0.00',431,y,32,jade,86)
     }
   }else if(id===575||id===576){
     const night=id===575,cyan=night?'#56eaff':'#ffd169';
     grad(night?'#0f135c':'#7c195e','#190d4b');
     dot(256,207,110,night?'#ff7688':'#57d6cd');
     for(let i=0;i<7;i++)rect(133,167+i*21,244,4+i,'#562068');
     for(let j=0;j<19;j++){
       const h=35+(j*145)%87,x=j*29;
       rect(x,280-h,26,h,'#21143f');
       for(let k=0;k<6;k++)rect(x+6+(k%2)*9,290-h+13*floor(k/2),5,6,k%2?cyan:amber)
     }
     rect(0,280,512,232,'#291558');
     for(let k=0;k<9;k++)stroke([0,283+k*k*3.6,512,283+k*k*3.6],3,'#7c36ab');
     for(let k=-6;k<=6;k++)stroke([256+16*k,280,256+125*k,512],4,cyan);
     rect(183,325,146,83,cyan);rect(193,340,126,37,'#22173e');rect(200,384,112,11,night?'#ff5f95':'#5774f8');
     rect(197,408,24,11,'#090528');rect(291,408,24,11,'#090528');
     word(night?'NEON  LINE':'NIGHT  RUSH',256,64,54,'#ffffdf');
     rect(100,443,312,47,'#18103e');word('PRESS   START',256,468,32,cyan)
   }else if(id===580){
     grad('#373d40','#161c22');rect(11,17,386,478,'#080d14');rect(24,39,360,434,'#202d3d');
     for(let k=0;k<29;k++)rect(27,65+k*13,349,5,'#0d1524');
     rect(349,71,12,379,'#bac0c2');rect(411,37,88,93,'#0d181a');word('12:00',455,82,28,jade,70);
     for(let j=0;j<3;j++)for(let i=0;i<3;i++)rect(411+i*30,164+j*44,23,31,'#778086');
     dot(454,400,41,'#929a9f');dot(454,400,33,'#384048');stroke([454,397,462,371],5,milk)
   }else if(id===581){
     grad('#2b3c48','#162332');g.scale(1,2.4);
     for(let i=0;i<8;i++)stroke([422+i*15,-8,310+i*15,222],8,i%2?'#44606a':'#69847a');
     word('MOVE',181,87,97,'#d1fa73',317);
     word('D4   /   TRAINING CLUB',178,152,22,'#ffffff',305)
   }else if(id===582){
     grad('#9e5a37','#6e3924');
     for(let j=0;j<32;j++){rect(j*16,0,2,512,'#48261f');rect(j*16+2,0,2,512,'#ffbc7a55');if(j%3)rect(j*16+4,0,12,512,'#e8b57411')}
   }else{
     const [t,s,a,b,c]={
       577:['大会议室','A U D I T O R I U M','#40322d','#241f20',milk],
       578:['游戏厅','P L A Y    /    D 4','#322355','#191431',jade],
       579:['员工餐厅','D 4    /    D I N I N G','#8a4b2e','#603116',milk],
       583:['图书馆','D 4    /    L I B R A R Y','#1c524a','#15342e',milk]
     }[id];
     grad(a,b);rect(0,0,512,12,c);rect(0,500,512,12,c);
     g.scale(1,2.63);word(t,256,82,80,c,390);word(s,256,151,21,c,417)
   }
   g.restore();return true
 }
 function install(b,local,seat,plant,frame,cup,succulent){
   const coal=0x23242a,brass=0xc99d56,cocoa=0x513025,walnut=0x855135,oak=0xbc8054,
     maple=0xf1cb94,ivory=0xf3ece1,mint=0x079b8e,amber=0xffbf53,warm=0xffe1a6,
     sage=0x487d54,steel=0x97a2a7,red=0xc62239,Y=.038;
   // Model frames also provide oriented collision, including the second D4
   // that can be placed at any angle. Decorations share the parent's life.
   function at(x,z,a=0){
     const q=local(b,x,z,a),co=cos(q.A),si=sin(q.A);
     const orient=(o,w,d)=>Object.assign(o,{ow:w,od:d,oc:co,os:si});
     q.host=(u,y,v,w,h,d,c,type='wallInner')=>{
       const [X,Z]=q.uv(u,v);
       return orient(anchor(b,type,X,y,Z,abs(co)*w+abs(si)*d,h,abs(co)*d+abs(si)*w,c,0),w,d)
     };
     q.block=(u,y,v,w,h,d,c,id=4,type='wallInner')=>{
       const o=q.host(u,y,v,w,h,d,c,type);
       q.f(o,u,y,v,w,h,d,c,id);return o
     };
     q.glass=(u,y,v,w,h)=>orient(q.clear(0,'wallInner',u,y,v,w,h,.091,38),w,.091);
     return q
   }
   const hall=at(0,0);
   // Tie pendant lamps, acoustic rafts and floor finishes to the actual
   // concrete above / below. Leave out any slab spanning a stair opening.
   const plates=b.all.filter(o=>o.type==='floor'&&o.l<=1&&abs(o.y+o.h*.5-o.l*b.step)<.086);
   function tile(l,x,z){
     const [X,Z]=hall.uv(x,z);
     return plates.find(o=>{
       if(o.l!==l||o.dead)return false;
       const m=o.draw[0]?.m.elements;if(!m)return false;
       return abs((X-o.x)*b.co-(Z-o.z)*b.si)<hypot(m[0],m[2])*.5+.007&&
              abs((X-o.x)*b.si+(Z-o.z)*b.co)<hypot(m[8],m[10])*.5+.007
     })
   }
   function mat(x,z,w,d,c,id=4,y=.063){
     const o=tile(0,x,z);
     if(o)hall.f(o,x,y,z,w,.013,d,c,id,0,0,0,max(1,w*.32),max(1,d*.32))
   }
   function strip(x,z,w,c=warm,a=0){
     const o=tile(1,x,z);if(!o)return;
     const q=at(x,z,a);
     q.f(o,0,3.519,0,w,.088,.19,coal);
     q.f(o,0,3.466,0,w-.054,.04,.164,c,7);
     for(let k of [-1,1])q.f(o,k*w*.371,3.704,0,.022,.36,.022,steel)
   }
   function pendant(x,z,r=.64,h=2.63){
     const o=tile(1,x,z);if(!o)return;
     const q=frame(b,x,z);
     q.col(o,0,(h+4.07)*.5,0,.037,3.69-h,coal);
     q.col(o,0,h+.205,0,r*.37,.117,brass,5);
     q.col(o,0,h,0,r,.343,0xe4bf7d);
     q.col(o,0,h-.173,0,r*.934,.036,warm,7);
     q.col(o,0,h+.164,0,r*1.017,.028,brass,5)
   }
   function sign(x,z,a,id,w=2.66,h=.806,y=2.862){
     const q=at(x,z,a),o=q.block(0,y,0,w+.094,h+.104,.117,coal,4,'trim');
     for(let s of [-1,1]){
       q.f(o,0,y,.067*s,w,h,.029,0xffffff,id,s>0?0:PI);
       q.f(o,s*w*.37,(y+h*.5+3.872)*.5,0,.034,3.872-y-h*.5,.034,coal)
     }
     q.f(o,0,y-h*.5-.054,0,w+.072,.034,.116,warm,7);
     return o
   }
   function pane(x,z,a,w,color=coal){
     const q=at(x,z,a),o=q.glass(0,1.787,0,w,3.48);
     const n=ceil(w/1.67);
     for(let k=0;k<=n;k++)q.f(o,(k/n-.5)*(w-.056),1.787,0,.055,3.493,.11,color,5);
     q.f(o,0,.108,0,w,.121,.123,color,5);
     q.f(o,0,1.062,0,w,.051,.116,color,5);
     q.f(o,0,1.246,0,w,.042,.098,brass,5);
     q.f(o,0,3.688,0,w,.383,.158,color,4)
   }
   function boxGarden(x,z,len,a=0){
     const q=at(x,z,a),o=q.block(0,.448,0,len,.78,.609,0x886047,51);
     q.f(o,0,.093,0,len+.018,.121,.64,coal);
     q.f(o,0,.84,0,len+.053,.092,.674,0xb78b70,51);
     q.f(o,0,.904,0,len-.123,.039,.585,0x352624);
     const n=ceil(len/.431);
     for(let i=0;i<n;i++){
       const u=((i+.5)/n-.5)*len;
       for(let k of [-1,1]){
         const h=.569+.159*sin(i*2.761+k);
         q.f(o,u,1.103+.142*sin(i*2.19),k*.085,.211,h,.212,[0x93b652,sage,0x417942,0x61944c][(i+k+1)%4],52,i*.49,k*.39,k*.481)
       }
       if(i%2)q.f(o,u,1.253,.014,.196,.946,.185,0x377843,52,i*.68,.263,.293*sin(i));
       if(i%3===0)q.round(o,u,1.302,0,.147,.14,.157,red)
     }
   }
   function ribbon(x,z,a,w){
     const q=at(x,z,a),o=tile(1,x,z);if(!o)return;
     for(let j=-3;j<=3;j++){
       const u=j*w/7,h=3.284+.047*j*j;
       q.f(o,u,h,0,w*.158,.157,.143,j%2?0x205c44:0x194432,4,0,0,.093*j);
       q.round(o,u,h-.121,.053,.163,.191,.164,j%2?brass:red,5)
     }
     for(let s of [-1,1]){
       q.f(o,s*.196,3.359,.151,.426,.241,.105,red,4,0,0,s*.46);
       q.f(o,s*.161,3.053,.141,.158,.546,.093,0xaf1234,4,0,0,s*.481)
     }
     q.round(o,0,3.294,.242,.197,.167,.184,amber,5)
   }
   function chair(x,z,a,y=Y,title='',color=walnut,side=1){
     const q=at(x,z,a),o=q.host(0,y+.438,0,.525,.871,.548,color,'bench');
     q.round(o,0,y+.426,0,.537,.117,.529,color,51);
     for(let s of [-1,1]){
       q.f(o,s*.19,y+.216,.162,.059,.434,.059,cocoa,51,0,.061);
       q.f(o,s*.184,y+.393,-.184,.063,.779,.062,cocoa,51,0,-.064);
       q.f(o,s*.141,y+.832,-.21,.066,.217,.061,color,51,0,0,s*.609)
     }
     q.f(o,0,y+.903,-.214,.198,.069,.068,color,51);
     q.f(o,0,y+.643,-.198,.353,.044,.041,color,51);
     if(title){
       const [px,pz]=q.uv(side*.821,.04);
       q.stop(o,'bench',title,y+.745,.026,1.64,.89,0,{px,pz,py:y,seatY:y+.054})
     }
     return o
   }
   function tissues(q,o,u,y,v){
     q.f(o,u,y+.065,v,.252,.124,.173,0xe8823f);
     q.f(o,u,y+.144,v,.141,.082,.071,ivory,4,0,0,.179)
   }
   function table(x,z,k,outside=false){
     const q=at(x,z),o=q.host(0,.434,0,1.274,.787,1.274,oak);
     q.round(o,0,.765,0,1.352,.126,1.352,k%2?walnut:oak,51);
     q.round(o,0,.392,0,.158,.709,.158,coal,5);
     q.round(o,0,.093,0,.669,.094,.668,coal,5);
     tissues(q,o,-.08,.834,-.116);
     if(k%3===1)cup(frame(b,x,z),o,.214,.832,.198,mint);
     if(k%3===2)succulent(frame(b,x,z),o,.204,.832,-.16);
     // On the terrace sit at the paired chairs nearest the centre plant.
     // Approach from the pavement, clear of the canopy's outer column.
     const activeSide=outside&&k===1?1:-1;
     for(let s of [-1,1]){
       chair(x+s*.989,z,-s*HPI,Y,s===activeSide?(outside?'D4 · 露台餐椅':'D4 · 餐厅木椅'):'',walnut,outside?s:1);
       if(!outside)chair(x,z+s*.986,s<0?0:PI)
     }
     if(!outside)pendant(x,z,.647+(k%2)*.155,2.691+.196*(k%3))
   }
   // Reading room along the south window. The turquoise benches face the
   // passage, with a free approach around the side of every board.
   function library(){
     const z=33.538;
     for(let i=0;i<5;i++){
       const x=-27.732+i*2.879,q=at(x,z,PI),o=q.block(0,1.755,0,2.876,3.398,.509,cocoa,51);
       q.f(o,0,1.974,.267,2.793,2.678,.038,0xffffff,572);
       for(let j=0;j<5;j++)q.f(o,0,.627+j*.673,.299,2.856,.062,.149,walnut,51);
       q.f(o,0,1.992,.304,.052,2.759,.156,walnut,51);
       q.f(o,0,3.431,.334,2.848,.054,.167,warm,7);
       if(i%2===1)succulent(frame(b,x,z,PI),o,.942,1.997,.357);
       const booth=at(x,32.36,PI),s=booth.block(0,.289,0,2.862,.481,.756,cocoa,51,'bench');
       booth.f(s,0,.547,0,2.859,.142,.789,mint);
       booth.f(s,0,.982,-.331,2.862,.971,.191,0x472c27,51);
       booth.f(s,0,1.161,-.227,2.838,.365,.117,mint);
       booth.f(s,0,1.437,-.324,2.865,.078,.245,oak,51);
       const [px,pz]=booth.uv(-1.051,1.013);
       booth.stop(s,'bench','D4 · 书吧卡座',.944,.033,1.898,.941,0,{seatY:.158,px,pz,py:Y});
       const f=at(x,31.353),t=f.host(0,.472,0,1.161,.817,.914,walnut);
       f.f(t,0,.826,0,1.163,.098,.917,oak,51);
       f.round(t,0,.461,0,.109,.674,.109,coal,5);
       f.round(t,0,.106,0,.503,.091,.505,coal,5);
       f.f(t,-.124,.887,0,.759,.025,.759,0xffffff,573);
       for(let k=0;k<9;k++){
         const col=[0,1,3,6,5,3,4,6,7][k],row=[0,2,1,0,3,4,6,5,7][k];
         f.round(t,-.124+(col-3.5)*.087,.927,(row-3.5)*.087,.066,.054,.066,k<5?0x251f26:ivory)
       }
       tissues(f,t,.387,.887,-.19);
       chair(x,30.439,0,Y,'D4 · 桌游椅',walnut,-1);
       pendant(x,31.28,.487,2.55);
       mat(x,31.082,2.284,2.705,0xad9786,48)
     }
     for(let x of [-26.743,-17.327]){
       boxGarden(x,28.44,4.84);
       strip(x,29.018,3.9);
       ribbon(x,28.44,PI,3.54)
     }
     sign(-22.044,28.404,PI,566,2.75);
     sign(-29.29,30.908,HPI,583,3.292);
     pane(-14.162,31.184,HPI,5.423,cocoa)
   }
   function kitchen(){
     // Oven bank and refrigerator on the back wall, with a clear staff aisle
     // behind the central island where the player can collect a meal.
     const q=at(-8.068,18.109);
     const back=q.block(0,1.809,0,9.615,3.467,.652,0x3f4447);
     q.f(back,0,.174,.36,9.594,.22,.091,coal);
     for(let x of [-3.93,-2.639,3.791]){
       q.f(back,x,1.355,.422,1.232,2.511,.317,steel,5);
       q.f(back,x,1.744,.596,1.173,1.524,.072,0x647279,5);
       q.f(back,x-.48,1.432,.675,.056,.696,.097,ivory);
       q.f(back,x,.593,.594,1.164,.699,.092,0x596168,5)
     }
     for(let j=0;j<4;j++)for(let k=0;k<2;k++){
       const u=-1.344+j*.947,y=1.337+k*.631;
       q.f(back,u,y,.358,.897,.578,.429,0xbcc2c1,5);
       q.f(back,u,y,.583,.853,.514,.046,0xffffff,580)
     }
     q.f(back,.194,.982,.392,4.917,.107,.659,maple,51);
     q.f(back,.192,2.354,.387,4.903,.109,.614,ivory);
     q.f(back,.192,2.286,.642,4.878,.044,.083,warm,7);
     q.f(back,.19,2.983,.363,3.044,.893,.104,0xffffff,565);
     const bar=at(-8.383,20.618),s=bar.block(0,.522,0,6.389,.939,1.056,0x4c4949);
     bar.f(s,0,1.026,0,6.534,.117,1.151,ivory,48);
     bar.f(s,0,.211,.537,6.369,.052,.054,brass,5);
     for(let k=-2;k<=2;k++)bar.f(s,k*1.245,.662,.539,.025,.641,.046,coal);
     bar.f(s,-2.128,1.099,-.039,1.11,.042,.61,steel,5);
     bar.f(s,-2.13,1.121,-.064,.94,.018,.471,0x334653,5);
     bar.f(s,-2.141,1.267,-.393,.048,.341,.057,steel,5);
     bar.f(s,-2.139,1.427,-.228,.048,.052,.349,steel,5);
     for(let k of [-1,0,1]){
       const x=.615+k*.889;
       bar.round(s,x,1.098,.096,.542,.049,.54,ivory);
       bar.round(s,x,1.153,.091,.346,.11,.35,[0xc96038,0xffc463,0x54a259][k+1]);
       bar.round(s,x+.057,1.225,.054,.19,.069,.139,k?0xfce8c3:0x81ba64)
     }
     const F=frame(b,-8.383,20.618);
     succulent(F,s,2.682,1.088,-.122);cup(F,s,2.18,1.091,.221,red);
     // A small seasonal arrangement sits between the sink and the dishes.
     bar.round(s,-1.143,1.146,0,.462,.124,.448,brass,5);
     for(let i=0;i<7;i++){
       const a=TAU*i/7;
       bar.f(s,-1.143+.144*sin(a),1.437,.144*cos(a),.167,.635,.179,i%2?sage:0x21503a,52,a,.435);
       bar.round(s,-1.143+.261*sin(a),1.355+.196*(i%3),.261*cos(a),.154,.155,.154,i%2?red:amber,5)
     }
     for(let i of [-1,1])bar.f(s,-1.143+.085*i,1.765,.035,.196,.107,.084,red,4,0,0,i*.461);
     bar.stop(s,'food','D4 · 今日午餐',1.165,.398,1.966,1.073,.42,{food:0});
     for(let x of [-10.63,-8.327,-6.118])pendant(x,20.642,.51,2.639);
     strip(-8.198,18.952,7.482);
     pane(-13.141,20.411,HPI,5.316);
     mat(-8.083,20.063,9.774,4.512,0xaaaaac,48)
   }
   function cafe(){
     const x=-11.18,z=30.947,q=at(x,z,HPI),F=frame(b,x,z,HPI);
     const back=q.block(0,1.803,-2.074,5.767,3.516,.533,cocoa,51);
     q.f(back,0,1.967,-1.787,5.575,2.251,.063,0xffffff,582);
     q.f(back,0,2.009,-1.729,2.423,1.429,.103,0xffffff,574);
     for(let s of [-1,1]){
       for(let k=0;k<2;k++){
         const y=1.191+.697*k;
         q.f(back,s*1.974,y,-1.538,1.402,.074,.429,oak,51);
         for(let j=-2;j<=2;j++){
           const u=s*1.993+j*.252;
           q.round(back,u,y+.252,-1.503,.184,.424,.184,[mint,0xa04b36,ivory,0xe79f48,0x422c24][j+2]);
           q.round(back,u,y+.481,-1.503,.114,.099,.114,coal);
           q.round(back,u,y+.247,-1.502,.19,.136,.19,ivory)
         }
       }
     }
     q.f(back,0,1.026,-1.55,5.533,.104,.582,maple,51);
     q.f(back,0,3.102,-1.68,3.761,.791,.166,0xffffff,564);
     q.f(back,0,2.677,-1.602,4.896,.032,.072,amber,7);
     const o=q.block(0,.604,0,4.905,1.078,.983,0x253e39);
     q.f(o,0,1.163,0,5.061,.127,1.12,oak,51);
     q.f(o,0,.588,.511,4.851,.884,.08,0xffffff,582);
     q.f(o,0,1.073,.523,4.913,.046,.077,0xffc767,7);
     q.f(o,0,.613,.564,1.426,.44,.058,0xffffff,537);
     q.f(o,-.958,1.646,-.148,1.248,.813,.487,coal);
     q.f(o,-.958,1.805,.123,1.222,.415,.208,steel,5);
     q.f(o,-.96,1.251,.097,1.177,.066,.563,coal);
     for(let k of [-1,1]){
       const u=-.968+k*.309;
       q.round(o,u,1.562,.156,.129,.181,.158,brass,5);
       q.round(o,u,1.837,.245,.233,.051,.094,k<0?mint:warm,7,HPI,HPI);
       q.round(o,u,2.152,-.159,.361,.269,.359,0x553128);
       q.round(o,u,2.307,-.158,.38,.058,.372,coal);
       cup(F,o,u,1.281,.193,k<0?red:mint)
     }
     q.f(o,.311,1.423,-.057,.139,.406,.149,coal);
     q.f(o,.312,1.61,-.031,.717,.456,.112,0xffffff,541,0,-.088);
     for(let i=0;i<3;i++)cup(F,o,1.029+i*.245,1.236,.232,i===1?red:mint);
     succulent(F,o,1.982,1.228,-.197);
     q.stop(o,'coffee','D4 · 廊下咖啡',1.388,.43,2.188,1.279,.643);
     for(let dz of [-1.717,0,1.717])pendant(x,z+dz,.562,2.571);
     ribbon(x+.88,z,HPI,4.866);
     strip(-12.36,z,4.56,ivory,HPI);
     for(let dz of [-1.541,0,1.541]){
       const r=at(x+1.062,z+dz,-HPI),h=r.host(0,.484,0,.479,.794,.479,cocoa,'bench');
       r.round(h,0,.806,0,.503,.131,.503,walnut,51);
       r.round(h,0,.401,0,.097,.718,.091,coal,5);
       r.round(h,0,.119,0,.456,.082,.457,coal);
       if(dz!==0){
         const [px,pz]=r.uv(0,-1.076);
         r.stop(h,'bench','D4 · 吧台高脚凳',.803,-.02,1.511,1.005,0,{px,pz,seatY:.388,py:Y})
       }
     }
     for(const [i,u] of [-10.378,-6.664].entries()){
       table(u,35.519,i+1,true);strip(u,35.519,2.534)
     }
     sign(-8.49,34.619,0,564,3.021,.743,2.686);
     ribbon(-8.492,34.744,0,6.371);
     plant(b,0,-8.474,35.375,.054,1.316)
   }
   function auditorium(){
     // Stage and three broad risers. Each row has its own floor and seats.
     // The centre aisle is aligned with the opening in the rear glass.
     const x=10.456,z=18.035,q=at(x,z);
     mat(x,22.972,13.843,5.532,0x7f7e7c,48);
     const wall=q.block(0,1.967,0,14.014,3.797,.22,0xbaa381,582);
     q.f(wall,0,1.942,.192,8.391,3.171,.17,0x272323);
     q.f(wall,0,1.94,.303,8.145,2.976,.082,0x121416);
     q.f(wall,0,.451,.355,7.58,.088,.227,0x242324);
     for(let s of [-1,1]){
       q.f(wall,4.468*s,2.488,.176,.334,.909,.329,coal);
       q.f(wall,6.698*s,1.948,.114,.051,3.643,.094,warm,7);
       q.f(wall,5.492*s,3.408,.282,1.644,.055,.552,0xb78346,51)
     }
     const stage=q.block(0,.201,1.186,13.986,.294,2.141,coal,4,'step');
     q.f(stage,0,.348,1.187,13.998,.055,2.158,maple,51,0,0,0,5,1);
     q.f(stage,0,.276,2.262,13.938,.034,.027,brass,5);
     q.round(stage,0,.128,2.433,3.543,.155,.742,maple,51);
     const lectern=q.block(-5.159,.941,1.609,.773,1.175,.581,0x403537,51);
     q.f(lectern,-5.161,1.553,1.617,.889,.096,.687,coal,4,0,-.143);
     q.f(lectern,-5.159,1.209,1.92,.472,.242,.036,0xffffff,577);
     q.f(lectern,-5.265,1.715,1.751,.026,.382,.031,coal,5,0,.366);
     q.f(lectern,-5.263,1.902,1.812,.073,.078,.153,coal,4,0,.356);
     const board=at(15.918,19.035,-.128),e=board.block(0,1.754,0,1.842,1.168,.104,coal);
     board.f(e,0,1.754,.061,1.751,1.068,.036,0xe8ede1);
     for(let s of [-1,1]){
       board.f(e,s*.673,.779,0,.053,.82,.055,coal);
       board.f(e,s*.674,.403,0,.113,.107,.593,coal)
     }
     for(let k=0;k<3;k++){
       const Z=21.813+1.307*k,h=.167*k+.119,row=at(x,Z);
       const step=row.block(0,h*.5+Y,0,13.639,h,1.304,0x53535a,48,'step');
       row.f(step,0,h+Y+.014,0,13.645,.03,1.308,0x686973,48);
       row.f(step,0,h+Y+.035,-.609,1.792,.018,.077,amber,7);
       for(let s of [-1,1])for(let i=0;i<6;i++){
         const X=x+s*(1.332+i*.872),y=h+.062,q=at(X,Z,PI),o=q.host(0,y+.54,0,.689,1.086,.594,coal,'bench');
         q.f(o,0,y+.47,.027,.645,.138,.548,0x272d36);
         q.f(o,0,y+.791,-.214,.647,.614,.154,0x29313c,4,0,-.105);
         q.f(o,0,y+.229,0,.422,.421,.323,0x343b46);
         q.f(o,0,y+.046,0,.597,.081,.504,0x222831,5);
         q.f(o,0,y+.921,-.305,.399,.048,.024,steel);
         if(!i){
           const [px,pz]=q.uv(.789*s,-.032);
           q.stop(o,'bench','D4 · 报告厅第'+(k+1)+'排',y+.798,-.002,1.378,.91,0,{seatY:y+.071,px,pz,py:y})
         }
       }
     }
     const threshold=q.block(0,.151,7.39,1.885,.212,.66,0x525157,48,'step');
     q.f(threshold,0,.268,7.671,1.785,.019,.064,amber,7);
     for(let s of [-1,1]){
       pane(x+s*7.024,21.974,HPI,7.745);
       pane(x+s*4.101,25.894,0,5.818);
       strip(x+s*5.721,22.335,5.989,ivory,HPI)
     }
     const lid=tile(1,x,22.04);
     if(lid){
       for(let j=-3;j<=3;j++)q.f(lid,j*1.621,3.683,4.035,.111,.226,7.604,coal);
       for(let k=0;k<4;k++)q.f(lid,0,3.538,1.022+k*1.961,13.983,.144,.155,coal);
       for(let k=-2;k<=2;k++){
         q.round(lid,k*2.265,3.275,1.775,.265,.38,.265,coal,5,0,.762);
         q.round(lid,k*2.265,3.132,1.648,.214,.043,.214,warm,7,0,.762)
       }
     }
     sign(x,25.892,0,577,2.294,.792,2.966)
   }
   function restaurant(){
     for(const [i,x] of [-11.017,-7.997,-4.894].entries())table(x,24.216,i);
     for(let i=0;i<4;i++)for(let j=0;j<2;j++)table(4.765+3.44*i,29.124+j*3.082,i+j*4);
     table(-6.211,31.868,1);table(-6.211,28.732,2);
     // Thin planters separate the dining tables from the doorway and
     // the arcade wall. There is still a path past the back of each row.
     boxGarden(16.974,30.626,5.618,HPI);
     for(let z of [28.638,32.64])boxGarden(2.642,z,1.839,HPI);
     plant(b,0,-3.413,32.834,.067,1.67);
     plant(b,0,-3.513,27.909,.067,1.55);
     for(let x of [6.265,13.211]){
       const o=tile(1,x,30.86);
       if(o)hall.f(o,x,3.733,30.86,6.787,.169,5.988,0xad7a51,51);
       ribbon(x,27.846,PI,5.463)
     }
     sign(9.749,27.793,PI,579,2.743,.874,2.821);
     strip(9.684,30.671,12.983);
     strip(-4.67,30.731,4.829,ivory,HPI)
   }
   function arcade(){
     const x=23.86,z=27.925;
     pane(18.583,30.927,HPI,5.991);
     pane(x-3.291,z,0,3.971);
     pane(x+3.291,z,0,3.971);
     sign(x,z,PI,578,2.479,.754);
     const q=at(x,33.487,PI),o=q.block(0,1.888,0,10.556,3.697,.229,0x27273a);
     for(let k=0;k<9;k++)q.f(o,(k-4)*1.171,1.849,.119,.04,3.602,.043,k%2?0x9264ed:0x4da3d9,7);
     for(let k=0;k<4;k++){
       const X=19.849+1.572*k,Q=at(X,32.333,PI),glow=k%2?0xff507a:0x45defe;
       const c=Q.host(0,1.199,0,1.185,2.323,1.192,coal);
       Q.f(c,0,.562,0,1.166,1.022,1.015,0x222633);
       Q.f(c,0,1.591,-.172,1.165,1.157,.724,coal);
       Q.f(c,0,2.186,-.037,1.215,.351,.996,0x343449);
       Q.f(c,0,2.18,.482,1.17,.32,.044,0xffffff,k%2?534:533);
       Q.f(c,0,1.552,.213,.968,.837,.08,0xffffff,575+k%2,0,-.044);
       Q.f(c,0,1.047,.288,1.192,.175,.796,0x414352,5);
       Q.f(c,0,.99,.691,1.18,.05,.062,glow,7);
       Q.f(c,0,.637,.526,.352,.336,.083,0x0d101d);
       for(let s of [-1,1]){
         Q.f(c,s*.558,1.524,.293,.048,1.048,.077,glow,7);
         Q.f(c,s*.084,.642,.578,.075,.194,.035,amber,7)
       }
       Q.round(c,-.338,1.214,.456,.045,.183,.045,steel,5);
       Q.round(c,-.338,1.324,.457,.119,.123,.121,0xff3940);
       for(let j=0;j<4;j++)Q.round(c,.052+j*.124,1.161,.449,.103,.065,.109,j%2?glow:amber,7);
       Q.stop(c,'arcade',k%2?'D4 · 末班快车 · 加速档':'D4 · 下班突围',1.557,.272,2.051,1.534,0,{hard:k%2===1});
       const h=Q.host(0,.423,1.136,.471,.712,.471,coal,'bench');
       Q.round(h,0,.694,1.136,.475,.15,.477,0x382f42);
       Q.round(h,0,.413,1.136,.153,.563,.152,steel,5);
       Q.round(h,0,.091,1.136,.478,.078,.48,coal)
     }
     seat(b,0,28.993,30.833,-HPI,'D4 · 游戏厅等候椅',false,0xaa633f);
     plant(b,0,28.754,32.745,.061,1.73);
     plant(b,0,19.35,28.822,.046,1.573);
     const s=at(26.475,30.738,-HPI),t=s.host(0,.328,0,.932,.59,.932,oak);
     s.round(t,0,.571,0,.959,.097,.96,oak,51);s.round(t,0,.323,0,.283,.529,.285,coal,5);
     succulent(frame(b,26.475,30.738,-HPI),t,0,.621,0);
     mat(x,30.981,10.379,5.965,0x41414d,48);
     for(let j of [-1,1])strip(x,30.793+j*1.665,9.949,j>0?0x83c7ff:0xf5d8ad)
   }
   function gym(){
     const lime=0xc0ea63,blue=0x4683aa;
     // The east doorway and the west wall both stop short of the lift lobby.
     pane(-13.784,-25.853,HPI,15.481);
     pane(-3.768,-29.214,HPI,8.768);
     pane(-3.768,-20.026,HPI,3.812);
     sign(-3.77,-23.389,HPI,563,2.656,.868);
     const q=at(-8.812,-33.482);
     const wall=q.block(0,1.842,0,9.887,3.569,.223,0x26343f);
     q.f(wall,0,2.15,.128,5.318,2.157,.061,0xffffff,581);
     for(let s of [-1,1])for(let j=0;j<3;j++)q.f(wall,(3.572+j*.406)*s,2.065,.123,.131,2.68,.046,lime,4,0,0,-.274);
     mat(-8.766,-25.979,9.858,15.372,0x47525a,48);
     for(let s of [-1,1]){
       strip(-8.751+s*2.859,-26.19,13.379,0xdcf6ff,HPI);
       hall.f(wall,-8.746+s*4.641,.074,-25.965,.06,.011,15.172,lime)
     }
     for(let z of [-31.429,-24.64,-20.39])strip(-8.708,z,6.453,ivory);
     for(let i=0;i<5;i++){
       const d=at(-12.341+i*1.798,-30.911),o=d.host(0,.783,0,1.017,1.456,2.291,coal);
       d.f(o,0,.213,0,.982,.264,2.238,coal);
       d.f(o,0,.361,0,.807,.054,2.214,0x384149);
       d.f(o,0,.411,-.939,.97,.158,.374,steel,5);
       for(let k=0;k<6;k++)d.f(o,0,.392,.131+k*.151,.62,.008,.019,0x828c91);
       for(let s of [-1,1]){
         d.f(o,.464*s,.349,.144,.089,.181,1.944,steel,5);
         d.f(o,.447*s,.864,-.713,.079,1.201,.102,steel,5,0,-.176);
         d.f(o,.441*s,1.281,-.457,.082,.079,.677,coal);
         d.f(o,.444*s,1.287,-.19,.094,.089,.123,lime)
       }
       d.f(o,0,1.491,-.819,.934,.478,.161,coal,4,0,-.241);
       d.f(o,0,1.512,-.728,.582,.286,.041,0x0f3147,4,0,-.241);
       for(let j=-1;j<=1;j++)d.f(o,j*.174,1.518,-.7,.129,.037,.017,j?lime:0x51eaff,7,0,-.241)
     }
     // Flywheels, saddle stems, handlebars and cranks.
     for(let i=0;i<3;i++){
       const d=at(-11.921+i*1.589,-26.827),o=d.host(0,.728,0,.817,1.296,1.53,coal);
       for(let s of [-1,1])d.f(o,0,.138,s*.616,.873,.107,.153,coal);
       d.f(o,0,.181,0,.15,.141,1.36,steel,5);
       d.round(o,0,.528,-.371,.689,.143,.687,coal,5,0,0,HPI);
       d.round(o,0,.528,-.371,.491,.154,.492,i===1?blue:lime,4,0,0,HPI);
       d.f(o,0,.711,-.563,.102,1.19,.12,steel,5,0,.281);
       d.f(o,0,.773,.236,.091,.895,.09,steel,5,0,.271);
       d.f(o,0,.618,-.064,.133,.138,1.047,coal,4,0,.502);
       d.f(o,0,1.17,.362,.314,.088,.39,coal);
       d.f(o,0,1.33,-.417,.667,.085,.105,coal);
       for(let s of [-1,1]){
         d.f(o,s*.291,1.338,-.344,.073,.07,.319,coal);
         d.f(o,s*.163,.506+s*.125,.116,.247,.051,.088,coal)
       }
     }
     // Free-weight stand. The three colour bands indicate the rows.
     const rack=at(-4.922,-27.334,-HPI),o=rack.host(0,.726,0,3.559,1.338,.761,steel);
     for(let s of [-1,1])rack.f(o,s*1.665,.718,0,.088,1.342,.662,coal,5);
     for(let k=0;k<3;k++){
       const y=.314+k*.403;
       rack.f(o,0,y,0,3.417,.066,.67,steel,5);
       for(let j=-2;j<=2;j++){
         const x=j*.625,c=[blue,lime,0xcc6246][k];
         rack.round(o,x,y+.153,.103,.071,.471,.071,steel,5,0,0,HPI);
         for(let s of [-1,1])rack.round(o,x+s*.189,y+.153,.103,.247,.106,.247,c,4,0,0,HPI)
       }
     }
     for(let i=0;i<3;i++){
       const x=-11.991+i*1.842,q=at(x,-20.968);
       mat(x,-20.968,1.08,2.98,[0x638cb1,0x498978,0x775a91][i],4,.079);
       const t=q.host(0,.333,-1.184,.583,.581,.582,lime,'trim');
       const [X,Z]=q.uv(0,-1.184);
       form(t,X,.407,Z,.718,.708,.713,[lime,0x8e63a7,blue][i],4,0,0,0,1,1,1,greens)
     }
     seat(b,0,-5.518,-18.79,PI,'D4 · 健身休息凳',false,0x344853);
     boxGarden(-12.144,-18.569,2.563);
     plant(b,0,-4.481,-21.226,.063,1.419)
   }
   function recovery(){
     // Across from the gym, leave the full run to the lift clear between
     // the recliners and the window seats. Keep the glazing open to the park.
     const back=at(7.982,-17.784,PI);
     const panel=back.block(0,1.824,0,6.423,3.523,.152,0x574d44,582);
     back.f(panel,0,2.247,.095,3.196,1.306,.091,0xffffff,581);
     for(let s of [-1,1])back.f(panel,s*2.978,1.793,.092,.037,3.336,.039,warm,7);
     back.f(panel,0,3.442,.138,6.357,.053,.209,brass,5);
     back.f(panel,0,3.405,.209,6.358,.029,.087,amber,7);
     mat(8.061,-20.127,6.118,3.671,0xa78c78,48);
     for(let i=-1;i<=1;i++){
       const x=7.982+i*2.042,q=at(x,-19.851,PI);
       const o=q.host(0,.736,0,1.203,1.358,1.544,cocoa,'bench');
       q.f(o,0,.137,0,1.063,.176,1.227,coal);
       q.f(o,0,.367,.053,1.103,.341,1.283,0x604b42);
       q.f(o,0,.508,.078,.923,.155,.974,0xa06f55,4,0,.091);
       q.f(o,0,.954,-.447,.996,1.056,.241,0x705242,4,0,-.402);
       q.f(o,0,.944,-.316,.843,.966,.173,0xa06f55,4,0,-.402);
       q.f(o,0,1.253,-.364,.531,.281,.154,0xc49773,4,0,-.402);
       q.f(o,0,.336,.751,.913,.477,.197,0x775442,4,0,-.483);
       for(let s of [-1,1]){
         q.f(o,s*.522,.626,.012,.195,.486,.881,0x56443e);
         q.f(o,s*.522,.857,.012,.211,.079,.907,0xa06f55)
       }
       q.f(o,.517,.911,.249,.14,.035,.234,coal);
       q.f(o,.517,.936,.224,.077,.015,.101,mint,7);
       q.stop(o,'bench','D4 · 放松椅',.896,.026,1.794,1.324,0,{seatY:.13,py:Y})
     }
     // Towel cubbies, rolls and a drinks dispenser facing the open aisle.
     const shelf=at(11.993,-18.255,PI),s=shelf.block(0,1.114,0,1.514,2.119,.726,walnut,51);
     shelf.f(s,0,1.147,.374,1.323,1.884,.017,0x433731);
     for(let k=0;k<3;k++){
       const y=.215+k*.614;
       shelf.f(s,0,y,.429,1.482,.066,.292,oak,51);
       for(let j=-1;j<=1;j++){
         shelf.round(s,.411*j,y+.239,.427,.347,.379,.348,k===1?mint:ivory,4,0,HPI);
         shelf.round(s,.411*j,y+.239,.624,.124,.013,.124,k===1?0x225f58:0xae9a88,4,0,HPI)
       }
     }
     succulent(frame(b,11.993,-18.255,PI),s,.462,2.181,0);
     const d=at(3.921,-18.537,PI),o=d.block(0,1.174,0,1.273,2.243,.887,0x297972);
     d.f(o,0,.128,0,1.281,.144,.898,coal);
     d.f(o,-.109,1.434,.456,.884,1.308,.068,0xffffff,188);
     d.f(o,.451,1.319,.456,.21,.976,.079,coal);
     d.f(o,.451,1.611,.509,.143,.218,.031,0x71efe2,7);
     for(let j=0;j<3;j++)d.f(o,.451,1.329-j*.119,.506,.122,.059,.024,j===2?amber:ivory);
     d.f(o,0,2.178,.453,1.191,.066,.038,warm,7);
     d.f(o,-.09,.475,.457,.817,.334,.061,coal);
     d.f(o,-.091,.589,.491,.762,.038,.012,amber,7);
     d.stop(o,'vending','D4 · 运动补给',1.364,.468,1.989,1.209);
     strip(8.082,-21.796,8.133);
     // Low sofas face each other, with a single solid base per sofa.
     mat(8.037,-30.304,6.994,3.976,0xb19a7b,48);
     for(let i of [-1,1]){
       const x=8.037+i*2.435,q=at(x,-30.304,-i*HPI);
       const o=q.host(0,.541,0,3.045,1.015,1.127,0x27574f,'bench');
       q.f(o,0,.144,0,2.863,.141,.964,walnut,51);
       q.f(o,0,.271,0,3.046,.191,1.133,0x23594e);
       q.f(o,0,.724,-.429,3.045,.758,.249,0x27574f);
       for(let j=-1;j<=1;j++){
         q.f(o,j*.867,.446,.096,.863,.186,.928,0x459284);
         q.f(o,j*.867,.792,-.268,.855,.549,.179,0x428578,4,0,-.173)
       }
       for(let j of [-1,1]){
         q.f(o,j*1.424,.582,0,.196,.498,1.126,0x2b7468);
         q.f(o,j*1.037,.738,-.044,.461,.451,.201,j===i?0xd79c4f:ivory,4,0,-.202,j*.296)
       }
       q.stop(o,'bench','D4 · 窗边沙发',.84,.097,1.56,1.116,0,{seatY:.112,py:Y})
     }
     const t=at(8.037,-30.304),desk=t.host(0,.324,0,1.264,.538,1.257,oak);
     t.round(desk,0,.551,0,1.283,.114,1.281,maple,51);
     t.round(desk,0,.287,0,.756,.462,.752,walnut,51);
     const F=frame(b,8.037,-30.304);
     succulent(F,desk,.077,.611,-.175);cup(F,desk,-.333,.609,.093,mint);
     t.f(desk,.186,.637,.215,.388,.047,.284,0x344952,4,.119);
     t.f(desk,.189,.669,.215,.386,.021,.281,ivory,4,.119);
     pendant(8.037,-30.304,1.041,2.574);
     for(let x of [4.439,11.635])plant(b,0,x,-31.827,.054,1.433)
   }
   library();kitchen();cafe();auditorium();restaurant();arcade();gym();recovery();
   // A continuous light line marks the clear east-west circulation routes.
   for(let s of [-1,1]){
     for(let x of [-26.198,-19.681,-13.173,-6.668,-.14,6.377,12.91,19.412,25.912]){
       if(s>0||x< -14||x> -2)strip(x,s*26.956,5.912,0xffedd5)
     }
     for(let z of [19.871,23.651,30.972,33.055])strip(0,z*s,3.691)
   }
 }
 return {install,skin}
})();
