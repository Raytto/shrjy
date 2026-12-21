 // The ramp, landing, fluted railings and round posts use the same metre grid
 // as the street. Keep the straight walk from the spawn clear without jump.
 function westApproach(d){D4Access.approach(d.b,local)}
 // A through-route connects the street to the courtyard. The enclosed
 // entrance is on the right, facing north into the covered arcade.
 function westGallery(b,d,header){
   const iron=0x25272b,cap=0x3c4042,skin=0xdad8ce;
   const warm=0xffdfa1,bronze=0x956a36,deep=0x13181d;
   const {p,f,round}=d;
   function rib(frame,owner,x,y,v,w,h,thick,depth,n=16,paint=iron){
     const {f}=frame;
     for(let i=0;i<n;i++){
        const a=i*PI/n,c=(i+1)*PI/n;
        const X=x+w*cos(a),Y=y+h*sin(a),dx=x+w*cos(c)-X,dy=y+h*sin(c)-Y;
        f(owner,X+dx*.5,Y+dy*.5,v,hypot(dx,dy)+thick*.155,thick,depth,paint,5,0,0,atan2(dy,dx))
     }
   }
   function upright(u,v){
     const o=p(0,'trim',u,1.939,v,.386,3.858,.474,skin,48);
     f(o,u,.415,v,.484,.838,.527,deep,5);
     for(let a of [-1,1])f(o,u+a*.217,2.015,v,.069,3.745,.542,iron,5);
     f(o,u,.084,v,.599,.174,.641,cap,5);
     f(o,u,3.741,v,.671,.276,.641,deep,5);
     return o
   }
   function coffer(v0,v1,half){
     const L=v0-v1,k=(v0+v1)*.5;
     const o=p(0,'trim',0,3.827,k,half*2,.112,L+.023,0x323337,4);
     for(let u of [-half,-half*.5,0,half*.5,half])f(o,u,3.717,k,.15,.213,L+.031,deep,5);
     for(let z of [-.24,.24]){
       const v=k+z*L;
       f(o,0,3.68,v,half*2,.119,.178,iron,5);
       for(let s of [-1,1]){
          f(o,s*half*.5,3.604,v,half*.615,.036,.131,warm,7);
          f(o,s*half*.5,3.593,v-.047,half*.614,.024,.025,0xfff3c8,7)
       }
     }
     for(let s of [-1,1])f(o,s*half*.936,3.689,k,.094,.069,L+.033,bronze,5);
     const [x,z]=d.uv(0,k);
     lamps.push({o,x,z,y:3.462,noHalo:true})
   }
   // The facade number sits on the continuous stone apron above the soffit.
   const label=p(0,'trim',0,4.695,2.475,2.64,1.131,.064,0x55575d,48);
   letters(d,label,0,4.172,2.564,.155,'D4',0xf7f6f2,7,true);
   f(header,0,3.891,1.235,8.85,.152,2.487,0x505457,5);
   f(header,0,3.793,2.421,8.901,.091,.102,0x999b9c,5);
   f(header,0,3.712,2.439,8.897,.068,.104,iron,5);
   const caps=[[.764,5.162,.983],[-4.3,3.209,.485],[-13.74,3.232,.478],[-16.35,3.57,.441]];
   for(let i=0;i<caps.length;i++){
     const [v,r,foot]=caps[i],top=3.431;
     const o=p(0,'trim',0,3.654,v,r*2+.41,.233,.226,iron,5);
     if(i)for(let s of [-1,1])upright(s*r,v); // The first arch sits on the real load-bearing piers.
     rib(d,o,0,foot,v,r,top-foot,.22,.244,20);
     for(let s of [-1,1]){
        rib(d,o,r*s*.751,2.72,v,r*.249,.725,.073,.156,9);
        f(o,s*r*.503,3.102,v,.074,.847,.164,cap,5);
        f(o,s*r*.741,3.428,v,r*.509,.076,.198,iron,5);
        if(i===0)f(o,s*r*.722,3.64,v+.117,r*.397,.027,.057,warm,7)
     }
     if(i+1<caps.length)coffer(v,caps[i+1][0],max(r,caps[i+1][1]));
   }
   // The dark steel framework is visible all along the return ramps. Use
   // separate headers so a broken bay never leaves one 41 m floating beam.
   const edges=[5.162,15.736,20.8];
   for(const side of [-1,1]){
      for(let i=1;i<edges.length;i++){
         const a=edges[i-1],b0=edges[i],x=side*(a+b0)*.5,r=(b0-a)*.5;
         const o=p(0,'trim',x,3.749,.764,r*2-.01,.276,.23,iron,5);
         f(o,x,3.885,1.235,r*2,.149,2.487,0x505457,5);
         f(o,x,3.784,2.414,r*2,.107,.115,0x999b9c,5);
         f(o,x,3.714,2.442,r*2,.052,.116,iron,5);
         if(i===2)upright(side*b0,.764);
         rib(d,o,x,.448,.764,r,2.993,.223,.271,i===1?19:12);
         for(let k of [-1,1]){
            f(o,x+k*(r-.486),2.139,.765,.067,3.028,.24,cap,5);
            f(o,x+k*(r-.721),3.566,.762,1.472,.105,.253,cap,5);
            f(o,x+k*(r-.53),1.464,.767,.177,2.78,.167,iron,5,0,0,k*-.282)
         }
         for(let back of [-.042,-2.567,-5.029]){
            f(o,x,3.776,back,r*2,.211,.152,deep,5);
            for(let k of [-1,1])f(o,x+k*r*.5,3.64,back,r*.591,.042,.121,0xfff2d7,7)
         }
         for(let k of [-.75,0,.75])f(o,x+k*r,3.869,-2.616,.133,.169,6.895,iron,5);
         const pod=local(b,-30.723,side*a);
         const frame=p(0,'trim',side*a,3.658,-2.54,.176,.197,6.829,deep,5);
         rib(pod,frame,3.491,.388,0,3.491,3.092,.181,.214,15)
      }
      f(header,side*4.779,3.891,1.235,.771,.152,2.487,0x505457,5);
      f(header,side*4.779,3.786,2.421,.771,.091,.102,0x999b9c,5)
   }
   // The fanlights finish the two outer returns instead of blocking the
   // sightlines between the stairs, the arcade machines and the coffee bar.
   for(let side of [-1,1]){
      const a=local(b,-28.36,side*20.715,side>0?PI:0);
      const w=3.244,o=a.p(0,'trim',0,1.899,0,w,3.751,.127,0x45372a,5);
      a.f(o,0,3.259,.076,w-.053,.922,.088,warm,7);
      a.f(o,0,.227,.052,w,.438,.092,iron,5);
      for(let i=-1;i<=1;i++){
         const u=w*i/3;
         a.f(o,u,1.625,.096,w/3-.035,2.36,.082,0xffffff,547);
         a.f(o,u-w/6,1.953,.161,.043,3.137,.077,iron,5);
         rib(a,o,u,2.23,.178,w/6,1.046,.046,.062,11);
         for(let j of [-1,1])a.f(o,u+j*w/18,1.622,.16,.019,2.347,.044,deep,5)
      }
      for(let y of [.45,1.188,1.987,2.79,3.397])a.f(o,0,y,.151,w,.047,.081,iron,5);
      a.f(o,0,3.684,.196,w,.089,.639,deep,5);
      a.f(o,0,3.61,.41,w-.178,.034,.151,warm,7);
   }
   // The central medallion is deliberately free-standing, with two walkways.
   const v=-18.62,Y=1.609;
   const o=p(0,'trim',0,Y*.5,v,.083,Y,.109,deep,5);
   f(o,0,.07,v,.316,.117,.378,cap,5);
   for(let k of [-1,1]){
      for(let radius of [1.422,1.307,.722]){
         rib(d,o,0,Y,v,radius,radius*k,radius===1.422?.061:.034,.107,22,deep)
      }
      if(k>0)f(o,0,3.218,v,.042,.404,.067,iron,5)
   }
   round(o,0,Y,v,1.338,.131,1.338,bronze,5,0,HPI);
   round(o,0,Y,v,1.247,.158,1.247,0x201f20,4,0,HPI);
   for(let k of [-1,1])f(o,0,Y,v+.086*k,.88,.88,.008,0xffffff,546,k>0?0:PI);
   for(let i=0;i<12;i++){
      const a=i*TAU/12,x=1.014*cos(a),y=Y+1.014*sin(a);
      f(o,x,y,v,.786,.039,.091,deep,5,0,0,a);
      round(o,x,y,v,.518,.126,.518,bronze,5,0,HPI);
      round(o,x,y,v,.467,.145,.467,0x36312b,5,0,HPI);
      for(let j of [-1,1])f(o,x,y,v+j*.079,.139,.139,.021,0x785a31,5,0,0,a+.785)
   }
   // The glazed doors share the existing revolving-door collision driver.
   const gate=local(b,-20.90,2.625,PI),q=gate.f;
   const axle=revolving(gate,0,.038,0,true);
   const beam=gate.p(0,'trim',0,3.562,0,9.151,.575,.264,0x704c2a,5);
   q(beam,0,3.518,.116,8.988,.483,.067,0xffe1a4,7);
   q(axle,0,2.994,1.73,1.423,.379,.102,0x1c1c20,5);
   q(axle,0,2.994,1.791,1.395,.357,.028,0xffffff,545);
   for(let h of [2.796,3.192])q(axle,0,h,1.74,1.393,.018,.114,0xb69b6c,5);
   for(let u of [-4.112,-2.67,-1.519,0,1.519,2.67,4.112])q(beam,u,3.529,.156,.068,.592,.089,deep,5);
   for(let y of [3.216,3.751])q(beam,0,y,.088,9.166,.102,.253,deep,5);
   const amberPane=(o,u,y,v,w,h,turn=0)=>{
      const [x,z]=gate.uv(u,v);panes.push(Members.glass({o,x,y,z,w,h,a:gate.A+turn,range:80,gold:true}))
   };
   for(let s of [-1,1]){
      const jamb=gate.p(0,'trim',s*1.622,1.637,0,.129,3.221,.187,deep,5);
      const side=gate.p(0,'trim',s*3.142,1.637,0,.131,3.221,.187,deep,5);
      const lite=gate.clear(0,'wall',s*3.891,1.656,0,1.257,3.16,.088,71);
      panes[panes.length-1].gold=true;
      q(lite,s*3.89,.423,.039,1.288,.769,.073,0x805835,5);
      q(lite,s*3.89,.837,.105,1.29,.061,.092,0xf5b857,7);
      q(lite,s*3.89,2.054,.08,.046,2.302,.08,iron,5);
      rib(gate,side,s*3.889,2.462,.128,.67,.635,.061,.11,9);
      rib(gate,side,s*2.388,2.402,.123,.74,.677,.067,.129,9);
      q(side,s*2.388,2.414,.08,1.451,.067,.143,iron,5);
      q(side,s*2.389,2.747,.146,.539,.193,.133,0x2db66b,7);
      q(side,s*2.389,2.738,.218,.279,.048,.028,lit,7);
      // Each side door is swung into the lobby, leaving a 1.29 m clear lane.
      const turn=s*(HPI+.036),u=s*3.063,v=-.667;
      amberPane(side,u,1.241,v,1.245,2.299,turn);
      for(let y of [.112,.886,2.356])q(side,u,y,v,1.245,.067,.096,iron,5,turn);
      q(side,s*3.039,1.225,-1.289,.088,2.411,.095,iron,5);
      q(side,s*2.968,1.243,-1.033,.044,.467,.053,bronze,5);
      for(let u of [1.62,3.143])q(jamb,s*u,1.612,.096,.034,3.11,.029,bronze,5);
      // Evergreen swags follow the curve of the stationary canopy.
      for(let i=0;i<11;i++){
         const t=i/10,u=s*(.771+t*.62),y=3.16-.328*sin(PI*t);
         const v=.35+sqrt(1.534**2-u*u);
         q(axle,u,y,v,.185,.241,.27,i%2?0x2d6239:0x397846,4,0,0,s*(t-.5));
         if(!(i%2))q(axle,u+.034,y-.074,v+.122,.11,.123,.108,i%4?0xd02c20:0xe9b349,4,0,0,.521)
      }
      for(let k of [-1,1]){
         q(axle,s*.985+k*.107,2.941,1.651,.226,.161,.133,0xc01d26,4,0,0,.478*k);
         q(axle,s*.985+k*.062,2.789,1.632,.079,.231,.078,0xb41c24,4,0,0,.397*k)
      }
      q(axle,s*.985,2.941,1.702,.122,.132,.109,0xee402d,4);
      for(let z of [1.83,2.66,3.55]){
         q(beam,s*1.993,3.806,-z,3.969,.169,.797,0x8d6938,4);
         q(beam,s*1.993,3.693,-z,3.84,.059,.505,0xffcf7e,7)
      }
   }
   rib(gate,beam,0,.461,.193,4.558,3.257,.167,.233,28,deep);
   for(let s of [-1,1])q(beam,s*4.556,.278,.193,.19,.554,.244,deep,5);
   q(axle,0,.052,1.14,6.383,.028,3.343,0x303139,4);
   q(axle,0,.064,2.817,6.413,.016,.024,0x83817b,5);
   gate.round(axle,0,.062,.168,3.123,.02,3.123,0x8e8e8b,5);
   for(let t of [-1,1]){
      rib(gate,beam,t*3.886,1.936,.149,.642,1.139,.035,.052,13);
      for(let r of [-1,1])q(beam,t*3.89+r*.316,1.477,.151,.026,1.269,.057,deep,5)
   }
   for(let u of [-1.204,1.204])q(beam,u,3.115,.477,2.35,.049,.129,0xffca64,7)
 }
 function eastArrival(d,door,lintel){
    const {p,f}=d,w=7.66,lip=.197;
    const support=4.154,c=0x9c2834;
    const eave=p(0,'trim',door,3.805,1.154,2*support+1.061,.369,2.414,0x34414d,5);
    f(eave,door,3.975,2.313,2*support+1.186,.124,.198,0x737980,5);
    f(eave,door,3.762,2.364,2*support+1.174,.279,.159,0x39424b,5);
    f(eave,door,3.598,2.203,2*support+.81,.065,.116,0xffdda4,7);
    const [lampX,lampZ]=d.uv(door,1.821);
    lamps.push({o:eave,x:lampX,z:lampZ,y:3.512,noHalo:true});
    f(lintel,door,3.296,.173,w-.194,.169,.132,dark,5);
    for(let k of [-1,1]){
       const x=door+support*k;
       const pillar=p(0,'trim',x,1.824,1.521,.609,3.641,.613,c,4);
       f(pillar,x,.345,1.527,.739,.696,.73,0x5b6064,48);
       f(pillar,x,.732,1.524,.682,.087,.694,alum,5);
       f(pillar,x-.105*k,2.218,1.861,.314,2.789,.081,0xb23838,4);
       f(pillar,x-.19*k,2.151,1.917,.034,2.476,.045,0xe98762,5);
       f(pillar,x,3.522,1.527,.697,.141,.687,0x3a424c,5);
       f(eave,door+k*support*.51,3.571,1.023,.173,.087,1.623,0xffedc7,7)
    }
    const inner=1.713,crest=2.348,far=3.64,n=3,h=(far-crest)/n;
    for(let i=0;i<n;i++){
       const v=crest+(i+.5)*h,top=lip*(1-i/n);
       const slab=p(0,'trim',door,top*.5,v,w,top,h+.012,0xabaeac,48);
       f(slab,door,top+.011,v+h*.5-.054,w+.024,.022,.089,0xe5ddd0,4)
    }
    p(0,'trim',door,lip*.5,(inner+crest)*.5,w,lip,crest-inner+.018,0xb2b1aa,48);
    for(let side of [-1,1]){
       const u=door+side*(w*.5+.026);
       const length=far-crest,mid=(far+crest)*.5;
       const slope=Math.atan(lip/length),L=hypot(length,lip);
       const [x,z]=d.uv(u,mid);
       const edge=anchor(d.b,'trim',x,.484+lip*.5,z,length+.052,.968+lip,.166,metal,0);
       f(edge,u,.012+lip*.5,mid,.166,.198,L+.047,0x8c9297,48,0,slope);
       f(edge,u,.101+lip*.5,mid,.166,.113,L+.053,0xabb2b4,5,0,slope);
       for(let level of [.596,.961])f(edge,u,level+lip*.5,mid,.075,.074,L+.178,alum,5,0,slope);
       const poles=1;
       for(let i=0;i<=poles;i++){
          const t=i/poles,Y=lip*(1-t),v=crest+t*length;
          f(edge,u,Y+.495,v,.089,.947,.088,0x9ca9ad,5);
          f(edge,u,Y+.977,v,.096,.032,.096,ivory,5)
       }
    }
    function hedge(u,v,W,D){
       const a=p(0,'trim',u,.226,v,W,.448,D,0x757378,48);
       f(a,u,.444,v,W+.037,.086,D+.059,0xb2ada6,48);
       f(a,u,.593,v,W-.08,.273,D-.079,0x486232,52);
       const along=W>D,n=max(2,ceil(max(W,D)/.91));
       for(let i=0;i<n;i++){
          const t=(i+.5)/n-.5,X=u+(along?t*W:0),Z=v+(along?0:t*D);
          const r=sin(i*3.394+v),A=along?W/n+.017:W-.103,B=along?D-.097:D/n+.019;
          f(a,X,.811+.046*r,Z,A,.361,B,[0x9b2937,0xbe2d3a,0x8b2b3d,0xd23832][i%4],52);
          f(a,X+A*.093*r,.996+.045*r,Z+B*.065*r,A*.817,.134,B*.821,
            [0xd54832,0xc63932,0xb43747,0xe2573a][i%4],52,r*.127,-r*.041,r*.037)
       }
    }
    for(let j of [-1,1])hedge(door+5.919*j,2.91,2.879,1.489)
 }
 function reception(b){
   // Fictional public lobby. Celadon orchid blossoms, bronze ribs, dark arch.
   const d=local(b,25.36,-31.16),{f,p,round}=d,copper=0xa36241,black=0x1d2226;
   const back=p(0,'wallInner',0,1.972,-1.829,9.226,3.927,.303,0x84533c);
   f(back,0,1.969,-1.647,7.876,3.814,.126,0xaf7051);
   for(let i=-21;i<=21;i++){
      const u=i*.214;
      f(back,u,1.929,-1.534,.073,3.73,.159,i%2?copper:0x935435);
      if(abs(i)<13){
         const top=.876+Math.sqrt(max(.001,2.701**2-u**2));
         f(back,u,top*.5,-1.388,.219,top,.158,black)
      }
   }
   for(let i=0;i<24;i++){
      const angle=(i+.5)*PI/24,u=cos(angle),v=sin(angle);
      f(back,u*2.716,.87+v*2.716,-1.341,.376,.146,.121,0x1a191a,4,0,0,angle+HPI);
      f(back,u*2.815,.87+v*2.815,-1.472,.377,.046,.093,0xe3a668,7,0,0,angle+HPI)
   }
   for(let s of [-1,1]){
      f(back,s*2.706,.438,-1.325,.128,.871,.138,black);
      f(back,s*2.81,.438,-1.444,.047,.871,.077,amber,7);
      const col=p(0,'core',s*4.306,1.961,-.284,.513,3.883,.507,ivory);
      round(col,s*4.306,1.961,-.284,.797,3.883,.794,0xf1ece1);
      round(col,s*4.306,.183,-.284,.814,.31,.813,0xc6c1b9);
      round(col,s*4.306,3.786,-.284,.86,.151,.863,lit,7)
   }
   for(let j=0;j<=18;j++){
      const r=(j-9)*.116;
      const x=sin(r),z=cos(r),len=6.179;
      f(back,x*len,3.756,z*len-2.116,.766,.12,1.451,0xa16547,4,r);
      f(back,x*len,3.669,z*len-2.115,.659,.09,1.437,0xf7e1bd,4,r);
      f(back,x*5.439,3.676,z*5.439-2.116,.64,.112,.104,0xffdf98,7,r);
      f(back,x*6.933,3.679,z*6.933-2.116,.816,.162,.107,0xffe8c0,7,r)
   }
   // The brand panel and its halo are part of the arched timber wall.
   f(back,0,2.139,-1.252,3.502,1.018,.093,0x765137);
   f(back,0,2.139,-1.184,3.428,.957,.068,0xffd497,7);
   f(back,0,2.139,-1.137,3.377,.907,.046,0xffffff,544);
   const counter=p(0,'wallInner',0,.52,1.054,4.841,.953,.91,0x865335);
   f(counter,0,.652,1.511,4.774,.705,.14,0xaa6f49);
   for(let j=0;j<6;j++)f(counter,0,.263+.13*j,1.589,4.757,.021,.033,j?copper:lit,j?4:7);
   f(counter,0,1.059,1.056,4.952,.169,1.147,0xc59872);
   f(counter,0,1.162,1.063,4.988,.059,1.184,0xe3c1a1);
   f(counter,0,1.087,1.647,4.97,.059,.047,0xffd9a0,7);
   for(let k of [-1,1]){
      f(counter,k*2.36,.603,1.08,.18,1.074,1.044,0xbc8456);
      f(counter,k*1.073,1.219,.881,.313,.047,.238,matte);
      f(counter,k*1.073,1.309,.881,.076,.225,.117,metal);
      f(counter,k*1.073,1.438,.883,.576,.358,.069,0x293238)
   }
   const ox=1.884,oz=1.162;
   round(counter,ox,1.292,oz,.342,.201,.344,0xc7cfbe);
   round(counter,ox,1.407,oz,.368,.073,.367,ivory);
   for(let i=0;i<4;i++){
      const s=i%2?1:-1,x=ox+s*(i>1?.161:.086),z=oz+(i>1?.092:-.072),h=.416+.093*i;
      f(counter,x,1.413+h*.5,z,.018,h,.024,0x496733,4,0,0,-.148*s);
      f(counter,x+s*.058,1.493,z,.238,.054,.1,0x526b33,4,0,0,.324*s);
      for(let j=0;j<4;j++){
        const x0=x+s*(h*.103+.048*j),y=1.426+h-.025*(j-1)**2;
        f(counter,x0,y,z,.096,.091,.086,j%2?0xfffdf7:0xffe8df,4,.503*i,0,.593*j);
        f(counter,x0,y,z+.046,.037,.036,.025,0xf5c35a)
      }
   }
   const mat=p(0,'trim',.101,.055,2.709,6.62,.034,1.89,0x6a5343);
   for(let i of [-1,1])f(mat,.101,.079,2.709+.844*i,6.364,.011,.053,0xb89469)
 }
