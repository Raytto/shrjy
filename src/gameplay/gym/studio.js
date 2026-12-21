 // Shop coordinates run from the corridor (z=0) towards the back (-z).
 // Keep the entrance and a 4 metre central spine clear for walk-in traffic.
 const ink=0x222d37,steel=0x8395a3,white=0xe6ece6,lime=0xc8f332,amber=0xf8923e;
 function treadmill(r,x,z){
   const {block:b,pole:p,flat:f,hit}=r;
   f(x,z,1.335,2.293,.025,0x35404b);
   b(x,z,1.17,2.17,.045,.207,ink);
   b(x,z,.832,2.03,.207,.219,0x44505b);
   hit(x,z,1.14,2.13,.012,.219);
   for(const i of [-1,1]){
     const X=x+i*.51;
     b(X,z,.159,2.03,.21,.25,steel,3);
     b(X,z+.884,.146,.22,.25,.263,lime);
     p(X,.18,z-.63,X,1.25,z-.78,.076,steel,3);
     p(X,1.04,z-.742,X,.952,z+.057,.042,ink);
     p(X,.952,z+.057,X,.962,z-.14,.048,lime);
     b(X,z-.33,.068,.638,.237,.262,white);
     for(let j=-3;j<=3;j++)f(X,z+j*.2,.146,.019,.268,ink)
   }
   b(x,z-.777,1.146,.286,1.127,1.396,ink);
   hit(x,z-.719,1.166,.285,.2,1.396);
   b(x,z-.625,.716,.015,1.175,1.35,0x314758);
   for(let j=0;j<6;j++){
     const t=.046+.081*Math.abs(Math.sin(j*2.42));
     b(x-.272+j*.107,z-.611,.054,.009,1.19,1.19+t,lime,12)
   }
   for(const i of [-1,1])b(x+i*.454,z-.614,.092,.054,1.189,1.269,i<0?0xf55d42:lime);
   b(x,z-.585,.973,.106,1.095,1.131,steel,3);
   b(x,z-.523,.13,.047,1.086,1.145,0xec6740);
   for(const i of [-1,1])b(x+i*.456,z+.736,.146,.346,.02,.11,ink)
 }
 function weights(r,x,z){
   const {block:b,pole:p,hit}=r;
   for(const i of [-1,1]){
     const X=x+1.17*i;
     b(X,z,.143,.81,.035,.145,ink);
     p(X,.093,z+.296,X,1.034,z-.22,.074,steel,3);
     b(X,z-.196,.103,.094,.063,1.051,steel,3)
   }
   r.flat(x,z,2.846,1.112,.025,0x35404b);
   hit(x,z,2.65,.84,.024,1.104);
   for(let row=0;row<2;row++){
     const y=.468+row*.42,Z=z+.162-row*.236;
     b(x,Z,2.694,.424,y-.117,y-.058,ink);
     b(x,Z+.215,2.697,.025,y-.112,y-.061,lime);
     for(let j=0;j<5;j++){
       const X=x+(j-2)*.51;
       b(X,Z,.394,.048,y+.004,y+.052,steel,3);
       for(const v of [-1,1]){
         b(X+.145*v,Z,.106,.191,y-.059,y+.133,ink);
         b(X+.145*v,Z+.102,.083,.019,y-.012,y+.057,row?lime:amber)
       }
     }
   }
 }
 function rack(r,x,z,squat){
   const {block:b,pole:p,flat:f,hit}=r,H=squat?2.42:1.52,accent=squat?lime:amber;
   f(x,z,3.29,3.13,.034,0x38444e);
   for(const i of [-1,1]){
     const X=x+.662*i;
     b(X,z,.153,1.934,.032,.157,ink);
     b(X,z+.64,.135,.15,.12,H,ink,3,true);
     b(X,z+.718,.099,.012,.18,H-.043,accent);
     b(X,z+.488,.134,.293,(squat?1.307:1.208)-.083,squat?1.307:1.208,steel,3);
     for(let j=0;j<(squat?12:7);j++)b(X,z+.727,.036,.016,.29+j*.17,.347+j*.17,ink);
     b(X,z-.66,.112,.116,.155,squat?H:.657,steel,3,true);
     b(X,z,.143,1.4,squat?.578:.538,squat?.654:.625,steel,3);
     f(x+1.603*i,z,.067,3.124,.046,accent);
     if(squat){
       b(X,z,.163,1.492,H-.161,H,ink);
       p(X,.187,z-.955,X,.476,z-.66,.053,ink,3)
     }else p(X,.164,z+.265,X,.627,z+.642,.058,steel,3)
   }
   if(squat){
     b(x,z-.665,1.413,.187,H-.194,H,ink);
     p(x-.645,H-.072,z+.594,x+.645,H-.072,z+.594,.052,steel,3);
     for(const i of [-1,1])p(x+i*.16,H-.076,z+.594,x+i*.392,H-.076,z+.594,.055,lime)
   }else{
     b(x,z,.126,1.652,.257,.332,steel,3);
     for(const i of [-1,1]){
       b(x,z+i*.562,.135,.128,.056,.364,ink);
       b(x,z+i*.562,.656,.148,.032,.091,ink)
     }
     b(x,z+.184,.51,1.42,.341,.471,0x151c24);
     b(x,z-.686,.473,.291,.351,.471,0x222932);
     b(x,z+.184,.524,1.42,.35,.397,amber);
     hit(x,z,.516,1.726,.043,.471)
   }
 }
 // Small lockers sit against a solid side wall, away from all exit points.
 function lockers(r,x,z){
   const {block:b}=r;
   b(x,z,.682,4.154,.025,2.244,ink,0,true);
   for(let j=-3;j<=3;j++)for(const y of [.124,1.153]){
     b(x-.346,z+j*.582,.062,.558,y,y+1.013,j%3?steel:lime);
     b(x-.384,z+j*.582-.186,.074,.052,y+.348,y+.615,ink);
     b(x-.384,z+j*.582+.092,.047,.181,y+.819,y+.863,white)
   }
 }
 function fit(r){
   const {block:b,flat:f,sign,point,ground,angle,zone,key,live,name,width,depth,height}=r;
   const [x,z]=point(0,0),[u,v]=point(-2.904,.771);
   const site={point,ground,angle,zone,key,live,name,width,depth,height,x,z,
     c:Math.cos(angle),s:Math.sin(angle),stations:[],
     host:{x:u,z:v,y:ground,id:41000+zone,a:-angle+.38,palette:lime,step:0,speed:0,
       wave:1,variant:3,playArms:leaflets,sight:{x:u,z:v,y:ground+1.56},
       get flyer(){return words('游泳健身了解一下','Swimming and gym memberships!')}}
   };
   sites.set(zone,site);
   const edge=width*.5-.32,rear=.13-depth;
   f(0,-depth*.5,width-.581,depth-.246,.017,0x56626c);
   for(let i=-4;i<=4;i++)f(2*i,-depth*.5,.022,depth-.293,.021,0x45515c);
   for(let i=1;i<7;i++)f(0,-i*2,width-.681,.022,.022,0x45515c);
   f(0,-depth*.5,3.134,depth-.28,.028,0x6c7477);
   for(const i of [-1,1]){
     f(i*1.653,-depth*.5,.086,depth-.317,.031,lime);
     for(let j=0;j<6;j++)f(i*1.41,-1.282-j*2.18,.282,.061,.033,white);
     for(let j=0;j<5;j++)f(i*(1.97+.152*j),-1.366,.088,2.297,.038,lime);
     for(let j=0;j<3;j++){
       const X=i*(2.157+j*3.014);
       b(X,-depth*.5,.247,depth-1.1,height-.262,height-.14,ink);
       for(const t of [3.42,10.328])b(X,-t,.139,5.604,height-.32,height-.258,0xfffbdf,12)
     }
   }
   b(0,rear,width-.642,.213,.028,height-.028,ink);
   b(0,rear+.118,width-.71,.042,2.794,2.859,lime,12);
   for(let j=-4;j<=4;j++){
     const w=(width-.837)/9;
     b(j*w,rear+.109,w-.041,.055,.252,2.704,0x819dad,2)
   }
   sign('跃动健身房',0,3.717,rear+.151,5.706,.957,white);
   sign('哑铃弯举',-5.128,3.646,rear+.152,3.278,.779,lime);
   sign('杠铃深蹲',5.128,3.646,rear+.152,3.278,.779,lime);
   b(0,.158,width-.264,.159,height-.827,height-.02,ink);
   b(0,.227,width-.268,.062,height-.83,height-.764,lime,12);
   sign('跃动健身房',0,height-.397,.262,4.726,.649,lime);
   sign('有氧跑步',-5.374,height-.397,.262,3.093,.478,white);
   sign('自由力量',5.374,height-.397,.262,3.093,.478,white);
   for(const i of [-1,1]){
     b(i*2.399,.135,.156,.184,.035,height-.826,ink);
     b(i*2.394,.235,.068,.046,.131,height-.872,lime,12);
     b(i*(edge-.079),-depth*.5,.212,depth-.345,.026,3.142,0x3e4e56);
     b(i*(edge-.051),-depth*.5,.3,depth-.335,3.142,3.231,lime);
     for(const j of [3.63,7.07,10.555])b(i*(edge-.201),-j,.058,3.12,.29,2.979,0x7c99aa,2);
     const wall=i*(edge-.274);
     const pulse=[[2.15,0],[3.22,0],[3.51,.21],[3.98,0],[4.55,0],[4.78,-.27],
       [5.12,.69],[5.51,-.43],[5.87,.09],[6.33,0],[7.35,0],[7.57,.128],
       [7.83,0],[8.387,0],[8.64,-.21],[8.912,.56],[9.253,-.373],[9.616,0],[11.72,0]];
     for(let j=1;j<pulse.length;j++){
       const [z,y]=pulse[j-1],[Z,Y]=pulse[j];
       r.pole(wall,2.114+y,-z,wall,2.114+Y,-Z,.033,i<0?lime:amber,12,4)
     }
   }
   for(const X of [-3.439,-5.645,-7.851]){
     treadmill(r,X,-4.124);
     station(site,'run',X,-4.124,.219)
   }
   for(const X of [-3.851,-6.973]){
     weights(r,X,-11.884);
     station(site,'curl',X,-10.379,.022)
   }
   lockers(r,edge-.587,-4.006);
   rack(r,4.549,-4.391,false);
   rack(r,4.549,-10.201,true);
   station(site,'press',4.549,-4.391,.032);
   station(site,'squat',4.549,-10.201,.032)
 }
 // The greeter belongs to the shop. He never enters the pedestrian
 // replication stream and has no persistent citizen or inventory ID.
 function leaflets(side,m,art,style,lod){
   if(side>0)return false;
   const wave=Math.sin(sim*2.817),x=-.304,y=.181+.045*wave,z=.415+.036*wave;
   art.arm(style,m,side,V(-.354,.358,0),V(-.431,.092,.123),V(x,y,z),lod);
   for(let i=0;i<3;i++){
     const X=x-.053+i*.059,Y=y+.072+i*.009,Z=z+.067+i*.012;
     model(m,X,Y,Z,.171,.227,.008,i===1?white:lime,0,0,0,(1-i)*.298)
   }
   model(m,x+.047,y+.213,z+.104,.127,.039,.009,ink,0,0,0,-.298);
   model(m,x+.08,y+.143,z+.108,.097,.022,.009,ink,0,0,0,-.298);
   return true
 }
 let benchFrame;
 function draw(){
   for(const s of sites.values()){
     if(Math.abs(camera.position.x-s.x)>42||Math.abs(camera.position.z-s.z)>42||
       Math.abs(camera.position.y-s.ground)>6||!s.live())continue;
     const n=s.host;
     if(!n.character){
       n.characterId=0;n.outfit={};
       n.character=WardrobeB.encode(WardrobeB.identity({sex:0,hair:1,hat:1,top:1,legs:2,pants:1,shoes:4,skin:1}))
     }
     n.wave=Math.sin(sim*1.837)>.07?1:0;
     personMesh(n);
     benchFrame??=M();
     for(const p of s.stations){
       if((p.machine!=='press'&&p.machine!=='squat')||player?.stool?.p===p)continue;
       const rack=trs(benchFrame,p.o.x,s.ground,p.o.z,1,1,1,PI-p.a);
       bar(rack,p.machine==='press'?1.235:1.334,-.458)
     }
   }
 }
