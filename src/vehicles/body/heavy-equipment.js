function plant(g,id,k,p,level){
 if(id!==9&&id!==10&&id!==11)return;
 const close=!level;
 if(id===10){
   for(let s of both){
      g.box(s*1.161,1.877,1.097,.182,.812,3.548,body,0,0,0,s*.266);
      g.pipe([s*1.192,1.701,-2.031],[s*1.184,1.702,-.649],.147,.139,0x4d6848);
      g.pipe([s*1.227,1.703,-1.171],[s*1.128,2.174,-1.171],.079,.086,iron);
      g.box(s*1.256,1.448,-1.192,.074,.056,.314,silver);
      g.box(s*1.281,1.082,.034,.192,.141,5.461,0x384e34);
      g.box(s*1.298,1.167,.067,.177,.056,5.264,0x85936e);
      g.pipe([s*1.064,2.187,-1.928],[s*1.014,2.234,-.173],.047,.064,silver);
      g.box(s*.894,1.414,-3.079,.364,.029,.027,led);
      g.box(s*.905,1.129,-3.061,.417,.046,.041,0x94a767);
      g.box(s*1.171,1.833,1.362,.072,.116,2.647,0x203835);
      g.box(s*1.186,2.097,1.314,.087,.059,2.94,0x8e9d72);
      g.box(s*1.081,2.257,1.012,.061,.085,3.647,0x546552);
      g.box(s*.826,2.591,1.762,.077,.059,.833,0x465842);
      g.box(s*.716,2.452,1.753,.527,.063,.897,0x3c5346);
      g.box(s*1.303,1.62,2.159,.101,.044,.781,0x495548);
      if(close){
         for(let j=0;j<5;j++){
            let y=1.024+j*.183;
            g.box(s*.711,y,3.072,.068,.082,.074,0x808d69);
            g.box(s*.728,y,3.121,.039,.041,.048,silver)
         }
         for(let j=0;j<6;j++){
            let z=1.44+.133*j;
            g.box(s*.743,2.641,z,.468,.027,.036,0x687865)
         }
         for(let j=0;j<6;j++){
            g.box(s*1.271,1.91,.122+j*.357,.106,.044,.19,0x90a780);
            g.box(s*.714,1.496,-2.649+j*.066,.337,.023,.041,0x314737,0,0,-.199)
         }
      }
   }
   for(let j=0;j<4;j++)g.box(0,1.359+.058*j,-3.014+j*.018,1.147,.021,.031,0x4a5e56);
   return
 }
 const dig=id===9,tread=p.tyre,r=p.r,ax=p.axle,x0=p.track*.5;
 for(let s of both){
    let X=s*(x0+tread*.5+.117),w=dig?.181:.162;
    if(close)for(let i=0;i<(dig?5:6);i++){
       const z=ax*(i/(dig?4:5)-.5),e=i===0||i===(dig?4:5);
       const rad=r*(e?.588:.452);
       g.disc(X,r,z,rad,.035,dig?0x504737:0x41556c,0,alloy,16,rad-.031);
       g.disc(X,r,z,w*.584,.041,dig?0xf7ab22:0x96a8c5,0,alloy,12);
       for(let j=0;j<6;j++){
          const a=j*TAU/6;
          g.disc(X+s*.017,r+.158*cos(a),z+.158*sin(a),.019,.022,dig?silver:0x809cae,0,alloy,5)
       }
    }
    if(dig){
       let arc=[];
       for(let i=0;i<=10;i++){
          const theta=i/10*HPI;
          let x=s*(.736+.49*cos(theta)),z=1.539+.447*sin(theta);
          arc.push([[x*.965,1.24,z-.041],[x,1.336,z],[x,1.847,z],[x*.983,1.932,z-.029]])
       }
       for(let i=1;i<arc.length;i++){
          g.s=47;
          g.link(arc[i-1],arc[i],body);g.s=0
       }
       g.link(arc.map(v=>v[3]),arc.map(v=>[0,1.94,v[3][2]]),body);
       g.box(s*1.244,1.315,.786,.043,.069,1.648,iron);
       g.box(s*.807,1.984,1.671,.049,.243,.056,grey);
       if(close){
          g.box(s*.793,1.828,2.001,.125,.051,.037,indic);
          g.box(s*1.256,1.877,.781,.067,.047,1.437,silver);
          for(let i=0;i<4;i++)g.box(s*1.182,1.926,.406+i*.253,.049,.064,.058,grey)
       }
    }else{
       const ledBlue=0x36ddff;
       let rail=[[-2.163,1.252],[-1.941,1.353],[-.761,1.38],[-.494,1.407],[.453,1.407],[.804,1.369],[2.052,1.343],[2.293,1.253]];
       const path=rail.map(([z,y])=>[s*1.221,y,z]);
       g.rail(path,.111,.109,0x284864);
       g.rail(path.map(v=>shift(v,.052*s,.031)),.027,.057,ledBlue,refl);
       g.pipe([s*1.262,1.202,-2.407],[s*1.068,1.417,-1.984],.214,.116,0x405775);
       const q=[[s*.833,1.426,-2.011],[s*.931,1.559,-1.343],[s*.731,1.569,-.814],[s*.558,1.531,-1.004],[s*.533,1.462,-1.81]];
       g.face(q,0x20384e);
       g.rail(q,.046,.043,0x658399);
       g.pipe(q[1],q[2],.049,.046,amber,refl);
       if(close){
         for(let i=0;i<5;i++){
           g.box(s*1.549,1.172,-1.862+i*.892,.072,.053,.321,0x8da6b4);
           g.box(s*.814,1.419,1.442+i*.163,.363,.034,.079,0x627c92);
           g.box(s*.845,1.549,-1.334+.065*i,.137,.024,.024,ledBlue,refl)
         }
       }
    }
 }
 if(dig){
    g.rail([[-1.177,1.34,-1.489],[-1.176,1.881,-1.503],[-1.179,2.464,-1.369],[-1.18,2.619,-1.281],[-1.181,2.623,-.959]],.049,.048,silver,alloy);
    g.box(-1.141,2.243,-.896,.059,1.236,.059,iron);
    g.box(-1.148,2.223,-.187,.039,.307,.041,ink);
    g.box(-1.182,2.208,-.182,.041,.164,.04,silver);
    g.box(-1.215,1.141,-1.002,.28,.047,1.118,0x647486);
    g.box(0,1.555,1.959,1.617,.229,.069,body);
    g.box(0,1.452,1.996,.983,.068,.044,0xfbb539);
    if(close){
       for(let j=0;j<7;j++)g.box(-1.256,1.233,-1.393+j*.145,.216,.024,.044,ink);
       g.box(.919,2.411,1.242,.211,.033,.213,ink);
       g.box(.919,2.257,1.242,.187,.098,.187,grey)
    }
 }else{
    g.box(0,1.107,-2.662,1.12,.049,.063,0x3f7fa9);
    for(let s of both)g.box(.783*s,1.311,2.668,.405,.066,.051,stop)
 }
}
function skin(id,level,parts){
 if(!trucks[id]||id===39||level===2)return null;
 let ix=id*2+level;
 if(industrial[ix])return industrial[ix];
 const p=Motor.spec[id],k=trucks[id],g=new MeshKit(k.L),v=new MeshKit(k.L);
  if(id>=9&&id<=11){
     const p=markers[id];
     for(let s of both){
        g.box(s*p[0],p[1],p[2]-.026,.232,.089,.041,indic);
        g.box(s*p[3],p[4],p[5]-.037,.128,.076,.041,rLamp)
     }
  }
  if(!level&&(id===10||id===13||id===14)){
     const y=id===10?.922:id===13?.453:.526,z=id===10?3.146:id===13?2.972:3.674;
     g.box(0,y,z-.051,.457,.151,.106,carbon);
     g.box(0,y,z+.007,.427,.136,.016,0x1b5592);
     districtTag(g,id,y,z+.021)
  }
 if(k.ax.length)truckDeck(g,p,id,k,level);
 if(k.seats)serviceCab(g,v,p,id,k,level);
 serviceTrim(g,id,k,level);plant(g,id,k,p,level);
 let movingGlass=null;
 if(id===8){
    const door=new MeshKit();
    door.q([0,-.84,-.242],[0,-.84,.242],[0,.84,.242],[0,.84,-.242],0x637399,pane);
    movingGlass=door.batch(192,true)
 }
 const remove=parts.map(p=>shellSkip(id,p));
 return industrial[ix]={remove,g:g.batch(64),v:v.batch(64,true),movingGlass}
}
function heavyMotion(c,h,level,hp){
 const id=c.style,k=trucks[id],p=drivingProfiles[id];
 const color=c.color??p.color,x0=k.X||0;
 trs(O,c.x,Tyres.bodyY(c)+(id===39?(c.heave||0)+pavingLift(c):0),c.z,1,1,1,-(c.a||0),c.pitch||0,c.roll||0);
 const condition=StreetDamage.pack(c,hp+(strike(c)?.mask||0));
 const roof=roofPack(c,0);
 put(h.g,O,color,condition,brakeMode(c),lightPack(c),roof||sim);
 serviceBar(c,O,hp,level);
 if(!level)stamps(c,(camera.position.x-c.x)**2+(camera.position.y-c.y)**2+(camera.position.z-c.z)**2,hp);
 const path=!level&&k.seats?wipeGlass(c,O,hp):0;
 put(h.v,O,color,condition,path,path>0?glassSill(id):0,roof||sim);
 if(h.door)tipperDoor(c,h,O,color,condition);
 if(k.ax.length){
    const b=discKit(id===39?'steel':id===10?6:4,level),v=clamp(abs(c.sp||0)/9),Dmg=clamp((.791-hp)*1.346);
    const spin=c.tyrePhase??-(c.trip||0)/p.r;
    for(let s of both)for(let z of k.ax){
       const frac=.5+z/p.axle,j=s<0?0:1;
       const offset=mix(c.susp?.[j]||0,c.susp?.[j+2]||0,frac);
       let lean=s>0?Dmg*Dmg*(1-.297*frac):0;
       // A tandem bogie shares the patch at its end of the chassis.
       // Steering and an ABS pulse can still be different left to right.
       const wheel=c===vehicle&&c.wheels?.[j+(z<0?0:2)];
       const steer=z<0?(wheel?-wheel.turn:c.turn||0)*(frac>.26?.53:1):0;
       fit(O,C,s*p.track*.5+lean*.067,p.r,z,1,1,1,steer+lean*(.078+.098*sin(spin)*v),0,-lean*(.127+.085*cos(spin)*v));
       C.elements[13]+=offset;
       fit(C,D,0,0,0,p.tyre,p.r,p.r,s<0?PI:0,s*Tyres.wheelPhase(c,z<0,wheel?wheel.phase:spin));
       put(b,D,0xffffff,hp)
       if(id===39&&z>0&&!level){
          fit(C,D,-s*.321,0,0,p.tyre,p.r,p.r,s<0?PI:0,s*Tyres.wheelPhase(c,false,wheel?wheel.phase:spin));
          put(b,D,0xffffff,hp)
       }
    }
 }
 for(let i=0;i<k.seats;i++){
    const person=c.motorPeople?c.motorPeople[i]:i===0?(c===vehicle?player:c.driver):c.passenger;
    const [x,y,z]=k.seat,s=i===0?-1:1;
    sit(c,O,person,s,s*x,y,z,level,true)
 }
 if(id===8){
    if(c.motorPeople)for(let i=1;i<4;i++){
       const person=c.motorPeople[i];
       if(person&&i>=k.seats)sit(c,O,person,1,i===2?-.76:.76,1.67,i===1?-1.92:-1.01,level,true)
    }
    const f=clamp((c.door||0)/1.42);
    for(let z of [-3.351,.385]){
       for(let s of both){
          const u=z+s*(.303+.495*f),x=1.268+.031*f;
          fit(O,C,x,1.523,u);
          put(h.movingGlass,C,color,hp);
          for(let t of both){
             cubeAt(C,0,0,t*.271,.077,1.948,.055,ink);
             cubeAt(C,0,t*.917,0,.086,.182,.592,ink)
          }
          cubeAt(C,.03,.018,0,.074,.077,.541,grey);
          cubeAt(C,.049,-.358,.125*s,.061,.49,.034,amber)
       }
       if(f>.115)cubeAt(O,1.221,.405,z,.184,.131,1.145,amber)
    }
    if(!level)for(let j=0;j<3;j++)cubeAt(O,1.263,2.652,.334+j*.137,.068,.108,.102,j===0&&f>.11?amber:0x78f2ab,7)
 }
}
