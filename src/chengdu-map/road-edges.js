 // Span clipping in the actual mitred edge, not just its midpoint. A long
 // ramp can meet the through road for only a few metres at one end.
 // A shared list feeds rail, hedge, tunnel lining, marker and collision.
 // The edge of a trench can pass UNDER a ground road. Clip its cap
 // vertically at that road, keeping the soil liner below it. A neighbouring
 // bore at the same elevation, by contrast, should open the whole side.
 function trenchWalls(s,side){
   const d=s.len,v=s.half*side,a=strip(s,0,v,s.y+.056),b=strip(s,d,v,s.y+s.dy+.056);
   const top=y=>y<cover?y+5.34:max(.46,y+1.26);
   const cuts=[0,1],walls=[];
   const t0=top(a[1]),t1=top(b[1]);
   roadNeighbours(s,other=>{
     if(max(other.y,other.y+other.dy)<min(a[1],b[1])-2.63||min(other.y,other.y+other.dy)>max(t0,t1))return;
     for(const face of pavement(other)){
       let lo=0,hi=1;
       for(let j=0;j<face.length;j++){
         const p=face[j],q=face[(j+1)%face.length];
         const u=turnXZ(p,q,a),w=turnXZ(p,q,b);
         if(u>=0&&w>=0){hi=0;break}
         if(u>0)lo=max(lo,u/(u-w));else if(w>0)hi=min(hi,u/(u-w))
       }
       if(hi-lo<.000001)continue;
       const [p,q,r]=face,den=turnXZ(p,q,r);
       const y=x=>p[1]+(turnXZ(p,x,r)*(q[1]-p[1])+turnXZ(p,q,x)*(r[1]-p[1]))/den;
       const h0=y(a),h1=y(b),g=h0-a[1]+2.5,h=h1-b[1]+2.5;
       if(g<0&&h<0)continue;
       if(g<0)lo=max(lo,g/(g-h));else if(h<0)hi=min(hi,g/(g-h));
       if(hi-lo<.000001)continue;
       cuts.push(lo,hi);
       walls.push({lo,hi,h0,h1})
     }
   });
   cuts.sort((x,z)=>x-z);
   const out=[];
   for(let k=1;k<cuts.length;k++){
     const i=cuts[k-1],j=cuts[k],m=(i+j)*.5;
     if(j-i<.000001)continue;
     let l=mix(t0,t1,i),h=mix(t0,t1,j);
     for(const w of walls)if(w.lo<m&&w.hi>m){
       l=min(l,mix(w.h0,w.h1,i)-.055);h=min(h,mix(w.h0,w.h1,j)-.055)
     }
     const p=mix(a[1],b[1],i),q=mix(a[1],b[1],j);
     // Stop the wall exactly where the opposing ramp reaches this level.
     // Clamping only its two ends would leave a triangular tooth.
     const dl=l-p-.065,dh=h-q-.065;
     if(dl<=0&&dh<=0)continue;
     const left=dl<0?dl/(dl-dh):0,right=dh<0?dl/(dl-dh):1;
     out.push([mix(i,j,left)*d,mix(i,j,right)*d,mix(l,h,left),mix(l,h,right)])
   }
   return out
 }
 // Build a boundary from the same clockwise pavement faces as the renderer.
 // Work on each edge in [0,1]. Clipping an affine height difference as well as
 // x/z keeps flyovers separate, even where their projected footprints coincide.
 const railFloor=.42;
 function hideEdge(edge,b,face,lower,upper){
   const {a,p,cuts}=edge;
   let lo=0,hi=1;
   for(let i=0;i<face.length;i++){
     const start=face[i],end=face[(i+1)%face.length];
     let u=turnXZ(start,end,a),v=turnXZ(start,end,p);
     if(abs(u)<1e-7)u=0;
     if(abs(v)<1e-7)v=0;
     if(u>0&&v>0)return;
     if(!u&&!v){
       // Opposing edges are internal. Two copies of an outer edge
       // get one deterministic owner regardless of tile build order.
       if((p[0]-a[0])*(end[0]-start[0])+(p[2]-a[2])*(end[2]-start[2])>0&&drawPriority(edge.s,b)<0)return;
     }else if(u>0)lo=max(lo,u/(u-v));
     else if(v>0)hi=min(hi,u/(u-v));
     if(lo>=hi)return
   }
   // Pavement slopes are two planes at a mitred join, not one
   // centreline gradient. Use the actual plane under each interval.
   const [v,w,z]=face,det=turnXZ(v,w,z);
   const h=x=>v[1]-x[1]+(turnXZ(v,x,z)*(w[1]-v[1])+turnXZ(v,w,x)*(z[1]-v[1]))/det;
   const f=h(a),g=h(p);
   if(f<lower&&g<lower||f>upper&&g>upper)return;
   if(f<lower)lo=max(lo,(lower-f)/(g-f));
   else if(g<lower)hi=min(hi,(lower-f)/(g-f));
   if(f>upper)lo=max(lo,(upper-f)/(g-f));
   else if(g>upper)hi=min(hi,(upper-f)/(g-f));
   if(lo<hi)cuts.push([lo,hi])
 }
 // A mitre can be inset relative to the support strip driven on by
 // the wheels. Reserve that strip too, only within the vehicle's height
 // envelope. No length allowance is subtracted from an exposed edge.
 function laneClearance({s,a,p,cuts},b){
   const u=along(b,a[0],a[2]),v=along(b,p[0],p[2]);
   if(max(u,v)<-.25||min(u,v)>b.len+.25)return;
   const gain=b.taper?(b.taper[1]-b.taper[0])/b.len:0;
   const width=(b.taper?.[0]??b.half)-(s===b?0:.1);
   const h=width+gain*u,k=width+gain*v;
   const x=across(b,a[0],a[2]),z=across(b,p[0],p[2]);
   let lo=0,hi=1;
   function keep(i,j){
     if(i<0&&j<0)return false;
     if(i<0)lo=max(lo,i/(i-j));else if(j<0)hi=min(hi,i/(i-j));
     return lo<hi
   }
   if(!keep(u+.25,v+.25)||!keep(b.len+.25-u,b.len+.25-v)||!keep(h+x,k+z)||!keep(h-x,k-z))return;
   const f=b.y+.056+b.dy*u/b.len-a[1],g=b.y+.056+b.dy*v/b.len-p[1];
   if(keep(f+2.46,g+2.46)&&keep(1.42-f,1.42-g))cuts.push([lo,hi])
 }
 function deckEdges(s){
   const edges=[];
   s.leftWall=s.butterfly<0?[[0,s.len]]:[];s.rightWall=[];
   for(const face of pavement(s))for(let i=0;i<face.length;i++){
     const a=face[i],p=face[(i+1)%face.length],side=a[3]===p[3]?Math.sign(a[3]):0;
     if(s.butterfly&&side<0)continue;
     if(!side){
       if(a[4]!==p[4])continue; // interior diagonal
       // Return along exposed shoulders at a split or a width change.
       // Leave true road ends and hand-offs to the old park open.
       const start=a[4]<=0,b=start?s.prev:s.next;
       if(b?b.half===s.half:!(start?s.j0:s.j1))continue
     }
     if(max(a[1],p[1])<=railFloor+.056)continue;
     const cuts=[];
     if(min(a[1],p[1])<railFloor+.056){
       const t=(railFloor+.056-a[1])/(p[1]-a[1]);
       cuts.push(a[1]<p[1]?[0,t]:[t,1])
     }
     if(side&&s.r.id===15195&&s.a[1]<-4003){
       const t=clamp((11.5-a[4])/(p[4]-a[4]));
       cuts.push(side>0?[0,t]:[t,1])
     }
     // West footway of Nanhe Bridge, where it joins Nanpu Middle Road.
     // Cut only the landing out of this kerb, in the shared render/contact
     // span. The opposite wall and the two approaches stay intact.
     if(side>0&&s.r.id===7377&&s.a[0]===-1808.8&&s.a[1]===-11851.9){
       const t=u=>clamp((u-a[4])/(p[4]-a[4]));
       cuts.push([t(7.8),t(11.9)])
     }
     edges.push({s,a,p,side,cuts})
   }
   if(!edges.length)return;
   roadNeighbours(s,b=>{
     if(max(b.y,b.y+b.dy)<min(s.y,s.y+s.dy)-2.46||min(b.y,b.y+b.dy)>max(s.y,s.y+s.dy)+1.42)return;
     const faces=pavement(b);
     for(const edge of edges){
       for(const f of faces)hideEdge(edge,b,f,-.43,.43);
       laneClearance(edge,b)
     }
   });
   for(const edge of edges){
     const {a,p,side,cuts}=edge;
     if(!side&&!cuts.some(([lo,hi])=>lo<=.5&&hi>=.5))continue;
     if(!side)laneClearance(edge,s); // the mitre must stay out of its own wheel strip
     const dx=p[0]-a[0],dz=p[2]-a[2],len=hypot(dx,dz);
     cuts.sort((i,j)=>i[0]-j[0]);
     let from=0;
     function emit(to){
       if((to-from)*len<(side?.01:.12))return;
       if(side){
         const i=mix(a[4],p[4],from),j=mix(a[4],p[4],to);
         if(side<0)s.leftWall.push([j,i]);else s.rightWall.push([i,j])
       }else{
         const co=dx/len,si=dz/len;
         (s.returns??=[]).push({a:[a[0]+from*dx,a[2]+from*dz],co,si,len:(to-from)*len,
           half:0,x1:-si,x2:-si,z1:co,z2:co,y:a[1]-.056,dy:0})
       }
     }
     for(const [lo,hi] of cuts){emit(lo);from=max(from,hi)}
     emit(1);
     if(side<0)s.leftWall.reverse()
   }
 }
 // Test the rendered line itself, including its end discs. A mitred corner
 // can lie outside [0,len] when projected onto the road centreline.
 // Only a chassis sweep asks for a contact frame. Walk/path queries still
 // return booleans. Use the actual rendered span (including tapered ends)
 // so a grazing hit is never mistaken for a head-on terrain collision.
 function roadFace(segment,x,z,u,v,dx,dz,side,lining=false,railPart=null){
   const l=hypot(dx,dz)||1,dist=hypot(x-u,z-v);
   const nx=dist>1e-6?(x-u)/dist:side*dz/l,nz=dist>1e-6?(z-v)/dist:-side*dx/l;
   return {terrain:true,roadFace:segment,railPart,solid:true,type:lining?'lining':'guardrail',lowSolid:!lining,
     x:u,z:v,nx,nz,faceGap:dist,h:lining?5.35:.946}
 }
 function deckHit(q,s,x,y,z,r,h,alongRoad,detail=false){
   const v=across(s,x,z),w=s.taper?max(...s.taper):s.half;
   if(abs(v)>w+r+.1||y>max(s.y,s.y+s.dy)+.946||y+h<min(s.y,s.y+s.dy)-.08)return false;
   const radius=r+.05;
   if(alongRoad< -w*1.5-1.5-r||alongRoad>s.len+w*1.5+1.5+r)return false;
   if(!s.taper&&abs(v)<s.half-radius&&s.rightWall&&!s.returns)return false;
   const side=v<0?-1:1,span=edgeSpans(s,side);
   if(s.returns)for(const b of s.returns){
     if(y<b.y+.946&&y+h>b.y-.08){
       const d=dist(b,x,z);
       if(d<radius*radius&&(d<.0025||!merge(q,s,x,y,z,r))){
         const m=clamp(along(b,x,z),0,b.len),part=CityProps.railAt(b,1,m);
         if(part?.dead)continue;
         return detail?roadFace(b,x,z,b.a[0]+b.co*m,b.a[1]+b.si*m,b.co,b.si,side,false,part):true
       }
     }
   }
   if(!span.length||!s.taper&&abs(v)<s.half-radius)return false;
   const k=side*s.half,ax=s.a[0]+k*s.x1,az=s.a[1]+k*s.z1;
   const dx=s.co*s.len+k*(s.x2-s.x1),dz=s.si*s.len+k*(s.z2-s.z1);
   const u=((x-ax)*dx+(z-az)*dz)*s.len/(dx*dx+dz*dz);
   for(const [i,j] of span){
     const t=clamp(u,i,j)/s.len,yy=s.y+s.dy*t;
     if(y>=yy+.946||y+h<=yy-.08)continue;
     const d=(x-ax-dx*t)**2+(z-az-dz*t)**2;
     // The vehicle envelope may graze an end while its centre is safely
     // on a through lane. Never waive contact with the actual wall.
     if(d<radius*radius&&(d<.0025||!merge(q,s,x,y,z,r))){
       const part=CityProps.railAt(s,side,t*s.len);
       if(part?.dead)continue;
       return detail?roadFace(s,x,z,ax+dx*t,az+dz*t,dx,dz,side,false,part):true
     }
   }
   return false
 }
 function edgeSpans(s,side){
   const slot=side<0?'leftWall':'rightWall';
   if(s[slot])return s[slot];
   // The two tapered carriageways share one uninterrupted median.
   if(s.butterfly&&side<0)return s[slot]=s.butterfly<0?[[0,s.len]]:[];
   // The deck on Jincheng Avenue has its own edge. Keep both turning
   // trajectories clear where the ramp crosses the existing asphalt.
   if(s.r.traced||s.r.id===15196&&s.a[1]>=-4037)return s[slot]=[];
   const w=s.half,v=side*w,d=s.len,lo=s.y,hi=s.y+s.dy;
   const under=min(lo,hi)<-.01&&max(lo,hi)<=.07;
   if(under)return s[slot]=trenchWalls(s,side);
   if(max(lo,hi)>.07&&s.r.kind!=='pedestrian'){
     deckEdges(s);
     return s[slot]
   }
   const a=strip(s,0,v,lo),b=strip(s,d,v,hi),gaps=[];
   const top=h=>h+1.44;
   const h0=top(lo),h1=top(hi);
   roadNeighbours(s,(other,cross)=>{
     if(max(other.y,other.y+other.dy)<min(lo,hi)-2.46||min(other.y,other.y+other.dy)>max(h0,h1))return;
     const u0=along(other,a[0],a[2]),u1=along(other,b[0],b[2]);
     const v0=across(other,a[0],a[2]),v1=across(other,b[0],b[2]);
     const connected=other===s.prev||other===s.next;
     // Keep the median between two parallel, adjacent carriageways. At a
     // merge or crossing give the front overhang space to swing through.
     const pad=connected?-.44:cross<.13?-.19:.38;
     // Both the tested rail and the intersected pavement can taper.
     // Interpolate widths at the projected ends of this rail. Leave the
     // line extrapolated here; the following longitudinal cuts clip it.
     const width=(other.taper?.[0]??other.half)+pad;
     const gain=other.taper?(other.taper[1]-other.taper[0])/other.len:0;
     const w0=width+gain*u0,w1=width+gain*u1;
     let low=0,high=1;
     function clip(x,y){
       if(x<0&&y<0)return false;
       if(x<0)low=max(low,x/(x-y));
       else if(y<0)high=min(high,x/(x-y));
       return high-low>.00001
     }
     if(!clip(u0,u1)||!clip(other.len-u0,other.len-u1)||!clip(w0-v0,w1-v1)||!clip(w0+v0,w1+v1))return;
     const y0=other.y+other.dy*u0/other.len,y1=other.y+other.dy*u1/other.len;
     if(!clip(y0-lo+2.46,y1-hi+2.46)||!clip(h0-y0-.02,h1-y1-.02))return;
     const margin=connected?.22:1.68;
     gaps.push([low*d-margin,high*d+margin])
   });
   if(s.r.id===15195&&s.a[1]<-4003)gaps.push([0,11.5]);
   // Do not place exposed, short fence teeth at a branching joint.
   const trim=min(w*.81,d*.46);
   if(s.j0)gaps.push([0,trim]);
   if(s.j1)gaps.push([d-trim,d]);
   gaps.sort((x,y)=>x[0]-y[0]);
   const spans=[];
   let begin=0;
   for(const [x,y] of gaps){
     if(x-begin>1.28)spans.push([begin,x]);
     begin=max(begin,y)
   }
   if(!gaps.length||d-begin>1.28)spans.push([begin,d]);
   s[slot]=spans;
   return spans
 }
 function edgeHere(s,side,u,pad=0){
   for(const [a,b] of edgeSpans(s,side))if(u>=a+pad&&u<=b-pad)return true;
   return false
 }
 function edgeHit(s,x,y,z,u,r,step,detail=false){
   const v=across(s,x,z),side=v<0?-1:1;
   const a=side*widthAt(s,0)*(s.x1*s.co+s.z1*s.si);
   const b=s.len+side*widthAt(s,s.len)*(s.x2*s.co+s.z2*s.si);
   const t=b-a<.02?u:s.len*(u-a)/(b-a);
   // The top of a bridge parapet is cantilevered to the outside of the
   // lane. Preserve the solid wall without a phantom 15 cm interior lip.
   if(abs(v-side*widthAt(s,t))>=r+.05)return false;
   for(const [begin,end,h0,h1] of edgeSpans(s,side)){
     if(t<begin-.14||t>end+.14)continue;
     if(h0===undefined||y+step<mix(h0,h1,clamp((t-begin)/(end-begin)))){
       const part=s.r.kind==='pedestrian'?CityProps.railAt(s,side,t):null;
       if(part?.dead)continue;
       if(!detail)return true;
       const k=side*widthAt(s,t),px=s.a[0]+s.co*u-s.si*k,pz=s.a[1]+s.si*u+s.co*k;
       return roadFace(s,x,z,px,pz,s.co,s.si,side,!part,part)
     }
   }
   return false
 }
