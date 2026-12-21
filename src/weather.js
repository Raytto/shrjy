// The dial moves at a fixed rate in every mode. Only the sun speeds up.
// Free play can freeze the dial. Online uses the shared room epoch.
const skyTime={start:14,offset:0,frozen:false,hour:14,night:-1,minute:-1,paint:-1};
const lampSurface=document.createElement('canvas');lampSurface.width=lampSurface.height=isTouch?288:448;
const lampG=lampSurface.getContext('2d',{alpha:false}), lampTex=new T.CanvasTexture(lampSurface);
lampTex.flipY=false;lampTex.generateMipmaps=false;lampTex.minFilter=T.LinearFilter;
Object.assign(uniforms,{cycle:{value:new T.Vector4(1,0,0,0)},solar:{value:V()},lampOrigin:{value:V()},lampAtlas:{value:lampTex},
 driveBeam:{value:new T.Vector4()},driveLamp:{value:new T.Vector4()}});
const sunAnchor=V(),solarFill=hands.children[0];
function setHour(hour=Math.random()*24,frozen=false){
 const s=skyTime;s.start=((hour%24)+24)%24;s.offset=sim;s.frozen=frozen;
 s.minute=s.night=s.paint=-1;s.hour=s.start;
 reflectDirty=shadowDirty=true
}
const daySeconds=360;
// Keep a single unwrapped local time for both the dial and calendar. A
// subtraction of two fractional hours can otherwise miss an exact bell or
// leave a cancelled event latched across midnight after using the phone.
const dayTicks=daySeconds*1e6;
function localDayTicks(){
 const elapsed=skyTime.frozen?0:sim-skyTime.offset;
 return Math.round((skyTime.start*(daySeconds/24)+elapsed)*1e6)
}
function inGameTime(){
 if(Online.active)return Online.hour;
 const t=localDayTicks()%dayTicks;
 return (t<0?t+dayTicks:t)/(dayTicks/24)
}
// The phone only advances the local calendar. Never run a backlog of
// physics, orders, cooldowns, deposits or messages while the player waits.
const SoloClock=(()=>{
 const available=()=>!Online.active&&!Online.arena&&!!Online.solo?.hp;
 const minute=()=>Math.floor(inGameTime()*60+1e-9)%1440;
 function advance(target){
   if(!available()||!Number.isInteger(target)||target<0||target>=1440)return false;
   const now=minute();
   if(now===target)return true;
   const tomorrow=target<now;
   if(tomorrow)SchoolSafety.advanceDay();
   setHour(target/60,skyTime.frozen);
   SchoolSafety.tick();
   if(typeof StreetStart!=='undefined'&&StreetStart.ready&&typeof display==='function')display(.001);
   return true
 }
 return {available,minute,advance}
})();
// Hermite curves meet at the same speed. On the clock 05:00–21:00 is
// daylight, with a long twilight at either end of the short dark arc.
function solarHour(hour){
 const h=(hour%24+24)%24;
 if(h>=5&&h<=21){
   const t=(h-5)/16;
   return 6+8*t+4*t*t*(3-2*t)
 }
 if(h>=3&&h<5){const d=h-3;return 5.08+.42*d+.02*d*d}
 if(h>=21&&h<23){const t=h-21;return 18+.5*t-.02*t*t}
 const t=((h+1)%24)/4;
 return (18.92+1.68*t+8.48*t*t*(3-2*t))%24
}
function skyPart(hour=inGameTime()){
 return hour>=5&&hour<7.7?0:hour>=7.7&&hour<18.3?1:hour>=18.3&&hour<21?2:3
}
const sunHours=[5.84,12.9,20.21,1],hourNames=['晨曦','白昼','落日','夜幕'];
let atlasDriver=null;
function paintLampAtlas(n){
 const a=uniforms.lampOrigin.value,p=camera.position;
 // The atlas is throttled. Move the controlled vehicle's beams independently
 // every frame so they stay attached even on fast turns and elevated decks.
 const c=n>=.01&&vehicle&&!vehicle.dead&&!vehicle.rig&&vehicle.def?vehicle:null;
 const lamp=uniforms.driveLamp.value;
 if(c){
   const dx=sin(c.a),dz=-cos(c.a),f=c.def.d*.5;
   uniforms.driveBeam.value.set(c.x+dx*f,c.z+dz*f,dx,dz);
   const fade=clamp((cos(c.roll||0)-.25)*2);
   lamp.set(Tyres.bodyY(c),c.hull<c.hullMax*.33?-fade:fade,f,c.brake?1:0)
 }else lamp.z=0;
 if(n<.01)return;
 if(atlasDriver===c&&skyTime.paint>=0&&sim-skyTime.paint<(vehicle?.063:.113)&&sim>=skyTime.paint&&abs(a.x-p.x)<4&&abs(a.z-p.z)<4)return;
 atlasDriver=c;skyTime.paint=sim;
 const S=lampSurface.width,u=S/160,d=lampG,w=S*.5;
 a.set(round(p.x*u)/u,p.x<west+5&&vehicle?vehicle.y:p.x<west+5?p.y-2:0,round(p.z*u)/u);
 d.setTransform(1,0,0,1,0,0);d.globalCompositeOperation='source-over';d.fillStyle='#000';d.fillRect(0,0,S,S);
 d.globalCompositeOperation='lighter';
 function source(x,z,r,b,tone,angle=0){
   d.setTransform(r*u*cos(angle),r*u*sin(angle),-b*u*sin(angle),b*u*cos(angle),w+(x-a.x)*u,w+(z-a.z)*u);
   const g=d.createRadialGradient(0,0,.011,0,0,1);g.addColorStop(0,tone);g.addColorStop(1,'rgba(0,0,0,0)');d.fillStyle=g;d.fillRect(-1,-1,2,2);
 }
 for(const l of lamps){
   if(l.o.dead||l.o.falling||abs(l.x-p.x)>86||abs(l.z-p.z)>86)continue;
   const r=l.y>10?17.21:l.via?12.5:10.13;source(l.x,l.z,r,r,l.via?'#c8e8ffe4':l.walkLight?'#ffcf8f45':l.calyx?'#ffcf8f8d':'#ffcf8fed')
 }
 for(const c of cars){
   if(c.dead||abs(c.x-a.x)>95||abs(c.z-a.z)>95||!c.bot&&vehicle!==c&&!c.response&&abs(c.sp)<.5&&!c.siren)continue;
   if(c.siren)source(c.x,c.z,6.1,6.1,floor(sim*4.12)%2?'#3366ffd9':'#ff172dd9');
   if(c===atlasDriver)continue;
   const dx=sin(c.a),dz=-cos(c.a),f=c.def.d*.5,rad=9.6;
   const x=c.x+dx*f,z=c.z+dz*f;
   for(const side of [-1,1]){
     const k=(c.hull/c.hullMax<.33&&side>0);if(k)continue;
     source(x+dx*rad*.61-dz*side*1.49,z+dz*rad*.61+dx*side*1.49,3.91,rad*.65,'#d7effac5',c.a+side*.127)
   }
   source(x+dx*2,z+dz*2,2.74,3.66,'#ffebc8cc',c.a);
   source(c.x-dx*(f+.53),c.z-dz*(f+.53),1.94,1.7,c.brake?'#ff2d2196':'#ff3a2345',c.a);
 }
 for(const f of fires)if(abs(f.p.x-a.x)<82&&abs(f.p.z-a.z)<82&&f.p.y<5)source(f.p.x,f.p.z,4.5,4.5,'#ff7a19d2');
 d.setTransform(1,0,0,1,0,0);lampTex.needsUpdate=true
}
// Quantize in the light's own texel space, not world metres. Translating
// the frustum by an integer texel keeps static edges aligned between updates.
function placeSunCamera(lens,mat,r,size){
 if(r!==lens.right){lens.left=lens.bottom=-r;lens.right=lens.top=r;lens.updateProjectionMatrix()}
 lens.position.copy(sunAnchor).addScaledVector(sunlight,510);
 lens.lookAt(sunAnchor);lens.updateMatrixWorld();
 const e=lens.matrixWorldInverse.elements,step=2*r/size;
 // Transport the previous grid at the point under the camera. A sun that
 // turns around world (0,0) otherwise sweeps several whole texels per frame
 // across a stationary pedestrian kilometres from that origin. For a fixed
 // sun this is exactly integer-texel snapping, even during a fast pan.
 const prev=mat.elements,p=sunAnchor;
 for(let i=0;i<2;i++){
   const phase=lens.userData.shadeGrid?
     (prev[i]*p.x+prev[i+4]*p.y+prev[i+8]*p.z+prev[i+12])*size*.5: -e[i+12]/step;
   const shift=(round(phase)-phase)*step;
   if(i===0)lens.translateX(shift);else lens.translateY(shift)
 }
 lens.userData.shadeGrid=true;
 lens.updateMatrixWorld();
 mat.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse)
}
function skyShadows(){
 // Rotating in place must not drag the transition from fine street shadows
 // to the coarse district silhouette across the road or river.
 const p=camera.position,h=clamp(p.y,0,419);
 const r=(isTouch?94:118)+round(max(0,h-8)*.229)*4;
 sunAnchor.set(p.x,max(3,h*.52),p.z);
 placeSunCamera(sunCam,lightM,r,shadows.width)
}
function motionShadowsView(){
 const p=camera.position,h=clamp(p.y,0,419);
 const r=68+round(max(0,h-8)*.215)*4;
 sunAnchor.set(p.x,max(2,h*.76),p.z);
 placeSunCamera(motionCam,motionM,r,motionShadows.width)
}
function daylight(){
 BasinRain.update();
 const s=skyTime,h=s.hour=inGameTime(),angle=(solarHour(h)-6)*TAU/24;
 const u=uniforms.solar.value.set(cos(angle),.921*sin(angle),.388*sin(angle)-.506*cos(angle)*cos(angle)).normalize();
 const sc=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
 const day=sc(-.188,.234,u.y),warm=sc(-.226,.006,u.y)*(1-sc(.054,.395,u.y)),night=1-sc(-.204,.161,u.y),twilight=1-sc(.029,.238,abs(u.y));
 uniforms.cycle.value.set(day,warm,night,twilight);uniforms.dialTime.value=h;
 sunlight.set(u.x*(1-2*night),.195+.789*abs(u.y),u.z*(1-2*night)+.16*twilight).normalize();
 sunHand.position.set(sunlight.x*1.42,3*sunlight.y+1.,sunlight.z);
 sunHand.intensity=.831+1.57*day;sunHand.color.setRGB(1.,.876-.259*warm,.892-.512*warm);
 solarFill.intensity=1.15+day*.69;
 const q=round(night*24);
 if(s.night!==q){skylineDusk(night);s.night=q}
 paintLampAtlas(night);AvenueLights.tick(night);
 if(s.minute!==floor(h*60+1e-9)%1440){
    s.minute=floor(h*60+1e-9)%1440;
    const part=skyPart(h),b=$('cityTime');
    b.textContent=(s.weather===1?'☂ ':s.weather===2?'❄ ':part===3?'☾ ':'☀ ')+minute(s.minute);b.className='sky'+part
 }
}
// Street lights have a fixed two-lobe falloff. Do not interpolate a particle
// type and compare it to 3.0 in the fragment shader: rounding at a new view
// angle would occasionally select a hard disc. Keep depth testing against the
// city and use a separate instance list so smoke cannot exhaust the lights.
const streetBloom=new Batch(new T.PlaneGeometry(1,1),384,true,false,false,new T.ShaderMaterial({
 transparent:true,depthTest:true,depthWrite:false,
 vertexShader:`attribute vec4 detail;
 varying vec2 st;
 varying float gain;
 void main(){
   vec4 p=viewMatrix*vec4(instanceMatrix[3].xyz,1.);
   st=uv-.5;
   gain=detail.x*smoothstep(.55,3.,-p.z);
   p.xy+=position.xy*instanceMatrix[0][0];
   gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`varying vec2 st;
 varying float gain;
 void main(){
   float r=2.*length(st);
   if(r>=1.)discard;
   float outer=.589*gain*pow(1.-r,2.1);
   float core=.718*gain*pow(max(0.,1.-r*3.3052),2.1);
   float alpha=core+outer*(1.-core);
   vec3 c=mix(vec3(1.,.984,.641),vec3(1.,1.,.962),core/max(.0001,alpha));
   gl_FragColor=vec4(c,alpha);
 }`
}));
streetBloom.mesh.renderOrder=7;
function lampHalos(){
 BasinRain.spray();
 const k=uniforms.cycle.value.z,p=camera.position;
 if(k>0)for(const l of lamps){
   if(l.noHalo||l.o.dead||l.o.falling||abs(l.x-p.x)>84||abs(l.z-p.z)>84)continue;
   const d=hypot(l.x-p.x,l.y-p.y,l.z-p.z);
   if(d>=84)continue;
   // Distant points on the avenue gradually take over as we leave the block.
   const fade=clamp((84-d)/38),a=k*min(1,.207*d)*fade*fade*(3-2*fade);
   const diameter=3.487*min(1,.146*d);
   streetBloom.add(trs(m1,l.x,l.y,l.z,diameter,diameter,1),0xffffff,a)
 }
 if(k<.015)return;
 for(const c of cars){
   if(c.dead||abs(c.x-p.x)>62||abs(c.z-p.z)>62||!c.bot&&c!==vehicle&&!c.response&&abs(c.sp)<.4)continue;
   if(typeof GaragePlus!=='undefined'&&GaragePlus.lights?.(c,k))continue;
   const s=sin(c.a),z=-cos(c.a);
   for(const j of [-1,1]){
      if(c.hull/c.hullMax<.33&&j>0)continue;
      if(c===vehicle&&(modeCam||c.nearLens)||c.def.bike&&j>0)continue;
      const bike=c.def.bike,r=bike?0:c.def.w*j*.329,f=c.def.d*.503;
      billboard(c.x+s*f-z*r,c.y+c.def.h*.422+sin(c.pitch)*f,c.z+z*f+s*r,1.32,0xfff6dc,.854*k,3);
      billboard(c.x-s*f-z*r,c.y+c.def.h*.441-sin(c.pitch)*f,c.z-z*f+s*r,c.brake?1.32:.799,0xff2f19,.58*k,3)
   }
 }
}
