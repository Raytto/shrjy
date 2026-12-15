// 烬羽 · 天龙 — articulated ember dragon. Local +Z is forward, +Y rises from the talons.
// Two dynamic streams share the city's batch lifecycle. No scene objects remain after a kill.
const DragonArt=(()=>{
 const mat=M(),fwd=V(),camX=V(),camY=V(),look=V();
 let skin,fire,stream,phase,clock,charge,burst,pose,fold,roll,molt,colCount=0;
 const vertex=`
 attribute vec4 plume;
 varying vec4 ink;
 varying vec3 wp,localP;
 void main(){
   ink=plume;localP=position;
   wp=(instanceMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*(viewMatrix*vec4(wp,1.));
 }`;
 const fragment=`
 uniform vec3 sun;
 uniform vec4 cycle,immersion,shower,plumeFx;
 varying vec4 ink;
 varying vec3 wp,localP;
 void main(){
   vec3 delta=cameraPosition-wp;
   float d=length(delta);
   vec3 eye=delta/max(d,.001);
   vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
   float rim=1.-abs(dot(eye,n));
   float day=clamp(cycle.x+.38*cycle.y,.0,1.);
   float key=clamp(dot(n,sun)*.55+.46,.0,1.);
   vec3 albedo=ink.rgb;
   float heat=clamp(ink.w,0.,1.);
   vec3 lit=albedo*(.37+.14*n.y+.13*day+.43*key+.17*day*key);
   lit+=albedo*vec3(.29,.107,.053)*max(0.,dot(n,normalize(vec3(.38,.43,.35)-localP)));
   vec3 h=normalize(eye+sun);
   float spec=pow(max(0.,dot(h,n)),18.);
   lit+=vec3(.35,.322,.311)*spec*(.54+.46*day);
   float shell=1.-smoothstep(.14,.405,max(albedo.r,albedo.b));
   vec3 refl=reflect(-eye,n);
   float horizon=smoothstep(.15,.35,refl.y)*(1.-smoothstep(.39,.76,refl.y));
   float bevel=smoothstep(.348,.51,abs(refl.x))*(1.-smoothstep(.512,.59,abs(refl.x)));
   lit+=shell*(.44+.56*day)*(vec3(.15,.215,.293)*horizon+vec3(.074,.12,.19)*bevel);
   lit+=mix(vec3(.151,.227,.325),vec3(.307,.177,.137),plumeFx.y)*rim*rim;
   float pulse=sin(13.*localP.x-18.*localP.y+6.*localP.z+plumeFx.x*7.)*.043;
   float wave=.78+.14*plumeFx.y+.18*plumeFx.z+pulse;
   vec3 fill=mix(lit,albedo*(1.+.23*wave),heat);
   fill+=vec3(1.,.405,.091)*max(.0,ink.w-1.)*(.24+wave*.5);
   fill+=vec3(.023,.033,.062)*(1.-day);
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
   vec4 w=instanceMatrix*vec4(position,1.);
   gl_Position=projectionMatrix*(viewMatrix*w);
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
 // Temporary points are pooled, including joints of the linked fingers and tail.
 const points=[];
 function P(x,y,z){
    const p=points[colCount]||(points[colCount]=[0,0,0]);colCount++;
    p[0]=x;p[1]=y;p[2]=z;return p
 }
 function add(a,x,y,z){return P(a[0]+x,a[1]+y,a[2]+z)}
 function lerp(a,b,t){return P(mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t))}
 function unit(a,b,c){const d=1/(sqrt(a*a+b*b+c*c)||1);return P(a*d,b*d,c*d)}
 function crossN(a,b){return unit(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])}
 function xyz(p,x,a,y,b,z=0,c=null){return P(p[0]+x*a[0]+y*b[0]+(c?z*c[0]:0),p[1]+x*a[1]+y*b[1]+(c?z*c[1]:0),p[2]+x*a[2]+y*b[2]+(c?z*c[2]:0))}
 function rgb(a,b,t){
    return (round(mix(a>>16,b>>16,t))<<16)|(round(mix((a>>8)&255,(b>>8)&255,t))<<8)|round(mix(a&255,b&255,t))
 }
 function v(p,c,f=0){
    const i=stream.n++,i3=i*3,i4=i*4,A=stream.p,B=stream.c;
    A[i3]=p[0];A[i3+1]=p[1];A[i3+2]=p[2];
    B[i4]=(c>>16)/255;B[i4+1]=((c>>8)&255)/255;B[i4+2]=(c&255)/255;B[i4+3]=f
 }
 function tri(a,b,c,k,f=0,j=k,l=j,q=f,r=q){v(a,k,f);v(b,j,q);v(c,l,r)}
 function quad(a,b,c,d,k,f=0,j=k,g=f){v(a,k,f);v(b,k,f);v(c,j,g);v(a,k,f);v(c,j,g);v(d,j,g)}
 function disc(p,w,h,k,opacity,depth=0){
    stream=fire;
    const a=camX,b=camY,c=fwd;
    function vert(i,j){
       const off=stream.n*2;
       v(P(p[0]+a.x*w*i+b.x*h*j+c.x*depth,p[1]+a.y*w*i+b.y*h*j+c.y*depth,p[2]+a.z*w*i+b.z*h*j+c.z*depth),k,opacity);
       stream.d[off]=i;stream.d[off+1]=j
    }
    vert(-1,-1);vert(1,-1);vert(1,1);vert(-1,-1);vert(1,1);vert(-1,1);
    stream=skin
 }
 const uX=[1,0,0],uY=[0,1,0],uZ=[0,0,1];
 // Swept tapered polygon; elliptic sections give the hinged limbs and spines an edge.
 const circle=Array.from({length:13},(_,n)=>Array.from({length:n},(_,i)=>[cos((i+.5)*TAU/n),sin((i+.5)*TAU/n)]));
 function tube(a,b,w,h,k,j=k,f=0,g=f,n=6,flat=1,ref=null,cap=false){
    const tangent=unit(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const u=crossN(tangent,ref||(abs(tangent[2])>.86?uY:uZ)),q=crossN(u,tangent),ring=circle[n];
    let first,last,e1,e2;
    for(let i=0;i<=n;i++){
       let A,B;
       if(i===n){A=first;B=last}else{
          const x=ring[i][0],y=ring[i][1]*flat;
          A=xyz(a,x*w,u,y*w,q);B=h?xyz(b,x*h,u,y*h,q):b;
          if(!i){first=A;last=B}
       }
       if(i){
          if(h)quad(e1,A,B,e2,k,f,j,g);else tri(e1,A,b,k,f,k,j,f,g);
          if(cap){tri(e1,a,A,k,f);if(h)tri(B,b,e2,j,g)}
       }
       e1=A;e2=B
    }
 }
 function gem(p,x,y,z,k,f=0,r=0){
    const a=cos(r),b=sin(r),X=add(p,x*a,x*b,0),Y=add(p,-y*b,y*a,0),U=add(p,-x*a,-x*b,0),D=add(p,y*b,-y*a,0),F=add(p,0,0,z),B=add(p,0,0,-z);
    tri(X,Y,F,k,f);tri(Y,U,F,k,f);tri(U,D,F,k,f);tri(D,X,F,k,f);
    tri(Y,X,B,k,f);tri(U,Y,B,k,f);tri(D,U,B,k,f);tri(X,D,B,k,f)
 }
 function plate(a,b,c,d,r,k,f=0,j=k,g=f){
    tri(a,b,r,k,f,k,j,f,g);tri(b,c,r,k,f,j,j,g,g);
    tri(c,d,r,j,g,k,j,f,g);tri(d,a,r,k,f,k,j,f,g)
 }
 const black=0x050709,dark=0x08111c,ink=0x0b1421,ash=0x1a2739,red=0x2b2132,rose=0x5e3539,
  brass=0xbd5833,gold=0xffb645,honey=0xffdb73,bone=0xffe6ae,ivory=0xfff6d4,lava=0xff452b,flare=0xff8821,white=0xffffe4,ice=0x82fffc;
 function bodyColor(k){return phase?rgb(k,0x771726,.097):k}
 // Mount coordinates use the same forward (+Z) vector as the enemy. The
 // shoulder girdle tips forward as the wings take the weight. Pitch/yaw
 // are resolved in the banked frame so the jaw stays on the fire sight.
 const mountRoll=M(),instanceSlots=[];
 function bend(q,x,y,z){
    const Y=y-.46,Z=z+.012;
    const throat=clamp((y-.583)/.178);
    return P(x+throat*q.nx,q.pivot+Y*q.bendC-Z*q.bendS+throat*q.rise,
       -.015+Z*q.bendC+Y*q.bendS+throat*q.reach)
 }
 function steed(n){
    const t=Number.isFinite(n.age)?n.age:sim,scale=n.height||4.4;
    const ride=!!n.ridden,air=clamp(n.airborne||0),speed=clamp(n.speed||0),bank=clamp(n.bank||0,-1,1)*air;
    const intro=clamp(n.spawn||0),release=clamp((n.breath||0)/.72);
    const turn=.417*bank+.022*sin(t*2.17)*air;
    const cs=cos(turn),sn=sin(turn);
    const wingAt=t*4.59+.23*sin(t*1.07),heave=.034*sin(wingAt-.63)+.013*sin(t*2.14);
    const hover=air*(1-speed),rest=(1-air)*(.005*sin(t*2.77)-.046*intro);
    const lift=air*heave+rest,pivot=.459+lift;
    const stretch=air*(.73+.27*speed);
    const bendA=.437+.577*stretch+.035*air*cos(wingAt)+.028*sin(t*1.37)*(1-air);
    const greet=(1-air)*(1-(ride?1:0)),nod=greet*(.046*sin(t*1.85)-.083*intro);
    const yaw=clamp(n.fireYaw||0,-1.48,1.48),pitch=clamp(n.firePitch||0,-1.19,.965);
    const facing=ride?.71+.29*release:release;
    const dirA=mix(.119*sin(t*.89)*(1-air)-.157*bank,yaw,facing);
    const dirP=mix(-.317+.31*air+.031*cos(t*1.7)+nod,pitch,facing);
    const u=sin(dirA)*cos(dirP),v=sin(dirP),w=cos(dirA)*cos(dirP);
    const a=atan2(cs*u+sn*v,w),p=-Math.asin(clamp(-sn*u+cs*v,-1,1));
    const nx=.021*sin(t*1.55)*(1-air)+.218*sin(a);
    const q={mount:true,ride,air,speed,bank,turn,cs,sn,wingAt,hover,
       bendC:cos(bendA),bendS:sin(bendA),nx,pivot,rise:.027+.187*stretch+nod+.098*sin(-p),
       reach:.019+.192*stretch+.049*release,
       scale,t,flare:0,alarm:0,release,hurt:0,intro,lift,
       open:.012+.011*(1+cos(t*2.37))+.128*release+.019*intro,
       cp:cos(p),sp:sin(p),ca:cos(a),sa:sin(a)};
    const head=bend(q,0,.762,.237);
    q.cx=head[0];q.cy=head[1];q.cz=head[2];
    return q
 }
 function shape(n){
    if(n.mount)return steed(n);
    const scale=n.height||35.8,t=Number.isFinite(n.age)?n.age:sim;
    const channel=n.wind>0?clamp(((n.windTotal||1.3)-n.wind)/.89):0;
    const hot=clamp((n.breath||0)/.72),release=hot>0?(n.wind>0?clamp((1.68-n.wind)*3.4,.19,1):hot*hot):0;
    const alarm=channel*(1-.86*release),flare=sin(PI*clamp((n.molting||0)/1.27));
    const rise=.018*sin(t*3.75-.613);
    const hurt=clamp((n.hurt||0)*7.3),intro=clamp(n.spawn||0);
    const lift=rise+alarm*.039-.018*release+.041*flare;
    const target=vehicle||player,d=hypot(target.x-n.x,target.z-n.z);
    const tilt=clamp(atan2(n.y+scale*.68-target.y-1.4,max(7,d-scale*.36))*1.045+.102,-.25,.803);
    let pitch=tilt+.018*cos(t*2.67)-alarm*.127+.042*hurt+.022*release-.143*flare;
    let yaw=.071*sin(t*1.55)*(1-max(alarm,release));
    // Follow the moving end of the real sweep. No independent gameplay timer.
    if(hot>.001){
       let x=0,y=0,z=0,total=0;
       for(const h of hazards){
          if(h.dead||h.n!==n||h.kind!=='breath')continue;
          const m=.037+(h.left-.335)**2,w=1/(m*m);
          total+=w;x+=h.x*w;y+=h.y*w;z+=h.z*w
       }
       if(total){
          x=x/total-n.x;y=y/total+.35;z=z/total-n.z;
          yaw+=clamp(ang(n.a,atan2(x,z)),-.288,.288)*hot;
          pitch=mix(pitch,clamp(atan2(n.y+.748*scale-y,max(3,hypot(x,z)-scale*.26))+.088,-.36,.93),release)
       }
    }
    const cx=.018*sin(t*1.55)+.102*yaw,cy=.762+lift+.01*cos(t*2.16)-.023*hurt,cz=.239+.069*release-.028*alarm;
    const open=.014+.014*(1+cos(t*2.83))+.086*alarm+.122*release+.035*intro+.062*flare;
    return {scale,t,flare,alarm,release,hurt,intro,lift,cx,cy,cz,open,cp:cos(pitch),sp:sin(pitch),ca:cos(yaw),sa:sin(yaw)}
 }
 function skull(q,x,y,z){
    x*=1.17;y*=1.118;z*=1.143;
    const Y=q.cp*y-q.sp*z,Z=q.sp*y+q.cp*z;
    return P(q.cx+x*q.ca+Z*q.sa,q.cy+Y,q.cz+Z*q.ca-x*q.sa)
 }
 function mouth(q){return skull(q,0,-.018-q.open*.35,.201)}
 function muzzle(n){
    const start=colCount,q=shape(n),p=mouth(q),a=cos(n.a),b=sin(n.a);
    const X=q.mount?p[0]*q.cs-(p[1]-q.pivot)*q.sn:p[0];
    const Y=q.mount?q.pivot+(p[1]-q.pivot)*q.cs+p[0]*q.sn:p[1];
    const v=V(n.x+q.scale*(X*a+p[2]*b),n.y+q.scale*Y,n.z+q.scale*(p[2]*a-X*b));
    colCount=start;return v
 }
 // Low-poly brow and hinged jaw, deliberately broad enough to read in portrait.
 function head(){
    const q=pose,F=(x,y,z)=>skull(q,x,y,z),jaw=q.open;
    const J=(x,y,z)=>F(x,y-jaw*clamp((z+.062)/.24),z-.22*jaw*clamp((z+.01)/.22));
    const chin=bodyColor(ink),scale=bodyColor(red),cheek=bodyColor(ash);
    const heat=max(charge,burst,molt);
    function snout(T,slices){
       let last;
       for(let i=0;i<slices.length;i++){
          const row=slices[i],z=row[0],w=row[1],y=row[2],h=row[3],r=[];
          for(let l=0;l<8;l++){
             const a=circle[8][l];r.push(T(w*a[0],y+h*a[1],z))
          }
          const ctr=T(0,y,z);
          for(let l=0;l<8;l++){
             const b=(l+1)%8;
             if(last){
                const upper=l<3,k=upper?row[4]:l===7||l===3?row[5]:row[6];
                quad(last[l],last[b],r[b],r[l],k)
             }
             if(!i||i===slices.length-1)tri(r[b],r[l],ctr,row[5])
          }
          last=r
       }
    }
    snout(F,[[-.128,.092,.012,.091,red,ink,ink],[-.06,.177,.018,.12,brass,scale,ink],[.037,.169,.021,.098,rose,scale,ink],[.083,.142,.026,.066,scale,cheek,black],[.12,.093,.024,.05,red,ink,black],[.172,.109,.023,.045,cheek,chin,black],[.202,.096,.022,.034,brass,ink,black]]);
    snout(J,[[-.072,.101,-.052,.051,ink,ink,ash],[.058,.119,-.057,.049,black,scale,brass],[.139,.094,-.052,.037,black,cheek,gold],[.185,.087,-.042,.024,red,brass,bone]]);
    const core=mouth(q);
    tube(F(0,-.035,.065),J(0,-.023,.172),.077,.063,0x2e0e1b,0xa8301d,.34,.48,8,.51,uY,true);
    const tongue=J(0,-.017,.139);
    gem(tongue,.053,.011,.043,flare,.89);
    gem(F(0,-.025-jaw*.37,.141),.046,.014+.021*heat,.032,flare,1.19);
    for(let s of [-1,1]){
       // Twin ridged, forked horns, with black inlays at the root.
       const a=F(s*.084,.103,-.056),b=F(s*.146,.171,-.118),c=F(s*.219,.24,-.162),d=F(s*.189,.349,-.12);
       tube(a,b,.063,.046,ink,red,0,.13,7,1,null,true);
       tube(b,c,.048,.028,ash,gold,.12,.33,7);
       tube(lerp(b,c,.27),lerp(b,c,.38),.046,.043,brass,gold,.17,.41,7);
       tube(c,d,.03,0,gold,ivory,.33,.74,7);
       if(phase||molt>0)disc(d,.09,.11,flare,.28+.37*molt);
       tube(lerp(b,c,.43),F(s*.293,.249,-.204),.029,0,brass,honey,.13,.56,5);
       tube(lerp(c,d,.27),F(s*.165,.306,-.172),.019,0,gold,ivory,.21,.55);
       for(let m=0;m<3;m++){
          const f=m*.26+.15,w=.067-m*.0063;
          tube(lerp(a,b,f),lerp(a,b,f+.125),w,w*.95,m===1?lava:gold,honey,.24,.72,7)
       }
       // Blade-like ears and a stepped fan of temple scales.
       for(let i=0;i<4;i++){
          const x=.132-i*.012,y=.08-.053*i;
          const base=F(s*x,y,-.008),end=F(s*(.273-i*.017),y+.096-.046*i,-.166-.033*i);
          const low=F(s*(x-.024),y-.071,.023),inner=F(s*.083,y-.018,-.092),ridge=F((x+.053)*s,y+.012,-.05);
          plate(base,end,low,inner,ridge,i%2?scale:cheek,.04,i===3?gold:rose,.33);
          tube(ridge,end,.015,0,brass,i===3?ivory:honey,.2,.59,5)
       }
       const eye=F(s*.113,.054,.108);
       gem(eye,.075,.047,.034,black,.02,s*.37);
       const brow=F(s*.038,.096,.13),outer=F(s*.179,.142,.006),notch=F(s*.172,.078,.096),pupil=F(s*.108,.049,.165);
       plate(brow,outer,notch,F(s*.043,.051,.155),F(s*.104,.108,.119),0x536173,.12,ink,.03);
       tube(F(s*.041,.055,.152),F(s*.176,.103,.085),.011,.023,0x282d46,0x57667a,.04,.09,5);
       tube(F(s*.058,.068,.16),F(s*.154,.112,.112),.003,.005,brass,honey,.19,.52,4);
       // Small vertical pupil inside a long jewel eye.
       const k=phase?0xffdc64:0x4afcff;
       plate(F(s*.057,.039,.159),F(s*.12,.075,.151),F(s*.165,.081,.119),F(s*.112,.022,.145),pupil,k,.95,phase?0xff931c:0x1eceed,.96);
       gem(F(s*.111,.05,.167),.010,.025,.007,0x13142a,.13,-s*.09);
       gem(F(s*.115,.065,.172),.006,.006,.004,white,1.12);
       disc(pupil,.089,.052,k,.36,.018);
       // Forged nasal plates and a slanted, lit nostril on each cheek.
       const nasal=F(s*.046,.016,.211);
       plate(F(0,.059,.201),F(s*.094,.037,.193),F(s*.078,-.007,.204),F(0,.001,.216),nasal,ash,.04,0x283343,.06);
       tube(F(0,.002,.216),F(s*.084,.004,.207),.006,.004,0x5b5351,brass,.19,.17,4);
       const nostril=F(s*.049,.031,.214);
       gem(nostril,.025,.014,.008,black,0,s*.31);
       gem(F(s*.049,.03,.221),.014,.005,.004,flare,.97,s*.31);
       tube(F(s*.107,.025,.127),F(s*.092,.029,.196),.018,.011,brass,gold,.12,.31,5);
       // Three ivory teeth on each side and reverse fangs on the lower jaw.
       for(let j=0;j<3;j++){
          const x=s*(.083-j*.032),z=.201-.002*j;
          tube(F(x,-.003,z),F(x*.87,-.055+.014*j,z+.013),.014-j*.0015,0,bone,ivory,.32,.65,5);
       }
       tube(J(s*.078,-.048,.168),J(s*.101,.021,.179),.016,0,brass,ivory,.2,.64);
       for(let i=0;i<2;i++){
          const x=s*(.033+i*.023);
          tube(J(x,-.036,.186),J(x*.92,-.005,.193),.011,0,gold,bone,.26,.49,5)
       }
       tube(J(s*.092,-.047,.113),J(s*.118,-.056,-.026),.011,.019,gold,brass,.34,.13);
       if(q.mount&&heat>.025){
          const base=F(s*.119,.158,-.111),fork=F(s*.227,.254,-.164);
          const h=F(s*.189,.349,-.12),m=lerp(fork,h,.46);
          tube(base,fork,.017,.029,brass,flare,.42,.43+.69*heat,5);
          tube(fork,h,.025*heat,.005*heat,flare,white,1,1.51,5);
          disc(add(h,0,-.015,-.026),.102,.116,flare,.62*heat);
          for(let a=0;a<4;a++){
             const t=(clock*2.36+a*.25)%1,off=t*(.074+.064*q.speed);
             const w=.019*heat*(1-t),b=add(m,s*(.027+off*(1+.47*a)),.031+.157*t,-.066-.337*t);
             tube(b,add(b,.006*s,.018,-.102*t),w,0,a%2?honey:flare,lava,1.31,.91,4)
          }
       }
       // Ember whiskers carry a delayed wave past the jaw.
       let prev=F(s*.085,.003,.157);
       for(let j=1;j<=8;j++){
          const t=j/8,x=.085+.207*t+.048*sin(t*PI),y=.003-.109*t+.05*sin(t*6.7+clock*3.3+s*.49)*t,
          z=.157+.086*t-.27*t*t+.037*cos(t*5-clock*2)*t;
          const v=F(s*x,y,z);
          tube(prev,v,.009-.004*t,j===8?0:.008-.004*t,j<2?brass:gold,j>5?flare:honey,.51,.89,4);
          if(j===8)disc(v,.029,.036,lava,.41);
          prev=v
       }
    }
    const crest=F(0,.133,.06);
    tube(F(0,.061,.032),F(0,.207,-.079),.064,0,red,brass,.09,.28,6,.64);
    plate(F(0,.176,.032),F(.069,.099,.075),F(0,.043,.133),F(-.069,.099,.075),crest,gold,.23,brass,.22);
    gem(F(0,.108,.103),.032,.049,.016,ink,.23);
    gem(F(0,.111,.114),.017,.032,.012,phase?honey:ice,1);
    tube(F(0,.069,.117),F(0,.051,.201),.022,.011,gold,brass,.33,.24);
    tube(F(0,.057,.203),F(0,.003,.217),.01,.006,brass,0xd89347,.23,.32,5);
    tube(J(0,-.062,.161),J(0,-.137,.116),.035,0,honey,brass,.41,.09);
    for(let i=-2;i<=2;i++){
       const f=abs(i),x=i*.029;
       tube(J(x,-.051,.177),J(x*1.3,-.143+.018*f,.138),.024,0,ash,ink,.06,.06,5);
       tube(J(x,-.052,.186),J(x*1.3,-.117+.012*f,.16),.009,0,brass,gold,.13,.38,5)
    }
    if(heat>.007){
       disc(core,.165+.08*heat,.106+.1*heat,lava,.76*heat,.042);
       disc(core,.109,.087,honey,.91*heat,.034);
       for(let i=0;i<13;i++){
          const u=(clock*2.1+i*.371)%1,angle=i*2.4+u*2.3;
          const r=(1-u)*.147*charge+.024,q0=F(r*cos(angle),-.018-jaw*.44+r*sin(angle),.208+.015*u);
          gem(q0,.006*heat,.009*heat,.005*heat,honey,1.45,angle);
       }
    }
    if(burst>.02){
       for(let i=0;i<7;i++){
          const t=i*TAU/7+.73*clock,u=(i?1:.05);
          const a=F(.045*u*cos(t),-jaw*.4-.023+.028*u*sin(t),.17),b=F(.091*u*cos(t),-jaw*.48-.023+.059*u*sin(t),.208+burst*(.103+.042*sin(i*3+clock*19)));
          tube(a,b,(i?.031:.073)*burst,0,i?flare:white,i?lava:honey,1.16,.97,5)
       }
    }
 }
 function body(){
    const q=pose,L=q.lift,sw=.012*sin(clock*1.4);
    const B=(x,y,z)=>q.mount?bend(q,x,y,z):P(x+sw*(.58-y),y+L,z);
    // Interlocked rings thicken the neck, chest and rear haunches.
    const bodyRows=[[.198,-.123,.063,.11],[.266,-.109,.128,.188],[.33,-.069,.158,.191],
       [.42,-.027,.157,.19],[.509,.002,.211,.202],[.571,.033,.203,.187],[.618,.092,.138,.135],
       [.679,.156,.116,.107],[.745,.19,.11,.095],[.791,.193,.086,.066]];
    let last;
    for(let i=0;i<bodyRows.length;i++){
       const r=bodyRows[i],ring=[];
       for(let j=0;j<12;j++){
          let a=circle[12][j];ring.push(B(r[2]*a[0],r[0],r[1]+r[3]*a[1]))
       }
       for(let j=0;j<12;j++){
          let k=(j+1)%12;
          if(last)quad(last[j],last[k],ring[k],ring[j],bodyColor(j===2?ash:i%2?ink:dark),.02,bodyColor(i>6?red:j<5?ash:ink),.07);
          else tri(ring[k],ring[j],B(0,r[0],r[1]),dark)
       }
       last=ring
    }
    const chest=q.alarm*.012;
    for(let s of [-1,1]){
       // Four staggered rows of edge-lit shoulder scales.
       for(let r=0;r<4;r++)for(let j=0;j<3;j++){
          const a=j*.72-.34+.14*(r%2),w=.153+.021*r,x=cos(a)*w,z=sin(a)*w+(r-2)*.037,y=.316+r*.079+j*.009;
          const G=(f,u,v)=>B(s*(x+cos(a)*f-sin(a)*v),y+u,z+sin(a)*f+cos(a)*v);
          plate(G(-.011,.062,0),G(.005,.008,.084),G(.04,-.072,-.026),G(.009,.014,-.089),G(.043,.022,0),
             bodyColor((r+j)%3?ink:red),.03,bodyColor(j===1?rose:ash),.17);
          const p=G(.044,-.071,-.024);
          tube(p,G(.018,-.006,.063),.0032,.0047,(r+j)%2?gold:brass,lava,.64,.37,4)
       }
       for(let i=0;i<3;i++){
          const u=i/2,y=.582-.039*i,z=.031-.094*i;
          const p=B((.181+.013*i)*s,y,z),d=B((.32-.022*i)*s,y+.091-.057*u,z-.093);
          tube(p,d,.062,.023,bodyColor(red),brass,.03,.19,6,.77);
          tube(lerp(p,d,.81),add(d,.038*s,.018,-.05),.034,0,gold,honey,.45,.48)
       }
       for(let i=0;i<5;i++){
          const y=.225+.058*i,w=.096+.014*i,z=.005+.049*i-.0016*i*i;
          const a=B(0,y-.026,z+.031),b=B(s*w,y+.069,z-.015),c=B(s*w*.83,y-.003,z-.05),d=B(s*.015,y-.059,z+.019);
          plate(a,b,c,d,B(s*w*.55,y+.008,z+.025),i%2?brass:gold,.16,i%2?honey:brass,.29)
       }
       for(let i=0;i<3;i++){
          const y=.552+i*.034,z=.211+i*.012;
          tube(B(s*.102,y+.034,z-.03),B(0,y,z),.014,.019,i===1?ink:brass,i===1?flare:gold,.18,.43,5)
       }
    }
    // Luminous broken sun on the breast, aligned with the gameplay hit centre.
    const p=B(0,.497,.213+chest),k=phase?honey:flare;
    gem(p,.132,.134,.035,brass,.14);
    gem(add(p,0,0,.014),.104,.11,.034,black,.04);
    gem(add(p,0,0,.032),.056,.076,.033,lava,.89);
    gem(add(p,0,0,.051),.026,.063,.025,white,1.24);
    for(let i=0;i<8;i++){
       const a=i*TAU/8-.203*clock;
       const p1=add(p,.083*sin(a),.083*cos(a),.05),p2=add(p,.083*sin(a+.547),.083*cos(a+.547),.05);
       tube(p1,p2,.0065,.0057,i%2?flare:gold,k,.91,1,4)
    }
    disc(p,.187,.194,flare,.46+.21*charge+.24*molt,.072);
    if(molt>.008){
       disc(p,.41,.46,flare,.66*molt,.074);
       for(let i=0;i<18;i++){
          const a=i*TAU/18+.47*clock,r=.11+molt*.25;
          const m=add(p,r*sin(a),r*cos(a),.088);
          tube(m,add(m,.13*molt*sin(a),.13*molt*cos(a),-.036),.009*molt,0,gold,white,1,1.32,4)
       }
    }
    for(let i=q.mount?5:0;i<7;i++){
       const a=i/6,y=.742-.457*a,z=.113-.408*a;
       const root=B(0,y,z),end=B(0,y+.154-a*.036,z-.158);
       tube(root,end,.045,0,red,gold,.1,.48,5,1.42)
    }
 }
 function talonRig(q,s,front){
    const a=q.air,v=q.speed,b=q.bank,t=sin(q.wingAt-.79+s*.17);
    const shoulder=bend(q,s*(front?.17:.128),front?.534:.318,front?.088:-.106);
    const P0=(x,y,z)=>P(s*x,y,z);
    const wide=front?.245:.187;
    const elbow=front?
       P0(.334-.06*a,.288+.109*a+q.lift,.108-.224*a):
       P0(.201,.225+.102*a+q.lift,-.131-.139*a);
    const ground=front?.304:-.204;
    const raised=a*(.162+.122*v+.029*t+.023*s*b);
    const hand=P0(wide,.149+raised,ground-.119-(front?.278:.264)*a);
    const paw=P0(wide+.008,.0958+raised,ground-(front?.272:.299)*a);
    return [shoulder,elbow,hand,paw]
 }
 function trailPoint(q,t,u,curl){
    const root=bend(q,0,.301,-.169),a=q.air,v=q.speed;
    const wave=sin(5.25*t-clock*2.05);
    const x=-(1-a)*(.89*sin(PI*t*.838)*t+.341*u)+
       a*(.421*wave*u-.381*q.bank*t)+.046*sin(7*t-clock*1.7)*t;
    const y=mix(root[1],.089+.035*u+.123*u*(1+.49*sin(t*5-clock*1.7)),1-pow(1-t,3))+
       a*(.261*t+.136*sin(clock*2.93-t*7)*t+.149*u*v+.116*u)+.136*curl*t;
    const z=root[2]-t*(.986+.172*a+.026*v)+u*.208*(1-a)+.47*curl*t;
    return P(x*(1-.36*curl),y,z)
 }
 function claws(s,front,near){
    const y=pose.lift,u=sin(clock*2.42+s*1.32+(front?0:PI));
    const tuck=clamp((near-.859)*4.48);
    const l=(x,v,z)=>P(s*x*(1-.261*tuck),y+v+tuck*.042,z+tuck*max(0,x-.12)*.38);
    const t=front?.052*u+charge*.122:0;
    let root,elbow,hand,paw;
    if(pose.mount)[root,elbow,hand,paw]=talonRig(pose,s,front);
    else{
       root=front?l(.168,.522,.086):l(.125,.325,-.108);
       elbow=front?l(.343,.402+t,.043):l(.193,.201+.037*u,.026);
       hand=front?l(.381+.023*u,.338+t,.202+.042*burst):l(.203,.117+.031*u,-.192+.046*u);
       paw=front?l(.351+.03*u,.332+t,.282+.047*burst):l(.186,.094+.032*u,-.059+.06*u)
    }
    tube(root,elbow,front?.085:.095,front?.058:.072,bodyColor(ash),bodyColor(red),.04,.08,8,1.12,null,true);
    gem(elbow,.083,.088,.074,bodyColor(ink),.11);
    for(let j=0;j<3;j++){
       const m=lerp(root,elbow,.31+j*.237),u=front?.025:.063;
       const a=add(m,-s*.073,.064,u),b=add(m,s*.071,.056,u),r=add(m,s*.012,-.017,u+.039);
       plate(a,b,add(m,s*.026,-.06,u+.012),add(m,-s*.068,-.018,u),r,bodyColor(ash),.013,bodyColor(ink),.024);
       tube(a,b,.006,.007,0x6c615f,0x4f5964,.11,.08,4)
    }
    tube(elbow,hand,.061,.049,bodyColor(ink),bodyColor(ash),.06,.16,7,.82);
    for(let k=0;k<3;k++){
       const a=k*.241+.09,b=a+.176,f=.078-k*.009;
       tube(lerp(elbow,hand,a),lerp(elbow,hand,b),f,f*.846,k===1?brass:bodyColor(red),k===1?honey:rose,.16,.38,7);
       const p=lerp(elbow,hand,a);
       if(front)tube(add(p,s*.033,.019,-.014),add(p,s*.081,.071,-.085),.026,0,brass,honey,.13,.48)
    }
    tube(hand,paw,.052,.059,bodyColor(ink),bodyColor(red),.08,.11,7,.85,null,true);
    gem(paw,.084,.054,.06,bodyColor(ash),.08,s*.09);
    const planted=pose.mount?1-pose.air:0;
    if(pose.mount){
       const sole=add(paw,0,-.039-.053*planted,.012);
       tube(add(paw,0,.014,0),sole,.073,.054+.016*planted,ash,ink,.14,.04,7,1.12,null,true);
       tube(add(sole,0,.013,0),sole,.058+.014*planted,.062+.011*planted,brass,ink,.39,.09,7,1.12);
       for(let sign of [-1,1]){
          const top=add(paw,0,.043,.053),ridge=add(paw,sign*.057,.018,.072),
               tip=add(paw,sign*.043,-.029,.067),base=add(paw,0,-.008,.084);
          quad(top,ridge,tip,base,ash,.06,red,.18);
          tube(top,ridge,.0047,.0059,brass,gold,.34,.51,4);
          tube(ridge,tip,.0062,.0027,honey,brass,.61,.24,4)
       }
    }
    for(let i=-1;i<=1;i++){
       const j=front?.017*abs(i):0;
       const f=add(paw,s*i*.034,.012-.044*planted,0),k=add(paw,s*i*(.047+charge*.008),-.018+j-.039*planted,.069-.015*abs(i));
       const b=add(k,i*s*.008,-.031-j*.47+.006*planted,.031+.012*planted),c=add(b,-s*i*.005,-.046-j*.25+.033*planted,-.004+.048*planted);
       tube(f,k,.027,.021,bodyColor(red),brass,.09,.13,5);
       tube(k,b,.024,.015,brass,gold,.18,.38,5);
       tube(b,c,.016,0,honey,ivory,.29,.49,5);
    }
    if(front){
       const knuckle=add(paw,-s*.066,.009,.015);
       tube(paw,knuckle,.031,.026,red,brass,.04,.29,5);
       tube(knuckle,add(knuckle,-s*.026,-.071,.03),.025,0,gold,ivory,.32,.56,5)
    }
 }
 function tail(curl){
    let prev,axis,p;
    const S=22,K=sin(clock*.71);
    for(let i=0;i<=S;i++){
       const t=i/S,u=t*t,w=i*.68-.88*clock;
       let x=(-.76*sin(PI*t*.773)*t-.246*sin(5.11*t-clock*1.64)*u-.361*t+.035*K)*(1-.155*fold-.403*curl);
       let y=.304-.397*sin(PI*t*.899)+.094*u+.106*sin(t*5.42-clock*2.11)*u+pose.lift*(1-t*.88)+.18*curl*t;
       let z=-.16-1.41*t+.443*u+.436*curl*t+.086*curl*u+.096*sin(4.22*t-clock*.774)*u;
       if(pose.mount){p=trailPoint(pose,t,u,curl);[x,y,z]=p}else p=P(x,y,z);
       const width=.122*(1-t*.863);
       if(prev){
          axis=unit(x-prev[0],y-prev[1],z-prev[2]);
          const k=i%2?bodyColor(ink):bodyColor(ash);
          const a=add(prev,-axis[0]*.02,-axis[1]*.02,-axis[2]*.02);
          tube(a,p,width+.013,width+.002,k,i%2?bodyColor(red):bodyColor(ash),.07,.17,8);
          tube(lerp(prev,p,.64),lerp(prev,p,.81),width+.012,width+.01,ink,i%4?0x59667e:flare,.06,i%4?.06:.79,8);
          const tip=add(p,.016*sin(w),width*1.91,-width*.88);
          tube(add(p,0,width*.74,0),tip,width*.38,0,red,i%2?honey:lava,.18,.74);
          for(let s of [-1,1]){
             const start=add(p,s*width*.81,width*.16,.01),end=add(p,s*width*1.22,width*.5,-.081),top=add(p,s*width*.57,width*.91,.006);
             const mid=add(p,s*width,.78*width,-.031);
             plate(start,top,end,add(mid,s*.015,-width*.47,-.012),mid,ink,.09,ash,.147);
             tube(mid,end,width*.085,0,brass,phase?lava:gold,.18,phase?.88:.47,4)
          }
       }
       prev=p
    }
    for(let j=-2;j<=2;j++){
       const a=j*.48+clock*.4;
       const t=add(p,.131*sin(a)+axis[0]*.259,.153*cos(a)+axis[1]*.242,-.123);
       const m=lerp(p,t,.56);
       plate(p,add(m,.033,.028,0),t,add(m,-.027,-.023,0),add(m,0,0,.033),red,.22,honey,1.09);
       disc(t,.034,.048,flare,.36)
    }
    disc(p,.144,.17,lava,.38)
 }
 // The pale brass rails and blue saddle cloth are visible from behind the
 // shoulders. The scarf is two sewn strips with progressively delayed wind.
 function block(p,w,h,d,k,f=0,r=0,a=0){
    const c=cos(r),s=sin(r),ca=cos(a),sa=sin(a);
    const F=(x,y,z)=>{
       const Y=y*c-z*s,Z=z*c+y*s;
       return add(p,(x*ca+Z*sa)*.5,Y*.5,(Z*ca-x*sa)*.5)
    };
    const A=F(-w,h,d),B=F(w,h,d),C=F(w,-h,d),D=F(-w,-h,d);
    const E=F(-w,h,-d),G=F(w,h,-d),H=F(w,-h,-d),I=F(-w,-h,-d);
    quad(A,B,C,D,k,f);quad(G,E,I,H,k,f);
    quad(E,G,B,A,k,f);quad(D,C,H,I,k,f);
    quad(A,D,I,E,k,f);quad(C,B,G,H,k,f)
 }
 function ribbon(q,p,s){
    const t=q.t,fast=q.air*(.35+.65*q.speed),length=s>0?.472:.653;
    const dir=-q.bank*.31-.137;
    let top,low;
    for(let i=0;i<=14;i++){
       const u=i/14,w=t*8.22-u*10+s*.638;
       const x=s*.019+(dir+.073*sin(w*.56)+s*.101)*u;
       const y=-.038*u-(1-fast)*.092*u+.057*sin(w)*u+.077*fast*u;
       const z=-length*u*(.62+.38*fast);
       const a=add(p,x,y,z),v=.024-.008*u;
       const hi=add(a,.011*cos(w),v+.01*sin(w)*u,0);
       const lo=add(a,-.011*cos(w),-v+.01*sin(w)*u,i===14?.057:0);
       if(i){
          const k=i===12?gold:i===13?honey:(i%2===1?0xeb2022:0xf62c21);
          quad(top,hi,lo,low,k,.51,i===12?honey:0xff5827,.63);
          tube(top,hi,.0021,.0023,honey,gold,.83,.76,4)
       }
       top=hi;low=lo
    }
 }
 function tack(q){
    const a=q.air,t=q.t,v=q.speed;
    const leather=0x4d2423,velvet=0x9c3430,cloth=0x106481,blue=0x24d8ed;
    const y=.716+q.lift+.013*a,z=-.091-.025*a;
    const R=(x,u,w)=>P(x,y+u,z+w);
    // Conformal blanket, girth, stirrups and loose reins.
    const ridge=R(0,-.038,.017),rear=R(0,.041,-.144);
    for(let s of [-1,1]){
       const A=R(.134*s,-.045,.126),B=R(.148*s,-.087,-.151);
       const C=R(.209*s,-.213,.034),D=R(.182*s,-.168,-.182);
       const T=R(.209*s,-.268,-.122);
       const X=R(0,-.019,.12),Z=R(0,-.017,-.168);
       quad(A,B,Z,X,cloth,.17,ink,.17);
       quad(A,C,D,B,ink,.19,cloth,.34);
       tri(C,D,T,cloth,.32,cloth,0x0cbcd8,.31,.58);
       for(let [p,r] of [[A,C],[C,T],[T,D],[D,B],[B,Z]]){
          tube(p,r,.007,.006,brass,gold,.38,.53,5)
       }
       tube(R(s*.074,0,.083),R(s*.2,-.147,.082),.018,.015,leather,brass,.12,.23,6);
       tube(R(s*.189,-.109,.085),R(s*.189,-.278,.019),.016,.013,brass,leather,.31,.12,6);
       const badge=R(.213*s,-.182,-.105);
       gem(badge,.021,.044,.051,gold,.59);
       gem(add(badge,s*.013,0,0),.017,.027,.031,blue,.94);
       const bag=R(s*.123,-.085,-.128);
       block(bag,.086,.087,.118,leather,.19,.13);
       block(add(bag,0,.043,.003),.097,.029,.129,velvet,.24,.13);
       block(add(bag,0,.017,-.061),.022,.043,.014,gold,.48);
       const edge=R(s*.099,.038,-.131);
       tube(rear,edge,.018,.012,brass,honey,.3,.51);
       tube(edge,R(.084*s,.003,.091),.014,.013,velvet,gold,.36,.37);
       const a=skull(q,.166*s,-.026,.031),b=R(.108*s,.083,.104);
       const mid=lerp(a,b,.55);
       const loop=add(mid,s*.047,-.081+.02*sin(t*2.7+s),-.013);
       tube(a,loop,.0058,.0071,gold,leather,.52,.12,5);
       tube(loop,b,.0068,.0062,brass,honey,.3,.53,5);
       gem(a,.022,.023,.019,gold,.49);
       gem(add(a,.011*s,0,.007),.018,.014,.011,ice,.94)
    }
    block(ridge,.218,.086,.249,leather,.095);
    block(R(0,.008,.01),.202,.036,.233,velvet,.14);
    block(R(0,.056,-.116),.181,.101,.037,leather,.21,-.266);
    block(R(0,.089,-.126),.192,.02,.047,brass,.48,-.266);
    const key=R(0,.02,-.152);
    gem(key,.083,.09,.026,gold,.52);
    gem(add(key,0,0,-.015),.071,.071,.026,ink,.04);
    gem(add(key,0,0,-.028),.039,.058,.03,blue,.93);
    gem(add(key,0,0,-.046),.018,.038,.026,white,1.09);
    disc(key,.096,.109,blue,.34,.022);
    if(!q.ride)return;
    const k=clamp(7.45/q.scale,1,1.315),lean=.143+.332*v+.144*burst;
    const bob=.005*sin(t*5.1)*a;
    const seat=R(0,.044,0);
    const at=(x,u,w)=>add(seat,x*k-.109*q.bank*u,u*k+bob,w*k+u*.31*lean);
    const ruby=0xdd2927,buck=0xa05931,boots=0x172337,skinTone=0xe69b67;
    const torso=at(0,.075,.013),face=at(0,.188,.023);
    block(torso,.118*k,.143*k,.091*k,cloth,.14,lean*.48);
    block(add(torso,0,-.026,-.046),.079*k,.092*k,.027,0x143854,.24,.088);
    block(add(torso,0,-.012,-.065),.049,.037,.016,blue,.89);
    block(add(torso,0,-.043,-.001),.134*k,.024,.098*k,buck,.14);
    for(let s of [-1,1]){
       const hip=at(s*.041,.004,.011),knee=at(s*.129,-.015,.072),foot=at(.158*s,-.106,.068);
       const salute=s===1?pow(sin(PI*a),2):0;
       const shoulder=at(s*.06,.125,.013),elbow=at(.094*s+.032*salute,.078+.124*salute,.049-.048*salute);
       const hand=R(.108*s+(.061+.031*sin(t*11))*salute,.084+.245*salute,.102-.101*salute);
       tube(hip,knee,.046,.034,0x31405a,boots,.17,.08,5,.91,null,true);
       tube(knee,foot,.035,.027,boots,buck,.11,.23,5,1,null,true);
       block(foot,.061,.046,.093,ink,.19);
       tube(add(foot,0,-.023,-.053),add(foot,0,-.023,.056),.007,.007,gold,honey,.32,.37,5);
       tube(shoulder,elbow,.028*k,.024*k,blue,cloth,.36,.26,6);
       tube(elbow,hand,.023,.017,leather,buck,.11,.29);
       block(hand,.039,.035,.04,boots,.21);
       block(shoulder,.049*k,.057,.074,brass,.31);
       tube(add(shoulder,0,0,-.043),at(-s*.044,.04,-.047),.007,.008,gold,buck,.45,.15,5)
    }
    const yaw=.23*q.sa-.157*q.bank;
    const F=(x,h,d)=>add(face,k*(cos(yaw)*x+sin(yaw)*d),k*h,k*(cos(yaw)*d-sin(yaw)*x));
    function hat(x,u,w,dx,dy,dz,c,e=.15){block(F(x,u,w),k*dx,k*dy,k*dz,c,e,0,yaw)}
    hat(0,0,0,.115,.108,.107,skinTone,.23);
    hat(0,.042,-.004,.129,.068,.124,boots);
    hat(0,.012,-.049,.123,.071,.046,ink);
    for(let s of [-1,1]){
       hat(s*.059,.003,-.007,.023,.055,.095,0x352330);
       hat(.064*s,.009,-.003,.013,.021,.126,gold,.43);
       hat(.031*s,.008,.058,.064,.042,.016,brass,.42);
       hat(.031*s,.009,.069,.049,.027,.01,0x39daff,.71)
    }
    hat(0,.012,-.071,.134,.021,.01,gold,.54);
    hat(0,.073,-.021,.041,.038,.063,lava,.39);
    hat(0,.1,-.041,.067,.041,.063,dark,.19);
    hat(0,.102,-.065,.048,.019,.038,ink,.1);
    const scarf=at(0,.132,.019);
    block(scarf,k*.14,k*.051,k*.126,ruby,.44);
    block(add(scarf,0,.019,0),k*.149,k*.021,k*.13,0xfe4222,.53);
    for(let s of [-1,1])ribbon(q,add(scarf,0,.013,-k*.049),s)
 }
 // The membrane is attached to the same curved wing fingers as the leading spar.
 // On small screens the elbows flex, lifting the outer tips instead of shrinking the torso.
 // On the ground the same ribs lie swept back along the flanks. The
 // wrists lead the fingers when the animal raises its folded sails.
 function flightWing(q,s,x,y,z,u,wall){
    const air=q.air,speed=q.speed,a=q.wingAt+.058*s;
    const beat=sin(a-1.27*u),lag=sin(a-.9*u-.62+z*1.49);
    const awake=q.ride?.147:.014+.011*sin(clock*2.28);
    const t=clamp(air*1.29),open=awake+(1-awake)*t*t*(3-2*t),kick=sin(PI*air);
    const safe=clamp(wall*.93),rake=(.14+.273*speed+.344*safe)*u;
    const span=mix(2.114,1.21,fold)*(1-.43*safe);
    const bx=.154+(span-.06)*u-.087*beat*beat*u;
    const by=.581+(y-.586)*.68+q.lift+
        (.546-.236*speed)*beat*u+.131*sin(PI*u)*sin(a-.15)+.059*s*q.bank*u+
        .207*kick*u+.052*burst*u+.23*safe*u;
    const bz=(z+.036)*1.259+(y-.71)*.366+.077*cos(a-u)*u-rake+.056*lag*u;
    const arm=clamp((x-.142)/.402);
    const foldedX=.155+.264*arm-.061*u+.037*sin(PI*u)+.026*cos(a*.47)*arm;
    const foldedY=.566+(y-.56)*.841+.102*arm-.729*max(0,u-.357)
            +.018*cos(a*.416)*arm+q.lift;
    const foldedZ=.023+z*.31-.382*arm-.758*max(0,u-.372);
    return P(s*mix(foldedX,bx,open),mix(max(.123,foldedY),by,open),
       mix(foldedZ,bz,open))
 }
 function wing(s,nearby,back){
    const tuck=min(max(fold,nearby)+.21*min(fold,nearby)+fold*(.061+.069*min(1,back)),1.24);
    const p=pose,a=clock*3.75+.54+(s<0?.117:0);
    function W(x,y,z){
       const u=clamp((x-.143)/1.17);
       if(p.mount)return flightWing(p,s,x,y,z,u,nearby);
       const flap=sin(a-1.06*u),pitch=sin(a-.72*u+z*2.3);
       const lift=.326*flap*u+.128*sin(a+.39)*sin(u*PI)+.376*tuck*u+.121*nearby*u+.117*charge*u-.101*burst*u+.184*molt*u;
       const span=(x-.143)*(1.477-tuck*.782-.126*flap*flap-.043*charge+.116*molt)+.143;
       return P(s*span,y+p.lift+lift-.113*pitch*z+.018*s*roll*u,z-(.36-.24*back)*u*tuck+.136*u*cos(a-.916*u)-.111*burst*u)
    }
    const shoulder=W(.129,.562,-.026),elbow=W(.292,.673,-.173),wrist=W(.554,.953,-.027);
    const tips=[W(1.301,.928,-.134),W(1.172,.586,-.27),W(1.001,.352,-.361),W(.81,.231,-.403),W(.594,.262,-.452),W(.378,.323,-.398),W(.138,.395,-.286)];
    const scale=phase?0xb22744:0x811d41,shade=phase?0x59143c:0x3c1c3b,hue=phase?0xff5829:0xf54131;
    const heat=.617+.26*charge+.112*burst+.22*molt;
    const colors=[0x221932,shade,scale,hue,flare],heats=[.09,.15,.42,heat,.95],steps=[0,.37,.677,.902,1];
    for(let i=0;i<6;i++){
       const u=tips[i],v=tips[i+1];
       let prev;
       for(let j=0;j<=5;j++){
          const t=j/5,m=sin(PI*t),corner=lerp(u,v,t);
          const edge=lerp(corner,wrist,m*(.105+(i%2?.013:.035)));
          let knots=[wrist];
          for(let e=1;e<=4;e++){
             const r=steps[e],sail=.082*m*sin(PI*r)*(1-.41*cos(a+i*.42));
             const f=lerp(wrist,edge,r);
             knots[e]=add(f,s*.014*m*sin(r*PI),sail*.323,sail+.012*sin(r*PI+i))
          }
          if(prev){
             for(let e=1;e<=4;e++){
                const k=e>2&&j%2===0?rgb(colors[e],gold,.113):colors[e];
                if(e===1)tri(wrist,prev[e],knots[e],colors[0],heats[0],k,k,heats[e],heats[e]);
                else quad(prev[e-1],knots[e-1],knots[e],prev[e],colors[e-1],heats[e-1],k,heats[e])
             }
             const down=add(edge,0,-.021,-.002),link=add(prev[4],0,-.021,-.002);
             quad(prev[4],edge,down,link,gold,1.04,0xd62b2c,.81);
             // Separate burning barbs give every scallop a serrated, moving silhouette.
             const mid=lerp(prev[4],edge,.5),lift=.018*sin(clock*7.2+i+j*1.18);
             const end=add(mid,(mid[0]-wrist[0])*.11+s*.014,-.043-.026*(1-m)+lift,-.022);
             const peak=add(mid,0,.005,.012);
             tri(add(prev[4],0,.003,.006),end,peak,flare,.85,honey,white,1.18,1.12);
             tri(peak,end,add(edge,0,.003,.006),flare,.86,red,lava,.46,.76)
          }
          prev=knots
       }
    }
    // Inner sail, bounded by shoulder, elbow and last finger.
    const chest=W(.143,.391,-.096);
    quad(wrist,elbow,chest,tips[6],ink,.14,scale,.36);
    tri(elbow,chest,shoulder,ash,.16);
    tube(shoulder,elbow,.09,.057,ink,red,.07,.14,8,.86,null,true);
    tube(elbow,wrist,.061,.033,bodyColor(ink),red,.06,.2,7,1,null,true);
    // Rigid articulated digits carry the warm membrane. A pale rim separates overlapping layers.
    for(let j=0;j<tips.length;j++){
       const end=tips[j],w=j===0?.036:.019;
       const m=add(lerp(wrist,end,.61),0,.013,.019);
       tube(wrist,m,w,w*.69,j===0?ink:dark,j===0?ink:brass,.08,.23,5,.82);
       tube(m,add(end,0,-.007,.012),w*.77,.007,brass,flare,.24,.69,5,.82);
       const ridge=add(m,0,.004,.019);
       tube(ridge,add(end,0,0,.018),.0057,.003,gold,honey,.41,.89,4);
       if(p.mount){
          // A moving wave of amber along the ribs is visible to the rider,
          // including when the actual flame stream is directly behind the head.
          const heat=burst*(.7+.3*cos(j*.82-clock*15));
          const P1=add(wrist,0,.009,-.024),P2=add(m,0,.003,-.017),P3=add(end,0,.003,-.006);
          tube(P1,P2,.007,.004,brass,gold,.27+heat,.56+heat*.46,4);
          tube(P2,P3,.004,.0018,gold,flare,.48+.58*heat,.88,4);
          if(burst>.03&&j<6){
             const v=(clock*2.88+j*.149)%1,spot=v<.61?lerp(P1,P2,v/.61):lerp(P2,P3,(v-.61)/.39);
             const b=.031*heat+.014;
             gem(spot,.012*heat,.018*heat,.018*heat,honey,1.43);
             disc(spot,b*2,b,gold,.53*heat,.019)
          }
       }
       const reach=.105+.018*sin(clock*5.8+j*.88);
       const barb=add(end,(end[0]-wrist[0])*reach+s*.036,(end[1]-wrist[1])*.126+.014*sin(clock*6+j),-.043);
       const e=add(end,0,0,.02);
       const root=lerp(ridge,e,.71);
       plate(root,add(e,s*.018,.019,0),barb,add(e,-s*.024,-.019,0),add(e,0,0,.017),brass,.21,honey,1.18);
       disc(end,.091,.082,flare,.348+.12*charge,.028);
       disc(barb,.068,.054,lava,.35,.019);
       for(let f=0;f<3;f++){
          const t=(clock*.92+j*.411+f*.326+(s===1?.41:0))%1;
          const w=(.008-.005*t)*(f===0?1.8:1),spark=add(barb,s*t*(.08+.11*sin(j+clock*1.71)),t*(.161+.056*f),-.12*t-.07*f-(p.mount?.28*p.air*p.speed*t:0));
          gem(spark,w,w*1.42,w*.68,t<.37?honey:flare,.921,-s*.31);
          if(f===0)disc(spark,.04,.04,flare,.25*(1-t))
       }
    }
    // "Fingers" over the body side of the leading bone; red primaries with gilded tips.
    for(let j=0;j<8;j++){
       const f=j/8,u=lerp(elbow,wrist,f),v=lerp(elbow,wrist,f+.138);
       const edge=add(u,s*(.113+.029*sin(j*.8)),.045,-.052),root=add(u,0,0,.05),lid=add(v,0,0,.057);
       const tip=add(u,s*(.096+.027*f),-.106-.039*sin(f*PI),.015);
       plate(root,lid,edge,tip,add(lerp(root,tip,.42),0,.026,.033),bodyColor(ash),.03,j%2?rose:red,.29);
       tube(root,lid,.014,.013,brass,j%2?gold:flare,.21,.41,5)
    }
    const knuckle=W(.552,1.0,-.028);
    gem(wrist,.071,.089,.081,bodyColor(red),.14,.779*s);
    tube(wrist,knuckle,.065,.043,red,brass,.18,.27);
    tube(knuckle,W(.594,1.119,-.122),.048,0,gold,ivory,.41,.83);
    gem(add(wrist,0,.002,.067),.043,.053,.026,gold,.23);
    gem(add(wrist,0,.002,.089),.026,.038,.014,phase?white:ice,.99);
    for(let i=0;i<5;i++){
       const f=.1+.163*i,S=lerp(wrist,tips[0],f),x=.12*(1-f*.79),j=sin(clock*5.1+i*1.235);
       const a=add(S,0,.019,.012),b=add(S,s*x,.028+.026*(1-f),-.022);
       const t=add(S,s*x*1.31,.138*(1-f*.79)+.014*j,-.041);
       plate(a,b,t,add(S,-s*.031,.013,0),add(S,s*.043,.043,.028),red,.31,flare,.89);
       tube(a,t,.008,0,gold,honey,.51,.96,4)
    }
    const outer=add(tips[0],s*(.139-.053*tuck),.124+.033*sin(clock*5.1),-.073);
    tube(lerp(wrist,tips[0],.79),tips[0],.023,.029,brass,gold,.24,.64,6);
    tube(tips[0],outer,.031,0,gold,white,.57,.96,6);
    disc(outer,.071,.076,flare,.44)
 }
 // Check the nearby roof and walls at the span of each wing. Only the
 // artwork folds; aim, combat timing, and building damage belong to Emberwing.
 const roomCheck=new WeakMap();
 function wingRoom(n,q){
    let state=roomCheck.get(n),t=q.t;
    if(!state||t<state.last){
       state={last:t,next:t,now:[0,0,0],to:[0,0,0],fresh:true};roomCheck.set(n,state)
    }
    if(t>=state.next){
       state.next=t+.175;
       const h=q.scale,c=cos(n.a),s=sin(n.a),p=V(n.x,n.y+h*.6,n.z),dir=V();
       // Local Y is relative to a shoulder. Limit to solid scenery, not traffic.
       function lane(x,y,z){
          dir.set(x*c+z*s,y,z*c-x*s);
          const d=dir.length()*h,r=scanRay(p,dir.normalize(),d,false);
          return r.o&&(r.o.b||r.o.terrain)?clamp((1-(r.d-1.7)/d)*1.87,0,1.17):0
       }
       for(let a=0;a<2;a++){
          const u=a?1:-1;
          state.to[a]=max(lane(u*2.04,.391,-.205),lane(u*1.851,-.12,-.325),lane(u*1.327,-.413,-.474),lane(u*1.38,.371,-.763),lane(u*.964,.71,-1.125))
       }
       p.y=n.y+h*.23;
       state.to[2]=max(lane(-1.136,-.24,-1.24),lane(-.83,.13,-1.45),lane(.796,.36,-1.249));
       if(state.fresh){state.now=state.to.slice();state.fresh=false}
    }
    for(let i=0;i<3;i++)state.now[i]=damp(state.now[i],state.to[i],state.now[i]<state.to[i]?10:4.5,t-state.last);
    state.last=t;return state.now
 }
 function draw(n){
    if(!n||n.dead)return;
    const slot=n.mount?1:0,h=n.height||(slot?4.4:35.8);
    if(!instanceSlots[slot]){
       plumeFx={value:new T.Vector4()};
       instanceSlots[slot]={skin:batch(slot?38400:30000,false),fire:batch(1200,true),plumeFx}
    }
    ({skin,fire,plumeFx}=instanceSlots[slot]);
    skin.n=fire.n=colCount=0;stream=skin;
    const q=pose=shape(n),d=hypot(camera.position.x-n.x,camera.position.y-n.y-h*.56,camera.position.z-n.z);
    phase=n.phase>1;clock=q.t;molt=q.flare;charge=q.alarm;burst=q.release;roll=sin(clock*2.31);
    const room=d/h*Math.tan(camera.fov*PI/360)*min(camera.aspect,1.48);
    const roomForTips=(d/h-.595-.10*(q.speed||0))*Math.tan(camera.fov*PI/360)*min(camera.aspect,1.83);
    fold=q.mount?clamp((2.33-roomForTips+.136*clamp((1.12-camera.aspect)/.59))/.904,0,1.145):clamp((1.43-room)*1.87+q.intro*.63);
    mat.makeRotationY(n.a);
    const c=cos(n.a),s=sin(n.a),e=camera.matrixWorld.elements;
    if(q.mount)mat.multiply(mountRoll.makeRotationZ(q.turn));
    mat.scale(look.set(h,h,h));
    if(q.mount){
       const offset=h*q.pivot*q.sn;
       mat.setPosition(n.x+c*offset,n.y+h*q.pivot*(1-q.cs),n.z-s*offset)
    }else mat.setPosition(n.x,n.y,n.z);
    const basis=(v,i)=>{
       const X=e[i]*c-e[i+2]*s,Y=e[i+1],Z=e[i]*s+e[i+2]*c;
       return q.mount?v.set(q.cs*X+q.sn*Y,q.cs*Y-q.sn*X,Z):v.set(X,Y,Z)
    };
    basis(camX,0);basis(camY,4);basis(fwd,8);
    plumeFx.value.set(clock,phase?1:0,max(charge,burst,molt),q.hurt*.59);
    const roomSide=wingRoom(n,q);
    tail(roomSide[2]);body();
    for(let a of [-1,1]){
       const near=roomSide[a>0?1:0];
       claws(a,false,near);claws(a,true,near);wing(a,near,roomSide[2])
    }
    head();
    if(q.mount)tack(q);
    submit(skin);submit(fire)
 }
 return {draw,muzzle}
})();
