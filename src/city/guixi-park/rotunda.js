 // The park operator describes a round glass exhibition pavilion, 2 floors,
 // nine metres tall. The plan, service counter and stair below are fictional.
 const rotunda=()=>{
    const b=newHouse('天府绿道规划展示中心',1965,827,33.4,33.4,9,2),r=16.451,N=24,da=TAU/N,t=4.31,
       tile=2*r*Math.tan(da*.5),xLeft=4.68,xRight=8.22,xMid=(xLeft+xRight)/2,zBegin=7.38,zEnd=-3.52;
    b.tex=6;b.storeys=2;b.frame=0x7c9294;
    const radius=(angle,dist,y)=>[sin(angle)*dist,y,cos(angle)*dist];
    const highlight=0xe7c590,sky=0x8fa9ad,ink=0x263940;
    const foot=(x,y,z,w,h,d,c,kind='trim',s=0,f=0,texture=4)=>block(b,f,kind,x,y,z,w,h,d,c,texture,s);
    const beam=(o,p,q,w,c,id=4)=>longBeam(b,o,...p,...q,w,c,id);
    const shade=(o,X,Y,Z,w,h,d,c=opal,t=4,rot=0)=>panel(b,o,X,Y,Z,w,h,d,c,t,rot);
    for(let level=0;level<2;level++){
       const y=t*level,H=level?3.72:3.947;
       for(let i=0;i<N;i++){
          const a=i*da,c=cos(a),s=sin(a),X=r*s,Z=r*c,A=a-da*.5;
          const gate=level?i===12:!(i%6);
          const [U,K,V]=radius(A,r/Math.cos(da*.5),y+H*.5);
          const post=foot(U,K,V,.211,H,.245,ink,i%3===0?'core':'wall',A,level);
          const along=(o,u,z0,dz,w,h,d,color,tex=4)=>shade(o,X+c*u+s*dz,y+z0,Z-s*u+c*dz,w,h,d,color,tex,a);
          along(post,0,H-.042,.06,tile+.155,.338,.333,ink);
          along(post,0,H+.224,.195,tile+.204,.349,.445,sky);
          if(!level)along(post,0,4.167,.343,tile+.226,.369,.624,0x829492);
          along(post,0,H+.318,.469,tile+.173,.071,.119,level?0xd6fff2:0xffdb99,7);
          if(!gate){
             const glass=blockAt(b,level,'wall',X,y+H*.5,Z,tile-.22,H-.234,.067,0x78aec0,6,a,1,1,1,guixiGlass);
             along(glass,0,.13,.013,tile,.221,.161,ink);
             along(glass,0,H*.51,.014,.069,H-.176,.131,ink);
             along(glass,0,H-.767,.009,tile,.076,.158,ink);
             if(level){
                along(glass,0,.791,-.174,tile+.01,.076,.074,highlight);
                along(glass,0,.47,-.179,.063,.801,.069,ink)
             }
          }else{
             const gate=foot(X,y+H-.524,Z,tile,.838,.352,ink,'lintel',a,level);
             along(gate,0,H-.445,.186,tile-.16,.52,.064,level?0xc99a59:0x337063);
             for(let j of [-1,1]){
                const u=j*(tile*.5-.296);
                const jamb=foot(X+c*u,y+1.58,Z-s*u,.272,3.16,.389,ink,'core',a,level);
                along(jamb,u,1.52,.209,.144,3.01,.113,sky)
             }
             if(!level)boardAt(b,level,X+s*.337,y+H-.497,Z+c*.337,3.61,.719,i===0||i===6?443:111,a);
             else boardAt(b,level,X+s*.337,y+H-.497,Z+c*.337,3.27,.72,444,a)
          }
          if(i%3===1){
             const [xx,yy,zz]=radius(A,r-2,y+H*.5);
             const col=foot(xx,yy,zz,.303,H,.303,white,'core',a,level);
             shade(col,xx,y+.27,zz,.484,.533,.484,sky,4,a);
             if(!level)shade(col,xx,y+H-.312,zz,.611,.628,.607,white,4,a)
          }
          if(!level)continue;
          // Interlocking stepped facets, upper skylight, and a thin lit lip.
          const p=(d,h,a0)=>radius(a0,d,h);
          const aa=a-da*.5,ab=a+da*.5;
          const support=foot(16.78*s,8.101,16.78*c,tile+.377,.294,2.34,iron,'floor',a,1);
          for(let [d,h,D,H,col] of [[21.726,8.248,19.02,8.431,0x7f929c],[19.02,8.431,5.7,8.889,0x6d818b],[5.7,8.889,5.34,8.94,0x4d6871],[5.34,8.94,.348,9.02,0x8aa5ab]]){
             const A=p(d,h,aa),B=p(d,h,ab),C=p(D,H,ab),D0=p(D,H,aa);
             triPanel(b,support,A,B,C,col,4);triPanel(b,support,A,C,D0,col,4)
          }
          shade(support,21.516*s,8.11,21.516*c,5.699,.286,.181,0x708795,4,a);
          shade(support,21.525*s,8.237,21.525*c,5.729,.069,.211,white,4,a);
          shade(support,21.529*s,8.001,21.529*c,5.699,.068,.205,0xafd2df,7,a);
          shade(support,18.463*s,8.043,18.463*c,4.917,.152,4.68,coal,4,a);
          shade(support,19.858*s,7.96,19.858*c,5.279,.083,.14,0xffeac5,7,a);
          if(i%3===0)beam(support,p(5.36,8.954,aa),p(.177,9.037,aa),.08,iron)
       }
    }
    for(let k=0;k<2;k++){
       const top=k?8.033:t,material=k?0xd6cab5:0xba976c;
       // Short bands follow the circular footprint and leave a real stair void.
       const spans=k?[-16.52,-14.44,-10.36,-5.77,-1.2,2.993,7.464,11.87,14.74,16.52]:
          [-16.492,-15.98,-15.22,-14.21,-12.77,-11,-9,-6.6,zEnd,-.5,3.4,5.7,zBegin,9.1,11,12.77,14.21,15.22,15.98,16.492];
       for(let j=1;j<spans.length;j++){
          const a=spans[j-1],d=spans[j],m=(a+d)*.5;
          const w=sqrt(max(0,16.515**2-m*m)),s=a>=zEnd&&d<=zBegin&&!k?[[-w,xLeft],[xRight,w]]:[[-w,w]];
          for(let [start,end] of s){
             const count=ceil((end-start)/5);
             for(let i=0;i<count;i++){
                const L=(end-start)/count,X=start+(i+.5)*L;
                const o=foot(X,top-.174,m,L+.013,.348,d-a+.009,material,'floor',0,k,k?4:51);
                shade(o,X,top-.361,m,L+.012,.04,d-a+.012,0xe4dbc5);
                if(L>2&&d-a>2.01&&max(abs(a),abs(d))<14.99){
                   shade(o,X,top-.391,m,L*.57,.029,.142,0xffedbd,7);
                   if(!k&&d-a>8)for(let h of [-1,1])shade(o,X,top-.391,m+h*3.728,L*.57,.029,.145,0xffedbd,7)
                }
             }
          }
       }
    }
    for(let j=0;j<19;j++){
       const h=t*(j+1)/19,L=(zBegin-zEnd)/19,z=zBegin-(j+.5)*L;
       const o=foot(xMid,h-.12,z,xRight-xLeft,.24,L+.015,cedar,'floor',0,0,51);
       shade(o,xMid,h-.012,z+.5*L-.034,xRight-xLeft,.037,.074,highlight);
       for(let dx of [-1,1]){
          const x=xMid+(1.774*dx);
          if(!(j%2)){
             const p=foot(x,h+.477,z,.104,1.127,.123,coal,'trim');
             shade(p,x,h+1.01,z,.122,.083,.121,opal,7)
          }
          panel(b,o,x,h+1.03,z,.111,.101,L*1.14,bronze,4,0,.375)
       }
    }
    for(let x of [xLeft,xRight]){
       const z=(zBegin+zEnd)*.5,d=zBegin-zEnd;
       const rail=foot(x,t+.529,z,.114,1.063,d,bronze,'trim',0,1);
       rail.color=0x7c614b;
       shade(rail,x,t+1.044,z,.171,.084,d,bronze);
       for(let k=0;k<=13;k++)shade(rail,x,t+.51,zEnd+k*d/13,.163,1.069,.117,iron)
    }
    const safety=foot(xMid,t+.497,zBegin,xRight-xLeft,.997,.116,bronze,'trim',0,1);
    shade(safety,xMid,t+1.038,zBegin,xRight-xLeft+.114,.132,.169,highlight);
    const guide=foot(xRight+.425,.897,zBegin+.47,.527,1.794,.253,iron);
    shade(guide,xRight+.425,1.287,zBegin+.61,.417,.773,.051,0xffffff,444);
    for(let i=0;i<12;i++){
       const a=TAU*i/12,s=sin(a),c=cos(a),r=2.319;
       const q=foot(r*s,1.844,r*c,1.28,3.687,.317,0x795237,'wall',a);
       shade(q,(r+.117)*s,1.847,(r+.117)*c,1.23,1.83,.143,0x315469,4,a);
       shade(q,(r+.224)*s,1.857,(r+.224)*c,1.21,1.677,.083,0xffffff,[111,441,443,111][i%4],a);
       for(let h of [.734,2.876])shade(q,(r+.237)*s,h,(r+.237)*c,1.374,.063,.089,0x8be5d4,7,a);
       shade(q,(r+.184)*s,3.577,(r+.184)*c,1.379,.245,.301,highlight,4,a)
    }
    // Bar service and the two lake-facing seats attach to their own breakable
    // supports and use vertical as well as horizontal proximity.
    const bar=foot(-1.9,t+.541,-1.29,6.88,1.077,1.159,bronze,'bench',0,1,51);
    shade(bar,-1.9,t+1.089,-1.292,7.04,.142,1.271,0xf5e4c3);
    for(let j=0;j<18;j++)shade(bar,-5.15+j*.381,t+.496,-.688,.068,.952,.065,0xc29258);
    shade(bar,-1.91,t+.999,-.662,6.87,.052,.041,0xffc772,7);
    const stop=(kind,name,o,x,y,z,a,step=1.28,reach=2.38)=>{
       const [u,v]=local(b,x,z),[px,pz]=local(b,x+sin(a)*step,z+cos(a)*step);
       return outdoorStop(name,kind,o,u,y,v,a,reach,{b,px,pz,seatY:t+.025})
    };
    stop('coffee','锦江咖啡 · 绿道二楼',bar,-1.84,t+1.193,-.66,0,1.52,2.703);
    const back=foot(-1.9,t+1.48,-4.219,7.36,2.963,.344,iron,'wallInner',0,1);
    for(let j=0;j<4;j++)shade(back,-1.9,t+.372+.534*j,-3.994,7.47,.124,.394,cedar,51);
    for(let j=0;j<22;j++){
       const X=-5.237+(j%11)*.431,Y=t+.653+floor(j/11)*.537;
       shade(back,X,Y,-3.907,.283,.363,.207,[0xc67b39,0x8f543b,0xb99c6d,0x32644e][j%4]);
       shade(back,X,Y,-3.797,.179,.073,.026,opal)
    }
    boardAt(b,1,-1.88,t+2.504,-3.997,3.591,.847,444);
    for(let s of [-1,1]){
       const X=-1.9+2.379*s;
       shade(bar,X,t+1.413,-1.236,.886,.537,.669,coal);
       shade(bar,X,t+1.679,-1.199,.933,.118,.683,sky);
       shade(bar,X,t+1.788,-1.291,.519,.131,.35,bronze);
       shade(bar,X,t+1.546,-.868,.416,.168,.078,0xffc085,7);
       for(let i=0;i<3;i++){
          const x=-1.91+s*(.322+i*.337);
          shade(bar,x,t+1.283,-1.01,.157,.23,.159,white);
          shade(bar,x,t+1.412,-1.01,.188,.032,.179,bronze)
       }
    }
    for(let j=-2;j<=2;j++){
       const X=-1.89+j*1.332;
       shade(back,X,t+3.063,-1.248,.028,.667,.029,coal);
       shade(back,X,t+2.761,-1.248,.361,.204,.361,bronze);
       shade(back,X,t+2.637,-1.248,.248,.061,.248,0xffd580,7)
    }
    for(let [X,Z,A,title] of [[-11.317,5.62,-1.08,'映湖长椅 · 阳光草坪'],[-8.375,-9.559,-2.397,'北窗 · 环球中心']]){
       const o=foot(X,t+.242,Z,2.217,.483,.585,0xad7044,'bench',A,1,51);
       shade(o,X-sin(A)*.268,t+.709,Z-cos(A)*.268,2.229,.531,.096,bronze,51,A);
       shade(o,X,t+.487,Z,2.272,.088,.592,0x375b4f,4,A);
       stop('bench',title,o,X,t+.641,Z,A,-1.939,2.48)
    }
    for(let f of [0,1])for(let [X,Z,A] of [[-9,.623,0],[-5.476,9.182,.328],[1.962,-10.738,-.29],[10.263,-6.43,.5]]){
       const y=t*f,table=foot(X,y+.376,Z,1.718,.752,.844,cedar,'bench',A,f,51);
       shade(table,X,y+.772,Z,1.876,.089,.946,0xddb78a,51,A);
       shade(table,X,y+.928,Z,.085,.254,.086,0xdec9a7);
       shade(table,X,y+1.123,Z,.242,.261,.214,0x4d7f53);
       for(let side of [-1,1]){
          const x=X+1.032*side*sin(A),z=Z+1.032*side*cos(A);
          const chair=foot(x,y+.233,z,.562,.466,.557,coal,'bench',A,f);
          shade(chair,x,y+.48,z,.62,.095,.576,0x95623e,51,A);
          shade(chair,x+side*sin(A)*.241,y+.713,z+side*cos(A)*.241,.602,.509,.114,0x4f745a,4,A)
       }
    }
    bridgeRun('terrace',terrace,3.11,3,t,8,true,b);
 };
 rotunda();
