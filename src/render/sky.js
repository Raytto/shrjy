const glnoise=`
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 x){vec2 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);}
float fb(vec2 x){mat2 m=mat2(.8,.6,-.6,.8);float v=.53*noise(x);x=m*x*2.1;v+=.27*noise(x);x=m*x*2.23;v+=.14*noise(x);x=m*x*2.35;v+=.06*noise(x);return v;}
`;
const cityHaze=`uniform vec4 shower;
// Optical depth grows gently in clear air. Rain still limits visibility.
float cityAir(float d){
  float h=smoothstep(12.,235.,cameraPosition.y);
  float q=d*(mix(.000247,.000202,h)+.00055*shower.x);
  return 1.-exp(-max(d-28.,0.)*(.000046+.000853*shower.x)-q*q);
}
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
 // The high-altitude backdrop must not stretch the edge pixels of the
 // legacy street texture into the wider plain.
 if(!detail&&(at.x< -2120.||at.x>1080.||at.y< -4880.||at.y>1880.))
    return vec3(.53,.635,.418);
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
   float waterHorizon=smoothstep(.024,.40,v2.y)*smoothstep(18600.,20700.,cameraPosition.z+v2.y*7200.);
   float hill1=fb(v2*5.1+71.4)*.038+fb(v2*21.6+7.9)*.019+fb(v2*97.4)*.006;
   float hill2=fb(v2*7.2+39.6)*.024+fb(v2*46.62)*.014+fb(v2*172.7)*.003;
   float highRidge=(.006+1.54*hill1)*(1.-waterHorizon)-altitude/23500.;
   float lowRidge=(1.39*hill2-.006)*(1.-waterHorizon)-altitude/12300.;
   float glow=.14*smoothstep(.56,1.,s)*cycle.w;
   vec3 farHaze=mix(atmosphere,mix(vec3(.362,.283,.371),vec3(.86,.59,.432),s),glow*1.46);
   c=mix(c,mix(farHaze,c,.204),.94*(1.-smoothstep(highRidge-.006,highRidge+.007,d.y)));
   c=mix(c,mix(atmosphere,c,.092),1.-smoothstep(lowRidge-.007,lowRidge+.004,d.y));
   c=mix(c,atmosphere,1.-smoothstep(lowRidge-.057,lowRidge,d.y));
   if(d.y<0.&&cameraPosition.y>0.){
     float ray=-cameraPosition.y/min(-.0001,d.y);
     vec2 hit=cameraPosition.xz+ray*d.xz;
     vec2 xy=vec2((hit.x+2120.)/3200.,1.-(hit.y+4880.)/6760.);
     vec3 terrain=groundBase(hit,xy,dFdx(hit),dFdy(hit),false)*mix(vec3(.31,.39,.56),vec3(.99,1.,1.08),day);
     vec3 surface=mix(terrain,atmosphere,cityAir(ray));
     vec3 sea=mix(vec3(.031,.306,.397)*(.35+.65*day),atmosphere,1.-.57*exp(-ray*.00148));
     if(hit.y>18880.)surface=sea;
     c=mix(c,surface,1.-smoothstep(7100.,9900.,ray));
   }
 }
 if(immersion.x>.02)c=mix(c,mix(vec3(.031,.371,.442),vec3(.158,.393,.323),immersion.z)*(.589+.25*d.y+.35*day)*(.54+.46*day)*max(.51,1.-immersion.x*.021),smoothstep(.02,.19,immersion.x));
 gl_FragColor=vec4(c,1.);
}`}));
sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky);
