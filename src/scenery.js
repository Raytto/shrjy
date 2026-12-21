// Collision and break-up use the source pieces. Keep decorative water plants,
// ground paint, animated doors and distant skyline scenery out of the grid.
const Scenery=(()=>{
 const office=new Set(['chair','desk','cabinet']);
 function furniture(o,mat){
   if(!o)return o;
   if(mat)o.fracture=mat;
   o.fixture=true;o.lowSolid=true;
   return o
 }
 // Use a rotated footprint only when it agrees with the existing broad phase.
 // Some short benches deliberately leave a circulation strip along one edge.
 function orient(o,r){
   if(o.ow||!r)return;
   const m=r.m.elements,w=hypot(m[0],m[2]),d=hypot(m[8],m[10]);
   if(w<.04||d<.04||abs(m[12]-o.x)+abs(m[14]-o.z)>.045)return;
   const c=m[0]/w,s=-m[2]/w;
   if(abs(c*s)<.018)return;
   const W=abs(c)*w+abs(s)*d,D=abs(c)*d+abs(s)*w;
   if(abs(o.w-W)+abs(o.d-D)>.09)return;
   o.ow=w;o.od=d;o.oc=c;o.os=s
 }
 function seal(){for(const _ of sealSteps()){}}
 function* sealSteps(){
   let i=0;
   for(const o of parts){
     if(++i%4096===0)yield;
     Kerbs.classify(o);
     if(o.dead||o.streetTag||!o.draw.length)continue;
     if(o.type==='shrub'){
       if(o.gxWet||o.h<.27)continue;
       o.solid=o.lowSolid=true;
       if(!o.fracture)o.fracture='foliage'
     }else if(o.type==='trim'&&!o.b&&!o.solid&&o.draw[0].t===52&&o.h>.4){
       o.solid=o.lowSolid=true;o.fracture='foliage';orient(o,o.draw[0])
     }else if(o.type==='pathLight'){
       o.solid=o.lowSolid=true;o.fracture='metal'
     }else if(o.type==='wallInner'&&o.b&&o.solid&&o.h<=1.54&&o.draw[0].t===51&&o.draw.length>1){
       furniture(o);orient(o,o.draw[0])
     }else if(o.solid&&(o.type==='bench'||office.has(o.type)||o.fixture)){
       furniture(o);orient(o,o.draw[0])
     }else if(o.type==='bollard'||o.type==='crate'||o.type==='lamp'){
       o.lowSolid=true;o.fracture=o.type==='crate'?'wood':'metal'
     }
   }
 }
 function buoy(x,z,y,w,h,depth,color,tex,top=0,lamp=.34,cap=.94){
   const height=top?top+cap*.5-y+h*.5:h;
   const o=anchor(null,'buoy',x,y+(height-h)*.5,z,w,height,depth,color);
   o.fracture='metal';
   form(o,x,y,z,w,h,depth,color,tex,0,0,0,1,1,1,farfield);
   if(top)form(o,x,top,z,lamp,cap,lamp,0xfff5d8,7,0,0,0,1,1,1,farfield);
   if(!o.draw.length)o.dead=true
 }
 // Test the actual slats, desk tops, legs and cushions. A ray through the gap
 // below a table should still reach the object behind it. Project into each
 // orthogonal basis directly, without allocating or inverting a matrix per row.
 function ray(o,p,v,dist){
   let axis=0;
   for(const r of o.draw){
     const e=r.m.elements;
     const x=p.x-e[12],y=p.y-e[13],z=p.z-e[14];
     if(r.range&&x*x+y*y+z*z>r.range)continue;
     if(r.detail>0&&x*x+y*y+z*z>(r.detail===1?33*33:16*16))continue;
     let lo=-Infinity,hi=dist,face=0;
     for(let i=0;i<=8;i+=4){
       const a=e[i],b=e[i+1],c=e[i+2],extent=.5*(a*a+b*b+c*c);
       const s=a*x+b*y+c*z,d=a*v.x+b*v.y+c*v.z;
       if(abs(d)<1e-10){
         if(abs(s)>extent||extent<1e-12){hi=-1;break}
         continue
       }
       const near=((d<0?extent:-extent)-s)/d;
       if(near>lo){
          lo=near;
          face=abs(b)>max(abs(a),abs(c))?2:abs(a)>abs(c)?1:3
       }
       hi=min(hi,((d<0?-extent:extent)-s)/d);
       if(hi<lo)break
     }
     if(lo>=.045&&lo<dist&&lo<=hi){dist=lo;axis=face}
   }
   return axis?{axis,dist}:null
 }
 // A short-range contact can be above a seat's walking height (a seat back),
 // or outside the desk's flat top (a monitor). Test the same visible rows.
 function gap(o,p){
   let best=Infinity;
   for(const r of o.draw){
     const e=r.m.elements,x=p.x-e[12],y=p.y-e[13],z=p.z-e[14];
     let sum=0;
     for(let i=0;i<=8;i+=4){
       const a=e[i],b=e[i+1],c=e[i+2],l2=a*a+b*b+c*c;
       if(l2<1e-12){sum=Infinity;break}
       const q=max(0,abs(x*a+y*b+z*c)-l2*.5);
       sum+=q*q/l2
     }
     if(sum<best)best=sum;
     if(best===0)break
   }
   return sqrt(best)
 }
 // Seats at the hand-built software park are already drawn in the near-field
 // office pass. Register their exact transforms only when their bay is visited.
 // A collapsed seat can move in the existing fall solver like any other part.
 const record={mesh:{setMatrixAt(k,m){(k.current||(k.current=M())).copy(m)}}};
 function chair(d,i,s,x,z,yaw,seed,color,metal,matte){
   const id=2*(i+1)+(s>0?1:0),row=d.chairs||(d.chairs=[]);
   if(row[id])return row[id];
   const owner=d.owners?d.owners[i+1]:d.o;
   if(owner.dead||owner.falling||owner.b.fall)return null;
   const c=cos(d.a),a=sin(d.a),u=d.x+x*c+z*a,v=d.z+z*c-x*a;
   const C=cos(d.a+yaw),S=sin(d.a+yaw),w=.626,h=.591;
   // The walkable top is the cushion. The back and headrest are narrower and
   // handled by ray() and gap(), without a flat invisible platform above it.
   const o=furniture(anchor(owner.b,'chair',u,d.y+.464,v,abs(C)*w+abs(S)*h,.172,abs(S)*w+abs(C)*h,color,owner.l),'metal');
   o.ow=w;o.od=h;o.oc=C;o.os=S;o.officeSeat=true;
   function box(y,dz,W,H,D,tint,t=4,rot=yaw,pitch=0,range=1385){
     const m=trs(M(),u+dz*a,d.y+y,v+dz*c,W,H,D,d.a+rot,pitch);
     o.draw.push({B:record,k:{},m,c:tint,t,range})
   }
   box(.464,0,.62,.172,.543,color);
   box(.83,.244*s,.636,.683,.108,seed%7===2?d.hue:color,4,yaw,.069*s);
   box(.236,0,.107,.379,.119,metal,5,0,0,597);
   box(.067,0,.592,.076,.164,matte,5,yaw,0,597);
   box(.07,0,.579,.071,.124,matte,5,yaw+HPI,0,223);
   box(1.248,.296*s,.383,.166,.141,matte,4,yaw,0,223);
   const screen=trs(M(),u+(.237*s-z)*a,d.y+1.199,v+(.237*s-z)*c,.757,.458,.079,d.a);
   owner.draw.push({B:record,k:{},m:screen,c:matte,t:4,range:1385});
   const primary=i===0&&d.service&&s===1;
   o.workSeat={desk:owner,a:d.a+(s<0?PI:0),py:d.y,primary,depth:abs(z)-(primary?.356:.291)};
   row[id]=o;
   return o
 }
 function drawChair(o,batch,dist){
   if(!o||o.dead)return false;
   for(const r of o.draw)if(dist<=r.range)batch.add(r.k.current||r.m,r.c,r.t);
   return !o.falling
 }
 return {seal,sealSteps,furniture,ray,gap,chair,drawChair,buoy}
})();
