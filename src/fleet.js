const rigs=[
 {name:'山雀越野',hull:141,get hint(){return touchUI?'高速撞开怪群，按住手刹漂移':'高速撞开怪群，空格手刹'},mult:1.12,cd:31},
 {name:'破浪快艇',hull:137,hint:'在积水或南湾下水，自带连锁',mult:1.27,cd:26},
 {name:'阿帕奇 · 巡风',hull:146,hint:'悬停支援，附带追踪光弹',mult:1.25,cd:40},
 {name:'隼翼战斗机',hull:164,hint:'高速巡航，命中附带爆破',mult:1.46,cd:48}
];
// Low-altitude arcade handling. Keep parking separate from temporary support
// craft and leave all game actions on the existing hotbar and interaction keys.
const RigRide=(()=>{
 const states=new WeakMap(),read=c=>states.get(c);
 const helicopter=c=>c.support===2&&!c.wyrm;
 const heel=i=>i===2?.64:i===3?.38:.04;
 const ease=(v,target,step)=>v+clamp(target-v,-step,step);
 const sea=(x,z,h)=>typeof StreamEffects!=='undefined'&&StreamEffects.seaLevel&&z>=coast?StreamEffects.seaLevel(x,z):h;
 const level=(x,z,w)=>abs(x)<41&&z<DZ-59?pool:w;
 const surface={floor:0,wet:false,roof:false};
 // Select the reachable layer; flying under a viaduct must not snap to its deck.
 function support(x,z,limit,hit=surface){
    let h=groundAt(x,z,limit),deck=bridgeTop(x,z,limit);
    if(deck>0&&deck<=limit)h=max(h,deck);
    let wet=level(x,z,currentAt(x,z).h);
    const base=h;
    const water=(wet>.17||overWater(x,z))&&h<wet+.068;
    if(water){wet=sea(x,z,wet);h=max(h,wet)}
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
    if(touchUI)return k===1?'摇杆驾驶 · 向上推过边缘加速':k===3?'上推摇杆滑跑 · ↑ / 降 控制高度':'上推摇杆起飞 · ↑ / 降 控制高度';
    return k===1?'W 出港 · 空格刹停 · X 驾驶舱':k===2?'W 或空格起飞 · C 降落 · X 驾驶舱':'W 滑跑起飞 · 空格跃升 · C 降落'
 }
 function exitKey(c){
    const s=read(c);
    if(!s||s.auto||c.support===1||s.ground&&abs(c.sp)<2.3)return false;
    s.auto=.001;s.limit=clamp(s.agl*.23+16.5,14,118);s.cancel=!isDown('Space');s.raise=-1;
    toast(touchUI?'自动降落 · ↑ 取消 · 再点离开':'自动降落 · 空格取消 · 再按 F 离开',2);
    return true
 }
 function nearby(c,prefer,wet){
    let best=1e4,result=null;
    const side=cos(c.a),front=sin(c.a),ship=c.support===1;
    // Check both sides for a dry dock before choosing open water. A pier is
    // typically about five metres from the centre of a berthed skiff.
    for(let d of [2.56,3.82,4.89,5.93,6.58])for(let s of [-1,1]){
       let x=c.x+side*s*d,z=c.z+front*s*d;
       if(x<=worldLeft+.5||x>=east-.5||z<=north+.5||z>=south-.5)continue;
       const y=support(x,z,prefer+1.23);
       if(y<prefer-1.67||obAt(x,y+.038,z,.43,1.75))continue;
       let cost=d+abs(y-prefer)*1.47+(surface.wet?(ship||!wet?8:2):0);
       if(cost<best){best=cost;result=[x,y,z,surface.wet]}
       if(cost<2.75)return result
    }
    // A vent or an open edge can block both side exits on a small roof.
    if(!result&&!ship)for(const d of [3.35,4.94,6.28])for(let k=1;k<12;k++){
       if(k===6)continue;
       const a=c.a+k*PI/6,x=c.x+d*cos(a),z=c.z+d*sin(a),y=support(x,z,prefer+1.23);
       if(abs(y-prefer)>1.42||surface.wet||obAt(x,y+.038,z,.43,1.75))continue;
       return [x,y,z,false]
    }
    return result
 }
 function leave(c,broken){
    const s=read(c),ship=c.support===1;
    const afloat=hullInWater(c),dry=!broken&&!ship&&s?.ground&&!s.wet;
    const safe=dry?s.floor:ship?currentAt(c.x,c.z).h:terrainDeck(c.x,c.z);
    const near=!broken&&(c.park||dry||ship)?nearby(c,safe,afloat):null;
    if(!broken){
       if(dry&&s.roof&&c.hull>0&&(c.invOrigin!=='cheat'||guard?.rushMode)){
          if(!c.park)c.roofSupport=true;
          s.resting=true;c.sp=c.roll=c.pitch=c.vx=c.vy=c.vz=0;c.y=s.floor+heel(c.support);
          parkedRigs.push(c)
       }else stashRig(c)
    }
    let [x,z]=near?[near[0],near[2]]:afloat?[c.x,c.z]:clearSpot(c.x,c.z);
    Object.assign(player,{x,z,y:(near?near[1]:terrainDeck(x,z))+.19,vx:0,vz:0,vy:0,a:driveCam,p:-.13,fly:false,ground:true});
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
 function heading(c,s,t,steer,ship,jet,v){
    const heli=helicopter(c);
    const turn=heli?2.49-.86*clamp(v/38):
       ship?1.02+.754*clamp(v*.153)-.426*clamp((v-8)/20):
       jet?s.ground?1.19*clamp(v*.25):1.569-.43*clamp((v-9)*.026):1.78-.35*clamp(v/22);
    let goal=turn*steer;
    if(jet&&s.ground&&c.sp<0)goal=-goal;
    // Use a visible banked turn rather than an instantaneous heading flip.
    if(jet&&!s.ground&&!s.auto){
       let lim=max(13,v*1.452),nx=c.x-worldLeft<lim?1:east-c.x<lim?-1:0;
       let nz=c.z-north<lim?1:south-c.z<lim?-1:0;
       if((nx||nz)&&nx*sin(c.a)-nz*cos(c.a)<.24){
          let a=ang(c.a,atan2(nx,-nz));
          goal=a<0?-1.81:1.81;
          if(!s.edge)toast('到达城市边缘 · 自动转向',1.28);
          s.edge=1.8
       }
    }
    s.edge=max(0,s.edge-t);
    s.turn=damp(s.turn,goal,heli?(steer?13.7:19.8):steer?9.8:13.8,t);
    const da=s.turn*t;c.a+=da;driveCam+=da;player.a+=da;
    const k=heli?.069:ship?.132:jet?s.ground?.01:.049:.114;
    s.slide=damp(s.slide,-k*c.sp*s.turn,heli?10.7:ship?5.03:jet?7.48:6.12,t)
 }
 function feedback(c,s,o,t,speed,x,y,z){
    s.blocked+=t;
    if(speed>6.1&&!s.guard){
       const hit=V(x,y+.59,z);
       if(o&&!o.terrain&&!o.deck&&!o.rig&&o.type!=='car')strain(hit,2.67,8,true);
       s.guard=.636;shaking=.096;s.bump=max(s.bump,.49);sfx('bonk');
       if(o)damageHull(c,round(clamp(speed*.226,3,9)));
       else for(let j=0;j<5;j++)spark(hit,2.71,0xa2ebff)
    }
    if(s.blocked>.49&&!s.tip){toast(c.support===1?'靠岸或水浅 · 先倒退再转向':touchUI?'前方受阻 · 按住 ↑ 升高':'前方受阻 · 按住空格升高',1.45);s.tip=2.8}
 }
 function update(c,t){
    if(!(t>0))return;
    const s=read(c)||mount(c,!c.park),ship=c.support===1,jet=c.support===3;
    const steer=inputX(),acc=inputY(),up=isDown('Space'),down=isDown('KeyC'),boost=isDown('ShiftLeft','ShiftRight','turbo');
    if(s.auto){
       if(!up)s.cancel=true;
       if(up&&s.cancel){s.auto=0;c.vy=max(-2.28,c.vy);toast('已取消自动降落',1.18)}
    }
    // Limit distance per collision probe during fast arcade fly-bys.
    const n=jet&&abs(c.sp)>37?min(12,max(1,ceil(t*96))):min(6,max(1,ceil(t*48))),dt=t/n;
    for(let j=0;j<n&&vehicle===c;j++){
       s.age+=dt;s.bump=max(0,s.bump-3.36*dt);s.guard=max(0,s.guard-dt);s.tip=max(0,s.tip-dt);
       c.locked=max(0,(c.locked||0)-dt);
       let x=c.x,z=c.z;
       if(ship)water(c,s,dt,acc,steer,up,boost);
       else sky(c,s,dt,s.auto?0:acc,s.auto?0:steer,up&&!s.auto,down||!!s.auto,boost,jet);
       if(vehicle!==c)return;
       c.vx=(c.x-x)/dt;c.vz=(c.z-z)/dt;
       const d=hypot(c.x-x,c.z-z);
       c.trip+=d;stats.meters+=d;s.speed=d/dt;
       if(s.auto){
          s.auto+=dt;
          if(s.ground&&abs(c.sp)<1.41&&s.auto>.237){returnRig();return}
          if(s.auto>8.9||s.blocked>1.9){s.auto=0;toast(touchUI?'停机空间不足 · 按 ↑ 升高再换个位置':'停机空间不足 · 按空格升高再换个位置',1.7)}
       }
    }
 }

 function water(c,s,t,gas,steer,stop,boost){
    const old=c.sp,reverse=old*gas<0,flow=currentAt(c.x,c.z);
    const goal=stop?0:gas*(gas<0?11.55:boost?28:20);
    const response=stop?6.42:reverse?3.83:gas?1.99:1.24;
    c.sp=damp(old,goal,response,t);if(!goal&&abs(c.sp)<.031)c.sp=0;
    const speed=abs(c.sp),pace=clamp(speed/27.5);
    heading(c,s,t,steer,true,false,speed);
    const dx=sin(c.a),co=cos(c.a),sign=c.sp<0?-1:1;
    s.load=damp(s.load,clamp((c.sp-old)/t*.032,-1,1),6.3,t);
    s.thrust=damp(s.thrust,abs(gas)*.39+pace*.61,7.1,t);
    s.spray=clamp(1.11*pace+.33*abs(s.turn)*pace+.45*abs(s.load)*pace);
    let x=clamp(c.x+(dx*c.sp+co*s.slide+flow.vx*.4)*t,worldLeft+1,east-1);
    let z=clamp(c.z+(-co*c.sp+dx*s.slide+flow.vz*.4)*t,north+1,south-1);
    let h=currentAt(x,z).h;
    const bx=x+1.93*dx*sign,bz=z-1.93*co*sign;
    const dry=h<.18&&!overWater(x,z),bank=h<.18&&!overWater(bx,bz)&&currentAt(bx,bz).h<.18;
    const obj=obAt(x,h+.012,z,.954,1.57)||speed>1.52&&obAt(bx,h+.012,bz,.57,1.48)||
       trafficAt(c,x,h+.059,z,dx,co);
    if(dry||bank&&speed>.3||obj){
       feedback(c,s,obj,t,speed,bx,h,bz);
       if(vehicle!==c)return;
       // Do not destroy steering when easing away from the shore.
       c.sp*=speed>1.8?-.14:.233;s.slide*=.32;
       x=c.x;z=c.z;h=flow.h
    }else s.blocked=0;
    const ocean=z>=coast&&overWater(x,z);
    let y=ocean?sea(x,z,h):h,trim=0,tilt=0;
    if(ocean){
       const fore=sea(x+dx*1.94,z-co*1.94,h),aft=sea(x-dx*1.94,z+co*1.94,h);
       const right=sea(x+co*1.08,z+dx*1.08,h),left=sea(x-co*1.08,z-dx*1.08,h);
       trim=clamp((fore-aft)/3.88,-.062,.062);
       tilt=clamp((right-left)/2.16,-.069,.069);
       y=(y*4+fore+aft+left+right)*.125
    }
    // The loaded hull pitches through the wake before coming up on plane.
    const wave=sin(sim*2.63+x*.086+z*.13)+.43*cos(sim*2.03+z*.09);
    const chop=sin(sim*3.71+c.trip*.18)+.37*cos(sim*4.82+x*.23);
    s.crest=max(0,chop-.58)*pace*pace;
    s.floor=y;
    const lift=pace*.067+s.crest*.087;
    const pitch=trim+.016*wave+.012*pace*chop+.051*s.load+pace*.036;
    const roll=tilt-.103*s.turn*(.34+.66*pace)+.019*sin(sim*2.232+c.trip*.035);
    c.pitch=damp(c.pitch,pitch,6.47,t);c.roll=damp(c.roll,roll,6.12,t);
    const target=y+.059+lift+.024*wave;
    let height=damp(c.y,target,12.84,t);
    if(typeof StreamEffects!=='undefined')height=StreamEffects.hull(c,x,height,z,t);
    c.vy=(height-c.y)/t;c.x=x;c.y=height;c.z=z;
    s.stage=stop?'brake':pace>.54?'plane':'water';
 }

 function touchdown(c,s,impact,jet){
    if(jet){s.throttle=0;s.boosting=false}
    s.ground=true;s.settling=false;s.raise=-1;s.lock=true;s.agl=0;
    s.bump=clamp(impact*.151+.16,.23,.88);s.rev=0;
    c.vy=0;
    if(s.age>.51){
      const dx=sin(c.a),co=cos(c.a);
      for(let a of [-1,1]){
         const x=c.x+co*a*.89-dx*1.1,z=c.z+dx*a*.89+co*1.1;
         if(s.wet)for(let j=0;j<4;j++)spark(V(x,s.floor+.12,z),2.71,0x9deafe);
         else if(jet&&abs(c.sp)>3.3)smoke(x,s.floor+.079,z,co*a*.74,.64,dx*a*.74,.574,.663,0xdadada,.33)
      }
      if(!s.auto&&!gate){tone(137,78,.134,.026,'sine');toast((s.wet?'已泊稳':c.wyrm?'烬羽落地':jet?'滑行减速':'停机就绪')+(touchUI?' · 上推摇杆再次起飞':' · W 再次起飞'),1.24)}
    }
 }
 // A berth is solved only on a low, slow descent. Fast passes keep full
 // steering, and nothing moves or removes an already parked craft.
 // Moving vehicles are outside the static terrain grid. Test the height and
 // four horizontal separating axes of their bodies, excluding rotor blur.
 const bodies=[null,{w:2.47,d:5.48,h:1.68},{w:2.76,d:7.56,h:2.52},{w:6.68,d:7.94,h:1.97}];
 const body=c=>c.rig?bodies[c.support]:c.def;
 function trafficAt(c,x,y,z,si,co){
    const a=body(c),bottom=y-(c.rig?heel(c.support):0);
    const test=o=>{
       if(o===c||o.dead||o.wyrm)return false;
       const dx=o.x-x,dz=o.z-z;
       if(abs(dx)>14||abs(dz)>14)return false;
       const b=body(o),base=o.y-(o.rig?heel(o.support):0);
       if(!b||bottom>=base+b.h-.045||bottom+a.h<=base+.045)return false;
       const C=cos(o.a),S=sin(o.a),p=abs(co*C+si*S),q=abs(co*S-si*C);
       const overlap=(u,v)=>abs(u*co+v*si)<(a.w+b.w*p+b.d*q)*.49&&abs(u*si-v*co)<(a.d+b.d*p+b.w*q)*.49&&
          abs(u*C+v*S)<(b.w+a.w*p+a.d*q)*.49&&abs(u*S-v*C)<(b.d+a.d*p+a.w*q)*.49;
       if(!overlap(dx,dz))return false;
       // A newly delivered vehicle can already touch a moving neighbour.
       // Never trap it when the player backs away or pulls up.
       const oldX=o.x-c.x,oldZ=o.z-c.z;
       if(!overlap(oldX,oldZ)||bottom+c.y-y>=base+b.h-.045)return true;
       return dx*dx+dz*dz<=oldX*oldX+oldZ*oldZ+1e-6&&!(c.rig&&c.support>1&&y>c.y+.001)
    };
    for(const o of parkedRigs)if(test(o))return o;
    if(c.rig)for(const o of cars)if(test(o))return o;
    return null
 }
 const radius=c=>!c.rig?hypot(c.def.w,c.def.d)*.5:c.support===1?2.55:c.support===2?4.83:4.28;
 function occupied(c,x,y,z){
    for(const list of [parkedRigs,cars])for(const other of list){
       if(other===c||other.dead||abs(other.y-y)>2.6||abs(other.sp)>1.4||
          abs(other.x-x)>14||abs(other.z-z)>14)continue;
       const d=radius(c)+radius(other),dx=x-other.x,dz=z-other.z;
       if(dx*dx+dz*dz<d*d)return other
    }
 }
 function berth(c,near,x,z){
    const dx=x-near.x,dz=z-near.z,dir=hypot(dx,dz)<.14?c.a:atan2(dz,dx);
    const d=radius(c)+radius(near)+.592;
    const onWater=overWater(near.x,near.z);
    let best=null,score=1e4;
    for(let j=0;j<20;j++){
       const a=dir+(j%2?1:-1)*ceil(j*.5)*PI*.1;
       const X=near.x+d*cos(a),Z=near.z+d*sin(a);
       if(X<worldLeft+5||X>east-5||Z<north+5||Z>south-5)continue;
       const h=support(X,Z,near.y+1.3);
       if(abs(h-near.y)>1.734||occupied(c,X,h,Z)||obAt(X,h+.13,Z,3.26,2.47,.231))continue;
       const weight=hypot(X-x,Z-z)+abs(h-near.y)*.39+(surface.wet!==onWater?7.24:0);
       if(weight<score){score=weight;best={x:X,z:Z,y:near.y+max(2.984,body(near).h+heel(c.support)+.28),time:0}}
    }
    return best
 }
 function guideToPad(c,s,x,z,t,down,up){
    if(s.ground||up||!s.auto&&!down){s.pad=null;return}
    if(!s.pad&&(s.agl>10.5||abs(c.sp)>17&&!s.auto))return;
    if(!s.pad){
       const neighbor=occupied(c,x,s.floor,z);
       if(!neighbor)return;
       s.pad=berth(c,neighbor,x,z);
       if(!s.pad){s.pad={x:c.x,z:c.z,y:c.y,time:0,crowded:true};toast('停机位已满 · 移到旁边的空地',1.48)}
       else if(!s.auto)toast('停机位有车 · 正在靠边',1.23)
    }
    const p=s.pad;p.time+=t;c.sp=damp(c.sp,0,13,t);s.slide=0;
    const d=hypot(p.x-c.x,p.z-c.z);
    const rate=clamp((d*.084+.294)*p.time*10)*min(8.52,1.73+d*3.54);
    const u=d<.006?1:min(1,rate*t/d);
    p.X=mix(c.x,p.x,u);p.Z=mix(c.z,p.z,u);
    p.hold=d>.139||p.crowded;
    if(p.crowded&&s.auto){s.auto=0;s.pad=null;return}
    return p
 }
 function motion(c,s,t,gas,up,down,boost,jet){
    const old=c.sp,air=!s.ground;
    if(!down&&abs(gas)<.1)s.lock=false;
    if(up)s.lock=false;
    if(!down&&up)s.raise=-1;
    const skim=gas>.06&&s.wet&&!s.ground;
    const brake=s.auto||down&&s.agl<4.82&&!skim;
    // The jet remembers its power setting between inputs. Shift is a
    // temporary multiplier, and an assisted stop clears the old setting.
    if(jet){
       if(s.auto||s.lock||s.ground&&down)s.throttle=0;
       else if(abs(gas)>.035)s.throttle=clamp(s.throttle+t*gas*(gas<0?1.24:.81));
       s.boosting=!!(boost&&!down&&!s.auto&&!s.lock&&s.throttle>.035)
    }
    if(s.auto)c.sp=damp(old,0,6.17,t);
    else if(jet&&s.ground){
       // Holding reverse after a brake works on both a stick and the keyboard.
       if(gas>=-.06||old>.16||down||s.lock)s.rev=0;
       else s.rev+=t;
       const back=gas<-.06&&s.rev>.42&&!down;
       const taxi=down||s.lock?0:back?5.28*gas:s.throttle*(s.boosting?72:53);
       c.sp=ease(old,taxi,(back?7:down||s.lock?33:gas<0?24:s.boosting?27:20)*t)
    }else if(jet){
       const approach=down&&!skim&&s.agl<20;
       let goal=9+s.throttle*(s.boosting?79:58);
       if(approach)goal=min(goal,1.3+s.agl*1.85);
       const pull=approach?4.28:gas<-.035?2.32:s.boosting?2.01:gas>.035?1.88:1.14;
       c.sp=damp(max(0,old),goal,pull,t)
    }else if(!c.wyrm){
       // Ease directly off a roof before accelerating. Short stick movements
       // still allow fine positioning, while a full push reaches cruise speed.
       const stick=abs(gas)<.035?0:gas*(.34+.66*abs(gas));
       const landing=down&&!skim&&s.agl<9;
       const launch=s.ground?0:1-.82*clamp((s.liftTime||0)/.32);
       const limit=landing?clamp((s.agl-.53)/8.47):launch;
       const goal=stick*(gas<0?12:boost?45:33)*limit;
       const reverse=old*goal<0,braking=landing||!goal||reverse;
       const accel=reverse?126:braking?98:boost?49:41;
       c.sp=ease(old,damp(old,goal,reverse?12.2:braking?9.3:3.63,t),accel*t);
       s.liftTime=max(0,(s.liftTime||0)-t);
       if(!goal&&abs(c.sp)<.09)c.sp=0
    }else{
       const scale=brake?clamp((s.agl-.27)*.29):(s.ground||s.raise>0)&&!down?mix(.15,1,clamp(s.agl/23)):1;
       const powered=!s.ground||up||abs(gas)>.06&&!down&&!s.lock;
       const goal=powered?gas*(boost?39:28)*(gas<0?.58:1)*scale:0;
       c.sp=damp(old,goal,brake?5.23:2.76,t)
    }
    if(abs(c.sp)<.019)c.sp=0;
    s.load=damp(s.load,clamp((c.sp-old)/(t*25),-1,1),6.5,t);
    const takeoff=up||!s.lock&&(jet?c.sp>17.15&&s.throttle>.27&&gas>=0:abs(gas)>.055);
    if(!air&&takeoff&&!down){
       s.ground=false;s.lock=false;s.raise=s.floor+heel(c.support)+(up?1.6:jet?11.72:c.wyrm?38.5:8.4);
       if(helicopter(c))s.liftTime=.32;
       s.stage='lift'
    }
    s.spin=damp(s.spin,s.ground?.31:1,s.ground?2.43:helicopter(c)?11.63:6.34,t);
    const thrust=jet?clamp(abs(c.sp)/88)*.46+.44*s.throttle+(s.boosting?.1:0):s.spin;
    s.thrust=damp(s.thrust,thrust,7,t)
 }
 function conflict(c,x,y,z,jet,si,co,far){
    const lift=jet?.208:.312;
    let hit=obAt(x,y-lift,z,jet?1.197:1.266,jet?1.574:2.34,.166);
    if(!hit&&far){
       const nose=c.sp>=0?(jet?2.649:1.748):(jet?-2.231:-3.22);
       hit=obAt(x+si*nose,y+.038,z-co*nose,.657,jet?.93:1.463,.061);
       if(!hit&&jet)for(let k of [-1,1]){
           hit=obAt(x+co*k*2.62-si*.6,y+.208,z+si*k*2.62+co*.6,.705,.918,.11);
           if(hit)break
       }
    }
    return hit||(!c.wyrm&&trafficAt(c,x,y,z,si,co))
 }
 function sky(c,s,t,gas,steer,up,down,boost,jet){
    motion(c,s,t,gas,up,down,boost,jet);
    const v=abs(c.sp),height=heel(c.support),was=s.ground,heli=helicopter(c);
    heading(c,s,t,steer,false,jet,v);
    const si=sin(c.a),co=cos(c.a);
    const dx=(si*c.sp+co*s.slide)*t,dz=(-co*c.sp+si*s.slide)*t;
    let x=clamp(c.x+dx,worldLeft+1.86,east-1.86),z=clamp(c.z+dz,north+1.86,south-1.86);
    if(abs(x-c.x-dx)+abs(z-c.z-dz)>.001){
       c.sp*=.64;s.slide*=.64;
       if(!s.tip){toast('城市边缘 · 请转向',1.33);s.tip=2.57}
    }
    const parking=guideToPad(c,s,x,z,t,down,up);
    if(parking){x=parking.X;z=parking.Z}
    let floor=support(x,z,c.y+.117);
    let gap=c.y-floor-height;
    if(s.ground&&gap>.678){
       s.settling=s.roof&&v<.9&&!c.wyrm;
       s.ground=false;s.raise=-1
    }
    // Only a parked, unsupported craft follows the lost floor. A deliberate
    // hover remains a hover, and throttle or climb cancels the descent.
    if(s.settling){
       if(up||abs(gas)>.06)s.settling=false;
       else down=true
    }
    const skim=surface.wet&&!s.auto&&v>7&&!s.ground;
    const low=skim?.81+.087*sin(sim*3.4+c.trip*.05):0;
    let rise=0;
    if(!s.ground){
       // A travelling dragon can sail down gently. Hover descent, fast dives
       // and automatic landings keep the full vertical range.
       const sail=c.wyrm&&down&&!boost&&!s.auto&&c.sp>0?clamp((c.sp-4)/14)*clamp((gap-1)/5):0;
       const vert=c.wyrm?mix(18,5.7,sail):jet?(down?20.8:24.7):down?15.3:18.4;
       const racing=guard?.free&&guard.ringIndex<12&&surface.wet&&z>=coast;
       // Release descent at the top of a sea gate and settle within the ring.
       if(!racing||up||down||c.y<8.6)s.glide=false;
       else if(c.vy<-.31&&c.y>9.2&&c.y<15.4)s.glide=true;
       if(down){
          s.raise=-1;
          const brake=max(0,gap-low);
          rise=s.auto?-min(s.limit,.86+brake*2.45):-min(vert,.71+brake*2.92)
       }else if(up)rise=vert;
       else if(s.glide)rise=-clamp((c.y-8.14)*2.62,.42,vert);
       else if(s.raise>0){
          rise=clamp((s.raise-c.y)*3.64,0,c.wyrm?18:jet?16.41:12.8);
          if(s.raise<c.y+.157)s.raise=-1
       }else if(c.vy<0&&gap<1.28&&!skim)rise=-min(3,.69+gap*2.31)
    }
    if(parking?.hold)rise=clamp((parking.y-c.y)*3.76,-8.76,4.43);
    if(!jet&&rise>0)rise*=clamp((s.spin-.031)*1.27);
    // Arrest vertical drift promptly on release; retain the soft landing flare.
    c.vy=damp(c.vy,rise,heli?(down?10.8:rise?9.3:15.6):down?8.31:6.24,t);
    if(abs(c.vy)<.014)c.vy=0;
    let y=was&&s.ground?floor+height:min(510,c.y+c.vy*t);
    if(parking?.hold)y=max(y,min(c.y,parking.y));
    const impact=max(0,-c.vy),touch=y<=floor+height+.012&&gap>-.336;
    if(gap>-.336)y=max(y,floor+height+low);
    if(y>=510&&c.vy>0)c.vy=0;
    let hit=gap<-.336?terrainSolid:conflict(c,x,y,z,jet,si,co,v>.56||c.vy<-.125);
    if(hit){
       feedback(c,s,hit,t,v,x,y,z);if(vehicle!==c)return;
       x=c.x;z=c.z;c.sp*=v>3?.423:.17;s.slide*=.26;
       floor=support(x,z,c.y+.133);
       let yy=clamp(y,floor+height,510);
       if(conflict(c,x,yy,z,jet,si,co,false)){yy=c.y;c.vy=0}
       if(!s.ground&&!s.auto&&!down&&yy>=c.y-.02&&v>1.2)s.raise=max(s.raise,c.y+2.08);
       y=yy
    }else s.blocked=0;
    c.x=x;c.z=z;c.y=y;
    s.floor=floor;s.roof=surface.roof;s.wet=surface.wet;
    s.agl=max(0,y-floor-height);
    if(!s.ground&&s.agl<=.014&&c.vy<=0&&!skim&&!parking?.hold&&(touch||down))touchdown(c,s,impact,jet);
    if(s.ground){c.vy=0;c.y=s.floor+height;s.agl=0}
    s.gear=damp(s.gear,s.wet&&jet?0:clamp((5.62-s.agl)*.274),8.02,t);
    const side=parking?.hold?clamp((parking.x-c.x)*co+(parking.z-c.z)*si,-1,1)*.147:0;
    const bank=clamp(s.turn*(jet?.718:heli?.523:.589)+side,-1,1);
    const sway=clamp(s.agl*.464);
    const moving=clamp(abs(c.sp)/(jet?67:16));
    s.bank=damp(s.bank,bank,7.2,t);
    let pitch=jet?sway*(.023+.009*moving+.295*clamp(c.vy/22,-1,1))+.034*s.load:
       sway*(-.12*clamp(c.sp/16,-1,1)-.089*s.load+.029*c.vy*.1+.008*sin(sim*2.43));
    if(heli)pitch=sway*(-.174*clamp(c.sp/33,-1,1)-.103*s.load+.048*clamp(c.vy/18,-1,1)+.005*sin(sim*2.43));
    let roll=-s.bank*(jet?.368+.417*moving:heli?.078+.239*clamp(abs(c.sp)/28):.201)*sway;
    if(s.wet&&z>=coast&&s.agl<.94){
       // After splashdown the runners follow the local water slope, easing out
       // before the craft reaches its low-pass height. No camera shake applied.
       const k=1-s.agl/.94;
       pitch+=k*clamp((sea(x+si*1.51,z-co*1.51,floor)-sea(x-si*1.51,z+co*1.51,floor))/3.02,-.039,.039);
       roll+=k*clamp((sea(x+co,z+si,floor)-sea(x-co,z-si,floor))*.5,-.047,.047)
    }
    c.pitch=damp(c.pitch,pitch-.035*s.bump,jet?5.27:6.26,t);
    c.roll=damp(c.roll,roll,jet?5.52:6.81,t);
    s.stage=s.ground?v>1?'taxi':'park':s.agl<1.1&&skim?'skim':c.vy>.17?'climb':c.vy<-.17?'sink':'air'
 }
  // Retune only the shared nodes reset by updateSound each frame. The low
 // beating of two detuned tones stays consistent even on a slow renderer.
 function sound(c,t){
    const s=read(c);if(!s||!motor||!hum||!wetSound)return;
    const drive=s.thrust||0,turn=abs(s.bank),lift=clamp(abs(c.vy||0)/16);
    let note,second,high,left,right,air;
    if(c.wyrm){
       note=45+drive*18;second=note*.81;
       high=131+121*lift;left=.033;right=.048;air=.055+.153*drive+.032*lift
    }else if(c.support===1){
       note=53+64*drive+3.8*s.load;second=note*1.49;
       high=171+drive*368;left=.119+drive*.128;right=.142+drive*.053;
       air=.026+s.spray*.283
    }else if(c.support===2){
       note=33+14*s.spin+lift*3.7;second=note+2.61+4.41*s.spin;
       high=107+92*s.spin+67*lift;left=.081+.171*s.spin;right=.066+.188*s.spin;
       air=.017+.128*s.spin+.055*lift
    }else{
       note=74+119*drive+5.5*lift;second=note*.693;
       high=191+362*drive;left=.074+.136*drive;right=.119+.084*drive;
       air=.019+.277*drive*drive+.042*turn
    }
    motor.s.frequency.setTargetAtTime(note,t,.092);
    hum.s.frequency.setTargetAtTime(second,t,.096);
    motor.low.frequency.setTargetAtTime(high,t,.098);
    motor.g.gain.setTargetAtTime(left,t,.093);
    hum.g.gain.setTargetAtTime(right,t,.104);
    if(!(out>0&&abs(c.z-DZ)<142))wetSound.g.gain.setTargetAtTime(air,t,.143)
 }
 // The cab contains a physical sub-display. Its markings are painted on the same
 // 512x256 atlas as the shared speedometer; there is no extra DOM or texture.
 function dials(g,c){
    const s=read(c);if(!s)return;
    const i=c.support,v=abs(c.sp),ship=i===1,jet=i===3;
    const status=s.auto?'自动停落':ship?
       s.stage==='brake'?'制动':v<.31?'停泊':c.sp<0?'倒航':s.stage==='plane'?'破浪':'航行':
       s.ground?s.wet?'水上停泊':v>1?'滑行':'停机':s.stage==='skim'?'掠水':
       s.stage==='climb'?'爬升':s.stage==='sink'?'下降':v<.73?'悬停':s.agl<4.3?'低空':'巡航';
    const warn=s.auto||!ship&&s.agl>.23&&s.agl<3.1&&c.vy<-.08;
    const accent=warn?'#ffc056':ship?'#50f2ea':jet?'#69deff':'#9affd1';
    const label=(x,y,str,px,color)=>{
       g.fillStyle=color;g.font='bold '+px+'px "Microsoft YaHei","Noto Sans SC",sans-serif';
       g.fillText(str,x,y)
    };
    g.save();
    g.textAlign='center';g.textBaseline='middle';
    // Heading remains visible while the aircraft transitions from flight to taxi.
    g.fillStyle='#122637';g.fillRect(336,128,176,38);
    label(424,148,status,25,accent);
    if(ship){
       g.fillStyle='#122637';g.fillRect(336,222,176,34);
       for(let j=0;j<12;j++){
          g.fillStyle=s.thrust>(j+.33)/12?j>9?'#ffc854':accent:'#24435a';
          g.fillRect(350+12.7*j,227,10,15)
       }
    }else{
       g.fillStyle='#09161f';g.fillRect(225,144,106,107);
       const marker=String(clamp(round(s.agl),0,999));
       label(279,185,marker,47,warn?'#ffd578':'#f0feff');
       label(279,224,s.wet?'距水 m':'离地 m',20,accent);
       g.fillStyle='#122637';g.fillRect(336,220,176,36);
       const rate=round(c.vy||0);
       label(424,236,(rate>0?'+':'')+rate+' m/s',24,accent)
    }
    g.restore()
 }
 // A single small repeater on the low left binnacle. A boat shows wheel response,
 // a rotorcraft shows spool-up, a jet shows the three moving wheel indicators.
 function panel(c,deck,piece,bar,dot,width,narrow){
    const s=read(c);if(!s||narrow||width<616)return;
    const x=-313,y=59,jet=c.support===3,ship=c.support===1;
    const trim=ship?0xf99233:jet?0xb6d9e9:0xffbc53;
    const bright=ship?0x6bf5ff:jet?0x81dcff:0x87ffcf;
    const frame=0x32485a,base=0x0c1925,sleep=0x2d5265;
    piece(deck,x,16,31,51,54,23,frame);
    piece(deck,x,25,46,47,8,7,trim,.48);
    if(jet){
       piece(deck,x,y,39,104,76,24,frame);
       piece(deck,x,y,54,94,66,9,base);
       const lit=s.gear>.91?0x96ffd5:s.gear>.17?0xffb13a:s.wet&&s.agl<.86?bright:sleep;
       bar(deck,x,y+19,x,y-17,61,6,4,bright,.88);
       for(let k of [-1,1]){
          bar(deck,x,y+8,x+k*34,y-9,62,6,4,bright,.84);
          bar(deck,x,y-11,x+k*14,y-16,62,5,4,bright,.84);
          dot(deck,x+k*23,y-18,65,11,5,lit,1)
       }
       dot(deck,x,y+19,65,11,5,lit,1);
       return
    }
    dot(deck,x,y,33,88,21,frame);
    dot(deck,x,y,46,78,12,base);
    for(let j=-4;j<=4;j++){
       const a=.434*j,lit=ship?j===0||abs(s.turn)>.12*abs(j)&&j*s.turn>0:s.spin>(j+4)*.111;
       bar(deck,x+24*sin(a),y+24*cos(a),x+33*sin(a),y+33*cos(a),57,5,4,lit?bright:sleep,lit?.92:.44)
    }
    const n=ship?clamp(s.turn*.95,-1,1)*1.64:(s.spin*2-1)*1.69;
    bar(deck,x-5*sin(n),y-5*cos(n),x+23*sin(n),y+23*cos(n),60,4,4,trim,.92);
    dot(deck,x,y,63,9,5,0xe8fffc,.82);
    if(ship){
       for(let k of [-1,1])bar(deck,x,y-23,x+k*17,y-14,57,4,4,bright,.86)
    }else{
       piece(deck,x,y-19,57,34,4,4,trim,.91);
       piece(deck,x,y-15,57,5,9,4,trim,.91)
    }
 }
 return {surfaceAt:support,dials,panel,mount,read,hint,exitKey,leave,settle,update,sound,trafficAt}
})();

function clearSpot(x,z,rad=.65){
 for(let i=0;i<85;i++){
   const d=i===0?0:1.3*sqrt(i),a=i*2.4;
   let aX=clamp(x+sin(a)*d,worldLeft+2,east-2),aZ=clamp(z+cos(a)*d,north+2,south-1);
   if(!isRiver(aX,aZ)&&!obAt(aX,terrainDeck(aX,aZ)+.09,aZ,rad,2.2))return [aX,aZ]
 }
 return [avenueX(z),clamp(z,north+5,coast-6)]
}
function rideKey(){
 if(!guard)return;
 if(vehicle?.rig){if(!RigRide.exitKey(vehicle))returnRig();return}
 if(!vehicle){closestActors();if(!nearCar){openFleet();return}}
 board();
 if(vehicle){
  const c=vehicle;c.hullMax=c.hullMax||82;c.hull=c.hull||c.hullMax;c.support??=-1;
  if(guard.slot!==2)guard.slot=0;tool=0;guard.safe=1.35;if(!touchUI&&!c.rig)toast(c.style>=15?carNames[c.style]+' · Shift 冲刺 · F 下车':(followBack?'跟车视角 · 按 X 进车内':'已进入车内 · 按 X 切到车外')+' · F 下车',3.2)
 }
 syncUI()
}
function returnRig(broken=false){
 const c=vehicle,g=guard||libre;if(!c||!g)return;
 const from=c.support;let afloat=false;
 if(from>=0&&rigs[from]&&g.tipLeft>0&&g.lastSupport?.startsWith(rigs[from].name+' · '))g.tipLeft=0;
 if(!c.rig){board();if(broken)wreck(c)}
 else{
   vehicle=null;afloat=RigRide.leave(c,broken);
 }
 if(!c.wyrm&&from>=0&&guard&&!g.free)g.ready[from]=max(g.ready[from],broken?rigs[from].cd:6);
 restorePerspective(null);rush=0;g.safe=2;tool=0;lookFree=0;shaking=.08;
 if(c.wyrm){c.fireEnd=-1;c.airMix=0;toast(broken?'烬羽暂时离开 · 可重新召唤':parkedRigs.includes(c)?'已落地 · 靠近可再次骑乘':'天龙已收回 · 随时可以重新召唤');viewCamera(.04);syncUI();return}
 if(broken){if(c.rig&&typeof GarageWear!=='undefined')GarageWear.wreck(c);ring(V(c.x,c.y+1,c.z),5,0xfcb235,.46);sfx('impact');toast('载具损坏 · 已安全撤离')}
 else if(afloat)toast(parkedRigs.includes(c)?'已下水 · 游近可再登乘':c.park?'已下水 · 载具已收回':touchUI?'已下水 · 点调度可再呼叫':'已下水 · G 可再调度');
 else if(c.rig&&parkedRigs.includes(c)&&RigRide.read(c)?.resting)toast(touchUI?'已停在屋顶 · 靠近点登机':'已停在屋顶 · 靠近按 F 再登机');
 else toast('已返回地面');
 viewCamera(.04);syncUI()
}
function deploy(i){
 if(i===4)return Firefriend.summon();
 if(i>3||i<0)return;

 const g=guard||libre;if(gate!=='fleet'||!g||!g.rides[i]||g.ready[i]>0||vehicle?.support===i&&!vehicle.wyrm)return;
 if(vehicle)returnRig();
 let a=player.a,x=player.x,z=player.z,def=rigs[i];
 // A dispatched craft may wait on a roof. Recalling that type only retires
 // its previous temporary craft, never a vehicle placed with a key.
 if(i>=2)for(let j=parkedRigs.length-1;j>=0;j--){
    const old=parkedRigs[j];
    if(old.roofSupport&&old.support===i)parkedRigs.splice(j,1)
 }
 if(!i){
   if(!overWater(x,z))[x,z]=clearSpot(x,z,1.67);
   const c=addCar(x,z,a,Motor.spec[4].color,4,false,false);
   player.x=x;player.z=z;player.y=c.y;board(c);
   vehicle.support=0;if(g.rushMode)vehicle.invOrigin='cheat';
 }else{
   let h=currentAt(x,z).h;
   if(i===1&&z<coast){[x,z,h]=floodLaunch(x,z);if(z>=coast)a=PI;else if(isRiver(x,z))a=riverBearing(x,z)}
   const ferry=g.free&&i>1&&z>=coast&&g.ringIndex<12&&overWater(x,z);
   const y=i===1?h:ferry?h+5.8:min(505,max(11,terrainDeck(x,z)+10,player.y+7));
   vehicle={type:'rig',support:i,rig:true,x,y,z,a,sp:0,turn:0,roll:0,pitch:0,vx:0,vy:0,vz:0,slip:0,door:0,bot:false,drive:0,step:0,trip:0,shot:1.3,dmg:0,light:0,locked:0};
   if(g.rushMode)vehicle.invOrigin='cheat';
   driveCam=a;lookFree=1.6;player.a=a;player.fly=player.swim=false;player.p=i===1?-.136:-.456;
   if(i>1)while(obAt(x,vehicle.y,z,1.51,1.55)&&vehicle.y<505)vehicle.y+=.82;
 }
 if(vehicle.rig)RigRide.mount(vehicle,true);
 vehicle.hull=vehicle.hullMax=def.hull;g.safe=2.5;restorePerspective(vehicle);tool=0;viewCamera(.12);
 g.trips[i]++;if(race)race=null;closeSheet(true);until=0;const guide=touchUI?i>=2?'↑ / 降 控制高度':'摇杆驾驶 · 向上推过边缘加速':i>=2?'空格上升 / C 下降':'WASD 驾驶';
 g.lastSupport=def.name+' · '+(i===0?(touchUI?'点右上角按钮切换视角':'按 X 切换车内和车外视角'):guide);g.tipLeft=4.2;
 if(!guard)toast(g.lastSupport+(touchUI?'':' · E 离开'),3);sfx('engine');ring(V(vehicle.x,vehicle.y+.4,vehicle.z),5.8,0x47ddff,.53);
 if(i===1){g.hintBoat=0;toast(z>=coast?'快艇已在外港下水':isRiver(x,z)?JinYueLakes.basins.some(b=>b.p.some(p=>abs(x-p[0])<13&&abs(z-p[1])<=p[2]*.5+8))?'锦城湖 · 环湖巡游':'锦江航道 · 顺流可达外海':'洪水航行 · 沿积水前进')}
}
function fleetTick(t){
 RigRide.settle(t);
 const g=guard||libre;
 for(let i=0;i<4;i++)g.ready[i]=max(0,g.ready[i]-t);
 const c=vehicle;if(!c)return;
 if(!c.hullMax){c.support=-1;c.hull=c.hullMax=82}
 if(c.rig){
   RigRide.update(c,t);if(c!==vehicle)return;
   const i=c.support,boat=i===1,s=sin(c.a),b=cos(c.a);
   c.shot-=t;
   if(c.wyrm)Firefriend.update(c,t);
   if(i===2&&!c.wyrm&&c.shot<=0&&monsters.length){
    let n=closestEnemy(c,49);
    if(n){
     c.shot=1.51;const point=enemyCenter(n);
     trace(V(c.x,c.y+.2,c.z),point,0x72ebff,.22,.097);
     wound(n,26+g.level*4,'rig',true);
    }
   }
   if(boat&&abs(c.sp)>3&&rnd()<t*25){
     for(let a of [-1,1])spark(V(c.x-s*1.69+b*a,c.y+.36,c.z+b*1.69+s*a),2.9,0x7efbff)
   }
 }
 for(let n of monsters){
  if(n.dead||n.spawn>0||abs(c.sp)<4.1||n.rammed>0)continue;
  if(n.giant?GiantArt.gap(n,c)<2.1:abs(n.y-c.y)<=2.2&&blip(n,c)<n.radius+2.1){
    wound(n,round(abs(c.sp)*(c.support===0?8.7:5.31)), 'ram',false);
    n.rammed=.83;c.sp*=.73;shaking=.118;c.hull-=n.kind==='king'?23:3;sfx('bonk')
  }
 }
 if(c.hull<=0)returnRig(true)
}
function rigCamera(t){
 const c=vehicle,i=c.support,boat=i===1,jet=i===3;
 viewChanged=false;
 if(c.wyrm)return Firefriend.lens(c,t);
 const pitch=clamp(player.p,-1.25,.64),f=forward(driveCam,pitch);
 const ride=RigRide.read(c),pulse=ride?.bump||0;
 // Extend the exterior view smoothly at speed. Keep both view angles under
 // the same heading and manual look controls as the fixed cockpit seat.
 const chase=(i===2||jet)&&!modeCam&&ride;
 if(chase){
   ride.boom=damp(ride.boom||0,clamp(abs(c.sp)/(jet?83:43)),4.62,t);
   ride.lead=damp(ride.lead||0,clamp(c.vy/18,-1,1),5.2,t)
 }
 const speed=chase?ride.boom:0;
 const p=V(c.x,c.y+(boat?2.46:jet?2.47:3.04)-pulse*.058,c.z);
 if(chase)p.y+=speed*.77+ride.lead*.52;
 p.addScaledVector(forward(driveCam),max(.31,-f.y)*(boat?3.66:5.37)+speed*1.06);
 const d=modeCam?0:boat?10.87:jet?15.94+speed*4.38:15.17+speed*3.52;
 if(!modeCam){
   const room=followSpace(p,f.clone().negate(),d+.28);
   camera.position.copy(p).addScaledVector(f,-max(.31,min(d,room-.28)));
   camera.position.y=max(camera.position.y,currentAt(camera.position.x,camera.position.z).h+.53,.56);
   camera.lookAt(p.copy(camera.position).add(f))
 }else{
   const eye=V(c.x,c.y+(boat?1.6:1.38)-pulse*.091,c.z);
   // Pivot at the driver's seat. Looking around must not move the seat.
   const axis=forward(c.a,c.pitch||0),hit=scanRay(eye,axis,2.71,false),low=(ride?.floor??0)+.294;
   const reach=min(2.54,max(.031,hit.d-.168),axis.y<-.025?max(.031,(eye.y-low)/-axis.y):2.54);
   camera.position.copy(eye).addScaledVector(axis,reach);
   camera.rotation.set(pitch,-driveCam,-c.roll*.17,'YXZ')
 }
 camera.fov=damp(camera.fov,aiming?44:67+min(9,abs(c.sp)*.23),9,max(.002,t));
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
const rigBase=M();
function drawRig(c=vehicle){
 if(c?.wyrm)return Firefriend.show(c);
 if(c&&typeof drawAero==='function'&&drawAero(c))return;
 if(!c?.rig||c===vehicle&&modeCam)return;
 const k=c.support,blue=0x135b74,steel=0x212e43,orange=0xff9931,white=0xe5e6d6,glass=0x154468,led=0x64ffff;
 const b=trs(rigBase,c.x,c.y,c.z,1,1,1,-c.a,c.pitch,c.roll);
 const box=(x,y,z,w,h,d,color,a=0,p=0,r=0,tex=5,B=dyn)=>model(b,x,y,z,w,h,d,color,tex,a,p,r,B);
 if(k===1){
   box(0,.16,0,2.42,.7,4.78,blue);box(0,.38,-.26,2.21,.46,5.41,orange);box(0,.68,.47,1.92,.232,3.61,white);
   box(0,.85,-1.71,1.81,.524,1.42,white,0,-.14);box(0,1.14,-1.38,1.87,.611,.264,glass,0,.32);
   box(0,1.02,.34,1.35,.632,.894,steel);box(0,1.16,1.53,1.56,.32,.56,steel);
   for(let a of [-1,1]){
    box(a*1.08,.46,-.141,.39,.42,4.78,steel);box(a*.81,.43,-2.43,.721,.35,1.721,orange,a*.56);
    box(a*1.1,.52,-1.237,.41,.14,1.313,led,0,0,0,7);
    box(a*.74,.44,2.49,.39,1.04,.58,steel);
    for(let j=0;j<8&&abs(c.sp)>2;j++)box(a*(1.1+j*.211),.114,1.6+j*.54,.16+.05*cos(j+sim*22),.041,.73,0xa7faff,.31*a,0,0,7)
   }
 }else if(k===2){
   box(0,.741,-.2,2.47,1.76,3.57,blue);box(0,.455,-1.93,2.28,1.28,1.92,orange,0,.191);
   box(0,1.033,-1.82,2.36,1.09,1.77,glass,0,.252);box(0,.67,3.11,.68,.697,4.521,blue,0,-.113);
   box(0,1.39,5.2,.262,1.68,1.077,orange,0,-.369);box(0,1.74,4.89,2.55,.157,.63,white);
   box(0,1.812,0,.302,.946,.302,steel);box(0,2.32,0,.731,.21,.731,orange);
   for(let j=0;j<4;j++){
    let a=sim*(c===vehicle?23:1.09)+j*HPI;
    box(sin(a)*2.45,2.26,cos(a)*2.45,.296,.079,4.62,steel,a);
    box(sin(a)*4.57,2.26,cos(a)*4.57,.31,.09,.531,orange,a);
    box(.24,1.39+sin(a)*.59,5.26+cos(a)*.59,.154,.137,1.08,steel,0,-a)
   }
   for(let a of [-1,1]){
     box(a*.924,-.492,0,.149,.125,4.46,steel);box(a*1.551,.477,-.117,.91,.27,1.943,orange);
     box(a*1.252,.929,-.227,.087,.7,1.13,glass);
     for(let f of [-1,1])box(a*.92,-.16,f,.148,.67,.18,steel)
     box(a*.733,.84,1.538,.362,.34,.12,led,0,0,0,7)
   }
 }else{
   box(0,.374,0,1.681,1.032,5.421,steel);box(0,.396,-2.67,1.293,.884,3.482,white,0,0,0,5,hides);
   box(0,.893,-1.113,1.346,.87,2.67,glass,0,.057,0,6,hides);
   for(let a of [-1,1]){
    box(a*1.969,.416,.7,4.381,.271,1.916,white,-a*.59);
    box(a*2.73,.552,1.383,3.049,.076,.644,orange,-a*.59);
    box(a*3.522,.628,1.913,.228,.48,1.47,blue,-a*.24,0,a*.33);
    box(a*.952,.449,1.063,.866,.831,3.602,blue);
    box(a*1.114,1.072,2.06,.213,1.89,1.41,orange,0,-.492,-a*.282);
    box(a*.911,.45,3.004,.77,.65,.314,steel);box(a*.911,.45,3.224,.556,.471,.43,led,0,0,0,7);
    box(a*.911,.45,3.86,.361,.36,1.5+.38*sin(sim*37),0x78eeff,0,0,0,7,ridges)
   }
 }
}
