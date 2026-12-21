 // Select the reachable layer; flying under a viaduct must not snap to its deck.
 function support(x,z,limit,hit=surface){
    let h=groundAt(x,z,limit),deck=bridgeTop(x,z,limit);
    if(deck>0&&deck<=limit)h=max(h,deck);
    let wet=currentAt(x,z).h;
    const base=h;
    const water=(wet>.17||overWater(x,z))&&h<wet+.068&&!CDRoads.inTube(x,limit,z);
    if(water){wet=sea(x,z,wet);h=max(h,wet)}
    // Use the same roof height and headroom as pedestrian contacts. A
    // roof cannot become a landing pad while flying below its eaves.
    if(CDTerrain.plain(x,z)){
       h=max(h,CDRoads.lotFloor(x,limit-.47,z,.09));
       const top=CDPlaces.floor(x,limit-.472,z,.09);
       if(top>h&&CDPlaces.floor(x+.68,limit-.472,z,.09)>=top-.23&&
          CDPlaces.floor(x-.68,limit-.472,z,.09)>=top-.23&&
          CDPlaces.floor(x,limit-.472,z+.68,.09)>=top-.23&&
          CDPlaces.floor(x,limit-.472,z-.68,.09)>=top-.23)h=top
    }
    // A broad flat roof or quay can be used, a lamp or a tree top cannot.
    region(x,z,.31,o=>{
       if(o.deck||!o.solid||o.type==='pave'||o.type==='tree'||(o.ow||o.w)<1.28||(o.od||o.d)<1.28)return;
       const y=o.y+o.h*.5;if(y>limit||y<=h&&!o.cover)return;
       // A rotated roof does not fill the corners of its grid bounds. The
       // grating on the campus wings belongs to the same breakable slab.
       if(o.ow){
          const [u,v]=planGap(o,x,z);
          if(u*u+v*v>.09*.09)return;
          const q=o.cover;
          if(q&&q.top<=limit){
             const X=x-q.x,Z=z-q.z;
             if(abs(X*o.oc-Z*o.os)<q.w*.5+.09&&abs(X*o.os+Z*o.oc)<q.d*.5+.09)h=max(h,q.top)
          }
       }else if(abs(x-o.x)>=o.w*.5+.09||abs(z-o.z)>=o.d*.5+.09)return;
       h=max(h,y)
    });
    hit.floor=h;hit.wet=water&&h<=wet+.068;hit.roof=!hit.wet&&h>base+.066;
    return h
 }
 function mount(c,aloft=false){
    if(!c?.rig)return;
    const i=c.support,ship=i===1;
    const s={ground:false,stage:ship?'water':'park',agl:0,floor:0,roof:false,wet:false,
       auto:0,cancel:true,resting:false,age:0,turn:0,slide:0,direct:0,speed:0,brake:0,thrust:0,load:0,
       spin:aloft?1:.039,gear:aloft?0:1,bump:0,bank:0,tip:0,blocked:0,edge:0,guard:0,
       lock:false,raise:-1,pace:0,crest:0,spray:0,release:0,rev:0};
    if(i===3){s.throttle=0;s.boosting=false}
    states.set(c,s);
    c.sp=c.vx=c.vy=c.vz=c.roll=c.pitch=c.slip=0;
    if(ship){s.floor=currentAt(c.x,c.z).h;s.wet=true;c.y=sea(c.x,c.z,s.floor)+.067}
    else{
      support(c.x,c.z,c.y+.276,s);
      s.agl=max(0,c.y-s.floor-heel(i));
      s.ground=!aloft&&s.agl<3.2;
      if(s.ground){c.y=s.floor+heel(i);s.agl=0}
      else{s.stage='air';s.gear=0;s.spin=1}
    }
    return s
 }
 function hint(c){
    const k=c.support;
    if(touchUI)return k===1?'上推摇杆加速，推满全速':k===3?'上推摇杆滑跑 · ↑ / 降 控制高度':'上推摇杆起飞 · ↑ / 降 控制高度';
    return k===1?'W / ↑ 出港 · 空格刹停 · X 驾驶舱':k===2?'W / ↑ 或空格起飞 · C 降落 · X 驾驶舱':'W / ↑ 滑跑起飞 · 空格跃升 · C 降落'
 }
 function exitKey(c){
    const s=read(c);
    if(!s||c.support===1||s.ground&&abs(c.sp)<2.3)return false;
    if(s.auto)return !!c.motorId;
    s.auto=.001;s.tried=false;s.limit=clamp(s.agl*.23+16.5,14,118);s.cancel=!isDown('Space');s.raise=-1;
    toast(c.motorId?(padActive?'自动降落 · X 取消':touchUI?'自动降落 · ↑ 取消':'自动降落 · 空格取消'):
      touchUI?'自动降落 · ↑ 取消 · 再点离开':'自动降落 · 空格取消 · 再按 F 离开',2);
    return true
 }
 function nearby(c,prefer,wet){
    let best=1e4,result=null;
    function clearLanding(x,y,z){
       if(!c.jinjiang)return true;
       if(typeof CityLife!=='undefined'&&CityLife.occupiedAt?.(x,y,z,.85))return false;
       const occupiedBy=p=>!p.dead&&abs(p.y-y)<1.77&&(p.x-x)**2+(p.z-z)**2<.85**2;
       if(crowd.some(occupiedBy))return false;
       if(Online.connected)for(const p of Online.peers.values())if(p.hp&&occupiedBy(p))return false;
       for(const list of [parkedRigs,cars])for(const o of list){
          if(o===c||o.dead||abs(o.x-x)>14||abs(o.z-z)>14)continue;
          const b=body(o);if(!b||o.y>y+1.75||o.y+b.h<y)continue;
          const u=cos(o.a),v=sin(o.a),dx=x-o.x,dz=z-o.z;
          if(abs(u*dx+v*dz)<b.w*.5+.49&&abs(v*dx-u*dz)<b.d*.5+.49)return false
       }
       return true
    }
    if(c.jinjiang&&c.shore&&hypot(c.x-c.shore.x,c.z-c.shore.z)<=7.52){
       // Prefer the actual dry bank, then adjacent safe places on the same
       // promenade. A pedestrian or a parked car may have arrived meanwhile.
       for(const d of [0,1.44,-1.44,2.88,-2.88]){
          const x=c.shore.x+d*c.berth.v,z=c.shore.z-d*c.berth.u;
          if(hypot(c.x-x,c.z-z)>7.52||!c.parkId&&overWater(x,z))continue;
          const y=support(x,z,c.parkId?.62:prefer+1.23);
          if(!surface.wet&&abs(y-c.shore.y)<.24&&!obAt(x,y+.038,z,.43,1.75)&&clearLanding(x,y,z))return [x,y,z,false]
       }
    }
    const side=cos(c.a),front=sin(c.a),ship=c.support===1;
    // Check both sides for a dry dock before choosing open water. A pier is
    // typically about five metres from the centre of a berthed skiff.
    for(let d of [2.56,3.82,4.89,5.93,6.58])for(let s of [-1,1]){
       let x=c.x+side*s*d,z=c.z+front*s*d;
       if(x<=CDTerrain.left+.5||x>=CDTerrain.right-.5||z<=CDTerrain.top+.5||z>=CDTerrain.bottom-.5)continue;
       const y=support(x,z,prefer+1.23);
       if(y<prefer-1.67||obAt(x,y+.038,z,.43,1.75)||!clearLanding(x,y,z))continue;
       let cost=d+abs(y-prefer)*1.47+(surface.wet?(ship||!wet?8:2):0);
       if(cost<best){best=cost;result=[x,y,z,surface.wet]}
       if(cost<2.75)return result
    }
    // A vent or an open edge can block both side exits on a small roof.
    if(!result&&!ship)for(const d of [3.35,4.94,6.28])for(let k=1;k<12;k++){
       if(k===6)continue;
       const a=c.a+k*PI/6,x=c.x+d*cos(a),z=c.z+d*sin(a),y=support(x,z,prefer+1.23);
       if(!CDTerrain.inBounds(x,z,.5)||abs(y-prefer)>1.42||surface.wet||obAt(x,y+.038,z,.43,1.75))continue;
       return [x,y,z,false]
    }
    return result
 }
 function leave(c,broken){
    const s=read(c),ship=c.support===1;
    const afloat=hullInWater(c),dry=!broken&&!ship&&s?.ground&&!s.wet;
    const safe=dry?s.floor:ship?currentAt(c.x,c.z).h:terrainDeck(c.x,c.z);
    const near=!broken&&(c.park||dry||ship)?nearby(c,safe,afloat):null;
    if(c.jinjiang){
       if(c.parkId)ParkBoats.leave(c);
       if(!broken)JinjiangBoats.moor(c)
    }else if(c.motorId){
       // The server keeps title and damage. Never turn a street purchase
       // into a solo placement credit or a second local copy.
       MotorNet.exit(c);
       if(!broken&&c.hull>0&&!parkedRigs.includes(c))parkedRigs.push(c)
    }else if(!broken){
       if(dry&&s.roof&&c.hull>0&&(c.invOrigin!=='cheat'||guard?.rushMode)){
          if(!c.park)c.roofSupport=true;
          s.resting=true;c.sp=c.roll=c.pitch=c.vx=c.vy=c.vz=0;c.y=s.floor+heel(c.support);
          parkedRigs.push(c)
       }else stashRig(c)
    }
    let [x,z]=near?[near[0],near[2]]:afloat?[c.x,c.z]:clearSpot(c.x,c.z);
    Object.assign(player,{x,z,y:(near?near[1]:terrainDeck(x,z))+.19,vx:0,vz:0,vy:0,a:driveCam,p:-.13,fly:false,ground:true});
    if(c.jinjiang){
       player.depth=null;
       player.swim=!!(near?near[3]:afloat);
       if(player.swim){player.y=currentAt(x,z).h-.79;player.ground=false}
    }
    return near?near[3]:afloat
 }
 let broke=-1,delay=0;
 function settle(t){
    if(!parkedRigs.length)return;
    delay-=t;
    // Collapsing bays can go out of the grid before the fracture counter moves.
    const probe=delay<=0||broke!==stats.broken;
    if(probe){broke=stats.broken;delay=.26}
    for(let c of parkedRigs){
       const s=read(c);if(!s?.resting||c.dead||!probe&&s.ground)continue;
       support(c.x,c.z,c.y+.12,s);
       const target=s.floor+heel(c.support);
       if(c.y>target+.002){
          c.vy=max(-31,c.vy-16.4*t);c.y=max(target,c.y+c.vy*t);
          s.agl=c.y-target;s.ground=s.agl<=.002;
          if(!s.ground){s.stage='sink';continue}
       }
       c.y=target;c.vy=s.agl=0;s.stage='park';s.ground=true;s.resting=s.roof
    }
 }
