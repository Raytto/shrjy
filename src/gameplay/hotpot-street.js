// Share one sign and draw all the nearby pots through the city's existing
// instance buffers. Cold counters never cost a new render pass.
let panelMaterial,panelPlane;
function menu(){
 if(!panelMaterial){
   const canvas=document.createElement('canvas');canvas.width=480;canvas.height=144;
   const g=canvas.getContext('2d');
   g.fillStyle='#782317';g.fillRect(0,0,480,144);
   g.fillStyle='#ffe7b2';g.textAlign='center';g.textBaseline='middle';
   g.font='900 81px "STKaiti","KaiTi","Microsoft YaHei",sans-serif';
   g.fillText('坝坝小火锅',240,53,398);
   g.fillStyle='#ffba5f';g.font='700 25px "Microsoft YaHei",sans-serif';
   g.fillText('鲜毛肚 · 肥牛卷   /   STREET  HOTPOT',240,112,396);
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.NoColorSpace;
   panelMaterial=new T.MeshBasicMaterial({map,toneMapped:false});
   panelPlane=new T.PlaneGeometry(1.87,.565)
 }
 return new T.Mesh(panelPlane,panelMaterial)
}
// The park host is visual only. Both hands use the person's seated rig,
// so the chopstick tips and bowl follow the wrists on every stroke.
const shoulder=V(),elbow=V(),palm=V();
function picnicArms(side,body,art,style,lod){
 const t=sim*2.86,up=(1-cos(t))*.5,sweep=sin(t*1.73);
 shoulder.set(.354*side,.358,0);
 if(side<0)palm.set(-.226+.033*sweep,.434+.101*up,.437-.055*up);
 else palm.set(.276,.278+.012*sin(t*.53),.35);
 elbow.lerpVectors(shoulder,palm,.5);elbow.x+=.066*side;elbow.y-=.139;elbow.z-=.036;
 art.arm(style,body,side,shoulder,elbow,palm,lod);
 const {x,y,z}=palm;
 if(side>0){
   model(body,x,y+.062,z,.154,.084,.154,0xffead5,0,0,0,0,wheel);
   model(body,x,y+.107,z,.137,.012,.137,0xa64d13,0,0,0,0,wheel);
   return true
 }
 const X=-.092+.049*sweep,Y=.342+.202*up,Z=.787-.108*up;
 for(const sign of [-1,1]){
   const u=x-.03,v=y+.014*sign,w=z-.06;
   const a=X-u,h=Y-v,d=Z-w;
   model(body,u+a*.5,v+h*.5,w+d*.5,.013,.012,hypot(a,h,d),0xda973e,0,atan2(a,d),-atan2(h,hypot(a,d)))
 }
 model(body,X,Y-.032,Z,.062,.072,.023,0xeeb573,0,.21,.28*sweep);
 return true
}
function streetPots(){
 const eye=camera.position;
 for(const p of settings){
   const dx=eye.x-p.x,dz=eye.z-p.z,d=dx*dx+dz*dz+(eye.y-p.y)**2;
   if(d>72*72||!soundPiece(p.top)||!soundPiece(p.base)){
     if(p.sign)p.sign.visible=false;continue
   }
   const a=p.a+PI;
   const host=p.site.friend;
   if(host&&d<31*31&&soundPiece(host.o)){
     host.person.tilt=.037*sin(2.37*sim+p.site.info.id);
     host.person.playArms=d<19*19?picnicArms:null;
     personMesh(host.person)
   }
   if(!p.site.info.shop&&!p.site.info.picnic){
     if(!p.sign){p.sign=menu();scene.add(p.sign)}
     p.sign.visible=true;
     const side=dx*sin(a)+dz*cos(a)>-.406?1:-1;
     if(p.side!==side){
       p.side=side;p.sign.rotation.y=a+(side<0?PI:0);
       p.sign.position.set(p.x+sin(a)*(-.406+.062*side),1.675,p.z+cos(a)*(-.406+.062*side))
     }
     panelMaterial.color.setScalar(.7+.3*uniforms.cycle.value.x)
   }
   if(d>42*42)continue;
   const frame=trs(M(),p.x,p.top.y+.5*p.top.h+(host?.042:0),p.z,1,1,1,a);
   const plate=(x,y,z,w,h,c)=>model(frame,x,y,z,w,h,w,c,0,0,0,0,wheel);
   plate(0,.035,0,.435,.07,0x25292c);
   plate(0,.104,0,.592,.113,0xad6035);
   plate(0,.159,0,.628,.035,0xe49653);
   plate(0,.178,0,.574,.023,0xc33510);
   if(d>23*23)continue;
   for(const i of [-1,1]){
     model(frame,.335*i,.123,0,.113,.041,.084,0x302427);
     plate(.474*i,host?-.013:.029,.206,.15,.058,0xffebcc);
     plate(.474*i,host?.018:.06,.206,.125,.007,0xbe6e22);
     if(!host)for(const j of [0,1])model(frame,.548*i+j*.024,.012,-.063,.013,.012,.306,0x67281b,51,-.48*i)
   }
   if(host){
     // Lower the cups from stove height onto the folding table.
     for(const i of [-1,1])for(const j of [0,1])model(frame,i*.482+j*.024,-.029,.046,.013,.012,.123,0x54281b,51,-.48*i)
   }
   for(let n=0;n<7;n++){
     const t=n*2.38,r=.081+.025*n;
     model(frame,r*cos(t),.19+.004*sin(7*sim+n),r*sin(t),.061,.021,.026,n%3?0xfc6c19:0x86b653,0,t)
   }
   for(let n=0;n<9;n++){
     const t=(sim*.98+n*.173)%1,k=n*2.39,r=.013+.039*sin(PI*t);
     model(frame,.149*sin(k)+.037*sin(sim*2+k+t*4),.197+.41*t,.14*cos(k),r,.88*r,r,
       t<.24?0xffad53:0xffe5bd,0,0,0,0,frag)
   }
 }
}
