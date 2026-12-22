// Original local drinks. Four small labels share a procedural atlas.
// The moulded PET ribs, shoulder, collar, cap, can rim and tab are geometry.
const FlipArt=(()=>{
 const flavours={water:0,lime:1,cola:2,can:3},root=M(),body=M(),skin=M(),mount=M();
 function atlas(){
   const image=document.createElement('canvas');
   image.width=image.height=768;
   const g=image.getContext('2d',{alpha:false});
   const path=(color,points)=>{
     g.beginPath();for(const [x,y] of points)g.lineTo(x,y);
     g.closePath();g.fillStyle=color;g.fill()
   };
   const circle=(x,y,r,c)=>{
     g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()
   };
   const fruit=(x,y,r,c)=>{
     circle(x,y,r,'#fff6be');circle(x,y,r*.9,c);
     g.strokeStyle='#fff4b5';g.lineWidth=5;g.beginPath();
     for(let i=0;i<8;i++){g.moveTo(x,y);g.lineTo(x+r*.95*cos(.22+i*PI/4),y+r*.95*sin(.22+i*PI/4))}
     g.stroke();circle(x,y,r*.108,'#fffcec')
   };
   for(let i=0;i<4;i++){
     g.save();g.translate(i%2*384,floor(i/2)*384);
     g.beginPath();g.rect(0,0,384,384);g.clip();
     g.fillStyle=['#effaff','#0aa976','#d12535','#ff8d24'][i];g.fillRect(0,0,384,384);
     if(i===0){
       circle(268,76,37,'#ffbb31');
       path('#4fcded',[[0,132],[55,58],[103,97],[151,43],[207,116],[244,80],[322,145],[384,88],[384,212],[0,212]]);
       path('#1974ba',[[0,154],[80,99],[124,135],[215,29],[294,114],[334,84],[384,144],[384,182],[0,182]]);
       path('#effaff',[[167,88],[215,29],[254,73],[225,62],[219,83],[204,63]]);
       path('#025690',[[0,165],[95,189],[252,132],[384,157],[384,384],[0,384]]);
     }else if(i===1){
       path('#036849',[[0,204],[384,37],[384,277],[0,359]]);
       fruit(268,64,105,'#9dc818');fruit(58,375,95,'#bade35');
       for(let j=0;j<14;j++)circle(22+(j*71%336),13+(j*137%358),j%3*4+3,'#c8f9b9');
     }else if(i===2){
       path('#ffdc8e',[[0,99],[122,125],[246,44],[384,32],[384,60],[252,81],[118,140],[0,109]]);
       path('#8d1735',[[0,358],[132,308],[294,331],[384,288],[384,384],[0,384]]);
       path('#fff0ca',[[0,341],[109,297],[235,302],[314,294],[384,250],[384,285],[301,317],[108,308],[0,353]]);
     }else{
       path('#e85222',[[0,149],[131,173],[323,78],[384,88],[384,344],[212,296],[0,366]]);
       fruit(111,45,98,'#ffb62a');fruit(284,352,114,'#ff9b07');
       path('#007f64',[[220,276],[209,238],[239,240],[268,272]]);
     }
     g.save();g.translate(192,i===3?199:212);
     if(i===1||i===2)g.rotate(-.16);
     g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff5d9';
     g.font='1000 107px "Microsoft Yahei UI",sans-serif';
     g.lineWidth=12;g.lineJoin='round';g.strokeStyle=['#02416a','#005141','#aa1823','#be3815'][i];
     const title=['雪岭','青柠','蓉乐','橙浪'][i];g.strokeText(title,0,0);g.fillText(title,0,0);
     g.font='900 23px "Arial Black",sans-serif';
     g.fillText(['SNOWPEAK','LIME FIZZ','COLA','ORANGE'][i],0,77);g.restore();
     g.fillStyle=i===1?'#e4f75c':'#fff1df';
     for(const y of [3,371])g.fillRect(0,y,384,10);
     g.restore()
   }
   const tex=new T.CanvasTexture(image);tex.colorSpace=T.NoColorSpace;return tex
 }
 function loft(can){
   const profile=FlipPhysics.profile(can);
   const verts=[],coords=[],n=20;
   function point(i,j){
     const [y,r]=profile[j],a=TAU*(i/n-.25);
     verts.push(r*sin(a),y,r*cos(a));coords.push(2*i/n,y)
   }
   for(let i=0;i<n;i++){
     for(let j=1;j<profile.length;j++){
       point(i,j-1);point(i+1,j-1);point(i+1,j);
       point(i,j-1);point(i+1,j);point(i,j)
     }
     if(i>0&&i<n-1){
       point(0,0);point(i+1,0);point(i,0);
       const k=profile.length-1;point(0,k);point(i,k);point(i+1,k)
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(verts),3));
   g.setAttribute('uv',new T.BufferAttribute(new Float32Array(coords),2));
   g.computeVertexNormals();return g
 }
 const shader=new T.ShaderMaterial({transparent:true,depthWrite:true,
   uniforms:{labels:{value:atlas()},sun:uniforms.sun,eye:uniforms.eye,cycle:uniforms.cycle,clock:uniforms.clock},
   vertexShader:`
    attribute vec4 detail;
    varying vec3 obj,n,wp;
    varying float rise;
    varying vec2 st;
    varying vec4 vars;
    void main(){
      st=uv;vars=detail;obj=position;
      vec3 local=position;
      // Wide sports-drink neck, with the same wider cap in the hull.
      if(detail.x>.5&&detail.x<1.5)local.xz*=1.+.32558*smoothstep(.805,.884,local.y);
      // While taking a sip the red or blue cap is off. Narrow the collar.
      if(detail.z<0.&&detail.x<2.5&&local.y>.92){
        local.xz*=.87;local.y=.92+(local.y-.92)*.68;
      }
      vec4 p=instanceMatrix*vec4(local,1.);
      wp=p.xyz;
      // World up relative to the bottle axis, in radii. No subtraction
      // between two large world positions at the far edges of Chengdu.
      rise=(mat3(instanceMatrix)*local).y/length(instanceMatrix[0].xyz);
      n=normalize(transpose(inverse(mat3(instanceMatrix)))*normal);
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
   fragmentShader:`
    varying vec3 obj,n,wp;
    varying float rise;
    varying vec2 st;
    varying vec4 vars;
    uniform float clock;
    uniform sampler2D labels;
    uniform vec4 cycle;
    uniform vec3 eye,sun;
    float stripe(float x,float width){return 1.-smoothstep(0.,width,abs(x));}
    void main(){
      float id=floor(vars.x+.5),f=vars.y,h=st.y;
      vec3 N=normalize(n),v=normalize(eye-wp);
      float front=max(0.,dot(v,N)),shine=pow(1.-front,3.);
      bool can=id>2.5,opened=vars.z<0.;
      float top=can?.891:.665;
      float bottom=can?.094:(id<.5?.456:id<1.5?.414:.367);
      vec2 uv=vec2(fract(st.x),clamp((h-bottom)/(top-bottom),.008,.992));
      vec2 tile=vec2(mod(id,2.),1.-floor(id*.5));
      vec3 label=texture2D(labels,(tile+uv)*.5).rgb;
      float shade=.64+.27*front+.14*max(0.,dot(sun,N));
      float opacity=1.;
      vec3 c;
      if(h>bottom&&h<top){
        c=label;
      }else if(can){
        c=mix(vec3(.36,.43,.48),vec3(.936,.97,.99),.34+.51*N.y+.12*N.x);
        if(h>.976&&h<.979){
          float pull=stripe(length((obj.xz-vec2(0.,.083))*vec2(1.45,.81))-.285,.093);
          c=mix(c,vec3(.19,.23,.28),pull);
          if(length(obj.xz+vec2(0.,.46))<.211)c=f<.99||opened?vec3(.038):vec3(.62,.66,.7);
        }
      }else if(opened&&h>.92){
        c=mix(vec3(.57,.729,.79),vec3(.951,.993,1.),.5+.5*sin(h*210.));
        if(h>.996)c=length(obj.xz)<.294?vec3(.059,.128,.154):vec3(.945,.989,1.);
      }else if(h>.92){
        c=(id<.5?vec3(.016,.284,.524):id<1.5?vec3(.96,.892,.1):vec3(.919,.106,.134));
        if(h<.98)c*=.906+.088*sin(st.x*119.38);
        if(h>.998&&length(obj.xz)<.274)c*=1.24;
      }else{
        vec3 shell=id>.5&&id<1.5?vec3(.269,.809,.39):vec3(.667,.889,.963);
        vec3 liquid=id<.5?vec3(.102,.619,.91):id<1.5?vec3(.38,.786,.133):vec3(.314,.072,.038);
        float slosh=abs(vars.w)>1.?0.:vars.w*obj.x+.006*sin(clock*4.+obj.z*4.);
        // Axial flow in the shoulder during a flip. Drinking moves the
        // fluid to the neck before the visible level falls by a quarter.
        float u=opened?clamp(-vars.z,0.,1.):.32*vars.z;
        float hi=opened?.939:.838;
        float a=h-(.048+.791*f*(1.-u))+slosh;
        float b=max(hi-.791*f*u-h-slosh,h-hi);
        float d=vars.w>1.?(rise-(vars.w-3.))*.25:vars.w< -2.5?(.918-.791*f-h):(u>.008?min(a,b):a);
        float wet=f>.001?(1.-smoothstep(-.009,.009,d)):0.;
        float line=f>.001?stripe(d,.018):0.;
        c=mix(shell,liquid,wet)+vec3(.27,.35,.36)*line;
        opacity=mix(.46,.89,wet)+shine*.75+line*.46;
        if(h<.05||h>.882){c=mix(c,shell,.58);opacity=.94;}
      }
      vec3 ref=reflect(-v,N);
      float glint=pow(max(0.,dot(ref,sun)),24.);
      float edge=pow(max(0.,1.-abs(ref.x+.65)*2.3),5.);
      c=c*shade+vec3(.924,.962,1.)*(.26*glint+.29*shine+.159*edge);
      c*=vec3(1.,.998,.981)-cycle.z*vec3(.49,.43,.31);
      gl_FragColor=vec4(c,min(1.,opacity+.27*edge));
    }`
 });
 const bottleMesh=new Batch(loft(false),64,true,true,true,shader);
 const canMesh=new Batch(loft(true),64,true,true,true,shader);
 function drink(kind,quarters,x,y,z,rot,roll=0,spread=0,tilt=0,pitch=0,still=false){
   const {r,h,can}=FlipPhysics.types[kind];
   const m=trs(body,x,y,z,r,h,r,rot,pitch,-roll);
   // Keep the existing per-instance layout. Normal slosh is in [-.24,.24].
   if(still)tilt=!can&&abs(cos(roll))<.001?3+FlipPhysics.sideLevel(kind,quarters):cos(roll)<-.999?-3:-2;
   (can?canMesh:bottleMesh).add(m,0xffffff,flavours[kind],quarters/4,still?0:spread,tilt)
 }
 function footprint(x,y,z,rot,kind,roll=0){
   if(contact.count>=contact.instanceMatrix.count)return;
   const {h,r}=FlipPhysics.types[kind],span=r*3.54;
   contact.setMatrixAt(contact.count++,trs(mount,x,y+.005,z,span+h*abs(sin(roll)),span,1,rot,-HPI));
   contact.instanceMatrix.needsUpdate=true
 }
 function hand(s,pose,lean=0){
   const {lane:q,style}=s;
   const {x,y,z,a,pitch}=pose;
   const skinTone=style.skin,dark=BModel.tone(skinTone,.85),cuff=style.coat;
   const A=trs(root,q.x,q.base,q.z,1,1,1,q.rot);
   const grip=trs(mount,x,y,z*q.hand,1,1,1,0,pitch*q.hand,-a);
   const delta=FlipPhysics.types[s.kind].r-.064;
   const wrist=V(-.103-delta,.094,.024*q.hand).applyMatrix4(grip);
   // Keep the forearm behind the wrist in the throwing plane, instead
   // of letting the cuff pass in front of the bottle in the oblique view.
   const elbow=V(wrist.x-.29,max(.08,wrist.y-.31),wrist.z+.116*q.hand);
   // Fold the upper arm back below the frame. Anchoring it to the
   // camera itself stretched the sleeve every time the view moved back.
   const ang=q.rot-q.view.rot,sp=sin(ang),cp=cos(ang);
   const shoulder=V(elbow.x-sp*.94-cp*.09*q.hand,.12,elbow.z+cp*.94-sp*.09*q.hand);
   People.art.put(People.art.segment(A,shoulder,elbow,.25))(0,-125,0,147,262,152,cuff,2);
   // Every finger and the cuff follow the same wrist frame until release.
   const arm=People.art.segment(A,elbow,wrist,.25);
   const sleeve=People.art.put(arm);
   sleeve(0,-88,0,136,193,143,cuff,2);
   sleeve(0,-179,0,139,25,143,BModel.tone(cuff,.66),1);
   sleeve(0,-160,0,140,7,145,style.trim,1);
   sleeve(0,-218,0,96,71,99,skinTone,2);
   const palm=People.art.put(skin.multiplyMatrices(A,grip)),d=delta*1000;
   palm(-82-d,104,0,71,113,105,dark,2,.18);
   for(let i=0;i<4;i++){
     const h=140-i*24,lo=i===3?12:0;
     palm(-46-d-10*lean,h,-54-d,83-lo,24,31,skinTone,2,.074+lean*.33);
     palm(10-lo-35*lean,h+lean*17,-56-d,49,23,29,dark,2,.036,.023,-.48+lean*.53)
   }
   palm(-54-d,112,55+d,86,38,40,skinTone,2,.42+lean*.37);
   palm(-16-31*lean,135+lean*16,65+d,44,35,33,skinTone,2,.58+lean*.38);
   palm(-8-31*lean,141+lean*16,81+d,19,17,3,BModel.tone(skinTone,1.24),2,.58+lean*.38)
 }
 function tin(b,surface){
   const h=b.flat?.044:.225,r=b.flat?.081:.064;
   const angle=b.flat?0:b.angle,co=cos(b.yaw),si=sin(b.yaw);
   const half=.5*h*sin(angle),lift=.5*h*abs(cos(angle))+r*abs(sin(angle));
   const y=max(b.y,surface+lift);
   const m=trs(body,b.x-half*co,y-.5*h*cos(angle),b.z+half*si,r,h,r,b.yaw,0,-angle);
   m.multiply(mount.makeRotationY(b.spin));
   canMesh.add(m,0xffffff,flavours.can,b.fill/4,0,0)
 }
 return {drink,footprint,hand,tin}
})();
