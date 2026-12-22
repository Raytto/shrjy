 const fragment=`
 uniform vec3 sun;
 uniform vec4 cycle,immersion,shower,plumeFx;
 varying vec4 ink;
 varying vec3 toSkin,localP;
 float hash21(vec2 p){
    vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
    p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
 }
 float noise2(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),mix(hash21(i+vec2(0,1)),hash21(i+vec2(1,1)),f.x),f.y);
 }
 vec3 membrane(float day,vec3 n,float rim){
    float u=ink.r,v=ink.g;
    // The ribs occlude the light and the thin trailing skin transmits it.
    float bay=pow(max(0.,4.*u*(1.-u)),.54);
    float slope=.48+.52*abs(dot(sun,n));
    float warm=plumeFx.y*.132+plumeFx.z*.088;
    vec2 cloth=vec2(u*(.63+.37*v),v)*vec2(6.5,13.);
    float nap=noise2(cloth)*.48+noise2(cloth*2.68)*.32+noise2(cloth*7.76)*.2;
    float grain=.51+.49*sin(u*52.+2.*nap+1.16*sin(7.*v+u*5.));
    float thin=(.17+.87*v)*(.33+.67*bay)*(.92+.22*nap)*ink.b;
    float veins=smoothstep(.946,1.,grain)*(.6+.4*nap);
    float t=clamp(thin*(.72+.22*slope+.11*day)+warm*.91,0.,1.);
    vec3 c=mix(vec3(.073,.036,.072),vec3(.51,.055,.092),smoothstep(.04,.72,t));
    c=mix(c,vec3(.953,.249,.057),smoothstep(.59,1.16,t));
    c*=.77+.25*nap+.079*grain-.073*veins;
    c*=.69+.31*day;
    c*=1.-.46*smoothstep(.964,1.,v);
    return c+vec3(.17,.079,.083)*rim*rim+vec3(.074,.093,.156)*pow(max(0.,n.y),2.);
 }
 void main(){
   vec3 delta=-toSkin;
   float d=length(delta);
   vec3 eye=delta/max(d,.001);
   vec3 n=normalize(cross(dFdx(toSkin),dFdy(toSkin)));
   float rim=1.-abs(dot(eye,n));
   float day=clamp(cycle.x+.38*cycle.y,.0,1.);
   float key=clamp(dot(n,sun)*.55+.46,.0,1.);
   vec3 albedo=ink.rgb;
   float heat=clamp(ink.w,0.,1.);
   vec3 lit=albedo*(.54+.17*n.y+.23*day+.48*key+.17*day*key);
   lit+=albedo*vec3(.29,.107,.053)*max(0.,dot(n,normalize(vec3(.38,.43,.35)-localP)));
   vec3 h=normalize(eye+sun);
   float spec=pow(max(0.,dot(h,n)),18.);
   lit+=vec3(.201,.208,.237)*spec*(.54+.46*day);
   float shell=1.-smoothstep(.14,.405,max(albedo.r,albedo.b));
   vec3 refl=reflect(-eye,n);
   float horizon=smoothstep(.15,.35,refl.y)*(1.-smoothstep(.39,.76,refl.y));
   float bevel=smoothstep(.348,.51,abs(refl.x))*(1.-smoothstep(.512,.59,abs(refl.x)));
   lit+=shell*(.44+.56*day)*(vec3(.062,.096,.131)*horizon+vec3(.033,.05,.074)*bevel);
   lit+=mix(vec3(.127,.169,.201),vec3(.244,.152,.116),plumeFx.y)*rim*rim;
   float pulse=sin(13.*localP.x-18.*localP.y+6.*localP.z+plumeFx.x*7.)*.043;
   float wave=.78+.14*plumeFx.y+.18*plumeFx.z+pulse;
   vec3 fill=mix(lit,albedo*(1.+.23*wave),heat);
   fill+=vec3(1.,.405,.091)*max(.0,ink.w-1.)*(.24+wave*.5);
   fill+=vec3(.023,.033,.062)*(1.-day);
   if(ink.w<0.)fill=membrane(day,n,rim);
   fill=mix(fill,vec3(1.,.82,.65),plumeFx.w*(1.-heat*.51));
   float fog=1.-exp(-max(0.,d-22.)*(.00022+.0007*shower.x)-pow(d*.00061,2.));
   fill=mix(fill,mix(vec3(.06,.137,.204),vec3(.72,.827,.92),day),fog);
   if(immersion.x>.08)fill=mix(fill,vec3(.075,.34,.43),min(.94,immersion.x*.39));
   gl_FragColor=vec4(fill,1.);
 }`;
 const haloVS=`
 attribute vec4 plume;
 attribute vec2 disc;
 varying vec4 ink;varying vec2 uvw;
 void main(){
   ink=plume;uvw=disc;
   vec3 w=(instanceMatrix[3].xyz-cameraPosition)+mat3(instanceMatrix)*position;
   gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*w,1.);
 }`;
 const haloFS=`
 varying vec4 ink;varying vec2 uvw;
 void main(){
   float m=max(.0,1.-dot(uvw,uvw));
   gl_FragColor=vec4(ink.rgb,ink.w*m*m);
 }`;
 let plumeFx;
 function batch(cap,glow){
    const geo=new T.BufferGeometry();
    const attr=(key,n)=>geo.setAttribute(key,new T.BufferAttribute(new Float32Array(n*cap),n).setUsage(T.DynamicDrawUsage));
    attr('position',3);attr('plume',4);if(glow)attr('disc',2);
    const shader=new T.ShaderMaterial({uniforms:{cycle:uniforms.cycle,sun:uniforms.sun,immersion:uniforms.immersion,shower:uniforms.shower,plumeFx},
      vertexShader:glow?haloVS:vertex,fragmentShader:glow?haloFS:fragment,side:2,depthWrite:!glow,transparent:glow,blending:glow?2:1});
    const b=new Batch(geo,2,true,!glow,true,shader);
    if(glow)b.mesh.renderOrder=6;
    const attrs=b.g.attributes;
    return {b,p:attrs.position.array,c:attrs.plume.array,d:attrs.disc?.array,
      used:[attrs.position,attrs.plume,attrs.disc].filter(Boolean),cap,n:0}
 }
 function submit(o){
    if(o.n>o.cap)throw Error('dragon stream capacity');
    for(const a of o.used){
       a.clearUpdateRanges();a.addUpdateRange(0,o.n*a.itemSize);a.needsUpdate=true
    }
    o.b.g.setDrawRange(0,o.n);
    if(o.n)o.b.add(mat)
 }
