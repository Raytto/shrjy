  // Exercise the atlas and real travel controls, including preview -> travel,
  // level-specific search, lane-based directions, streaming and moving traffic.
  function chengdu(){
    beginGame(false,0,true);closeSheet(false);leaveLook(false);guard.nextIn=240;guard.learn=false;
    AtlasPlaces.sync();draw();
    const R=CDRoads,P=AtlasPlaces;
    expect(R.stats().tiles>3400&&R.segments.length>203500&&R.marks.length===25,'Missing city data');
    expect(R.brtStops.length===29&&R.brtStops.every(b=>b.pts.length===9&&b.pts.every(p=>Number.isFinite(p.x+p.z+p.y+p.w))),'Incomplete Second Ring shelters');
    function carRoutes(){
    const start=CDRoads.axes.find(s=>s.r.id===14884&&s.x<-2240),marks=[1600,1601,1602,1603,1604,1605,1606,1607,1608,1609,1700,1701,1702,1703,1704,1705,1706,1707,1708,1709,1710,1711,1751,1752,1753,1754,1755,1756,1757,1758,1759,1760,1761,1762,1763],routes=[],c=vehicle=addCar(player.x,player.z,0,0xffcc00,0,false,false);
    try{
      for(let id of marks){const m=AtlasPlaces.site(id),r=RouteLine.path(c,m);routes.push([id,r.dist|0,r.pts.length,r.pts.filter(p=>p.y>4).length,r.pts.filter(p=>p.y< -4).length])}
      for(let p of [start,CDRoads.surveyed.find(s=>s.r.id==='ring'&&s.x>0&&s.co>0)]){let g=CDRoads.axes.find(s=>s.r.id===15159&&s.x>1210);Object.assign(c,{x:p.x,y:p.y+p.dy*.5,z:p.z,a:atan2(p.co,-p.si)});
      let r=RouteLine.path(c,{a:g.x,b:g.z,feet:g.y+g.dy*.5});routes.push(['south',r.dist|0,r.pts.length,r.pts.filter(p=>p.road?.survey).length])}
    }finally{vehicle=null;c.dead=true;const i=cars.indexOf(c);if(i>=0)cars.splice(i,1)}
    return routes
    }
    const routes=carRoutes();
    for(const [id,distance,points,survey] of routes)expect(distance>950&&points>15&&(id!=='south'||survey>70),'Unsafe route '+[id,distance,points,survey]);
    const pick=(group,id)=>{
      click(document.querySelector('[data-filter="'+group+'"]'));
      click(document.querySelector('[data-site="'+id+'"]'));
      expect(atlasChoice===id&&$('placeTitle').textContent===P.site(id).name,'Wrong atlas choice '+id)
    };
    const loadView=()=>{
      draw();
      for(let i=0;i<210&&R.stats().queued;i++)R.update(camera.position.x,camera.position.z,camera.position.y);
      draw();
      const s=R.stats(),resident=s.near+s.mid+s.far;
      expect(!s.queued&&resident<210&&s.bytes<38000000&&s.near>0&&s.mid>0&&s.far>0,'Streaming '+JSON.stringify(s));
      expect(!renderer.info.programs.some(p=>p.diagnostics&&!p.diagnostics.runnable),'Shader failed');
      return resident
    };
    let maxLive=0,crossings=0;
    tap('KeyM');click($('mapOverview'));pick(2,1600);click($('canFly'));
    expect(gate==='photo'&&viewer.index===1600,'Plaza preview');
    maxLive=loadView();click($('postVisit'));
    expect(!gate&&!paused&&hypot(player.x-P.site(1600).a,player.z-P.site(1600).b)<.12,'Plaza travel');
    tap('KeyM');pick(3,1700);click($('pinBtn'));
    expect(!gate&&getMapPin()===P.site(1700),'Interchange pin');
    tap('KeyM');click($('travelBtn'));
    expect(!gate&&player.y>10&&!player.swim,'Interchange landing');
    tap('KeyM');click($('mapSearch'));
    const field=$('roadName'),list=$('roadMatches');
    const find=text=>{field.value=text;field.dispatchEvent(new Event('input'));return Array.from(list.children)};
    for(const [key,name] of [['S3','天府机场高速'],['筑蓉高速','天府机场高速'],['G4215','蓉遵高速'],['G318','沪聂线'],['G76','厦蓉高速'],['G319','成简快速通道']]){
      expect(find(key).some(b=>b.textContent.includes(name)),'Missing highway '+key)
    }
    click(find('S3').find(b=>b.textContent.includes('天府机场高速')&&b.textContent.includes('桥上')));
    const s3=P.site(atlasChoice);
    expect(s3?.custom&&s3.short==='天府机场高速'&&s3.feet>4,'S3 search did not reach a signed deck');
    click($('mapSearch'));
    expect(find('G4202').some(b=>b.textContent.includes('四环路')),'Ring alias not found');
    expect(find('蜀峰468').length>0&&find('339').some(b=>b.textContent.includes('天府熊猫塔'))&&
      find('成都展览馆').some(b=>b.textContent.includes('四川科技馆')),'Alternate landmark search failed');
    click(find('科华南路').find(b=>b.textContent.includes('下穿')));
    const target=P.site(atlasChoice);
    expect(target.custom&&target.feet< -4,'Search did not select the lower level');
    click($('travelBtn'));
    expect(!gate&&player.y< -4&&!player.swim&&!obAt(player.x,player.y+.02,player.z,.32,1.72,.39),'Kehua tunnel landing');
    const oldSim=sim;
    try{
      for(const id of [1700,1707,1702,1704,1603,1751,1754,1757,1758,1700]){
        warpDistrict(id);guard.nextIn=500;
        for(let j=0;j<192;j++){if(j%3===0)sim+=.05;R.traffic.tick(1/60)}
        const live=cars.filter(c=>c.metroLane);
        const moving=live.filter(c=>c.sp>1&&c.trip>1).length;
        expect(live.length===R.traffic.active&&live.length<=20&&moving>=2,'No local traffic or pool leak '+[id,live.length,moving]);
        expect(live.every(c=>Number.isFinite(c.x+c.y+c.z+c.sp)&&abs(contactY(c.x,c.z,c.y)-c.y)<.38),'Traffic left the road at '+id);
        crossings+=moving;maxLive=max(maxLive,loadView())
      }
    }finally{sim=oldSim}
    const before=stats.entered,remaining=guard.nextIn;
    let tourCar;
    for(const m of R.marks){
      tap('KeyM');pick(3,m.id);click(point($('driveHere')).el);
      expect(!gate&&vehicle?.style===4&&abs(vehicle.y-m.feet)<.3&&guard.touring,'Tour launch on incorrect layer '+m.name);
      if(tourCar)expect(tourCar===vehicle,'Duplicate rental after move to '+m.name);
      tourCar=vehicle;countChallenge(guard,60)
    }
    expect(stats.entered===before&&guard.nextIn===remaining&&guard.phase==='ready','Tour changed points or timer');
    tap('KeyM');click(point($('mapTour')).el);click($('atlasClose'));countChallenge(guard,1);
    expect(!guard.touring&&guard.nextIn===remaining-1,'Countdown did not resume');
    tap('KeyM');click($('mapTour'));click($('atlasClose'));tap('KeyJ');
    expect(!guard.touring&&playing(guard),'Start challenge from tour');
    return {routes:routes.length,maxLive,tiles:R.stats().tiles,crossings,launches:R.marks.length}
  }

  // Roll the game's actual tyres, suspension and chassis along a sequence of
  // centrelines. After the initial placement the controller only supplies
  // steering and throttle. Never snap the car back to the expected deck.
  function citydrive(){
    beginGame(false,0,true);closeSheet(false);leaveLook(false);guard.nextIn=240;guard.learn=false;
    const oldTime=[now,sim,driveCam];
    function driveLeg(route,speed=14,start=4,end=Infinity){
     const ends=[];
     let meters=0;for(const s of route){meters+=s.len;ends.push(meters)}
     function at(d){
       let l=0,h=ends.length-1;while(l<h){let q=(l+h)>>1;if(ends[q]>=d)h=q;else l=q+1}let i=l;let s=route[i];
       const u=clamp(s.len+d-ends[i],0,s.len);
       return {s,i,x:s.a[0]+s.co*u,z:s.a[1]+s.si*u,y:s.y+s.dy*u/s.len}
     }
     let p=at(start),target=at(start+7);
     const a=atan2(target.x-p.x,p.z-target.z),dt=1/60;
     const c=vehicle=addCar(p.x,p.z,a,0x317fa8,0,false,false);
     driveCam=a;c.sp=speed;c.y=p.y;Tyres.reset(c);
     const goal=min(end,meters-(meters<16?.6:5));
     let worst=0,height=0,wet=0,locked=0,oops='',highest=-100,lowest=100,steps=0,d=start;
     try{
       for(;steps<ceil((goal-start)/speed*78)+100&&d<goal;steps++){
         let value=1e5,progress=0;
         for(let j=max(0,p.i-2);j<min(route.length,p.i+5);j++){
           const s=route[j],u=clamp((c.x-s.a[0])*s.co+(c.z-s.a[1])*s.si,0,s.len);
           const d2=(c.x-s.a[0]-s.co*u)**2+(c.z-s.a[1]-s.si*u)**2;
           if(d2<value){value=d2;progress=ends[j]-s.len+u}
         }
         worst=max(worst,sqrt(value));d=progress;p=at(d);
         highest=max(highest,c.y);lowest=min(lowest,c.y);height=max(height,abs(p.y-c.y));
         if(carWater(c))wet++;
         if(c.locked>0)locked++;
         if(sqrt(value)>5||abs(p.y-c.y)>1.25||c.hull<c.hullMax-.1||c.sp<1.6){
            let hit=chassisContact(c,c.x,c.z,sin(c.a),cos(c.a),c.def.d*.5-c.def.w*.37,c.a);
            oops=[round(c.x),round(c.z),c.y.toFixed(2),p.y.toFixed(2),p.s.r.id,c.sp.toFixed(1),round(c.hull),hit?.o?.type,hit?.o?.via];break
         }
         const lead=clamp(.7*speed,6.7,13.4), aim=at(d+lead),delta=atan2(aim.x-c.x,c.z-aim.z)-c.a;
         const safe=min(atan2((2.082-.031*speed)*.99*c.def.axle,speed)+.043,atan2(c.def.axle*c.def.mu*10.3,speed**2)+.101);
         const steer=clamp(2.43*c.def.axle*sin(delta)/(safe*lead),-1,1),gas=clamp(.095+(speed-c.sp)*.43,-.75,1);
         sim+=dt;now+=dt;stepRoadCar(c,dt,true,0,{steer,gas})
       }
       return {meters,road:route[0].r.name,id:route[0].r.id,len:round(d-start),goal:round(goal-start),steps,low:round(lowest*10)/10,high:round(highest*10)/10,lateral:round(worst*100)/100,grade:round(height*100)/100,wet,locked,oops}
     }finally{c.dead=true;vehicle=null;const i=cars.indexOf(c);if(i>=0)cars.splice(i,1)}
    }
    function loops(){
     const out=[],key=p=>round(p[0]*100)*10000000+round(p[1]*100);
     for(const ring of [2,3,4]){
      // 15461 is a parallel branch at South Third Ring section 4.
      const lanes=CDRoads.axes.concat(CDRoads.surveyed).filter(s=>!s.r.link&&(
        ring===2?s.r.name==='二环高架路':ring===3?s.r.kind==='trunk'&&s.r.name.includes('三环路')&&s.r.id!==15461:
        s.r.kind==='motorway'&&/^四环路[东西南北]段$/.test(s.r.name)));
      const map=new Map(lanes.map(s=>[key(s.a),s]));
      const done=new Set();
      for(const start of lanes){
        if(done.has(start))continue;
        let p=start;const route=[];
        while(p&&!done.has(p)){route.push(p);done.add(p);p=map.get(key(p.b))}
        out.push({route,segmentCount:route.length,closed:p===start,seam:route.findIndex(s=>s.r.survey),gap:p?null:route.at(-1).b})
      }
     }
     return out
    }
    function selectedWay(id){
      const path=CDRoads.segments.filter(s=>s.k>=0&&s.r.id===id);
      if(id===14865){
        // Enter the new Tianfu Avenue from 42 m inside the original hand-built district.
        const p=path[0],len=42;
        path.unshift({...p,a:[p.a[0]-p.co*len,p.a[1]-p.si*len,0],b:p.a,len,y:0,dy:0});
      }
      return path
    }
    function tryLinks(){
      const chains=[],selected=/天府立交|人南立交|双桥子立交|成温立交|营门口立交|凤凰山高架/;
      for(const s of CDRoads.segments){
        if(s.k<0||!s.r.link||s.r.kind==='pedestrian')continue;
        let list=chains.at(-1);
        if(!s.prev||!list||list.at(-1)!==s.prev)chains.push(list=[]);
        list.push(s)
      }
      let arms=0,short=0,trials=0,distance=0,cycles=0,maxY=0,lateral=0;
      const issues=[];
      function test(path,speed,start=2.65){
        const r=driveLeg(path,speed,start);
        if(!(r.goal>0&&r.steps>0&&!r.oops&&!r.wet&&!r.locked&&r.len>=r.goal-1&&r.grade<=.4&&r.lateral<=3.5))issues.push(r);
        trials++;distance+=r.len;cycles+=r.steps;maxY=max(maxY,r.grade);lateral=max(lateral,r.lateral)
      }
      for(const c of chains){
        const r=c[0].r,total=c.reduce((l,s)=>l+s.len,0);
        if(selected.test(r.name))arms++;
        if(total<16){short++;test(c,4.4,.6);continue}
        if(r.id===601||r.id===868){
          // Two slip roads around a triangular island meet one two-way road.
          // Test both directions through the junction, not a forced U-turn.
          const line=CDRoads.segments.filter(s=>s.r.id===(r.id===601?600:869)&&s.k>=0);
          const rev=line.map(s=>({...s,a:s.b,b:s.a,co:-s.co,si:-s.si,y:s.y+s.dy,dy:-s.dy})).reverse();
          const incoming=r.id===601?line:rev,outgoing=r.id===601?rev:line;
          const joins=(a,b)=>hypot(a.b[0]-b.a[0],a.b[1]-b.a[1],a.y+a.dy-b.y)<.05;
          expect(joins(c[0],outgoing[0])&&joins(incoming.at(-1),c[1]),'Disconnected slip roads '+r.id);
          test([c[0],...outgoing],6.29);test([...incoming,...c.slice(1)],6.29);
          continue
        }
        let speed=r.kind==='motorway'?12.7:r.kind==='trunk'?10.2:8.6;
        for(let j=1;j<c.length;j++){
          const a=c[j-1],b=c[j],bend=abs(a.co*b.si-a.si*b.co);
          if(bend>.01)speed=min(speed,sqrt(4.1*(a.len+b.len)*.5/bend))
        }
        test(c,max(5.6,speed))
      }
      expect(!issues.length,'Ramp problem '+issues.length+' '+JSON.stringify(issues.slice(0,5)));
      const added=chains.filter(c=>c[0].r.id>=30000);
      const shortAdded=added.filter(c=>c.reduce((n,s)=>n+s.len,0)<16);
      const southern=added.filter(c=>c[0].r.id>=40000);
      // The east expansion and Xiyuan Avenue replaced eight temporary
      // approaches. Their old network addresses must remain reserved.
      const retired=new Map([[30117,34],[30119,34],[30132,34],[30020,3],[30216,9],[30217,9],[30218,9],[30219,9]]);
      for(const s of CDRoads.segments)if(retired.has(s.r.id)){
        expect(s.k===-2,'Live obsolete ramp '+s.r.id);
        retired.set(s.r.id,retired.get(s.r.id)-1)
      }
      expect([...retired.values()].every(n=>n===0),'Missing retired ramp addresses');
      expect(added.length-southern.length+retired.size===104&&shortAdded.filter(c=>c[0].r.id<40000).length===2,
        'Additional approaches '+[added.length,shortAdded.length]);
      expect(southern.length>=670,'Missing extension ramps '+southern.length);
      expect(chains.length-added.length===2551&&arms===97&&short-shortAdded.length===49&&trials-added.length===2553,
        'Ramp coverage '+[chains.length,arms,short,trials]);
      return {chains:chains.length,southern:southern.length,arms,short,trials,distance,cycles,maxY,lateral}
    }
    const laps=[],trips=[];
    let steps=0,maxHeightError=0;
    function check(r){
      expect(!r.oops&&!r.wet&&!r.locked&&r.len>=r.goal-1&&r.grade<.37&&r.lateral<3.8,'Chassis dropped or blocked '+JSON.stringify(r));
      steps+=r.steps;maxHeightError=max(maxHeightError,r.grade)
    }
    try{
      const rings=loops();
      expect(rings.length===6&&rings.every(l=>l.closed)&&rings.filter(l=>l.seam>=0).length===2,'Ring direction or old-city seam disconnected');
      for(const {seam,route} of rings){
        const start=max(0,seam-12);
        const path=route.slice(start).concat(route.slice(0,start)),length=path.reduce((v,s)=>v+s.len,0);
        const r=driveLeg(path.concat(path.slice(0,6)),18,4,length+5);
        check(r);laps.push(r.len)
      }
      for(const [id,speed] of [[15693,9],[15659,9],[15993,12],[17599,10],[17484,15],[17048,16],[717,16],[15068,16],[15069,16],[14865,20],[15374,17],[206,19],[13623,19],[18349,12]]){
        const r=driveLeg(selectedWay(id),speed);check(r);trips.push(r.len);
        if(id===15068||id===15069)expect(r.len>1980&&r.high< -4,'Kehua tunnel broke through water or ground');
      }
      const total=a=>a.reduce((t,m)=>t+m,0);
      expect(total(laps)>324000&&total(trips)>17000,'City routes truncated');
      return {laps,additionalMetres:total(trips),steps,maxHeightError,ramps:tryLinks()}
    }finally{[now,sim,driveCam]=oldTime}
  }

  // Test the rendered road network AFTER cropping and joining it to the
  // older city. Natural spawning is paused. This checks individual centre
  // points, not the swept width of a turning vehicle (see citydrive).
  function cityclear(){
    beginGame(false,0,true);closeSheet(false);leaveLook(false);
    const blocked=[],gaps=[],seen=new Set();
    let points=0,walk=0,km=0,kmFoot=0;
    for(const s of CDRoads.segments){
      if(s.k<0)continue;
      if(s.r.kind==='pedestrian'){kmFoot+=s.len/1000;walk++;continue}
      km+=s.len/1000;seen.add(s.r.id);
      const n=ceil(s.len/3);
      for(let i=0;i<n;i++){
        const f=(i+.5)/n,x=mix(s.a[0],s.b[0],f),z=mix(s.a[1],s.b[1],f),y=s.y+s.dy*f;
        points++;
        const obstacle=obAt(x,y+.04,z,.87,1.55,.52),h=contactY(x,z,y),p=floorAt(x,y,z,.29);
        if(obstacle&&blocked.length<6)blocked.push([s.r.id,s.r.name,round(x),round(z),y,obstacle.type]);
        if(!(abs(h-y)<=.36&&abs(p-y)<=.36)&&gaps.length<6)gaps.push([s.r.id,s.r.name,round(x),round(z),y,h,p])
      }
    }
    expect(points>2400000&&seen.size>19500&&kmFoot>500&&walk>4500,'City roads or paths missing '+[points,seen.size,kmFoot,walk]);
    expect(!blocked.length,'Obstacle on carriageway '+JSON.stringify(blocked));
    expect(!gaps.length,'Unexpected deck height '+JSON.stringify(gaps));
    // The test deliberately touched every tile. Re-enter the park to retire
    // remote meshes and discard temporary lots before leaving the scenario.
    CDRoads.update(-1400,-13021,14);
    CDRoads.update(player.x,player.z,player.y);
    return {points,lines:seen.size,km:round(km),kmFoot:round(kmFoot)}
  }
