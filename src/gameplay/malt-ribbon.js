// The main ribbon and two coils are continuous, indexed meshes. Transport
// the cross-section along each curve so the glossy ridges do not flip when
// the two sticks pass over one another. Only the vertex arrays change.
function candyRibbon(scene){
 const glaze=new T.MeshStandardMaterial({roughness:.19,metalness:.04,vertexColors:true});
 const edge=new T.Color(),core=new T.Color(),foam=new T.Color(),color=new T.Color();
 const tangent=V(),normal=V(),cross=V(),v=V();
 function tube(rows,cols,threads=0){
   const geometry=new T.BufferGeometry(),index=[];
   const count=(rows+1)*(cols+8*threads);
   const position=new T.BufferAttribute(new Float32Array(3*count),3);
   const tint=new T.BufferAttribute(new Float32Array(3*count),3);
   geometry.setAttribute('position',position);geometry.setAttribute('color',tint);
   const points=Array.from({length:rows+1},()=>V());
   const ct=[],st=[];
   for(let j=0;j<cols;j++){
     ct.push(cos(TAU*j/cols));st.push(sin(TAU*j/cols));
     for(let i=0;i<rows;i++){
       const a=i*cols+j,b=i*cols+(j+1)%cols;
       index.push(a,b,a+cols,b,b+cols,a+cols)
     }
   }
   for(let h=0;h<threads;h++){
     const base=(rows+1)*(cols+8*h);
     for(let i=0;i<rows;i++)for(let j=0;j<8;j++){
       const a=base+8*i+j,b=base+8*i+(j+1)%8;
       index.push(a,b,a+8,b,b+8,a+8)
     }
   }
   geometry.setIndex(index);
   const mesh=new T.Mesh(geometry,glaze);
   mesh.frustumCulled=false;scene.add(mesh);
   function fill(radius,wind,rotation,bridge,split=0){
     for(let i=0;i<=rows;i++){
       const f=i/rows,p=points[i];
       tangent.subVectors(points[min(i+1,rows)],points[max(i-1,0)]).normalize();
       if(!i)normal.set(0,0,1);
       if(abs(normal.dot(tangent))>.985){
         if(abs(tangent.y)<.78)normal.set(0,1,0);else normal.set(1,0,0)
       }
       cross.crossVectors(tangent,normal).normalize();
       normal.crossVectors(cross,tangent).normalize();
       const band=rotation+wind*f;
       const profile=bridge?.84+.72*(abs(f-.5)*2)**3:
         (.85+.17*sin(f*PI))*min(1,f*14,(1-f)*14);
       for(let j=0;j<cols;j++){
         const a=TAU*j/cols,roll=a*4+band;
         const swirl=.5+.5*cos(roll);
         const r=profile*radius*(.96+.12*swirl+.04*cos(roll*1.75+f));
         const k=i*cols+j;
         v.copy(p).addScaledVector(normal,r*ct[j]*(bridge?.84:1))
           .addScaledVector(cross,r*st[j]*(bridge?1.18:1));
         position.setXYZ(k,v.x,v.y,v.z);
         color.copy(core).lerp(edge,.17*swirl+.49*swirl**6);
         tint.setXYZ(k,color.r,color.g,color.b)
       }
       // Two fine filaments emerge from the same rolled ends. Aerated
       // syrup pulls apart more readily and its outer seam hangs lower.
       for(let h=0;h<threads;h++){
         const t=rotation*.21-f*7.5+h*3.31;
         const gap=radius*(.74+(h?.66:.89)*split*sin(PI*f));
         const x=gap*cos(t),y=gap*sin(t),width=radius*(h?.2:.25);
         color.copy(core).lerp(edge,h?.72:.51);
         for(let j=0;j<8;j++){
           const k=(rows+1)*(cols+8*h)+i*8+j;
           v.copy(p).addScaledVector(normal,x+width*cos(PI*.25*j))
             .addScaledVector(cross,y+width*sin(PI*.25*j));
           v.y-=(h?.005:.008)*sin(PI*f)*split;
           position.setXYZ(k,v.x,v.y,v.z);
           tint.setXYZ(k,color.r,color.g,color.b)
         }
       }
     }
     position.needsUpdate=tint.needsUpdate=true;geometry.computeVertexNormals()
   }
   return {points,mesh,fill,geometry}
 }
 const bridge=tube(46,20,2),loops=[tube(32,10),tube(32,10)];
 const all=[bridge,...loops],axis=V(),side=V(),up=V();
 function coil(tube,q,tip,grip,hand,radius){
   axis.subVectors(tip,grip).normalize();
   side.set(1,0,0);up.crossVectors(axis,side).normalize();side.crossVectors(up,axis);
   const points=tube.points;
   for(let i=0;i<points.length;i++){
     const u=i/(points.length-1),a=hand*(u*TAU*2.33+q.angle);
     const r=radius*(.48+.21*sin(u*PI)+.07*cos(2.2*a+.41));
     points[i].copy(tip).addScaledVector(axis,(u-.5)*radius*1.49)
       .addScaledVector(side,r*cos(a)).addScaledVector(up,r*sin(a))
   }
   tube.fill(radius*.362,13.4,q.angle*hand,false)
 }
 function draw(s,l,r,lg,rg,bead){
   const q=s.q;
   const bite=1-clamp((q.bite-.63)/.26);
   for(const o of all)o.mesh.visible=s.paid&&bite>.01;
   if(!bridge.mesh.visible)return;
   const red=s.color==='red',air=1-exp(-q.work*.206);
   foam.setHex(red?0xffd7ac:0xfff1bd);
   edge.setHex(red?0xff712d:0xaade28).lerp(foam,.88*air);
   core.setHex(red?0xd31221:0x079859).lerp(foam,.63*air);
   const dx=r.x-l.x,dz=r.z-l.z,dy=r.y-l.y,D=hypot(dx,dz);
   const length=hypot(dx,dy,dz)+q.excess;
   const path=bridge.points,n=path.length-1;
   MaltMotion.sag(path,D,dy,q.excess*clamp((D-.009)*50));
   for(let i=0;i<=n;i++){
     const p=path[i],f=i/n;
     const ripple=sin(PI*f)*(.007*q.shiver*cos(TAU*f+q.time*11)+.0022*sin(q.time*3+f*TAU));
     // Vectors reserve their 'y' channel for the analytic height until set().
     p.set(l.x+dx*p.u,l.y+p.y,l.z+dz*p.u+ripple)
   }
   // Approximate conservation of volume. The centre thins as the length
   // grows, leaving a pair of heavier rolled ends clinging to the bamboo.
   const radius=bite*min(.024,.0175*sqrt(.05/max(.02,length)));
   const cap=bite*(.027-.0105*q.stretch),uneven=.11*cos(q.angle+.3);
   bridge.fill(radius,10+10*q.stretch,-2.6*q.angle,true,q.stretch*(.48+.52*air));
   const compact=clamp((.116-q.gap)/.071);
   if(compact>.01){
     const p=path[n/2],ball=compact*cap;
     bead(p.x,p.y-.002,p.z,ball*2.25,ball*1.68,ball*1.86,core.getHex(),q.angle)
   }
   for(let i=0;i<2;i++){
     const hand=i?1:-1,point=i?r:l,size=cap*(1+uneven*hand);
     bead(point.x,point.y,point.z,size*1.61,size*1.53,size*1.69,core.getHex());
     coil(loops[i],q,point,i?rg:lg,hand,size)
   }
 }
 function dispose(){
   for(const {geometry} of all)geometry.dispose();
   glaze.dispose()
 }
 return {draw,dispose}
}
