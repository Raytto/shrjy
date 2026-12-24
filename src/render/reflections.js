// One colour capture for the wet street, ponds, channels and bay. Keep its
// plane independent of look direction. A shore blends over a few car lengths.
const planarView=(()=>{
 const level=uniforms.mirrorLevel={value:0};
 const origin=uniforms.mirrorOrigin={value:V()},rotation=M();
 const aim=V(),axis=V(),basis=new T.Quaternion(),look=new T.Quaternion();
 let ready=false,px=NaN,pz=NaN,plane=0;
 function localLevel(p,reach){
   if(CDTerrain.sea(p.x,p.z))return seaDatum;
   let d2=reach*reach;
   const ox=floor(p.x/8)*8,oz=floor(p.z/8)*8;
   for(let z=oz-48;z<=oz+56;z+=8)for(let x=ox-48;x<=ox+56;x+=8){
     const sq=(x-p.x)**2+(z-p.z)**2;
     if(sq<d2&&isRiver(x,z))d2=sq
   }
   // Search the outer band at a lower density only on the approach.
   if(d2>48*48&&reach>54){
     const extent=ceil(reach/16)*16;
     for(let z=oz-extent;z<=oz+extent;z+=16)for(let x=ox-extent;x<=ox+extent;x+=16){
       const sq=(x-p.x)**2+(z-p.z)**2;
       if(sq<d2&&sq>48*48&&isRiver(x,z))d2=sq
     }
   }
   const t=clamp((sqrt(d2)-reach*.36)/(reach*.64));
   return mix(CDTerrain.plain(p.x,p.z)?CDRoads.roadWet.h:channelLevel(p.z),Angling.pondLevel(p.x,p.z),t*t*(3-2*t))
 }
 function prepare(h,hold){
   // The mirror has its own view-projection. Keep its sampling grid still
   // during a small turn, even when recapturing moving boats and people.
   const oldFov=mirror.fov;
   if(hold)basis.copy(mirror.quaternion);
   mirror.copy(camera);
   mirror.position.y=2*h-camera.position.y;
   if(hold){
     // Keep the last eye as well as its basis while the player breathes.
     mirror.position.copy(origin.value);mirror.fov=oldFov;mirror.quaternion.copy(basis)
   }else{
     look.copy(camera.quaternion);
     camera.getWorldDirection(aim);aim.y=-aim.y;
     axis.set(0,1,0).applyQuaternion(look);
     mirror.up.set(-axis.x,axis.y,-axis.z);
     mirror.lookAt(aim.add(mirror.position))
   }
   mirror.updateMatrixWorld();
   // Leave space for ripples and small turns at the edge of the image.
   mirror.zoom/=1.16;mirror.updateProjectionMatrix();
   // Replace just the near plane. The reflected eye is below the water.
   // Row 1 of the camera transform gives world Y in view coordinates.
   // Reject the bottom, underwater vegetation and buried foundations.
   const a=mirror.matrixWorld.elements,b=mirror.projectionMatrix.elements;
   const w=a[13]-h-.008;
   const reach=abs(a[1])/b[0]+abs(a[5])/b[5]-a[9]+w/mirror.far;
   if(reach<=.025)return false;
   const s=2/reach;
   b[2]=s*a[1];b[6]=s*a[5];b[10]=1+s*a[9];b[14]=s*w;
   mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
   origin.value.copy(mirror.position);
   rotation.copy(mirror.matrixWorldInverse).setPosition(0,0,0);
   uniforms.mirrorM.value.multiplyMatrices(mirror.projectionMatrix,rotation);
   return true
 }
 function draw(){
   const p=camera.position;
   const reach=compactScene?54+6*budget.tier:60+14*budget.tier;
   // Look input, breathing and wing strokes change the view but leave this
   // XZ sample intact. Recompute the plane only after a horizontal move.
   if(quality>0&&(p.x!==px||p.z!==pz||uniforms.waterReach.value!==reach)){
     plane=localLevel(p,reach);px=p.x;pz=p.z
   }
   uniforms.waterReach.value=reach;
   const h=plane;
   uniforms.mirrorOn.value=0;
   if(!quality||p.y-h<=.042||uniforms.immersion.value.x>.02){ready=false;return}
   // A rapid change in eye height, a teleport, or a large turn from a
   // follow camera must refresh the capture even on a low-detail preset.
   const radius=clamp(.34+.043*(p.y-h),.34,2.4);
   const moved=abs(p.y+mirror.position.y-2*h)>radius*.21||
     (p.x-mirror.position.x)**2+(p.z-mirror.position.z)**2>radius*radius;
   // Allow less angular movement for a narrow portrait or long landscape
   // frustum. Compare the whole rotation so banked and vertical views work.
   const e=camera.projectionMatrix.elements,x=1/e[0],y=1/e[5];
   const limit=min(.033,.084*min(x,y)/sqrt(1+x*x+y*y));
   const turned=abs(look.dot(camera.quaternion))<cos(.5*limit)||
     abs(camera.fov-mirror.fov)>.48||camera.aspect!==mirror.aspect;
   if(!ready||reflectDirty||moved||turned||frame%budget.mirrorEvery===0||vehicle&&frame%2===0||director){
     ready=prepare(h,ready&&!turned&&!moved&&abs(h-level.value)<.002);
     if(!ready)return;
     for(const f of fxLayers)f.visible=false;
     for(const b of groups)b.mesh.visible=b.mirror;
     level.value=h;
     uniforms.reflMap.value=null;
     renderer.setRenderTarget(refl);renderer.clear();renderer.render(scene,mirror);
     uniforms.reflMap.value=refl.texture;
     reflectDirty=false
   }
   uniforms.mirrorOn.value=clamp((p.y-h-.042)*4)
 }
 return {draw}
})();

// Perturb the *reflected ray* in world space. A screen-space offset spins
// with the mouse and can drag a distant silhouette across a stationary pond.
const reflectionGLSL=`
uniform float mirrorOn,mirrorLevel;
uniform vec3 mirrorOrigin;
uniform mat4 mirrorM;
uniform sampler2D reflMap;
vec3 sceneReflection(vec3 p,vec2 slope,vec3 skyColour,float blur){
 if(mirrorOn<=0. || p.y>=cameraPosition.y)return skyColour;
 vec3 eyeRay=p-cameraPosition;
 vec3 d=vec3(-eyeRay.y*slope.x,-dot(eyeRay.xz,slope),-eyeRay.y*slope.y);
 vec3 relative=p-mirrorOrigin;
 relative.y=2.*mirrorLevel-p.y-mirrorOrigin.y;
 vec4 clip=mirrorM*vec4(relative+d,1.);
 if(clip.w<=.01)return skyColour;
 vec2 uv=clip.xy/clip.w*.5+.5;
 vec2 edge=min(uv,1.-uv);
 float weight=mirrorOn*smoothstep(.003,.035,min(edge.x,edge.y));
 if(weight<=.0)return skyColour;
 // The reflection buffer is already smaller than the scene. Limit the
 // extra filter width to preserve the outline of the opposite shore.
 float level=blur*.51;
 return mix(skyColour,textureLod(reflMap,uv,level).rgb,weight);
}`;
