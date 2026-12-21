// The portrait and editor paint the same parts as personMesh. No assets
// or account traffic during a fitting. Keep a synchronous fallback for
// full-size stills and drivers without asynchronous pixel readback.
const CharacterView=(()=>{
 const {frame,origin}=BModel;
 const cache=new Map();
 let studio;
 function mannequin(art,s,angle,time,action='idle',offset=0,scale=1){
   const walk=action==='walk',wave=action==='wave',phase=time*6.35;
   const step=walk?Math.sin(phase):0;
   const h=840+(walk?Math.abs(step)*39:0);
   const pelvis=origin(offset,h*scale,0,angle,walk?.075:0,scale);
   const upper=frame(pelvis,0,5*Math.sin(time*2.67),0,.012*Math.cos(time*2),0,step*.076);
   const skull=frame(upper,0,695,0,walk?-.065:0,wave?.056:0,wave?.13*Math.sin(time*3):0);
   art.torso(s,upper,pelvis,0,false,time);
   if(s.bag)art.backpack(s,upper);
   art.head(s,skull,time,{expression:wave?'wave':'',offset:.43,helmet:!!s.helmet});
   if(s.band&&!s.helmet)art.put(skull)(0,159,6,497,73,499,s.coat);
   if(s.helmet)art.put(skull)(0,207,269,526,52,32,s.helmet);
   if(s.vest){
     const b=art.put(upper);
     b(0,180,186,514,434,104,0x203447);
     b(0,267,246,344,48,31,s.vest);
     for(const j of [-1,0,1])b(149*j,94,241,124,148,56,0x3e5061)
   }
   for(const q of [-1,1]){
     const waving=wave&&q===1;
     const shoulder=frame(upper,q*351,358,0,waving?-.35:-step*q*.54+.102,waving?2.38+.2*Math.sin(time*7):q*.084);
     const fore=frame(shoulder,0,-263,0,waving?-.38:walk?-.48:-.13);
     if(s.weapon&&q===1){
       const point=(x,y,z)=>new T.Vector3(x,y,z);
       art.arm(s,upper,q,point(.351,.358,0),point(.444,.086,.051),point(.501,.092,.305))
     }else{
       art.upper(s,shoulder);art.lower(s,fore);
       art.palm(s,frame(fore,0,-250,0),q)
     }
     const hip=frame(pelvis,q*134,-116,0,walk?step*q*.43-.21:-.11);
     const knee=frame(hip,0,-306,0,walk?.21+.57*Math.max(0,q*Math.cos(phase)):.048);
     art.thigh(s,hip,q);art.shin(s,knee,q);art.shoe(s,frame(knee,0,-275,0),q)
   }
 }
 function make(shared){
   const renderer=shared||new T.WebGLRenderer({alpha:true,antialias:true});
   const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.06,40),rgb=new T.Color();
   const material=new T.ShaderMaterial({
     vertexShader:'varying vec3 col;varying vec3 n;void main(){mat3 m=mat3(instanceMatrix);vec3 k=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));n=normalize(m*(normal/max(k,vec3(.0000001))));col=instanceColor;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
     fragmentShader:'varying vec3 col;varying vec3 n;void main(){float lit=max(0.,dot(n,normalize(vec3(-.54,.82,.81))));vec3 light=vec3(.65,.69,.75)+vec3(.49,.43,.35)*lit+.085*n.y;gl_FragColor=vec4(col*light+vec3(.017,.026,.038)*max(n.x,0.),1.);}'
   });
   // Even a zero-count mesh can trigger a shader link. A bare head
   // may omit an entire shape, but every link requires instanceColor.
   const meshes=BModel.geometry().map(g=>{
      const m=new T.InstancedMesh(g,material,620);m.frustumCulled=false;m.count=0;m.setColorAt(0,rgb);scene.add(m);return m
   });
   const art=BModel.render((i,m,c)=>{
     const batch=meshes[i],j=batch.count++;batch.setMatrixAt(j,m);batch.setColorAt(j,rgb.setHex(c,T.LinearSRGBColorSpace))
   });
   function draw(width,height,s,turn,zoom,t,action){
     const canvas=renderer.domElement;
     if(!shared&&(canvas.width!==width||canvas.height!==height))renderer.setSize(width,height,false);
     for(const m of meshes)m.count=0;
     mannequin(art,s,turn,t,action);
     for(const m of meshes)if(m.count){
       m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true
     }
     const ratio=width/height;
     // Include the animated ears and tail without shrinking human portraits.
     // A narrow fitting canvas can be limited by the spread of a waving arm.
     const mask=s.hat>=4&&s.hat<=6&&!s.helmet&&!s.band;
     let aim=zoom?1.445:1,distance=Math.max(zoom?1.93:4.1,(zoom?1.66:action==='wave'?3.16:2.4)/ratio);
     if(mask){
       const ears=s.hat===5?.18:s.hat===4?.1:0;
       aim=(zoom?1.49:.975)+ears*.5;
       distance=Math.max((zoom?1.98:4.35)+ears*2,(zoom?1.72:action==='wave'?3.64:2.55)/ratio)
     }
     cam.aspect=ratio;cam.position.set(0,aim+(zoom?.185:.36),distance);
     cam.lookAt(0,aim,0);cam.updateProjectionMatrix();
     renderer.render(scene,cam);
     return canvas
   }
   function prepare(){
     if(!renderer.extensions.has('KHR_parallel_shader_compile'))return;
     renderer.compile(scene,cam);renderer.getContext().flush()
   }
   function dispose(){for(const m of meshes){m.dispose();m.geometry.dispose()}material.dispose()}
   return {draw,renderer,prepare,dispose}
 }
 function draw(...args){studio||=make();return studio.draw(...args)}
 let preview=null,readFailed=false;
 // Match the live editor and thumbnails to the main GL context, with an
 // independent camera and a single outstanding read per render target.
 function prepare(gl){
   if(preview||readFailed||!gl.readRenderTargetPixelsAsync)return;
   const target=new T.WebGLRenderTarget(116,116,{samples:min(4,gl.capabilities.maxSamples)});
   const model=make(gl),saved=gl.getRenderTarget();
   try{gl.setRenderTarget(target);model.prepare()}
   finally{gl.setRenderTarget(saved)}
   preview={model,target,gl,queue:new Map(),last:Promise.resolve()}
 }
 // Keep one small shared render target and shader for the HUD. A new
 // player can open the fitting room while city shaders are linking.
 function boot(s,owner){
   prepare(renderer);
   const warm=preview;if(!warm)return;
   warm.attached=true;
   owner.addEventListener('pagehide',()=>{
     warm.attached=false;release(warm)
   },{once:true});
   prefetch(s)
 }
 function release(slot){
   if((slot.attached&&!readFailed)||slot.queue.size||preview!==slot)return;
   slot.model.dispose();slot.target.dispose();preview=null
 }
 const signature=(s,small,angle)=>JSON.stringify(s)+small+'/'+angle;
 function remember(key,img){
   if(cache.size>=42)cache.delete(cache.keys().next().value);
   cache.set(key,img);return img
 }
 async function read(slot,w,h,...args){
   const {model,target,gl}=slot;
   const saved=gl.getRenderTarget(),colour=gl.getClearColor(new T.Color()),alpha=gl.getClearAlpha();
   try{
     target.setSize(w,h);
     gl.setRenderTarget(target);gl.setClearColor(0,0);gl.clear();
     model.draw(w,h,...args);
     if(slot.bytes?.length!==w*h*4)slot.bytes=new Uint8Array(w*h*4);
     return gl.readRenderTargetPixelsAsync(target,0,0,w,h,slot.bytes)
   }finally{
     // Three keeps the pack buffer bound while its fence is pending.
     // Other passes (including synchronous workshop view reads) share GL.
     const context=gl.getContext();
     context.bindBuffer(context.PIXEL_PACK_BUFFER,null);
     gl.setRenderTarget(saved);gl.setClearColor(colour,alpha)
   }
 }
 function blit(g,bytes,w,h,slot){
   if(slot.image?.width!==w||slot.image.height!==h)slot.image=g.createImageData(w,h);
   const pixels=slot.image,data=pixels.data;
   for(let y=0;y<h;y++){
     const row=w*4,offset=(h-1-y)*row,to=y*row;
     data.set(bytes.subarray(offset,offset+row),to);
     for(let k=to;k<to+row;k+=4){
       const a=data[k+3];if(a&&a!==255){data[k]*=255/a;data[k+1]*=255/a;data[k+2]*=255/a}
     }
   }
   g.putImageData(pixels,0,0)
 }
 function fitting(g){
   let active=true,busy=false,job;
   function dispose(){if(job){job.target.dispose();job.model.dispose();job=null}}
   function drawLive(w,h,...args){
     if(!active||busy)return false;
     function fallback(){
       const image=draw(w,h,...args);g.clearRect(0,0,w,h);g.drawImage(image,0,0,w,h)
     }
     if(!renderer.readRenderTargetPixelsAsync||readFailed){fallback();return true}
     if(!job){
       const target=new T.WebGLRenderTarget(w,h,{samples:min(4,renderer.capabilities.maxSamples)});
       job={target,gl:renderer,model:make(renderer)}
     }
     busy=true;
     read(job,w,h,...args).then(bytes=>{
       if(active&&g.canvas.width===w&&g.canvas.height===h)blit(g,bytes,w,h,job)
     }).catch(()=>{
       readFailed=true;
       if(active&&g.canvas.width===w&&g.canvas.height===h)fallback()
     }).finally(()=>{busy=false;if(!active)dispose()});
     return true
   }
   return {draw:drawLive,stop(){active=false;if(!busy)dispose()}}
 }
 async function capture(current,s,angle,key){
   if(readFailed||cache.has(key))return cache.get(key);
   const size=116,bytes=await read(current,size,size,s,angle,true,.2,'idle');
   if(cache.has(key))return cache.get(key);
   const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
   blit(canvas.getContext('2d',{willReadFrequently:true}),bytes,size,size,current);
   return remember(key,canvas.toDataURL('image/png'))
 }
 function prefetch(s,angle=-.23){
   const key=signature(s,true,angle);
   if(cache.has(key))return Promise.resolve(cache.get(key));
   if(!preview)prepare(renderer);
   if(!preview)return Promise.resolve();
   const current=preview,{queue}=current;
   if(queue.has(key))return queue.get(key);
   // One pixel-pack buffer at a time. Requests for the same appearance
   // share the image, including editor icons and the pending welcome.
   const request=current.last.then(()=>capture(current,s,angle,key)).catch(()=>{
     readFailed=true
   }).finally(()=>{
     queue.delete(key);
     release(current)
   });
   queue.set(key,request);current.last=request;return request
 }
 // A reward, a seat or a costume can change the HUD while driving.
 // Do not create a second WebGL context because a small image was evicted.
 const badges=new WeakMap();
 function badge(node,s){
   const key=signature(s,true,-.23),prior=badges.get(node);
   if(prior?.key===key&&(prior.pending||node.firstChild))return;
   const request={key,pending:true};badges.set(node,request);
   const paint=src=>{
     if(badges.get(node)!==request)return;
     request.pending=false;
     const photo=src||portrait(s,true);
     node.innerHTML='<svg viewBox="0 0 116 116" aria-hidden="true"><image width="116" height="116" href="'+photo+'"/></svg>'
   };
   if(cache.has(key))paint(cache.get(key));
   else{
     node.replaceChildren();
     prefetch(s).then(paint)
   }
 }
 function portrait(s,small,angle=-.23){
   const key=signature(s,small,angle);
   if(cache.has(key))return cache.get(key);
   const img=draw(small?116:260,small?116:444,s,angle,small,.2,'idle').toDataURL('image/png');
   return remember(key,img)
 }
 return {draw,portrait,mannequin,prepare,boot,prefetch,badge,fitting,get full(){return preview?.queue.size>=8}}
})();
