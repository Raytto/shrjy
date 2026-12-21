   function blind(l,x,z,a=0,k=0){
     const o=tile(l+1,x,z);if(!o)return;
     const d=local(b,x,z,a),f=d.f,y=l*b.step;
     const height=[2.45,2.712,2.243][k%3];
     f(o,0,y+3.534,0,1.852,.132,.104,0xdfd2b9);
     f(o,0,y+3.48-height*.5,.016,1.816,height,.021,0xffffff,543);
     const chain=detail(o,d,y,14);
     chain(0,3.483-height,.015,1.823,.047,.037,0xc3b796,5);
     chain(.951,2.956,.069,.013,1.06,.013,0xe8dfcc)
   }
   function purifier(l,x,z,a=0){
     const d=local(b,x,z,a),{f,p,round}=d,y=base(l);
     const o=p(l,'wallInner',0,y+.407,0,.439,.796,.346,pearl);
     f(o,0,y+.044,.01,.418,.068,.32,iron);
     f(o,0,y+.809,0,.424,.037,.331,0xd4d7d1);
     f(o,0,y+.829,-.009,.373,.017,.253,iron);
     const vent=detail(o,d,y,13);
     for(let k=-3;k<=3;k++)vent(0,.841,k*.032,.371,.014,.009,steel);
     round(o,0,y+.626,.184,.143,.029,.143,iron,5,0,HPI);
     for(let k of [-1,1])vent(k*.019,.623,.202,.019,.042,.011,jade,7);
     for(let k=0;k<7;k++)vent(0,.127+k*.036,.175,.319,.014,.01,0x909894);
     for(let s of [-1,1])vent(s*.221,.686,0,.018,.062,.152,steel)
   }
   function meeting(l,x,s,w,number,west=false){
     const y=base(l),h=3.732,near=s*22.576,depth=west?4.578:3.981;
     const d=west?local(b,-30.345,x,HPI):local(b,x,near,s>0?0:PI),{p,f,clear}=d,U=w*.5;
     const wall=west?p(l,'wallInner',0,y+h/2,0,w,h,.142,0xffffff,556,0,w/3.31,1):
       clear(l,'wallInner',0,y+h/2,0,w,h,.142,34);
     if(!west){
       // Windows beside the display bring daylight to the inner desk aisle.
       f(wall,0,y+h/2,0,3.545,h,.169,0xffffff,556);
       f(wall,0,y+1.701,-.101,2.57,.679,.026,0xffffff,544,PI);
       for(const k of [-1,1]){
         f(wall,k*(U-.039),y+h/2,0,.083,h,.171,iron);
         f(wall,k*1.791,y+h/2,0,.078,h,.179,iron)
       }
     }
     f(wall,0,y+.082,.087,w,.153,.046,iron);
     f(wall,0,y+1.898,.132,3.208,1.773,.121,iron);
     f(wall,0,y+1.898,.201,3.093,1.652,.041,0xffffff,number%2?555:202);
     f(wall,0,y+.928,.241,3.59,.073,.417,birch,51);
     for(const k of [-1,1]){
       const end=p(l,'wallInner',k*U,y+h*.5,depth/2,.119,h,depth,0xfff8e8,556);
       f(end,k*(U-.074),y+.082,depth/2,.042,.153,depth,iron)
     }
     const jamb=U-1.54,jambW=.382,glassW=w-1.831,mid=-U+glassW/2;
     const glass=clear(l,'wallInner',mid,y+1.583,depth,glassW,3.163,.057,55);
     for(let k=0;k<=4;k++)f(glass,-U+glassW*k/4,y+1.596,depth,.069,3.19,.091,iron,5);
     for(let k of [.074,3.12])f(glass,mid,y+k,depth,glassW,.102,.094,iron);
     const n=round(glassW/.188),decal=detail(glass,d,y,14);
     for(let k=0;k<n;k++)decal(-U+glassW*(k+.5)/n,1.326,depth,.042,.045,.063,iron);
     const header=p(l,'trim',0,y+3.508,depth,w,.778,.195,0xd0c8b9);
     f(header,0,y+3.143,depth+.005,w,.086,.212,iron);
     const post=p(l,'wallInner',jamb,y+1.561,depth,jambW,3.136,.245,iron);
     f(post,jamb,y+1.573,depth+.131,.298,.211,.057,0x222c3e);
     f(post,jamb,y+1.573,depth+.164,.261,.177,.021,number%2?0xdc6b4b:teal);
     const sign=detail(post,d,y,13);
     for(let k=0;k<3;k++)sign(jamb-.038,1.61-k*.034,depth+.182,.129-k*.021,.012,.021,white,7);
     f(post,jamb-.313,y+1.143,depth+.111,.036,.591,.047,iron);
     // The open doorway is 1.29 m wide and has a curved timber reveal.
     const arch=detail(header,d,y,24);
     for(let i=0;i<10;i++){
       const a=(i+.5)*PI/10;
       arch(U-.708+cos(a)*.702,2.426+sin(a)*.69,depth+.034,.236,.076,.178,iron,5,0,0,a+HPI)
     }
     const v=depth*.526,desk=p(l,'wallInner',-.22,y+.712,v,w*.608,.121,1.416,birch,51);
     const laptop=detail(desk,d,y,19);
     laptop(-.22,.784,v,w*.49,.023,.149,iron);
     for(let k of [-1,1]){
       f(desk,-.22+k*w*.236,y+.348,v,.173,.64,1,iron);
       for(let i=-1;i<=1;i++){
         const u=i*1.163-.22,z=v+k*1.149;
         const chair=p(l,'bench',u,y+.442,z,.593,.114,.589,iron),extra=detail(chair,d,y,21);
         extra(u,.225,z,.092,.398,.092,steel,5);
         extra(u,.081,z,.524,.056,.486,iron);
         f(chair,u,y+.772,z+.255*k,.582,.631,.076,0x343641,4,0,k*.123);
         extra(u,1.08,z+.289*k,.534,.057,.083,iron);
         for(let t of [-1,1])extra(u+t*.276,.671,z,.044,.052,.347,iron);
         if(i===k){
            laptop(u,.796,v+k*.426,.471,.036,.274,steel);
            laptop(u,.938,v+k*.283,.47,.291,.028,iron,4,0,-k*.138);
            laptop(u,.941,v+k*.308,.433,.259,.017,0xffffff,555,k>0?0:PI,-.138)
         }else d.round(desk,u,y+.866,v+k*.416,.097,.184,.103,i?pearl:steel)
       }
     }
     if(west)lamp(l,-30.345+v,x,3.655,HPI);else lamp(l,x-.22*s,near+s*v,3.655)
   }
   // A small grove of different leaf silhouettes. All foliage is part of
   // the planter so breaking one pot never leaves an orphaned plant.
   function planter(l,x,z,width,phase=0,angle=0){
     const y=base(l),d=local(b,x,z,angle),{p,f}=d,o=p(l,'wallInner',0,y+.324,0,width,.644,1.28,oak,51);
     f(o,0,y+.647,0,width-.077,.063,1.222,0x625d4d,48);
     f(o,0,y+.096,0,width+.02,.174,1.309,iron);
     for(let s of [-1,1]){
       f(o,0,y+.659,s*.628,width+.036,.11,.092,birch,51);
       f(o,s*(width*.5-.028),y+.659,0,.098,.11,1.34,birch,51);
       f(o,0,y+.181,s*.642,width-.069,.023,.057,0xf5c479,7)
     }
     const add=detail(o,d,y,25);
     const leaf=(u,h,v,w,H,t,c,a=0,rx=0,rz=0)=>add(u,h,v,w,H,t,c,4,a,rx,rz,true);
     const n=ceil(width/.759);
     for(let k=0;k<n;k++){
       const u=width*((k+.5)/n-.5),v=.207*sin(k*13+phase),kind=(k*3+phase+4)%5;
       const colors=kind===1?[0x812439,0xc7354b,0xf17784]:kind===2?[0x315934,0x509944,0x9fbc59]:
         kind===3?[0x164937,0x277153,0x468b67]:[0x265f3c,0x5d9247,0x8ab363];
       const top=kind===0?1.712:kind===3?1.394:kind===4?1.185:.904;
       const [xx,zz]=d.uv(u,v);
       form(o,xx,y+.715,zz,.869,.378,.729,0x557637,4,d.A,0,0,1,1,1,greens);
       form(o,xx,y+top-.076,zz,.65,.365,.696,colors[0],4,d.A,0,0,1,1,1,greens);
       f(o,u,y+(.667+top)*.5,v,.049,top-.647,.043,kind===0?0x9d7d55:0x427037);
       for(let i=0;i<8;i++){
         const a=TAU*(i/8+k*.31),r=i%2?.257:.149,h=top+.124*sin(a*3)+i*.014;
         const cx=u+sin(a)*r,cz=v+cos(a)*r,c=colors[(i+1)%3];
         const long=kind!==1&&kind!==2,tilt=long?.518+(i%3)*.119:.29+(i%3)*.214;
         leaf(cx,h,cz,long?.239:.173,.071,long?.783:.571,c,a,-tilt,i%2?.24:-.168);
         if(long&&!(i%2)){
           // Three thin lobes overlap around a central vein.
           for(let s of [-1,1])leaf(cx+s*cos(a)*.103,h+.015,cz-s*sin(a)*.103,.127,.063,.382,c,a+s*.337,-tilt*.767,.14*s);
           add(cx,h+.024,cz,.018,.019,.581,0x85a955,4,a,-tilt)
         }
       }
       for(let i=0;i<4;i++)leaf(u-.27+i*.165,.683,.47*(i%2?1:-1),.162,.091,.134,i%3?0xaaa59b:0x737170,i*.732);
       for(let j=0;j<9;j++){
         const a=j*2.399+k*.43,u1=u+sin(a)*.173,z1=.324*cos(j*1.9);
         leaf(u1,.858+.145*sin(j*.54),z1,.156,.052,.562,j%2?0x497b2f:0x74a948,a,-.49-.412*cos(a))
       }
     }
   }
