function jinjiangHotels(){
  start(23,'四川锦江宾馆',104.0619358,30.6506682,0,0,142,141,-.025,77,1);
  stop('锦江宾馆','锦江北岸。沿着树影下的车道，从新楼转到临江的老楼门廊。',[121,114,66,0,34,0,53],65,5,.24);
  plaza();
  section(()=>{
    block(-14,-26,58,66,0,13.68,0xaa8a67,marble);
    block(-16,-26,47,61,13.68,62,0xdec7aa,marble);
    for(const side of [-1,1]){
      const z=-26+side*24.16;
      block(-12,z,52,16,13.68,64.7,0xf1e2c8,marble);
      rim(-12,z,52.54,16.46,64.7,.61,lamp,light);
      const a=[-39,65.3,z-9],b=[15,65.3,z-9],c=[15,65.3,z+9],d=[-39,65.3,z+9];
      const e=[-14,74.73,z],f=[-10,74.73,z];
      quad(a,b,f,e,slate,shingle);quad(b,c,f,null,slate,shingle);
      quad(c,d,e,f,slate,shingle);quad(d,a,e,null,slate,shingle);
      pin(-12,z,74.52)
    }
    for(const y of [13.68,17.4,56,61.8])rim(-16,-26,48,61.6,y,.51,cream,bronze);
    crown('四川锦江宾馆',-16,-26,47,59.38,27.1,2.91);
    arcade(-14,-26,58,48,7.44,1,8.5)
  });
  section(()=>{
    block(-8,36,92,37,0,24.3,0xf2deb7,marble);
    rim(-8,36,92.6,37.71,24,.65,cream,light);
    block(-8,43,38,26,0,26.9,0xdbb994,marble);
    for(let i=-3;i<=3;i++)block(-8+4.91*i,57,1.29,1.46,0,11.3,0xead6b6,bronze);
    box(-8,56.74,36,8.92,10.74,11.8,0xd9b585,bronze);
    sign('锦 江 宾 馆',-8,23,56.15,19.47,3.14,0xcb3624);
    for(let i=0;i<4;i++)box(-8,43,41-i*4,28-i*3,27+i*.51,27.54+i*.51,0x60483c,shingle)
  });
  for(let j=0;j<7;j++)tree(49,15*j-46,7.96+1.47*cos(j));
  ring(39,-21,.06,0,9.53,0x6a864f,grass);
  drum(39,-21,.06,1.31,3.45,2.9,stone,paver);
  drum(39,-21,1.31,3.53,.22,.063,0x8ed9ec,jet);
  diskHit(39,-21,3.31,0,1.31);

  start(24,'四川岷山饭店',104.0646958,30.6507542,-21,-33,58,72,-.025,89,-1);
  stop('岷山饭店','人民南路与滨江路交会处。隔着车流，可以看到与锦江宾馆相对的金色檐线。',[-95,92,49,0,43,0,55],-26,0,.59);
  plaza();
  section(()=>{
    roundWall(1,0,41,52,4.15,0,12.26,0xaf8d67,pane,true);
    block(3,-1,30,41,12.26,79,0xb7906d,marble);
    for(let k=-2;k<=2;k++)box(-12.66,8.23*k-1,1.89,1.01,12.26,79,cream,bronze);
    for(const y of [16.1,43,70.56,76.33,79])rim(3,-1,31.11,42,y,.42,0xffb159,light);
    block(3,-1,27,38,79,85.9,0x77533e,mirrorGlass);
    rim(3,-1,28,39,85.52,.53,lamp,light);
    crown('岷山饭店',3,-1,27,82.4,19.68,3,-1,0xff7547);
    arcade(1,0,41,42,5.87,-1,4.51);
    pin(11,-16,86)
  })
}
function yanlord(){
  start(25,'仁恒置地广场',104.0648406,30.6541861,0,0,117,124,-.025,183,-1,578,3480);
  stop('仁恒置地','从商场折面外墙的金色缝隙向上看，镜面双塔中间露出一段天空。',[-165,157,101,0,82,0,55],-55,-2,.62);
  plaza(0xb9b2a8);
  for(const s of [-1,1])section(()=>{
    const z=s*25.6,h=s===1?181:138;
    mallInteriors.podium(0,z,92,49,5.36,24.5,5,0x817566,pane);
    // Folded double skin with an amber join every other panel.
    for(let i=-3;i<=3;i++){
      const Z=z+i*5.42,X=-47.18+.52*(i&1);
      quad([X,5.6,Z-2.7],[X-.45,21,Z-2.7],[X-1.12,21,Z+2.71],[X-.56,5.6,Z+2.71],0xb5977e,bronze);
      rod([X-.61,5.6,Z+2.72],[X-1.21,21,Z+2.72],.16,lamp,light)
    }
    const x=s===1?-9:19;
    glassStack(x,z,46,34,24.5,h,0x7c8e98,office,0xc2c6c5,bronze);
    for(const y of [41.2,h*.65,h-7])rim(x,z,46,34,y,1.21,0x4e626f);
    if(s===1){
      block(x,z,42,32,24.5,35.34,0x385259,pane);
      quad([-46,24.51,z-17],[-46,24.51,z+17],[-32,36.4,z+17],[-32,36.4,z-17],0x68838e,mirrorGlass);
      for(const j of [-1,0,1])rod([-46,24.91,z+j*16.9],[-32,36.64,z+j*16.9],.217,cream);
      crown('仁恒置地',0,z,97,17.6,22,3.44);
      crown('YANLORD',x,z,46,h-4,21,2.33)
    }
    arcade(0,z,92,35,5.49,-1,4.59,gold,8.4)
  })
}
function baiyang(){
  start(26,'百扬大厦',104.0643753,30.6583348,0,-3,73,84,-.025,169,-1,531,3690);
  stop('百扬大厦','天府广场东南角。北侧大屏播放太阳与水波，金色裙楼之上是圆角银色塔楼。',[-114,-173,76,0,84,0,56],-33,-7,.74);
  marks[marks.length-1].aliases=['天府红','天府红购物中心','远东百货天府店','Tianfu Hooot'];
  plaza();
  section(()=>{
    mallInteriors.podium(0,0,55,70,7,33.68,6,0x42555e,pane);
    roundWall(0,0,57,71,7,8,33.68,0xd5aa65,bronze,false);
    roundWall(0,0,56,71,7.14,33.68,38,0x546a78,pane,true);
    roundWall(-2,-4,38,47,6.5,38,169,0xabc0ce,office,true,5);
    for(const y of [38,97,166])roundWall(-2,-4,38.6,47.6,6.7,y,y+1.96,0x405359,mirrorGlass,false,4);
    for(let i=-4;i<=4;i++){
      box(-21.21,-4+i*3.7,.28,.26,38,169,silver,bronze);
      box(17.21,-4+i*3.7,.28,.26,38,169,silver,bronze)
    }
    for(const i of [-1,1])pin(-2+13*i,-21,169);
    sign('百扬大厦',-2,165.1,-27.82,21.11,4.17,0xffc86e,PI);
    arcade(0,0,55,56,6.69,-1,4.6,silver,8.4);
    box(-29.016,0,.43,14.93,7.99,11.176,0xad2826);
    sign('天府红',-29.29,9.58,0,12.92,2.51,0xffe6cb,half);
    box(0,-35.71,41,.41,9.84,30.11,slate);
    quad([20,10.14,-36.02],[-20,10.14,-36.02],[-20,29.69,-36.02],[20,29.69,-36.02],0x8d4d38,238);
    sign('成    都',0,20.07,-36.23,20.1,5.02,cream,PI)
  })
}
function centralAvenue(){jinjiangHotels();yanlord();baiyang()}
