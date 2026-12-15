// Pedestrian islands along the 80 m corridor work as separate crossings.
// A pedestrian can enter only if the remaining phase covers the next refuge.
const RoadWalks=(()=>{
 const {sin,cos,abs,min,max,hypot,atan2}=Math;
 // Use the exact pairs of zebra markings in parkreal.js. The southern D4
 // stripe overlaps the delivery run and is deliberately left to that cast.
 const campus=[397,534,670].map((v,i)=>{
    const [x,z]=gp(27,1525,v);
    return {x,z,co:1,si:0,angle:0,local:true,campus:i+2,id:'court'+(i+2),wide:9.6,
       span:2*(27.104*.8-3.7),green:2,side:2,phase:0,next:35.2,post:{}}
 });
 const active=[],idle=[];
 let clock=0,next=0,key=0,seed=78911,born=0,counts={};
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const distance=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2;
 const limit=[2,3,5,7,9,11,12];
 function reset(){
    active.length=idle.length=0;clock=next=key=born=0;seed=78911;
    counts={entered:0,arrived:0,trips:0,gaveWay:0,returned:0,assigned:0,away:0}
 }
 // The kerb, approach bearing and setback are shared with walkPaint.
 // Each local stripe is crossed in one go, including on oblique approaches.
 function corner(j,side,wide,col){
    if(wide&&(j.blank===side||j.blank===2)||j.campus&&(!wide||j.campus===4&&side>0))return null;
    const post=j.post||(j.faces.find(q=>q.ns===wide&&q.dir===side)||j.faces.find(q=>q.ns===wide))?.o;
    if(!post)return null;
    const a=j.leg?.(wide,side)||j,base=(wide?j.span:j.wide)*.5+(a.pad||0)+3.7;
    const d=side*(base+(j.skew&&!wide?-.67*side+col*.22-.33:col*.79-1.185));
    const radius=(wide?j.wide:j.span)*.5+(j.campus?1.93:j.skew?1.24:1.78+.048*col);
    const path=[];
    for(const s of [-1,1]){
       const u=wide?radius*s:d,v=wide?d:radius*s;
       const [x,z]=j.skew?j.map(u,v):[j.x+u*a.co-v*a.si,j.z+v*a.co+u*a.si];
       path.push({x,z})
    }
    const x=path[1].x-path[0].x,z=path[1].z-path[0].z,w=hypot(x,z);
    const ax=-z/w,az=x/w,mid=(path[0].x-j.x)*ax+(path[0].z-j.z)*az;
    return {j,side,wide,col,path,post,band:{ax,az,mid}}
 }
 function site(j,side,wide,col){
    if(j.local)return corner(j,side,wide,col);
    const d=j.span*.5,Y=d+(wide?5.17+[-1.42,-.46,.53,1.48][col]:2.73+col*.179),X=wide?34.11+col*.124:35.71+col*.935;
    const path=[],add=(u,v)=>path.push({x:j.x+u*j.co-v*j.si,z:j.z+v*j.co+u*j.si});
    if(wide){
       const left=j.service?-17.16:j.right&&side<0?-21.43:-19.74;
       const right=j.service?17.16:19.74;
       for(const u of [j.id==='t1'&&side>0?-35.96:-X,left,0,right,X])add(u,Y*side)
    }else{
       if(j.walk||side<0&&j.eastOnly||side>0&&j.westOnly)return null;
       add(X*side,-Y);add(X*side,Y)
    }
    const post=(j.faces.find(q=>q.ns===wide&&q.dir===side)||j.faces.find(q=>q.ns===wide))?.o;
    if(!post)return null;
    return {j,side,wide,col,path,post}
 }
 function empty(x,z){
    const y=terrainDeck(x,z,.7);
    return abs(y)<.36&&currentAt(x,z).h<.53&&!obAt(x,y+.031,z,.323,1.74)
 }
 function openLane(a,b,full=false){
    const dx=b.x-a.x,dz=b.z-a.z,m=Math.ceil(hypot(dx,dz)/(full?.395:1.31));
    for(let i=1;i<=m;i++)if(!empty(a.x+dx*i/m,a.z+dz*i/m))return false;
    return true
 }
 // Reuse our own commuters only. A follower, passenger, guest or actor with
 // active business is never displaced, even when camera quality changes.
 function detached(n){
    return n.courtPass||n.goHome||n.follow||n===buddy||n.mate||n.guest||n.seated||n.streetTask||n.stay>sim||n.rescuedDown||n.vital<n.life
 }
 function held(n){
    return n===sayWho&&now<talkEnd||n.panic||n.down||n.look||n.wait||n.angry||n.swim||n.strike||abs(n.vy)>.24
 }
 function shown(x,z,eye,room=27){
    return (x-eye.x)**2+(z-eye.z)**2<(budget.walkRange+room)**2&&nearView(x,z,.29)
 }
 function posted(s){
    for(const n of active){
       const r=n.roadWalk;
       if(r.j!==s.j)continue;
       if(r.wide===s.wide){if(r.side===s.side&&r.col===s.col)return true}
       // At a skewed corner, perpendicular stripes can share a landing.
       else if(s.j.local&&distance(r.path[s.side>0?1:0],s.path[r.side>0?1:0])<.721**2)return true
    }
    return false
 }
 // Don't thread an approach through a corner that another commuter has
 // already chosen, even if its owner is still walking up the pavement.
 function reserved(n,a,b,far){
    // A late arrival must also keep the first pedestrian's remaining walk
    // clear. Testing only the new approach can park someone in its middle.
    const near=(p,m,z,r=.804)=>{
       const dx=z.x-m.x,dz=z.z-m.z,x=p.x-m.x,v=p.z-m.z;
       const t=min(1,max(0,(x*dx+v*dz)/(dx*dx+dz*dz||1)));
       return (x-dx*t)**2+(v-dz*t)**2<r*r
    };
    for(const p of active){
       if(p===n)continue;
       const r=p.roadWalk,q=r.path[r.i];
       if(near(p,a,b)||near(q,a,b)||r.approach&&(near(a,p,q)||near(b,p,q)))return true;
       // A walk along the block is longer than crossing the street. Protect
       // both landings even if the other commuter is still on the far kerb.
       if(r.j.local&&(near(r.path[1-r.i],a,b,.642)||far&&r.approach&&near(far,p,q,.642)))return true
    }
    return false
 }
 // Follow the pavement outside a skewed crossing as well. Extending the
 // stripe blindly on a bend would put newcomers in a neighbouring lane.
 function pavement(a,b){
    const dx=b.x-a.x,dz=b.z-a.z,k=Math.ceil(hypot(dx,dz)/.82);
    for(let i=0;i<=k;i++){
       const t=i/(k||1);
       if(!RoadReal.clearLane(a.x+dx*t,a.z+dz*t,.27))return false
    }
    return true
 }
 function usher(j,view,eye){
    for(let k=0;k<17;k++){
       // Prime steps prevent one corner from monopolising the next wave.
       const id=(++key*11)%32,wide=!!(id&2),side=id&1?1:-1,dir=id&4?1:-1;
       const s=site(j,side,wide,id>>3);if(!s||s.post.dead||s.post.falling||posted(s))continue;
       const p=s.path,i=dir>0?0:p.length-1,a=p[i],z=p[i+dir];
       const hd=atan2(z.x-a.x,z.z-a.z),sx=sin(hd),sz=cos(hd);
       const dist=distance(view,a);
       if(dist>(budget.walkRange+57)**2||!empty(a.x,a.z))continue;
       // Walk in from the adjoining pavement. Never materialise on a stripe.
       if(j.local&&!openLane(a,z,true))continue;
       const step=4.23+random()*4.19;
       let start=null;
       const along=side*(wide?1:-1);
       const trials=j.local?[-step,-step-6.3,-step-14.2,step,step+6.3,0]:[step,step+6.3,step+14.2,0];
       for(const b of trials){
          if(j.campus&&b>0)continue;
          const x=b<0?a.x-s.band.ax*along*b:a.x-sx*b,z=b<0?a.z-s.band.az*along*b:a.z-sz*b;
          if((x-view.x)**2+(z-view.z)**2>(budget.walkRange+61)**2||(x-view.x)**2+(z-view.z)**2<18**2||shown(x,z,eye)||!empty(x,z)||b&&!openLane({x,z},a,true))continue;
          if(cars.some(c=>!c.dead&&abs(c.y)<2.1&&(x-c.x)**2+(z-c.z)**2<(c.def.d*.5+1.14)**2)||
             crowd.some(n=>!n.seated&&abs(n.y)<2.1&&(x-n.x)**2+(z-n.z)**2<1.43**2))continue;
          if(j.local&&!pavement({x,z},a)||reserved(null,{x,z},a,j.local&&p[i+dir]))continue;
          start={x,z};break
       }
       if(!start)continue;
       if(!idle.length&&born>=23)return false;
       const n=idle.pop()||civilian(start.x,start.z);
       if(!Object.hasOwn(n,'roadWalk')){
          Object.defineProperty(n,'roadWalk',{value:null,writable:true,configurable:true});born++
       }
       Object.assign(n,{...start,y:groundAt(start.x,start.z),a:hd,heading:hd,vital:64,life:64,rescuedDown:0,
          pooled:false,seated:false,wait:0,stuck:0,look:0,goal:0,panic:0,down:0,angry:0,swim:false,
          path:null,speed:.91+random()*.47,step:random()*6.28,tilt:0,sleep:0,wave:0,strike:0,vx:0,vy:0,vz:0});
       dress(n);
       const close=active.filter(u=>distance(u,n)<28**2);
       for(let b=0;b<clothes.length&&close.some(u=>u.palette===n.palette);b++)n.palette=clothes[(b+n.id+key)%clothes.length];
       if(close.some(u=>u.courier&&n.courier)){n.courier=false;n.role=8;n.carry=(key+n.id)%5}
       Object.assign(s,{i,dir,heading:hd,approach:true,walk:false,pace:1.4,next:clock,
         speed:1.64+random()*.54,delay:.141+random()*1.23,phase:random()*8,phone:n.phoneAt});
       n.roadWalk=s;active.push(n);counts.assigned++;return true
    }
    return false
 }
 function update(groups,dt){
    if(!dt)return;
    clock+=dt;
    if(clock<next)return;
    next=clock+.243;
    const view=vehicle||player,eye=camera.position;
    let cap=limit[budget.tier]||2;
    let node=null,d=(budget.walkRange+131)**2;
    if(view.y<20&&view.y>-1.24&&!race){
       for(const j of groups){
          const m=distance(j,view);
          if(m<d&&(!j.local||m<(budget.walkRange+46)**2)){node=j;d=m}
       }
       for(const j of campus){
          const m=distance(j,view);
          if(m<d&&m<62**2&&abs(j.x-view.x)<29){node=j;d=m}
       }
       if(node?.local)cap=min(cap,node.campus===4?2:node.campus?3:node.span<17?5:7)
    }
    for(let i=active.length-1;i>=0;i--){
       const n=active[i],s=n.roadWalk;
       if(detached(n)){
          n.roadWalk=null;n.phoneAt=s.phone;active.splice(i,1);counts.away++;continue
       }
       if(held(n)){s.ready=false;continue}
       if((s.j!==node||active.length>cap||distance(n,view)>(budget.walkRange+77)**2)&&
          distance(n,view)>34**2&&!shown(n.x,n.z,eye)){
          n.roadWalk=null;n.pooled=n.seated=true;
          active.splice(i,1);idle.push(n);counts.returned++
       }
    }
    // Commuters still visible behind the viewer may finish their crossing.
    // Keep one place at the next junction while those actors walk out of view.
    if(node&&active.length>=cap&&active.length<(limit[budget.tier]||2)&&!active.some(n=>n.roadWalk.j===node))cap=active.length+1;
    if(node&&active.length<cap)for(let i=0;i<2&&active.length<cap;i++)if(!usher(node,view,eye))break
 }
 // Let a vehicle that has already passed the line clear before stepping out.
 function clearNear(n,s,p){
    const angle=s.heading,si=sin(angle),co=cos(angle),jLocal=s.j.local;
    for(const c of cars){
       const x=c.x-n.x,z=c.z-n.z;
       if(c.dead||abs(c.y-n.y)>1.91||abs(x)>39||abs(z)>39)continue;
       const f=c.autoFlow,gate=f?.link;
       if(gate?.street===s.j.id&&gate.along===s.wide&&gate.exit===s.side){
          const left=gate.s-f.s-c.def.d*.5;
          if(left<.17+min(5.32,c.sp*.97)||f.ticket&&c.sp>.41&&left<4.67)return false
       }
       const a=x*si+z*co,v=x*co-z*si;
       const along=sin(c.a)*si-cos(c.a)*co,normal=sin(c.a)*co+cos(c.a)*si;
       const end=(abs(along)*c.def.d+abs(normal)*c.def.w)*.5+.49;
       if(a< -end||a>p+end)continue;
       // A bus waiting parallel to the crossing only occupies its body width.
       const l=(abs(normal)*c.def.d+abs(along)*c.def.w)*.5+.81;
       const u=c.sp*normal;
       if(abs(v)<l||v*u<0&&abs(v)<l+abs(u)*min(jLocal?2.19:1.38,.76+max(0,a)*.21))return false
    }
    return true
 }
 function change(n,s){
    const last=s.path[s.i],j=s.j;
    let q=null;
    // Continue around the corner on a different crossing when possible.
    for(let k=0;k<4;k++){
       const t=j.campus?site(j,-s.side,true,(k+s.col)%4):site(j,s.dir,!s.wide,(k+s.col)%4);
       if(!t||t.post.dead||posted(t))continue;
       const i=(j.campus?s.dir:s.side)>0?t.path.length-1:0,b=t.path[i];
       if(!openLane(last,b,true)||j.local&&!pavement(last,b))continue;
       if(reserved(n,last,b,j.local&&t.path[1-i])||j.local&&!openLane(t.path[0],t.path[1],true))continue;
       q=t;Object.assign(s,q,{i,dir:j.campus?-s.dir:-s.side});break
    }
    if(!q)s.dir=-s.dir;
    s.next=clock+(j.campus?9.76+random()*12.17:1.13+random()*2.69)
 }
 // Give a walker coming off the carriageway the corner first.
 function courtesy(n,s,t){
    if(s.brief>1.88){s.brief=0;return}
    const dx=sin(s.heading),dz=cos(s.heading);
    for(let b of active){
       const x=b.x-n.x,z=b.z-n.z;
       if(n===b||abs(x)>2.17||abs(z)>2.17)continue;
       const other=b.roadWalk;
       if(!other.walk&&(b.id>n.id||!other.approach)||x*dx+z*dz<-.27)continue;
       const u=sin(b.a)*b.speed-dx*s.pace,v=cos(b.a)*b.speed-dz*s.pace;
       const k=min(1.13,-(x*u+z*v)/(u*u+v*v||1));
       if(k>0&&(x+u*k)**2+(z+v*k)**2<.837**2){s.brief=(s.brief||0)+t;s.pace=0;return}
    }
    s.brief=0
 }
 function pedestrian(n,t){
    const s=n.roadWalk,j=s.j;s.ready=false;
    let q=s.path[s.i],x=q.x-n.x,z=q.z-n.z,d=hypot(x,z);
    if(s.approach||s.walk){
       if(d>.123){
          s.heading=atan2(x,z);
          s.pace=min(d*5.03,s.walk?min(2.72,max(s.run,d/max(.12,s.ends-clock-.3))):1.31+.17*sin(s.phase));
          if(s.walk)n.stayQuiet=max(n.stayQuiet||0,sim+.27);else courtesy(n,s,t);
          n.phoneAt=s.walk?-1:s.phone;
          return s
       }
       n.phoneAt=s.phone;
       if(s.walk){
          counts.arrived++;
          if(!s.path[s.i+s.dir]){counts.trips++;change(n,s)}
       }
       s.next=max(s.next,clock+s.delay);
       s.walk=false;s.approach=distance(s.path[s.i],n)>.123**2;
       if(s.approach)return s
    }else if(d>1.73){
       s.approach=true;return s
    }
    const b=s.path[s.i+s.dir];if(!b){s.dir=-s.dir;return s}
    s.heading=atan2(b.x-n.x,b.z-n.z);s.pace=0;
    const green=s.wide?j.side===2:j.green===2,left=s.wide?35.2-j.phase:j.next;
    if(!green||s.post.dead||s.post.falling||race||clock<s.next){
       if(!green)s.next=max(s.next,clock+s.delay);
       else if(clock<s.next&&s.next-clock<1.54&&left>9&&!race&&!s.post.dead&&!s.post.falling)s.ready=true;
       s.heading+=.41*sin(clock*.93+s.phase)+.27*sin(clock*2.43+s.phase);
       return s
    }
    // A modest clearance interval lets turning traffic clear the junction
    // on its own green. Split crossings still wait on their refuge island.
    const yieldEnd=j.local&&!j.campus&&!j.skew,margin=yieldEnd?2.67:.84;
    const d1=hypot(b.x-n.x,b.z-n.z),pace=min(2.67,max(s.speed,d1/(s.wide&&!j.local?10.28:14.68),d1/max(1,left-margin)));
    if(left<(yieldEnd?1.04:.42)+d1/pace||distance(n,vehicle||player)>(budget.walkRange+68)**2)return s;
    if(j.local)s.ready=true;
    if(!clearNear(n,s,d1)){s.next=clock+.22;counts.gaveWay++;return s}
    if(!openLane(n,b)){s.next=clock+1.8;s.ready=false;return s}
    n.stayQuiet=max(n.stayQuiet||0,sim+.27);
    s.walk=true;s.run=pace;s.pace=pace;s.i+=s.dir;s.began=clock;s.ends=clock+left;
    counts.entered++;return s
 }
 function report(){
    return {...counts,born,active:active.length,moving:active.filter(n=>n.roadWalk.walk).length,idle:idle.length}
 }
 return {reset,update,pedestrian,report}
})();
// Independent main lanes, service lanes and pedestrian lights, linked to destructible posts.
const Junctions=(()=>{
 const groups=[],heads=[],walkers=[],poleList=[],cells=new Map();
 const C=[0xff2816,0xffba26,0x2eff98],shade=[0x3d211d,0x4b351b,0x153426],P=Math.PI;
 let last=0,clock=0,issued=0;
 const active=o=>o&&!o.dead&&!o.falling;
 const cell=(x,z)=>Math.floor(x/176)*2048+Math.floor(z/176);
 function reset(){
   groups.length=heads.length=walkers.length=poleList.length=0;
   cells.clear();clock=last=issued=0;RoadWalks.reset();
   for(let node of [...RoadReal.nodes,...RoadReal.localNodes]){
      const {angle,x,z}=node;
      const j={...node,co:Math.cos(angle),si:Math.sin(angle),phase:0,green:2,side:0,shift:(41*320-z/15.4+(!node.local?0:x/11.88))%41,poles:[],faces:[],heads:[]};
      // A curved approach can be almost diagonal when its signal is first
      // visible. Cache the upstream tangents once, including the bend.
      if(node.eastOnly||node.id==='street42_1777'){
         const bend=node.id==='street42_1777';
         let pts=RoadReal.roads.find(q=>q.id===(bend?'riverwest':node.id))?.pts||[];
         if(bend){pts=pts.slice().reverse();j.northInlet=true}
         j.inlet=[];let d=0;
         for(let i=1;i<pts.length&&d<166;i++){
            const [a,b]=pts[i-1],u=pts[i][0]-a,v=pts[i][1]-b,len=Math.hypot(u,v);
            if(len<.01)continue;
            j.inlet.push({a:a-x,b:b-z,dx:u/len,dz:v/len,len});d+=len
         }
      }
      groups.push(j);
      for(let ix=Math.floor((x-168)/176);ix<=Math.floor((x+168)/176);ix++)for(let iz=Math.floor((z-168)/176);iz<=Math.floor((z+168)/176);iz++){
         const id=ix*2048+iz;if(!cells.has(id))cells.set(id,[]);cells.get(id).push(j)
      }
   }
   tick(0)
 }
 function lamp(o){return false}
 const pos=(j,u,v)=>j.map?j.map(u,v):[j.x+u*j.co-v*j.si,j.z+v*j.co+u*j.si];
 function pole(j,u,v,ns,dir){
   const [x,z]=pos(j,u,v),c=0x25343c,h=j.local?5.56:6.32;
   const o=anchor(null,'pole',x,h*.5,z,.34,h,.34,0x23313a);
   o.roadKind='signal';j.poles.push(o);poleList.push(o);
   for(const [y,w,len,col] of [[h*.5,.176,h,c],[.527,.286,1.052,c],[.148,.48,.296,0x667782],[.886,.318,.16,0xdead48]]){
      form(o,x,y,z,w,len,w,col,5,0,0,0,1,1,1,pillars)
   }
   const yaw=(ns?dir>0?P:0:dir>0?-P*.5:P*.5)-(ns&&j.skew?Math.atan(j.slope(-dir)):j.leg?j.leg(ns,-dir).angle:j.angle);
   const sa=Math.sin(yaw),ca=Math.cos(yaw);
   const emit=(a,b,d,w,g,l,col,t=0,k=0)=>form(o,a+sa*d,h+g,b+ca*d,w,l,.159,col,Array.isArray(t)?t[0]:t,yaw,0,k,Array.isArray(t)?.5:1,Array.isArray(t)?.5:1);
   function face(du,dv,isAux,scale=1){
      const [a,b]=pos(j,du,dv);
      const dist=Math.hypot(a-x,b-z),rot=-Math.atan2(b-z,a-x);
      form(o,(x+a)*.5,h,(z+b)*.5,dist+.26,.164,.174,0x35474e,4,rot);
      form(o,x+(a-x)*.275,h-.276,z+(b-z)*.275,Math.hypot(dist*.55,.61),.068,.073,0x3e5155,4,rot,0,Math.atan2(.57,dist*.55));
      form(o,a,h,b,.16,.34,.21,0x172628,4);
      const q={o,j,ns,dir,aux:isAux,x:a+sa*.423,z:b+ca*.423,y:h+.008,yaw,ca,sa,scale};
      heads.push(q);j.heads.push(q);
      emit(a,b,.14,2.31*scale,0,.88*scale,0x101b23);
      emit(a,b,.241,2.23*scale,0,.811*scale,0xc1ae70,4);
      emit(a,b,.326,2.15*scale,0,.746*scale,0x09161c);
      form(o,a+sa*.43,h+.464*scale,b+ca*.43,2.31*scale,.083,.633,c,4,yaw);
      if(!j.local){
         const e=a+ca*1.759*scale,f=b-sa*1.759*scale;
         emit(e,f,.134,1.22*scale,0,.88*scale,0x15202c);
         emit(e,f,.249,1.157*scale,0,.831*scale,0xc1ae70,4);
         emit(e,f,.329,1.083*scale,0,.777*scale,0x0e171c);
         form(o,e+sa*.435,h+.464*scale,f+ca*.435,1.218*scale,.083,.633,c,4,yaw)
      }
      if(!j.local&&ns)emit(a,b,.20,1.41,-.769,.466,0xffffff,isAux?254:253);
      j.faces.push({ns,dir,isAux,o});
   }
   if(ns){
      if(!j.service)face(-dir*(j.local?Math.max(1.68,j.wide*.268):9.82),v,false,j.local?.86:1);
      if(!j.local)face(-dir*(j.service?24.37:26.43),v,true,.89);
      if(!j.local&&!j.service){
         const a=x+dir*j.co*2.19,b=z+dir*j.si*2.19;
         emit(a,b,.172,2.13,-.16,1.13,0xffffff,252);
         emit(x,z,.192,2.28,-1.985,.684,0xffffff,RoadReal.placard(j.id));
      }
   }else{
      face(u,dir*(j.local?Math.max(1.76,j.span*.251):Math.max(3.02,j.span*.249)),false,j.local?.86:1);
      if(!j.local)emit(x,z,.185,2.66,-1.827,.77,0xffffff,240)
   }
   // Pedestrian heads look along the stripe rather than down the traffic lane.
   const bearing=j.leg?.(ns,dir)?.angle??(j.skew&&!ns?Math.atan(j.slope(dir)):j.angle);
   const walkYaw=j.local?(ns?dir*P*.5:dir>0?P:0)-bearing:(ns?P*.5:0)-j.angle;
   const dx=Math.sin(walkYaw),dz=Math.cos(walkYaw),ax=x+dz*.358,az=z-dx*.358;
   form(o,ax,1.924,az,.533,.782,.277,c,4,walkYaw);
   form(o,ax,2.313,az,.61,.056,.674,c,4,walkYaw);
   form(o,ax,1.211,az,.146,.784,.121,c,4,walkYaw);
   form(o,x,1.212,z,.2,.17,.36,0xffbe4a,4,walkYaw);
   for(const face of [-1,1]){
      const r=.176*face;
      form(o,ax+dx*r,1.924,az+dz*r,.425,.673,.067,0x101e20,4,walkYaw);
      walkers.push({o,j,ns,a:walkYaw,x:ax+dx*(r+.054*face),z:az+dz*(r+.054*face),sa:dx*face,ca:dz*face})
   }
 }
 function dress(){
   if(!groups.length)reset();
   if(poleList.length)return;
   for(let j of groups){
      for(let dir of [-1,1]){
         // Skewed intersections need a wider setback on the outside of the turn.
         for(let axis of [true,false]){
            if(axis&&(j.blank===-dir||j.blank===2)||!axis&&(j.walk||dir>0&&j.eastOnly||dir<0&&j.westOnly))continue;
            let r=j.local?j.wide*.5+2.73:axis?j.service?18.03:19.82:34.85;
            let d=j.span*.5+(j.local?2.89:axis?1.40:2.54);
            const side=axis?-dir:dir;
            if(j.local){
              let best=1e5,u=r,v=d;
              for(let a=0;a<=21;a++)for(let k=0;k<=13;k++){
                 const cost=a*a+k*k;
                 if(cost>=best)continue;
                 const m=r+a*.84,n=d+k*.84,q=pos(j,m*side,n*dir);
                 if(RoadReal.clearLane(q[0],q[1],2.37)){best=cost;u=m;v=n}
              }
              r=u;d=v;
              if(j.id==='street35_1440'&&side>0)d=Math.max(axis?26.04:21.48,d);
              if(j.id==='street27_170'&&axis&&side>0){r+=2.75;d+=2.84}
            }
            pole(j,r*side,d*dir,axis,dir)
         }
      }
   }
 }

 function tick(t){
   clock+=t;
   for(const j of groups){
      const u=(clock+j.shift)%41;
      // Wide side streets need a full walking phase without a centre refuge.
      const a=j.local?j.skew?15.48:13.8:17.4,b=j.local&&j.wide>=26?19.46:22.5;
      j.green=u<a?2:u<a+2.27?1:0;
      j.side=u>=b&&u<35.2?2:u>=35.2&&u<37.6?1:0;
      j.phase=u;j.warn=j.side===2&&u>32.23;
      j.next=j.green===2?a-u:j.green===1?a+2.27-u:41-u
   }
   RoadWalks.update(groups,t)
 }
 function signal(c,t){
   if(!c||c.dead||c.rig||c.response||c.y>2.6||c.y<-1.28)return Infinity;
   const slot=cells.get(cell(c.x,c.z));if(!slot)return Infinity;
   const dx=Math.sin(c.a),dz=-Math.cos(c.a),front=c.def?.d*.5||2.24;
   let best=Infinity;
   for(let j of slot){
      // The plaza arc reaches its own diagonal stop line before joining
      // the southbound lane. Both approaches see the same live signal.
      const f=c.autoFlow;
      if(j.id==='plaza'&&f?.l?.arcStop){
          const gap=f.l.arcStop-f.s-front;
          if(gap>=-.91&&gap<=120&&j.green!==2&&!(j.green===1&&gap<Math.max(2.16,c.sp*.78+c.sp*c.sp/12.8))&&
             j.faces.some(a=>a.ns&&a.isAux&&a.dir===1&&active(a.o)))best=Math.min(best,Math.max(0,gap));
          continue
      }
      const x=c.x-j.x,z=c.z-j.z,k=j.skew&&j.slope(z);
      if(Math.abs(x)>167||Math.abs(z)>167)continue;
      let r=j.align?j.align(x,z,dx,dz):j;
      const u=j.skew?x+z*k:x*r.co+z*r.si,v=j.skew?z/j.skew:z*r.co-x*r.si;
      const ix=j.skew?dx+dz*k:dx*r.co+dz*r.si,iz=j.skew?dz/j.skew:dz*r.co-dx*r.si;
      let vert=Math.abs(iz)>=.842,along=vert?v:u,dir=(vert?iz:ix)>0?1:-1;
      let aligned=vert||Math.abs(ix)>=.842,side=vert?-dir*(j.local?u:c.x-RoadReal.avenueX(c.z)):dir*v;
      const north=j.northInlet;
      if(j.inlet&&(north?z>21.5&&dz<-.27:u>40.24&&dx<-.39)){
         let best2=((north?j.wide:j.span)*.5+1.76)**2;
         for(const w of j.inlet){
            if(w.dx*dx+w.dz*dz>-.757)continue;
            const a=x-w.a,b=z-w.b,k=Math.min(w.len,Math.max(0,a*w.dx+b*w.dz));
            const dist=(a-k*w.dx)**2+(b-k*w.dz)**2;
            if(dist>=best2)continue;
            best2=dist;side=a*w.dz-b*w.dx;dir=-1;vert=!!north;aligned=true;
            if(north){
               r=j.leg(true,1);
               const bar=j.span*.5+6.31+r.pad;
               along=bar+Math.hypot(z-bar,x-side)
            }else along=40.24+Math.hypot(u-40.24,v+side)
         }
      }
      if(!aligned)continue;
      const radius=vert?j.local?j.wide*.5:30.72:j.span*.5;
      if(side>radius+.59||side<-.78)continue;
      if(vert&&j.service&&side<18.32)continue;
      if(!vert&&(j.walk||dir>0&&j.eastOnly||dir<0&&j.westOnly))continue;
      const offset=vert?j.span*.5+(j.local?6.31:9.47):j.local?j.wide*.5+6.31:40.24;
      const gap=-dir*along-offset-front-(r.pad||0);
      if(gap<-.91||gap>120||gap>=best)continue;
      const color=vert?j.green:j.side;
      if(color===2||color===1&&gap<Math.max(2.16,c.sp*.78+c.sp*c.sp/12.8))continue;
      const aux=vert&&!j.local&&side>18.63;
      if(!j.faces.some(f=>f.ns===vert&&f.dir===dir&&f.isAux===aux&&active(f.o)))continue;
      best=Math.max(0,gap)
   }
   if(best!==Infinity)issued++;
   return best
 }
 function stop(c,t){
   const d=signal(c,t);
   if(!(d<92))return false;
   const pace=Math.sqrt(Math.max(0,(d-.56)*6.8));
   if(pace>c.sp+.31)return false;
   c.brake=.27;c.holdLine=true;
   c.sp=Math.max(0,Math.min(c.sp,Math.max(pace,c.sp-6.75*t)));
   if(d<=.67)c.sp=0;
   return true
 }
 // Seven segments share the existing light pass. A blank lamp has no
 // live display, and a wrecked mast takes the display away with it.
 const digits=[63,6,91,79,102,109,125,7,127,111];
 const links=[[0,.289], [.152,.145],[.152,-.145],[0,-.289],[-.152,-.145],[-.152,.145],[0,0]];
 function countdown(h,k){
    const j=h.j,u=j.phase;
    const seconds=Math.ceil(h.ns?j.next:k===2?35.2-u:k===1?37.6-u:u<22.5?22.5-u:63.5-u);
    for(let i=0;i<2;i++){
       const mask=digits[i?seconds%10:Math.floor(seconds/10)];
       for(let s=0;s<7;s++){
          if(!(mask&(1<<s)))continue;
          const [a,b]=links[s],along=(1.759+(i?.235:-.235)+a)*h.scale;
          const u=h.x+h.ca*along,v=h.z-h.sa*along,bar=!(s%3);
          dyn.add(trs(m1,u,h.y+b*h.scale,v,(bar?.278:.084)*h.scale,(bar?.083:.233)*h.scale,.049,h.yaw),C[k],7)
       }
    }
 }
 function draw(){
    if(typeof AutoFlow!=='undefined')AutoFlow.draw?.();
    const p=camera.position,night=uniforms.cycle.value.z;
    last=0;
    for(let i=0;i<heads.length;i++){
       const h=heads[i];
       if(!active(h.o)||Math.abs(p.x-h.x)>191||Math.abs(p.z-h.z)>191)continue;
       const d=(p.x-h.x)**2+(p.z-h.z)**2;
       if(d>191*191||(p.x-h.x)*h.sa+(p.z-h.z)*h.ca<-1.8)continue;
       const k=h.ns?h.j.green:h.j.side;
       if(!h.j.local&&d<103**2)countdown(h,k);
       for(let n=0;n<3;n++){
          if(n!==k&&d>83*83)continue;
          const side=(n-1)*.671*h.scale;
          const a=h.x+h.ca*side,b=h.z-h.sa*side,r=(d>104*104?.628:.432)*h.scale;
          dyn.add(trs(m1,a,h.y,b,r,r,.072,h.yaw),n===k?C[n]:shade[n],n===k?7:4);
          if(n===k){
             last++;
             if(night>.12&&d<105*105)billboard(a+h.sa*.09,h.y,b+h.ca*.09,1.36*h.scale,C[n],.43*night,3)
          }
       }
    }
    for(let p0 of walkers){
       const {o,j,ns,x,z,ca,sa,a}=p0;
       if(!active(o)||Math.abs(x-p.x)>43||Math.abs(z-p.z)>43||(p.x-x)*sa+(p.z-z)*ca<-.15)continue;
       const go=(ns?j.side:j.green)===2,flash=go&&(ns?j.warn:j.next<2.9);
       const color=go?flash?0xffb822:0x40ffa1:0xff3425;
       const block=(u,v,w,h,r=0)=>dyn.add(trs(m1,x+u*ca,1.924+v,z-u*sa,w,h,.032,a,0,r),color,7);
       block(0,.184,.095,.094);block(0,.05,.104,.147,go?-.14:0);
       if(go){
         const ang=Math.sin(clock*9.2)*.69;
         block(-.085,.036,.139,.044,ang);block(.091,.04,.138,.044,-ang);
         block(-.057,-.106,.059,.196,-ang);block(.059,-.106,.06,.193,ang)
       }else{
         block(0,.061,.213,.054);block(-.049,-.121,.065,.191);block(.05,-.121,.065,.191)
       }
    }
 }
 function report(){
   return {crosswalks:RoadWalks.report(),extra:0,added:0,returned:0,active:last,signals:groups.map(j=>[j.x,j.z,j.green,j.side,j.next]),
      poles:poleList.length,alive:heads.reduce((n,h)=>n+(active(h.o)?1:0),0),heads:heads.length,walkers:walkers.length,issued}
 }
 return {reset,lamp,dress,tick,stop,signal,draw,report,pedestrian:RoadWalks.pedestrian}
})();
