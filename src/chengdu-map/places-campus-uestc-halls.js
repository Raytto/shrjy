 // Both campuses use pale masonry but different proportions. The domed
 // windows, railings and reveals below are original geometry, not photos.
 const {patch,trim}=schools;
 const chalk=0xf1ecdd,granite=0xab9f90,ivory=0xe7dfce,shade=0xb7af9d,
       ledge=0xf5efdc,lintel=0xd6cdb9,ink=0x35424a,sash=0x625e5a;
 function parcel(id,fn){
   const key='a'+(model.avenue*100+id);
   section(fn,key);
   const b=plots.get(key)?.lots[0];
   if(model.avenue===83&&b)b.limit=min(26,12+round(b.area/1730))
 }
 // Individually repairable low structures use a separate address range.
 // Keep their decks, rails and collision bodies in the same cut span.
 function campusPart(id,limit,build){
   const key='a'+(15500+id);
   model.shortPanels=true;
   try{section(build,key)}finally{model.shortPanels=false}
   const b=plots.get(key)?.lots[0];
   if(!b)throw Error('Missing campus structure '+key);
   b.limit=limit;
   return b
 }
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
   block(x,z,w-.92,d-.92,h-.05,h+.119,0x96938c)
 }
 function mast(x,z,h){
   const first=target.i.length;
   drum(x,z,0,h,.17,.077,0xaebcc0,bronze,7);
   const p=(u,v)=>[x+u*.15,h-.45-v*.15,z+(u>14?.2*sin((u-14)*.3):0)];
   for(const [a,b] of [[0,14],[14,22],[22,30]])quad(p(a,0),p(b,0),p(b,20),p(a,20),0xd92721);
   if(typeof CityProps==='undefined')return diskHit(x,z,.17,0,h);
   const [X,Z]=world(x,z);
   CityProps.tag(target,first,'sign',X,0,Z,.29,h,0xaebcc0,CityProps.body(X,h,Z,.3,.25,.3,0xffd552))
 }
 // Qingshuihe B2 rises to an open gallery. Five doors on the upper
 // south landing and the pool-side ground floor stand on different datums.
 // The main internal stair shares the outside landing datum. Reserve
 // the same well through all nine flights, the cornice and the roof.
 function qMainStair(x){
   const low=4.12,top=41.68,rise=(top-low)/9;
   block(x,36.5,7.24,40,0,low,0xc7baa5,paver);
   block(x,26.67,7.24,20.34,low,37.77,chalk);
   for(const f of [-1,1]){
     block(x+f*2.636,56.174,1.968,.652,low,8.3,ivory);
     block(x+f*2.43,52.92,1.29,.64,low,5.1,0x7e5b45);
     box(x+f*2.43,52.92,1.41,.714,5.04,5.19,0xbb8d61);
     box(x+f*2.49,52.57,2.17,.13,4.16,7.25,0x93765a);
     box(x+f*2.49,52.66,2.02,.106,5.21,7.06,0xe3d8b9);
     for(let k=0;k<3;k++)trim(x+f*2.49,52.746,1.56,5.52+k*.193,.067,0x857658);
     sign(f<0?'楼层索引':'主楼服务台',x+f*2.49,6.44,52.754,1.63,.31,0x564732)
   }
   block(x,56.174,7.24,.652,8.3,37.75,chalk);
   block(x,26.82,7.24,20.91,37.72,41.01,ivory);
   block(x,52.28,7.24,7.91,37.72,41.01,ivory);
   for(let j=0;j<9;j++){
     const y=low+rise*j;
     if(j)block(x,50.522,7.24,10.686,y-.204,y,0xd6c5aa,paver);
     block(x,38.21,7.24,2.74,y+rise/2-.232,y+rise/2,0xcdbda4,paver);
     block(x,42.38,.156,5.58,y,y+rise-.05,0xcabda8);
     for(const f of [-1,1]){
       block(x+f*3.38,42.38,.48,5.6,y,y+rise,ivory);
       for(let i=0;i<12;i++){
         const h=y+rise*((f===1?12:0)+i+1)/24;
         const z=42.38+f*(i-5.5)*5.6/12;
         block(x+f*1.63,z,3.1,5.6/12,h-.226,h,i%2?0xbcafa1:0xcec3b0);
         fine(()=>patch(x+f*1.63,z-f*.192,3.05,.063,h+.009,0xf1e6c6))
       }
       const base=y+(f===1?rise*.5:0);
       rod([x+3.02*f,base+.911,42.38-2.8*f],
           [x+3.02*f,base+rise*.5+.911,42.38+2.8*f],.062,0x886141,0,6)
     }
     box(x,46.54,4.46,.324,y+rise-.335,y+rise-.22,0xfff5d5,251);
     box(x,36.906,3.13,.1,y+rise*.5+1.12,y+rise*.5+1.94,0x325854);
     sign('主楼　'+(j+1)+' → '+(j===8?'天台':(j+2)+'F'),x,y+rise*.5+1.52,36.997,2.56,.487,0xffebc3);
     if(j===0){
       box(x-1.53,45.33,2.12,.13,7.018,8.05,0x325854);
       sign('上楼 ↑',x-1.53,7.44,45.446,1.43,.436,0xffefd0)
     }
   }
   // Rooftop access hut. Exit the last return into daylight, not a cap.
   block(x,26.93,7.24,20.69,41.008,top,ledge);
   block(x,50.58,7.24,10.8,41.008,top,0x9d998e);
   for(const f of [-1,1]){
     block(x+f*3.79,42.96,.42,11.82,37.72,45.26,ivory);
     block(x+f*2.611,48.71,2.1,.383,41.68,45.26,ivory);
     for(let j=0;j<3;j++){
       const z=39.5+j*3.15;
       box(x+4.046*f,z,.132,1.947,42.48,44.73,0x405968,pane);
       box(x+4.159*f,z,.143,.116,42.46,44.74,ivory)
     }
   }
   block(x,37.08,7.61,.39,41.67,45.26,ivory);
   block(x,48.71,3.3,.381,44.5,45.26,ivory);
   block(x,42.96,8.9,12.64,45.24,45.69,ledge);
   box(x,42.96,8.48,12.35,45.68,45.79,0x9a998e);
   sign('天台',x,44.88,48.954,1.32,.477,0x345465)
 }
 function qFront(face){
   const x=-1.5,z=36.5+20*face,base=face>0?4.12:.19,v=z+face*.075;
   const cap=base+8.46,frontEdge=z+5.86*face;
   for(let i=-2;i<=2;i++){
     const u=x+8.22*i;
     const entry=!i&&face>0,h=entry?3.93:0;
     reveal(u,v,base+.06+h,5.78,7.57-h,face,true,3);
     if(i===0){
       trim(u,v+face*.088,5.83,base+3.97,.68,0x682d21);
       for(let j=-1.5;j<=1.5;j++){
         if(entry&&abs(j)<1)continue;
         trim(u+1.36*j,v+face*.114,1.16,base+.29,3.69,ink,pane)
       }
       if(entry){
         for(const k of [-1,1]){
           box(u+1.63*k,z+.19,.198,.53,base,base+4.27,0x6b4835);
           box(u+1.557*k,z-.835,.135,1.73,base+.02,base+3.78,0x613e2f);
           box(u+1.476*k,z-.835,.046,1.37,base+.38,base+3.71,0x446174,pane)
         }
         sign('主　楼',u,base+4.326,z+.263,2.31,.543,0xffdf95)
       }
       trim(u,v+face*.13,6,base+3.21,1.42,ivory);
       trim(u,v+face*.14,.59,base,3.36,ivory)
     }
   }
   for(let i=-2.5;i<=2.5;i++){
     const u=x+i*8.22;
     colonnade(u,frontEdge,base,8.46,.663);
     if(abs(i)>2)colonnade(u+1.65*Math.sign(i),frontEdge,base,8.46,.598)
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
   // Each face follows the corresponding end wall of the stairwell.
   const outside=face>0?56.235:16.365;
   for(let j=-1.5;j<=1.5;j++){
     trim(x+j*1.35,outside+.112*face,1.08,38.45,1.73,ink,pane);
     box(x+j*1.35,outside+.11*face,1.21,.28,38.33,38.45,ledge)
   }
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
   for(let i=-4;i<=4;i++){
     const X=x+i*8.03;
     box(X,z+face*.24,1.78,1.62,41.63,42.682,ivory);
     box(X,z+face*.24,1.89,1.75,42.637,42.799,ledge);
     if(i===4)continue;
     balusters(X+4.015,z+face*.24,6.43,41.686,.945)
   }
 }
 function qCenter(){
   const x=-1.5,z=36.5;
   qMainStair(x);
   for(const s of [-1,1]){
     const X=x+s*19.81;
     block(X,z,32.38,40,0,37.69,chalk);
     box(X,z,32.39,40.71,36.82,37.1,shade);
     block(X+s*.26,z,32.9,41.15,37.1,37.72,ledge);
     block(X,z,32.35,39.94,37.72,37.839,0x96938c);
     block(x+s*7.735,z,8.23,39.3,37.72,41.01,ivory);
     block(x+s*7.885,z,8.53,34.12,41.01,41.68,ledge);
     patch(x+7.85*s,z,8.01,33.76,41.729,0x959087);
     block(x+s*34.56,z,2.88,34.16,41.01,41.68,ledge);
     for(const f of [-1,1]){
       block(x+19.81*s,z+f*18.55,32.38,2.9,41.01,41.68,ledge);
       if(f===1)for(let i=0;i<7;i++){
         const z1=22.2+i*4.76;
         block(x+s*35.48,z1,1.04,.83,37.78,41.08,ivory);
         if(i<6)box(x+s*35.51,z1+2.39,1.21,4.92,40.87,41.14,ledge)
       }
     }
     for(const f of [-1,1]){
       const u=x+s*8.72,v=z+f*9.8;
       block(u,v,4.41,4.2,41.681,43.946,0xcfc8b5);
       box(u,v,4.72,4.64,43.902,44.158,ledge);
       for(let k=0;k<9;k++)trim(u,v+2.14,3.93,42.07+k*.17,.106,0x617078)
     }
     box(x+s*35.85,z,.566,39.95,42.44,42.63,ledge);
     for(let j=0;j<9;j++)box(x+s*35.85,18.1+j*4.57,.78,.74,41.62,42.76,ivory)
   }
   block(x,18,7.24,3,41.01,41.68,ledge);
   block(x,56.21,7.24,.58,41.01,41.68,ledge);
   for(const f of [-1,1]){
     box(x,z+f*20.17,72.97,.631,36.83,37.1,shade);
     box(x,z+f*20.19,72.93,.753,37.12,37.72,ledge)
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
   block(x,z,w,d,0,h-.44,ivory);
   cornice(x,z,w,d,h);
   for(const y of [4.16,8.24,h-1.45])box(x,z,w+.39,d+.74,y,y+.33,ledge);
   if(outer){
     block(side*175.44,-3.68,16.61,53,0,h-.44,ivory,lattice);
     block(side*152.32,-43.38,62.86,26.96,0,h-.44,ivory,lattice);
     cornice(side*175.44,-3.68,16.61,53,h);
     cornice(side*152.32,-43.38,62.86,26.96,h)
   }else{
     // Real pedestrian portals through B1/A3 and B3/C1.
     const u=side*99.14;
     block(u,z,10.38,22.69,6.34,6.78,ivory);
     block(u,z,10.38,22.2,6.78,22.98,0x576e80,office);
     block(u,z,10.38,22.69,22.98,23.44,ivory);
     for(const lane of [-1,1])for(let i=-1;i<=1;i++){
       box(u+lane*3.1,z+i*6.48,.48,3.03,6.237,6.34,0x505358);
       box(u+lane*3.1,z+i*6.48,.34,2.85,6.21,6.237,0xffecc9,251)
     }
   }
   for(const f of [-1,1]){
     const v=z+f*(d/2+.082),n=outer?18:14,dx=(w-1.7)/n;
     for(let j=0;j<k;j++)for(let i=0;i<n;i++){
       const u=x+dx*(i-(n-1)/2);
       const y=1.14+4.23*j;
       const arch=f===1&&j===k-2&&i%6>1&&i%6<5;
       if(arch)reveal(u,v,y,2.07,2.84,f,true,1);
       else trim(u,v,2.035,y,2.57,0x3a5261,pane);
       fine(()=>{
         if(!arch){
           trim(u,v+.067*f,.092,y,2.57,lintel);
           trim(u,v+.062*f,2.06,y+1.93,.093,lintel);
           box(u,v+.088*f,2.44,.42,y-.19,y,shade)
         }
         for(const side of [-1,1])box(u+side*1.126,v+.11*f,.176,.389,y-.059,y+2.62,0xd5cab5)
       });

     }
     for(let j=0;j<n;j+=3){
       const X=x+dx*(j+1.5-n/2);
       box(X,v-f*.24,1.02,.99,h-.143,h+.949,ivory);
       box(X,v-f*.24,1.18,1.21,h+.885,h+1.069,ledge)
     }
     balusters(x,v-f*.24,w,h+.114,.764);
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
