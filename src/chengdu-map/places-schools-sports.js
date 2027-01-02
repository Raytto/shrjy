 // The athletics surfaces have a real straight between two semicircles.
 // r is measured at the middle of the lanes; l is HALF the straight.
 function runway(){
   const [x,z,r,l,a,n,stride,tone]=model.school.track;
   const co=cos(a),si=sin(a),outer=r+n*stride/2,inner=outer-n*stride;
   const pt=(u,v)=>[x+u*co-v*si,z+u*si+v*co];
   function oval(y,lo,hi,col){
     for(const b of [-1,1]){
       patch(...pt(b*(lo+hi)/2,0),hi-lo,2*l,y,col,0,a);
       const start=b<0?a+PI:a;
       ring(...pt(0,l*b),y,lo,hi,col,0,24,1,start,start+PI)
     }
   }
   const ground=tone===0xa5453d?0x5ea993:0x599067;
   patch(...pt(0,0),2*inner,2*l,.114,ground,grass,a);
   for(const b of [-1,1]){
     const start=b<0?a+PI:a;
     ring(...pt(0,l*b),.114,0,inner,ground,0,24,1,start,start+PI)
   }
   oval(.12,inner,outer,tone);
   patch(...pt(-r,0),stride*n,2*(l+17),.126,tone,0,a);
   fine(()=>{
     for(let j=0;j<=n;j++){
       const d=inner+j*stride;
       oval(.152,d-.047,d+.047,ivory);
       patch(...pt(-d,0),.094,2*(l+17),.153,ivory,0,a);
       if(j===n)continue;
       for(const end of [-1,1])patch(...pt(-d-stride/2,end*(l+11)),stride,.13,.16,ivory,0,a);
       patch(...pt(d+stride*.5,l-2.4-j*3.5),stride,.097,.16,ivory,0,a)
     }
   })
 }
 function sportsCourt(x,z,w,d,ink,col,a=0){
   const c=cos(a),s=sin(a);
   patch(x,z,w,d,.151,col,0,a);
   for(const j of [-1,1]){
     patch(x+j*c*w/2,z+j*s*w/2,.085,d,.173,ink,0,a);
     patch(x-j*s*d/2,z+j*c*d/2,w,.085,.173,ink,0,a)
   }
   patch(x,z,w,.093,.174,ink,0,a)
 }
 // The same playing surface and prop footprint serve both the six blue
 // courts by the dining hall and the eight red courts inside the track.
 function fittedShuttle(x,z,a,col){
   const c=cos(a),s=sin(a);
   const pos=(u,v)=>[x+u*c-v*s,z+v*c+u*s];
   const panel=(u,v,w,d,tone=ivory,y=.191)=>patch(...pos(u,v),w,d,y,tone,0,a);
   panel(0,0,6.1,13.4,col,.151);
   for(const k of [-1,1]){
     for(const u of [2.59,3.05])panel(k*u,0,.075,13.44);
     for(const v of [1.98,5.94,6.7])panel(0,k*v,6.14,.073);
     panel(0,k*4.34,.071,4.73)
   }
   const done=fixture(0x254766),co=0x3a4c51;
   for(const k of [-1,1]){
     const p=pos(k*3.118,0);
     block(...p,.281,.368,.154,.369,0x2d5773,0,a);
     block(...p,.065,.065,.339,1.72,co,0,a)
   }
   hit(x,z,6.14,.046,.93,1.718,a);
   model.hit.at(-1).shuttle=true;
   box(x,z,6.17,.041,1.647,1.706,ivory,0,a);
   for(let k=-22;k<=22;k++)trim(...pos(k*.137,0),.015,.914,.755,co,0,a);
   for(let k=0;k<=6;k++)trim(x,z,6.14,.917+k*.122,.017,co,0,a);
   done()
 }
 function badminton(x,z,a=0,col=0xb55449){
   if(model.avenue===69||model.avenue===2100)return fittedShuttle(x,z,a,col);
   sportsCourt(x,z,5.63,12.36,ivory,col,a);
   fine(()=>{
     for(const b of [-1,1]){
       for(const v of [1.8,5.55])patch(x-b*v*sin(a),z+b*v*cos(a),5.62,.085,.171,ivory,0,a);
       patch(x-b*4*sin(a),z+b*4*cos(a),.086,4.3,.17,ivory,0,a)
     }
   })
 }
 // One prop address per fixture. Its post is in the city grid. Rotated
 // extras use the same contacts for rays, support and fracture geometry,
 // avoiding an invisible world-aligned box in front of a long net.
 function fixture(color,kind='sign'){
   const site=model,start=site.hit.length,first=target.i.length;
   return ()=>{
     if(typeof CityProps==='undefined')return;
     const parts=site.hit.slice(start),base=parts[0],[x,z]=world(base.x,base.z);
     const o=CityProps.tag(target,first,kind,x,base.base,z,min(base.w,base.d)*2,base.top-base.base,color);
     for(const p of parts)p.accessory=o;
     Object.defineProperty(o,'draw',{get(){
       return this.rows??=parts.map(p=>{
         const x=site.x+p.x*site.c-p.z*site.t,z=site.z+p.z*site.c+p.x*site.t;
         const matrix=trs(M(),x,(p.base+p.top)*.5,z,p.w*2,p.top-p.base,p.d*2,-site.angle-atan2(p.t,p.c));
         return {m:matrix,B:{g:cube},t:kind==='pillar'?48:0,c:color}
       })
     }})
   }
 }
 function volleyball(x,z){
   sportsCourt(x,z,8.85,17.5,ivory,0xb45243);
   for(const b of [-1,1])patch(x,z+b*3,8.86,.1,.173,ivory);
   const done=fixture(0x3f616e);
   for(const b of [-1,1]){
     block(x+b*4.78,z,.118,.118,.11,2.59,0x3f616e)
   }
   box(x,z,9.65,.046,2.41,2.49,ivory);
   hit(x,z,9.56,.051,1.58,2.49);
   for(let i=0;i<7;i++)trim(x,z,9.4,1.58+i*.126,.016,iron);
   for(let i=-36;i<=36;i++)trim(x+i*.13,z,.016,1.58,.86,iron);
   done()
 }
 function hoop(x,z,dir,a=0,ext=0){
   const first=model.hit.length,done=fixture(0x245662);
   const co=cos(a),si=sin(a),u=-si*dir,v=co*dir;
   const at=(d,off=0)=>[x+u*d+co*off,z+v*d+si*off];
   const P=(d,h,off=0)=>{const [X,Z]=at(d,off);return [X,h,Z]};
   const board=1.52,rim=1.9,height=3.16,inner=.224,outer=.266,base=-ext;
   block(...at(base),.92,1.19,.08,.68,0x245662,0,a);
   rod(P(base-.27,.65),P(base+.31,2.62),.205,0x265863);
   rod(P(base+.31,2.6),P(1.46,3.21),.154,iron);
   hit(...at(base),.44,.51,.68,2.69,a);
   block(...at(board),1.81,.103,2.98,4.06,0xd3deda,mirrorGlass,a);
   hit(...at(.87),.273,1.27,2.59,3.26,a);
   hit(...at(rim),.541,.531,2.83,3.18,a);
   {
     rod(P(base+.18,.63),P(base+.28,1.92),.07,ash);
     for(const [w,h,y] of [[1.78,1.08,2.98],[.68,.48,3.11]]){
       for(let j=0;j<2;j++){
         box(...at(1.586),w,.047,y+j*h,y+j*h+.045,ivory,0,a);
         trim(...at(1.6,(j-.5)*w),.054,y,h,ivory,0,a)
       }
     }
     ring(...at(rim),height,inner,outer,0xff5932,0,12);
     for(let j=0;j<8;j++){
       const b=j*PI*.25;
       const strand=(q,r,y)=>P(rim+r*cos(q),y,r*sin(q));
       const end=strand(b+.65,.143,2.79);
       rod(strand(b,.24,3.15),end,.012,ivory,0,3);
       if(model.avenue===69||model.avenue===83||model.avenue===2100){
         // A cross-linked net is visible from the basketball sideline.
         // Keep it in the rim's own damage span, including the bottom tie.
         rod(strand(b+PI*.5,.24,3.15),end,.009,ivory,0,3);
         rod(end,strand(b+.65+PI*.25,.143,2.79),.01,ivory,0,3);
         rod(strand(b,.245,3.15),strand(b+PI*.25,.245,3.15),.021,0xe24627)
       }
     }
   }
   done();
   // Keep the same live accessory that owns the rim, board and support.
   const pole=model.hit[first]?.accessory;
   if(!pole)return;
   const [X,Z]=world(...at(rim)),[bx,bz]=world(...at(board));
   return {x:X,z:Z,y:height,s:-dir,pole,bx,bz,radius:(inner+outer)*.5}
 }
 function basketArea(x,z,a,length,hoops){
   if(model.avenue!==69&&model.avenue!==83&&model.avenue!==2100||hoops.some(h=>!h))return;
   const [X,Z]=world(x,z),axisX=-sin(model.angle+a),axisZ=cos(model.angle+a);
   const list=model.basketCourts??=[],number=1+list.filter(c=>c.hoops.length===hoops.length).length;
   const title=(model.avenue===83?'清水河 · ':model.avenue===2100?'西南民大 · ':'四中 · ')+number+(hoops.length===1?' 号半场':' 号全场');
   for(const h of hoops)h.back=h.bx*axisX+h.bz*axisZ;
   list.push({x:X,z:Z,title,hoops,uestc:model.avenue===83?number:0,swun:model.avenue===2100?number:0,axisX,axisZ,halfWidth:6.48,halfLength:length/2,courtY:.18,three:5.625})
 }
 function halfCourt(x,z,b,tone=0x609ea8){
   const at=d=>z+d*b;
   patch(x,z,12.96,12.76,.151,tone);
   for(const k of [-1,1]){
     patch(x+k*6.48,z,.085,12.76,.171,ivory);
     patch(x,at(k*6.38),12.96,.085,.171,ivory)
   }
   basketArea(x,z,0,12.76,[hoop(x,at(6.84),-b)]);
   patch(x,at(3.92),4.51,4.75,.163,0xb75443);
   fine(()=>{
     ring(x,at(1.58),.181,1.64,1.74,ivory,0,18);
     for(const k of [-1,1])patch(x+k*2.24,at(3.92),.095,4.82,.18,ivory);
     patch(x,at(1.58),4.52,.084,.181,ivory);
     const a=b>0?PI:0;
     ring(x,at(5.01),.179,5.58,5.67,ivory,0,18,1,a,a+PI)
   })
 }
 function basketball(x,z,a=0,paint=0x609ea8,inset=0,hoopOut=0){
   const hoops=[],length=23.72-inset*2;
   sportsCourt(x,z,12.96,length,ivory,paint,a);
   const co=cos(a),si=sin(a);
   ring(x,z,.18,1.51,1.6,ivory,0,16);
   for(const b of [-1,1]){
     const at=d=>[x-b*(d-inset)*si,z+b*(d-inset)*co];
     hoops.push(hoop(...at(12.38),-b,a,hoopOut));
     patch(...at(9.4),4.51,4.75,.163,0xb75443,0,a);
     fine(()=>{
       for(const k of [-1,1]){
         const [X,Z]=at(9.4);
         patch(X+co*k*2.24,Z+si*k*2.24,.095,4.82,.181,ivory,0,a)
       }
       ring(...at(7.04),.181,1.64,1.74,ivory,0,18);
       patch(...at(7.04),4.52,.084,.181,ivory,0,a);
       const start=a+(b>0?PI:0);
       ring(...at(10.5),.179,5.58,5.67,ivory,0,18,1,start,start+PI)
     })
   }
   basketArea(x,z,a,length,hoops)
 }
 // Keep the three flags plain. The cloth and finial share the post's
 // damage and repair state, including its collision proxy.
 function flag(x,z,h,col,a,width=2.88){
   const first=target.i.length;
   drum(x,z,.11,h,.107,.064,0xb6bec3,bronze,7);
   drum(x,z,h,h+.15,.145,.05,gold,bronze,7);
   const at=(u,v)=>[x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a)];
   const P=(u,y)=>{
     const [X,Z]=at(u,.19*sin(u*3));
     return [X,h-.28-y-.14*sin(1.7*u),Z]
   };
   for(let i=0;i<8;i++){
     const t=width*i/8,T=width*(i+1)/8;
     quad(P(t,0),P(t,1.83),P(T,1.83),P(T,0),col)
   }
   if(typeof CityProps==='undefined')return diskHit(x,z,.104,.11,h);
   const [X,Z]=world(x,z),[u,v]=world(...at(width/2,0));
   const cloth=CityProps.body(u,h-1.21,v,width,1.91,.36,col,-model.angle-a);
   CityProps.tag(target,first,'sign',X,.11,Z,.208,h+.04,0xb6bec3,cloth)
 }
