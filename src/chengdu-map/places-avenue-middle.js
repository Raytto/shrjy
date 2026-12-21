function hope(){
  start(17,'新希望大厦',104.0655869,30.6182099,-3,0,72,86,-.026,111,-1);
  stop('新希望大厦','桐梓林地铁站附近。银白竖框在西南角退开，露出一道蓝色玻璃缝。',[-87,105,59,0,43,0,53],-32,-1,.79);
  plaza();
  section(()=>{
    block(0,0,44,59,0,9,0x4b717f,mirrorGlass);
    arcade(0,0,44,59,7.59,-1,6.3,silver);
    block(0,0,34,44,9,102,0x2f5268,mirrorGlass);
    for(const s of [-1,1]){
      const c=0x64879b;
      block(18*s,0,4,36,9,107,c,office);
      block(0,23*s,27,4,9,109,c,office);
      for(let i=-9;i<=9;i++)box(20.14*s,i*1.9,.55,.51,9,107.2,silver,bronze);
      for(let i=-6;i<=6;i++)box(i*1.94,25.09*s,.47,.51,9,109.2,silver,bronze);
      for(const k of [-1,1]){
        box(18*s,k*17.85,4.31,1.83,9,107.5,silver);
        box(k*13.35,23*s,1.92,4.37,9,109.4,silver)
      }
      box(20.36*s,17.88,.14,.46,9,107,lamp,light)
    }
    box(-18.04,17.39,5.21,3.32,50,107.8,cream);
    for(const [n,word] of Array.from('新希望大厦').entries())
      sign(word,-20.91,102-n*3.61,17.39,2.67,2.98,0xb7402b,half);
    pin(12,23,109)
  })
}
function kempinski(){
  start(19,'成都凯宾斯基饭店',104.0639366,30.6209675,-18,-6,61,91,-.029,111,1);
  stop('凯宾斯基','人民南路四段。金色的门廊和深色顶冠在路口相互呼应。',[94,101,54,0,42,0,55],27,0,.63);
  plaza(0xb4aa9b);
  section(()=>{
    roundWall(-1,0,42,70,6.48,0,14.9,0x947857,pane,true);
    arcade(-1,0,42,50,6.54,1,5.98);
    roundWall(-2,0,32.1,54.1,6,14.9,93,0xead3ac,marble,true);
    for(const i of [-1,1]){
      block(-1,21*i,34,7,14.9,101,0x475665,office);
      box(16.24,21*i,.88,1.19,15,102,gold,bronze);
      box(16.73,21*i,.19,.34,15,102,lamp,light)
    }
    roundWall(-2,0,34,50,5,93,102,0x594334,mirrorGlass,true);
    roundWall(-2,0,35,52,5,102,103.25,0xe5b982,light);
    roundWall(-2,0,18,41,4,103.25,109,0x473e3d,pane,true);
    crown('凯宾斯基',-2,0,34,97.3,20,3.24)
  })
}
function butterfly(){
  start(20,'四川省体育馆',104.0629044,30.6330861,0,0,129,125,-.026,36,1,540,2690);
  stop('省体育馆','人民南路西侧。走上正门台阶，抬头看彩蝶形双翼屋顶。东面是一环路口的来福士广场。',[135,129,72,0,16,0,51],59,0,.19);
  plaza(0xc4c2b9);
  segment('a14201',()=>{
    block(-3,0,79,88,0,6.1,0x888b8a);
    block(-3,0,73,81,6.1,18.9,0x344e5c,pane);
    // Two folded shells, with a high arched daylight slot in between.
    const point=(i,u,v)=>{
      const x=-3+47*u,z=i*(2.18+43*v)*(1-.204*abs(u)**6);
      const y=19.7+11.8*(1-u*u)*(1-v)+4.1*v+2*v*abs(u);
      return [x,y,z]
    };
    for(const i of [-1,1]){
      for(let j=-8;j<8;j++){
        const u=j/8,U=u+.125;
        for(let k=0;k<5;k++){
          const v=k/5,V=v+.2;
          const a=point(i,u,v),b=point(i,u,V),c=point(i,U,V),d=point(i,U,v);
          quad(a,b,c,d,k%2?0x6e9caa:0x638f9e,bronze);
          if(!k)rod(a,d,.68,cream,light);
          if(j===-8||j===7){
            const p=j===7?d:a,q=j===7?c:b;
            quad(p,q,[q[0]-2*u,13.8,q[2]],[p[0]-2*u,13.8,p[2]],0xc6c8c5);
            rod(p,q,.32,silver,light)
          }
          if(k===4){
            quad(b,c,[c[0],14,c[2]-i*2.13],[b[0],14,b[2]-i*2.13],0xa9aead);
            rod(b,c,.23,cream,light)
          }
          if(j%2===0)fine(()=>rod(a,b,.104,silver,bronze));
          hit((a[0]+d[0])/2,(a[2]+b[2])/2,5.9,9.12,17.8,(a[1]+b[1]+c[1]+d[1])*.25)
        }
        const p=point(i,u,0),q=point(i,U,0);
        quad(p,q,[q[0],q[1],0],[p[0],p[1],0],0x657989,mirrorGlass);
        rod(p,[p[0],p[1],0],.18,silver)
      }
      for(let j=-4;j<=4;j++)block(38*i-3,j*8.34,1.56,1.79,6,16,0xb1b0aa);
      block(-3,38*i,62,11,0,11.3,0xbdbab1);
      block(39.2,24*i,12.84,16,.03,6.05,0xc0bbb3);
      box(45.7,24*i,.36,13.7,.44,5.57,0x496778,pane);
      box(45.72,24*i,1.96,14.8,5.57,5.82,0xcee2e6,bronze);
      box(46.64,24*i,.16,14.82,5.53,5.76,lamp,whiteLight);
      box(36.62,37*i,.31,11,.52,5.02,0x90816e,pane);
      box(-3,43.62*i,59.71,.41,6.14,10.86,0x4b707d,pane);
      box(-3,44.02*i,72,.39,11.14,11.61,cream,bronze);
      fine(()=>{
        for(let j=-5;j<=5;j++){
          box(45.92,24*i+j*1.24,.28,.12,.42,5.74,cream,bronze);
          box(-3+j*5.11,43.97*i,.81,.67,.21,11.65,0xd7ccba);
          box(-3+j*5.11,44.34*i,.29,.095,1.25,10.74,0xffe0ae,light)
        }
        if(i===1)for(let j=-4;j<=4;j++){
          box(34.1,3.06*j,.81,.31,6.1,14.44,silver,bronze);
          box(34.12,3.06*j,.92,.122,6.8,13,lamp,light)
        }
        for(let j=0;j<=5;j++){
          box(36.5+3.14*j,11*i,.115,.115,6.07-j*1.212,7.01-j*1.2,silver);
        }
      });
    }
    for(let i=0;i<20;i++)block(36.85+i*.77,0,.78,22,0,.303*(20-i),0xc3bfb7,paver);
    for(const z of [-11,0,11])rod([36.5,7,z],[52.2,1,z],.12,silver,bronze);
    box(44.11,0,.24,43.1,13.2,17.92,slate);
    sign('四川省体育馆',44.32,15.55,0,32,3.35,0xfff3d9,-half)
  });
  for(const i of [-1,1]){
    for(let j=-2;j<=2;j++)tree(10+j*13,51*i,6.7+.43*cos(j));
    fine(()=>{
      for(let j=0;j<=5;j++)tree(53.16,i*(12.6+j*6.05),8.21+.44*cos(j),true);
      for(let j=0;j<=2;j++)lampPost(59.21,i*(16.18+j*14.71),7.27)
    });
    for(let j=0;j<2;j++){
      const x=51,z=i*(20+j*8);
      block(x,z,2.72,1.53,0,.799,0x406280);
      box(x,z,.039,1.61,.79,.96,cream)
    }
  }
}
// A cluster with a walkable central gap. Each tower has a clipped roof
// plane and its own dark diagonal cut facing one of the three pools.
function raffles(){
  start(21,'成都来福士广场',104.0653363,30.6340789,0,0,133,144,-.026,132,-1,663,3480);
  stop('来福士广场','一环路与人民南路交会处。沿斜切的白色楼群进入中庭，在三面水池间抬头看天。',[-165,149,78,0,57,0,56],-62,0,.41);
  plaza(0xc2b9a9);
  const cutTower=(x,z,w,d,h,c,flip,bridge)=>{
    section(()=>{
      const a=w/2,b=d/2,lo=bridge?19:5.41;
      mallInteriors.space(x,z,w+.3,d+.53,{levels:1,step:5.3,base:.11,
        tint:0x355268,trim:0x465764,portal:6.6,roof:0xb2b6b0});
      if(bridge){
        block(x,z+b*.54*flip,w,d*.45,5.41,19.01,0xe1e1dc,lattice);
        block(x+a*.58,z-b*.45*flip,w*.37,d*.5,5.41,19.01,0x567685,mirrorGlass);
        for(const i of [-1,1]){
          rod([x-a,5.31,z+i*b*.36],[x-a,19.52,z-i*b*.23],.77,silver);
          box(x-a-.46,z+i*b*.35,1.47,1.59,5.4,19,0xeee7db)
        }
        room(x-a+.26,z-b*.24*flip,12.1,7.71,d*.39,5.12);
        for(const side of [-1,1]){
          const Z=z-(b*.24+d*.161*side)*flip;
          rod([x-a-2.9,14.6,Z],[x-a+.46,19.32,Z],.29,0xb98961,bronze);
          rod([x-a+1.88,9.56,Z],[x-a-.26,5.3,Z],.19,silver)
        }
      }
      const pts=[[-a,-b+c],[c-a,-b],[a,-b],[a,b],[-a,b]];
      const corners=pts.map(([X,Z])=>[x+X,h-(X/a+1)*4.13-(Z/b+1)*9.6,z+Z*flip]);
      const C=[x,h-13.73,z],sill=p=>[p[0],lo,p[2]];
      for(let i=0;i<5;i++){
        const A=corners[i],B=corners[(i+1)%5];
        quad(sill(A),A,B,sill(B),i===0?0x3b566c:0x718ca0,i===0?mirrorGlass:lattice);
        quad(A,C,B,null,i%2?0xd5d2c9:0xc8c8c4);
        rod(A,B,.39,silver,i===0?whiteLight:bronze);
        rod(sill(A),A,.47,silver);
        if(!i){
          const F=[A[0],h*.61,A[2]],G=[B[0],h*.34,B[2]];
          rod(F,G,.83,0xd7d7d3);
          rod([A[0]-.31,F[1],A[2]-flip*.31],[B[0]-.31,G[1],B[2]-flip*.31],.28,lamp,light);
          if(!bridge)room(x-a+c*.37,z-b*flip+flip*c*.53,h*.425,c*.78,9.8,7.75)
        }
      }
      hit(x+c/2,z,w-c,d,lo,h-10.76);
      hit(x-a+c*.5,z+c*.5*flip,c,d-c,lo,h-8.11);
      for(let i=0;i<6;i++){
        const u=(i+.5)/6;
        hit(x-a+c*u,z-(b-c*u*.5)*flip,c/6,c*u,lo,h-6)
      }
      const X=x-a-.31,Z=z+b*flip;
      for(let i=0;i<3;i++){
        const Y=lo+i*16;
        rod([X,Y,Z],[X,Y+16,Z-flip*10.21],.42,0xe7e8e4);
        rod([X,Y+16,Z],[X,Y,Z-flip*10.21],.42,0xe7e8e4)
      }
      fine(()=>{
        for(let i=0;i<ceil(w/7.8);i++)box(x-a+3+i*7.8,Z+.18*flip,.44,.53,lo,h-29.2,0xecf0ea)
      })
    })
  };
  function room(x,z,y,w,d,h){
    box(x,z,w,d,y-h*.5,y+h*.5,0xbf652e,bronze);
    box(x-w*.5-.07,z,.18,d*.82,y-h*.37,y+h*.37,0xffb34d,15);
    for(const k of [-1,1])box(x,z+k*d*.5,w*.77,.28,y-h*.38,y+h*.36,0x77442f,15);
    fine(()=>{
      for(let i=-3;i<=3;i++)box(x-w*.5-.21,z+i*d*.11,.13,.14,y-h*.43,y+h*.41,0xffcb86,bronze);
      for(const k of [-1,1])box(x,z,w+.52,d+.61,y+k*h*.5-.08,y+k*h*.5+.08,lamp,light)
    })
  }
  cutTower(-32,41,39,39,124,10.5,1,true);
  cutTower(18,44,38,35,112,15,1,false);
  cutTower(43,3,25,34,93,8.41,1,false);
  cutTower(25,-43,44,39,132,14.9,-1,true);
  cutTower(-31,-42,39,41,116,12,-1,false);
  // Shallow water lenses and three broad landing terraces.
  for(const [x,z,r] of [[-21,9,7.7],[9,-7,9.3],[6,11,5.18]]){
    drum(x,z,.045,.163,r+.61,r+.61,0x565757,0,14,.74);
    ring(x,z,.185,0,r,0x398192,water,22,.74);
    ring(x,z,.207,r,r+.34,0xffd296,light,22,.74);
    fine(()=>{for(const side of [-1,1])drum(x+side*2.32,z,.19,1.49,.15,.049,0x55abcd,jet,6)})
  }
  for(let i=-3;i<=3;i++)curb(-38+i*2.57,0,.51,31);
  for(const k of [-1,1])for(let i=0;i<4;i++)tree(-55.24,k*(11.4+i*4.68),7.77+i*.46,true);
  // Preserve the lettering atlas order while each sign has its own footing.
  for(const k of [1,-1]){
    segment(k<0?'a14021':'a14022',()=>{
      block(-58,k*10,1.64,5.4,.05,3.17,0x674a3a,bronze);
      if(k<0)sign('RAFFLES CITY',-58.92,1.68,-10,4.33,.79,0xffe9c1,half);
      else sign('来福士',-58.92,1.98,10,4.43,1.31,0xffe9c1,half);
    });
  }
}
// The original destination shares its arch and four working dials with
// the complete Huaxi campus. Keep its ID and title for existing saves.
function clockTower(){
  mark(22,'华西坝 · 钟楼','华西坝钟楼','穿过青砖拱门，四面时钟与游戏时间同步。校园红檐和十字脊掩映在林间。',
    17,-1.44,-20.83,[-23,54,18,0,14,0,51],.42);
  const m=marks[marks.length-1];m.avenue=true;m.aliases=['华西坝钟楼','华西钟楼','钟楼','Huaxi Clock Tower']
}
function middleAvenue(){
  start(16,'锦绣花园 · 东区',104.062405,30.6174978,-18,0,186,181,-.039,48,1);
  stop('锦绣花园','桐梓林西侧。穿过砖红门廊，在园中树荫下寻找层层坡屋顶。',[164,138,96,0,20,0,48],89,0,.14);
  residences('锦绣花园',0xdac8a1,0x844f40,3,4,25,true);
  hope();
  start(18,'锦官新城 · 西区',104.0679269,30.6210562,-78,0,138,144,-.029,86,-1);
  stop('锦官新城','新希望路旁的住宅组团，蓝灰顶和竖向阳台环抱中庭。',[-142,126,86,0,34,0,49],-65,0,.31);
  residences('锦官新城',0xd2b899,0x524d58,3,3,58);
  kempinski();butterfly();raffles()
}
