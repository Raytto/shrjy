// All nearby markers use two instanced draws: a thin annulus under the
// object and a separate, open, translucent light volume. Furniture only
// uses the annulus. No through-wall billboards or per-pickup lights.
const art=M(),basis=M(),pivot=M(),colour=ItemGrade.glow;
const lightVS=`
 attribute vec4 detail;
 varying vec4 a;
 varying vec2 uv0;
 varying vec3 tint;
 void main(){
  a=detail;uv0=uv;tint=instanceColor;
  gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);
 }`;
const lightFS=`
 uniform float clock;
 varying vec4 a;
 varying vec2 uv0;
 varying vec3 tint;
 float edge(float d,float s,float k){return 1.-smoothstep(s-k,s+k,abs(d));}
 void main(){
  float time=clock+a.z;
  float pulse=.5+.5*sin(time*2.93);
  vec3 white=mix(tint,vec3(1.),.56);
  #if VOLUME
   float h=uv0.y;
   float beam=pow(max(0.,1.-h),1.1);
   float phase=fract(uv0.x*16.+floor(a.z));
   float streak=(1.-smoothstep(.0,.078,abs(phase-.5)))*.34;
   float sparks=1.-smoothstep(.0,.08,abs(fract(uv0.x*4.-h*.08-time*.086)-.5));
   float glow=(.35+streak+.28*sparks)*beam;
   gl_FragColor=vec4(mix(tint,white,.4*beam),glow*a.x*(.77+.23*pulse));
  #else
   vec2 uv=uv0*2.-1.;
   float r=length(uv);
   if(r>.999)discard;
   float aa=clamp(.5*fwidth(r),.002,.135);
   float theta=atan(uv.y,uv.x)*.15915494;
   float w=a.w>.5?.014:.031;
   float line=edge(r-.81,w,aa);
   float crown=edge(r-.865,.012,aa)*smoothstep(.52,.93,cos(25.13274*theta));
   float halo=1.-smoothstep(.026,.197,abs(r-.81));
   float fan=smoothstep(.15,.94,cos(6.28318*(theta-time*.24)));
   float tick=step(.5,cos(100.531*theta))*edge(r-.746,.009,aa);
   float strong=max(line,crown+tick*fan);
   float intensity=strong+.43*halo+(.14+.07*pulse)*(1.-smoothstep(.62,.86,r));
   gl_FragColor=vec4(mix(tint,white,line*(.17+.75*fan)),a.x*min(1.,intensity));
  #endif
 }`;
function lightBatch(geo,n,volume){
  const material=new T.ShaderMaterial({
   uniforms:{clock:uniforms.clock},defines:{VOLUME:volume?1:0},transparent:true,
   depthWrite:false,depthTest:true,side:T.DoubleSide,polygonOffset:!volume,
   polygonOffsetUnits:-2,vertexShader:lightVS,fragmentShader:lightFS
  });
  const b=new Batch(geo,n,true,false,false,material);
  b.mesh.renderOrder=volume?6:5;return b
}
const halos=lightBatch(new T.PlaneGeometry(1,1),220,false);
const plumes=lightBatch(new T.CylinderGeometry(1.06,1,1,24,1,true),150,true);
const props=new Set(['bench','pingpong','arcade','mahjong','treadmill','chair','laptop','trunk','branch','plank']);
const longTools=new Set(['katana','branch','plank','trunk']);
const sizeOf={bench:1.21,chair:.56,arcade:.74,mahjong:1.03,pingpong:1.68,treadmill:1.3,laptop:.5,
 katana:.92,branch:.89,plank:.78,trunk:.93,med:.47,orb:.44,fish:.55,helmet:.5,bag:.54,vest:.53,
 light:.42,heavy:.46,shells:.42,cell:.4,rocket:.51,pulse:.45,rapid:.78,bolt:.87,rail:.72};
function light(x,y,z,r,tier,d,phase=0,weak=false){
 const alpha=clamp(((weak?32:145)-d)/(weak?8:36))*(weak?.48:.96);
 if(alpha<=0)return;
 if(d<46&&typeof LawnGrass!=='undefined')LawnGrass.clearDrop(x,y,z,r);
 const scale=r*2/.81,c=colour(tier);
 halos.add(trs(art,x,y+.039,z,scale,scale,1,0,-HPI),c,alpha,tier,phase,weak?1:0);
 if(weak)return;
 plumes.add(trs(art,x,y+.292,z,r,.52,r),c,alpha,tier,phase);
 const far=d>44;
 for(let i=0;i<(far?2:5);i++){
   const v=(sim*.59+phase*.49+i*.371)%1,a=TAU*(i*.4+phase)+sim*.19;
   const w=(.012+clamp(d/120)*.043)*min(1,(1-v)*4);
   drops.add(trs(art,x+sin(a)*r*.88,y+.07+.48*v,z+cos(a)*r*.88,w,w*2.6,w),c,7)
 }
}
function furnitureSpot(p,d,tier=1){
 const o=p?.o;if(!o||o.dead||o.falling||d>32||!asProp[p.kind])return false;
 const base=p.py??(p.kind==='table'?o.y-.42:floorAt(o.x,o.y-o.h*.5+.03,o.z,.04));
 if(!Number.isFinite(base))return false;
 const r=max(.53,.5*hypot(o.w,o.d)+.117);
 light(o.x,base+.018,o.z,r,tier,d,(o.x-o.z)%1+1,true);
 return true
}
// Dimensions below are metres. All silhouettes have the same local origin
// at ground level. The same shape is used for the hand, peers and drops.
const ivory=0xe8edf0,steel=0x566677,coal=0x1a2835,dark=0x101824,wood=0x985937,oak=0xc08343,gold=0xffb43b;
function shape(id,tier,f){
 const c=colour(tier);
 // The pocket version keeps the green felt, legs and tile faces in the
 // same two-hand grip as street supplies, without resizing arena furniture.
 if(id==='street/table')return shape('mahjong',tier,(x,y,z,w,h,d,...rest)=>
    f(x*.37,y*.37-.127,z*.37,w*.37,h*.37,d*.37,...rest));
 if(typeof id==='string'&&id.startsWith('street/'))return streetPickup(id,c,f);
 if(firearms[id])return firearm(id,f);
 if(id==='katana'){
   f(-.506,.073,0,.333,.065,.061,coal);
   for(let i=0;i<6;i++)f(-.651+i*.054,.075,0,.021,.072,.064,i%2?c:0xba7651,0,0,0,.32);
   f(-.324,.08,0,.045,.172,.149,gold);
   f(.079,.078,0,.781,.082,.028,0xc1d6dd);
   f(.08,.048,.003,.783,.025,.032,ivory,7);
   f(.579,.097,0,.231,.067,.026,0xc1d6dd,0,0,0,.19);
   f(.7,.136,0,.057,.043,.026,ivory,7,0,0,.59)
 }else if(id==='trunk'||id==='branch'){
   const k=id==='trunk'?.248:.091;
   f(-.29,k*.5,0,1.04,k,k,wood,4);
   f(.457,k*.72,0,.617,k*.86,k*.86,oak,4,0,0,.12);
   f(-.805,k*.5,0,.018,k*.82,k*.82,0xe3b674);
   f(.758,k*.9,0,.028,k*.72,k*.75,0xf6d091,0,0,0,.12);
   f(.238,k*.89+.098,0,.44,k*.58,k*.58,wood,4,0,0,.78);
   if(id==='branch')for(let j=0;j<3;j++)f(.44+j*.08,.379+j*.036,.027*j,.16,.047,.108,j===1?0xa6d45c:0x548440,0,.47*j,.24,.16*j)
 }else if(id==='plank'){
   f(-.04,.047,0,1.22,.087,.276,oak,4);
   for(const s of [-1,1]){
    f(.605,.052,.069*s,.113+(s+1)*.044,.076,.094,wood,4,s*.194);
    f(-.485,.118,.072*s,.018,.094,.018,steel,5,0,0,s*.247);
    f(-.49,.169,.072*s,.051,.012,.047,coal)
   }
   f(.12,.098,-.038,.455,.009,.039,wood,4)
 }else if(id==='bench'||id==='chair'){
   const w=id==='chair'?.548:1.92,h=id==='chair'?.47:.406;
   for(const s of [-1,1]){
    for(const v of [-1,1])f(w*.395*s,h*.5,.174*v,.083,h,.079,coal);
    f(w*.395*s,h+.202,-.185,.068,.494,.061,steel,0,0,-.121);
    if(id==='bench')f(w*.395*s,h+.146,0,.08,.054,.471,steel)
   }
   for(let i=-1;i<=1;i++)f(0,h,.162*i,w,.071,.151,i===1?wood:oak,4);
   for(let i=0;i<2;i++)f(0,h+.263+i*.16,-.197-i*.03,w,.138,.053,i?oak:wood,4,0,-.122);
   for(const s of [-1,1])f(w*.397*s,h+.39,-.201,.023,.027,.013,ivory)
 }else if(id==='pingpong'||id==='mahjong'||id==='treadmill'){
   const table=id!=='treadmill',mah=id==='mahjong';
   const w=mah?1.28:table?2.68:2.19,d=mah?1.28:table?1.49:.944,h=table?.72:.235;
   const top=mah?0x166951:table?0x2670a5:0x344151;
   for(const s of [-1,1])for(const q of [-1,1])f(w*.386*s,h*.48,d*.37*q,.087,h,.096,mah?wood:coal);
   f(0,h,0,w,.118,d,mah?0x80391e:coal);
   f(0,h+.071,0,w-.069,.036,d-.069,top);
   for(const s of [-1,1])f(0,h+.093,s*(d*.5-.057),w-.079,.015,.038,table?ivory:c,7);
   if(mah){
     for(let i=0;i<6;i++)for(const s of [-1,1]){
       f((i-2.5)*.117,.871,.372*s,.098,.13,.08,ivory);
       f((i-2.5)*.117,.902,.32*s,.057,.031,.027,i%3===0?0xf34631:0x28844c,7)
     }
     f(0,.824,0,.242,.037,.242,gold)
   }else if(table){
     f(0,h+.096,0,w-.076,.012,.03,ivory);
     for(const s of [-1,1])f(0,h+.175,s*.739,.063,.251,.051,coal);
     f(0,h+.167,0,.024,.153,1.48,0x1d354a);
     f(0,h+.255,0,.042,.026,1.51,ivory,7);
     f(.724,h+.131,.34,.087,.087,.087,gold,7,.58,.64)
   }else{
     for(const s of [-1,1]){
       f(-.748,.741,s*.405,.112,1.162,.083,steel,0,0,0,.122);
       f(-.576,1.13,s*.404,.528,.076,.082,coal)
     }
     f(-.769,1.337,0,.187,.34,.911,coal,0,0,0,-.25);
     f(-.657,1.372,0,.047,.196,.654,0x317685,7,0,0,-.25);
     for(let j=-1;j<=1;j++)f(-.592,1.25,j*.143,.058,.026,.084,j?c:gold,7)
   }
 }else if(id==='arcade'){
   f(0,.413,0,.71,.817,.64,0x26445c);f(0,.988,-.127,.692,.509,.443,coal);
   f(0,1.448,-.114,.766,.259,.585,0xc83f32);
   f(0,1.44,.188,.622,.131,.034,gold,7);
   f(0,1.082,.11,.592,.363,.078,0x234775,7,0,-.129);
   f(0,1.112,.15,.286,.065,.056,c,7);
   for(const side of [-1,1])f(.163*side,1.02,.166,.083,.073,.033,ivory,7);
   f(0,.81,.137,.756,.112,.53,0xe47f32);
   f(.156,.919,.293,.037,.158,.032,steel);f(.156,1.014,.294,.074,.091,.073,0xd54853);
   for(const s of [-1,1])f(-.163+s*.058,.883,.279,.07,.044,.067,s>0?c:ivory,7)
 }else if(id==='laptop'){
   f(0,.028,0,.518,.046,.345,steel);
   f(0,.058,-.061,.447,.021,.151,dark);
   f(0,.184,-.183,.52,.309,.033,coal,0,0,-.2);
   f(0,.191,-.164,.477,.248,.024,0x1d6893,7,0,-.2);
   for(let i=0;i<4;i++)f(-.058,.131+i*.04,-.135-i*.008,.25-i*.024,.013,.01,i===3?ivory:c,7)
 }else if(id==='bag'||id==='vest'||id==='helmet'){
   if(id==='helmet'){
    f(0,.188,0,.514,.233,.456,steel);
    f(0,.323,-.016,.428,.101,.403,coal);
    f(0,.227,.226,.548,.064,.174,c,7);
    f(0,.119,.241,.364,.124,.095,0x172434);
    for(const s of [-1,1])f(.222*s,.093,.009,.083,.175,.402,coal)
   }else{
    const bag=id==='bag',z=bag?.15:.081;
    f(0,.258,0,.456,.516,z*2,coal);
    f(0,.188,z,.394,.207,.107,steel);
    for(const s of [-1,1]){
     f(.131*s,.486,0,.097,.181,z*1.56,bag?c:steel);
     f(.216*s,.185,.052,.111,.244,z*1.6,steel);
     f(.122*s,.389,z+.021,.074,.123,.058,c,7);
     if(!bag)f(.103*s,.182,z+.074,.164,.242,.068,0x2b4052)
    }
    f(0,.25,z+.119,.384,.043,.026,c,7);
    if(bag)f(0,.578,0,.242,.066,.055,c)
   }
 }else if(id==='cash'){
   for(let j=0;j<3;j++){
     const x=(j-1)*.042;
     f(x,.05+j*.067,0,.46,.065,.254,0x3a9965);
     f(x,.085+j*.067,0,.446,.014,.236,0xabe29d);
     f(x,.056+j*.067,0,.11,.085,.268,0xffce53)
   }
 }else if(id==='med'){
   f(0,.186,0,.566,.365,.313,ivory);
   f(0,.37,0,.207,.097,.058,0x2b4957);
   for(const s of [-1,1]){
     f(0,.182,.165*s,.238,.069,.021,0xe75642,7);
     f(0,.182,.165*s,.066,.235,.022,0xe75642,7);
     f(.218*s,.19,0,.036,.4,.336,0xe65445)
   }
 }else if(id==='fish'||id==='bait'){
   if(id==='bait'){
    f(0,.103,0,.258,.206,.269,steel);f(0,.2,0,.292,.049,.303,gold);
    f(0,.116,.141,.168,.057,.031,c,7)
   }else{
    f(0,.153,0,.481,.218,.158,0x298292);f(.036,.102,.083,.359,.082,.047,0xc0f7eb);
    for(const s of [-1,1]){
     f(-.298,.147+s*.052,0,.168,.084,.045,0x42bbaa,0,0,0,s*-.563);
     f(.16,.185,.084*s,.043,.041,.022,dark)
    }
    f(.055,.277,0,.114,.089,.052,c,0,0,0,.49)
   }
 }else if(id==='orb'){
   f(0,.212,0,.408,.408,.408,0x237179,7,0,0,0,frag);
   f(0,.314,0,.278,.186,.285,0x41cdb4,7,0,0,0,frag);
   for(let i=0;i<10;i++){
     const a=TAU*i/10;
     f(.192*sin(a),.211,.192*cos(a),.127,.059,.051,i%2?gold:ivory,7,a)
   }
   f(0,.216,.214,.104,.104,.059,ivory,7,0,0,.786)
 }else if(id in {light:1,heavy:1,shells:1,cell:1,rocket:1}){
   const battery=id==='cell',h=id==='rocket'?.433:battery?.276:id==='heavy'?.245:.181;
   f(0,.049,0,.378,.096,.216,coal);
   for(let j=-1;j<=1;j++){
     const x=j*.117;
     f(x,h/2+.079,0,.09,h,.125,battery?steel:id==='shells'?0xc73e43:gold);
     f(x,h+.088,0,.069,.061,.078,battery?c:id==='rocket'?0xfb614c:ivory,7);
     f(x,.122,0,.096,.055,.144,c,7)
   }
 }else{
   // Street-only devices, including the weather projector.
   const tube=id==='orbit',laser=id==='glaze',w=tube?.861:.971;
   f(-.12*w,.296,0,.524*w,.164,.122,coal);
   f(.214*w,.291,0,.525*w,tube?.257:.102,tube?.265:.101,steel,5);
   f(-.288*w,.177,0,.121,.293,.1,coal,0,0,0,-.28);
   f(-.376*w,.275,0,w*.29,.202,.116,coal);
   f(.456*w,.297,0,.099,tube?.274:.121,tube?.27:.119,coal);
   f(.512*w,.297,0,.023,tube?.172:.083,tube?.173:.081,c,7);
   f(-.094*w,.312,0,.342*w,.043,.139,c,7);
   if(!tube)f(.039,.165,0,.127,.232,.11,laser?c:dark,laser?7:0,0,0,.216);
   if(laser){f(-.136,.397,0,.085,.11,.079,steel);f(-.133,.482,0,.401,.095,.1,coal);f(.056,.482,0,.055,.102,.104,c,7)}
   if(tube||laser)for(let j=0;j<3;j++)f(.097+j*.103,.296,0,.044,tube?.288:.136,tube?.289:.143,c,7)
 }
}
function reward(x,y,z,id,tier=ItemGrade.of(id),phase=0,flying=false,simple=false){
 if(!Number.isFinite(x+y+z))return;
 const d=hypot(x-camera.position.x,z-camera.position.z,y-camera.position.y);
 if(d>145)return;
 const r=sizeOf[id]||.684;
 if(!flying)light(x,y,z,r,tier,d,phase*.471,props.has(id));
 if(d>73||simple){
   if(simple&&d<73){
     dyn.add(trs(art,x,y+.139,z,.38,.246,.318,.19),coal);
     dyn.add(trs(art,x,y+.247,z,.404,.068,.336,.19),colour(tier),7)
   }else if(!props.has(id))dyn.add(trs(art,x,y+.273,z,.421,.347,.34,.576),colour(tier),7);
   return
 }
 const angle=props.has(id)?phase*1.14:sim*.72+phase;
 trs(art,x,y+.047,z,1,1,1,angle);
 shape(id,tier,(...args)=>model(art,...args))
}
