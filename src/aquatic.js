// The submerged channel is cut from the same 2 m columns as the rest of the map.
function riverBed(x,z){
 if(x> -740&&x< -529&&z< -1800){let level=tunnelLevel(x,z,19.9);if(level!=null)return level-1.17}
 if(!isRiver(x,z))return -1.11;
 const d=(x,z)=>isRiver(x,z)?1:0;
 let k=0;
 for(const n of [2,4,6.5,8.75]){
   if(!d(x+n,z)||!d(x-n,z)||!d(x,z+n)||!d(x,z-n))break;
   k++
 }
 return -.5*round(5.37+1.85*k+.46*sin(z*.27)+.35*sin(x*.444+z*.056))
}
function seabed(x,z){
 const r=clamp((z-seaStart)/68);
 const raw=-3.97-9.92*r+.79*sin(z*.23+x*.27)+.39*cos(x*.47-z*.29)+.21*sin(z*.8+x*.53)+.81*r*cos(z*.116-x*.074);
 return typeof CoastLife!=='undefined'&&CoastLife.shelf?CoastLife.shelf(x,z,raw):raw
}
const diveState={next:0,entered:0,seaX:0,seaZ:0,immersed:false,fish:[],food:[],reefs:[],bubbles:[],tx:1e4,tz:1e4,focus:null};
const tide=uniforms.immersion={value:new T.Vector4(0,0,0,0)};
const deepSea=(()=>{
 const N=53,h=2.12,geo=new T.BufferGeometry(),idx=[];
 const coords=new T.BufferAttribute(new Float32Array(N*N*3),3);coords.setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',coords);
 for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){
   let x=j*N+i;idx.push(x,x+N,x+1,x+1,x+N,x+N+1)
 }
 geo.setIndex(idx);
 const mat=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`varying vec3 toBed;void main(){
   toBed=position-cameraPosition;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*toBed,1.);
 }`,fragmentShader:sampleShadow+glnoise+`varying vec3 toBed;uniform float clock;
 void main(){
  vec3 norm=normalize(cross(dFdx(toBed),dFdy(toBed)));if(norm.y<0.)norm=-norm;
  vec3 q=toBed+cameraPosition;
  if(q.z<287.95)discard;
  float d=length(toBed);vec3 rd=toBed/max(d,.01);
  vec2 pt=q.xz;float grain=hash(floor(pt*13.72));
  float swell=noise(pt*.54)+noise(pt*2.41)*.53;
  vec3 sand=mix(vec3(.418,.342,.243),vec3(.937,.877,.737),grain*.3+.34*swell);
  float seam=sin(13.*(pt.y-.518*pt.x)+swell*2.9);
  sand*=ambientColor()*.79+sunColor()*max(0.,dot(sun,norm))*(.42+.197*seam);
  gl_FragColor=vec4(underwater(sand,q,rd,d,clock),1.);
 }`});
 const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;scene.add(mesh);fxLayers.push(mesh);
 let lastx=-1024,lastz=-1024;
 return function(x,z,enabled){
   geo.setDrawRange(0,enabled?idx.length:0);
   if(!enabled)return;
   const ix=round(x/(h*4))*4,iz=round(z/(h*4))*4;
   if(ix===lastx&&iz===lastz)return;
   lastx=ix;lastz=iz;
   for(let i=0;i<N;i++)for(let j=0;j<N;j++){
      let X=(ix+i-26)*h,Z=(iz+j-26)*h;coords.setXYZ(j*N+i,X,seabed(X,Z)-.086,Z)
   }
   coords.needsUpdate=true
 }
})();
const shaftMesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 transparent:true,depthTest:false,depthWrite:false,uniforms,
 vertexShader:`varying vec2 tex;varying vec3 ray;
 void main(){tex=uv;vec3 a=vec3(position.x/projectionMatrix[0][0],position.y/projectionMatrix[1][1],-1.);
 ray=(vec4(a,0.)*viewMatrix).xyz;gl_Position=vec4(position.xy,.01,1.);}`,
 fragmentShader:glnoise+`varying vec2 tex;varying vec3 ray;uniform float clock;uniform vec4 immersion,cycle;uniform vec3 sun;
 void main(){
  vec3 dir=normalize(ray);
  float d=immersion.x;
  vec2 uv=tex-.5;
  float opp=dot(dir,sun);
  vec3 raySun=normalize(vec3(sun.x*.68,.849+.28*sun.y,sun.z*.68));
  vec3 a=cross(dir,raySun);float theta=atan(a.x,a.z);
  float band=dir.x*2.+dir.z*5.+theta*16.+clock*.31;
  float ca=noise(vec2(band,clock*.44))*.46+noise(vec2(band*3.02,clock*.137))*.39+noise(vec2(band*11.17,clock*.36))*.15;
  float spread=smoothstep(.025,.29,length(a));
  float rays=mix(.22,smoothstep(.38,.831,ca),spread)*(.097+.176*pow(max(0.,dot(raySun,dir)),3.))*cycle.x;
  float vignette=smoothstep(.084,.425,dot(uv,uv));
  float density=(.024+.09*vignette+.034*min(1.,d*.45));
  vec3 shade=mix(vec3(.04,.381,.501),vec3(.087,.41,.326),immersion.z);
  vec3 light=(.744+.25*cycle.x)*vec3(.822,.981,.879);
  vec3 filtered=mix(shade,light,rays/(rays+density));
  float ripple=sin(tex.x*16.+clock*4.)*.23+sin(tex.x*35.+clock*2.7)*.11;
  // The refracted sky occupies a cone with a 48.6 degree half-angle.
  // Vary the local surface normal instead of pinning a halo to the HUD.
  vec2 meet=dir.xz*(.6+d)/max(.22,dir.y)+cameraPosition.xz;
  float slope=.016*sin(meet.x*2.21+meet.y*.72+clock*1.53)+.013*cos(meet.y*3.7-clock*2.1);
  float angle=dir.y+slope;
  float cone=smoothstep(.61,.7,angle),lip=1.-smoothstep(.002,.044,abs(angle-.661));
  float windowLight=(cone*.19+lip*.25)*(.16+.84*cycle.x)*exp(-d*.093);
  filtered=mix(filtered,vec3(.72,.94,1.),windowLight);
  float rim=1.-smoothstep(.002,.022,abs(dir.y-.15-1.92*d-.21*ripple));
  float edge=1.-smoothstep(.012,.37,d);
  gl_FragColor=vec4(filtered,min(.49,density+rays+windowLight*.61+.27*rim*edge)*smoothstep(.0,.173,d));
 }`
}));
shaftMesh.renderOrder=81;shaftMesh.frustumCulled=false;scene.add(shaftMesh);fxLayers.push(shaftMesh);
const fishTones=[[0xffad44,0xfff1bf,0xd8531f],[0x436777,0xaff2eb,0x203f62],[0xf6774d,0xfff1df,0xf4eee1],[0x059a98,0xafffbf,0xffbc37],[0x4574e3,0x77d3fc,0xf6d94a]];
const seaRandom=(i,j)=>{let a=Math.imul((i|0)^Math.imul(j|0,476749),75872831);a=Math.imul(a^(a>>>16),1274126177);return ((a^(a>>>16))>>>0)/4294967296};
function swimmingHint(){
 const en=window.parkLanguage.en;
 // Report the swimmer's depth, not that of a raised chase camera.
 const d=max(0,currentAt(player.x,player.z).h-player.y-1.015);
 const label=d<.085?(en?'Surface':'水面'):(en?'Depth ':'潜深 ')+d.toFixed(1)+' m';
 const free=canFreeFly();
 if(touchUI&&!padActive)return label+(d<.085?(en?' · Rise at shore':' · 近岸上浮'):(en?' · Release to hover':' · 松开悬停'))+(free?(en?' · Tap Rise twice to fly':' · 双击上浮起飞'):'');
 // Brackets keep the pad's X button distinct from the keyboard X
 // shortcut, which PadHud normally translates to the right stick.
 if(padActive)return label+(en?' · [B] Dive  [X] Rise':'　[B] 下潜　[X] 上浮')+(free?(en?'  Double [X] to fly':'　双击 [X] 起飞'):'');
 const lift=free?(en?'  Double Space to fly':'　双击空格起飞'):'';
 if(d<.085)return label+(en?' · C dive  Space at shore':'　C 下潜　近岸空格上岸')+lift;
 return label+(en?' · C dive  Space rise  Release to hover':'　C 下潜　空格上浮　松开悬停')+lift
}
function resetDiving(){
 const v=diveState;
 v.fish.length=v.food.length=v.reefs.length=v.bubbles.length=0;v.next=v.entered=0;v.tx=v.tz=1e4;v.immersed=false;
 tide.value.set(0,0,0,0)
}
function seedShoal(who){
 const x=who.x,z=who.z,D=diveState;
 const total=budget.fish;
 // Refresh only the local animal population. Pools are bounded and independent of the combat RNG.
 for(let i=D.fish.length-1;i>=0;i--)if(D.fish[i].dead||(D.fish[i].x-x)**2+(D.fish[i].z-z)**2>26**2)D.fish.splice(i,1);
 if(who.y>21||CDTerrain.tubeView()||!CDTerrain.plain(x,z)&&x<west&&z<seaStart-25)return;
 if(D.fish.length>=total)return;
 let index=floor(sim*3.7)+round(x*7)+round(z*1.21);
 for(let i=0;i<62&&D.fish.length<total;i++){
    let a=2.399*i+index,l=1.6+18*sqrt(i/62),X=x+l*sin(a),Z=z-l*cos(a);
    if(!CDTerrain.inBounds(X,Z,.4)||!overWater(X,Z))continue;
    if(groundAt(X,Z)>-2.9)continue;
    if(D.fish.some(p=>(p.x-X)**2+(p.z-Z)**2<9.61))continue;
    let k=index+i*31,count=2+floor(seaRandom(k,5)*4),mode=floor(seaRandom(k,7)*(Z>=seaStart?5:3));
    let depth=.39+seaRandom(k,8)*min(2.25,abs(groundAt(X,Z))*.54);
    if(Z>seaStart+22&&i%3)depth+=seaRandom(k,11)*6.1;
    for(let j=0;j<count&&D.fish.length<total;j++){
      const x1=X+seaRandom(k,j)*2-1,y1=Z+seaRandom(k,j+6)*1.98-.74;
      const h=groundAt(x1,y1);
      if(h> -2.29||!overWater(x1,y1))continue;
      const surface=currentAt(x1,y1).h;
      if(surface-h<1.3)continue;
      D.fish.push({x:x1,y:max(h+.55,surface-depth-.23*j),z:y1,a:a+j*.11,k:k+j,
         ax:X,az:Z,depth:depth+.233*j,t:seaRandom(k+j,9)*TAU,pace:.653+.47*seaRandom(k,j+2),
         size:.6+seaRandom(k,j+78)*.634,style:mode,scare:0,dead:false})
    }
 }
}
function driftBubbles(x,y,z,m=4,scale=1){
 for(let j=0;j<m&&diveState.bubbles.length<151;j++){
   const k=diveState.bubbles.length,offset=seaRandom(k,floor(sim*5))*TAU,r=(.1+.51*seaRandom(k,j))*scale;
   diveState.bubbles.push({x:x+sin(offset)*r,y:y-.21*seaRandom(k,j+3),z:z+cos(offset)*r,
                            r:(.032+.11*seaRandom(k,j+1))*scale,b:.58+1.22*seaRandom(k,j+6),a:offset,t:0})
 }
}
function freshFishResult(m){
 const a=diveState.food,i=a.findIndex(f=>f.source?.seq===m.seq&&f.source.index===m.index);
 if(i<0)return;
 if(m.result==='full'){a[i].retry=a[i].t+1.6;return}
 a.splice(i,1);
 if(m.result==='taken'){
   if(m.heal){guard.pickup='鲜鱼　生命 +'+m.heal;guard.pickFor=1.19}
   sfx('chime',.39)
 }
}
function tickDiving(t){
 const D=diveState,o=vehicle||player;
 if(!o||!guard)return;
 if(sim>=D.next||abs(o.x-D.seaX)+abs(o.z-D.seaZ)>11){
    D.next=sim+.69;D.seaX=o.x;D.seaZ=o.z;seedShoal(o)
 }
 for(let f of D.fish){
   if(f.dead)continue;
   f.t+=t;f.scare=max(0,f.scare-t);
   const dx=f.ax-f.x,dz=f.az-f.z,w=dx*dx+dz*dz;
   let a=w>9.81?atan2(dx,-dz):f.a+.352*sin(f.t*1.7+f.k)+.235;
   if(f.scare>0)a=f.a;
   const len=f.pace*t*(f.scare>0?3.71:1);
   f.a+=ang(f.a,a)*min(1,t*2.52);
   const x=f.x+sin(f.a)*len,z=f.z-cos(f.a)*len,h=groundAt(x,z);
   const surface=currentAt(x,z).h;
   if(!overWater(x,z)||h> -1.89||h>f.y-.12||surface-h<.95||f.y>surface-.11){f.a+=PI*.97;f.scare=.581;continue}
   f.x=x;f.z=z;f.y=min(surface-.17,damp(f.y,max(h+.37,surface-f.depth+.167*sin(f.t*2.21)),2.1,t))
 }
 for(let i=D.bubbles.length-1;i>=0;i--){
   const b=D.bubbles[i];b.y+=b.b*t;b.a+=t*4.26;b.t+=t;
   if(b.t>7||b.y>=currentAt(b.x,b.z).h-.05)D.bubbles.splice(i,1)
 }
 if(player.swim&&!vehicle){
   const h=currentAt(o.x,o.z).h,stroke=o.swimPhase||0,side=stroke<PI?1:-1;
   const x=o.x+.71*sin(o.a)+side*.285*cos(o.a),z=o.z-.71*cos(o.a)+side*.285*sin(o.a);
   if(h-o.y>1.19&&sim>D.entered){
     D.entered=sim+.82-.23*(o.swimDrive||0);
     driftBubbles(x,o.y+.91,z,3,.43)
   }
   if(h-o.y<1.03&&o.swimDrive>.36&&side!==o.swimSide&&o.vy<1.6){
     ring(V(x,h+.027,z),.51+.19*o.swimDrive,0xbbeaf1,.43);sfx('splash',.12+.145*o.swimDrive)
   }
   o.swimSide=side
 }
 for(let i=D.food.length-1;i>=0;i--){
   const f=D.food[i];
   const d=blip(f,o),dist=hypot(d,o.y+1-f.y);
   f.t+=t;
   if(f.t>48||d>116){D.food.splice(i,1);continue}
   if(f.t<f.retry)continue;
   if(dist<12.1&&guard.hp>=guard.maxHP&&!Pack.canGain(guard,'meal-0',false)){
     if(dist<3.45){Pack.canGain(guard,'meal-0');f.retry=f.t+1.55}
     continue
   }
   if(f.t>.331&&dist<12.1&&o.y<5){
     const k=1-exp(-t*(dist>7?3.32:8));
     f.x=mix(f.x,o.x,k);f.y=mix(f.y,o.y+.81,k);f.z=mix(f.z,o.z,k)
   }else f.y=min(currentAt(f.x,f.z).h+.19,f.y+t*2.29);
   if(dist<1.55&&f.t>.33){
     if(Online.active){
       if(f.source&&Online.send({t:'field.fresh',...f.source}))f.retry=f.t+4;
       else f.retry=f.t+.9;
       continue
     }
     const g=guard;
     const healed=plusLife(g,9,f.z>=seaStart?'海味':'江鲜');
     if(!healed){
       if(!addSnacks(1,g))continue;
       g.pickup='鱼干 × '+g.fishMeals+'　受伤后自动食用';g.pickFor=1.76
     }
     else{g.pickup='鲜鱼　生命 +'+healed;g.pickFor=1.19}
     D.food.splice(i,1);
     sfx('chime',.39)
   }
 }
 const g=guard;
 if(g.fishMeals>0&&g.hp>0&&g.hp<=g.maxHP-5&&g.time>=(g.snackAt||0)&&g.time>g.lastHit+1.71){
   g.snackAt=g.time+1.95;
   if(Online.active)Online.send({t:'field.snack',rev:g.fishRev});
   else{g.fishMeals--;plusLife(g,9,'鱼干');Pack.refresh(g);sfx('chime',.36)}
 }
}
function scareSchool(p,r,primary){
 let count=0;
 for(const f of diveState.fish){
   if(f.dead)continue;
   const dx=f.x-p.x,dz=f.z-p.z,d=dx*dx+dz*dz+(p.y-f.y)**2;
   if(f===primary||d<r*r){
     f.dead=true;count++;
     if(count<=3&&diveState.food.length<18&&!Online.arena&&(!Online.active||FieldNet.localShot)){
       const {x,y,z}=f,source=Online.active?{x,y,z,seq:FieldNet.localShot,index:count-1}:null;
       diveState.food.push({x,y,z,t:0,a:f.a,style:f.style,source})
     }
     driftBubbles(f.x,f.y,f.z,6)
   }else if(d<(r+6.72)**2){
     f.a=atan2(dx,-dz);f.scare=1.47
   }
 }
 if(count&&guard){
   diveState.next=max(diveState.next,sim+(count>2?11:3));
   const prize=min(3,count);guard.catches=(guard.catches||0)+prize;
   hitTick=now+.164;
   floatLabel({x:p.x,y:max(p.y+.3,.28),z:p.z},'鲜鱼 ×'+prize,'#a1ffd8',1.4);
   if(!guard.fishHelp){guard.fishHelp=true;toast('靠近鲜鱼可恢复 9 生命　满血时制成鱼干',3.14)}
 }
 return count
}
function splashCatch(p,r){
 if(p.y>r+1||p.y< -16||p.z<seaStart-30&&p.x<west&&!CDTerrain.plain(p.x,p.z))return;
 if(CDRoads.inTube(p.x,p.y,p.z))return;
 if(scareSchool(p,r*.953,null)||r>1.45&&overWater(p.x,p.z)){
   const z=p.z,x=p.x;let n=min(45,ceil(7+r*4));
   const h=currentAt(x,z).h,o=V(x,h+.04,z);ring(o,1.8*r,0xbff7ff,.433);
   for(let i=0;i<n;i++){
     const s=i*2.39,k=seaRandom(i,n),a=r*(.013+.145*k);
     smoke(x+a*sin(s),h+.03,z+a*cos(s),3.23*k*sin(s),1.35+seaRandom(i+2,n)*6.27,k*4.33*cos(s),.46+k*.873,.39+.63*k,k<.35?0x65c8ef:0xc2ecf3,.65)
   }
   sfx('splash',.73)
 }
}
function catchOnRay(o,d,limit,a,emit){
 if(CDTerrain.tubeView())return false;
 let p=null,near=limit;
 for(const f of diveState.fish){
   if(f.dead)continue;
   const x=f.x-o.x,y=f.y-o.y,z=f.z-o.z,k=d.x*x+d.y*y+d.z*z;
   if(k<.09||k>near||k>52)continue;
   const r=.34*f.size+.092+min(.17,.007*k);
   if(x*x+y*y+z*z-k*k<r*r){near=k;p=f}
 }
 if(!p)return false;
 const target=V(p.x,p.y,p.z);
 trace(emit,target,a.color,.106,.038);scareSchool(p,.03,p);
 sfx('splash',.47);return true
}
function drawFish(x,y,z,a,size,style,t,meal=false){
 const [body,bell,flap]=fishTones[style];
 trs(localFrame,x,y,z,size,size,size,-a,meal?.12:.076*cos(t*5.91),meal?HPI:0);
 const flip=sin(t*10.43);
 model(localFrame,0,0,0,.163,.246,.589,body);
 model(localFrame,0,-.074,-.21,.179,.101,.303,bell);
 model(localFrame,0,.136,.057,.066,.099,.281,flap,0,0,-.31);
 model(localFrame,flip*.071,-.014,.31,.063,.199,.216,flap,0,flip*.66,.19);
 model(localFrame,flip*.123,.014,.422,.039,.292,.106,flap,0,flip*.86,.17);
 model(localFrame,0,.048,-.205,.184,.053,.06,0x081b26);
 if(style===2)model(localFrame,0,.006,.107,.182,.244,.071,0xfffaef);
 if(meal){billboard(x,y,z,1.24,0x68ffbe,.697,3);model(localFrame,0,0,0,.213,.313,.085,0x9fffb8,7)}
}
function paintReef(p){
 const D=diveState,x0=floor(p.x/3),z0=floor(p.z/3);
 if(x0!==D.tx||z0!==D.tz){
   D.reefs.length=0;D.tx=x0;D.tz=z0;
   for(let j=z0-8;j<=z0+8;j++)for(let i=x0-8;i<=x0+8;i++){
     const n=seaRandom(i,j);if(n<.177)continue;
     const x=i*3+2.8*seaRandom(i,j+1723),z=j*3+seaRandom(i-2167,j)*2.877;
     if(!overWater(x,z))continue;
     const y=groundAt(x,z);if(y> -1.9)continue;
     D.reefs.push({x,z,y,n,k:seaRandom(i+31,j-14),seed:i*589+j*59})
   }
 }
 const side=tide.value.x>.012;
 for(const b of D.reefs){
   const {x,y,z,n,k}=b,d=(x-p.x)**2+(z-p.z)**2;
   if(d>(side?572:138))continue;
   if(k<.48||k>.917){
     const w=.352+1.16*n;
     loose.add(trs(m1,x,y+.092,z,1.251*w,(.42+.53*k)*w,.962*w,n*9,n*.58,k*.281),k<.18?0x696d55:0x666e76,0);
     if(n>.63)loose.add(trs(m1,x+.43,y+.043,z+.176,w*.69,w*.44,w*.493,n*4,.17,.14),0x596263)
   }
   if(k<.29)continue;
   const count=d>147?2:d>52?3:6;
   for(let i=0;i<count;i++){
     let h=min(-y-.446,(.583+n*1.34)*(.456+seaRandom(b.seed,i)*.66)),a=i*2.39+n*8,
     sway=.197*sin(sim*1.84+a)+.13*cos(sim*.774+x*.525);
     const s=sin(a),c=cos(a);
     dyn.add(trs(m1,x+.18*s,y+.271*h,z+.16*c,.085,h*.638,.047,-a,.187+sway,.14*s),n>.42?0x41703f:0x368270);
     if(d<209){
       dyn.add(trs(m1,x+.18*s+.206*h*(sway+.14),y+.76*h,z+.16*c+.083*h*c,.071,h*.526,.027,-a,.268+sway,.26*s),n>.42?0x77a643:0x5aa758)
     }
   }
 }
}
function diveView(){
 const D=diveState,p=camera.position;
 if(CDTerrain.tubeView()){
   // The channel is above this tunnel. No immersion, wake, fish or
   // splashes can appear through the liner.
   D.immersed=false;tide.value.set(0,0,0,0);shaftMesh.geometry.setDrawRange(0,0);
   deepSea(p.x,p.z,false);return
 }
 const water=currentAt(p.x,p.z),h=water.h,d=(h>.014||overWater(p.x,p.z))?clamp(h-p.y,0,31):0;
 const active=d>.019;
 const fresh=p.z<seaStart&&isRiver(p.x,p.z);
 tide.value.set(d,h,fresh?1:0,active?1:0);
 shaftMesh.geometry.setDrawRange(0,active?6:0);
 deepSea(p.x,p.z,p.z>seaStart-67&&p.y<18);
 if(active!==D.immersed){
   D.immersed=active;
   if(guard&&!director){sfx('splash',.614);if(active)driftBubbles(p.x,p.y-.28,p.z,9,.65)}
 }
 if(active){solarFill.intensity=.81;sunHand.intensity=1.011;sunHand.color.setRGB(.39,.866,.912)}
 if(p.y>18)return;
 if(active||overWater(p.x,p.z)||D.fish.length)paintReef(p);
 for(let f of D.fish)if(!f.dead&&blip(f,p)<(active?23.8:20.4))drawFish(f.x,f.y,f.z,f.a,f.size,f.style,f.t);
 for(let f of D.food)if(blip(f,p)<35)drawFish(f.x,f.y+sin(sim*3.84)*.068,f.z,f.a+f.t*1.61,1.267,f.style,.21,true);
 if(!active)return;
 for(let b of D.bubbles)billboard(b.x+.083*cos(b.a),b.y,b.z+.07*sin(b.a),b.r,0xb9edff,.704,4);
 for(let i=0;i<227;i++){
   const n=seaRandom(i,3),x=seaRandom(i,1)*31+sin(sim*.612+n*5)*.371,z=seaRandom(i,2)*31,y=seaRandom(i,4)*21+sim*.14;
   let X=x+31*round((p.x-x)/31),Y=y+21*round((p.y-y)/21),Z=z+31*round((p.z-z)/31);
   if(Y>h-.06||Y< -14||!overWater(X,Z))continue;
   billboard(X,Y,Z,.018+n*.049,n>.27?0xfffbd1:0x9cffef,.41,5)
 }
}

// A small reserve is shared by river catches and the street challenges.
function addSnacks(n=1,g=guard){
 if(!g)return 0;
 const prev=g.fishMeals||0;
 if(Online.active||n<=0||!Pack.canGain(g,'meal-0'))return 0;
 g.fishMeals=min(9,prev+max(0,floor(n)));
 if(g.fishMeals>prev)Pack.gained(g,'meal-0');
 return g.fishMeals-prev
}

