// Beyond the western boundary the terrain continues into folded ranges.
// Heights and parallax are evaluated in world space; only depth beyond the
// playable area is compressed into the far end of the existing camera frustum.
const Horizon=(()=>{
 const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 function hash(i,j){
    let n=Math.imul(i,1597334677)^Math.imul(j,3812015801);
    n=Math.imul(n^n>>>15,2246822519);return ((n^n>>>13)>>>0)/4294967296
 }
 function noise(x,z){
    const i=floor(x),j=floor(z),p=smooth(0,1,x-i),q=smooth(0,1,z-j);
    return mix(mix(hash(i,j),hash(i+1,j),p),mix(hash(i,j+1),hash(i+1,j+1),p),q)
 }
 const ridged=(x,z)=>1-abs(2*noise(x,z)-1);
 const spires=[
   [2720,-6680,928,1.1,.86,-.14],
   [3380,-5370,1284,.819,.92,.41],
   [3040,-3990,1156,.981,.93,.24],
   [2490,-3435,1016,.88,1.12,-.38],
   [2700,-3215,1272,1.17,1.61,-.18],
   [3040,-2790,979,.76,.844,.23],
   [2200,-2110,674,1.21,1.11,-.36],
   [3980,-1610,1215,.76,.951,.43],
   [3010,-1335,1385,1.17,1.51,-.35],
   [2790,-1097,1120,1.06,1.67,.39],
   [2480,-646,938,1.023,1.412,.34],
   [3170,172,831,1.04,1.11,.02],
   [3710,696,1394,.878,.949,.36],
   [3000,1635,708,.806,.94,-.11],
   [6010,-7801,1509,.741,.658,.5],
   [5881,-4601,1747,.688,.836,-.52],
   [6538,-4020,1694,.779,1.2,.38],
   [6130,-2096,1834,.731,.924,-.185],
   [5420,-429,1443,.867,1.02,.37],
   [6673,1120,1529,.661,.754,-.18],
   [5880,2027,1103,.813,.91,.32]
 ];
 function alpine(d,z,edge){
    if(d===0)return edge(z)-.062;
    const a=noise(.00189*d+42.3,z*.00197+.128)-.5;
    const b=noise(.00468*d+2.7,.00613*z-7.14)-.5;
    const c=noise(.0127*d,.0149*z-11.4)-.5;
    const q=ridged(d/184-.000926*z,.00177*d+z/188);
    const fine=ridged(d*.01314+.0048*z,z*.01311-.00537*d);
    const scale=smooth(81,2421,d);
    const w=d+(.28+.72*scale)*(348*a+118*b+47*c);
    const v=z+(.47+.53*scale)*(185*a-98*b+48*c);
    const crest=ridged(.000938*w+.00082*v+11.9,.00183*v+.000669*w);
    const reach=clamp((d-6)*.0025);
    const headland=reach*(226*sin(d*.00348-.7)+79*sin(d*.00864)+144*(a+.8*b+.3*c));
    const ledge=coast+min(626,d*.181)+headland;
    const shore=1-smooth(ledge-248+d*.17,ledge+24+d*.342,z);
    const northEdge=smooth(north-36-.742*d,north+308+.221*d,z);
    const offset=clamp((d-10)*.009);
    const shoulder=64+29*crest+27*q+38*a+17*b+11*c;
    const tongue=.62+.38*sin((v+w*.615)*.00295);
    const first=101+.122*d+99*a+46*b+39*crest+16*q+8*fine+35*tongue;
    const second=150+.077*d+151*a+54*b+88*crest+38*q+53*tongue;
    let h=mix(shoulder,first,smooth(93,540,d));
    h=mix(h,second,smooth(713,1390,d));
    h*=1.-.365*smooth(250,950,abs(w-790-360*a))*(1-smooth(1740,2200,d));
    const chisel=(fine-.427)*43+(q-.53)*62+54*c+78*b;
    let top=0;
    if(d>670){
       for(const p of spires){
          const dz=v-p[1],u=w-p[0]+p[5]*dz;
          if(abs(u)>2050||abs(dz)>2350)continue;
          const l=abs(u*p[3]),r=abs(dz*p[4]);
          const cusp=max(.41*l+r*.97,l+.474*r);
          top=max(top,p[2]-cusp)
       }
       const shoulder=326+34*crest+.079*d;
       const rise=smooth(140,552,top-shoulder);
       h=max(h,top+scale*(chisel+58*crest+121*a*rise))
    }
    if(d>300)h=h*(1-smooth(6800,8590,d)*.658);
    h=(h+offset*(fine-.54)*23)*shore*(.49+.51*northEdge);
    h*=1.-smooth(coast+301,coast+1104,z)*(.313+.266*sin(.0041*d+v*.0013)+.19*b);
    if(d<101){
       const edgeY=edge(z);
       h=mix(edgeY,h,smooth(-7,101,d))+min(7,d*.095)*(q-.4)
    }
    const h1=h+shore*min(31,d*.04)*(noise(.0027*z+.014*d,.0036*d-.013*z)-.5);
    return max(-8,h1-(1-shore)*12)
 }
 const vs=`
 varying vec3 p,vn;
 void main(){
    p=position;vn=normal;
    #ifdef DISTANT_RANGE
    // The backdrop sits beyond the playable west boundary. Its peaks used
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
    if(p.z>1880.&&p.y<.018)discard;
    float d=max(.03,length(dir));
    dir/=d;
    vec3 n=normalize(cross(dFdx(p),dFdy(p)));
    if(n.y<0.)n=-n;
    n=normalize(mix(n,normalize(vn),.641));
    float day=cycle.x,warm=cycle.y;
    float x=max(0.,-p.x-2600.);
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
    #ifdef DISTANT_RANGE
    float footprint=max(length(dFdx(p)),length(dFdy(p)));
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
    bool stack=p.z>3501.&&p.x> -2600.;
    if(stack){
       vec3 rock=mix(vec3(.133,.247,.306),vec3(.55,.531,.44),grain*.79+.293*smoothstep(.031,.87,strata));
       float isGreen=smoothstep(.62,.974,n.y)*smoothstep(7.,25.,p.y)*smoothstep(.126,.75,fold+.466*grain);
       rock=mix(rock,vec3(.149,.366,.257)+vec3(.162,.139,.032)*mineral,isGreen);
       c=rock*(.571+.51*light+.06*smoothstep(.246,.778,fine))*mix(vec3(.216,.307,.439),vec3(1.),day);
       c+=vec3(.25,.109,.043)*warm*ray;
    }
    float air=1.-exp(-d*.000194-pow(d*.00017,1.28));
    float height=smoothstep(.52*line,line*1.979,h);
    air=clamp(air*(1.-.39*height),.008,.864);
    air+=.147*alpine*height*smoothstep(3980.,7240.,x);
    float foothill=(1.-exp(-d*.000265-pow(d*.000357,1.78)))*.919;
    air=mix(max(air,foothill),air,smoothstep(.629,1.43,h/line));
    haze=mix(haze,vec3(.473,.639,.785),.118*day*(1.-height));
    float grains=noise(p.xz*.732+vec2(.4,2.39));
    float leaves=1.-smoothstep(.54,.76,grains+.27*mineral-.006*fold);
    c+=vec3(.019,.064,.016)*(leaves-.37)*near*(1.-snow);
    c-=near*.058*max(.0,(mineral-.3)*2.)*(1.-grains);
    float mistY=196.+min(342.,x*.109)+89.*(fold-.52);
    float mist=(1.-smoothstep(18.,171.,abs(h-mistY)))*smoothstep(320.,1150.,x);
    float clouds=noise(vec2(p.z*.0026+clock*.0061,p.x*.00214-h*.00756));
    mist*=smoothstep(.31,.871,clouds-.15*(.5-mineral));
    float belt=(1.-smoothstep(0.,68.,abs(h-122.-x*.091-18.*sin(p.z*.0104))));
    mist=max(mist,belt*smoothstep(.393,.72,clouds)*.65);
    air+=smoothstep(0.,1.,(-p.z-4810.)/(x*.90+71.))*.16;
    if(stack){air=.086+.871*smoothstep(52.,1837.,d);mist=.0;}
    c=mix(c,haze,clamp(air,.0,.94));
    c=mix(c,mix(haze,vec3(1.,.977,.956),.59*day),.385*mist);
    if(abs(p.x+2600.)<86.&&d>49.){
       float hz_fringe=abs(p.x+2600.);
       float hz_canopy=noise(p.xz*.039+vec2(.29,3.191));
       float hz_patch=noise(p.xz*.0144+vec2(5.86,-.29));
       float hz_stone=smoothstep(49.,114.,p.y+17.*(hz_patch-.5));
       float hz_snow=smoothstep(102.,148.,p.y+18.*(hz_canopy-.52)+22.*(hz_patch-.55));
       float hz_light=.66*hz_canopy+.34*hz_patch;
       vec3 hz_lip=mix(mix(vec3(.19,.347,.218),vec3(.435,.542,.307),hz_light),vec3(.286,.341,.407)+.056*(hz_patch-.53),hz_stone);
       hz_lip=mix(hz_lip,mix(vec3(.42,.558,.736),vec3(.94,.965,1.),hz_light),hz_snow);
       hz_lip*=mix(vec3(.176,.267,.423),vec3(.984,1.,1.),cycle.x);
       hz_lip+=cycle.y*vec3(.118,.046,.018)*hz_light;
       float hz_air=1.-exp(-d*.000251-pow(d*.000387,1.93));
       float hz_blend=(1.-smoothstep(.76,42.+44.*hz_patch,hz_fringe))*smoothstep(49.,152.,d);
       c=mix(c,mix(hz_lip,haze,hz_air),.97*hz_blend);
    }
    if(immersion.x>.02)c=mix(c,vec3(.041,.307,.361)*(.57+.39*day),smoothstep(.02,.9,immersion.x));
    gl_FragColor=vec4(c,1.);
 }`;
 // Only the unplayable gullies beyond the boundary use batched silhouettes.
 // Roots use the same barycentric surface as the ridge. Rows stay sorted so a
 // single contiguous index range covers the neighbourhood of a western camera.
 let forest=null,timberView=false,trunks=0,firstTree,forestSpan;
 function forestBuild(P,I){
    const list=[],H=coast-north;
    for(let k=0;k<I.length;k+=3){
       const i=I[k]*3,j=I[k+1]*3,l=I[k+2]*3;
       const x=P[i],y=P[i+1],z=P[i+2];
       if(x<worldLeft-401)break;
       if(z<north+14||z>coast-38||x>worldLeft-14||y<11)continue;
       const u=P[j]-x,v=P[j+1]-y,w=P[j+2]-z;
       const a=P[l]-x,b=P[l+1]-y,c=P[l+2]-z,area=abs(u*c-w*a)*.5;
       if(area<23||abs(v)+abs(b)>25)continue;
       const cluster=noise(.0083*x-.0039*z,z*.0074+1.356);
       const wet=clamp((cluster-.147)*1.53)*smooth(4,26,y);
       let n=floor(min(5,area*wet*.0094)+hash(k,13));
       while(n--){
          let A=hash(k+17,n+3),B=hash(k+8,n+15);
          if(A+B>1){A=1-A;B=1-B}
          const X=x+A*u+B*a,Y=y+A*v+B*b,Z=z+A*w+B*c;
          if(X>worldLeft-8||Y<7||Z<north||Z>=coast)continue;
          const mood=hash(k+n,188),height=5.162+(3.1+4.68*wet)*hash(n+2,k+1);
          list.push([X,Y-.17,Z,height,mood])
       }
    }
    list.sort((a,b)=>a[2]-b[2]);trunks=list.length;
    firstTree=new Uint32Array(H+2);forestSpan=H;
    const p=[],q=[],e=[];
    for(const [x,y,z,h,m] of list){
       firstTree[floor(z)-north+1]++;
       const R=h*(.255+.079*m),a=z+x+m*TAU;
       for(let j=0;j<2;j++){
          const base=p.length/3,r=j?R*.78:R;
          for(let k=0;k<4;k++){
             const t=a+k*HPI+.34*j;
             p.push(x,y,z);q.push(sin(t)*r,h*(j?.321:-.104),cos(t)*r,.072+.48*m+.113*j+.047*cos(t))
          }
          p.push(x,y,z);q.push(0,h*(j?1:.619),0,.636+.291*m+.073*j);
          for(let k=0;k<4;k++)e.push(base+k,base+4,base+(k+1)%4)
       }
    }
    for(let i=1;i<firstTree.length;i++)firstTree[i]+=firstTree[i-1];
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(p),3));
    g.setAttribute('frond',new T.BufferAttribute(new Float32Array(q),4));g.setIndex(e);
    const m=new T.ShaderMaterial({uniforms,side:T.DoubleSide,
      vertexShader:`attribute vec4 frond;uniform vec4 cycle;uniform vec3 solar;
       varying vec3 tint;
       `+cityHaze+`
       void main(){
          vec3 v=position-cameraPosition;
          float d=length(v),k=1.-smoothstep(416.,784.,d);
          vec3 a=position+frond.xyz*k;
          float day=cycle.x;
          vec3 rgb=mix(vec3(.058,.193,.194),vec3(.262,.425,.351),frond.w);
          float frost=smoothstep(107.,147.,position.y-.216*(-2600.-position.x));
          rgb=mix(rgb,vec3(.667,.811,.892),frost*smoothstep(.57,.86,frond.w));
          rgb*=mix(vec3(.219,.328,.473),vec3(1.),day);
          rgb+=cycle.y*vec3(.169,.056,.022)*frond.w;
          float fog=1.-exp(-.000395*d-pow(d*.000689,1.49));
          tint=mix(rgb,hazeColor(normalize(v)),.732*fog);
          gl_Position=projectionMatrix*viewMatrix*vec4(a,1.);
       }`,
      fragmentShader:`varying vec3 tint;void main(){gl_FragColor=vec4(tint,1.);}`});
    forest=new T.Mesh(g,m);forest.frustumCulled=false;forest.visible=false;
    forest.name='西岭 · 峡谷杉林';
    scene.add(forest)
 }
 function forestDraw(cam,tier){
    const p=cam.position;
    const r=794;
    timberView=want&&p.x<worldLeft+r&&p.z>north-r&&p.z<coast+r;
    if(!timberView)return;
    const low=clamp(floor(p.z-r)-north,0,forestSpan),high=clamp(ceil(p.z+r)-north,0,forestSpan+1);
    const start=firstTree[low],end=firstTree[high];
    forest.geometry.setDrawRange(start*24,(end-start)*24)
 }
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
 function build(edge){
    const then=performance.now(),P=[],I=[];
    let prev=null;
    function row(d,step){
       const a=north-.922*d,b=coast+d*.571+min(552,d*.94);
       const n=ceil((b-a)/step),curr={base:P.length/3,n};
       for(let j=0;j<=n;j++){
          const z=mix(a,b,j/n);
          P.push(worldLeft-d,alpine(d,z,edge),z)
       }
       if(prev){
          let i=0,j=0,A=prev.base,B=curr.base;
          while(i<prev.n||j<curr.n){
             if((i+1)*curr.n<(j+1)*prev.n||j===curr.n){
                I.push(A+i,B+j,A+i+1);i++
             }else{
                I.push(A+i,B+j,B+j+1);j++
             }
          }
       }
       prev=curr
    }
    row(0,2);row(6,8);row(16,13);
    for(let x=29;x<248;x+=17)row(x,21);
    for(let x=267;x<780;x+=29)row(x,32);
    for(let x=814;x<1850;x+=49)row(x,54);
    for(let x=1902;x<4190;x+=65)row(x,67);
    for(let x=4242;x<=8630;x+=128)row(x,107);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));g.setIndex(I);g.computeVertexNormals();
    const m=new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:fs,side:T.DoubleSide});
    const ridge=new T.ShaderMaterial({uniforms,defines:{DISTANT_RANGE:1},vertexShader:vs,fragmentShader:fs,side:T.DoubleSide});
    mountain=new T.Mesh(g,ridge);
    // Render after the sky and release the depth buffer for the foreground.
    // pass(false) hides this mesh in reflections and shadow maps.
    mountain.onAfterRender=gl=>gl.clearDepth();
    mountain.name='西雪岭 · 远山';
    mountain.frustumCulled=false;mountain.renderOrder=-95;mountain.visible=false;
    scene.add(mountain);
    forestBuild(P,I);outcrops(m);
    count=I.length/3;verts=P.length/3;startup=performance.now()-then
 }
 let fringe=null,tideView=false,tidalTris=0;
 const foamSpans=[];
 function reefRange(cam){
    const a=cam.position;
    if(!fringe||a.z<coast-905||a.y<=.18||uniforms.immersion.value.x>.17)return false;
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
          const X=x+(k%A-N)*step,Z=coast+z+(floor(k/A)-M)*step;
          ids[k]=P.length/3;P.push(X,.176,Z);Tide.push(D[k]);return ids[k]
       };
       for(let j=-M,k=0;j<=M;j++)for(let i=-N;i<=N;i++)D[k++]=dist(q,n,i*step,j*step);
       for(let j=0;j<2*M;j++)for(let i=0;i<2*N;i++){
          const k=i+A*j,a=D[k],b=D[k+1],c=D[k+A],d=D[k+A+1];
          if(max(a,b,c,d)< -39||min(a,b,c,d)>4.5)continue;
          const s=sample(k),t=sample(k+1),u=sample(k+A),v=sample(k+A+1);
          I.push(s,u,t,t,u,v)
       }
       foamSpans.push([x,z+coast,max(w,d)*1.33+63,k0,I.length])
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
    if(!mountain)build(edge);
    cam.getWorldDirection(view);
    atSea=cam.position.z>coast-520&&view.z>-.788;
    want=view.x<.936;
    tideView=reefRange(cam);forestDraw(cam,tier)
 }
 function pass(on){if(cays)cays.visible=Boolean(on&&atSea);if(mountain)mountain.visible=Boolean(on&&want);if(fringe)fringe.visible=Boolean(on&&tideView);if(forest)forest.visible=Boolean(on&&timberView)}
 function report(){return {tidalTris,tidalDraw:tideView?fringe.geometry.drawRange.count/3:0,tides:fringe?.visible,trunks,cayTris,nearTrees:timberView?forest.geometry.drawRange.count/24:0,tris:count,verts,setup:round(startup*10)*.1,visible:mountain?.visible}}
 return {draw,pass,report,reefs}
})();

