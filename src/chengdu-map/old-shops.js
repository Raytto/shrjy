 // A ground-floor opening is an indentation in the existing address. It
 // never extends the parcel, adds a second building or changes its ID.
 const OldShops=(()=>{
   const plans=new WeakMap();
   // Existing door faces near realigned roads, including the Shuangjian
   // bend. Keep the original bay and unit ID even when another side becomes
   // closer to a road. Relocated foothill shops also keep their old seed.
   const retained=new Map([['l195.86.6a',[2,13.979]],['l181.114.73',[0,6.196]],
     ['l195.76.5y',[1,20.929]],['l614.-75.0z',[2,7.209]]]);
   function frontageOf(b,faces){
     const reserved=retained.get(b.key),i=b.relocated?.i??reserved?.[0];
     if(i==null||faces[0]?.i===i)return faces;
     const loop=Survey.outline.call(b)[0],a=loop[i],q=loop[(i+1)%loop.length];
     if(!a||!q)return faces;
     const dx=q[0]-a[0],dz=q[1]-a[1],length=hypot(dx,dz);
     const f=faces.find(k=>k.i===i)||{i,a,b:q,ux:dx/length,uz:dz/length,length,
       mx:(a[0]+q[0])*.5,mz:(a[1]+q[1])*.5,gap:reserved?.[1]??2.12};
     return [f,...faces.filter(v=>v.i!==i)].slice(0,2)
   }
   const localU=(p,x,z)=>(x-p.x)*p.ux+(z-p.z)*p.uz;
   const localD=(p,x,z)=>(z-p.z)*p.ux-(x-p.x)*p.uz;
   const point=(p,u,y,d)=>[p.x+p.ux*u-p.uz*d,y,p.z+p.uz*u+p.ux*d];
   // Clip every other edge against the proposed room and its setback.
   // Checking just the four corners misses thin light wells and U shapes.
   function fits(b,f,p){
     for(const d of [-1,p.depth+.22])for(const u of [-p.w,0,p.w]){
       const [x,,z]=point(p,u,0,d);
       if(!CDTerrain.plain(x,z))return false;
     }
     // Two measured footprints can be much closer than their bounding
     // circles suggest. Include neighbours across a tile boundary, even
     // if their owner is not drawn yet. Fallen buildings are still reserved.
     if(b.survey)for(const d of [-1.27,-.42,.42,1.3,2.2,p.depth-.25]){
       const [x,,z]=point(p,0,0,d);
       ensureLots(x,z);
       const q=fine.get(cell(x,z));
       if(q&&(q.lots.some(o=>o!==b&&o.key!==b.key&&overlapsLot(o,x,z,.815))||
         q.piers.some(o=>(o.x-x)**2+(o.z-z)**2<(o.w+.815)**2)||
         q.ways.some(a=>(a.y||a.dy)&&height(a,x,z)>.21&&height(a,x,z)<3.4&&nearCurve(a,x,z,.86))))return false
     }
     if(!b.rings)return (f.i%2?b.w:b.d)*2>p.depth+.48;
     for(const loop of b.rings)for(let j=0;j<loop.length;j++){
       if(loop===b.rings[0]&&f.i===j)continue;
       const a=loop[j],c=loop[(j+1)%loop.length];
       const l=localU(p,...a),r=localU(p,...c),d=localD(p,...a),e=localD(p,...c);
       if(min(l,r)>p.w+.21||max(l,r)<-p.w-.21||min(d,e)>p.depth+.28||max(d,e)<-1.91)continue;
       let lo=0,hi=1;
       for(const [x,v,L,H] of [[l,r-l,-p.w-.21,p.w+.21],[d,e-d,-1.91,p.depth+.28]]){
         if(abs(v)<1e-7)continue;
         lo=max(lo,((v>0?L:H)-x)/v);hi=min(hi,((v>0?H:L)-x)/v)
       }
       if(lo<=hi)return false
     }
     const [x,,z]=point(p,0,0,p.depth*.5);
     return b.distance(x,z)<.0001
   }
   function make(b,s,fronts){
     if(!s)return null;
     const h=b.h/OldHomes.levelsOf(b);
     if(h<2.73)return null;
     const faces=frontageOf(b,fronts||streetSides(Survey.outline.call(b)[0]));
     const f=faces[0];
     if(!f||f.length<4.15)return null;
     const bays=max(1,round(f.length/3.35)),bay=f.length/bays;
     const n=bays>=3?2:1,slot=(s>>>5)%(bays-n+1);
     const offset=(slot+n*.5)*bay-f.length*.5,{mx,mz,ux,uz}=f;
     const x=mx+offset*ux,z=mz+offset*uz;
     const id=(b.key||'l'+floor(b.x/32)+'.'+floor(b.z/32))+':'+f.i+':'+slot;
     const p={id,x,z,ux,uz,slot,n,bays,bay,offset,s,h,faces,w:n*bay*.5-.16,
       door:min(1.31,n*bay*.5-.335),height:min(h*.792,2.34),ceiling:min(h-.16,2.81),
       depth:3.34+((s>>>13)%5)*.24,style:(s>>>11)%8,open:false};
     if((s>>>18)%5>=2||f.gap<1.42||p.w<1.27||!fits(b,f,p))return p;
     p.open=true;
     // Every opaque furnishing shares these same bounds with player
     // collision and camera, projectile and sight rays.
     const {w,depth:d}=p;
     p.shelves=[[-w+.04,w-.04,d-.47,d-.035,2.04]];
     for(const side of [-1,1]){
       const l=side<0?-w+.04:w-.46;
       p.shelves.push([l,l+.42,.66,d-.53,side===1?1.69:2.03])
     }
     if(w>2.32){
       const l=s&4?w-1.13:-w+.53;
       p.shelves.push([l,l+.6,.22,1.84,.91])
     }
     return p
   }
   function plan(b,s,fronts){
     if(plans.has(b))return plans.get(b);
     const p=make(b,s??OldHomes.select(b),fronts);
     plans.set(b,p);return p
   }
   function clear(b,x,y,z,r,h){
     if(y+h>2.81||y<-.27)return false;
     const p=plan(b);
     if(!p?.open||y+h>p.ceiling)return false;
     const u=localU(p,x,z),d=localD(p,x,z);
     // A U-shaped house can have another wing across the courtyard. Its
     // wall may line up perfectly with the shop but must remain solid.
     const cut=b.ruptures?.length;
     if(d< -r-.001||d+r>p.depth||abs(u)+r>p.w||
       d-r<.095&&(abs(u)+r>p.door||y+h>p.height)&&
       !(cut&&LotRupture.cleared(b,p,u,d,r,y,y+h,-p.w,p.w,0,.094,p.ceiling)))return false;
     for(const [l,a,t,e,top] of p.shelves)
       if(y<top&&max(l-u,0,u-a)**2+max(t-d,0,d-e)**2<=r*r&&
         !(cut&&LotRupture.cleared(b,p,u,d,r,y,y+h,l,a,t,e,top)))return false;
     return true
   }
   // Keep the original cheap broad-phase ray. It can only change when a
   // ray enters through the opening, or its origin is inside the room.
   function ray(b,o,v,limit,hit){
     const p=plan(b);
     if(!p?.open)return hit;
     const u=localU(p,o.x,o.z),d=localD(p,o.x,o.z),y=o.y;
     const du=v.x*p.ux+v.z*p.uz,dd=v.z*p.ux-v.x*p.uz,dy=v.y;
     const inside=abs(u)<=p.w&&d<=p.depth&&y>=-.04&&y<=p.ceiling&&
       (d>=-.001||d>=-.041&&abs(u)<p.door&&y<p.height&&dd>0);
     if(!inside&&(!hit||dd<=0||abs(d+hit.d*dd)>.008||
         abs(u+hit.d*du)>p.door||hit.p.y>p.height))return hit;
     const start=inside?.04:hit.d;
     let t=limit,normal;
     const X=[p.ux,0,p.uz],Z=[-p.uz,0,p.ux],Y=[0,1,0];
     function cut(dist,axis,facing){
       if(dist>=start&&dist<t){
         t=dist;normal=V(axis[0]*facing,axis[1]*facing,axis[2]*facing)
       }
     }
     if(abs(du)>.000001)cut(((du>0?p.w:-p.w)-u)/du,X,du>0?-1:1);
     if(abs(dy)>.000001)cut(((dy>0?p.ceiling:0)-y)/dy,Y,dy>0?-1:1);
     if(dd>.000001)cut((p.depth-d)/dd,Z,-1);
     // The front wall has a short reveal. Rays going out through the
     // opening continue to the next building, including a concave wing.
     const cross=dd<-.000001?-d/dd:Infinity;
     for(const [l,a,near,far,top,bottom=0] of [
       [-p.w,-p.door,0,.094,p.ceiling],[p.door,p.w,0,.094,p.ceiling],
       [-p.door,p.door,0,.094,p.ceiling,p.height],...p.shelves]){
       let low=-Infinity,high=t,n,side;
       // The lintel begins above the doorway, all shelves start on the floor.
       for(const [q,j,L,H,axis] of [[u,du,l,a,X],[d,dd,near,far,Z],[y,dy,bottom,top,Y]]){
         if(abs(j)<1e-7){if(q<L||q>H){high=-Infinity;break}continue}
         const first=((j>0?L:H)-q)/j;
         high=min(high,((j>0?H:L)-q)/j);
         if(first>low){low=first;n=axis;side=j>0?-1:1}
       }
       if(low<=high&&low>=start&&low<t)cut(low,n,side)
     }
     if(cross<t)return hit;
     if(!normal)return null;
     return {d:t,n:normal,p:o.clone().addScaledVector(v,t),
       o:{type:'wall',parcel:b,solid:true,dead:false,draw:[],x:b.x,y:b.h*.5,z:b.z,w:b.w*2,h:b.h,d:b.d*2,color:b.c}}
   }

   // Retessellate a single wall without moving its original vertices or
   // touching the roof. RubbleNet still gets exactly its first N quads.
   function openWall(g,b,p,wallIndex){
     const i=p.faces[0].i,j=b.begin/3+i*4,slot=wallIndex+i*6;
     const n=g.xyz.length/3,off=j*4,span=g.attr[off+4],floorH=g.attr[off+9];
     for(const [u,y] of [[p.door,0],[-p.door,0],[-p.door,p.height],[p.door,p.height]]){
       g.xyz.push(...point(p,u,y,0));
       g.attr.push(span*.5-(p.offset+u)/p.bay,y*floorH/b.h,g.attr[off+2],g.attr[off+3])
     }
     const side=[j,n,n+3,j,n+3,j+3];
     for(let k=0;k<6;k++)g.index[slot+k]=side[k];
     g.index.push(j+3,n+3,n+2,j+3,n+2,j+2,j+2,n+2,n+1,j+2,n+1,j+1)
   }
   function room(g,b,p,wallIndex){
     if(!p.open)return;
     openWall(g,b,p,wallIndex);
     const {w,depth:d,ceiling:h,height:y,door:a,style:k}=p;
     const P=(u,v,z)=>point(p,u,v,z);
     const wall=(l,r,m,t,z,c,style=-56)=>g.quad(P(r,m,z),P(l,m,z),P(l,t,z),P(r,t,z),c,style,1,1);
     const edge=(u,m,t,z,end,c,style=-56)=>g.quad(P(u,m,z),P(u,m,end),P(u,t,end),P(u,t,z),c,style,1,1);
     const flat=(l,r,v,z,end,c,style=-56)=>g.quad(P(l,v,z),P(r,v,z),P(r,v,end),P(l,v,end),c,style,r-l,end-z);
     flat(-w,w,.027,-.045,d,0xb6ae98,-57);flat(-w,w,h,0,d,0xf1ddbc);
     wall(-w,w,0,h,d,0xe3cfa8);
     for(const u of [-w,w])edge(u,0,h,0,d,0xe9d8ba);
     for(const u of [-a,a])edge(u,0,y,-.044,.095,0x745345);
     flat(-a,a,y,-.045,.095,0x755242);
     wall(-w,-a,0,y,.095,0x98785d);wall(a,w,0,y,.095,0x98785d);wall(-w,w,y,h,.095,0xc6a281);
     for(const [i,[l,r,z,end,t]] of p.shelves.entries()){
       flat(l,r,t,z,end,0x8f6948);wall(l,r,.013,t,z,0x714b37);
       edge(l,.013,t,z,end,0x86583e);edge(r,.013,t,z,end,0x86583e);
       if(i===0){
         wall(l,r,.076,t,z-.006,8+k,-55);
       }else if(i<3){
         edge(i===1?r+.006:l-.006,.076,t,z,end,8+((k+i)%8),-55)
       }else{
         wall(l,r,.04,t,z-.006,0xad7551);
         wall(l,r,.04,t,end,0x926044);
         flat(l-.034,r+.034,t+.025,z-.018,end+.018,0xe5d0a7)
       }
     }
     const span=w+.06;
     wall(-span,span,y+.014,y+.431,-.144,k,-55);
     flat(-span,span,y+.014,-.147,0,0x53362b);
     flat(-span,span,y+.431,-.147,0,0x765c49);
     for(const u of [-span,span])edge(u,y+.014,y+.431,-.147,0,0x775440);
     for(const u of [-a,a]){
       wall(u-.062,u+.062,0,y,-.046,0x7a3e30);
       wall(u-.022,u+.022,.07,y,-.052,0xe3b778);
       wall(u-.09,u+.09,0,.186,-.055,0x726963)
     }
     flat(-.83,.83,h-.083,.98,1.155,0xffefba,-3);
     wall(-.86,.86,h-.084,h-.03,.977,0xffe6b2,-3)
   }
   return {plan,clear,point,ray,room}
 })();
