  function slopes(){
    beginGame(false,0,true);closeSheet(false);leaveLook(false);
    const route=Longquan.route(),G=Longquan.ground;
    const {foot,passZ}=CDTerrain;
    for(const [x,z] of [[-13669,-26936],[12659,-2792],[21600,-1198.2],[foot,passZ]])
      expect(CDTerrain.inBounds(x,z,750),'World boundary clips a Chengdu interchange or G318');
    expect(CDTerrain.plain(-2360,-3004)&&!Peak.occupied(-2360,.01,-3004)&&
       CDTerrain.plain(1690,-906)&&G(1690,-906)===null,'Mountain collision across a real street');
    expect(CDTerrain.plain(0,north-130)&&CDTerrain.plain(0,north-35),'Former lake interrupted the northern road grid');
    expect(!parts.some(o=>o.type==='dam')&&!houses.some(b=>b.name?.includes('七号电站')),'Inactive dam left collision parts');
    for(let z=-4971;z<=-4860;z+=3)for(let x=-99;x<=99;x+=9){
       if(z<north)expect(CDTerrain.plain(x,z),'North strip excluded from the extended map');
       const water=currentAt(x,z);
       expect(water.h<.48&&(!overWater(x,z)||isRiver(x,z)),'Reservoir mask remaining on north approach '+[x,z]);
    }
    for(const z of [-4942,-4917,-4872,-4849.25,-4806]){
       expect(!obAt(0,4,z,.32,1.7),'Invisible retaining wall '+z);
       const hit=scanRay(V(0,24,z),V(0,-1,0),29,false);
       expect(hit.o&&hit.p.y<1.2,'Old water surface remained targetable '+z);
    }
    expect(districts[17].short==='天府一街'&&districts[18].short.includes('南湾')&&!districts.some(d=>d.name.includes('都江堰')),'Old travel destination or shifted IDs');
    warpDistrict(17);expect(hypot(player.x+685.26,player.z+2203.2)<6&&!player.swim&&!obAt(player.x,player.y+.05,player.z,.33,1.7),'Tianfu 1st St arrival');
    movePoint(1);expect(atLongquanView(player)&&districts[lastArrival]?.longquanView,'Lookout shortcut misses the G318 terrace');
    expect(!obAt(player.x,player.y+.05,player.z,.35,1.75)&&!player.swim&&abs(player.y-148)<.12,'Lookout landing inside roof or missing terrace');
    warpDistrict(0);
    for(const [x,z] of [[0,-29900],[-15300,-19800],[18400,-24000]]){
       const hit=scanRay(V(x,4,z),V(0,-1,0),9,false);
       expect(hit.o?.terrain&&abs(hit.d-4)<.002&&abs(hit.p.y)<.002,'Lost plain ray '+[x,z,hit.d]);
       expect(groundAt(x,z)===0&&contactY(x,z,0)===0&&RigRide.surfaceAt(x,z,4)===0,
         'Character, landing surface and wheels disagree '+[x,z]);
       stand(x,.08,z);controlHero(1/60);player.fly=true;controlHero(1/60);
       expect(abs(player.z-z)<.01&&player.y<.1,'Old bounds or dam teleported the player');
       const truck=dispatchSpot(x,z,0,0,1.67);
       expect(truck&&hypot(x-truck[0],z-truck[1])<3&&truck[2]===0,'Dispatch escaped its district');
    }
    expect(CDRoads.onRoad(foot-3,passZ,0)&&Longquan.roadAt(foot+3,passZ)&&
       abs(contactY(foot-1,passZ,0)-contactY(foot+1,passZ,0))<.02,'Oupeng Avenue and G318 ascent no longer meet');
    const launch=riverLaunch(617,-13100);
    expect(launch&&CDRoads.water(...launch)&&overWater(...launch)&&abs(launch[2]+1.2)<.01&&
        abs(currentAt(...launch).h-launch[2])<.01&&abs(groundAt(launch[0],launch[1])+3.65)<.1&&
        hypot(launch[0]-617,launch[1]+13100)<1700,'No navigable channel near the city centre');
    const [X,Z,H,A]=launch;
    expect(overWater(X+sin(A)*3,Z-cos(A)*3)&&overWater(X-sin(A)*3,Z+cos(A)*3)&&
        hullInWater({x:X,z:Z,y:H+.066}),'Boat launch points towards a bank');
    expect(G(441,2015)===null&&G(4336,928)===null&&G(foot,passZ)===0&&abs(Peak.ground(-2395,CDTerrain.westJoin+.01))<.01,
       'Retained hills do not feather into the plain');
    for(const d of [-.2,.2])expect(overWater(226.6,north+d)&&abs(currentAt(226.6,north+d).h+1.2)<.01,
       'Jinjiang seam no longer offers a continuous water level');
    // Pick from the shipped data so a re-indexed tile or a new tunnel will
    // not invalidate the probe. Prefer a covered crossing under a waterway.
    let bore=null;
    for(const s of CDRoads.segments){
       const x=s.x,z=s.z,y=s.y+s.dy*.5,a=atan2(s.co,-s.si);
       if(s.k<0||s.len<10||s.half<4||y>-6.85||!CDRoads.inTube(x,y,z))continue;
       if(bore&&!overWater(x,z))continue;
       if(abs((CDRoads.support(x,z,y,1.35)??999)-y)>.04||obAt(x,y+.08,z,1.67,2.2))continue;
       const pt=dispatchSpot(x,z,y,a,1.67);
       if(!pt||abs(pt[2]-y)>.16||hypot(pt[0]-x,pt[1]-z)>.3)continue;
       bore={x,y,z,a};if(overWater(x,z))break
    }
    expect(bore,'No walkable metro underpass with room for a truck');
    {
       const {x,y,z,a}=bore,[w,d,h]=rideFoot(4);
       stand(x,y+.03,z,a);
       const slot=emptySlot(x,z,{id:4,w,d,h,kind:'ride'},a,true,y);
       expect(!slot.err&&abs(slot.y-y)<.1&&abs(RigRide.surfaceAt(x,z,y+.8)-y)<.1,
         'Vehicle inventory or landing probe located the roof instead of the tunnel');
       viewCamera(.02);diveView();
       expect(CDTerrain.tubeView()&&!riverPanel(player)&&!tide.value.x&&!player.swim,
         'Water or its HUD leaked into a covered road');
       expect(CDTerrain.boom(V(x,y+1.6,z),V(0,1,0),6)<3.98,'Chase camera can leave the tunnel');
       guard.ended='lost';guard.hp=0;rescuePlayer();closeSheet(false);leaveLook(false);
       expect(guard.hp>0&&abs(player.y-y)<.14&&!player.swim,'Respawn changed tunnel level');
    }
    let shoulders=0,overshoot=0,pairs=0;
    for(const p of route)for(const s of [-7.4,0,7.4]){
       const h=G(p.x+s*cos(p.a),p.z+s*sin(p.a));
       shoulders=max(shoulders,abs(h-p.y))
    }
    expect(shoulders<.12,'Lane or shoulder lifted off the pass '+shoulders);
    // Test both slice directions at one metre intervals. Only adjacent
    // hairpins with overlapping grading shoulders must form one slope.
    // Further apart the surveyed ridges and valleys are intentional.
    for(const axis of ['x','z']){
      const ortho=axis==='x'?'z':'x';
      const lo=ceil(min(...route.map(p=>p[axis]))),hi=floor(max(...route.map(p=>p[axis])));
      for(let v=lo;v<=hi;v++){
        const row=[];
        for(let k=1;k<route.length;k++){
           const a=route[k-1],b=route[k];
           if((a[axis]<=v)===(b[axis]<=v))continue;
           const t=(v-a[axis])/(b[axis]-a[axis]);
           row.push([mix(a[ortho],b[ortho],t),mix(a.y,b.y,t)])
        }
        row.sort((a,b)=>a[0]-b[0]);
        for(let k=1;k<row.length;k++){
           const [x,y]=row[k-1],[X,Y]=row[k];
           if(X-x<32||X-x>80)continue;
           for(let u=ceil(x+7);u<X-7;u++){
              const h=axis==='x'?G(v,u):G(u,v);
              overshoot=max(overshoot,h-max(y,Y),min(y,Y)-h)
           }
           pairs++
        }
      }
    }
    expect(pairs>600&&overshoot<.55,'Interior summit between adjacent bends '+[pairs,overshoot]);
    let edge=0,contact=0,samples=0;
    const down=V(0,-1,0);
    for(let j=0;j<70;j++)for(let i=0;i<80;i++){
       const x=west-4-6*i,z=-1090-j*6;
       const h=Peak.ground;
       edge=max(edge,abs(h(x+.001,z)-h(x-.001,z)),abs(h(x,z-.001)-h(x,z+.001)));
       const a=x+.31,b=z+.77,y=h(a,b);
       const hit=Peak.ray(V(a,y+1.55,b),down,7);
       if(hit){samples++;contact=max(contact,abs(hit.y-y))}
    }
    expect(samples===5600&&contact<.001&&edge<.03,'West slope crack or detached collision '+[samples,contact,edge]);
    let road=0;
    for(const [x,z,y] of Peak.road)road=max(road,abs(groundAt(x,z)-y));
    expect(Peak.road.length>100&&road<.03,'West pass pavement lost its grade '+road);
    const mode=modeCam,oldSky={...skyTime};modeCam=0;
    try{
      stand(CDTerrain.right-150,338,CDTerrain.passZ+410,PI*.5);player.p=-.14;draw();
      const range=Horizon.report();
      expect(range.eastVisible&&range.eastFaces>10000&&range.eastNear>0,'Empty eastern horizon');
      expect(Peak.report().slopeDraw===0,'Western slope submitted while looking east');
      stand(-1930,273,-1360,-PI*.5);player.p=-.52;draw();
      const front=Peak.report().slopeDraw;
      expect(front>1000,'Missing western slope');
      player.a=PI*.5;draw();
      expect(Peak.report().slopeDraw===0,'Stale slope range after turning in place');
      player.a=-PI*.5;draw();
      expect(Peak.report().slopeDraw===front,'Slope did not return after turning back');
      stand(CDTerrain.right-114,470,3285,1.98);player.p=-.183;draw();
      expect(Horizon.report().eastVisible,'South end of the ridge vanished');
      // Look almost straight down the join, which is the centre column at
      // zero yaw. Exclude hard surfaces and trees using the green channel.
      const gl=renderer.getContext(),seams=[];
      setHour(14.17,true);
      for(const [x,z] of [[west,1042],[CDTerrain.foot,-1023]]){
        stand(x,150,z);player.p=-1.47;shadowDirty=true;draw();draw();
        const strip=new Uint8Array(4*4*canvas.height),errors=[];
        gl.readPixels(floor(canvas.width/2)-2,0,4,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,strip);
        for(let i=0;i<strip.length;i+=16){
          let grass=true,error=0;
          for(let j=i;j<i+16;j+=4)if(strip[j+1]-strip[j]<6||strip[j+1]-strip[j+2]<18)grass=false;
          if(!grass)continue;
          for(let k=i;k<i+3;k++)error+=abs(strip[k]+strip[k+4]-strip[k+8]-strip[k+12]);
          errors.push(error/6)
        }
        errors.sort((a,b)=>a-b);
        const median=errors[floor(errors.length/2)];
        expect(errors.length>canvas.height*.48&&median<4,'City / hill lawn discontinuity '+[x,errors.length,median]);
        seams.push(median)
      }
      expect(!renderer.info.programs.some(p=>p.diagnostics?.runnable===false),'Range or bay shader failed');
      return {pairs,overshoot,shoulders,edge,samples,road,contact,seams}
    }finally{modeCam=mode;Object.assign(skyTime,oldSky);shadowDirty=reflectDirty=true}
  }
