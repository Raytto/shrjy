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
 let roadGroups=[];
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
          if(Online.active&&(!ZoneNet.owns(x,z)||WalkNet.visibleToPeer(x,z,25)))continue;
          if((x-view.x)**2+(z-view.z)**2>(budget.walkRange+61)**2||(x-view.x)**2+(z-view.z)**2<18**2||shown(x,z,eye)||!empty(x,z)||b&&!openLane({x,z},a,true))continue;
          if(cars.some(c=>!c.dead&&abs(c.y)<2.1&&(x-c.x)**2+(z-c.z)**2<(c.def.d*.5+1.14)**2)||
             crowd.some(n=>!n.seated&&abs(n.y)<2.1&&(x-n.x)**2+(z-n.z)**2<1.43**2))continue;
          if(j.local&&!pavement({x,z},a)||reserved(null,{x,z},a,j.local&&p[i+dir]))continue;
          start={x,z};break
       }
       if(!start)continue;
       if(Online.active?active.length>=23:!idle.length&&born>=23)return false;
       const n=Online.active?WalkNet.borrow(start.x,start.z):idle.pop()||civilian(start.x,start.z);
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
       n.roadWalk=s;active.push(n);
       if(Online.active&&!WalkNet.spawn(n,2))return false;
       counts.assigned++;return true
    }
    return false
 }
 function update(groups,dt){
    roadGroups=groups;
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
       if(n.walkId&&!ZoneNet.local(n.walkId))continue;
       if(!n.walkId&&detached(n)){
          n.roadWalk=null;n.phoneAt=s.phone;active.splice(i,1);counts.away++;continue
       }
       if(held(n)||n.rescuedDown>0){s.ready=false;continue}
       if((s.j!==node||active.length>cap||distance(n,view)>(budget.walkRange+77)**2)&&
          distance(n,view)>34**2&&!shown(n.x,n.z,eye)){
          if(n.walkId){
             if(!WalkNet.visibleToPeer(n.x,n.z,budget.walkRange+38))WalkNet.retire(n);
             continue
          }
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
 // Store a crossing as the map junction plus lane, refuge, direction and
 // remaining signal time. A handover must not restart someone mid-crossing.
 function snapshot(n){
    const s=n.roadWalk,g=s.j.campus?-1-campus.indexOf(s.j):roadGroups.indexOf(s.j);
    const flags=s.col|(s.side>0?4:0)|(s.wide?8:0)|(s.dir>0?16:0)|(s.approach?32:0)|(s.walk?64:0)|(s.i<<7);
    return [g,flags,Math.round(s.speed*100)*1000+Math.round(s.delay*100),Math.round(max(0,s.next-clock)*10),
            s.walk?Math.round(s.run*100)*1000+Math.round(max(0,s.ends-clock)*10):0]
 }
 function restore(n,row){
    const [g,f,v,next,end]=row.slice(22),j=g<0?campus[-g-1]:roadGroups[g];
    if(!j||f<0||f>639||v<0||v>400000||next<0||next>500||end<0||end>400000)return false;
    const side=f&4?1:-1,wide=!!(f&8),col=f&3,i=f>>7;
    let s=n.roadWalk;
    if(!s||s.j!==j||s.side!==side||s.wide!==wide||s.col!==col)s=site(j,side,wide,col);
    if(!s?.path[i])return false;
    Object.assign(s,{i,dir:f&16?1:-1,approach:!!(f&32),walk:!!(f&64),ready:false,phone:n.phoneAt,
         heading:n.a,pace:n.speed,phase:col*1.77,delay:(v%1000)/100,speed:Math.floor(v/1000)/100,
         next:clock+next/10,run:Math.floor(end/1000)/100,ends:clock+(end%1000)/10});
    if(!Object.hasOwn(n,'roadWalk'))Object.defineProperty(n,'roadWalk',{value:null,writable:true,configurable:true});
    n.roadWalk=s;
    if(!active.includes(n))active.push(n);
    if(s.walk)n.phoneAt=-1;
    return true
 }
 function release(n){
    const i=active.indexOf(n);
    if(i>=0)active.splice(i,1);
    n.roadWalk=null
 }
 return {reset,update,pedestrian,report,snapshot,restore,release}
})();
