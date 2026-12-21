function boundary(next){
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{time:{value:0},radius:{value:0},preview:{value:next?1:0}},
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
    varying vec2 st;
    uniform float time,radius,preview;
    void main(){
      float x=st.x*floor(max(12.,radius*.92));
      float h=st.y*384.-16.;
      float stripe=1.-smoothstep(.05,.10,abs(fract(x)-.5));
      float rim=1.-smoothstep(.12,1.45,abs(h-.27));
      if(preview>.5){
        if(h>8.5||h<-.6)discard;
        float a=step(.41,fract(x))*(.92*rim+.14*(1.-smoothstep(0.,8.5,h)));
        gl_FragColor=vec4(.55,1.,.83,a);
      }else{
        float edge=1.-smoothstep(.008,.018,abs(fract((h+time*3.)*.11)-.5));
        float p=pow(abs(sin(x*.43+h*.03+time)),8.);
        float fade=1.-smoothstep(47.,305.,h);
        float a=(.105+.094*stripe+.14*edge+.107*p+.57*rim)*fade;
        vec3 poison=mix(vec3(.22,.59,.98),vec3(.69,.45,1.),p);
        gl_FragColor=vec4(poison,a);
      }
    }`
 });
 const mesh=visual(new T.CylinderGeometry(1,1,384,192,1,true),material);
 mesh.renderOrder=next?4:3;mesh.frustumCulled=false;
 return mesh
}
function updateRing(mesh,c,t){
 mesh.visible=c.r>.04;
 if(!mesh.visible)return;
 mesh.position.set(c.x,176,c.z);mesh.scale.set(c.r,1,c.r);
 mesh.material.uniforms.time.value=(t-route.start)*.001;
 mesh.material.uniforms.radius.value=c.r
}
function draw(){
 if(!route||!zone||!Online.me)return;
 camera.layers.enable(7);
 const t=at(),c=circle(t);
 if(!wall){wall=boundary(false);outline=boundary(true)}
 updateRing(wall,c,t);updateRing(outline,zone.to,t);
 if(c.r-zone.to.r<1)outline.visible=false;
 const jumper=local();
 // Keep the transport clear until both the camera and the jumper have dropped away.
 if(t<=route.until+4500&&!(jumper&&jumper.jump!==null&&point(t).y-player.y<32)){
   if(!shade)shade=airMaterial();
   if(!jet)jet=visual(airliner(),shade);
   const o=point(t),tail=max(0,t-route.until)*.04;
   jet.position.set(o.x+sin(route.heading)*tail,o.y+.21*sin(t*.00131),o.z-cos(route.heading)*tail);
   jet.rotation.set(.023,-route.heading,.017*sin(t*.00039),'YXZ');jet.visible=true;
   const b=trs(M(),jet.position.x,jet.position.y,jet.position.z,1,1,1,-route.heading,.023,jet.rotation.z);
   for(const s of [-1,1])model(b,s*18.32,3.28,7.23,.19,.13,.18,s===1?0x38ff9f:0xff4242,7);
   if(t%1460<115)model(b,0,2.21,.6,.24,.19,.28,0xff7850,7)
 }else if(jet)jet.visible=false;
 let n=0;
 for(const [slot,row] of crew){
   if(row.jump===null)continue;
   const isMe=slot===Online.me.slot,p=isMe?player:Online.bySlot.get(slot);
   if(!p||!isMe&&hypot(p.x-camera.position.x,p.z-camera.position.z)>468)continue;
   if(isMe&&camera.position.distanceToSquared(V(p.x,p.y+1.45,p.z))<.87)continue;
   const k=clamp((t-row.open)/560);
   suit(p,slot,k>.12);
   if(k<=0)continue;
   if(!shade)shade=airMaterial();
   if(!cloth)cloth=glider();
   if(!gliders[n])gliders[n]=visual(cloth,shade);
   const mesh=gliders[n++];
   mesh.visible=true;mesh.position.set(p.x,p.y+(1-k)*1.2,p.z);
   mesh.scale.set(.11+.89*k,.3+.7*k,.23+.77*k);
   mesh.rotation.set(0,-p.a,(isMe?tilt*.62:0)+.026*sin(sim*1.68+slot),'YXZ')
 }
 while(n<gliders.length)gliders[n++].visible=false
}
