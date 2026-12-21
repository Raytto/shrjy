// Single transparent pass shared by the boat's curved wake and near-water rotor wash.
// One instance only. The main frame reset drops its count to zero on exit or camera switch.
const identity=M();
let ripples=null,verts=0,coord,fadeUV;
function beginWater(){
   if(!ripples){
      const geom=new T.BufferGeometry(),idx=[];
      for(let i=0;i<96;i++){
         const j=i*4;idx.push(j,j+1,j+2,j+1,j+2,j+3)
      }
      geom.setIndex(idx);
      geom.setAttribute('position',new T.BufferAttribute(new Float32Array(96*12),3));
      geom.setAttribute('froth',new T.BufferAttribute(new Float32Array(96*12),3));
      const material=new T.ShaderMaterial({uniforms,depthWrite:false,transparent:true,side:T.DoubleSide,
        vertexShader:`
          attribute vec3 froth; varying vec3 f; varying vec2 line;
          void main(){
             f=froth;line=position.xz;
             gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
          }`,
        fragmentShader:glnoise+`
          varying vec3 f; varying vec2 line;
          uniform vec4 cycle; uniform float clock;
          void main(){
             vec2 p=line*vec2(3.23,3.84)+vec2(clock*.54,-clock*.327);
             float ripple=noise(p),fine=noise(p*2.39+clock*.317),shred=noise(p*5.49+vec2(0.,clock*.46));
             float mixN=.51*ripple+.33*fine+.16*shred;
             float u=abs(f.x+.371*(fine-.5)+.21*(ripple-.5));
             float alpha=1.-smoothstep(.34,.994,u+.417*(.53-mixN));
             float band=1.-smoothstep(.05,.663,abs(u-(.277+.176*ripple)));
             float age=1.-smoothstep(.241,1.,f.y);
             float lit=smoothstep(.336,.688,mixN+.19*band-.182*f.y);
             vec3 shade=mix(vec3(.409,.757,.867),vec3(.981,.997,1.),lit);
             shade*=mix(vec3(.359,.553,.823),vec3(1.),cycle.x);
             alpha*=f.z*age*(.192+.777*lit+.123*band);
             gl_FragColor=vec4(shade,clamp(alpha,0.,.995));
          }`
      });
      material.forceSinglePass=true;
      ripples=new Batch(geom,2,true,false,false,material);
      ripples.mesh.renderOrder=4;
      coord=ripples.g.getAttribute('position').setUsage(T.DynamicDrawUsage);
      fadeUV=ripples.g.getAttribute('froth').setUsage(T.DynamicDrawUsage)
   }
   verts=0
}
function waterPatch(x,y,z,tx,tz,t,l,X,Y,Z,TX,TZ,T,L){
   if(verts>=384||abs(Y-y)>.97)return;
   coord.setXYZ(verts,x-tx,y,z-tz);fadeUV.setXYZ(verts++,-1,t,l);
   coord.setXYZ(verts,x+tx,y,z+tz);fadeUV.setXYZ(verts++,1,t,l);
   coord.setXYZ(verts,X-TX,Y,Z-TZ);fadeUV.setXYZ(verts++,-1,T,L);
   coord.setXYZ(verts,X+TX,Y,Z+TZ);fadeUV.setXYZ(verts++,1,T,L)
}
function endWater(){
   if(verts===0)return;
   coord.needsUpdate=fadeUV.needsUpdate=true;
   ripples.g.setDrawRange(0,verts*1.5);
   if(!ripples.mesh.count)ripples.add(identity)
}
  // Match the hull sheen, prop wash and pilot's wake to the same triangles.
 function washLevel(x,z){
    if(z>=seaStart){
       if(!overWater(x,z))return -1;
       if(typeof StreamEffects!=='undefined'&&StreamEffects.seaLevel)return StreamEffects.seaLevel(x,z)
    }
    const h=currentAt(x,z).h;return h>.016?h:-1
 }
 function floatsFor(c,s,k,l,drive){
    if(l===2||k===1)return;
    const ride=s.ride,jet=k===3,base=jet?.38:.64;
    const dampers=ride?ride.wet:abs(c.y-base)<.5&&overWater(c.x,c.z);
    if(!dampers)return;
    const gap=ride?ride.agl:0,extend=clamp((.684-gap)*1.74);
    if(extend<.045)return;
    // Bright, fold-away flotation runners make a water landing legible.
    for(let side of both){
       const x=side*(jet?1.079:.938),h=-base+.154+.136*(1-extend);
       const tone=jet?orange:gold,d=.411*extend;
       local(x,h,.057,d,3.17,d,tone,5,0,HPI,0,wheel);
       local(x,h,1.584,d,.365*extend,.35,tone,5,0,0,0,hides);
       local(x,h+.095,-1.682,d,.603,d*.911,jet?gold:orange,5,0,HPI+.357,0,wheel);
       local(x,h+.169,-1.934,d*.871,.332*extend,.239,tone,5,0,.391,0,hides);
       local(x,h-.138,-.031,.32*extend,.104*extend,3.01,ink);
       local(x,h+.187,.127,.177*extend,.043*extend,2.72,frost);
       if(!l)for(let j of [-1.16,.713,1.237]){
          local(x,h,j,d*1.056,.102,d*1.056,navy,5,0,HPI,0,wheel)
       }
    }
 }
 // A low pass in the manta raises two small, widening crests on the water.
 function passSpray(c,s,boost){
    const r=s.ride;
    if(!r||!r.wet||r.agl>3.46||boost<.148)return;
    const k=clamp(1-r.agl/3.46)*clamp(boost*1.14);
    if(k<.049)return;
    const fx=sin(c.a),fz=-cos(c.a);
    beginWater();
    for(let side of both){
       let X=0,Y=0,Z=0,prev=0,pw=0;
       for(let j=0;j<=20;j++){
          const f=j*.05,w=.393+f*1.926;
          const run=f*(6.71+boost*12.34)-2.13;
          const dx=side*(1.74+f*(4.6+boost*3.14)+.104*sin(27*f+sim*5.62))+r.bank*f*f*2.78;
          const x=c.x-fx*run-fz*dx,z=c.z-fz*run+fx*dx,h=washLevel(x,z);
          const y=h+.049+k*.033*sin(3*f+sim*4.22);
          const a=h<-.34?0:clamp((1-f)*k*(.48+f*4.43));
          if(j&&a>0&&prev>0)waterPatch(X,Y,Z,-fz*pw,fx*pw,(j-1)*.05,prev,x,y,z,-fz*w,fx*w,f,a);
          if(j%2===1&&a>.036){
             const phase=sim*6.3+j*1.36;
             billboard(x,y+.109+k*(.613+.351*sin(phase)),z,.817+f*1.47,foam,.641*a,0,phase,.122,.587)
          }
          X=x;Y=y;Z=z;pw=w;prev=a
       }
    }
    endWater()
 }
 function padDust(c,s){
    const r=s.ride;if(!r||r.wet||r.agl>3.9||r.spin<.37)return;
    const energy=(1-r.agl/3.93)*r.spin*clamp(1.16-abs(c.sp)*.036);
    if(energy<.066)return;
    for(let i=0;i<14;i++){
       const a=i*2.399+sim*.83,life=(sim*(.84+.018*i)+i*.427)%1;
       const d=2.47+life*2.746,rise=life*(1-life);
       const x=c.x+cos(a)*d,z=c.z+sin(a)*d;
       const y=r.floor+.117+rise*2.59;
       if(i%2===0)billboard(x,y,z,1.2+life*.996,0xc8b699,energy*rise*.646,0,a,.124,.521);
       const w=.045+energy*.093;
       dyn.add(trs(stage,x,y-.056,z,w,.028,w*.63,a,life*6.221,i),i%3?0xc6b798:0x918a67,4)
    }
 }
