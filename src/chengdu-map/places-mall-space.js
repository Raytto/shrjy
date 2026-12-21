// Public retail circulation for measured CDPlaces buildings. Call inside
// the owning parcel's section: a removal or repair then takes the floors,
// stairs, tenants, glazing and custom upper elevation with that parcel.
// Directions are in the unrotated property frame: 0 south, 1 east,
// 2 north, 3 west. All dimensions are full widths in metres.
const mallInteriors=(()=>{
 const brass=0xb68b51,graphite=0x343942,porcelain=0xe4ded1,deck=0xbfb3a3;
 const themes=[0x8f3b31,0x215856,0x324566,0x945a2e,0x8c564b,0x434344];
 function space(x,z,width,depth,options={}){
   const {a=0,levels=4,step=5.2,doors=[0,1,2,3],portal=8,roof=0x625445,
     tint=0x53809a,trim=0xe3d4bd,skin=true,base=0}=options;
   // The flights run along the long axis so a slim, rotated site works
   // in either street orientation, without rotating its entrance IDs.
   const swap=depth<width,A=a+(swap?half:0),C=cos(A),S=sin(A);
   const w=min(width,depth),d=max(width,depth),W=w/2,D=d/2,H=base+levels*step;
   const pos=(u,v)=>[x+C*u-S*v,z+S*u+C*v];
   function part(u,v,l,r,b,t,c,m=0,hard=false){
     if(l>.001&&r>.001&&t>b)box(...pos(u,v),l,r,b,t,c,m,A,hard)
   }
   function solid(u,v,l,r,b,t,c,m=0){part(u,v,l,r,b,t,c,m,true)}
   function flat(u,v,l,r,y,c,m=0){schools.patch(...pos(u,v),l,r,y,c,m,A)}
   function ribbon(u,v,l,y,h,c,m=0,axis=0){schools.trim(...pos(u,v),l,y,h,c,m,A+axis)}
   function barrier(u,v,l,r,b,t){hit(...pos(u,v),l,r,b,t,A)}
   const ground=base+.065;
   if(base)solid(0,0,w,d,base-.28,ground,porcelain,paver);
   else flat(0,0,w-.18,d-.18,ground,porcelain,paver);
   const gateHeight=base+step-.72;
   for(let side=0;side<4;side++){
     const lateral=side%2,dir=side<2?1:-1,span=lateral?d:w,edge=dir*((lateral?W:D)-.16);
     const has=doors.includes((side+(swap?3:0))%4),opening=has?min(span-3,portal):0;
     function wall(p,len,b,t,c,m=0,solid=true,thickness=.31,offset=0){
       const e=edge+dir*offset;
       if(lateral)part(e,p,thickness,len,b,t,c,m,solid);
       else part(p,e,len,thickness,b,t,c,m,solid)
     }
     if(has){
       for(const q of [-1,1]){
         wall(q*(span+opening)/4,(span-opening)/2,base,gateHeight,tint,2);
         wall(q*(opening*.5+.162),.32,base,gateHeight,brass,3,false,.55)
       }
       wall(0,opening+.73,gateHeight,gateHeight+.25,brass,3,false,.66);
       wall(0,opening+.36,gateHeight-.023,gateHeight+.032,0xffdfb7,whiteLight,false,.185,.215)
     }else wall(0,span,base,gateHeight,tint,2);
     wall(0,span,gateHeight,base+step,trim);
     if(levels>1){
       if(skin)wall(0,span,base+step,H,tint,office);
       else if(lateral)barrier(edge,0,.31,d,base+step,H);
       else barrier(0,edge,w,.31,base+step,H)
     }
     fine(()=>{
       const n=max(3,round(span/4.9));
       for(let j=1;j<n;j++){
         const h=span*(j/n-.5);
         if(abs(h)<opening*.5+.26)continue;
         wall(h,.117,base,gateHeight,graphite,0,false,.415)
       }
       if(skin)for(let j=2;j<levels;j++)wall(0,span,base+j*step-.34,base+j*step+.058,trim,0,false,.434)
     })
   }
   // Damage sheets describe exterior glazing only. Railings and tenant
   // partitions retain their meshes and collisions in this parcel, but
   // must not exhaust the shared per-facade panel index.
   const shell=model.capture;model.capture=null;
   // A continuous circuit around the atrium. Each tread is both a
   // horizontal support and an independent riser. The next flight cannot
   // block the player below it through a coarse full-height stair box.
   const U=min(8.2,max(3.25,w*.116)),V=min(D-4.1,max(6.6,step*1.42,d*.119));
   const flight=min(3.52,U*.813),lane=-U+flight*.5+.343;
   const mezz=step-.26,count=max(1,min(3,round((D-portal*.5-5)/20)));
   const outer=W-.55,fan=min(14,max(2.1,(W-U)*.503)),front=outer-fan;
   const aisle=min(D-4,portal*.5+.974),rear=D-2.11,length=(rear-aisle)/count;
   function rail(u,v,b,lateral,len){
     if(len<.1)return;
     const p=lateral?.118:len,q=lateral?len:.118;
     barrier(u,v,p,q,b,b+1.04);
     ribbon(u,v,len,b,.974,0x5b7981,mirrorGlass,lateral?half:0);
     part(u,v,p,q,b+.976,b+1.041,brass,3)
   }
   function flightUp(y,Y){
     const n=ceil((Y-y)/.2),s=(Y-y)/n,h=2*V/n;
     for(let i=0;i<n;i++){
       const b=y+i*s,z=-V+h*i;
       barrier(lane,z+h/2,flight,h+.006,b-.077,b+s);
       flat(lane,z+h/2,flight,h+.012,b+s,0x949697);
       ribbon(lane,z,flight,b,s,0x52585e);
       fine(()=>flat(lane,z+.051,flight,.086,b+s+.018,i===0||i===n-1?0xe1ac3d:0xd6d3ca))
     }
     for(const side of [-1,1]){
       const u=lane+side*(flight*.5+.047),P=(v,t)=>{const [a,b]=pos(u,v);return [a,t,b]};
       const a=P(-V,y+.06),b=P(-V,y+1.027),c=P(V,Y+1.027),d=P(V,Y+.06);
       quad(a,b,c,d,0x54798b,mirrorGlass);
       rod(b,c,.085,graphite,0,4);
       for(let j=0;j<6;j++){
         const t=(j+.5)/6,B=y+(Y-y)*t;
         barrier(u,(2*t-1)*V,.115,V/3,B-.45,B+1.22)
       }
     }
   }
   function shop(side,v,l,y,level,j){
     const tone=themes[(level*3+j+(side===1?2:0))%themes.length];
     const u=side*front,h=level?y+mezz:y+mezz-.065;
     const centre=side*(front+fan/2),gap=min(l*.47,4.62);
     // Reuse a single existing shop in the first hall. Keep its walls,
     // portal, aisle and original parcel. No new building or floor IDs.
     const zone=model.avenue;
     let fit;
     if(!level&&side===1&&v>0&&j===1&&model.retail?.length===0){
       if([120,121,122,137].includes(zone)&&typeof CityGym!=='undefined')fit=CityGym.fit;
       if(typeof DanceHall!=='undefined'&&DanceHall.leases(zone))fit=DanceHall.fit
     }
     // The recessed glass display bays frame a real walkable opening.
     solid(centre,v-l*.5,fan,.172,y,h,0xdbd2c0);
     solid(centre,v+l*.5-.083,fan,.133,y,h,0xd6c8b6);
     solid(u,v,.292,l,h-.812,h,tone);
     for(const k of [-1,1]){
       const p=v+k*(l+gap)*.25;
       solid(u,p,.158,(l-gap)*.5-.094,y,h-.81,0x678391,2);
       if(!fit&&fan>4.1){
         solid(u+side*1.11,p,1.5,min(3.8,(l-gap)*.37),y,y+.75,deck);
         fine(()=>{
           for(let i=-1;i<=1;i++)part(u+side,i*.47+p,.457,.39,y+.757,y+1.18+(i+1)*.124,i?brass:tone)
         })
       }
     }
     fine(()=>{
       const a=u-side*.164;
       if(fit){
         // Tenant frame: face into the door, +x right, -z into the shop.
         // Drawing callbacks run here, while the site's detail buffer and
         // structural address are current. point/live also work after build.
         const key='a'+(zone*100+1),turn=A+half,angle=turn+model.angle;
         const XZ=(x,z)=>pos(u-z,v+x);
         const [ox,oz]=world(...XZ(0,0)),c=cos(angle),s=sin(angle);
         const xyz=(x,b,z)=>{const [l,r]=XZ(x,z);return [l,y+b,r]};
         fit({zone,key,name:model.name,width:l,depth:fan,height:h-y,gap,ground:y,angle,
           point:(x,z)=>[ox+c*x-s*z,oz+s*x+c*z],
           live:()=>{const b=plots.get(key)?.lots[0];return !!b&&!b.down&&!b.falling},
           block:(x,z,w,d,b,t,col,m=0,hard=false,yaw=0)=>box(...XZ(x,z),w,d,y+b,y+t,col,m,turn+yaw,hard),
           hit:(x,z,w,d,b,t,yaw=0)=>hit(...XZ(x,z),w,d,y+b,y+t,turn+yaw),
           flat:(x,z,w,d,b,col,m=0,yaw=0)=>schools.patch(...XZ(x,z),w,d,y+b,col,m,turn+yaw),
           sign:(text,x,b,z,w,h,col,yaw=0)=>sign(text,...xyz(x,b,z),w,h,col,turn+yaw),
           pole:(x,b,z,X,B,Z,r,col,m=0,n=6)=>rod(xyz(x,b,z),xyz(X,B,Z),r,col,m,n)
         });
         return
       }
       ribbon(a,v,l-.17,h-.8,.051,0xffde9d,whiteLight,half);
       for(let i=-1;i<=1;i++){
         ribbon(a,v+i*.57,.36,h-.563,.327,i?0xfbe8c3:0xffffff,whiteLight,half);
         ribbon(side*(outer-.17),v+1.6*i,1.28,y+1.13,1.48,i?0x97684e:tone,0,half)
       }
       for(const k of [-1,1])part(side*(front+fan*.48),v+k*l*.247,.25,l*.308,h-.101,h-.026,0xffeec4,whiteLight)
     })
   }
   // A sealed exterior and the structural roof remain in the base mesh.
   // Doorways see into the near mesh well before the viewer reaches any
   // edge. Keep the original draw distance for exceptionally distant wings.
   function interior(){
     for(let i=0;i<levels;i++){
       const y=i?base+i*step:ground,Y=base+(i+1)*step;
       if(i){
         for(const q of [-1,1]){
           solid(q*(W+U)/2,0,W-U-.015,d-.36,y-.26,y,porcelain,paver);
           solid(0,q*(D+V)/2,2*U,D-V,y-.26,y,porcelain,paver);
           rail(q*U,0,y,true,2*V);
           if(q===-1&&i===levels-1)rail(0,-V,y,false,2*U);
           else rail((U+lane+flight/2+.18)/2,q*V,y,false,U-lane-flight/2-.18)
         }
       }
       if(i<levels-1)flightUp(y,Y);
       for(const q of [-1,1]){
         for(let j=0;j<count;j++)for(const k of [-1,1]){
           if(length>4.5)shop(q,k*(aisle+(j+.5)*length),length-.27,y,i,j+(k>0?1:0))
         }
         const a=U+min(1.25,(front-U)*.25),z=V+1.02;
         for(const k of [-1,1]){
           solid(q*a,k*z,.61,.61,y,Y-.25,trim);
           fine(()=>part(q*a,k*z,.757,.757,y+.082,y+.362,graphite))
         }
         flat(q*(U+.216),0,.16,2*V+.63,y+.021,brass,bronze);
         // Continuous warm guide lighting makes the four arms of the
         // public corridor legible from both ends of the entrance.
         const head=Y-.273;
         flat(q*(front+U)*.5,0,.217,d-3.4,head,0xfdeacc,whiteLight);
         flat(0,q*(V+1.93),front*2-.77,.195,head,0xffecc5,whiteLight);
         ribbon(q*(U-.027),0,V*2,Y-.24,.136,0xfed594,light,half);
         if(!i&&fan>5.1){
           for(const k of [-1,1]){
             const p=q*(W-fan*.5),z=k*(aisle-.25);
             flat(p,k*aisle*.386,fan*.741,.149,.087,brass,bronze);
             ribbon(p,z,fan*.79,.403,2.884,themes[(k+q+4)%themes.length]);
             ribbon(p,z-k*.014,fan*.681,.586,.118,0xffdc93,whiteLight);
             for(let j=-3;j<=3;j++){
               const h=1.05+.8*cos(j*1.49+q);
               ribbon(p+fan*j*.09,z-k*.026,fan*.046,.92,h,0xe8cc9f)
             }
           }
         }
       }
     }
   }
   if(hypot(x,z)+hypot(W,D)+30<model.near)fine(interior);
   else interior();
   solid(0,0,w,d,H-.259,H,roof);
   part(0,0,2*U+1.24,2*V+1.24,H,H+.44,tint,mirrorGlass);
   fine(()=>{
     for(let j=-2;j<=2;j++)part(U*j*.47,0,.16,2*V+1.24,H+.44,H+.55,trim);
     for(const q of [-1,1])part(q*(U-.248),0,.12,V*1.88,H-.39,H-.26,0xffe6b7,whiteLight)
   });
   model.capture=shell;
   return {pos,width,depth,levels,step,top:H,flight,lane,run:V*2,voidW:U*2,shop:front,angle:A}
 }
 // Set a transparent recessed storefront under an existing curved
 // podium. Keep the upper silhouette, original tower, trim and labels.
 function podium(x,z,w,d,r,h,levels,c,m){
   const inset=(2-Math.SQRT2)*r,step=(h-.11)/levels;
   roundWall(x,z,w,d,r,.11+step-.72,h,c,m,false);
   const deck=space(x,z,w-inset,d-inset,{levels,step,base:.11,skin:false,
     roof:c,tint:0x46667b,doors:[1,3],portal:8.4});
   const b=h-.27;
   hit(x,z,w,d-2*r,b,h);hit(x,z,w-2*r,d,b,h);
   for(const q of [-1,1])for(const f of [-1,1])
     diskHit(x+q*(w/2-r),z+f*(d/2-r),r,b,h);
   return deck
 }
// Both campus and retail infill use the measured parcel bounds for
// surveyed lots and the actual oriented boxes for procedural fallback.
function campusOverlap(plots,b){
 for(const o of plots){
   const u=b.x-o.x,v=b.z-o.z;
   if(abs(u)>o.r+18||abs(v)>o.r+18)continue;
   const c=abs(o.c*b.co+o.s*b.si),s=abs(o.s*b.co-o.c*b.si);
   if(abs(u*o.c+v*o.s)<o.w+c*b.w+s*b.d&&abs(v*o.c-u*o.s)<o.d+s*b.w+c*b.d&&
      abs(u*b.co+v*b.si)<b.w+c*o.w+s*o.d&&abs(v*b.co-u*b.si)<b.d+s*o.w+c*o.d)return true
 }
 return false
}
 return {space,podium,overlap:campusOverlap}
})();
