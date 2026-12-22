// Share the point on the shop threshold, with U along the frontage and
// V into the room, even before the background geometry has been built.
const wenStreet={x:-1644,z:-12325,a:.603,cake:[-108.6,110]};
const heji=(()=>{
  const {x,z,a,cake:[u,v]}=wenStreet,uX=cos(a),uZ=sin(a),vX=-uZ,vZ=uX;
  return {x:x+u*uX+v*vX,z:z+u*uZ+v*vZ,uX,uZ,vX,vZ,id:'a15901'}
})();
// Keep shop damage independent from the school. The small storefronts
// occupy setbacks in front of the original blocks, preserving the street
// graph, the existing shop doors and the residential survey IDs.
function* wenmiaoShops(){
  place(159,'文庙前街',wenStreet.x,wenStreet.z,258,240,wenStreet.a,12,540,1250);
  model.infill=true;
  section(()=>cakeHouse(...wenStreet.cake),heji.id);
  section(()=>schoolStationers(16.5,109.05),'a15902');
  section(()=>shaxianWindow(10.32,109.05),'a15903');
  yield;
  // Plant in the side walks, clear of the two school entrances, service
  // mouths, the pastry queue, the open racks and the sign at number 93.
  for(const x of [-115.36,-101.44,-91.2,-80.85,-70.35,-59.65,-49.51,
      -35.4,-24.74,-14.41,-4.21,5.92,23.28,30.8,52.49,63.42,74.26,85.45,96.91,108.1,119.62,130.45]){
    const z=x< -111?102.91+(x+111.38)*.195:101.987-.008273*x;
    for(const b of [-1,1]){
      const y=z+b*(b<0&&x>52&&x<111?5.06:5.43);
      const h=9.52+sin(x+b)*1.33;
      patch(x,y,1.17,.91,.051,0x696151,paver);
      patch(x,y,.94,.73,.069,0x68573b);
      shadeTree(x,y,h)
    }
  }
  yield;
  // East of Wenweng Road the street bends twice before Xianan Street.
  for(const [x,z,X,Z] of [[146.92,101.23,241.53,89.99],[241.53,89.99,331.91,79.12],[331.91,79.12,466.34,67.18]]){
    const dx=X-x,dz=Z-z,l=hypot(dx,dz),n=round((l-9)/11.2);
    for(let i=0;i<n;i++){
      const t=(10.5+i*(l-21)/(n-1))/l;
      for(const b of [-1,1]){
        const u=x+t*dx-b*5.39*dz/l,v=z+t*dz+b*5.39*dx/l;
        if(b<0&&u>286&&u<296)continue;
        tree(u,v,9.93+1.56*cos(u))
      }
    }
    yield
  }
}
// Fronts on the south side face local -Z, with the horizontal axis
// reversed from the viewer's left to right.
function shopRoom(x,z,w,d){
  const color=0xd9d1bd,tile=0xa19b8e;
  block(x,z+d/2,w,d,0,.057,0xb9b1a1,paver);
  block(x,z+d-.094,w,.188,.057,3.15,color);
  for(const b of [-1,1])block(x+b*(w/2-.103),z+(d-.19)/2,.206,d-.19,.057,3.15,color);
  block(x,z+d/2,w,d,3.15,4.19,tile);
  block(x,z+d/2,w+.02,d+.14,4.19,4.31,0x77746a);
  patch(x,z-.48,w,.96,.047,0xb4ab9d,paver);
  fine(()=>{
    for(const b of [-1,1]){
      box(x+b*w*.247,z+d*.44,1.24,.214,3.081,3.146,0xffefc6,whiteLight);
      box(x+b*(w/2-.209),z+d*.53,.075,d*.82,.062,.28,0x665548)
    }
  })
}
function cakeHouse(x,z){
  shopRoom(x,z,8.2,3.72);
  const red=0xa62827,cream=0xffefc1;
  for(const b of [-1,1]){
    const u=x+b*3.72;
    block(u,z+.081,.737,.377,.057,3.15,0xe4dfd2);
    fine(()=>{
      for(let j=1;j<12;j++){
        trim(u,z-.124,.71,.057+.256*j,.019,0x9c988b);
        trim(u+(j%2?.167:-.167),z-.126,.01,.057+.256*(j-1),.252,0x9c988b)
      }
      box(u,z-.135,.736,.113,.061,.224,0x716f66)
    })
  }
  // The fixed cart follows the shop during damage and repair. Only the
  // cooking surface and cook above the steel counter are animated.
  cakeCart(x-1.35,z+.05);
  box(x,z-.111,7.54,.292,3.035,4.216,red);
  box(x,z-.13,7.73,.334,4.216,4.282,0x571f1e);
  sign('贺记蛋烘糕',x-.53,3.628,z-.293,4.71,.948,cream,PI);
  const badge=x+2.636,cy=3.627;
  for(let j=0;j<20;j++){
    const at=(r,i)=>[badge+r*cos(i*twice/20),cy+r*sin(i*twice/20),z-.31];
    quad(at(.459,j),at(.459,j+1),at(.407,j+1),at(.407,j),0xfbd361)
  }
  fine(()=>{
    for(const b of [-1,1]){
      const p=b*.092;
      rod([badge+p,3.933,z-.329],[badge+p-.071,3.819,z-.329],.026,0xffd65b);
      rod([badge+p-.071,3.819,z-.329],[badge+p,3.711,z-.329],.026,0xffd65b)
    }
    for(let j=0;j<3;j++)box(badge,z-.322,.39+j*.081,.034,3.398+j*.084,3.467+j*.084,0xffcb4f);
    for(let j=-7;j<=7;j++)box(x+j*.45,z+3.51,.411,.08,.05,.93,0x9d6b43);
    for(let j=-2;j<=2;j++){
      box(x+j*1.23,z+3.506,1.052,.068,1.44,2.61,0x5e382b);
      trim(x+j*1.23,z+3.446,.956,1.498,1.051,j%2?0xf3c578:0xb14533);
      for(let k=0;k<4;k++)trim(x+j*1.23,z+3.412,.566-.067*(k%3),1.63+k*.188,.068,cream)
    }
  });
  for(const u of [x-2.14,x+2.14]){
    const v=z+2.754;
    block(u,v,1.074,.748,.725,.823,0xc89156);
    block(u,v,.19,.19,.057,.725,0x574938);
    for(const side of [-1,1]){
      const X=u+side*.813;
      block(X,v,.429,.423,.057,.493,0x936746);
      box(X+side*.175,v,.068,.431,.493,.851,0xc08851)
    }
    fine(()=>{
      box(u,v+.231,.189,.116,.823,.97,0xe1c692);
      drum(u+.321,v-.084,.823,.969,.058,.067,ivory,0,8)
    })
  }
}
function cakeCart(x,z){
  const enamel=0xa12e22,brass=0xf4bc60,steel=0xc7d2d4;
  hit(x,z,2.32,1.04,.046,1.04);
  box(x,z,2.239,.947,.212,.937,enamel);
  box(x,z,2.253,.968,.191,.253,0x362f2b);
  box(x,z,2.32,1.04,.936,1.04,steel,bronze);
  for(const b of [-1,1]){
    box(x+b*1.092,z,.043,.969,.252,.936,brass);
    for(const y of [.29,.838])box(x,z+b*.481,2.174,.021,y,y+.038,brass);
    for(const q of [-1,1]){
      const u=x+b*.891,v=z+q*.386;
      box(u,v,.116,.173,.162,.258,0x575758);
      rod([u,.168,v-.066],[u,.168,v+.066],.133,0x201e1c,0,10);
      fine(()=>{
        for(const r of [-1,1]){
          const face=(i,R,T)=>[u+R*cos(i*twice/10),.168+R*sin(i*twice/10),v+r*T];
          for(let i=0;i<10;i++){
            quad(face(i,.132,.065),face(i+1,.132,.065),face(0,0,.065),null,0x282723);
            quad(face(i,.061,.067),face(i+1,.061,.067),face(0,0,.067),null,0x939288)
          }
        }
      })
    }
  }
  fine(()=>{
    trim(x,z-.528,2.285,.967,.027,0xf5f9f8);
    trim(x,z-.489,1.899,.432,.287,0x812c23);
    trim(x,z-.499,1.812,.456,.239,0xc14a31);
    for(const b of [-1,1])box(x+b*.719,z-.486,.107,.021,.535,.624,brass)
  })
}
function schoolStationers(x,z){
  shopRoom(x,z,6.3,5.19);
  const white=0xdcdad1,ink=0x263b78,dark=0x373b3d;
  for(const b of [-1,1]){
    block(x+b*2.596,z+.037,1.104,.281,.057,3.15,0xc4c3bc);
    block(x+b*1.51,z+.091,1.064,.142,.057,2.464,0x53707b,pane);
    block(x+b*.968,z+.683,.113,1.362,.057,2.461,0x566971,pane);
    for(const v of [.027,1.342]){
      box(x+b*.963,z+v,.143,.106,.057,2.47,dark);
      box(x+b*.891,z+v,.064,.082,1.01,1.46,silver,bronze)
    }
    box(x+b*1.49,z-.021,1.121,.112,.968,1.087,dark);
    box(x+b*2.573,z-.114,1.106,.11,.057,.41,0x676864)
  }
  block(x,z+.102,4.098,.269,2.46,3.15,dark);
  box(x,z-.139,5.67,.219,2.529,3.597,white);
  box(x,z-.248,2.907,.121,2.534,3.6,ink);
  sign('时代学生',x,3.212,z-.337,2.468,.612,0xe5f1ff,PI);
  sign('文具礼品',x,2.768,z-.338,1.543,.341,white,PI);
  for(const b of [-1,1]){
    const u=x+b*2.107;
    trim(u,z-.268,.874,3.019,.145,ink);
    trim(u,z-.272,.736,2.837,.062,0xab3432);
    trim(u,z-.268,.868,3.253,.077,0x4466a1)
  }
  // Clay pantiles sit on a sloping projecting eave.
  quad([x-3.14,3.767,z-.712],[x-3.14,4.308,z+.427],[x+3.14,4.308,z+.427],[x+3.14,3.767,z-.712],0x555959,shingle);
  box(x,z-.652,6.24,.156,3.671,3.759,0xa59d89);
  fine(()=>{
    for(let j=-16;j<=16;j++){
      const u=x+j*.19;
      rod([u,3.778,z-.718],[u,4.326,z+.427],.057,0x818683,0,6)
    }
  });
  const covers=[0xd68968,0x99bbe0,0xb84556,0xe6bb4b,0xf0dead,0x50aca8,0xcc90ae,0x9d7eb0];
  function rack(u,v,w,d,n,along=false){
    const W=along?.389:w,D=along?w:d,outward=Math.sign(u-x);
    block(u,v,W,D,.057,2.04,dark);
    fine(()=>{
      for(let k=0;k<5;k++){
        const y=.133+k*.372;
        const put=(x,l,t,y,Y,c)=>along?
          box(u-outward*(.195+t),v+x,.074,l,y,Y,c):
          box(u+x,v-d/2-t,l,.084,y,Y,c);
        put(0,w,.079,y,y+.053,0xae865c);
        for(let i=0;i<n;i++){
          const x=((i+.5)/n-.5)*w,h=.238+.034*((i+k)%3);
          put(x,w/n*.87,.038,y+.057,y+.057+h,covers[(k*5+i*3)%covers.length]);
          if(!along)put(x,w/n*.62,.091,y+.138,y+.207,0xe4e2c8)
        }
      }
    })
  }
  rack(x+1.912,z-.459,1.511,.521,6);
  rack(x-2.343,z-.394,1.088,.485,5);
  rack(x,z+4.714,4.94,.451,15);
  for(const b of [-1,1])rack(x+b*2.673,z+2.625,3.512,.36,16,true);
  block(x+1.46,z+3.069,1.435,.782,.057,.919,0xa9855f);
  box(x+1.46,z+3.069,1.514,.841,.919,.99,white);
  fine(()=>{
    // Cardboard headers, writing sets and pen cups break up the uniform
    // shelf grid without reducing the clear width between the open doors.
    for(const [u,width] of [[x+1.912,1.511],[x-2.343,1.088]]){
      box(u,z-.473,width,.113,2.05,2.172,dark);
      for(let i=0;i<5;i++){
        const at=u+(.2*i-.4)*width,dz=z-.852,colour=covers[(i*3+1)%covers.length];
        box(at,z-.665,.023,.372,2.064,2.093,dark);
        box(at,dz,.163,.062,1.605,2.061,colour);
        box(at,dz-.037,.14,.019,1.911,2.034,white);
        for(const b of [-1,1])box(at+b*.031,dz-.045,.029,.032,1.623,1.924,b<0?iron:0xeee6be)
      }
    }
    for(let i=0;i<3;i++){
      const at=x+1.13+i*.29;
      drum(at,z+3.09,.99,1.148,.079,.089,covers[i+2],0,7);
      for(let j=-1;j<=1;j++)rod([at,1.096,z+3.081],[at+.069*j,1.27+.051*(1-j*j),z+3.08+.031*j],.017,covers[i+j+3])
    }
  })
}
function shaxianWindow(x,z){
  block(x,z+2.908,5.98,5.816,0,4.29,0xbeb4a7);
  box(x,z-.132,5.901,.285,2.717,3.915,0xaa2821);
  sign('沙县全味小吃',x,3.324,z-.312,4.897,.861,0xffda85,PI);
  box(x,z-.357,5.941,.883,2.529,2.694,0xc75334);
  trim(x,z-.042,5.394,.261,2.166,0x394949,pane);
  for(let j=-2;j<=2;j++)box(x+j*1.312,z-.077,.088,.158,.181,2.472,0x35312d);
  block(x-.675,z-.251,3.831,.502,.051,.997,0x806b58);
  box(x-.675,z-.265,3.916,.587,.992,1.034,0xaaa8a2,bronze);
  fine(()=>{
    for(const u of [-2.24,-1.21,-.17,.865]){
      trim(x+u,z-.517,.907,.23,.589,0x6c503f);
      trim(x+u,z-.531,.859,.271,.497,0xb8855a);
      box(x+u,z-.56,.155,.064,.621,.666,0xf3d4a4)
    }
    for(const u of [-2.07,-1.22,-.37,.48])box(x+u,z-.213,.719,.09,2.45,2.518,0xffd595,whiteLight)
  });
  for(const j of [-1,0,1]){
    for(let i=0;i<3+j;i++){
      const y=1.034+i*.147;
      drum(x-.66+j*.97,z-.283,y,y+.137,.257,.263,0xd3ac68,0,9);
      drum(x-.66+j*.97,z-.283,y+.137,y+.147,.262,.263,0x825530,0,9)
    }
  }
}
