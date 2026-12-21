// Rounded curtain walls. Lower strips are distinct from the shell, so
// their lights stay thin when the viewer is looking up from a car.
function roundWall(x,z,w,d,r,lo,hi,c,t=office,solid=false,n=3){
  let first,prev;
  for(let i=0;i<4;i++)for(let j=0;j<=n;j++){
    const a=(i+j/n)*half;
    const X=x+(w/2-r)*(i===1||i===2?-1:1)+cos(a)*r;
    const Z=z+(d/2-r)*(i>1?-1:1)+sin(a)*r;
    const next=[X,lo,Z];
    if(prev)quad(prev,[prev[0],hi,prev[2]],[X,hi,Z],next,c,t);
    else first=next;
    if(prev)quad([x,hi,z],[prev[0],hi,prev[2]],[X,hi,Z],null,c,0);
    prev=next
  }
  const a=[prev[0],hi,prev[2]],b=[first[0],hi,first[2]];
  quad(prev,a,b,first,c,t);quad([x,hi,z],a,b,null,c);
  if(solid){
    const k=r*.78;
    hit(x,z,w,d-2*k,lo,hi);hit(x,z,w-2*k,d,lo,hi);
    for(const i of [-1,1])for(const j of [-1,1])diskHit(x+(w/2-r)*i,z+(d/2-r)*j,r,lo,hi)
  }
}
function yintai(){
  start(10,'成都银泰中心 · 华尔道夫',104.0671823,30.5873028,6,-39,137,126,-.038,220,-1,631,3970);
  stop('银泰中心','从交子大道往北看，银色灯带勾出五座圆角塔楼。西南角最高的是华尔道夫酒店。',[-166,253,139,0,102,0,56],-65,3,.63);
  plaza(0xaca8a0);
  // Five separate wings. The shopping passage at their centre remains open.
  for(const [x,z,w,d,W,D,h,label] of [
    [-32,29,32,37,48,49,220,'华尔道夫'],[29,33,30,28,51,41,165,'银泰'],
    [-33,-32,32,33,49,43,169,'银泰'],[8,-34,22,27,26,39,152],[42,-33,24,28,31,41,168]
  ])section(()=>{
    roundWall(x,z,W,D,5.5,0,21.3,0x62534c,pane,true);
    for(let y=4;y<21;y+=4.1)roundWall(x,z,W+.49,D+.49,5.7,y,y+.34,0xffd099,light,false,2);
    roundWall(x,z,w,d,5.19,21.27,h-2.68,0x254963,office,true);
    roundWall(x,z,w+.17,d+.17,5.2,h-2.69,h,0xb8efff,whiteLight,true);
    for(const q of [h*.38,h*.62,h-23]){
      roundWall(x,z,w+.38,d+.38,5.36,q,q+1.48,0x2a3946,mirrorGlass,false,2);
      roundWall(x,z,w+.28,d+.28,5.29,q+1.49,q+2.01,0xc19258,bronze,false,2)
    }
    pin(x,z,h);
    const side=x>0?1:-1;
    if(label){
      crown(label,x,z,w,h-8,15.3,3.26,side,0xb6f5ff);
      sign(label,x,h-7.8,z+(d/2+.34)*Math.sign(z),15.4,2.85,0xe8f7ff,z<0?PI:0)
    }
    if(h>200){
      roundWall(x,z,w+.29,d+.29,5.27,h-17,h-11,0xefc38e,15,false);
      crown('银泰中心   in99',x,z,W,16.1,26.4,3.4,-1);
      arcade(x,z,W,D,6.16,-1,4.87,cream)
    }
    fine(()=>{
      for(let y=24;y<h-4;y+=4.11)box(x+side*(w/2+.095),z,.28,d-10.3,y,y+.24,0x516372,bronze)
    })
  });
  segment('a14001',()=>{
    for(let i=-3;i<=3;i++){
      const x=i*2.5;
      for(let j=0;j<10;j++){
        const p=t=>[x,14.55+5.54*cos(t*PI/10-half),t*2.66-13];
        rod(p(j),p(j+1),.16,0xffbc77,light)
      }
    }
    for(const s of [-1,1])for(const t of [-1,1])block(s*7.5,t*13,.6,.74,0,15,ash,bronze);
    for(const z of [-13,13.6])rod([-7.61,14.5,z],[7.61,14.5,z],.37,0x876e52,bronze);
    hit(0,0,15,26,14.28,19.93)
  });
}
function maoye(){
  for(const second of [false,true]){
    const a=second;
    start(11,'茂业中心 · '+(a?'B':'A')+' 座',a?104.0640959:104.0641333,a?30.5931091:30.5918532,a?-3:0,a?18:0,81,94,-.038,89,1);
    if(!a)stop('茂业中心','天府大道西侧，沿街的两座写字楼分列路口南北。',[172,117,87,0,36,-48,53],36,4,.46);
    if(a)seq=50;
    plaza(0xbab8b0);
    section(()=>{
      block(-2,0,59,72,0,17,0x927e67,pane);
      for(const y of [5,11,16.9])rim(-2,0,60,72,y,.45,0xf6ca7f,bronze);
      glassStack(-4,0,35,56,17,87,0x57778d,office,0xa0b6c2);
      block(-18.8,0,12,30,17,90,0x374e62,pane);
      for(const s of [-1,1]){
        box(14.3,s*22.9,2.1,1.43,17,89,cream,bronze);
        box(15.34,s*22.9,.12,1.28,21,88,0xffbb6b,light)
      }
      crown(a?'茂业  B':'茂业  A',-4,0,35,82,21,3.8);
      arcade(-2,0,59,72,5.5,1,5.7)
    })
  }
}
function civic(){
  start(12,'高新国际广场',104.0635795,30.5946942,48,0,121,110,-.038,53,1);
  stop('高新国际广场','沿着通透的空中连廊，找到四座办公楼围合的银杏庭院。',[128,97,72,0,21,0,52],57.1,0,.25);
  plaza();
  for(const i of [-1,1])section(()=>{
    const z=i*29;
    for(const j of [-1,1]){
      const x=j*29.4;
      glassStack(x,z,40,31,0,46.4,0x819eaa,office,0xf0e5c7);
      for(let k=0;k<4;k++)rim(x,z,41,31.6,k*11.7+7,.92,0xf3dfbe);
      for(const k of [-1,1])box(x+j*19.94,z+k*10.37,1.73,2.1,0,48.56,0xe7cfa2);
      if(j===1)arcade(x,z,40,31,5.86,1,3.73)
    }
    block(0,z,19.51,7.16,28.1,34.21,0x8eb5bd,pane);
    rim(0,z,19.4,7.8,28.1,.28,cream,light);
    rim(0,z,19.4,7.8,34.2,.59,cream)
  });
  segment('a14002',()=>{
    block(46,0,2.3,19.5,0,3.03,0x765345);
    sign('高新国际广场',47.3,1.68,0,13.2,1.75,0xf7d490,-half);
  });
  for(const i of [-1,1])for(let j=-2;j<3;j++)tree(j*15,i*6.9,6.47+j*.43)
}
// Residential slabs are separate addresses. Ground paths do not share
// a draw span with the towers, so a cleared courtyard remains passable.
function residences(title,brick,roof,rows,cols,base,deep=false){
  const W=model.w,D=model.d,s=front;
  plaza(0xc2b9a5);
  const lane=(2*W-26)/cols,span=(2*D-16)/rows;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const x=-s*7+lane*(i-(cols-1)/2),z=span*(j-(rows-1)/2);
    const w=min(26,lane*.63),d=min(36,span*.64),h=base+3.14*((3*i+5*j)%6);
    section(()=>{
      block(x,z,w,d,0,h,brick,balcony);
      for(const v of [-1,1]){
        const k=z+v*d*.32;
        block(x+s*w*.48,k,3.49,d*.18,0,h+1.5,roof,balcony);
        rim(x+s*w*.48,k,3.58,d*.18,h+1.5,.43,0xf2d493,bronze)
      }
      rim(x,z,w+.72,d+.63,h,.48,roof);
      block(x,z,w*.64,d*.51,h+.48,h+3.14,brick);
      if(!deep)box(x,z,w*.69,d*.56,h+3.12,h+3.94,roof);
      else{
        for(const a of [-1,1])quad([x-w*.36,h+3.14,z+a*d*.32],[x+w*.36,h+3.14,z+a*d*.32],
          [x+w*.36,h+7,z],[x-w*.36,h+7,z],roof,shingle)
      }
      fine(()=>{
        for(let k=1;k<h/3.14;k+=2)for(const side of [-1,1]){
          box(x+side*(w*.5+.31),z,.79,d*.4,3.14*k,3.14*k+.24,0xead5b5);
          box(x+side*(w*.5+.71),z,.12,d*.4,3.14*k+.23,3.14*k+.97,0x44636a,mirrorGlass)
        }
      })
    });
    lawn(x,z-d*.6,w*.93,4.55);tree(x,z-d*.6,7.25+j*.5)
  }
  const gate=s*(W-9.9);
  segment('a'+(14000+model.avenue),()=>{
    for(const v of [-1,1]){
      block(gate,v*7.65,3.17,2.6,0,5.66,brick,bronze);
      block(gate,v*(D*.5+1),.69,D-15,.03,1.57,0x9e8c7a);
    }
    block(gate,0,3.62,19.92,5.24,8.06,roof,bronze);
    rim(gate,0,3.95,20.38,8.05,.27,lamp,light);
    sign(title,gate+s*1.93,6.67,0,13.43,1.64,0xffedbf,-half*s)
  });
  for(const v of [-1,1])for(let z=12;z<D-6;z+=10)tree(gate-s*3,v*z,6.44+1.6*cos(z))
}
function capital(){
  start(14,'凯德·天府',104.0669919,30.6059465,-42,0,76,107,-.038,95,-1);
  stop('凯德天府','火车南站南侧的商场。弧形裙楼上可以看到一圈圈流动的灯光。',[-118,59,61,0,40,0,52],-35,1,.37);
  plaza();
  section(()=>{
    mallInteriors.podium(1,0,55,90,11,22.16,4,0x877c70,pane);
    glassStack(9,-13,31,44,22.16,94,0x7b98a0,office);
    for(let i=0;i<6;i++){
      const y=i*2.36+7;
      for(let j=-8;j<8;j++){
        const p=k=>[-26.87-.54*sin(k*.4+i*.5),y+sin(k*.51+i*.44)*1.39,k*4.05];
        rod(p(j),p(j+1),.41,0xffc77f,i%3===1?light:ribbon)
      }
    }
    crown('凯德·天府',1,1,56.7,17.5,20.4,3.77,-1,0xfff1c7);
    arcade(1,0,55,56,5.91,-1,6.1,silver,8.4)
  })
}
function station(){
  start(15,'成都南站',104.0660434,30.6082702,0,0,155,55,-.038,24,-1,455,2560);
  stop('成都南站','沿南广场台阶走近拱顶候车楼。红色站名在夜间也很醒目。',[53,119,25,0,12,0,50],0,25.1,.22);
  plaza(0xc7c4ba);
  segment('a14101',()=>{
    block(0,-6,125,26,0,10.27,0x4e6874,pane);
    for(const i of [-1,1])block(i*49.8,4,24,16,0,6.12,0xbeac91);
    const arch=(u,k)=>k?17.53-9.13*(u/65)**2:22.64-7.83*(u/65)**2;
    for(let i=-13;i<13;i++){
      const X=i*5,Y=X+5,A=arch(X,0),B=arch(Y,0),C=arch(X,1),D=arch(Y,1);
      quad([X,5,7.12],[X,C,7.12],[Y,D,7.12],[Y,5,7.12],0x476879,pane);
      quad([X,C,13.6],[X,A,13.6],[Y,B,13.6],[Y,D,13.6],0xdec28e,bronze);
      quad([X,C,13.6],[Y,D,13.6],[Y,D,6.9],[X,C,6.9],0x9f8667);
      quad([X,A,13.6],[Y,B,13.6],[Y,B,-21],[X,A,-21],0xada896);
      quad([X,5,-21],[X,A,-21],[Y,B,-21],[Y,5,-21],0xb3b2ac,243);
      hit(X+2.5,-5.8,5,26,5,(C+D)/2);
      hit(X+2.5,-3.7,5,34.6,(C+D)/2,(A+B)/2);
      rod([X,A,13.69],[Y,B,13.69],.25,lamp,light);
      rod([X,C,13.74],[Y,D,13.74],.18,cream,bronze);
      fine(()=>{
        for(let j=0;j<3;j++){
          const a=X+5*j/3;
          box(a,7.31,.26,.24,4.38,arch(a,1)+.07,slate);
          box(a,13.79,.24,.2,arch(a,1)+.15,arch(a,0)-.15,cream)
        }
      })
    }
    for(const s of [-1,1]){
      block(64.05*s,-4,2,30,0,14.51,0xc3b192);
      box(49.8*s,12.18,22.1,.26,.31,4.69,0x385263,pane);
      box(49.8*s,12.89,23.2,2.61,4.68,5.02,0x927b59,bronze);
      box(49.8*s,14.17,23.32,.26,4.69,4.92,cream,whiteLight);
      box(18*s,7.51,10.4,.42,4.18,9.18,0x355c71,mirrorGlass);
      box(18*s,10.51,12.2,6.91,9.2,9.58,0x8d795c,bronze);
      box(18*s,13.97,12.2,.16,9.14,9.49,0xffe5be,light);
      fine(()=>{
        for(let j=-6;j<=6;j++)box(49.8*s+j*1.78,12.36,.115,.21,.28,4.71,cream);
        for(let j=-4;j<=4;j++)box(18*s+j*1.21,7.81,.114,.29,4.18,9.18,cream);
        for(const k of [-1,1])box(18*s+k*5.11,12.62,.34,.36,4.01,9.17,0xb9b59b)
      });
      block(18*s,10,10,5,0,4.15,0x82715b,paver);
      for(let i=0;i<14;i++)block(18*s,12.89+.795*i,10,.81,0,.296*(14-i),0xd5cebb,paver);
      for(const k of [-1,1])rod([18*s+k*4.9,5.18,12.6],[18*s+k*4.9,1.02,23.68],.106,cream)
    }
    block(0,10,27,5,0,4.15,0xb9a57b,paver);
    sign('候 车 大 厅',0,2.2,12.68,11,1.22,0x44352b);
    sign('成    都    南    站',0,24.38,11.77,33.5,3.62,0xf2371c);
    for(let i=-3;i<=3;i++)box(i*4,11.44,.16,.37,21.88,25.5,0x785047)
  });
  fine(()=>{
    for(const s of [-1,1])for(let j=0;j<6;j++){
      tree(s*(29.4+7.86*j),21.86,6.75+1.16*cos(3*j),true);
      if(j%2===1)lampPost(s*(28+7.86*j),24.61,5.67)
    }
  });
}
function southAvenue(){
  yintai();maoye();civic();
  start(13,'天府长城 · 图兰朵',104.0696048,30.5964258,-45,0,78,99,-.035,92,-1);
  stop('天府长城','天府立交东北，暖色高层围合出树荫下的住宅庭院。',[-127,72,65,0,36,0,52],-36,0,.32);
  residences('天府长城',0xd8b783,0x884739,2,2,65,true);
  capital();station()
}
