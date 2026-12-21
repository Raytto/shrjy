const puffMesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms,
 vertexShader:`attribute vec4 params;varying vec2 st;varying vec3 tint;varying vec4 meta;
 void main(){
    st=uv-.5;tint=instanceColor;meta=params;
    // Face the eye itself. Turning in place used to drag the edges of the
    // spray through the water columns and pavement, changing their depth.
    vec3 centre=instanceMatrix[3].xyz,d=cameraPosition-centre;
    float dist=length(d);
    meta.x*=smoothstep(.55,3.,dist);
    vec3 forward=dist>.001?d/dist:vec3(0.,0.,1.);
    vec3 right=abs(forward.y)>.99996?vec3(1.,0.,0.):normalize(vec3(forward.z,0.,-forward.x));
    vec3 up=cross(forward,right);
    vec2 size=position.xy*vec2(instanceMatrix[0][0],instanceMatrix[1][1]);
    gl_Position=projectionMatrix*viewMatrix*vec4(centre+right*size.x+up*size.y,1.);
 }`,
 fragmentShader:glnoise+`uniform vec4 cycle;uniform vec4 immersion;varying vec2 st;varying vec3 tint;varying vec4 meta;
 void main(){
 float r=length(st)*2.;if(r>1.)discard;
 float alpha=meta.x,kind=floor(meta.y+.5); // A category must survive perspective interpolation.
 vec3 c=tint;
 if(kind<2.5){vec2 p=st*4.+vec2(meta.z,meta.w);float n=fb(p);float falloff=1.-smoothstep(.18,1.15,r+.72*(n-.5));
  alpha*=falloff*(.72+.28*n);c*=.875+.17*st.y+.185*n;if(kind<.5)c*=mix(vec3(.52,.542,.688),vec3(1.),cycle.x);
 }else if(kind==3.){alpha*=pow(1.-r,2.1);c*=1.22;}
 else if(kind==4.){alpha*=1.-smoothstep(.04,.12,abs(r-.76));c*=1.38;}
 else if(kind==6.){
   float age=meta.w*.833;
   vec2 p=st*4.65+vec2(meta.z,-age*2.18);
   float cloud=fb(p+fb(p+1.834)),heat=1.-.751*r+.921*(cloud-.5)-.558*age;
   alpha*=1.-smoothstep(.23,.939,r+(.47-cloud)*.855);
   c=mix(vec3(.297,.176,.089),vec3(1.,.269,.028),smoothstep(.014,.443,heat));
   c=mix(c,vec3(1.,.956,.674),smoothstep(.42,.789,heat));
   c+=.161*vec3(1.,.726,.278)*pow(max(.001,1.-r),3.);
 }else if(kind==7.){
   float z=st.y+.5,noise1=fb(vec2(st.x*4.37+meta.z,st.y*4.17-meta.w*2.71));
   float q=1.-r+.94*(noise1-.46)-.25*z;
   alpha*=smoothstep(.073,.35,q)*(1.-smoothstep(.621,1.,r));
   c=mix(vec3(1.,.233,.031),vec3(1.,.861,.203),smoothstep(.131,.762,q));
   c+=.695*pow(max(.0,q),3.);
 }else if(kind==8.){
   vec2 frame=vec2(st.x*1.15,st.y);
   vec2 p=frame*4.23+vec2(meta.z,-meta.w*1.54);
   float n=fb(p+fb(p*.89+meta.z)),crest=r+(.51-n)*.96,edge=(1.-smoothstep(.11,.99,crest))*(1.-smoothstep(.82,1.,r));
   alpha*=edge*min(1.,meta.w*10.+.33);c*=mix(vec3(.362,.412,.604),vec3(.94,.94,.951),cycle.x)*(.62+.19*st.y+.72*n);
 }else alpha*=1.-smoothstep(.56,.98,r);
 if(immersion.x>.07&&kind<4.||immersion.x>.07&&kind==6.)c=mix(c,vec3(.116,.59,.74),.6);
 gl_FragColor=vec4(c,alpha);
 }`
}),850);
const puffAttr=new T.InstancedBufferAttribute(new Float32Array(850*4),4);puffMesh.geometry.setAttribute('params',puffAttr);puffMesh.frustumCulled=false;
puffMesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(850*3),3);puffMesh.renderOrder=7;scene.add(puffMesh);fxLayers.push(puffMesh);
function billboard(x,y,z,size,c,a,kind=0,t=0,r=0,aspect=1){
 const k=puffMesh.count++;if(k>=850){puffMesh.count=850;return}
 puffMesh.setMatrixAt(k,trs(m1,x,y,z,size,size*aspect,1));
 puffMesh.setColorAt(k,col.setHex(c,T.LinearSRGBColorSpace));puffAttr.setXYZW(k,a,kind,t,r);
}
function smoke(x,y,z,vx,vy,vz,size,lifetime,c=0xd5c5b1,a=.62,kind=0){
 if(fumes.length>=budget.dust){
   if(kind===0&&fumes.length>budget.dust*1.08)return;
   let f=0;for(let i=0;i<8;i++)if(fumes[i].kind===0&&fumes[i].life<fumes[f].life)f=i;
   fumes[f]=fumes.pop()
 }
 fumes.push({x,y,z,vx,vy,vz,size,life:lifetime,max:lifetime,c,a,kind,r:rr(11,83)});
}
function glow(p,size,color=0xffb146,l=.44){
 smoke(p.x,p.y,p.z,0,.56,0,size,l,color,.95,3);
}
function ring(p,size,color=0xffd395,l=.46){
 smoke(p.x,p.y,p.z,0,0,0,size,l,color,.63,4);
}
