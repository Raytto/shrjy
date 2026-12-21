// Browser-only probe for the uninterrupted long drives. The steering wheel
// and pedals go through inputX/inputY, the normal tyre model and collisions.
// The path is read from the shipped graph. Only the first pose is assigned.
function expansion([,mode='all',requested='70',scenery]){
 const key=p=>p.slice(0,3).join(',');
 const lens=list=>list.reduce((n,s)=>n+s.len,0);
 const routeNames={avenue:/^天府大道南[一二三]?段$/,airport:/^筑蓉高速$/,east:/^成简快速通道$/,ren:/^蓉遵高速$/,west:/^京昆高速$/};
 const results=[],old=[now,sim,driveCam,pad.x,pad.y],speed=+requested;
 const turns=R.axes.filter(s=>s.r.id>=40000&&s.r.name==='回转车道'&&s.prev?.r!==s.r);
 const between=(a,b,r)=>{
    const x=b[0]-a[0],z=b[1]-a[1],len=hypot(x,z);
    return {a,b,r,len,co:x/len,si:z/len,y:a[2],dy:b[2]-a[2],half:7}
 };
 // These urban access roads use the same pedals and suspension, but
 // round two street corners instead of taking a signed motorway ramp.
 function visitor(test){
   const points=[],add=(x,z)=>points.push([x,z,0]);
   function corner(a,b,c){
     for(let j=0;j<=16;j++){
       const t=j/16,u=1-t;add(a[0]*u*u+2*t*u*b[0]+t*t*c[0],a[1]*u*u+2*t*u*b[1]+t*t*c[1])
     }
   }
   let r,mid;
   if(test==='polar'){
     const approach=R.segments.find(s=>s.r.id===50002),loop=R.segments.filter(s=>s.r.id===50003);
     const [x,z]=approach.a,v=1.74,throat=loop[0].a[0],land=z+v,away=z-v;
     r=approach.r;
     const line=t=>x+1.48+.02586*(t-z);
     add(line(5308),5308);
     corner([line(land+16),land+16],[line(land),land],[line(land)+16,land]);
     add(throat-20,land);add(throat,land);
     for(const s of loop.slice(1))add(s.a[0],s.a[1]);
     mid=throat;
     add(throat,away);add(throat-20,away);
     corner([line(away)+16,away],[line(away),away],[line(away-16),away-16]);
     add(line(5052),5052)
   }else{
     const north=test==='westNorth',sign=north?-1:1,side=-sign*1.64;
     r=RoadReal.roads.find(s=>s.id==='west-foot');
     const row=[...r.pts];
     if(north)row.reverse();
     const [x,z]=row[0],Z=row.at(-1)[1],X=x+side,D=16;
     add(-1936,z-3.2);
     corner([X+D,z-2],[X,z-2],[X,z-2+D*sign]);
     for(const p of row.slice(1,-1))add(p[0]+side,p[1]);
     corner([X,Z+2-D*sign],[X,Z+2],[X+D,Z+2]);
     add(-1936,Z+.07)
   }
   const path=points.slice(1).map((p,i)=>between(points[i],p,r)),total=lens(path);
   const half=mid?lens(path.slice(0,points.findIndex(p=>p[0]===mid))):total*.5;
   return {path,startTurn:half-5,endTurn:half+35}
 }
 function circuit(test){
   if(test==='polar'||test==='westNorth'||test==='westSouth')return visitor(test);
   const re=routeNames[test],roads=R.axes.filter(s=>s.r.id>=40000&&!s.r.link&&s.r.oneway&&re.test(s.r.name));
   const start=new Map(roads.map(s=>[key(s.a),s])),end=new Map(roads.map(s=>[key(s.b),s]));
   const turn=turns.find(s=>end.has(key(s.a)));
   if(!turn)throw Error('No turn on '+test);
   const loop=R.axes.filter(s=>s.r===turn.r),out=[],back=[];
   for(let s=end.get(key(turn.a));s;s=end.get(key(s.a))){
     if(out.length>roads.length)throw Error('Cycle on '+test);
     out.unshift(s)
   }
   for(let s=start.get(key(loop.at(-1).b));s;s=start.get(key(s.b))){
     if(back.length>roads.length)throw Error('Cycle on '+test);
     back.push(s)
   }
   if(roads.length!==out.length+back.length||!out.length||!back.length)throw Error('Truncated mainline '+test);
   if(test==='avenue'){
     // Carry both directions through the former coast without warping.
     const lane=(z,offset)=>{
       const x=avenueX(z)+offset;
       return [x,z,deckBrowser(x,z,8)??0]
     };
     for(let z=1876;z>=0;z-=4){
       out.unshift(between(lane(z,-9.72),out[0].a,out[0].r));
       back.push(between(back.at(-1).b,lane(z,9.72),back.at(-1).r))
     }
   }
   return {path:[...out,...loop,...back],startTurn:lens(out),endTurn:lens(out)+lens(loop)}
 }
 function run(test){
   const {path,startTurn,endTurn}=circuit(test),cum=[0];
   for(const s of path)cum.push(cum.at(-1)+s.len);
   const total=cum.at(-1);
   function at(d){
     let l=0,r=path.length;
     while(l+1<r){const m=(l+r)>>1;if(cum[m]<=d)l=m;else r=m}
     const s=path[l],u=clamp(d-cum[l],0,s.len);
     return {s,i:l,x:s.a[0]+u*s.co,z:s.a[1]+u*s.si,y:s.y+u*s.dy/s.len}
   }
   // Limit speed only for actual bends, including the turn at the boundary.
   // Apply the braking envelope backwards in distance, before the apex.
   const cap=new Float32Array(ceil(total/4)+1);
   for(let i=cap.length-1;i>=0;i--){
     const d=i*4,a=at(d-13),b=at(d),c=at(d+13);
     const turn=abs(ang(atan2(b.x-a.x,a.z-b.z),atan2(c.x-b.x,b.z-c.z)));
     cap[i]=min(speed,i+1<cap.length?sqrt(cap[i+1]**2+2*4*5.7):speed,
       d<=14||d>total-14?speed:max(5.9,sqrt(4.9*13/max(.001,turn))))
   }
   const p=at(2),ahead=at(8),yaw=atan2(ahead.x-p.x,p.z-ahead.z),dt=1/60;
   const c=vehicle=addCar(p.x,p.z,yaw,0xe62829,2,false,false);
   driveCam=yaw;c.y=p.y;Tyres.reset(c);
   let d=2,idx=0,wet=0,impacts=0,air=0,peak=0,peakBack=0,fast=0,grade=0,lateral=0,flag='',ticks=0;
   const samples=[],goal=total-35;
   let streamed=0,obstacle=null;
   try{
    for(;ticks<total*5&&d<goal;ticks++){
      let best=Infinity,along=0;
      for(let j=max(0,idx-2);j<min(path.length,idx+7);j++){
        const s=path[j],u=clamp((c.x-s.a[0])*s.co+(c.z-s.a[1])*s.si,0,s.len);
        const value=(c.x-s.a[0]-u*s.co)**2+(c.z-s.a[1]-u*s.si)**2;
        if(value<best){best=value;along=cum[j]+u}
      }
      d=along;
      const current=at(d),v=abs(c.sp),f=c.def;
      // Use the same stream as the moving camera. A bare graph cannot
      // detect signals or lamp posts piercing the deck from underneath.
      if(scenery==='street'&&ticks%24===0){
        R.update(c.x,c.z,c.y+4);streamed++
      }
      idx=current.i;grade=max(grade,abs(c.y-current.y));lateral=max(lateral,sqrt(best));
      if(!c.grounded)air++;
      if(carWater(c))wet++;
      if(c.locked>0)impacts++;
      if(v>55.56)fast+=v*dt;
      if(d<startTurn)peak=max(peak,v);if(d>endTurn)peakBack=max(peakBack,v);
      if(impacts||wet||sqrt(best)>min(4.5,current.s.half-.75)||abs(c.y-current.y)>1.24||c.hull<c.hullMax-.01||ticks>300&&c.sp<1){
        const o=c.lastSolid;
        if(o)obstacle=[o.type,o.roadPiece,o.k,o.x,o.y,o.z,o.h];
        flag=[current.s.r.id,current.s.r.name,c.x,c.z,c.y,current.y,c.sp,c.hull,c.locked,sqrt(best)].map(t=>typeof t==='number'?coord(t):t);
        break
      }
      const look=clamp(3.7+v*.5,6,48),target=at(d+look),angle=atan2(target.x-c.x,c.z-target.z)-c.a;
      const rate=clamp(2.082-.031*v,.91,2.096)*f.steer;
      const lock=min(.624,atan2(rate*f.axle,max(5.9,v))+.043*clamp(v/13),
        atan2(f.axle*f.mu*10.3*(1+f.aero*(v/60)**2),max(5,v*v))+.101);
      const limited=cap[min(cap.length-1,ceil((d+2)/4))];
      pad.x=clamp(2.48*f.axle*sin(angle)/(look*lock),-1,1);
      pad.y=-clamp(.1+(limited-v)*.29,-1,1);
      if(ticks%120===0)samples.push([d,c.x,c.z,c.y,v,pad.x,-pad.y,sqrt(best)].map(coord));
      now+=dt;sim+=dt;
      stepRoadCar(c,dt,true,0)
    }
    const failed=!!flag||d<goal||grade>.65||min(peak,peakBack)<min(speed*.75,50);
    return {test,metres:round(d-2),goal:round(goal-2),turn:round(startTurn),ticks,maxKph:round(peak*3.6),backKph:round(peakBack*3.6),
      above200:round(fast),lateral:coord(lateral),grade:coord(grade),impacts,wet,air,hpLoss:coord(c.hullMax-c.hull),flag,failed,samples,streamed,obstacle};
   }finally{
     pad.x=pad.y=0;c.dead=true;vehicle=null;
     const i=cars.indexOf(c);if(i>=0)cars.splice(i,1)
   }
 }
 try{
   for(const name of mode==='all'?Object.keys(routeNames):mode==='access'?['westNorth','westSouth','polar']:[mode])results.push(run(name));
   return {summary:results.map(({samples,...item})=>item),results,failed:results.some(t=>t.failed)}
 }finally{[now,sim,driveCam,pad.x,pad.y]=old}
}

// Cross the southern and eastern map, approaching both sides of each
// turnaround. Use RouteLine and StreetNav, as seen from the driver seat.
function eastRoutes(){
 const rows=[],bad=[],legs={},tips=[],marks=new Map(R.marks.map(m=>[m.id,m])),atlas=[];
 const spot=s=>({a:s.x,b:s.z,feet:s.y+s.dy*.5+.062,yaw:atan2(s.co,-s.si),drivable:true});
 const edge=s=>s.slice(0,3).join(','),to=new Map(),from=new Map();
 for(const s of R.axes)if(s.r.oneway&&!s.r.link){to.set(edge(s.b),s);from.set(edge(s.a),s)}
 function place(s,back){
   let d=s.len;
   while(d<205){
     const n=back?to.get(edge(s.a)):from.get(edge(s.b));
     if(!n)break;
     s=n;d+=s.len
   }
   return spot(s)
 }
 const swaps=[];
 for(const r of [43734,43735,43736,51212,51222,51242]){
   const u=R.axes.filter(s=>s.r.id===r);
   const a=to.get(edge(u[0].a)),b=from.get(edge(u.at(-1).b));
   if(!a||!b)throw Error('Unpaired turnaround '+r);
   const p='in'+r,q='out'+r;
   marks.set(p,place(a,true));marks.set(q,place(b,false));
   swaps.push([p,q],[p,1752],[1754,q])
 }
 for(const id of [1751,1752,1753,1754,1755,1756,1757,1758,1759,1760,1761,1762,1763]){
   const m=marks.get(id),s=R.drivingSnap(m.a,m.b,m.feet,m.yaw).s;
   const name=R.qa.driverRoad(m.a,m.b,m.feet,m.yaw),where=R.where(m.a,m.b,m.feet,m.yaw);
   atlas.push([id,m.name,m.hint,s.r.name,s.netIndex,name,where]);
   if(!name||name!==where||!name.includes(R.displayName(s.r.name))||s.r.kind==='pedestrian'||s.r.link)bad.push(['map',id])
 }
 const c=vehicle=addCar(0,0,0,0xe05a12,2,false,false);
 const names=[];
 for(const [query,expected] of [['S3','天府机场高速'],['筑蓉高速','天府机场高速'],['天府机场高速','天府机场高速'],
    ['G4215','蓉遵高速'],['成仁高速','蓉遵高速'],['G318','沪聂线'],['成简快速通道','成简快速通道']]){
    const hit=StreetFinder.matches(query,c,[])[0];
    names.push([query,hit?.name]);
    if(hit?.name!==expected||!hit.segments?.length)bad.push(['search',query])
 }
 const position=p=>{c.x=p.a;c.z=p.b;c.y=p.feet;c.a=p.yaw;c.sp=20;Tyres.reset(c)};
 function inspect(a,b){
   const p=marks.get(a),q=marks.get(b);
   position(p);
   const plan=RouteLine.path(c,q),path=plan.pts,tip=path.at(-1),direct=hypot(p.a-q.a,p.b-q.b);
   const gap=tip?hypot(tip.x-q.a,tip.z-q.b):-1,rise=tip?abs(tip.y-q.feet):-1;
   const roads=path.map(x=>x.road?.name??'').filter((n,i,all)=>n&&n!==all[i-1]);
   const entry=StreetNav.guide(plan,c),fail=[];
   if(path.length<4||gap<0||gap>3||rise>.55||plan.dist<direct-2)fail.push('endpoint');
   if(!entry)fail.push('no-guide');
   if(String(a).startsWith('in')&&String(b).startsWith('out')&&(!entry.includes('沿回转道掉头')||
       !roads.includes('回转车道')||plan.dist<390))fail.push('missed-turnback');
   let check=0,skew=0,jump=0,vertical=0;
   for(let i=1;i<path.length;i++){
     const x=path[i-1],y=path[i],d=hypot(x.x-y.x,x.z-y.z);
     if(d<.05)continue;
     const yaw=atan2(y.x-x.x,x.z-y.z);
     const h=(x.y+y.y)*.5,s=R.drivingSnap((x.x+y.x)*.5,(x.z+y.z)*.5,h,yaw);
     const key=x.road?.name??'';
     // Hand-surveyed roads inside the park have their own graph.
     if(typeof x.road?.id==='number'&&(!s||s.d>3.4||abs(s.y-h)>.82||
         x.road.oneway&&s.s.r===x.road&&sin(yaw)*s.s.co-cos(yaw)*s.s.si<-.3)){
       if(skew<2)tips.push(['skew',a,b,i,key,x.x,x.z,x.y,d,s?.s?.r?.name,s?.d,s?.y]);
       skew++
     }
     if(abs(y.y-x.y)>max(1,d*.24))jump++;
     vertical=max(vertical,y.y);
     if(!x.road||!y.road||!!x.road.link===!!y.road.link||!path[i+1])continue;
     let j=i-1,length=d;
     while(j>0&&length<55&&!!path[j-1].road?.link===!!x.road.link){
       length+=hypot(path[j-1].x-path[j].x,path[j-1].z-path[j].z);j--
     }
     if(length<12)continue;
     const o=path[j],v=path[j+1],u=clamp(4/hypot(o.x-v.x,o.z-v.z),.05,.45);
     position({a:mix(o.x,v.x,u),b:mix(o.z,v.z,u),feet:mix(o.y,v.y,u)+.04,yaw:atan2(v.x-o.x,o.z-v.z)});
     const run=RouteLine.path(c,q),label=StreetNav.guide(run,c),prompt=run.action?.prompt;
     const k=key+' → '+y.road.name;
     legs[k]??=[label,prompt,run.action?.name,run.action?.side];
     if(!label||!run.pts.length||label==='前方掉头'){
       tips.push(['reroute',a,b,i,round(length),k,round(c.x),round(c.z),label]);fail.push('reroute')
     }
     check++
   }
   if(jump)fail.push('jump');
   if(skew)fail.push('skew');
   if(fail.length)bad.push([a,b,...new Set(fail)]);
   rows.push({a,b,metres:round(plan.dist),direct:round(direct),points:path.length,entry,gap:coord(gap),rise:coord(rise),skew,jump,vertical:coord(vertical),check,roads})
 }
 try{
   for(const [p,q] of swaps)inspect(p,q);
   for(const east of [1758,1759])for(const south of [1751,1752,1753,1754,1755]){
     inspect(south,east);inspect(east,south)
   }
   return {rows,atlas,names,legs,tips,failed:!!bad.length,summary:{total:rows.length,metres:rows.reduce((v,x)=>v+x.metres,0),
      steps:rows.reduce((v,x)=>v+x.points,0),junctions:rows.reduce((v,x)=>v+x.check,0),tipKinds:Object.keys(legs).length,bad:bad.slice(0,12),tips:tips.slice(0,4)}}
 }finally{
   c.dead=true;vehicle=null;
   const i=cars.indexOf(c);if(i>=0)cars.splice(i,1)
 }
}

// Border audit in the actual gameside contact model. Established quay
// roads are two-way. The only open shore exits are the amphibious lane
// and the foot of the lighthouse pier, both firmly on dry ground.
function shoreAudit(){
 const extent=[1e9,1e9,-1e9,-1e9],stats={roads:0,wetRoads:0,probes:0,water:0,deck:0,causeway:0,tube:0,shore:0,maxGrade:0};
 const errors={},examples=[],ends=[],tips=[],bounds=CDTerrain;
 function issue(tag,s,p){
   if((errors[tag]=(errors[tag]||0)+1)<=4)examples.push([tag,s.r.id,s.r.name,s.netIndex,...p.map(coord)])
 }
 function edge(s,p){
   const [x,z]=p;
   extent[0]=min(extent[0],x);extent[1]=min(extent[1],z);
   extent[2]=max(extent[2],x);extent[3]=max(extent[3],z);
   if(!bounds.inBounds(x,z)||bounds.sea(x,z))issue('bounds',s,[x,z])
 }
 for(const s of R.segments){
   if(!motor(s))continue;
   stats.roads++;
   for(const [d,y] of [[0,s.y],[s.len,s.y+s.dy]]){
     for(const v of [-1,1]){
       const [x,,z]=strip(s,d,R.qa.widthAt(s,d)*v,y);edge(s,[x,z])
     }
   }
   if(s.r.id<40000)continue;
   let wet=false;
   const n=ceil(s.len/2);
   for(let j=0;j<=n;j++){
     const u=j/n*s.len,y=s.y+s.dy*j/n,[x,,z]=strip(s,u,0,y);
     const shore=z>seaStart-355,q=fine.get(cell(x,z));
     const water=SouthLakes.has(x,z)||q?.water.some(t=>nearCurve(t,x,z,0));
     if(!shore&&!water)continue;
     if(water){
       if(!wet){stats.wetRoads++;wet=true}
       stats.water++;
       if(y<-.025)stats.tube++;else if(y>.025)stats.deck++;else stats.causeway++
     }
     if(shore)stats.shore++;
     for(const v of [-.88,0,.88]){
       const [X,,Z]=strip(s,u,v,y),h=contactY(X,Z,y,!!v);
       const gap=abs(h-y);
       stats.maxGrade=max(stats.maxGrade,gap);
       if(gap>.42)issue('unsupported',s,[X,Z,y,h]);
       if(carWater({x:X,y:h,z:Z,grounded:true}))issue('wet',s,[X,Z,y,h]);
       stats.probes++
     }
   }
   for(const p of [s.a,s.b]){
     if(p[1]<seaStart-355&&p[0]<21000)continue;
     const [x,z,y]=p,other=fine.get(cell(x,z)).ways.some(v=>v!==s&&motor(v)&&[v.a,v.b].some(t=>
       abs(t[0]-x)+abs(t[1]-z)<.08&&abs(t[2]-y)<.25));
     if(other)continue;
     ends.push([s.r.id,s.r.name,...p.map(coord)]);
     if(s.r.oneway||abs(y)>.1||R.water(x,z))issue('end',s,p)
   }
 }
 stats.maxGrade=coord(stats.maxGrade);
 const old=[now,sim,driveCam,pad.x,pad.y],drives=[];
 function cross(x){
   const c=vehicle=addCar(x,seaStart-109,PI,0xe05a12,2,false,false),dt=1/60;
   c.y=0;driveCam=PI;Tyres.reset(c);
   const lap={x,ticks:0,impact:0,water:null,side:0,hull:0,cross:0};
   try{
     pad.x=0;pad.y=-1;
     for(let i=0;i<840&&c.z<seaStart+30;i++){
       now+=dt;sim+=dt;stepRoadCar(c,dt,true,0);
       lap.ticks++;lap.side=max(lap.side,abs(c.x-x));
       if(c.locked>0)lap.impact++;
       if(c.z>=seaStart-4&&!lap.cross)lap.cross=round(c.sp*3.6);
       if(!lap.water&&carWater(c))lap.water=[c.x,c.z,c.y,c.sp].map(coord)
     }
     lap.hull=coord(c.hullMax-c.hull);lap.end=[c.x,c.z,c.y,c.sp].map(coord);lap.side=coord(lap.side);
     if(!lap.water||lap.water[1]<seaStart||lap.side>.35||lap.impact||lap.hull||c.z<seaStart+29||c.y>=-.4)tips.push(lap);
     drives.push(lap)
   }finally{
     c.dead=true;vehicle=null;
     const i=cars.indexOf(c);if(i>=0)cars.splice(i,1)
   }
 }
 try{
   for(const x of [-532.7,-535.1,-530.3])cross(x);
   const summary={stats,extent:extent.map(coord),ends:ends.length,drives:drives.map(l=>[l.x,l.cross,l.water?.[1],l.end[2]]),errors,
      examples:examples.slice(0,3),tips:tips.slice(0,1)};
   return {summary,errors,examples,ends,tips,drives,failed:!!Object.keys(errors).length||!!tips.length}
 }finally{[now,sim,driveCam,pad.x,pad.y]=old}
}

// Exercise routing through the old survey, at a U-turn with a second
// playable branch, and over the real eastern interchange decks.
function southRoutes(){
 const records=[],failures=[],flow=R.traffic;
 const mark=id=>R.marks.find(m=>m.id===id);
 function spot(x,z,yaw){
   return {a:x,b:z,feet:.06,yaw,drivable:true}
 }
 function inspect(name,p,q,minLength,maxLength,required){
   const c=vehicle=addCar(p.a,p.b,p.yaw,0xe05a12,2,false,false);
   c.y=p.feet;
   try{
     const plan=RouteLine.path(c,q),path=plan.pts;
     const height=path.reduce((v,p)=>max(v,p.y??0),0);
     const roads=path.map(p=>p.road?.name??'').filter((n,i,a)=>n&&a[i-1]!==n);
     const tip=path.at(-1);
     const gap=tip?hypot(tip.x-q.a,tip.z-q.b):1e6;
     const failed=path.length<4||gap>5||plan.dist<minLength||plan.dist>maxLength||!roads.some(n=>required.test(n))||
       name.startsWith('park-')&&!!plan.turn||name==='harbour'&&!plan.turn.includes('掉头');
     const seam=path.filter(p=>abs(p.z-coast)<90&&abs(p.x+530)<60).map(p=>[coord(p.x),coord(p.z),p.road?.id]);
     const item={name,seam,metres:round(plan.dist),points:path.length,gap:coord(gap),peak:coord(height),turn:plan.turn,roads,failed};
     if(failed)failures.push(name);
     records.push(item)
   }finally{
     c.dead=true;vehicle=null;
     const i=cars.indexOf(c);if(i>=0)cars.splice(i,1)
   }
 }
 inspect('park-south',spot(avenueX(0)-9.72,0,PI),mark(1754),15000,16700,/天府大道南二段/);
 inspect('park-north',mark(1752),spot(avenueX(0),0,0),15900,17600,/天府大道南二段/);
 inspect('harbour',spot(-532.7,18777,PI),mark(1755),167,258,/回转车道/);
 inspect('west-north',spot(-2048,224.2,-HPI),spot(-2048,-240,0),570,645,/西岭山脚路/);
 inspect('west-south',spot(-2048,-240,-HPI),spot(-2048,224.2,0),570,645,/西岭山脚路/);
 inspect('polar-in',mark(1755),spot(-210,5188,HPI),12600,17800,/极地公园南侧便道/);
 inspect('polar-out',spot(-210,5188,-HPI),mark(1751),2800,7500,/极地公园南侧便道/);
 inspect('mountain',mark(1751),mark(1757),20300,35000,/沪聂线/);
 inspect('east',mark(1757),mark(1759),3200,21000,/成简快速通道/);
 inspect('airport',mark(1756),mark(1758),12300,41000,/筑蓉高速/);
 const enter=R.drivingSnap(-532.7,18777,0,PI).s;
 const sequence=[];
 let next=enter;
 for(let j=0;j<60&&next;j++){
   if(sequence.at(-1)!==next.r.name)sequence.push(next.r.name);
   if(next.z<18680)break;
   next=flow.qa.next(next)
 }
 if(sequence.includes('海风之门')||!sequence.includes('回转车道')||!next||next.si>0||next.z>=18680)failures.push('npc-turn');
 return {records,sequence,failed:!!failures.length,summary:{failures,sequence,routes:records.map(t=>[t.name,t.metres,t.points,t.peak,t.gap])}}
}

// Browser-only. The car solver uses the live collisions, wheels and road decks.
// Cross the former modelling exclusions and both ends of the park seam.
function eastDrive([,group='restored']){
 const rows=[],bad=[];
 function road(i){return R.segments.filter(s=>s.r.id===i&&s.k>=0)}
 function test(path,speed=12,label=''){
   if(!path.length)throw Error('Missing '+label);
   const t=driveLeg(path,speed,2);
   rows.push({...t,label});
   if(t.oops||t.wet||t.locked||t.len<t.goal-1||t.grade>.64)bad.push([t.id,t.oops||t.len,t.lateral,t.grade])
 }
 function seam(x,z,u,v){
   const len=hypot(u-x,v-z);
   return {r:{id:'eastline',name:'梓州大道'},a:[x,z,0],b:[u,v,0],co:(u-x)/len,si:(v-z)/len,y:0,dy:0,len}
 }
 if(group==='long')for(const i of [51210,51211,51220,51221])test(road(i),18);
 else if(group==='restored'){
   for(const i of [51000,51001,51002,51003,51004,51005,51007,51008,51009,51010,51012,51024,51025,51030,51031])test(road(i));
   test([...road(51020),...road(51022)],12);
   test([...road(51023),...road(51021)],12);
   test([seam(530,1770,529.2,1880),...road(51026),...road(40426)],11,'eastline south');
   test([...road(40438),...road(51027),seam(544,1880,545,1770)],11,'eastline north')
 }else if(group==='local'){
   for(const i of [51200,51201,51203,51213,51214,51226,51227,51228,51229,51230,51231,51232,51240,51241,51249,51262])test(road(i),i===51226||i===51200?6:9)
 }else for(const id of group.split('+'))test(road(+id),10);
 return {rows,failed:!!bad.length,summary:{group,count:rows.length,metres:rows.reduce((d,t)=>d+t.len,0),bad}}
}
function eastGuide(){
 const mark=id=>R.marks.find(m=>m.id===id),rows=[],bad=[];
 const spot=(a,b,yaw,feet=.06)=>({a,b,yaw,feet,drivable:true});
 const park=spot(avenueX(0),0,PI),kart=spot(8145,-11659.5,-HPI,.33),gp=spot(34464,5376,-HPI,8.062);
 const pass=Longquan.route(true),top=pass.at(-4),summit=spot(top.x,top.z,0,top.y+.062);
 const c=vehicle=addCar(0,0,0,0xe05a12,2,false,false);
 function inspect(a,b,name,required){
   Object.assign(c,{x:a.a,z:a.b,y:a.feet,a:a.yaw,sp:16});Tyres.reset(c);
   const plan=RouteLine.path(c,b),p=plan.pts,end=p.at(-1),direct=hypot(a.a-b.a,a.b-b.b);
   const gap=end?hypot(end.x-b.a,end.z-b.b):Infinity;
   const rise=end?abs(end.y-b.feet):Infinity;
   const roads=p.map(r=>r.road?.name||'').filter((n,i,A)=>n&&n!==A[i-1]);
   const guide=StreetNav.guide(plan,c);
   const row={name,metres:round(plan.dist),direct:round(direct),gap:coord(gap),rise:coord(rise),points:p.length,guide,roads};
   rows.push(row);
   if(!guide||p.length<5||gap>3||!(rise<.65)||plan.dist<direct-1||plan.dist>2.4*direct+7400||!roads.some(n=>required.test(n)))bad.push(name)
 }
 try{
   inspect(park,kart,'成洛路 → 卡丁车',/十陵卡丁车入场路/);
   inspect(kart,park,'卡丁车 → 园区',/十陵卡丁车入场路/);
   inspect(park,gp,'成简 → 天府赛道',/天府赛车场入场路/);
   inspect(gp,park,'天府赛道 → 园区',/成简快速通道/);
   inspect(mark(1760),gp,'G76 → 赛道',/龙泉湖/);
   inspect(mark(1757),summit,'龙泉山山脚 → 山泉镇',/龙泉山/);
   inspect(summit,mark(1757),'山泉镇 → 龙泉山山脚',/龙泉山/);
   inspect(park,mark(1761),'园区 → 洛带',/成洛路/);
   inspect(mark(1762),mark(1763),'车城 → 沿山街',/沿山街/);
   inspect(spot(529.3,1670,PI),spot(556.66,3081.4,PI),'梓州大道南行',/梓州大道/);
   inspect(spot(568.83,3087.5,0),spot(539,1670,0),'梓州大道北行',/梓州大道/);
   return {rows,failed:!!bad.length,summary:{bad,paths:rows.map(t=>[t.name,t.metres,t.gap,t.rise])}}
 }finally{
   c.dead=true;vehicle=null;const i=cars.indexOf(c);if(i>=0)cars.splice(i,1)
 }
}
