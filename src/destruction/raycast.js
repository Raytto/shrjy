const hitTypes={core:2,wall:1};
function planGap(o,x,z){
 const u=x-o.x,v=z-o.z;
 return [max(0,abs(u*o.oc-v*o.os)-o.ow*.5),max(0,abs(u*o.os+v*o.oc)-o.od*.5)]
}
function pointGap(p,o){
 const dy=max(0,abs(p.y-o.y)-o.h*.5);
 if(o.ow&&!o.falling){const [dx,dz]=planGap(o,p.x,p.z);return hypot(dx,dy,dz)}
 return hypot(max(0,abs(p.x-o.x)-o.w*.5),dy,max(0,abs(p.z-o.z)-o.d*.5))
}
function scanRay(origin,direction,dist=150,actors=true,world=true,skip=null,clearLeaves=false){
 const invX=1/(direction.x||1e-10),invY=1/(direction.y||1e-10),invZ=1/(direction.z||1e-10);
 const x=origin.x,y=origin.y,z=origin.z;
 let hit=null,axis=0,carNormal=null;
 function box(o,cx,cy,cz,w,h,d){
    let a=(cx-w*.5-x)*invX,b=(cx+w*.5-x)*invX,c=(cy-h*.5-y)*invY,e=(cy+h*.5-y)*invY,f=(cz-d*.5-z)*invZ,g=(cz+d*.5-z)*invZ;
    let tx=min(a,b),ty=min(c,e),tz=min(f,g),lo=max(tx,ty,tz),hi=min(max(a,b),max(c,e),max(f,g));
    if(lo<.045&&!o.ow||lo>=dist||hi<lo)return;
    if(o.type==='pave'&&isRiver(x+direction.x*lo,z+direction.z*lo))return;
    if(o.ow&&!o.falling){
      // A rotated step should hit where its tread is visible, not at the corner of its world AABB.
      const X=(x-cx)*o.oc-(z-cz)*o.os,Z=(x-cx)*o.os+(z-cz)*o.oc;
      const U=1/((direction.x*o.oc-direction.z*o.os)||1e-10),VZ=1/((direction.x*o.os+direction.z*o.oc)||1e-10);
      a=(-X-o.ow*.5)*U;b=(-X+o.ow*.5)*U;f=(-Z-o.od*.5)*VZ;g=(-Z+o.od*.5)*VZ;
      tx=min(a,b);tz=min(f,g);lo=max(tx,ty,tz);hi=min(max(a,b),max(c,e),max(f,g));
      if(lo<.045||lo>=dist||hi<lo)return
    }
    axis=lo===ty?2:lo===tx?1:3;dist=lo;hit=o;
 }
 if(world){
    // Traverse only cells crossed by this ray. A moving floor is tracked separately during its fall.
    const stamp=++rayEpoch;
    let i=floor(x*.25),j=floor(z*.25),di=Math.sign(direction.x),dj=Math.sign(direction.z);
    const dtX=di?abs(invX)*4:Infinity,dtZ=dj?abs(invZ)*4:Infinity;
    let tx=di?((i+(di>0?1:0))*4-x)*invX:Infinity,tz=dj?((j+(dj>0?1:0))*4-z)*invZ:Infinity;
    const visit=o=>{
     if(o.dead||o.rayTest===stamp)return;o.rayTest=stamp;
     if(skip&&skip(o))return;
     if(o.multi||o.falling&&o.draw.length){
       const h=Members.ray(o,origin,direction,dist);
       if(h){axis=h.axis;dist=h.dist;hit=o}
       return
     }
     if(o.fixture&&!o.falling&&o.draw.length){
       const h=Scenery.ray(o,origin,direction,dist);
       if(h){axis=h.axis;dist=h.dist;hit=o}
       return
     }
     box(o,o.x,o.y,o.z,o.w,o.h,o.d);
     if(clearLeaves&&o.type==='tree')return;
     const p=o.cityProp?o.over:o.treeTop;
     if(p){
       box(o,p.x,p.y,p.z,p.w,p.h,p.d)
     }else if(o.type==='tree')box(o,o.x,o.y+o.h*.5-.35,o.z,3.64,2.85,3.64);
    };
    // A high placement sightline may cross more cells than a normal interaction.
    const end=dist>1500?max(574,ceil(dist*(abs(direction.x)+abs(direction.z))*.25)+3):574;
    for(let steps=0;steps<end;steps++){
      const key=cellID(i,j),list=grid.read?grid.read(key):grid.get(key);
      if(list)for(let k=0;k<list.length;k++)if(!list[k].falling)visit(list[k]);
      if(min(tx,tz)>dist||!(di||dj))break;
      if(tx<tz){i+=di;tx+=dtX}else{j+=dj;tz+=dtZ}
    }
    for(const event of cascades)for(const o of event.list)visit(o);
    if(typeof HospitalNet!=='undefined')HospitalNet.scan(x,z,dist,box);
    if(typeof WorkshopFront!=='undefined')WorkshopFront.scan?.(x,z,dist,box)
 }
 if(actors){
  for(const c of cars)if(!c.dead&&c!==vehicle){
    const h=StreetDamage.carRay(c,origin,direction,dist);
    if(h){carNormal=h.n;hit=c;dist=h.d}
  }
  for(const n of crowd)if(StreetDamage.canFall(n))box(n,n.x,n.y+.85,n.z,.76,1.79,.76);
 }
 if(world){
   if(direction.y<-.00001&&y>0){
      const d=-y*invY;
      if(d>.045&&d<dist){const tile=pavementAt(x+direction.x*d,z+direction.z*d);
          if(tile){axis=2;dist=d;hit=tile}}
   }
   const plain=CDTerrain.ray(origin,direction,dist);
   if(plain)dist=plain.d;
   const metro=CDRoads.ray?.(origin,direction,dist);
   if(metro)dist=metro.d;
   const mountain=Longquan.ray(origin,direction,dist);
   if(mountain)dist=mountain.d;
   const p=Peak.ray(origin,direction,dist);
   if(p&&p.d<dist)return {d:p.d,n:p.n,p:V(p.x,p.y,p.z),o:{type:'rock',terrain:true,mat:p.mat,color:p.color,solid:true,x:p.x,y:p.y,z:p.z,draw:[],dead:false}}
   if(mountain)return mountain;
   if(metro)return metro;
   if(plain)return plain
 }
 const n=V(axis===1?-Math.sign(invX):0,axis===2?-Math.sign(invY):0,axis===3?-Math.sign(invZ):0);
 return {o:hit,d:dist,p:origin.clone().addScaledVector(direction,dist),n:hit?.type==='car'?carNormal:n};
}
