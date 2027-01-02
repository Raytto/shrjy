function* swunD6NeAcademic(ctx){
 const K=SWUN_PAL,{PI,sin,cos,hypot}=Math,half=PI/2,sides=[-1,1];
 const stone=K.stone,brick=K.brick,blue=0x214866,silver=0xd5dce0,ink=0x303337;
 const wall=swunK_block,bar=swunK_box,at=ctx.at;
 const point=(x,y,z)=>{const [u,v]=at(x,z);return [u,y,v]};
 const paving=(x,z,w,d,y,c,a=0)=>patch(...at(x,z),w,d,y,c,7,a);
 const rectangle=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]];
 function nameplate(name,x,z,y,a=0){
  const F=ctx.frame(x,z,a),w=name.length*3.1+1.2,[u,v]=F.pos(0,.31);
  for(const s of sides)bar(F,s*w*.37,0,.28,.38,y-.86,y+.48,K.rail);
  bar(F,0,0,w,.38,y+.08,y+3.38,K.gold);
  bar(F,0,.16,w-.34,.2,y+.25,y+3.21,0x392c25);
  sign(name,u,y+1.73,v,w-1.15,2.46,0xffdf82,a)
 }

 // The glazing sits behind deep brick jambs and continuous projecting sills.
 function bays(F,w,base,top,n,lab=false){
  const count=Math.max(2,Math.round((w-1)/4.2)),pitch=(w-1)/count,h=(top-base)/n;
  for(let j=0;j<n;j++){
   const y=base+j*h;
   bar(F,0,.025,w-.96,.12,y+(lab?.36:.75),y+h-.36,lab?blue:K.glass,2);
   bar(F,0,.25,w,.6,y+.1,y+(lab?.4:.76),lab?silver:stone,7);
   fine(()=>bar(F,0,.105,w-.9,.08,y+h-1.02,y+h-.94,silver))
  }
  for(let j=0;j<=count;j++){
   const x=(j-count/2)*pitch;
   bar(F,x,.26,lab?.31:.8,.66,base,top,lab?silver:brick,lab?3:237);
   fine(()=>bar(F,x,.616,lab?.12:.16,.08,base,top,lab?0x758da0:stone))
  }
  fine(()=>{
   for(let j=0;j<count;j++)bar(F,(j+.5-count/2)*pitch,.11,.095,.15,base,top,silver)
  })
 }
 function glassEntry(F,x,z,w,h,dir,door=3.8){
  swunK_openWall(F,x,z,w,.12,h,.16,K.glass,2,[[0,door,.12,3.3]]);
  swunK_openDoorLeaves(F,x,z,door,.12,3.18,dir);
  for(const s of sides){
   for(let p=door/2;p<w/2;p+=2.7)bar(F,x+s*p,z,.12,.26,.12,h,silver);
   bar(F,x+s*(w+door)/4,z,(w-door)/2,.23,.14,.4,K.rail)
  }
 }
 // Set the lobby back to form a two-sided arcade. Traffic passes under
 // the long wings at u=390, including the end of the ring road.
 function wing(x,z,w,d,top,n,lab=false,lobbyX=x,road=false){
  const F=ctx.frame(x,z),base=lab?5.1:4.8,cap=top-.9,body=lab?silver:brick;
  const width=Math.min(lab?23:16,w-3),depth=d-Math.min(5,d*.38),offset=lobbyX-x;
  wall(F,0,0,w,d,base,cap,body,lab?3:237);
  bar(F,0,0,w+.58,d+.58,cap-.32,cap+.03,stone,7);
  swunK_roofCap(F,0,0,w,d,top,body,0x999995,false);
  wall(F,offset,0,width,depth,.04,.12,stone);
  for(const s of sides){
   bays(ctx.frame(x,z+s*d/2,s>0?0:PI),w,base,cap-.32,n-1,lab);
   bays(ctx.frame(x+s*w/2,z,-s*half),d,base,cap-.32,n-1,lab);
   glassEntry(F,offset,s*depth/2,width,base,s,Math.min(4.2,width*.43));
   wall(F,offset+s*width/2,0,.32,depth,.1,base,brick,237);
   bar(F,0,s*(d/2-.32),w,.72,base-.28,base+.12,lab?brick:stone,lab?237:7);
   const count=Math.ceil((w-2)/5.8);
   for(let j=0;j<=count;j++){
    const u=(j/count-.5)*(w-2);
    if(Math.abs(u-offset)<2.52||road&&Math.abs(x+u-390)<4.7)continue;
    wall(F,u,s*(d/2-.75),.66,.66,0,base,lab?brick:stone,lab?237:7);
    bar(F,u,s*(d/2-.75),.88,.88,0,.62,K.rail)
   }
  }
  // Stair lanterns and ventilated plant housings break up the roofs.
  // The end bays leave the central parapet clear for the cornice signs.
  if(w>21&&d>=12){
   const end=w>60?[-1,1]:[1];
   for(const s of end){
    const u=s*(w/2-5.2),v=-d*.22;
    wall(F,u,v,5.8,3.7,top-.76,top+1.16,body,lab?3:237);
    bar(F,u,v,6.25,4.2,top+1.16,top+1.38,stone,7);
    bar(F,u,v+1.87,4.7,.14,top-.27,top+.89,K.glassDark,2);
    fine(()=>{
     for(let j=-2;j<=2;j++)bar(F,u+j*.87,v+1.98,.12,.22,top-.34,top+.96,silver);
     for(let j=0;j<4;j++)bar(F,u,v-1.89,4.6,.19,top+j*.22,top+j*.22+.095,K.rail)
    })
   }
  }
  if(width>12){
   swunK_serviceCounter(F,offset-width*.29,0,width*.27,.12);
   fine(()=>{
    bar(F,offset+width*.33,0,1.2,depth*.55,.12,.56,K.wood,234);
    for(const s of sides)bar(F,offset+s*width*.24,0,.25,depth*.76,base-.09,base,K.warmLight,251)
   })
  }
 }
 function skywalk(x,z,w,d,lo,hi,lab=false){
  const along=d>w,len=Math.max(w,d),span=Math.min(w,d);
  const F=ctx.frame(x,z,along?half:0),n=Math.max(1,Math.round((hi-lo)/4));
  hit(...F.pos(0,0),len,span+.64,lo,hi,along?half:0);
  bar(F,0,0,len,span,lo+.04,hi-.04,lab?blue:K.glassDark,2);
  for(let i=0;i<=n;i++){
   const y=lo+.2+i*(hi-lo-.4)/n;
   bar(F,0,0,len,span+.64,y-.2,y+.2,lab?silver:stone,7)
  }
  for(const s of sides){
   const count=Math.ceil(len/3.2);
   for(let i=0;i<count;i++){
    const p=((i+.5)/count-.5)*len;
    bar(F,p,s*span/2,.22,.36,lo+.35,hi-.35,silver)
   }
   fine(()=>{for(let j=0;j<n;j++){
    const y=lo+(j+.37)*(hi-lo)/n;
    bar(F,0,s*(span/2+.06),len,.15,y,y+.1,K.gold)
   }})
  }
 }

 // Chunhui. Separate adjacent paving courses and mitre the fret corners.
 const fret=[[-1,1],[-1,-1],[1,-1],[1,1],[-.43,1],[-.43,-.4],[.4,-.4],[.4,.4],[0,.4]];
 function bed(x,z,w,d,side){
  for(const [lo,hi,inset,c] of [[.07,.48,0,0xb6ada0],[.48,.91,.23,0x7d9842],[.91,1.14,.59,0x832d39]]){
   const a=w/2-inset,b=d/2-inset;
   const pts=[[x-a,z-side*b],[x+a,z-side*b*.52],[x+a,z+side*b*.52],[x-a,z+side*b]];
   if(side>0)pts.reverse();
   const top=pts.map(([u,v])=>point(u,hi,v));
   quad(...top,c);
   pts.forEach(([u,v],i)=>{
    const j=(i+1)%4,[U,V]=pts[j];
    quad(point(u,lo,v),top[i],top[j],point(U,lo,V),c)
   })
  }
  hit(...at(x,z),w,d*.79,0,1.14)
 }
 ctx.unit('a210101',()=>{
  ctx.plaza(225.7,-168,86,26,0,0xd1cfc5);
  ctx.plaza(225.7,-148.5,25,13,0,0xd1cfc5);
  ctx.plaza(296,-167,54.6,24,0,0xd1cfc5);
  ctx.plaza(334,-161,21.4,25,0,0xd1cfc5);
  ctx.walk(181,-168,292,-168,5.6);
  ctx.walk(225.7,-209,225.7,-142,5.8);
  ctx.walk(292,-168,334,-160,5.6);
  ctx.walk(350,-194,350,-100,5.6);
  for(const s of sides){
   for(const dx of [-33,-20,-7,7,20,33]){
    if(s<0&&dx<-15)continue;
    for(let i=1;i<fret.length;i++){
     const [u,v]=fret[i-1],[U,V]=fret[i],horizontal=v===V;
     paving(225.7+dx+(u+U)*2.51,-168+s*(7.4+(v+V)*1.97),
      horizontal?Math.abs(U-u)*5.02+.55:.55,horizontal?.55:Math.abs(V-v)*3.94-.55,.098,ink)
    }
   }
   paving(s<0?238.7:225.7,-168+s*12.35,s<0?58:84,.42,.097,ink);
   for(const u of [277,294,311,328]){
    const z=-168+Math.max(0,u-292)*8/42;
    bed(u,z+s*6.8,13.5,4.1,s)
   }
   paving(281,-168+s*3.2,25,.36,.093,ink);
   paving(313,-164+s*3.2,42.8,.36,.093,ink,Math.atan2(8,42))
  }
  // A stone fan, opening east. Shorten the north edge before the studios.
  const O=at(330,-160),a=.83;
  ring(...O,.082,0,32,0xd8d5c9,7,28,1,-a,a);
  for(const r of [9,17,25,31])ring(...O,.102,r-.25,r+.25,ink,7,28,1,-a,a);
  for(let i=-3;i<=3;i++){
   const t=i*a/3;
   paving(330+18*cos(t),-160+18*sin(t),27,.29,.121,i?0x8b7865:ink,t)
  }
  for(const x of [341.8,357.8])bed(x,-142,9,3.8,1);
  // Low stone-backed seats follow the fan, leaving the crosswalk clear.
  for(const t of [-.48,-.29,.28,.48]){
   const F=ctx.frame(330+29*cos(t),-160+29*sin(t),half+t);
   for(const u of [-1.65,1.65])wall(F,u,0,.45,.76,.04,.47,0x938b7e);
   bar(F,0,0,4.38,.84,.47,.54,K.woodDark,234);
   wall(F,0,-.41,4.32,.18,.14,.98,stone);
   fine(()=>{
    for(let j=-2;j<=2;j++)bar(F,0,.06+j*.145,4.35,.12,.54,.59,K.wood,234)
   })
  }
  // Bronze waylights stand in pairs outside the sightline of the doors.
  for(const [x,z] of [[183,-173],[183,-162],[265,-174],[265,-162],
   [286,-176],[286,-159],[319,-173],[319,-153],[338,-172],[338,-148]]){
   const F=ctx.frame(x,z);
   wall(F,0,0,.62,.62,.06,.49,ink);
   wall(F,0,0,.34,.34,.49,3.42,0x554736,3);
   bar(F,0,0,.46,.46,3.42,4.26,K.warmLight,251);
   bar(F,0,0,.68,.68,4.26,4.37,ink);
   for(const s of sides)bar(F,s*.24,0,.055,.51,3.41,4.26,K.gold)
  }
 });
 yield;

 // Bowen. All sixteen mullions, the drum, floor perimeter and parapet
 // share a circumscribed polygon. The two straight roofs stop outside it.
 const cx=191.9,cz=-184,R=9,step=PI/8,edge=R*cos(step/2),chord=2*R*sin(step/2);
 const round=Array.from({length:16},(_,i)=>[cx+R*cos((i-.5)*step),cz+R*sin((i-.5)*step)]);
 ctx.unit('a210102',()=>{
  const F=ctx.frame(cx,cz),O=at(cx,cz);
  drum(...O,.025,.12,R,R,stone,7,16,1,true,-step/2);
  diskHit(...O,edge,.025,.12);
  for(let i=0;i<16;i++){
   const a=i*step,[x,z]=round[i],panel=ctx.frame(cx+edge*cos(a),cz+edge*sin(a),a-half);
   bar(F,x-cx,z-cz,.21,.21,.12,21.04,K.steel);
   for(let level=0;level<5;level++){
    const y=.12+level*4,door=i===4&&!level||!i&&level<2;
    // Open sight strip at seated and standing eye height. The guard
    // continues across each window, never across the three doorways.
    if(!door){
     wall(panel,0,0,chord,.14,y,y+.98,0xe6dfd1,0);
     fine(()=>{
      bar(panel,0,0,chord,.20,y+.96,y+1.04,silver);
      for(const s of sides)bar(panel,s*(chord/2-.24),0,.08,.10,y+1.04,y+3.40,silver);
      bar(panel,0,0,chord,.07,y+2.58,y+2.64,silver)
     });
     wall(panel,0,0,chord,.16,y+3.40,y+3.88,0xe6dfd1,0)
    }else{
     bar(panel,0,0,chord,.15,y+3.27,y+3.86,K.glass,2);
     swunK_openDoorLeaves(panel,0,0,3.12,y,3.16,1)
    }
    bar(panel,0,0,chord+.05,.28,y+3.84,y+4.02,silver)
   }
   // Above the observation level, leave the light well open.
   // Narrow tie beams carry the clerestory without a square roof slab.
   if(i%2===0){
    const [u,v]=F.pos(0,0);
    rod([u,19.98,v],point(x,19.98,z),.092,silver,3,6);
    fine(()=>{
     rod([u,19.98,v],point(x,16.16,z),.047,K.rail,3);
     bar(panel,0,-.18,chord-.16,.14,15.82,15.9,K.warmLight,251)
    })
   }
   wall(panel,0,0,chord+.04,.22,20.14,20.84,K.rail,3);
   bar(panel,0,0,chord+.1,.38,20.84,21.03,silver)
  }
  drum(...O,20.1,21.76,R-.23,4.2,K.glass,2,16,1,true,-step/2);
  drum(...O,21.76,22,4.2,4.2,silver,3,16,1,true,-step/2);
  fine(()=>round.forEach(([x,z],i)=>{
   const a=(i-.5)*step;
   rod(point(x,20.17,z),point(cx+4.2*cos(a),21.82,cz+4.2*sin(a)),.075,silver,3)
  }));
  // Four quadrants of the polygon are filled up to the square slab.
  // Thin contact strips support the outer viewing gallery.
  for(const y of [4.12,8.12]){
   const hole=[0,-.25,5.2,5.6];
   swunK_floorSlabWithHole(F,0,0,12.4,12.4,y,hole,0xd8cfc0,7,false);
   for(const s of sides)bar(F,2.62*s,-.25,.10,5.66,y-.12,y+.025,0x6b5c4d,3);
   bar(F,0,-3.07,5.34,.10,y-.12,y+.025,0x6b5c4d,3);
   bar(F,0,2.58,5.34,.10,y-.14,y-.02,0x6b5c4d,3);
   fine(()=>{for(const s of sides)bar(F,s*1.3,-3.6,1.4,.22,y-.16,y-.09,K.warmLight,251)});
   for(let i=0;i<4;i++){
    const a=i*half,G=ctx.frame(cx,cz,a);
    for(let j=-2;j<=2;j++){
     const u=Math.max(-PI/4,(j-.5)*step),v=Math.min(PI/4,(j+.5)*step);
     const p=(t,r)=>{const [X,Z]=G.pos(r,r*Math.tan(t));return [X,y,Z]};
     const radius=t=>edge*cos(t)/cos(t-j*step);
     const outerA=p(u,radius(u)),outerB=p(v,radius(v));
     quad(p(u,6.2),p(v,6.2),outerB,outerA,stone,7);
     const lower=([X,Y,Z])=>[X,Y-.08,Z];
     quad(lower(outerA),lower(outerB),lower(p(v,6.2)),lower(p(u,6.2)),K.ivory,7)
    }
    for(let k=-6;k<=6;k++){
     const z=k*.96,r=Math.min(edge,(edge-Math.abs(z)*sin(step))/cos(step),edge*Math.SQRT2-Math.abs(z));
     hit(...G.pos((6.2+r)/2,z),r-6.2,.96,y-.08,y,a)
    }
   }
   const guard=(x,z,w,d)=>{
    hit(...F.pos(x,z),w,d,y,y+1.02);
    bar(F,x,z,w,d,y+.98,y+1.06,K.rail);
    fine(()=>{
     const n=Math.ceil(Math.max(w,d)/1.25);
     for(let j=0;j<=n;j++){
      const t=j/n-.5;
      bar(F,x+(w>d?w*t:0),z+(w>d?0:d*t),.075,.075,y,y+.98,K.steel)
     }
     for(const dy of [.31,.63])bar(F,x,z,w,d,y+dy,y+dy+.05,silver)
    })
   };
   if(y>8){for(const s of sides)guard(2.66*s,-.25,.09,5.6);guard(0,-3.09,5.36,.1);guard(-1.33,2.59,2.66,.1)}
   else{for(const s of sides)guard(2.66*s,-.25,.09,5.6);guard(0,-3.09,5.36,.1)}
  }
  swunK_doubleStair(F,0,2.5,4.8,8.4,4,2,.12);
  bar(F,0,edge+1,5.6,2.5,3.51,3.76,stone,7);
  for(const s of sides){
   wall(F,s*1.78,edge+.14,.4,.49,.12,3.51,K.rail,3);
   bar(F,s*1.78,edge+.41,.16,.08,.18,3.48,K.gold);
   bar(F,s*2.25,edge+1.54,.12,.12,.12,3.51,silver);
   for(const y of [4.12,8.12]){
    const G=ctx.frame(cx+s*4.82,cz+4.1,-s*PI/4);
    bar(G,0,0,2.12,.57,y+.38,y+.48,K.wood,234);
    for(const u of [-.8,.8])bar(G,u,0,.13,.41,y,y+.38,K.rail)
   }
  }
 },round,true);
 yield;
 ctx.unit('a210103',()=>{
  // Separate short, glazed links avoid cutting the round edge with an
  // orthogonal parapet. Their floors land directly in the west aisle.
  const start=cx+edge,x=209.5,w=15,d=17.6,F=ctx.frame(x,cz);
  for(const y of [.12,4.12,8.12]){
   wall(F,0,0,w,d,y-.08,y,stone);
   if(y>8)break;
   wall(F,(start+202)/2-x,0,202-start,3.42,y-.08,y,stone);
   for(const s of sides){
    wall(F,(start+202)/2-x,s*1.71,202-start,.12,y,y+3.92,K.glass,2);
    wall(F,s*7.34,0,.32,d,y+3.35,y+3.92,brick,237);
    wall(F,0,s*8.64,w-.64,.32,y,y+.91,brick,237);
    wall(F,0,s*8.64,w-.64,.32,y+2.51,y+3.92,brick,237)
   }
   swunK_openWall(F,-7.34,0,d,y,y+3.35,.32,brick,237,[[0,3.4,y,y+3.35]],'z');
   wall(F,7.34,0,.32,d,y,y+3.35,brick,237);
   wall(F,0,-8.64,w-.64,.22,y+.91,y+2.51,K.glass,2);
   for(let j=-3;j<=3;j++)bar(F,j*2.25,8.64,.16,.33,y+.91,y+2.51,silver);
   bar(F,0,8.87,w,.58,y+.72,y+.92,stone,7);
   swunK_classroom(F,.6,0,11,13.4,y);
   fine(()=>{
    for(const s of sides)bar(F,s*2.6,0,.25,9,y+3.74,y+3.88,K.warmLight,251);
    bar(F,.6,-6.82,7.18,.13,y+.51,y+2.19,K.woodDark,234);
    bar(F,.6,-6.46,6.98,.24,y+.56,y+.63,silver);
    bar(F,.6,-5.3,1.9,.8,y+.12,y+1.04,K.woodDark,234);
    bar(F,.6,-5.3,2.04,.92,y+1.04,y+1.11,K.wood,234);
    for(const s of sides)bar(F,.6+s*1.75,6,.14,.69,y+.12,y+.72,K.rail);
    for(let r=0;r<4;r++)for(let c=-2;c<=2;c++){
     const u=.6+c*1.25,v=(r-1.5)*1.22;
     bar(F,u,v,.15,.19,y+.12,y+.4,K.rail);
     bar(F,u,v+.45,.51,.4,y+.12,y+.36,K.woodDark,234)
    }
   })
  }
  wall(F,0,0,w,d,8.12,21.1,brick,237);
  bays(ctx.frame(x,cz+8.8),w,8.12,21.1,3);
  bays(ctx.frame(217,cz,-half),d,8.12,21.1,3);
  swunK_roofCap(F,0,0,w,d,22,brick,K.concrete,false);
  nameplate('博闻楼',x,cz+8.62,22)
 },rectangle(209.5,cz,15,17.6),true);
 yield;
 ctx.unit('a210104',()=>wing(198,-203.1,38,17.8,22,5));
 ctx.unit('a210105',()=>{
  wing(262.1,-200.4,54,21,22,5);
  wing(277,-183.4,16,13,22,5)
 },[[235.1,-210.9],[289.1,-210.9],[289.1,-189.9],[285,-189.9],[285,-176.9],[269,-176.9],[269,-189.9],[235.1,-189.9]]);
 ctx.unit('a210106',()=>skywalk(226.05,-203,18.1,7,7.5,15.5));
 yield;

 // Boxue. The recessed court is a true half-circle with a hollow ground
 // level. Project each chord back to the rear wall for the upper floors.
 const bx=225.7,bz=-154.5,r=12.5,back=-119;
 const arc=Array.from({length:14},(_,i)=>[bx-r*cos(i*PI/13),bz+r*sin(i*PI/13)]);
 ctx.unit('a210107',()=>{
  const F=ctx.frame(bx,back);
  glassEntry(F,0,0,25,4.8,1,5);
  for(const s of sides)wall(F,s*12.39,(bz-back)/2,.22,back-bz,.12,4.8,K.glass,2);
  for(let i=0;i<13;i++){
   const [x,z]=arc[i],[X,Z]=arc[i+1],length=hypot(X-x,Z-z);
   const G=ctx.frame((x+X)/2,(z+Z)/2,Math.atan2(Z-z,X-x));
   const slab=(y,tone)=>quad(point(x,y,z),point(x,y,back),point(X,y,back),point(X,y,Z),tone,7);
   slab(.12,stone);slab(19.1,K.concrete);
   quad(point(x,4.8,z),point(X,4.8,Z),point(X,4.8,back),point(x,4.8,back),K.ivory,7);
   hit(...at((x+X)/2,(back+(z+Z)/2)/2),X-x,back-(z+Z)/2,.04,.12);
   hit(...at((x+X)/2,(back+Math.max(z,Z))/2),X-x,back-Math.max(z,Z),4.8,19.1);
   if(i===6)glassEntry(G,0,0,length,4.8,-1,2.84);
   else wall(G,0,0,length,.12,.12,4.8,K.glass,2);
   wall(G,0,0,length,.25,4.8,20,brick,237);
   bar(G,0,-.25,length+.12,.73,4.58,4.94,stone,7);
   bar(G,0,-.05,length+.1,.4,19.8,20.05,stone,7);
   for(let j=0;j<4;j++){
    const y=5+j*3.5;
    bar(G,0,-.15,length-.56,.1,y+.38,y+3,K.glass,2);
    bar(G,0,-.32,length-.25,.56,y+.21,y+.43,stone,7);
    fine(()=>bar(G,0,-.22,.12,.15,y+.43,y+3,silver))
   }
   bar(G,-length/2,0,.31,.57,.12,19.8,silver)
  }
  wall(F,0,0,25,.4,4.8,20,brick,237);
  bays(F,25,4.8,19.1,4);
  for(const s of sides){
   wall(F,s*12.4,(bz-back)/2,.2,back-bz,4.8,20,brick,237);
   swunK_readingTable(F,s*7,-10,.12)
  }
  for(const radius of [6.4,9.2,11.8])ring(...at(bx,bz),.095,radius-.14,radius+.14,ink,7,32,1,0,PI);
  nameplate('博学楼',bx,bz+r+.1,20,PI)
 },[...arc,[bx+r,back],[bx-r,back]]);
 yield;
 ctx.unit('a210108',()=>wing(196.1,-136.5,34.2,36,20,5));
 ctx.unit('a210109',()=>{
  wing(253.6,-136.05,30.8,36.9,20,5);
  wing(278.1,-138.6,18.2,42,20,5)
 },[[238.2,-154.5],[269,-154.5],[269,-159.6],[287.2,-159.6],[287.2,-117.6],[238.2,-117.6]]);
 ctx.unit('a210110',()=>skywalk(276,-168.25,8,17.3,7.5,15.5));
 yield;

 // Bocai. Keep the lift at the north quarter, off the cross-campus walk.
 function studio(x,z,side){
  // A cinema canopy with ribbed soffit, lit poster cases and pairs of
  // timber acoustic fins on the short studio walls.
  const F=ctx.frame(x,z,side>0?0:PI);
  bar(F,0,1.18,13.6,3.7,3.78,4.06,K.rail);
  bar(F,0,3.04,13.64,.18,3.75,4.14,K.gold);
  for(const s of sides){
   wall(F,s*5.45,1.29,1.87,.35,0,3.78,K.carbon,3);
   bar(F,s*5.45,1.48,1.61,.06,.62,3.31,K.ivory);
   bar(F,s*5.45,1.53,1.48,.06,.71,3.19,s<0?K.terracotta:blue);
   fine(()=>{
    for(let j=0;j<4;j++){
     const y=1.04+j*.53;
     bar(F,s*5.45,1.58,1.24-j*.21,.06,y,y+.17,0xe2bf7d)
    }
    bar(F,s*3.65,1.1,.16,2.91,3.68,3.78,K.warmLight,251)
   });
   for(let i=0;i<6;i++){
    const u=s*(10.1+i*1.28);
    bar(F,u,.68,.2,.56,5.1,18.84,i%2?K.woodDark:K.wood,234,s*.35)
   }
  }
 }
 ctx.unit('a210111',()=>{
  wing(324.9,-195.3,39,17,20,5);
  studio(324.9,-186.8,1);
  nameplate('博才楼',314.7,-187,20)
 });
 ctx.unit('a210112',()=>{
  wing(323.9,-125.9,37,20,20,5);
  studio(323.9,-135.9,-1)
 });
 ctx.unit('a210113',()=>{
  skywalk(324.5,-161.35,7.2,50.9,4.8,17.2);
  const F=ctx.frame(331,-176);
  wall(F,0,0,5.8,6.4,0,20.7,K.glassDark,2);
  for(const s of sides){
   bar(F,s*2.65,0,.54,6.83,0,21,brick,237);
   for(let j=0;j<5;j++){
    const y=.3+j*4;
    bar(F,s*.82,3.24,1.59,.12,y,y+2.84,silver);
    bar(F,0,s*3.24,5.4,.38,y+3.42,y+3.66,stone,7)
   }
  }
  bar(F,0,0,6.64,7.15,20.7,21.15,stone,7);
  for(const z of [-182,-144])for(const s of sides)
   wall(F,-6.5+s*3,z+176,.65,1.1,0,4.8,stone)
 });
 yield;

 // Boshi. The eastern spine and two transverse galleries join six
 // separate lots. The south arcade clears the 4.2 m link at v=-60.
 ctx.unit('a210114',()=>{
  wing(373.9,-73.5,117,18,24,6,false,370,true);
  nameplate('博识楼',370,-82.35,24,PI)
 });
 ctx.unit('a210115',()=>wing(403.9,-103.1,16,16,24,6));
 ctx.unit('a210116',()=>wing(371.5,-114.4,31,16,24,6));
 yield;
 ctx.unit('a210117',()=>wing(413.7,-161.3,22,18,24,6));
 ctx.unit('a210118',()=>wing(374,-169.1,24,13,24,6));
 ctx.unit('a210119',()=>wing(386.8,-206.2,59,17,24,6,false,373,true));
 ctx.unit('a210120',()=>{
  for(const [a,b] of [[-197.7,-170.3],[-152.3,-111.1],[-95.1,-82.5]])
   skywalk(407.4,(a+b)/2,6.2,b-a,5.1,20);
  skywalk(394.35,-166.3,16.7,6.5,5.1,16.8);
  skywalk(391.45,-108.8,8.9,4.6,5.1,16.8)
 });
 yield;

 // Electronics labs. A silver service spine links the three combs.
 ctx.unit('a210121',()=>{
  wing(390.9,-322.1,54,40,35,8,true);
  const F=ctx.frame(390.9,-322.1);
  bar(F,0,20.74,25,4.6,4.38,4.76,blue,2);
  // Two-storey aluminium surround above the main lobby. The horizontal
  // baffles cast a deeper reveal here than on the laboratory wings.
  for(const s of sides){
   bar(F,s*10.82,20.68,.84,1.86,4.76,33.98,silver);
   bar(F,s*10.82,21.64,.18,.08,5.18,33.62,blue,2);
   for(let j=0;j<6;j++){
    const u=s*(2.4+j*1.42);
    bar(F,u,20.78,.13,1.34,5.27,13.17,silver)
   }
   fine(()=>{
    for(let i=0;i<5;i++)bar(F,s*8.6,20+i*.6,6.4,.18,4.26,4.38,K.warmLight,251)
   })
   for(const v of [-11,-5,6,12])swunK_readingTable(F,s*6.2,v,.12,true)
  }
  for(const y of [13.17,33.69])bar(F,0,20.81,22.58,1.69,y,y+.36,silver);
  for(const v of [-14.5,14.5])bar(F,0,v,21,.24,.124,.138,K.rail);
  for(const s of sides){
   wall(F,s*11.63,21.75,.59,.59,0,4.38,silver,3);
   for(let i=0;i<4;i++){
    const x=s*(5+4.6*i);
    bar(F,x,1,3.9,14,34.31,34.65,blue,2);
    fine(()=>{for(let j=-3;j<=3;j++)bar(F,x,1+j*2,3.91,.095,34.65,34.71,K.steel)})
   }
  }
  nameplate('电子信息学院',390.9,-302.35,35)
 });
 yield;
 ctx.unit('a210122',()=>wing(384.3,-278.5,36,20,35,8,true));
 ctx.unit('a210123',()=>wing(413.3,-284.3,22,11,35,8,true));
 ctx.unit('a210124',()=>wing(415.4,-261.4,24,12,35,8,true));
 ctx.unit('a210125',()=>wing(403.6,-251.4,14,8,35,8,true));
 ctx.unit('a210126',()=>{
  skywalk(412,-295.95,8,12.3,5.1,30.4,true);
  skywalk(412,-273.1,8,11.4,5.1,30.4,true)
 });
 yield;

 // Staff housing. Recess the paired household decks between projecting
 // party walls. A continuous rear spine carries the stair windows.
 function staff(x,z,w,d,levels){
  const F=ctx.frame(x,z),S=ctx.frame(x,z,PI),warm=0xd7cbb8,trim=0xafa18e;
  const top=39.1,h=(top-3.4)/levels,count=Math.round(w/12),bay=w/count;
  wall(F,0,-1.14,w,d-2.28,0,top,warm,7);
  swunK_roofCap(F,0,0,w,d,40,trim,0xb7b7b1,false);
  for(let i=0;i<count;i++){
   const u=(i+.5-count/2)*bay;
   swunK_balconyWall(S,u,-d/2+1.88,bay-.32,levels,h,3.4,warm,'staff');
   bar(S,u,-d/2+.19,.26,.54,3.4,top,stone,7);
   for(let j=0;j<levels;j++){
    const y=3.4+j*h;
    bar(S,u,-d/2+1.12,bay-.22,2.29,y-.12,y+.08,stone,7);
    for(const s of sides)bar(S,u+s*bay*.235,-d/2+1.48,bay*.34,.13,y+.17,y+h-.25,K.glassDark,2);
    bar(F,u,-d/2,bay*.68,.15,y+.69,y+h-.42,K.glass,2)
   }
   bar(F,u,-d/2-.14,.78,.38,3.4,top,stone,7);
   if(i%2===0){
    bar(F,u,d/2-2.25,3.6,.2,.1,3.05,K.glassDark,2);
    bar(F,u,d/2-1.24,5.5,3.18,2.9,3.24,stone,7);
    wall(F,u,0,4.8,5,39.2,40.85,trim)
   }
  }
  for(let i=0;i<=count;i++)wall(F,(i-count/2)*bay,d/2-1.13,.31,2.26,0,top,trim);
  for(const s of sides){
   bar(F,s*w/2,0,.3,3.5,2,top,trim,7);
   for(let j=0;j<levels;j++)bar(F,s*(w/2+.16),0,.12,2.2,4+j*h,3.02+(j+1)*h,K.glass,2)
  }
  // Spandrels close the gaps between balcony floors and the warm core.
  for(let j=0;j<levels;j++){
   const y=3.4+j*h;
   bar(F,0,d/2-1.52,w-.28,.1,y+h-.16,y+h,warm,7)
  }
 }
 ctx.unit('a210127',()=>staff(191.7,-259.7,60,23,12),rectangle(191.7,-259.7,60,23));
 yield;
 ctx.unit('a210128',()=>staff(276,-265.6,84,18,13),rectangle(276,-265.6,84,18));
 yield;

 // Northeast gatehouse on the west verge, beyond the turning radius.
 ctx.unit('a210129',()=>{
  const F=ctx.frame(341.4,-52.6);
  wall(F,0,0,4.8,5.8,0,.92,brick,237);
  wall(F,0,0,4.62,5.62,.92,3.16,blue,2);
  for(const s of sides)for(const t of sides)bar(F,s*2.33,t*2.83,.25,.25,.92,3.26,silver);
  wall(F,0,0,6.6,7.4,3.16,3.54,stone);
  bar(F,0,0,6.2,7.1,3.54,3.71,K.rail);
  for(const s of sides){
   bar(F,s*2.34,0,.15,.14,.9,3.27,silver);
   bar(F,s*2.41,0,.32,5.8,.91,1.06,stone);
   bar(F,s*3.18,0,.23,6.5,3.06,3.16,K.warmLight,251)
  }
 });
 ctx.walk(226,-226,350,-226,4.6);
 ctx.walk(350,-226,350,-194,4.6);
 ctx.walk(350,-100,350,-84,4.6);
 ctx.walk(350,-226,350,-296,4.6);
 ctx.walk(350,-296,391,-296,4.6);
 ctx.walk(391,-296,391,-302,4.6);
 ctx.walk(191.7,-247,276,-247,2);
 ctx.row(184,-233,282,-233,11,9,1,.24);
 ctx.row(294,-222,294,-183,9,10,0,.3);
 ctx.row(295,-147,295,-83,9,9,2,.28);
 ctx.row(343,-278,343,-213,11,11,1,.32);
 ctx.row(358,-291,358,-246,10,10,0,.25);
 ctx.row(431,-197,431,-91,12,8,1,.22);
 ctx.row(360,-185,382,-185,10,7,2,.2);
 ctx.row(365,-138,382,-138,9,8,0,.24);
 for(const u of [198,213,256,268,280])ctx.plant(u,-108,8,u%2?1:0)
}
