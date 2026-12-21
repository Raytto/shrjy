// The hard points come from the running gear, so the axle centres, collision
// envelope, wheel arches and seat never need a second set of measurements.
// [rim, clearance, A foot, A crown, C crown, rear sill, roof half-width,
// front belt, rear belt, nose, tail, hood pitch, nose taper, tail taper]
const seasons=[
 [0,.156,-1.198,-.432,1.021,1.891,.733,.918,1.018,.691,.903,.124,.812,.864],
 [2,.178,-.994,-.539,1.32,1.917,.787,1.074,1.111,.967,1.033,.067,.902,.928],
 [3,.308,-1.173,-.862,1.905,2.118,.867,1.227,1.231,1.097,1.163,.06,.902,.909],
 [0,.141,-1.309,-.426,.664,1.897,.708,.856,.946,.558,.847,.164,.779,.853],
 [5,.133,-1.268,-.337,.693,2.127,.7,.861,.97,.529,.858,.159,.795,.871],
 [1,.113,-1.107,-.234,.636,1.418,.665,.787,.858,.427,.744,.131,.741,.87],
 [0,.173,-2.019,-.668,1.391,2.309,.792,1.015,1.134,.729,1.107,.155,.86,.906],
 [2,.154,-1.225,-.538,1.356,1.992,.736,.954,1.043,.762,.951,.117,.853,.878]
];
function coach(id){
 if(id===35&&!classic[id])return rongguang();
 if(classic[id]||!seasons[id-24])return classic[id];
 const f=drivingProfiles[id],{w,d,h,axle,track,r,tyre}=f,H=d*.5,W=w*.5,A=axle*.5;
 const [rim,rise,a,b,c,z,top,U,V,F,R,pitch,taper,tail]=seasons[id-24];
 const sport=id===29,box=id===26,mpv=id===30,lux=id===25||id===31,sleek=sport||id===27||id===28;
 const heights=[[-H,taper,F+.026,F],[-H+.208,(taper+1)*.5,F+.082,F+.101],[-A-.34,.989,U-pitch-.035,U-.11],[-A,1,U-pitch*.47,U+(sport?.055:-.012)],
   [-A+.436,box?.986:.974,U-.009,U-.017],[-.06,sport?.914:box?.968:.984,U-.111,(U+V)*.5-.036],[A-.531,sport?.96:.987,V-.117,V-.037],
   [A,1,V-(sport?.013:.062),V+(sport?.072:-.014)],[H-.393,.972,R+.101,R+.053],[H-.132,(1+tail)*.5,R+.064,R+.034],[H,tail,R+.024,R]];
 if(mpv)heights[2]=[-2.006,.968,1.014,1.013];
 if(sport){heights[2][2]=.556;heights[2][3]=.738;heights[3][2]=.649}
 const p=special(id,w,d,h,axle,track,r,tyre,rim,rise,h,[a,b,c,z,top,U,V],heights.map(([Z,x,y,t])=>[Z,W*x,y,t]));
 Object.assign(p,{race:sport,field:box,dash:box,estate:box||mpv||lux,aw:r+(box?.1:.051),sleek});
 lampsByStyle[id]=[W*.71,F-.052,-H+.078,W*.695,R-.083,H-.087];
 return p
}
// Paint side intakes, marque-free front ends and individual rear light
// signatures into a shared shell. No textures or extra passes for trim.
function coachMask(g,p,level){
 if(p.id===35)return vanMask(g,p,level);
 const {W,H,id,rise,roof,cabin}=p,near=!level,front=p.slices[0],back=p.slices.at(-1);
 const F=front[3],R=back[3],S=front[1],T=back[1],mid=rise+.112;
 const limo=id===31,coach=id===25,heavy=id===26,sport=id===29,shuttle=id===30,ev=id===27||id===28||shuttle;
 const trim=limo?0xdac4a4:coach?0xd1dbe0:heavy?0x83949c:silver;
 const bar=(e,pts,k,d,y,col)=>g.rail(pts.map(([x,h])=>[x,h,e*(H+k)]),d,y,col);
 const rectangle=(e,x,y,w,h,c,k=.02)=>g.box(x,y,e*(H+k),w,h,.016,c);
 const arc=(e,line,h,col,k=.033)=>g.strip(line.map(([x,y])=>[[x,y-h*.5,e*(H+k)],[x,y+h*.5,e*(H+k)]]),col);
 const skirt=heavy?.156:sport?.05:.084;
 for(const end of both){
    const h=rise+.021,w=end>0?T:S;
    bar(end,[[-w,h+.038],[-w*.762,h],[0,h-.01],[w*.762,h],[w,h+.038]],.01,.148,skirt,carbon);
    if(near)bar(end,[[-w*.84,h+.019],[0,h+.004],[w*.84,h+.019]],.09,.016,.017,sport||ev?grey:trim)
 }
 if(!ev&&!sport){
    const w=heavy?.626:coach?.408:limo?.459:.497,h=F-.038,b=rise+(coach?.145:heavy?.196:.174);
    const a=coach?.986:limo?.817:heavy?.933:.789;
    const rim=[[-w*a,b],[-w,b+(coach?.016:.078)],[-w,h-.049],[-w*.889,h],[0,h+.012],[w*.889,h],[w,h-.049],[w,b+(coach?.016:.078)],[w*a,b],[-w*a,b]];
    g.face(rim.slice(0,-1).map(([x,y])=>[x,y,-H-.024]),ink);
    bar(-1,rim,.04,coach?.046:.024,coach?.047:.021,trim);
    if(id===24){
       for(let i=0;i<4;i++){const y=mix(b,h,(i+1)/5);rectangle(-1,0,y,w*1.884,.018,silver,.049)}
       rectangle(-1,0,(b+h)*.5,.019,h-b,trim,.047)
    }else if(heavy){
       for(let i=-6;i<=6;i++){
          const x=i*.09;rectangle(-1,x,(b+h)*.5,.044,h-b-.041,grey,.048);
          if(near)for(let k=0;k<5;k++)rectangle(-1,x,b+.069+k*.098,.048,.029,k===4?led:alloy,.061)
       }
    }else{
       const n=coach?6:10;
       for(let i=-n;i<=n;i++){
          const x=w*a*i/(n+.44);rectangle(-1,x,(b+h)*.5,coach?.02:.011,h-b-.013,trim,.044)
       }
       if(coach){
          rectangle(-1,0,h+.022,w*2+.042,.069,alloy,.039);
          rectangle(-1,0,(b+h)*.5,w*1.91,h-b-.026,0x152636,.034);
          rectangle(-1,0,b+.006,w*2,.044,silver,.04)
       }
    }
 }
 const lower=shuttle?.294:heavy?.285:.161;
 rectangle(-1,0,mid,.927,lower,carbon);
 if(near)for(let i=-1;i<=1;i++)rectangle(-1,0,mid+i*.038,.861,.011,grey,.038);
 if(shuttle){
    arc(-1,[[-S,F-.037],[-S*.86,F+.001],[0,F+.008],[S*.86,F+.001],[S,F-.037]],.051,led);
    g.box(0,roof-.027,cabin[1]+.259,.38,.078,.16,ink)
 }
 rectangle(1,0,mid,T*1.69,heavy?.221:sport?.159:.117,carbon);
 for(let j of both){
   const nose=(arr,h,col,k)=>arc(-1,arr.map(([x,y])=>[x*j,y]),h,col,k);
   const rear=(arr,h,col,k)=>arc(1,arr.map(([x,y])=>[x*j,y]),h,col,k);
   if(sport||id===27||id===28){
      const v=sport?.624:id===28?.659:.524,n=near?9:5;
      const crest=(t,u,dy)=>bonnetPoint(g,p,j,-H+(sport?.114:.087)+t*(sport?.572:id===28?.429:.301),v+u,dy);
      const lens=[],blade=[];
      for(let i=0;i<=n;i++){
         const t=i/n,k=sin(t*PI)**.64;
         const bend=id===28?.182*t-.013*k:sport?.213*t:.359*t+.018*k;
         const b=id===27?.066:id===28?.153:.107;
         lens.push([crest(t,bend-b*k,.026),crest(t,bend+.014+k*(id===27?.122:.158),.026)]);
         blade.push(crest(t,bend+.006-(id===28?.109*k:0),.037))
      }
      g.strip(lens,ink);g.rail(blade,.018,.015,led);
      if(id===28){
        const crescent=[];
        for(let k=0;k<=n;k++){
          const t=k/n;crescent.push(crest(t,.182*t+.115*sin(PI*t)**.64+.005,.04))
        }
        g.rail(crescent,.016,.014,led);
        for(let i=0;i<4;i++){
           const x=.002+i*.044;
           g.pipe(crest(.329,x,.042),crest(.573,x+.023,.043),.014,.013,led)
        }
        g.box(.747*j,.29,-H+.019,.051,.199,.064,ink,0,-.362*j,.191);
        nose([[.467,.197],[.591,.252],[.719,.36]],.047,carbon,.051);
        g.rail([[.742*j,.182,-H-.02],[.881*j,.173,-H+.195],[.937*j,.177,-H+.464]],.034,.043,carbon);
        g.box(0,roof-.019,cabin[1]+.199,.223,.069,.122,carbon)
      }else if(sport){
        for(let i=1;i<6;i++)g.pipe(crest(.131*i,.034*i,.04),crest(.131*i,.034*i+.067,.044),.015,.019,led);
        // Sweep the front corner up into the fender. The centre duct and
        // splitter visually separate the two side inlets on this V8.
        nose([[0,.163],[.271,.162],[.382,.19],[.494,.284],[.647,.343]],.047,carbon,.066);
        nose([[0,.288],[.288,.291],[.473,.301],[.609,.356]],.023,body,.069);
        g.rail([[.489*j,.161,-H-.047],[.692*j,.166,-H-.037],[.844*j,.178,-H+.135],[.923*j,.194,-H+.386]],.041,.052,carbon);
        if(near)g.strip([[crest(.08,-.37,.018),crest(.08,-.361,.018)],
          [crest(.29,-.333,.014),crest(.29,-.245,.014)],[crest(.53,-.25,.012),crest(.53,-.206,.012)]],ink)
      }else{
        g.pipe(crest(.291,.165,.044),crest(.545,.254,.045),.019,.016,led);
        nose([[.43,.287],[.632,.294],[.717,.368]],.034,body,.064)
      }
      if(near)g.rail([crest(.031,-.243,.012),crest(.371,-.276,.012),bonnetPoint(g,p,j,cabin[0]-.033,.494,.013)],.013,.01,body)
   }else if(heavy||shuttle){
      const x=heavy?.778:.681,w=heavy?.206:.174,Y=heavy?F-.208:F-.219;
      rectangle(-1,x*j,Y,w,.317,black);
      for(let k=-1;k<=1;k++)rectangle(-1,x*j,Y+k*.091,w*.817,.031,led,.047);
      if(heavy)nose([[.651,F-.014],[.87,F-.007],[.865,F-.341]],.045,led,.061)
   }else{
      const h=F-.079;
      if(coach){
         rectangle(-1,j*.629,h-.118,.255,.087,ink,.068);
         rectangle(-1,j*.629,h-.119,.219,.043,led,.076);
         rectangle(-1,j*.641,h+.099,.287,.03,trim,.066);
         g.rail([[j*.458,F+.058,-H-.017],[j*.481,F+.08,-H+.207],[j*.581,1.034,-1.277]],.019,.019,trim)
      }
      nose([[.489,h-.022],[S*.834,h+.009],[S,h+.016]],coach?.121:.103,ink,.039);
      nose([[.503,h+.013],[S*.84,h+.037],[S,h+.044]],.024,led,.055);
      for(let k=0;k<(coach?2:3);k++){
         const x=.549+k*(coach?.115:.074);
         rectangle(-1,j*x,h-.011,.047,.037,led,.063)
      }
      corner(g,p,j,-1,h+.016,.304,.102,led)
   }
   if(!heavy&&!shuttle){
      const w=sport?.626:.637,h=sport?.173:.112;
      const y=mid+.047;
      nose([[.494,y-.034],[w,y],[S*.967,y+.046]],h,black,.032);
      if(near)nose([[.522,y-.049],[w,y-.019],[S*.932,y+.017]],.017,sport?body:grey,.044)
   }
   const h=R-.096;
   if(sport){
      rectangle(1,.565*j,h,.493,.175,ink,.028);
      for(let x of [.467,.682]){
         g.disc(j*x,h,H+.056,.096,.043,0x350f19,2,0,16);
         g.disc(j*x,h,H+.085,.084,.018,stop,2,0,16,.056);
         g.disc(j*x,h,H+.082,.036,.015,0xff987d,2,0,10)
      }
      for(let k=0;k<5;k++)g.box(j*.354,.887+.008*k,1.584+k*.089,.631,.024,.051,ink,0,0,-.217);
      g.rail([[j*.92,.318,-.65],[j*.956,.391,.112],[j*.984,.597,.755]],.037,.041,carbon);
      g.face([[j*.942,.328,.099],[j*.943,.625,.449],[j*.993,.779,.992],[j*.967,.495,.761]],ink);
      g.pipe([j*.626,.926,1.042],[j*.747,.939,1.982],.114,.062,body);
      g.pipe([j*.719,.919,1.949],[j*.717,.857,2.092],.143,.063,body);
      g.box(j*.366,.934,2.024,.752,.073,.174,body,0,0,-.127);
      for(let i=0;i<3;i++)g.box(j*(.088+i*.116),rise+.061,H-.034,.02,.158,.252,black,0,0,-.191)
   }else if(heavy||coach){
      const x=heavy?.764:.717;
      rectangle(1,x*j,h-.05,.187,heavy?.343:.23,0x541720,.028);
      for(let k=0;k<3;k++)rectangle(1,(x+(k-1)*.047)*j,h-.05,.023,heavy?.294:.196,stop,.048);
      if(heavy){
         g.box(.9*j,.357,-.021,.382,.102,2.034,carbon);
         g.box(1.077*j,.379,-.019,.041,.026,1.962,silver);
         g.rail([[j*.746,roof-.071,-.826],[j*.743,roof+.022,-.639],[j*.751,roof+.022,1.631],[j*.746,roof-.065,1.803]],.062,.06,black)
      }
   }else{
      const start=shuttle||id===28?0:id===27?.349:.286;
      const span=[[start,h-.042],[T*.668,h+(limo?.039:0)],[T*.94,h+.028],[T,h+.02]];
      rear(span,shuttle?.128:.092,shuttle?black:0x551a27,.034);
      rear(span,.036,stop,.049);
      if(!shuttle)rear([[T*.468,h-.059],[T*.836,h-.033],[T*.935,h+.021]],.017,stop,.051);
      corner(g,p,j,1,h+.013,.345,.104,stop)
   }
   if(!ev&&!heavy){
      const y=mid+(sport?.06:.005);
      g.disc(.607*j,y,H+.025,sport?.089:.067,.089,alloy,2,0,12);
      g.disc(.607*j,y,H+.073,sport?.07:.05,.019,ink,2,0,12)
   }
   if(limo||coach||heavy||shuttle){
      const rows=p.slices.map(([z,w,,y])=>[[j*(w+.009),y-.053,z],[j*(w+.009),y-.038,z]]);
      g.strip(rows,shuttle?ink:trim);
      if(near&&!heavy)g.box(j*(W-.018),rise+.113,0,.022,.029,p.axle-.923,trim)
   }
 }
 if(limo||coach){
   // Contrasting bonnet, roof and thin waist-line. Preserve material
   // indices for the rest of the car so the base paint can still vary.
   const tone=limo?0xd5c1a2:0x8896aa;
   for(let i=0;i<g.p.length/3;i++){
     const a=3*i,b=4*i,y=g.p[a+1],z=g.p[a+2];
     if(g.a[b+3]!==1||y<roof-.131&&(z>cabin[0]||y<profile(p,z)[1]-.022||abs(g.p[a])>W*.759))continue;
     g.a[b]=(tone>>16)/255;g.a[b+1]=(tone>>8&255)/255;g.a[b+2]=(tone&255)/255;g.a[b+3]=0
   }
 }
 if(heavy){
    g.box(0,1.091,H-.02,.835,.767,.324,carbon);
    g.box(0,1.129,H+.152,.756,.697,.061,body);
    g.box(0,1.117,H+.189,.604,.597,.018,iron);
    g.box(0,1.111,H+.201,.526,.528,.019,body);
    g.box(0,1.517,H+.166,.381,.038,.043,stop)
 }else{
    const y=sport?.387:mid+.204;
    rectangle(1,0,y,.445,.121,ink,.037);
    if(near)districtTag(g,id,y,H+.053)
 }
}
// Additional silhouette and optics on the original eight street variants.
function coachTrim(g,p,level){
 const {id,H}=p;
 if(level>1||id>7&&id!==12)return;
 for(let j of both){
    if(id===0||id===12){
       const x=.154*j,h=id?.611:.512;
       g.box(x,h,-H-.036,.264,.184,.027,ink);
       const points=[[.029,.061],[.06,.094],[.243,.094],[.281,.05],[.262,-.049],[.202,-.091],[.067,-.091],[.028,-.051],[.029,.061]];
       g.rail(points.map(([a,b])=>[a*j,h+b,-H-.058]),.017,.018,alloy);
       for(let i=1;i<5;i++)g.box((.027+.045*i)*j,h,-H-.062,.014,.148,.018,grey)
    }else if(id===4){
       g.disc(.594*j,.936,-2.327,.119,.027,led,2,0,22,.102);
       g.box(.88*j,.61,.008,.285,.089,1.916,ink);
       g.box(.983*j,.644,.009,.087,.022,1.837,grey)
    }else if(id===7||id===1||id===3){
       const hi=id===3?.674:.497;
       if(id!==7)g.rail([[.48*j,hi,-H-.04],[.643*j,hi+.029,-H-.048],[.789*j,hi+.028,-H-.046]],.02,.019,led);
       if(id===7){
          const at=(t,u,l)=>bonnetPoint(g,p,j,-H+.131+.366*t,.661+.123*t+u,l);
          const rows=[];
          for(let i=0;i<=6;i++){
             const t=i/6,w=.093+.049*sin(PI*t);
             rows.push([at(t,-w,.028),at(t,w,.028)])
          }
          g.strip(rows,carbon);
          for(const t of [.241,.676])for(const k of [-1,1]){
             const u=k*.067;
             g.q(at(t-.086,u-.039,.051),at(t-.086,u+.039,.051),at(t+.086,u+.039,.051),at(t+.086,u-.039,.051),led)
          }
          g.box(.643*j,.484,-H-.053,.281,.301,.036,carbon);
          for(let k=0;k<3;k++)g.box(.646*j,.391+.091*k,-H-.076,.249,.029,.047,grey);
          g.box(.624*j,.592,-H-.086,.247,.02,.014,led)
       }
    }else if(id===2){
       g.rail([[0,.677,H+.062],[.361*j,.677,H+.055],[.707*j,.696,H+.041]],.015,.021,stop);
       if(!level)for(let i=0;i<6;i++)g.box(j*(.048+i*.076),.946,1.948,.031,.044,.305,iron,0,0,.118)
    }else if(id===5){
       const a=.677;
       for(let k of [-1,1])g.pipe([.453*j,a,H+.041],[.646*j,a+.045*k,H+.043],.018,.022,stop);
       g.pipe([.646*j,a+.045,H+.043],[j*.809,a+.06,H+.051],.02,.025,stop)
    }else if(id===6){
       for(let a of [.448,.681]){
          g.disc(j*a,.658,H+.049,.083,.021,0x491825,2,0,14);
          g.disc(j*a,.658,H+.069,.073,.025,stop,2,0,14,.049)
       }
    }
 }
}
