// Original compact electric tricycles. Chassis origin is the midpoint
// between axles, local -Z is forward. Tyres, fork and body rotate separately.
const TrikeArt=(()=>{
 const navy=0x192b38,rubber=0x182023,seat=0x362e2a,chrome=0xb2bec1,steel=0x647781,
       ivory=0xffedca,red=0xe4342c,gold=0xffae39,ink=0x10191f,sides=[-1,1];
 const body=M(),axis=M(),hub=M(),panel=M(),temp=M();
 let metal,glass,rubberRing,taper;
 function batches(){
   metal=new Batch(barrel,1152,true);
   rubberRing=new Batch(new T.TorusGeometry(.426,.074,7,22).rotateY(HPI),212,true);
   taper=new Batch(new T.CylinderGeometry(.46,.5,1,12),120,true);
   // Windshield and side lights use a single pass. The driver's view is
   // clear while the surrounding curved pillars and mirrors remain in view.
   glass=new Batch(cube,360,true,false,false,new T.MeshBasicMaterial({
     color:0xffffff,transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide}))
 }
 const box=(m,x,y,z,w,h,d,k,id=5,p=0,r=0,a=0)=>model(m,x,y,z,w,h,d,k,id,a,p,r);
 const drum=(m,x,y,z,w,h,d,k,p=0,r=0,id=5)=>model(m,x,y,z,w,h,d,k,id,0,p,r,metal);
 const pane=(m,x,y,z,w,h,d,p=0)=>model(m,x,y,z,w,h,d,0x598493,5,0,p,0,glass);
 function bar(m,x,y,z,X,Y,Z,w,k,h=w){
   const a=X-x,b=Y-y,c=Z-z;
   model(m,(x+X)/2,(y+Y)/2,(z+Z)/2,w,h,hypot(a,b,c)+.006,k,5,atan2(a,c),-atan2(b,hypot(a,c)))
 }
 function axle(c,lod,turn){
   const f=c.def,z=f.axle/2,h=f.r,t=f.tyre;
   const fork=axis.multiplyMatrices(body,trs(temp,0,0,-z,1,1,1,turn));
   for(let i=0;i<3;i++){
     const s=i===0?0:i===1?-1:1,m=i?body:fork;
     const x=s*f.track*.5,y=h+(c.susp?.[i?i+1:0]||0),u=i?z:0;
     if(lod===2){drum(m,x,y,u,h*2,t,h*2,rubber,0,HPI);continue}
     const phase=i&&c.freeWheelPhase!=null?c.freeWheelPhase:(c.wheels?.[i]?.phase??c.tyrePhase)||0;
     hub.multiplyMatrices(m,trs(temp,x,y,u,1,1,1,0,phase,0));
     model(hub,0,0,0,t/.148,2*h,2*h,rubber,4,0,0,0,rubberRing);
     drum(hub,0,0,0,h*1.46,t*.78,h*1.46,chrome,0,HPI);
     drum(hub,0,0,0,h*1.18,t*.83,h*1.18,steel,0,HPI);
     drum(hub,0,0,0,h*.62,t*1.07,h*.62,ink,0,HPI);
     if(!lod)for(let j=0;j<4;j++)box(hub,0,0,0,t*.91,.023,h*1.22,chrome,5,j*PI*.25);
     if(i){
       box(body,x,.582,z,t*1.81,.047,.46,c.color);
       for(const sign of sides)box(body,x,.511,z+sign*.24,t*1.76,.036,.199,c.color,5,sign*.78)
     }
   }
   drum(body,0,h,z,.097,f.track+.023,.097,ink,0,HPI);
   for(const s of sides){
     bar(fork,s*.096,h,0,s*.088,.82,.12,.043,steel);
     if(!lod)bar(fork,s*.096,h+.05,.012,s*.091,.516,.058,.062,chrome)
   }
   box(fork,0,h*2+.044,0,.196,.043,.34,c.color);
   for(const s of sides)box(fork,0,h*2-.008,s*.207,.191,.043,.142,c.color,5,.69*s)
 }
 function controls(c,taxi,lod){
   const h=taxi?1.007:1.055,z=taxi?-.813:-.851,m=body;
   bar(m,0,.51,-c.def.axle*.5+.075,0,h,z,.067,steel);
   box(m,0,h,z,.647,.049,.047,chrome);
   box(m,0,h+.045,z-.059,.206,.102,.122,ink,4,.21);
   box(m,0,h+.069,z+.009,.154,.055,.012,0x98efd9,7,.21);
   if(!lod)for(const s of sides){
     drum(m,s*.27,h,z,.069,.145,.069,rubber,0,HPI);
     bar(m,s*.205,h,z-.047,s*.327,h-.033,z-.092,.017,chrome);
     const x=taxi?.715:.514,y=taxi?1.239:1.314;
     bar(m,s*(taxi?.53:.228),h+.073,z-.104,s*x,y,z-.086,.021,ink);
     box(m,s*x,y,z-.089,.149,.111,.057,ink,4);
     box(m,s*x,y,z-.057,.124,.087,.012,0xc4d9e3)
   }
 }
 function occupants(c,taxi,lod,eye){
   const driver=c.motorPeople?.[0]||c.driver||(vehicle===c&&!(c.motorSeat>0)?player:null);
   if(driver&&!Takeover.leaving(c)&&!(eye&&driver===player)){
     const seat={driver:true,scale:.81,lod,legs:!lod,belt:0,wheel:c.turn||0};
     if(driver===c.driver&&typeof CityLife!=='undefined')CityLife.trikeSeat(c,driver,seat);
     People.chair(driver,body,0,taxi?.929:.965,-.395,seat)
   }
   if(!taxi)return;
   for(let i=1;i<=2;i++){
     const passenger=c.motorPeople?.[i]||(i===1?c.passenger:null);
     if(!passenger||eye&&passenger===player)continue;
     People.chair(passenger,body,i===1?.279:-.279,.932,.705,{scale:.755,lod,belt:0,legs:!lod})
   }
 }
 function cab(c,lod,eye){
   const m=body,coat=c.color,trim=coat===0xf3eee2?0xa9282a:ivory;
   box(m,0,.394,.174,1.206,.193,2.117,coat);
   box(m,0,.976,1.189,1.21,.129,.076,coat);
   box(m,0,.714,1.167,1.246,.428,.116,coat);
   box(m,0,.508,1.239,1.27,.111,.091,navy);
   box(m,0,.735,1.236,.367,.129,.024,0x176749);
   // One round centre lamp, flanking amber indicators and a short mudguard.
   box(m,0,.844,-.995,.944,.444,.374,coat,5,.167);
   box(m,0,.995,-1.169,.749,.085,.039,trim);
   drum(m,0,.865,-1.222,.281,.156,.281,chrome,HPI);
   drum(m,0,.865,-1.304,.221,.032,.221,0xffe6a2,HPI,0,7);
   for(const s of sides){
     box(m,s*.484,.815,-.892,.105,.493,.476,coat,5,.182,0,s*.222);
     drum(m,s*.344,.821,-1.202,.102,.064,.102,gold,HPI,0,7);
     box(m,s*.522,.797,1.238,.109,.212,.049,c.brake>0?0xff3b27:0xb72e25,7);
     box(m,s*.522,.932,1.238,.109,.045,.049,gold,7);
     bar(m,s*.486,1.01,-1.134,s*.521,1.729,-.83,.072,coat,.084);
     bar(m,s*.54,1.04,-1.139,s*.558,1.688,-.855,.021,ink);
     box(m,s*.579,1.343,1.124,.095,.78,.135,coat);
     box(m,s*.588,1.283,.102,.073,.904,.084,navy);
     box(m,s*.571,.978,.042,.081,.074,2.21,coat);
     box(m,s*.57,.341,.126,.145,.081,1.944,rubber);
     box(m,s*.57,.664,.953,.113,.496,.542,coat);
     // The rear door has its own latch and window. Only the driver's
     // door swings during the normal street takeover animation.
     for(const back of [false,true]){
       const len=back?.839:.921,start=back?.154:-.872;
       const angle=!back&&s<0&&!eye?clamp(c.door||0,0,1.39)*s:0;
       panel.multiplyMatrices(m,trs(temp,s*.604,0,start,1,1,1,angle));
       box(panel,0,.728,len/2,.062,.508,len,coat);
       box(panel,s*.035,.847,len/2,.015,.057,len-.012,trim);
       box(panel,s*.038,.594,len/2,.019,.074,len-.071,navy);
       box(panel,s*.047,.938,len-.142,.038,.033,.15,ink);
       box(panel,0,1.018,len/2,.067,.048,len,navy);
       box(panel,0,1.36,len-.018,.051,.698,.04,navy);
       if(!eye)pane(panel,0,1.36,len*.494,.018,.637,len-.034)
     }
   }
   if(!eye){
     pane(m,0,1.371,-.99,.985,.765,.017,.396);
     pane(m,0,1.359,1.149,1.066,.631,.025);
     bar(m,-.359,1.073,-1.153,.126,1.204,-1.097,.023,ink);
     bar(m,.126,1.204,-1.097,.281,1.086,-1.147,.022,ink)
   }
   // Rounded eaves, overhanging visor and an amber taxi beacon.
   box(m,0,1.714,.102,1.253,.118,2.267,trim);
   box(m,0,1.783,.116,1.057,.077,2.064,trim);
   box(m,0,1.693,-1.046,1.196,.058,.223,trim,5,-.086);
   box(m,0,1.66,-1.154,1.197,.035,.028,navy);
   box(m,0,1.843,-.428,.452,.094,.177,navy);
   box(m,0,1.914,-.428,.398,.084,.159,gold,7);
   if(!lod)for(let i=-2;i<=2;i++)box(m,.067*i,1.854,-.521,.035,.055,.009,ivory);
   box(m,0,.707,.686,1.108,.144,.425,seat);
   box(m,0,.934,.935,1.104,.427,.106,seat,5,.083);
   box(m,0,.704,-.372,.591,.138,.419,seat);
   if(!(eye&&!(c.motorSeat>0)))box(m,0,.923,-.125,.56,.456,.097,seat,5,.057);
   if(!lod)for(const s of sides)box(m,s*.535,.461,-.068,.157,.038,1.138,chrome)
 }
 function cargo(c,lod){
   const m=body,k=c.color;
   bar(m,0,.306,-.96,0,.424,1.278,.177,navy);
   box(m,0,.365,-.531,.818,.083,.844,rubber);
   box(m,0,.543,-.388,.656,.321,.49,steel);
   box(m,0,.743,-.383,.716,.136,.47,seat);
   box(m,0,.953,-.13,.711,.331,.113,seat);
   box(m,0,.837,-.94,.48,.328,.168,k,5,.236);
   drum(m,0,.912,-1.108,.235,.188,.235,navy,HPI);
   drum(m,0,.912,-1.211,.181,.049,.181,ivory,HPI,0,7);
   box(m,0,.572,.702,1.289,.137,1.531,k);
   if(!lod&&abs(c.roll||0)>.57){
     // Leaf springs, differential and battery straps exposed in a rollover.
     for(const s of sides){
       box(m,s*.407,.47,.711,.066,.089,1.44,steel);
       box(m,s*.362,.386,.829,.091,.069,.838,navy,5,.044);
       for(const t of sides)box(m,s*.362,.428,.822+t*.37,.124,.136,.061,chrome);
       box(m,s*.245,.316,-.52,.045,.037,.84,steel)
     }
     for(const z of [.126,.474,1.269])box(m,0,.465,z,1.12,.081,.061,navy);
     drum(m,0,c.def.r,c.def.axle*.5,.241,.237,.236,steel,0,HPI);
     bar(m,.346,.328,-.52,.398,.364,.45,.034,red)
   }
   box(m,0,.646,.702,1.194,.037,1.475,steel);
   for(const s of sides){
     box(m,s*.622,.845,.702,.046,.422,1.558,k);
     box(m,s*.632,1.059,.702,.057,.042,1.562,chrome);
     box(m,s*.643,.637,.702,.026,.04,1.565,navy);
     box(m,s*.378,.411,1.398,.281,.106,.072,red,7);
     box(m,s*.31,.817,-1.047,.093,.073,.071,gold,7);
     if(!lod)for(const z of [.026,.411,.811,1.218,1.449]){
       box(m,s*.651,.848,z,.028,.38,.043,steel);
       box(m,s*.667,.757,z,.009,.059,.039,ivory,7)
     }
   }
   box(m,0,.846,1.465,1.26,.428,.047,k);
   box(m,0,.851,-.051,1.235,.397,.051,k);
   for(const s of sides){
     box(m,s*.531,.946,-.056,.047,.668,.041,navy);
     box(m,s*.491,.851,1.496,.056,.431,.041,steel);
     box(m,s*.243,.815,1.493,.379,.071,.021,red);
     box(m,s*.25,.639,1.516,.118,.076,.039,navy)
   }
   box(m,0,1.28,-.052,1.141,.049,.051,steel);
   box(m,0,.4,1.465,.271,.133,.048,0x226c53)
 }
 // One coherent load follows the driver through a lease, a takeover and
 // parking. During packing the crates, table and straps appear in sequence.
 function luggage(c,lod){
   const k=c.cargo||StreetTrikes.payload(c.motorId||c.streetId),u=clamp(c.cargoLevel??1);
   if(!u)return;
   const m=body,tone=[0,0x327e68,0xc68529,0xc54c31,0x46878e][k]||0x46878e;
   if(u>.07)for(let i=0;i<2;i++){
     if(i&&u<.28)break;
     const x=i?.277:-.276,z=.416;
     box(m,x,.898,z,.515,.445,.728,i?0xcda87a:tone);
     box(m,x,1.117,z,.525,.053,.74,i?0xe5c898:ivory);
     if(!lod)box(m,x,1.15,z,.054,.014,.745,seat)
   }
   if(u<.4)return;
   // Folded worktop, two hinges, and a strapped umbrella behind the seat.
   box(m,0,.861,1.107,1.037,.284,.466,0xaa8356);
   for(const z of [.946,1.284])box(m,0,1.031,z,.991,.044,.04,chrome);
   if(u<.58)return;
   if(k===1){
     for(let i=0;i<3;i++){
       box(m,0,1.08+i*.089,1.104,.927,.063,.431,0xa97945);
       if(!lod)for(const s of sides)box(m,s*.406,1.111+i*.089,1.104,.04,.025,.392,navy)
     }
     drum(m,.276,1.283,.396,.248,.272,.248,steel);
     drum(m,.276,1.431,.396,.25,.051,.25,ink)
   }else if(k===2){
     box(m,0,1.121,1.091,1.063,.143,.524,0xf0e5c8);
     for(const x of [-.383,.343])box(m,x,1.222,1.094,.063,.072,.527,tone);
     drum(m,.247,1.205,.395,.36,.133,.36,0xb46128);
     bar(m,.397,1.209,.396,.54,1.268,.228,.046,seat)
   }else if(k===3){
     box(m,.27,1.238,.411,.511,.181,.64,steel);
     for(const z of [.262,.541])drum(m,.272,1.359,z,.269,.074,.269,ink);
     drum(m,-.24,1.195,1.124,.396,.308,.394,ivory);
     drum(m,-.24,1.36,1.124,.391,.044,.394,tone)
   }else{
     for(let i=0;i<2;i++){
       const x=i?.266:-.266,z=i?.445:1.108,h=i?1.328:1.188;
       drum(m,x,h,z,.437,.365,.437,chrome);
       drum(m,x,h+.195,z,.45,.039,.45,steel);
       box(m,x,h+.231,z,.129,.054,.055,ink)
     }
   }
   if(u<.8)return;
   drum(m,-.272,1.309,.399,.165,1.047,.165,tone,HPI);
   drum(m,-.27,1.308,.624,.043,1.529,.043,0x946a41,HPI);
   for(const z of [.188,.674])drum(m,-.272,1.309,z,.176,.046,.176,ivory,HPI);
   for(const s of sides){
     const end=s*.508;
     bar(m,end,.714,1.50,s*.154,1.446,.558,.024,0x66442b);
     bar(m,s*.154,1.446,.558,end,1.07,-.037,.024,0x66442b)
   }
 }
 function distant(c,taxi,lod){
   const m=body,paint=c.color;
   box(m,0,.614,.084,1.219,.512,2.211,paint);
   if(taxi){
     box(m,0,1.239,.079,1.164,.85,2.136,0x284654);
     box(m,0,1.707,.034,1.298,.136,2.328,ivory);
     box(m,0,1.831,-.424,.403,.129,.166,gold,7);
     for(const side of sides)box(m,side*.57,1.224,.142,.085,.822,.114,paint)
   }else{
     box(m,0,.923,.724,1.253,.328,1.434,paint);
     if(c.cargoLevel!==0)box(m,0,1.215,.641,1.04,.337,1.261,0xbc986c);
     if(c.driver||c.motorPeople?.[0]||c===vehicle)box(m,0,1.205,-.401,.446,.707,.338,0x465868)
   }
   drum(m,0,.793,-1.113,.223,.17,.223,ivory,HPI,0,7)
 }
 function draw(c){
   if(c.dead)return;
   if(!metal)batches();
   const taxi=c.style===37,hero=c===vehicle,eye=hero&&!viewer&&!director&&modeCam===1;
   const range=(camera.position.x-c.x)**2+(camera.position.z-c.z)**2+(camera.position.y-c.y)**2;
   const lod=hero?0:range>104**2||dyn.mesh.count>dyn.cap-245||metal.mesh.count>metal.cap-42?2:range>38**2?1:0;
   trs(body,c.x,Tyres.bodyY(c)+(c.heave||0),c.z,1,1,1,-c.a,c.pitch||0,c.roll||0);
   axle(c,lod,clamp(c.turn||0,-.62,.62));
   if(lod===2){distant(c,taxi,lod);return}
   if(taxi)cab(c,lod,eye);else{cargo(c,lod);luggage(c,lod)}
   controls(c,taxi,lod);occupants(c,taxi,lod,eye)
 }
 return {draw}
})();
