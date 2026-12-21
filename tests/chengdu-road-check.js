// Browser-only fixture loaded by chengdu-drive.mjs.
window.checkRoad=(()=>{
  capturing=true;
  soundOn=false;
  const R=CDRoads;
  const {fine,cell,strip,road,Batch,edgeSpans,merge,height,nearCurve,across,along,dist}=R.qa;
  const motor=s=>s.k>=0&&s.r.kind!=='pedestrian';
  const coord=n=>Math.round(n*100)/100;
  const desc=s=>[s.r.id,s.r.name,s.k,coord(s.off),s.r.lanes,s.half,...s.a.map(coord),...s.b.map(coord)];
  let started=false;
  function init(){
    if(started)return;
    beginGame(false,0,true);closeSheet(false);leaveLook(false);guard.touring=true;guard.nextIn=1020;guard.learn=false;
    started=true;setHour(16.46,true);display(.016)
  }
  function survey(){
    const items=R.axes.filter(s=>s.board!==undefined&&((/人民|蜀都大道/.test(s.r.name)&&s.x<4600)||/天府大道/.test(s.r.name)));
    const data=items.map(desc);
    const points=R.axes.filter(s=>s.r.name.startsWith('蜀都大道人民')).map(desc);
    return {summary:{segments:R.segments.length,tiles:R.tiles.size,boards:data.length,sample:data.slice(0,5)},data,points}
  }
  function photo([,tag,X,Z,direction,Y='0',p='-.302',hour='16.6',style='4',f='0']){
    if(vehicle){
      vehicle.dead=true;
      const i=cars.indexOf(vehicle);if(i>=0)cars.splice(i,1);vehicle=null
    }
    const x=+X,z=+Z,a=+direction,y=+Y;
    setHour(+hour,true);
    Object.assign(player,{x,y,z,a,p:+p,vx:0,vy:0,vz:0,fly:false,swim:false,ground:true});
    if(+style>=0){
      const c=vehicle=addCar(x,z,a,0xeea726,+style,false,false);
      c.y=y;c.sp=0;Tyres.reset(c);driveCam=a;lookFree=2;modeCam=+f;
    }else player.fly=true;
    shadowDirty=true;display(.016);
    for(let i=0;i<230&&R.stats().queued;i++)R.update(camera.position.x,camera.position.z,camera.position.y);
    display(.016);display(.016);
    const s=R.nearest(x,z,y,36,motor)?.s;
    return {tag,x,y,z,a,s:s&&desc(s),stats:R.stats()}
  }
  // Cross the *actual seam* from a through lane to a ramp and back.
  // The first and last 50 m are not teleport targets: the complete leg is
  // steered by throttle and steering alone, with all collisions enabled.
  function forks([,selection='named',edge='lane',limit='100000',offset='0']){
    const key=p=>round(p[0]*10)*1048576+round(p[1]*10);
    const region=/天府立交|人南立交|成渝立交|双桥子立交|成温立交|营门口立交|凤凰山高架|十陵立交|磨子桥|科华南路/;
    const byNode=new Map(),published=new Set();
    function node(p){
      let v=byNode.get(key(p));
      if(!v)byNode.set(key(p),v={incoming:[],outgoing:[]});
      return v
    }
    function add(s){node(s.a).outgoing.push(s);node(s.b).incoming.push(s)}
    for(const s of R.segments)if(motor(s)){
      add(s);
      if(!s.r.oneway)add({...s,a:s.b,b:s.a,co:-s.co,si:-s.si,y:s.y+s.dy,dy:-s.dy})
    }
    const dot=(a,b)=>a.co*b.co+a.si*b.si;
    const compatible=(a,b)=>abs(a.b[2]-b.a[2])<.46&&dot(a,b)>.58;
    function chain(a,reverse){
      const path=[];let d=0,v=a;
      while(v&&d<52&&!path.includes(v)){
        path.push(v);d+=v.len;
        const options=reverse?node(v.a).incoming:node(v.b).outgoing;
        let best=null,score=-9;
        for(const u of options)if(reverse?compatible(u,v):compatible(v,u)){
          const rate=dot(u,v)+(u.r===v.r?.19:0)+(u.r.link===v.r.link?.05:0);
          if(rate>score){score=rate;best=u}
        }
        v=best
      }
      return [reverse?path.reverse():path,d]
    }
    // Drive roughly through the outside lane. Ease towards the local slip
    // road centre where the multiple lanes converge into one.
    function offsetRoute(path,pivot,a,b){
      let u=-pivot,prev=null;
      const sign=a.co*b.si-a.si*b.co>=0?1:-1;
      const out=[],joins=[0];
      if(edge==='blend'){
        let d=-pivot;
        for(let j=0;j<path.length-1;j++){
          d+=path[j].len;
          if(path[j].r.link!==path[j+1].r.link)joins.push(d)
        }
      }
      for(let j=0;j<path.length;j++){
        const s=path[j],next=path[j+1]||s,sub=ceil(s.len/4);
        for(let i=prev?1:0;i<=sub;i++){
          const t=i/sub,d=s.len*t,f=i===sub?.5:0;
          const away=min(1,...joins.map(k=>abs(u+d-k)/22));
          const half=mix(s.half,next.half,f);
          const k=s.r.link?0:((s.r.oneway?sign:1)*min(half-1.5,half*.84)*away);
          const x=s.a[0]+d*s.co-mix(s.si,next.si,f)*k;
          const z=s.a[1]+d*s.si+mix(s.co,next.co,f)*k;
          const point=[x,z,s.y+s.dy*t];
          if(prev){
            const dx=x-prev[0],dz=z-prev[1],len=hypot(dx,dz);
            if(len<.03)continue;
            out.push({r:s.r,a:prev,b:point,len,co:dx/len,si:dz/len,y:prev[2],dy:point[2]-prev[2]})
          }
          prev=point
        }
        u+=s.len
      }
      return out
    }
    const oldTime=[now,sim,driveCam],rows=[],examples=[],summary={edge,selection,candidates:0,total:0,exits:0,merges:0,branches:0,distance:0,steps:0,issues:0,hard:0,grade:0,drift:0};
    try{
      for(const [key,node] of byNode){
        if(!node.incoming.some(s=>s.r.link)&&!node.outgoing.some(s=>s.r.link))continue;
        for(const a of node.incoming)for(const b of node.outgoing){
          if(a.r===b.r||!compatible(a,b)||!a.r.link&&!b.r.link)continue;
          if(selection==='named'&&!region.test(a.r.name+' '+b.r.name))continue;
          if(selection==='high'&&!max(abs(a.a[2]),abs(a.b[2]),abs(b.b[2])))continue;
          if(/^[0-9]/.test(selection)&&!selection.split('+').map(Number).some(id=>a.r.id===id||b.r.id===id))continue;
          const token=key+':'+a.r.id+':'+b.r.id;if(published.has(token))continue;published.add(token);
          const [before,left]=chain(a,true),[after,right]=chain(b,false);
          if(left<10||right<10)continue;
          if(++summary.candidates<=+offset||summary.total>=+limit)continue;
          const path=before.concat(after),route=edge==='lane'||edge==='blend'?offsetRoute(path,left,a,b):path;
          let speed=edge==='slow'?6.5:14.8;
          for(let i=1;i<path.length;i++){
            const s=path[i-1],t=path[i],bend=abs(s.co*t.si-s.si*t.co);
            if(bend>.01)speed=min(speed,sqrt(3.82*min(13,(s.len+t.len)*.5)/bend))
          }
          window.chassisHit=null;window.roadTrace=[];
          const r=driveLeg(route,max(5.6,speed),max(1,left-48),left+48);
          if(window.chassisHit)r.contact=window.chassisHit;
          if(window.roadTrace.length)r.trace=window.roadTrace;
          const hard=r.oops||r.wet||r.locked||r.len<r.goal-1;
          r.route=[a.r.id,a.r.name,b.r.id,b.r.name,...a.b.map(coord)];
          r.speed=coord(speed);
          const issue=hard||r.grade>.48||r.lateral>3.6;
          summary.total++;summary[a.r.link?(b.r.link?'branches':'merges'):'exits']++;
          summary.distance+=r.len;summary.steps+=r.steps;
          summary.grade=max(summary.grade,r.grade);summary.drift=max(summary.drift,r.lateral);
          if(hard)summary.hard++;
          if(issue){summary.issues++;rows.push(r)}
          else if(examples.length<400&&region.test(a.r.name+' '+b.r.name))examples.push(r)
        }
      }
      summary.example=rows[0];
      const whole=selection==='all'&&+limit>=summary.candidates&&!+offset;
      return {summary,rows,examples,failed:!!summary.issues||!summary.total||whole&&summary.total<4345}
    }finally{[now,sim,driveCam]=oldTime}
  }
  function seams(){
    const rows=[];let checked=0;
    for(const s of R.segments){
      if(!motor(s))continue;
      if(abs(s.x-west)>s.len+40&&abs(s.x-east)>s.len+40&&abs(s.z-north)>s.len+40&&abs(s.z-coast)>s.len+40)continue;
      const samples=ceil(s.len/3),lanes=clamp(s.r.lanes,1,13),width=(s.half*2-.68)/lanes;
      const offsets=[0];
      for(let i=0;i<lanes;i++)if(2*i+1!==lanes)offsets.push(width*(i+.5-lanes/2));
      if(s.r.link||s.y||s.dy)offsets.push(-s.half+1.18,s.half-1.18);
      for(let j=0;j<samples;j++)for(const v of offsets){
        const f=(j+.5)/samples,x=s.a[0]+s.co*s.len*f-s.si*v,z=s.a[1]+s.si*s.len*f+s.co*v,y=s.y+s.dy*f;
        if(R.support(x,z,y,.75)!==null)continue;
        const h=contactY(x,z,y),floor=floorAt(x,y,z,.29),o=obAt(x,y+.04,z,.94,1.81,.34);
        checked++;
        if(abs(h-y)>.43||abs(floor-y)>.43||o)rows.push([s.r.id,s.r.name,x,y,z,h,floor,o?.type])
      }
    }
    return {summary:{checked,failures:rows.length,first:rows[0]},rows,failed:!!rows.length}
  }
  function lights(){
    const t=R.traffic,{signals,signalSpeed,signalStreet,facePoint}=R.qa;
    const before=[now,sim,driveCam],rows=[],summary={};
    const east=R.segments.find(s=>s.r.id===16981&&s.b[0]>-1424&&s.b[0]<-1422);
    const cross=R.segments.find(s=>s.r.id===17080&&s.len>20&&s.b[1]<-12942&&s.b[1]>-12945);
    const tunnel=R.segments.find(s=>s.r.id===17059&&s.a[1]>-12934&&s.a[1]<-12930);
    function checked(test,name){if(!test)throw Error(name+' '+JSON.stringify(summary))}
    const s=east,l=signals(s)[0];
    const approach=l.stop-32;
    try{
      sim=0;t.reset();
      checked(east&&cross&&tunnel,'missing approach');
      checked(!signalStreet(tunnel),'underground road receiving a surface light');
      checked(t.qa.create(s,approach),'seed controlled car');
      let c=cars.find(b=>b.metroLane?.s===s);
      checked(!!c,'no NPC car');
      const dt=1/60;
      summary.axes=[l.shift,signals(cross)[0]?.shift];
      summary.stop=l.stop;
      summary.mast=facePoint(s,l,l.edge,0);
      checked(summary.axes[0]===22&&summary.axes[1]===0,'same phase on both streets');
      const t0=sim;
      for(let j=0;j<30*60;j++){
        sim=t0+j*dt;now+=dt;
        const f=c.metroLane;
        if(j%10===0)rows.push([coord(sim),coord(c.sp),f.s.netIndex,coord(f.u),coord(c.x),coord(c.z),coord(c.y)]);
        if(j===12*60){
          summary.stopped=c.sp;
          summary.gap=l.stop-f.u-c.def.d*.5;
          // Recreate the vehicle through the actual fleet pack/apply path
          // while it is waiting, without requiring a second network client.
          c.streetId='cts-check-junction';c.streetFuel=47;
          const wire=FleetNet.pack(c);
          t.reset();FleetNet.apply(wire,true,true);
          c=cars.find(b=>b.streetId===wire[0]);
          summary.recovered=[c?.metroLane?.s?.netIndex,c?.sp];
          summary.expected=s.netIndex;
          checked(c?.metroLane?.s===s&&abs(c.sp)<.15,'lost at transfer')
        }
        if(j===21*60){
          summary.recoveredGap=l.stop-f.u-c.def.d*.5;
          checked(abs(c.sp)<.15&&summary.recoveredGap>.18&&summary.recoveredGap<1.4,'driver ran red after transfer')
        }
        t.qa.advance(c,dt)
      }
      summary.endSpeed=c.sp;
      summary.through=coord(along(s,c.x,c.z)-l.stop);
      summary.gap=coord(summary.gap);summary.recoveredGap=coord(summary.recoveredGap);
      checked(summary.through>31&&c.sp>5&&summary.stopped<.15,'driver failed to clear intersection');
      return {summary,rows}
    }finally{FleetNet.drop('cts-check-junction','cleanup');t.reset();[now,sim,driveCam]=before}
  }
  // At the edge of the older, manually drawn park, the adjacent
  // carriageway may be a different renderer and collision source.
  function portals(){
    const rows=[],spans=[],axis=RoadReal.axis(north);
    for(const r of RoadReal.roads){
      for(let i=1;i<r.pts.length;i++){
        const [x,z]=r.pts[i-1],[u,v]=r.pts[i],d=hypot(u-x,v-z);
        if(d>.4)spans.push({r,x,z,u,v,d,co:(u-x)/d,si:(v-z)/d})
      }
    }
    for(const s of R.segments)if(motor(s)&&!s.inside){
      for(const end of [0,1]){
        const [x,z,y]=end?s.b:s.a;
        if(abs(y)>1.15||!(z===north&&x>west&&x<east||z>north&&z<coast&&(x===west||x===east)))continue;
        const dir=end?1:-1,dx=s.co*dir,dz=s.si*dir;
        if(z===north&&dz<.39||x===west&&dx<.39||x===east&&dx>-.39)continue;
        const old=[];
        for(const b of spans){
          const t=clamp((x-b.x)*b.co+(z-b.z)*b.si,0,b.d),X=b.x+b.co*t,Z=b.z+b.si*t;
          const dot=abs(b.co*dx+b.si*dz),gap=hypot(X-x,Z-z);
          if(dot<.64||gap>72)continue;
          old.push([b.r.id,b.r.name,coord(X),coord(Z),coord(gap),coord(dot),b.r.drive])
        }
        old.sort((a,b)=>a[4]-b[4]);
        const lanes=clamp(s.r.lanes,1,6),tests=[];
        for(let i=0;i<lanes;i++){
          const v=((i+.5)/lanes-.5)*(s.half*2-.54);
          const [X,,Z]=strip(s,s.len*end,v,y);
          let last=y,hits=[],maxSlope=0;
          for(let j=0;j<=36;j++){
            const x=X+dx*j*.5,z=Z+dz*j*.5,h=contactY(x,z,last);
            const ob=obAt(x,h+.07,z,.94,1.68,.5);
            maxSlope=max(maxSlope,abs(h-last));
            if(ob||abs(h-last)>.48)hits.push([j*.5,coord(x),coord(z),coord(h),ob?.type||'slope']);
            last=h
          }
          tests.push([coord(X),coord(Z),hits.length,hits[0],coord(maxSlope)])
        }
        rows.push({i:s.netIndex,id:s.r.id,n:s.r.name,k:s.k,w:s.half,lanes,dir,
          at:[x,z,y,dx,dz].map(coord),old:old.slice(0,2),tests,hits:tests.filter(t=>t[2]).length})
      }
    }
    const bad=rows.filter(r=>r.hits),main=rows.filter(r=>r.old.length&&r.k<=3);
    const meta=RoadReal.nodes.map(p=>[p.id,coord(p.x),coord(p.z)]);
    return {summary:{axis:axis.x,rows:rows.length,links:main.length,blocked:bad.length,
        arterial:main.filter(r=>r.hits).map(r=>[r.i,r.n,r.hits]),meta},rows,meta,failed:!!bad.length||rows.length<55}
  }
  // Use the car's normal throttle, steering, damage and contact solver.
  // The controller changes only the steering target as it crosses the
  // change of source. Include every lane, in its actual travel direction.
  function crossing(){
    const rows=[],bad=[];
    const major=new Set([14865,14866,14869,14870,14860,14872,14871,15047,14873,14882,14883,15045,15046,15372,15373,15181,15121]);
    function run(s,lane,points,speed){
      const route=[];
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz);
        if(len>.06)route.push({a,b,y:a[2],dy:b[2]-a[2],co:dx/len,si:dz/len,len,r:s.r})
      }
      const r=driveLeg(route,speed,2);
      r.lane=lane;r.first=points[0].map(coord);r.last=points.at(-1).map(coord);
      if(r.oops||r.wet||r.locked||r.len<r.goal-1)bad.push([r.id,lane,r.oops||r.len]);
      rows.push(r)
    }
    for(const s of R.segments)if(major.has(s.r.id)){
      for(const end of [0,1]){
        const [x,z,y]=end?s.b:s.a;
        if(!(z===north&&x>west&&x<east||z>north&&z<coast&&(x===west||x===east)))continue;
        const N=clamp(s.r.lanes,1,6),towards=end?1:-1;
        const road=RoadReal.roads.find(r=>r.id===({
          14860:'westpark',14872:'westpark',14871:'jincheng',15047:'jincheng',14873:'jinshang',14882:'t1',14883:'t1',
          15045:'jinyue',15046:'jinyue',15372:'jiaozi',15373:'jiaozi',15121:'huafupark',15181:'jinshang'
        })[s.r.id]);
        let ux=0,uz=1;
        if(road){
          let fit=Infinity;
          for(let i=1;i<road.pts.length;i++){
            const [a,b]=road.pts[i-1],[e,f]=road.pts[i],len=hypot(e-a,f-b);
            const d=min(hypot(a-x,b-z),hypot(e-x,f-z));
            if(len<3||d>=fit)continue;
            const dir=((e-a)*s.co+(f-b)*s.si)*towards<0?-1:1;
            ux=(e-a)/len*dir;uz=(f-b)/len*dir;fit=d
          }
        }
        for(let i=0;i<N;i++){
          const side=(i+.5)/N-.5;
          const axis=[],outside=[];
          let distance=0;
          for(let t=s;t&&distance<41;t=end?t.prev:t.next){
            const d=min(41-distance,t.len);
            for(let j=axis.length?1:0;j<=ceil(d/5);j++){
              const u=t.len*end-towards*(d*j/ceil(d/5));
              const v=side*(2*t.half-.54);
              const [X,,Z]=strip(t,u,v,0);
              axis.push([X,Z,t.y+t.dy*u/t.len])
            }
            distance+=d
          }
          if(axis.length<2)continue;
          const [X,Z]=axis[0];
          for(let u=4;u<48;u+=4){
            const offset=road?ux*u:RoadReal.avenueX(Z+u)-RoadReal.avenueX(Z);
            outside.push([X+offset,Z+uz*u,0])
          }
          const path=axis.reverse().concat(outside);
          run(s,i,end?path:path.reverse(),s.r.id===15045?9.5:13.5)
        }
      }
    }
    // Streets immediately bordering the former reservoir, plus the
    // financial district's underground link under the old survey.
    for(const id of [15514,15515,15524]){
      const road=R.segments.filter(s=>s.r.id===id&&abs(s.x)<140&&abs(s.z+4925)<140);
      if(road.length)run(road[0],0,[road[0].a,...road.map(s=>s.b)],12)
    }
    return {summary:{total:rows.length,metres:rows.reduce((v,r)=>v+r.len,0),maxHeight:max(...rows.map(r=>r.grade)),
      maxLateral:max(...rows.map(r=>r.lateral)),blocked:bad.length,sample:bad.slice(0,4)},rows,bad,
      failed:!!bad.length||rows.length<44}
  }
  // The older central park is a separate survey. Check both ends of the
  // islands that the new street graph cannot bridge without that survey.
  function estate(group){
    const rows=[],bad=[];
    const points=id=>{
      const s=R.segments.filter(t=>t.r.id===abs(id)&&motor(t)),p=[s[0].a,...s.map(t=>t.b)];
      return id<0?p.reverse():p
    };
    function drive(name,speed,...parts){
      const path=[];
      for(const part of parts){
        const q=Number.isInteger(part)?points(part):part;
        for(const p of q){
          const a=path.at(-1);
          if(a&&hypot(p[0]-a[0],p[1]-a[1])<.06)continue;
          path.push(p)
        }
      }
      const route=[];
      for(let i=1;i<path.length;i++){
        const a=path[i-1],b=path[i],dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz);
        route.push({a,b,y:a[2],dy:b[2]-a[2],co:dx/len,si:dz/len,len,r:{id:0,name}})
      }
      window.chassisHit=null;window.roadTrace=[];
      const r=driveLeg(route,speed,2);r.label=name;
      if(window.chassisHit)r.contact=window.chassisHit;
      if(window.roadTrace.length)r.trace=window.roadTrace;
      if(r.oops||r.wet||r.locked||r.len<r.goal-1||r.grade>.61)bad.push(r);
      rows.push(r)
    }
    const routes=[];
    if(group==='kehua'||group==='kehuaFast'){
      const [a,b]=RoadReal.bridges.find(r=>r.id==='kehua').pts;
      const seams=R.surveyed.filter(s=>s.r.id==='kehua'&&(s.a.tip||s.b.tip));
      if(seams.length!==2)bad.push({label:'Missing directional deck joins'});
      const theta=atan2(b[1]-a[1],b[0]-a[0]),co=cos(theta),si=sin(theta);
      function point(u,v){return [a[0]+u*co-v*si,a[1]+u*si+v*co,mix(a[2],b[2],u/hypot(a[0]-b[0],a[1]-b[1]))]}
      for(const dir of [-1,1])for(const [n,local] of [[2.1,1.95],[6,3.80],[10.25,5.65]]){
        // Follow the bend of the approach. Use independent waypoints on
        // the two-lane road, the widening throat and the old three lanes.
        const path=[[158.67-dir*local,-4927,8.25],[157.55-dir*mix(local,n,.5),-4904,8.25],
          [157.72-dir*mix(local,n,.83),-4891,8.25],point(0,dir*n),point(44,dir*n)];
        if(group==='kehuaFast'){
          // Follow the widened lane instead of aiming across the bend.
          // The middle exit straddles the two approach lanes during its
          // merge. Continue straight to the old bridge's lane centres.
          const lane=[];
          const strips=R.segments.filter(s=>s.butterfly===dir);
          for(let i=0;i<=strips.length;i++){
            const s=strips[min(i,strips.length-1)],u=i===strips.length?s.len:0;
            const w=R.qa.widthAt(s,u),f=clamp((w-3.7)/2.95);
            const v=s.half*mix(local/3.7-1,n/6.65-1,f);
            const [x,y,z]=strip(s,u,v,8.25);lane.push([x,z,y])
          }
          if(!lane.length)throw Error('Missing tapered bridge lane');
          if(dir===1)lane.push(point(44,n));else lane.unshift(point(44,-n));
          drive('蝴蝶桥'+n*dir,25,lane)
        }else drive('蝴蝶桥'+n*dir,13.6,dir===1?path:path.reverse());
        const gap=[];
        for(let k=-85;k<25;k++){
          const [x,z,y]=point(k/20,dir*n);
          if(abs(contactY(x,z,y)-y)>.3)gap.push([coord(x),coord(z),coord(y)])
        }
        routes.push({lane:n*dir,gap:gap.length,first:gap[0]});
        if(gap.length)bad.push({label:'科华缺口 '+(n*dir)+' / '+gap.length})
      }
    }else if(group==='bores'){
      drive('簇马路入城',17,13118,30031);
      drive('簇马路回转',8.9,-30031,-13118,30035,13118);
      drive('新富街出城',17,-16504,30032);
      drive('新富街回转',8.7,30032,30036,-30032,16504);
      drive('丰收路出城',16,-16547,30033);
      drive('丰收路入城',15,-30033,16547,points(16551).slice(0,6));
      drive('黄荆路东',10,-14900,30034,points(-4138).slice(0,5));
      drive('黄荆路西',11,points(4138).slice(-5),-30034,14900)
    }else{
      drive('锦悦东路',12,15073,30021,[[-328,-3470,0]]);
      drive('梓州回转',6.2,15119,30022,15120);
      drive('环廊直行',8.7,15199,15196,30023,15195,15200);
      drive('环廊出西',6.8,15199,points(15196).slice(0,-1),[[566,-4032,1.77],[561,-4028,1.97],[552,-4027,2.29],[490,-4021,4.58]]);
      drive('环廊出东',7.5,15199,15196,[[568,-4013,1.83],[571,-4009,1.64],[575,-4007.5,1.51],[583,-4007,1.22],[628,-4008,.08]]);
      for(const dir of [-1,1])for(const lane of [2,6,10,14]){
        const line=[[490,-4012,4.59],[579.9,-4021.12,1.27],[629.9,-4021.5,.047]].map(([x,z,y])=>[x,z+dir*lane,y]);
        drive('锦城大道'+dir*lane,17,dir===1?line:line.reverse())
      }
      drive('泰宁一路',12,30025,30027,16027);
      drive('国祥街',12,30025,30026,points(-5348).slice(0,5));
      drive('泰治路',12,16028,30029,points(-30028).slice(1));
      drive('金融城东',13,30030);
      drive('地下环廊入口',7,-30025,30024,16011,15176);
      let car;
      try{
        function check(name,id,anchor,other=0){
          const first=R.segments.find(s=>s.r.id===id&&motor(s));
          const c=car=vehicle=addCar(first.x,first.z,atan2(first.co,-first.si),0x2468ab,2,false,false);
          c.y=first.y+first.dy*.5;c.sp=15;Tyres.reset(c);
          const [a,b,feet=0]=anchor;
          const line=RouteLine.path(c,{a,b,feet});
          const roads=[...new Set(line.pts.map(s=>s.road?.id).filter(Boolean))];
          const route={id,name,roads,length:coord(line.dist),points:line.pts.length};
          routes.push(route);
          if(!line.pts.length||other&&!roads.includes(other))bad.push({label:name+' 导航',route});
          const i=cars.indexOf(c);if(i>=0)cars.splice(i,1);c.dead=true;car=vehicle=null
        }
        check('锦悦东路',15073,[-326.23,-3203.34],30021);
        check('锦城大道',15199,[630.4,-4023.06,0],'jincheng');
        check('泰宁一路',30025,[896.07,-4285.28],30030);
        check('金融城东街',30030,[1080,-4285.7],'jinshang')
      }finally{if(car){const i=cars.indexOf(car);if(i>=0)cars.splice(i,1);vehicle=null}}
    }
    return {summary:{total:rows.length,metres:rows.reduce((v,r)=>v+r.len,0),maxHeight:max(...rows.map(r=>r.grade)),
      maxLateral:max(...rows.map(r=>r.lateral)),blocked:bad.length,sample:bad.map(r=>r.label)},rows,bad,routes,failed:!!bad.length}
  }
  function extensions(){
    const rows=[],bad=[];
    const gap=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
    function probe(speed,...ids){
      const path=[];
      for(const id of ids){
        const part=R.segments.filter(s=>s.r.id===id&&s.k>=0);
        if(!part.length)throw Error('Missing '+id);
        if(!path.length){path.push(...part);continue}
        let before=path.length-1,after=0;
        while(before>=0){
          after=part.findIndex(p=>gap(path[before].b,p.a)<.08);
          if(after>=0)break;
          before--
        }
        if(before<0)throw Error('Gap on approach to '+id);
        path.length=before+1;
        path.push(...part.slice(after))
      }
      const t=driveLeg(path,speed,2);t.ids=ids;rows.push(t);
      if(t.oops||t.wet||t.locked||t.len<t.goal-1)bad.push([ids,t.oops||t.len,t.lateral])
    }
    probe(9,13427,13410,13387,30222,30128,13396);
    probe(9,14660,30224,30133,14550);
    probe(8,30128,30037,13386);
    probe(9,19458,30038,19460);
    probe(14,15459,15551,30001,15544);
    probe(15,15612,15544);
    probe(8,14889,30003,30004,30005);
    probe(8,4133,30002,30003,30004);
    probe(14,14882,30006);
    probe(14,30007,14883);
    probe(7.8,14874,30008,30010,30009,14875);
    probe(7.8,14892,14887,30011,30013,30012,14885,14886);
    for(const id of [30011,30012])probe(23,id);
    probe(7,14894,30015,12953);
    probe(7,14901,30014,14924);
    probe(10,19492,30016,19455);
    probe(10,19496,30017,19458);
    probe(5.6,20311,30018,20312);
    probe(5.6,121,30019,120);
    probe(10,911,30020,30117,702);
    const pairs=[
      [14544,14542,30109],[16508,16507,30135],[19613,19614,30136],
      [20363,20379,30141],[20314,20316,30139],[97,96,30113],[89,93,30116],
      [1429,1427,30121],[1435,1434,30119],[703,704,30117],[891,887,30147]
    ];
    for(const [i,[out,back,mid]] of pairs.entries())probe(9.5,out,30200+i*2,mid,30201+i*2,back);
    return {summary:{total:rows.length,metres:rows.reduce((v,r)=>v+r.len,0),maxHeight:max(...rows.map(r=>r.grade)),
      maxLateral:max(...rows.map(r=>r.lateral)),blocked:bad.length,sample:bad.slice(0,5)},rows,bad,failed:!!bad.length||rows.length<32}
  }
  function returns(){
    const rows=[],bad=[];
    // At an old turnback with a new through road there are three
    // incident spans. Choose the actual forward approach, not a
    // synthetic straight leg or the return route in reverse.
    function adjacent(s,before){
      const direct=before?s.prev:s.next;
      if(direct)return direct;
      const p=before?s.a:s.b;
      let best=null,score=.5;
      for(const t of fine.get(cell(p[0],p[1])).ways){
        const q=before?t.b:t.a,d=s.si*t.si+s.co*t.co;
        if(t===s||t.r===s.r||t.r.kind==='pedestrian'||d<score||
           hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])>.04)continue;
        score=d;best=t
      }
      return best
    }
    for(const s of R.segments){
      if(s.k<0||s.r.id<30100||s.r.name!=='回转车道'||s.prev?.r===s.r)continue;
      const path=[];
      let before=0,p=adjacent(s,true);
      while(p&&before<65){path.unshift(p);before+=p.len;p=adjacent(p,true)}
      let b=s,inside=0;
      while(b?.r===s.r){inside+=b.len;path.push(b);b=b.next}
      let after=0;
      b=b||adjacent(path.at(-1),false);
      while(b&&after<65){path.push(b);after+=b.len;b=adjacent(b,false)}
      const speed=s.k===0?14:s.k===3&&s.r.lanes===1?8:11;
      const t=driveLeg(path,speed,max(1,before-58),before+inside+58);
      t.link=s.r.id;t.before=before;t.after=after;rows.push(t);
      if(!before||!after||t.oops||t.wet||t.locked||t.len<t.goal-1)bad.push([t.link,t.oops||t.len,t.lateral])
    }
    // Drive to the pass surface (the mountain tests cover the next 7.6 km).
    const spine=R.axes.filter(s=>s.r.id===556||s.r.id===51202);
    const west=R.axes.filter(s=>s.r.name==='新兴联络路');
    const summit=Longquan.route(true)[0];
    const ends=(a,b)=>hypot(a.b[0]-b.a[0],a.b[1]-b.a[1],a.b[2]-b.a[2]);
    if(!summit||ends(spine.at(-1),{a:[summit.x,summit.z,summit.y]})>.01||
        west.at(-1).b[0]!==5333.5||west.some((s,i)=>i&&ends(west[i-1],s)>.01))throw Error('Missing mountain connections');
    const approach=R.segments.filter(s=>[40256,50001,40257].includes(s.r.id));
    const ordered=[...approach.filter(s=>s.r.id!==40257),...approach.filter(s=>s.r.id===40257)];
    if(!ordered.some(s=>s.a[0]===4485&&s.a[1]===-1030)||ordered.some((s,i)=>i&&ends(ordered[i-1],s)>.01))
      throw Error('Lost memorial access');
    for(const [path,v] of [[spine,8.5],[west,20],[ordered,9]]){
      const t=driveLeg(path,v,3);
      rows.push(t);
      if(t.oops||t.wet||t.locked||t.len<t.goal-1||t.grade>.43)bad.push([t.id,t.oops||t.len,t.lateral])
    }
    return {summary:{total:rows.length,metres:rows.reduce((v,r)=>v+r.len,0),maxHeight:max(...rows.map(r=>r.grade)),
      maxLateral:max(...rows.map(r=>r.lateral)),blocked:bad.length,sample:bad.slice(0,5)},rows,bad,failed:!!bad.length||rows.length<75}
  }
  function handoff(){
    const t=R.traffic,old=[now,sim,driveCam],rows=[],summary=[];
    const id='cts-steer-transfer';
    try{
      const driveSites=R.marks.filter(m=>[1751,1754,1758].includes(m.id)).map(m=>{
        const a=R.drivingSnap(m.x,m.z,m.feet,m.yaw);
        if(!a||!t.qa.next(a.s))throw Error('Missing continuation from '+m.name);
        return [a.s.netIndex,.5]
      });
      for(const [i,side] of [[89183,.875],[95330,5/6],[104439,.75],...driveSites]){
        const s=R.segments[i],u=max(.6,s.len-24),speed=s.k<2?14.8:9.37;
        const item={road:s.r.name,index:i,step:0,yaw:0,transfer:null,passed:false,stopped:0};
        summary.push(item);sim=abs(s.co)>.71?23:0;t.reset();
        if(!t.qa.create(s,u))throw Error('traffic failed to start on '+s.r.name);
        let c=cars.find(b=>b.metroLane?.s===s);
        const [x,y,z]=strip(s,u,t.qa.offset(s,side),s.y+s.dy*u/s.len);
        Object.assign(c,{x,y,z,sp:speed,streetId:id,streetFuel:52});
        Object.assign(c.metroLane,{u,speed,side});
        for(let j=0;j<280;j++){
          sim+=1/60;now+=1/60;
          const {x,z,a}=c;
          if(!item.transfer&&c.metroLane.u>s.len-1.7){
            const wire=FleetNet.pack(c);t.reset();FleetNet.apply(wire,true,true);
            c=cars.find(v=>v.streetId===id);
            if(!c?.metroLane?.s)throw Error('lost traffic owner on '+s.r.name);
            item.transfer=[c.metroLane.s.netIndex,coord(c.metroLane.u),coord(hypot(c.x-x,c.z-z))]
          }
          t.qa.advance(c,1/60);
          const f=c.metroLane;
          item.step=max(item.step,hypot(c.x-x,c.z-z));
          item.yaw=max(item.yaw,abs(ang(a,c.a))*180/PI);
          if(!c.sp)item.stopped++;
          if(f.s!==s)item.passed=true;
          if(j%6===0)rows.push([i,j,f.s.netIndex,coord(c.x),coord(c.y),coord(c.z),coord(c.a),coord(c.sp)])
        }
        item.step=coord(item.step);item.yaw=coord(item.yaw);
        FleetNet.drop(id,'cleanup');t.reset()
      }
      return {summary,rows,failed:summary.some(i=>!i.transfer||!i.passed||i.step>.36||i.yaw>2||i.stopped)}
    }finally{FleetNet.drop(id,'cleanup');t.reset();[now,sim,driveCam]=old}
  }
  function flow([,index='87363',cruise='13',distance='1300']){
    const t=R.traffic,{next}=t.qa,{signalSpeed}=R.qa,speed=+cruise;
    const old=[now,sim,driveCam],seen=new Set(),rows=[],encounters=[];
    const route=[],first=R.segments[+index];
    const state={index:+index,cruise:speed,meters:0,actors:0,peak:0,maxSpeed:0,cap:0,over:0,maxForward:0,closestBirth:1e6,
       maxBrake:0,stopped:0,stuck:0,delay:0,bad:0,fast:0,near:0,contacts:0,firstIssue:null};
    for(let s=first;s&&!route.includes(s)&&state.meters<+distance+12&&route.length<500;){
      route.push(s);state.meters+=s.len;s=next(s)
    }
    function pilot(c,dt,p,steps){
      TrafficLead.update(c);t.tick(dt);
      const pos=along(p.s,c.x,c.z);
      const cap=signalSpeed(c,{s:p.s,u:pos},next);
      let target=min(speed,cap),front=Infinity,trigger=null,active=0;
      const lead=TrafficLead.local;
      if(lead)state.fast++;
      for(const v of cars){
        if(v===c||v.dead||!v.metroLane)continue;
        const b=v.metroLane.s,dx=v.x-c.x,dz=v.z-c.z;
        const gap=hypot(dx,dz),ahead=dx*p.s.co+dz*p.s.si,side=abs(dx*p.s.si-dz*p.s.co);
        if(!seen.has(v)){
          seen.add(v);
          const entry=lead?TrafficLead.sector(lead,v.x,v.z):ahead;
          const sample=[steps,b.netIndex,coord(gap),coord(entry),coord(side),coord(abs(c.y-v.y)),coord(lead?.display||0)];
          encounters.push(sample);
          if(abs(c.y-v.y)<3){
            state.closestBirth=min(state.closestBirth,gap);
            if(lead&&entry>0&&gap<lead.display+9){state.bad++;state.firstIssue??=sample}
          }
        }
        active++;
        state.maxSpeed=max(state.maxSpeed,v.sp*3.6);
        state.cap=max(state.cap,v.metroLane.speed*3.6);
        if(v.sp>v.metroLane.speed+.012||v.metroLane.speed>14.8*1.08+.001)state.over++;
        if(abs(c.y-v.y)>2.2)continue;
        if(gap<17)state.near++;
        if(gap<3.7&&side<1.82)state.contacts++;
        if(lead&&ahead>0&&TrafficLead.visible(v))state.maxForward=max(state.maxForward,ahead);
        if(ahead<0||ahead>135||side>2.42+min(1.15,ahead*.012))continue;
        const gapToBumper=ahead-(c.def.d+v.def.d)*.5;
        const vSpeed=max(0,v.sp*(p.s.co*b.co+p.s.si*b.si));
        const safe=max(0,gapToBumper-4.8);
        const match=safe>0?sqrt(vSpeed*vSpeed+5.2*safe):max(0,vSpeed-1.05);
        if(match<target){target=match;front=gapToBumper;trigger=b.netIndex}
      }
      if(steps%60===0)rows.push([coord(sim),p.s.netIndex,coord(c.x),coord(c.z),coord(c.y),coord(c.sp),
        coord(cap),coord(target),coord(front),trigger,active,t.active,seen.size,coord(c.hull)]);
      state.peak=max(state.peak,active);state.actors=seen.size;
      state.stuck=c.sp<.5?state.stuck+dt:0;
      state.delay=max(state.stuck,state.delay);
      if(c.sp<.5)state.stopped+=dt;
      state.maxBrake=max(state.maxBrake,c.sp-target);
      return target<.1&&c.sp<.5?0:clamp(.095+(target-c.sp)*.43,-.91,1)
    }
    try{
      t.reset();TrafficLead.update(player);sim=0;
      const r=liveLeg({pilot,get stuck(){return state.stuck}},route,speed,4,+distance);
      for(const k in state)if(typeof state[k]==='number')state[k]=coord(state[k]);
      return {summary:{...state,...r},rows,encounters,
        failed:!!(state.bad||state.contacts||state.over||r.oops||r.wet||r.locked||r.len<r.goal-2||!state.actors)}
    }finally{
      t.reset();TrafficLead.update(player);[now,sim,driveCam]=old
    }
  }
  // Exercise the same Atlas canvas and route button used in game. Do not
  // simulate a teleport or inject a route result into the UI.
  function guide([,origin='87363',mode='doors']){
    const prior=[now,sim,driveCam,pin],rows=[],notes=[];
    const start=R.segments[+origin],a=atan2(start.co,-start.si);
    const c=vehicle=addCar(start.x,start.z,a,0x298ece,2,false,false);
    c.y=start.y+start.dy*.5;c.sp=16;Tyres.reset(c);
    const nearest=(p,filter)=>R.nearest(p.a,p.b,p.feet,260,s=>s.r.kind!=='pedestrian'&&(!filter||filter(s)));
    function inspect(d,title){
      const t0=performance.now(),line=RouteLine.path(c,d),last=line.pts.at(-1);
      const cost=performance.now()-t0;
      const label=StreetNav.guide(line,c);
      const path=line.pts.filter((p,i)=>!i||p.road!==line.pts[i-1].road).map(p=>[p.road?.id,p.road?.name,coord(p.y)]);
      const q=nearest(d),dx=last?d.a-last.x:0,dz=last?d.b-last.z:0;
      const gap=last?hypot(dx,dz):-1;
      const blocks=[];
      if(gap>=0){
        const n=max(1,ceil(gap/.68));
        let y=last.y;
        for(let j=0;j<=n;j++){
          const x=last.x+dx*j/n,z=last.z+dz*j/n;
          const h=floorAt(x,y+.28,z,.24),o=obAt(x,h+.055,z,.37,1.78,.29);
          if(o||abs(h-y)>.52||overWater(x,z)&&!R.inTube(x,h,z)&&h<.05)blocks.push([coord(x),coord(z),coord(h),o?.type]);
          y=h
        }
      }
      let walk=null;
      if((mode==='walk'||mode==='aquarium')&&gap>=0){
        const old={...player},inputs=Array.from(pressed);
        try{
          Object.assign(player,{x:last.x,y:last.y+.047,z:last.z,vx:0,vy:0,vz:0,ground:true,fly:false,swim:false,walking:false});
          vehicle=null;c.dead=true;pressed.clear();pressed.add('KeyW');
          let k=0,wet=0,divert=0;
          const guidance=[];
          for(;k<ceil((gap+18)*22)&&hypot(d.a-player.x,d.b-player.z)>1.25;k++){
            sim+=1/60;now+=1/60;
            player.a=atan2(d.a-player.x,player.z-d.b);
            if(k%155===0){
              const g=RouteLine.path(player,d),angle=coord(abs(ang(player.a,atan2(g.dx,-g.dz))));
              if(angle>1.04)divert++;
              guidance.push([coord(hypot(d.a-player.x,d.b-player.z)),angle,g.turn,coord(g.dist)])
            }
            controlHero(1/60);if(player.swim)wet++
          }
          walk={steps:k,divert,guidance,at:[player.x,player.y,player.z].map(coord),wet,missing:coord(hypot(d.a-player.x,d.b-player.z))}
        }finally{
          vehicle=c;c.dead=false;Object.assign(player,old);pressed.clear();for(const code of inputs)pressed.add(code)
        }
      }
      rows.push({title,id:d.id,cost:coord(cost),walk,at:[d.a,d.feet,d.b].map(coord),distance:coord(line.dist),gap:coord(gap),blocks:blocks.length,
        first:blocks[0],last:last&&[last.x,last.y,last.z].map(coord),nearest:q&&q.s.netIndex,path,turn:line.turn,label,
        dx:coord(line.dx),dz:coord(line.dz),startRoad:line.pts[0]?.road?.id})
    }
    function mark(x,z){
      atlasView.center(x,z,2);atlasView.draw();
      if($('mapPick').getAttribute('aria-pressed')!=='true')$('mapPick').click();
      const panel=$('atlasCanvas'),rect=panel.getBoundingClientRect();
      const opt={clientX:rect.left+rect.width*.5,clientY:rect.top+rect.height*.5,pointerId:71,button:0,bubbles:true,cancelable:true};
      panel.dispatchEvent(new PointerEvent('pointerdown',opt));
      panel.dispatchEvent(new PointerEvent('pointerup',opt));
      atlasView.draw();
      const d=AtlasPlaces.site(atlasChoice);
      if(!d?.custom)throw Error('No custom pin at '+x+' / '+z+' gate='+gate+' site='+atlasChoice);
      return d
    }
    try{
      AtlasPlaces.sync();
      if(mode==='aquarium'){
        const d=CDPlaces.marks.find(p=>p.id===1630);
        inspect(d,d.short)
      }else if(mode==='doors'||mode==='click'||mode==='all'||mode==='walk'){
        const targets=CDPlaces.marks.filter(p=>mode==='all'||mode==='walk'||/成都南站|来福士|IFS/.test(p.short));
        for(const d of targets){
          inspect(d,d.short);
          if(mode!=='click')continue;
          openAtlas(d.id);
          const dest=mark(d.a,d.b);
          $('pinBtn').click();
          if(pin!==dest.id||getMapPin()!==dest)throw Error('Custom pin was not committed');
          inspect(dest,'map '+d.short);
          notes.push([d.short,dest.id,gate,dest.a-d.a,dest.b-d.b])
        }
      }else if(mode==='probe'){
        for(const d of CDPlaces.marks.filter(p=>[1606,1607,1608].includes(p.id))){
          const options=R.accessPoints(d.a,d.b,d.feet,445),lanes=new Set(),free=[],blocked=[];
          for(const p of options){
            let h=p.y,b=null;
            const n=max(1,ceil(p.d/.61));
            for(let i=0;i<=n;i++){
              const x=mix(p.x,d.a,i/n),z=mix(p.z,d.b,i/n),y=floorAt(x,h+.28,z,.24);
              const o=obAt(x,y+.055,z,.37,1.78,.29);
              if(o||abs(y-h)>.52||overWater(x,z)&&!R.inTube(x,y,z)&&y<.05){
                b=[coord(x),coord(y),coord(z),o?.type];break
              }
              h=y
            }
            const row=[p.s.netIndex,p.s.r.id,p.s.r.name,coord(p.x),coord(p.y),coord(p.z),coord(p.d),b];
            if(!b&&abs(h-d.feet)<1){
              if(free.length<10){
                const r=RouteLine.path(c,{a:p.x,b:p.z,feet:p.y+.05,yaw:p.a,drivable:true});
                row.push(r.pts.length,coord(r.dist))
              }
              free.push(row)
            }else if(!lanes.has(p.s.r.id)){
              lanes.add(p.s.r.id);blocked.push(row)
            }
          }
          notes.push({title:d.short,count:options.length,free,blocked})
        }
      }else if(mode==='layers'||mode==='layerPhoto'){
        const points=[[-1407.7,-12943.6],[-741.19,-6342.8],[-806,-8785]];
        for(const [x,z] of points){
          openAtlas();const d=mark(x,z),panel=$('mapLevels');
          const options=Array.from(panel.children).map(b=>b.textContent);
          const before=AtlasPlaces.site(atlasChoice);
          notes.push([x,z,before.feet,options]);
          if(mode==='layerPhoto')return {summary:{origin,mode,notes}};
          inspect(d,'高层 '+x);
          if(!panel.hidden&&panel.children.length>1){
            const btn=panel.lastElementChild,b=btn.getBoundingClientRect();
            if(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2)!==btn)
              throw Error('Map layer button is obstructed at '+x+' / '+z);
            btn.click();
            const low=AtlasPlaces.site(atlasChoice);
            inspect(low,'低层 '+x);
            $('pinBtn').click();
            if(pin!==low.id||getMapPin()!==low)throw Error('selected layer was not saved');
            const prior=[c.x,c.z,c.y,c.a];
            c.x=low.a;c.z=low.b;c.y=before.feet;
            sim+=.5;updateSites();notes.at(-1).push(pin===low.id);
            c.y=low.feet;sim+=.5;updateSites();notes.at(-1).push(pin<0);
            [c.x,c.z,c.y,c.a]=prior;RouteLine.reset()
          }else exitAtlas(false)
        }
      }else if(mode==='exits'){
        for(const s of R.axes.filter(s=>s.sign?.turn&&hypot(s.x+759,s.z+6352)<650)){
          c.x=s.x;c.y=s.y+s.dy*.5;c.z=s.z;c.a=atan2(s.co,-s.si);
          const b=R.segments[s.sign.target],t=b.next?.next||b.next||b;
          inspect({a:t.x,b:t.z,feet:t.y+t.dy*.5},s.sign.title);
          rows.at(-1).wanted=b.r.id
        }
      }
      const bad=rows.filter(r=>{
        if(mode==='aquarium'&&!r.path.some(x=>x[0]===50003))return true;
        if(mode==='exits')return !r.path.some(x=>x[0]===r.wanted)||!r.label.includes('驶出');
        if(r.gap<0||r.blocks||abs(r.at[1]-r.last[1])>1.34)return true;
        if(mode==='click'&&r.gap>65)return true;
        if((mode==='walk'||mode==='aquarium')&&(!r.walk||r.walk.wet||r.walk.missing>1.3||r.walk.divert))return true
      }).map(r=>r.title);
      if(mode==='layers'&&notes.some(v=>!v[4]||!v[5]))bad.push('arrival layer');
      if(mode==='exits'&&rows.length<9||mode==='layers'&&rows.length!==6||
         mode==='click'&&rows.length!==6||mode==='walk'&&rows.length<29)bad.push('missing cases');
      return {failed:bad.length,summary:{origin: +origin,mode,count:rows.length,bad,rows:rows.slice(0,7).map(r=>[r.title,r.distance,r.gap,r.blocks,r.turn,r.label,r.startRoad]),notes},rows,notes}
    }finally{
      if(gate==='map'&&mode!=='layerPhoto')exitAtlas(false);
      c.dead=true;const i=cars.indexOf(c);if(i>=0)cars.splice(i,1);
      vehicle=null;[now,sim,driveCam,pin]=prior;RouteLine.reset()
    }
  }
  /* source: driveLeg */
  return function(input){
    try{
      init();
      switch(input[0]){
        case 'survey':return survey();
        case 'forks':return forks(input);
        case 'seams':return seams();
        case 'lights':return lights();
        case 'handoff':return handoff();
        case 'portals':return portals();
        case 'crossing':return crossing();
        case 'financial':case 'bores':case 'kehua':case 'kehuaFast':return estate(input[0]);
        case 'extensions':return extensions();
        case 'expansion':return expansion(input);
        case 'shoreAudit':return shoreAudit();
        case 'eastRoutes':return eastRoutes();
        case 'eastDrive':return eastDrive(input);
        case 'eastGuide':return eastGuide();
        case 'southRoutes':return southRoutes();
        case 'returns':return returns();
        case 'flow':return flow(input);
        case 'guide':return guide(input);
        case 'garage':return checkGarage();
        case 'photo':return photo(input);
        default:throw Error('Unknown road probe '+input[0])
      }
    }catch(e){return {failure:String(e.stack||e)}}
  }
})();
