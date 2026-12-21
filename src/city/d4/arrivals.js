   // Desktop-scale trimotor and companion monoplane, suspended by fine rods.
   // Local +Z points at the viewer approaching the workstation aisle.
   function airplane(l,x,z,a,small=false){
     const h=l*b.step+(small?2.683:2.745),q=local(b,x,z,a),s=small?.724:1;
     const paint=small?0x2475a0:0xffb522,dark=small?0x153952:0x24282e;
     const o=anchor(b,'trim',q.X,h,q.Z,(2.298*abs(sin(q.A))+3.458*abs(cos(q.A)))*s,.445*s,(3.458*abs(sin(q.A))+2.298*abs(cos(q.A)))*s,dark,l);
     const box=(u,v,w,W,H,D,c,id=4,r=0,rx=0,rz=0)=>q.f(o,u*s,h+v*s,w*s,W*s,H*s,D*s,c,id,r,rx,rz);
     const trim=detail(o,q,l*b.step,24);
     const smallPart=(u,v,w,W,H,D,c,id=4,r=0,rx=0,rz=0)=>trim(u*s,h-l*b.step+v*s,w*s,W*s,H*s,D*s,c,id,r,rx,rz);
     const drum=(u,v,w,W,H,D,c,rx=HPI,rz=0)=>q.round(o,u*s,h+v*s,w*s,W*s,H*s,D*s,c,5,0,rx,rz);
     const pod=(u,v,w,W,H,D,c,rx=0)=>{
       const [xx,zz]=q.uv(u*s,w*s);
       form(o,xx,h+v*s,zz,W*s,H*s,D*s,c,4,q.A,rx,0,1,1,1,greens)
     };
     pod(0,0,-.063,.393,.461,2.079,dark,-.041);
     box(0,.026,-.861,.179,.208,.786,paint,4,0,.109);
     pod(0,.195,.328,.351,.231,.431,0x738d98);
     smallPart(0,.174,.297,.029,.267,.386,dark);
     box(0,.068,-1.094,1.124,.059,.345,paint);
     box(0,.22,-1.101,.069,.372,.244,dark,4,0,-.341);
     smallPart(0,.413,-1.151,.079,.041,.234,paint);
     for(let k of [-1,1]){
       box(k*.806,.084,.116,1.672,.103,.496,paint,4,k*.052,0,k*.021);
       pod(k*1.625,.102,.079,.332,.117,.471,paint);
       box(k*.862,.096,.363,1.614,.113,.088,dark,4,k*.052,0,k*.021);
       smallPart(k*1.424,.081,.087,.118,.129,.479,small?pearl:paint,4,k*.052);
       smallPart(k*.864,.013,-.119,1.221,.031,.032,brass,4,k*.052);
       smallPart(k*.356,-.166,.247,.041,.487,.044,paint,4,0,0,k*.52);
       smallPart(k*.356,-.166,-.046,.038,.549,.046,paint,4,0,.681,k*.52);
       drum(k*.476,-.377,.239,.232,.095,.232,dark,0,HPI);
       drum(k*.476,-.377,.239,.112,.119,.112,steel,0,HPI);
       pod(k*.467,-.291,.22,.147,.154,.402,paint);
       smallPart(k*.182,.015,-.144,.021,.058,.844,small?pearl:gold);
       for(let j=-2;j<=2;j++)smallPart(k*.19,.081,j*.119-.021,.022,.087,.072,0x9fbed0);
       const wire=l*b.step+3.866-(h+.139*s);
       q.f(o,k*1.133*s,h+.139*s+wire/2,.116*s,.012,wire,.012,steel)
     }
     for(let k of small?[0]:[-1,0,1]){
       const u=k*.801,v=k?-.038:.014,w=k?.556:.888;
       drum(u,v,w-.153,.329,.364,.329,dark);
       drum(u,v,w-.011,.349,.116,.349,paint);
       drum(u,v,w+.073,.279,.097,.279,iron);
       for(let j=0;j<8;j++){
         const r=j*PI/4;
         smallPart(u+.127*sin(r),v+.127*cos(r),w+.116,.056,.144,.095,steel,5,0,0,-r)
       }
       const r=.198+.565*k;
       box(u,v,w+.177,.074,.759,.047,0xd2d3ce,5,0,0,r);
       for(let i of [-1,1])smallPart(u-.361*i*sin(r),v+.361*i*cos(r),w+.179,.073,.071,.049,gold,4,0,0,r);
       pod(u,v,w+.217,.155,.143,.158,steel)
     }
   }
   function arrivals(l,s){
     const y=base(l),a=s===1?0:PI;
     // Stair enclosure doubles as the propeller wall opposite the lifts.
     const d=local(b,X,s*15.986,a),{f,round}=d;
     const o=d.p(l,'wallInner',0,y+1.922,0,5.151,3.825,.195,iron);
     f(o,0,y+1.932,.107,5.054,3.761,.043,0xffffff,585);
     f(o,0,y+.086,.134,5.132,.159,.072,iron);
     round(o,0,y+1.95,.161,1.129,.063,1.129,0x483632,5,0,HPI);
     for(let i=0;i<3;i++){
       const t=TAU*i/3,blade=(h,r,w,c,z=.217)=>f(o,-sin(t)*h,y+1.95+cos(t)*h,z,w,r,.072,c,4,0,0,t);
       blade(-.734,1.232,.17,0x936034);
       blade(-.91,.793,.116,0xd09654,.256);
       blade(-1.332,.177,.163,0xa3282a,.243);
       blade(-1.231,.031,.169,pearl,.259)
     }
     round(o,0,y+1.95,.285,.456,.152,.456,iron,5,0,HPI);
     round(o,0,y+1.95,.376,.249,.049,.25,brass,5,0,HPI);
     for(let i=0;i<6;i++)round(o,.174*sin(i*PI/3),y+1.95+.174*cos(i*PI/3),.378,.033,.029,.033,steel,5,0,HPI);
     for(let k of [-1,1]){
       f(o,k*2.493,y+1.931,.149,.037,3.751,.052,iron);
       for(let u of [.683,1.674]){
         round(o,k*u,y+3.665,.321,.169,.272,.169,iron);
         round(o,k*u,y+3.522,.321,.158,.022,.158,white,7)
       }
     }
     // A walkable centre opening, flanked by curved sidelights.
     const door=local(b,X,s*17.94,a),width=3.028,rise=3.049,foot=.178;
     const head=door.p(l,'trim',0,y+3.64,0,9.984,.494,.243,pearl);
     const arch=door.f;
     for(const k of [-1,1]){
       const side=door.p(l,'wallInner',k*4.027,y+1.704,0,1.955,3.403,.231,0xd9d6c9);
       arch(side,k*4.027,y+.069,0,1.954,.128,.262,iron);
       const pane=door.clear(l,'wallInner',k*1.98,y+1.557,0,1.956,3.099,.048,30);
       for(let j=0;j<3;j++){
         const u=1.005+.958*j,h=foot+rise*sqrt(1-u*u/(width*width));
         arch(pane,k*u,y+h*.5,0,.067,h,.091,iron,5)
       }
       arch(pane,k*1.965,y+.069,0,1.973,.097,.104,iron);
       arch(pane,k*1.9,y+1.236,0,1.792,.176,.053,0xaea999);
       arch(pane,k*1.556,y+1.243,.039,.667,.175,.014,0xffffff,544);
       arch(pane,k*1.03,y+1.245,.091,.044,.646,.045,steel,5)
     }
     const n=24;
     for(let i=0;i<n;i++){
       const t=(i+.5)*PI/n,u=cos(t)*width,v=foot+sin(t)*rise;
       const v0=foot+sin(PI*(i+(i<n/2?1:0))/n)*rise;
       arch(head,u,y+v,0,.421,.214,.313,iron,5,0,0,t+HPI);
       const dh=3.41-v0+.098;
       arch(head,u,y+3.41-dh*.5,0,2*width*sin(t)*sin(PI/(2*n))+.024,dh,.219,0xd9d6c9)
     }
     arch(head,0,y+3.181,.182,.847,.331,.115,0x194130);
     arch(head,0,y+3.181,.244,.763,.267,.024,0x11a968,7);
     arch(head,0,y+3.175,.261,.346,.044,.019,pearl,7);
     for(let k of [-1,1])arch(head,-.145,y+3.175+k*.043,.262,.149,.043,.021,pearl,7,0,0,k*.68);
     const baseTile=tile(l,X,s*19.55);
     if(!baseTile)return;
     const paint=(x,z,w,d,c,r=0)=>arch(baseTile,x,y+.033,z,w,.013,d,c,4,r);
     for(let i=-6;i<=6;i++)paint(i*.521,-.772,.235,1.035,pearl);
     for(let i=-15;i<=15;i++)paint(i*.269,.683,.097,.055,white);
     for(let k of [-1,1]){
       for(let j=0;j<4;j++)paint(k*.687,1.123+j*.724,1.477,.12,0xffcb6a,-k*.316);
       paint(k*2.548,2.192,.052,3.099,pearl);
       for(let j=0;j<3;j++)paint(k*3.546,2.156+j*.681,1.812,.09,0xffcb6a,-k*.286)
     }
     const cap=tile(l+1,X,s*19.38);
     if(cap){
       arch(cap,0,y+3.57,2.078,10.065,.184,3.953,0xeae5d9);
       for(let j=-3;j<=3;j++)door.round(cap,j*1.46,y+3.451,2.069,.183,.042,.183,white,7)
     }
   }
