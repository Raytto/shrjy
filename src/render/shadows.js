// Scale bias with the actual projected depth slope. A constant world-space
// nudge alone cannot cover a texel on shallow sun angles or large cascades.
const shadowMat=new T.ShaderMaterial({colorWrite:false,polygonOffset:true,polygonOffsetFactor:1.18,polygonOffsetUnits:1,vertexShader:`void main(){
 vec4 p=vec4(position,1.);
 #ifdef USE_INSTANCING
 p=instanceMatrix*p;
 #endif
 gl_Position=projectionMatrix*viewMatrix*modelMatrix*p;
}`,fragmentShader:`void main(){gl_FragColor=vec4(1.);}`});
// City-space centre of the top stair and the inward unit vector. Zero
// disables the cut without reserving a texture unit or an extra mask.
uniforms.metroMouth={value:new T.Vector4(0,0,0,0)};
const sampleShadow=`
uniform vec4 metroMouth;
bool metroOpening(vec3 p){
 if(abs(metroMouth.z)+abs(metroMouth.w)<.5||p.y>1.54||p.y< -1.65)return false;
 vec2 v=p.xz-metroMouth.xy;
 float d=dot(v,metroMouth.zw);
 if(d<=.06||d>36.1)return false;
 vec2 right=vec2(metroMouth.w,-metroMouth.z);
 float side=abs(dot(v,right));
 if(d<12.13)return side<2.535;
 // Keep the earth above the buried hall intact from the street. From
 // the stairs it is hidden behind the hall ceiling, never across a sign.
 vec2 eye=cameraPosition.xz-metroMouth.xy;
 return side<7.12&&(cameraPosition.y<.46||
   (abs(dot(eye,right))<2.57&&dot(eye,metroMouth.zw)>-7.9&&dot(eye,metroMouth.zw)<12.2));
}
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
// Use the same two elliptical lobes as the traffic atlas in the driver's
// local frame. The tight mask avoids lighting a road on the next deck.
uniform vec4 driveBeam,driveLamp;
float lampLobe(vec2 q,float side){
 q-=vec2(1.49*side,7.93);
 vec2 a=.99195*q+.12666*side*vec2(-q.y,q.x);
 float f=max(0.,1.-length(a/vec2(3.91,8.45)));
 return f*f;
}
vec3 driverLight(vec3 p){
 if(driveLamp.z<=0.||cycle.z<.01)return vec3(0.);
 vec2 v=p.xz-driveBeam.xy;
 if(dot(v,v)>400.)return vec3(0.);
 vec2 q=vec2(dot(v,vec2(-driveBeam.w,driveBeam.z)),dot(v,driveBeam.zw));
 float h=1.-smoothstep(1.1,4.5,abs(p.y-driveLamp.x));
 float beam=lampLobe(q,-1.)+step(0.,driveLamp.y)*lampLobe(q,1.);
 float fill=max(0.,1.-length((q-vec2(0.,2.))/vec2(2.74,3.66)));
 float tail=max(0.,1.-length((q+vec2(0.,2.*driveLamp.z+.53))/vec2(1.94,1.7)));
 vec3 lit=vec3(.651,.724,.757)*beam+vec3(.8,.737,.627)*fill*fill;
 lit+=mix(vec3(.271,.062,.037),vec3(.588,.104,.076),driveLamp.w)*tail*tail;
 return min(vec3(1.),lit)*h*cycle.z*abs(driveLamp.y);
}
vec3 cityLight(vec3 p){
 vec2 dx=(p.xz-lampOrigin.xz)/160.;
 float r=max(abs(dx.x),abs(dx.y));
 if(cycle.z<.01)return vec3(0.);
 vec3 beam=driverLight(p);
 if(p.y>24.)return beam;
 float ramp=1.-smoothstep(.393,.497,r);
 float level=1.-smoothstep(1.,10.,abs(lampOrigin.y-p.y));
 vec3 nearLight=ramp>.001?texture2D(lampAtlas,dx+.5).rgb*ramp*level:vec3(0.);
 vec2 at=(p.xz+vec2(2120.,4880.))/vec2(3200.,6760.);
 if(min(min(at.x,at.y),min(1.-at.x,1.-at.y))<0.)return min(nearLight*cycle.z+beam,vec3(cycle.z));
 float floorLevel=(1.-smoothstep(8.,22.,p.y))*smoothstep(-5.5,-.33,p.y);
 vec3 glow=texture2D(promenade,at).rgb*floorLevel;
 return min(nearLight*cycle.z+beam,vec3(cycle.z))+glow*(.942-.557*ramp*level)*cycle.z;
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
#ifdef SECTION_EDGES
uniform bool panelPrism;
#endif
attribute vec4 detail;
attribute vec4 lotData;
flat varying vec4 lot;
flat varying vec2 span;
varying vec3 pos,N,tint;varying vec2 st;flat varying vec4 meta;
void main(){
 mat3 b=mat3(instanceMatrix);N=normalize(b*(normal/max(vec3(dot(b[0],b[0]),dot(b[1],b[1]),dot(b[2],b[2])),vec3(.0000001))));
 pos=(instanceMatrix*vec4(position,1.)).xyz;
 #ifdef SECTION_EDGES
 // Facet bases can be skewed. Transform normals with the cofactor matrix.
 if(panelPrism)N=normalize(cross(b[1],b[2])*normal.x+cross(b[2],b[0])*normal.y+cross(b[0],b[1])*normal.z);
 #endif
 tint=instanceColor;meta=detail;st=uv;
 lot=lotData*vec4(.25,.25,1./8192.,1./1024.);
 span=vec2(abs(normal.x)>.5?length(b[2]):length(b[0]),length(b[1]));
 // Only the solid material packs the panel axis into detail.w. Pools use
 // the same attribute for their radius, and fountains for a column count.
 #ifdef SECTION_EDGES
 // The reflection of a sliced window follows its original pane, including
 // off-centre mullions. Only these instances have two packed UV intervals.
 if(detail.x==6.&&detail.y< -1.&&detail.z< -1.){
   vec2 code=-detail.yz-1.;
   vec2 start=floor(code/4096.)/4095.,finish=mod(code,4096.)/4095.;
   st=mix(start,finish,uv);
   if(normal.z<-.5)st.x=mix(1.-finish.x,1.-start.x,uv.x);
   if(normal.y<-.5)st.y=mix(1.-finish.y,1.-start.y,uv.y);
   meta.yz=vec2(1.);
 }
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
 // Only the original upper surface carries road paint. Broken side and
 // bottom faces expose dark aggregate even as the piece turns upside down.
 if(panelPrism){
   if(detail.x==61.){
     if(normal.y>.99&&uv.x>= -2.)st=position.xz*2.+detail.yz;
     else{
       meta=vec4(-9.,1.,1.,.87);tint=vec3(.38,.357,.336);
       st=vec2(.5+position.x+position.z,position.y);
     }
   }else if(uv.x < -2.&&detail.x!= -9.){
     float t=floor(detail.x+.5);
     meta=vec4(-2.,t==6.||t==4.||t==5.||(t>=62.&&t<=79.)||t>=180.?1.:0.,1.,.94);
     st=vec2(.5+uv.y*.65,uv.x+4.);
   }
 }
 #endif
 gl_Position=projectionMatrix*(viewMatrix*vec4(pos,1.));
 // Give the shared top of neighbouring terrain slabs depth priority over
 // their buried walls. Exposed cut faces still render inside a missing slab.
 if(detail.x==61.&&normal.y==0.)gl_Position.z+=gl_Position.w*.00000054;
}`;
