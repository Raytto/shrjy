// Compact rescue aircraft. A bright shroud and an open cabin read from either side.
function kite(){
 const p=[[-2.947,.38,.431,.269,.697,.438,.246],[-2.318,.976,1.038,.686,.762,.362,.004],
   [-1.512,1.116,1.179,.861,.721,.282,-.172],[.821,1.106,1.206,.887,.738,.143,-.221],
   [1.718,.786,.772,.521,.774,.287,.068]];
 hull(p,[gold,orange,carbon,orange],[orange,coral,orange,coral],navy);
 far(0,.696,-.225,2.392,1.628,3.667,orange);
 far(0,.669,-2.126,2.082,1.312,1.454,gold,5,0,.142);
 far(0,1.106,-2.228,2.014,.923,.752,pane,6,0,.522);
 far(0,1.021,3.184,.511,.493,3.922,navy,5,0,-.092);
 far(0,1.249,5.023,.31,1.632,1.159,orange,5,0,-.228);
 hullStrip=true;
 core(0,1.448,-.469,2.123,.235,2.614,gold);
 body(0,1.142,.572,2.178,.779,1.714,navy);
 body(0,1.073,1.432,1.59,.733,.365,orange,5,0,.15);
 body(0,1.549,-.509,2.171,.162,2.645,frost);
 body(0,1.681,.099,1.73,.274,1.827,orange);
 body(0,.668,-2.617,1.379,.228,.531,navy,4,0,.127);
 hullStrip=false;
 const glass=[[.492,.736,-2.868],[.932,.732,-2.367],[1.021,1.444,-1.763],[.813,1.517,-1.794]];
 face([glass[0],glass[3],[-.813,1.517,-1.794],[-.492,.736,-2.868]],fore,pane,6);
 hullStrip=true;
 beam([0,.721,-2.903],[0,1.534,-1.792],.093,.092,navy);
 beam([-.845,1.511,-1.791],[.845,1.511,-1.791],.096,.102,gold);
 hullStrip=false;
 body(0,.197,-2.257,.554,.439,.562,carbon,4,0,.104,0,hides);
 trim(0,.175,-2.557,.23,.047,.225,cyan,7,0,HPI,0,wheel);
 hullStrip=true;
 body(0,1.661,-1.064,.556,.143,.962,navy);
 hullStrip=false;
 body(0,1.894,-.03,.701,.207,.701,carbon,4,0,0,0,wheel);
 body(0,2.141,-.03,.236,.593,.244,silver,4,0,0,0,wheel);
 core(0,2.368,-.03,.684,.17,.668,gold,5,0,0,0,wheel);
 trim(0,2.47,-.03,.421,.095,.423,carbon,4,0,0,0,wheel);
 trim(0,1.724,1.292,.143,.396,.136,silver,4,0,-.283);
 body(0,1.158,1.643,.67,.382,.357,ink,58);
 const tail=[[1.262,.454,.528,.437,1.348,.955,.54],[2.104,.391,.439,.297,1.28,.988,.703],
             [4.45,.199,.215,.174,1.319,1.153,.987]];
 hull(tail,[frost,orange],[aqua,navy],navy);
 trim(0,1.135,2.147,.928,.122,.088,orange);
 hullStrip=true;
 body(0,1.224,3.877,2.372,.123,.656,navy,5,0,.066);
 body(0,1.205,5.011,.522,.324,.339,carbon,4,0,0,HPI,wheel);
 for(let j=0;j<14;j++){
    const a=TAU*j/14,y=1.204+.752*cos(a),z=5.011+.752*sin(a);
    const c=j===0||j===7?frost:j===1||j===6?gold:orange;
    body(0,y,z,.284,.194,.375,c,5,0,a);
    trim(0,1.204+.68*cos(a),5.011+.68*sin(a),.312,.083,.334,ink,4,0,a)
 }
 hullStrip=false;
 trim(0,1.742,4.276,.133,.489,.292,gold,5,0,.312);
 for(let k of both){
    const shell=glass.map(P=>[P[0]*k,P[1],P[2]]);
    face(shell,[k,.41,-.344],visor,6);
    beam(shell[0],shell[3],.046,.051,navy);
    hullStrip=true;
    beam(shell[1],shell[2],.106,.107,gold);
    hullStrip=false;
    beam(shell[2],[k*.95,1.431,-.161],.108,.12,navy,4,0);
    beam(shell[1],[k*1.115,.719,-1.319],.141,.149,gold);
    body(k*.652,.592,-2.661,.269,.193,.138,frost,7,k*.564,.044);
    body(k*1.068,.694,-.799,.153,.257,1.839,navy);
    body(k*1.029,1.096,-.34,.226,.884,.177,gold);
    body(k*1.094,1.071,.382,.081,.586,1.17,pane,6);
    body(k*1.092,1.098,1.084,.094,.802,.192,orange);
    trim(k*1.146,1.106,.339,.054,.622,.063,edge);
    trim(k*1.131,1.148,.632,.073,.044,.217,silver);
    trim(k*1.143,.754,.664,.094,.174,1.172,frost);
    trim(k*1.201,.746,.377,.026,.1,.309,navy);
    trim(k*.464,.842,-.446,.693,.676,.244,edge);
    body(k*.449,.665,-1.047,.689,.234,.905,ink);
    hullStrip=true;
    trim(k*.594,1.523,1.158,.457,.381,.805,edge,4,0,-.042);
    trim(k*.594,1.517,1.573,.39,.279,.071,ink,58);
    trim(k*.594,1.517,1.611,.288,.164,.031,aqua,7);
    hullStrip=false;
    for(let j=0;j<3;j++)trim(k*.714,1.818,.021+j*.214,.361,.097,.088,edge,4,.283*k);
    trim(k*.714,.907,1.663,.124,.204,.062,red,7);
    hullStrip=true;
    core(k*.928,-.56,.072,.156,.157,3.647,ink,4);
    body(k*.927,-.415,-1.967,.155,.157,.561,edge,4,0,.515);
    trim(k*.933,-.311,-2.179,.183,.175,.194,orange);
    hullStrip=false;
    for(let s of both){
       body(k*.828,-.245,s*.907,.136,.698,.167,edge,4,0,s*.226,k*.337);
       trim(k*.928,-.502,s*.997,.192,.147,.169,orange)
    }
    // Paired energy pods are visual only. Their glow responds to the existing game pulse.
    hullStrip=true;
    body(k*1.405,.371,-.201,.882,.159,1.311,navy,4,-k*.159);
    body(k*1.69,.476,-.252,.448,.512,1.322,carbon);
    hullStrip=false;
    body(k*1.695,.759,-.181,.224,.085,.982,gold,5,0,.041,0,dyn,k>0?3:9);
    hullStrip=true;
    trim(k*1.683,.489,.446,.362,.366,.116,edge,58);
    hullStrip=false;
    trim(k*1.973,.496,-.263,.041,.074,.751,mint,7,0,0,0,dyn,k>0?2:9);
    trim(k*1.692,.734,-.665,.338,.091,.09,frost,4,0,0,0,dyn,k>0?3:9);
    hullStrip=true;
    body(k*.928,1.291,3.825,.356,.235,.707,orange,5,0,.065);
    trim(k*1.083,1.347,3.84,.082,.362,.639,gold,5,0,.074);
    hullStrip=false;
    // Two forward-pointing checks remain legible from the portrait chase camera.
    for(let j=0;j<2;j++){
       const z=2.333+j*.427,h=1.305+.007*j;
       beam([0,h,z],[k*(.31-j*.037),h+.006,z+.181],.119,.041,navy,5,0);
       beam([0,h+.002,z+.112],[k*(.307-j*.037),h+.008,z+.293],.089,.044,frost,5,0)
    }
    beam([k*.458,1.124,1.479],[k*.212,1.158,4.422],.089,.102,gold);
    trim(k*.303,1.173,3.273,.071,.321,.11,frost,4,0,.323);
    trim(k*.291,1.18,3.513,.082,.285,.114,orange,4,0,.318);
    far(k*1.182,1.072,.133,.085,.616,1.567,navy,6)
 }
}
function rotor(c,s,hp,l,drive,n){
 drive=drive||!!c.motorPeople?.[0];
 const spin=s.phase,flash=drive?clamp(((c.shot||0)-1.26)*4):0;
 const pace=s.staff,low=hp<.29;
 for(let i=0;i<(l===2?2:4);i++){
    const a=spin+i*HPI;
    if(l===2){local(0,2.327,-.03,.294,.091,9.459,carbon,4,a);continue}
    const dx=sin(a),dz=cos(a),tilt=.018*(1-pace);
    if(!l&&typeof GaragePlus!=='undefined'){
       if(drive){
          if(pace>.294)streak(true,0,2.327,-.03,a,clamp((pace-.293)*1.414));
          glowAt(dx*4.74,2.342,dz*4.74-.03,.521,gold,.12+n*.219)
       }
       continue
    }
    local(dx*2.468,2.321-tilt*2.47,dz*2.468-.03,.263,.074,4.289,ink,4,a,tilt);
    local(dx*4.442,2.325-tilt*4.45,dz*4.442-.03,.284,.095,.484,i%2?gold:frost,5,a,tilt);
    if(!l){
       local(dx*.547,2.321,dz*.547-.03,.137,.124,.821,silver,5,a);
       local(dx*4.734,2.325-tilt*4.73,dz*4.734-.03,.263,.075,.183,orange,7,a,tilt);
       local(dx*3.914,2.319-tilt*3.91,dz*3.914-.03,.295,.087,.086,steel,4,a,tilt);
       if(drive)glowAt(dx*4.74,2.342,dz*4.74-.03,.521,gold,.12+n*.219)
    }
 }
 if(l===2)return;
 // Four swept vanes, with a continuous phase independent of main rotor wrap.
 const shaft=s.fan||0;
 for(let i=0;i<4;i++){
    const a=shaft+i*HPI,cy=cos(a),sy=sin(a);
    local(0,1.205+.36*cy,5.011+.36*sy,.119,.559,.116,i%2?steel:edge,4,0,a);
    if(!l)local(0,1.205+.55*cy,5.011+.55*sy,.132,.111,.121,i%2?gold:frost,5,0,a)
 }
 const beacon=sin(sim*7.93+s.seed)>.591&&!low;
 local(0,2.511,-.03,.143,.086,.143,beacon?red:brick,beacon?7:5);
 if(beacon&&!l)glowAt(0,2.562,-.03,.795,red,.737);
 for(let k of both){
    const on=hp>.33||k<0;
    const tint=k<0?red:cyan;
    local(k*1.138,1.342,3.877,.121,.092,.264,on?tint:soot,on?7:5);
    local(k*1.693,.468,-.932,.363,.109,.364,on?cyan:ink,on?7:4,0,HPI,0,wheel);
    if(!l){
       local(k*1.693,.468,-1.011,.216,.083+.146*flash,.214,on?frost:soot,on?7:4,0,HPI,0,wheel);
       if(on)glowAt(k*1.686,.466,-1.048,.871+flash*.884,cyan,n*.445+.119+flash*.442);
       if(on)glowAt(k*1.165,1.355,3.872,.642,tint,n*.842);
       if(on)glowAt(k*.657,.631,-2.706,1.451,warm,n*.628)
    }
 }
 if(l||!drive)return;
 head(-.438,1.148,-1.106,gold,c.motorPeople?.[0]||player,2,s.turn);
 if(c.passenger)head(.438,1.148,-1.106,gold,c.passenger,2,0);
 const wet=washLevel(c.x,c.z),weight=s.staff*clamp(1-(c.y-wet-1.2)/6.781);
 padDust(c,s);
 if(weight>.05&&wet>-.34){
    beginWater();
    for(let j=0;j<3;j++){
       const t=(sim*.916+j/3)%1;
       const R=1.924+t*3.797,w=.547+t*.542;
       const ripple=(1-t)*weight;
       let px=0,py=0,pz=0,xx=0,zz=0,alpha=0;
       for(let i=0;i<=24;i++){
          const a=i*TAU/24+sim*.37,dx=sin(a),dz=cos(a),v=sin(3*a+sim*1.779)+cos(5*a+sim*2.216);
          const r=R+.136*v,x=c.x+dx*r,z=c.z+dz*r,h=washLevel(x,z);
          const next=h<-.34?0:ripple*(1.083+.22*v),y=h+.062+.035*sin(5*a+sim);
          if(i&&alpha>0&&next>0)waterPatch(px,py,pz,xx,zz,t,alpha,x,y,z,dx*w,dz*w,t,next);
          px=x;py=y;pz=z;xx=dx*w;zz=dz*w;alpha=next;
          if(i%3===0&&next>.061)billboard(x,h+.161+.143*t,z,1.43+t,foam,next*.68,0,sim*.23+i,.41,.478)
       }
    }
    endWater();
 }
}


// A broad manta silhouette with faceted pearl panels, raised tip fins and twin blue fans.
function swift(){
 // Mirrored folded panels wrap around the original animated gear and lights.
 const pearl=0xc5ced4,ash=0x8996a1,slate=0x586877,graphite=0x344455;
 const p=[[-4.434,.045,.075,.03,.574,.511,.452],[-3.524,.32,.491,.211,.728,.491,.252],
   [-1.872,.604,.838,.461,.803,.417,.056],[-.535,.721,1.011,.608,.91,.419,-.079],
   [1.877,.668,.81,.496,.955,.481,-.128],[3.143,.332,.408,.28,.739,.441,.141]];
 hull(p,[slate,pearl,ash,pearl,ash],[slate,pearl,ash,ash,slate],graphite);
 far(0,.389,-.089,1.717,1.038,5.462,ash);
 far(0,.489,-2.755,1.083,.831,3.239,pearl,5,0,.062,0,hides);
 far(0,.951,-1.378,1.074,.739,2.132,0xffdb81,5,0,.062,0,hides);
 for(const s of both){
   const P=(x,y,z)=>[s*x,y,z],N=[s,0,0];
   // Broad clipped diamonds and short, separate forward planes.
   function sheet(a,b,c,d,tint,thickness){
     const lower=[a,b,c,d].map(([x,y,z])=>[x,y-thickness,z]);
     face([a,b,c],top,tint);face([a,c,d],top,ash);
     face(lower,bottom,slate);
     face([a,b,lower[1],lower[0]],[s,0,-1],pearl);
     face([b,c,lower[2],lower[1]],N,graphite);
     face([c,d,lower[3],lower[2]],aft,slate);
     beam(a,b,.052,.046,0xe0e6e7,5,1)
   }
   sheet(P(.716,.552,-1.196),P(4.024,.566,1.477),P(3.96,.578,2.116),P(.626,.561,2.107),pearl,.159);
   sheet(P(.491,.673,-2.151),P(2.067,.7,-1.077),P(2.022,.698,-.828),P(.68,.691,-1.047),0xbfc9d1,.112);
   face([P(1.298,.594,-.581),P(3.83,.601,1.471),P(3.12,.601,1.18)],top,slate);
   face([P(1.355,.599,-.302),P(2.691,.604,1.158),P(1.838,.604,1.993),P(1.344,.595,1.712)],top,0xa9b6c1);
   face([P(3.42,.595,1.417),P(4.016,.597,1.563),P(3.954,.6,2.105),P(3.618,.595,2.095)],top,graphite);
   beam(P(1.472,.592,1.876),P(3.581,.595,1.949),.035,.022,slate,5,0);
   beam(P(3.691,.611,1.629),P(3.932,.611,1.701),.077,.033,0x9ce7fa,5,0,s>0?2:9);
   beam(P(.911,.701,-1.817),P(1.803,.735,-1.183),.049,.042,slate,5,0);
   far(s*2.06,.446,.626,4.151,.251,1.746,pearl,5,-s*.603);
   far(s*1.182,.622,-1.339,1.695,.124,.593,ash,5,-s*.47);
   hullStrip=true;
   core(s*.923,.458,.913,.873,.859,3.337,slate);
   hullStrip=false;
   // Canted fins with silver caps and a tiny sky-blue accent.
   const a=P(.939,.831,.801),b=P(1.57,2.03,2.023),c=P(1.57,2.03,2.842),d=P(.939,.831,2.529);
   const back=[a,b,c,d].map(([x,y,z])=>[x-s*.123,y,z]);
   face([a,b,c,d],N,slate);face(back,[-s,0,0],ash);
   face([a,b,back[1],back[0]],[0,.32,-1],pearl);
   face([c,d,back[3],back[2]],aft,graphite);
   face([b,c,back[2],back[1]],top,pearl);
   beam(b,c,.151,.061,pearl,5,1);
   beam(P(1.447,1.818,1.848),P(1.447,1.818,2.747),.185,.101,pearl,5,0);
   beam(P(1.362,1.642,1.997),P(1.362,1.642,2.629),.177,.06,0x86ccdf,5,0,s>0?3:9);
   far(s*1.208,1.392,2.062,.188,1.478,1.05,slate,5,0,.526,-s*.433);
   far(s*.941,.451,2.89,.717,.634,.43,0x89c7fa,7)
 }
}
function flight(c,s,hp,l,drive,n){
 drive=drive||!!c.motorPeople?.[0];
 const boost=drive?clamp(abs(c.sp||0)/43.74):0;
 const bank=s.turn,rise=clamp((c.vy||0)/15,-1,1);
 const low=hp<.31;
 if(!l&&drive)head(0,1.089,-1.027,frost,c.motorPeople?.[0]||player,3,bank);
 for(let k of both){
    const on=k<0||!low,nav=k<0?red:cyan;
    local(k*3.989,.582,1.921,.131,.093,.373,on?nav:carbon,on?7:5,0,-.06);
    if(l===2)continue;
    const thrust=drive?(.033+.961*(s.ride?s.ride.thrust:boost))*(.93+.067*sin(sim*31+3*k)):0;
    const fire=on?(drive?0x94d6ff:0x40576c):soot;
    local(k*.941,.449,3.16,.712,.153,.709,fire,drive&&on?7:5,0,HPI,0,wheel);
    local(k*.941,.446,3.241,.463,.117,.474,on&&drive?foam:ink,on&&drive?7:4,0,HPI,0,wheel);
    local(k*2.698,.466,2.124,1.441,.124,.363,hp<.5&&k>0?soot:0x5f7183,5,-k*.03,.671*bank*k-.363*rise);
    if(!l){
       local(k*2.699,.528,2.169,1.056,.047,.229,hp<.5&&k>0?carbon:0x98aebc,5,-k*.03,.671*bank*k-.363*rise);
       local(k*1.5,2.035,2.827,.127,.119,.072,on?nav:soot,on?7:4);
       if(on){
          glowAt(k*4.022,.631,1.919,.931,nav,.19+.693*n);
          glowAt(k*1.51,2.058,2.842,.754,nav,.19+.539*n)
       }
    }
    if(on&&drive&&thrust>.091){
       streak(false,k*.941,.45,3.226,sim*22+3*k,thrust);
       local(k*.941,.451,3.313,.421,.413,.22+.611*thrust,frost,7,0,.021*rise,0,ridges);
       glowAt(k*.941,.456,3.643+thrust*.45,1.437+thrust*.716,0x7ec7ff,.201+thrust*.331+n*.147);
       if(boost>.41){
         const wake=clamp((boost-.411)*1.7),side=abs(bank)*.84+.22;
         for(let j=0;j<5;j++){
            const f=(j+((sim*5.714+k*.47)%1+1)%1)*.2;
            const drift=f*(.18+.49*abs(bank)),z=2.27+f*(3.49+boost*3.749);
            glowAt(k*(3.903+drift)+bank*f*f, .709+.333*f*rise,z,.198+.692*f,foam,wake*side*(1-f)*.552,0,.585)
         }
       }
    }
 }
 const gear=drive?s.ride?s.ride.gear:1-s.staff:1;
 if(gear>.044&&l<2){
    const h=gear,load=s.ride?.bump||0,roll=(c.trip||0)*6.037;
    const Y=.109-.323*h+.031*load;
    const stretch=.624+.376*h;
    for(let k of both){
       const X=k*(.718+.163*h),Z=1.873-.185*h;
       local(X,.113-.276*h+.029*load,Z,.161,.376,.387,steel,4,0,(1-h)*.748);
       local(X,Y,Z,.328*stretch,.183,.326*stretch,ink,4,0,0,HPI,wheel);
       if(!l){
          local(X+k*.092,Y,Z,.161*stretch,.056,.16*stretch,silver,5,0,0,HPI,wheel);
          local(X+k*.126,Y,Z,.029,.028,.142*stretch,edge,4,0,-roll)
       }
    }
    const z=-1.417-.256*h,steer=(s.ride?.turn||0)*-.23;
    local(0,.147-.213*h,z,.13,.444,.155,steel,4,0,-(1-h)*.85);
    local(0,.081-.315*h+.026*load,z,.289*stretch,.146,.287*stretch,ink,4,steer,0,HPI,wheel);
    if(!l&&drive&&h>.64){
       local(0,.056,z-.126,.19,.103,.056,warm,7);
       glowAt(0,.069,z-.17,.813,warm,.162+.43*n)
    }
 }
 if(!l&&drive)passSpray(c,s,boost)
}
