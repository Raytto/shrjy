 // The walk-up paving belongs to the street batch. The first wall of
 // each facade keeps its original damage, apartment and shop addresses.
 const OldCourts=(()=>{
   const rows=new Map();
   function index(){
     for(const s of segments){
       if(s.k!==1||s.r.link||s.r.name!=='二环高架路')continue;
       const [x,z]=s.a,[u,v]=s.b;
       if(abs(v-z)<1e-5)continue;
       for(let j=floor(min(z,v)/128);j<=floor(max(z,v)/128);j++){
         if(!rows.has(j))rows.set(j,[]);
         rows.get(j).push({x,z,v,dx:(u-x)/(v-z)})
       }
     }
   }
   function inside(x,z){
     if(!rows.size)index();
     const a=rows.get(floor(z/128));if(!a)return false;
     let l=Infinity,r=-Infinity;
     for(const s of a)if((s.z>z)!==(s.v>z)){
       const u=s.x+s.dx*(z-s.z);
       if(u<l)l=u;
       if(u>r)r=u
     }
     return x>l&&x<r
   }
   function margin(b){
     if(b.office||b.factory||b.cottage||b.h<2.4||b.h>27||b.survey&&b.variant>2)return 0;
     // Leave newer suburban blocks, rural cottages and mixed-use towers
     // alone. Surveyed walk-ups keep their courtyard on both sides of
     // the ring road; the seeded outskirts already have a concrete base.
     return inside(b.x,b.z)?8.6:b.survey&&OldHomes.select(b)?5.2:0
   }
   const district=b=>margin(b)>0;
   // The path is below the street's +.056 m surface, and below the
   // original doorstep. Leave water, gardens, rail, cut roads and slopes
   // clear. No random draws from the city stream.
   function hazard(x,z,r){
     if(tianfuYardArea(x,z,r)||z+r>4100&&SouthLakes.near(x,z,r+.6))return true;
     // Do not bridge the old map seam, the coast or a mountain shoulder.
     if(!CDTerrain.plain(x-r,z-r)||!CDTerrain.plain(x+r,z-r)||
        !CDTerrain.plain(x-r,z+r)||!CDTerrain.plain(x+r,z+r))return true;
     for(let i=floor((x-r)/step);i<=floor((x+r)/step);i++)
      for(let j=floor((z-r)/step);j<=floor((z+r)/step);j++){
        const q=fine.get(id(i,j));if(!q)continue;
        for(const s of q.water)if(nearCurve(s,x,z,r+.62))return true;
        for(const s of q.ways)if((s.y<-.01||s.y+s.dy<-.01)&&nearCurve(s,x,z,r+.52))return true
      }
     if(abs(x+1675)<246+r&&abs(z+12814)<194+r)return true;
     // The Dayuan lawn follows a surveyed polygon, not one of the oval
     // gardens below. Clip a pad even when only its edge touches the lawn.
     if(abs(x+2447)<310+r&&abs(z+981)<236+r){
       if(inDayuanPark(x,z))return true;
       let a=dayuanPark.at(-1);
       for(const v of dayuanPark){
         const dx=v[0]-a[0],dz=v[1]-a[1],u=x-a[0],w=z-a[1];
         const t=clamp((u*dx+w*dz)/max(1e-8,dx*dx+dz*dz));
         if((u-t*dx)**2+(w-t*dz)**2<=r*r)return true;
         a=v
       }
     }
     // A free centre does not guarantee that the corners miss the lawn.
     for(const p of gardens){
       const u=abs(x-p[0])-r,v=abs(z-p[1])-r;
       if(u<p[2]&&v<p[3]&&(max(0,u)/p[2])**2+(max(0,v)/p[3])**2<1)return true
     }
     return false
   }
   function pad(g,x,z,w,d,c,s,level=0){
     const r=hypot(w,d);
     if(hazard(x,z,r)){
       if(level>3||r<2.73)return;
       if(w>d){
         w*=.5;
         pad(g,x-w*c,z-w*s,w,d,c,s,level+1);
         pad(g,x+w*c,z+w*s,w,d,c,s,level+1)
       }else{
         d*=.5;
         pad(g,x+d*s,z-d*c,w,d,c,s,level+1);
         pad(g,x-d*s,z+d*c,w,d,c,s,level+1)
       }
       return
     }
     const P=(u,v)=>[x+u*c-v*s,.011,z+u*s+v*c];
     g.quad(P(-w,-d),P(w,-d),P(w,d),P(-w,d),0xafa99e,-16)
   }
   function pave(g,b,loops,lod){
     // Ground-level plazas continue into the mall and the apartment lobbies.
     // Reuse the hazard clipping, without enabling old courtyard furniture.
     const frontage=b.timesMall||b.residence&&(b.campusView||lod>=2);
     if(lod<2&&!frontage)return false;
     const skirt=frontage?(b.timesMall?24.8:4.19):margin(b);if(!skirt)return false;
     // A rectangle or compact polygon needs only two triangles. For
     // deep U/L-shaped blocks follow the outside faces and inner returns.
     if(!b.rings||max(b.w,b.d)<21){
       pad(g,b.x,b.z,b.w+skirt,b.d+skirt,b.co,b.si);
       return true
     }
     const half=skirt*.5;
     for(const ring of loops)for(let i=0;i<ring.length;i++){
       const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],length=hypot(u-x,v-z);
       if(length<.82)continue;
       const c=(u-x)/length,s=(v-z)/length;
       pad(g,.5*(x+u)+s*(half-.37),.5*(z+v)-c*(half-.37),length*.5+half+.42,half+.37,c,s)
     }
     return true
   }
   const courts=new WeakMap();
   let mounted=0;
   function shape(a){
     const {gate,w,depth:d}=a;
     const parts=[[gate,w,d-.142,d+.142,.733],[w-.127,w+.127,0,d+.142,.733],
       [gate-.11,gate+.281,d-.23,d+.201,.922],[gate+.35,w-.104,d-.65,d-.12,.39]];
     if(d>2&&w>3.6)parts.push([w-.91,w-.24,.341,.704,.39]);
     return parts
   }
   function heightAt(b,x,z,r){
     if(!mounted)return 0;
     const a=courts.get(b);if(!a)return 0;
     const dx=x-a.x,dz=z-a.z;
     const u=abs(dx*a.ux+dz*a.uz),v=dx*a.uz-dz*a.ux;
     if(v< -r||v>a.depth+.201+r||u<a.gate-.11-r||u>a.w+.127+r)return 0;
     let high=0;
     for(const [l,k,lo,hi,h] of a.parts){
       const du=max(0,l-u,u-k),dv=max(0,lo-v,v-hi);
       if(du*du+dv*dv<=r*r)high=max(high,h)
     }
     if(high&&b.ruptures?.length&&LotRupture.span(b,x,z,r,.01,high-.008))return 0;
     return high
   }
   function ray(b,o,d,limit){
     if(!mounted||o.y>.93&&d.y>=0||o.y<0&&d.y<=0)return null;
     const a=courts.get(b);
     if(!a)return null;
     const x=o.x-a.x,z=o.z-a.z,{ux,uz,w,depth}=a;
     const u=x*ux+z*uz,v=x*uz-z*ux,du=d.x*ux+d.z*uz,dv=d.x*uz-d.z*ux;
     if(abs(u)>w+limit+.3||abs(v)>depth+limit+.3)return null;
     let result=null;
     for(const sign of [-1,1]){
       for(const [l,r,lo,hi,h] of a.parts){
         let near=0,far=limit,n=null;
         for(const [p,s,L,H,X,Y,Z] of [[u*sign,du*sign,l,r,ux*sign,0,uz*sign],[v,dv,lo,hi,uz,0,-ux],[o.y,d.y,0,h,0,1,0]]){
           if(abs(s)<1e-8){if(p<L||p>H){far=-1;break}continue}
           const m=((s>0?L:H)-p)/s;
           if(m>near){near=m;n=V(X,Y,Z).multiplyScalar(s>0?-1:1)}
           far=min(far,((s>0?H:L)-p)/s);
           if(near>far)break
         }
         if(!n||near<=.04||near>far||near>=limit)continue;
         const point=o.clone().addScaledVector(d,near);
         if(b.ruptures?.length&&LotRupture.hole(b,point.x,point.y,point.z))continue;
         limit=near;result={p:point,d:near,n,
           o:{type:'wall',parcel:b,solid:true,dead:false,draw:[],x:a.x,y:.36,z:a.z,w:w*2,h:.733,d:depth,color:0xb4aba0}}
       }
     }
     return result
   }
   // Lamp and tree addresses predate the courts. Even a temporarily
   // broken prop reserves its footprint when it grows back.
   function furnitureInWay(p,w,depth){
     if(typeof grid==='undefined'||typeof cellID==='undefined')return false;
     const x=p.x+p.uz*depth*.5,z=p.z-p.ux*depth*.5;
     const X=abs(p.ux)*w+abs(p.uz)*depth*.5+.54;
     const Z=abs(p.uz)*w+abs(p.ux)*depth*.5+.54;
     for(let i=floor((x-X)/4);i<=floor((x+X)/4);i++)
      for(let j=floor((z-Z)/4);j<=floor((z+Z)/4);j++){
       const key=cellID(i,j),list=grid.read?grid.read(key):grid.get(key);if(!list)continue;
       for(const o of list){
         if(!o.cityProp||!o.solid||o.y-o.h*.5>.942||o.y+o.h*.5<0)continue;
         const u=abs(WalkUpPlan.U(p,o.x,o.z)),v=-WalkUpPlan.D(p,o.x,o.z);
         const r=.5*hypot(o.w,o.d)+.25;
         if(v< -r||v>depth+r||u>w+r)continue;
         if(u>w-r||v>depth-r-.53||u<r+.71)return true
       }
      }
     return false
   }
   function ready(b,p,w,depth){
     // Keep the entrance and its approach clear. A second unit, arcade,
     // irregular return, pier, crossing or pond shortens or cancels a wall.
     if(typeof MetroMap!=='undefined'&&MetroMap.reserved?.(p.x,p.z,hypot(w,depth)+.38,true))return false;
     const shop=OldShops.plan(b);
     if(shop?.open&&shop.faces[0].i===p.face&&abs(WalkUpPlan.U(p,shop.x,shop.z))<shop.w+w+.96)return false;
     const n=ceil(w/1.16);
     for(let i=-n;i<=n;i++){
       const u=i*w/n;
       for(const d of [depth,.71]){
         const x=p.x+u*p.ux+d*p.uz,z=p.z+u*p.uz-d*p.ux;
         if(!streetSpace(x,z,.89)||!CDTerrain.plain(x,z)||water(x,z)||gardenAt(x,z))return false;
         if(b.rings&&b.distance(x,z)<d-.036)return false;
         if(places().parkLawn?.(x,z,1.11))return false;
         const q=fine.get(cell(x,z));
         // Reserve half of an alley on either side, leaving a walking
         // strip between two opposite gates regardless of loading order.
         const clear=d===depth?depth+1.67:1.68;
         if(q?.lots.some(o=>o!==b&&(o.x!==b.x||o.z!==b.z)&&overlapsLot(o,x,z,clear)))return false;
         if(q?.piers.some(o=>hypot(o.x-x,o.z-z)<o.w+1.38))return false;
         if(typeof StreetPlay!=='undefined'&&StreetPlay.reserved(x,z,.71))return false
       }
     }
     return !furnitureInWay(p,w,depth)
   }
   function layout(b,p){
     if(!p||p.length<6.36||p.count<2)return;
     const gate=1.64;
     const span=p.length*.5-abs(p.offset||0)-.21;
     for(const [limit,depth] of [[6.22,2.85],[4.65,2.25],[3.43,1.88]]){
       const w=min(span,limit);
       if(w<2.94||!ready(b,p,w,depth))continue;
       return {x:p.x,z:p.z,ux:p.ux,uz:p.uz,gate,w,depth}
     }
   }
   function wires(g,a,p,low){
     if(p.count<2||p.length<7.5||p.h<2.41)return;
     const l=-p.length*.5-(p.offset||0)+.51,r=l+p.length-1.02;
     const {at,cube}=a,top=min(4.76,p.h+.95),n=min(5,ceil((r-l)/10.8));
     const span=(r-l)/n;
     for(let j=0;j<=n;j++){
       const u=l+span*j;
       cube(u-.034,u+.034,-.653,-.016,top,top+.052,0x494340);
       if(low)continue;
       cube(u-.051,u+.051,-.613,-.49,top+.052,top+.146,0xa2a296)
     }
     const m=low?3:6;
     for(let j=0;j<n;j++)for(let k=0;k<(low?1:3);k++){
       const sag=.16+k*.045,d=-.57+k*.11;
       const u=i=>l+span*(j+i/m),y=i=>top+.107-sag*4*(i/m)*(1-i/m);
       for(let i=0;i<m;i++){
         const x=u(i),z=u(i+1),a0=y(i),b0=y(i+1);
         g.quad(at(x,a0,d),at(z,b0,d),at(z,b0+.024,d+.017),at(x,a0+.024,d+.017),0x363735)
       }
     }
   }
   function beds(g,a,c,p,low){
     const {cube,wall,flat,at}=a;
     const brick=[0xa67964,0xa69783,0x8e8981,0x9c826c][p.seed%4],cap=0xc3b9a9;
     const {gate,w,depth:d}=c;
     // Slotted storm drain flush with the concrete, set to one side of
     // the opening. Leave the entire gate, including the kerb, walkable.
     flat(.35,1.33,-d-.09,-d+.223,.025,0x605c52,0);
     flat(.389,1.291,-d-.062,-d+.195,.029,0x373635,0);
     for(let i=0;i<11;i++){
       const u=.42+.081*i;
       flat(u,u+.041,-d-.065,-d+.198,.033,0x888074,0)
     }
     for(const side of [-1,1]){
       const pair=(l,r)=>side<0?[-r,-l]:[l,r];
       const slab=(l,r,v,e,y,t,color)=>cube(...pair(l,r),-e,-v,y,t,color,0);
       const panel=(l,r,v,y,t,color)=>wall(...pair(l,r),-v,y,t,color,0);
       // A short L each side of the gate. Return walls meet the facade
       // rather than cutting off the front of the shop in the next bay.
       slab(gate,w,d-.12,d+.12,.014,.677,brick);
       slab(w-.104,w+.104,.004,d+.12,.014,.677,brick);
       slab(gate,w,d-.142,d+.142,.677,.733,cap);
       slab(w-.127,w+.127,0,d+.142,.677,.733,cap);
       slab(gate-.079,gate+.25,d-.2,d+.171,.013,.859,0xb19c80);
       slab(gate-.11,gate+.281,d-.23,d+.201,.859,.922,0x726a61);
       panel(gate+.001,gate+.167,d+.175,.461,.68,side>0?0x285248:0x973e2b);
       panel(gate+.026,gate+.142,d+.179,.587,.608,0xffcd79);
       panel(gate+.026,gate+.11,d+.179,.528,.547,0xffcd79);
       panel(gate+.25,w,d+.122,.014,.143,0x726e63);
       if(!low)for(const y of [.242,.399,.555])panel(gate+.25,w,d+.124,y,y+.011,0x705f54);
       if(d>2&&w>3.6){
         // Low wooden stools tucked against the returns. Share the
         // flowerbed step height and stay well outside the walking path.
         const paint=side<0?0x885238:0x40756a;
         for(const u of [w-.854,w-.364])slab(u,u+.073,.38,.669,.016,.345,paint);
         slab(w-.811,w-.339,.491,.555,.124,.193,paint);
         slab(w-.91,w-.24,.341,.704,.337,.39,side<0?0xb57546:0x629489);
         flat(...pair(w-.906,w-.244),-.525,-.517,.392,0x5e5039,0)
       }
       slab(gate+.35,w-.104,d-.65,d-.548,.014,.39,0xad7759);
       slab(gate+.35,gate+.454,d-.61,d-.118,.014,.39,0xb88467);
       flat(...pair(gate+.448,w-.098),-d+.119,-d+.56,.344,0x5b4636,0);
       const n=max(1,floor((w-gate-.44)/(low?.61:.41)));
       for(let i=0;i<n;i++){
         const u=side*(gate+.425+(w-gate-.494)*(i+.5)/n),z=-d+.36;
         for(let j=0;j<(low?5:9);j++){
           const a=j*2.41+i,dx=.205*cos(a),dz=.197*sin(a);
           const y=.584+((7*i+j*5+p.seed)%11)*.028;
           g.quad(at(u,.347,z),at(u+dx*.48-dz*.43,y-.094,z+dz*.48+dx*.43),
             at(u+dx,y,z+dz),at(u+dx*.48+dz*.43,y-.095,z+dz*.48-dx*.43),
             [0x486939,0x5d854f,0x79954e,0x64834f][(i+j)%4]);
           if(j===1||(j===3&&!low)){
             const x=u+dx;
             wall(x-.046,x+.05,z+dz,y-.062,y+.028,(i+j)%2?0xdf6451:0xffc969,-56)
           }
         }
       }
     }
   }
   function attach(g,b,low,artist){
     if(!district(b))return;
     const p=WalkUpPlan.plan(b);if(!p)return;
     const a=artist(g,p);
     wires(g,a,p,low);
     const c=layout(b,p);if(!c)return;
     if(!courts.has(b))mounted++;
     c.parts=shape(c);courts.set(b,c);
     // A player respawning at a historic coordinate cannot be enclosed by
     // a streamed return wall. Keep the gate open until the next approach.
     if(typeof player!=='undefined'&&player&&player.y<.93&&heightAt(b,player.x,player.z,.38)){
       remove(b);return
     }
     beds(g,a,c,p,low);
     return c
   }
   function remove(b){if(courts.delete(b))mounted--}
   // Read individual glyphs from the existing Chinese shop signs. Both
   // faces of a vertical sign read top to bottom when approaching the alley.
   function shop(g,p,low,parts){
     const f=p.faces[0],w=p.w;
     if(f.gap<1.62||p.h<2.81||!inside(p.x,p.z))return;
     const {cube}=parts;
     const at=(x,y,d)=>OldShops.point(p,x,y,d);
     const x=(p.s&8?-1:1)*(w-.124),d=f.gap>=2.4?-1.274:-1.017;
     const ink=p.s&64?0x19483c:0x523728,brass=0xe3ba75;
     const glyph=p.open?p.style:[1,3,5,7][p.s%4],letters=glyph===2?5:4;
     const bottom=3.028,top=bottom+letters*.358+.132;
     // A low fabric sunshade on the neighbouring closed bay. The upper
     // rain canopy, projecting balcony, shop sign and entrance stay clear.
     const side=p.slot>0?-1:1;
     if(p.open&&f.gap>=2.4&&(p.slot>0||p.slot+p.n<p.bays)){
       const mid=side*(w+.16+p.bay*.5),half=p.bay*.429;
       const tint=p.s&64?0x397c72:0xb07343;
       const l=mid-half,r=mid+half;
       const a=at(l,2.496,-.169),b=at(r,2.496,-.169),c=at(r,2.26,-1.264),e=at(l,2.26,-1.264);
       g.quad(a,b,c,e,tint,-41,r-l,1.1);
       g.quad(e,c,at(r,2.126,-1.264),at(l,2.126,-1.264),tint,-41,r-l,.134);
       g.triangle(a,e,at(l,2.26,-.17),tint);g.triangle(b,c,at(r,2.26,-.17),tint)
     }
     cube(x-.048,x+.048,bottom,top,d-.244,d+.244,ink);
     for(const y of [bottom+.145,top-.135])cube(x-.026,x+.026,y,y+.047,d+.176,-.004,0x363633);
     for(const sign of [-1,1]){
       const u=x+sign*.051;
       for(let i=0;i<letters;i++){
         const z=d+.168*sign,e=d-.168*sign,h=top-.076-i*.358;
         const j=g.attr.length,cx=(126.5+(i-(letters-1)*.5)*37)/253;
         g.quad(at(u,h-.351,z),at(u,h-.351,e),at(u,h,e),at(u,h,z),glyph,-55);
         for(let k=0;k<4;k++){
           g.attr[j+k*4]=cx+(k===1||k===2?.067:-.067);
           g.attr[j+k*4+1]=k>1?.913:.086
         }
       }
       for(const v of [d-.223,d+.211])g.quad(at(u,bottom+.028,v),at(u,bottom+.028,v+.012),
         at(u,top-.028,v+.012),at(u,top-.028,v),brass)
     }
     for(const side of low?[1]:[-1,1]){
       const u=side*(w-.406),z=-.694,h=min(2.61,p.h-.28),n=low?6:8;
       cube(u-.024,u+.024,h+.214,h+.251,z-.051,-.007,0x422c2a);
       const bulb=(k,y,r)=>at(u+r*cos(k*TAU/n),y,z+r*sin(k*TAU/n));
       for(let i=0;i<n;i++){
         for(const [lo,v,r,R] of [[-.17,-.072,.094,.168],[-.072,.076,.168,.168],[.076,.17,.168,.094]]){
           g.quad(bulb(i,h+lo,r),bulb(i+1,h+lo,r),bulb(i+1,h+v,R),bulb(i,h+v,R),
             i%2?0xe53e23:0xd02d19,-56)
         }
       }
       for(const dy of [-.191,.168])cube(u-.074,u+.074,h+dy,h+dy+.027,z-.074,z+.074,brass,-56);
       cube(u-.013,u+.013,h-.29,h-.177,z-.014,z+.014,brass,-56);
       cube(u-.012,u+.012,h+.191,h+.223,z-.012,z+.012,0x453430)
     }
   }
   return {inside,district,margin,pave,heightAt,ray,attach,remove,layout,shop}
 })();
