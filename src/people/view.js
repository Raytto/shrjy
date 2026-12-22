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
 function frameCamera(cam,width,height,s,zoom,action){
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
   cam.lookAt(0,aim,0);cam.updateProjectionMatrix()
 }
 // If both portrait render paths are unavailable, project the same
 // wardrobe, pose and camera as opaque boxes. Only the visible faces
 // are painted, far to near. No canvas readback or new GL context.
 const sides=[[0,4,6,2],[1,3,7,5],[0,1,5,4],[2,6,7,3],[0,2,3,1],[4,5,7,6]],shade=[.86,.74,.67,1,.88,1];
 function sketch(width,height,s,turn,zoom,t,action){
   const cam=new T.PerspectiveCamera(30,1,.06,40);
   frameCamera(cam,width,height,s,zoom,action);cam.updateMatrixWorld();
   const clip=cam.projectionMatrix.clone().multiply(cam.matrixWorldInverse),part=new T.Matrix4();
   const points=Array.from({length:8},()=>new T.Vector3()),faces=[];
   const art=BModel.render((_,m,color)=>{
     part.multiplyMatrices(clip,m);
     for(let i=0;i<8;i++){
       const v=points[i].set((i&1)-.5,((i>>1)&1)-.5,((i>>2)&1)-.5).applyMatrix4(part);
       v.x=(1+v.x)*width*.5;v.y=(1-v.y)*height*.5
     }
     for(let i=0;i<6;i++){
       const face=sides[i],a=points[face[0]],b=points[face[1]],c=points[face[2]],d=points[face[3]];
       if((b.x-a.x)*(c.y-a.y)>=(c.x-a.x)*(b.y-a.y))continue;
       const k=shade[i];
       const rgb=((color>>16&255)*k<<16)|((color>>8&255)*k<<8)|((color&255)*k|0);
       // An oblique cheek extends behind the far eye. Start from its
       // far edge so small features on that surface stay visible.
       faces.push({z:Math.max(a.z,b.z,c.z,d.z),fill:'#'+rgb.toString(16).padStart(6,'0'),
         coords:[a.x,a.y,b.x,b.y,c.x,c.y,d.x,d.y]})
     }
   });
   mannequin(art,s,turn,t,action);
   return faces.sort((a,b)=>b.z-a.z)
 }
 function vectorImage(w,h,faces){
   const paths=faces.map(f=>'<path fill="'+f.fill+'" d="M'+f.coords.map(x=>Math.round(x*10)/10).join(' ')+'Z"/>');
   return 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'">'+paths.join('')+'</svg>')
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
     frameCamera(cam,width,height,s,zoom,action);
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
 // A failed thumbnail must not interrupt the main renderer or block
 // character selection. Retry the shared path first; a rejected extra
 // context must not be requested on every frame and every swatch.
 let preview=null,readRetry=0,studioRetry=0;
 const readBlocked=()=>Date.now()<readRetry;
 function readFailed(){readRetry=Date.now()+8000}
 function draw(...args){
   if(Date.now()<studioRetry)return null;
   try{
     studio||=make();
     if(!studio.renderer.getContext?.()?.isContextLost?.())return studio.draw(...args)
   }catch{/* The editor can still render the same parts locally. */}
   studioRetry=Date.now()+30000;
   return null
 }
 // Match the live editor and thumbnails to the main GL context, with an
 // independent camera and a single outstanding read per render target.
 function prepare(gl){
   if(preview||readBlocked()||!gl.readRenderTargetPixelsAsync)return;
   let target,model;
   try{
     target=new T.WebGLRenderTarget(116,116,{samples:min(4,gl.capabilities.maxSamples)});
     model=make(gl);
     const saved=gl.getRenderTarget();
     try{gl.setRenderTarget(target);model.prepare()}
     finally{gl.setRenderTarget(saved)}
     preview={model,target,gl,queue:new Map(),last:Promise.resolve()}
   }catch{readFailed();model?.dispose();target?.dispose()}
 }
 // Keep one small shared render target and shader for the HUD. A new
 // player can open the fitting room while city shaders are linking.
 function boot(s,owner){
   renderer.domElement?.addEventListener?.('webglcontextrestored',()=>{readRetry=0});
   prepare(renderer);
   const warm=preview;if(!warm)return;
   warm.attached=true;
   owner.addEventListener('pagehide',()=>{
     warm.attached=false;release(warm)
   },{once:true});
   prefetch(s)
 }
 function release(slot){
   if((slot.attached&&!readBlocked())||slot.queue.size||preview!==slot)return;
   slot.model.dispose();slot.target.dispose();preview=null
 }
 const signature=(s,small,angle)=>JSON.stringify(s)+small+'/'+angle;
 function remember(key,img,store=cache){
   if(store.size>=42)store.delete(store.keys().next().value);
   store.set(key,img);return img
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
 function fitting(g,canvas=g?.canvas){
   let active=true,busy=false,job;
   function dispose(){if(job){job.target.dispose();job.model.dispose();job=null}}
   function mode(name){
     if(!canvas?.dataset||canvas.dataset.preview===name)return;
     canvas.dataset.preview=name;
     if(canvas.style)canvas.style.backgroundImage=''
   }
   function drawLive(w,h,...args){
     if(!active||busy)return false;
     function fallback(){
       const image=g&&draw(w,h,...args);
       if(image){
         try{g.clearRect(0,0,w,h);g.drawImage(image,0,0,w,h);mode('studio');return}
         catch{/* The 2D destination can reject a lost GL source. */}
       }
       const faces=sketch(w,h,...args);
       if(g&&!g.isContextLost?.()){
         try{
           mode('canvas');g.clearRect(0,0,w,h);
           for(const {fill,coords:p} of faces){
             g.fillStyle=fill;g.beginPath();g.moveTo(p[0],p[1]);
             g.lineTo(p[2],p[3]);g.lineTo(p[4],p[5]);g.lineTo(p[6],p[7]);g.fill()
           }
           return
         }catch{/* A disabled 2D drawing surface can still show a background. */}
       }
       if(canvas?.style){
         mode('vector');canvas.style.backgroundImage='url("'+vectorImage(w,h,faces)+'")'
       }
     }
     if(!g||!renderer.readRenderTargetPixelsAsync||readBlocked()){fallback();return true}
     if(!job){
       try{
         const target=new T.WebGLRenderTarget(w,h,{samples:min(4,renderer.capabilities.maxSamples)});
         job={target,gl:renderer,model:make(renderer)}
       }catch{readFailed();fallback();return true}
     }
     busy=true;
     read(job,w,h,...args).then(bytes=>{
       if(active&&canvas.width===w&&canvas.height===h){blit(g,bytes,w,h,job);mode('shared')}
     }).catch(()=>{
       readFailed();
       if(active&&canvas.width===w&&canvas.height===h)fallback()
     }).finally(()=>{busy=false;if(!active||readBlocked())dispose()});
     return true
   }
   return {draw:drawLive,stop(){active=false;if(!busy)dispose()}}
 }
 async function capture(current,s,angle,key){
   if(readBlocked()||cache.has(key))return cache.get(key);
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
   const request=current.last.then(()=>capture(current,s,angle,key)).catch(readFailed).finally(()=>{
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
 const sketches=new Map();
 function portrait(s,small,angle=-.23){
   const key=signature(s,small,angle);
   if(cache.has(key))return cache.get(key);
   const w=small?116:260,h=small?116:444,args=[w,h,s,angle,small,.2,'idle'];
   const canvas=draw(...args);
   if(canvas){
     try{
       const img=canvas.toDataURL('image/png');
       if(img&&img!=='data:,')return remember(key,img)
     }catch{/* A blocked canvas export still permits a vector portrait. */}
   }
   if(!sketches.has(key))remember(key,vectorImage(w,h,sketch(...args)),sketches);
   return sketches.get(key)
 }
 return {draw,portrait,mannequin,prepare,boot,prefetch,badge,fitting,get full(){return preview?.queue.size>=8}}
})();
