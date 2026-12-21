 function pages(doc,p,r,Y,impact=false){
   const {b,floors,nx,nz,w,d,dx,dz}=doc;
   if(!b.active||b.fall||p.y>b.H+Y||p.y<-Y)return;
   const [x,z]=project(b,p.x,p.z);
   if(abs(x-doc.u0)>w*.5+r||abs(z-doc.v0)>d*.5+r)return;
   const first=max(0,floor((x-doc.u0-r+w*.5)/dx)),last=min(nx-1,floor((x-doc.u0+r+w*.5)/dx)),
     start=max(0,floor((z-doc.v0-r+d*.5)/dz)),end=min(nz-1,floor((z-doc.v0+r+d*.5)/dz));
   const bottom=rank(doc,p.y-Y),lid=rank(doc,p.y+Y);
   for(let j=start;j<=end;j++)for(let i=first;i<=last;i++){
     const [u,v]=at(doc,i,j),s=(u-x)**2+(v-z)**2;
     if(s>(r+max(dx,dz)*.64)**2)continue;
     for(let n=bottom;n<=lid;n++){
       if(!impact&&(live.size>=maxCells||cost>41000)&&s>14*14)continue;
       const h=floors[n].y;
       occupy(doc,n,i,j,s<(impact?min(35,r):23)**2&&abs(p.y-h)<(impact?Y:11))
     }
   }
 }
 function visit(p,r,Y,impact=false){
    const seen=new Set();
    for(let x=floor((p.x-r)/stride);x<=floor((p.x+r)/stride);x++)
    for(let z=floor((p.z-r)/stride);z<=floor((p.z+r)/stride);z++){
      const set=byZone.get(tileKey(x,z));if(!set)continue;
      for(const d of set)if(!seen.has(d)){seen.add(d);pages(d,p,r,Y,impact)}
    }
 }
 function prime(p,r){
   if(r===0){
     // Physics can run several ticks between draws, especially on mobile.
     // A teleport or a dive must have a floor before the next frame.
     if(abs(p.x-p.floorX)+abs(p.z-p.floorZ)<1.8&&abs(p.y-p.floorY)<1.25)return;
     p.floorX=p.x;p.floorY=p.y;p.floorZ=p.z;
     if(p.y> -3)visit(p,6.1,5.2);
     return
   }
   if(p.y< -2.5-r)return;
   visit(p,min(42,r+16),min(34,r+12),true)
 }
 function prune(eye){
   const release=new Set(),bs=new Set(),keys=new Set(),pressure=cost>49000||live.size>maxCells;
   for(const [k,c] of live){
      const far=(eye.x-c.X)**2+(eye.z-c.Z)**2+.8*(eye.y-c.a.y)**2;
      if(!c.failed&&(far<(pressure?30:58)**2||tick-c.age<(pressure?2:125)))continue;
      if(c.objects.some(o=>o.falling&&!o.dead))continue;
      for(const o of c.objects){release.add(o);cost-=o.draw.length}
      for(const g of c.keys)keys.add(g);
      if(c.cab)cabs.delete(c.cab);
   bs.add(c.doc.b);live.delete(k);
   }
   const purge=list=>{
      let h=0;for(let i=0;i<list.length;i++)if(!release.has(list[i]))list[h++]=list[i];
      list.length=h
   };
   for(const b of bs){
     purge(b.all);
     if(b.indoorStops?.length)b.indoorStops=b.indoorStops.filter(p=>!release.has(p.o))
   }
   for(const k of keys){const a=grid.get(k);if(!a)continue;purge(a);if(!a.length)grid.delete(k)}
 }
 function draw(){
   tick++;
   const p=camera.position;
   if(++sweep>=40||cost>55000){sweep=0;prune(p)}
   if(abs(p.x-lastX)+abs(p.z-lastZ)>3.8||abs(p.y-lastY)>2.09||tick%31===2){
     lastX=p.x;lastY=p.y;lastZ=p.z;visit(p,23,12);
     if(player&&!vehicle&&hypot(player.x-p.x,player.z-p.z)>5)visit(player,13,7)
   }
   camera.getWorldDirection(v);
   for(const c of live.values()){
     const dx=c.X-p.x,dz=c.Z-p.z,dy=c.a.y-p.y,dist=dx*dx+dz*dz+dy*dy;
     const moving=c.doc.b.fall||c.failed;
     if(!moving&&(dist>218*218||dx*v.x+dz*v.z+dy*v.y<-15))continue;
     const limit=dist<16*16?3:dist<33*33?2:dist<79*79?1:0;
     for(const o of c.objects){
       if(o.dead)continue;
       for(const r of o.draw){
         if(r.detail>=limit&&r.detail>0)continue;
         if(out.mesh.count>=out.cap)return;
         out.add(r.k,r.c,r.t)
       }
     }
   }
 }
 function lost(o,falling,center){
   const c=o.interior,b=o.b,doc=b?.framePlan;
   if(!doc)return;
   if(c){
     if(!c.lost){c.lost=new Set();doc.removed.set(c.key,c.lost)}
     c.lost.add(o.uid);
   }
   if(falling)return;
   if(c&&o.type==='floor'){
     // Knock out furniture whose actual feet were on this broken tile.
     for(const a of c.objects)if(furniture(a)&&!a.dead&&!a.falling&&restsOn(a,o))doc.drop.add(a);
     fresh.add(doc)
   }
   if(o.type==='floor'&&!c){
     for(const q of live.values())if(q.doc===doc&&abs(q.a.y-o.y)<.8){
       for(const a of q.objects)if(furniture(a)&&!a.dead&&!a.falling&&restsOn(a,o))doc.drop.add(a)
     }
     if(doc.drop.size)fresh.add(doc)
   }
   if(o.type!=='bearing'&&o.type!=='core')return;
   if(!b.last)Skyline.damage(b);b.last=V(o.x,o.y,o.z);
   const n=c?c.n:rank(doc,clamp(center?.y??o.y,o.y-o.h*.5+.07,o.y+o.h*.5-.07)),a=doc.floors[n],state=doc.byFloor[n];
   const f=c?1:clamp(sqrt(o.w*o.d)*1.28,1.24,2.4);
   state.weight+=f;state.x+=o.x*f;state.z+=o.z*f;
   const [x,z]=project(b,o.x,o.z);
   const i=c?c.i:clamp(floor((x-doc.u0+doc.w*.5)/doc.dx),0,doc.nx-1);
   const j=c?c.j:clamp(floor((z-doc.v0+doc.d*.5)/doc.dz),0,doc.nz-1);
   state.cut.add(i+j*doc.nx);
   const info={n,i,j,o,x:o.x,z:o.z,h:a.y,weight:f};
   doc.fresh.push(info);fresh.add(doc);
 }
