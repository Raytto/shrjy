// Huafu Avenue & the south bank. X/Z coordinates follow the same survey as
// RoadReal. The four additional canvases are painted locally at map startup.
function yuandaSkin(id,g){
  if(id<420||id>423)return false;
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  function type(t,x,y,w,h,c,weight=700,font='"Microsoft YaHei UI","Microsoft YaHei",Arial,sans-serif'){
    g.save();g.font=weight+' 100px '+font;g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;
    g.translate(x,y);g.scale(w/max(1,g.measureText(t).width),h/100);g.fillText(t,0,0);g.restore()
  }
  function gradient(x,y,X,Y,...c){
    const l=g.createLinearGradient(x,y,X,Y);
    c.forEach((v,i)=>l.addColorStop(i/(c.length-1),v));return l
  }
  function poly(c,...points){
    g.fillStyle=c;g.beginPath();for(const [a,b] of points)g.lineTo(a,b);g.closePath();g.fill()
  }
  const circle=(x,y,r,c)=>{
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()
  };
  const solid='#fffbef',orange='#ffb443',midnight='#182d3a';
  g.save();g.clearRect(0,0,512,512);
  if(id===420||id===421){
    const rows=id===420?[
      ['远大购物中心','GRAND SHOPPING CENTER','#f0eee8','#a8233b','A'],
      ['远大购物中心','GRAND SHOPPING CENTER','#343232','#fff1d9','B'],
      ['蓝润置地广场','LANRUN   •   LANDMARK','#162e46','#f2fbff'],
      ['远大海湾云锦','GRAND   •   RIVERSIDE','#283532','#f0d7a3']
    ]:[
      ['海湾大酒店','GRAND BAY HOTEL   /   CHENGDU','#314651','#f5e4c5'],
      ['左 岸 花 都','JINJIANG    •    WEST BANK','#745643','#ffe3a7'],
      ['景 茂 城 果','JINGMAO   /   HUAFU AVENUE','#343737',solid],
      ['璞 锦 书 院','P U J I N     A C A D E M Y','#324b42','#ffdd97']
    ];
    rows.forEach(([a,b,bg,fg,c],i)=>{
      const y=i*128;
      fill(0,y,512,128,bg);
      const x=c?211:256,w=c?351:423;
      type(a,x,y+48,w,60,fg,800);
      type(b,x,y+97,w-6,22,fg,600);
      if(c){
        fill(406,y+15,1.8,98,fg);
        type(c,453,y+62,67,96,fg,800,'Arial')
      }else{
        fill(17,y+20,4,88,fg);fill(490,y+20,4,88,fg)
      }
    })
  }else if(id===422){
    // Four small illustrated window displays. No external artwork.
    for(let i=0;i<4;i++){
      g.save();g.translate((i%2)*256,floor(i/2)*256);
      g.beginPath();g.rect(0,0,256,256);g.clip();
      if(!i){
        fill(0,0,256,256,gradient(0,0,201,247,'#032540','#174c79','#4696b5'));
        circle(173,111,56,'#ffe09d');
        const shades=['#b4bec2','#6c95a0','#285673','#173552'];
        for(let j=0;j<4;j++){
          let v=161+20*j,pts=[];
          for(let a=0;a<=18;a++)pts.push([a*15,v+17*cos(.77*a+3.28*j)+9*cos(a*2.13+j*8)]);
          poly(shades[j],[0,256],...pts,[256,256])
        }
        type('锦江之夜',94,33,145,35,solid);
        type('R I V E R    N I G H T',85,62,120,13,solid);
        for(let j=0;j<9;j++)fill(17+23*j,226-9*sin(j*6.7),7,3,orange)
      }else if(i===1){
        fill(0,0,256,256,gradient(0,0,234,194,'#82233b','#ef5636','#ffab32'));
        for(let k=0;k<13;k++){
          g.strokeStyle='#ffe5b280';g.lineWidth=2.4;
          g.beginPath();g.arc(235,180,k*13+28,0,TAU);g.stroke()
        }
        type('55',95,77,144,142,solid,900,'Arial');
        type('CITY  BEAT',98,154,146,25,midnight,800);
        type('天府不眠夜',124,214,200,39,solid,800)
      }else if(i===2){
        fill(0,0,256,256,'#e5dfc1');
        circle(126,133,105,'#156e60');circle(126,133,93,'#173f3c');
        circle(140,146,55,'#f2e9d6');circle(140,146,43,'#a85f3c');
        circle(140,146,32,'#643420');circle(130,141,13,'#fff0cf');circle(149,141,13,'#fff0cf');
        poly('#fff0cf',[119,148],[140,170],[160,148]);
        type('COFFEE',126,69,104,19,solid,700);
        type('西岭小馆',124,230,139,28,solid);
        fill(26,88,61,9,'#fead43')
      }else{
        fill(0,0,256,256,gradient(0,14,183,213,'#40203e','#74365e','#c47481'));
        for(let k=0;k<7;k++){
          const z=71+23*k;
          poly(k%2?'#7e445c':'#b85871',[0,z],[133,z-72],[256,z+11],[256,z+37],[133,z-47],[0,z+26])
        }
        type('S P R I N G',114,46,169,26,'#ffe4b6');
        type('花间有约',128,154,209,52,solid,800);
        fill(27,210,191,3,orange);type('ART    /    DESIGN',114,232,145,16,solid)
      }
      g.restore()
    }
  }else{
    // A light limestone running bond, slightly different warm/cool tiles.
    const shades=['#dfded9','#eae8e1','#d9d9d5','#f2f1eb','#d8d8d4','#e6e5e0','#ebebe7'];
    fill(0,0,512,512,'#acada8');
    for(let j=0;j<16;j++)for(let k=-1;k<5;k++){
      const x=k*128+(j%4)*32,y=j*32,c=shades[(j*5+k*11+77+(j*k+100)%4)%7];
      fill(x+.64,y+.74,127.1,30.97,c);
      fill(x+1.27,y+1.58,126,1.13,'#ffffff7e')
    }
  }
  g.restore();return true
}
const Yuanda=(()=>{
  const W=0xffffff,frost=0xf1f0ea,alum=0xd5dedf,slate=0x364957,iron=0x273946,night=0x152737,
        glass=0xcfdae4,chalk=0xeee7d4,bronze=0x91745b,warm=0xffdc98,cool=0xe0f6ff,
        sides=[-1,1],scale=refPoints[52][2],p=(x,z)=>gp(52,x,z);
  const width=(x,z)=>hypot(x,z);
  const sign=k=>(k<4?420:421)+(3-(k&3))/8192;
  const panel=k=>422+((k&1)*64+1-((k>>1)&1))/8192;
  const start=(title,x,z,w,d,h,n,rot=0,kind='house')=>site(title,...p(x,z),w,d,h,n,rot,kind);
  function add(o,x,y,z,w,h,d,c,t=0,a=0,u=1,v=1,rank=0,batch=stat,rx=0,rz=0){
    const m=trs(m1,x,y,z,w,h,d,a,rx,rz),k=batch.add(m,c,t,u,v,1,rank);
    if(k>=0)o.draw.push({B:batch,k,m:m.clone(),c,t});
    return o
  }
  /* @include city/yuanda/facade-kit.js */
  /* @include city/yuanda/retail.js */
  /* @include city/yuanda/hotel.js */
  /* @include city/yuanda/hall-a.js */
  /* @include city/yuanda/hall-b.js */
  /* @include city/yuanda/towers.js */
  /* @include city/yuanda/housing.js */
  /* @include city/yuanda/street-furniture.js */
  /* @include city/yuanda/stations-and-bridges.js */
  /* @include city/yuanda/public-spaces.js */
  /* @include city/yuanda/ground.js */
  /* @include city/yuanda/reclaimed-south.js */
  function build(){
    hotel();
    const a=hallA();
    const b=hallB();
    lanrun();
    westbank();
    bay();
    retail(a,b);
    civic();
    life();
    garden();
  }
  // Keep the hand-painted approaches on the same driving surface
  // as the arterial roads. The walkways, pools and lawns remain unchanged.
  function mask(g){
    g.save();g.lineJoin=g.lineCap='round';g.strokeStyle='#fff';g.lineWidth=8.82*scale;g.setLineDash([]);
    for(const points of driveways){
      g.beginPath();g.moveTo(...p(...points[0]));
      for(let j=1;j<points.length;j++)g.lineTo(...p(...points[j]));
      g.stroke()
    }
    for(const line of southDrives)cityStroke(g,line,'#fff',7.5)
    g.restore()
  }
  return {build,mask,south:buildSouth}
})();
function yuandaLandmarks(){Yuanda.build()}
function yuandaMask(g){Yuanda.mask(g)}
