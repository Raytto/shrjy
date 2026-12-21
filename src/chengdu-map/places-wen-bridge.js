 // Six surveyed stair toes lead to separate pedestrian components unless
 // the short, level stretches of pavement meet the surrounding street grid.
 // These polylines become walking edges only. Endpoints are road vertices.
 const stepsToStreet=[
   [[-17.9,12.1],[-17.89,14.51],[-13.16,16.49],[-5.3,12.6]], // 22680 to Wenweng
   [[-28.7,-32.99],[-30.73,-33.21],[-30.26,-36.89],[5.8,-38.5]], // 22679 to Shaanxi
   [[46.9,-30],[46.92,-32.14],[42.05,-32.63],[32.7,-17.4]], // 22684 to Jindun
   [[37.47,32.2],[39.92,34.27],[43.57,30.36],[34.2,18.5]], // 22685 to Jindun
   [[2.2,30.65],[.92,32.86],[-5.55,29.76],[-5.3,12.6]], // 22686 to Wenweng
   [[74.33,14.08],[76.74,16.19],[73.92,19.29],[62.4,14.7]] // 22687 to Jindun
 ];
 function walkLinks(){
   return stepsToStreet.map(row=>row.map(([u,v])=>[u-1420,v-12498,0]))
 }
 // Sea-green glass inserts on the existing surveyed skywalk, including
 // its six flights. The municipal walkDeck remains the floor and collision
 // authority. Coordinates are local X, Z, deck height, in metres.
 function skywalk(){
   for(const row of stepsToStreet)
     ribbonWalk(row.slice(0,-1),2.91,0xccc9bc,.049,0x999688,.11);
   const paths=[
     [[-18.2,-6.5,3.38],[-10.9,-6.6,4.62],[-8.3,-6.6,5.06],[-3.1,-3.4,6.1],[12.3,6.2,6.1],[15.1,7.9,5.83],[16.5,7.1,6.1],[21.5,4.5,6.1],[24.9,2.6,5.81],[26.4,1.8,6.1],[27.1,1.4,5.96],[30.9,-0.6,5.23],[34.65,-2.66,5.85],[36.18,-3.59,6.1],[41.93,-7.18,6.1],[46.38,-9.86,5.89],[47.29,-10.26,6.1],[47.87,-10.54,5.96]], // road 21034
     [[15.1,7.9,5.83],[11.4,14.8,4.49],[7.7,21.6,3.18]], // road 21039
     [[-10.9,-6.6,4.62],[-10.7,-17.9,1.7],[-12.9,-24.8,1.7],[-17.8,-30.3,1.7],[-21.1,-32,1.7],[-28.7,-32.99,0]], // road 22679
     [[-17.9,12.1,0],[-18.1,2.8,1.7],[-18.2,-6.5,3.38]], // road 22680
     [[46.9,-30,0],[46.7,-19.5,1.7],[47.87,-10.54,5.96]], // road 22684
     [[37.47,32.2,0],[32.66,27.82,1.7],[15.95,23.65,1.7],[7.7,21.6,3.18]], // road 22685
     [[7.7,21.6,3.18],[2.2,30.65,0]], // road 22686
     [[46.38,-9.86,5.89],[55,-5.44,1.7],[67.26,8.24,1.7],[74.33,14.08,0]], // road 22687
   ];
   for(const p of paths){
     for(let i=1;i<p.length;i++){
       const [x,z,h]=p[i-1],[X,Z,H]=p[i],d=hypot(X-x,Z-z),c=(X-x)/d,s=(Z-z)/d;
       const pt=(t,v,y)=>[x+c*t-s*v,h+(H-h)*t/d+y,z+s*t+c*v];
       if(d<2.19)continue;
       const l=.57,r=d-.57;
       for(const b of [-1,1]){
         const v=b*1.84;
         quad(pt(l,v,.11),pt(l,v,.97),pt(r,v,.97),pt(r,v,.11),0x88aba9,mirrorGlass);
         quad(pt(l,v*1.027,-.47),pt(l,v*1.027,.02),pt(r,v*1.027,.02),pt(r,v*1.027,-.47),0xe2dfd4);
         rod(pt(l,v,1.116),pt(r,v,1.116),.049,aluminium,bronze);
         fine(()=>{
           for(let j=l;j<=r;j+=1.41)rod(pt(j,v,.04),pt(j,v,1.114),.037,inkstone,bronze);
           for(let j=l+.52;j<r;j+=2.81)
             rod(pt(j-.31,v*1.036,-.31),pt(j+.31,v*1.036,-.31),.061,cream,whiteLight)
         })
       }
       if(h===0||H===0){
         const end=h===0?0:d,b=h===0?-1:1;
         for(let k=1;k<=3;k++){
           const t=end+k*b*.18;
           patch(x+c*t,z+s*t,.121,2.98,.074,0xeac164,0,atan2(s,c))
         }
       }
     }
   }
 }
 // Nanhe Bridge, locally known as Caihong Bridge. Three fifty-metre ribs
 // straddle two surveyed carriageways. Do not re-grade roads 16968 / 16971.
 function* rainbowBridge(){
   place(73,'南河桥（彩虹桥）',-1781,-11880,34.22,77,.632,14.5,325,1860);
   const bright=0xe64331,deep=0xb32e20,edge=0xf75b44;
   const level=v=>{
     const q=abs(v);
     return q<=32.5?2.604-.00104*q*q:1.5055*(38.5-q)/6
   };
   const soffit=v=>{
     const t=abs(v/25);
     return 2.06+8.36*(1-.81*t*t-.19*t*t*t)
   };
   mark(68,model.name,'南河桥 · 彩虹桥','文翁路南端过南河 · 三拱红桥，两侧都可步行',
     4.44,14.94,21.63,[45,46,15,0,5.8,0,53],.08,level(21.63),14.94,0);
   // Sidewalks are separate from the vehicular deck. Smooth the approach
   // at each bank so that walkers can cross in either direction.
   for(const b of [-1,1]){
     const x=14.43*b,f=16.74*b;
     // The south-west bank meets Nanpu Middle Road, 0.66 m above datum.
     // End at its edge instead of extending an artificial ramp into traffic.
     const grade=v=>b<0&&v>23.1?max(.66,level(23.1)-.1302*(v-23.1)):level(v);
     for(let i=-35;i<(b<0?31:35);i++){
       const z=i*1.1,Z=z+1.1,y=grade(z),Y=grade(Z),h=(y+Y)/2;
       const strip=(u,U,v,V,color,m=0)=>quad([u,y+v,z],[u,Y+v,Z],[U,Y+V,Z],[U,y+V,z],color,m);
       strip(b*11.9,b*16.96,0,0,0xcfcdc1,paver);
       strip(b*16.96,b*16.96,-.66,0,0xbdb8aa);
       strip(b*11.9,b*11.9,-.66,0,slab);
       strip(b*11.9,b*16.96,-.66,-.66,0x999687);
       hit(x,(z+Z)/2,5.06,1.103,h-.65,h);
       if(abs(z+.55)>32.5)continue;
       strip(b*16.96,b*16.96,-.15,-.062,cream,whiteLight);
       strip(b*14.68,b*14.99,.024,.024,0xdbc289);
       rod([f,y+1.12,z],[f,Y+1.12,Z],.072,0xa59c7d,bronze);
       box(f,z,.105,.113,y,y+1.14,0x958c76);
       fine(()=>{
         rod([f,y+.34,z],[f,Y+.34,Z],.044,0x918878,bronze);
         rod([f,y+.94,z],[f,Y+.94,Z],.034,0x918878,bronze);
         rod([f,y+.34,z],[f,h+.94,z+.55],.032,0xa58e61,bronze);
         rod([f,h+.94,z+.55],[f,Y+.34,Z],.032,0xa58e61,bronze)
       })
     }
     for(let i=-7;i<7;i+=2){
       const z=i*4.62,Z=z+9.24;
       hit(f,(z+Z)/2,.17,9.24,min(grade(z),grade(Z))-.04,max(grade(z),grade(Z))+1.18)
     }
     for(const v of [-31.88,31.88]){
       const y=grade(v);
       block(f,v,.77,1.38,y-.21,y+1.26,sand);
       box(f,v,.86,1.51,y+1.19,y+1.36,stucco);
       sign('南河桥',f-b*.4,y+.78,v,1.12,.44,0x8e2d21,half*b)
     }
   }
   yield;
   for(const x of [-12.46,0,12.46]){
     // Ribs and their own anchors clear separately. Keep road and pedestrian decks intact.
     segment(x<0?'a14801':x>0?'a14803':'a14802',()=>{
       const radius=.618;
       for(let i=-24;i<24;i++){
         const v=i*25/24,V=(i+1)*25/24,y=soffit(v),Y=soffit(V);
         const strip=(u,U,h,H,color,m=0)=>quad([x+u,y+h,v],[x+u,Y+h,V],[x+U,Y+H,V],[x+U,y+H,v],color,m);
         strip(-radius,radius,0,0,0xe9d6b4);
         strip(-radius,radius,1.29,1.29,stucco);
         for(const b of [-1,1]){
           const side=b*radius;
           // These thin red webs are the primary ribs, below the normal
           // storey-height wall filter. Reuse each existing span once.
           const X=x+side,offset=model.base.v.length;
           quad([X,Y,V],[X,Y+1.29,V],[X,y+1.29,v],[X,y,v],bright);
           if(model.capture.at(-1)?.offset!==offset)
             model.capture.push({offset,w:V-v,h0:1.29,h1:1.29,tint:bright,m:0});
           strip(side*1.079,side*1.079,.016,.129,deep);
           strip(side*1.071,side*1.071,1.19,1.368,edge);
           fine(()=>{
             strip(side*1.08,side*1.08,.137,.18,0xfdaa89,whiteLight);
             // Red lozenges inset on the cream soffit.
             const u=side*.63;
             rod([x,y-.035,v],[x+u,(y+Y)/2-.035,(v+V)/2],.042,deep);
             rod([x+u,(y+Y)/2-.035,(v+V)/2],[x,Y-.035,V],.042,deep)
           })
         }
         if(i%4===0)box(x,v,1.06,.22,y+1.25,y+1.54,0xffebba,light);
         hit(x,(v+V)/2,radius*2,V-v,min(y,Y),max(y,Y)+1.37)
       }
       for(const z of [-18.3,-12.2,-6.1,0,6.1,12.2,18.3]){
         for(const dv of [-.52,0,.52]){
           const v=z+dv,y=level(v),H=soffit(v);
           drum(x,v,y-.31,H+.06,.111,.099,deep,0,6);
           drum(x,v,y-.18,y+.27,.184,.149,bright,0,6);
           drum(x,v,H-.23,H+.03,.168,.214,bronzeRed,0,6)
         }
         hit(x,z,.372,1.38,level(z)-.17,soffit(z))
       }
       for(const b of [-1,1]){
         const z=b*24.88;
         block(x,z,1.42,3.71,.94,3.65,0xc7bca6);
         for(let k=0;k<3;k++)box(x,z-b*(k-.4)*.68,1.37,.73,3.63,3.94+k*.43,stucco)
       }
     });
     yield
   }
 }
