// ─── core.js ───
'use strict';
const $=id=>document.getElementById(id), V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), M=()=>new T.Matrix4();
const {sin,cos,sqrt,abs,floor,ceil,min,max,round,hypot,PI,atan2,pow,exp}=Math,TAU=PI*2,HPI=PI/2;
const clamp=(x,l=0,h=1)=>max(l,min(h,x)), mix=(a,b,k)=>a+(b-a)*k, damp=(a,b,h,t)=>mix(a,b,1-exp(-h*t)),ang=(a,b)=>atan2(sin(b-a),cos(b-a));
let seed=18271;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const rr=(a=0,b=1)=>a+(b-a)*rnd(),pick=a=>a[floor(rnd()*a.length)],sig=()=>rnd()<.5?-1:1,forward=(a,p=0)=>V(sin(a)*cos(p),sin(p),-cos(a)*cos(p));
const col=new T.Color(),m1=M(),m2=M(),m3=M(),mx=M(),vv=V(),vw=V(),sc=V(),qr=new T.Quaternion(),eu=new T.Euler();
function trs(m,x,y,z,w,h,d,ry=0,rx=0,rz=0){
 if(ry===0&&rx===0&&rz===0)return m.makeScale(w,h,d).setPosition(x,y,z);
 return m.compose(vv.set(x,y,z),qr.setFromEuler(eu.set(rx,ry,rz,'YXZ')),sc.set(w,h,d));
}
const StreetStart=(()=>{
 /* @include online/profile.js */
 /* @include ui/launch.js */
 return api
})();
const firstVisit=await StreetStart.pick();
if(window.parkOnline)await window.siegePaint();
const canvas=$('world'),scene=new T.Scene(),camera=new T.PerspectiveCamera(62,1,.065,9850),mirror=new T.PerspectiveCamera(),sunCam=new T.OrthographicCamera(-84,84,84,-84,1,1040);
const renderer=new T.WebGLRenderer({canvas,antialias:!matchMedia('(pointer:coarse)').matches&&(navigator.deviceMemory||8)>2,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
if(window.parkOnline)await StreetStart.yieldToUI(true);
const renderLimits=(()=>{
 const gl=renderer.getContext(),dims=gl.getParameter(gl.MAX_VIEWPORT_DIMS);
 const edge=min(renderer.capabilities.maxTextureSize,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
 return [min(edge,dims[0]),min(edge,dims[1])]
})();
renderer.autoClear=false;renderer.setClearColor(0xb6dbf6);renderer.info.autoReset=false;
const sunlight=V(-.48,.87,.46).normalize();
sunCam.position.copy(sunlight).multiplyScalar(150);sunCam.lookAt(0,0,0);sunCam.updateMatrixWorld();
const lightM=M().multiplyMatrices(sunCam.projectionMatrix,sunCam.matrixWorldInverse);
const shadowSize=matchMedia('(pointer:coarse)').matches?1536:2560;
const shadows=new T.WebGLRenderTarget(shadowSize,shadowSize,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
shadows.depthTexture=new T.DepthTexture(shadowSize,shadowSize,T.UnsignedIntType);
// A cached city map cannot carry fast traffic: at 180 km/h even two missed
// frames detach the shadow by more than a car width. Layer 1 only has live casters.
const motionCam=new T.OrthographicCamera(-68,68,68,-68,1,1040),motionM=M();
motionCam.layers.set(1);
const motionShadows=new T.WebGLRenderTarget(768,768,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
motionShadows.depthTexture=new T.DepthTexture(768,768,T.UnsignedIntType);
// Our lean Three.js bundle leaves the trilinear constant out of its exports.
// 1008 is its LinearMipmapLinearFilter. Using undefined here silently picks
// LinearFilter, which samples only the base level even with textureLod.
const trilinear=T.LinearMipmapLinearFilter??1008;
const refl=new T.WebGLRenderTarget(640,360,{minFilter:trilinear,magFilter:T.LinearFilter,generateMipmaps:true});
const uniforms={shower:{value:new T.Vector4()},dialTime:{value:12},roadMap:{value:null},facadeMap:{value:null},extraMap:{value:null},shadowSize:{value:shadowSize},sun:{value:sunlight},lightM:{value:lightM},shadeMap:{value:shadows.depthTexture},imageMap:{value:null},clock:{value:0},mirrorM:{value:M()},reflMap:{value:refl.texture},mirrorOn:{value:1},fire:{value:new T.Vector4(0,0,0,0)},eye:{value:V()},blue:{value:new T.Vector4(0,0,0,0)}};
Object.assign(uniforms,{motionMap:{value:motionShadows.depthTexture},motionSize:{value:motionShadows.width},motionM:{value:motionM}});
let W=0,H=0,quality=1,frame=0,shadowDirty=true,reflectDirty=true,sim=0,now=0,dt=0,paused=false,slow=false,soundOn=false,mutedUI=false,director=null,isTouch=matchMedia('(pointer:coarse)').matches,shaking=0,kick=0,tool=0,score=0,combo=1,comboUntil=0,stats={},goal=0,high=0,player,subject=null,vehicle=null,cool=0,modeCam=0,aiming=false;
// A resize clears the WebGL drawing buffer even while gameplay is paused.
let pauseFrameDirty=true;
function resize(){
 pauseFrameDirty=true;
 W=innerWidth;H=innerHeight;if(!W||!H)return;
 camera.aspect=W/H;camera.updateProjectionMatrix();
 // Keep the camera and the hand at the same pixel density. Scene detail only
 // scales the secondary passes (the water reflection, shadows, particles).
 const r=budget?.tier>=0?renderPixelRatio():min(devicePixelRatio||1,1,sqrt(2240000/(W*H)));
 const f=(budget?.mirrorRes??.5)*min(r,sqrt((budget?.pixels||2240000)/(W*H)));
 if(budget?.tier>=0){
   const target=min(isTouch?1536:3072,renderer.capabilities.maxTextureSize,budget.tier<2?1280:budget.tier<3?1792:budget.tier<5?2560:3072);
   const liveSize=min(target,isTouch||budget.tier<2?768:budget.tier<5?1024:1536);
   if(motionShadows.width!==liveSize){
     motionShadows.setSize(liveSize,liveSize);
     uniforms.motionSize.value=liveSize;
   }
   if(shadows.width!==target){
     shadows.setSize(target,target);
     uniforms.shadowSize.value=target;
     shadowDirty=true
   }
 }
 // A single resize avoids allocating at the previous window's size with a new DPR.
 if(abs(renderer.getPixelRatio()-r)>1e-5||canvas.width!==floor(W*r)||canvas.height!==floor(H*r))renderer.setDrawingBufferSize(W,H,r);
 refl.setSize(max(240,round(W*f)),max(140,round(H*f)));
 uniforms.mirrorOn.value=quality>0?1:0;reflectDirty=true;
 if($('pixelReadout'))$('pixelReadout').textContent=renderReadout();
}
addEventListener('resize',resize);resize();
/* @include render/sky.js */
/* @include render/shadows.js */
/* @include render/reflections.js */
/* @include render/edge-resolve.js */
/* @include render/foothills.js */
/* @include render/windows-and-materials.js */
/* @include render/batches.js */
const stat=new DistrictBatch(cube,633000,214000),pillars=new DistrictBatch(barrel,28600,14000),greens=new DistrictBatch(orb,85000,29000,false,true,2),hills=new DistrictBatch(boulder,4500,3800,false,false,3),farfield=new DistrictBatch(cube,45000,16600,false,false,3),street=new DistrictBatch(cube,214000,47600,false,false,false,1);
// Eight bytes per visible block, not per panel in permanent city storage.
stat.lots=new T.InstancedBufferAttribute(new Int16Array(stat.maxKeep*4),4).setUsage(T.DynamicDrawUsage);
stat.g.setAttribute('lotData',stat.lots);

const dyn=new Batch(cube,23000,true),wheel=new Batch(barrel,1200,true),frag=new Batch(orb,2600,true),loose=new Batch(boulder,2400,true),drops=new Batch(cube,6200,true,false,false);
const fxLayers=[];
// A short near distance is needed beside a door jamb or in a cab. Out in
// the open it spends most of the depth buffer inside the player, leaving
// distant roofs, signs and painted lines competing for the same values.
function sceneDepth(){
 if(camera.far<3000)return;
 const p=camera.position;
 let near=.065;
 if(!gate&&!viewer&&!director&&!player.swim&&(!vehicle||!modeCam&&!vehicle.nearLens)){
    // Bound the whole near rectangle even on a very wide display. Base
    // clearance on eye position so a turn in place cannot switch precision.
    const m=camera.projectionMatrix.elements;
    const radius=sqrt(1+1/(m[0]*m[0])+1/(m[5]*m[5]));
    if(p.y-groundAt(p.x,p.z,p.y+.11)>.74&&!obAt(p.x,p.y-.77,p.z,.74,1.58,0)){
       near=min(.35,.655/radius)
    }
 }
 if((viewer||player?.fly||vehicle?.rig)&&p.y>62&&CDTerrain.plain(p.x,p.z)){
    // A metre of near clip when surveying the city prevents road/turf
    // depth aliasing while retaining first-person precision on the ground.
    near=max(near,min(viewer?3.8:.48,(p.y-50)*.009))
 }
 if(camera.near!==near){camera.near=near;camera.updateProjectionMatrix()}
}
// The Three program cache includes the renderer colour-space property
// even with a linear render target. Keep it stable across warmup, shadow,
// reflection and both native/offscreen AA. Split landing passes must return
// the renderer to the UI before yielding to a portrait or menu.
function worldColors(draw){
 const old=renderer.outputColorSpace;
 if(old!==T.LinearSRGBColorSpace)renderer.outputColorSpace=T.LinearSRGBColorSpace;
 try{return draw()}finally{if(renderer.outputColorSpace!==old)renderer.outputColorSpace=old}
}
function render(){worldColors(drawWorldPasses)}
function drawWorldPasses(){shadowPass();reflectionPass();cameraPass()}
function shadowPass(){worldColors(drawShadowPass)}
function drawShadowPass(){
 sceneDepth();
 CeilingLight.sync();Longquan.draw();LaneTiles.follow(camera.position);Peak.draw(camera,quality);Peak.pass(false);
 Skyline.follow();for(const b of groups)b.flush();
 uniforms.clock.value=sim;uniforms.eye.value.copy(camera.position);
 camera.updateMatrixWorld();
 renderer.info.reset();
 DistrictLight.render();
 if(shadowDirty||frame%budget.shadeEvery===0){
   skyShadows();
   for(const b of groups)b.mesh.visible=b.cast&&!b.dynamic;
   for(const f of fxLayers)f.visible=false;
   sky.visible=false;scene.overrideMaterial=shadowMat;
   renderer.setRenderTarget(shadows);renderer.clear();renderer.render(scene,sunCam);
   scene.overrideMaterial=null;sky.visible=true;shadowDirty=false;
 }
}
function reflectionPass(){worldColors(drawReflectionPass)}
function drawReflectionPass(){
 // Always after this frame's instance uploads, including on low quality tiers.
 motionShadowsView();CDRoads.showStatic(false);
 for(const b of moving)b.mesh.visible=b.cast;
 scene.overrideMaterial=shadowMat;
 renderer.setRenderTarget(motionShadows);renderer.clear();renderer.render(scene,motionCam);
 scene.overrideMaterial=null;
 CDRoads.showStatic(true);planarView.draw();
 for(const b of groups)b.mesh.visible=true;for(const f of fxLayers)f.visible=true;
}
function cameraPass(){
 const portal=typeof MetroArt==='undefined'?null:MetroArt.peek();
 Peak.pass(true);fineEdges.begin(antiAliasLevel());renderer.clear();renderer.render(scene,camera);
 if(portal)portal.visible=false;
 fineEdges.apply();
 frame++;
}

