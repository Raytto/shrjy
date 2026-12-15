// Distant houses keep the street footprint, facade sheet, storey pitch and roofline.
// A mask indexed by original draw handles switches the entire parcel in one frame.
// A damaged plot always reverts to live geometry. No alternate clone in collisions.
const Skyline=(()=>{
 const cap=14000,out=new Uint8Array(65536),list=[],pinned=[];
 const surface=cube.clone(),material=new T.ShaderMaterial({uniforms,vertexShader:sharedVS.replace('meta=detail;', 'meta=detail;if(abs(normal.x)>.5)meta.y*=length(b[2])/max(.05,length(b[0]));'),fragmentShader:sampleShadow+glnoise+`
 uniform float clock;uniform sampler2D facadeMap,extraMap;
 varying vec3 pos,N,tint;varying vec2 st;flat varying vec4 meta;
 void main(){
  vec3 v=pos-cameraPosition;float d=length(v);v/=max(.01,d);
  float id=meta.x,nl=max(.0,dot(sun,N)),f=pow(1.-max(.0,dot(-v,N)),3.);
  vec3 sunShade=ambientColor()*(.751+.16*N.y+.061*N.z)+sunColor()*nl;
  float occlusion=meta.w<0.?1.:mix(.78,1.,smoothstep(.0,.36,st.y));
  float occ=cityCloud(pos,N);
  sunShade-=sunColor()*nl*(1.-occ);
  vec3 c=tint*sunShade;
  if(id>1.&&abs(N.y)<.69){
   float slots=id<128.?8.:19.,i=id-(id<128.?64.:id>=300.?172.:128.);
   vec2 uv=st*meta.yz;
   vec2 p=(vec2(mod(i,slots),slots-1.-floor(i/slots))+fract(uv)*.987+.0065)/slots;
   vec2 dx=dFdx(uv)*.985/slots,dy=dFdy(uv)*.985/slots;
   vec4 col=id<128.?textureGrad(facadeMap,p,dx,dy):textureGrad(extraMap,p,dx,dy);
   c*=col.rgb;
   float glazing=clamp((1.-col.a)*2.7,.0,1.);
   float delta=.14+.27*f;
   vec3 skyTop=mix(vec3(.49,.67,.79),vec3(.16,.255,.352),smoothstep(-.32,.3,v.y));
   c=mix(c,skyTop*mix(.21,1.,cycle.x),glazing*delta);
   if(cycle.z>.001){
     vec2 grid=vec2(dot(pos.xz,vec2(1.,.703))*.289,pos.y*.278);
     float lit=hash(floor(grid));
     float dots=mix(.16,step(.71,lit),1.-smoothstep(900.,1670.,d));
     c+=mix(vec3(.593,.792,1.),vec3(.99,.739,.374),smoothstep(.193,.972,lit))*(.14+.79*glazing)*cycle.z*dots;
   }
  }else if(id>1.){
   c*=vec3(.67,.712,.724);
  }else if(meta.w<0.){
   vec2 seg=pos.xz+vec2(24.*sin(pos.z*.006),32.*sin(pos.x*.0047));
   vec2 cell=seg*vec2(.00518,.00575);
   float patchID=hash(floor(cell));
   float trees=fb(pos.xz*.0149);
   float green=1.-smoothstep(.29,.56,patchID);
   vec2 stp=abs(fract(cell)-.5);
   float lane=min(stp.x,stp.y);
   float alleys=step(.35,patchID)*(1.-smoothstep(.022,.062,lane));
   vec3 tint2=mix(vec3(.99,.935,.85),vec3(.61,.89,.58),green);
   c=mix(c*tint2*(.63+.49*trees+.134*noise(pos.xz*.19)),sunShade*vec3(.281,.327,.35),alleys);
   c+=cycle.z*(.012+.097*alleys*step(.36,noise(pos.xz*.127)));
  }
  c=(c*occlusion-.42)*1.071+.423;
  float fade=1.-exp(-max(0.,d-15.)*.00020-pow(d*.000493,2.));
  c=mix(c,hazeColor(v),fade);
  gl_FragColor=vec4(underwater(c,pos,v,d,clock),1.);
 }`});
 const mesh=new T.InstancedMesh(surface,material,cap);
 mesh.frustumCulled=false;mesh.count=0;scene.add(mesh);fxLayers.push(mesh);
 const meta=new T.InstancedBufferAttribute(new Float32Array(4*cap),4);
 surface.setAttribute('detail',meta);
 const paint=mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*cap),3);
 for(const a of [paint,meta,mesh.instanceMatrix])a.setUsage(T.DynamicDrawUsage);
 let x=1e8,z=x,L=-1,miss=0;
 function box(a,X,Y,Z,w,h,d,rot,c,t=0,u=1,v=1,m=1){
   const matrix=trs(new T.Matrix4(),X,Y,Z,w,h,d,rot);
   a.push({e:matrix.elements,c:col.setHex(c,T.LinearSRGBColorSpace).toArray(),t,u,v,m})
 }
 function body(a,X,Z,H,w,d,r,skin,count,tint,frame,pitch,roof=true){
   const [cols,rows]=skinRepeat[skin]||[6,4],reps=max(1,round(w/pitch))/cols;
   box(a,X,H*.5,Z,w,H,d,r,tint,skin,reps,count/rows);
   if(!roof)return;
   box(a,X,H-.23,Z,w+.526,.581,d+.526,r,frame);
   if(H>17&&w>8&&d>8){
     const lift=min(4,max(1.58,H*.034));
     box(a,X-.17*d*sin(r),H+lift*.5,Z-.17*d*cos(r),min(w*.51,14.58),lift,min(9.41,d*.4),r,0xbec1bd)
   }
 }
 function survey(b){
   const {x:X,z:Z,H,w,d,rot}=b,kind=b.kind;
   if(kind==='frame'&&!b.last&&b.active===b.levels){
     const a=[],code=list.length+1;
     for(let i=0;i<3;i++)for(let j=0;j<3;j++){
       box(a,X+(i-1)*(w*.5-1.593),H*.5,Z+(j-1)*(d*.5-1.593),1.057,H,1.057,0,0xb9b7ae)
     }
     for(let i=1;i<=b.levels;i++)box(a,X,b.step*i-.21,Z,w,.498,d,0,0xb7b7b2);
     if(b.levels>3)box(a,X,H-.5*b.step*min(b.levels-3,4),Z,w+1.35,b.step*min(b.levels-3,4)-.08,d+1.35,0,0x4e7b73);
     list.push({b,code,a,distance:297});
     for(const o of b.all)for(const r of o.draw)if(r.B.plot)r.B.plot[r.k]=code;
     return
   }
   if(!['block','house','parkRing','campusWing','suburb','outer'].includes(kind)||H<7||w<6||d<5||w>130||d>130)return;
   if(/海湾大酒店|蓝润置地广场 · T1|远大购物中心|连廊|古镇|门楼|空中花园|天府五街站|景观廊|看台/.test(b.name))return;
   if(b.last||b.active!==b.levels)return;
   const home=/住宅|云锦|花都|花园|公寓|苑|小区|庭院|青年/.test(b.name);
   let skin=b.tex,tint=b.tint||0xffffff;
   if(!skin||!(skinRepeat[skin])){
      let mass=0;
      for(const o of b.all)if(o.type==='wall')for(const r of o.draw)if(skinRepeat[r.t]){
       let area=max(o.w,o.d)*o.h;if(area>mass){mass=area;skin=r.t;tint=r.c}
      }
      if(!skinRepeat[skin])skin=home?412:184;
   }
   const houses=home||skin===412||skin===413||skin===436||skin===437;
   const count=b.storeys||max(1,round(H/(houses?3.09:4.06)));
   const distance=(kind==='outer'||kind==='suburb'?274:houses?384:kind==='campusWing'?620:451)+min(195,H*.73)+.66*max(w,d);
   const a=[],code=list.length+1;
   if(b.tiles){
      body(a,X,Z,H,w,d,rot,skin,count,tint,b.frame||0xc8cdcd,3.55,false);
      const drop=min(2.5,d*.206);
      box(a,X,H+drop*.217,Z,w+.977,drop*.612,d+.95,rot,b.tiles);
      box(a,X,H+drop*.743,Z,w+.36,drop*.52,d*.476,rot,b.tiles)
   }else body(a,X,Z,H,w,d,rot,skin,count,tint,b.frame||0xc8cdcd,houses?3.58:1.75);
   if(typeof b.skyTrim==='function')b.skyTrim(a,box);
   list.push({b,code,a,distance});
   for(const o of b.all)for(const r of o.draw)if(r.B.plot)r.B.plot[r.k]=code
 }
 function outskirts(){
   // Decorative districts beyond the navigable edge. Deterministic seed, isolated
   // from traffic, combat and map placement. Leave the south horizon open to sea.
   let it=32876421;
   const R=()=>((it=Math.imul(it,1664525)+1013904223|0)>>>0)/4294967296;
   const plot=(X,Z,dir,n)=>{
     const ax=dir?0:1,az=1-ax;
     box(pinned,X,-1.6,Z,dir?3100:5170,2.73,dir?mapH:2640,0,0x739170,0,1,1,-1);
     for(let q=0;q<n;q++){
       const D=dir?east+170+R()*1590:north-210-R()*1550;
       const P=dir?coast-202-R()*(coast-north-310):worldLeft+R()*4270;
       const U=D*az+ax*P,V=P*az+ax*D;
       if(!dir&&(hypot(U,V-north)<523||U>74&&U<577&&V>north-916))continue;
       const w=26+R()*18,d=17+R()*8;
       const a=(R()-.5)*.47,apt=R()<.78,F=floor(10+R()*28);
       const material=apt?(R()<.55?412:413):[182,184,187,186][q%4];
       for(let k=0;k<5;k++){
         let t=k%3-1,z=floor(k/3),x=U+t*(w+37)+z*16,y=V+z*69;
         if(dir&&(x<east+95||y>coast-210))continue;
         const l=F+floor(R()*3);
         body(pinned,x,y,l*(apt?3.12:4.33),w,d,a,material,l,0xffffff,0xc8c8c4,apt?3.6:1.83,false)
       }
     }
   };
   plot(east+1550,(north+coast)*.5,1,290);
   plot(-34,north-1320,0,168);
   if(typeof urbanEdge==='function')urbanEdge((...args)=>box(pinned,...args),R)
 }
 function reset(){
    list.length=pinned.length=0;mesh.count=0;out.fill(0);x=1e8;L=-1;miss=0;
    for(let b of parcels)survey(b);
    outskirts();DistrictLight.reset()
 }
 function follow(){
   const p=camera.position;
   if(abs(x-p.x)<23&&abs(z-p.z)<23&&quality===L)return;
   x=p.x;z=p.z;L=quality;
   let n=0,changed=false;
   const push=r=>{
     if(n>=cap){miss++;return}
     mesh.instanceMatrix.array.set(r.e,16*n);
     paint.array.set(r.c,n*3);meta.setXYZW(n++,r.t,r.u,r.v,r.m)
   };
   const scale=L===0?.721:L===2?1.161:1;
   const cut=L===0?2260:L===2?3120:2810;
   for(const {b,a,distance,code} of list){
     const d=(b.x-x)**2+(b.z-z)**2,D=distance*scale+(out[code]?-18:18);
     const far=(!b.fall&&b.active===b.levels&&!b.last&&d>D*D)?1:0;
     if(out[code]!==far){out[code]=far;changed=true}
     if(far&&d<cut*cut)for(const r of a)push(r)
   }
   for(const r of pinned)if(r.m<0||(r.e[12]-x)**2+(r.e[14]-z)**2<cut*cut)push(r);
   if(changed)for(const B of groups)if(B.plot)B.changed=true;
   mesh.count=n;
   for(const a of [mesh.instanceMatrix,paint,meta]){
     a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true
   }
 }
 return {reset,follow,out,damage(b){if(b){x=1e8;DistrictLight.invalidate()}},stats:()=>[list.length,mesh.count,miss,out.reduce((a,b)=>a+b,0)]}
})();
// A slow second shadow cascade uses one occluder per block. A full street render
// is unnecessary at this resolution. Stagger it independently of the local sun map.
const DistrictLight=(()=>{
 const side=isTouch?1024:2048;
 const wide=new T.WebGLRenderTarget(side,side,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 wide.depthTexture=new T.DepthTexture(side,side,T.UnsignedIntType);
 const space=new T.Scene(),lens=new T.OrthographicCamera(-1280,1280,1280,-1280,1,4641);
 const pieces=new T.InstancedMesh(cube,shadowMat,44000);
 pieces.frustumCulled=false;pieces.count=0;space.add(pieces);
 const texM=M(),m=M(),at=V(),from=V(),cen=V(),gaze=V(),live=[];
 Object.assign(uniforms,{districtDepth:{value:wide.depthTexture},districtSize:{value:side},districtM:{value:texM}});
 let rebuild=true,renew=true,frames=0;
 function reset(){
   live.length=0;
   for(const p of parts)if(p.type==='tree')live.push(p);
   rebuild=renew=true
 }
 function fill(){
    let n=0;
    function shape(x,z,w,d,h,a,y=h/2){
      if(n>=44000)return;
      pieces.setMatrixAt(n++,trs(m,x,y,z,w,h,d,a))
    }
    for(const b of parcels){
      if(b.active<1||b.H<4||b.kind==='bridge'||b.kind==='span'||b.kind==='landmark'||b.kind==='watercolumn'||b.kind==='expoLink')continue;
      const h=b.H*b.active/b.levels;
      if(typeof b.districtShape==='function'){b.districtShape(shape,h);continue}
      if(b.kind==='gallery'){
        for(let j=0;j<7;j++){
          let q=(j-3)/7,H=h*(.73+.27*cos(6.28*q));
          shape(b.x,b.z+b.d*q,b.w*.97,b.d/7,H,b.rot)
        }
      }else if(b.kind==='expo'){
        // Bounding boxes of fan-shaped halls overlap. Keep the shadow inside their fan.
        shape(b.x,b.z,b.w*.797,b.d*.925,h*.96,b.rot)
      }else if(b.kind==='arch'){
         shape(b.x,b.z,b.w,b.d,h,b.rot);
         for(let j=0;j<5;j++){
           let r=(j+.5)/5,ht=min(h,150*pow(1-r,.58));
           shape(b.x,b.z+19+87*r,b.w,17.5,ht,b.rot);
           shape(b.x+19+68*r,b.z,13.6,b.d,ht*.936,b.rot)
         }
      }else shape(b.x,b.z,b.w*.989,b.d*.989,h,b.rot)
    }
    for(let p of live)if(!p.dead&&p.y<18&&p.h>2){
      const w=clamp(p.h*.714,2.45,9.56);
      shape(p.x,p.z,w,w*.98,w*.651,p.x*.57,p.y+p.h*.33)
    }
    pieces.count=n;pieces.instanceMatrix.clearUpdateRanges();pieces.instanceMatrix.addUpdateRange(0,n*16);pieces.instanceMatrix.needsUpdate=true;rebuild=false
 }
 function render(){
   const p=camera.position,dir=camera.getWorldDirection(gaze);
   const dist=round(173+min(379,p.y*.7));
   at.set(round((p.x+dir.x*dist)/80)*80,26,round((p.z+dir.z*dist)/80)*80);
   if(!renew&&from.dot(sunlight)>(quality>0?.99989:.9991)&&cen.distanceToSquared(at)<(quality>0?82000:152000))return;
   if(rebuild)fill();
   frames++;renew=false;from.copy(sunlight);cen.copy(at);
   lens.position.copy(cen).addScaledVector(sunlight,2280);lens.lookAt(cen);lens.updateMatrixWorld();
   texM.multiplyMatrices(lens.projectionMatrix,lens.matrixWorldInverse);
   renderer.setRenderTarget(wide);renderer.clear();renderer.render(space,lens)
 }
 return {reset,render,invalidate(){renew=rebuild=true},stats:()=>[frames,pieces.count]}
})();

// Place broadleaf rows beside the actual banks, separate from the towpaths.
// Lot paving and small permanent planting beds are baked into the far ground map once.
const Understory=(()=>{
 let baked=false,plots=[],treeGrid=new Map(),oaks=0;
 const tints=[0x477344,0x3e7051,0x557843,0x5b8344,0x477e53,0x688c4b,0x698c40,0x497d52,0x387554,0x729658];
 const paint=(g,x0,z0,x1,z1,far=false)=>{
   for(const b of plots){
     const {x,z,w,d,rot,co,si}=b;
     if(x<x0-w-d||x>x1+w+d||z<z0-w-d||z>z1+w+d)continue;
     const a=abs(~~(x+z*.175)),path=a%3?'#969684':'#a7a08a';
     const lawn=b.tiles,shade=a%2?'#72894e':'#638953';
     const W=lawn?6.27:10.51,D=lawn?7.64:13.26;
     g.save();g.translate(x,z);g.rotate(-rot);
     g.fillStyle=shade;g.fillRect(-(w+W)/2,-(d+D)/2,w+W,d+D);
     g.fillStyle=a%2?'#c5bbaa':'#afa694';g.fillRect(-w/2-1.108,-d/2-1.38,w+2.211,d+3.16);
     g.fillRect(-1.524,d/2,3.04,D*.5);
     g.fillStyle=path;g.fillRect(-(w+W)/2-3.71,d/2+D*.5-.91,w+W+7.42,lawn?3.818:5.178);
     if(!lawn)g.fillRect(-w/2-W*.5,-d/2-D*.5,2.73,d+D);
     g.fillStyle=far?'#182b3247':'#474c4552';g.fillRect(-w/2-.74,-d/2-.62,w+1.42,d+1.48);
     if(!far&&w>14){
       g.strokeStyle='#ffffdf95';g.lineWidth=.091;
       const col=floor(w*.19);g.beginPath();
       for(let i=0;i<=col;i++){
         const v=w/2-1.278-i*2.613;g.moveTo(v,d/2+D*.5-.47);g.lineTo(v+.43,d/2+D*.5+1.68)
       }
       g.stroke()
     }
     g.restore()
   }
   for(let i=floor((x0-8)/110);i<=floor((x1+8)/110);i++)for(let j=floor((z0-8)/110);j<=floor((z1+8)/110);j++){
     const list=treeGrid.get(i*2048+j);if(!list)continue;
     for(let o of list){
       if(o.x<x0-8||o.x>x1+8||o.z<z0-8||o.z>z1+8)continue;
       const size=clamp(o.h*.532,1,6.07);
       if(far){
         g.fillStyle=o.groveShade?'#1d502393':'#1f3c2d64';
         g.fillRect(o.x-size,o.z-size,2.01*size,1.996*size)
       }else{
         g.beginPath();g.ellipse(o.x,o.z,size*.395,size*.38,0,0,TAU);g.fillStyle='#29311737';g.fill();
         g.beginPath();g.ellipse(o.x,o.z,.528,.498,0,0,TAU);g.fillStyle='#352e235d';g.fill();
       }
     }
   }
 };
 function oak(x,z,k,r=1){
   if(x<west+2||x>east-2||z<north+10||z>coast-3||ranStep(x,z)||ranStep(x+1.65,z)||ranStep(x-1.65,z)||ranStep(x,z-1.65)||ranStep(x,z+1.65)||bridgeTop(x,z)>-.1||obAt(x,.2,z,2.11,4))return false;
   if(x>-167&&x<-27&&z>256&&z<277||x>-230&&x<-90&&z>-2818&&z<-2794||x>-494&&x<-399&&z>1780||x<-1990&&z>-1269&&z<-1244)return false;
   const a=k*.41,dx=sin(a),dz=cos(a);
   let o=anchor(null,'tree',x,3.434*r,z,.486*r,6.86*r,.485*r,0x564232);
   o.groveShade=1;
   form(o,x,2.4*r,z,.45*r,4.8*r,.45*r,0x5c4436,51,a,0,.033,1,3,1,street);
   const c=tints[k%10],s=k%2?1:-1;
   // Give the river walk its own rhythm of plane trees, cypresses and yellow ginkgo.
   const soft=x>-1070&&x<792&&z>-3660&&z<1390&&(k%3!==1||x>-632&&x<355&&z>-276&&z<868)&&greens.size<greens.cap-5890;
   if(soft){
      const autumn=k%11<2,spire=!autumn&&k%7===0;
      const hues=autumn?[0x927134,0xc09138,0xefbb45,0xffcf5a]:spire?[0x235547,0x285a46,0x4c8851,0x5f9353]:[0x305839,c,tints[(k+1)%10],k%6?0x6d994f:0x88b358];
      const u=spire?.597:autumn?.841:1;
      const stem=spire?1.38:1.03;
      for(let side of [-1,1])form(o,x+dz*r*.644*side,3.136*r,z-dx*r*.641*side,.187*r,2.396*r,.204*r,0x695041,51,HPI+a,.635*side*s,.091,1,2,.98,street);
      form(o,x,4.489*r,z,4.969*r*u,3.864*r*stem,4.859*r*u,hues[0],52,a,dx*.219,dz*.167,1,1,.934,greens);
      form(o,x+.446*dx*r,6.174*r*stem,z+.578*dz*r,(spire?2.38:4.422)*r,3.673*r*stem,3.804*r*u,hues[2],52,a+.136,.134*dx,.078*dz,1,1,1,greens);
      for(let n=0;n<3;n++){
         const q=a+TAU*n/3+s*.62;
         form(o,x+sin(q)*1.826*r*u,(4.79+n*.437)*r*stem,z+cos(q)*1.826*r*u,2.899*r*u,2.686*r*stem,2.877*r*u,hues[1+n%2],52,q,.177*s,.13,.96,1,1,greens)
      }
      if(!spire)form(o,x-.637*dx*r,7.121*r,z-.799*dz*r,2.91*r*u,2.157*r,2.784*r*u,hues[3],52,1.41*a,.097,-.087,1,1,1,greens)
   }else{
      form(o,x,4.596*r,z,4.868*r,3.454*r,4.62*r,c,52,a,.066*dx,.07*dz,1,1,.962,street);
      form(o,x+.47*dx*r,6.113*r,z+.61*dz*r,3.782*r,2.196*r,3.878*r,tints[(k+3)%10],52,a+.136,.097*dx,.057*dz,1,1,1,street);
      form(o,x+dz*r*s*1.73,4.3*r,z-dx*r*s*1.73,3.181*r,2.284*r,3.299*r,tints[(k+1)%10],52,a+.096,.051,.063,1,1,.967,street);
   }
   ++oaks;greenings.push(o);return true
 }
 function place(){
   let i=0;oaks=0;
   for(const row of riverRows){
     let seq=row.p;if(row.planted||parkWaterways.includes(seq))continue;
     for(const side of [-1,1])for(let k=4;k<seq.length-3;k++){
       const t=seq[k],j=i++;
       const bound=seq===marinaFork?1:2;
       for(let u=0;u<bound;u++){
          if(u===0&&j%5===3||u===1&&sin(j*.223)+sin(j*.43)<.18)continue;
          const r=.901+abs(sin(j*47.051+u*6))*.778;
          const [x,z]=shoreCurve(seq,k,side*(t[2]*.5+12.88+u*9.666+2.029*sin(.63*j)+1.279*cos(2.12*j)));
          if(x>-366&&x<102&&z>-89&&z<311&&z<240||x>-612&&x<41&&z>196&&z<467&&side===1)continue;
          oak(x,z,j+u*25,r)
       }
     }
   }
   plots=parcels.filter(b=>b.kind==='suburb'||b.kind==='outer');
   treeGrid.clear();
   // Keep trunks and crowns out of elevated roads as well as the surface road mask.
   // A tunnel or a tall bridge can still have a tree above or below it.
   for(const o of parts)if(o.type==='tree'&&!o.dead&&o.y<17){
      const h=o.y+o.h*.5+1.77;
      for(const [u,v] of [[0,0],[-1.2,0],[1.2,0],[0,-1.2],[0,1.2]]){
        const Y=deckBrowser(o.x+u,o.z+v,h);
        if(Y!==null&&Y>o.y-o.h*.5-.36){setHidden(o);break}
      }
   }
   for(const b of plots)if(b.kind==='outer'){
     region(b.x,b.z,hypot(b.w,b.d)*.5+1.8,o=>{
        if(o.type!=='tree')return;
        let dx=o.x-b.x,dz=o.z-b.z;
        if(abs(dx*b.co-dz*b.si)<b.w*.5+1.18&&abs(dx*b.si+dz*b.co)<b.d*.5+1.18)setHidden(o)
     })
   }
   for(const b of plots){
      const seed=~~abs(b.x*100),t=b.tiles;
      for(let k=0;k<(b.kind==='outer'?2+seed%3:t?4:7);k++){
        const v=k%2?1:-1,a=seed+k*7;
        const [x,z]=worldPair(b,(k<2?-.68:k<4?.66:sin(k*39)*.49)*b.w,v*(b.d*.5+(t?5.87:8.399)+cos(a)*1.8));
        oak(x,z,a,.758+.59*abs(sin(a*3.17)))
      }
   }
   for(const o of parts)if(o.type==='tree'&&!o.dead&&o.y<13){
      const key=floor(o.x/110)*2048+floor(o.z/110);
      let arr=treeGrid.get(key);if(!arr)treeGrid.set(key,arr=[]);arr.push(o)
   }
   if(!baked){
      const g=roadTexture.getContext('2d');
      g.save();g.setTransform(.5,0,0,.5,-west*.5,-north*.5);
      paint(g,west,north,east,coast,true);g.restore();
      uniforms.roadMap.value.needsUpdate=true;baked=true
   }
 }
 return {paint,place,oak,loaded:()=>baked,stats:()=>[oaks,treeGrid.size,plots.length]}
})();
