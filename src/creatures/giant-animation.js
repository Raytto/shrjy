// Challenge silhouettes use metres. Only explicitly promoted bosses use
// these models. Small street creatures and the sky encounter keep their rigs.
const GiantArt=(()=>{
 const species={
   web:{height:11.4,radius:5.27,pace:3.19,stride:4.25,entry:25,reach:10.71,stop:9.57},
   moth:{height:14.8,radius:5.71,pace:4.09,stride:7.5,entry:35,reach:28,stop:20.1,air:5.21},
   ram:{height:17.2,radius:7.36,pace:4.33,stride:6.8,entry:43,reach:31,stop:20.12},
   shell:{height:22.4,radius:9.17,pace:3.26,stride:8.42,entry:46,reach:20.6,stop:16.9},
   // The map's China–Europe Centre cloud tower is 192 m high.
   king:{height:96,radius:30.6,pace:7.16,stride:28,entry:118,reach:92,stop:59}
 };
 const size=k=>species[k].height/fauna[k][3];
 const profile=(k,s)=>species[k]&&abs(s-size(k))<.0001?species[k]:null;
 const BALL=0,TAPER=1,TIP=2,HOOP=3,BLOCK=4,FACET=5;
 const poses=new WeakMap(),root=M(),world=M();
 let batches;
 // A negative colour is an emissive accent. Only the exterior pieces
 // receive a hit shape. The central jewels use the second hit channel.
 function pose(n){
   let obj=poses.get(n);
   if(!obj){obj={parts:[],pads:[],aim:V()};poses.set(n,obj)}
   const warning=n.wind>0?n.wind/n.windTotal:0;
   if(obj.time===sim&&obj.walk===n.walk&&obj.warning===warning&&obj.phase===n.phase&&obj.hurt===n.hurt&&obj.molt===n.molting&&obj.dash===n.turn)return obj;
   obj.time=sim;obj.walk=n.walk;obj.warning=warning;obj.phase=n.phase;obj.hurt=n.hurt;obj.molt=n.molting;obj.dash=n.turn;
   const h=n.height,blink=n.hurt>.067,t=sim+n.id*.311,breath=sin(t*1.62);
   let count=0,feet=0;
   function part(type,x,y,z,w,H,d,c,hit=1,a=0,p=0,r=0){
     const o=obj.parts[count]||(obj.parts[count]={m:M()});
     ++count;
     o.type=type;o.color=c<0?-c:blink?0xeab993:c;o.lit=c<0?7:0;o.hit=hit;
     o.w=w*h;o.h=H*h;o.d=d*h;
     trs(o.m,x*h,y*h,z*h,o.w,o.h,o.d,a,p,r);
     return o
   }
   const oval=(...args)=>part(BALL,...args),stone=(...args)=>part(FACET,...args);
   const panel=(...args)=>part(BLOCK,...args);
   // A tapered limb follows the line between its two moving joints.
   function limb(x,y,z,u,v,w,width,c,type=TAPER,hit=1,depth=width){
     const dx=u-x,dy=v-y,dz=w-z;
     return part(type,(x+u)/2,(y+v)/2,(z+w)/2,width,hypot(dx,dy,dz)+width*.053,depth,c,hit,atan2(dx,dz),atan2(hypot(dx,dz),dy))
   }
   function disc(x,y,z,r,c,a=0,p=0){
     part(HOOP,x,y,z,r,r,r,c,0,a,p)
   }
   function foot(x,y,z){
      const v=obj.pads[feet]||(obj.pads[feet]=V());
      v.set(h*x,h*y,h*z);feet++
   }
   function target(x,y,z){obj.aim.set(x*h,y*h,z*h)}
   const ink=0x101626,bronze=0xae612d,gold=0xffbc46,ivory=0xffdda1,ember=-0xff6831;
   const charge=sin(PI*warning),sway=sin(n.walk),bounce=abs(sway);
   function crest(x,y,z,width,height){
     for(let i=-2;i<=2;i++){
       const k=i/2,u=x+k*width*.5,tip=y+height*(1-.37*abs(k));
       limb(x+k*width*.34,y,z,u,tip,z-.031,.041,gold,TIP);
       stone(u,tip,z-.031,.024,.035,.026,-0xffef95,0)
     }
     oval(x,y,z,width*.85,.046,width*.612,bronze)
   }
   function weaver(){
     // Four alternating pairs lift independently. The outer tarsi are
     // 17.7 m apart before their rounded tips, for an 18 m spread.
     const dark=0x231832,violet=0x553075,silk=0x9e4cc2,gem=warning?ember:-0xff5cb3;
     const pounce=warning?sin((1-warning)*PI*.81):0;
     const v=.473+.01*breath+.015*bounce+.04*charge-.084*pounce,z=.336+.153*pounce;
     oval(0,v+.12,-.216,.713,.569,.727,dark);
     oval(0,v+.171,-.23,.678,.515,.651,violet);
     oval(0,v,.153,.625,.431,.561,dark);
     stone(0,v+.041,z,.61,.44,.438,violet);
     crest(0,v+.361,-.192,.274,.148);
     for(let i=-1;i<=1;i++)limb(i*.061,v+.173,z+.061,i*.139,v+.311-.022*abs(i),z+.119,.063,gold,TIP);
     for(const s of [-1,1]){
       for(let j=0;j<4;j++){
         const q=n.walk+PI*(j+(s<0?1:0)),lift=max(0,sin(q)),f=(j-1.5)*.312;
         const knee=s*(j===0||j===3?.535:.633),hp=v+.167+.054*lift+.038*cos(q);
         const toe=s*(j===0||j===3?.606:.775),fy=.001+.132*lift,fz=f*1.362+.102*cos(q);
         const u=.248*s,m=f*.697,shin=toe*.915,ankle=.172+fy;
         limb(u,v-.011,m,knee,hp,f,.139,violet);
         limb(u,v+.012,m,knee*.99,hp+.03,f,.079,silk,TAPER,0);
         stone(knee,hp,f,.143,.136,.14,dark);
         oval(knee,hp+.026,f,.117,.108,.123,silk);
         limb(knee,hp,f,knee*1.076,hp+.122,f-.058,.059,ivory,TIP);
         limb(knee,hp,f,shin,ankle,fz,.115,dark);
         limb(knee+.012*s,hp-.023,f+.063,shin+.013*s,ankle+.043,fz+.042,.017,gem,TAPER,0);
         limb(shin,ankle+.024,fz,shin,ankle+.069,fz,.106,bronze);
         oval(shin,ankle,fz,.086,.081,.082,violet);
         limb(shin,ankle,fz,toe,fy,fz+.042,.074,gold,TIP);
         foot(toe,fy,fz+.042)
       }
       // Velvet ridges, paired fangs and six luminous eyes.
       for(let j=0;j<4;j++){
         const x=s*(.119+.054*sin(.8*j)),w=-.392+j*.114;
         oval(x,v+.382,w,.084,.047,.054,j%2?silk:gem,0,0,0,-s*.29)
       }
       const jaw=.116+.047*charge;
       stone(jaw*s,v-.122,z+.153,.145,.166,.169,dark);
       limb(jaw*s,v-.145,z+.186,.18*s,v-.242,z+.224,.089,bronze);
       limb(.18*s,v-.242,z+.224,.079*s,v-.302,z+.263,.078,ivory,TIP);
       for(let j=0;j<3;j++){
         const x=s*(.092+j*.082),y=v+.062+j*.048,d=z+.204-.051*j,r=.127-.031*j;
         oval(x,y,d,r*1.37,r*1.31,r*.8,dark);
         oval(x,y,d+.032,r,r,r*.804,gem,2);
         oval(x-.011*s,y+.017,d+.032+r*.365,r*.278,r*.293,r*.231,-0xffffd9,0)
       }
     }
     oval(0,v+.187,z+.137,.102,.117,.071,gem,2);
     target(0,v+.069,z+.196)
   }
   function lantern(){
     const deep=0x151633,rim=0xb75b19,amber=0xf7a222,sun=0xffdf84,spark=warning?ember:-0x7dffff;
     const beat=sin(t*8.3),v=.478+.023*breath+.033*charge;
     oval(0,v+.04,-.069,.495,.498,.701,deep);
     oval(0,v,-.421,.48,.472,.677,amber);
     for(let i=0;i<3;i++)oval(0,v,-.244-i*.174,.487-i*.046,.483-i*.047,.171,deep);
     limb(0,v,-.666,0,v-.184,-.986,.18,rim,TIP);
     for(const s of [-1,1]){
       // A leading edge and three overlapping, veined vanes per wing.
       for(let j=0;j<3;j++){
         const z=.161-.218*j,u=s*(1.151-.176*j),y=.766-.261*j+beat*(.283-.064*j),w=-.041-.382*j;
         const H=v+.105-j*.062,root=s*.149;
         limb(root,H,z,u,y,w,.449-j*.045,deep,BALL,1,.178);
         limb(root,H+.014,z+.043,u*.984,y+.021,w+.056,.359-.042*j,j?amber:sun,BALL,1,.135);
         limb(root,H+.044,z+.076,u*.98,y+.029,w+.071,.057,rim,TAPER,0);
         for(let k=1;k<=3;k++){
           const f=.085+k*.188,b=f+.088;
           limb(mix(root,u,f),mix(H,y,f)+.036,mix(z,w,f)+.072,mix(root,u,b),mix(H,y,b)-.06,mix(z,w,b)+.174,.019,rim,TAPER,0)
         }
         // Gold capillaries run down the dark underside of each wing.
         for(let k=0;k<2;k++){
           const b=k*.528+.213;
           const a=k?.502:.081;
           const m=k?.873:.504;
           limb(mix(root,u,a),mix(H,y,a)-.077,mix(z,w,a)+.072,
                mix(root,u,m),mix(H,y,m)-.091,mix(z,w,m)+.072,.036,amber,TAPER,0);
           limb(mix(root,u,b),mix(H,y,b)-.091,mix(z,w,b)+.073,
                mix(root,u,b+.096),mix(H,y,b+.096)-.068,mix(z,w,b+.096)+.179,.022,sun,TAPER,0)
         }
         oval(u*.887,y*.89+H*.11-.036,w+.083,.127,.141,.121,spark,0)
       }
       for(let i=0;i<3;i++){
         const z=.228-i*.214,X=(.291+i*.034)*s,h=.175+.04*sin(t*3+i);
         limb(.124*s,v-.063,z,X,h,z+.162,.066,deep);
         limb(X,h,z+.162,X*.677,.041,z+.302,.046,gold,TIP)
       }
     }
     stone(0,v+.014,.32,.64,.556,.492,rim);
     oval(0,v+.07,.351,.629,.471,.476,amber);
     for(const s of [-1,1]){
       oval(.199*s,v+.042,.524,.279,.353,.178,deep,1,0,0,-s*.272);
       oval(.201*s,v+.051,.575,.187,.258,.143,spark,2,0,0,-s*.276);
       for(let i=0;i<3;i++)panel(.201*s,v-.011+.058*i,.645,.138,.009,.016,deep,0,0,0,-s*.271);
       limb(.139*s,v+.227,.303,.263*s,.963,.476,.032,deep);
       oval(.263*s,.963,.476,.069,.069,.069,spark,0);
       limb(.087*s,v-.117,.543,.046*s,v-.213,.626,.098,ivory,TIP)
     }
     crest(0,v+.278,.349,.281,.151);
     target(0,v+.048,.48)
   }
   function charger(){
     const deep=0x321a2d,plate=0xac382c,copper=0xdb6336,ash=0x53313c,hot=warning||n.turn?ember:-0xffbd42;
     const lean=charge*.096+(n.turn?.061:0);
     const v=.491+.012*breath+.019*bounce;
     oval(0,v,-.075,.736,.623,1.156,deep);
     oval(0,v+.096,.086,.75,.644,.82,plate);
     stone(0,v+.111,-.295,.662,.51,.613,ash);
     for(const s of [-1,1]){
       for(let j=0;j<2;j++){
         const u=(j?.25:.237)*s,z=j?.298:-.418;
         const f=n.walk+PI*(j+(s===1?1:0)),step=.113*max(0,sin(f)),w=z+.13*cos(f);
         const knee=z+(j?-.122:.111)+.066*cos(f),height=.267+step*.634;
         limb(u,v-.006,z,u,height,knee,.281,ash);
         stone(u,height,knee,.227,.212,.238,deep);
         limb(u,height,knee,u,.114+step,w,.199,copper);
         limb(u,.126+step,w,u,.168+step,w,.248,gold);
         stone(u,.089+step,w,.269,.171,.318,deep);
         for(const k of [-1,1])stone(u+.063*k,.067+step,w+.081,.118,.126,.207,bronze);
         foot(u,step,w)
       }
       stone(.31*s,v+.071,.197,.319,.468,.453,copper,1,0,.277,s*.218);
       for(let i=0;i<4;i++){
         const z=.06-i*.113;
         limb(.29*s,v+.184,z,.36*s,v-.083,z+.119,.037,hot,TAPER,0)
       }
       limb(.24*s,v+.127,.286,.551*s,v+.252-lean,.449,.185,bronze);
       limb(.551*s,v+.252-lean,.449,.608*s,v+.368-lean,.673,.154,ivory,TIP)
     }
     const y=v+.011-lean;
     stone(0,y,.473,.637,.563,.573,plate);
     stone(0,y+.042,.532,.543,.393,.567,copper);
     oval(0,y-.093,.689,.511,.243,.357,deep);
     for(const s of [-1,1]){
       stone(s*.167,y+.062,.722,.233,.148,.143,deep,1,.61*s,0,s*.27);
       oval(s*.176,y+.049,.766,.146,.062,.079,hot,2,.617*s,0,s*.334);
       oval(s*.162,y+.049,.801,.019,.046,.018,ink,0,.617*s);
       limb(s*.097,y+.059,.805,s*.31,y+.196,.643,.092,deep,TIP);
       limb(s*.11,y+.091,.798,s*.296,y+.211,.647,.064,gold,TIP);
       stone(s*.117,y-.095,.843,.133,.081,.061,ash,1,.411*s);
       oval(s*.113,y-.095,.86,.087,.046,.054,ink,0,.411*s);
       stone(s*.211,y-.141,.693,.107,.084,.129,copper);
       limb(s*.216,y-.136,.721,s*.299,y-.034,.889,.076,ivory,TIP);
       limb(s*.116,y-.211,.761,s*.269,y-.097,.669,.055,bronze,TIP)
     }
     limb(0,y+.063,.688,0,y+.281,.972,.236,ivory,TIP);
     limb(0,y+.077,.69,0,y+.279,.959,.127,hot,TIP,0);
     for(let j=0;j<6;j++){
       const h=v+.317-.026*j,z=.321-j*.16;
       limb(0,h-.093,z,0,min(.986,h+.171),z-.161,.14,j%2?bronze:gold,TIP)
     }
     crest(0,y+.262,.47,.298,.141);
     target(0,y+.077,.631)
   }
   function bell(){
     const king=n.kind==='king',rage=n.phase===2,glint=n.molting>0&&sin(t*13)>.28;
     const deep=king?0x101c31:0x291f34,rim=king?0x244767:0x62304d;
     const shell=king?(rage?0xab3944:0x17607a):0x9f3e56;
     const edge=king?(rage?0xdd6e38:0x318da3):0xe15840;
     const gilt=king?0xe6a64e:0xf49532;
     const lava=glint?-0xffedb2:(warning||rage?ember:king?-0x48f4ff:-0xffb137);
     const pulse=sin(t*2.77)*.003;
     const v=(king?.487:.44)+.006*breath+.012*bounce;
     const width=king?.645:.922,depth=king?.49:.708;
     const shoulder=king?.253:.396;
     const drum=king?.274:.394;
     // Alternating banks of legs brace the raised shell. Each toe supplies
     // the same animated ground contact used by the collapse simulation.
     for(const s of [-1,1])for(let j=0;j<4;j++){
       const q=n.walk+PI*(j+(s<0?1:0)),up=max(0,sin(q)),stride=cos(q);
       const z=(j-1.5)*depth*.293,x=shoulder*.718*s;
       const u=(king?.352:.555)*s*(1+.087*sin(j)+.036*stride);
       const k=v-.118+.07*up+.024*sin(j),w=z*1.384+.023*stride;
       const fx=(king?.468:.729)*s*(1+.066*cos(j*1.8));
       const fy=.014+up*(king?.082:.113),fz=z*1.881+.069*stride;
       const heel=fy+.111,ax=fx*.945,az=fz-.042;
       limb(x,v-.064,z,u,k,w,.136,deep);
       limb(x,v-.011,z,u,k+.036,w,.125,shell);
       stone(u,k,w,.138,.141,.169,rim);
       limb(u,k+.048,w,u*1.138,k+.124,w-.077,.091,gilt,TIP);
       limb(u,k,w,ax,heel,az,.141,deep);
       limb(u+.019*s,k,w+.022,ax+.012*s,heel+.024,az+.023,.108,shell);
       limb(u+.059*s,k-.013,w+.028,ax+.037*s,heel+.042,az+.034,.013,lava,TAPER,0);
       oval(ax,heel,az,.093,.098,.109,rim);
       limb(ax,heel,az,fx,fy,fz,.098,gilt,TIP);
       stone(fx,fy+.013,fz,.079,.061,.114,deep);
       if(king){
         // The greaves have a luminous outer seam. The split tips lead the
         // foot as the ankle rolls over the debris, staying at ground level.
         const t=.697,x=mix(u,ax,t),y=mix(k,heel,t),z=mix(w,az,t);
         limb(x,y-.021,z,x,y+.027,z,.142,gilt);
         limb(x,y-.011,z,x,y+.005,z,.143,lava,TAPER,0);
         limb(u+.019*s,k-.05,w+.091,x+.017*s,y,z+.074,.016,lava,TAPER,0);
         stone(u+.047*s,k+.008,w+.058,.111,.103,.107,edge);
         for(const q of [-1,1]){
           const x=fx+q*.021;
           limb(x,fy+.027,fz+.016,x+.008*q,fy-.009,fz+.085,.042,gilt,TIP)
         }
       }
       foot(fx,fy,fz)
     }
     // The ribbed lower bell and flared upper mantle have separate shells.
     oval(0,v-.059,-.017,width*.847,.339,depth*.886,deep);
     oval(0,v+.043,-.025,width,.475,depth,shell);
     oval(0,v+.117,-.033,width*.902,.414,depth*.936,rim);
     for(let j=0;j<5;j++){
       const y=v-.174+.048*j,r=width*(.512+j*.071),z=drum*.251+j*.012;
       oval(0,y,z,r,.097,depth*.529,deep);
       oval(0,y+.023,z+.002,r*1.024,.061,depth*.527,j===1||j===4?gilt:shell)
     }
     if(king){
       // A heavy, swinging bronze bell stands out in silhouette from below.
       const z=.134+.039*cos(n.walk),h=.173+.024*bounce,x=.029*sway;
       limb(0,v-.137,.106,x,h,z,.109,rim);
       limb(x,h,z,0,v-.17,.105,.227,bronze);
       disc(x,h,z,.232,gilt,0,PI/2);
       disc(x,h+.032,z-.01,.208,lava,0,PI/2);
       disc(x,h+.069,z-.018,.186,gilt,0,PI/2);
       stone(1.33*x,h-.043,z+.027,.091,.117,.091,gilt);
       oval(1.33*x,h-.041,z+.061,.037,.048,.037,lava,0)
     }
     for(const s of [-1,1]){
       for(let j=0;j<5;j++){
         const x=s*width*(.188+j*.057),y=v+.223-j*.025,z=-.112+j*.041;
         stone(x,y-.088,z,.164,.287,.264,j%2?rim:shell,1,0,.262,-s*.379);
         limb(x,y,z,x+s*.104,y+.117-j*.017,z-.041,.076,j%2?edge:gilt,TIP);
         limb(x+s*.009,y-.028,z+.110,x+s*.044,y+.015,z+.119,.014,lava,TAPER,0)
       }
       // Giant articulated claws have a luminous cutting edge and two
       // curved halves. Their open centre remains a gap in the hit volumes.
       const lift=.172*charge+.028*sin(t*1.56+s);
       const x=s*(king?.455:.737),y=v-.012+lift,z=king?.297:.47;
       const elbow=shoulder*s*1.672,ey=v-.169+.044*charge;
       limb(shoulder*s,v-.009,.043,elbow,ey,z*.343,.183,rim);
       stone(elbow,ey,z*.343,.178,.177,.167,shell);
       limb(elbow,ey,z*.343,x,y-.061,z,.151,deep);
       limb(elbow,ey+.031,z*.343,x,y-.032,z,.112,edge);
       const r=king?.864:1.186;
       stone(x,y,z,.308*r,.285*r,.279*r,rim);
       stone(x+.032*s,y+.037,z+.019,.274*r,.261*r,.264*r,shell);
       for(let j=0;j<3;j++){
         const w=z+(.013+j*.044)*r;
         limb(x+.081*s,y+.077,w,x+.192*s,y+.169-j*.042,w+.034,.077,gilt,TIP)
       }
       if(king){
         for(let j=0;j<3;j++){
           const u=x+s*(.102+j*.014),w=z+.004+j*.043;
           limb(u-s*.048,y-.109,w,u,y-.022,w+.014,.027,gilt,TAPER,0);
           limb(u,y-.022,w+.014,u-s*.037,y+.079,w+.053,.016,lava,TAPER,0)
         }
         const u=x+s*.032;
         disc(u,y,z+.112,.139,gilt,s*.327);
         oval(u,y,z+.121,.09,.095,.057,rim);
         stone(u,y,z+.151,.036,.071,.034,lava,0)
       }
       for(const k of [-1,1]){
         const angle=.102+.031*charge+.019*sin(2.34*t+s);
         const a=x-.019*s,b=y+k*angle*r,c=z+.128*r;
         const u=x-.111*s*r,h=y+k*(angle+.051)*r,w=z+.243*r;
         const end=x-.202*s*r,tip=y+k*(angle-.061)*r;
         limb(a,b,c,u,h,w,.155*r,k>0?edge:shell);
         limb(u,h,w,end,tip,w+.095*r,.118*r,gilt,TIP);
         limb(a,b-.044*k*r,c+.046*r,u,h-.041*k*r,w,.027*r,lava,TAPER,0);
         for(let j=1;j<4;j++){
           const t=j*.237,Y=mix(b,h,t),X=mix(a,u,t),Z=mix(c,w,t);
           limb(X,Y-.023*k*r,Z+.034*r,X-.022*s*r,Y-.083*k*r,Z+.048*r,.041*r,ivory,TIP)
         }
       }
     }
     if(king){
       // Forward-raked fins keep the outline of the crown visible to a
       // player below the claws. The tallest point is near one body height.
       for(let i=-4;i<=4;i++){
         const f=i*.25,u=.341*f,x=.179*f,j=abs(f),z=.165-.059*j;
         const y=v+.479-.132*j-(i%2?.067:0),Z=.329-.078*j;
         limb(x,v+.183,z,u,y,Z,.117,deep,TIP);
         limb(x,v+.203,z+.032,u,y,Z+.017,i%2?.081:.108,gilt,TIP);
         limb(x,v+.228,z+.078,u,y-.028,Z+.026,.038,i%2?edge:rim,TIP);
         limb(x,v+.244,z+.091,u,y-.028,Z+.033,.012,lava,TIP,0);
         if(i%2===0)stone(u,y,Z+.015,.026,.041,.026,lava,0)
       }
       stone(0,v+.224,.214,.381,.154,.207,bronze);
       stone(0,v+.241,.232,.371,.138,.194,rim);
       stone(0,v+.252,.322,.077,.099,.069,gilt);
       stone(0,v+.252,.343,.051,.073,.057,lava,0)
     }else{
       for(let i=-2;i<=2;i++){
         const ratio=i*.5,u=ratio*.294,z=-.064-.057*abs(ratio);
         const x=u*.514,Y=v+.497-.191*abs(ratio),Z=z-.04;
         limb(x,v+.14,z,u,Y,Z,.159,deep,TIP);
         limb(x,v+.169,z+.025,u,Y,Z+.014,.126,gilt,TIP);
         limb(x,v+.186,z+.057,u,Y-.021,Z+.023,.022,lava,TIP,0);
         if(i%2===0)stone(u,Y,Z+.013,.024,.044,.024,lava,0)
       }
     }
     // Face and gill covers remain legible from the ground beneath the claws.
     const mask=v+.168,front=drum*.722;
     stone(0,mask,front-.033,width*.617,.234,.22,deep);
     for(let s of [-1,1]){
       const x=width*.118*s;
       stone(x,mask+.04,front+.012,width*.354,.163,.169,shell,1,0,0,s*.132);
       oval(x,mask-.006,front+.092,width*.253,.075,.066,ink,1,.117*s,.113,s*.372);
       oval(x,mask-.007,front+.119,width*.182,.028,.033,lava,1,.117*s,.113,s*.397);
       stone(x,mask-.007,front+.134,.011,.031,.015,ink,0);
       limb(.026*s,mask-.004,front+.126,width*.298*s,mask+.081,front+.069,.043,king?gilt:deep,TIP);
       limb(.139*s,mask-.014,front+.086,.111*s,mask-.113,front+.151,.052,ivory,TIP);
       for(let j=0;j<4;j++){
         const u=s*width*(.249+j*.043),r=v-.081+.043*j;
         limb(u*.744,r-.029,drum*.88,u,r+.004,drum*.69,.037,bronze);
         limb(u*.744,r-.02,drum*.909,u,r+.016,drum*.704,.012,lava,TAPER,0)
       }
     }
     limb(0,mask+.102,front+.047,0,mask+.028,front+.153,.082,gold,TIP);
     // Open rosette around the exposed heart. Its animated centre is shared
     // by the hit test, floating feedback, and all directed game effects.
     const y=v-.013,r=king?.109:.096;
     oval(0,y,drum,r*2.48,r*2.43,.149,deep);
     disc(0,y,drum+.052,r*2.29,gilt);
     disc(0,y,drum+.066,r*1.872,rim);
     for(let i=0;i<12;i++){
       const a=i*TAU/12+sim*(rage?.581:.266),u=sin(a),w=cos(a);
       panel(u*r,y+w*r,drum+.071,.019,.035,.019,i%3?gilt:lava,0,0,0,-a)
     }
     disc(0,y,drum+.077,r*1.493,lava);
     stone(0,y,drum+.076,r*1.31+pulse,r*1.41+pulse,r*1.137,king?rim:lava,2,sim*.75);
     if(king)disc(0,y,drum+.124,r*.981,gilt);
     oval(0,y,drum+.119,r*.75,r*.784,r*.624,king?lava:-0xfff6cb,2);
     if(king)stone(0,y,drum+.148,.032,.058,.024,-0xfff6cb,2,sim*.417);
     target(0,y,drum+.102)
   }
   if(n.kind==='web')weaver();
   else if(n.kind==='moth')lantern();
   else if(n.kind==='ram')charger();
   else bell();
   obj.count=count;obj.feet=feet;return obj
 }
 function toWorld(n,v){
   const s=sin(n.a),c=cos(n.a);
   return V(n.x+c*v.x+s*v.z,n.y+v.y,n.z+c*v.z-s*v.x)
 }
 function center(n){return toWorld(n,pose(n).aim)}
 function draw(n){
   if(!batches)batches=[
      new Batch(new T.IcosahedronGeometry(.5,1),384,true),
      new Batch(new T.CylinderGeometry(.316,.5,1,10),512,true),
      new Batch(new T.CylinderGeometry(.016,.5,1,9),384,true),
      new Batch(new T.TorusGeometry(.468,.032,6,36),32,true),
      dyn,hides
   ];
   const model=pose(n),q=clamp((1.11-n.spawn)/.862,.016,1),s=q*q*(3-2*q);
   trs(root,n.x,n.y,n.z,s,s,s,n.a);
   for(let i=0;i<model.count;i++){
     const o=model.parts[i];
     batches[o.type].add(world.multiplyMatrices(root,o.m),o.color,o.lit)
   }
 }
 // Transform a world ray once into the moving rig, then into each solid's
 // local half-extents. Tapered segments are bounded cones, so aiming between
 // two legs or into the open half of a claw does not hit the torso.
 function sample(n,p,dir,limit,extra){
   const s=sin(n.a),c=cos(n.a),dx=p.x-n.x,dz=p.z-n.z;
   const x=dx*c-dz*s,y=p.y-n.y,z=dx*s+dz*c;
   const u=dir?dir.x*c-dir.z*s:0,v=dir?dir.y:0,w=dir?dir.x*s+dir.z*c:0;
   const model=pose(n),padding=extra+.035;
   let nearest=Infinity,weak=false;
   for(let j=0;j<model.count;j++){
     const q=model.parts[j];if(!q.hit)continue;
     const m=q.m.elements,X=x-m[12],Y=y-m[13],Z=z-m[14];
     const a=q.w*.5+padding,b=q.h*.5+padding,d=q.d*.5+padding;
     const A=1/(q.w*a),B=1/(q.h*b),D=1/(q.d*d);
     const fx=(X*m[0]+Y*m[1]+Z*m[2])*A,fy=(X*m[4]+Y*m[5]+Z*m[6])*B,fz=(X*m[8]+Y*m[9]+Z*m[10])*D;
     const taper=q.type===TIP?.484:q.type===TAPER?.184:0;
     if(!dir){
       const r=taper?1-taper*(1+clamp(fy,-1,1)):1;
       const length=sqrt(fx*fx+fz*fz+(taper?0:fy*fy)),f=max(0,1-r/max(.0001,length));
       const ex=fx*f*a,ey=taper?(fy-clamp(fy,-1,1))*b:fy*f*b,ez=fz*f*d;
       nearest=min(nearest,sqrt(ex*ex+ey*ey+ez*ez));
       if(nearest===0)break;
       continue
     }
     const vx=(u*m[0]+v*m[1]+w*m[2])*A,vy=(u*m[4]+v*m[5]+w*m[6])*B,vz=(u*m[8]+v*m[9]+w*m[10])*D;
     let lo=.04,hi=min(nearest,limit+.08);
     if(taper){
       if(abs(vy)<1e-9){if(abs(fy)>1)continue}
       else{
         const l=(-1-fy)/vy,r=(1-fy)/vy;
         lo=max(lo,min(l,r));hi=min(hi,max(l,r));
         if(lo>hi)continue
       }
     }
     const r=1-taper*(fy+1),slope=-taper*vy;
     const aa=vx*vx+vz*vz+(taper?-slope*slope:vy*vy);
     const bb=fx*vx+fz*vz+(taper?-r*slope:fy*vy);
     const cc=fx*fx+fz*fz+(taper?-r*r:fy*fy-1);
     if((aa*lo+2*bb)*lo+cc>0){
       if(abs(aa)<1e-12){if(bb>=0)continue;lo=-cc/(2*bb)}
       else{
         const det=bb*bb-aa*cc;if(det<0)continue;
         const at=(-bb-sqrt(det))/aa;
         if(at<lo)continue;lo=at
       }
     }
     if(lo>hi||lo>=nearest)continue;
     nearest=lo;weak=q.hit===2
   }
   if(!dir)return nearest;
   return Number.isFinite(nearest)?{n,d:nearest,p:p.clone().addScaledVector(dir,nearest),crit:weak}:null
 }
 function hit(n,p,v,limit,extra=0){
   if(v.lengthSq()<1e-10)return null;
   return sample(n,p,v,limit,extra)
 }
 function gap(n,p){return sample(n,p,null,0,0)}
 return {size,profile,draw,pose,toWorld,center,hit,gap}
})();
