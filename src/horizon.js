// Beyond the western boundary the terrain continues into folded ranges.
// Heights and parallax are evaluated in world space; only depth beyond the
// playable area is compressed into the far end of the existing camera frustum.
const Horizon=(()=>{
 const horizonWest=CDTerrain.left,horizonEast=CDTerrain.right,horizonTop=CDTerrain.top;
 /* @include city/mountain/ridge-data.js */
 const dimensions={horizonWest,horizonEast,horizonTop,north,seaStart};
 const {collect,smooth,hash}=ridgeData(dimensions);
 const vs=`
 varying vec3 p,vn;
 void main(){
    p=position;vn=normal;
    #ifdef DISTANT_RANGE
    // Each backdrop continues from the edge of the playable world. Its peaks used
    // to share only a handful of depth values at the city far plane.
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    gl_Position.z=gl_Position.w*(1.-2./(1.+max(0.,gl_Position.w)*.003));
    #else
    vec3 r=p-cameraPosition;
    float dist=length(r);
    float reach=dist;
    if(dist>2460.)reach=2460.+731.*(1.-exp(-(dist-2460.)*.001152));
    vec3 a=cameraPosition+r*(reach/max(.001,dist));
    gl_Position=projectionMatrix*viewMatrix*vec4(a,1.);
    #endif
 }`;
 const fs=glnoise+`
 uniform vec4 cycle,immersion;
 uniform vec3 solar,sun;
 uniform float clock;
 varying vec3 p,vn;
 `+cityHaze+`
 void main(){
    vec3 dir=p-cameraPosition;
    // The far plane uses its own ocean haze. Do not project the negative
    // skirt of a compressed ridge over that water at high altitude.
    if(p.z>18880.&&p.y<.018)discard;
    float d=max(.03,length(dir));
    dir/=d;
    vec3 n=normalize(cross(dFdx(p),dFdy(p)));
    if(n.y<0.)n=-n;
    n=normalize(mix(n,normalize(vn),.641));
    float day=cycle.x,warm=cycle.y;
    float x=max(0.,-p.x+${horizonWest.toFixed(1)});
    float alpine=smoothstep(340.,2240.,x);
    float h=p.y;
    float cliff=1.-max(.0,n.y);
    
    float tilt=n.x*.69+n.z*.38;
    float aspect=clamp(n.x*.62-n.z*.41,-1.,1.);
    vec2 v=vec2(p.x+.571*p.z,p.z-.61*p.x);
    float fold=noise(v*.0047+vec2(.0042*h,.0029*h));
    float mineral=noise(v*vec2(.017,.0121)+vec2(.013*h,fold*.51));
    float strata=noise(v*vec2(.038,.034)+vec2(mineral*1.252,.051*h));
    float fine=noise(v*.149+vec2(.0173*h,.073*h));
    float near=1.-smoothstep(375.,1580.,d);
    // Fade sub-pixel rock grain on distant faces as the camera turns.
    // The shape of each ridge and the large snow patches stay legible.
    float footprint=max(length(dFdx(p)),length(dFdy(p)));
    #ifdef DISTANT_RANGE
    strata=mix(strata,.5,smoothstep(8.,34.,footprint));
    mineral=mix(mineral,.5,smoothstep(20.,72.,footprint));
    fine=mix(fine,.5,smoothstep(1.7,7.,footprint));
    #endif
    float grain=mix(.43*mineral+.57*strata,.42*fine+.58*strata,near);
    float line=130.+201.*smoothstep(18.,500.,x)+264.*smoothstep(482.,2270.,x)+max(.0,x-3590.)*.084;
    float chilly=h+(fold-.53)*(61.+115.*alpine)+(mineral-.5)*(19.+64.*alpine);
    float snowline=line+aspect*line*.11;
    float steep=smoothstep(.12,.61,cliff+.155*(.55-strata));
    float snow=smoothstep(snowline*.814,snowline*1.075,chilly);
    float ledge=smoothstep(.58,.92,grain+.334*fold);
    float rock=steep*(1.-.53*ledge);
    snow*=1.-max(rock,smoothstep(.38,.87,cliff+.24*(.33-tilt))*.91);
    float tracks=1.-smoothstep(.034,.31,abs(mineral-.493+.121*strata));
    snow=mix(snow,.947,smoothstep(.49,.98,snow)*.17*tracks);
    float s=max(0.,dot(n,sun));
    float facing=.52+.42*aspect+.13*n.y;
    float light=clamp(.41*s+.59*facing,.0,1.);
    vec3 trees=mix(vec3(.083,.208,.199),vec3(.274,.426,.307),grain*.78+fold*.22);
    trees+=vec3(.063,.037,-.014)*smoothstep(.42,.65,fold);
    vec3 rockBase=mix(vec3(.153,.248,.353),vec3(.39,.437,.498),.63*grain+.31*fold);
    rockBase+=vec3(.041,.019,.011)*step(.721,grain);
    vec3 base=mix(trees,rockBase,max(smoothstep(.65*line,.937*line,h),smoothstep(.25,.62,cliff)));
    vec3 ice=mix(vec3(.461,.628,.842),vec3(1.,.981,.978),light*.854+.099*mineral);
    base*=.654+.238*light+.267*s+.043*mineral;
    vec3 c=mix(base,ice*(.80+.257*s+.113*light),snow);
    float ray=max(.0,dot(n,normalize(vec3(solar.x,.254,solar.z))));
    c=mix(c*vec3(.31,.415,.603),c,day);
    float bloom=smoothstep(.4,.97,h/(line+.1)-.52);
    c=mix(c,c*vec3(1.,.731,.605)+vec3(.425,.152,.066),warm*(.11+.89*ray)*(.19+.81*snow));
    c+=warm*vec3(.149,.083,.048)*bloom*ray;
    vec3 haze=hazeColor(dir);
    bool stack=p.z>20501.&&p.x> -2600.;
    if(stack){
       vec3 rock=mix(vec3(.133,.247,.306),vec3(.55,.531,.44),grain*.79+.293*smoothstep(.031,.87,strata));
       float isGreen=smoothstep(.62,.974,n.y)*smoothstep(7.,25.,p.y)*smoothstep(.126,.75,fold+.466*grain);
       rock=mix(rock,vec3(.149,.366,.257)+vec3(.162,.139,.032)*mineral,isGreen);
       c=rock*(.571+.51*light+.06*smoothstep(.246,.778,fine))*mix(vec3(.216,.307,.439),vec3(1.),day);
       c+=vec3(.25,.109,.043)*warm*ray;
    }
    float air=cityAir(d);
    float height=smoothstep(.52*line,line*1.979,h);
    air=clamp(air*(1.-.39*height),.008,.864);
    air+=.147*alpine*height*smoothstep(3980.,7240.,x);
    float foothill=cityAir(d);
    air=mix(max(air,foothill),air,smoothstep(.629,1.43,h/line));
    haze=mix(haze,vec3(.473,.639,.785),.118*day*(1.-height));
    float grains=mix(noise(p.xz*.732+vec2(.4,2.39)),.5,smoothstep(.26,1.81,footprint));
    float leaves=1.-smoothstep(.54,.76,grains+.27*mineral-.006*fold);
    c+=vec3(.019,.064,.016)*(leaves-.37)*near*(1.-snow);
    c-=near*.058*max(.0,(mineral-.3)*2.)*(1.-grains);
    float mistY=196.+min(342.,x*.109)+89.*(fold-.52);
    float mist=(1.-smoothstep(18.,171.,abs(h-mistY)))*smoothstep(320.,1150.,x);
    float clouds=noise(vec2(p.z*.0026+clock*.0061,p.x*.00214-h*.00756));
    mist*=smoothstep(.31,.871,clouds-.15*(.5-mineral));
    float belt=(1.-smoothstep(0.,68.,abs(h-122.-x*.091-18.*sin(p.z*.0104))));
    mist=max(mist,belt*smoothstep(.393,.72,clouds)*.65);
    air+=smoothstep(0.,1.,(-p.z+${horizonTop.toFixed(1)})/(x*.90+71.))*.16;
    if(stack){air=cityAir(d);mist=.0;}
    c=mix(c,haze,mix(clamp(air,.0,.94),1.,smoothstep(7100.,9550.,d)));
    c=mix(c,mix(haze,vec3(1.,.977,.956),.59*day),.385*mist);
    if(abs(p.x+${(-horizonWest).toFixed(1)})<86.&&d>49.){
       float hz_fringe=abs(p.x+${(-horizonWest).toFixed(1)});
       float hz_canopy=noise(p.xz*.039+vec2(.29,3.191));
       float hz_patch=noise(p.xz*.0144+vec2(5.86,-.29));
       float hz_stone=smoothstep(49.,114.,p.y+17.*(hz_patch-.5));
       float hz_snow=smoothstep(102.,148.,p.y+18.*(hz_canopy-.52)+22.*(hz_patch-.55));
       float hz_light=.66*hz_canopy+.34*hz_patch;
       vec3 hz_lip=mix(mix(vec3(.19,.347,.218),vec3(.435,.542,.307),hz_light),vec3(.286,.341,.407)+.056*(hz_patch-.53),hz_stone);
       hz_lip=mix(hz_lip,mix(vec3(.42,.558,.736),vec3(.94,.965,1.),hz_light),hz_snow);
       hz_lip*=mix(vec3(.176,.267,.423),vec3(.984,1.,1.),cycle.x);
       hz_lip+=cycle.y*vec3(.118,.046,.018)*hz_light;
       float hz_air=cityAir(d);
       float hz_blend=(1.-smoothstep(.76,42.+44.*hz_patch,hz_fringe))*smoothstep(49.,152.,d);
       c=mix(c,mix(hz_lip,haze,hz_air),.97*hz_blend);
    }
    if(immersion.x>.02)c=mix(c,vec3(.041,.307,.361)*(.57+.39*day),smoothstep(.02,.9,immersion.x));
    gl_FragColor=vec4(c,1.);
 }`;
 // Only the unplayable gullies beyond the boundary use batched silhouettes.
 // Roots use the same barycentric surface as the ridge. Rows stay sorted so a
 // single contiguous index range covers the neighbourhood of a western camera.
 /* @include city/mountain/edge-forest.js */
 let cays=null,atSea=false,cayTris=0;
 // Low, uninhabited rock stacks beyond the final row of navigation markers.
 // Keep a wide gap between them, leaving an open sea horizon to the south.
 function outcrops(mat){
    const p=[],i=[];
    const rows=[
       [-1935,262,187,106,49],[-1744,238,127,84,77],[-1610,212,77,75,31],
       [-677,125,213,119,42],[-565,119,78,83,84],[-442,146,222,148,73],
       [-341,121,117,86,41],[-171,108,88,72,24],[-65,120,112,93,61],
       [17,126,151,114,68],[116,69,66,79,27],[211,89,103,106,35],
       [667,283,151,92,68],[781,237,92,89,116],[875,251,86,52,39]
    ];
    for(let [j,[x,z,w,d,h]]of rows.entries()){
       const n=25,rings=8,base=p.length/3;
       for(let r=0;r<rings;r++)for(let m=0;m<n;m++){
          const a=TAU*m/n,f=r/(rings-1);
          const cap=smooth(.144,.952,f);
          const R=(1.02+.138*cos(3*a+j+.74*f)+.121*sin(5*a+.91*j)+.144*(hash(m,j)-.39))*(1-.892*f)*(1+.182*sin(f*PI));
          const X=x+w*(R*sin(a)+cap*(.177*sin(j+1)-.055));
          const front=18+7.54*sin(X*.041)+6.42*cos(X*.056+j)+3.48*hash(m,j);
          const Z=south+max(front,z+d*(R*cos(a)+cap*.247));
          const Y=r===0?-17:r===1?.113+h*.099*hash(m,j):h*(.953*cap+.138*(hash(m+5*r,j)-.5)*(.72+.42*f));
          p.push(X,Y,Z);
          if(r>0){
             const s=base+(r-1)*n+m,t=base+(r-1)*n+(m+1)%n;
             i.push(s,t,s+n,t,t+n,s+n)
          }
       }
       const center=p.length/3,k=base+(rings-1)*n;
       p.push(x+w*(.177*sin(j+1)-.055),h*.971,south+z+d*.247);
       for(let j=0;j<n;j++)i.push(k+j,k+(j+1)%n,center)
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));g.setIndex(i);g.computeVertexNormals();
    cays=new T.Mesh(g,mat);cays.name='南湾 · 外礁';cays.frustumCulled=false;cays.renderOrder=-88;cays.visible=false;
    scene.add(cays);cayTris=i.length/3
 }
 let mountain=null,want=false,count=0,verts=0,startup=0;
 /* @include city/mountain/eastern-range.js */
 // Build the closest missing skyline first. The worker only computes
 // data. Uploads, materials and any late disposal stay on the renderer.
 let northern,northDepth,northView;
 const jobs=[{},{},{}],coastLink={ready:true};
 let thread=null,working=-1,issued=0,offloaded=0;
 let canRun=typeof Worker!=='undefined'&&typeof Blob!=='undefined'&&(navigator.hardwareConcurrency||2)>2&&(navigator.deviceMemory||4)>2;
 const close=(side,x,z)=>side===0?x-horizonWest:side===1?horizonEast-x:z-horizonTop;
 function needed(x,z,range=8650){
   let n=0;
   for(let i=0;i<3;i++)if(!jobs[i].linked&&close(i,x,z)<range)n++;
   // Sea foam reaches 905 m inland, compared to 8350 m for mountains.
   // Apply the same approach margin, without waking it in the city.
   if(fringe&&!coastLink.linked&&seaStart-z<range-8350+905)n++;
   return n
 }
 function stop(){
   thread?.terminate();thread=null;working=-1
 }
 if(typeof addEventListener==='function')addEventListener('pagehide',stop);
 function fail(){stop();canRun=false}
 function dispatch(i){
   try{
     if(!thread){
       const body='const create='+ridgeData.toString()+';onmessage=({data:[args,side]})=>{'+
         'const g=create(args).collect(side);let s;do{s=g.next()}while(!s.done);'+
         'postMessage(s.value,Object.values(s.value).map(a=>a.buffer))}';
       const url=URL.createObjectURL(new Blob([body],{type:'text/javascript'}));
       try{thread=new Worker(url,{name:'Chengdu skyline'})}
       finally{URL.revokeObjectURL(url)}
       const w=thread;
       w.onmessage=e=>{
         if(w!==thread)return;
         jobs[working].data=e.data;working=-1;offloaded++;
         if(jobs.every(o=>o.ready||o.data))stop()
       };
       w.onerror=e=>{e.preventDefault();if(w===thread)fail()};
       w.onmessageerror=()=>{if(w===thread)fail()}
     }
     issued=performance.now();working=i;thread.postMessage([dimensions,i])
   }catch{fail()}
 }
 function layer(side){
    return jobs[side].surface??=new T.ShaderMaterial({uniforms,defines:{DISTANT_RANGE:1},vertexShader:vs,fragmentShader:side?easternFS:fs,side:T.DoubleSide})
 }
 function attach(side,data){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(data.position,3));
    g.setAttribute('normal',new T.BufferAttribute(data.normal,3));g.setIndex(new T.BufferAttribute(data.index,1));
    const m=new T.Mesh(g,layer(side));
    m.onAfterRender=gl=>gl.clearDepth();
    m.name=['西缘 · 远山','成都东缘 · 林岭','成都北缘 · 林岭'][side];
    m.frustumCulled=false;m.renderOrder=side?-94:-95;m.visible=false;
    scene.add(m);
    if(side===0){
      mountain=m;westDepth=depthOf(m);westGrove=forestBuild(data,false);
      count=data.index.length/3;verts=data.position.length/3
    }else if(side===1){
      eastern=m;eastDepth=depthOf(m);eastGrove=forestBuild(data,true);
      eastFaces=data.index.length/3
    }else{northern=m;northDepth=depthOf(m)}
    jobs[side]={ready:true};
    if(jobs.every(o=>o.ready))stop()
 }
 function step(i,end,background=false,still=false){
    const job=jobs[i],then=performance.now();
    if(then>=end)return;
    // A coarse clock can report the same timestamp for several turns.
    // Cap both time and the number of chunks, even in a long idle period.
    const deadline=background?Math.min(end,then+.45):end;
    let left=still?Infinity:background?8:128;
    if(!job.data){
      job.it??=collect(i);
      while(left-- > 0&&performance.now()<deadline){
        const r=job.it.next();
        if(r.done){job.data=r.value;job.it=null;break}
      }
    }
    if(!background&&job.data&&performance.now()<end)attach(i,job.data);
    startup+=performance.now()-then
 }
 // A cold Worker and its script URL can take a full frame to construct.
 // Reuse the loading worker if available. While playing, spend only the
 // spare CPU time granted by the caller. No uploads or shader links here.
 function idle(end,x,z){
    const now=performance.now();
    if(now>=end||typeof window!=='undefined'&&window.parkMemorySaver)return;
    if(working>=0){
       if(now-issued>=3000)fail();
       return
    }
    let best=-1,d=Infinity;
    for(let i=0;i<3;i++){
       const job=jobs[i],v=close(i,x,z);
       if(job.ready)continue;
       if(v<11000)return;
       if(!job.data&&v<d){best=i;d=v}
    }
    if(best<0)return;
    if(thread&&!jobs[best].it)dispatch(best);
    else step(best,end,true)
 }
 // A mesh and its shader are one travel unit. A sudden trip can otherwise
 // ask WebGL to finish a brand new program inside cameraPass(). Poll KHR
 // completion from later frames. Stills remain usable without the extension.
 function link(i){
    const job=i===3?coastLink:jobs[i];
    if(job.linked||!job.ready)return;
    if(!job.programs){
      if(i===3)prepareCays();
      const meshes=i===3?[fringe,cays]:i===0?[mountain,westGrove.mesh,westDepth]:i===1?[eastern,eastGrove.mesh,eastDepth]:[northern,northDepth];
      warmWorld(...meshes);
      job.deadline=performance.now()+1400;
      job.programs=meshes.map(m=>renderer.properties?.get(m.material)?.currentProgram).filter(p=>p?.isReady)
    }
    if(performance.now()<job.deadline&&job.programs.some(p=>p.program&&!p.isReady()))return;
    job.linked=true;job.programs=null
 }
 function pump(end,x,z){
    if(performance.now()>=end)return;
    let best=-1,d=11000;
    for(let i=0;i<3;i++){
       const v=close(i,x,z);
       if(jobs[i].ready){
         if(!jobs[i].linked&&v<11000&&performance.now()<end)link(i);
         continue
       }
       if(v<d){d=v;best=i}
    }
    if(fringe&&!coastLink.linked&&z>seaStart-3500&&performance.now()<end)link(3);
    if(best<0||performance.now()>=end)return;
    // Start the expensive terrain program as soon as the destination
    // needs it. Linking can overlap every slice of the actual geometry.
    if(!jobs[best].surface)warmWorld(layer(best));
    if(working>=0){
       // A teleport must never queue behind a distant ridge.
       if(working!==best)stop();
       else if(performance.now()-issued<(d<8650?300:3000))return;
       else fail()
    }
    const j=jobs[best];
    if(performance.now()>=end)return;
    if(canRun&&!j.it&&!j.data&&(thread||typeof StreetStart!=='undefined'&&!StreetStart.ready))dispatch(best);
    if(working<0)step(best,end)
 }
 function ensure(x,z){
   // A direct postcard or still can bypass the ordinary arrival renderer.
   for(let i=0;i<3;i++){
     if(jobs[i].ready||close(i,x,z)>=8350)continue;
     if(!capturing&&!director&&!viewer){
       pump(performance.now()+.65,x,z);
       break
     }
     if(working===i)stop();
     step(i,Infinity,false,true)
   }
   if(z>seaStart-2430)prepareCays()
 }
 function prepareCays(){
   if(!cays)outcrops(new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:fs,side:T.DoubleSide}))
 }
 let fringe=null,tideView=false,tidalTris=0;
 const foamSpans=[];
 function reefRange(cam){
    const a=cam.position;
    if(!fringe||a.z<seaStart-905||a.y<=.18||uniforms.immersion.value.x>.17)return false;
    let j0=1e8,j1=0;
    for(const [X,Z,R,start,end] of foamSpans){
       const dx=X-a.x,dz=Z-a.z,D=hypot(dx,dz);
       if(D>R+1033||view.z*dz+view.x*dx< -R-D*(.339+.73*abs(view.y)))continue;
       j0=min(j0,start);j1=max(j1,end)
    }
    if(j1<=j0)return false;
    fringe.geometry.setDrawRange(j0,j1-j0);
    return true
 }
 // One sparse ribbon around all ten islands. Signed distance stores the
 // sandbar beneath the surface; the foam advances towards the shoal.
 function reefs(isles,dist){
    if(fringe)return;
    const P=[],I=[],Tide=[];
    for(const [n,q] of [...isles.entries()].sort((a,b)=>a[1][0]-b[1][0])){
       const k0=I.length;
       const [x,z,w,d]=q,step=6,N=ceil((w*1.19+47)/step),M=ceil((d*1.19+47)/step),A=2*N+1;
       const len=A*(2*M+1),ids=new Int32Array(len).fill(-1),D=new Float32Array(len);
       const sample=k=>{
          if(ids[k]!==-1)return ids[k];
          const X=x+(k%A-N)*step,Z=seaStart+z+(floor(k/A)-M)*step;
          ids[k]=P.length/3;P.push(X,seaDatum+.176,Z);Tide.push(D[k]);return ids[k]
       };
       for(let j=-M,k=0;j<=M;j++)for(let i=-N;i<=N;i++)D[k++]=dist(q,n,i*step,j*step);
       for(let j=0;j<2*M;j++)for(let i=0;i<2*N;i++){
          const k=i+A*j,a=D[k],b=D[k+1],c=D[k+A],d=D[k+A+1];
          if(max(a,b,c,d)< -39||min(a,b,c,d)>4.5)continue;
          const s=sample(k),t=sample(k+1),u=sample(k+A),v=sample(k+A+1);
          I.push(s,u,t,t,u,v)
       }
       foamSpans.push([x,z+seaStart,max(w,d)*1.33+63,k0,I.length])
    }
    const g=new T.BufferGeometry();
    tidalTris=I.length/3;
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));
    g.setAttribute('depth',new T.BufferAttribute(new Float32Array(Tide),1));
    g.setIndex(I);
    const m=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
       vertexShader:`attribute float depth; varying float D; varying vec3 p;
       void main(){p=position;D=depth;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
          gl_Position.z-=.000000117*gl_Position.w*smoothstep(104.,238.,gl_Position.w);}`,
       fragmentShader:glnoise+`
       uniform vec4 cycle,immersion;
       uniform float clock;
       varying float D; varying vec3 p;
       void main(){
          vec3 v=cameraPosition-p;
          float d=length(v),edge=clamp(v.y/max(.004,d),0.,1.);
          float farView=(1.-smoothstep(340.,1030.,d))*(1.-smoothstep(.0,.17,immersion.x));
          float relief=noise(p.xz*.054+7.352);
          float thin=noise(p.zx*.164-vec2(clock*.069,.14));
          float shoal=D+13.3*(relief-.519)+2.78*(thin-.52);
          float shelf=smoothstep(-34.,1.,shoal);
          float lagoon=smoothstep(-22.,-2.,shoal);
          float wash=noise(p.xz*.74+vec2(.141,-.129)*clock);
          float pulse=clock*1.94+D*.851+2.29*relief+1.416*thin;
          float crest=smoothstep(.446,.89,sin(pulse)*.52+.566*thin+.283*wash);
          float first=smoothstep(-11.,-1.,D+2.46*thin)*crest*(.58+.41*thin);
          float lace=smoothstep(.14,.75,.551*thin+.449*wash);
          vec3 tide=mix(vec3(.048,.682,.731),vec3(.209,.841,.764),shelf*.74+.24*relief);
          tide=mix(tide,vec3(.702,.919,.824),lagoon*(.47+.271*thin));
          tide=mix(tide,vec3(.994,.991,.975),first*.694);
          float alpha=(shelf*(.481+.132*lace)+.296*first)*(1.-smoothstep(.34,3.81,D));
          alpha*=farView*(.34+.66*smoothstep(.02,.373,edge))*(.644+.356*cycle.x);
          tide*=mix(vec3(.131,.246,.384),vec3(1.),cycle.x);
          tide*=mix(vec3(1.),vec3(1.11,.867,.843),cycle.y*.64);
          tide+=cycle.z*vec3(.037,.453,.532)*first*lace*1.41;
          gl_FragColor=vec4(tide,alpha);
       }`});
    fringe=new T.Mesh(g,m);fringe.frustumCulled=false;fringe.renderOrder=2.08;
    fringe.name='南湾 · 浅礁';fringe.visible=false;
    scene.add(fringe)
 }
 const view=V();
 function draw(cam,tier,edge){
    const p=cam.position;
    // Live phone views receive both geometry and shader warm-up in idle
    // slices. A postcard or director view has no following gameplay tick.
    const background=globalThis.parkMobileDevice&&!capturing&&!director&&!viewer;
    if(!background){
      ensure(p.x,p.z);
      if(fringe&&!coastLink.linked&&p.z>seaStart-2430)link(3);
      for(let i=0;i<3;i++)if(!jobs[i].linked&&close(i,p.x,p.z)<9840)link(i)
    }
    cam.getWorldDirection(view);
    atSea=(!background||coastLink.linked)&&cam.position.z>seaStart-520&&view.z>-.788;
    // Compute the X interval of the four corner rays, including camera roll.
    // A fixed yaw cutoff drops visible peaks on panoramic and tall displays.
    const e=cam.matrixWorld.elements,m=cam.projectionMatrix.elements;
    const reach=abs(e[0]/m[0])+abs(e[4]/m[5])+.035;
    const southReach=abs(e[2]/m[0])+abs(e[6]/m[5])+.035;
    want=(!background||jobs[0].linked)&&view.x<reach&&cam.position.x-horizonWest<8350;
    eastView=(!background||jobs[1].linked)&&view.x> -reach&&horizonEast-cam.position.x<8350;
    northView=(!background||jobs[2].linked)&&view.z<southReach&&cam.position.z-horizonTop<8350;
    tideView=(!background||coastLink.linked)&&reefRange(cam);
    westGrove?.draw(cam,want);eastGrove?.draw(cam,eastView)
 }
 // The far colour pass uses its own depth range. Replay only the depth of
 // nearby foothills after that pass so the off-map ocean cannot draw across
 // a visible valley. Both draws share the very same vertex and index buffers.
 const closeDepth=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide});
 function depthOf(range){
    const m=new T.Mesh(range.geometry,closeDepth);
    m.renderOrder=-93;m.visible=false;scene.add(m);return m
 }
 let eastDepth,westDepth;
 function pass(on){
    if(northern){
       northern.visible=Boolean(on&&northView);
       northDepth.visible=northern.visible&&camera.position.z-horizonTop<camera.far
    }
    if(eastern){
       eastern.visible=Boolean(on&&eastView);
       eastDepth.visible=eastern.visible&&horizonEast-camera.position.x<camera.far
    }
    if(mountain){
       mountain.visible=Boolean(on&&want);
       westDepth.visible=mountain.visible&&camera.position.x-horizonWest<camera.far
    }
    if(cays)cays.visible=Boolean(on&&atSea);
    if(fringe)fringe.visible=Boolean(on&&tideView);
    westGrove?.pass(on);eastGrove?.pass(on)
 }
 function report(){return {offloaded,working,northVisible:northern?.visible,northFaces:northern?.geometry.index.count/3,eastFaces,eastVisible:eastern?.visible,tidalTris,tidalDraw:tideView?fringe.geometry.drawRange.count/3:0,tides:fringe?.visible,trunks:westGrove?.count||0,cayTris,nearTrees:westGrove?.visible||0,eastTrees:eastGrove?.count||0,eastNear:eastGrove?.visible||0,tris:count,verts,setup:round(startup*10)*.1,visible:mountain?.visible}}
 return {draw,pass,report,reefs,pump,idle,needed}
})();

