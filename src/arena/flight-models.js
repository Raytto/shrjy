// All silhouettes are authored here in metres. One opaque draw for the jet,
// one shared canopy per glider. A separate layer keeps these effects out of the
// reflection atlas and both instanced-only shadow passes.
function airGeometry(make){
 const positions=[],colors=[];
 function tri(a,b,c,tint){
   positions.push(...a,...b,...c);
   const r=(tint>>16&255)/255,g=(tint>>8&255)/255,b1=(tint&255)/255;
   colors.push(r,g,b1,r,g,b1,r,g,b1)
 }
 function quad(a,b,c,d,tint){tri(a,b,c,tint);tri(c,d,a,tint)}
 function section(rings,n,shade){
   const point=([x,y,z,r,h],a)=>[x+r*cos(a),y+h*sin(a),z];
   for(let k=1;k<rings.length;k++)for(let j=0;j<n;j++){
     const a=TAU*j/n,b=TAU*(j+1)/n,l=rings[k-1],r=rings[k];
     quad(point(l,a),point(l,b),point(r,b),point(r,a),typeof shade==='number'?shade:shade(k,j,(a+b)/2))
   }
 }
 function line(a,b,w,tint){
   const axis=V(...b).sub(V(...a)).normalize();
   const u=V(abs(axis.y)>.94?1:0,abs(axis.y)>.94?0:1,0).cross(axis).normalize();
   const v=axis.clone().cross(u);
   const vtx=(p,s,t)=>[p[0]+w*(u.x*s+v.x*t),p[1]+w*(u.y*s+v.y*t),p[2]+w*(u.z*s+v.z*t)];
   for(let j=0;j<4;j++){
     const x=cos(HPI*j),y=sin(HPI*j);
     quad(vtx(a,x,y),vtx(b,x,y),vtx(b,-y,x),vtx(a,-y,x),tint)
   }
 }
 make({tri,quad,section,line});
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(positions),3));
 g.setAttribute('tint',new T.BufferAttribute(new Float32Array(colors),3));
 return g
}
function airMaterial(){
 return new T.ShaderMaterial({
  side:T.DoubleSide,
  uniforms:{sun:uniforms.sun},
  vertexShader:'attribute vec3 tint; varying vec3 vTint; varying vec3 vPos; void main(){vTint=tint;vec4 p=modelMatrix*vec4(position,1.);vPos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:'uniform vec3 sun;varying vec3 vTint;varying vec3 vPos;void main(){vec3 v=normalize(cameraPosition-vPos);vec3 n=normalize(cross(dFdx(vPos),dFdy(vPos)));vec3 l=normalize(sun);float lit=.33+.29*clamp(n.y*.5+.5,0.,1.)+max(0.,dot(n,l))*.53;vec3 c=vTint*lit;float rim=pow(clamp(1.-dot(v,n),0.,1.),4.);c+=vec3(.13,.21,.27)*rim+vec3(.33)*pow(max(0.,dot(n,normalize(l+v))),22.);gl_FragColor=vec4(c,1.);}'
 })
}
const shell=0xfff7dd,petrol=0x10516a,emerald=0x00a999,amber=0xffb023,night=0x122539;
function airliner(){
 return airGeometry(({tri,quad,section,line})=>{
   // Swept narrow-body in park colours. The long axis runs toward -Z.
   const sections=[[-19.48,-.47,.005,.005],[-19.22,-.43,.58,.51],[-18.43,-.32,1.24,1.08],
    [-17.46,-.14,1.67,1.65],[-16,0,1.99,1.98],[-14.65,0,2.04,2.12],[10.33,0,2.04,2.12],
    [13.2,.15,1.88,1.91],[16.6,.52,1.31,1.35],[18.8,.76,.68,.73],[20.3,1,.18,.18],[20.4,1,0,0]];
   section(sections.map(([z,y,r,h])=>[0,y,z,r,h]),28,(k,j,a)=>{
     if(k>7)return k===9?amber:k===10?emerald:petrol;
     if(k===7&&j!==6)return emerald;
     if(sin(a)<-.45)return petrol;
     return sin(a)<-.28?emerald:sin(a)<-.12?amber:shell
   });
   for(const s of [-1,1]){
     // Windscreen and individual cabin windows.
     quad([s*.054,.425,-18.89],[s*1.01,.337,-18.53],[s*1.29,.877,-17.76],[s*.054,1.08,-18.14],night);
     quad([s*1.08,.336,-18.5],[s*1.736,.255,-17.24],[s*1.728,.81,-16.79],[s*1.34,.88,-17.71],0x1f4865);
     for(let j=0;j<30;j++){
       const z=-12.75+j*.774;
       if(j===11||j===12)continue;
       const w=.19,col=j%5===1?0x6187a2:0x19334b;
       quad([2.07*s,.09,z-w],[2.07*s,.09,z+w],[2.008*s,.52,z+w],[2.008*s,.52,z-w],col);
       line([2.01*s,.515,z-w],[2.01*s,.515,z+w],.023,0x98c2ce)
     }
     for(const z of [-13.86,8.98]){
       const a=[2.058*s,.1,z-.43],b=[2.058*s,.1,z+.43],c=[1.806*s,1.06,z+.43],d=[1.806*s,1.06,z-.43];
       const e=[1.874*s,-.861,z-.43],f=[1.874*s,-.861,z+.43];
       for(const [u,v] of [[a,e],[a,d],[c,b],[d,c],[b,f],[e,f]])line(u,v,.03,petrol);
       line([2.072*s,.07,z-.26],[2.072*s,.07,z+.26],.047,amber)
     }
     // Four laminae per half-wing give the leading edge its taper and dihedral.
     const wing=[[1.48,-.6,-4.28,7.61,.63],[6.35,-.21,-1.17,5.24,.47],[14.36,.65,3.9,2.56,.21],[17.68,1.28,5.95,1.44,.1],[18.31,3.25,7.17,.89,.044]];
     const profile=([x,y,z,d,w],q,p)=>[s*x,y+w*p,z+d*q];
     for(let i=0;i<wing.length-1;i++){
       const a=wing[i],b=wing[i+1],foil=[[0,0],[.126,.58],[.36,.69],[.76,.37],[1,0],[.76,-.09],[.29,-.37],[0,0]];
       for(let k=1;k<foil.length;k++){
         const hue=i===3?(k===1?amber:emerald):k===1?0x90a7b6:k===4?(i===2?amber:0xbfd0ce):i===2?petrol:k>=5?0x97a7b2:shell;
         quad(profile(a,...foil[k-1]),profile(b,...foil[k-1]),profile(b,...foil[k]),profile(a,...foil[k]),hue)
       }
       if(i<2)line(profile(a,.762,.405),profile(b,.762,.405),.026,0x69858e);
       if(i===2)line(profile(a,.12,.61),profile(b,.12,.61),.062,amber)
     }
     for(const x of [6,8,10,12,14]){
       const z=1.83+x*.311,y=x*.12-1.01;
       section([[s*x,y,z-1.07,.11,.27],[s*x,y,z+.11,.11,.21],[s*x,y,z+.85,.025,.032]],6,0x73899a)
     }
     // Bypass engines, core and fan blades. The pod openings have true depth.
     const mx=s*5.85,my=-1.67;
     const pod=[[-4.49,.85],[-4.65,1.022],[-4.56,1.15],[-4.26,1.21],[-3.9,1.24],[-1.62,1.17],[-.91,1.02],[-.8,.82],[-.72,.83],[.31,.58],[.46,.52],[.58,.02]];
     section(pod.map(([z,r])=>[mx,my,z,r,r]),20,(k)=>[0,0xa2bbc8,shell,amber,petrol,emerald,petrol,0x677688,0x253343,night,0x566474,0x111e2c][k]);
     section([[mx,my,-4.49,.85,.85],[mx,my,-4.04,.84,.84],[mx,my,-4,0,0]],20,night);
     for(let j=0;j<15;j++){
       const tip=a=>[mx+cos(a)*.84,my+sin(a)*.84,-4.17];
       const u=TAU*j/15;tri([mx,my,-4.33],tip(u),tip(u+.24),0x758597)
     }
     section([[mx,my,-4.57,0,0],[mx,my,-4.26,.223,.223]],12,shell);
     line([mx,my,-2],[mx,-.15,-.6],.41,0x8699a4);
     // Horizontal stabilizer with golden cap.
     const a=[.63*s,.95,13.76],b=[6.82*s,1.88,17.55],c=[7.15*s,1.91,18.86],d=[.63*s,1.08,17.61];
     quad(a,b,c,d,shell);line(a,b,.083,petrol);line(b,c,.163,amber);line(c,d,.081,emerald);
     const fa=[.25*s,1.63,9.75],fb=[.083*s,8.17,16.57],fc=[.083*s,8.17,18.71],fd=[.236*s,1.2,17.76];
     quad(fa,fb,fc,fd,petrol);
     line(fb,fc,.118,amber);line(fa,fb,.139,emerald);
     // Three stylised feathers, matching the sweep of the wing.
     for(let i=0;i<3;i++){
       const y=3+i*1.09,z=12.05+i*1.10;
       tri([.305*s,y,z],[.305*s,y+.68,z+.74],[.305*s,y+.78,17.72],i===1?shell:amber)
     }
   }
   line([0,1.65,9.75],[0,8.17,16.57],.154,emerald);
   line([0,8.13,18.68],[0,1.23,17.83],.123,petrol);
   line([0,2.115,-5.94],[0,2.68,-5.68],.106,shell)
 })
}
function glider(){
 return airGeometry(({quad,line})=>{
   // Twelve inflated ram-air cells with front openings and suspension lines.
   const lip=(u,f,h=0)=>[u*4.75,6.58-u*u*1.9+.34*sin(PI*f)-f*.28+h,-1.85+3.31*f];
   for(let i=0;i<12;i++){
     const a=i/6-1,b=(i+1)/6-1;
     const tint=[petrol,emerald,shell,amber,amber,petrol,petrol,amber,amber,shell,emerald,petrol][i];
     for(let j=0;j<5;j++){
       const f=j/5,g=(j+1)/5;
       quad(lip(a,f),lip(b,f),lip(b,g),lip(a,g),tint);
       quad(lip(a,f,-.36+.23*f),lip(b,f,-.36+.23*f),lip(b,g,-.36+.23*g),lip(a,g,-.36+.23*g),j===0?night:tint);
       quad(lip(a,f,-.36+.23*f),lip(a,f),lip(a,g),lip(a,g,-.36+.23*g),petrol);
       if(i===11)quad(lip(b,f,-.36+.23*f),lip(b,f),lip(b,g),lip(b,g,-.36+.23*g),petrol)
     }
     quad(lip(a,1),lip(b,1),lip(b,1,-.13),lip(a,1,-.13),i>1&&i<10?amber:petrol);
     quad(lip(a,.08),lip(b,.08),lip(b,.08,-.31),lip(a,.08,-.31),night);
     line(lip(a,0),lip(b,0),.045,shell)
   }
   for(const s of [-1,1]){
     line([s*.297,1.05,.04],[s*.61,1.9,-.065],.035,night);
     for(let k=0;k<4;k++)for(const f of [.15,.8])line([s*.61,1.9,-.065],lip(s*(1-k*.26),f,-.19),.0125,k%2?night:shell)
   }
 })
}
function visual(g,mat){
 const mesh=new T.Mesh(g,mat);mesh.layers.set(7);mesh.visible=false;scene.add(mesh);
 return mesh
}
function suit(o,slot,chute){
 const own=slot===Online.me.slot;
 const body=trs(M(),o.x,o.y,o.z,1,1,1,-o.a,chute?(own?-.16*lean:0):-.94-(own?.32*lean:0),own?tilt:0);
 const actor=own?o:{...o,...People.profile(o.look,o.avatar),palette:o.shirt?parseInt(o.shirt.slice(1),16):o.palette};
 const lod=People.detail(o,own),art=People.art;
 const style=People.of(actor,own,{},true);
 const sway=sin(sim*3+slot)*.04,hip=BModel.frame(body,0,840,0,0,0,PI);
 const upper=BModel.frame(hip,0,0,0,chute?-.081:.096,sway);
 const skull=BModel.frame(upper,0,695,0,chute?.114:-.3);
 art.torso(style,upper,hip,lod);
 art.head(style,skull,sim,{lod,covered:true,cap:0,offset:slot*.71});
 const cap=art.put(skull),pack=art.put(upper);
 cap(0,197,0,494,221,489,night,2);
 cap(0,11,219,496,124,83,petrol);
 pack(0,151,-244,403,576,274,night);
 pack(0,146,-382,358,65,39,amber);
 for(const q of [-1,1]){
   pack(196*q,183,191,75,523,58,night);
   const boot=V(q*.164,.138,-.146+(chute?.01:q*sway));
   const sole=BModel.frame(hip,boot.x*1000,-693,boot.z*1000,chute?.13:.53);
   art.leg(style,hip,q,V(q*.136,-.113,0),V(q*.142,-.414,chute?.045:-.055+sway*q),
     V(boot.x,-.693,boot.z),sole,lod);
   const elbow=V(q*.493,chute?.622:.447,.062);
   const end=V(q*.608,chute?.871:.579+sway*q,.076);
   art.arm(style,hip,q,V(q*.348,.358,0),elbow,end,lod)
 }
}
