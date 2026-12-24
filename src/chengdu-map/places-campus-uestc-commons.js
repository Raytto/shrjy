 // Survey colours and open-space furniture shared between the two sites.
 const moss=0x74984f,brickPath=0xc5b69b,loam=0x9b865e,sward=0x81a45c,teal=0x356860;
 function lawnPatch(x,z,w,d,a=0,tone=moss){patch(x,z,w,d,.041,tone,grass,a)}
 function path(points,w=7,col=brickPath,y=.076){
   // Separate approaches from the destructible spans. No hidden
   // paving should survive a loss of the deck above a water cut.
   let strip=[points[0]];
   for(let i=1;i<points.length;i++){
     const [x,z]=points[i-1],[X,Z]=points[i],dx=X-x,dz=Z-z;
     for(const {u,v,c,s,w:span} of model.avenue===83?CDData.campusSpans||[]:[]){
       const len=dx*c+dz*s,off=(u-x)*c+(v-z)*s;
       if(abs(len)<span-.02||abs(dx*s-dz*c)>.17||abs((u-x)*s-(v-z)*c)>.46)continue;
       const a=off/len-(span*.5-.33)/abs(len),b=off/len+(span*.5-.33)/abs(len);
       if(a<=0||b>=1)continue;
       strip.push([x+a*dx,z+a*dz]);
       inkWalk(strip,w);
       ribbonWalk(strip,w,col,y,0xe5d9bf,.21);
       strip=[[x+b*dx,z+b*dz]];
       break
     }
     strip.push(points[i])
   }
   inkWalk(strip,w);
   ribbonWalk(strip,w,col,y,0xe5d9bf,.21)
 }
 // Large mature trees form two golden corridors with varied silhouette.
 // All component indices stay in a single buffer span so damage has no
 // floating crowns. Vary the leaves from local coordinates, not city RNG.
 // Deltoid ginkgo crowns spread over the walks. The two asymmetric
 // shoulders use the same vertices as the trunk-facing facets.
 function autumn(u,v,h,d,t,tone){
   const shape=(i,j)=>{
     const a=i*twice/7+t*2.44,wind=sin(a*3+t*7.6);
     const r=d*(j===0?.14:j===1?.87:j===2?1:.58)*(1+.13*wind);
     const y=h*((j===0?.38:j===1?.53:j===2?.68:.88)+wind*.04);
     return [u+cos(a)*r,y,v+sin(a)*r*.93]
   };
   const top=[u+(.5-t)*d*.74,h,v+.11*d];
   for(let i=0;i<7;i++){
     const l=shape(i,0),r=shape(i+1,0),a=shape(i,1),b=shape(i+1,1);
     const c=shape(i,2),e=shape(i+1,2),f=shape(i,3),j=shape(i+1,3);
     quad(l,r,b,a,i%2?0xd5a431:0xd58e2b);
     quad(a,b,e,c,i%3===1?0xe3b240:tone);
     quad(c,e,j,f,i%2?tone:0xf7cb49);
     quad(f,j,top,null,i%3?0xffdc64:0xe9c343)
   }
 }
 function leaves(x,z,r,n){
   for(let i=0;i<n;i++){
     const a=i*2.39996+z,t=.12+.86*abs(sin(x*.511+i*1.43)),dx=r*cos(a)*t,dz=r*sin(a)*t;
     const c=cos(a)*.122,s=sin(a)*.122,u=x+dx,v=z+dz;
     quad([u-c,.133,v-s],[u+s,.135,v-c],[u+c,.132,v+s],null,i%4?0xffc347:0xe29027)
   }
 }
 function ginkgo(x,z,h=13,cypress=false){
   const first=target.i.length,t=.5+.5*sin(1.144*x+z*.431);
   h*=.86+.27*t;
   const d=h*(cypress?.105:.423),r=cypress?.19:.235+t*.07,col=cypress?0x749144:t<.29?0xe6ad37:t<.67?0xf7c742:0xe6d643;
   const bottom=cypress?.18:.42,bark=0x614939;
   drum(x,z,0,1.27,r+.05,r,0xebe5ce,0,5,1,false);
   drum(x,z,1.27,h*.61,r,r*.59,bark,0,5,1,false);
   const u=x+t*.41,v=z-.41*t;
   if(!cypress){
     for(const k of [-1,1])rod([x,h*.35,z],[u+k*d*.76,h*.58,v+k*1.13],.121,bark,3,3)
   }
   const offset=target.i.length-first;
   if(cypress)drum(u,v,h*bottom,h*.57,d*.52,d,0x506c42,0,6,.94,false,t);
   if(cypress)drum(u,v,h*.57,h*.84,d,d*.68,col,0,6,.94,false,t);
   if(cypress)drum(u,v,h*.84,h,d*.68,.014,0x8b9a51,0,6,.94,false,t);
   else{
     autumn(u,v,h,d,t,col);
     if(abs(x)<150&&z>-545)fine(()=>leaves(x,z,d*1.18,13))
   }
   if(typeof CityProps==='undefined')return diskHit(x,z,r,0,h*.61);
   const [X,Z]=world(x,z);
   CityProps.tag(target,first,'tree',X,0,Z,r*2,h*.61,bark,CityProps.crown(X,h*(.5+bottom*.5),Z,d,h*(1-bottom),col,cypress?84:83,offset))
 }
 function row(x,z,dx,dz,n,h,cypress=false){
   for(let k=0;k<n;k++)ginkgo(x+k*dx,z+k*dz,h,cypress)
 }
 function verge(x,z,w,d,tone=0x527337){
   const first=target.i.length;
   box(x,z,w,d,.082,.46,tone,grass);
   if(typeof CityProps==='undefined')return;
   const [X,Z]=world(x,z);
   CityProps.tag(target,first,'hedge',X,0,Z,min(w,d),.46,tone,CityProps.body(X,.29,Z,w,.41,d,tone,-model.angle))
 }
 function blossoms(x,z,w,d,tone){
   verge(x,z,w,d,0x3c632f);
   const first=target.i.length;
   patch(x,z,w-.22,d-.22,.48,tone,grass);
   for(let j=-1;j<=1;j+=2)trim(x,z+j*d*.47,w-.14,.28,.22,tone);
   const n=min(74,ceil(w/.24));
   for(let i=0;i<n;i++){
     const u=x+w*((i+.54)/n-.5),v=z+sin(i*62.1)*d*.41;
     const h=.56+.13*abs(sin(u*23)),c=i%3===1?tone:i%2?0xe8a028:0xf76e39;
     drum(u,v,.42,h,.11,.179,c,0,4,1,false);
     patch(u,v,.263,.263,h+.006,c,0,i)
   }
   // Extend the hedge's damage span over the blossom clusters.
   if(target.props)target.props.at(-1).length+=target.i.length-first
 }
 // Standalone labels are fixtures. Labels on a building inherit its plot.
 function plaque(x,z,text,a=0,col=teal,both=false){
   const first=target.i.length,w=max(3.6,text.length*.66);
   box(x,z,.16,.16,0,2.34,0x695c48);
   box(x,z,w,.19,1.51,2.58,col,0,a);
   sign(text,x-.11*sin(a),2.04,z+.11*cos(a),w-.33,.71,cream,a);
   if(both)sign(text,x+.11*sin(a),2.04,z-.11*cos(a),w-.33,.71,cream,a+PI);
   if(typeof CityProps==='undefined')return diskHit(x,z,.12,0,2.54);
   const [X,Z]=world(x,z);
   CityProps.tag(target,first,'sign',X,0,Z,.18,2.54,col)
 }
 // Academic annexes retain the heights and axes of their survey strips.
 function college(x,z,w,d,h=19,a=0,c=ivory,m=marble){
   if(model.avenue===83&&w>=23&&d>=9&&h>7)return institute(x,z,w,d,h,a,c);
   block(x,z,w,d,0,h-.38,c,m,a);
   block(x,z,w+.78,d+.78,h-.65,h,ledge,0,a);
   block(x,z,w-1,d-1,h-.04,h+.13,0x97948a,0,a);
   if(w<23||d<9)return;
   const u=x-sin(a)*(d/2+.06),v=z+cos(a)*(d/2+.06);
   trim(u,v,8.23,.06,4.63,ink,pane,a);
   box(u,v,9.3,3,4.49,4.9,shade,0,a);
   fine(()=>{
     const f=round(h/4);
     for(let j=1;j<f;j++)trim(u,v,w,j*h/f-.07,.22,ledge,0,a)
   })
 }
 // A shared sports oval. It stays open along the straights and is aligned
 // with the surveyed pitch, not with either of the main building axes.
 function athletic(x,z,a,r,l,n=8){
   const c=cos(a),s=sin(a),at=(u,v)=>[x+c*u-s*v,z+s*u+c*v];
   const stride=1.18,R=r+n*stride;
   ballField(x,z,2*R,2*(R+l),a);
   const area=(u,v,w,d,h,t)=>patch(...at(u,v),w,d,h,t,0,a);
   function oval(lo,hi,y,tone){
     for(const k of [-1,1]){
       const f=k<0?a+PI:a;
       area(k*(lo+hi)/2,0,hi-lo,l*2,y,tone);
       ring(...at(0,k*l),y,lo,hi,tone,0,22,1,f,f+PI)
     }
   }
   const turf=0x568956;
   oval(0,r,.112,turf);oval(r,R,.122,0xb95440);
   const halfW=min(34,r-.9),halfD=51.6;
   for(let i=0;i<6;i++)area(0,(i-2.75)*halfD/3,halfW*2,halfD/6,.128,0x61975a);
   for(const k of [-1,1]){
     area(halfW*k,0,.193,halfD*2,.138,chalk);
     area(0,halfD*k,halfW*2,.19,.138,chalk);
     for(const u of [-19.5,19.5])area(u,(halfD-8.3)*k,.17,16.6,.138,chalk);
     area(0,(halfD-16.6)*k,39,.18,.138,chalk)
   }
   area(0,0,halfW*2,.18,.138,chalk);
   ring(x,z,.146,8.93,9.13,chalk,0,32);
   for(let i=0;i<=n;i++){
     const q=r+i*stride;
     oval(q-.058,q+.058,.156,chalk);
     if(i<n)area(q+stride/2,l-3.69*i,stride,.165,.161,chalk)
   }
 }
 function courts(x,z,n,m,a=0){
   const c=cos(a),s=sin(a);
   ballField(x,z,n*19.2,m*32.21,a);
   for(let i=0;i<n;i++)for(let j=0;j<m;j++){
     const u=(i-(n-1)/2)*19.2,v=(j-(m-1)/2)*32.21,X=x+u*c-v*s,Z=z+v*c+u*s;
     // Shared edges instead of three almost coplanar coloured courts.
     // The old 5 mm steps flickered badly when viewed from a rooftop.
     const tile=(u,v,w,d,tone)=>patch(X+c*u-s*v,Z+s*u+c*v,w,d,.124,tone,0,a);
     const pad=0x50847a,paint=0x4984a2;
     tile(0,0,14.98,.15,chalk);
     ring(X,Z,.186,1.75,1.9,chalk,0,14);
     for(const b of [-1,1]){
       tile(b*8.445,0,1.63,31.3,pad);tile(0,b*14.89,15.26,1.52,pad);
       tile(b*7.56,0,.14,28.26,chalk);tile(0,b*14.06,14.98,.14,chalk);
       tile(0,b*4.1525,14.98,8.155,paint);
       tile(0,b*11.11,4.9,5.76,0xb76042);
       for(const edge of [-4.97,4.97])tile(edge,b*11.11,5.04,5.76,paint);
       ring(X-b*8.23*s,Z+b*8.23*c,.186,1.72,1.87,chalk,0,14)
     }
   }
 }
 // A chamfered lecture hall or museum with an octagonal roof. Its contact
 // is a union of strips, with no invisible square at the chamfered corners.
 function octagon(x,z,r,h,c=chalk,m=lattice){
   const R=r/cos(PI/8);
   drum(x,z,0,h-.32,R,R,c,m,8,1,false,PI/8);
   drum(x,z,h-.56,h,R+.72,R+.72,ivory,0,8,1,true,PI/8);
   const t=2*r*(Math.SQRT2-1);
   for(let j=0;j<4;j++)hit(x,z,r*2,t,0,h,j*PI/4)
 }
