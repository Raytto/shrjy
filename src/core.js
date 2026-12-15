// ─── core.js ───
'use strict';
const $=id=>document.getElementById(id), V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), M=()=>new T.Matrix4();
const {sin,cos,sqrt,abs,floor,ceil,min,max,round,hypot,PI,atan2,pow,exp}=Math,TAU=PI*2,HPI=PI/2;
const clamp=(x,l=0,h=1)=>max(l,min(h,x)), mix=(a,b,k)=>a+(b-a)*k, damp=(a,b,h,t)=>mix(a,b,1-exp(-h*t)),ang=(a,b)=>atan2(sin(b-a),cos(b-a));
let seed=18271;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const rr=(a=0,b=1)=>a+(b-a)*rnd(),pick=a=>a[floor(rnd()*a.length)],sig=()=>rnd()<.5?-1:1,forward=(a,p=0)=>V(sin(a)*cos(p),sin(p),-cos(a)*cos(p));
const col=new T.Color(),m1=M(),m2=M(),m3=M(),mx=M(),vv=V(),vw=V(),sc=V(),qr=new T.Quaternion(),eu=new T.Euler();
function trs(m,x,y,z,w,h,d,ry=0,rx=0,rz=0){
 if(ry===0&&rx===0&&rz===0)return m.makeScale(w,h,d).setPosition(x,y,z);
 return m.compose(vv.set(x,y,z),qr.setFromEuler(eu.set(rx,ry,rz,'YXZ')),sc.set(w,h,d));
}
const canvas=$('world'),scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.065,3250),mirror=new T.PerspectiveCamera(),sunCam=new T.OrthographicCamera(-84,84,84,-84,1,1040);
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
renderer.autoClear=false;renderer.setClearColor(0xb6dbf6);renderer.info.autoReset=false;
const sunlight=V(-.48,.87,.46).normalize();
sunCam.position.copy(sunlight).multiplyScalar(150);sunCam.lookAt(0,0,0);sunCam.updateMatrixWorld();
const lightM=M().multiplyMatrices(sunCam.projectionMatrix,sunCam.matrixWorldInverse);
const shadowSize=matchMedia('(pointer:coarse)').matches?1536:2560;
const shadows=new T.WebGLRenderTarget(shadowSize,shadowSize,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
shadows.depthTexture=new T.DepthTexture(shadowSize,shadowSize,T.UnsignedIntType);
// A cached city map cannot carry fast traffic: at 180 km/h even two missed
// frames detach the shadow by more than a car width. Layer 1 only has live casters.
const motionCam=new T.OrthographicCamera(-68,68,68,-68,1,1040),motionM=M();
motionCam.layers.set(1);
const motionShadows=new T.WebGLRenderTarget(768,768,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
motionShadows.depthTexture=new T.DepthTexture(768,768,T.UnsignedIntType);
const refl=new T.WebGLRenderTarget(640,360,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
const uniforms={shower:{value:new T.Vector4()},dialTime:{value:12},roadMap:{value:null},facadeMap:{value:null},extraMap:{value:null},shadowSize:{value:shadowSize},sun:{value:sunlight},lightM:{value:lightM},shadeMap:{value:shadows.depthTexture},imageMap:{value:null},clock:{value:0},mirrorM:{value:M()},reflMap:{value:refl.texture},mirrorOn:{value:1},fire:{value:new T.Vector4(0,0,0,0)},eye:{value:V()},blue:{value:new T.Vector4(0,0,0,0)}};
Object.assign(uniforms,{motionMap:{value:motionShadows.depthTexture},motionSize:{value:motionShadows.width},motionM:{value:motionM}});
let W=0,H=0,quality=1,frame=0,shadowDirty=true,reflectDirty=true,sim=0,now=0,dt=0,paused=false,slow=false,soundOn=false,mutedUI=false,director=null,isTouch=matchMedia('(pointer:coarse)').matches,shaking=0,kick=0,tool=0,score=0,combo=1,comboUntil=0,stats={},goal=0,high=0,player,subject=null,vehicle=null,cool=0,modeCam=0,aiming=false;
// A resize clears the WebGL drawing buffer even while gameplay is paused.
let pauseFrameDirty=true;
function resize(){
 pauseFrameDirty=true;
 W=innerWidth;H=innerHeight;if(!W||!H)return;
 camera.aspect=W/H;camera.updateProjectionMatrix();
 const r=min(devicePixelRatio||1,quality===2?2:1.5,sqrt((budget?.pixels||2240000)/(W*H)));
 const f=budget?.mirrorRes??.5;
 if(budget?.tier>=0){
   const target=min(isTouch?1536:3072,renderer.capabilities.maxTextureSize,budget.tier<2?1280:budget.tier<3?1792:budget.tier<5?2560:3072);
   const liveSize=min(target,isTouch||budget.tier<2?768:budget.tier<5?1024:1536);
   if(motionShadows.width!==liveSize){
     motionShadows.setSize(liveSize,liveSize);
     uniforms.motionSize.value=liveSize;
   }
   if(shadows.width!==target){
     shadows.setSize(target,target);
     uniforms.shadowSize.value=target;
     shadowDirty=true
   }
 }
 if(abs(renderer.getPixelRatio()-r)>1e-5)renderer.setPixelRatio(r);
 if(canvas.width!==floor(W*r)||canvas.height!==floor(H*r))renderer.setSize(W,H,false);
 refl.setSize(max(240,round(W*r*f)),max(140,round(H*r*f)));
 uniforms.mirrorOn.value=quality>0?1:0;reflectDirty=true;
}
addEventListener('resize',resize);resize();
const glnoise=`
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 x){vec2 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);}
float fb(vec2 x){mat2 m=mat2(.8,.6,-.6,.8);float v=.53*noise(x);x=m*x*2.1;v+=.27*noise(x);x=m*x*2.23;v+=.14*noise(x);x=m*x*2.35;v+=.06*noise(x);return v;}
`;
const cityHaze=`uniform vec4 shower;
float rainCircles(vec2 at,float time){
  vec2 pq=at*1.06,c=floor(pq);vec3 hash3=fract(vec3(c.xyx)*vec3(.2091,.143,.1272));
  hash3+=dot(hash3,hash3.yzx+23.23);
  vec3 turn=fract((hash3.xxy+hash3.yzz)*hash3.zyx);
  float phase=fract(time*(1.51+turn.y*.536)+turn.z*3.);
  float d=length(fract(pq)-.295-.41*turn.xy);
  float ring=(1.-smoothstep(.012,.031,abs(d-phase*.29)))*(.994-phase);
  float k=(1.-smoothstep(.012,.037,abs(d-phase*.186)))*.35;
  return (ring+k*phase)*smoothstep(.163,.482,turn.z);
}
vec3 hazeColor(vec3 rd){
   float sunSide=max(0.,dot(rd,solar)),side=sunSide*sunSide*sunSide;
   vec3 shade=mix(vec3(.055,.088,.175),vec3(.758,.852,.913),cycle.x);
   shade+=vec3(.084,.067,.048)*pow(sunSide,7.)*cycle.x;
   float dawnPower=cycle.y*(.38+.53*cycle.w);
   vec3 horizon=mix(vec3(.366,.343,.503),vec3(.652,.483,.397),side);
   shade=mix(shade,horizon,dawnPower);
   vec3 storm=mix(vec3(.086,.122,.214),vec3(.607,.702,.771),cycle.x);
   return mix(shade+vec3(.032,.061,.128)*cycle.z*pow(max(dot(rd,-solar),.0),6.),storm,shower.x*.873);
 }`;
const groundBackdrop=`
uniform sampler2D roadMap,districtInk;
uniform vec4 districtInkRect;
vec3 groundBase(vec2 at,vec2 city,vec2 dx,vec2 dy,bool detail){
 vec2 delta=at-districtInkRect.xy;
 vec2 edge=.5/districtInkRect.zw-abs(delta);
 float inset=min(edge.x,edge.y);
 vec3 ink=vec3(0.);
 if(inset<48.){
   vec2 s=vec2(1./3200.,-1./6760.);
   ink=textureGrad(roadMap,clamp(city,0.,1.),dx*s,dy*s).rgb;
 }
 if(inset>0.){
   vec2 s=districtInkRect.zw*vec2(1.,-1.),uv=.5+delta*s;
   vec3 paint=textureGrad(districtInk,uv,dx*s*.91,dy*s*.91).rgb;
   // Recover the contrast of sub-metre markings when a narrow field of view
   // magnifies the distant painting. Leave the sky and minification untouched.
   if(detail){
      vec2 pixel=1./vec2(textureSize(districtInk,0));
      float gain=1.-smoothstep(.64,1.68,length((abs(dx)+abs(dy))*s/pixel));
      if(gain>0.){
        vec3 around=textureLod(districtInk,uv+vec2(pixel.x,0.),0.).rgb
                   +textureLod(districtInk,uv-vec2(pixel.x,0.),0.).rgb
                   +textureLod(districtInk,uv+vec2(0.,pixel.y),0.).rgb
                   +textureLod(districtInk,uv-vec2(0.,pixel.y),0.).rgb;
        paint+=gain*clamp((4.*paint-around)*.32,-.038,.136);
      }
   }
   ink=mix(ink,paint,smoothstep(0.,48.,inset));
 }
 return ink;
}`;
const sky=new T.Mesh(new T.SphereGeometry(3100,42,22),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
fragmentShader:glnoise+groundBackdrop+`varying vec3 v;uniform vec3 solar;uniform vec4 cycle;uniform float clock;uniform vec4 immersion;
${cityHaze}
void main(){
 vec3 d=normalize(v);float h=max(.0,d.y),sh=max(.0,solar.y);
 float day=cycle.x,warm=cycle.y,night=cycle.z,tw=cycle.w;
 float ax=dot(d,solar),s=max(ax,0.),m=max(-ax,0.);
 float az=dot(normalize(vec3(d.x,.001,d.z)),normalize(vec3(solar.x,.001,solar.z)))*.5+.5;
 vec3 horizon=mix(vec3(.088,.146,.275),vec3(.956,.944,.88),day);
 vec3 high=mix(vec3(.015,.036,.112),vec3(.191,.49,.823),day);
 horizon=mix(horizon,mix(vec3(.824,.418,.507),vec3(1.,.632,.282),az),warm*(.68+.32*az));
 high=mix(high,mix(vec3(.073,.116,.294),vec3(.281,.433,.718),day),warm);
 vec3 c=mix(horizon,high,pow(min(1.,h*1.254),.553));
 c+=vec3(.197,.046,.085)*tw*exp(-9.*abs(h-.14))*(1.-az);
 vec2 sp=d.xz/(.56+h)*234.;vec2 star=floor(sp);
 float density=hash(star+7.);
 float blink=.86+.14*cos(clock*1.78+632.*density);
 float starCore=1.-smoothstep(.016,.26,length(fract(sp)-.51));
 c+=vec3(.79,.912,1.)*smoothstep(.988,1.,density)*starCore*blink*night*smoothstep(.044,.29,h);
 vec3 gold=mix(vec3(1.,.965,.731),vec3(1.,.454,.162),warm);
 c+=gold*(.082*pow(s,8.)+.207*pow(s,82.)+.407*pow(s,952.))*(day+.31*tw);
 c+=vec3(.224,.403,.766)*night*(.231*pow(m,31.)+.45*pow(m,420.));
 float moon=smoothstep(.99925,.99943,m)*night;
 float moonlight=.85+.134*fb(d.xz*240.-d.y*120.);
 c=mix(c,vec3(.865,.94,1.)*moonlight,moon);
 c+=vec3(1.,.911,.661)*smoothstep(.999835,.999928,s)*1.22*smoothstep(-.062,.012,solar.y);
 vec2 p=(d.xz+vec2(.096,.051))/(h+.108)*3.1+vec2(clock*.019,clock*.0046);
 float f=fb(p),fluff=fb(p+solar.xz*.159);
 float clouds=smoothstep(.509,.699,f+.072*noise(p*5.)+.057*noise(p*21.))*smoothstep(.006,.163,h);
 float rim=smoothstep(.0,.23,f-fluff+.102);
 vec3 base=mix(vec3(.087,.129,.245),vec3(.727,.809,.912),day);
 vec3 lit=mix(vec3(.189,.258,.378),vec3(1.,.997,.976),day);
 base=mix(base, mix(vec3(.292,.209,.395),vec3(.709,.427,.481),day),warm*.83);
 lit=mix(lit, mix(vec3(.941,.418,.346),vec3(1.,.776,.412),az),warm*.96);
 vec3 cloud=mix(base,lit,rim)+.45*pow(s,12.)*gold*(tw+day*.61)+.172*pow(m,13.)*night;
 c=mix(c,cloud,clouds*(.944-.325*max(pow(s,176.),pow(m,201.))));
 c+=gold*.042*pow(s,23.)*warm;
 if(shower.x>.001){
    vec3 low=mix(vec3(.083,.111,.202),vec3(.572,.684,.775),day);
    vec3 bank=mix(vec3(.026,.042,.083),vec3(.274,.387,.504),day);
    vec3 storm=mix(low,mix(bank,low,smoothstep(.33,.775,f+.164*rim)),smoothstep(.008,.338,h));
    storm+=vec3(.126,.083,.035)*pow(s,7.)*(.4+rim)*day;
    c=mix(c,storm,smoothstep(0.,1.,shower.x)*.939);
 }

 // The high plateau and distant neighbourhoods share the same aerial perspective as solid meshes.
 // Low layers of hills sit several kilometres behind the playable blocks. Keep the sea horizon flat.
 float altitude=max(0.,cameraPosition.y);
 if(d.y<.14){
   vec3 atmosphere=hazeColor(d);
   vec2 v2=normalize(d.xz);
   float waterHorizon=smoothstep(1750.,4800.,cameraPosition.z+v2.y*7200.);
   float hill1=fb(v2*5.1+71.4)*.038+fb(v2*21.6+7.9)*.019+fb(v2*97.4)*.006;
   float hill2=fb(v2*7.2+39.6)*.024+fb(v2*46.62)*.014+fb(v2*172.7)*.003;
   float highRidge=(.0036+hill1)*(1.-waterHorizon)-altitude/16120.;
   float lowRidge=(hill2-.004)*(1.-waterHorizon)-altitude/9700.;
   float glow=.14*smoothstep(.56,1.,s)*cycle.w;
   vec3 farHaze=mix(atmosphere,mix(vec3(.362,.283,.371),vec3(.86,.59,.432),s),glow*1.46);
   c=mix(c,mix(farHaze,c,.204),.94*(1.-smoothstep(highRidge-.0036,highRidge+.004,d.y)));
   c=mix(c,mix(atmosphere,c,.092),1.-smoothstep(lowRidge-.006,lowRidge+.001,d.y));
   c=mix(c,atmosphere,1.-smoothstep(lowRidge-.057,lowRidge,d.y));
   if(d.y<0.&&cameraPosition.y>0.){
     float ray=-cameraPosition.y/min(-.0001,d.y);
     vec2 hit=cameraPosition.xz+ray*d.xz;
     vec2 xy=vec2((hit.x+2120.)/3200.,1.-(hit.y+4880.)/6760.);
     vec3 terrain=groundBase(hit,xy,dFdx(hit),dFdy(hit),false)*mix(vec3(.31,.39,.56),vec3(.99,1.,1.08),day);
     vec3 surface=mix(terrain,atmosphere,1.-exp(-ray*.00028-pow(ray*.0006,2.)));
     vec3 sea=mix(vec3(.031,.306,.397)*(.35+.65*day),atmosphere,1.-.57*exp(-ray*.00148));
     if(hit.y>1880.)surface=sea;
     c=mix(c,surface,1.-smoothstep(1990.,4410.,ray));
   }
 }
 if(immersion.x>.02)c=mix(c,mix(vec3(.031,.371,.442),vec3(.158,.393,.323),immersion.z)*(.589+.25*d.y+.35*day)*(.54+.46*day)*max(.51,1.-immersion.x*.021),smoothstep(.02,.19,immersion.x));
 gl_FragColor=vec4(c,1.);
}`}));
sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky);
const shadowMat=new T.ShaderMaterial({colorWrite:false,vertexShader:`void main(){
 vec4 p=vec4(position,1.);
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 #endif
 gl_Position=projectionMatrix*viewMatrix*modelMatrix*p;
}`,fragmentShader:`void main(){gl_FragColor=vec4(1.);}`});
const sampleShadow=`
uniform sampler2D motionMap;uniform float motionSize;uniform mat4 motionM;
uniform sampler2D shadeMap;uniform float shadowSize;uniform mat4 lightM;uniform vec3 sun;
uniform vec4 cycle;uniform vec3 solar;uniform vec3 lampOrigin;uniform sampler2D lampAtlas,promenade;
uniform vec4 immersion;
vec3 underwater(vec3 c,vec3 p,vec3 dir,float dist,float tm){
 if(immersion.x<=.01)return c;
 float depth=immersion.x;
 float v=1.-exp(-dist*(.061+.039*immersion.z+.0014*depth));
 vec3 clear=mix(vec3(.031,.371,.442),vec3(.158,.393,.323),immersion.z);
 float sunlit=cycle.x+.21*cycle.y;
 float haze=.589+.25*dir.y+.35*sunlit;
 vec3 light=clear*haze*(.54+.46*sunlit)*max(.51,1.-depth*.021);
 vec2 q=p.xz-.73*solar.xz*p.y;
 float a=sin(2.61*q.x+.62*sin(q.y*2.06-tm)+tm*1.11)*cos(q.y*2.77+.612*cos(3.82*q.x+tm)-tm*.54);
 float b=sin(1.426*q.y+.76*sin(2.85*q.x+tm))-cos(1.83*q.x+.91*cos(2.169*q.y+tm)+tm*.6);
 float web=1.-smoothstep(.0,.173,abs(a+.51*b));
 float caustic=web*web+.41*pow(max(0.,1.-abs(a)),9.);
 vec3 tint=c*vec3(.712,.91,.819)+vec3(.032,.182,.215)*.5;
 tint+=(vec3(.268,.281,.192)*caustic+.097*smoothstep(-.5,1.,a+b))*sunlit/(1.-min(0.,p.y*.106));
 vec3 blue=mix(tint,light,v);
 return mix(c,blue,smoothstep(.01,.29,depth));
}

${cityHaze}
vec3 ambientColor(){
 vec3 base=mix(vec3(.300,.409,.590),vec3(.845,.932,1.064),cycle.x);
 return mix(base,vec3(.736,.566,.624),cycle.y*(.65+.35*cycle.x))*mix(vec3(1.),vec3(.888,.943,1.),shower.x);
}
vec3 sunColor(){
 vec3 b=mix(vec3(.185,.243,.422),vec3(.51,.408,.265),cycle.x);
 return mix(b,vec3(.857,.375,.116),cycle.y*(.29+.71*cycle.x))*(1.-.862*shower.x);
}
vec3 cityLight(vec3 p){
 vec2 dx=(p.xz-lampOrigin.xz)/160.;
 float r=max(abs(dx.x),abs(dx.y));
 if(cycle.z<.01 || p.y>24.)return vec3(0.);
 float ramp=1.-smoothstep(.393,.497,r);
 float level=1.-smoothstep(1.,10.,abs(lampOrigin.y-p.y));
 vec3 nearLight=ramp>.001?texture2D(lampAtlas,dx+.5).rgb*ramp*level:vec3(0.);
 vec2 at=(p.xz+vec2(2120.,4880.))/vec2(3200.,6760.);
 if(min(min(at.x,at.y),min(1.-at.x,1.-at.y))<0.)return nearLight*cycle.z;
 float floorLevel=(1.-smoothstep(8.,22.,p.y))*smoothstep(-5.5,-.33,p.y);
 vec3 glow=texture2D(promenade,at).rgb*floorLevel;
 return (nearLight+glow*(.942-.557*ramp*level))*cycle.z;
}
uniform sampler2D districtDepth;uniform mat4 districtM;uniform float districtSize;
float cityCloud(vec3 p,vec3 n){
  vec3 q=(districtM*vec4(p+n*1.65,1.)).xyz*.5+.5;
  float edge=max(abs(q.x-.5),abs(q.y-.5));
  if(q.z<=0.||q.z>=1.||edge>.499)return 1.;
  vec2 f=fract(q.xy*districtSize-.5),base=q.xy-f/districtSize;
  vec4 l=vec4(texture2D(districtDepth,base).r,texture2D(districtDepth,base+vec2(1,0)/districtSize).r,texture2D(districtDepth,base+vec2(0,1)/districtSize).r,texture2D(districtDepth,base+1./districtSize).r);
  vec4 t=smoothstep(vec4(q.z-.00145),vec4(q.z-.00066),l);
  float shade=mix(mix(t.x,t.y,f.x),mix(t.z,t.w,f.x),f.y);
  return mix(.114+shade*.886,1.,smoothstep(.38,.499,edge));
}
float filteredDepth(sampler2D tile,vec3 q,float size){
 vec2 f=fract(q.xy*size-.5),base=q.xy-f/size;
 vec4 taps=vec4(texture2D(tile,base).r,texture2D(tile,base+vec2(1,0)/size).r,
                texture2D(tile,base+vec2(0,1)/size).r,texture2D(tile,base+1./size).r);
 vec4 t=smoothstep(vec4(q.z-.000108),vec4(q.z-.000035),taps);
 return mix(mix(t.x,t.y,f.x),mix(t.z,t.w,f.x),f.y);
}
float staticShadow(vec3 p,vec3 n){
 vec3 q=(lightM*vec4(p+n*.047,1.)).xyz*.5+.5;
 float rim=max(abs(q.x-.5),abs(q.y-.5));
 float distant=1.;
 if(q.z<=0.||q.z>=1.||rim>.386)distant=cityCloud(p,n);
 if(q.z<=0.||q.z>=1.||rim>.498)return distant;
 float samplePCF=filteredDepth(shadeMap,q,shadowSize);
 float border=smoothstep(.386,.498,max(abs(q.x-.5),abs(q.y-.5)));
 return mix(samplePCF,distant,border);
}
float shadow(vec3 p,vec3 n){
 float fixedShade=staticShadow(p,n);
 vec3 q=(motionM*vec4(p+n*.047,1.)).xyz*.5+.5;
 float rim=max(abs(q.x-.5),abs(q.y-.5));
 if(rim>.498||q.z<=0.||q.z>=1.)return fixedShade;
 float liveShade=filteredDepth(motionMap,q,motionSize);
 return min(fixedShade,mix(liveShade,1.,smoothstep(.38,.498,rim)));
}
`;
const sharedVS=`
attribute vec4 detail;
varying vec3 pos,N,tint;varying vec2 st;flat varying vec4 meta;
void main(){
 mat3 b=mat3(instanceMatrix);N=normalize(b*(normal/max(vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2])),vec3(.0000001))));
 pos=(instanceMatrix*vec4(position,1.)).xyz;
 #ifdef PANEL_PRISM
 // Facet bases can be skewed. Transform normals with the cofactor matrix.
 N=normalize(cross(b[1],b[2])*normal.x+cross(b[2],b[0])*normal.y+cross(b[0],b[1])*normal.z);
 #endif
 tint=instanceColor;meta=detail;st=uv;
 if(detail.w>8.){
   float axis=floor(detail.w/16.);
   meta.w=detail.w-axis*16.;
   float face=axis<1.5?normal.z:axis<2.5?normal.x:normal.y;
   if(abs(face)<.5){
     // The exposed edge is a cross section, never a repeated window texture.
     float id=floor(detail.x+.5);
     meta.y=(axis<2.5&&(id==6.||(id>=8.&&id<=23.)||id>=62.))?1.:0.;
     meta.x=-2.;meta.z=1.;
     st.x=.5+(axis<1.5?position.z:axis<2.5?position.x:position.y);
   }
 }
 gl_Position=projectionMatrix*(viewMatrix*vec4(pos,1.));
 // Give the shared top of neighbouring terrain slabs depth priority over
 // their buried walls. Exposed cut faces still render inside a missing slab.
 if(detail.x==61.&&normal.y==0.)gl_Position.z+=gl_Position.w*.00000054;
}`;
const solidMat=new T.ShaderMaterial({uniforms,vertexShader:sharedVS,fragmentShader:sampleShadow+glnoise+groundBackdrop+`
uniform sampler2D pave0,pave1,pave2,pave3;uniform vec4 pave0Rect,pave1Rect,pave2Rect,pave3Rect;uniform vec4 portals[4];
uniform vec4 d4Lots[16];uniform int d4Count;
uniform sampler2D channelMask,imageMap,reflMap,facadeMap,extraMap;uniform float mirrorOn,clock,dialTime;
uniform vec4 fire,blue;uniform mat4 mirrorM;
varying vec3 pos,N,tint; varying vec2 st;flat varying vec4 meta;
// The outer quarter of each painting fades into the next without a hard
// boundary. The altitude floor avoids wasting work on invisible fine detail.
vec3 brushSample(sampler2D sheet,vec4 rect,vec2 at,vec2 dx,vec2 dy){
 vec2 s=rect.z*vec2(1.,-1.),uv=.5+(at-rect.xy)*s;
 // Tighten magnified edges near the centre of each texel. Leave minified
 // strokes on the anisotropic mip chain, especially at grazing angles.
 vec2 size=vec2(textureSize(sheet,0));
 vec2 f=fract(uv*size-.5);
 vec2 w=1.-smoothstep(vec2(.2),vec2(.95),(abs(dx)+abs(dy))*rect.z*size);
 uv+=.71*w*(f*f*(3.-2.*f)-f)/size;
 return textureGrad(sheet,uv,dx*s*.91,dy*s*.91).rgb;
}
vec3 groundInk(vec2 at,vec2 city,vec2 dx,vec2 dy){
 float d=max(length(at-cameraPosition.xz),abs(cameraPosition.y)*.4);
 vec4 end=vec4(pave0Rect.w,pave1Rect.w,pave2Rect.w,pave3Rect.w);
 vec4 start=end*.75;
 vec4 t=smoothstep(start,end,vec4(d));
 vec3 ink=vec3(0.);
 if(d>start.w)ink=groundBase(at,city,dx,dy,true);
 if(d<end.w&&d>start.z)ink=mix(brushSample(pave3,pave3Rect,at,dx,dy),ink,t.w);
 if(d<end.z&&d>start.y)ink=mix(brushSample(pave2,pave2Rect,at,dx,dy),ink,t.z);
 if(d<end.y&&d>start.x)ink=mix(brushSample(pave1,pave1Rect,at,dx,dy),ink,t.y);
 if(d<end.x)ink=mix(brushSample(pave0,pave0Rect,at,dx,dy),ink,t.x);
 return ink;
}
// A path is paved with alternating stone courses. Scale fine aggregate and
// lawn blades by the projected pixel footprint to prevent sparkle in motion.
vec3 finishGround(vec3 ink,vec2 at,vec2 footprint){
 float span=max(footprint.x,footprint.y);
 float grass=smoothstep(.018,.061,min(ink.g-ink.r,(ink.g-ink.b)*.62));
 float walk=smoothstep(.485,.605,ink.g)*(1.-grass)*(1.-smoothstep(.79,.88,ink.r));
 walk*=1.-smoothstep(.012,.062,fwidth(ink.g));
 float grain=1.-smoothstep(.005,.027,span);
 float rough=1.-smoothstep(.07,.37,span);
 float tone=1.+(.055+.064*grass)*(noise(at*.71)-.5)*(1.-smoothstep(.34,1.42,span));
 if(grass>.01){
    float swath=abs(fract(dot(at,vec2(.171,.057)))-.5);
    tone+=grass*((noise(at*.073)-.5)*.074+.047*(smoothstep(.19,.32,swath)-.5)*(1.-smoothstep(.34,1.74,span)));
 }
 if(rough>0.){
    if(span<.084){
       tone+=grain*(noise(at*83.37)-.5)*mix(.193,.125,walk);
       tone+=(1.-smoothstep(.024,.084,span))*(noise(at*21.31)-.5)*.104;
    }
    tone+=rough*(noise(at*6.11)-.5)*(.078+.104*grass);
    if(grass>.01){
       vec2 fleck=at*vec2(26.,14.);
       fleck.x+=fleck.y*.49;
       float blade=hash(floor(fleck));
       float tip=abs(fract(fleck.x)-.5)*2.+fract(fleck.y)*.45;
       tone+=grass*(1.-smoothstep(.014,.055,span))*(blade-.5)*(.31-.23*smoothstep(.24,1.,tip));
       ink+=vec3(.056,.042,-.022)*grass*rough*(noise(at*2.77)-.46);
    }
    if(walk>.01){
       // Raised guiding studs only on the ochre pedestrian strips.
       float studs=smoothstep(.183,.315,ink.r-ink.b)*(1.-smoothstep(.836,.906,ink.r));
       if(studs>.01&&span<.036){
          vec2 point=fract(at*14.2)-.5;
          float emboss=smoothstep(.086,.299,length(point+vec2(.07,.08)))-smoothstep(.086,.299,length(point-vec2(.07,.08)));
          tone+=studs*walk*emboss*.246*(1.-smoothstep(.012,.036,span));
       }
       vec2 dim=vec2(.82,.41),grid=at/dim;
       grid.x+=.5*mod(floor(grid.y),2.);
       vec2 uv=fract(grid),gap=min(uv,1.-uv)*dim;
       vec2 aa=max(footprint*.59,vec2(.001));
       vec2 line=1.-smoothstep(vec2(.006)-aa,vec2(.006)+aa,gap);
       line*=min(vec2(1.),.013/aa);
       float slab=hash(floor(grid));
       tone+=walk*rough*((slab-.5)*.094-.287*max(line.x,line.y));
    }
 }
 return ink*tone;
}
void main(){
 vec3 n=normalize(N);vec3 rd=pos-cameraPosition;float dist=length(rd);rd/=max(.001,dist);
 vec3 ref=reflect(rd,n);float nv=max(0.,dot(-rd,n));float id=floor(meta.x+.5);
 float offsetID=floor(max(0.,meta.x-id)*8192.+.5);
  vec2 uv=(st+vec2(floor(offsetID/64.),mod(offsetID,64.)))*meta.yz;vec2 t=(mod(vec2(id,63.-id),vec2(8.,64.)));
 t.y=7.-floor(id/8.);
 vec2 r=fract(uv);vec2 tile=(t+(r*.982+.009))/8.;
 vec4 al=textureGrad(imageMap,tile,dFdx(uv)*.12275,dFdy(uv)*.12275);
  if(id== -2.){
    float edge=min(st.x,1.-st.x);
    float grain=hash(floor((pos.xy+pos.z*vec2(.713,.597))*19.));
    vec3 aggregate=mix(vec3(.46,.445,.41),vec3(.72,.70,.65),grain);
    vec3 frame=mix(vec3(.215,.274,.31),vec3(.38,.46,.49),grain);
    vec3 fill=mix(aggregate,frame,meta.y);
    float bead=1.-smoothstep(.019,.049,abs(edge-.137));
    fill=mix(fill,vec3(.12,.14,.16),bead*.88);
    vec3 trim=mix(vec3(.81,.77,.7),vec3(.57,.83,.91),meta.y);
    al=vec4(mix(trim,fill,smoothstep(.053,.087,edge)),1.);
    id=0.;
  }else if(id==61.){
    vec2 dx=dFdx(pos.xz),dy=dFdy(pos.xz);
    vec2 p=vec2((pos.x+2120.)/3200.,1.-(pos.z+4880.)/6760.);
     if(pos.z>1880.)discard;
     if(pos.x>-740.&&pos.x< -530.&&pos.z< -1850.){
       for(int j=0;j<4;j++){vec4 r=portals[j];if(pos.z>r.y&&pos.z<r.w&&abs(pos.x-r.x-(pos.z-r.y)*r.z)<17.15)discard;}
     }
    for(int j=0;j<16;j++){
       if(j>=d4Count)break;
       vec4 b=d4Lots[j];vec2 X=pos.xz-b.xy;
       if(abs(X.x)>50.||abs(X.y)>50.)continue;
       vec2 q=vec2(X.x*b.z-X.y*b.w,X.y*b.z+X.x*b.w);
       if(pos.y<-.011&&abs(q.x)<32.61&&abs(q.y)<36.47)discard;
       if((q.x< -32.365&&q.x> -47.53&&abs(q.y+27.45)<3.34)||
         (abs(q.x+19.7)<2.56&&abs(q.y)>9.14&&abs(q.y)<15.86))discard;
    }
    if(texture2D(channelMask,p).r>.501)discard;
    vec3 paint=groundInk(pos.xz,p,dx,dy);
    al.rgb=abs(n.y)>.1?finishGround(paint,pos.xz,abs(dx)+abs(dy)):vec3(.42,.35,.29);
 }else if(id>=260.&&id<=278.){
    float width0=meta.y, laneCount=id-260.;
    float side=abs((meta.z+1.-st.y)*width0/ceil(width0/8.64)-width0*.5);
    bool avenue=laneCount==12.,service=avenue&&side>20.;
    float stripe=(avenue||laneCount==8.)?3.55:min(3.62,max(2.94,(width0-1.5)/max(laneCount,1.)));
    float inner=service?22.56:(avenue||laneCount==8.)?2.61:(width0>2.5+stripe*laneCount?.78:0.);
    float rim=avenue?(service?29.66:16.83):laneCount*.5*stripe+inner;
    bool shoulder=(laneCount<2.||(laneCount==6.&&width0>34.4&&width0<34.6));
    vec3 road=side<rim+.24?vec3(.303,.327,.35):shoulder?vec3(.338,.371,.388):vec3(.628,.642,.617);
    // Pixel coverage for the boundaries of lane paint and for both ends of each dash.
    float aa=clamp(fwidth(side)*.6,.032,.76),dx=clamp(fwidth(st.x)*.58,.002,.5);
    float mark=(1.-smoothstep(.091-aa,.091+aa,abs(fract((side-inner)/stripe+.5)-.5)*stripe))*min(1.,.121/aa);
    float dash=1.-smoothstep(.27-dx,.27+dx,abs(fract(st.x-.23)-.5));
    dash=mix(dash,.54,smoothstep(.23,.5,dx));
    float line=max(mark*dash*(side>inner+.16&&side<rim-.16?1.:0.),(1.-smoothstep(.117-aa,.117+aa,abs(side-rim)))*min(1.,.157/aa));
    if(laneCount<2.)line=(1.-smoothstep(.122-aa,.122+aa,abs(side-width0*.393)))*min(1.,.163/aa);
    if(laneCount>=2.)road=mix(road,vec3(.997,.736,.226),(1.-smoothstep(.116-aa,.116+aa,abs(side-inner)))*min(1.,.155/aa));
    road=mix(road,vec3(.978,.981,.947),line);
    float aggregate=1.-smoothstep(.035,.13,max(fwidth(pos.x),fwidth(pos.z)));
    al.rgb=n.y>.74?road*(.988+.098*(hash(floor(pos.xz*13.))-.5)*aggregate):vec3(.723,.764,.74);
 }else if(id>=64.){
    if(id==487.||id==488.)id=184.;
    if(id==468.||id==469.){
      bool broadcast=id==469.;id=broadcast?185.:184.;
      uv=vec2((abs(n.x)>abs(n.z)?pos.z:pos.x)/(broadcast?11.976:12.735), pos.y/(broadcast?17.4193548:18.142857));
    }
    float num=id-(id<128.?64.:id>=300.?172.:128.),rows=id<128.?8.:21.;
    vec2 off=vec2(mod(num,rows),(rows-1.)-floor(num/rows));
    vec2 inv=vec2(1./rows),p=(off+fract(uv)*.987+.0065)*inv,dx=dFdx(uv)*inv*.985,dy=dFdy(uv)*inv*.985;
    al=id<128.?textureGrad(facadeMap,p,dx,dy):textureGrad(extraMap,p,dx,dy);
    if(abs(n.y)>.78&&id<80.)al=vec4(.51,.596,.64,1.);
 }

 vec3 base=tint*al.rgb;
 float nl=max(dot(sun,n),0.);float sh=shadow(pos,n);
 float ambient=.751+.16*n.y+.061*n.z;
 float sunlit=nl*sh;
 float ao=meta.w*mix(.74,1.,smoothstep(-.10,1.3,pos.y));
 vec3 lam=cityLight(pos)+vec3(.268,.238,.154)*cycle.z*(1.-smoothstep(1.,19.,dist))*smoothstep(-2.5,.0,pos.y);
  vec3 c=base*(ambientColor()*ambient+sunlit*sunColor()+lam)*ao;
  c+=lam*.14*clamp(n.y+.53,.13,1.);
 float glint=pow(max(0.,dot(ref,sun)),38.);
 vec2 e=min(st,1.-st);
 if((id>0.5&&id<2.5||id==61.)&&n.y>.8){
   float mott=al.r;
   c+=(id==61.?.065:.121)*ao*sunlit*(.32+.68*cycle.x);
   if(id!=61.)c*=.927+.074*noise(pos.xz*1.14)+.043*noise(pos.xz*6.2);
   float wet=smoothstep(.33,.66,noise(pos.xz*.48)*.67+.33*noise(pos.xz*1.8));
   float f=(.043+.458*pow(1.-nv,3.))*mix(1.,.48,cycle.x);
   float ripple=0.;
   if(shower.y>.001){
      wet=mix(wet,.497+.503*wet,shower.y);
      if(dist<32.&&shower.x>.035)ripple=rainCircles(pos.xz,clock)*(1.-smoothstep(6.,31.,dist))*shower.x;
      c*=1.-shower.y*.122;f=mix(f,.143+.408*pow(1.-nv,2.),shower.y*.828);
   }
   vec4 pt=mirrorM*vec4(pos.x,.0,pos.z,1.);vec2 uv2=pt.xy/max(pt.w,.001)*.5+.5;
   vec3 reflection=hazeColor(rd)*.812;
   if(mirrorOn>.5&&pt.w>0.&&min(min(uv2.x,1.-uv2.x),min(uv2.y,1.-uv2.y))>.001){
    uv2+=vec2(mott-al.b,al.g-.44)*(.029+.04*(1.-wet)+ripple*.113);
    reflection=texture2D(reflMap,uv2).rgb;
   }
   if(id==61.)f*=mix(.38,1.,shower.y);
   c=mix(c,reflection*(.69+.31*sh),f*(.34+.66*wet)*(id==61.?1.-.977*smoothstep(.015,.087,al.g-min(al.b,al.r)):id<1.5?1.:.43));
   c+=ripple*vec3(.18,.201,.221)*(.43+.57*cycle.x);
   c+=mix(vec3(.465,.64,.997),vec3(1.,.78,.42),cycle.x)*glint*sh*(.24+wet*.45)*(id==61.?1.-.996*smoothstep(.008,.064,al.g-min(al.b,al.r)):1.)+lam*(.6*wet*wet+.08)*pow(1.-nv,2.);
 }else if((id>=8.&&id<=23.&&al.a<.93)||id==6.||(((id>=62.&&id<80.)||id==145.||id==146.||id==362.||id==363.||id==364.||id==381.||id==399.||id==400.||id==407.||id==412.||id==413.||id==436.||id==437.||id==453.||id==454.||id==455.||(id>=390.&&id<=393.)||(id>=180.&&id<=187.&&id!=181.))&&al.a<.97)){
   vec3 wall=c;
   float glass=id==6.?1.:1.-smoothstep(.77,.93,al.a-(id>=8.&&id<=23.?0.:.04));
   float l=smoothstep(-.16,.6,ref.y);
   float k=pow(1.-nv,3.);
   float bld=fract(ref.x*1.4+ref.z*1.83+pos.x*.024+pos.z*.022);
   float cell=bld*5.,i=floor(cell);
   float skyline=mix(hash(vec2(i,1.)),hash(vec2(mod(i+1.,5.),1.)),smoothstep(.8,1.,fract(cell)));
   float rim=1.-smoothstep(.085,.135,ref.y-.16*skyline);
   vec3 sk=mix(vec3(.71,.83,.94),vec3(.23,.45,.68),l);
   sk=mix(sk,vec3(.105,.177,.25)+.12*smoothstep(.55,.65,bld)*(1.-smoothstep(.94,1.,bld)),rim);
   sk=mix(sk,vec3(.92,.54,.293),cycle.y*max(dot(ref,solar),0.)*.81);
   sk*=mix(vec3(.181,.276,.472),vec3(1.),cycle.x);
   c=mix(c,sk,clamp(.23+.39*k+.15*l,0.,.79))+.36*vec3(1.,.84,.56)*glint;
   if(((id>=62.&&id<80.)||id==145.||id==146.||id==362.||id==363.||id==364.||id==381.||id==399.||id==400.||id==407.||id==412.||id==413.||id==436.||id==437.||id==453.||id==454.||id==455.||(id>=390.&&id<=393.)||(id>=180.&&id<=187.&&id!=181.))){c*=.93+.085*smoothstep(0.,32.,pos.y);c+=.09*pow(1.-nv,2.)+vec3(.08,.055,.013)*step(.76,hash(floor(pos.xz*.39)+floor(pos.y*.45)))*.26;}if(id==6.){c*=.78+.33*st.y;c+=.126*smoothstep(.72,.82,st.y)+.075*smoothstep(.01,.025,abs(st.x+.48*st.y-.77))+.036*abs(sin(pos.y*15.));}
   if(meta.x>=468.&&meta.x<470.){
     bool news=meta.x>=469.;
     vec2 grid=uv*vec2(news?7.:9.,4.);
     float along=abs(fract(grid.x+.5)-.5);
     float rimV=1.-smoothstep(.011,.041+min(fwidth(grid.x),.48)*.69,along);
     float rimH=1.-smoothstep(.013,.036+min(fwidth(grid.y),.36)*.61,abs(fract(grid.y+.5)-.5));
     float horizon=smoothstep(-.835,.78,ref.y+pos.y*.001);
     float floorShade=.907+.093*(1.-smoothstep(.76,.802,fract(grid.y)));
     vec3 tone=news?mix(vec3(.267,.339,.395),vec3(.624,.715,.746),horizon):mix(vec3(.173,.28,.355),vec3(.47,.66,.72),horizon);
     c=mix(c,tone*tint*(.861+.169*sh*nl+.176*l)*floorShade,cycle.x*(news?.713:.706));
     c+=cycle.x*(rimV*(news?.027:.094)-rimH*(news?.112:.053))*mix(.366,1.,1.-smoothstep(106.,451.,dist));
     c+=cycle.x*vec3(.14,.135,.124)*pow(max(0.,dot(ref,sun)),98.);
   }
   if(id==399.||id==400.){ // matte silver curtain walls, two white fins per glass bay
     vec2 cw=abs(fract(uv*vec2(8.,4.))-.5);
     float steel=smoothstep(.46-fwidth(cw.x)*.36,.52+fwidth(cw.x)*.36,cw.x)+.73*smoothstep(.468,.528,cw.y);
     vec3 lake=mix(vec3(.455,.636,.738),vec3(.776,.873,.922),.78*l);
     c=mix(c,lake,clamp(.143+steel*.29+.101*abs(dot(n,vec3(.87,0.,.44))),0.,.621)*cycle.x);
   }
   if(id!=6.&&cycle.z>.01&&abs(n.y)<.65){
     bool hotel=id==399.,tower=id==400.;
     vec2 glassSlot=vec2(
       (id==183.||id==73.||id==71.)?7.:(id==184.||id==75.||id==74.||id==363.)?9.:id==381.||id==76.?10.:id==69.||id==67.||id==186.?5.:id==364.||id==77.||hotel||tower||id==407.||id==454.||id==455.?8.:id==412.||id==413.||id==436.||id==437.||id==453.?4.:(id==64.||id==66.||id==79.||id==180.)?4.:6.,
       id==183.||id==73.||id==74.||id==381.?5.:id==70.||id==364.?2.:(id==75.||id==77.)?7.:(id==182.||id==180.||id==64.||id==65.||id==68.||id==69.||id==71.||id==72.||id==79.||id==186.)?3.:4.);
     vec2 panes=uv*glassSlot;
     vec2 cellUV=fract(panes);
     float along=dot(pos.xz,vec2(n.z,-n.x));
     vec2 cell=vec2(floor(along*.46-.733*(cellUV.x-.5)),floor(pos.y*.247-.81*(cellUV.y-.5)));
     float on=hash(cell+17.21),t=hash(vec2(floor(cell.x*.39),cell.y)+id);
     float mask=1.-smoothstep(.64,.907,al.a);
     float warmBias=hotel?.74:tower?.187:.55;
     vec3 glass=mix(vec3(.453,.722,1.),vec3(1.,.737,.398),smoothstep(.72-warmBias,.97-warmBias,t));
     float fade=smoothstep(144.,731.,dist);
     float blind=mix(.265,1.,smoothstep(.12,.65,cellUV.y))*(1.-.356*smoothstep(.918,.991,cellUV.y));
     float lit=smoothstep(hotel?.544:.644,hotel?.742:.849,on);
     c*=1.-cycle.z*vec3(.354,.316,.31);
     c+=cycle.z*glass*min(1.,mask+.183)*mix(blind,.648,fade)*(.016+lit*(hotel?.87:.71));

   }

   if(meta.x==487.||meta.x==488.){
     // A pair of curved lanterns, with a translucent metal scrim in front of the glass.
     bool southTower=meta.x>487.5;
     vec2 cell=uv*vec2(9.,4.);
     float hu=pos.y/(southTower?4.216:3.489);
     float wu=cell.x;
     vec2 size=fwidth(vec2(wu,hu));
     float edgeFade=1.-smoothstep(.27,1.,size.x+size.y);
     float metal=1.-smoothstep(.028,.066+size.x*.28,abs(fract(wu+.5)-.5));
     float flr=1.-smoothstep(.046,.088+size.y*.41,abs(fract(hu+.5)-.5));
     vec2 motif=abs(fract(vec2(wu*.5+hu*1.42,wu*.5-hu*1.42)+.5)-.5);
     float mesh=1.-smoothstep(.028,.062+min(size.x+size.y,.55)*.52,min(motif.x,motif.y));
     float lightedge=pow(1.-nv,2.);
     vec3 frost=vec3(.778,.84,.875);
     vec3 bkg=mix(vec3(.31,.394,.444),vec3(.65,.754,.812),smoothstep(-.56,.73,ref.y));
     bkg*=.64+.29*sh*nl+.17*l;
     bkg=mix(bkg,frost,.06+edgeFade*(.29*metal+.27*mesh));
     bkg=bkg*(1.-.28*flr*mix(.47,1.,edgeFade))+.11*lightedge;
     vec3 prism=.086*vec3(1.,.88,.63)*pow(max(0.,dot(ref,sun)),51.);
     c=mix(c,bkg+prism,.889*cycle.x);
     if(cycle.z>.025){
       float y=(floor(pos.y*1.22)+.5)/1.22,x=floor(pos.z*1.35+.52*pos.x)*.741;
       float r=clock*.53;
       float wave=sin(.038*y+.055*x+r+.48*sin(.053*y-r*1.6));
       float s=1.-smoothstep(.06,.45,abs(wave));
       float river=.5+.5*sin(.047*y+.019*x+r*1.51);
       float petal=pow(max(0.,cos(.154*y+.04*x-r)*cos(.049*x+r)),6.);
       vec3 ember=mix(vec3(.75,.081,.058),vec3(.994,.381,.075),river);
       vec3 jade=mix(vec3(.033,.087,.378),vec3(.102,.656,.892),river);
       float gold=smoothstep(.12,.56,sin(r*.32));
       vec3 paint=mix(jade,ember,gold)+s*(vec3(.34,.55,.588)-gold*vec3(.1,.06,.4))+.292*petal;
       c=mix(c*.64,paint*(1.-.16*edgeFade*mesh),cycle.z*.917*smoothstep(3.6,11.,pos.y));
     }
   }
   c=mix(wall,c,glass);
 }else if(id==226.&&tint.b<.798){
   vec2 p=fract(uv*vec2(5.,2.));
   float grill=min(1.,.34*length(fwidth(uv)*vec2(5.,2.)));
   float rim=mix(smoothstep(.019,.081,min(p.x,1.-p.x)),.86,grill);
   float fade=smoothstep(.022,.454,p.y)*(1.-smoothstep(.784,1.,p.y));
   vec3 sun=mix(base,vec3(.795,.394,.256),.48)+.145*pow(1.-nv,3.);
   vec3 lit=tint*vec3(1.41,1.24,.985)*(.81+.31*fade);
   c=mix(sun,lit,cycle.z)*(.801+.23*rim)+.096*fade;
 }else if(id==226.||id==236.||id==227.){
   bool terrace=id==226.,pylon=id==227.;
   c=mix(c,base,pylon?.242:terrace?.174:.406);
   if(cycle.z>.001&&al.a<.978&&abs(n.y)<.54){
     vec2 parkPane=uv*vec2(terrace?8.:pylon?6.:3.,2.);
     vec2 room=floor(parkPane)+vec2(13.,floor((1.-meta.w)*32768.+.5));
     float lamp=hash(room+.217),on=smoothstep(pylon?.862:terrace?.825:.788,pylon?.934:terrace?.901:.862,lamp);
     vec2 f=fract(parkPane);
     float mask=1.-smoothstep(.724,.985,al.a);
     float tube=smoothstep(.673,.706,f.y)*(1.-smoothstep(.735,.767,f.y))*smoothstep(.28,.38,min(f.x,1.-f.x));
     vec3 office=mix(vec3(.665,.834,1.),vec3(1.,.722,.399),smoothstep(.43,.61,hash(room+7.13)));
     c+=cycle.z*on*mask*(office*(.178+.471*smoothstep(.18,.789,f.y))+vec3(.434)*tube);
   }
  }else if(id==401.){
    if(meta.x>401.14){
      float ridge=pow(1.-nv,2.);
      vec3 halo=mix(vec3(.683,.785,.91),vec3(1.,.590,.198),cycle.z);
      float pearl=clamp(.775+al.b*.39-abs(n.z)*.219,.24,1.);
      c=mix(c,halo*pearl,.143+ridge*.259+cycle.z*.45)+.079*glint;
      if(!gl_FrontFacing)c=mix(c,vec3(.97,.748,.456),.159+cycle.z*.104);
    }else{
       vec3 steel=mix(vec3(.603,.695,.779),vec3(.13,.53,.824),cycle.z);
       c=mix(c,steel*(.83+abs(n.x)*.112+.05*al.b),.418+.20*cycle.z);
       c+=cycle.z*base*vec3(.186,.51,.785);
    }
  }
 else if(id==181.){
   vec2 q=st-.5;
   float k=max(.0031,fwidth(st.x)*.76);
   float w=0.;
   for(int i=0;i<2;i++){
     float a=dialTime*(i==0?.523598776:6.28318531);
     vec2 hand=vec2(sin(a),cos(a));
     float along=clamp(dot(q,hand),-.046,i==1?.318:.234);
     w=max(w,1.-smoothstep(i==0?.014:.01,(i==0?.014:.01)+k,length(q-hand*along)));
   }
   c=mix(mix(c,base*vec3(1.,.958,.878),.68+.32*cycle.z),vec3(.126,.115,.133),w);
 }else if(id==48.&&meta.x>48.435&&meta.x<48.445){
    bool top=st.y>1.; vec2 q=st-vec2(.5,1.5);float r=length(q)*2.;
    float u=top?atan(q.y,q.x)*.15915494+.5:st.x,h=top?1.:st.y;
    float rib=abs(fract(u*(top?8.:16.)+.5)-.5);
    float seam=1.-smoothstep(.007,.022+.0015*min(dist,57.),rib);
    float rope=abs(fract(16.*u+1.15*h+.5)-.5);
    float web=1.-smoothstep(.005,.023,rope);
    float rim=top?smoothstep(.959,.991,r):smoothstep(.982,.991,h);
    float spiral=sin(u*50.2655+h*5.+clock*.73);
    vec3 uplight=mix(vec3(1.41,1.18,.837),vec3(.788,.69,.603),sqrt(h));
    if(top)uplight=mix(vec3(.612,.463,.361),vec3(.857,.691,.509),r);
    uplight+=vec3(.069,.092,.117)*spiral*spiral*(.46+h*.54);
    c=mix(mix(c,tint,.5),uplight,cycle.z);
    c+=vec3(.124,.1,.064)*web*cycle.z;
    c=mix(c,vec3(.24,.224,.19),clamp(rim*.861+seam*(top?.671:.22),0.,1.));
 }else if(id==48.&&meta.x>=48.36&&meta.x<48.4){
     float across=st.x*65.+dot(pos.xz,vec2(3.743,1.462));
     float top=step(.7,n.y);
     float lane=mix(st.y*3.17,(st.y+st.x)*4.,top);
     float speed=clock*(1.75+.852*top);
     float rip=noise(vec2(across,lane+speed*2.));
     float frizz=noise(vec2(across*2.+.34*rip,2.*lane+speed*7.));
     float glisten=smoothstep(.53,.89,frizz*.56+rip*.65);
     vec3 lamp=mix(vec3(1.,.907,.746),vec3(.724,.954,1.),cycle.x);
     vec3 bed=tint*(.48+.367*cycle.x+.061*sin(pos.y*8.))*(.842+.3*rip);
     c=mix(bed,lamp,.388*glisten+.154*pow(1.-nv,2.));
     float lace=1.-smoothstep(.0,.179,min(st.y,1.-st.y));
     c+=lamp*(.295*lace+.081)*(.421+frizz);
   }else if(id==48.&&meta.x>=48.12&&meta.x<48.36){
    if(meta.x<48.2&&n.y>.73){
        vec2 pts=abs(fract(st*vec2(7.,5.))-.5);
        float lines=1.-smoothstep(.477,.504,max(pts.x,pts.y));
        float grain=noise(pos.xz*.66+3.*noise(pos.xz*1.47)),marble=smoothstep(.378,.493,grain)*(1.-smoothstep(.49,.524,grain));
        c=mix(c,base*vec3(1.091,.984,.94),.613);
        c*=.804+.186*lines+.035*grain+.094*marble;
        vec2 q=pos.xz+ref.xz*clamp(3.57/max(.103,ref.y),1.,18.);
        float gloss=pow(1.-nv,2.);
        float w=abs(cos(q.x*.976)*cos(q.y*.976));
        c+=(vec3(.331,.298,.245)*smoothstep(.863,.996,w)+vec3(.15,.15,.155))*gloss;
    }else{c=mix(c,base*vec3(.943,.917,.881),.617);c+=.107*pow(1.-nv,2.);}
  }else if(id==268.&&pos.y<-.1&&n.y>.75){
   float lamp=1.-smoothstep(.0,7.8,abs(mod(pos.z+8.,16.)-8.));
   c+=base*vec3(.35,.398,.47)*smoothstep(1.,6.,-pos.y)*(.6+.4*lamp);
 }else if(id==7.){
   c=meta.x>7.416&&meta.x<7.446?mix(c,tint*1.119+.049,cycle.z):base*1.16+.07;
 }else if(id==5.||id==4.){
   c+=vec3(.17,.192,.21)*pow(1.-nv,3.)+sh*glint*.62;
   if(abs(n.y)<.3&&id==5.){c*=.91+.14*st.y;c+=.081*smoothstep(.895,.956,st.y);}
 }else if(id>=80.&&id<260.||id>=300.&&(id<362.||id>364.)&&id!=381.&&id!=399.&&id!=400.&&id!=401.&&id!=407.&&id!=412.&&id!=413.&&id!=436.&&id!=437.&&id!=453.&&id!=454.&&id!=455.&&id!=456.&&id!=375.&&id!=376.&&(id<390.||id>393.)){c=mix(c,base,(id>=128.&&id<=154.?mix(.73,.56,cycle.x):.56));}else if(id>=24.&&id<48.){c=mix(c,base,.26);}
 if(id==52.&&dist<189.){
    // Break sheets of uniform green into flat clusters, avoiding sparkle at distance.
    vec2 p=pos.xz+vec2(.714,-.894)*pos.y;
    float detail=hash(floor(p*5.73)),clump=hash(floor(p*2.01));
    float edgeLight=clamp(n.y*.55+.52,0.,1.);
    float lightness=clamp(.227*detail+.342*clump+.433*edgeLight,0.,1.);
    float weight=1.-smoothstep(95.,182.,dist);
    c*=1.+weight*(lightness-.478)*.483;
    c+=weight*vec3(.086,.074,.013)*step(.724,lightness)*cycle.x;
 }
 if(id==362.){float edge=step(.904,al.a)*(.67+.33*smoothstep(0.,55.,pos.y));c+=edge*vec3(.763,.558,.393)*(.14*cycle.x+.155*cycle.y+.39*cycle.z);}
 if(id!=1.&&id!=2.&&id!=61.)c*=.958+.042*smoothstep(.0,.025,min(e.x,e.y));
 vec3 v1=pos-fire.xyz;vec3 v2=pos-blue.xyz;
 c+=vec3(1.,.48,.16)*fire.w/(1.+dot(v1,v1)*.18)+vec3(.02,.54,1.)*blue.w/(1.+dot(v2,v2)*.24);
 float fog=1.-exp(-max(0.,dist-15.)*(.00020+.000853*shower.x)-pow(dist*(.000493+.00055*shower.x),2.));
 vec3 haze=hazeColor(rd);
 c=(c-.42)*1.071+.423;c=mix(c,haze,fog);
 c=underwater(c,pos,rd,dist,clock);
 if(id==60.)c=vec3(.015,.032,.067)+vec3(.1,.8,1.)*pow(1.-nv,3.);
 gl_FragColor=vec4(c,1.);
}`});
const cube=new T.BoxGeometry(),barrel=new T.CylinderGeometry(.5,.5,1,12),orb=new T.IcosahedronGeometry(.56,0),boulder=new T.DodecahedronGeometry(.58,0);
const bits=[],moving=[],groups=[];
class Batch{
 constructor(geom,cap,dynamic=false,cast=true,mirror=true,mat=solidMat){
  this.g=geom.clone();this.cap=cap;this.dynamic=dynamic;this.cast=cast;this.mirror=mirror;
  this.a=new T.InstancedBufferAttribute(new Float32Array(4*cap),4);this.g.setAttribute('detail',this.a);
  const mesh=this.mesh=new T.InstancedMesh(this.g,mat,cap);
  mesh.count=0;mesh.frustumCulled=false;mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*cap),3);
  if(dynamic&&cast)mesh.layers.enable(1);
  if(dynamic){moving.push(this);for(const a of [this.a,mesh.instanceColor,mesh.instanceMatrix])a.setUsage(T.DynamicDrawUsage);}
  this.dirty=true;scene.add(mesh);groups.push(this);
 }
 add(mat,c=0xffffff,t=0,u=1,v=1,ao=1){
  let m=this.mesh,available=this.returned?.length;if(!available&&m.count===this.cap)return -1;
  let i=available?this.returned.pop():m.count++;m.setMatrixAt(i,mat);m.setColorAt(i,col.setHex(c,T.LinearSRGBColorSpace));this.a.setXYZW(i,t,u,v,ao);this.dirty=true;return i;
 }
 flush(){
  if(!this.dirty)return;this.dirty=false;
  const m=this.mesh;m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=this.a.needsUpdate=true;
  if(this.dynamic)for(const a of [m.instanceMatrix,m.instanceColor,this.a]){a.clearUpdateRanges();if(m.count)a.addUpdateRange(0,m.count*a.itemSize);}
 }
}
// GPU residency for static geometry. Logical handles stay stable across camera movement.
// A transform edit updates just its current render slot, never the entire city.
class DistrictBatch {
 constructor(geometry,reserve,visibleMax,cast=true,mirror=true,style=0){
   this.dynamic=false;this.cast=cast;this.mirror=mirror;this.style=style;
   this.g=geometry.clone();this.cap=reserve;this.maxKeep=visibleMax;
   const out=this.drawn=new T.InstancedMesh(this.g,solidMat,visibleMax);
   out.count=0;out.frustumCulled=false;
   out.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*visibleMax),3);
   this.detail=new T.InstancedBufferAttribute(new Float32Array(4*visibleMax),4);
   this.g.setAttribute('detail',this.detail);
   for(const attr of [out.instanceMatrix,out.instanceColor,this.detail])attr.setUsage(T.DynamicDrawUsage);
   this.storage=new Float32Array(16*reserve);this.paint=new Float32Array(3*reserve);
   this.a=new T.InstancedBufferAttribute(new Float32Array(4*reserve),4);
   this.map=new Int32Array(reserve).fill(-1);this.keys=new Int32Array(visibleMax);
   this.plot=new Uint16Array(reserve);this.culled=new Uint8Array(reserve);this.inside=false;this.gids=new Int32Array(reserve);this.epoch=new Uint16Array(reserve);
   this.sorted=[];this.cells=new Map();this.dirty=true;this.changed=true;this.loaded=0;
   this.mx0=1e9;this.mz0=1e9;this.my0=1e9;this.lod=-1;this.size=0;
   this.activeLo=1e9;this.activeHi=-1;
   this.shift=1;this.loss=0;this.truncated=0;
   const B=this;
   this.mesh={
     get count(){return B.size},set count(n){B.size=n;if(!n){B.map.fill(-1);B.plot.fill(0);B.cells.clear();B.changed=true;B.loaded=0;B.epoch.fill(0);B.loss=B.truncated=0;B.sorted.length=0;B.returned=[]}},
     get visible(){return out.visible},set visible(v){out.visible=v},
     setMatrixAt(i,m){m.toArray(B.storage,16*i);let a=B.map[i];if(a>=0){out.setMatrixAt(a,m);B.mark(a)}},
     getMatrixAt(i,m){m.fromArray(B.storage,16*i)},
     setColorAt(i,c){c.toArray(B.paint,3*i);let a=B.map[i];if(a>=0){out.setColorAt(a,c);B.mark(a)}},
     getColorAt(i,c){c.fromArray(B.paint,3*i)}
   };
   groups.push(this);scene.add(out)
 }
 mark(i){this.activeLo=min(i,this.activeLo);this.activeHi=max(i,this.activeHi);this.dirty=true}
 zoomSize(a,i,r){
   let w=a[i]*a[i]+a[i+1]*a[i+1]+a[i+2]*a[i+2],d=a[i+8]*a[i+8]+a[i+9]*a[i+9]+a[i+10]*a[i+10],h=a[i+4]*a[i+4]+a[i+5]*a[i+5]+a[i+6]*a[i+6];
   let big=max(w,h,d),small=min(w,h,d),face=w+h+d-big-small;
   if(this.style===3)return big>2100?4:3;
   if(this.style===2)return face>17?2:face>3.8?1:0;
   if(big>2304||face>209||big>361&&face>44||r===61)return 4;
   if(big>196&&face>6||face>22||r>=64&&face>9.24||r>=260)return 3;
   if(face>5.81||big>45&&face>1.1||r>=64&&big>13)return 2;
   if(big>9&&face>.59||face>1.58||big>17&&r===7||r>=80&&face>1.09)return 1;
   return 0
 }
 add(m,c=0xffffff,t=0,u=1,v=1,ao=1,priority=0){
   const bin=this.returned;
   if(!bin?.length&&this.size>=this.cap){this.loss++;return -1}
   const k=bin?.length?bin.pop():this.size++,e=m.elements;
   m.toArray(this.storage,k*16);col.setHex(c,T.LinearSRGBColorSpace).toArray(this.paint,k*3);
   this.a.setXYZW(k,t,u,v,ao);this.culled[k]=this.inside?1:0;this.plot[k]=0;
   const x=floor(e[12]/72),z=floor(e[14]/72),tier=max(priority,this.zoomSize(e,0,t)),key=8192*x+z;
   let cell=this.cells.get(key);
   if(!cell){cell={x:x*72+36,z:z*72+36,tiers:[[],[],[],[],[]],dist:0};this.cells.set(key,cell)}
   const token=++this.epoch[k];cell.tiers[tier].push(k,token);this.gids[k]=key;
   this.dirty=this.changed=true;return k
 }
 remap(){
   const p=camera.position,Y=min(410,abs(p.y)),dir=camera.getWorldDirection(vv),h=hypot(dir.x,dir.z);
   const level=quality||0;
   const factor=level===0?.79:level===2?1.18:1;
   const far=level===0?1550:level===2?2510:2095;
   const yaw=atan2(dir.x,-dir.z),fov=camera.fov*.008727;
   const cone=Math.atan(Math.tan(fov)*max(1,camera.aspect))+.519;
   const gain=clamp((.94-abs(dir.y))/.37);
   if(!this.changed&&level===this.lod&&abs(p.x-this.mx0)<25&&abs(p.z-this.mz0)<25&&abs(p.y-this.my0)<8&&abs(ang(this.yaw,yaw))<.263&&abs(dir.y-this.pitch)<.15&&abs(this.cone-cone)<.16)return;
   this.changed=false;this.mx0=p.x;this.my0=p.y;this.mz0=p.z;this.yaw=yaw;this.cone=cone;this.pitch=dir.y;this.lod=level;
   const old=this.drawn.count,order=this.sorted;order.length=0;
   const paths=[(108*factor+49)**2,(260*factor+51)**2,(578*factor+51)**2,(1130*factor+51)**2,(far+51)**2];
   const side=cos(cone),vx=dir.x/(h||1),vz=dir.z/(h||1);
   for(const cell of this.cells.values()){
     const x=cell.x-p.x,z=cell.z-p.z,s=x*x+z*z;
     if(s>paths[4]||s>185*185&&x*vx+z*vz<(side*gain-(1-gain))*sqrt(s)-106-Y*.48)continue;
     cell.dist=s+Y*Y*.227;order.push(cell)
   }
   order.sort((a,b)=>a.dist-b.dist);
   for(let j=0;j<old;j++)this.map[this.keys[j]]=-1;
   let n=0;
   const cover=Skyline.out,src=this.storage,c=this.paint,d=this.a.array,mat=this.drawn.instanceMatrix.array,clr=this.drawn.instanceColor.array,tex=this.detail.array;
   loop:for(const b of order){
     for(let l=4;l>=0&&b.dist<=paths[l];l--){
       const ids=b.tiers[l];
       for(let i=0;i<ids.length;i+=2){
         const k=ids[i];if(this.epoch[k]!==ids[i+1]||cover[this.plot[k]])continue;
         if(this.culled[k]&&(b.dist>23104+Y*Y*.227||abs(p.y-src[k*16+13])>29))continue;
         if(n>=this.maxKeep){this.truncated++;break loop}
         const a=k*16,off=n*16;
         for(let j=0;j<16;j++)mat[off+j]=src[a+j];
         for(let j=0;j<3;j++)clr[n*3+j]=c[3*k+j];
         for(let j=0;j<4;j++)tex[n*4+j]=d[4*k+j];
         this.keys[n]=k;this.map[k]=n++;
       }
     }
   }
   this.drawn.count=n;this.loaded++;this.activeLo=0;this.activeHi=n-1;this.dirty=true
 }
 flush(){
   this.remap();if(!this.dirty)return;
   const start=this.activeLo,end=this.activeHi;
   if(end>=start)for(const a of [this.drawn.instanceMatrix,this.drawn.instanceColor,this.detail]){
      a.clearUpdateRanges();a.addUpdateRange(start*a.itemSize,(end-start+1)*a.itemSize);a.needsUpdate=true
   }
   this.activeLo=1e9;this.activeHi=-1;this.dirty=false
 }
}
const stat=new DistrictBatch(cube,585000,214000),pillars=new DistrictBatch(barrel,28600,14000),greens=new DistrictBatch(orb,69300,22000,false,true,2),hills=new DistrictBatch(boulder,4500,3800,false,false,3),farfield=new DistrictBatch(cube,45000,16600,false,false,3),street=new DistrictBatch(cube,214000,47600,false,false,false,1);

const dyn=new Batch(cube,23000,true),wheel=new Batch(barrel,1200,true),frag=new Batch(orb,2600,true),loose=new Batch(boulder,2400,true),drops=new Batch(cube,6200,true,false,false);
const fxLayers=[];
function render(){
 LaneTiles.follow(camera.position);Peak.draw(camera,quality);Peak.pass(false);
 Skyline.follow();for(const b of groups)b.flush();
 uniforms.clock.value=sim;uniforms.eye.value.copy(camera.position);
 camera.updateMatrixWorld();
 renderer.info.reset();
 DistrictLight.render();
 if(shadowDirty||frame%budget.shadeEvery===0){
   skyShadows();
   for(const b of groups)b.mesh.visible=b.cast&&!b.dynamic;
   for(const f of fxLayers)f.visible=false;
   sky.visible=false;scene.overrideMaterial=shadowMat;
   renderer.setRenderTarget(shadows);renderer.clear();renderer.render(scene,sunCam);
   scene.overrideMaterial=null;sky.visible=true;shadowDirty=false;
 }
 // Always after this frame's instance uploads, including on low quality tiers.
 motionShadowsView();
 for(const b of moving)b.mesh.visible=b.cast;
 scene.overrideMaterial=shadowMat;
 renderer.setRenderTarget(motionShadows);renderer.clear();renderer.render(scene,motionCam);
 scene.overrideMaterial=null;
 if(quality>0&&(reflectDirty||frame%budget.mirrorEvery===0||vehicle&&frame%2===0||director)&&camera.position.y>.12){
   for(const f of fxLayers)f.visible=false;
   for(const b of groups)b.mesh.visible=b.mirror;
   mirror.copy(camera);mirror.position.y*=-1;
   camera.getWorldDirection(vw);vw.y*=-1;mirror.lookAt(vw.add(mirror.position));mirror.updateMatrixWorld();
   uniforms.mirrorM.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
   uniforms.reflMap.value=null;
   renderer.setRenderTarget(refl);renderer.clear();renderer.render(scene,mirror);
   uniforms.reflMap.value=refl.texture;reflectDirty=false;
 }
 for(const b of groups)b.mesh.visible=true;for(const f of fxLayers)f.visible=true;
 Peak.pass(true);renderer.setRenderTarget(null);renderer.clear();renderer.render(scene,camera);
 frame++;
}

