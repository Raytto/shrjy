// Injected in the QA host only, after every timed run. Compare samples
// of a static street in each AA mode against the prior target-specific
// colour-space setting. Identical camera history for both draws.
export function edgePixels(){
 const gl=renderer.getContext(),old=renderer.getRenderTarget(),output=renderer.outputColorSpace;
 const active=fineEdges.active,w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
 const results=[];
 const samples=[];
 function draw(level,before,pixels){
   gl.finish();
   fineEdges.begin(level);
   fineEdges.resetQaHistory();
   if(before)renderer.outputColorSpace=renderer.getRenderTarget()?output:T.LinearSRGBColorSpace;
   if(pixels)samples.push([level,gl.getParameter(gl.SAMPLES),renderer.outputColorSpace,!!renderer.getRenderTarget()]);
   renderer.clear();renderer.render(scene,camera);gl.finish();fineEdges.apply();gl.finish();
   if(renderer.outputColorSpace!==output)throw Error('AA did not restore canvas colour space');
   if(pixels)gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
 }
 try{
   const reference=new Uint8Array(w*h*4),repeat=new Uint8Array(reference.length),live=new Uint8Array(reference.length);
   for(const level of fineEdges.levels){
     // The native path alternates between two framebuffer copies.
     // Capture at matching parity in both controls and the changed draw.
     draw(level,true);draw(level,true,reference);
     draw(level,true);draw(level,true,repeat);
     draw(level,false);draw(level,false,live);
     let max=0,bad=0,sum=0,spread=0,control=0,controlBad=0,repeatMax=0;
     for(let i=0;i<reference.length;i++){
       const diff=Math.abs(live[i]-reference[i]);
       control=Math.max(control,Math.abs(repeat[i]-reference[i]));
       if(Math.abs(repeat[i]-reference[i])>3)controlBad++;
       repeatMax=Math.max(repeatMax,Math.abs(repeat[i]-live[i]));
       if(diff>3)bad++;
       if(reference[i]!==reference[i%4])spread++;
       max=Math.max(max,diff);sum+=diff
     }
     results.push({level,spread,bad,max,mean:sum/live.length,control,controlBad,repeatMax})
   }
   if(active>=0)draw(active,false);
   return {kind:'edgePixels',w,h,results,samples,error:gl.getError()}
 }finally{renderer.outputColorSpace=output;renderer.setRenderTarget(old)}
}
// Compare the uploaded atlas with a direct upload of its original canvas. The
// scene test alternates ordinary and prismatic geometry in one draw list.
export function worldPixels(){
 const old=renderer.getRenderTarget(),rt=new T.WebGLRenderTarget(256,256);
 const release=[rt],gl=renderer.getContext();
 function capture(stage,eye){
   const pixels=new Uint8Array(256*256*4);
   renderer.setRenderTarget(rt);renderer.clear();renderer.render(stage,eye);
   renderer.readRenderTargetPixels(rt,0,0,256,256,pixels);
   return pixels
 }
 function diff(a,b){
   let max=0,sum=0,bad=0,spread=0;
   for(let i=0;i<a.length;i++){
     const d=Math.abs(a[i]-b[i]);sum+=d;max=Math.max(max,d);
     if(d>3)bad++;if(a[i]!==a[i%4])spread++
   }
   return {max,mean:Math.round(sum/a.length*1e4)/1e4,bad,spread}
 }
 const result={kind:'pixels',layers:[]};
 try{
   const screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1);
   const sample={value:null},lod={value:0};
   const plane=new T.PlaneGeometry(2,2),target=new T.ShaderMaterial({uniforms:{atlas:sample,lod},
     vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
     fragmentShader:'uniform sampler2D atlas;uniform int lod;void main(){ivec2 n=textureSize(atlas,lod);gl_FragColor=texelFetch(atlas,ivec2(mod(gl_FragCoord.xy*vec2(37.,43.),vec2(n))),lod);}'});
   const quad=new T.Mesh(plane,target);quad.frustumCulled=false;screen.add(quad);
   release.push(plane,target);
   for(const name of ['imageMap','facadeMap','extraMap']){
     const source=uniforms[name]?.value;
     if(!source?.isCanvasTexture)continue;
     const full=new T.CanvasTexture(source.image);
     full.colorSpace=source.colorSpace;full.flipY=source.flipY;full.anisotropy=source.anisotropy;
     for(lod.value of [0,2,5]){
       sample.value=source;const a=capture(screen,ortho);
       sample.value=full;const b=capture(screen,ortho);
       result.layers.push({name,lod:lod.value,...diff(a,b)})
     }
     full.dispose()
   }
   // Detect a stuck flag even if the entire active street has culled its
   // nearest folded roof. The two materials must use the correct branch
   // and retain live day/night and ground uniforms from the common set.
   const stage=new T.Scene(),eye=new T.PerspectiveCamera(45,1,.1,100);
   const p=player;
   eye.position.set(p.x,p.y+2.2,p.z+10);eye.lookAt(p.x,p.y+.6,p.z);
   const fixed=[false,true].map(prism=>{
     const convert=s=>s.replace('uniform bool panelPrism;','const bool panelPrism='+prism+';');
     const m=new T.ShaderMaterial({uniforms,defines:solidMat.defines,
       vertexShader:convert(solidMat.vertexShader),fragmentShader:convert(solidMat.fragmentShader)});
     m.defaultAttributeValues.lotData=[0,0,0,0];release.push(m);return m
   });
   const pieces=[];
   for(let i=0;i<4;i++){
     const prism=!!(i%2),shape=(prism?facets.mesh.geometry:cube).clone();
     const detail=new T.InstancedBufferAttribute(new Float32Array([i>1?61:6,1,1,1]),4);
     shape.setAttribute('detail',detail);
     const mesh=new T.InstancedMesh(shape,prism?facets.mesh.material:solidMat,1);
     const x=p.x+(prism?.3:-1.9),y=p.y+(i>1?-2.9:1.1),z=p.z;
     mesh.setMatrixAt(0,new T.Matrix4().set(3.1,.5,.65,x,.27,3,.3,y,.49,-.09,.7,z,0,0,0,1));
     mesh.setColorAt(0,new T.Color(.8,.6,.3));mesh.frustumCulled=false;mesh.renderOrder=i;
     stage.add(mesh);pieces.push(mesh);release.push(mesh,shape)
   }
   const live=capture(stage,eye);
   for(const [i,o] of pieces.entries())o.material=fixed[i%2];
   result.correct=diff(live,capture(stage,eye));
   for(const [i,o] of pieces.entries())o.material=fixed[1-i%2];
   result.swapped=diff(live,capture(stage,eye));
   result.gl=gl.getError();
   return result
 }finally{renderer.setRenderTarget(old);for(const item of release)item.dispose()}
}
