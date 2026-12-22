// Sun showers over the basin. A local roof height map keeps both drops and rain sound outside.
// Sim time advances only during play. Gameplay never depends on the number of visible streaks.
const BasinRain=(()=>{
 const tile=72,edge=tile/2,columns=new Float32Array(tile*tile);
 const surface=document.createElement('canvas');surface.width=surface.height=tile;
 const ctx=surface.getContext('2d',{alpha:false}),pixels=ctx.createImageData(tile,tile);
 const roof=new T.CanvasTexture(surface);roof.flipY=false;
 roof.minFilter=roof.magFilter=T.NearestFilter;roof.generateMipmaps=false;roof.needsUpdate=true;
 let mode=0,wx=1e6,wz=1e6,last=-8,power=0,dampness=0,local=0,snow=0,mask=1,rumbleQuiet=false;
 const names=['自动天气','晴天','阵雨'];
 const options=(i)=>{mode=(i+3)%3;skyTime.minute=-1;reflectDirty=shadowDirty=true;last=-8;return names[mode]};
 const weather=uniforms.shower.value;
 const uniformsRain={cloud:uniforms.shower,dial:uniforms.cycle,clock:uniforms.clock,cover:{value:roof},corner:{value:V()},eyeNear:{value:0},wind:{value:V()}};
 const maxCount=7450,attr=new Float32Array(maxCount*4);
 let state=73025;
 function rand(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 for(let k=0;k<attr.length;k++)attr[k]=rand();
 const plane=new T.PlaneGeometry(1,1),geo=new T.BufferGeometry();
 geo.index=plane.index;geo.setAttribute('position',plane.attributes.position);geo.setAttribute('seed',new T.InstancedBufferAttribute(attr,4));geo.instanceCount=0;
 const fall=new T.ShaderMaterial({
   uniforms:uniformsRain,depthTest:true,transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`
   uniform vec4 cloud,dial;
   uniform float clock,eyeNear;
   uniform sampler2D cover;
   uniform vec3 corner,wind;
   attribute vec4 seed;
   varying vec2 profile;
   varying vec4 ink;
   void main(){
     float frost=smoothstep(.04,.956,cloud.z);
     float drop=mix(16.+5.2*seed.w,1.84+.92*seed.w,frost);
     vec3 drift=vec3(1.88+.53*sin(clock*.57),-drop,.73+.51*cos(clock*.37));
     drift.xz*=1.-.61*frost;
     vec3 p=seed.xyz*vec3(48.,24.,48.)+drift*clock;
     p.xz+=frost*vec2(sin(clock*1.97+seed.x*113.),cos(clock*1.224+seed.z*346.))*.83;
     p=cameraPosition+mod(p-cameraPosition+vec3(24.,11.,24.),vec3(48.,24.,48.))-vec3(24.,11.,24.);
     float dist=length(p-cameraPosition);
     float floorH=dot(texture2D(cover,(p.xz-corner.xy)/72.).rg,vec2(1020.,3.984375))-16.;
     float keep=(1.-smoothstep(15.3,23.7,dist))*smoothstep(eyeNear,eyeNear+2.21,dist)*smoothstep(-.16,.15,p.y-floorH);
     vec4 mv=viewMatrix*vec4(p,1.);
     vec3 streak=mat3(viewMatrix)*(drift-vec3(wind.x,0.,wind.y));
     vec2 along=normalize(streak.xy+vec2(.00001,-.00001));
     float l=mix(.122+.182*seed.z+.0081*length(wind.xy),.049+seed.x*.057,frost);
     float width=mix(.009+dist*.0012,.044+.048*seed.x,frost);
     mv.xy+=along*l*position.y+vec2(-along.y,along.x)*width*position.x;
     vec3 tint=mix(vec3(.514,.736,1.),vec3(.825,.921,1.),dial.x);
     ink=vec4(tint,keep*(.154+.234*seed.z+.235*frost)*min(1.,cloud.x*2.36));
     profile=position.xy*2.;
     gl_Position=projectionMatrix*mv;
   }`,
   fragmentShader:`
   varying vec2 profile;varying vec4 ink;
   void main(){gl_FragColor=vec4(ink.rgb,ink.a*max(0.,1.-dot(profile,profile)));}
   `
 });
 fall.forceSinglePass=true;
 const showers=new T.InstancedMesh(geo,fall,maxCount);showers.count=0;showers.frustumCulled=false;showers.renderOrder=19;scene.add(showers);fxLayers.push(showers);
 function scan(p){
   wx=round(p.x)-edge;wz=round(p.z)-edge;last=sim;
   columns.fill(CDTerrain.sea(p.x,p.z)?seaDatum-.62:0);
   // For mountains one height sample covers a 4×4 m patch, enough for the small flakes.
   if(wx<west+8||wx+tile>east-8||wz<north+8)for(let y=0;y<tile;y+=4)for(let x=0;x<tile;x+=4){
      const h=terrainDeck(wx+x+2,wz+y+2);
      for(let j=0;j<4;j++)columns.fill(h,tile*(y+j)+x,tile*(y+j)+x+4)
   }
   region(wx+edge,wz+edge,edge,o=>{
     if((!o.solid&&!o.deck)||o.type==='pave'||o.type==='tree'||o.w*o.d<.29||o.y<-.15)return;
     const h=o.y+.5*o.h;
     const x0=max(0,floor(o.x-.5*o.w-wx)),x1=min(tile,ceil(o.x+.5*o.w-wx));
     if(x1<=x0)return;
     const z0=max(0,floor(o.z-.5*o.d-wz)),z1=min(tile,ceil(o.z+.5*o.d-wz));
     for(let z=z0;z<z1;z++){
       const i0=z*tile+x0,end=z*tile+x1;for(let k=i0;k<end;k++)if(h>columns[k])columns[k]=h
     }
   });
   for(let i=0;i<columns.length;i++){
     const v=clamp(round(64*(columns[i]+16)),0,65535);pixels.data[i*4]=v>>8;pixels.data[4*i+1]=v&255;pixels.data[4*i+3]=255
   }
   ctx.putImageData(pixels,0,0);uniformsRain.corner.value.set(wx,wz,0);roof.needsUpdate=true
 }
 function openSky(obj,ey=1.76){
   const x=floor(obj.x-wx),z=floor(obj.z-wz);
   return x<0||x>=tile||z<0||z>=tile||columns[x+tile*z]<=obj.y+ey
 }
 // Keep one complete shower out of each pair. A room used to replay
 // one shower every 360 s, whereas solo uses a continuous 267 s wave.
 function rainPhase(time,room){
   const seconds=room?time%daySeconds:time;
   const wave=seconds+8*sin(seconds*.02);
   if(room)return time<daySeconds?0:wave;
   const pair=wave%(2*267);
   return pair<267?0:pair-267
 }
 function update(){
   const room=Online.active,time=room?Online.weatherSeconds:sim;
   const seconds=room?time%daySeconds:time;
   const p=camera.position,auto=rainPhase(time,room);
   const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
   const pulse=smooth((auto-98)/9)*(1.-smooth((auto-138)/8));
   const sun=gate==='home'||director||viewer;
   power=sun||mode===1?0:mode===2?1:pulse*(.78+.158*sin(seconds*.433));
   dampness=sun||mode===1?0:mode===2?1:smooth((auto-98)/17)*(1-smooth((auto-144)/37));
   snow=smooth((CDTerrain.xilingFoot+55-p.x)/120)*smooth((p.x-CDTerrain.xilingLeft+39)/110)*smooth((p.z-CDTerrain.westJoin)/365)*smooth((p.y-65)/13);
   mask=1;
   const darkness=power>.01?power:0;
   const rain=darkness>0&&uniforms.immersion.value.x<.01&&p.y>-1.08;
   if(rain){
      if(sim<last||sim-last>.86||abs(p.x-wx-edge)>6||abs(p.z-wz-edge)>6)scan(p);
      mask=openSky(p,.2)?1:0;
      const q=[2350,3150,3920,4780,5580,6500,7450][budget.tier],shift=uniformsRain.wind.value;
      geo.instanceCount=floor(q*(.445+.555*power)*(1-snow*.73));
      uniformsRain.eyeNear.value=vehicle&&modeCam?1.34:.47;
      if(vehicle&&vehicle.sp)shift.set(sin(vehicle.a),-cos(vehicle.a),0).multiplyScalar(clamp(vehicle.sp*.82,-21,52));
      else shift.set(0,0,0)
   }else geo.instanceCount=0;
   showers.count=geo.instanceCount;
   local=rain?power*mask*(1-snow):0;
   weather.set(darkness,dampness,snow,mask);
   if(sun||!rain)last=-8;
   const marker=darkness>.18?(snow>.71?2:1):0;
   if(skyTime.weather!==marker){skyTime.weather=marker;skyTime.minute=-1}
 }
 const colors=[0xf2af2c,0x145380,0xd6444a,0x3a9479,0x5c417c,0xffefd1,0x385578];
 const coverM=M(),F=M();
 function parasol(o,base){
   if(power<.24||o.id%4===1||o.down>0||o.wave>0||o.strike>0||o.panic||o.swim||o.seated||o.angry||o.follow||o.courtSit||o.vendor||o.rescuedDown||o.role===7||!openSky(o,2.36))return false;
   const k=colors[(o.id*11)%colors.length],b=colors[(o.id*11+1)%colors.length];
   const off=.275-.085*abs(sin(o.step)),lift=.342+.035*sin(o.step);
   coverM.multiplyMatrices(base,trs(F,.357,lift,off,1,1,1,.16,-.147,.106));
   model(coverM,0,.539,0,.023,1.17,.023,0x4b4045);
   model(coverM,0,1.148,0,.047,.083,.047,0x2e3138);
   model(coverM,0,1.066,0,.61,.087,.62,k);
   model(coverM,0,.985,0,1.05,.093,1.05,k);
   for(let j=0;j<4;j++){
     const t=j*HPI,si=sin(t),co=cos(t);
     model(coverM,.545*si,.90,.545*co,.915,.081,.363,j===2?b:k,0,t,.41);
     model(coverM,.704*si,.818,.704*co,.865,.026,.071,0xffdfac,0,t)
   }
   People.art.arm(People.of(o),base,1,V(.354,.358,0),V(.393,.135,.104),V(.357,lift,off),People.detail(o));
   return true
 }
 function spray(){
   if(dampness<.18||!geo.instanceCount||budget.tier<1||snow>.4)return;
   let n=0;for(const c of cars){
     if(c.dead||c.rig||abs(c.sp)<8||abs(c.x-camera.position.x)>31||abs(c.z-camera.position.z)>31||c.y<-.07||!openSky(c))continue;
     if(n++>(budget.tier+1)*2)break;
     const f=c.def,l=f.w*.42,w=.394+min(.775,abs(c.sp)*.0162),s=sin(c.a),z=-cos(c.a);
     for(let j=0;j<6;j++){
        const u=j%2?l:-l,t=(sim*2.27+j*.358)%1,d=-Math.sign(c.sp)*(f.d*.36+t*(w*1.6));
        billboard(c.x+d*s-u*z,c.y+.086+t*.243,c.z+d*z+u*s,w*(.304+t),0xc2daec,(1.-t)*.319*dampness,0)
     }
   }
 }
 return {update,cycle:()=>options(mode+1),choose:options,mode:()=>mode,title:()=>names[mode],power:()=>local,sky:openSky,parasol,spray,
   noise:()=>power*(.17+.83*mask)*(1-snow*.89)*(vehicle&&modeCam?.61:1)*(uniforms.immersion.value.x>.01?.12:1),
   read:()=>[mode,power,dampness,snow,mask,geo.instanceCount]}
})();
function rainPower(){return BasinRain.power()}
