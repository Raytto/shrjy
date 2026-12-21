   // Reduced-resolution polished floor, isolated from the city's reflection buffers.
   const floorCam=new T.PerspectiveCamera(),floorRT=keep(new T.WebGLRenderTarget(288,288));
   const floorUniforms={fromWorld:{value:new T.Matrix4()},localEye:{value:new T.Vector3()},bounce:{value:null},dimensions:{value:new T.Vector3(1,1,0)},deck:{value:0},pass:{value:0}};
   const matt=keep(new T.ShaderMaterial({uniforms:floorUniforms,
     vertexShader:`
       uniform mat4 fromWorld;
       varying vec3 N,P,C;
       void main(){
         vec4 pp=modelMatrix*instanceMatrix*vec4(position,1.);
         P=(fromWorld*pp).xyz;N=normalize(mat3(fromWorld)*mat3(modelMatrix)*mat3(instanceMatrix)*normal);C=instanceColor;
         gl_Position=projectionMatrix*viewMatrix*pp;
       }`,
     fragmentShader:`
       varying vec3 N,P,C;
       uniform sampler2D bounce;
       uniform vec3 dimensions,localEye;
       uniform float pass,deck;
       void main(){
         if(pass>.5&&P.y<deck+.048)discard;
         vec3 n=normalize(N),eye=normalize(localEye-P);
         float pool=.5+.5*cos(.785398*P.z);
         float k=.793+.169*max(0.,n.y)+.093*abs(n.x)+.047*max(0.,-n.z)+.066*pool;
         k+=.034*max(0.,n.x)+.055*smoothstep(1.1,3.3,P.y);
         k-=.185*(1.-smoothstep(.0,.27,abs(P.y)))*(1.-abs(n.y));
         vec3 c=C*k;
         float slab=P.z < -32.92?4.95:0.;
         if(abs(P.y-slab)<.02&&n.y>.98){
           vec2 tile=P.xz*vec2(1.25,.8333333);
           vec2 f=abs(fract(tile)-.5);
           float l=max(f.x,f.y);
           float grain=fract(sin(dot(floor(P.xz*187.),vec2(16.7,41.83)))*19683.1);
           c+=.019*(grain-.5)+.017*mod(floor(tile.x)+floor(tile.y),2.);
           c*=1.-.17*smoothstep(.492,.499,l)/(1.+.14*distance(localEye,P));
           vec3 r=reflect(-eye,n);
           vec2 q=P.xz+r.xz*(4.54/max(.02,r.y));
           float u=abs(abs(q.x)-3.65),m=abs(abs(q.x)-1.36);
           float shine=exp(-min(u,m)*4.1)*(.64+.36*cos(.785*q.y));
           c+=vec3(.165,.178,.186)*shine+.029*(1.-eye.y);
           if(pass<.5&&abs(slab-deck)<.02){
             vec2 uv=gl_FragCoord.xy/dimensions.xy;
             float wobble=(grain-.5)*(deck>1.0 ? .0035 : .015);
             vec2 st=vec2(uv.x+wobble*.4,1.-uv.y+wobble);
             vec3 sheen=texture2D(bounce,st).rgb;
             float alpha=(.081+.141*pow(1.-max(eye.y,0.),1.7));
             if(abs(P.x)>5.)alpha*=.54;
             c=mix(c,sheen,alpha);
           }
           vec2 p=vec2(abs(abs(P.x)-2.36),abs(mod(P.z,8.)-4.));
           c*=.69+.31*smoothstep(.28,1.05,length(p));
           c*=1.-.09*smoothstep(3.9,5.,abs(P.x));
         }
         float haze=smoothstep(8.,100.,distance(localEye,P));
         gl_FragColor=vec4(mix(c,vec3(.14,.21,.27),haze*.61),1.);
       }`
   }));
   const m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),k=new T.Vector3(),e=new T.Euler(),col=new T.Color();
   const xyz=(x,y,z,w,h,d,yaw=0,tilt=0,roll=0)=>m.compose(v.set(x,y,z),q.setFromEuler(e.set(tilt,yaw,roll,'YXZ')),k.set(w,h,d));
   function tint(c,mat){return col.setRGB(((c>>16)&255)/255,((c>>8)&255)/255,(c&255)/255)}
   function batch(parent=S){
     const root=new T.Scene(),list=new Map();parent.add(root);
     function put(shape,mat,color,x,y,z,w,h,d,a=0,b=0,c=0){
       const id=shape+'-'+mat.id;
       if(!list.has(id))list.set(id,{shape,mat,items:[]});
       list.get(id).items.push([xyz(x,y,z,w,h,d,a,b,c).clone(),color])
     }
     const box=(x,y,z,w,h,d,c,a=0,b=0,r=0,mat=matt)=>put('box',mat,c,x,y,z,w,h,d,a,b,r);
     const bar=(x,y,z,w,h,c,a=0,b=0)=>put('tube',matt,c,x,y,z,w,h,w,0,a,b);
     const lit=(x,y,z,w,h,d,c)=>box(x,y,z,w,h,d,c,0,0,0,light);
     const pane=(x,y,z,w,h,a,c=0x67b0cc,mat=glass)=>put('panel',mat,c,x,y,z,w,h,1,a);
     const placard=(id,x,y,z,w,h,a=0)=>put('panel',signs[id].mat,0xffffff,x,y,z,w,h,1,a);
     function finish(){
       for(let row of list.values()){
         const mesh=keep(new T.InstancedMesh(geo[row.shape],row.mat,row.items.length));
         let i=0;
         for(const [mx,c] of row.items){mesh.setMatrixAt(i,mx);mesh.setColorAt(i++,tint(c,row.mat))}
         mesh.frustumCulled=false;mesh.layers.enable(9);root.add(mesh)
       }
       list.clear();return root
     }
     return {root,box,bar,lit,placard,pane,finish}
   }
