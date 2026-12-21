 // The same grade-specific stop bars drive both the mesh and the driver.
 // A transferred car can recompute the aspect from the clock, lane and
 // speed alone, even before the new host has streamed in this tile.
 const signalClock={value:0},noSignals=[];
 const cityPhase=()=>((Online.active?Online.serverNow*.001:sim)%44+44)%44;
 const signalStreet=s=>(s.k>=2&&s.k<=3||tianfuCross(s))&&!s.r.link&&s.r.lanes>=2&&s.half>3.6&&s.len>15&&
   !s.inside&&!s.y&&!s.dy&&max(abs(s.co),abs(s.si))>.85;
 function facePoint(s,light,v,y,u=0){
   const d=light.u+u*light.dir,w=v*light.dir;
   return [s.a[0]+s.co*d-s.si*w,y,s.a[1]+s.si*d+s.co*w]
 }
 // North/south approaches reserve shared corners first. Every client
 // computes the same post, regardless of tile arrival or driving order.
 function reservedPost(x,z){
   if(occupied(x,z,3))return true;
   for(let i=floor(x/step)-1,a=i+2;i<=a;i++)for(let j=floor(z/step)-1,b=j+2;j<=b;j++){
     const q=fine.get(id(i,j));if(!q)continue;
     for(const t of q.ways){
       if(!signalStreet(t)||abs(t.si)<.85||abs(across(t,x,z))>t.half+2.5)continue;
       for(const l of signals(t)){
         const [X,,Z]=facePoint(t,l,l.edge,0);
         if((X-x)**2+(Z-z)**2<.69**2)return true
       }
     }
   }
   return false
 }
 function placeSignal(s,dir,edge){
   const w=s.half,light={dir,u:edge,stop:edge-5.14*dir,shift:abs(s.co)>.71?22:0};
   // Prefer the far side, where a driver stopped at the line can still
   // see the signal through the windscreen. Do not plant masts in a
   // turning lane or extend an arm into the underside of a flyover.
   let end=0;
   for(let k=2;k<58&&k<=end+14;k+=2){
     const [x,,z]=facePoint(s,light,0,0,k);
     const q=fine.get(cell(x,z));
     if(q?.ways.some(b=>b!==s&&b.k<=4&&!b.r.link&&abs(s.co*b.si-s.si*b.co)>.57&&
        abs(height(b,x,z))<.34&&nearCurve(b,x,z,.6)))end=k
   }
   for(let j=0;j<12;j++){
     const d=j<9?end+3+j:1-j*.3;
     light.u=edge+d*dir;
     const [x,,z]=facePoint(s,light,0,0),slot=fine.get(cell(x,z));
     if(!slot||!slot.ways.some(b=>!b.r.link&&b.k<=4&&
        abs(s.co*b.co+s.si*b.si)>.95&&abs(height(b,x,z))<.27&&nearCurve(b,x,z,-1.2)))continue;
     const span=min(7.68,s.r.oneway?w+.85:w*.71);
     let blocked=false;
     for(let v=w-span;v<w+.98;v+=1.4){
       const [X,,Z]=facePoint(s,light,v,0);
       if(fine.get(cell(X,Z))?.ways.some(b=>b!==s&&nearCurve(b,X,Z,.87)&&
         height(b,X,Z)>.41&&height(b,X,Z)<7.44)){blocked=true;break}
     }
     if(blocked)continue;
     for(const side of [.61,1.27,1.88]){
       const [X,,Z]=facePoint(s,light,w+side,0);
       const q=fine.get(cell(X,Z));
       if(!q||q.ways.some(b=>height(b,X,Z)>-.72&&height(b,X,Z)<7.38&&nearCurve(b,X,Z,.36)))continue;
       if(light.shift&&reservedPost(X,Z))continue;
       light.edge=w+side;light.center=w-span+.52;return light
     }
   }
   return null
 }
 function signals(s,zones){
   if(s.lights!==undefined)return s.lights;
   let lights=null;
   for(const [,,zone,edge,major] of zones||paveRoad(null,s,3,0)){
     if(!major||zone===3&&s.r.oneway)continue;
     const light=placeSignal(s,zone===2?1:-1,edge);
     if(light)(lights??=[]).push(light)
   }
   return s.lights=lights||noSignals
 }
 function signalSpeed(c,f,next,phase=cityPhase()){
   let s=f.s;
   const radius=c.def.d*.5,range=11+c.sp*.45+c.sp*c.sp*.145;
   if(s.len-f.u>range&&!signalStreet(s))return Infinity;
   for(let u=-f.u,j=0;s&&j<5&&u<range;j++){
     if(signalStreet(s))for(const l of signals(s.original||s)){
       if(l.dir!==(s.original?-1:1)||l.prop?.dead)continue;
       const gap=u+(s.original?s.len-l.stop:l.stop)-radius;
       if(gap<-.25||gap>range)continue;
       const time=(phase+l.shift)%44;
       if(time<16)continue;
       // A vehicle already inside the dilemma zone should clear on amber.
       if(time<19&&gap<c.sp*.33+c.sp*c.sp/12.6)continue;
       return sqrt(7.22*max(0,gap-.61))
     }
     u+=s.len;if(u<range)s=next(s)
   }
   return Infinity
 }
 function drawSignal(g,s,light){
   const first=g.index.length;
   const p=(v,y,u)=>facePoint(s,light,v,y,u);
   const {edge,center,shift}=light,a=atan2(s.si,s.co);
   const post=p(edge,0),arm=p((edge+center-1.94)*.5,5.43);
   box(g,post[0],0,post[2],.19,6.08,.19,a,0x484f54);
   box(g,post[0],0,post[2],.31,1.46,.31,a,0x394148);
   box(g,arm[0],5.46,arm[2],.17,.16,edge-center+2.13,a,0x545e62);
   const face=p(center,0,-.21);
   box(g,face[0],5.03,face[2],.22,1.04,4.18,a,0x1e272b);
   const P=(x,y)=>p(center+x-2,5.09+y*.92,-.35);
   g.quad(P(0,0),P(4,0),P(4,1),P(0,1),shift,-14,4,1);
   const over=CityProps.body(arm[0],5.56,arm[2],.68,1.13,edge-center+2.13,0x394148,-a);
   CityProps.tag(g,first,'signal',post[0],0,post[2],.31,6.08,0x484f54,over,light)
 }
