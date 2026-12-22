 // White tile and patched stucco walk-ups. The choice is a property of
 // the plot, independent of stream order, view, shadows and city RNG.
 const OldHomes=(()=>{
   const plaster=[0xd5d1c5,0xd2cfca,0xc4c2b8,0xcfc8b8,0xcdcfcb,0xddd9cf,0xbebdb7];
   const levelsOf=b=>b.survey?b.levels:round((b.h-.4)/3.14);
   function select(b){
     if(b.factory||b.cottage||b.office||b.h>=24||b.survey&&b.variant>2)return 0;
     const n=levelsOf(b);
     if(n<2||n>7)return 0;
     const {x,z}=b.relocated||b;
     let s=Math.imul(round(x*8),73856093)^Math.imul(round(z*8),19349663);
     s=Math.imul(s^(s>>>16),0x7feb352d);
     s=Math.imul(s^(s>>>15),0x846ca68b);
     s^=s>>>16;
     return s<0?s>>>0:0
   }
   const tint=s=>plaster[s%plaster.length];

   // Use the same four shell quads and roof as box(). The UVs now count
   // whole bays, matching the window centres used for the metalwork.
   function seedWalls(g,b,s){
     const loop=Survey.outline.call(b)[0],n=levelsOf(b);
     const top=p=>[p[0],b.h,p[1]],base=p=>[p[0],0,p[1]];
     const style=(s%3?-43:-44)+(s%251)*.001;
     for(let i=0;i<4;i++){
       const p=loop[i],q=loop[(i+1)%4],w=2*(i%2?b.d:b.w);
       g.quad(base(q),base(p),top(p),top(q),tint(s),style,max(1,round(w/3.35)),n)
     }
     g.quad(top(loop[3]),top(loop[2]),top(loop[1]),top(loop[0]),0x908e86);
     return loop
   }

   // Courtyard houses without a named street frontage still get a shallow
   // window bay. Never place a projecting unit on a courtyard hole.
   function face(loop,fronts){
     const street=fronts.find(f=>f.length>=6);
     if(street)return street;
     let i=-1,length=0;
     for(let j=0;j<loop.length;j++){
       const p=loop[j],q=loop[(j+1)%loop.length],w=hypot(q[0]-p[0],q[1]-p[1]);
       if(w>length){length=w;i=j}
     }
     if(length<2.48)return null;
     const p=loop[i],q=loop[(i+1)%loop.length];
     return {i,length,mx:(p[0]+q[0])/2,mz:(p[1]+q[1])/2,
       ux:(q[0]-p[0])/length,uz:(q[1]-p[1])/length,gap:0}
   }

   // The permanent tile and the near fittings reserve the same loggias.
   function layout(s,loop,fronts){
     const f=face(loop,fronts);
     if(!f)return;
     const count=max(1,round(f.length/3.35));
     const slot=(s>>>3)%count,guard=(slot+1+(s>>>9)%max(1,count-1))%count;
     let second=-1;
     if(count>=7&&f.gap){
       second=(slot+floor(count/2))%count;
       if(second===guard)second=(second+1)%count
     }
     return {f,slot:count>=2?slot:-1,second,guard,count}
   }
   function draw(g,b,s,loop,fronts,part='all',extra=null){
     const profile=layout(s,loop,fronts);
     if(!profile)return;
     const {f,slot,second,guard,count}=profile;
     const {length,mx,mz,ux,uz,gap}=f,n=levelsOf(b),h=b.h/n;
     // A few measured heights disagree with their tagged floor count.
     // Repaint these homes but do not hang fittings over a doorway.
     if(h<2.4)return;
     const bay=length/count;
     const P=(u,y,d)=>[mx+u*ux+d*uz,y,mz+u*uz-d*ux];
     const front=(l,r,y,t,d,c)=>g.quad(P(r,y,d),P(l,y,d),P(l,t,d),P(r,t,d),c);
     const slab=(l,r,y,d,c)=>g.quad(P(l,y,.006),P(r,y,.006),P(r,y,d),P(l,y,d),c);
     const cheek=(u,y,t,d,c)=>g.quad(P(u,y,.006),P(u,y,d),P(u,t,d),P(u,t,.006),c);
     const bayX=i=>(i+.5)*bay-length*.5;
     const metal=s&8?0x929b9a:0x787e80,frame=s&4?0xe5e1d8:0xb6c0c2;
     const bottom=b.survey?2.96:4.23;
     const depth=gap?clamp(gap-.31,.3,.87):.39;

     // Second/third floor cages: bars return to the wall, leaving the
     // shaded glass (including its changing evening lights) visible.
     function grille(i,k,flowers){
       const u=bayX(i),w=bay*.381,l=u-w,r=u+w;
       const y=max(bottom,(k+.238)*h),t=(k+.802)*h,d=min(.456,depth);
       if(t-y<.74)return;
       const bars=clamp(round(w*10),9,16);
       if(extra)extra(f,i,k,u,w,y,t,d,bars,flowers);
       else{
         slab(l,r,y,d,0x7b7f7a);slab(l,r,t,d,0xb9bab0);
         front(l,r,y,y+.084,d,metal);front(l,r,t-.061,t,d,metal);
         front(l,r,y+(t-y)*.36,y+(t-y)*.36+.04,d+.008,metal);
         for(let j=0;j<=bars;j++){
           const x=l+2*w*j/bars;
           front(x-.015,x+.015,y+.084,t-.061,d,s&1?0xc0c6bf:0xa6ada9)
         }
         for(const x of [l,r]){
           cheek(x,y+(t-y)*.36,y+(t-y)*.36+.04,d,metal);
           g.quad(P(x,y,.145),P(x,y,.17),P(x,t,.17),P(x,t,.145),metal)
         }
       }
       if(!flowers)return;
       // A terracotta trough and trailing leaves rooted in the sill.
       const m=u+(s&16?-.36:.36)*w,a=m-.47,e=m+.47,z=d+.135;
       const clay=s&2?0xb96949:0xb9815f;
       front(a,e,y+.022,y+.24,z,clay);
       front(a-.018,e+.018,y+.199,y+.25,z+.02,0xe1a27b);
       g.quad(P(a,y+.022,d-.08),P(e,y+.022,d-.08),P(e,y+.022,z),P(a,y+.022,z),0x825039);
       for(const x of [a,e])g.quad(P(x,y+.022,d-.084),P(x,y+.022,z),P(x,y+.24,z),P(x,y+.24,d-.084),clay);
       for(let j=0;j<7;j++){
         const x=m+(j-3)*.119,v=(s>>>(j*3))&7;
         const sway=(v-3)*.023,t=y+.355+.028*v;
         g.quad(P(x-.08,y+.22,z-.03),P(x+.123,y+.277,z+.058),
           P(x+sway,t,z-.024),P(x-.116,t-.086,z+.06),
           [0x3b773c,0x7aa455,0x557f3e,0x7a9e43][v%4]);
         g.quad(P(x-.096,y+.3,z+.012),P(x+.07,y+.27,z+.06),
           P(x+sway,y+.16-.052*(v%4),z+.086),P(x-.114,y+.171,z+.061),v%2?0x467336:0x709f4d);
         if(j%2===0){
           const p=x+sway,c=v%2?0xf48b90:0xe94765;
           g.quad(P(p-.103,t,z+.06),P(p-.066,t+.075,z+.028),P(p+.072,t+.054,z+.041),P(p+.08,t-.037,z+.073),c);
           g.quad(P(p-.059,t-.071,z+.079),P(p-.043,t+.013,z+.081),P(p+.104,t,z+.061),P(p+.039,t-.093,z+.086),v%2?0xfd9b9b:0xf26078);
           g.triangle(P(p-.04,t-.028,z+.088),P(p+.032,t-.016,z+.095),P(p,t+.03,z+.081),0xffd17a)
         }
       }
     }
     const garden=(s>>>17)%5<2;
     if(part!=='shell'){
       grille(guard,1,garden);
       if(n>=3&&gap&&count>=4&&(s&32)){
         const next=(guard+1)%count;
         grille(next===slot||next===second?guard:next,2,!garden&&s%5===0)
       }
     }
     if(part==='grilles')return {face:f.i,slot,second};
     if(count<2||n<3)return;

     // Pale tiled piers and recessed open / partly glazed loggias. Units
     // share a full-height return but each household closes its own panes.
     function stack(i){
       const u=bayX(i),l=u-bay*.436,r=u+bay*.436,d=depth;
       const base=max(bottom,h+.088),top=b.h-.34;
       if(top-base<1)return;
       for(const x of [l,r]){
         cheek(x,base,top,d,0x939695);
         front(x-.084,x+.084,base,top,d,0xd8d4c9)
       }
       slab(l,r,top,d,0x959691);
       for(let k=1;k<n;k++){
         const y=max(bottom,k*h+.088),t=min(top,(k+1)*h+.088),v=(s>>>((k*3+i)%27))&7;
         if(t-y<.78)continue;
         slab(l,r,y,d,0x939690);
         const sill=max(y+.175,(k+.282)*h);
         front(l+.084,r-.084,y,sill,d-.042,v<3?0xbdbbb2:v<6?0x738588:0xa7afb0);
         front(l+.084,r-.084,sill,sill+.068,d-.021,v<4?0x4a5355:frame);
         if(v>=3){
           const half=v===3?u:r;
           for(let x=l+bay*.218;x<half-.14;x+=bay*.218)front(x-.027,x+.027,sill+.068,t,d-.056,frame);
           front(l+.084,half-.084,t-.563,t-.51,d-.048,frame)
         }else if(v===1){
           front(l+.17,r-.17,sill+.467,sill+.49,d-.139,0x535858);
           front(u-.61,u-.123,sill-.064,sill+.49,d-.12,0x9b6d65);
           front(u+.04,u+.45,sill+.071,sill+.49,d-.112,0xb3c6c8)
         }
       }
     }
     stack(slot);
     if(second!==-1)stack(second);
     if(part!=='shell'&&n>=4&&(s&64)){
       const u=bayX(guard),y=(n-2+.026)*h,d=min(depth,.331),l=u-.43,r=u+.43;
       front(l,r,y,y+.54,d,0xd8d5c8);slab(l,r,y+.54,d,0xdeddd0);slab(l,r,y,d,0x858783);
       for(const x of [l,r])cheek(x,y,y+.54,d,0x9b9c96);
       front(l+.076,u+.113,y+.058,y+.478,d+.01,0x657072);
       for(let j=1;j<=4;j++)front(l+.076,u+.113,y+.058+j*.08,y+.08+j*.08,d+.017,0xaeb3b0)
     }
   }
   return {select,levelsOf,tint,seedWalls,draw,layout}
 })();
