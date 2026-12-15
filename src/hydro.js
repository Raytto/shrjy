// ─── hydro.js ───
const NX=197,NZ=142,NN=NX*NZ;
const H2O=new Float32Array(NN),bed=new Float32Array(NN),fluxX=new Float32Array(NN),fluxZ=new Float32Array(NN),speedX=new Float32Array(NN),speedZ=new Float32Array(NN),mist=new Float32Array(NN);
let pool=17.94,out=0,flooding=false,floodTimer=0,bedDirty=true,wetCells=0,flowPeak=0;
// Sampling strategy is shared by the hull, tyres and loose fragments.
// A small rotating pool keeps nested wheel queries from aliasing the first reading.
const silentFlow={h:0,vx:0,vz:0},flowSlots=Array.from({length:32},()=>({h:0,vx:0,vz:0}));
const waterKey=(x,z)=>clamp(round(x)+98,0,NX-1)+NX*clamp(round(z)-DZ+60,0,NZ-1);
let slotIndex=0;
function currentAt(x,z){
 if(z>=coast)return bayFlow;
 if(isRiver(x,z)){
    if(z<=coast-24)return canal;
    const r=flowSlots[slotIndex++&31];r.h=channelLevel(z);r.vx=canal.vx;r.vz=canal.vz;return r
 }
 if(inReservoir(x,z)){
    const r=flowSlots[slotIndex++&31];r.h=pool;r.vx=r.vz=0;return r
 }
 if(!flooding||x<=-98||x>=98||z<DZ-60||z>DZ+80)return BankFlow.at(x,z)||silentFlow;
 const X=x+98,Z=z-DZ+60,i=floor(X),j=floor(Z),k=j*NX+i,g=k+NX;
 const u=X-i,v=Z-j,a=(1-u)*(1-v),b=u*(1-v),c=(1-u)*v,d=u*v;
 const A=a*H2O[k],B=b*H2O[k+1],C=c*H2O[g],D=d*H2O[g+1],h=A+B+C+D;
 if(h<.019)return BankFlow.at(x,z)||silentFlow;
 const w=flowSlots[slotIndex++&31],inv=1/max(.09,h);
 w.h=max(0,h+(A*min(.19,bed[k])+B*min(.19,bed[k+1])+C*min(.19,bed[g])+D*min(.19,bed[g+1]))/h);
 w.vx=(A*speedX[k]+B*speedX[k+1]+C*speedX[g]+D*speedX[g+1])*inv;
 w.vz=(A*speedZ[k]+B*speedZ[k+1]+C*speedZ[g]+D*speedZ[g+1])*inv;
 return w
}
function rebuildBed(){
 bedDirty=false;
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){
   let x=i-98,z=j+DZ-60;bed[i+j*NX]=max(-.69,groundAt(x+.025,z+.025));
 }
 region(0,DZ+10,100,o=>{
   if(o.dead||o.falling||!o.solid||o.type==='pave'||o.y-o.h/2>2.15)return;
   let top=o.y+o.h/2;
   if(top<.5||o.type==='pole'||o.type==='cone'||o.type==='tree')return;
   const left=round(o.x+98-o.w*.5+.17),right=round(o.x+98+o.w*.5-.17),a=round(o.z-DZ+60-o.d*.5+.17),d=round(o.z-DZ+60+o.d*.5-.17);
   for(let j=max(0,a);j<=min(NZ-1,d);j++)for(let i=max(0,left);i<=min(NX-1,right);i++){
     let k=i+j*NX;bed[k]=max(bed[k],min(top,6.2));
   }
 });
}
const oceanVS=`
attribute vec3 wave;varying vec3 v,info;
uniform float clock;
void main(){
 v=position;info=wave;
 // Only cut-bank patches encode their speed below -10. Neighbouring vertices
 // use the same world-space wave phase even across two different chunks.
 if(wave.z < -10.){
   info.z=-wave.z-10.;
   float s=sin(dot(v.xz,vec2(.79,.38))-clock*2.06);
   float t=sin(dot(v.xz,vec2(-.51,.88))+clock*1.47);
   v.y+=(.012+.021*info.y)*(s+.53*t);
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
}
`;
const oceanFS=sampleShadow+glnoise+`
varying vec3 v,info;uniform sampler2D channelMask;uniform float clock,mirrorOn;uniform mat4 mirrorM;uniform sampler2D reflMap;
void main(){
 bool jet=info.y<-.5;
 // River ribbons extend just beyond their banks; clip the overscan so an
 // excavated opening shows the moving inflow, never a suspended water plane.
 if(info.z>10.){
    vec2 uv=vec2((v.x+2120.)/3200.,1.-(v.z+4880.)/6760.);
    if(all(greaterThanEqual(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)))&&texture2D(channelMask,uv).r<=.501)discard;
 }
 if(!jet&&info.x<.022)discard;
 vec3 toView=normalize(cameraPosition-v);
 vec2 p=jet?vec2(v.x*1.31,(v.z-v.y*.49)*.273-clock*3.12):v.xz*vec2(.85,.55)-clock*vec2(.083,.63);
 float q=fb(p*1.83+.46*noise(p*4.));
 float r=noise(p*vec2(2.,5.3)+clock*.38);
 vec3 n=normalize(cross(dFdx(v),dFdy(v)));
 if(n.y<0.)n=-n;
 n=normalize(n+vec3((r-.5)*.24,0.,(q-.47)*.52));
 if(immersion.x>.024&&!jet&&v.y>cameraPosition.y){
   float cosine=max(.0,-dot(n,toView));
   vec3 deep=mix(vec3(.05,.38,.443),vec3(.151,.367,.321),immersion.z);
   vec3 sky=mix(vec3(.204,.373,.415),vec3(.86,.976,.922),cycle.x);
   float d=length(cameraPosition-v);
   float win=smoothstep(.549,.773,cosine+.156*(q-.51));
   vec3 sunD=normalize(vec3(sun.x*.654,.69+sun.y*.39,sun.z*.654)+vec3(q-.51,0.,r-.5)*.22);
   float h=max(.0,dot(-toView,sunD));
   vec3 top=sky*(.458+.616*q+.174*r);
   vec3 shade=deep*(.649+.439*q+.33*noise(v.xz*1.4+clock*.2));
   vec3 rays=mix(shade,top,win)+vec3(1.,.938,.634)*pow(h,21.)*(.246+cycle.x*.575)*q*1.96;
   rays+=vec3(1.,.956,.841)*pow(h,245.)*(.574+q+cycle.x);
   rays+=vec3(.356,.357,.283)*smoothstep(.632,.817,(.69*q+.31*r))*win;
   gl_FragColor=vec4(mix(rays,deep*(.582+.35*cycle.x)*max(.51,1.-immersion.x*.021),smoothstep(6.,31.,d)),.61+.265*win);
   return;
 }
 float fres=pow(1.-max(0.,dot(n,toView)),3.5);
 vec3 reflectDir=reflect(-toView,n);
 float spec=pow(max(dot(reflectDir,sun),0.),80.);
 float speed=info.z>10.?info.z-10.:info.z;
 float froth=.39*q+.31*r+.30*noise(p*3.5+q*6.);
 float foam=jet?smoothstep(.51,.822,froth+.14*info.x):smoothstep(.43,.891,froth*.63+info.y*.33+.129*speed);
 float shade=shadow(v,n);
 vec3 base=mix(vec3(.025,.396,.55),vec3(.11,.715,.766),q*.71+speed*.38);
 if(jet)base=mix(vec3(.046,.436,.61),vec3(.41,.831,.90),q);
 vec3 sight=normalize(v-cameraPosition);
 vec3 reflected=hazeColor(sight);
 base*=ambientColor();
 if(!jet&&mirrorOn>.5&&v.y<6.){
   vec4 t=mirrorM*vec4(v.x,0.,v.z,1.);vec2 coord=t.xy/t.w*.5+.5+n.xz*.18;
   if(min(min(coord.x,coord.y),min(1.-coord.x,1.-coord.y))>.0)reflected=texture2D(reflMap,coord).rgb;
 }
 vec3 c=mix(base,reflected,jet?.055:.19+.58*fres);
 c=mix(c,vec3(.903,.988,1.)*(.38+.62*ambientColor()),foam*(jet?.83:.84));
 c*=.75+.25*shade;c+=mix(vec3(.562,.732,.994),vec3(1.,.935,.75),cycle.x)*spec*.91*shade+cityLight(v)*.425;
 // Broken specular columns on the river, strongest at a grazing angle.
 float distH=length(cameraPosition-v);
 if(shower.x>.02&&!jet&&distH<36.){
   float mark=rainCircles(v.xz,clock)*(1.-smoothstep(12.,36.,distH))*shower.x;
   c+=vec3(.169,.244,.264)*mark;
 }
 if(cycle.z>.04&&!jet&&v.y<1.88&&v.z<1880.&&distH<917.){
   vec2 at=(v.xz+vec2(2120.,4880.))/vec2(3200.,6760.);
   vec2 D=(sight.xz+n.xz*.466)/vec2(3200.,6760.);
   float k=max(.0,(r-.5)*.536+q-.187);
   vec3 light=texture2D(promenade,at+D*(6.7+6.5*k)).rgb*.79+
              texture2D(promenade,at+D*(16.1+18.3*k)).rgb*.629+
              texture2D(promenade,at+D*(32.17+27.35*k)).rgb*.341;
   c+=cycle.z*light*(.246+.739*fres)*(.089+1.377*k*k)*(1.-smoothstep(493.,917.,distH));
   c+=cycle.z*max(vec3(0.),reflected-.315)*min(.62,k*1.25);
 }
 float fog=1.-exp(-distH*.000372-pow(distH*.000608,2.));
 c=mix(c,hazeColor(sight),fog);
 float alpha=mix(.54,.961,smoothstep(.02,.26,info.x));
 if(info.x>1.94&&!jet){float clear=(1.-smoothstep(3.,26.,length(cameraPosition-v)))*clamp(dot(n,toView),.0,1.);alpha-=.527*clear;}
 gl_FragColor=vec4(c,jet?.985:alpha);
}`;
const waterMat=new T.ShaderMaterial({uniforms,vertexShader:oceanVS,fragmentShader:oceanFS,side:T.DoubleSide,transparent:true,depthWrite:true});
waterMat.forceSinglePass=true;
function waterGrid(w,h,sets=1){
 const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(w*h*3*sets),3).setUsage(T.DynamicDrawUsage),aux=new T.BufferAttribute(new Float32Array(w*h*3*sets),3).setUsage(T.DynamicDrawUsage),ids=[];
 for(let k=0;k<sets;k++)for(let j=0;j<h-1;j++)for(let i=0;i<w-1;i++){
   const a=i+j*w+k*w*h;ids.push(a,a+w,a+1,a+1,a+w,a+w+1);
 }
 g.setIndex(ids);g.setAttribute('position',pos);g.setAttribute('wave',aux);
 const m=new T.Mesh(g,waterMat);m.frustumCulled=false;m.renderOrder=2;
 scene.add(m);fxLayers.push(m);
 return {m,pos,aux,g,w,h,sets}
}
// One closed tube per disjoint opening, up to five openings per vertical strip.
const flood=waterGrid(NX,NZ),weir=waterGrid(62,56),spill=waterGrid(17,28,105);
const basinPulse=new Float32Array(NN),damFace=DZ-59.74;
let driedAt=0,flowStops=0,flowRadius=44,flowRows=32;
function clearFlow(){
 BankFlow.reset();
 flooding=false;bedDirty=true;pool=17.94;out=0;flowPeak=0;wetCells=0;floodTimer=0;
 driedAt=flowStops=0;flowRadius=44;flowRows=32;
 for(let a of [H2O,bed,fluxX,fluxZ,speedX,speedZ,mist,basinPulse])a.fill(0);
 flood.g.setDrawRange(0,0);spill.g.setDrawRange(0,0);
 for(const o of sectors){o.a=[];o.jets=[];o.age=0}
 for(let j=0;j<weir.h;j++){
    const b=lakeStrip(max(0,j-1));
    for(let i=0;i<weir.w;i++){
       const k=i+j*weir.w;
       const bank=!j||i===0||i===weir.w-1;
       weir.pos.setXYZ(k,b.x+(clamp(i-1,0,59)/59-.5)*b.w,bank?-.31:pool,b.z);weir.aux.setXYZ(k,4,0,0)
    }
 }
 weir.pos.needsUpdate=weir.aux.needsUpdate=true;
 StreamEffects.reset()
}
function flowPorts(dt=0){
 out=0;
 for(const o of sectors){
   let start=-1,live=0;
   for(let l=0;l<=9;l++){
     if(l<9&&o.holes.has(l)&&l*2.13<pool-.13){
        if(start<0)start=l;
        continue
     }
     if(start<0)continue;
     const lo=start*2.13+.12,hi=min(pool,l*2.13-.06),depth=hi-lo;
     if(depth<.013){start=-1;continue}
     const head=pool-(hi+lo)*.5,vel=5.9+sqrt(max(0,head)*9.8);
     const a=o.jets[start]||(o.jets[start]={age:0,i:o.i,x:o.x,seed:o.i*4.91+start*3.63});
     const fresh=a.age<=.001&&dt>0;a.age=min(o.age,a.age+dt);
     a.lo=lo;a.hi=hi;a.depth=depth;a.vel=vel;
     a.rate=.613*(5.9*depth+2.087*(pow(max(0,pool-lo),1.5)-pow(max(0,pool-hi),1.5)));
     // The receiving water shortens the free jet. Follow the pool level
     // gradually to avoid switching landing cells at each simulation step.
     const run=vel*sqrt(hi/8.23);
     const level=H2O[waterKey(o.x,damFace+(a.run||run))];
     let target=run*sqrt(1-min(.46,.72*level/hi));
     // Stop a low jet at the upstream face of a container or fresh wall.
     for(let s=1.13;s<target;s+=.782){
        const g=bed[waterKey(o.x,damFace+s)];
        if(g<1.96)continue;
        const u=s/target,bottom=hi*(1-u*u)-depth*(1-.19*u)+.28*u;
        if(bottom<=g+.071){target=max(1.84,s-.51);break}
     }
     a.run=a.age<.07?target:a.run+(target-a.run)*min(1,dt*5.2);
     a.reach=min(a.age*vel,a.run);a.impulse=clamp((a.reach/a.run-.69)*3.3);
     a.energy=min(1.26,.18+a.rate/28);
     if(fresh)StreamEffects.shed(a);
     o.a[live++]=a;out+=a.rate;start=-1
   }
   for(const a of o.jets)if(a&&!o.holes.has(round(a.lo/2.13))){a.age=0;a.run=0}
   o.a.length=live
 }
}
// A compact elliptical kernel integrates to the opening's discharge. Its
// momentum is injected in the same direction that pushes objects downstream.
function feedCurrent(a,dt){
 if(a.impulse<=.001)return;
 const x=a.x,z=damFace+a.run*.955,i=round(x)+98,j=round(z-DZ)+60;
 const dx=i-98-x,dz=j+DZ-60-z;
 const time=a.age-a.run/a.vel;
 const pulse=.95+.16*sin(time*7.53+a.seed)+.082*sin(time*13.84-a.seed)+.42*max(0,1-time*.93);
 let norm=0;
 for(let v=-2;v<=2;v++)for(let u=-3;u<=3;u++){
    const k=i+u+NX*(j+v);if(k<0||bed[k]>2)continue;
    const w=max(0,1-(u+dx)**2*.085-(v+dz)**2*.16);
    norm+=w
 }
 if(norm<.01)return;
 const mass=dt*a.rate*a.impulse/norm;
 for(let v=-2;v<=2;v++)for(let u=-3;u<=3;u++){
    const k=i+u+NX*(j+v);if(k<0||bed[k]>2)continue;
    const weight=max(0,1-(u+dx)**2*.085-(v+dz)**2*.16);
    if(weight===0)continue;
    const amount=weight*mass;
    H2O[k]+=amount;
    fluxZ[k]+=amount*(a.vel*.81+1.28*(v+dz))*pulse;
    fluxX[k]+=amount*(u+dx+.5)*1.87*pulse;
    mist[k]=max(mist[k],weight*.96);
    basinPulse[k]=max(basinPulse[k],min(1,weight*a.energy*pulse*1.27))
 }
}
function simulateFlow(dt){
 BankFlow.tick(dt);
 if(!flooding&&stats.holes===driedAt)return;
 flooding=true;
 if(bedDirty)rebuildBed();
 StreamEffects.buoyancy(dt);
 floodTimer+=dt;
 const step=1/40;
 while(floodTimer>=step){
  floodTimer-=step;
  for(const o of sectors)if(o.holes.size)o.age+=step;
  flowPorts(step);
  for(const o of sectors)for(const port of o.a)feedCurrent(port,step);
  pool=max(0,pool-step*out/4037);
  flowStops=out>.001?0:flowStops+step;
  const d=step*15,drag=1-step*.73;
  const fade=.99982-step*min(.485,max(0,flowStops-.27)*.062);
  const shrink=step*(.00042+.0041*min(1,flowStops*.4));
  const left=98-flowRadius,right=98+flowRadius;
  for(let j=0;j<flowRows;j++)for(let i=left;i<=right;i++){
   const k=j*NX+i,h=H2O[k],y=bed[k]+h;
   let v=0;
   if(i<NX-1){
    const n=k+1,m=H2O[n],dy=y-bed[n]-m;
    if(h>.00001||m>.00001){
     v=(fluxX[k]+d*clamp(dy,-2.7,2.7)*min(4.3,dy>0?h:m))*drag;
     v=clamp(v,-8*m,8*h)
    }
   }
   fluxX[k]=v;v=0;
   if(j<NZ-1){
    const n=k+NX,m=H2O[n],dy=y-bed[n]-m;
    if(h>.00001||m>.00001){
     v=(fluxZ[k]+d*clamp(dy,-2.7,2.7)*min(4.3,dy>0?h:m)+step*h*(h>.08?1.17:.24))*drag;
     v=clamp(v,-7.25*m,12*h)
    }
   }
   fluxZ[k]=v
  }
  let wet=0,alive=false,width=44,rows=32;
  for(let j=0;j<flowRows;j++)for(let i=left;i<=right;i++){
   const k=j*NX+i,px=i>0?fluxX[k-1]:0,pz=j>0?fluxZ[k-NX]:0,a=fluxX[k],b=fluxZ[k];
   const old=H2O[k];
   if(old===0&&px===0&&pz===0&&a===0&&b===0)continue;
   const newH=old+step*(px+pz-a-b);
   const edge=min(i,NX-1-i,NZ-1-j);
   const drain=edge<6?fade-.00718*(6-edge)**2:fade;
   const h=H2O[k]=clamp(newH*drain-shrink,0,6.5);
   if(h>.065)wet++;
   if(h>.006)alive=true;
   if(h>0){width=max(width,abs(i-98)+2);rows=max(rows,j+3)}
   const inv=.5/max(.13,h);
   const vx=speedX[k]=clamp((px+a)*inv,-8,8),vz=speedZ[k]=clamp((pz+b)*inv,-8,12);
   basinPulse[k]=h>.01?basinPulse[k]*.904:0;
   mist[k]=h>.004?min(1,max(0,mist[k]-step*.91,abs(old-h)*3.37+.006*(vx*vx+vz*vz))):0
  }
  flowRadius=min(98,width);flowRows=min(NZ,rows);
  wetCells=wet;flowPeak=max(wet,flowPeak);
  if(flowStops>.4&&!alive){
     // A repaired wall retains its water level and challenge statistics.
     // Sleep until the next edit reopens a column.
     flooding=false;driedAt=stats.holes;floodTimer=0;wetCells=0;flowStops=0;
     for(const a of [H2O,fluxX,fluxZ,speedX,speedZ,mist,basinPulse])a.fill(0);
     flood.g.setDrawRange(0,0);spill.g.setDrawRange(0,0);
     break
  }
 }
}
function drawFlow(){
 BankFlow.draw();
 drawBay();
 if(camera.position.z<DZ+970){
    const p=weir.pos.array;
    const row=weir.w*3;
    for(let j=row;j<p.length;j+=row)for(let i=j+3;i<j+row-3;i+=3){
       p[i+1]=pool+.048*sin(.37*p[i]+.19*p[i+2]+sim*1.62)+.027*cos(.091*p[i]-.23*p[i+2]-sim*2.57)
    }
    weir.pos.needsUpdate=true
 }
 StreamEffects.draw()
}

