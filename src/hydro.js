// ─── hydro.js ───
let bedDirty=true;
// Sampling strategy is shared by the hull, tyres and loose fragments.
// A small rotating pool keeps nested wheel queries from aliasing the first reading.
const silentFlow={h:0,vx:0,vz:0},flowSlots=Array.from({length:32},()=>({h:0,vx:0,vz:0}));
let slotIndex=0;
function currentAt(x,z){
 if(CDRoads.water(x,z))return CDRoads.roadWet;
 if(z>=seaStart)return bayFlow;
 if(isRiver(x,z)){
    if(z>=north+110&&z<=coast-24)return canal;
    const r=flowSlots[slotIndex++&31];r.h=channelLevel(z);r.vx=canal.vx;r.vz=canal.vz;return r
 }
 return BankFlow.at(x,z)||silentFlow
}
const oceanVS=`
attribute vec3 wave;varying vec3 toWater,info;
uniform float clock;
void main(){
 vec3 v=position;info=wave;
 // Only cut-bank patches encode their speed below -10. Neighbouring vertices
 // use the same world-space wave phase even across two different chunks.
 if(wave.z < -10.){
   info.z=-wave.z-10.;
   float s=sin(dot(v.xz,vec2(.79,.38))-clock*2.06);
   float t=sin(dot(v.xz,vec2(-.51,.88))+clock*1.47);
   v.y+=(.012+.021*info.y)*(s+.53*t);
 }
 toWater=v-cameraPosition;
 gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*toWater,1.);
}
`;
// Share the city channel colour with the last part of the detailed
// Jinjiang so the two water meshes meet at the same colour and level.
uniforms.waterReach={value:60};
const cdRiverTint=`
uniform float waterReach;
void riverTint(vec3 at,vec3 dir,float clock,out vec3 tex,out vec3 emit){
  float ripple=noise(at.xz*vec2(.53,2.)+clock*.23);
  float nearBank=1.-smoothstep(.48*waterReach,waterReach,length(at-cameraPosition));
  float wave=0.;
  if(nearBank>0.){
    wave=(noise(at.xz*vec2(.19,.57)+clock*vec2(-.11,.34))-.5)*nearBank;
    ripple+=.46*wave;
  }
  float glint=pow(max(0.,dot(reflect(dir,normalize(vec3(.08*ripple+.14*wave,1.,ripple*.16-.08))),solar)),24.);
  tex=mix(vec3(.087,.35,.39),vec3(.356,.555,.609),ripple*.44+pow(1.-abs(dir.y),4.)*.6);
  emit=vec3(.66,.53,.32)*glint*cycle.x+.065*ripple*cycle.z*vec3(.5,.8,.95);
}
`;
const oceanFS=sampleShadow+glnoise+cdRiverTint+`
${reflectionGLSL}
varying vec3 toWater,info;uniform sampler2D channelMask;uniform float clock;
void main(){
 // Take derivatives before the shoreline discards. Keep the noise,
 // cut-bank mask, shadow and reflection lookups anchored in the world.
 vec3 dx=dFdx(toWater),dy=dFdy(toWater);
 vec3 v=toWater+cameraPosition;
 bool jet=info.y<-.5;
 // Do not let the wave overscan reach beneath the quay.
 if(info.x>2.99&&info.x<3.01&&v.z<18880.)discard;
 // River ribbons extend just beyond their banks; clip the overscan so an
 // excavated opening shows the moving inflow, never a suspended water plane.
 if(info.z>10.){
    vec2 uv=vec2((v.x+2120.)/3200.,1.-(v.z+4880.)/6760.);
    if(all(greaterThanEqual(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)))&&texture2D(channelMask,uv).r<=.501)discard;
 }
 if(!jet&&info.x<.022)discard;
 vec3 toView=normalize(-toWater);
 vec2 p=jet?vec2(v.x*1.31,(v.z-v.y*.49)*.273-clock*3.12):v.xz*vec2(.85,.55)-clock*vec2(.083,.63);
 // Average waves smaller than a pixel before they disturb the reflection.
 float width=max(length(dx),length(dy));
 // Keep the short ripples filtered. At a grazing angle, transition to
 // larger moving waves instead of a flat reflection or sub-pixel noise.
 float reach=1.-smoothstep(.55*waterReach,waterReach,length(toWater));
 float detail=jet?1.:1.-smoothstep(.043,.54,width);
 float ripple=jet?1.:1.-smoothstep(.084,1.26,width);
 float q=mix(.49,fb(p*1.83+.46*detail*noise(p*4.)),ripple);
 float r=mix(.5,noise(p*vec2(2.,5.3)+clock*.38),detail);
 float swell=reach*(1.-detail)*(1.-smoothstep(2.,6.,width));
 if(swell>.001){
   vec2 broad=p*.29;
   q+=.58*swell*(noise(broad)-.5);
   r+=.48*swell*(noise(broad.yx+clock*.13)-.5);
 }
 vec3 n=normalize(cross(dx,dy));
 if(n.y<0.)n=-n;
 n=normalize(n+vec3((r-.5)*.24,0.,(q-.49)*.46));
 if(immersion.x>.024&&!jet&&v.y>cameraPosition.y){
   float cosine=max(.0,-dot(n,toView));
   vec3 deep=mix(vec3(.05,.38,.443),vec3(.151,.367,.321),immersion.z);
   vec3 sky=mix(vec3(.204,.373,.415),vec3(.86,.976,.922),cycle.x);
   float d=length(toWater);
   float win=smoothstep(.549,.773,cosine+.156*(q-.51));
   vec3 sunD=normalize(vec3(sun.x*.654,.69+sun.y*.39,sun.z*.654)+vec3(q-.51,0.,r-.5)*.22);
   float h=max(.0,dot(-toView,sunD));
   vec3 top=sky*(.458+.616*q+.174*r);
   vec3 shade=deep*(.649+.439*q+.33*noise(v.xz*1.4+clock*.2));
   vec3 rays=mix(shade,top,win)+vec3(1.,.938,.634)*pow(h,21.)*(.246+cycle.x*.575)*q*1.96;
   rays+=vec3(1.,.956,.841)*pow(h,245.)*(.574+q+cycle.x);
   rays+=vec3(.356,.357,.283)*smoothstep(.632,.817,(.69*q+.31*r))*win;
   gl_FragColor=vec4(mix(rays,deep*(.582+.35*cycle.x)*max(.51,1.-immersion.x*.021),smoothstep(6.,31.,d)),.61+.265*win);
   return;
 }
 float fres=pow(1.-clamp(dot(n,toView),0.,1.),3.5);
 vec3 reflectDir=reflect(-toView,n);
 float spec=pow(clamp(dot(reflectDir,sun),0.,1.),mix(33.,80.,ripple))*(.41+.59*ripple);
 float speed=info.z>10.?info.z-10.:info.z;
 float froth=.39*q+.31*r+.30*mix(.5,noise(p*3.5+q*6.),detail);
 float foam=jet?smoothstep(.51,.822,froth+.14*info.x):smoothstep(.43,.891,froth*.63+info.y*.33+.129*speed);
 float shade=mix(1.,shadow(v,n),.18+.82*cycle.x);
 vec3 base=mix(vec3(.025,.396,.55),vec3(.11,.715,.766),q*.71+speed*.38);
 if(jet)base=mix(vec3(.046,.436,.61),vec3(.41,.831,.90),q);
 vec3 sight=-toView;
 vec3 reflected=hazeColor(reflectDir);
 base*=ambientColor();
 if(!jet&&v.y<6.){
   // Low-pass grazing normals across the mirror refresh interval.
   float grazing=1.-smoothstep(.07,.49,abs(toView.y));
   float rough=.88+1.12*(1.-detail)+.64*(1.-ripple)-.5*swell+.51*grazing;
   reflected=sceneReflection(v,n.xz*mix(.218,.145,grazing),reflected,rough);
 }
 vec3 c=mix(base,reflected,jet?.055:.19+.58*fres);
 c=mix(c,vec3(.903,.988,1.)*(.38+.62*ambientColor()),foam*(jet?.83:.84));
 c*=.75+.25*shade;c+=mix(vec3(.562,.732,.994),vec3(1.,.935,.75),cycle.x)*spec*.91*shade+cityLight(v)*.425;
 // Broken specular columns on the river, strongest at a grazing angle.
 float distH=length(toWater);
 if(shower.x>.02&&!jet&&distH<36.){
   float mark=rainCircles(v.xz,clock)*(1.-smoothstep(12.,36.,distH))*shower.x;
   c+=vec3(.169,.244,.264)*mark;
 }
 if(cycle.z>.04&&!jet&&v.y<1.88&&v.z<1880.&&distH<917.){
   vec2 at=(v.xz+vec2(2120.,4880.))/vec2(3200.,6760.);
   vec2 D=(sight.xz+n.xz*.466)/vec2(3200.,6760.);
   float k=max(.0,(r-.5)*.536+q-.187);
   vec3 light=texture2D(promenade,at+D*(6.7+6.5*k)).rgb*.79+
              texture2D(promenade,at+D*(16.1+18.3*k)).rgb*.629+
              texture2D(promenade,at+D*(32.17+27.35*k)).rgb*.341;
   c+=cycle.z*light*(.246+.739*fres)*(.089+1.377*k*k)*(1.-smoothstep(493.,917.,distH));
   c+=cycle.z*max(vec3(0.),reflected-.315)*min(.62,k*1.25);
 }
 float fog=cityAir(distH);
 c=mix(c,hazeColor(sight),fog);
 float alpha=mix(.54,.961,smoothstep(.02,.26,info.x));
 if(info.x>1.94&&!jet){float clear=(1.-smoothstep(3.,26.,distH))*clamp(dot(n,toView),.0,1.);alpha-=.527*clear;}
 if(info.z>10.&&v.z< -4750.){
   vec3 tint,emit;riverTint(v,sight,clock,tint,emit);
   vec3 lit=tint*(ambientColor()*.745+sunColor()*max(0.,sun.y)*mix(shade,1.,smoothstep(164.,388.,distH)))+emit;
   float air=cityAir(distH);
   float weight=1.-smoothstep(-4877.,-4750.,v.z);
   c=mix(c,mix(lit,hazeColor(sight),air),weight);
   alpha=mix(alpha,1.,weight);
 }
 gl_FragColor=vec4(c,jet?.985:alpha);
}`;
const waterMat=new T.ShaderMaterial({uniforms,vertexShader:oceanVS,fragmentShader:oceanFS,side:T.DoubleSide,transparent:true,depthWrite:true});
waterMat.forceSinglePass=true;
function waterGrid(w,h,sets=1){
 const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(w*h*3*sets),3).setUsage(T.DynamicDrawUsage),aux=new T.BufferAttribute(new Float32Array(w*h*3*sets),3).setUsage(T.DynamicDrawUsage),ids=[];
 for(let k=0;k<sets;k++)for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){
   const a=i+j*w+k*w*h;ids.push(a,a+w,a+1,a+1,a+w,a+w+1);
 }
 g.setIndex(ids);g.setAttribute('position',pos);g.setAttribute('wave',aux);
 const m=new T.Mesh(g,waterMat);m.frustumCulled=false;m.renderOrder=2;
 scene.add(m);fxLayers.push(m);
 return {m,pos,aux,g,w,h,sets}
}
function clearFlow(){
 BankFlow.reset();StreamEffects.reset()
}
function simulateFlow(dt){
 BankFlow.tick(dt)
}
function drawFlow(){
 BankFlow.draw();drawBay();StreamEffects.draw()
}
