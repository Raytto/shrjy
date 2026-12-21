  const free=(x,z,r)=>RoadReal.clearLane(x,z,r)&&!obAt(x,.094,z,r,3.6);
  function grove(x,z,X,Z,count,s,k=0){
    for(let i=0;i<count;i++){
      const [u,v]=coord(mix(x,X,i/max(1,count-1)),mix(z,Z,i/max(1,count-1)));
      if(!free(u,v,1.276))continue;
      const a=k+i*3,r=s*(.93+.145*sin(a*1.817));
      const o=anchor(null,'tree',u,3.06*r,v,.45,6.12*r,.436,0x5a493a);
      const warm=a%9===1||a%13===3;
      const leaf=warm?[0xd79941,0xe8bd66,0xe1a14d]:[0x327254,0x75a44d,0x538955];
      form(o,u,1.78*r,v,.354*r,3.56*r,.331*r,0x604d37,51,.256*a,.028,0,1,2,1,pillars);
      for(let j=0;j<3;j++){
        const b=a+j*2.25,d=r*(j?3.06:3.74);
        form(o,u+sin(b)*r*(j?1.31:.28),(j?3.61+.32*sin(b):5.022)*r,v+cos(b)*r*(j?1.29:.22),d,d*.904,d,leaf[(a+j)%3],52,b,.19*cos(b),.282,1,2,1,greens)
      }
      greenings.push(o)
    }
  }
  function seat(x,z,a=0){
    const [xx,zz]=coord(x,z);if(!free(xx,zz,1.67))return;
    const o=piece(null,'bench',xx,.193,zz,2.552,.386,.927,0x5f6564,48,0,a);
    for(let k=-1;k<=1;k++)form(o,xx+sin(a)*k*.283,.427,zz+cos(a)*k*.283,2.961,.109,.252,0xb8834f,51,a);
    form(o,xx+sin(a)*.412,.685,zz+cos(a)*.412,2.932,.411,.116,0xa66c43,51,a,.17);
    form(o,xx,.165,zz,2.627,.055,.941,0xffd594,7,a)
  }
  function bollard(x,z,h,mode=0){
    const [u,v]=coord(x,z);
    if(!free(u,v,.494))return;
    const w=h<2?.23:.29,cap=h<2?.29:.692;
    const o=piece(null,'pole',u,h*.5,v,w,h,w,0x30424a,5);
    form(o,u,h-cap*.54,v,w+.03,cap,w+.03,mode?0xffdfa4:0xe0f7fe,7);
    form(o,u,.19,v,w+.18,.38,w+.18,0x505863,4);
    if(h>4){
      form(o,u,h-.3,v,w+.81,.81,w+.81,0xffdf8f,7,0,0,0,1,1,1,greens);
      form(o,u,h-.8,v,.87,.113,.87,0x3e4647,4)
    }
    if(h>3.2||mode===2)lamps.push({o,x:u,y:h-.12,z:v})
  }
  function post(x,z,id=359,width=5.11,a=HPI){
    const [u,v]=coord(x,z);if(!free(u,v,width*.49))return;
    const o=piece(null,'trim',u,1.13,v,width,2.26,.382,0x253b45,48,0,a);
    form(o,u,1.42,v,width+.031,1.41,.462,W,id,a);
    form(o,u,.665,v,width+.037,.052,.465,gilt,7,a);
    form(o,u,.216,v,width+.196,.432,.701,0x867a69,48,a)
  }
  function plaza(){
    const [a,b]=coord(965,740);
    const prior=parts.length;
    pandaPlinth(a,b,HPI-.23,2.69,359);
    const figure=parts.slice(prior).find(o=>o.type==='tree');
    if(figure)for(let s of TURNS){
      const phi=HPI-.23;
      const xx=a+s*2.12*cos(phi)+.81*sin(phi),zz=b-s*2.12*sin(phi)+.81*cos(phi);
      body(figure,xx,9.073,zz,1.982,2.061,1.62,0x102334,0,phi,.038,s*.206,1,1,2,greens);
      body(figure,xx+.651*sin(phi),9.19,zz+.651*cos(phi),.98,.938,.143,0x405262,0,phi,.042,s*.206)
    }
    for(let s of TURNS)bollard(965,740+s*8,3.89,1);
    for(const [x,z,a] of [[927,835,0],[952,1003,PI],[832,915,HPI],[831,969,HPI],[952,1125,HPI],[1053,855,HPI]]){
      post(x,z,x<880?394:359,5.23,a)
    }
    for(let x of [895,919,944]){
      for(let z of [833,914,942,1006]){
        if(x!==944||z!==1006)bollard(x,z,8.45)
      }
    }
    for(let z of [848,867,973,989])for(let s of TURNS)bollard(1003+42*s,z,1.34,1);
    for(const [x,z,X,Z,n,s] of [[892,571,1042,562,15,1.23],[1092,572,1091,623,6,.84],[901,641,921,683,5,1.115],[924,738,950,730,5,1.17],[987,715,1066,693,7,1.047],[956,771,1067,742,9,.962],[883,841,889,885,4,1.04],[890,960,890,1006,4,1],[880,1048,988,1049,9,1.17],[916,1127,953,1174,6,1.088],[938,1231,1076,1254,13,1.35],[1067,1157,1093,1231,7,1.072],[230,632,229,832,18,1.157],[248,1049,255,1228,13,1.191],[809,640,816,847,15,1.12],[817,1004,824,1238,17,1.155],[304,577,712,571,22,1.05],[345,1294,717,1283,21,1.02]]){
      grove(x,z,X,Z,n,s,n)
    }
    for(let z of [851,872,964,981]){
      seat(976,z,HPI);seat(1034,z,-HPI)
    }
    for(let z of [652,735,820,873,1005,1074,1167,1231])bollard(843,z,5.72);
    // Covered portal, transparent side walls and colour band at Jincheng Square.
    for(let [x,z,d] of [[974,1007,2],[963,1095,1],[1264,1131,3]]){
      const [xx,zz]=coord(x,z);
      if(!free(xx,zz,6.34))continue;
      const b=site('锦城广场 · 地铁口',xx,zz,7.93,11.348,4.811,1,HPI*d,'portal');
      for(let s of TURNS){
        const side=blockAt(b,0,'wall',s*3.76,1.93,0,.43,3.86,11.35,0xa4d4e8,391,0,2,1);
        band(b,side,s*3.76,.474,0,.523,.948,11.43,0x435c64,48);
        for(let j=-2;j<=2;j++)band(b,side,s*3.765,1.965,j*2.708,.574,3.93,.17,ink,4)
      }
      const roof=blockAt(b,0,'floor',0,3.911,0,8.389,.4,12.27,W,393,0,2,2);
      band(b,roof,0,3.96,6.078,8.433,1.13,.32,W,248);
      band(b,roof,0,3.323,6.078,8.448,.145,.34,0x00cedf,7);
      blockAt(b,0,'wall',0,1.818,-5.543,7.528,3.636,.345,ink,4);
      for(let j=-1;j<=1;j++)blockAt(b,0,'trim',j*2.32,.483,-1,.18,.966,7.42,0x91a9b6,4)
    }
  }
  function glimmerBox(b,x,z,w,d,h,lit){
    for(let dir=0;dir<4;dir++){
      const a=dir*HPI,c=round(cos(a)),s=round(sin(a)),L=s?d:w,R=(s?w:d)*.5;
      const N=ceil(L/2.9);
      for(let j=0;j<N;j++){
        const u=L*((j+.5)/N-.5),X=x+c*u+s*R,Z=z-s*u+c*R;
        const p=blockAt(b,0,'wall',X,h*.5,Z,L/N+.012,h,.281,lit?0xbecacd:0xd8eee9,6,a,.57,1);
        band(b,p,X-c*.5*L/N,h*.5,Z+s*.5*L/N,.064,h+.127,.34,0x9d8766,4,a);
        band(b,p,X,h-.13,Z,L/N+.009,.157,.548,0xffdea8,7,a);
        band(b,p,X,.19,Z,L/N+.009,.38,.493,ink,4,a);
        if(lit){
          const [xx,zz]=worldPair(b,X+s*.19,Z+c*.19);
          boxes.push({o:p,x:xx,z:zz,a:a+b.rot,w:L/N,h,j,n:N})
        }
      }
    }
    const a=blockAt(b,0,'floor',x,h+.064,z,w+.65,.378,d+.65,0x98714f,5,0,2,2);
    for(let k=-2;k<=2;k++){
      band(b,a,x+k*3,h+.264,z,.143,.175,d+.46,0xc8a16e,4)
    }
  }
  function flight(b,x,z,a,w,n=16,dist=9.28,L=4.08){
    const c=cos(a),s=sin(a);
    for(let j=0;j<n;j++){
      const y=(j+1)*L/n,q=dist*(j+.5)/n;
      const o=blockAt(b,0,'floor',x+s*q,y*.5,z+c*q,w,y,dist/n+.002,0xb7a68e,48,a);
      band(b,o,x+s*(q-dist/(2*n)),y-.066,z+c*(q-dist/(2*n)),w,.048,.066,j%4===0?0xffeaba:0xdecba9,j%4===0?7:48,a)
    }
    for(let i of TURNS){
      const u=i*w*.5,r=[x+c*u,.528,z-s*u],t=[x+c*u+s*dist,L+.524,z-s*u+c*dist];
      const p=point(b,...r),q=point(b,...t);
      const o=bound(b,0,'trim',0xb79a68,p,q);
      beam(o,p,q,.316,.91,0x8d7456,5);
      beam(o,shift(p,0,.423,0),shift(q,0,.423,0),.366,.076,0xffe492,7)
    }
  }
  function bridgeSpan(b,x,z,X,Z,y,w=5.05,rails=true){
    const n=ceil(hypot(X-x,Z-z)/7.44),a=atan2(X-x,Z-z);
    const len=hypot(X-x,Z-z)/n;
    for(let i=0;i<n;i++){
      const u=mix(x,X,(i+.5)/n),v=mix(z,Z,(i+.5)/n);
      const o=blockAt(b,0,'floor',u,y-.269,v,w,.538,len+.031,0xcdb894,48,a);
      if(rails&&i>0)for(let k of TURNS){
        const l=u+k*w*.49*cos(a),r=v-k*w*.49*sin(a);
        band(b,o,l,y+.451,r,.215,1.115,len+.024,0x80c2bc,6,a);
        band(b,o,l,y+1.036,r,.239,.086,len+.045,0x614e3f,5,a);
        band(b,o,l,y-.178,r,.218,.163,len+.046,0xffe59e,7,a)
      }
    }
  }
