 function heading(c,s,t,steer,ship,jet,v){
    const heli=helicopter(c);
    const turn=heli?2.49-.86*clamp(v/38):
       ship?1.02+.754*clamp(v*.153)-.426*clamp((v-8)/20):
       jet?s.ground?1.19*clamp(v*.25):1.569-.43*clamp((v-9)*.026):1.78-.35*clamp(v/22);
    let goal=turn*steer;
    if(jet&&s.ground&&c.sp<0)goal=-goal;
    // Use a visible banked turn rather than an instantaneous heading flip.
    if(jet&&!s.ground&&!s.auto){
       let lim=max(13,v*1.452),nx=c.x-CDTerrain.left<lim?1:CDTerrain.right-c.x<lim?-1:0;
       let nz=c.z-CDTerrain.top<lim?1:CDTerrain.bottom-c.z<lim?-1:0;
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
    if(speed>(o?2.1:6.1)&&(!s.guard||s.lastSolid!==o)){
       const load=o&&!o.rig&&o.type!=='car'?RoadLoad.craft(c,s,o,x,y,z):null;
       const hit=load?.p||V(x,y+.59,z),v=load?.vn??speed;
       s.guard=.42;s.lastSolid=o;
       if(v>1.5){
         shaking=max(shaking,min(.11,v*.008));s.bump=max(s.bump,min(.56,v*.043));
         if(load&&!load.broken&&v>4)TownSound.material(hit,v,load.mat);
         sfx(load?.damage>2.1?'panel':'bonk',clamp(v*.07,.22,1),hit);
         if(o){
           const damage=load?min(load.damage,(c.hullMax||100)*.58):round(clamp(v*.226,1,9));
           if(damage>.05)damageHull(c,damage)
         }else for(let j=0;j<5;j++)spark(hit,2.71,0xa2ebff)
       }
    }
    if(s.blocked>.49&&!s.tip){toast(c.support===1?'靠岸或水浅 · 先倒退再转向':touchUI?'前方受阻 · 按住 ↑ 升高':'前方受阻 · 按住空格升高',1.45);s.tip=2.8}
 }
 function update(c,t){
    if(!(t>0)||c.motorId&&(!Online.connected||c.motorHold))return;
    const s=read(c)||mount(c,!c.park),ship=c.support===1,jet=c.support===3;
    const steer=inputX(),acc=inputY(),up=isDown('Space'),down=isDown('KeyC'),boost=fullThrottle(acc);
    if(s.auto){
       if(!up)s.cancel=true;
       if(up&&s.cancel){s.auto=0;c.vy=max(-2.28,c.vy);toast('已取消自动降落',1.18)}
    }
    // Limit distance per collision probe during fast arcade fly-bys.
    const fast=c.wyrm&&abs(c.sp)>27;
    const rate=fast?max(96,ceil(abs(c.sp)*1.23)):jet&&abs(c.sp)>37?96:48;
    const n=min(fast?22:rate/8,max(1,ceil(t*rate))),dt=t/n;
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
    if(c.parkId){
       gas=ParkBoats.pull(c,t,stop?0:gas,steer);
       if(c.parkSeat>0)return
    }
    const old=c.sp,oldA=c.a,reverse=old*gas<0,flow=currentAt(c.x,c.z);
    const goal=stop?0:gas*(gas<0?11.55:boost?28:20);
    const response=stop?6.42:reverse?3.83:gas?1.99:1.24;
    if(c.jinjiang)JinjiangBoats.input(c,s,t,gas,steer,stop,boost);
    else{c.sp=damp(old,goal,response,t);if(!goal&&abs(c.sp)<.031)c.sp=0}
    const speed=abs(c.sp),pace=clamp(speed/27.5);
    if(!c.jinjiang)heading(c,s,t,steer,true,false,speed);
    const dx=sin(c.a),co=cos(c.a),sign=c.sp<0?-1:1;
    s.load=damp(s.load,clamp((c.sp-old)/t*.032,-1,1),6.3,t);
    s.thrust=damp(s.thrust,abs(gas)*.39+pace*.61,7.1,t);
    s.spray=clamp(1.11*pace+.33*abs(s.turn)*pace+.45*abs(s.load)*pace);
    const drift=c.parkId?0:.4;
    let x=clamp(c.x+(dx*c.sp+co*s.slide+flow.vx*drift)*t,CDTerrain.left+1,CDTerrain.right-1);
    let z=clamp(c.z+(-co*c.sp+dx*s.slide+flow.vz*drift)*t,CDTerrain.top+1,CDTerrain.bottom-1);
    let h=currentAt(x,z).h;
    const nose=c.jinjiang?c.d*.417:1.93;
    const bx=x+nose*dx*sign,bz=z-nose*co*sign;
    const dry=h<.18&&!overWater(x,z),bank=h<.18&&!overWater(bx,bz)&&currentAt(bx,bz).h<.18;
    const obj=obAt(x,h+.012,z,c.jinjiang?c.w*.455:.954,c.jinjiang?c.h:1.57)||speed>1.52&&obAt(bx,h+.012,bz,c.jinjiang?c.w*.34:.57,c.jinjiang?c.h:1.48)||
       trafficAt(c,x,h+.059,z,dx,co);
    if(dry||bank&&speed>.3||obj||c.jinjiang&&!JinjiangBoats.clear(x,z,c.a,c)){
       feedback(c,s,obj,t,speed,bx,h,bz);
       if(vehicle!==c)return;
       // Reject a rotation that alone would sweep the bow into a wall,
       // a neighbour or dry land. Still allow a pivot away from the bank.
       if(c.jinjiang&&c.a!==oldA&&(!JinjiangBoats.clear(c.x,c.z,c.a,c)||
          trafficAt(c,c.x,flow.h+.059,c.z,dx,co))){
          driveCam+=oldA-c.a;player.a+=oldA-c.a;c.a=oldA;
          c.turn=c.steer=s.turn=0
       }
       // Do not destroy steering when easing away from the shore.
       c.sp*=speed>1.8?-.14:.233;s.slide*=.32;
       x=c.x;z=c.z;h=flow.h
    }else s.blocked=0;
    const ocean=z>=seaStart&&overWater(x,z);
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
