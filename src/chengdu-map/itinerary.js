// Routing for destinations beyond the park. Reuse the legacy street
// intersections inside the survey and connect the road ends at the seam.
// A new destination grows one reverse shortest-path tree; moving within
// its explored area only has to walk the already settled predecessor chain.
const CDTrip=(()=>{
 let active=false,cache=null,roadCount=0,head,ways,to,from,next,sense,weight,X,Z,Y,oldMap;
 const routeSegs=new Map();
 let driveReach,arcCount=0;
 // The pass already owns a terrain mesh, road guards and a collision
 // heightfield. Use its surveyed line in the graph only. Including the two
 // aprons (outside the timed race) makes the foot a true city junction.
 const passCells=new Map(),passKey=(i,j)=>i*1024+j;
 function passSurvey(){
   const rows=[];
   if(typeof Longquan!=='undefined'&&Longquan.route){
     const points=Longquan.route(true);
     if(points?.length&&hypot(points[0].x-CDTerrain.foot,points[0].z-CDTerrain.passZ)<=.12)
       addPass(rows,points,{id:51999,name:'沪聂线 · 龙泉山',kind:'trunk',oneway:false,width:10,lanes:2})
   }
   if(typeof Peak!=='undefined'&&Peak.road?.length)
     addPass(rows,Peak.road.map(([x,z,y])=>({x,z,y})),{id:63997,name:'西岭盘山路',kind:'tertiary',oneway:false,width:8.1,lanes:2});
   return rows
 }
 function addPass(rows,points,r){
   for(let i=1;i<points.length;i++){
     const p=points[i-1],q=points[i],dx=q.x-p.x,dz=q.z-p.z,len=hypot(dx,dz);
     if(len<.01)continue;
     const s={a:[p.x,p.z,p.y],b:[q.x,q.z,q.y],len,r,k:1,co:dx/len,si:dz/len};
     rows.push(s);
     for(let u=floor(min(p.x,q.x)/64);u<=floor(max(p.x,q.x)/64);u++)
       for(let v=floor(min(p.z,q.z)/64);v<=floor(max(p.z,q.z)/64);v++){
         const key=passKey(u,v);
         if(!passCells.has(key))passCells.set(key,[]);
         passCells.get(key).push(s)
       }
   }
 }
 function passAt(x,z,y){
   if(!passCells.size||!CDTerrain.mountain(x,z)&&!CDTerrain.xiling(x,z))return null;
   const i=floor(x/64),j=floor(z/64);
   let best=175*175,hit=null;
   for(let u=i-2;u<=i+2;u++)for(let v=j-2;v<=j+2;v++){
     const cell=passCells.get(passKey(u,v));if(!cell)continue;
     for(const s of cell){
       const t=clamp(((x-s.a[0])*s.co+(z-s.a[1])*s.si)/s.len);
       const X=s.a[0]+s.co*s.len*t,Z=s.a[1]+s.si*s.len*t,H=mix(s.a[2],s.b[2],t);
       const gap=(x-X)**2+(z-Z)**2,cost=gap+min(100,abs(H-y)*3)**2;
       if(cost<best){best=cost;hit={x:X,z:Z,y:H,d:sqrt(gap),s}}
     }
   }
   return hit
 }
 // The campus supplies surveyed grade-level walks and the bridge deck
 // elevations together. They are foot-only edges, outside the street
 // geometry and traffic wire index. Do not snap parked cars to stairs.
 const paths=[];
 function campusPaths(){
   if(typeof CDPlaces==='undefined')return paths;
   let id=53000;
   for(const area of [...(CDPlaces.extras||[]),CDPlaces.park])for(const points of area?.walkLinks?.()||[]){
     const r={id:id++,name:points.name||'校园步道',width:3.2,kind:'pedestrian'};
     for(let i=1;i<points.length;i++){
       const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz);
       if(len<.1)continue;
       paths.push({a,b,r,len,k:5,co:dx/len,si:dz/len,x:(a[0]+b[0])*.5,z:(a[1]+b[1])*.5})
     }
   }
   return paths
 }
 function campusAt(x,z,y){
   let best=28*28,hit=null;
   for(const s of paths){
     if(abs(s.x-x)>s.len*.5+28||abs(s.z-z)>s.len*.5+28)continue;
     const t=clamp(((x-s.a[0])*s.co+(z-s.a[1])*s.si)/s.len);
     const X=s.a[0]+s.co*s.len*t,Z=s.a[1]+s.si*s.len*t,H=mix(s.a[2],s.b[2],t);
     const gap=(x-X)**2+(z-Z)**2,cost=gap+(H-y)**2*25;
     if(cost<best){best=cost;hit={x:X,z:Z,y:H,d:sqrt(gap),s}}
   }
   return hit
 }
 function setup(old,edges){
   if(active)return;
   const all=CDRoads.segments.concat(CDRoads.surveyed,passSurvey(),campusPaths());
   const walks=typeof CDPlaces==='undefined'?[]:CDPlaces.wen?.walkLinks?.()||[];
   const extra=walks.reduce((n,path)=>n+path.length,0);
   const cap=all.length*2+old.length+extra+16;
   X=new Float32Array(cap);Z=new Float32Array(cap);Y=new Float32Array(cap);
   head=new Int32Array(cap);head.fill(-1);
   const links=all.length*2+edges.length*4+extra*2+8192;
   to=new Int32Array(links);from=new Int32Array(links);next=new Int32Array(links);weight=new Float32Array(links);sense=new Uint8Array(links);ways=new Array(links);
   let v=0,u=0;
   const ix=new Map();
   function vertex(x,z,y){
     // Values are rounded at source to 10 cm horizontally. A coincident
     // centreline at a different height is deliberately a separate node.
     const hash=(round(x*10)*1048576+round(z*10))*128+round(y*2);
     let n=ix.get(hash);if(n!==undefined)return n;
     n=v++;X[n]=x;Z[n]=z;Y[n]=y;ix.set(hash,n);return n
   }
   function arc(a,b,cost,r,tag){
     from[u]=a;to[u]=b;next[u]=head[a];ways[u]=r;weight[u]=cost;sense[u]=tag;head[a]=u++
   }
   oldMap=new Map();
   for(const a of old)oldMap.set(a,vertex(a.x,a.z,0));
   for(const a of old)for(const l of a.out)arc(oldMap.get(l.to),oldMap.get(a),l.cost,l.r,l.exit?1:0);
   const borders=[],landings=new Set();
   for(const s of all){
     if(s.k<0)continue;
     const a=vertex(...s.a),b=vertex(...s.b),r=s.r;
     const cost=s.len*(r.link?1.14:s.k<=1?.94:s.k===2?1:s.k===3?1.045:s.k>=5?1.34:1.12);
     routeSegs.set(s,u);
     arc(b,a,cost,r,r.kind==='pedestrian'?2:0);arc(a,b,cost,r,r.kind==='pedestrian'?2:r.oneway?1:0);
     if(r.id===30023&&s.a[1]===-4018.9){borders.push(a);landings.add(a)}
     if(s.inside&&s.a[2]===0&&(!s.prev||s.b[2]!==0||s.j0))borders.push(a);
     if(s.inside&&s.b[2]===0&&(!s.next||s.a[2]!==0||s.j1))borders.push(b);
     if(s.a[1]===north||s.a[0]===east||s.a[0]===west||s.a[1]===coast)borders.push(a);
     if(s.b[1]===north||s.b[0]===east||s.b[0]===west||s.b[1]===coast)borders.push(b)
   }
   for(const [a,b,r,directed] of CDRoads.slipJoins){
     const u=vertex(...a),v=vertex(...b),cost=hypot(a[0]-b[0],a[1]-b[1])+.12;
     // The tree grows backwards. A mid-block junction on a one-way
     // carriageway is still walkable in both directions.
     if(u!==v){arc(u,v,cost,r,directed?1:0);arc(v,u,cost,r,0)}
   }
   // Ground-level approaches between the Wenweng footbridge stairs and
   // the adjoining pavements. Never create a drivable edge, lane or deck.
   for(const [i,path] of walks.entries()){
     const r={id:52900+i,name:'文翁路人行天桥',kind:'pedestrian'};
     for(let j=1;j<path.length;j++){
       const p=path[j-1],q=path[j],a=vertex(...p),b=vertex(...q);
       const cost=hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
       if(a!==b){arc(a,b,cost,r,2);arc(b,a,cost,r,2)}
     }
   }
   for(const n of new Set(borders)){
     if(abs(Y[n])>1.1&&!landings.has(n))continue;
     let best=46,join=-1;
     for(const o of old)if(o.main){
       const d=hypot(o.x-X[n],o.z-Z[n]);if(d<best){best=d;join=oldMap.get(o)}
     }
     if(join>=0&&join!==n){
       arc(join,n,best+.04,null,0);arc(n,join,best+.04,null,0)
     }
   }
   if(u>links||v>cap)throw Error('Road index overflow');
   roadCount=v;arcCount=u;
   // The route tree runs backward. A compact forward pass marks the
   // roads actually enterable by car from the main network. Some park
   // paths have valid pavement but no connection to the city streets.
   driveReach=new Uint8Array(v);
   const out=new Int32Array(v),chain=new Int32Array(u),queue=new Int32Array(v);
   out.fill(-1);
   for(let e=0;e<u;e++)if(!sense[e]){chain[e]=out[to[e]];out[to[e]]=e}
   let size=0;
   for(const [o,n] of oldMap)if(o.main&&!driveReach[n]){driveReach[n]=1;queue[size++]=n}
   for(let j=0;j<size;j++)for(let e=out[queue[j]];e>=0;e=chain[e]){
     const n=from[e];if(driveReach[n])continue;
     driveReach[n]=1;queue[size++]=n
   }
   active=true
 }
 // Check the short walk from the drop-off point to the actual entrance.
 // A nearby upper deck, retaining wall or waterway can make the closest
 // point in a plan view unusable. This runs only when the target changes.
 function streetAccess(target){
   const {a:x,b:z,feet:y=0}=target;
   if(!(target.cityLandmark||target.custom||target.motor||target.hospital)||target.roadStop||
     target.drivable||target.layer||target.swim||abs(y)>1.2||!CDTerrain.plain(x,z))return null;
   function reachable(p){
     const i=routeSegs.get(p.s);
     return i!=null&&(driveReach[to[i]]||!p.s.r.oneway&&driveReach[from[i]])
   }
   // The nearest stop can sit across the Jinjiang. Another spot even
   // a few metres along the same road may line up with the entrance.
   const options=CDRoads.accessPoints(x,z,y,350).filter(reachable);
   for(let i=0;i<min(options.length,384);i++){
     const p=options[i];
     if(walkable(p,target,p.d))return {...p,access:true}
   }
   // A courtyard entrance may need a turn around the building from
   // every street. In that case prefer staying on the same bank. Leave
   // access unset so the HUD never draws a straight line through a wall.
   for(let i=0;i<min(options.length,384);i++){
     const p=options[i],n=max(1,ceil(p.d/2));
     let dry=true;
     for(let j=0;j<=n;j++){
       const a=mix(p.x,x,j/n),b=mix(p.z,z,j/n);
       if(overWater(a,b)&&CDRoads.ground(a,b,.28)<.05){
         dry=false;break
       }
     }
     if(dry)return p
   }
   return options[0]||null
 }
 function walkable(p,target,dist){
   const {a:x,b:z,feet:y=0}=target;
   let h=p.y;
   const n=max(1,ceil(dist/.65));
   for(let j=0;j<=n;j++){
     const X=mix(p.x,x,j/n),Z=mix(p.z,z,j/n);
     const H=floorAt(X,h+.28,Z,.24);
     if(!Number.isFinite(H)||abs(H-h)>.52||obAt(X,H+.055,Z,.37,1.78,.29)||
        H<.05&&overWater(X,Z)&&!CDRoads.inTube(X,H,Z))return false;
     h=H
   }
   return abs(h-y)<1
 }
 function at(x,z,y,nearest,driving=false,playerRef=null,arrival=null){
   const side=CDTerrain.plain(x,z)||CDRoads.inTube(x,y,z)||CDRoads.embeddedStreet(x,z,y);
   const directed=side&&driving&&playerRef&&playerRef===vehicle&&CDRoads.drivingSnap(x,z,y,playerRef.a);
   const level=side&&arrival&&(arrival.layer||arrival.drivable)&&Number.isFinite(arrival.yaw)&&CDRoads.drivingSnap(x,z,y,arrival.yaw);
   const teaStop=driving&&arrival&&abs(y)<1.2&&typeof CDPlaces!=='undefined'&&CDPlaces.park?.teaDropOff?.(x,z);
   const snap=directed||level||teaStop||passAt(x,z,y)||(!driving&&campusAt(x,z,y))||(arrival&&streetAccess(arrival))||CDRoads.surveyedRoad(x,z,y)||
     (side?CDRoads.nearest(x,z,y,227,s=>!driving||s.r.kind!=='pedestrian'):null);
   if(snap){
     const {s}=snap,i=routeSegs.get(s);
     if(i==null)return null;
     const a=to[i],b=to[i+1],len=s.len,t=clamp(((snap.x-X[a])*s.co+(snap.z-Z[a])*s.si)/len);
     return {x:snap.x,z:snap.z,y:snap.y,a,b,len,r:s.r,gap:snap.d,t,access:snap.access,one:driving&&s.r.oneway}
   }
   const q=nearest(playerRef||{x,z});if(!q)return null;
   const {a,b,len,r}=q.edge;
   return {x:q.x,z:q.z,y:0,a:oldMap.get(a),b:oldMap.get(b),len,r,gap:q.gap,t:q.t,one:false}
 }
 // A tap may lie outside the road search radius, on a lake or high up
 // a mountainside. Only on a failed direct route, project it onto the
 // connected directed graph. Include the original park and mountain
 // survey, neither of which is entirely present in the city grid.
 const cabGoals=new WeakMap();
 function cabStops(x,z){
   const out=[];
   if(!active)return out;
   let limit=Infinity;
   for(let e=0;e<arcCount;e++){
     const a=to[e],b=from[e],r=ways[e];
     if(!r||sense[e]||!driveReach[a]||r.kind==='pedestrian'||r.kind==='walk')continue;
     const u=X[a],v=Z[a],dx=X[b]-u,dz=Z[b]-v,L=dx*dx+dz*dz;
     if(L<.05)continue;
     const t=clamp(((x-u)*dx+(z-v)*dz)/L),p=u+t*dx,q=v+t*dz;
     const gap=(p-x)**2+(q-z)**2;
     if(gap>=limit||r.name?.includes('快速公交')||r.name?.includes('公交专用'))continue;
     // Keep one projection per approach, not six samples of a short bend.
     const near=out.findIndex(h=>(h.a-p)**2+(h.b-q)**2<225);
     if(near>=0){
       if(out[near].gap<=gap)continue;
       out.splice(near,1)
     }
     const y=mix(Y[a],Y[b],t),target={a:p,b:q,feet:y,gap};
     cabGoals.set(target,{x:p,z:q,y,a,b,len:sqrt(L),r,gap:sqrt(gap),t,one:!!r.oneway});
     const pos=out.findIndex(h=>h.gap>=gap);
     out.splice(pos<0?out.length:pos,0,target);
     if(out.length>6)out.pop();
     if(out.length===6)limit=out[5].gap
   }
   return out
 }
 function tree(target,veh,nearest){
   const goal=veh&&cabGoals.has(target)?cabGoals.get(target):cache?.target===target&&cache.veh===veh&&cache.goal.access?
     {...cache.goal,one:veh&&cache.goal.r.oneway}:at(target.a,target.b,target.feet??0,nearest,veh,null,target);
   if(!goal)return null;
   const cost=new Float64Array(roadCount),link=new Int32Array(roadCount),closed=new Uint8Array(roadCount),queue=[];
   cost.fill(Infinity);link.fill(-1);
   const offer=(n,d,edge)=>{
     if(closed[n]||d>=cost[n])return;
     cost[n]=d;link[n]=edge;
     let i=queue.length;
     while(i>0){
       const j=(i-1)>>1;if(queue[j].d<=d)break;
       queue[i]=queue[j];i=j
     }
     queue[i]={n,d}
   };
   // The shared endpoint belongs to all incoming streets. A tap right
   // on it should not force a loop around an otherwise one-way block.
   offer(goal.a,goal.t*goal.len,-1);
   const tail=(1-goal.t)*goal.len;
   if(!goal.one||tail<.08)offer(goal.b,tail,-1);
   function grow(a,b){
     while(queue.length&&(!closed[a]||!closed[b])){
       const item=queue[0],end=queue.pop();
       if(queue.length){
         let l=0;
         while(2*l+1<queue.length){
           let j=2*l+1;if(j+1<queue.length&&queue[j+1].d<queue[j].d)j++;
           if(queue[j].d>=end.d)break;
           queue[l]=queue[j];l=j
         }
         queue[l]=end
       }
       const {n,d}=item;if(closed[n])continue;
       closed[n]=1;
       for(let e=head[n];e>=0;e=next[e]){
         if(veh&&sense[e])continue;
         offer(to[e],d+weight[e],e)
       }
     }
   }
   return {target,goal,veh,cost,link,grow}
 }
 // Opposite carriageways can be closer than the ordinary arrival
 // radius. Keep the signed route through the next interchange or U-turn.
 function acrossMedian(p,t){
   if(!(t.drivable||t.roadStop||t.layer)||!Number.isFinite(t.yaw))return false;
   const a=CDRoads.drivingSnap(p.x,p.z,p.y,p.a)?.s;
   if(!a?.r.oneway)return false;
   const b=CDRoads.drivingSnap(t.a,t.b,t.feet??0,t.yaw)?.s;
   return b?.r.oneway&&a.co*b.co+a.si*b.si<-.64
 }
 function path(p,target,old,edges,nearest,veh=p===vehicle&&!p.rig){
   setup(old,edges);
   if(cache?.target!==target||cache?.veh!==veh)cache=tree(target,veh,nearest);
   if(!cache)return null;
   const direct=hypot(p.x-target.a,p.z-target.b),different=abs((target.feet??0)-p.y)>2.4;
   // After getting out of the car the final dashed leg must continue
   // towards the door instead of suggesting a return to the last road.
   if(!veh&&!different&&cache.goal.access&&direct<=cache.goal.gap+24&&walkable(p,target,direct)){
     return {pts:[{x:p.x,z:p.z}],dx:target.a-p.x,dz:target.b-p.z,dist:direct,turn:''}
   }
   const start=at(p.x,p.z,p.y,nearest,veh,p);
   if(!start)return null;
   const {goal,cost,link,grow}=cache;
   let a=start.a,b=start.b;
   const pts=[{x:start.x,z:start.z,y:start.y,road:start.r}];
   function add(x,z,y,r){
     const last=pts[pts.length-1];
     if(abs(x-last.x)+abs(z-last.z)<.15){last.road=r;return}
     pts.push({x,z,y,road:r})
   }
   if(a!==goal.a||b!==goal.b||start.one&&start.t>goal.t){
     if(start.one&&start.t*start.len>=.08)a=b;
     grow(a,b);
     const flip=n=>veh&&abs(ang(p.a,atan2(X[n]-start.x,start.z-Z[n])))>2.35?91:0;
     let n=cost[a]+start.t*start.len+flip(a)<cost[b]+(1-start.t)*start.len+flip(b)?a:b;
     if(!Number.isFinite(cost[n]))return null;
     for(let hops=0;hops<5500;hops++){
       const e=link[n];add(X[n],Z[n],Y[n],e===-1?goal.r:ways[e]);
       if(e===-1)break;
       n=from[e]
     }
   }
   add(goal.x,goal.z,goal.y,goal.r);
   // The park uses one centreline for the whole avenue. The new map has
   // separate directed lanes. Fold the lateral graph connector into the
   // through lane so its 9.7 m offset never becomes a 90° turn instruction.
   for(let i=1;i+2<pts.length;i++){
     const a=pts[i],b=pts[i+1];
     if(a.road||a.z!==coast||b.z!==coast||abs(a.x+531)>30||abs(b.x+531)>30)continue;
     if(b.road?.id==='avenue')b.x=a.x;
     else if(pts[i-1].road?.id!=='avenue')continue;
     pts.splice(i,1)
   }
   if(pts.length<2)return null;
   let dist=0,dx=0,dz=0,turn='',corner=null,action=null,turnMetres=0;
   const lead=veh?clamp(abs(p.sp)*1.3,16,66):9;
   if(start.gap>max(11,start.r.width*.72)){
     dx=start.x-p.x;dz=start.z-p.z;turn=(veh?'驶入 ':'前往 ')+(CDRoads.displayName(start.r.name)||'附近道路')
   }
   for(let i=1;i<pts.length;i++){
     const c=pts[i-1],q=pts[i],u=q.x-c.x,v=q.z-c.z,len=hypot(u,v);
     if(!dx&&!dz&&dist+len>=lead){
       const f=(lead-dist)/len;dx=c.x+f*u-p.x;dz=c.z+f*v-p.z
     }
     dist+=len;
     if(!turn&&dist>6&&i+1<pts.length){
       const r=pts[i+1],U=r.x-q.x,V=r.z-q.z;
       const theta=atan2(u*V-v*U,u*U+v*V);
       const from=c.road,into=q.road;
       if(veh&&from&&into&&Boolean(from.link)!==Boolean(into.link)&&abs(theta)<1.22){
         const sign=into.link?CDRoads.signedTurns.get(into.id):null;
         const side=sign?.turn||(abs(theta)<.039?0:theta>0?1:-1);
         const prompt=into.name==='回转车道'?'沿回转道掉头':
           into.link?(side>0?'靠右驶出':side<0?'靠左驶出':'驶入匝道'):'并入主路';
         const name=into.name==='回转车道'?'':sign?.title||CDRoads.displayName(into.name)||'';
         turn=StreetNav.metres(dist)+' '+prompt;corner=q;turnMetres=dist;
         action={prompt,name,side}
       }else if(abs(theta)>.77&&abs(theta)<2.94){
         turn=StreetNav.metres(dist)+(theta>0?' 右转':' 左转');corner=q;turnMetres=dist
       }
     }
   }
   dist+=start.gap+goal.gap;
   if(!dx&&!dz){dx=target.a-p.x;dz=target.b-p.z}
   if(veh&&abs(ang(p.a,atan2(dx,-dz)))>2.37)turn='前方掉头';
   if(dist>4.6*direct+(different?13500:940)&&start.r?.id!==51999&&goal.r?.id!==51999&&
      start.r?.id!==63997&&goal.r?.id!==63997&&
      !(veh&&start.one&&goal.one&&acrossMedian(p,target)))return null;
   if(veh&&!turn&&goal.gap>12&&dist-goal.gap<105)turn='靠边停车 · 步行 '+StreetNav.metres(goal.gap);
   if(!turn&&goal.r.id===51999&&dist>40)turn='沿沪聂线盘山公路行进 '+StreetNav.metres(dist);
   return {pts,dx,dz,dist,turn,corner,action,turnMetres}
 }
 return {path,acrossMedian,cabStops}
})();
