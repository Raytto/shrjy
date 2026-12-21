 // Both campuses use pale masonry but different proportions. The domed
 // windows, railings and reveals below are original geometry, not photos.
 const {patch,trim}=schools;
 const chalk=0xf1ecdd,granite=0xab9f90,ivory=0xe7dfce,shade=0xb7af9d,
       ledge=0xf5efdc,lintel=0xd6cdb9,ink=0x35424a,sash=0x625e5a;
 function parcel(id,fn){section(fn,'a'+(model.avenue*100+id))}
 function reveal(x,z,y,w,h,side,arch=false,bars=1,bay=0x445864){
   const r=arch?w/2:0,b=y+h-r;
   trim(x,z,w,y,b-y,bay,pane);
   if(arch){
     for(let i=0;i<8;i++){
       const a=PI*i/8,e=a+PI/8;
       const p=(t,d,k)=>[x+d*cos(t),b+d*sin(t),z+k*side];
       quad(p(a,r,0),p(e,r,0),[x,b,z],null,bay,pane);
       quad(p(a,r,.035),p(e,r,.035),p(e,r+.165,.035),p(a,r+.165,.035),shade);
       if(i%2)rod([x,b,z+.068*side],p(e,r,.068),.039,sash)
     }
   }
   if(!bars)return;
   const v=z+.057*side;
   for(let j=1;j<=bars;j++)trim(x+w*(j/(bars+1)-.5),v,.082,y,b-y,lintel);
   trim(x,v,w,b-(arch?.045:h*.23),.093,lintel);
   trim(x,v,w+.24,y-.155,.157,shade)
 }
 function fluted(x,z,y,h,side,w=1.35){
   const v=z+side*.25;
   box(x,v,w,.65,y,y+h,ivory);
   box(x,v,w+.35,.93,y,y+.33,ledge);
   box(x,v,w+.29,1,y+h-.53,y+h-.29,shade);
   box(x,v,w+.62,1.13,y+h-.29,y+h,ledge);
   for(const s of [-1,1])trim(x+w*.27*s,v+.34*side,.082,y+.43,h-.98,0xc9bfae)
 }
 function colonnade(x,z,y,h,r){
   drum(x,z,y,y+h,r,r*.87,ivory,0,9,1,false);
   diskHit(x,z,r,y,y+h);
   fine(()=>{
     box(x,z,r*2.57,r*2.57,y,y+.33,shade);
     drum(x,z,y+.33,y+.54,r*1.23,r,ledge,0,9);
     drum(x,z,y+h-.69,y+h-.32,r*.92,r*1.33,ledge,0,9);
     box(x,z,r*2.72,r*2.72,y+h-.33,y+h,lintel)
   })
 }
 function balusters(x,z,w,y,h=.85){
   box(x,z,w,.37,y+h-.14,y+h,ledge);
   const n=round(w/.78);
   for(let j=0;j<=n;j++)trim(x+w*(j/n-.5),z,.21,y,h-.08,ivory)
 }
 // Keep the top landing and every tread solid. Pedestrian step-up has
 // a strict upper limit and checks the next tread at body radius.
 function steps(x,z,w,d,y,side=1,alongX=false){
   const n=ceil(y/.214),depth=d/n;
   for(let j=0;j<n;j++){
     const u=side*(j+.5)*depth,h=y*(1-j/n);
     const X=x+(alongX?u:0),Z=z+(alongX?0:u);
     block(X,Z,alongX?depth:w,alongX?w:depth,0,h,j%2?granite:0xbcb0a1);
     fine(()=>patch(X,Z,alongX?.087:w,alongX?w:.087,h+.007,0xd8d0c0))
   }
 }
 function cornice(x,z,w,d,h,tone=ledge){
   box(x,z,w+.71,d+.71,h-.9,h-.62,shade);
   block(x,z,w+1.15,d+1.15,h-.62,h,tone);
   patch(x,z,w-.92,d-.92,h+.027,0x96938c)
 }
 function mast(x,z,h){
   const first=target.i.length;
   drum(x,z,0,h,.17,.077,0xaebcc0,bronze,7);
   const p=(u,v,k=0)=>[x+u*.15,h-.45-v*.15,z+(u>14?.2*sin((u-14)*.3):0)+k];
   for(const [a,b] of [[0,14],[14,22],[22,30]])quad(p(a,0),p(b,0),p(b,20),p(a,20),0xd92721);
   for(const [u,v,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
     const a=r>1?-half:atan2(5-v,5-u);
     const point=i=>p(u+r*(i%2?.382:1)*cos(a+PI*i/5),v+r*(i%2?.382:1)*sin(a+PI*i/5),.021);
     for(let i=0;i<10;i++)quad(point(i),point(i+1),p(u,v,.021),null,0xffd552)
   }
   if(typeof CityProps==='undefined')return diskHit(x,z,.17,0,h);
   const [X,Z]=world(x,z);
   CityProps.tag(target,first,'sign',X,0,Z,.29,h,0xaebcc0,CityProps.body(X,h,Z,.3,.25,.3,0xffd552))
 }
 // Qingshuihe B2 rises to an open gallery. Five doors on the upper
 // south landing and the pool-side ground floor stand on different datums.
 function qFront(face){
   const x=-1.5,z=36.5+20*face,base=face>0?4.12:.19,v=z+face*.075;
   const cap=base+8.46,frontEdge=z+5.86*face;
   for(let i=-2;i<=2;i++){
     const u=x+8.22*i;
     reveal(u,v,base+.06,5.78,7.57,face,true,3);
     if(i===0){
       trim(u,v+face*.088,5.83,base,4.65,0x682d21);
       for(let j=-1.5;j<=1.5;j++)trim(u+1.36*j,v+face*.11,1.16,base+.48,3.69,ink,pane)
     }else{
       trim(u,v+face*.13,6,base+3.21,1.42,ivory);
       trim(u,v+face*.14,.59,base,3.36,ivory)
     }
   }
   for(let i=-2.5;i<=2.5;i++){
     const u=x+i*8.22;
     colonnade(u,frontEdge,base,8.46,.55);
     if(abs(i)>2)colonnade(u+1.65*Math.sign(i),frontEdge,base,8.46,.55)
   }
   block(x,z+face*3.44,46.69,7.43,cap,cap+1.18,ivory);
   box(x,z+face*3.51,47.24,7.78,cap+.19,cap+.38,shade);
   box(x,z+face*3.51,47.37,7.87,cap+.94,cap+1.19,ledge);
   block(x,z+3.4*face,46.1,6.83,0,base,granite);
   if(face>0){
     steps(x,z+6.81,44.3,10.29,base);
     for(const s of [-1,1]){
       const u=x+s*22.5;
       block(u,z+3.4,1.12,7.31,base,base+.75,lintel);
       rod([u,base+.68,z+6.81],[u,.68,z+17.1],.71,ledge);
       for(let i=0;i<7;i++)block(u,z+6.81+1.47*(i+.5),.98,1.47,0,(6.5-i)*base/7+.6,lintel)
     }
   }
   for(const k of [4.16,8.21,36.57]){
     const length=k<9?13.6:72.49;
     if(k<9)for(const s of [-1,1])box(x+29.38*s,z+.07*face,length,.63,k,k+.34,lintel);
     else box(x,z+.19*face,length,1,k,k+.44,ledge)
   }
   for(const s of [-1,1]){
     for(let i=1;i<=4;i++){
       const u=x+s*(1.97+i*3.86);
       for(let j=0;j<5;j++)reveal(u,v,14.02+j*4.31,1.93,2.87,face,j===3,1);
       for(const y of [10.06,32.25])if(y===10.06&&face<0)reveal(u,v,y,1.93,2.61,face,false,1)
     }
     for(let i=0;i<=4;i++)fluted(x+s*(3.89+i*3.86),z,13.74,21.94,face,1.39);
     for(let i=0;i<4;i++){
       const u=x+s*(22.45+i*3.67);
       for(let j=0;j<8;j++){
         if(!i&&j<3)continue;
         reveal(u,v,j<3?.96+j*4.28:14.02+(j-3)*4.31,1.72,j?2.49:2.78,face,false,1)
       }
     }
     for(const k of [12.76,30.12]){
       const u=x+s*27.95;
       box(u,z+face*.61,8.21,1.68,k,k+.5,ledge);
       balusters(u,z+face*1.36,8.12,k+.47)
     }
     for(const k of [24,31.9])fluted(x+s*k,z,13.76,16.34,face,.77)
   }
   for(let j=0;j<4;j++)reveal(x,v,14.12+j*4.35,4.39,3.6,face,false,3);
   reveal(x,v,31.45,4.43,4.22,face,true,3);
   box(x,z+face*.52,38.61,1.17,30.5,30.91,lintel);
   // From the entrance the centre is solid, flanked by six open bays
   // on either side. The two light wells are also open from above.
   for(const side of [-1,1])for(let j=0;j<=6;j++){
     const u=x+side*(11.86+3.91*j),v=z-.69*face;
     block(u,v,.93,1.41,37.72,41.01,ivory);
     fine(()=>{
       box(u,v,1.21,1.77,37.73,37.98,shade);
       box(u,v,1.28,1.81,40.69,41.01,ledge)
     })
   }
   for(let j=-1.5;j<=1.5;j++)trim(x+j*1.35,z-.27*face,1.08,38.45,1.73,ink,pane);
   box(x,z+face*.23,73.29,1.17,40.77,41.08,shade);
   box(x,z+face*.31,73.85,1.39,41.38,41.68,ledge);
   fine(()=>{
     // Horizontal shadow reveals along the floor slabs. Glazing stays
     // inset behind the uninterrupted fluted piers and pale door portico.
     for(const y of [3.89,8.02,12.41,29.98,35.73])for(const s of [-1,1])
       trim(x+s*29.76,v+face*.19,12.27,y,.13,0x9f9584);
     for(let i=-4;i<=4;i++)trim(x+3.86*i,v+.14*face,2.23,35.1,.24,lintel);
     for(const i of [-1.5,-.5,.5,1.5])for(let j=0;j<5;j++)
       trim(x+1.16*i,v+.18*face,.124,14.17+4.35*j,3.5,ivory)
   });
   balusters(x,z,71,41.65,.85)
 }
 function qCenter(){
   const x=-1.5,z=36.5;
   block(x,z,72,40,0,37.69,chalk);
   cornice(x,z,72,40,37.72);
   block(x,z,23.7,39.3,37.72,41.01,ivory);
   function roof(u,v,w,d){
     block(u,v,w,d,41.01,41.68,ledge);
     patch(u,v,w-.48,d-.48,41.705,0x959087)
   }
   roof(x,z,24.3,34.2);
   for(const s of [-1,1]){
     roof(x+s*34.56,z,2.88,34.2);
     roof(x,z+s*18.55,72,2.9)
   }
   for(const f of [-1,1])qFront(f);
   fine(()=>{
     for(const side of [-1,1])for(let i=0;i<8;i++)
       trim(x+36.05*side,z+4.5*(i-3.5),2.41,30.1,5.44,0x536575,pane,half)
   });
   // Preserve the roof parapet and west/east returns at all distances.
   for(const f of [-1,1]){
     hit(x,z+f*19.79,72,.35,41.68,42.5);
     block(x+f*35.79,z,.35,39.23,41.68,42.5,ivory)
   }
 }
 function qWing(side,outer){
   const z=36.03,d=26.58,w=outer?79.5:side>0?59.5:56.5;
   const x=side*(outer?144:94-w/2),h=outer?23.16:31.55,k=outer?5:7;
   block(x,z,w,d,0,h,ivory);
   cornice(x,z,w,d,h);
   for(const y of [4.16,8.24,h-1.45])box(x,z,w+.39,d+.74,y,y+.33,ledge);
   if(outer){
     block(side*175.44,-3.68,16.61,53,0,h,ivory,lattice);
     block(side*152.32,-43.38,62.86,26.96,0,h,ivory,lattice);
     cornice(side*175.44,-3.68,16.61,53,h);
     cornice(side*152.32,-43.38,62.86,26.96,h)
   }else{
     // Real pedestrian portals through B1/A3 and B3/C1.
     block(side*99.14,z,10.38,22.2,6.34,23.36,0x576e80,office);
     box(side*99.14,z,10.38,22.69,6.34,6.78,ivory);
     box(side*99.14,z,10.38,22.69,22.98,23.44,ivory)
   }
   for(const f of [-1,1]){
     const v=z+f*(d/2+.082),n=outer?18:14,dx=(w-1.7)/n;
     for(let j=0;j<k;j++)for(let i=0;i<n;i++){
       const u=x+dx*(i-(n-1)/2);
       const y=1.14+4.23*j;
       trim(u,v,2.14,y,2.63,0x415667,pane);
       fine(()=>{
         trim(u,v+.056*f,.092,y,2.63,lintel);
         trim(u,v+.059*f,2.16,y+1.93,.103,lintel);
         trim(u,v+.07*f,2.44,y-.19,.19,shade)
       });
       if(f===1&&j===k-2&&i%6>1&&i%6<5)fine(()=>reveal(u,v+f*.036,1.14+4.23*j,2.23,2.92,f,true,1))
     }
     fine(()=>{
       for(let i=1;i<n;i++){
         if(i%6===1||i%6===5)continue;
         fluted(x+dx*(i-n/2),v,8.64,h-10.18,f,.91)
       }
       for(let i=0;i<n-1;i+=6)for(const y of [8.26,h-5.7]){
         const u=x+dx*(i+1-n/2);
         box(u,v+.5*f,dx*2.11,1.54,y,y+.47,ledge);
         balusters(u,v+1.17*f,dx*2,y+.47,.76)
       }
     })
   }
 }
 // Shahe: the present-day portal carries a shallow canopy, not the
 // eight archways visible in pre-2002 photos. The arches remain upstairs.
 function sCenter(){
   const x=.35,z=25.65,v=34.68,h=22.83;
   block(x,z,61.05,17.9,0,h,0xeeeae0);
   block(.8,9.13,21.53,15.3,0,19.5,ivory,lattice);
   cornice(x,z,61.05,17.9,h,0xd8d3c6);
   block(x,37.83,37.31,7.06,4.56,5.12,0x957758);
   // Leave the surveyed east-west service drive open below the canopy.
   patch(x,38.37,37.39,5.61,.102,0x91634d,paver);
   block(x,34.91,37.39,.82,0,.52,0x91634d);
   steps(x,35.31,37.38,1.13,.52);
   box(x,41.36,37.44,.28,4.63,5.1,0xb6a684);
   box(x,41.47,37.81,.34,4.49,4.65,0x695848);
   for(let i=-4;i<=4;i++){
     const u=x+i*4.39;
     fluted(u,v,5.1,16.83,1,.97);
     if(i!==0&&i%2===0)block(u,40.3,.71,.62,.082,4.57,ivory)
   }
   for(let i=0;i<8;i++){
     const u=x+(i-3.5)*4.39;
     trim(u,v,4.39,.52,4.09,0x5a332e);
     for(const k of [-1,1])reveal(u+k*.78,v+.074,.59,1.45,3.63,1,false,0,0x592d26);
     trim(u,v+.074,4.12,5.22,16.43,0xd0caba);
     for(let j=0;j<4;j++)reveal(u,v+.13,6.36+4.04*j,1.67,2.64,1,j===3,1);
     fine(()=>{
       for(let j=0;j<3;j++){
         const y=9.14+4.04*j;
         for(let k=-2;k<=2;k++)trim(u+.32*k,v+.18,.14,y,.52,0xb8b09f)
       }
     })
   }
   for(const s of [-1,1]){
     const u=x+s*24.21;
     for(let i=-1;i<=1;i++)for(let j=0;j<5;j++){
       const X=u+i*3.57,y=1.24+4.27*j;
       reveal(X,v,y,2.12,2.64,1,false,2);
       trim(X,v+.22,2.6,y+2.64,.15,shade)
     }
     box(u,v,12.87,.71,4.47,4.91,ledge)
   }
   for(let i=-7;i<=7;i++)trim(4*i,16.64,2.27,.98,19.6,0x698493,lattice)
 }
 function dish(x,z,y,s){
   const p=[x,y+1.52,z];
   for(let j=0;j<3;j++){
     const a=j*twice/3;
     rod([x+1.06*cos(a),y,z+1.06*sin(a)],p,.077,sash)
   }
   const edge=a=>[x+cos(a)*1.58,y+2.16+.96*sin(a),z+sin(a)*1.24*s];
   const tip=[x,y+3.48,z-1.52*s];
   for(let i=0;i<12;i++){
     const u=edge(twice*i/12),v=edge(twice*(i+1)/12);
     quad(u,v,p,null,i%2?0x9eaaaa:0xc9c9c8,bronze);
     rod(u,v,.037,sash);
     if(i%4===0)rod(u,tip,.05,sash)
   }
 }
 function sWing(s){
   const x=s>0?58.59:-57.92,w=55.37,h=18.23;
   block(x,27.02,w,14.4,0,h,ivory);
   cornice(x,27.02,w,14.4,h);
   for(const y of [3.65,4.63,16.63])box(x,27.02,w+.53,15.01,y,y+.21,ledge);
   for(const f of [-1,1]){
     const z=27.02+f*7.28;
     for(let i=0;i<14;i++)for(let j=0;j<4;j++){
       const u=x+(i-6.5)*3.83;
       if(f===1)reveal(u,z,.98+4.05*j,2.35,2.7,f,false,2);
       else trim(u,z,2.35,.98+4.05*j,2.7,glass,pane)
     }
     for(let j=0;j<4;j++)box(x,z+f*.14,w,.4,.74+j*4.05,.89+j*4.05,lintel)
   }
   // The cadastral end bays extend beyond the 223 m academic core.
   block(88*s,26.21,5.89,4.28,0,h-1.26,ivory,marble);
   block(99.36*s,.42,18.21,62.35,0,h,ivory,lattice);
   cornice(99.36*s,.42,18.21,62.35,h);
   for(const z of [-37.5,37.84]){
     block(103.8*s,z,27.71,13.27,0,19.41,ivory);
     cornice(103.8*s,z,27.71,13.27,19.41);
     for(let j=0;j<4;j++)for(let i=-3;i<=3;i++){
       const u=103.8*s+3.72*i;
       reveal(u,z+6.7,1.37+4.24*j,2.23,2.74,1,j===3,2);
       trim(u,z-6.7,2.23,1.37+4.24*j,2.74,glass,pane)
     }
     for(const f of [-1,1])for(let j=-1;j<=1;j++)
       trim(103.8*s+13.91*f,z+3.9*j,2.87,1.38,15.66,ivory,marble,half)
   }
   fine(()=>{for(let j=0;j<4;j++)dish(x+(j-1.5)*5.23,30.23,h,s)})
 }
