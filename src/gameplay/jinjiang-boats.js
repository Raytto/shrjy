// Shared riverside boats are ordinary water rigs. They have no inventory
// ticket, price, motorId or personal cooldown, and never enter a garage.
const JinjiangBoats=(()=>{
 const craft={
    speed:{name:'锦江快艇',w:2.6,d:5.7,h:1.74,hull:137},
    kayak:{name:'皮划艇',w:.84,d:3.65,h:1.26,hull:68},
    raft:{name:'单人木筏',w:1.16,d:3,h:1.42,hull:76},
    row:{name:'四人木船',w:2.18,d:4.82,h:1.72,hull:127},
    // Leave room above the radar arch for the bow and wake to lift.
    yacht:{name:'私人游艇',w:3.35,d:8.6,h:3.97,hull:195}
 };
 const kinds=['kayak','speed','yacht'];
 const berths=[],chartBerths=[],active=new Map(),cool=new Map();
 let owner=null,delay=0;
 const tips=new Set();
 const close=(a,b,r)=>abs(a.x-b.x)<r&&abs(a.z-b.z)<r&&(a.x-b.x)**2+(a.z-b.z)**2<r*r;
 function banks(x,z,a,r,index){
   for(const side of [-1,1]){
     const u=cos(a)*side,v=sin(a)*side;
     const q={x:x+u*r,z:z+v*r,u,v,a,side,kind:kinds[(index+(side>0?1:0))%3]};
     // The D4 ramp splits the north bank. Point its eastern speedboat
     // away from the ramp. Move the western pair together past the pits
     // so that the yacht has room to leave without hitting the kayak.
     if(side>0&&q.x> -261&&q.x< -166&&q.z>301&&q.z<350){
       q.departure=q.x< -204?a-.128:a+PI+.128;
       if(q.x< -204){q.x+=sin(a)*30;q.z-=cos(a)*30}
     }
     berths.push(q)
   }
 }
 function trace(row,spacing,index){
   let distance=spacing*.64;
   for(let i=2;i<row.length-2;i++){
     const [x,z,width]=row[i],before=row[i-1],after=row[i+1];
     distance+=hypot(x-before[0],z-before[1]);
     if(width<22||!CDTerrain.inBounds(x,z,10))continue;
     const campus=z>269&&z<477&&x> -228&&x<187;
     if(distance<(campus?29:spacing))continue;
     distance=0;
     const a=atan2(after[0]-before[0],before[1]-after[1]);
     banks(x,z,a,width*.5,index++)
   }
 }
 // The surveyed river outside the handmade district is a variable-width
 // linear network. Follow its actual bank at even arc-length intervals.
 function traceCity(r){
   let offset=47,index=r.id;
   for(let i=1;i<r.pts.length;i++){
     const p=r.pts[i-1],q=r.pts[i],dx=q[0]-p[0],dz=q[1]-p[1],d=hypot(dx,dz);
     if(d<.01)continue;
     const width=clamp(((p[2]??r.width)+(q[2]??r.width))*.25,1.7,73);
     for(;offset<d;offset+=144){
       const x=p[0]+dx*offset/d,z=p[1]+dz*offset/d;
       if(width>=9&&CDTerrain.plain(x,z)&&CDTerrain.inBounds(x,z,10))
         banks(x,z,atan2(dx,-dz),width,index++)
     }
     offset-=d
   }
 }
 // An outward bank normal is enough to reserve a possible landing. The
 // live water mask, the swimmer's exit and the hull test still have to
 // agree at spawn time. No renderer or lot streaming during this pass.
 function landing(x,z,u,v,kind,lake,pin){
   const a=atan2(v,u);
   const q={x,z,u,v,a,side:1,kind,lake,pin};
   berths.push(q);chartBerths.push(q)
 }
 function lakeside(){
   // Jiangtan's rowing lagoon has a separate bank from the Jinjiang
   // shipping channel. Keep the north-facing cast from (567,-1494) open.
   landing(650,-1552,1,0,'kayak','江滩公园',[658.925,-1552]);
   landing(523,-1605,-1,0,'speed','江滩公园',[525.83,-1605]);
   // Both sides of Xinglong Lake's central timber jetty. Neither of the
   // boats, or its landing lane, crosses the 22 m fishing line.
   landing(-40,15261,-1,0,'kayak','兴隆湖',[-37.72,15261]);
   landing(-34,15381,-1,0,'speed','兴隆湖',[-30.28,15381]);
   for(const lake of SouthLakes.regions){
     if(!['南湖','麓湖','天府公园','兴隆湖'].includes(lake.name))continue;
     let index=0;
     for(const ring of lake.rings){
       let distance=165,i=ring.at(-1);
       for(const j of ring){
         const X=lake.v[2*i],Z=lake.v[2*i+1],dx=lake.v[2*j]-X,dz=lake.v[2*j+1]-Z;
         const length=hypot(dx,dz);i=j;
         if(!length)continue;
         for(;distance<length;distance+=324){
           const x=X+dx*distance/length,z=Z+dz*distance/length;
           if(abs(x+17)<216&&abs(z-15319)<217)continue;
           const t=SouthLakes.has(x+dz*7/length,z-dx*7/length)?-1:1;
           const u=t*dz/length,v=-t*dx/length;
           if(SouthLakes.has(x+u*7,z+v*7)||!SouthLakes.has(x-u*18,z-v*18))continue;
           landing(x,z,u,v,index++%3===1?'speed':'kayak',lake.name)
         }
         distance-=length
       }
     }
   }
 }
 function plan(){
   berths.length=chartBerths.length=0;
   lakeside();
   trace(stream,101,0);trace(fork,133,1);
   for(const r of CDData.rivers)if(r.name==='锦江'||r.name==='府河')traceCity(r)
 }
 // Advertise the four surveyed launches from a distance. Unverified arc
 // samples never get a pin. Once a boat exists its real hull takes priority.
 function chart(g,x,z,scale,rx,rz,atlas){
   if(scale<.56||Online.arena||race)return;
   for(const q of chartBerths){
     const c=active.get(q);
     if(!c&&(!q.pin||sim<(cool.get(q)||0))||c&&(c===vehicle||c.dead||c.hull<=0))continue;
     const u=c?c.x:q.pin[0],v=c?c.z:q.pin[1];
     if(abs(u-x)>rx+25||abs(v-z)>rz+25)continue;
     const kayak=q.kind==='kayak';
     g.save();g.translate(u,v);g.scale(1/scale,1/scale);
     g.fillStyle='#113b54';g.strokeStyle='#a8edf2';g.lineWidth=1.25;
     g.beginPath();g.arc(0,0,9.5,0,TAU);g.fill();g.stroke();
     g.fillStyle=kayak?'#ffd26c':'#f4fbff';
     g.beginPath();
     if(kayak){
       g.ellipse(0,0,2.8,7,.68,0,TAU);g.fill();
       g.strokeStyle='#ffffff';g.lineWidth=1.5;
       g.beginPath();g.moveTo(-5,-4);g.lineTo(5,4);g.stroke()
     }else{
       g.moveTo(-7,-1);g.lineTo(7,-1);g.lineTo(2,3);g.lineTo(-5,3);g.fill();
       g.beginPath();g.moveTo(-3,-2);g.lineTo(-3,-5);g.lineTo(0,-5);g.lineTo(3,-2);g.fill();
       g.fillStyle='#63d8ee';g.fillRect(-4,4.4,8,1.1)
     }
     if(atlas&&scale>=.91){
       g.font='600 11px "Microsoft YaHei UI",sans-serif';g.textAlign='center';g.textBaseline='top';
       const name=window.parkLanguage?.en?(kayak?'Kayak':'Speedboat'):(kayak?'皮划艇':'快艇');
       g.lineWidth=3;g.strokeStyle='#143246';g.fillStyle='#ebffff';
       g.strokeText(name,0,12);g.fillText(name,0,12)
     }
     g.restore()
   }
 }
 function water(x,z){
   return CDTerrain.inBounds(x,z,1)&&overWater(x,z)&&!CDRoads.inTube(x,currentAt(x,z).h,z)
 }
 function clear(x,z,a,body){
   if(body.parkId&&!ParkBoats.water.clear(x,z,a,body.berth.seats))return false;
   // The long yacht's stern platform overhangs its actual waterline. Keep
   // that profile for reversing alongside the quay. The shallow kayak and
   // speedboat use their full waterline at both ends.
   const yacht=body===craft.yacht||body.jinjiang==='yacht';
   const co=cos(a),si=sin(a),r=body.w*(yacht?.46:.5),reach=yacht?.42:.49;
   for(const b of [-reach,0,reach]){
     const X=x+si*b*body.d,Z=z-co*b*body.d;
     if(!water(X,Z)||!water(X+r*co,Z+r*si)||!water(X-r*co,Z-r*si)||
        obAt(X,currentAt(X,Z).h+.024,Z,r,body.h))return false
   }
   return true
 }
 function bank(x,z){
   if(overWater(x,z)||!CDTerrain.inBounds(x,z,1))return null;
   const y=groundAt(x,z,1.18);
   if(abs(y)>.42||obAt(x,y+.05,z,.49,1.78)||CDRoads.onRoad(x,z,y))return null;
   return {x,z,y}
 }
 // The water mask includes a 2 m survey grid. Measure the actual shoreline
 // rather than placing a boat on a path when the spline cuts a bend.
 function make(q){
   const {u,v,side,kind}=q,b=craft[kind];
   for(const offset of [0,6.1,-6.1,11,-11]){
     const px=q.x+offset*sin(q.a),pz=q.z-offset*cos(q.a);
     let hi=q.lake==='江滩公园'?24:9,lo=-hi;
     if(!water(px+u*lo,pz+v*lo)||water(px+u*hi,pz+v*hi))continue;
     for(let j=0;j<7;j++){
       const d=(lo+hi)*.5;
       if(water(px+u*d,pz+v*d))lo=d;else hi=d
     }
     const ashore=bank(px+u*(hi+1.1),pz+v*(hi+1.1));if(!ashore)continue;
     const a=q.departure??(q.lake?atan2(-u,v)+(kind==='kayak'?.39:-.39):q.a+(side<0?PI:0)-.128);
     for(const extra of [0,1.06]){
       const r=lo-b.w*.5-2.28-extra,x=px+u*r,z=pz+v*r;
       if(!clear(x,z,a,b)||!water(x+sin(a)*9,z-cos(a)*9))continue;
       if(q.lake||q.departure!=null){
         if(q.lake&&(abs(x-567)<14&&abs(z+1506)<29||abs(x+6)<28&&abs(z-15319)<15))continue;
         // Deep enough to paddle away, and enough stopping room under
         // power. Skip pocket coves, roads, low bridges and isolated pools.
         let open=true;
         const limit=q.lake?(kind==='speed'?42:22):26;
         for(let d=q.lake?5:2;d<=limit;d+=q.lake?4:2){
           if(!clear(x+sin(a)*d,z-cos(a)*d,a,b)){open=false;break}
         }
         if(!open||q.lake&&parkedRigs.some(o=>o.jinjiang&&!o.dead&&close(o,{x,z},48)))continue
       }
       const h=currentAt(x,z).h;
       if(abs(h-ashore.y)>1.45||obAt(x,h+.13,z,1,5.95))continue;
       const c=launch(q,x,z,a,ashore);
       if(player.swim&&close(player,c,b.d*.52+.52)||parkedRigs.some(o=>!o.dead&&close(o,c,10))||vehicle&&close(vehicle,c,10)||
          cars.some(o=>!o.dead&&abs(o.y-h)<2.6&&close(o,c,6)))continue;
       return c
     }
   }
 }
 function launch(q,x,z,a,ashore){
   const kind=q.kind,b=craft[kind],h=currentAt(x,z).h;
   return {type:'rig',rig:true,park:true,support:1,jinjiang:kind,name:b.name,
        invOrigin:'jinjiang',w:b.w,d:b.d,h:b.h,hull:b.hull,hullMax:b.hull,track:b.w*.73,axle:b.d*.64,
        x,y:h+.059,z,a,sp:0,vx:0,vy:0,vz:0,turn:0,pitch:0,roll:0,door:0,slip:0,
        stroke:0,paddle:0,bot:false,drive:0,step:0,trip:0,shot:1.3,dmg:0,light:0,locked:0,
        shore:ashore,berth:q};
 }
 function tick(dt){
   if(owner!==guard){owner=guard;active.clear();cool.clear();tips.clear();delay=0;plan()}
   if(typeof ParkBoats!=='undefined')ParkBoats.step(dt,launch);
   if(!guard||guard.ended||Online.arena||race||director||!CDRoads.active)return;
   if((delay-=dt)>0)return;
   delay=.47;
   const who=vehicle||player;
   for(const [q,c] of active){
     if(c===vehicle)continue;
     const i=parkedRigs.indexOf(c);
     if(i<0||c.dead||c.hull<=0||!close(c,who,238)){
       if(i>=0)parkedRigs.splice(i,1);
       if(nearCar===c)nearCar=null;
       active.delete(q);
       if(c.dead||c.hull<=0||!close(c,q,16))cool.set(q,sim+65)
     }else c.y=currentAt(c.x,c.z).h+.059
   }
   if(abs(who.y)>62)return;
   let budget=7;
   for(const q of berths){
     if(active.has(q)||!close(q,who,161)||sim<(cool.get(q)||0))continue;
     const c=make(q);
     if(c){active.set(q,c);parkedRigs.push(c)}else cool.set(q,sim+8);
     if(!--budget)break
   }
 }
 function board(c,approved=false){
   if(!c?.jinjiang||vehicle||c.motorId||!guard||c.dead||c.hull<=0||(c.parkId?!ParkBoats.present(c):active.get(c.berth)!==c)||
     !parkedRigs.includes(c)||!close(player,c,7.52)||!water(c.x,c.z)||
     Online.arena||race||director||guard.ended||player.fly||Online.active&&!Online.connected)return false;
   const h=currentAt(c.x,c.z).h;
   if(abs(player.y-h)>2.32||CDRoads.inTube(player.x,player.y,player.z)){
      toast('请在岸边或浮到水面后登船',1.6);return false
   }
   if(c.parkId&&Online.active&&!approved)return ParkBoats.ask(c);
   if(player.stool)standUp(true);
   parkedRigs.splice(parkedRigs.indexOf(c),1);
   vehicle=c;nearCar=null;driveCam=c.a;lookFree=1.4;
   player.a=c.a;player.p=-.188;player.fly=player.swim=false;player.depth=null;
   c.trip=0;c.paddle=c.stroke=c.turn=0;
   RigRide.mount(c);restorePerspective(c);stun=0;rideReady();viewCamera(.08);
   if(c.parkId)ParkBoats.welcome(c);
   else if(c.jinjiang!=='kayak')sfx('engine');
   if(c.parkId)return true;
   if(!tips.has(c.jinjiang)){
     tips.add(c.jinjiang);
     toast(c.name+' · '+(padActive?PadHud.boatHelp(c):touchUI?'摇杆前进或转向 · 点离开下船':
        c.jinjiang==='kayak'?'轻点 W 划一桨 · A / D 转向 · 按提示下船':'W / S 前进倒航 · 空格刹停 · 按提示下船'),2.65)
   }
   return true
 }
 function moor(c){
   c.sp=c.vx=c.vy=c.vz=c.pitch=c.roll=c.paddle=c.turn=c.steer=0;
   c.y=currentAt(c.x,c.z).h+.059;
   c.lastOut=sim;
   if(!c.dead&&c.hull>0&&!parkedRigs.includes(c))parkedRigs.push(c)
 }
 function input(c,s,t,gas,steer,stop,boost){
   const old=c.sp,kayak=c.jinjiang==='kayak'||!!c.parkId,yacht=c.jinjiang==='yacht';
   if(kayak){
     // A tap completes one stroke. A held key alternates sides, then
     // coasts. Steering alone plants the blade and pivots a stationary hull.
     const push=abs(gas)>.04||abs(steer)>.07;
     if(stop){s.strokeTime=0;c.paddle=0}
     if(!stop&&push&&!(s.strokeTime>0)){
        s.strokePeriod=c.parkId?boost?.68:.83:boost?.48:.61;s.strokeTime=s.strokePeriod;
        s.drive=gas;s.pivot=steer;c.paddle=abs(gas)>.04?gas:abs(steer);
        s.strokeStart=c.stroke
     }
     const rowing=s.strokeTime>0;
     let impulse=0;
     if(rowing){
        s.strokeTime=max(0,s.strokeTime-t);
        const phase=1-s.strokeTime/s.strokePeriod;
        c.stroke=s.strokeStart+PI*phase*(s.drive<0?-1:1);
        impulse=sin(phase*PI)**2;
        if(!s.strokeTime)c.paddle=0
     }
     const drag=.21+.081*abs(old);
     const pushForce=c.parkId?s.drive<0?2.12:3.65:s.drive<0?3.5:6.8;
     c.sp=stop?damp(old,0,8.8,t):clamp(old+(impulse*(s.drive||0)*pushForce-drag*old)*t,c.parkId?-2.3:-3.8,c.parkId?4.05:5.9);
     if(abs(c.sp)<.024&&(!rowing||stop))c.sp=0;
     s.strokePower=impulse;
     s.turn=damp(s.turn,stop?0:(steer*.59+(s.pivot||0)*impulse*1.94)*(c.parkId?.65:1),8,t)
   }else{
     const goal=stop?0:gas*(gas<0?(yacht?4.6:9.8):yacht?(boost?14.1:10.8):(boost?26:19));
     const rate=stop?(yacht?3.25:6.35):old*gas<0?(yacht?1.94:3.86):
       gas?(yacht?.64:2.08):(yacht?.42:1.15);
     c.sp=damp(old,goal,rate,t);if(!goal&&abs(c.sp)<.032)c.sp=0;
     const pace=clamp(abs(c.sp)/(yacht?12:22));
     const turn=yacht?.34+.427*pace:.78+.89*clamp(abs(c.sp)*.14)-.35*pace;
     s.turn=damp(s.turn,steer*turn*(c.sp<-.26?-1:1),yacht?2.6:9.42,t)
   }
   c.turn=c.steer=s.turn;
   const da=s.turn*t;c.a+=da;driveCam+=da;player.a+=da;
   s.slide=damp(s.slide,-(kayak?.054:yacht?.21:.129)*c.sp*s.turn,yacht?3.3:5.9,t)
 }
 // Pose values above the 13-bit weapon mask and separate from phone 8192.
 // This is a cosmetic hint. The observer validates the local water surface.
 const peerKind=n=>n===8208?'kayak':n===8224?'speed':n===8240?'yacht':n>=8404&&n<=8439?'park':'';
 function afloat(c){
   return c.y<-.32&&c.y> -1.84&&water(c.x,c.z)&&abs(c.y-currentAt(c.x,c.z).h)<.52
 }
 function pose(c){
   if(!c?.jinjiang||!afloat(c)||!(c.hull>0)||c.dead)return 0;
   if(c.parkId)return 8400+c.parkId*4+c.parkSeat;
   return c.jinjiang==='kayak'?8208:c.jinjiang==='speed'?8224:c.jinjiang==='yacht'?8240:0
 }
 const ghosts=new WeakMap();
 function peerOverlaps(c){
   if(!Online.connected||Online.arena||c===vehicle||c.motorRemote)return false;
   const t=performance.now();
   for(const p of Online.peers.values()){
     const o=ghosts.get(p);
     if(o&&o.jinjiang===c.jinjiang&&p.hp&&t-o.at<233&&close(o,c,c.d*.94))return true
   }
   return false
 }
 function drawPeer(p,look,t){
   const kind=peerKind(p.pose);
   if(!kind||p.ride||p.activity||!p.hp||!Online.connected||Online.arena||t-p.at>1600||
      t-(p.struck??-1e4)<420||!afloat(p)||typeof JinjiangShapes==='undefined'){
     ghosts.delete(p);return false
   }
   if(kind==='park')return ParkBoats.person(p,look);
   let c=ghosts.get(p);
   if(!c||c.jinjiang!==kind||c.warp!==p.warp||t-c.at>460){
     c={...craft[kind],jinjiang:kind,warp:p.warp,at:t,x:p.x,y:p.y,z:p.z,a:p.a,sp:0,turn:0,
      stroke:0,paddle:0,pitch:0,roll:0,motorRemote:true,motorPeople:[look],rig:true,support:1,trip:0,def:craft[kind]};
     ghosts.set(p,c)
   }
   const dt=clamp((t-c.at)*.001,.001,.12),v=clamp(((p.x-c.x)*sin(p.a)-(p.z-c.z)*cos(p.a))/dt,
      -10,kind==='kayak'?6:kind==='yacht'?15:27);
   c.sp=damp(c.sp,v,9,dt);c.turn=damp(c.turn,clamp(ang(c.a,p.a)/dt,-2,2),8,dt);
   c.paddle=damp(c.paddle,clamp(c.sp*.48,-1,1),7,dt);c.stroke+=dt*(c.sp<0?-1:1)*6;
   c.roll=-.038*c.turn;c.trip+=abs(c.sp)*dt;
   Object.assign(c,{x:p.x,y:p.y,z:p.z,a:p.a,at:t});c.motorPeople[0]=look;
   JinjiangShapes.draw(c);return c
 }
 // Race replicas never enter the berth table or the street garage.
 // The same grid position has the same two-tone hull for racers and
 // spectators. Clothing or a rented car's paint cannot change the bib.
 const racingColours=[[0xf85017,0xcc2c17],[0x12d1be,0x077778],
    [0x438bff,0x214ea8],[0xffcf35,0xd88517],[0xcb69f6,0x7232a6]];
 function raceBoat(x,z,a,bib){
   const [color,keel]=racingColours[bib]||racingColours[0];
   const c=launch({kind:'speed'},x,z,a,null);
   return Object.assign(c,{regatta:true,color,keel,def:{...craft.speed,top:26,r:1,axle:c.axle},
     motorPeople:[{id:7401+bib,styleId:7401+bib,type:'citizen',palette:color,variant:bib%6}]})
 }
 return {tick,board,moor,input,clear,peerKind,pose,drawPeer,peerOverlaps,afloat,chart,raceBoat}
})();

