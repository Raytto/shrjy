function flank(g,p,level){
 if(level===2)return;
 const {id,axle,aw,race,rise,field,H,roof,cabin}=p;
 const [a,b,c,d,w]=cabin,close=!level;
 const z0=-axle*.5+aw+.041;
 for(let s of both){
    function side(z,y,dx=.002){
       const [w,,q,Y]=shoulder(p,z);
       const k=clamp((y-Y)/max(.001,q-Y));
       const center=4*k*(1-k);
       const width=w-(field?.031:.046)*(1-k)+center*(field?.026:.017);
       return [s*(width+dx),y,z]
    }
    const doorEnd=race?.514:.227;
    const top=belt(p,doorEnd)-.079;
    const minY=rise+.114;
    const line=(u,t=0)=>u.map(([z,y])=>side(z,y,t));
    let path=[];
    for(let i=0;i<=8;i++){
       const z=mix(z0,doorEnd,i/8);
       path.push(side(z,belt(p,z)-.047,.005))
    }
    if(close){
       const surround=field?grey:carbon;
       g.rail(line([[z0+.066,belt(p,z0)-.046],[z0,.593],[z0+.044,minY+.063],[z0+.173,minY],[doorEnd-.129,minY],[doorEnd,minY+.079],[doorEnd+.011,top-.08],[doorEnd,top+.046]],.007),.011,.014,surround);
       g.rail(path,.011,.012,grey);
       if(!race){
         g.rail(line([[doorEnd-.006,minY+.023],[-z0-.045,minY+.037],[-z0+.144,.708],[-z0+.091,top+.041]],.007),.013,.014,grey)
       }
       for(let m=0;m<(race?1:2);m++){
          const z=doorEnd-.17+m*.74,y=belt(p,z)-.144,x=profile(p,z)[0];
          g.box(s*(x+.005),y,z,.024,.051,.19,iron);
          g.box(s*(x+.019),y+.011,z,.029,.022,.162,race?grey:silver,alloy)
       }
    }
    if(field&&id!==4||id===0){
      let k=field?.189:.138;
      const rows=[];
      for(let t=0;t<=6;t++){
         const z=mix(z0,-z0,t/6);rows.push([side(z,rise+.107,.003),side(z,rise+k+.043,.004)])
      }
      g.strip(rows,id===4?0x4e4c42:carbon);
      g.rail(rows.map(q=>q[1]),.011,.018,id===4?amber:0x728798,alloy)
    }
    if(id===5){
       const a=line([[.041,.316],[.864,.693],[1.136,.696],[.977,.608],[.809,.312],[.622,.214],[-.651,.201]],.022);
       const inner=side(.549,.383,.011);
       for(let j=1;j<a.length;j++)g.face([a[j-1],a[j],inner],0x0c1722,matte);
       g.rail(a.slice(0,3),.037,.043,0x2a3740);
       g.rail(a.slice(3),.033,.032,black);
       g.rail(line([[-.759,rise+.076],[.573,rise+.078],[.792,.343]],.027),.034,.029,amber);
       if(close)for(let k=0;k<4;k++){
          const z=.461+k*.102;
          g.pipe(side(z,.309,.029),side(z+.144,.451+k*.039,.033),.023,.019,grey)
       }
    }else if(id===2){
       g.rail(line([[-.844,.232],[-.51,.208],[.041,.202],[.548,.226],[.859,.298]],.019),.038,.036,body);
       g.rail(line([[-.879,.179],[.487,.176],[.879,.231]],.012),.027,.031,carbon)
    }
    if(id===6){
       const arc=[[-.826,.207],[.131,.239],[.622,.322],[.899,.491],[1.085,.744],[1.072,.938],[.939,1.126],[.711,1.218],[.428,1.239]];
       const line6=arc.map(([z,y])=>[s*(profile(p,z)[0]+.023-max(0,y-.843)*.46),y,z]);
       const inside=side(.644,.634,.026);
       for(let i=0;i<5;i++)g.face([inside,line6[i],line6[i+1]],0x102454);
       g.face([inside,line6[5],line6[6],baseAt(.233)],0x162750);
       function baseAt(z){return side(z,.792,.014)}
       g.rail(line6,.045,.039,silver,alloy);
       g.rail(line6.slice(0,6).map(q=>upward(q,-.027)),.017,.018,0x2fddec,refl);
       if(close)for(let k=0;k<6;k++)g.pipe(side(.669,.447+k*.049,.029),side(.846,.49+k*.052,.031),.017,.012,grey)
    }
    if(id===1){
       for(let k=-9;k<=9;k++){
          const z=.091*k,x=profile(p,z)[0]+.022;
          g.box(s*x,.728,z,.015,.115,.094,0xe5f0ef);
          g.box(s*(x+.011),.728+.028*(k%2===0?-1:1),z,.014,.058,.088,0x162934)
       }
    }
    if(id===12){
       for(let k=-7;k<=7;k++){
          const z=.126*k,x=profile(p,z)[0];
          g.box(s*(x+.012),.624,z,.033,.225,.139,0x123963);
          g.box(s*(x+.031),.781,z,.014,.024,.139,0x55728d);
          if(k>-2&&k<6)g.box(s*(x+.033),.667,z,.014,.103,.072,k%2?0xcfe2eb:0x2a78a8)
       }
    }
 }
}
// Removable-canvas trail scout. Rounded arch extensions, an engraved sill,
// two softly-cornered cases and a mountain graphic are all part of one shell.
function trailScout(g,p,level){
 if(level===2)return;
 const hi=!level;
 function pouch(x,y,z,w,h,d,col){
    const rim=(f,H)=>[[-.39,-.5],[.39,-.5],[.5,-.386],[.5,.37],[.392,.5],[-.392,.5],[-.5,.37],[-.5,-.386]].map(([u,v])=>[x+u*w*f,y+H*h,z+v*d*f]);
    const a=rim(.889,-.47),b=rim(1,-.361),c=rim(1,.284),e=rim(.781,.474);
    g.strip([a,b,c,e],col,true,matte);g.face(e,col,matte);
    g.link(rim(1.029,.234),rim(1.031,.144),ink,true);
    if(!hi)return;
    for(let s of both){
       const X=x+w*.307*s;
       g.box(X,y+.484*h,z,.052,.024,d*.868,iron);
       g.box(X,y+.453*h,z+.417*d,.063,.019,.048,silver);
       g.box(X,y,z+.504*d,.041,h*.736,.019,carbon);
       g.box(X,y,z-.504*d,.041,h*.736,.019,carbon)
    }
 }
 pouch(-.372,1.166,1.529,.664,.288,.447,0x526458);
 pouch(.308,1.147,1.521,.563,.211,.431,0x995d38);
 g.box(0,1.027,1.469,1.52,.072,.656,iron);
 // The older licence panel sat behind the spare. Seat its replacement in
 // the bumper band, above the lower skid return and between both pulls.
 g.box(0,.541,2.359,.455,.146,.059,ink);
 g.box(0,.541,2.396,.412,.123,.021,0x174f7a);
 if(hi)districtTag(g,4,.541,2.411);
 g.box(0,.392,2.228,.892,.072,.29,0x495866,matte);
 for(let i=-2;i<=2;i++){
    const x=i*.17;
    g.box(x,.911,-2.263,.108,.287,.022,ink);
    if(hi){
       for(let k=-2;k<=2;k++)g.box(x,.911+k*.043,-2.279,.097,.01,.011,0x384455);
       g.box(x-.045,.912,-2.279,.009,.273,.014,0x65747a,alloy);
       g.box(x+.047,.912,-2.274,.009,.276,.016,0x303e4a)
    }
 }
 g.box(0,.579,-2.483,.704,.13,.206,carbon);
 g.box(0,.58,-2.593,.534,.084,.015,grey,alloy);
 g.box(0,.58,-2.604,.452,.045,.018,ink);
 g.box(0,.58,-2.617,.357,.011,.012,0xb4c5ce);
 g.box(0,.381,-2.469,.995,.11,.182,0x59646b,matte,0,.187);
 if(hi){
    for(let i=-3;i<=3;i++)g.box(i*.118,.385,-2.566,.041,.073,.013,0x223242,matte,0,.187);
    // Short cocoa-coloured bonnet intake. Five discreet vents point rearward.
    const profile0=[[-.312,1.139,-1.856],[-.246,1.162,-1.475],[.246,1.162,-1.475],[.312,1.139,-1.856]];
    g.face(profile0,0x1a2633,matte);g.link(profile0,profile0.map(q=>upward(q,-.036)),carbon,true);
    for(let j=0;j<5;j++){
       g.box(0,1.143+j*.004,-1.808+.067*j,.492-.016*j,.023,.035,0x516371,matte,0,.282)
    }
    g.box(0,1.119,-2.179,.409,.046,.059,iron);
    for(let j=-2;j<=2;j++)g.box(.062*j,1.12,-2.211,.041,.021,.008,j===0?0xff9545:0xd9e4e7)
 }
 for(let s of both){
    for(let e of both){
       const c=e*p.axle*.5,k=p.aw,N=hi?16:8;
       const arch=(i,d,r,j=0)=>{
          const a=PI*clamp(i/N),z=c-cos(a)*r;
          const y=p.r+sin(a)*r-(i<0||i>N?p.r-p.rise:0);
          return [s*(profile(p,z)[0]+d),y+j,z]
       };
       const rows=[];
       for(let i=-1;i<=N+1;i++)rows.push([arch(i,.006,k+.016),arch(i,.067,k+.018),arch(i,.069,k+.076),arch(i,.021,k+.106),arch(i,-.063,k+.111)]);
       for(let j=0;j<4;j++){
          g.s=132+j;
          g.strip(rows.map(r=>[r[j],r[j+1]]),j===2?0x485667:0x1b2836,false,matte)
       }
       g.s=0;
       if(hi){
          for(let i=0;i<=N;i+=3){
             const [x,y,z]=arch(i,.071,k+.048);
             g.disc(x,y,z,.013,.01,silver,0,alloy,6)
          }
          const j=e<0?4:N-4;
          const a=rows[j][2],b=rows[j+1][2];
          g.pipe(shift(a,.007*s,-.022),shift(b,.007*s,-.022),.017,.039,e<0?indic:stop);
          g.box(s*.922,.273,c+k+.058,.246,.19,.047,0x1c2530,matte,0,-.124)
       }
    }
    const x=.595*s;
    g.disc(x,.931,-2.306,.145,.034,0x111c25,2,0,hi?20:12);
    g.disc(x,.931,-2.331,.122,.022,0x718a95,2,alloy,hi?20:12);
    g.disc(x,.931,-2.348,.094,.019,0x2e4051,2,mirror,hi?20:12);
    if(hi){
       g.disc(x,.931,-2.361,.116,.013,led,2,0,20,.094);
       g.box(x,.932,-2.373,.19,.019,.012,led);
       g.box(x,.974,-2.361,.077,.015,.02,0x9bc2d1,alloy);
       g.box(x,.892,-2.363,.096,.024,.022,0x506b77);
       // Secondary lamps and low amber rings are part of the bumper.
       g.disc(.659*s,.54,-2.539,.084,.058,ink,2,0,12);
       g.disc(.659*s,.54,-2.578,.061,.023,0x93cad1,2,alloy,12);
       g.disc(.659*s,.54,-2.596,.047,.014,led,2,0,12);
       g.box(.428*s,.494,-2.553,.144,.126,.083,0x293341);
       g.disc(.428*s,.46,-2.615,.069,.032,0xf28b26,2,alloy,12,.043);
       g.box(.428*s,.545,-2.591,.048,.057,.053,0xe37626);
       for(let a of both)g.disc(.429*s+.044*a,.535,-2.597,.013,.018,silver,2,alloy,6);
       // The tail lamps retain their independent white and orange segments.
       const q=.697*s;
       g.box(q,1.052,2.307,.144,.024,.014,stop);
       g.box(q,.972,2.308,.119,.045,.014,0xcc321c,stop);
       for(let d of both){
          g.box(q+.071*d,.977,2.307,.022,.161,.016,stop);
          g.box(q+.064*d,.895,2.31,.013,.054,.013,iron)
       }
       for(let j=0;j<5;j++){
          g.box(q-.069+j*.034,.811,2.305,.024,.036,.02,indic)
       }
       // The mud guard and abstract mountain transfers stay on the door when
       // its hinge is driven. Everything uses the same section as the door.
       const at=(z,y,d=.013)=>[s*(profile(p,z)[0]+d),y,z];
       const peaks=[[-.847,.626],[-.669,.733],[-.599,.691],[-.322,.879],[-.168,.712],[-.057,.764],[.091,.627],[.194,.668],[.352,.804],[.428,.752],[.605,.916],[.734,.832],[.847,.683]];
       const ridge=peaks.map(([z,y])=>[at(z,.546),at(z,y)]);
       g.strip(ridge,0x393f42,false,matte);
       for(let i of [1,3,5,8,10]){
          const [z,y]=peaks[i],side=peaks[i-1],end=peaks[i+1];
          g.face([at(z,y,.016),at(mix(z,side[0],.384),mix(y,side[1],.384),.016),at(z-.016,y-.082,.019),at(mix(z,end[0],.397),mix(y,end[1],.397),.017)],0xf0c57c,matte)
       }
       g.rail(peaks.map(([z])=>at(z,.546,.031)),.018,.025,0xf2b04a);
       for(let z of [-.827,.302]){
          for(let y of [.705,.976]){
             const [X]=at(z,y,.031);
             g.box(X,y,z,.041,.077,.118,ink);
             g.disc(X+s*.024,y,z,.026,.082,grey,1,alloy,8);
             g.box(X+s*.024,y,z+.036,.012,.039,.026,silver)
          }
       }
       for(let j=-4;j<=4;j++)g.box(s*1.005,.331,j*.179,.071,.043,.124,0x445362,matte);
       g.box(s*1.024,.282,0,.079,.077,1.683,0x131b27);
       g.box(s*1.064,.29,0,.018,.019,1.394,0x9fb5c3,alloy);
       g.box(s*.788,1.326,1.658,.089,.154,.077,0x8d643d);
       g.box(s*.787,1.489,1.569,.087,.154,.084,0x684831);
       g.box(s*.792,1.858,.228,.1,.099,.217,0x7d5d3b);
       g.rail([[s*.538,1.871,.215],[s*.542,1.757,.226],[s*.669,1.751,.231],[s*.684,1.865,.221]],.037,.042,0xcf9246);
       for(let j of both){
          g.box(s*.735,1.135,-1.726+j*.207,.091,.068,.037,iron)
       }
    }else g.box(x,.931,-2.366,.189,.034,.014,led)
 }
}

function bespoke(g,p,level){
 const {id,H,roof,axle}=p,close=!level,far=level===2;
 if(id===3){
    const bed=1.754;
    g.box(0,.775,bed,1.605,.073,1.343,0x22303a,matte);
    g.box(0,.329,2.561,1.503,.167,.083,carbon,matte);
    g.box(0,.396,2.57,1.509,.038,.084,grey);
    if(close)for(let j=0;j<6;j++)g.box((j-2.5)*.102,.328,2.608,.071,.018,.026,grey);
    for(let s of both){
       g.box(.831*s,.963,bed,.102,.413,1.457,body);
       g.box(.831*s,1.171,bed,.134,.029,1.487,carbon);
       g.box(.709*s,.899,1.497,.223,.198,.733,ink);
       if(!far)g.rail([[.744*s,1.139,1.827],[.714*s,1.615,1.188],[.711*s,1.624,1.087],[.707*s,1.13,1.082]],.064,.062,iron)
    }
    g.box(0,.961,1.084,1.611,.384,.121,body);
    if(!far)g.box(0,1.621,1.116,1.482,.063,.088,iron);
    if(close)for(let i=-5;i<=5;i++)g.box(.112*i,.816,bed,.039,.021,1.322,grey)
 }
 if(id===4){
    const z=-2.191,front=-2.229;
    trailScout(g,p,level);
    g.box(0,.88,z,1.555,.438,.079,body);
    g.box(0,.998,-1.657,1.448,.096,1.057,ink);
    g.box(0,.546,-2.341,1.733,.219,.212,iron);
    g.box(0,.438,-2.391,1.145,.121,.144,0x566571);
    // Folded canvas. Rounded side rolls and doubled webbing survive in the
    // normal third-person view, while the mid-distance model keeps one pad.
    if(!close)g.box(0,1.807,1.392,1.588,.133,.421,0x473f32);
    else{
       const cord=0x3a3531;
       const wrap=[[-.17,-.079],[-.213,-.049],[-.216,.018],[-.19,.057],[-.144,.083],
                   [.112,.091],[.177,.078],[.212,.044],[.218,-.038],[.164,-.072],[.049,-.08]];
       const roll=(x,t)=>wrap.map(([z,y])=>[x,1.807+t*y,1.392+t*z]);
       const f=roll(-.751,1),b=roll(.751,1);
       g.link(f,b,0x856643,true,matte);
       for(let s of both){
          const lip=roll(s*.797,.882);
          g.link(s<0?f:b,lip,0x58402e,true,matte);g.face(lip,0x745538,matte);
          g.disc(s*.802,1.812,1.508,.061,.017,cord,0,matte,10);
          g.disc(s*.814,1.812,1.508,.04,.011,0xa38356,0,matte,10);
          g.link(roll(s*.446,1.089),roll(s*.523,1.089),iron,true,matte);
          g.box(s*.484,1.815,1.627,.091,.058,.022,alloy);
          g.box(s*.484,1.812,1.64,.063,.033,.014,ink);
          g.box(s*.484,1.905,1.449,.102,.025,.116,ink);
          g.box(s*.484,1.921,1.444,.074,.014,.069,0x816147);
          g.rail([[s*.209,1.89,1.261],[s*.21,1.898,1.497],[s*.211,1.88,1.561]],.017,.014,0x664b35)
       }
       g.box(0,1.789,1.609,1.491,.018,.015,cord);
       g.box(0,1.821,1.618,.163,.043,.019,0x342e27,matte);
       for(let k=-1;k<=1;k++)g.box(.038*k,1.821,1.63,.023,.028,.009,k?0xe9c594:0xf7ae4f);
    }
    g.box(0,1.126,1.001,1.369,.103,.372,carbon,matte);
    g.box(0,1.858,-.791,1.636,.094,.082,carbon);
    for(let i=-2;i<=2;i++){
       g.box(i*.17,.9,front-.009,.112,.282,.024,ink);
       if(close)g.box(i*.17,.9,front-.023,.012,.266,.015,grey)
    }
    for(let s of both){
       g.disc(.595*s,.931,front,.148,.072,ink,2);
       g.disc(.595*s,.931,front-.039,.118,.02,led,2);
       g.disc(.595*s,.931,front-.053,.086,.011,0x94a6a9,2);
       g.box(.595*s,.931,front-.065,.176,.029,.013,led);
       g.box(.747*s,.837,front-.069,.078,.063,.024,indic);
       g.box(s*.465,.498,-2.451,.116,.086,.043,0xf55a33);
       g.rail([[.787*s,1.082,-.982],[.779*s,1.882,-.79],[.775*s,1.932,-.26],[.774*s,1.937,.256],[.781*s,1.835,1.381],[.754*s,1.112,1.741]],.084,.093,ink);
       g.pipe([s*.791,1.122,.232],[s*.773,1.913,.223],.082,.085,iron);
       g.pipe([s*.791,1.122,.726],[s*.773,1.89,.216],.062,.063,ink);
       if(close)for(let i=0;i<2;i++)g.box(s*.858,1.112,-1.299-i*.078,.033,.091,.051,iron)
    }
    g.box(0,1.937,.224,1.586,.094,.112,iron);
    g.box(0,1.967,-.579,1.262,.113,.137,ink);
    g.box(0,1.973,-.647,1.158,.065,.023,led);
    if(close)for(let i=-5;i<=5;i++)g.box(i*.105,1.97,-.661,.019,.082,.011,ink);
    g.box(0,1.991,.205,.289,.12,.169,0x425055);
    g.box(0,.791,2.118,.538,.501,.168,iron)
 }
 if(id===5||id===6||id===2){
    const y=id===2?.936:id===5?.92:.972,z=id===2?1.861:id===5?1.794:1.878;
    if(id===5){
       g.box(0,y-.031,z,1.075,.059,.655,0x202936,matte,0,-.073);
       for(let i=0;i<(far?2:6);i++)g.box(0,y+i*.006,z+.23-.093*i,.941,.028,.066,0x3a4955,matte,0,-.274)
    }else if(!far&&id===6){
       g.box(0,.962,1.903,.974,.067,.528,0x162544,matte,0,.049);
       for(let s of both)for(let i=0;i<5;i++)g.box(s*.239,.986,1.763+i*.074,.421,.018,.038,grey,alloy,0,-.263)
    }
 }
 if(id===7||id===0){
    const z=id===7?1.271:1.492,Y=roof-(id===7?.098:.033);
    g.box(0,Y,z,1.486,.071,.254,id===7?ink:body,0,0,.018);
    g.box(0,Y-.018,z+.134,.691,.027,.017,stop)
 }else if(!far&&(id===1||id===12||id===3)){
    const u=p.cabin[2]+(id===3?.063:.122);
    g.box(0,roof-.055,u,.466,.067,.084,carbon);
    g.box(0,roof-.055,u+.047,.398,.035,.016,stop)
 }
}
function bladeTrim(g,p,level){
 const {id,cabin,race,H,roof}=p;
 if(level===2)return;
 const bonnet=(s,z,u,dy)=>bonnetPoint(g,p,s,z,u,dy);
 if(id===6){
    for(let s of both){
       const rows=[],edges=[];
       for(let i=0;i<=18;i++){
          const a=i/18,z=mix(-H+.164,cabin[0]-.011,a),x=.112+.134*a;
          rows.push([bonnet(s,z,0,.016),bonnet(s,z,x,.016)]);
          edges.push([bonnet(s,z,x,.017),bonnet(s,z,x+.017,.017)])
       }
       g.j=-cabin[0];g.strip(rows,0x18315d);g.strip(edges,0x5cd0e1);g.j=0;
       const [a,b,c,d]=p.cabin;
       g.pipe([s*.567,roof-.062,c-.038],[s*.72,1.024,1.539],.078,.035,0x132d58);
       if(!level)g.pipe([s*.66,.943,1.693],[s*.63,.928,2.01],.049,.021,0x173354)
    }
 }
 if(id===5){
    for(let s of both){
       const rows=[],trim=[],n=14;
       for(let i=0;i<=n;i++){
          const t=i/n,z=mix(-2.042,-1.418,t);
          const x=.394-.134*t,R=.433-.018*t;
          rows.push([bonnet(s,z,x,.016),bonnet(s,z,R,.016)]);
          trim.push([bonnet(s,z,R,.017),bonnet(s,z,R+.014,.018)])
       }
       g.j=-cabin[0];g.strip(rows,0x112232,false,matte);g.strip(trim,0x566e7c);
       if(!level){
          for(let i=n-6;i<n;i+=2){
             const [a,b]=rows[i],c=rows[i+1];
             g.q(upward(a,.008),upward(b,.008),upward(lerp3(b,c[1],.71),.004),upward(lerp3(a,c[0],.71),.004),0x3c515e)
          }
       }
       g.j=0
    }
 }
 if(id===4){
    for(let s of both){
       g.box(s*.644,1.107,-1.641,.063,.062,.931,0xf1ac3b);
       if(!level){
          g.box(s*.592,1.154,-1.26,.118,.051,.137,iron);
          g.box(s*.598,1.176,-1.272,.078,.033,.073,silver);
          g.box(s*.613,1.139,-1.873,.093,.081,.065,ink)
       }
    }
    g.box(0,.538,-2.493,1.671,.179,.082,iron);
    g.box(0,.61,-2.444,1.498,.053,.17,grey);
    g.box(0,.462,2.239,1.646,.178,.19,carbon,matte);
    g.box(0,.543,2.317,1.62,.027,.079,grey);
    g.box(0,1.214,2.188,.123,.729,.136,iron);
    g.box(0,1.584,2.196,.278,.069,.116,carbon);
    g.box(0,1.584,2.262,.233,.048,.027,stop);
    for(let s of both){
       const x=s*.521;
       g.box(x,.863,2.193,.018,.462,.097,iron);
       g.box(x,.697,2.241,.147,.056,.048,carbon);
       g.box(x,.697,2.269,.117,.016,.015,silver);
       g.box(x*.963,.968,2.207,.094,.063,.094,carbon);
       if(!level){
          g.box(x,.422,2.35,.137,.038,.067,amber);
          g.box(x,.361,2.391,.133,.026,.028,amber);
          for(let q of both)g.box(x+q*.059,.389,2.391,.026,.071,.029,amber);
          g.box(s*.697,.452,2.342,.131,.064,.025,stop);
          g.disc(s*.329,.469,2.344,.023,.014,alloy,2,0,8);
          g.disc(s*.585,.609,2.256,.019,.014,alloy,2,0,8)
       }
    }
 }
 if(id===3||id===7||id===0||id===1||id===12){
    for(let s of both){
       let rows=[],wide=id===3||id===7;
       for(let j=0;j<8;j++){
          const t=j/7,z=mix(-H+.221,cabin[0]-.101,t),[w,h]=profile(p,z);
          const x=(.307+.214*t)*s;
          rows.push([[x,h+.026,z],[x+s*(wide?.077:.028),h+.029,z]])
       }
       g.j=-cabin[0];g.strip(rows,body);g.j=0;
       if(id===3)g.box(.718*s,.583,-H-.054,.052,.206,.028,led)
    }
 }
}
