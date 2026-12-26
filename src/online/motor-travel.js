 function map(hiring=false){
   Online.close();
   openAtlas(null,false,false,hiring)
 }
 function navigate(s){
   if(!s)return;
   Online.close();AtlasPlaces.sync();
   pin=s.pin;MapLanding.save(pin);RouteLine.reset();
   note('路线已标记 · '+siteName(s))
 }
 function closest(){
   const here=actor();
   let best=null,r=22;
   for(const o of sites){
     const d=blip(o,here);
     if(d<r&&abs(here.y-o.y)<4){r=d;best=o}
   }
   return best
 }
 // Pick a bay in front of the player (or on a kerb beside them).
 // Check the whole car, including both axles, before taking an order.
 // Place the complete footprint on one walkable surface, with headroom
 // for the rotor, wings and takeoff. Never spawn in traffic or under a roof.
 function airPickup(spec){
   const jet=spec.flight==='jet',dragon=spec.flight==='dragon';
   const clearance=dragon?8:jet?5:6,radius=jet?3.5:dragon?3:2.8;
   const hit={};
   for(const r of [5.9,6.55,7.4,9.5,12.8])for(const turn of [0,.72,-.72,1.4,-1.4,2.2,-2.2,PI]){
     const a=player.a+turn,si=sin(a),co=cos(a),x=player.x+r*si,z=player.z-r*co;
     if(!CDTerrain.inBounds(x,z,6))continue;
     const y=RigRide.surfaceAt(x,z,player.y+1.65,hit);
     if(hit.wet||!Number.isFinite(y)||abs(y-player.y)>1.7||obAt(x,y+.22,z,radius,clearance))continue;
     let clear=true;
     for(const end of [-3.4,3.4]){
       const u=x+si*end,v=z-co*end,h=RigRide.surfaceAt(u,v,y+1.03,hit);
       if(hit.wet||abs(h-y)>.86||obAt(u,y+.24,v,1.33,clearance)){clear=false;break}
     }
     if(!clear)continue;
     for(const list of [parkedRigs,cars])for(const c of list){
       if(!c.dead&&c.motorOwner!==self()&&abs(c.y-y)<3&&hypot(c.x-x,c.z-z)<(c.rig?8.5:6.2)){
         clear=false;break
       }
     }
     if(!clear)continue;
     const direction=V(x-player.x,y-player.y,z-player.z);
     if(scanRay(V(player.x,player.y+1.44,player.z),direction.normalize(),r,false).d<r-.68)continue;
     return poseOf({x,y:y+(jet?.38:.64),z,a})
   }
   return null
 }
 function pickup(style=1,road=null){
   const spec=catalog.get(style);
   if(spec?.flight)return airPickup(spec);
   // Never call a road vehicle through the river deck from below.
   if(Circuits.inLegou(player.x,player.z)&&(player.swim||RaceProtection.inside(player)||
      !Circuits.onLegou(player.x,player.y,player.z)&&
      (overWater(player.x,player.z)||deckBrowser(player.x,player.z,Circuits.legou.level+.04)>0)))return null;
   const small=[15,16,20,21,40,41,42,43,44].includes(style);
   const a=road?.a??player.a,si=sin(a),co=cos(a);
   const carrier=style===11;
   const length=carrier?2.84:small?.86:2.02,side=carrier?1.58:small?.45:1.1;
   let best=null,cost=Infinity;
   function offer(x,z,weight){
     const d=hypot(x-player.x,z-player.z);
     if(d<(small?2.2:3.6)||d>13.9||d+weight>=cost||!CDTerrain.inBounds(x,z,4))return;
     const y=CDRoads.support(x,z,player.y,1.1)??terrainDeck(x,z,player.y+1);
     if(!Number.isFinite(y)||abs(y-player.y)>2.15||overWater(x,z)&&y<.05&&!CDRoads.inTube(x,y,z))return;
     if(Circuits.inLegou(x,z)&&RaceProtection.inside({x,y,z},hypot(length,side)))return;
     for(const end of [-length,0,length]){
       const u=x+si*end,v=z-co*end;
       if(Circuits.inLegou(u,v))for(const edge of [-side,0,side]){
         const X=u+co*edge,Z=v+si*edge;
         if(overWater(X,Z)&&!Circuits.onLegou(X,y,Z))return
       }
       if(obAt(u,y+.085,v,side,carrier?2.62:2.16)||abs((CDRoads.support(u,v,y,.65)??terrainDeck(u,v,y+.65))-y)>.66)return
     }
     if(carrier&&emptySlot(x,z,{id:11,w:side*2,d:length*2,h:2.62,kind:'ride'},a,false,y).err)return;
     for(const c of cars)if(!c.dead&&abs(y-c.y)<2&&hypot(c.x-x,c.z-z)<length+min(4,c.def.d*.5)+.25)return;
     const dot=road?((x-player.x)*sin(player.a)-(z-player.z)*cos(player.a))/d:1;
    const score=d+weight+(CDRoads.onRoad(x,z,y)?0:2.7)+abs(player.y-y)*2+(road?6*(1-dot)+max(0,d-6.5):0);
    if(score>=cost)return;
    cost=score;
     best=poseOf({x,y,z,a})
   }
   if(road){
     for(const d of [0,-4,4,-7,7]){
       for(const side of [0,1.55,-1.55])offer(road.x+si*d+co*side,road.z-co*d+si*side,abs(side)+abs(d)*.25)
     }
   }
   const x=sin(player.a),z=-cos(player.a);
   for(const d of [4.6,6.4,9.4,12.7])for(const angle of [0,.68,-.68,1.31,-1.31,2.2,-2.2,PI]){
     offer(player.x+d*(x*cos(angle)-z*sin(angle)),player.z+d*(z*cos(angle)+x*sin(angle)),(road?3:0)+abs(angle)*1.05)
   }
   return best
 }
 // Reduce collinear route samples in 3D. Never cut a winding interchange
 // merely because its ends are close. Split exceptionally long straight links.
 function compress(points,epsilon){
   const keep=new Set([0,points.length-1]),stack=[[0,points.length-1]];
   while(stack.length){
     const [i,j]=stack.pop(),a=points[i],b=points[j];
     const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y,L=dx*dx+dz*dz+dy*dy;
     let score=epsilon*epsilon,idx=-1;
     for(let k=i+1;k<j;k++){
       const o=points[k],x=o.x-a.x,z=o.z-a.z,y=o.y-a.y;
       const t=L?clamp((x*dx+z*dz+y*dy)/L):0;
       const err=(x-t*dx)**2+(z-t*dz)**2+2*(y-t*dy)**2;
       if(err>score){score=err;idx=k}
     }
     if(idx>i){keep.add(idx);stack.push([i,idx],[idx,j])}
   }
   const result=[];
   let prev=null;
   for(let i=0;i<points.length;i++){
     if(!keep.has(i))continue;
     const p=points[i],n=prev?max(1,ceil(blip(prev,p)/650),ceil(abs(prev.y-p.y)/22)):1;
     if(prev)for(let j=1;j<n;j++)result.push([trim(mix(prev.x,p.x,j/n)),trim(mix(prev.y,p.y,j/n)),trim(mix(prev.z,p.z,j/n))]);
     result.push([trim(p.x),trim(p.y),trim(p.z)]);prev=p
   }
   return result
 }
 // RouteLine stores road axes. A car needs a right-hand lane and the
 // actual deck profile. In particular the old Tianfu Avenue axis runs
 // along the planted median and several park bridges have steep grades.
 let bridgeSet,bridgeRef;
 function cabHeight(x,z,y,dx,dz){
   if(CDTerrain.plain(x,z)||abs(y)>.08)return y;
   const decks=viaCells.get(dkHash(x,z));if(!decks)return y;
   if(bridgeRef!==viaRoutes[0]){
     bridgeRef=viaRoutes[0];
     bridgeSet=new Set(viaRoutes.filter(b=>b.route.kind==='bridge').flatMap(b=>b.steps))
   }
   let best=1e5;
   for(const b of decks){
     const slab=b.panels[0];
     if(!bridgeSet?.has(b)&&!((slab?.via==='kart'||slab?.via==='legou')&&!slab.dead)||abs(b.co*dx+b.si*dz)<.73)continue;
     const u=(x-b.x)*b.co+(z-b.z)*b.si,v=(z-b.z)*b.co-(x-b.x)*b.si;
     if(abs(v)>b.width*.5||abs(u)>b.half+b.ext)continue;
     const e=max(0,abs(u)-b.half);
     if(e<best){y=b.y+b.grade*u;best=e}
   }
   return y
 }
 function laneWidth(r){
   if(!r||r.kind==='pedestrian'||r.kind==='park'||r.kind==='walk')return 0;
   if(r.id==='avenue')return 24.55;
   // Stay clear of the Mingdu ramp cut on the outer westbound lane.
   if(r.id==='jinshang')return 2.05;
   if(r.drive)return r.drive>14?min(6.2,r.drive*.22):0;
   if(!Number.isFinite(r.width)||!r.lanes||r.lanes<2||r.oneway&&r.lanes%2)return 0;
   return max(0,min(r.width*.5-1.42,(r.width-.58)/r.lanes*.5))
 }
 // A route computed from the old survey sometimes changes carriageway at
 // a service-road spur. The geometric centre is a planted median there.
 // Turn at the next open junction in the direction of travel instead.
 function cabCrossing(nodes,a,b){
   if(!a||max(a.z,b.z)<north-.5||min(a.z,b.z)>1820||abs(a.y)+abs(b.y)>.55)return;
   const X=RoadReal.avenueX,lo=a.x-X(a.z),hi=b.x-X(b.z);
   if(lo*hi>=0||min(abs(lo),abs(hi))<3.3)return;
   // Join the opposite side at the mouth of a side road. A direct
   // diagonal would spend most of the block cutting across the median.
   if(abs(b.z-a.z)>55){
     if(max(abs(lo),abs(hi))>40)return;
     const open=z=>RoadReal.nodes.some(p=>!p.walk&&abs(p.z-z)<p.span*.47);
     if(open(a.z))nodes.push({x:X(a.z)+hi,z:a.z,y:0});
     else if(open(b.z))nodes.push({x:X(b.z)+lo,z:b.z,y:0});
     return
   }
   const f=lo/(lo-hi),z=mix(a.z,b.z,f),dir=lo<0?1:-1;
   if(z<north-.5||z>1820||RoadReal.nodes.some(p=>abs(p.z-z)<p.span*.6+3))return;
   let turn=null,best=1500;
   for(const p of RoadReal.nodes){
     const d=(p.z-z)*dir;
     if(p.walk||d<=12||d>best)continue;
     if(obAt(p.x,.06,p.z,.95,1.77,.54))continue;
     best=d;turn=p
   }
   if(!turn)return;
   const near=abs(lo)<18.7?11.5:24.55,far=abs(hi)<18.7?11.5:24.55;
   const push=(offset,z)=>nodes.push({x:X(z)+offset*dir,z,y:0});
   // Round both leading corners so the automatic driver can steer.
   if(abs(lo)>31)push(-near-2,a.z+2*dir);
   push(-near,a.z+7*dir);
   push(-near,turn.z-8*dir);
   push(-near+1.8,turn.z-2.9*dir);
   push(-near+6.5,turn.z);
   push(far-6.5,turn.z);
   push(far-1.8,turn.z-2.9*dir);
   push(far,turn.z-8*dir);
   push(far,b.z+7*dir);
   if(abs(hi)>31)push(far+2,b.z+2*dir)
 }
 const clubEntry=p=>p.road?.id==='legou-entry';
 function cabLane(points){
   const lanes=[],nodes=[],out=[],club=points.some(clubEntry)&&Circuits.legou;
   for(let i=1;i<points.length;i++){
     const p=points[i-1],q=points[i],d=blip(p,q)||1;
     const dx=(q.x-p.x)/d,dz=(q.z-p.z)/d,w=laneWidth(p.road);
     lanes.push({dx,dz,w,rx:-dz*w,rz:dx*w,axis:p.road?.id==='avenue',road:p.road})
   }
   for(let i=0;i<points.length;i++){
     const p=points[i],a=lanes[i-1]||lanes[i],b=lanes[i]||a;
     let x=p.x,z=p.z;
     if(a.axis||b.axis){
       const t=a.axis?a:b;
       if(!a.axis)z+=a.rz;else if(!b.axis)z+=b.rz;
       x=RoadReal.avenueX(z)+(t.dz<0?1:-1)*t.w
     }else{
       const f=max(1,1+a.dx*b.dx+a.dz*b.dz);
       x+=(a.rx+b.rx)/f;z+=(a.rz+b.rz)/f
     }
     // Border joins use a zero-width link to the common axis. Never
     // insert a waypoint inside the hedge when changing carriageways.
     if(i>0&&i<points.length-1&&abs(z-north)<1&&abs(x-RoadReal.avenueX(z))<3&&
        (!a.road||!b.road))continue;
     const node={x,z,y:p.y||0};
     cabCrossing(nodes,nodes.at(-1),node);
     nodes.push(node)
   }
   for(let i=1;i<nodes.length;i++){
     const a=nodes[i-1],b=nodes[i],d=blip(a,b)||1;
     const park=max(a.z,b.z)>=north-4&&min(a.z,b.z)<=coast&&max(a.x,b.x)>=west&&min(a.x,b.x)<=east;
     const n=park?ceil(d/4.7):1;
     for(let j=i>1?1:0;j<=n;j++){
       const f=j/n,x=mix(a.x,b.x,f),z=mix(a.z,b.z,f),y=mix(a.y,b.y,f);
       const p={x,z,y:cabHeight(x,z,y,(b.x-a.x)/d,(b.z-a.z)/d)};
       // A missing ramp panel must not turn into an at-grade road over
       // water. Check before compression, while spacing is below one slab.
       if(club&&z>=club.shore&&z<=club.oz&&abs(x-club.entry[0])<=club.accessWidth*.5&&
          (!Circuits.onLegou(x,p.y,z)||RaceProtection.inside(p,2.6)))return [];
       out.push(p)
     }
   }
   return out
 }
 function destination(d,ticket=null){
   const problem=text=>ticket?ticket.cb({error:text}):note(text);
   const street=ticket?.street;
   const valet=ticket?.valet,onMap=ticket?.ref!=null;
   if(street&&!valet&&(ticket.change?!sameTaxi(ticket.change):Curb.waiting()!==street))return problem('行程已结束，请重新选点');
   if((!ready||!Online.active)&&!(!Online.active&&(street||onMap&&Online.solo)))return problem('车辆服务正在连接');
   if(!d||d.blocked&&!(onMap&&d.custom))return problem('无法到达，请在附近道路选点');
   if(!street&&blocked()&&!ticket?.park){problem('请先结束活动并下车');return}
   if(!street&&booked()){if(ticket)problem('已有车辆在等你');else showTaxi();return}
   const origin=valet||ticket?.park?vehicle:street?mine()?.data||street:player;
   const goal={x:d.a,z:d.b},distance=blip(goal,origin);
   const otherLevel=Number.isFinite(d.feet)&&abs(origin.y-d.feet)>2.4;
   if(distance<25&&!otherLevel&&(!valet||onMap)){problem('就在附近，步行更方便');return}
   const line=!onMap&&RouteLine.cab(origin,d);
   let pts=onMap?mapRoute(origin,d,ticket)||[]:line?.pts?.length>1?cabLane(line.pts):[];
   if(pts.length<2){
     if(onMap||otherLevel||distance>85||d.venue==='legou'||line?.pts?.some(clubEntry)||!valet&&!CDRoads.onRoad(d.a,d.b,d.feet||0)){
       problem('附近缺少可通行的道路，请换到街口或标记路线');return
     }
     pts=[{x:origin.x,y:origin.y,z:origin.z},{...goal,y:d.feet||0}]
   }
   const a=atan2(pts[1].x-pts[0].x,pts[0].z-pts[1].z);
   const at=street?poseOf(origin):pickup(1,{...pts[0],a});
   if(!at){problem('这里无法停车，移到路边再试');return}
   // Leave the curb promptly instead of cutting across the first row
   // of roadside services on the diagonal to the next intersection.
   if(pts.length>1&&blip(pts[0],at)<10){
     const first=pts[0],next=pts[1],len=blip(first,next);
     const u=sin(a),v=-cos(a),ahead=(at.x-first.x)*u+(at.z-first.z)*v;
     if(len<max(5,ahead+4)){
       pts.shift();
       while(pts.length>1&&blip(first,pts[0])<ahead+2.8&&
         (pts[0].x-first.x)*u+(pts[0].z-first.z)*v<ahead+1)pts.shift()
     }
     else{
       const off=max(0,ahead+4.8);
       pts[0]={x:first.x+u*off,z:first.z+v*off,y:mix(first.y,next.y,off/len)}
     }
   }
   if(blip(pts[0],at)>115){problem('离街道较远，请到最近的路口再叫车');return}
   pts.unshift(at);
   if(valet&&!onMap&&!Valet.driveway(pts,valet))return problem('未找到合适的入口，请停在附近道路重试');
   let route;
   for(const tol of [.18,.45,.9,1.6,2.8,4]){
     route=compress(pts,tol);
     if(route.length<=1000&&JSON.stringify(route).length<30000)break
   }
   if(route.length>1000||JSON.stringify(route).length>30000){
     problem('线路较长，建议分段叫车');return
   }
   const name=d.short||d.name||'自选终点';
   // The user keeps their original pin. The server checks the proposed
   // road goal, which can be kilometres from a pin far out at sea.
   const target=onMap?{mapRef:ticket.ref,goal:ticket.curbGoal||[d.tapX??d.a,d.feet||0,d.tapZ??d.b]}:{};
   if(onMap){
     ticket.stop=pts.at(-1);
     const length=route.reduce((n,q,i)=>i?n+hypot(q[0]-route[i-1][0],q[2]-route[i-1][2]):0,0);
     if(length<(valet?4:22))return problem('就在附近，步行更方便');
     if(valet){
       const car=mine().data,range=catalog.get(car.style).range;
       if(range&&100*length/range+.03>car.fuel)return ticket.taxiInstead('range')
     }
   }
   if(valet){
     wait('valetPlan',{route,id:street.motorId??mine()?.data.id,site:onMap?null:valet.id,name,...target});
     if(!onMap)return
   }else if(!Online.active&&(street||onMap))return Curb.quote(ticket,route,name);
   else wait('plan',{route,name,...target,...(ticket?.change?{change:ticket.change.id}:street?{street:street.motorId}:{}),...(ticket?.park?{park:ticket.park.motorId}:{})});
   if(pending?.cmd===(valet?'valetPlan':'plan')){
     if(ticket)pending.mapTicket=ticket;else pending.quote=name;
     if(!ticket?.change)requestedStop={d,name,walk:blip(d.bounty||goal,pts[pts.length-1])}
   }else if(ticket)problem('请稍后再试')
}
 function vacant(){
   const d=mine()?.data;
   return !!(d&&rideInfo?.seat>0&&!d.people[0]&&!d.cab&&(!d.owner||d.owner===self())&&d.hp&&vehicle)
 }
 function atWheel(){
   if(!vacant()||pending||!Online.connected)return false;
   wait('wheel',{id:rideInfo.id});return true
 }
 function workshopDoor(dt){
   if(typeof WorkshopFront==='undefined')return;
   WorkshopFront.step(dt,actor(),vehicle);
   if(gate==='workshop')WorkshopFront.suppress();
   if(!vehicle||downed()||gate||Online.page||paused||pending||busy())return;
   const m=mine()?.data,lock=!!(rideInfo?.seat||m?.cab||m?.valet||vehicle.valet||MotorNet.valet?.locked?.());
   const s=WorkshopFront.arrived(vehicle,lock);
   if(!s||!m||!m.hp||m.weekend)return;
   const spec=catalog.get(m.style);
   if(!spec||spec.flight)return;
   if(s.kind==='wash'){rates(spec,s);return}
   if(spec.fixedSpec){note(window.parkLanguage.en?'This vehicle cannot be modified.':'该车型不支持改装');return}
   if(m.owner!=null&&m.owner!==self()){
     note(window.parkLanguage.en?'Only the owner may modify this vehicle.':'请由车主本人改装这辆车。');
     return
   }
   wait('workshop',{style:m.style,id:m.id,site:s.id})
 }
 function nearbyService(readOnly=false){
   if(!Online.active&&!Online.solo||!ready||busy()||gate||Online.page)return;
   const s=closest();
   if(!s)return;
   if(s.kind==='dealer')return s;
   // Solo.current() can save a garage or create a temporary car. While
   // drawing controls, look up only the seat already established by tick.
   const car=readOnly&&!Online.active?rideInfo&&Solo.byId(rideInfo.id):mine();
   if(car&&car.c===vehicle&&!car.data.weekend&&!rideInfo.seat&&abs(vehicle?.sp||0)<=2)return s
 }
 function interact(){
   const s=nearbyService();if(!s)return false;
   if(s.kind==='dealer'){open('shop');return true}
   const car=mine();
   if(s.front&&typeof WorkshopFront!=='undefined')WorkshopFront.suppress();
   rates(catalog.get(car.data.style),s);return true
 }
 const serviceActions={dealer:'选购车辆',shop:'维修 / 改装',wash:'洗车',fuel:'加油',charge:'充电'};
 function sceneKeys(add,{vehicle:current,car,verb}){
   if(current!==vehicle)return;
   if(!current)Curb.sceneKeys(add,car,verb);
   const available=()=>current===vehicle&&ready&&!gate&&!paused&&!hudPause&&!Online.page&&
     !Online.arena&&!pending&&!busy()&&(Online.active?Online.connected:!!Online.solo);
   if(!available())return;
   if(current&&Online.active&&vacant()){
     const id=rideInfo.id;
     add('wheel',20,()=>available()&&rideInfo?.id===id&&atWheel(),current,null,'接手驾驶')
   }
   const site=nearbyService(true);
   if(site)add('service',21,()=>available()&&nearbyService(true)===site&&interact(),
     site,null,site.kind==='shop'&&catalog.get(current?.style)?.fixedSpec?'维修':serviceActions[site.kind]||'车辆服务');
   if(current&&Online.active)Roadside.sceneKeys(add)
 }
 function key(e){
   if(!ready||gate||Online.page||busy()||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return false;
   if(!Online.active){
     if(!Online.solo||e.code!=='KeyK'||!booked()?.data.cab?.paid)return false;
     confirmSkip();return true
   }
   if(e.code==='KeyJ'&&(DriverDesk.job||DriverDesk.canCarry())){open('driver');return true}
   if(e.scenePad&&e.code==='KeyE'&&vacant()){atWheel();return true}
   if(e.code==='KeyK'&&booked()?.data.cab?.paid){if(!Curb.ask())confirmSkip();return true}
   return false
 }
 const sitePalette={shop:0xff9d46,wash:0x56d9fc,dealer:0x6ca2e9,fuel:0xffbe4f,charge:0x35dfbd};
 let hud=null,hudTimer=0,context=null,currentAction='';
 const serviceFrame=M();
 function draw(){
   if(!ready||!Online.active&&!Online.solo)return;
   if(Online.active)DriverBeacon.draw(DriverDesk.job);
   Roadside.draw();
   Valet.drawEscort();
   Atelier.drawWash?.();
   const me=actor();
   for(const s of sites){
     if(blip(me,s)>135)continue;
      if(s.front&&WorkshopFront.draw(s,me))continue;
      if(s.bay)continue;
     const col=sitePalette[s.kind],kind=s.kind,shop=kind==='shop'||kind==='dealer';
     // Delineate the service bay on the road shoulder, keeping lanes passable.
     const side=s.id===3||s.id===4?15.8:s.id===2?4.7:s.id<7?5.3:2.7;
     const x=s.x+cos(s.a)*side,z=s.z+sin(s.a)*side;
     const y=CDRoads.support(x,z,0,.76)??terrainDeck(x,z,.72);
     trs(serviceFrame,x,y,z,1,1,1,-s.a);
     const box=(u,v,w,a,b,c,t,id=5,r=0)=>model(serviceFrame,u,v,w,a,b,c,t,id,0,0,r);
     box(0,.08,0,1.06,.16,2.32,0x475968);
     box(0,1.43,.64,.2,2.85,.24,0x233747);
     box(0,2.91,.64,1.44,.98,.24,col);
     box(0,2.91,.64,1.32,.85,.26,0x102137);
     for(const side of [-1,1]){
       const w=.64+side*.147;
       if(kind==='charge'){
         box(.075,3.075,w,.12,.41,.04,col,7,-.59);
         box(0,2.91,w,.32,.085,.04,col,7);
         box(-.075,2.746,w,.12,.41,.04,col,7,-.59)
       }else if(kind==='fuel'){
         box(0,2.91,w,.46,.62,.04,col,7);box(0,3.012,w+side*.03,.31,.22,.04,0x152c42);
         box(.35,2.9,w,.069,.46,.04,col,7);box(.28,2.72,w,.15,.05,.04,col,7)
       }else if(kind==='shop'){
         box(0,2.91,w,.14,.74,.04,col,7,-.67);
         for(const k of [-1,1])box(.19*k,3.17,w,.22,.18,.04,col,7,-.67)
       }else{
         box(0,2.882,w,.88,.24,.04,col,7);box(0,3.06,w,.49,.2,.04,col,7);
         for(const k of [-1,1])box(.29*k,2.74,w,.13,.13,.04,col,7)
       }
     }
     if(blip(me,s)>68)continue;
     box(0,.91,-.39,.74,1.59,.84,0x26394b);
     box(0,1.54,-.39,.76,.28,.86,col);box(0,1.09,-.39,.77,.43,.52,0xd8e7d9,7);
     box(0,.52,-.39,.78,.54,.86,shop?0x526c86:col);
     for(const k of [-1,1])box(.44*k,.49,.97,.086,.74,.086,0xf7d154);
     if(shop){
       box(0,3.56,0,1.46,.15,2.76,0x314052);
       box(0,3.59,0,1.48,.05,2.79,col,7);
       for(let j=0;j<3;j++)box(0,.31+.16*j,-.39,.795,.036,.67,0xabc0c9)
     }
   }
   // Small chevron over the car that was just ordered, never a waypoint across town.
   const request=booked()||fleet.get(watch);
   if(!vehicle&&request?.c&&blip(player,request.c)<45){
     const c=request.c;
     trs(serviceFrame,c.x,c.y+c.def.h+1.08+.125*sin(sim*3),c.z,1,1,1,-player.a);
     for(const k of [-1,1])model(serviceFrame,k*.169,0,0,.46,.117,.114,0x7fffd7,7,0,0,k*.57)
   }
 }
 function clearDashboard(){
   if(hud){hud.hidden=true;hud.innerHTML=''}
   context='';currentAction='';body=null;hudTimer=0;picker=0
 }
 function airApproach(){
   const c=fleet.get(watch)?.c;
   if(vehicle||!c?.rig||c.dead||c.motorOwner!==self())return '';
   const m=blip(player,c);
   if(m>=24||m<7.52&&abs(c.y-player.y)<3.25)return '';
   return titleOf(catalog.get(c.style))+' · '+ceil(m)+' m　走近后'+(c.wyrm?'骑乘':'登机')
 }
 function dashboard(at){
   if(!hud||at<hudTimer)return;
   hudTimer=at+115;
   if(!Online.active&&(!Online.solo||!Solo.busy())||gate||Online.page||busy()||paused||!ready||Curb.waiting()){hud.hidden=true;return}
   const s=mine(),d=s?.data,near=closest(),taxi=booked();
   const candidate=!vehicle&&candidateRide(),v=candidate&&fleet.get(candidate.motorId)?.data;
   if(!d?.valet&&hud.hasAttribute('data-approach'))hud.removeAttribute('data-approach');
   const hint=(id,fallback='E',separator=' · ')=>{
     if(touchUI||padActive)return '';
     const key=typeof SceneKeys==='undefined'?fallback:SceneKeys.label(id,fallback);
     return key?key+separator:''
   };
   const rideKey=padActive?'Y ':touchUI?'点':hint('ride','F',' ');
   const exitKey=!touchUI&&rideKey?rideKey+'下车':'';
   let line='',action='';
   if(s&&vehicle){
     const spec=catalog.get(d.style),f=vehicle.roadSupply??d.fuel;
     const mates=d.people.filter(Boolean).length;
     if(spec.flight){
       const air=RigRide.read(vehicle),climb=padActive?'X / B':touchUI?'↑ / 降':'空格 / C';
       const board=touchUI&&!padActive?'互动 ':rideKey;
       line=safe(titleOf(spec))+'　'+(air?.auto?'自动降落中':climb+' 升降　'+board+(air?.ground?'离开':'自动降落'));
     }else if(d.valet){
       line=Valet.hint(d);
       hud.dataset.approach=Roadside.unit(d.id);
     }else if(d.cab){
       const name=d.cab.valet&&d.cab.site!==null?d.cab.name.replace(/改装店$/,''):d.cab.name;
       line=(d.cab.escort?'电动车随行 · ':d.cab.valet?'代驾送往 ':'司机送往 ')+safe(name)+'　<span style="white-space:nowrap">'+StreetNav.metres(d.cab.remaining)+'</span>'+(exitKey?'　'+exitKey:'');
       if(d.cab.for===self())action=btn('skip',(padActive?'<kbd>→</kbd> ':touchUI?'':'<kbd>K</kbd> ')+'跳过行程 +'+quote(skipFee))
     }else{
       const driver=Online.peers.get(d.people[0]);
       line=(rideInfo.seat?driver?'同乘 '+safe(driver.name):'等待司机':'驾驶')+'　'+mates+'/'+spec.seats+' 座';
       if(spec.range){
         const range=innerWidth>860&&!rideInfo.seat?' · '+StreetNav.metres(f*spec.range/100):'';
         line+='　<span'+(f<15?' class="mn-alert"':'')+'>'+energy(spec)+' '+Math.ceil(f)+'%'+range+'</span>'
       }
       if(vacant())action=btn('wheel',hint('wheel')+'接手驾驶');
       else if(near&&!rideInfo.seat&&abs(vehicle.sp)<1.5)action=btn('visit',hint('service')+siteName(near));
       else if(!f&&d.owner===self())action=btn('garage','呼叫补能');
       else if(DriverDesk.canCarry()&&!Online.me.activity){
         action=btn('driver',(touchUI||padActive?'':'J · ')+(DriverDesk.job?'看订单':'当司机'));
         if(!touchUI&&innerWidth>1260)line+='　X 视角'+(exitKey?' · '+exitKey:'')
       }else if(!touchUI&&innerWidth>1020)line+='　X 视角'+(exitKey?' · '+exitKey:'')
     }
   }else if(!vehicle&&taxi&&!taxi.data.cab.paid){
     const gap=blip(taxi.data,player);
     const verb=candidate&&candidate===taxi.c?seatVerb(candidate):'';
     const board=verb?rideKey+verb:'走近再上车';
     line='接客点 '+StreetNav.metres(gap)+' · '+board+(verb==='抢车'?'':'　'+money(taxi.data.cab.fee));
     action=btn('cancel','取消')
   }else if(v){
     const driver=Online.peers.get(v.people[0]),who=v.cab?.paid?v.cab.for:v.people[0];
     const seats=v.people.slice(1).filter(id=>!id).length;
     const boardKey=rideKey+seatVerb(candidate,v);
     const issue=seatIssue(candidate,v);
     if(issue)line=issue;
     else if(candidate.rig){
       const spec=catalog.get(v.style);
       line=boardKey+' · '+safe(titleOf(spec))
     }
     else if(v.cab)line=boardKey+' · 同乘至 '+safe(v.cab.name)+' · 余 '+seats+' 座';
     else line=boardKey+' · '+(who?'同乘 '+safe(driver?.name||'街坊')+' · 余 '+seats+' 座':safe(titleOf(catalog.get(v.style))));
     if(near?.kind==='dealer')action=btn('visit',hint('service')+'选购车辆')
   }else if(airApproach()){
     line=safe(airApproach())
   }else if(!vehicle&&near?.kind==='dealer'){
     line=safe(near.name);action=btn('visit',hint('service')+'选购车辆')
   }
   if(line!==context||action!==currentAction){
     // Keep the button under a player's finger while the distance ticks down.
     if(!hud.firstElementChild||action!==currentAction)hud.innerHTML='<span></span>'+action;
     hud.firstElementChild.innerHTML=line;
     currentAction=action;context=line
   }
   hud.hidden=!line
 }
 function init(){
   if(hud)return;
   Curb.init();
   Roadside.init();
   hud=document.createElement('div');hud.id='mn-dash';hud.hidden=true;
   document.body.append(hud);
   hud.addEventListener('pointerdown',e=>e.stopPropagation());
   hud.addEventListener('click',e=>{
     const op=e.target.closest('[data-mn]')?.dataset.mn;
     if(!op||!Online.active&&(!Online.solo||op!=='skip')||downed())return;
     e.stopPropagation();
     if(op==='visit')interact();
     if(op==='wheel')atWheel();
     if(op==='driver')open('driver');
     if(op==='skip'&&!Curb.ask())confirmSkip();
     if(op==='garage')showGarage();
     if(op==='cancel'){send('cancel');note('已取消，未扣款')}
   });
   stylePhone()
 }
