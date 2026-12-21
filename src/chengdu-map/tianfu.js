 // The pre-existing road centre lines, splice points, and netIndex are
 // also used by traffic handoff. Adjust the profile before the survey,
 // so tyre support, kerbs, both maps and road paint see the same width.
 function tianfuProfile(r){
   // Both southbound halves had the *combined* lane count. Preserve the
   // broad original deck at both historic junctions for lateral joins.
   if((r.id===15908||r.id===17000)&&r.oneway&&r.lanes===8)return {...r,lanes:4};
   if(r.id<40000||!r.oneway||r.link)return r;
   const main=/^天府大道南[一二]?段$/.test(r.name);
   if(!(main&&r.lanes===4||r.name==='天府大道辅道'&&r.lanes===2))return r;
   // Leave the Huafu splice with the detailed legacy grid intact.
   // 16 m / 7 m are the carriageway widths at the Muhua interchange.
   if(r.pts.some(p=>p[1]<3240||p[1]>16060))return r;
   return {...r,width:main?16:7}
 }
 // Geometry between roads is keyed by an absolute station every eight
 // metres. The index is permanent, not tied to the currently visible mesh.
 // Rows meet at the same station even across the 448 m streaming boundary.
 const tianfuRows=new Map();
 // Four-ribbon surface sections serving Sihe, Huayang and Haichang Rd.
 // Each opening lines up across all three refuges and both verges.
 // Keep it clear of the existing lamps, signposts and station stairs.
 const tianfuWalks=new Set([2524,4004,5076]);
 function tianfuWalkArea(x,z){
   if(z<2520||z>5080||x< -562||x> -411)return false;
   const centre=floor(z/8)*8+4;
   if(!tianfuWalks.has(centre)||abs(z-centre)>3.4)return false;
   const lanes=tianfuSlice(centre);
   return lanes.every(p=>p&&abs(p.h)<.045)&&x>lanes[0].l-3.6&&x<lanes[3].r+3.6
 }
 const tianfuRange=z=>z>=-12760&&z< -4880||z>=1880&&z<16056;
 // The surface boulevard through Huayang is coded as a trunk road.
 // Keep that grade for driving and navigation, but allow its actual
 // intersections to use the ordinary crossing and red-light solver.
 function tianfuCross(s){
   return s.k===1&&!s.r.link&&!s.y&&!s.dy&&s.r.name==='天府大道南段'&&
     min(s.a[1],s.b[1])<5350&&max(s.a[1],s.b[1])>1880
 }
 function tianfuJunction(s,b){
   if(s.y||s.dy||b.y||b.dy)return false;
   return tianfuCross(s)&&b.k>=2&&b.k<=4||tianfuCross(b)&&s.k>=2&&s.k<=4
 }
 const tianfuX=z=>z<0?-597+.02475*z:min(-304,-578+.02585*z);
 function tianfuSlice(z){
   const axis=tianfuX(z),row=[null,null,null,null];
   // Up to three cells at this station. Midpoints of long ramps can lie
   // in another tile. Use the fine index, which carries every crossing.
   let prev;
   for(const x of [axis-46,axis,axis+46]){
     const q=fine.get(cell(x,z));
     if(q===prev||!q)continue;
     prev=q;
     for(const s of q.ways){
       const r=s.r;
       if(s.k>4||r.link||r.traced||!r.oneway||abs(s.si)<.926||
          z<min(s.a[1],s.b[1])||z>=max(s.a[1],s.b[1]))continue;
       if(!boulevard(r.name)&&r.name!=='天府大道辅道')continue;
       const u=(z-s.a[1])/s.si,xc=s.a[0]+s.co*u;
       if(abs(xc-axis)>56)continue;
       const service=s.k>2,i=s.si>0?(service?0:1):(service?3:2);
       const ideal=axis+(s.si>0?-1:1)*(service?30:10),err=abs(xc-ideal);
       if(row[i]&&row[i].err<=err)continue;
       const w=widthAt(s,u)/abs(s.si);
       row[i]={l:xc-w,r:xc+w,h:s.y+s.dy*(u/s.len),err}
     }
   }
   return row
 }
 // Reject the entire narrow strip at pedestrian crossings, slip lanes,
 // intersections and shallow slopes. Project both axes of the swept
 // footprint, including the change of transverse position between ends.
 function tianfuClear(q,x,z,dx,w,line){
   const free=b=>{
     if(max(b.y,b.y+b.dy)<-5.7||min(b.y,b.y+b.dy)>2.25)return true;
     const main=!b.r.link&&(boulevard(b.r.name)||b.r.name==='天府大道辅道')&&abs(b.si)>.93;
     if(line&&main)return true;
     const edge=main?.025:1.33;
     const u=along(b,x,z),m=abs(b.co*dx+b.si*4)+abs(b.co)*w+edge;
     if(u< -m||u>b.len+m)return true;
     const d=abs(across(b,x,z)),n=abs(b.si*dx-b.co*4)+abs(b.si)*w+edge;
     return d>n+(b.taper?max(...b.taper):b.half)
   };
   return q&&q.ways.every(free)&&q.water.every(free)
 }
 function tianfuSurvey(j){
   if(tianfuRows.has(j))return tianfuRows.get(j);
   const rows=[];
   let a=tianfuSlice(j*tileSpan);
   for(let z=j*tileSpan+4;z<(j+1)*tileSpan;z+=8){
     const b=tianfuSlice(z+4);
     if(tianfuRange(z)){
       const mid=tianfuSlice(z);
       if(tianfuWalks.has(z)&&mid.every(p=>p&&abs(p.h)<.045)){
         // Give the entire walk one tile owner even where it spans
         // x=-448, so the four zebra sections change detail together.
         rows.push({walk:true,i:5,x:(mid[0].l+mid[3].r)*.5,z,lanes:mid});
         a=b;continue
       }
       for(let i=0;i<3;i++){
         const u=a[i],v=a[i+1],U=b[i],V=b[i+1],p=mid[i],q=mid[i+1];
         if(!u||!v||!U||!V||!p||!q||max(abs(u.h),abs(v.h),abs(U.h),abs(V.h),abs(p.h),abs(q.h))>.045)continue;
         const c=(u.r+v.l)*.5,C=(U.r+V.l)*.5;
         const x=(c+C)*.5,dx=C-x;
         // Never bridge an opening where lanes diverge for an underpass.
         if(abs(dx)>.87||abs(x-(p.r+q.l)*.5)>.3)continue;
         const l=v.l-u.r,r=V.l-U.r,s=q.l-p.r;
         if(max(l,r,s)>15.6||abs(l-r)>2.5||abs(l+r-2*s)>1.25)continue;
         const line=i===1&&max(l,r,s)<1.29&&min(l,r,s)>-4.5;
         if(!line&&min(l,r,s)<1.24)continue;
         const w=line?.18:max(l,r,s)*.5-.32,slot=fine.get(cell(x,z));
         if(!tianfuClear(slot,x,z,dx,w,line)||!CDTerrain.plain(x,z)||water(x,z))continue;
         rows.push({i,x,z,dx,a:line?.18:l*.5-.32,b:line?.18:r*.5-.32,line})
       }
       // Street trees along the shoulders of the local access roads.
       for(const side of [-1,1]){
         const e=side<0?mid[0]||mid[1]:mid[3]||mid[2];
         if(!e||abs(e.h)>.04)continue;
         const x=side<0?e.l-4.25:e.r+4.25;
         rows.push({i:side<0?3:4,x,z})
       }
     }
     a=b
   }
   tianfuRows.set(j,rows);
   return rows
 }
 function tianfuWalk(g,r,near){
   const {z,lanes}=r;
   // No added collision surface. The pavement and stopping islands are
   // flush with the original road, whose support remains authoritative.
   const patch=(l,h,a,b,y,c)=>g.quad([l,y,z+a],[l,y,z+b],[h,y,z+b],[h,y,z+a],c);
   for(let i=0;i<lanes.length;i++){
     const {l,h,r:end}=lanes[i];
     if(i){
       const start=lanes[i-1].r+.15,finish=l-.15;
       patch(start,finish,-4,4,.061,0xb7b5a9);
       if(near){
         for(const v of [-4,3.58])patch(start,finish,v,v+.42,.072,0x999b94);
         for(const x of [start+.37,finish-.75])patch(x,x+.38,-2.24,2.24,.077,0xdbad48)
       }
     }
     if(!near)continue;
     const count=round((end-l)/1.04),pitch=(end-l)/count;
     for(let n=0;n<count;n++){
       const x=l+pitch*(n+.5);
       patch(x-.23,x+.23,-2.18,2.18,h+.072,0xe2dfcf)
     }
   }
 }
 function tianfuIsland(g,r,near){
   const {x,z,dx,a,b,i}=r,center=i===1,old=z< -7400;
   const p=(v,y,side=0)=>[x+dx*v+side*(v===1?b:a),y,z+4*v];
   function ribbon(l,h,y,c,style=0){
     g.quad(p(-1,y,l),p(1,y,l),p(1,y,h),p(-1,y,h),c,style)
   }
   if(r.line){
     // Paired, overlapping carriageways in the old town have paint,
     // never a solid kerb in an opposing travel lane.
     if(near)for(const k of [-1,1])ribbon(.25*k,.9*k,.083,0xe3b352);
     return
   }
   const gap=min(a,b),grass=old?0x587c42:z>9700?0x8eac40:0x71943b;
   const kerb=old?0xb5afa2:0xd6cfb7;
   const top=near?.147:.121;
   ribbon(-1,1,top,grass);
   if(near)for(const k of [-1,1]){
     const h=k*(1-.18/gap);
     ribbon(k,h,.178,kerb);
     g.quad(p(-1,.018,k),p(1,.018,k),p(1,.178,k),p(-1,.178,k),kerb)
   }
   if(gap<.69)return;
   // Around Qinhuang Lake the horizontal planting forms a repeating
   // wave between the carriageways. In Huayang the divider is denser.
   const wave=center&&z>=10100&&gap>1.6;
   const h=wave?.61:center?(old?.51:.84):.58;
   const width=min(gap-.28,wave?.69:center?1.34:.84);
   const start=g.index.length,shade=old?0x2c5738:wave?0x345426:0x375f31;
   const flower=!wave&&center&&z< -4800&&cos(z*.061)>.35;
   const topColour=flower?(sin(z*.09)>.22?0xd56741:0xd9a03a):wave?0x51782a:0x66933e;
   const count=wave&&near?2:1;
   const at=(n,k,y)=>{
     const t=n/count,v=t*2-1,Z=z+4*v,w=mix(a,b,t);
     const d=wave?(w-1.13)*sin(Z*.274):0;
     return [x+dx*v+d+k*width,y,Z]
   };
   for(let n=0;n<count;n++){
     const u=n+1;
     for(const k of [-1,1]){
       g.quad(at(n,k,top),at(u,k,top),at(u,.87*k,h),at(n,.87*k,h),shade,-20);
       if(near)g.quad(at(n,k*.87,h),at(u,k*.87,h),at(u,k*.63,h+.105),at(n,k*.63,h+.105),0x52823b,-20)
     }
     const span=near?.63:.87,y=near?h+.105:h;
     g.quad(at(n,-span,y),at(u,-span,y),at(u,span,y),at(n,span,y),topColour,-20)
   }
   // Vehicles brush through the foliage. Walkers use the clear strips
   // above, as hedgeBed also covers non-solid, destructible greenery.
   const hedge=CityProps.tag(g,start,'hedge',x,top,z,2*width,h+.09-top,shade);
   hedge.d=7.96
 }
 function tianfuTree(g,r,near){
   const {x,z,i}=r,j=floor(z/8),verge=i>=3,center=i===1;
   // Preserve sightlines along the planted centre, particularly on the
   // skyline approach to Luhu, and keep rhythm at tile boundaries.
   if(center&&(z>=9200||abs(j)%5!==1))return;
   if(verge&&(j+i)%2===0||!verge&&min(r.a,r.b)<1.38)return;
   const q=fine.get(cell(x,z));
   if(!q||!CDTerrain.plain(x,z)||q.ways.some(s=>nearCurve(s,x,z,2.21))||
      q.water.some(s=>nearCurve(s,x,z,1.63))||occupied(x,z,2.23,true)||
      lotHit(q,x,0,z,2.73,3,.4,true)||water(x,z)||places().reserve(x,z,2.72)||
      typeof MetroMap!=='undefined'&&MetroMap.reserved?.(x,z,2.15,true))return;
   // Lamp posts are at most .87 m beyond a kerb. Reserve another
   // 1.34 m at *both* detail levels, even before lamps are streamed.
   const n=sin(j*3.12+i*.45)*.31+.56,v=sin(j*1.81-i*2.37)*.38+.49;
   const gold=z< -4900&&z> -7350||z>8910&&z<10600&&verge;
   // Winter ginkgo in long groups, cedars and camphor along Renmin Road.
   if(z< -7400&&(j+i)%3===0){
     tianfuCedar(g,x,z,n,near);
     return
   }
   const pick=gold&&cos(z*.029+i)>.04||z< -7400&&sin(z*.016+i)>.61?.98:
     center?.035:verge?.31+.24*n:.04+.78*v;
   streetOak(g,x,z,max(.57,n),center?v*.38:v,pick,near)
 }
 function tianfuCedar(g,x,z,n,near){
   const first=g.index.length,h=10.62+3.7*n,w=2.32+n*.66;
   box(g,x,0,z,.39,6,.39,0,0x705545,-21);
   const offset=g.index.length-first;
   // A layered evergreen, with enough clearance beneath its widest
   // skirt for pedestrians. Both detail levels share its trunk UID.
   const m=near?7:5;
   for(let j=0;j<(near?3:1);j++){
     const y=4.47+j*(h-4.47)*.261,r=w*(1-.194*j);
     const Y=near?min(h,y+(h-4.47)*.528):h;
     const p=k=>[x+r*cos(k*TAU/m+j),y+(k%2)*.25,z+r*sin(k*TAU/m+j)];
     for(let k=0;k<m;k++){
       const a=p(k),b=p((k+1)%m);
       g.triangle(a,b,[x,Y,z],(k+j)%3===0?0x225046:j===2?0x53875a:0x376449,-20);
       g.triangle(a,b,[x,y-.36,z],0x234836,-20)
     }
   }
   CityProps.tag(g,first,'tree',x,0,z,.39,6,0x376449,CityProps.crown(x,(h+4)/2,z,w,h-4,0x376449,near?9:10,offset))
 }
 function tianfuStreet(g,t,level){
   tianfuYard(g,t,level);
   if(level<2||t.z< -13000||t.z>16300||t.z> -4650&&t.z<1650||
      abs(t.x-tianfuX(t.z))>tileSpan*.5+69)return;
   const near=level===3;
   for(const r of tianfuSurvey(t.j)){
     if(floor(r.x/tileSpan)!==t.i)continue;
     if(r.walk){tianfuWalk(g,r,near);continue}
     if(r.i<3)tianfuIsland(g,r,near);
     if(!r.line)tianfuTree(g,r,near)
   }
 }
 // Decks stay physically separate. Small planted troughs are supported
 // by the inner concrete parapets, without inventing a walkable bridge
 // over the void or extending a wall through an exit.
 function tianfuTrough(g,s,lod,side,start,end,lo,hi){
   if(side!==-1||s.r.link||!s.r.oneway||s.k>2||!boulevard(s.r.name)||
      !tianfuRange(s.z)||abs(s.si)<.94||min(lo,hi)<1||end-start<2)return;
   const w=-s.half;
   for(const u of [start,(start+end)*.5,end]){
     const p=strip(s,u,w-.67,mix(lo,hi,(u-start)/(end-start)));
     const q=fine.get(cell(p[0],p[2]));
     if(q&&q.ways.some(b=>b!==s&&b!==s.next&&b!==s.prev&&nearCurve(b,p[0],p[2],.13)&&
       abs(height(b,p[0],p[2])-p[1])<2))return
   }
   panel(g,s,start,end,w-.56,lo+.47,lo+1.14,hi+.47,hi+1.14,0x3c6636,-20);
   panel(g,s,start,end,w-.02,lo+.88,lo+1.15,hi+.88,hi+1.15,0x4d7635,-20);
   bar(g,s,start,end,w-.59,w-.01,lo+1.15,hi+1.15,0x719335,-20);
   if(lod<3)return;
   bar(g,s,start,end,w-.59,w-.09,lo+.45,hi+.45,0x948e7c);
   for(let u=2.5+ceil((s.off+start-2.5)/5)*5-s.off;u<end-.5;u+=5){
     if(u<start+.5)continue;
     const p=strip(s,u,w-.32,mix(lo,hi,(u-start)/(end-start))+1.08);
     box(g,p[0],p[1],p[2],1.61,.18,.56,atan2(s.si,s.co),sin(p[2]*.071)>.13?0xd65f42:0xe5ac36,-20)
   }
 }
 // Petal street lighting uses the same shaft, lamp address, and head for
 // game lighting as the original pole. The light can still be knocked out.
 function tianfuLamp(g,s,pos,arm,high,a){
   if(!tianfuRange(pos[2])||s.k>2||!s.r.oneway||!boulevard(s.r.name)||
      abs(s.si)<.94||pos[1]>.37)return false;
   const [x,y,z]=pos,first=g.index.length,old=z< -7440;
   const post=old?0x444b47:0xd5d4c9,metal=old?0xcbb68c:0xdedcc7;
   box(g,x,y,z,.172,high,.172,a,post);
   box(g,x,y,z,.31,1.32,.31,a,old?0x394045:0x4d6354);
   box(g,x,y+1.23,z,.32,.09,.32,a,0xe2b764);
   const Y=y+high-.38;
   const petal=(cx,cz,dx,dz,span)=>{
     // A shallow lozenge with a warm underside and a silver crown.
     const p=(t,h,width=0)=>[cx+dx*t-dz*width,Y+h,cz+dz*t+dx*width];
     const base=p(0,-1.19),joint=p(.41*span,-.16),tip=p(span,.45);
     g.quad(base,p(.02,-1.33),p(.41*span,-.31),joint,metal);
     const A=p(.63*span,.08,.28),B=p(.63*span,.08,-.28);
     g.quad(joint,A,tip,B,0xffe1a3,-3);
     const crown=p(.66*span,.31);
     g.triangle(A,joint,crown,metal);g.triangle(joint,B,crown,metal);
     g.triangle(A,crown,tip,metal);g.triangle(B,tip,crown,metal)
   };
   petal(x,z,s.si,-s.co,3.06);
   petal(x,z,-s.si,s.co,old?1.51:1.93);
   if(!old){
     petal(x,z,s.co,s.si,1.58);
     petal(x,z,-s.co,-s.si,1.58)
   }
   box(g,x,Y-.72,z,.28,.99,.28,a,0xffedc7,-3);
   const head=[x+1.98*s.si,Y-.04,z-1.98*s.co];
   const over=CityProps.body(arm[0],Y-.08,arm[2],1.18,1.17,4.5,metal,-a);
   CityProps.tag(g,first,'lamp',x,y,z,.18,high,post,over).head=head;
   return true
 }
