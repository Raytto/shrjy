// A workshop of small reusable meshes. z runs from fingertips to wrist,
// +Y is the open palm. Nothing is added to the permanent city batches.
function pebbleWorkshop(world,style){
 const solid=(color,bits={})=>new T.MeshStandardMaterial({color,roughness:.87,metalness:0,...bits});
 const group=parent=>{const n=new T.Scene();parent.add(n);return n};
 const add=(parent,g,m,x=0,y=0,z=0)=>{
   const o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);return o
 };
 const sphere=new T.SphereGeometry(1,12,8);
 function oval(parent,m,x,y,z,w,h,d){
   const o=add(parent,sphere,m,x,y,z);o.scale.set(w,h,d);return o
 }
 // Closed elliptical cross sections. Ring offsets keep palm, knuckles
 // and the fleshy base of the thumb continuous when the wrist turns.
 function loft(rows,n=12){
   const pos=[],ix=[];
   rows.forEach(([z,w,h,y=0,x=0],j)=>{
     for(let i=0;i<n;i++){
       const a=TAU*i/n,b=j*n+i,c=j*n+(i+1)%n;
       pos.push(x+w*cos(a),y+h*sin(a),z);
       if(j)ix.push(b-n,c-n,b,b,c-n,c)
     }
   });
   for(let i=1,end=n*(rows.length-1);i<n-1;i++)ix.push(0,i+1,i,end,end+i,end+i+1);
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(pos),3));g.setIndex(ix);g.computeVertexNormals();
   return g
 }
 function rock(id){
   // Chipped river quartz. Deform by position, so shared corners on the
   // non-indexed icosahedron stay welded. One pale intrusion cuts the faces.
   const geo=new T.IcosahedronGeometry(1,2),v=geo.getAttribute('position');
   const base=new T.Color([0xd0c5ae,0xb6b7b2,0xe1d9c6,0x949c9e,0xb4aa9f,0xdddace,0xa9adb6,0xcfc1b0][id]);
   const color=[];
   for(let i=0;i<v.count;i++){
     const a=v.getX(i),b=v.getY(i),c=v.getZ(i),salt=id*2.125;
     const d=1+.09*sin(a*3.14+c*2+salt)*cos(b*3-salt)+.045*cos(6*b+3*c+2*salt);
     const x=(a*d+.081*b)*(.029+.0025*cos(salt)),y=max(-.767,(b*d+.059*c))*(.0186+.002*cos(salt)),z=(c*d-.1*a)*(.023+.0029*sin(salt));
     v.setXYZ(i,x,y,z);
     const vein=abs(b*.5+a*.36+c*.78+.16*sin(a*6+b+salt)-.26);
     const light=.81+.154*cos(salt+.91*i)+.16*(b+1)*.5+(vein<.125?.32:0);
     color.push(base.r*light,base.g*light,base.b*light)
   }
   geo.setAttribute('color',new T.BufferAttribute(new Float32Array(color),3));
   geo.computeVertexNormals();
   return add(world,geo,solid(0xffffff,{vertexColors:true,flatShading:true}))
 }
 const skinColor=style.skin??0xe4a175;
 const skin=solid(skinColor),shade=solid(new T.Color(skinColor).multiplyScalar(.83));
 const crease=solid(new T.Color(skinColor).multiplyScalar(.52));
 const nail=solid(new T.Color(skinColor).lerp(new T.Color(0xf5d3bd),.52));
 const coat=solid(style.coat??0x355862),edging=solid(0x163542),trim=solid(0xdca85e);
 const hand=group(world),digits=[];
 add(hand,loft([[-.072,.038,.008,.005],[-.057,.062,.019,.001],[-.023,.066,.023],
    [.018,.061,.024],[.051,.054,.021],[.079,.047,.018],[.091,.041,.016]],18),skin);
 oval(hand,skin,.035,.011,.027,.029,.017,.044).rotation.y=.29;
 oval(hand,skin,-.035,.007,.021,.022,.013,.045).rotation.y=-.1;
 for(const [x,z,l,a] of [[-.014,-.036,.037,.12],[.012,-.014,.027,-.3],[.018,.017,.024,-1.21]]){
   oval(hand,shade,x,.023,z,l,.0009,.001).rotation.y=a
 }
 function finger(x,y,z,len,width,angle,thumb=false){
   const joints=[],parts=thumb?[.54,.46]:[.44,.318,.242];
   let parent=hand;
   parts.forEach((f,i)=>{
     const segment=group(parent),l=len*f,w=width*(1-i*.094);
     segment.position.set(i?0:x,i?0:y,i?-len*parts[i-1]:z);
     const end=i===parts.length-1;
     add(segment,loft([[-l-.0035,w*(end?.35:.85),w*.58],[-l+.0005,w*.91,w*.83],
        [-l*.63,w*.98,w*.92],[-.004,w,.94*w],[.004,w*.85,w*.76]],12),skin);
     if(i)oval(segment,skin,0,0,.0005,w*.982,w*.95,w*1.02);
     if(end)oval(segment,nail,0,-w*.78,-l*.64,w*.61,w*.16,l*.34);
     else oval(segment,shade,0,w*.893,-l+.005,w*.65,w*.048,.00082);
     joints.push(segment);parent=segment
   });
   digits.push({joints,angle,thumb})
 }
 for(const d of [[-.046,0,-.046,.085,.0131,.226],[-.016,.001,-.057,.103,.0146,.078],
   [.015,.001,-.059,.109,.0153,-.046],[.046,.002,-.052,.099,.0145,-.147],
   [.05,.007,.017,.098,.018,-.98,true]])finger(...d);
 // The cuff covers the join with the separately aimed forearm.
 add(hand,loft([[.058,.044,.018],[.098,.046,.024],[.13,.047,.027]]),skin);
 const sleeve=group(world);
 add(sleeve,loft([[-.018,.051,.035],[.016,.057,.04],[.077,.055,.042],[.20,.072,.059],[.44,.081,.072],[.96,.093,.078]]),coat);
 add(sleeve,loft([[-.0181,.051,.035],[-.008,.056,.039],[.022,.058,.043],[.032,.057,.042]]),edging);
 add(sleeve,loft([[.018,.059,.0435],[.024,.059,.0435]]),trim);
 const wrist=V(),arm=V(),axis=V(0,0,1);
 function pose(x,y,z,tilt,turn,rotation,bend,scale){
   hand.position.set(x,y,z);hand.scale.setScalar(scale);
   hand.rotation.set(tilt,turn,rotation,'YXZ');
   for(const {joints,angle,thumb} of digits)joints.forEach((joint,i)=>{
      joint.rotation.set(thumb?.026+bend*(i?.64:.81):.057+bend*[.65,1.07,.68][i],
        i?thumb?.46*bend:0:angle*(1-bend*.46),thumb?-.39:0,'YXZ')
   });
   wrist.set(0,0,.111).applyQuaternion(hand.quaternion).multiplyScalar(scale).add(hand.position);
   sleeve.position.copy(wrist);sleeve.scale.setScalar(scale);
   arm.set(.465+.26*x,.13,.663).sub(wrist).normalize();
   sleeve.quaternion.setFromUnitVectors(axis,arm)
 }
 function decal(draw,span=256){
   const c=document.createElement('canvas');c.width=c.height=span;
   const ctx=c.getContext('2d');ctx.translate(span/2,span/2);ctx.scale(span/2,span/2);draw(ctx);
   const tex=new T.CanvasTexture(c);tex.colorSpace='srgb';
   const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,toneMapped:false});
   const m=add(world,new T.PlaneGeometry(2,2),mat);m.rotation.x=-HPI;
   return m
 }
 function shadow(){
   const p=decal(ctx=>{
     const g=ctx.createRadialGradient(0,0,.03,0,0,1);
     g.addColorStop(0,'rgba(19,13,10,.96)');g.addColorStop(.48,'rgba(14,16,21,.54)');g.addColorStop(1,'rgba(9,12,16,0)');
     ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2)
   },64);p.renderOrder=1;return p
 }
 function ring(type,color){
    const o=decal(ctx=>{
      const circle=(r,l,t,a=0,b=TAU)=>{ctx.strokeStyle=t;ctx.lineWidth=l;ctx.beginPath();ctx.arc(0,0,r,a,b);ctx.stroke()};
      const blush=ctx.createRadialGradient(0,0,.16,0,0,.945);
      blush.addColorStop(0,color+'03');blush.addColorStop(.75,color+'2a');blush.addColorStop(1,color+'08');
      ctx.fillStyle=blush;ctx.beginPath();ctx.arc(0,0,.91,0,TAU);ctx.fill();
      circle(.876,.114,'#102534ae');
      if(type===1)ctx.setLineDash([.166,.064]);
      circle(.876,.064,color);ctx.setLineDash([]);
      for(let i=0;i<4;i++)circle(.955,.054,color,i*HPI-.154,i*HPI+.154);
      if(type===1){
        circle(.61,.012,color+'a0');
        ctx.fillStyle=color;ctx.beginPath();ctx.arc(0,0,.043,0,TAU);ctx.fill()
      }
    });
    o.renderOrder=3+type;return o
 }
 return {rock,hand,pose,ring,shadow,group,add,solid}
}
