// Resolve the world before hands, cockpit and HUD. Reuse the canvas when it
// already supplies the requested sample count. Other levels need one scene
// target, not an extra scene draw. Never accumulate a chain of history frames.
const fineEdges=(()=>{
 const gl=renderer.getContext(),native=gl.getParameter(gl.SAMPLES),output=renderer.outputColorSpace;
 const counts=fmt=>gl.getInternalformatParameter(gl.RENDERBUFFER,fmt,gl.SAMPLES);
 const rgba=counts(gl.RGBA8),depth=counts(gl.DEPTH_COMPONENT24);
 const levels=[0,...[2,4].filter(n=>native===n||rgba?.includes(n)&&depth?.includes(n))];
 const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const prev=M(),curr=M(),map=M(),eye=V(),pixel=V(),orientation=new T.Quaternion();
 const params={present:{value:null},older:{value:null},toPrev:{value:map},stepUV:{value:pixel},stable:{value:0}};
 const mat=new T.ShaderMaterial({uniforms:params,depthWrite:false,depthTest:false,
  vertexShader:`varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
   uniform sampler2D present,older;
   uniform vec3 stepUV;
   uniform mat4 toPrev;
   uniform float stable;
   varying vec2 at;
   float lum(vec3 x){return dot(x,vec3(.26,.62,.12));}
   void main(){
     // Only smooth thin isolated peaks strongly. A broad edge or a
     // uniform region should keep its contrast.
     vec2 dx=vec2(stepUV.x,0.),dy=vec2(0.,stepUV.y);
     vec3 c=texture2D(present,at).rgb;
     if(stepUV.z<.5){gl_FragColor=vec4(c,1.);return;}
     vec3 n=texture2D(present,at+dy).rgb,s=texture2D(present,at-dy).rgb;
     vec3 a=texture2D(present,at-dx).rgb,b=texture2D(present,at+dx).rgb;
     vec3 low=min(c,min(min(n,s),min(a,b))),high=max(c,max(max(n,s),max(a,b)));
     float signal=smoothstep(.046,.245,lum(high-low));
     vec3 result=c;
     if(signal>.001){
       float mid=lum(c);
       vec2 x=vec2(lum(a),lum(b))-mid,y=vec2(lum(n),lum(s))-mid;
       float peak=max(min(abs(x.x),abs(x.y))*step(0.,x.x*x.y),min(abs(y.x),abs(y.y))*step(0.,y.x*y.y));
       vec3 soft=(n+s+a+b)*.25;
       // MSAA has already resolved coverage. Preserve fine lane markings
       // and lit windows while damping isolated high-contrast subpixels.
       result=mix(c,soft,signal*(.032+.108*smoothstep(.036,.246,peak)));
       if(stable>.001){
         vec4 p=toPrev*vec4(at*2.-1.,0.,1.);
         vec2 uv=p.xy/p.w*.5+.5;
         if(p.w>0.&&min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y))>.002){
           vec3 history=texture2D(older,uv).rgb;
           vec3 err=abs(history-c);
           float match=1.-smoothstep(.127,.328,max(err.r,max(err.g,err.b)));
           vec2 motion=(uv-at)/stepUV.xy;
           float blend=.45*stable*match*signal*smoothstep(.08,.64,length(motion));
           result=mix(result,clamp(history,low,high),blend);
         }
       }
     }
     gl_FragColor=vec4(result,1.);
   }`});
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),mat);quad.frustumCulled=false;screen.add(quad);
 let write=null,read=null,has=false,active=-1,width=0,height=0;
 function buffer(w,h){
   const t=new T.WebGLRenderTarget(w,h,{depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
   renderer.initRenderTarget(t);return t
 }
 function begin(level){
   const w=canvas.width,h=canvas.height;
   if(w!==width||h!==height||active!==level){
     write?.dispose();read?.dispose();has=false;
     write=read=null;active=level;width=w;height=h;
     if(active===native){
       if(active)write=buffer(w,h)
     }else{
       // Only the colour resolve is consumed. Keep the depth attachment local.
       write=new T.WebGLRenderTarget(w,h,{samples:active,resolveDepthBuffer:false});
     }
     if(active)read=buffer(w,h);
     pixel.set(1/w,1/h,active)
   }
   // World shaders write their final colours. Keep their program cache key
   // identical to the reflection and offscreen passes. Switching output gamma
   // on a live drive would otherwise compile the whole district at once.
   if(renderer.outputColorSpace!==T.LinearSRGBColorSpace)renderer.outputColorSpace=T.LinearSRGBColorSpace;
   renderer.setRenderTarget(active===native?null:write)
 }
 function apply(){
   renderer.outputColorSpace=output;
   if(!write)return;
   if(active===native)renderer.copyFramebufferToTexture(write.texture);
   else renderer.setRenderTarget(null);
   params.present.value=write.texture;
   if(!active){params.older.value=null;renderer.render(screen,ortho);return}
   curr.copy(camera.matrixWorldInverse);curr.setPosition(0,0,0);curr.premultiply(camera.projectionMatrix);
   map.copy(curr).invert().premultiply(prev);
   // Direction-only reprojection is accurate at a fixed eye. Cut it out for
   // translation, teleports and rapid turns to avoid dragging foreground edges.
   params.stable.value=has&&abs(orientation.dot(camera.quaternion))>.996?
     clamp(1.-eye.distanceTo(camera.position)*16):0;
   params.older.value=read.texture;
   renderer.render(screen,ortho);
   if(active===native){
     const tmp=read;read=write;write=tmp
   }else{
     // Both textures are GPU-resident. Three's generic texture copy reads
     // back five UNPACK settings on every frame and can block the main
     // thread on the previous draw. Use this quad's unfiltered branch
     // to store the raw colour without a readback or a second MSAA depth
     // target. Never bind the destination itself as the history sampler.
     params.older.value=null;pixel.z=0;
     try{renderer.setRenderTarget(read);renderer.render(screen,ortho)}
     finally{pixel.z=active;renderer.setRenderTarget(null)}
   }
   prev.copy(curr);eye.copy(camera.position);orientation.copy(camera.quaternion);has=true
 }
 function warm(){
   // Both destinations are used by apply() on an MSAA surface: canvas
   // output and the linear, unfiltered copy kept as re-projection history.
   warmWorld(quad);renderer.compile(screen,ortho)
 }
 return {begin,apply,warm,levels,get active(){return active}}
})();
