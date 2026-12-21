 const vs=`
 attribute vec3 wave,drift;
 varying vec3 v,info,path;
 void main(){
    v=position;info=wave;path=drift;
    gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
 }`;
 const fs=sampleShadow+glnoise+`
 varying vec3 v,info,path;
 ${reflectionGLSL}
 uniform float clock;
 void main(){
   bool jet=info.y<-.5;
   if(!jet&&info.x<.011)discard;
   vec3 view=normalize(cameraPosition-v);
   vec3 n=normalize(cross(dFdx(v),dFdy(v)));
   if(dot(n,view)<0.)n=-n;
   float grain=0.,streak=0.,ridge=0.,foam=0.,alpha=.971;
   float age=info.z;
   float width=max(length(dFdx(v)),length(dFdy(v)));
   float rough=smoothstep(.045,.67,width);
   vec2 uv;
   if(jet){
      // Long highlights travel with water parcels. The darker translucent
      // core is visible between the aerated margins of each sheet.
      uv=vec2(path.x*1.31,(path.y-clock*3.46)*3.78);
      float fold=noise(uv*vec2(1.14,.62));
      uv.x+=(fold-.5)*(.29+.26*age);
      grain=noise(uv*vec2(6.33,2.27)+fold*2.32);
      streak=noise(uv*vec2(8.47,1.17)+fold*1.73);
      ridge=noise(uv*vec2(2.47,.67)+vec2(streak*.34+.62,0.));
      float edge=noise(uv*vec2(16.37,8.72)+vec2(streak,grain)*1.62);
      float skin=grain*.258+ridge*.334+streak*.287+edge*.121;
      float split=path.z*.092+age*age*.137+.027*info.x;
      float lip=1.-smoothstep(.0,.121,age);
      foam=smoothstep(.588,.839,skin+split+.064*lip);
      foam+=.28*smoothstep(.648,.931,edge)*smoothstep(.56,.921,skin+split);
      n=normalize(n+vec3(streak-.5,grain-.5,fold-.5)*(.381+.271*age));
   }else{
      // Blend a pair of offset flow maps to keep eddies moving in the
      // simulated direction, without stretching the texture over time.
      vec2 w=v.xz*vec2(.752,.738);
      float a=fract(clock*.723),b=fract(a+.5),k=abs(2.*a-1.);
      vec2 velocity=clamp(path.xy,vec2(-6.),vec2(6.))*.78+vec2(.022,.038);
      vec2 u=w-velocity*a,z=w-velocity*b;
      grain=mix(mix(noise(u*3.42),noise(z*3.42),k),.5,rough);
      streak=mix(noise(u*vec2(1.56,1.23)+.43*grain),noise(z*vec2(1.56,1.23)+.43*grain),k);
      ridge=mix(noise(w*4.56+vec2(grain,streak)),.5,rough);
      float churn=.38*grain+.41*streak+.21*ridge;
      float lace=smoothstep(.41,.83,churn+.28*path.z+.23*info.y);
      float band=max(path.z,smoothstep(.17,.77,info.y));
      float veins=1.-smoothstep(.012,.157,abs(.63*streak+.37*ridge-.46));
      float trail=veins*smoothstep(.39,.79,grain)*(.149+.451*band)*info.z;
      float crest=1.-smoothstep(.0,.098,abs(info.x-.121+(ridge-.5)*.086));
      foam=clamp(lace*clamp(band*1.08+.137*info.z,0.,1.)+crest*path.z*.48+trail,0.,1.);
      n=normalize(n+vec3((streak-.52)*.214,(grain-.5)*.129,(ridge-.52)*.35));
      alpha=mix(.43,.956,smoothstep(.011,.29,info.x));
      alpha=mix(alpha,1.,foam*.84)*smoothstep(.008,.088,info.x+(grain-.5)*.041);
      if(info.x>1.22)alpha-=.28*(1.-foam)*(1.-smoothstep(2.,19.,length(cameraPosition-v)))*max(.0,dot(view,n));
   }
   vec3 refl=reflect(-view,n);
   float fres=pow(1.-max(0.,dot(view,n)),3.);
   float shine=pow(clamp(dot(refl,sun),0.,1.),69.-31.*rough)*(1.-.48*rough);
   float light=shadow(v,n);
   vec3 sky=hazeColor(-view);
   vec3 reflection=hazeColor(vec3(refl.x,abs(refl.y)*.75+.19,refl.z));
   if(!jet&&v.y<6.){
      reflection=sceneReflection(v,n.xz*(.23-.19*rough),reflection,.68+1.52*rough);
   }
   vec3 tint=mix(vec3(.014,.344,.486),vec3(.165,.781,.79),.31*grain+.34*streak+.32*info.z);
   if(jet)tint=mix(vec3(.01,.272,.39),vec3(.39,.81,.91),.381*streak+.42*ridge+.21*age);
   vec3 ambient=ambientColor();
   vec3 water=mix(tint*(ambient+.042),reflection,(jet?.085:.148)+fres*(jet?.22:.49));
   vec3 white=vec3(.869,.969,1.)*(.394+.606*ambient);
   water=mix(water,white*(.88+.16*grain),foam);
   water*=.78+.22*light;
   water+=vec3(.957,.985,1.)*(1.-foam*.65)*shine*light*.83+cityLight(v)*.46;
   if(immersion.x>.02&&!jet){
      // Keep the underside continuous where a steep front crosses eye level.
      float above=smoothstep(-.79,.94,v.y-cameraPosition.y);
      float submerged=smoothstep(.02,.52,immersion.x);
      vec3 volume=mix(vec3(.057,.306,.351),vec3(.134,.476,.543),above);
      water=mix(water,volume*(.65+.48*cycle.x),submerged*(.716-.145*above));
   }
   float d=length(cameraPosition-v);
   water=mix(water,sky,1.-exp(-d*.000372-pow(d*.000608,2.)));
   gl_FragColor=vec4(water,alpha*(1.-smoothstep(811.,952.,d)));
 }`;
 const material=new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:fs,side:T.DoubleSide,transparent:true,depthWrite:true});
 material.forceSinglePass=true;
