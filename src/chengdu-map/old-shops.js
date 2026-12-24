 // A ground-floor opening is an indentation in the existing address. It
 // never extends the parcel, adds a second building or changes its ID.
 const OldShops=(()=>{
   const plans=new WeakMap(),facades=new WeakMap();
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
     if(!b.rings)return (f.i%2?b.w:b.d)*2>p.depth+(p.depth<1.2?.15:.48);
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
     const faces=frontageOf(b,fronts||streetSides(Survey.outline.call(b)[0],b));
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
     return furnish(p)
   }
   function furnish(p){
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
       const l=p.s&4?w-1.13:-w+.53;
       p.shelves.push([l,l+.6,.22,1.84,.91])
     }
     return p
   }
   // Campus and cultural buildings share the recessed room collision,
   // doorway rays and damage cuts, with a lobby instead of a shop display.
   function vestibule(b,fronts){
     if(b.h<2.54)return null;
     const loop=Survey.outline.call(b)[0],street=fronts||streetSides(loop);
     const other=[];
     for(let i=0;i<loop.length;i++){
       if(street.some(f=>f.i===i))continue;
       const a=loop[i],q=loop[(i+1)%loop.length],dx=q[0]-a[0],dz=q[1]-a[1],length=hypot(dx,dz);
       if(length<(b.pidu?2.2:3.3))continue;
       other.push({i,a,b:q,ux:dx/length,uz:dz/length,length,mx:(a[0]+q[0])/2,mz:(a[1]+q[1])/2})
     }
     const faces=street.concat(other.sort((a,b)=>b.length-a.length||a.i-b.i));
     if(b.timesMall)for(const f of faces){
       if(f.length<12.4)continue;
       const p={id:b.key+':restaurant',x:f.mx,z:f.mz,ux:f.ux,uz:f.uz,w:5.53,depth:7.32,offset:0,hall:0,burger:true,
         faces:[f],open:true,door:1.49,ceiling:2.79,height:2.42,bay:f.length/max(1,round(f.length/5.66)),
         shelves:[[-4.1,4.1,5.55,6.31,1.08]]};
       for(const u of [-3.62,3.62])for(const z of [1.39,3.7])p.shelves.push([u-1.14,u+1.14,z-.81,z+.81,.87]);
       if(fits(b,f,p))return p
     }
     for(const compact of b.pidu?[0,1,2,3]:[0])
     for(const f of faces)for(const offset of [0,-f.length*.22,f.length*.22]){
       const {ux,uz,mx,mz,length}=f,w=min(length*.5-abs(offset)-.2,compact===3?.85:compact===2?1:compact?1.45:2.81);
       if(w<(compact===3?.82:compact===2?.86:compact?1.16:1.45))continue;
       const x=mx+offset*ux,z=mz+offset*uz,h=min(2.79,b.h-.1),depth=compact===3?.8:compact===2?1.02:compact?2.06:3.4;
       const p={id:b.key+':hall',x,z,ux,uz,w,depth,offset,hall:b.hall||1,faces:[f],open:true,door:min(w-.37,1.35),
         ceiling:h,height:min(2.32,h-.27),bay:length/max(1,round(length/(b.office?2.28:3.35)))};
       if(water(x+uz*1.72,z-ux*1.72)||!fits(b,f,p))continue;
       if(b.hall===3&&compact<2){
         // The shops along the pedestrian promenade use the regular
         // display cases, with no separate residence above the entrance.
         p.hall=0;p.style=b.seed%8;
         p.shelves=[[-w+.04,w-.04,depth-.47,depth-.035,2.04]];
         if(w>=2.07)for(const l of [-w+.04,w-.46])p.shelves.push([l,l+.42,.66,depth-.53,1.82]);
         return p
       }
       p.shelves=w>=2.07?[[-w+.02,-w+.43,.86,depth-.28,.46],[w-.43,w-.02,.86,depth-.28,.46]]:[];
       return p
     }
     return null
   }
   function plan(b,s,fronts){
     return b.hall?null:entrance(b,s,fronts)
   }
   function entrance(b,s,fronts){
     if(plans.has(b))return plans.get(b);
     const p=b.hall?vestibule(b,fronts):make(b,s??OldHomes.select(b),fronts);
     plans.set(b,p);return p
   }
   // Preserve the original shop ID, stairwell and every saved ground-floor
   // flat before fitting any extra shops. Both rectangles must have a gap
   // on at least one of their local axes, also at oblique street corners.
   function intersects(a,b){
     const l=b.l??-b.w,r=b.r??b.w;
     const x=b.x+(l+r)*.5*b.ux-b.uz*b.depth*.5-a.x+a.uz*a.depth*.5;
     const z=b.z+(l+r)*.5*b.uz+b.ux*b.depth*.5-a.z-a.ux*a.depth*.5;
     const c=abs(a.ux*b.ux+a.uz*b.uz),s=abs(a.uz*b.ux-a.ux*b.uz),w=(r-l)*.5;
     return abs(a.ux*x+a.uz*z)<a.w+c*w+s*b.depth*.5+.18&&
       abs(a.ux*z-a.uz*x)<a.depth*.5+s*w+c*b.depth*.5+.18&&
       abs(b.ux*x+b.uz*z)<w+c*a.w+s*a.depth*.5+.18&&
       abs(b.ux*z-b.uz*x)<b.depth*.5+s*a.w+c*a.depth*.5+.18
   }
   function expand(b,base,fronts){
     if(b.hall||!base&&(!b.survey||b.variant>2||b.levels<2||b.office||b.factory||b.cottage))return base;
     const h=b.h/OldHomes.levelsOf(b);
     if(h<2.73||h>4.25)return base;
     // A ray may touch the plot before its tile exists. Follow the same
     // post-survey road filter as measuredBlock regardless of call order.
     const faces=base?.faces||fronts||streetSides(Survey.outline.call(b)[0],OldHomes.select(b)?b:null);
     if(!faces.some(f=>f.gap>=1.42&&f.length>=4.15))return base;
     if(base?.open&&faces.length===1&&base.bays<5)return base;
     const home=WalkUpPlan.plan(b),rooms=base?.open?[base]:[];
     const seed=base?.s??b.seed;
     for(const f of faces){
       if(f.i===home?.face||f.gap<1.42||f.length<4.15)continue;
       const {ux,uz,length}=f,bays=max(1,round(length/3.35)),bay=length/bays,n=bays>=3?2:1;
       const w=n*bay*.5-.16,free=bays-n;
       if(w<1.27)continue;
       const count=bays>=12?3:bays>=5?2:1;
       const m=(seed^Math.imul(f.i+1,0x9e3779b1))>>>0;
       const filled=rooms.filter(q=>q.faces[0].i===f.i);
       // Spread the open bays along long walls. A bounded search on either
       // side of each centre can dodge a pier, courtyard or another room.
       for(let i=0;i<count&&filled.length<count;i++){
         const center=round((i+.5)*bays/count-n*.5);
         for(const delta of [0,1,-1,2,-2]){
           const slot=center+delta;
           if(slot<0||slot>free||filled.some(q=>slot<q.slot+q.n&&q.slot<slot+n))continue;
           const offset=(slot+n*.5)*bay-length*.5,x=f.mx+offset*ux,z=f.mz+offset*uz;
           const s=(m+Math.imul(slot+1,0x85ebca6b))>>>0;
           const market=count>1&&i<2&&m%5>=2,tea=((m>>>2)&1)^i;
           const style=market?(tea?3+(s>>>31)*4:((s>>>9)&1)*4):(s>>>11)%8;
           const id=(b.key||'l'+floor(b.x/32)+'.'+floor(b.z/32))+':'+f.i+':'+slot;
           const p={id,x,z,ux,uz,slot,n,bays,bay,offset,s,h,faces:[f],w,style,
             door:min(1.31,w-.175),height:min(h*.792,2.34),ceiling:min(h-.16,2.81),
             depth:3.34+((s>>>13)%5)*.24};
           if(home&&intersects(p,home)||rooms.some(q=>intersects(p,q))||water(x,z)||!fits(b,f,p))continue;
           rooms.push(furnish(p));filled.push(p);break
         }
       }
     }
     if(!rooms.length&&!base)return null;
     const main=rooms[0]||base;
     return {...main,faces,rooms,homeFace:home?.face,original:base}
   }
   function frontage(b,s,fronts){
     if(!facades.has(b)){
       let p=expand(b,entrance(b,s,fronts),fronts);
       // A narrow or oblique Pidu roof may take a small vestibule but no
       // apartment. Decide only after reserving both the stairs and shops.
       if(b.pidu&&!b.hall&&!p?.open&&!WalkUpPlan.plan(b))p=vestibule(b,fronts);
       facades.set(b,p?.open&&!p.rooms?{...p,rooms:[p],original:p}:p)
     }
     return facades.get(b)
   }
   const none=[];
   function units(b){
     return frontage(b)?.rooms||none
   }
   function clear(b,x,y,z,r,h){
     if(y+h>2.81||y<-.27)return false;
     for(const p of units(b))if(y+h<=p.ceiling&&passable(b,p,x,y,z,r,h))return true;
     return false
   }
   function passable(b,p,x,y,z,r,h){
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
     for(const p of units(b)){
       const contact=cast(b,p,o,v,limit,hit);
       if(contact!==hit)return contact
     }
     return hit
   }
   function cast(b,p,o,v,limit,hit){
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
   function openWall(g,b,row,wallIndex){
     const p=row[0];
     const i=p.faces[0].i,j=b.begin/3+i*4,slot=wallIndex+i*6;
     const off=j*4,span=g.attr[off+4],floorH=g.attr[off+9];
     const corner=(u,y)=>{
       const k=g.xyz.length/3;
       g.xyz.push(...point(p,u-p.offset,y,0));
       g.attr.push(span*.5-u/p.bay,y*floorH/b.h,g.attr[off+2],g.attr[off+3]);
       return k
     };
     const half=p.faces[0].length*.5;
     const hi=corner(half,p.height),lo=corner(-half,p.height);
     const upper=[hi,lo,j+2,hi,j+2,j+3];
     for(let k=0;k<6;k++)g.index[slot+k]=upper[k];
     let bottom=j,top=hi;
     for(const q of row.sort((a,b)=>b.offset-a.offset)){
       const r=q.offset+q.door,l=q.offset-q.door;
       const v=corner(r,0),w=corner(r,p.height);
       g.index.push(bottom,v,w,bottom,w,top);
       bottom=corner(l,0);top=corner(l,p.height)
     }
     g.index.push(bottom,j+1,lo,bottom,lo,top)
   }
   function room(g,b,p,wallIndex){
     if(!p.open)return;
     const row=p.rooms||[p];
     for(const f of p.faces){
       const list=row.filter(q=>q.faces[0].i===f.i);
       if(list.length)openWall(g,b,list,wallIndex)
     }
     for(const q of row)interior(g,q)
   }
   function interior(g,p){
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
     if(p.burger){
       // A walk-in restaurant at the west mall. Counter and banquettes
       // occupy precisely the same footprints as the collision shelves.
       wall(-w,w,y,y+.88,-.18,0x902a24);
       wall(-3.09,3.09,y+.01,y+.84,-.196,16,-55);
       wall(-w,w,5.45,7.51,-.21,17,-55);
       flat(-w,w,y+.88,-1.42,0,0xf2c252);
       wall(-w,w,y+.85,y+.99,-1.42,0xa74032);
       for(const u of [-a,a])wall(u-.085,u+.085,0,y,-.103,0x392d2a);
       for(const f of [-1,1]){
         wall(f<0?-w:a,f<0?-a:w,.32,2.39,-.095,0x344756);
         flat(2.5*f-.66,2.5*f+.66,h-.04,.63,4.89,0xffecc8,-3)
       }
       wall(-4.1,4.1,.04,1.03,5.55,0xb85439);
       flat(-4.16,4.16,1.08,5.5,6.36,0xebce94);
       wall(-4.16,4.16,1.01,1.08,5.5,0xe6bb74);
       for(let i=-2;i<=2;i++){
         const u=i*1.57;
         wall(u-.73,u+.73,1.42,2.58,d-.09,0x383939);
         wall(u-.67,u+.67,1.48,2.52,d-.12,i%2?0xb53926:0xc98845);
         wall(u-.54,u+.54,1.71,1.89,d-.144,0x73412a);
         for(const y of [1.59,1.92])wall(u-.56,u+.56,y,y+.159,d-.151,0xffca69);
         wall(u-.52,u+.52,2.22,2.32,d-.16,0xffe8ca);
         wall(u-.19,u+.19,1.08,1.43,5.87,0x31383b)
       }
       for(const [l,r,t,e] of p.shelves.slice(1)){
         flat(l+.47,r-.47,.796,t,e,0xe3bf87);
         wall(l+.47,r-.47,.724,.796,t,0x91503e);
         wall(l+1,r-1,0,.73,t+.49,0x534a41);
         for(const [a,b] of [[l,l+.45],[r-.45,r]]){
           wall(a,b,.03,.46,t,0x9a392b);flat(a,b,.46,t,e,0xd5943d);
           edge(a===l?a:b,.02,.87,t,e,0x9a392b)
         }
       }
       return
     }
     if(p.hall){
       const wood=p.hall===2,frame=wood?0x693929:0x3e595c,trim=wood?0xc6944d:0x8fb6b2;
       const shade=wood?0x4c4a47:0x365455;
       // Timber lintels or bronze reveals, and a clear landing between
       // two benches. No lettering or insignia from the reference sites.
       for(const [l,r,t,end,top] of p.shelves){
         flat(l,r,top,t,end,0x986b44);
         wall(l,r,0,top,t,0x654c3b);
         for(const side of [l,r])edge(side,0,top,t,end,0x8d6747)
       }
       const v=min(w-.3,1.65);
       wall(-v,v,.18,y-.05,d-.022,frame);
       for(const u of [-v*.5,v*.5]){
         wall(u-v*.45,u+v*.45,.31,y-.2,d-.034,wood?0xb98456:0x639399);
         for(let n=-1;n<=1;n++)wall(u+n*v*.22-.019,u+n*v*.22+.019,.31,y-.2,d-.045,frame)
       }
       for(const u of [-a,a]){
         wall(u-.098,u+.098,0,y+.2,-.082,frame);
         wall(u-.048,u+.048,.18,y-.06,-.09,trim)
       }
       wall(-w,w,y-.01,y+.2,-.097,frame);
       flat(-w,w,y+.2,-.59,.02,shade);
       wall(-w,w,y+.14,y+.24,-.59,shade);
       flat(-.81,.81,h-.08,.76,1.07,0xffedbc,-3);
       flat(-.81,.81,h-.08,2.31,2.62,0xffedbc,-3);
       return
     }
     // Leave a real shelf recess for the near stock. The collision box
     // covers the cabinet including its merchandise and counter.
     for(const [i,[l,r,z,end,t]] of p.shelves.entries()){
       const base=i<3?.4:t;
       flat(l,r,base,z,end,0x8f6948);wall(l,r,.027,base,z,0x714b37);
       edge(l,.027,base,z,end,0x86583e);edge(r,.027,base,z,end,0x86583e);
       if(i<3)flat(l,r,t,z,end,0x8f6948);
       if(i===0){
         wall(l,r,.4,t,end-.047,0x553524);
         wall(l,r,.41,t-.02,end-.053,8+k,-55)
       }else if(i<3){
         edge(i===1?l+.047:r-.047,.4,t,z,end,0x553524);
         edge(i===1?l+.053:r-.053,.41,t-.02,z,end,8+((k+i)%8),-55)
       }else{
         wall(l,r,.04,t,z-.006,0xad7551);
         wall(l,r,.04,t,end,0x926044);
         flat(l-.034,r+.034,t+.025,z-.018,end+.018,0xe5d0a7)
       }
     }
     const span=w+.06,jamb=w+(p.h ? .16 : .06);
     // The original street atlas must not bleed through the shop jambs.
     for(const [l,r] of [[-jamb,-a],[a,jamb]]){
       wall(l,r,.014,y+.02,-.012,0x58483b);
       wall(l+.043,r-.043,.107,y-.052,-.02,0x706452)
     }
     wall(-jamb,jamb,y,p.h||h+.21,-.012,0x644a38);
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
   return {plan,entrance,frontage,units,clear,point,ray,room}
 })();
