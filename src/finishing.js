// The dense playable footprint ends in a stepped silhouette and folded, continuous foothills.
// The non-playable skyline is on a plinth outside the world. The river, road, and city never float.
function outlineCity(){
  const restore=seed;seed=75994;
  const add=(x,z,w,d,c)=>decor(x,-4.08,z,w,8,d,c,52,0,0,0,w/10,d/10);
  add(worldLeft-215,(coast+north)/2,430,mapH,0x879966);add(east+215,(coast+north)/2,430,mapH,0x829865);
  add((west+east)*.5,north-221,mapW+860,442,0x849566);
  for(let k=0;k<3;k++){
    const cx=k===2?(east+west)*.5:k?east:worldLeft,cz=k===2?north:(north+coast)*.5,s=k===0?-1:1;
    const w=k===2?mapW+320:coast-north-2;
    const mk=(x,z,t,y,b,h,d,c,id=0)=>decor(k===2?cx+x:cx+s*z,y,k===2?cz-z:cz+x,k===2?t:b,h,k===2?b:t,c,id,0,0,0,ceil(t/12),ceil(h/26));
    mk(0,8,w,0,14,.024,0,0x494d52,1);
    for(let side of [-1,1])mk(0,8+side*5.93,w,.034,.24,.041,0,0xe0e1cc);
    for(let i=-w/2;i<w/2;i+=10)mk(i,8,4.1,.022,.23,.043,0,0xeaad5e);
    for(let i=-w/2+11;i<w/2-10;i+=19){
       if(k===0||k===2&&abs(i+cx)<68)continue;
       const tall=rr(6.6,16.5);
       mk(i,24,rr(7,13),tall/2,10.5,tall,0,0xd7dce4,pick([54,56,57]));
       mk(i,24,11.4,tall+.23,11,.57,0,0xf6eada);
       for(let j=0;j<2;j++){
          const a=rr(.8,1.45),x=i+8.4*j;
          mk(x,16,1.26*a,1.21,.72,2.68,0,0x525139);
          mk(x,16,4.95*a,3.2,3.92*a,2.94*a,0,pick([0x586f3f,0x628a43,0x558449]),52)
       }
    }
  }
  seed=restore;
}
function ridgeLine(){
  // Shallow, overlapping folded ridges soften the haze behind the buildings.
  const pts=[],cols=[],restore=seed;seed=495882;
  function tri(a,b,c,co){
    pts.push(...a,...b,...c);
    const t=new T.Color().setHex(co,T.LinearSRGBColorSpace);
    for(let i=0;i<3;i++)cols.push(t.r,t.g,t.b)
  }
  // A continuous skirt behind the playable grid closes all three land edges.
  // Ribs grow into low foothills in the east and a second snow range in the west.
  let prev;
  const ds=[-.34,0,28,89,156,212,345,462,595,788,1001,1260,1560,2040,2750,3370];
  function rib(x,z,dx,dz,n,shore=1){
    const A=.5-.5*dx,coastF=clamp((coast-z)/130,0,1),H=.36+.66*A,m=shore*coastF;
    const a=ds.map((d,j)=>{
      const l=n+j*.876,h=sin(l*.42)*.226+sin(l*.139)*.25+cos(n*1.136+j*.17)*.117;
      const y=j===0?-15.8:j===1?-.18:j<5?(d-27)*(.11+.056*sin(l*.42)+.072*cos(n*.51))*m:j<9?(54+27*(j%3)+62*h)*H*m:j<14?(186+(j-9)*55+185*h)*H*m:104*m;
      // The eastern plain continues out to the backdrop suburbs. The west is the alpine side.
      const taper=dx<-.1?1:clamp((d-1650)/840);
      const level=d<=0?y:mix(-1.74,y,taper*taper*(3-2*taper));
      return [x+dx*d,level-(1-m)*min(23,d*.15),z+dz*d];
    });
    if(prev&&!(typeof Horizon!=='undefined'&&dx===-1&&dz===0))for(let j=1;j<a.length;j++){
      const h=(a[j][1]+prev[j][1])*.5;
      const p=j<=3?[0x709459,0x779661,0x74985e,0x90a66e]:j<=5?[0x618557,0x668456,0x638960,0x739665]:j<=9?[0x488163,0x387367,0x548073,0x5d876d]:h<251?[0x406878,0x406374,0x467078,0x4a7278]:[0xbad2d4,0xdef1fa,0xacc7d2,0xafc7d4];
      tri(prev[j-1],a[j-1],prev[j],pick(p));tri(prev[j],a[j-1],a[j],pick(p));
    }
    prev=a
  }
  let ni=1;
  for(let j=0;j<=124;j++)rib(worldLeft,coast-mapH*j/124,-1,0,ni++);
  for(let j=1;j<=18;j++)rib(worldLeft,north,-cos(j*PI/36),-sin(j*PI/36),ni++);
  for(let j=1;j<=78;j++)rib(worldLeft+(east-worldLeft)*j/78,north,0,-1,ni++);
  for(let j=1;j<=18;j++)rib(east,north,sin(j*PI/36),-cos(j*PI/36),ni++);
  for(let j=1;j<=124;j++)rib(east,north+mapH*j/124,1,0,ni++);
  seed=restore;
  const geo=new T.BufferGeometry();geo.setAttribute("position",new T.BufferAttribute(new Float32Array(pts),3));geo.setAttribute("color",new T.BufferAttribute(new Float32Array(cols),3));
  const rock=new T.Mesh(geo,new T.ShaderMaterial({uniforms,vertexColors:true,side:T.DoubleSide,vertexShader:`varying vec3 c; varying vec3 p;
  void main(){c=color;p=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:sampleShadow+`uniform float clock;varying vec3 c;varying vec3 p;void main(){
    float d=length(p-cameraPosition);
    float k=.104+.896*(1.-exp(-d*.00077-pow(d*.000531,2.)));
    vec3 tint=ambientColor()*c*.91;
    vec3 dir=normalize(p-cameraPosition);gl_FragColor=vec4(underwater(mix(tint,hazeColor(dir),k),p,dir,d,clock),1.);
  }`}));
  rock.frustumCulled=false;scene.add(rock);fxLayers.push(rock)
}
function addBlocks(){
  const restore=seed;seed=11897;
  const clear=[[218,29,380,177],[307,349,472,557],[399,537,486,789],[472,276,610,448],[384,33,463,179],[481,646,620,773],[288,501,330,561],[304,282,463,357],[479,-40,602,67],[569,50,647,122],[607,583,740,677],[317,433,407,485]];
  const pal=[[65,0xbdc8d2],[66,0xe4d4bd],[71,0xe0d2be],[70,0xf4eddf],[69,0xd4cfb9],[64,0xdde5e9],[79,0xbacdd5],[68,0xffffff]];
  const names=['锦城里','锦江花园','蜀都中心','大源公馆','河畔街坊','益州公寓','大源新街','锦江东岸'];
  let num=0;
  // Uniform lots are avoided around parks, the D campus, helipads and all named sight lines.
  for(let j=0;j<8300&&num<206;j++){
    let u=rr(98,750),v=rr(12,767);
    if(j>2400){u=rr(98,382);v=rr(281,770)}
    if(v<277&&u>174&&u<569||v>701&&u>450&&u<650||v<169&&u<589)continue;
    if(u>418&&u<490&&v>=450||u>302&&u<405&&v>542&&v<650)continue;
    if(u>218&&u<440&&v>652&&rnd()<.35)continue;
    if(typeof guixiClear==="function"&&guixiClear(u,v,16))continue;
    if(clear.some(([x,y,a,b])=>u>x-4&&v>y-4&&u<a+4&&v<b+4))continue;
    if(parks.some(([a,b,w,h])=>u>a-7&&u<a+w+7&&v>b-8&&v<b+h+9))continue;
    let w=rr(9.5,18.5),d=rr(8.6,19);
    if(j>2440){w=rr(8.7,13.7);d=rr(8.1,13.65)}
    if(parcelHits(u,v,w+1.12,d+.94))continue;
    let x=MX(u),z=MZ(v);
    if(districts.some(b=>abs(b.a-x)<w*.46+6&&abs(b.b-z)<d*.46+5))continue;
    if(passages.some(b=>abs(b.cx-x)<b.xmax+w*.43+1&&abs(b.cz-z)<b.zmax+d*.43+1))continue;
    const high=v>311&&v<655&&(u>218&&u<413||u>679);
    let h=rr(10,high?34:24.4);
    if(u>=223&&v>705)h*=.68;
    if(v<155)h*=.66;
    if(v>300&&v<357&&u>277)h=min(h,15);
    const [tex,frame]=pick(pal);
    const b=tower(u,v,w,d,h,tex,pick(names),{detail:0,frame,rot:rr(-.04,.04),roof:rnd()<.35,side:rnd()<.5?0:1});
    b.filler=true;
    if(rnd()<.37){
      const a=piece(null,'platform',x,.022,z,w*.8+1.63,.059,d*.8+1.63,0xc3baaa,2,0,b.rot,4,5);
      for(let s of [-1,1])form(a,x+s*(w*.4+.51),.29,z,.47,.55,d*.56,0x65833f,52,b.rot)
    }
    num++
  }
  seed=restore
}
function pandaPlinth(x,z,a=0,f=1,plate=102){
 const white=0xfbfbef,ink=0x192c39,gold=0xffbe3a;
 const p=piece(null,'bench',x,.29*f,z,2.68*f,.58*f,2.12*f,0x516268,48,0,a);
 const o=anchor(null,'tree',x,2.061*f,z,1.79*f,2.93*f,1.76*f,white);
 function box(u,y,v,w,h,d,c,t=0,r=0,q=0,B=stat,b=o){
   form(b,x+(u*cos(a)+v*sin(a))*f,y*f,z+(v*cos(a)-u*sin(a))*f,w*f,h*f,d*f,c,t,a,r,q,1,1,1,B)
 }
 box(0,.58,0,2.9,.15,2.31,gold,4,0,0,stat,p);
 box(0,.297,1.064,1.22,.48,.061,0xffffff,plate,0,0,stat,p);
 box(0,1.24,0,1.41,1.26,1.42,white);
 box(0,1.79,0,1.47,.473,1.46,ink);
 box(0,1.8,.761,.49,.46,.138,0xe7653b,0,0,.7);
 box(0,1.81,.856,.12,.386,.08,white);
 box(0,1.83,.858,.389,.12,.08,white);
 box(0,2.64,0,2,1.36,1.82,white);
 box(0,2.41,.958,.71,.43,.205,white);
 box(0,2.49,1.066,.27,.18,.095,ink);
 box(0,2.32,1.065,.127,.145,.044,0xec766b);
 for(let s of [-1,1]){
   box(s*.69,.914,.729,.55,.57,.83,ink);box(s*.69,.9,1.15,.237,.227,.095,0x536b71);
   box(s*.876,1.59,.26,.51,.627,.891,ink,s<0?4:0,s>0?-.2:-.71,s>0?.28:-.5);
   box(s*.79,3.24,-.26,.53,.58,.6,ink,0,0,s*.2);
   box(s*.55,2.66,.928,.545,.581,.12,ink,0,0,s*.39);
   box(s*.452,2.72,1.007,.147,.155,.035,white);
   box(s*.753,2.32,.915,.28,.087,.044,0xea9680)
 }
 for(let j=0;j<3;j++){
    let d=1.13+j*.14,X=-1.13-(j%2)*.24;
    box(X,d,.94,.096,1.66,.094,0x7ba036,0,0,.076);
    box(X-.15,d+.77,.91,.39,.129,.19,0xa6ce4c,0,0,-.39)
 }
}
function streetStall(x,z,theta,id,col){
 const body=piece(null,'bench',x,.615,z,2.23,1,.87,0xe2d2a7,48,0,theta);
 function pt(a,h,b,w,H,d,c,t=0,p=0){form(body,x+cos(theta)*a+sin(theta)*b,h,z+cos(theta)*b-sin(theta)*a,w,H,d,c,t,theta,p)}
 pt(0,1.174,0,2.41,.151,1.12,0x543732,51);
 pt(0,.721,.45,1.88,.617,.052,0xffffff,id);
 for(let s of [-1,1]){
    pt(s*.96,1.65,-.315,.083,1.95,.1,0x385563);
    pt(s*.93,.23,.42,.355,.392,.18,0x22303a);
    pt(s*.82,2.14,.39,.23,.361,.25,0xf55829,7);
    pt(s*.82,1.92,.39,.19,.127,.25,0xe3ac3e)
 }
 for(let j=-4;j<=4;j++){
    pt(j*.311,2.511,0,.314,.106,1.77,j%2?0xffefc9:col,0,.23);
    pt(j*.311,2.241,.846,.319,.271,.074,j%2?0xffefc9:col);
    pt(j*.181,1.374,j%2*.24+.1,.175,.212,.17,[0xc87534,0xf4b136,0x729f40,0xd84337][(j+4)%4])
 }
}
function stationBench(x,z,a,id){
 const o=piece(null,'bench',x,.17,z,5.88,.32,1.81,0xaeb6bb,48,0,a);
 function part(u,h,v,w,H,d,c,t=0){
  form(o,x+u*cos(a)+v*sin(a),h,z-u*sin(a)+v*cos(a),w,H,d,c,t,a)
 }
 for(let i=-1;i<=1;i++){
   part(i*2.46,1.57,-.62,.16,3.14,.203,0x242f40);
   part(i*1.23-1.49,1.4,-.716,1.26,1.8,.125,0x457480,6)
 }
 part(0,3.03,0,6.47,.281,2.54,0x184354,4);
 part(0,2.873,.97,6.22,.076,.079,0xffeda8,7);
 part(1.32,1.673,-.6,2.057,1.54,.18,0x203240);
 part(1.32,2.059,-.472,1.95,.69,.127,0xffffff,id);
 part(1.32,1.377,-.472,1.95,.528,.120,0xe1ebe2,48);
 part(1.32,1.435,-.407,1.78,.074,.016,0x154268);
 for(let i=0;i<5;i++)part(.48+i*.39,1.401,-.394,.079,.117,.024,0xf16b28);
 for(let i=0;i<3;i++){
   part(i*.685-1.974,.75,.118,.62,.13,.711,0xd39e62,51);
   part(i*.685-1.974,.551,.118,.09,.44,.072,0x183442)
 }
}
function lanePaint(){
 const ivory=0xfffdec,amber=0xffc243;
 function strip(x,z,w,d,a=0,c=ivory,h=.013){
    const o=paving.get(gkey(x,z));if(!o||isRiver(x,z))return;
    form(o,x,h,z,w,.011,d,c,0,a,0,0,1,1,1,street)
 }
 for(let [u,v] of [[518.77,703.05],[518.03,679.8],[491.17,704],[492.61,752],[538.6,716.4],[457,600],[453,551],[411,677]]){
   for(let s of [-1,1])for(let i=-3;i<=3;i++){
     strip(MX(u+i*1.23),MZ(v+s*6.69),.509,1.85);
     strip(MX(u+s*6.3),MZ(v+i*1.23),1.84,.517)
   }
 }
 for(let s of [-1,1]){
  for(let j=-1;j<=7;j++){
    if(j===2||j===1)continue;
    const z=2.928*j+1;
    strip(-12.94+.03086*z+.13*s,z,.128,2.912,.03085,amber,.012)
  }
  for(let d of [8.65,11.13,13.62]){
    strip(-12.94+.03086*(6.4+s*d)+s*1.77,6.4+s*d,.147,2.48,.03,ivory);
  }
  for(let t of [-1,1])strip(-12.94+.03086*(6.4+s*8.23)+s*1.77+t*.287,6.4+s*8.23,.176,.989,s*t*.68,ivory,.019)
 }
 for(let v of [42,174,280,352,378,421,469,519,553,602,649,756,798,877,986,1022]){
    const u=avenue(v);
    for(let s of [-1,1])for(let i=-8;i<=8;i++)strip(MX(u+i*1.23),MZ(v+8.5*s),.51,2.84)
 }
}
function furnish(){
 const restore=seed;seed=4427;
 lanePaint();
 pandaPlinth(-8.12,.13,-.541,.924);
 pandaPlinth(MX(351),MZ(123),HPI,1.88,91);
 pandaPlinth(MX(515),MZ(346),-1.94,1.2,94);
 streetStall(-23.04,2.38,.63,104,0x169685);
 streetStall(-6.38,31.61,-2.54,103,0xdb5340);
 for(let [u,v,a,i] of [[360,374,.13,104],[365,382,-2.9,103],[489,378,-.28,126],[421,122,-1.03,104],[524,455,-.3,103],[554,789,PI,112],[560,694,-.91,126],[358,99,HPI,104],[318,246,PI,127]]){
    if(!ranStep(MX(u),MZ(v))&&!obAt(MX(u),.05,MZ(v),2,2.5))streetStall(MX(u),MZ(v),a,i,i%2?0xe56730:0x23746a)
 }
 for(let [v,s,id] of [[116,-1,91],[138,1,92],[161,-1,91],[260,1,111],[307,1,93],[340,-1,95],[400,1,162],[442,-1,166],[516,1,100],[543,-1,85],[583,1,99],[623,-1,108],[669,1,97],[715,-1,101],[729,1,98],[766,-1,84],[891,1,150],[981,-1,148],[1017,-1,158]]){
   const z=MZ(v),x=avenueX(z)+s*12.25;
   if(!overWater(x,z)&&!obAt(x,.38,z,1.44,3.18))stationBench(x,z,-s*HPI,id)
 }
 for(let [u,v,id,a] of [[558,691,115,.11],[569,698,96,-HPI],[427,790,115,HPI],[514,624,96,HPI],[470,779,115,0],[343,130,91,HPI],[442,457,90,0],[370,526,86,PI],[495,752,102,HPI],[523,746,105,0]]){
   let x=MX(u),z=MZ(v);
   if(!ranStep(x,z)&&!obAt(x,.28,z,.36,3.78))roadsideBoard(x,z,id,a,3.46)
 }
 for(let [u,v,wide] of [[362,130,1],[357,88,1],[357,108,1],[455,298,0],[339,373,0],[350,373,0],[496,391,0],[419,119,0],[436,117,0],[358,117,1],[490,703,1]]){
   for(let i=-2;i<=2;i++){
     let x=MX(u+(wide?0:i*2)),z=MZ(v+(wide?i*2:0));
     if(obAt(x,.19,z,1.26,1.7)||ranStep(x,z))continue;
     const p=piece(null,'bench',x,.219,z,1.56,.437,1.56,0xc9c4b6,48);
     form(p,x,.556,z,1.31,.36,1.31,0x54803e,52);
     for(let j=-1;j<=1;j++)form(p,x+j*.43,.74,z+rr(-.37,.32),.372,.19,.36,i%2?0xf29d86:0xffd046)
   }
 }
 seed=restore
}


