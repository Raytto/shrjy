 // Build one site's two LODs at a time. Reuse the scratch columns instead
 // of keeping ordinary number arrays for every landmark until the end.
 // Walls are indexed in metre precision before vertices become float32.
 class Column{
   constructor(Type,size=1024){this.length=0;this.data=new Type(size)}
   push(a,b,c,d,e,f){
     const i=this.length,n=arguments.length;
     let v=this.data;
     if(i+n>v.length){v=new v.constructor(v.length*2);v.set(this.data);this.data=v}
     v[i]=a;v[i+1]=b;
     if(n>2)v[i+2]=c;
     if(n>3)v[i+3]=d;
     if(n===6){v[i+4]=e;v[i+5]=f}
     this.length=i+n
   }
   pack(Type){return new Type(this.data.subarray(0,this.length))}
 }
 const scratch=[];
 function arrays(){
   return scratch.pop()||{v:new Column(Float64Array),c:new Column(Uint8Array),uv:new Column(Uint8Array),i:new Column(Uint32Array)}
 }
 function seal(buf){
   if(!(buf.v instanceof Column))return buf;
   // Match BufferGeometry.setIndex, including the primitive-restart
   // sentinel. Every vertex is referenced by its triangle or quad.
   const index=buf.v.length/3>65535?Uint32Array:Uint16Array;
   const packed={v:buf.v.pack(Float32Array),c:buf.c.pack(Uint8Array),uv:buf.uv.pack(Uint8Array),i:buf.i.pack(index),props:buf.props};
   if(!material){
     buf.v.length=buf.c.length=buf.uv.length=buf.i.length=0;
     buf.props=null;scratch.push(buf)
   }
   return packed
 }
 function sealSite(){
   if(model){
     model.base=seal(model.base);
     // Trunks, lamps and other destructible contacts must join the original
     // grid in the original order, even if they live on a close-up layer.
     if(model.detail.plan&&model.detail.props)expandDetail(model.detail);
     model.detail=seal(model.detail);pavingHeight.index(model)
   }
 }
 function begin(name,lon,lat,w,d,angle,h,near=510,far=2800){
   sealSite();
   const [x,z]=CDData.xy(lon,lat),c=Math.cos(angle),t=Math.sin(angle);
   model={name,x,z,w:w*.5,d:d*.5,c,t,h,angle,near,far,base:arrays(),detail:recordDetails?detailPlan():arrays(),hit:[],
     rx:(Math.abs(c)*w+Math.abs(t)*d)*.5,rz:(Math.abs(t)*w+Math.abs(c)*d)*.5};
   sites.push(model);target=model.base
 }
 function fine(fn){const last=target;target=model.detail;fn();target=last}
 function world(u,v){return [model.x+u*model.c-v*model.t,model.z+v*model.c+u*model.t]}
 function mark(idx,name,short,hint,h,u,v,frame,pitch=.1,oy=0,tx=0,tz=0){
   const [x,z]=world(tx,tz),[a,b]=world(u,v);
   const [cx,cz,cy,dx,dy,dz,fov]=frame;
   const [rx,rz]=world(cx,cz),[sx,sz]=world(dx,dz);
   marks.push({id:1600+idx,infill:idx>=74,local:true,cityLandmark:true,name,short,hint,x,z,a,b,h,
      feet:oy+.046,yaw:Math.atan2(x-a,b-z),pitch,shot:[rx,rz,cy,sx,sz,dy,fov]})
 }
 function geometry(buf){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.BufferAttribute(buf.v,3));
   geo.setAttribute('ink',new T.BufferAttribute(buf.c,4));
   geo.setAttribute('uv',new T.BufferAttribute(buf.uv,2,true));
   geo.setIndex(new T.BufferAttribute(buf.i,1));geo.computeBoundingSphere();
   return geo
 }
 function attach(buf,name){
   if(!buf.i.length)return null;
   buf=seal(buf);
   const mesh=new T.Mesh(buf.plan?undefined:geometry(buf),material);mesh.name='成都 · '+name;mesh.visible=false;
   mesh.matrixAutoUpdate=false;
   if(buf.props)CityProps.mount(buf,mesh);
   // WebGLRenderer.compile visits even hidden meshes. A pending close-up
   // joins the scene only when its complete buffers can be drawn.
   if(!buf.plan)scene.add(mesh);
   return mesh
 }
 function vertex(p,c,m,u=0,v=0){
   // Bespoke strips may write their own indices instead of using quad().
   if(target.plan)expandDetail(target);
   const x=p[0],z=p[2];
   target.v.push(model.x+x*model.c-z*model.t,p[1],model.z+z*model.c+x*model.t);
   target.c.push(c>>16&255,c>>8&255,c&255,m);
   target.uv.push(u,v)
 }
 function quad(a,b,c,d,tint,m=0){
   if(target.plan)return reserveDetail(d?1:0,d?0:1,d?FACE:TRIANGLE,a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d?.[0],d?.[1],d?.[2],tint,m);
   const start=target.v.length/3;
   // A directed, vertical span can be cut into matching rectangular or
   // trapezoid panels. Discard trim and horizontal caps from the shell.
   if(model.capture&&target===model.base&&d&&(model.raked||a[0]===b[0]&&a[2]===b[2]&&c[0]===d[0]&&c[2]===d[2])){
     const w=Math.hypot(a[0]-d[0],a[2]-d[2]),h0=b[1]-a[1],h1=c[1]-d[1];
     if(w>=(model.raked?.31:2.25)&&Math.min(h0,h1)>(model.shortPanels?.25:1.98))
       model.capture.push({offset:start*3,w,h0,h1,tint,m})
   }
   vertex(a,tint,m);vertex(b,tint,m,255);vertex(c,tint,m,255,255);
   target.i.push(start,start+1,start+2);
   if(d){vertex(d,tint,m,0,255);target.i.push(start,start+2,start+3)}
 }
 function hit(x,z,w,d,base,top,rot=0,round=false){
   const c=Math.cos(rot),t=Math.sin(rot),rx=(Math.abs(c)*w+Math.abs(t)*d)*.5,rz=(Math.abs(c)*d+Math.abs(t)*w)*.5;
   model.hit.push({x,z,w:w*.5,d:d*.5,base,top,round,c,t,rx,rz});
   // Include overhangs of pavilion roofs and approach steps even if they
   // sit beyond the building reservation used by the procedural blocks.
   model.rx=Math.max(model.rx,Math.abs(x*model.c-z*model.t)+Math.abs(model.c)*rx+Math.abs(model.t)*rz);
   model.rz=Math.max(model.rz,Math.abs(z*model.c+x*model.t)+Math.abs(model.t)*rx+Math.abs(model.c)*rz)
 }
 function diskHit(x,z,r,lo,hi){hit(x,z,r*2,r*2,lo,hi,0,true)}
 // 240–243 describe repeated facade bays. A horizontal slab never
 // inherits the vertical window grid or its night emission.
 function slabInk(m){return m>=240&&m<=243?0:m}
 function box(x,z,w,d,lo,hi,c,m=0,a=0,solid=false){
   if(target.plan){
     if(solid)hit(x,z,w,d,lo,hi,a);
     return reserveDetail(lo>.08?6:5,0,BOX,x,z,w,d,lo,hi,c,m,a)
   }
   const u=Math.cos(a)*w*.5,v=Math.sin(a)*w*.5,r=Math.sin(a)*d*.5,s=Math.cos(a)*d*.5;
   const p=[x-u+r,lo,z-v-s],q=[x+u+r,lo,z+v-s],f=[x+u-r,lo,z+v+s],g=[x-u-r,lo,z-v+s];
   const P=[p[0],hi,p[2]],Q=[q[0],hi,q[2]],F=[f[0],hi,f[2]],G=[g[0],hi,g[2]];
   quad(p,P,Q,q,c,m);quad(q,Q,F,f,c,m);quad(f,F,G,g,c,m);quad(g,G,P,p,c,m);
   const cap=slabInk(m);
   quad(P,G,F,Q,c,cap);if(lo>.08)quad(p,q,f,g,c,cap);
   if(solid)hit(x,z,w,d,lo,hi,a)
 }
 function block(x,z,w,d,lo,hi,c,m=0,a=0){box(x,z,w,d,lo,hi,c,m,a,true)}
 function pt(x,z,r,y,a,scale=1){return [x+Math.cos(a)*r,y,z+Math.sin(a)*r*scale]}
 function drum(x,z,y,h,r,R,c,m=0,n=12,scale=1,cap=true,phase=0){
   if(target.plan)return reserveDetail(n,cap?n*(y>.05?2:1):0,POST,x,z,y,h,r,R,c,m,n,scale,cap,phase);
   let p=pt(x,z,r,y,phase,scale),q=pt(x,z,R,h,phase,scale);
   for(let i=1;i<=n;i++){
     const a=phase+twice*i/n,P=pt(x,z,r,y,a,scale),Q=pt(x,z,R,h,a,scale);
     quad(p,q,Q,P,c,m);
     if(cap){const k=slabInk(m);quad(q,[x,h,z],Q,null,c,k);if(y>.05)quad(p,P,[x,y,z],null,c,k)}
     p=P;q=Q
   }
 }
 function ring(x,z,y,r,R,c,m=0,n=40,scale=1,start=0,end=twice){
   if(target.plan)return reserveDetail(r===0?0:n,r===0?n:0,RING,x,z,y,r,R,c,m,n,scale,start,end);
   let p=pt(x,z,r,y,start,scale),q=pt(x,z,R,y,start,scale);
   for(let i=1;i<=n;i++){
     const a=start+(end-start)*i/n,P=pt(x,z,r,y,a,scale),Q=pt(x,z,R,y,a,scale);
     if(r===0)quad(p,Q,q,null,c,m);else quad(p,P,Q,q,c,m);
     p=P;q=Q
   }
 }
 // A true three-dimensional strut. Pick a stable basis for vertical poles.
 function rod(p,q,r,c,m=0,sides=4,upright=false){
   let x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],len=Math.hypot(x,y,z);
   if(len<.001)return;
   if(target.plan)return reserveDetail(sides,0,ROD,p[0],p[1],p[2],q[0],q[1],q[2],r,c,m,sides,upright);
   x/=len;y/=len;z/=len;
   const f=Math.hypot(x,z),u=f<.0001?1:z/f,v=f<.0001?0:-x/f;
   const ax=y*v,ay=z*u-x*v,az=-y*u;
   let a,b;
   for(let i=0;i<=sides;i++){
     const d=(i+.5)*twice/sides,l=Math.cos(d)*r,w=Math.sin(d)*r;
     const dx=u*l+ax*w,dy=ay*w,dz=v*l+az*w;
     const A=[p[0]+dx,p[1]+dy,p[2]+dz],B=[q[0]+dx,q[1]+dy,q[2]+dz];
     // Follow the axis on structural posts and sculptures. The same four
     // vertices and winding expose a vertical skin without adding hitboxes.
     if(i){
       if(upright&&model.raked)quad(A,B,b,a,c,m);
       else quad(a,A,B,b,c,m)
     }
     a=A;b=B
   }
 }
 function sign(text,x,y,z,w,h,c,ang=0){
   let n=signs.indexOf(text);if(n<0){n=signs.length;signs.push(text)}
   if(target.plan)return reserveDetail(1,0,LETTER,n,x,y,z,w,h,c,ang);
   letter(n,x,y,z,w,h,c,ang)
 }
 function letter(n,x,y,z,w,h,c,ang){
   const a=Math.cos(ang)*w*.5,b=Math.sin(ang)*w*.5;
   // Retain legacy IDs and the two byte UVs. Beyond #217 the high
   // seven bits of U hold the row within a bank of 128 labels.
   const bank=n-218;
   if(bank>=512)throw Error("City lettering atlas full");
   quad([x-a,y-h*.5,z-b],[x+a,y-h*.5,z+b],[x+a,y+h*.5,z+b],[x-a,y+h*.5,z-b],c,bank<0?16+n:246+(bank>>7));
   if(bank>=0){
     const uv=target.uv.data,i=target.uv.length-8,bits=(bank&127)*2;
     uv[i]=uv[i+6]=bits;uv[i+2]=uv[i+4]=bits+1
   }
 }
 function lampPost(x,z,h=6){
   const first=target.i.length;
   drum(x,z,0,h,.14,.09,0x36414b,0,6,1,false);
   drum(x,z,h-.25,h+.23,.265,.395,0xfde09b,whiteLight,6);
   drum(x,z,h+.23,h+.4,.46,.15,0x273749,0,6);
   if(typeof CityProps==='undefined')return diskHit(x,z,.145,0,h);
   const [X,Z]=world(x,z),head=CityProps.body(X,h+.06,Z,.78,.64,.78,0xfde09b);
   CityProps.tag(target,first,'lamp',X,0,Z,.29,h,0x36414b,head)
 }
 function tree(x,z,h,slim=false){
   const first=target.i.length;
   const d=h*(slim?.12:.32);
   drum(x,z,0,h*.58,.174,.117,0x765741,0,6,1,false);
   drum(x,z,h*.32,h*.55,d*.54,d,0x487049,0,7,1,false);
   drum(x,z,h*.55,h*.87,d,d*.61,0x63915a,0,7,1,false);
   drum(x,z,h*.87,h,d*.61,.08,0x86a85f,0,7,1,true);
   if(typeof CityProps==='undefined')return diskHit(x,z,.165,0,h*.58);
   const [X,Z]=world(x,z);
   CityProps.tag(target,first,'tree',X,0,Z,.33,h*.58,0x63915a,CityProps.crown(X,h*.66,Z,d,h*.68,0x63915a))
 }
