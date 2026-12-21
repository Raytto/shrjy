// Exercise the real roads, service lanes, underpasses and destructible fixtures.
function checkSolidRoad({draw,expect,stand,tap}) {
  beginGame(false,0,true);closeSheet(false);leaveLook(false);
  const bus=addCar(-875,-3050,0,0x287889,8,false,false),dt=1/60;
  stand(bus.x+3,bus.y,bus.z);board(bus);
  expect(vehicle===bus,'Board a city bus for clearance tests');
  // Isolate fixed geometry from passing traffic in the frozen city.
  const parked=cars.filter(c=>c!==bus&&!c.dead);
  for(const b of parked)b.dead=true;
  const tunnels=viaRoutes.filter(b=>b.route.kind==='tunnel');
  const point=(r,v,u=0)=>({x:r.x+r.co*u-r.si*v,y:r.y+r.grade*u,z:r.z+r.si*u+r.co*v});
  const tick=()=>{sim+=dt;now+=dt;stepRoadCar(bus,dt,true,0)};
  function stage(start,a,sp=0){
    Object.assign(bus,start,{a,sp,turn:0,roll:0,pitch:0,steer:0,vy:0,vx:0,vz:0,spin:0,locked:0,
      grounded:true,slip:0,roadAngle:0,brake:0,wobble:0,brakePitch:0,reverseHold:0});
    bus.susp.fill(0)
  }
  function drive(b,dir){
    const pts=b.route.pts,start=dir>0?pts[0][1]-10:pts.at(-1)[1]+10;
    const end=dir>0?pts.at(-1)[1]+10:pts[0][1]-10;
    const axis=z=>RoadReal.avenueX(z)-dir*7.95;
    stage({x:axis(start),y:0,z:start},atan2(axis(start+14*dir)-axis(start),-14*dir));
    const before=stats.broken;
    let lowest=0,error=0,n=0;
    pressed.add('KeyW');
    while((end-bus.z)*dir>0&&n++<3400){
      const yaw=atan2(axis(bus.z+14*dir)-bus.x,-14*dir);
      const rate=clamp(2.082-.031*abs(bus.sp),.91,2.096)*bus.def.steer;
      pad.x=clamp(2*max(8,bus.sp)/14*sin(ang(bus.a,yaw))/rate,-1,1);
      tick();lowest=min(lowest,bus.y);error=max(error,abs(axis(bus.z)-bus.x));
    }
    pressed.clear();pad.x=0;
    expect(n<3400 && stats.broken===before && lowest<-8 && abs(bus.y)<.06 && error<.35,
      'Follow both grades through '+b.route.id+': '+[n,lowest,bus.y,error]);
    return {route:b.route.id,lowest,error}
  }
  const damaged=[];
  function auditRoad(){
    const counts={},missing=[],unmapped=[];
    for(const o of parts){
      if(o.dead)continue;
      const kind=o.fitting?'stop.'+o.fitting:o.roadPiece||o.streetTag?.kind||(o.roadLow?'verge':null);
      if(!kind)continue;
      counts[kind]=(counts[kind]||0)+1;
      if(!o.draw.length||!(o.solid||o.lowSolid||o.roadLow))missing.push([kind,o.type,o.x,o.z]);
      if(o.roadBounds)for(const r of o.draw){
        const e=r.m.elements;
        if(!grid.get(cellID(floor(e[12]/4),floor(e[14]/4)))?.includes(o))unmapped.push(kind)
      }
    }
    expect(!missing.length,'Invisible or intangible street pieces: '+JSON.stringify([missing.length,...missing.slice(0,3)]));
    expect(!unmapped.length,'Detached street ray bounds: '+unmapped.slice(0,3));
    expect(counts['stop.roof']>4&&counts['stop.post']===3*counts['stop.roof']&&counts['stop.pane']===counts['stop.roof']*2,
      'Incomplete transit shelter inventory: '+JSON.stringify(counts));
    expect(counts.arch>=90&&counts.walkRail>200&&counts.curb>=88&&counts.bollard>=44&&counts.joint>8,
      'Bridge and ramp accessories should be separate: '+JSON.stringify(counts));
    const attached=[];
    for(const {route,steps} of viaRoutes)for(const r of steps)for(const slab of r.panels)for(const row of slab.draw){
      const e=row.m.elements,u=(e[12]-r.x)*r.co+(e[14]-r.z)*r.si;
      if(e[13]-r.y-u*r.grade>.27)attached.push([route.id,row.t])
    }
    expect(!attached.length,'Unowned hardware on the road slab: '+JSON.stringify([attached.length,...attached.slice(0,6)]));
    return counts
  }
  function checkStop(){
    const stop=RoadReal.stations.find(s=>s.anchor?.shelter)?.anchor.shelter;
    expect(stop,'No station along the avenue');
    const {roof,base,bench,panes,posts,display}=stop,e=base.draw[0].m.elements;
    const side=V(e[0],0,e[2]).normalize(),front=V(e[8],0,e[10]).normalize();
    const local=(u,y,v)=>V(base.x,y,base.z).addScaledVector(side,u).addScaledVector(front,v);
    const point=(u,y,v,h=1.71,r=.13)=>{const p=local(u,y,v);return obAt(p.x,y,p.z,r,h,.32)};
    const through=(u,y)=>scanRay(local(u,y,1.5),front.clone().negate(),2.67,false);
    stage(local(-1,0,7),0);
    expect(!point(-1.4,0,.48)&&point(-1.4,0,-.08)===bench,'Walking space and wooden seat share a blocker');
    expect(!through(-1.4,2.33).o&&through(-1.4,2.89).o===roof,'Shelter eaves lost their vertical clearance');
    expect(through(2.89,1.39).o===display&&through(-3.954,1.65).o===posts[0],'Missing route board or support contacts');
    const hit=through(-1.4,1.53),pane=panes[0],saved=pane.draw[0].m.clone();
    expect(hit.o===pane&&pane.fixture,'Shelter glass did not catch a direct contact');
    const before=stats.broken;
    strain(hit.p,.071,4,true);
    const glass=rubble.filter(b=>b.material==='glass'&&b.source?.equals(saved));
    expect(pane.dead&&stats.broken===before+1&&!through(-1.4,1.53).o&&through(-1.4,1.933).o===panes[1],
      'Occlusion or collateral damage after breaking one pane');
    expect(glass.length>1&&glass.every(b=>b.hull?.length>=12),'No solid pieces of the original glass');
    strain(hit.p,.071,4,true);
    expect(stats.broken===before+1,'Repeated contact fractured a missing pane');
    for(let i=0;i<2;i++){
      const post=posts[i];
      explodePiece(post,V(post.x,.71,post.z),6,false,true);
      expect(post.dead&&roof.dead===!!i,'The canopy must retain at least two supports');
    }
    expect(panes[1].dead&&!bench.dead&&!base.dead&&!display.dead&&!posts[2].dead,'Unrelated station fittings removed');
    expect(!through(-1.4,2.89).o&&point(-1.4,0,-.08)===bench,'Canopy still blocks headroom after losing supports');
    return glass.length
  }
  function checkLamp(){
    const lamp=parts.find(o=>!o.dead&&o.roadKind==='lamp'&&o.draw.some(r=>{
       const e=r.m.elements;
       return r.t===7&&hypot(e[12]-o.x,e[14]-o.z)>2&&
         (floor(e[12]/4)!==floor(o.x/4)||floor(e[14]/4)!==floor(o.z/4))
    }));
    expect(lamp,'No lamp crossing an index-cell boundary');
    const e=lamp.draw.find(r=>r.t===7).m.elements;
    const hit=()=>scanRay(V(e[12],e[13]+1,e[14]),V(0,-1,0),1.5,false);
    stage({x:lamp.x,y:0,z:lamp.z+5},0);
    expect(hit().o===lamp&&obAt(e[12],e[13]-.53,e[14],.11,1,.19)===lamp,'Overhead arm outside the pole footprint must be solid');
    expect(obAt(e[12],0,e[14],.18,2)!==lamp,'Headroom under the light is blocked');
    strain(hit().p,.082,5,true);
    expect(lamp.dead&&hit().o!==lamp&&obAt(lamp.x,0,lamp.z,.31,1.5)!==lamp,'Broken lamp retained a blocker');
    for(let i=0;i<140;i++){sim+=dt;Streetscape.tick(dt)}
    const live=lamp.streetTag.live;
    expect(live?.rest&&live.parts.body.length,'The fallen pole disappeared before the second hit');
    const row=live.parts.body[0],h=row.m.elements[13]-live.pivot;
    const x=lamp.x+live.dx*h*sin(live.angle),z=lamp.z+live.dz*h*sin(live.angle);
    const y=live.pivot+live.dip+h*cos(live.angle);
    stage({x,y:y-.28,z:z+bus.def.d*.49},0,11);
    sim+=dt;Streetscape.tick(dt);
    const shards=()=>rubble.filter(q=>q.rigid&&q.source&&q.col===row.c&&
       V().setFromMatrixPosition(q.source).distanceTo(V(x,y,z))<.03);
    const count=shards().length;
    expect(!live.parts.body.length&&count>=2&&shards().every(q=>q.material==='metal'),
      'The bumper did not cut through the fallen pole at its new pose: '+count);
    sim+=dt;Streetscape.tick(dt);
    expect(shards().length===count,'One fallen pole broke twice');
  }
  function checkBusEnds(){
    const f=bus.def,other={...bus,a:.241};
    const si=sin(other.a),co=cos(other.a);
    const x=-874,z=-3049;
    stage({x,y:0,z},other.a);other.y=bus.y;
    for(const k of [-1,1]){
      const overlap=d=>{other.x=x+si*k*d;other.z=z-co*k*d;return nearCarBody(bus,other,x,z,si,co)};
      expect(!overlap(f.d+.02)&&overlap(f.d-.12),'Long bus missed bumper '+k);
      const origin=V(x+si*k*(f.d*.5+.47),.9,z-co*k*(f.d*.5+.47));
      const ray=StreetDamage.carRay(bus,origin,V(-si*k,0,co*k),.94);
      expect(ray&&abs(ray.d-.47)<.005,'Incorrect ray clearance at bus end '+k)
    }
    const sedan={...other,def:drivingProfiles[0],style:0,x,z,y:0};
    bus.y=sedan.def.h+.18;
    expect(!nearCarBody(bus,sedan,x,z,si,co),'A bus above a low vehicle hit its roof');
  }
  function strike(r,o,name,width,side,base,fast,reverse=false,u=0){
    const sign=reverse?-1:1,v=fast?14:5/3.6;
    const nx=r.si*side,nz=-r.co*side;
    const reach=bus.def.d*.5+width*.5+.047;
    const x=o.x+r.co*u-nx*reach,z=o.z+r.si*u-nz*reach;
    stage({x,y:base+r.grade*u,z},atan2(sign*nx,-sign*nz),sign*v);
    const hull=bus.hull,broken=stats.broken;
    for(let i=0;i<10&&!o.dead&&bus.sp*sign>0;i++)tick();
    if(fast){
      expect(o.dead && stats.broken===broken+1 && bus.hull<hull && abs(bus.sp)<v*.975,
        'Fast contact must damage both bus and '+name+': '+[o.dead,bus.hull,hull,bus.sp]);
      damaged.push(name)
    } else {
      expect(!o.dead && stats.broken===broken && bus.sp*sign<=0 && hypot(bus.x-x,bus.z-z)<.081,
        'A slow bus went through '+name+': '+[o.dead,bus.sp,bus.x-x,bus.z-z])
    }
  }
  try{
    const inventory=auditRoad();
    checkBusEnds();
    expect(tunnels.length===2,'Both underpasses are present');
    let lanes=0;
    const blocked=[];
    for(const {route,steps} of viaRoutes){
      const offsets=route.kind==='tunnel'?[-15.05,-11.5,-7.95,-4.4,4.4,7.95,11.5,15.05]:
        route.kind==='ramp'?[0]:route.kind==='express'?[-4.4,4.4]:[];
      for(const r of steps)for(const v of offsets){
        const {x,y,z}=point(r,v);
        const o=obAt(x,y,z,bus.def.w*.46,bus.def.h*.94,.61);
        if(o)blocked.push([route.id,v,z,o.type]);
        lanes++
      }
    }
    expect(lanes>2500 && !blocked.length,'Blocked lanes at '+JSON.stringify(blocked.slice(0,3)));
    const routes=tunnels.map(b=>drive(b,b.route.id==='ocean'?-1:1));
    const verges=parts.filter(o=>!o.dead&&o.type==='hedge'&&o.roadLow&&o.ow);
    const verge=r=>verges.find(o=>abs(o.x-r.x-18.01)<.33&&abs(o.z-r.z)<3);
    const r=tunnels.find(b=>b.route.id==='ocean').steps.find(t=>t.y<-2.6&&t.y>-6.6&&t.grade<-.03&&verge(t));
    expect(r,'Surface verge alongside the descending underpass: '+verges.length);
    const hedge=verge(r);
    const wall=parts.find(o=>o.roadPiece==='lining'&&hypot(o.x-r.x-r.si*16.92,o.z-r.z+r.co*16.92)<.11);
    const median=r.panels.flatMap(o=>o.footRails||[]).find(o=>o.roadPiece==='median');
    expect(hedge&&wall&&median,'Requested hedge, retaining wall and median: '+[!!hedge,!!wall,!!median,r.z]);
    const edge=u=>{
      const q=point(r,-16.92,u);
      return obAt(q.x,wall.y+wall.roadHeight*.5-.13,q.z,.045,3.08,.61)
    };
    expect(edge(-r.half*.9)===wall && edge(r.half*.9)!==wall,'Wall height must follow the ramp');
    expect(obAt(wall.x,0,wall.z,.18,3.08,.61)===wall,'Retaining wall must also block the surface direction');
    strike(r,hedge,'hedge',hedge.ow,-1,0,false);
    strike(r,hedge,'hedge',hedge.ow,-1,0,true);
    expect(!wall.dead&&!obAt(hedge.x,0,hedge.z,.18,3.08,.61),'No invisible hedge and no collateral wall damage');
    strike(r,wall,'lining',wall.od,1,r.y,false,true);
    strike(r,wall,'lining',wall.od,1,r.y,true);
    strike(r,median,'median',median.od,-1,r.y,false);
    strike(r,median,'median',median.od,-1,r.y,true);
    expect(r.panels.every(o=>!o.dead),'Road bed survived its walls and median');
    const bridge=viaRoutes.find(b=>b.route.id==='tianfu');
    const row=bridge.steps.find(t=>t.y>4&&t.panels.at(-1).footRails?.some(o=>o.roadPiece==='lamp'));
    const slab=row.panels.at(-1),rail=slab.footRails.find(o=>o.roadPiece==='rail');
    const lamp=slab.footRails.find(o=>o.roadPiece==='lamp');
    expect(rail&&lamp&&lamps.some(l=>l.via&&l.o===lamp),'The lamp owns its light separately from the bridge');
    strike(row,rail,'rail',rail.od,-1,row.y,false,false,2.18);
    strike(row,rail,'rail',rail.od,-1,row.y,true,false,2.18);
    expect(!lamp.dead && !slab.dead,'Breaking a rail must leave the lamp and slab standing');
    strike(row,lamp,'lamp',lamp.od,-1,row.y,true);
    for(let i=0;i<62;i++){sim+=dt;Streetscape.tick(dt)}
    expect(lamp.streetTag.live && lamp.streetTag.live.dip>-.08,'Light fell through the bridge');
    expect(!slab.dead&&abs(bridgeTop(lamp.x,lamp.z,row.y+.64)-row.y)<.03,'The bridge remains driveable');
    const glass=checkStop();
    checkLamp();
    draw();
    return {lanes,routes,damaged,inventory,glass};
  } finally {
    pressed.clear();pad.x=pad.y=0;
    for(const b of parked)b.dead=false;
    beginGame(false,0,true);closeSheet(false);leaveLook(false)
  }
}
