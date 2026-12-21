 // Stacked, flared silver shell framed by the avenue, Jinyue Road and the riverside drive.
 function performanceHall(){
  const b=site('成都金融城演艺中心',MX(417.46),MZ(5.63),23.28,19.18,8.65,4,.284,'concert');
  const N=24,tan=Math.tan(PI/N),basalt=0x273b4e;
  for(let i=0;i<N;i++){
   const a=i*TAU/N,s=sin(a),c=cos(a);
   for(let j=0;j<4;j++){
    const rx=j?8.82+.674*j:8.61,rz=j?6.748+.623*j:6.519;
    const x=rx*s,z=rz*c,w=2*tan*hypot(rx*c,rz*s),r=atan2(rz*s,rx*c),y=j?1.388+j*2.012:1.226;
    if(j===0){
     if(min(i,N-i)<=1||abs(i-18)<2){
      const o=blockAt(b,j,'lintel',x,2.487,z,w+.12,.29,1.31,basalt,4,r);
      pair(b,o,x,2.327,z,w+.11,.056,.175,warm,7,r,.551);
      continue
     }
     const o=blockAt(b,j,'wall',x,y,z,w+.09,2.469,.36,0x9eb0b5,68,r);
     pair(b,o,x,y,z,.117,2.44,.554,ivory,5,r,.074);
     pair(b,o,x,.134,z,w+.12,.28,.68,basalt,4,r);
     pair(b,o,x,2.258,z,w+.104,.183,.787,alum,5,r,.171);
     if(i%3===0)pair(b,o,x,2.19,z,w,.046,.102,warm,7,r,.536)
    }else{
     const o=blockAt(b,j,'wall',x,y,z,w+.134,2.039,.587,j===1?0x97aeb4:0xbcc8cb,5,r);
     // The inclined fascia and its acoustic reveal belong to this exact wall bay.
     const shell=(v,y,w,h,d,c,t,angle=.268)=>band(b,o,x+sin(r)*v,y,z+cos(r)*v,w,h,d,c,t,r,angle);
     shell(.232,y+.013,w+.195,1.881,.498,j===1?0xb9c8cc:j===2?0xe1e6e5:ivory,5);
     shell(.191,y-.971,w+.234,.225,.796,basalt,4,0);
     shell(.464,y-.895,w+.199,.048,.356,j===2?warm:ice,7,0);
     if(j<3)shell(-.751,y-.832,w+.021,.038,.135,j===1?0xff997b:ice,7,0);
     if(j===3){
      if(i>=15||i<=2)shell(.522,y-.022,w+.103,1.443,.038,0xffffff,197);
      shell(.131,8.427,w+.339,.257,1.52,basalt,4,0);
      shell(-.879,8.416,w+.079,.116,1.188,0x647983,5,0);
      shell(.787,8.298,w+.259,.044,.172,ice,7,0)
     }
    }
   }
  }
  // Independently breakable roof chords with two partial spiral seams.
  const roof=[],step=1.494;
  for(let i=-7;i<=7;i++){
   const t=(abs(i)+.54)/7.65,x=i*step,d=18.055*sqrt(1-t*t)+.16;
   let o=blockAt(b,3,'floor',x,8.395,0,step+.008,.253,d,0x647983,5);
   roof.push(o);
   band(b,o,x-.654,8.531,0,.031,.033,d-.22,0x465b68,4)
  }
  for(let j=0;j<2;j++)for(let i=0;i<19;i++){
   const a=i*.241+.13+j*.31,r=3.27+j*2.63+.042*i,x=sin(a)*r,z=cos(a)*r*.794;
   const w=hypot(cos(a),sin(a)*.794)*r*.252;
   let o=roof[7+round(x/step)];
   band(b,o,x,8.565,z,w+.067,.079,.217,0xbccbd0,4,atan2(.794*sin(a),cos(a)));
  }
  // Open ground-level entry bays on both the plaza and avenue sides.
  for(let a of [0,-HPI]){
   const r=a?9.512:7.434,w=a?5.44:6.74;
   const x=sin(a)*r,z=cos(a)*r;
   const cover=blockAt(b,0,'trim',x,2.721,z,w+.396,.208,2.426,0x94adbc,6,a);
   pair(b,cover,x,2.652,z,w+.526,.245,.139,ivory,4,a,1.187);
   pair(b,cover,x,2.517,z,w+.525,.078,.109,warm,7,a,1.181);
   for(let s of [-1,1]){
    let X=x+cos(a)*(w*.5-.28)*s,Z=z-sin(a)*(w*.5-.28)*s;
    let p=blockAt(b,0,'trim',X,1.266,Z,.193,2.64,.256,0x9f8557,4,a);
    pair(b,p,X,1.388,Z,.053,2.14,.079,0xffeda1,7,a,.132)
   }
   boardAt(b,1,x+sin(a)*1.142,3.285,z+cos(a)*1.142,w,.962,161,a,basalt)
  }
  // Inset floor strips align with the two entry axes and keep the cross aisle open.
  for(let k=-4;k<=4;k++){
   let x=k*1.771,d=13.52*sqrt(1-k*k/25)+.592;
   let o=blockAt(b,0,'floor',x,.064,0,1.767,.104,d,k===0?0x722b3a:0x343d4b,k?48:5);
   if(!k)for(let s of [-1,1])band(b,o,.723*s,.125,0,.057,.026,d,0xffb174,7)
  }
  for(let [x,z,w,d] of [[0,8.734,6.38,3.977],[0,12.907,2.527,4.369],[-9.564,0,4.19,4.12],[-12.484,0,1.648,3.97]]){
   let o=blockAt(b,0,'floor',x,.064,z,w,.113,d,0xc6c0af,48);
   for(let s of [-1,1])band(b,o,x+(x<0?0:w*.387*s),.134,z+(x<0?d*.384*s:0),x<0?w:.071,.031,x<0?.071:d,warm,7)
  }
  // Low interior stage and alternating seats, with a clear central aisle.
  for(let k=-1;k<=1;k++){
   const x=k*2.58;
   let o=blockAt(b,0,'floor',x,.243,-3.61,2.576,.484,2.597,0x352940,4);
   band(b,o,x,.433,-2.277,2.58,.058,.098,0xff9276,7);
   band(b,o,x,.508,-3.61,2.57,.053,2.475,0x865834,51)
  }
  let screen=blockAt(b,0,'trim',0,2.108,-5.196,7.71,2.417,.093,basalt,4);
  front(b,screen,0,2.093,-5.196,7.61,2.28,197);
  band(b,screen,0,.682,-5.186,7.652,.464,.139,basalt,4);
  for(let s of [-1,1]){
   let x=s*4.341;
   let o=blockAt(b,0,'trim',x,2.34,-4.89,.75,4.229,.31,0x261d38,4);
   for(let k of [-1,0,1])band(b,o,x+.253*k,2.553,-4.723,.089,3.274-.59*s*k,.114,k?ice:0xff7ea3,7);
   longBeam(b,o,x,4.55,-4.976,x*.47,5.539,-4.976,.126,ice,7);
   longBeam(b,o,x,4.821,-4.962,x*.47,5.774,-4.962,.058,warm,7)
  }
  for(let i of [-1,1])for(let k=0;k<3;k++){
   const x=i*3.731,z=1.23+k*.94;
   let bench=blockAt(b,0,'bench',x,.201,z,4.077,.432,.649,0x8f3445,4);
   for(let j=-2;j<=2;j++)band(b,bench,x+j*.78,.679,z+.258,.737,.649,.172,k===0?0xe36454:0xbd4157,4,0,.127);
   band(b,bench,x,.124,z-.329,4.064,.031,.052,0xffb076,7)
  }
  for(let s of [-1,1])pot(b,s<0?-7.34:5.81,9.764,.68,1.44);
 }
 performanceHall();
