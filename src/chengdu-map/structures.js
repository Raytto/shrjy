 // Survey strings are swept into joined ribbons. The same tools make
 // parapets, the segmented concrete box girders and underpass liners.
 function strip(s,t,w,y){
   const f=t/s.len;
   return [s.a[0]+t*s.co+mix(s.x1,s.x2,f)*w,y,s.a[1]+t*s.si+mix(s.z1,s.z2,f)*w]
 }
 function bar(g,s,u,v,l,r,y,h,c,sty=0){
   const a=strip(s,u,l,y),b=strip(s,u,r,y),d=strip(s,v,l,h),e=strip(s,v,r,h);
   g.quad(a,b,e,d,c,sty,r-l,v-u)
 }
 function panel(g,s,u,v,w,lo,hi,endLo,endHi,c,sty=0){
   g.quad(strip(s,u,w,lo),strip(s,v,w,endLo),strip(s,v,w,endHi),strip(s,u,w,hi),c,sty,v-u,hi-lo);
   // Keep the contrasting skirting stripe measured from the road,
   // including where a retaining wall changes height on a ramp.
   if(sty===-6)g.attr[g.attr.length-7]=endHi-endLo
 }
 function box(g,x,y,z,w,h,d,a,c,sty=0,cap=c){
   const co=cos(a)*w*.5,si=sin(a)*w*.5,tx=-sin(a)*d*.5,tz=cos(a)*d*.5;
   const A=[x-co-tx,y,z-si-tz],B=[x+co-tx,y,z+si-tz],C=[x+co+tx,y,z+si+tz],D=[x-co+tx,y,z-si+tz];
   const e=[A[0],y+h,A[2]],f=[B[0],y+h,B[2]],m=[C[0],y+h,C[2]],n=[D[0],y+h,D[2]];
   g.quad(B,A,e,f,c,sty,w,h);g.quad(C,B,f,m,c,sty,d,h);
   g.quad(D,C,m,n,c,sty,w,h);g.quad(A,D,n,e,c,sty,d,h);
   g.quad(n,m,f,e,cap)
 }
 function pillar(g,p,detail){
   const first=g.index.length;
   const {s,x,z,w,h}=p,angle=atan2(s.si,s.co);
   const rot=angle+HPI,head=min(s.half*1.13,w*6.6);
   const seat=max(h*.69,h-1.85);
   const bottom=water(x,z)?-2:.0;
   box(g,x,bottom,z,w*1.6,seat-bottom,2.02*w,angle,0xbebbb0);
   for(let j=0;j<4;j++){
     const corner=(idx,spread,level)=>{
       const a=idx<2?-1:1,b=idx%3?-1:1;
       return [x+b*s.co*w*.86-a*s.si*spread,level,z+b*s.si*w*.86+a*s.co*spread]
     };
     const k=(j+1)%4;
     g.quad(corner(j,w,seat),corner(k,w,seat),corner(k,head*.5,h),corner(j,head*.5,h),0xb5b0a6)
   }
   box(g,x,h-.11,z,head,.42,w*1.9,rot,0x968f82);
   if(detail){
     box(g,x,bottom,z,2.5*w,.66,2.72*w,angle,0x988f80);
     box(g,x,.53,z,1.69*w,.24,2.12*w,angle,0x414a4c);
     box(g,x,.78,z,1.68*w,.19,2.11*w,angle,0xe9a93e)
   }
   const over=CityProps.body(x,(h+seat)*.5,z,head,h-seat,w*1.9,0xb5b0a6,-rot);
   CityProps.tag(g,first,'pillar',x,bottom,z,w*1.86,h-bottom,0xbebbb0,over,p)
 }
 function parapet(g,s,lod,side,start,stop,y,b){
   const n=max(1,round((stop-start)/3.6));
   for(let k=0;k<n;k++){
     const begin=mix(start,stop,k/n),end=mix(start,stop,(k+1)/n);
     const low=mix(y,b,k/n),high=mix(y,b,(k+1)/n);
     const first=g.index.length,v=(s.half+.07)*side;
     concreteRail(g,s,lod,side,begin,end,low,high,k===0,k===n-1);
     CityProps.rail(g,first,s,side,begin,end,strip(s,begin,v,low),strip(s,end,v,high),false)
   }
 }
 function concreteRail(g,s,lod,side,begin,end,low,high,first,last){
   const v=s.half*side,d=s.len,inner=v-side*.047,outer=v+side*.188;
   panel(g,s,begin,end,outer,low,low+.89,high,high+.89,0xbab9b2);
   if(s.r)tianfuTrough(g,s,lod,side,begin,end,low,high);
   if(lod<3)return;
   panel(g,s,begin,end,inner,low,low+.89,high,high+.89,0xb8b6ac);
   bar(g,s,begin,end,outer,inner,low+.89,high+.89,0xe0ded3);
   panel(g,s,begin,end,v+side*.018,low-.24,low-.12,high-.24,high-.12,0x467876);
   panel(g,s,begin,end,inner-side*.017,low+.65,low+.742,high+.65,high+.742,0xf0c970,-3);
   for(const u of [begin,end])if((u===begin?first:last)&&(!s.r||u>.001&&u<d-.001)){
     const h=u===begin?low:high;
     g.quad(strip(s,u,inner,h),strip(s,u,outer,h),strip(s,u,outer,h+.89),strip(s,u,inner,h+.89),0xcfcbbd)
   }
   // Keep planting attached to the section that carries it.
   if(!s.r||s.r.link||s.k>2||min(s.y,s.y+s.dy)+.056<=6||s.half<=5||!s.r.name.includes('二环'))return;
   panel(g,s,begin,end,outer+side*.1,low+.42,low+1.12,high+.42,high+1.12,0x4e7936);
   panel(g,s,begin,end,inner,low+.88,low+1.13,high+.88,high+1.13,0x65853f);
   bar(g,s,begin,end,inner,outer+side*.1,low+1.14,high+1.14,0x689138);
   for(let j=2;j<end;j+=6.5){
     if(j<begin+.71*first||j+.71*last>=end)continue;
     const p=strip(s,j,v+side*.1,mix(low,high,(j-begin)/(end-begin))+1.01);
     box(g,p[0],p[1],p[2],1.39,.28,.49,atan2(s.si,s.co),j%13>5?0xca5684:0xc33459)
   }
 }
 function overpass(g,s,lod,y,b){
   const w=s.half,d=s.len;
   const a0=max(-.28,y-1.16),b0=max(-.28,b-1.16);
   bar(g,s,0,d,-w*.84,w*.84,a0,b0,0x858784);
   for(const side of [-1,1]){
     const v=w*side,margin=w*.84*side;
     // Cantilevered wing and darker recessed seam.
     g.quad(strip(s,0,margin,a0),strip(s,d,margin,b0),strip(s,d,v,b-.46),strip(s,0,v,y-.46),0xa2a3a1);
     panel(g,s,0,d,v,y-.46,y,b-.46,b,0xc7c6bf);
     if(lod<2||max(y,b)<.41)continue;
     for(const [begin,end] of edgeSpans(s,side)){
       parapet(g,s,lod,side,begin,end,mix(y,b,begin/d),mix(y,b,end/d));
     }
   }
   if(lod>=2&&s.returns)for(const e of s.returns)parapet(g,e,lod,1,0,e.len,e.y+.056,e.y+.056);
   if(s.piers)for(const p of s.piers)pillar(g,p,lod===3)
 }
 function underpass(g,s,y,b){
   const w=s.half,d=s.len;
   for(const side of [-1,1]){
     const v=w*side;
     for(const [a,e,topA,topB] of edgeSpans(s,side)){
       panel(g,s,a,e,v,mix(y,b,a/d)-.075,topA,mix(y,b,e/d)-.075,topB,0xaeb6ad,-6);
       if(max(y,b)<=cover||max(topA,topB)<-.01)continue;
       const t=y===b?0:d*clamp((cover-y)/(b-y)),i=max(a,y<cover?t:0),j=min(e,b<cover?t:d);
       if(i>=j)continue;
       // Hide only the sub-metre raster margin outside the trench. Let
       // cross traffic paint over the collar on the upper road plane.
       bar(g,s,i,j,v,v+side*.88,.012,.012,0x999e93);
       if(min(topA,topB)>.415)bar(g,s,i,j,v,v+side*.26,.46,.46,0xcfcac0)
     }
   }
   if(min(y,b)>cover||max(y,b)<=cover)return;
   const u=d*clamp((cover-y)/(b-y)),pos=strip(s,u,0,0),spot=strip(s,u,w*.51,0);
   // Keep the header flush with the ground if a road crosses the portal.
   const q=fine.get(cell(pos[0],pos[2]));
   const acrossTop=q?.ways.some(l=>l!==s&&nearCurve(l,pos[0],pos[2],w)&&abs(height(l,pos[0],pos[2]))<.6);
   box(g,pos[0],-.41,pos[2],.88,acrossTop?.36:.98,w*2+.57,atan2(s.si,s.co),0x8b9499);
   box(g,spot[0],-.56,spot[2],1,.22,.55,atan2(s.si,s.co),0x51fd91,-7)
 }
 // Give elevated pedestrian routes a separate stone surface and rail.
 // Keep the continuous grade for contact even where a tread pattern is visible.
 function walkDeck(g,s,lod,w,y,b){
   const d=s.len;
   paveWalk(g,s,lod,abs(s.dy)>d*.165?-11:-12);
   if(lod===1)return;
   for(const sign of [-1,1])for(const [i,j] of edgeSpans(s,sign)){
     const v=sign*w,h0=mix(y,b,i/d),h1=mix(y,b,j/d);
     panel(g,s,i,j,v,h0-.43,h0+.13,h1-.43,h1+.13,0xd0c7b3);
     if(s.j0&&s.j1&&s.len<2*w)continue;
     const l=s.j0?max(i,min(w*.57,d*.49)):i,r=s.j1?min(j,max(d-w*.57,d*.51)):j;
     if(l>=r)continue;
     for(let u=l;u<r;u+=2.52){
       const e=min(u+2.52,r),lo=mix(y,b,u/d),hi=mix(y,b,e/d);
       const first=g.index.length,p=strip(s,u,v,lo);
       panel(g,s,u,e,v,lo+.96,lo+1.08,hi+.96,hi+1.08,0x396566);
       if(lod===3){
         panel(g,s,u,e,v,lo+.58,lo+.64,hi+.58,hi+.64,0x678a86);
         box(g,p[0],p[1],p[2],.085,1.035,.085,0,0x507975)
       }
       CityProps.rail(g,first,s,sign,u,e,p,strip(s,e,v,hi),true)
     }
   }
   if(s.piers)for(const p of s.piers)pillar(g,p,false)
 }
 function road(g,s,lod){
   if(s.r.traced||s.r.id===15196&&s.a[1]>=-4037)return;
   const {r,k,half:w,len:d}=s;
   if(k<0){
     g.plane(strip(s,0,-w,-1.2),strip(s,0,w,-1.2),strip(s,d,w,-1.2),strip(s,d,-w,-1.2),w,-4,s.off,d);
     if(lod>1)for(const sign of [-1,1]){
       panel(g,s,0,d,w*sign,-2.3,.17,-2.3,.17,0x968e7d);
       bar(g,s,0,d,w*sign,(w+2.1)*sign,.17,.17,0xc6bcaa)
     }
     return
   }
   if(lod===1&&k>=6&&max(s.y,s.y+s.dy)<.3)return;
   // Short at-grade streets cross the inner reaches as causeways.
   // Follow the same mitred edges as the pavement so a kayak never
   // appears to run through a floating ribbon of asphalt.
   if(lod>1&&s.y===0&&s.dy===0&&s.a[1]>3880&&s.a[1]<16900){
     const a=(s.a[0]+s.b[0])*.5,b=(s.a[1]+s.b[1])*.5;
     if(SouthLakes.near(a,b,d*.5+w+2)){
       for(const side of [-1,1]){
         const v=side*w;
         panel(g,s,0,d,v,-3.72,.035,-3.72,.035,0x777b74);
         panel(g,s,0,d,v+side*.016,-.4,.03,-.4,.03,0xbcb6a9);
         bar(g,s,0,d,v,v+side*.17,.033,.033,0xbab4a3)
       }
     }
   }
   if(r.kind==='pedestrian'&&abs(s.y)+abs(s.dy)<.07){
     groundWalk(g,s);return
   }
   const lift=.056;
   const y=s.y+lift,b=s.y+s.dy+lift;
   if(r.kind==='pedestrian'&&min(s.y,s.y+s.dy)>=-.05)return walkDeck(g,s,lod,w,y,b);
   const lanes=s.butterfly&&min(...s.taper)>5?3:clamp(r.lanes,1,13);
   const style=lanes+k*16+(!r.oneway&&lanes>1?128:0)+(r.name==='二环高架路'&&lanes>=3?256:0)+(r.name.includes('快速公交')?1024:0)+(min(s.y,s.y+s.dy)<0?512:0);
   const crossing=paveRoad(g,s,lod,style);
   if(lod===1)return;
   if(max(s.y,s.y+s.dy)>.07)overpass(g,s,lod,y,b);
   else if(min(s.y,s.y+s.dy)<-.01)underpass(g,s,y,b);
   else if(lod>1&&k<=4&&!r.link)groundWalk(g,s);
   if(lod===3&&signalStreet(s))for(const light of signals(s,crossing))drawSignal(g,s,light);
   if(lod===3&&s.board!==undefined)gantry(g,s);
   if(lod===3&&r.link)curvePosts(g,s,y,b);
   if(lod===3&&k<=4&&!r.link&&min(y,b)>-.3){
     const spacing=k<=2?36:54;
     for(let i=spacing*.5+ceil((s.off-spacing*.5)/spacing)*spacing-s.off;i<d;i+=spacing){
       if(s.j0&&i<10||s.j1&&d-i<10||s.board!==undefined&&abs(i-d*.5)<6||crossing.some(([a,b])=>i>a-2&&i<b+2))continue;
       const sign=r.oneway?1:round((s.off+i)/spacing)%2?1:-1;
       const pos=strip(s,i,(w+(max(y,b)>.36?.018:.87))*sign,mix(y,b,i/d));
       const high=k<=2?9.21:6.91;
       // Ground-level posts can reach through the next deck. Test the full
       // shaft and the projecting arm, including the thickness of the slab.
       const q=fine.get(cell(pos[0],pos[2]));
       if(q&&q.ways.some(b=>{
         if(b===s||!nearCurve(b,pos[0],pos[2],.46))return false;
         const dy=height(b,pos[0],pos[2])-pos[1];
         return dy> -4.1&&dy<high+1.42
       }))continue;
       const arm=strip(s,i,(w-.76)*sign,pos[1]+high-.13);
       if(fine.get(cell(arm[0],arm[2]))?.ways.some(b=>{
         if(b===s||!nearCurve(b,arm[0],arm[2],1.91))return false;
         const dy=height(b,arm[0],arm[2])-arm[1];
         return dy> -4.6&&dy<1.64
       }))continue;
       if(pos[1]<.37&&(occupied(pos[0],pos[2],1,true)||typeof MetroMap!=='undefined'&&MetroMap.reserved?.(pos[0],pos[2],.6,true)))continue;
       const a=atan2(s.si,s.co);
       if(tianfuLamp(g,s,pos,arm,high,a))continue;
       const first=g.index.length;
       box(g,pos[0],pos[1],pos[2],.135,high,.135,a,0x566166);
       box(g,arm[0],arm[1],arm[2],.14,.14,3.12,a,0x657078);
       const head=strip(s,i,(w-1.99)*sign,arm[1]-.09);
       box(g,head[0],head[1],head[2],.47,.146,.94,a,0xffe6b7,-3);
       const over=CityProps.body(arm[0],arm[1],arm[2],.4,.26,3.42,0x657078,-a);
       CityProps.tag(g,first,'lamp',pos[0],pos[1],pos[2],.18,high,0x566166,over).head=head
     }
   }
 }
