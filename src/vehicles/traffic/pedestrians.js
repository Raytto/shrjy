 // Longitudinal targets use bumper-to-bumper distances. A separate hard
 // distance budget prevents crossing a red line between perception updates.
 function caution(c,d,pad,kind,b=null,v=0){
    const f=c.autoFlow;
    if(d>108||!Number.isFinite(d))return;
    if(kind==='queue'&&b&&c.sp>v+.63){
       const closing=c.sp-v;
       pad+=min(6.91,closing*.46);
       if(d<pad+max(1.6,(c.sp*c.sp-v*v)/11.43))f.alert=true
    }
    const slack=max(0,d-pad),decel=kind==='yield'||kind==='foot'?4.55:kind==='station'?2.16:3.2;
    let cap=min(sqrt(v*v+slack*2*decel),v+max(0,slack-v*.82)*1.09);
    if(slack<.092&&v<.15)cap=0;
    if(cap<f.target+.001){
       f.target=min(f.target,cap);f.kind=kind;f.block=b;f.gap=slack
    }
    if(slack<f.stopAt&&v<.16)f.stopAt=slack
 }
 // A right-turning driver needs to hold at the *near edge* of the
 // occupied zebra, even when the pedestrian is just starting on its far
 // side. Follow the actual turning spline, not its initial tangent.
 function reserveWalk(c,n,s,sight){
    const f=c.autoFlow,j=s.j,wide=s.wide;
    const ax=s.band?.ax??(wide?-j.si:j.co),az=s.band?.az??(wide?j.co:j.si);
    const mid=s.band?.mid??s.side*(wide?j.span*.5+5.17:36.45);
    const dx=c.x-j.x,dz=c.z-j.z;
    let d=dx*ax+dz*az-mid;
    const reach=min(sight,36),half=c.def.d*.5;
    if(abs(d)>reach||!s.walk&&!s.ready)return;
    const b=s.path[s.walk?s.i:s.i+s.dir];
    if(!b)return;
    const from=(n.z-j.z)*ax-(n.x-j.x)*az,to=(b.z-j.z)*ax-(b.x-j.x)*az;
    const pad=c.def.w*.5+.75;
    if(s.band){
       // Near a curved exit a vehicle can clip the far kerb without ever
       // crossing the stripe centreline. Reserve the whole swept envelope.
       const lo=min(from,to)-pad,hi=max(from,to)+pad;
       if(d*d+(max(lo-(dz*ax-dx*az),dz*ax-dx*az-hi,0))**2>(reach+3)**2)return;
       for(let u=max(0,abs(d)-pad-.22);u<reach+1.65;u+=1.14){
          const p=future(f,u,W),x=p.x-j.x,z=p.z-j.z;
          if(abs(x*ax+z*az-mid)>pad)continue;
          const a=z*ax-x*az;
          if(a<lo||a>hi)continue;
          const gap=u-half;
          if(gap>.09)caution(c,gap,.82,'foot',n);
          return
       }
       return
    }
    if(abs(d)<half+1.85)return;
    let old=dz*ax-dx*az,last=0;
    for(let u=max(abs(d)-.31,2);u<=reach+3.17;u+=3.17){
       const p=future(f,u,W),x=p.x-j.x,z=p.z-j.z;
       const h=x*ax+z*az-mid,a=z*ax-x*az;
       if(h*d<=0){
          const v=d/(d-h||1),pos=old+(a-old)*v;
          if(pos>min(from,to)-pad&&pos<max(from,to)+pad){
             const gap=last+(u-last)*v-half;
             if(gap>2.01)caution(c,gap,wide?3.42:2.89,'foot',n)
          }
          return
       }
       if(abs(h)>abs(d)+.41)return;
       old=a;d=h;last=u
    }
 }
 function pedestrians(c,si,co,sight){
    const f=c.autoFlow,d=c.def.d*.5,w=c.def.w*.5;
    function see(n,hero){
       if(abs(c.y-n.y)>1.81)return;
       // Reserve a signed turn before the short-range body check. On a
       // wide zebra, a walker starting on the far kerb can be 35 m away.
       const stripe=hero?null:n.roadWalk,gate=f.link;
       if(stripe?.band&&(stripe.walk||stripe.ready)&&gate?.street===stripe.j.id&&
          gate.along===stripe.wide&&gate.exit===stripe.side){
          const rest=gate.s-f.s-d;
          if(rest>.17){if(rest<sight)caution(c,rest,.93,'foot',n);return}
          if(!stripe.walk)return
       }
       const x=n.x-c.x,z=n.z-c.z;
       if(abs(x)>sight||abs(z)>sight)return;
       const u=x*si-z*co,v=x*co+z*si;
       if(stripe?.walk||stripe?.ready)reserveWalk(c,n,stripe,sight);
       if(u>sight||abs(v)>17.2)return;
       if(hero){
          // A walking player can already be level with a stopped door.
          // Yielding at the *front* from here pins both actors forever.
          // Crawl clear only on a straight, with the pedestrian outside
          // the swept body. Red lights and the forward queue still win.
          const edge=abs(v)-w,V=n.vx||0,Z=n.vz||0,
                along=V*si-Z*co,across=V*co+Z*si;
          if(u<d+.016){
             if(u< -d-.4)return;
             if(edge>.276&&edge<1.2&&v*across<-.16&&abs(along)<max(1.25,abs(across)*.72)){
                if(abs(c.spinSteer)<.22&&!(gate&&gate.s-f.s<2.05&&gate.s+gate.len>f.s)){
                   f.target=min(f.target,1.92);return
                }
             }
          }else if(edge>.53&&abs(across)>1&&v*across<0){
             // Compare arrival intervals, not just the current position.
             // At a sprint, a person can cover a lane in a single brake.
             const eta=(u-d)/max(1.21,c.sp-along),enter=(edge-.64)/abs(across),
                   clear=(abs(v)+w+.64)/abs(across);
             if(enter<1.46&&enter<eta+(2*d+1.73)/max(4.5,c.sp-along)&&clear>eta-.13){
                caution(c,u-d+min(0,along*max(0,enter)),1.77,'foot',n);
                return
             }
          }
       }
       if(u<=0||abs(v)>7.75)return;
       const walk=hero||n.down>0?0:n.speed||0,m=sat((u-d)/max(2,c.sp),0,2.02);
       const forward=(si*sin(n.a)-co*cos(n.a))*walk,lateral=(si*cos(n.a)+co*sin(n.a))*walk;
       const rad=w+(hero?.62:.57),arrive=v+lateral*m;
       const walkingAside=!hero&&!stripe&&!n.down&&abs(lateral)<.19&&abs(v)>w+.49&&abs(arrive)>w+.49;
       if(walkingAside){
          if(abs(v)<w+.824&&u<14.32)f.target=min(f.target,4.42);
          return
       }
       if(abs(v)<rad||abs(arrive)<rad+.33||v*arrive<0){
          const gap=u-d+min(0,forward*m);
          caution(c,gap,hero?1.96:1.51,'foot',n)
       }
    }
    if(!vehicle)see(player,true);
    for(const n of crowd)if(!n.seated){
       const p=n.streetDown?.alarmed?n.streetDown:n;
       if(!p.hidden)see(p,false)
    }
 }
