// All routes use D4-local metres. The portal masks are shared by the
// ground shader, terrain, wheel contacts, and the pedestrian controller.
const D4Access=(()=>{
 const lots=[],depth=4.125,garageZ=-27.45,gate=-47.5,foot=-24,half=3.34,crest=.775,drive=-35.05,rampWidth=4.90,
    pale=0xe5e4db,cream=0xffeed1,coal=0x22252c,brass=0xce9044,silver=0xbfc3c3,teal=0x087574,yellow=0xffbb2d;
 const masks=uniforms.d4Lots={value:Array.from({length:16},()=>new T.Vector4())};
 const count=uniforms.d4Count={value:0};
 /* @include city/d4/south-garage.js */
 function reset(){lots.length=0;count.value=0;portal.value.set(0,0,0,0)}
 function sync(){
   let i=0;
   portal.value.set(0,0,0,0);
   for(const b of lots)if(b.active>0){
     if(b.southGate)portal.value.set(b.x+southStart,b.x+southCover,b.z+southZ-southHalf,b.z+southZ+southHalf);
     masks.value[i++].set(b.x,b.z,b.co,b.si)
   }
   count.value=i
 }
 function at(x,z){
   for(const b of lots){
     const X=x-b.x,Z=z-b.z;if(!b.active||abs(X)>50||abs(Z)>50)continue;
     const u=X*b.co-Z*b.si,v=Z*b.co+X*b.si;
     if(b.southGate&&southBay(u,v))return b;
     if(u>=-47.77&&u<=32.64&&abs(v)<=36.6&&(u>=-32.75||abs(v-garageZ)<3.81||abs(v)<20.9))return b
   }
   return null
 }
 function inside(x,z){return !!at(x,z)}
 function opening(u,v){
   return u< -32.365&&u>gate-.03&&abs(v-garageZ)<half||
     abs(u+19.7)<2.56&&abs(v)>9.14&&abs(v)<15.86
 }
 function open(x,z){
   const b=at(x,z);
   if(!b)return false;
   const X=x-b.x,Z=z-b.z;
   return !!(b.southGate&&X>southStart&&X<southCover&&abs(Z-southZ)<southHalf)||
     opening(X*b.co-Z*b.si,Z*b.co+X*b.si)
 }
 function surface(x,z,limit){
   const b=at(x,z);if(!b)return null;
   const X=x-b.x,Z=z-b.z,u=X*b.co-Z*b.si,v=Z*b.co+X*b.si,t=abs(v);
   if(b.southGate&&southBay(u,v)){
     if(u<=southEnd&&abs(v-southZ)<=southHalf+.1&&(u<southCover||limit<-.031))
       return b.southGate.dead?-depth:southGrade(u);
     return limit<-.031?-depth:null
   }
   if(u<=foot&&u>=gate-.115&&abs(v-garageZ)<=half+.095&&(u<-32.39||limit<-.012))
     return b.entrance?.garage?.dead?-depth:-depth*clamp((u-gate)/(foot-gate),0,1);
   if(limit<-.031&&u>=-32.73)return -depth;
   if(abs(u+19.7)<2.56&&t>9.14&&t<15.86)return -depth;
   const q=b.entrance;
   if(t<=4.17&&u>=-37.5&&u<=-26.38)
     return (u<=-30.24?q.top:q.inner).dead?null:crest-(crest-.038)*clamp((u+30.24)/3.86,0,1);
   if(t>4.17&&t<=18.4&&abs(u-drive)<rampWidth/2)
     return q[v>0?'south':'north'].dead?null:crest*(18.4-t)/14.23;
   if(t<=3.89&&u>=-41.425&&u< -37.5){
     const i=clamp(floor((u+41.425)/.785),0,4);
     return q.steps[i].dead?null:crest*(1+i)/5
   }
   return null
 }
 // A slab's broad bounds must never act as an invisible box across a slope.
 // This independent mesh follows the exact analytical grade above.
 function ramp(b,x0,z0,x1,z1,y0,y1,w,shade){
   const [x,z]=worldPair(b,(x0+x1)/2,(z0+z1)/2),run=hypot(x1-x0,z1-z0),L=hypot(run,y1-y0),y=(y0+y1)*.5;
   const a=-atan2(z1-z0,x1-x0),t=atan2(y1-y0,run),C=abs(cos(b.rot+a)),S=abs(sin(b.rot+a));
   const o=anchor(b,'trim',x,y-.081,z,C*run+S*w,.17+abs(y1-y0),S*run+C*w,shade,0,false);
   function layer(dy,v,length,h,d,c,id=48){
     const [X,Z]=worldPair(b,(x0+x1)*.5+sin(a)*v,(z0+z1)*.5+cos(a)*v);
     form(o,X,y+dy,Z,length,h,d,c,id,b.rot+a,0,t,length/2.45,d/2.45)
   }
   layer(-.099,0,L+.023,.202,w,shade);
   for(let side of [-1,1]){
     layer(.024,side*(w*.5-.119),L,.072,.235,0x54595f);
     layer(.068,side*(w*.5-.13),L,.02,.103,silver,5)
   }
   return {o,layer,L}
 }
 function approach(b,local){
   lots.push(b);sync();
   const d=local(b,0,0),{p,f,round}=d;
   const top=p(0,'floor',-33.87,crest/2,0,7.26,crest,8.34,0x949598,48,0,3,4);
   b.entrance={top,steps:[]};
   for(let i=0;i<5;i++){
     const h=crest*(i+1)/5,x=-41.425+(i+.5)*.785;
     const o=p(0,'step',x,h/2,0,.788,h,7.78,0xa3a3a0,48,0,1,3);
     b.entrance.steps.push(o);
     f(o,x-.364,h+.006,0,.061,.011,7.76,0xd2cabb,5);
     for(let side of [-1,1])f(o,x-.399,h-.056,side*3.535,.017,.033,.44,cream,7)
   }
   for(let s of [-1,1]){
     const z0=4.17*s,z1=18.4*s;
     const {o,layer,L}=ramp(b,drive,z0,drive,z1,crest,0,rampWidth,0xa5a7a6);
     b.entrance[s>0?'south':'north']=o;
     // The two parapets have real curbs and posts. Keep a clear lane for cars.
     for(let k of [-1,1]){
       const x=drive+k*(rampWidth/2-.06);
       const [xx,zz]=worldPair(b,x,11.285*s);
       const rail=anchor(b,'trim',xx,.84,zz,.065*abs(b.co)+14.23*abs(b.si),1.625,14.23*abs(b.co)+.065*abs(b.si),silver);
       for(let j=0;j<=7;j++){
         const t=j/7,h=crest*(1-t);
         f(rail,x,h+.547,mix(z0,z1,t),.079,1.085,.085,silver,5);
         f(rail,x,h+.116,mix(z0,z1,t),.144,.193,.147,0x828991,5)
       }
       for(let j of [.28,.47,.66,.85,1.062])layer(j,k*s*(rampWidth/2-.06),L,j>1?.079:.029,j>1?.083:.038,j>1?0xe5e8e7:0xa7b3ba,5);
       for(let j=0;j<10;j++){
         const h=crest*(1-(j+.5)/10);
         f(o,drive+k*(rampWidth/2-.087),h*.46,s*(4.17+(j+.5)*1.423),.155,max(.04,h*.92),1.427,0x858684,48)
       }
     }
     for(let j=0;j<16;j++)f(o,drive,crest*(1-(j+.5)/16)+.008,s*(4.17+(j+.5)*14.23/16),rampWidth-.37,.012,.016,0x77797b);
     for(let j=-4;j<=4;j++)f(o,drive+j*.545,.029,19.81*s,.315,.023,1.94,pale);
     for(let u of [-2.13,-1.48,1.48,2.13]){
       let x=drive+u,z=18.536*s;
       const base=p(0,'trim',x,.059,z,.296,.099,.296,0x707678,5);
       round(base,x,.389,z,.194,.728,.194,0xabb0b3,5);
       round(base,x,.621,z,.209,.082,.209,0xe1f534,7);
       round(base,x,.708,z,.213,.041,.213,0xc63137);
       round(base,x,.769,z,.228,.053,.228,0xf3f3ec,5);
       f(base,x-.087,.377,z,.021,.526,.073,0xf2f1ed,5)
     }
     // White coping and warm step lamps on both edges of the west stairs.
     for(let j=0;j<5;j++){
       const h=crest*(j+1)/5;
       const edge=p(0,'trim',-41.032+j*.785,h/2+.127,4.028*s,.795,h+.251,.23,0x767777,48);
       f(edge,-41.032+j*.785,h+.268,4.028*s,.799,.042,.313,silver,5)
     }
   }
   b.entrance.inner=ramp(b,-30.24,0,-26.38,0,crest,.038,7.475,0x929292).o;
   for(let s of [-1,1])f(top,-33.866,crest+.008,3.711*s,6.84,.013,.061,0xdfdbd1,5);
   garage(b,local)
 }
 function garage(b,local){
   const d=local(b,0,0),{p,f}=d,H=-depth;
   // The public park has a setback along its south wall. A player-built
   // replica still fits its original reservation and has the west ramp.
   const south=b.x===gx(27,1472)&&b.z===gz(27,670)&&!b.rot;
   const wall=(x,z,w,r)=>{
     const a=local(b,x,z,r),o=a.p(0,'wallInner',0,H/2,0,w,depth,.23,0xa1a19c,48,0,w/5,1);
     a.f(o,0,H+1.12,.118,w,.873,.051,teal);
     a.f(o,0,H+1.712,.119,w,.106,.054,yellow);
     a.f(o,0,H+.244,.119,w,.49,.054,coal);return o
   };
   for(let side of [-1,1]){
     if(side===1&&south){
       for(const s of [-1,1])for(const x of [12.4,25.74])wall(x*s,36.274,13.36,PI)
     }else for(let i=0;i<4;i++)wall(-24.3+16.2*i,36.274*side,16.212,side<0?0:PI)
   }
   for(let j=0;j<5;j++)wall(32.279,-29.12+14.56*j,14.57,-HPI);
   // Outer retaining wall interrupted by the actual west portal.
   wall(-32.28,(-36.4+garageZ-half)/2,36.4+garageZ-half,HPI);
   for(let j=0;j<4;j++){
     const r=(36.4-garageZ-half)/4;
     wall(-32.28,garageZ+half+(j+.5)*r,r+.012,HPI)
   }
   for(let i=0;i<6;i++)for(let j=0;j<7;j++){
     const x=(i-2.5)*10.8,z=(j-3)*10.4;
     p(0,'floor',x,H-.112,z,10.807,.224,10.408,((i+j)&1)?0x757f83:0x70797e,48,0,3,3);
     if(j%2||i%2)continue;
     const r=p(0,'trim',x,-.428,z,3.243,.093,.224,0x7b7f82,5);
     f(r,x,-.484,z,3.137,.057,.176,0xfffbde,7);
     for(let side of [-1,1])f(r,x+side*1.376,-.261,z,.046,.371,.048,coal)
   }
   // Bridge the open courtyard with a separate structural ceiling, just
   // below the existing paving so the courtyard keeps its surface materials.
   for(let i=0;i<4;i++)for(let j of [-1,0,1]){
     const x=-6.1+i*11;
     p(0,'floor',x,-.139,j*10.014,11.012,.258,10.038,0x636465,48)
   }
   for(let x of [-27.0,-11.11,7.93,23.79]){
     for(let z of [-17.18,0,17.18]){
       const t=p(0,'wallInner',x,H*.5,z,.71,depth,.71,0xc4c5bf,48);
       f(t,x,H+.892,z,.746,1.786,.746,teal);
       f(t,x,H+1.802,z,.772,.115,.772,yellow);
       for(let s of [-1,1]){
         f(t,x,H+2.27,z+s*.359,.668,.389,.019,0xffffff,568,s>0?0:PI);
         for(let k=0;k<3;k++)f(t,x,H+.29+k*.261,z+s*.382,.72,.117,.02,yellow,4,0,0,.196*s)
       }
     }
   }
   for(let z of [-29,-14,1.44,14,29]){
     for(const [lo,hi] of abs(z)===14?[[-32.2,-22.45],[-16.95,32.2]]:[[-32.2,32.2]]){
       const w=hi-lo,x=(lo+hi)*.5;
       const o=p(0,'trim',x,-.336,z,w,.209,.482,0x595f63,48);
       for(let k of [-1,1])f(o,x,-.41,z+k*.473,w,.128,.121,k>0?0x9f4238:0x9ba4a0,5);
       for(let j=-3;j<=3;j++)if(j*9>lo+1&&j*9<hi-1)f(o,9*j,-.524,z,1.846,.044,.194,0xfff6db,7)
     }
   }
   b.parking=[];
   for(let [row,z] of [-33.305,-19.618,-6.173,6.173,19.618,32.979].entries()){
     const dir=row%2?-1:1;
     for(let i=0;i<19;i++){
       const x=(i-9)*3.174;
       if(x< -12.3&&x>-27.1&&abs(z)<23||i===9||i===14||i===3||z<0&&z>-22&&x>=11&&x<20)continue;
       if(south&&abs(x)<4.8)continue;
       const a=local(b,x,z,dir>0?0:PI);
       const t=a.p(0,'trim',0,H+.073,-2.137,1.638,.146,.242,0xe2a32b);
       for(let s of [-1,1]){
         a.f(t,s*1.521,H+.011,0,.073,.016,5.572,pale);
         a.f(t,s*.517,H+.011,-2.758,1.041,.016,.078,pale);
         a.f(t,s*.467,H+.081,-2.135,.298,.152,.258,coal)
       }
       // Move the three cars occupying the through aisle into spare bays.
       const moved=south&&((row===0||row===2)&&i===6?8:row===4&&i===7?10:0);
       if(moved||(i*7+row*5)%11<3)b.parking.push([x,z,dir>0?PI:0,((moved||i)+row)%3])
     }
   }
   for(let z of [garageZ,-12.61,12.61,-garageZ]){
     for(let x of [-9.09,7.014,22.46]){
       const a=local(b,x,z,z>0?PI:0);
       const sign=a.p(0,'trim',0,-.784,0,.162,.669,2.063,coal);
       a.f(sign,.092,-.782,0,2.029,.621,.041,0xffffff,z<0?569:568,HPI);
       a.f(sign,-.092,-.782,0,2.029,.621,.041,0xffffff,568,-HPI);
       for(let s of [-1,1]){
         a.f(sign,0,-.359,s*.747,.051,.604,.045,coal);
         a.f(sign,-.493,H+.015,.502*s,1.384,.024,.162,yellow,4,.773*s);
       }
       a.f(sign,.247,H+.015,0,2.443,.024,.161,yellow)
     }
   }
   // Lower ramp. Leave enough clearance below the first-floor facade
   // for a car plus suspension travel and retain curbs along the slot.
   const {o,layer,L}=ramp(b,gate,garageZ,foot,garageZ,0,H,half*2,0x697179);
   b.entrance.garage=o;
   // The north lift shaft narrows the last metres of the west lane.
   // Align both lanes with the usable opening, leaving the shaft intact.
   layer(.009,south?-.47:0,L,.013,.084,0xffbd26,4);
   if(south){
     layer(.013,2.17,L,.017,.121,pale,4);
     f(o,-20.1,H+.018,garageZ-.47,7.8,.021,.09,0xffbd26,4);
     f(o,-20.1,H+.018,garageZ+2.17,7.8,.021,.12,pale,4)
   }
   for(let side of [-1,1]){
     for(let k=0;k<12;k++){
       const x=mix(gate,foot,(k+.5)/12),h=(k+1)/12*depth;
       const z=garageZ+side*(half+.071),lip=x< -32.36?.535:0;
       const t=p(0,'trim',x,(lip-h)*.5,z,(foot-gate)/12+.023,h+lip,.22,0x989898,48);
       f(t,x,lip-.119,z-side*.119,(foot-gate)/12+.023,.133,.044,(k&1)?coal:yellow);
       if(lip)f(t,x,lip+.031,z,(foot-gate)/12+.021,.078,.299,silver,5);
       for(let j=0;j<3;j++)f(t,x+(j-1)*.483,H*((k+.5)/12+(j-1)*.483/(foot-gate))+.012,garageZ+side*1.768,.044,.017,2.872,0x9ca0a3)
     }
     const leg=p(0,'trim',gate+.422,1.566,garageZ+side*(half+.051),.272,3.23,.277,coal,5);
     f(leg,gate+.422,.892,garageZ+side*(half+.051),.309,1.183,.306,yellow);
     for(let j=0;j<3;j++)f(leg,gate+.422,.553+.309*j,garageZ+side*(half+.051),.315,.164,.317,coal)
   }
   boardAt(b,0,gate+.422,3.422,garageZ,6.863,1.056,567,-HPI,coal);
   boardAt(b,0,-31.873,-.236,garageZ,3.912,.359,569,HPI,coal)
   if(south){southGarage(b,d);sync()}
 }
 function populate(b){
   if(!b.parking||b.parked)return;
   b.parked=true;
   let i=0;
   for(const [u,v,r,style] of b.parking){
     const [x,z]=worldPair(b,u,v);
     const c=addCar(x,z,r-b.rot,[0x438493,0xe5e5de,0xba432d,0x445473,0xf5bc43,0x292d37][i++%6],style,false,false);
     c.y=-depth;c.homeGarage=b
   }
 }
 function spawn(){
   // Remove only furniture obstructing the three approaches, once all
   // original park dressing has been built. Placed lots use their plot trim.
   for(const b of lots){
     if(!b.placed)for(const o of parts){
       if(o.b||o.dead||o.type==='pave'||o.w>9||o.d>9)continue;
       const x=o.x-b.x,z=o.z-b.z;
       if(b.southGate&&x> -50&&x< -6.9&&abs(z-southZ)<4.41||
         x> -49.45&&x< -31.9&&abs(z-garageZ)<4.27||
         x< -30.12&&x> -39.91&&abs(z)<20.3&&abs(z)>3.1)setHidden(o)
     }
     populate(b)
   }
 }
 function lobby(b,local,frame,cup,succulent){
   const d=local(b,-20.9,8.12,PI),{p,f,round}=d;
   // A deliberate gap behind the walnut backdrop leads to both stairs.
   const back=p(0,'wallInner',0,1.96,0,5.11,3.82,.169,0x604035,51);
   for(let j=-5;j<=5;j++){
     f(back,.461*j,1.948,.093,.452,3.802,.027,j%2?0x714631:0x64402d,51);
   }
   for(let j=0;j<19;j++){
     const a=PI*(j+.5)/19;
     f(back,2.419*cos(a),1.636+1.968*sin(a),.133,.437,.109,.187,coal,5,0,0,a+HPI)
   }
   for(let s of [-1,1]){
     f(back,2.409*s,.849,.131,.112,1.638,.152,coal,5);
     f(back,2.511*s,1.945,.137,.033,3.811,.046,brass,5);
     f(back,1.206*s,3.729,.52,2.311,.044,.094,cream,7)
   }
   f(back,0,2.304,.122,2.529,1.818,.037,0xffffff,584);
   const desk=p(0,'wallInner',0,.596,1.103,4.695,1.114,.669,0x865239,51);
   f(desk,0,.267,1.121,4.766,.439,.699,0x372822,51);
   f(desk,0,1.133,1.107,4.856,.106,.811,0x291f22,5);
   f(desk,0,.477,1.473,4.696,.028,.028,0xffb454,7);
   for(let j=0;j<6;j++)f(desk,1.837,.545+.075*j,1.449,.824,.026,.025,0xd4a479,5);
   for(let s of [-1,1]){
     f(desk,s*1.122,1.292,1.03,.687,.264,.082,0x29282b);
     f(desk,s*1.122,1.221,1.085,.231,.116,.057,0x414343);
     f(desk,s*1.122,1.305,1.076,.061,.052,.027,brass)
   }
   const front=frame(b,-20.9,7.019,PI);succulent(front,desk,-1.995,1.184,.013);cup(front,desk,.593,1.184,.047);
   for(let k=0;k<3;k++)f(desk,1.587+.172*k,1.325,1.173,.146,.299,.02,[0xf7ece1,0xa44932,0xdca143][k],4,0,-.201);
   const c=local(b,-16.045,7.906,PI);
   for(let j=-1;j<=1;j++){
     const x=1.164*j;
     const gate=c.p(0,'wallInner',x,.565,0,.221,1.064,1.361,coal,5);
     c.f(gate,x,.148,0,.261,.241,1.41,0x15181f);
     c.f(gate,x,1.062,0,.239,.195,1.411,0x27242c);
     c.f(gate,x,1.093,.718,.16,.041,.019,0x379dfa,7);
     c.f(gate,x,1.177,.417,.143,.028,.261,0x558192,5);
     c.f(gate,x,.587,.688,.174,.578,.025,0x444c55,5);
     // Park the open flap along the post so both lane centres admit a pedestrian.
        if(j<1)c.f(gate,x+.143,.649,-.128,.033,.721,.165,0xa1cdd3,6);
     if(!j){
       c.f(gate,x,1.313,-.129,.047,.354,.067,coal);
       c.f(gate,x,1.462,-.106,.229,.308,.079,pale);
       c.f(gate,x,1.473,-.053,.196,.253,.034,0xffffff,191);
       c.stop(gate,'checkin','D4 · 南楼闸机打卡',1.279,.558,1.948,1.086)
     }
   }
   // Holiday tree and baubles, modelled separately from the entrance glass.
   const a=local(b,-17.768,6.886),tree=a.p(0,'trim',0,.246,0,.593,.397,.551,0x992d29);
   for(let j=0;j<5;j++){
     const w=1.076-.158*j;
     a.round(tree,0,.687+.282*j,0,w,.404,w,j%2?0x255e41:0x387347);
     for(let k=0;k<6;k++){
       const v=k*PI/3+j*.425;
       a.f(tree,.51*w*sin(v),.722+.288*j,.51*w*cos(v),.094,.1,.095,(j+k)%3?0xd12931:0xffd772,(j+k)%3?4:7,v,0,.43)
     }
   }
   for(let k of [-1,1])a.f(tree,0,2.145,0,.105,.394,.098,yellow,7,0,0,k*.817)
 }
 function skin(g){
   const gr=g.createLinearGradient(0,0,512,0);
   gr.addColorStop(0,'#5e3929');gr.addColorStop(.48,'#84583e');gr.addColorStop(1,'#5f3825');
   g.fillStyle=gr;g.fillRect(0,0,512,512);g.lineJoin='round';g.lineWidth=4;
   for(let i=0;i<150;i++){g.fillStyle=i%2?'#2a1b1115':'#ffc4920d';g.fillRect((i*127)%513,0,2,512)}
   g.strokeStyle='#fff2ca';g.shadowColor='#ffbe77';g.shadowBlur=9;
   g.beginPath();g.roundRect(187,38,138,179,34);g.stroke();
   g.stroke(new Path2D('M198 147 L225 132 244 111 236 78 260 99 278 66 302 168 Q272 129 227 168 L200 170Z'));
   g.font='800 102px Arial';g.lineWidth=3.2;g.strokeText('LEGOU',256,309,424);
   g.fillStyle='#ffefcc';g.font='bold 31px Arial';g.fillText('G    A    M    E    S',256,394)
 }
 return {lots,at,inside,open,surface,approach,lobby,spawn,populate,skin,sync,reset,garageSkin,arms,parkingPins,garageLabel,limit:masks.value.length}
})();
