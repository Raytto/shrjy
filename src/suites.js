// Repeatable room kits in metres. The atlas contains invented shop names.
// Large public concourses, atriums and existing scripted rooms are respected.
const Suites=(()=>{
 const signs=[
  ['纸间书店','LEAF   /   BOOKS','#154a56','#fff2d5'],
  ['南巷烘焙','BAKE   HOUSE','#a34325','#fff1c9'],
  ['拾光数码','FRAME   /   TECH','#263554','#91edff'],
  ['花事集','BLOOM   STUDIO','#f3c9ae','#782a49'],
  ['方格衣橱','CHECK   /   WEAR','#343237','#efd8b1'],
  ['岛屿茶社','ISLE   TEA','#28594b','#fff0ca'],
  ['D4   健身房','TRAINING   CLUB','#202835','#d0f679'],
  ['廊下咖啡','ARCADE   COFFEE','#1b4d40','#ffdfae'],
  ['共享厨房','COMMON   KITCHEN','#803320','#ffefd3'],
  ['桌游角','GAME   TABLES','#232f51','#85f3e0'],
  ['P   车库入口','D4   /   B1     ↓','#123344','#ffdd71'],
  ['B1   停车场','D4   /   PARKING','#174554','#fff2bf'],
  ['出口    ↑','EXIT    /    1F','#176455','#f2ffe4'],
  ['客 梯','▲    LIFT    ▼','#203544','#9cf9dc'],
  ['D4','天  府  软  件  园','#242c37','#faf6e7']
 ];
 function skin(id,g){
  const s=signs[id-557];if(!s)return false;
  g.save();
  g.fillStyle=s[2];g.fillRect(0,0,512,512);g.fillStyle=s[3];
  g.textAlign='center';g.textBaseline='middle';
  g.translate(256,212);g.scale(1,3.2);
  g.font='900 88px "Microsoft YaHei",sans-serif';g.fillText(s[0],0,0,427);
  g.font='600 25px "Microsoft YaHei",sans-serif';g.fillText(s[1],0,60,398);
  g.restore();return true
 }
 function assign(p){
  const {b}=p,n=b.name;
  if(b.kind==='royal'||b.name==='软件园 D4')return;
  p.hotel=/酒店|饭店|宾馆/.test(n);
  p.store=!p.hotel&&(/百货|购物中心|购物公园|商业|商城|街区|商场|底商|万达广场|美食街|潮流街|复悦荟|港汇天地|商店|商铺|商街|皇庭里|店街/.test(n)||
   b.kind==='mall'||p.center);
  p.home=!p.store&&(p.hotel||['house','suburb','expoGarden'].includes(b.kind)||
   /公寓|住宅|小区|英郡|半岛城邦|青年城|香悦城|和郡|南苑|天悦府|华府西苑|凤凰城|天府天玺|翡翠兰庭|珺临阁|绿水康城|佳园|府河人家|誉峰|中海 ·|中海国际|怡丰花园|鹭瑞苑|天鹅湖花园|十八步岛|嘉年华|锦江岸|D1 · 青年|航天城上城/.test(n));
  if(p.home||p.store)p.office=false;
  else if(p.wings||b.kind==='campusCourt'||/科创中心|国创中心|峰汇中心|财智中心|世龙国际中心|蜀都中心|航兴国际|AFC 中航|德商国际|金控时代|芯云|中航国际交流|金融城 ·|时代广场|保利国际|金控|领地环球|朗基|广电中心|芯通科技|星宸国际|两江国际|领馆国际城|德必天府|复城国际|吉泰壹号|福年广场|天合凯旋|创新|孵化园/.test(n)&&!(/运动|展厅|配套|纪念/.test(n)||b.H<9))p.office=true;
 }
 function decor(c,kit){
  const {doc,a,x,z,n,i,j}=c,{b,dx,dz}=doc;
  if(c.keepOpen||a.h<2.63||dx<5.3||dz<5.3||doc.hotel&&!n||doc.center&&n<2||
     b.kind==='mall'&&/天幕|入口|立柱/.test(b.name))return;
  const {host,box,project,covering}=kit;
  const seed=doc.id*19+i*13+j*7+n*5,pale=0xf4ede2,ink=0x283746,copper=0xb1794e,steel=0xabb5b7;
  const f=j*2<doc.nz?1:-1,A=f>0?0:PI,fx=u=>x+u*f,fz=v=>z+v*f;
  // An entrance on either wall always leads into a circulation band.
  const X=min(3.64,dx*.5-.98),Z=min(3.46,dz*.5-.96),H=min(3.25,a.h-.46);
  const mask=a.real||a.mask,obs=[];
  region(c.X,c.Z,6,o=>{
   if(!o.solid||o.interior&&o.b===b||o.type==='pave'||o.y+o.h*.5<=a.y+.16||o.y-o.h*.5>=a.y+2.32)return;
   const [u,v]=project(b,o.x,o.z),C=o.ow?o.oc:1,S=o.ow?o.os:0;
   const h=abs(b.co*C+b.si*S),k=abs(b.co*S-b.si*C),w=o.ow||o.w,d=o.od||o.d;
   obs.push([f*(u-x),f*(v-z),(h*w+k*d)*.5,(h*d+k*w)*.5])
  });
  function ok(u,v,w,d){
   if(mask)for(const k of [-.49,.49])for(const m of [-.49,.49])
    if(!covering(mask,fx(u+w*k),fz(v+d*m),.01))return false;
   for(const [p,q,r,t] of obs)if(abs(p-u)<r+w*.5+.065&&abs(q-v)<t+d*.5+.065)return false;
   return true
  }
  function detail(o,u,y,v,w,h,d,col,id=4,lod=0,angle=0){
   box(o,fx(u),a.y+y,fz(v),w,h,d,col,id,A+angle,0,lod)
  }
  function piece(u,y,v,w,h,d,col,id=4,solid=true,fill=true){
   const key=c.uid++;
   if(!ok(u,v,w,d))return;
   c.uid=key;
   const o=host(c,'cabinet',fx(u),a.y+y,fz(v),w,h,d,col,solid);
   if(fill)detail(o,u,y,v,w,h,d,col,id);
   return o
  }
  c.uid=310;
  const color=[0x237279,0x924036,0x376089,0xce8764,0x695345,0x28664f][seed%6];
  const room=doc.home;
  const ribbon=piece(0,.011,0,2*X,.022,2*Z,pale,room?552:48,false);
  detail(ribbon,0,.025,Z-.034,2*X,.012,.075,room?copper:color,5,1);
  const beam=piece(0,H+.013,0,min(3.29,1.45*X),.115,.314,ink,5,false);
  detail(beam,0,H-.054,0,min(3.19,1.37*X),.035,.265,room?0xffdfa4:0xfff3d3,7);
  for(let s of [-1,1]){
   detail(beam,s*1.094,(a.h+H-.28)*.5,0,.035,max(.1,a.h-H-.25),.032,ink,5,1)
  }
  if(room){
   const wall=0xd8cfc0,wood=seed%2?0x965438:0xb17c52;
   const rear=piece(0,H*.5,-Z,2*X,H,.15,wall,48);
   detail(rear,0,.097,-Z+.088,2*X,.178,.053,wood,51);
   for(let s of [-1,1]){
    const end=piece(s*X,H*.5,0,.159,H,2*Z+.13,wall,48);
    detail(end,s*(X-.087),.1,0,.05,.185,2*Z,wood,51,1);
    const w=X-.78,k=s*(X+.78)*.5;
    const jamb=piece(k,H*.5,Z,w,H,.149,wall,48);
    detail(jamb,s*.79,1.077,Z,.087,2.156,.203,wood,51)
   }
   if(H>2.2)piece(0,(H+2.15)*.5,Z,1.62,H-2.15,.186,wood,51);
   const W=min(1.77,X-.38),u=-X+.32+W*.5,v=-Z+1.358;
   const bed=piece(u,.317,v,W,.622,2.217,wood,4,true,false);
   detail(bed,u,.206,v,W,.296,2.185,wood,51);
   detail(bed,u,.454,v,W+.034,.19,2.13,pale);
   detail(bed,u,.609,v+.281,W+.041,.171,1.464,color);
   detail(bed,u,.703,v+.474,W+.065,.04,.224,0xebb96c,4,1);
   detail(bed,u,.587,v-1.131,W+.15,1.084,.137,wood,51);
   for(let k of [-1,1])detail(bed,u+k*W*.223,.611,v-.685,W*.42,.182,.398,0xfffbec);
   detail(rear,u,1.725,-Z+.1,W*.79,.783,.068,wood,51,1);
   detail(rear,u,1.725,-Z+.146,W*.74,.692,.033,color,4,1);
   detail(rear,u+.233,1.846,-Z+.17,.244,.244,.024,0xffcc67,4,1);
   // Separate tiled wash nook, a basin with a tap, mirror and bottles.
   const U=X-.91,V=-Z+.546;
   if(X>2.21){
    const split=piece(X-1.81,1.209,-Z+1.134,.135,2.409,2.224,0x9fbfbe,48);
    detail(split,X-1.81,1.404,-Z+1.134,.154,.17,2.27,pale,4,1);
    detail(split,X-1.724,1.128,-Z+1.53,.041,.702,.544,0xf0d6a7,4,1)
   }
   const wash=piece(U,.426,V,1.326,.841,.723,0x586d77);
   detail(wash,U,.882,V,1.423,.112,.787,pale,48);
   detail(wash,U,.948,V,.796,.051,.464,0x9acfd9);
   detail(wash,U,1.04,V-.279,.08,.274,.073,steel,5,1);
   detail(wash,U,1.156,V-.21,.079,.06,.22,steel,5,1);
   detail(wash,U,1.67,V-.414,1.188,.856,.079,ink,5);
   detail(wash,U,1.67,V-.363,1.114,.782,.028,0xbadaeb,5);
   for(let k of [-1,1]){
    detail(wash,U+k*.538,1.048,V,.143,.222,.131,k<0?color:0xffcc70,4,1);
    detail(wash,U+k*.538,1.186,V,.067,.071,.066,pale,4,2)
   }
   if(Z>2.25&&X>2.14){
    const V=Z-.55,U=1.05-X,ward=piece(U,1.096,V,1.65,2.19,.684,wood,51);
    for(let k of [-1,1])detail(ward,U+.089*k,1.102,V-.382,.051,.326,.085,steel,5,1);
    detail(ward,U,1.121,V-.35,.033,2.13,.03,ink,4);
    const rug=piece(.22,.04,.81,1.734,.02,1.036,color,4,false);
    detail(rug,.22,.053,.445,1.694,.012,.075,0xffdda9,4,1)
   }
   return
  }
  const type=seed%6;
  const W=2*X,R=Z-.48;
  const facade=piece(0,H-.281,Z,W,.557,.203,color);
  detail(facade,0,H-.27,Z+.113,min(3.55,W-.17),.557,.029,0xffffff,557+type);
  detail(facade,0,H-.572,Z,W,.042,.243,0xffdfa9,7);
  for(let side of [-1,1]){
   const end=piece(X*side,H*.5,0,.137,H,2*Z,0xe1d4be,48);
   detail(end,X*side,H*.5,Z,.21,H,.234,color,4);
   detail(end,X*side,H-.66,Z+.126,.137,.087,.023,0xffefad,7)
  }
  const wall=piece(0,H*.49,-Z,W,H*.98,.146,color);
  detail(wall,0,H-.514,-Z+.081,W-.16,.077,.082,0xffebbd,7);
  // Back shelving. Book spines, bread, screens, mixed flowers, garments and tea.
  const K=X>2.7?4:3,palette=[0xb14242,0xfeba4f,0x5189a3,0xe8d7b9,0x4b8770];
  for(let sign of [-1,1]){
   const k=sign*(X*.5-.114);
   const shelf=piece(k,1.005,-R,X-.291,2.01,.561,0x63402c,51,true,false);
   detail(shelf,k,1,-R-.229,X-.34,1.98,.104,ink);
   for(let j=0;j<3;j++){
    const y=.28+j*.568;
    detail(shelf,k,y,-R,X-.292,.093,.582,0xe6ba85,51);
    if(type===4&&j===1)continue;
    for(let a=0;a<K;a++){
     const u=k+(a-(K-1)*.5)*(X-.393)/K;
     const color=palette[(seed+sign*3+j*3+a+5)%5];
     if(type===2){
      detail(shelf,u,y+.28,-R,.425,.321,.179,0x788491,5,1);
      detail(shelf,u,y+.28,.1-R,.377,.278,.02,a%2?0xec9750:0x62d1c9,7,1)
     }else if(type===3){
      detail(shelf,u,y+.132,-R,.258,.211,.25,pale,48,1);
      detail(shelf,u,y+.309,-R,.369,.216,.329,0x42774c,52,1);
      detail(shelf,u+.057,y+.411,-R+.106,.225,.151,.196,a%2?0xf8acc8:0xffd35a,4,1)
     }else if(type===4){
      detail(shelf,u,y+.395,-R,.38,.65,.286,color,4,1);
      detail(shelf,u,y+.569,-R,.534,.194,.22,color,4,1)
     }else{
      const h=type===1?.19:.292+((a+j)%3)*.05;
      detail(shelf,u,y+.051+h*.5,-R,.302,h,.341,type===1?0xd2863f:color,4,1);
      detail(shelf,u,y+.14,.18-R,.284,.044,.02,pale,4,2)
     }
    }
   }
  }
  const U=X-1.032,V=Z-1.234,Y=type===3?.694:.857;
  const till=piece(U,Y*.5,V,1.664,Y,.781,color);
  detail(till,U,Y,V,1.773,.105,.887,0xf2debd,51);
  detail(till,U+.373,Y+.223,V,.411,.33,.357,ink,5);
  detail(till,U+.373,Y+.26,V+.186,.359,.21,.02,0x70ddc4,7,1);
  detail(till,U-.17,Y+.24,V,.245,.375,.242,0xffdda1,4,1);
  if(type===5||type===1){
   const table=piece(-U,.365,.18,1.02,.73,.94,copper,51,true,false);
   detail(table,-U,.71,.18,.994,.089,.94,0xe9bf90,51);
   detail(table,-U,.35,.18,.184,.68,.185,ink,5);
   detail(table,-U,.867,.11,.211,.248,.179,color,4,1);
   for(let j of [-1,1])piece(-U,.229,.18+j*.879,.574,.451,.578,ink)
  }else if(X>=2.37){
   const K=-U+.214,o=piece(K,.348,.24,1.372,.7,1.431,0x7d563f,51);
   detail(o,K,.733,.24,1.482,.098,1.533,pale,5);
   for(let a of [-1,1])for(let z of [-1,1]){
    const w=type===2?.162:.424,h=type===4?.427:.274;
    detail(o,K+.338*a,.778+h*.5,.24+.334*z,.446,h,w,a<0?color:0xfbb24f);
    if(type===2)detail(o,K+.338*a,.928,.34+.334*z,.39,.205,.031,0x68b4ca,7,1)
   }
  }
 }
 return {assign,skin,decor}
})();
