 // One radial cut can affect hundreds of fragments. Merge nearby events first.
 function alarm(p,r,count,impact){
    const c=vehicle||player;
    if(!c||!guard||guard.free||director||abs(c.x-p.x)>71+r||abs(c.z-p.z)>71+r||abs(c.y-p.y)>66+r)return;
    const power=clamp(Math.log2(1+count)*.081+r*.059+(impact?.26:0),.06,1);
    const reach=12+power*24;
    for(const e of incidents)if(sim-e.created<.32&&square(e,p)<16){
       e.reach=max(reach,e.reach);e.power=max(e.power,power);e.time=sim;return
    }
    if(incidents.length>=5)incidents.shift();
    incidents.push({x:p.x,y:p.y,z:p.z,reach,power,time:sim,created:sim,id:++stamp})
 }
 // When clear, prefer an escape on this same footpath. Probe the ground as
 // well as obstacles. No teleport or path edits, even beside an excavated road.
 const bearings=[0,.47,-.47,.97,-.97,1.49,-1.49];
 function retreat(n,source,duration,peek=false){
    const outward=atan2(n.x-source.x,n.z-source.z)+(peek?PI:0),side=n.id%2?1:-1;
    for(let b of bearings){
       const yaw=outward+b*side,x=sin(yaw),z=cos(yaw),end=duration*4.63+.39;
       if(n.speed>2.25&&abs(ang(n.a,yaw))>1.86)continue;
       let ok=true;
       for(let j=1;j<=4&&ok;j++){
          const u=n.x+x*end*j*.25,v=n.z+z*end*j*.25;
          if(ranStep(u,v)||!RoadReal.clearLane(u,v,-.5)||overWater(u,v)||abs(floorAt(u,n.y,v,.23)-n.y)>.36||obAt(u,n.y,v,.32,1.68)){ok=false;break}
          for(const c of localCars)if(abs(c.y-n.y)<2.17&&(c.x-u)**2+(c.z-v)**2<((c.def?.d||4)*.5+.42)**2){ok=false;break}
       }
       if(ok){
          n.heading=yaw;n.panic=duration;
          n.wait=n.look=n.wave=0;
          return true
       }
    }
    return false
 }
 function worry(n,h,run,cause){
    const r=n.rn;
    r.fx=h.x;r.fz=h.z;r.cause=cause;
    r.alarm=sim+1.04;r.wary=sim+3.05+(r.key%6)*.43;r.calm=r.wary+3.27;
    r.at=max(r.at,r.calm+1.3);
    if(r.act==='help'&&!run&&square(n,h)>5.8**2)return;
    if(r.act&&r.act!=='shield')clear(r,n);
    if(!free(n)||inWay(n))return;
    if(n===sayWho&&now<talkEnd){
       if(r.said!==talkLine||r.ownUntil<=now)return;
       talkEnd=now;r.chat=0;reply=null
    }
    n.wave=n.look=0;
    if(cause==='break'&&(r.tone==='curious'||r.tone==='open'&&r.key%3===0)&&r.retry<=sim&&!playing(guard)&&square(n,h)>9.8**2&&abs(n.y-h.y)<4.7&&(!h.power||h.power<.98||square(n,h)>15.4**2)){
       r.retry=sim+2.95;
       if(retreat(n,h,.53+(r.key%2)*.15,true)){
          r.approach=sim+3.12;r.alarm=sim+.73;
          share(r,pick(['给我留个位置！','你站开点，挡着我拍了！','等哈，横屏还是竖屏？']),5);
          clear(r,n);return
       }
    }
    if(run&&r.retry<=sim){
       r.retry=sim+1.79;
       if(retreat(n,h,.64+.09*(r.key%4))){clear(r,n);return}
    }
    if(r.act!=='shield'&&n.speed<2&&stands<4){
       stands++;
       pose(n,run||n.id%3===2?'shield':'watch',.69+.086*(r.key%4),h);
       hold(n,r)
    }
 }
 function danger(n,hot){
    const r=n.rn;
    if(n.seated||n.swim||n.rescuedDown>0||n.down)return;
    let event=null,worst=0;
    for(const h of incidents){
       if(h.id<=r.seen)continue;
       const dd=square(n,h)+((n.y+1.24-h.y)*.63)**2;
       if(dd>h.reach*h.reach)continue;
       const strength=(h.power+.39)*(1-dd/(h.reach*h.reach));
       if(strength>worst){event=h;worst=strength}
    }
    r.seen=stamp;
    if(event)worry(n,event,worst>(r.tone==='quick'?.41:r.tone==='curious'?.74:.57),'break');
    if(r.alarm>sim+.33||!hot)return;
    let risk=null,ratio=1,cause='';
    const check=(p,range,reason)=>{
       if(abs(n.x-p.x)>range||abs(n.z-p.z)>range||abs(n.y-p.y)>max(5,range))return;
       const k=square(n,p)/(range*range);
       if(k<ratio){risk=p;ratio=k;cause=reason}
    };
    for(const f of fires)if(!f.out)check(f.p,5.1+f.rad,'smoke');
    for(const a of cascades)check(a.breakAt||a.b,16.7,'break');
    for(const h of hazards)if(!h.dead)check(h,h.r+2.4,'monster');
    for(const m of monsters)if(!m.dead&&m.spawn<=.11)check(m,m.kind==='king'?20:5.8+m.radius,'monster');
    if(risk)worry(n,risk,ratio<.81,cause)
 }
 // A walker at the kerb should move to the clear side of a passing vehicle,
 // not reflexively turn into the lane. A fast direct hit still uses carMotion.
 function dodge(n,c){
    const r=n.rn;
    if(!r||!c?.def)return false;
    if(abs(c.y-n.y)>1.89||n.swim||n.down||n.rescuedDown||n.follow||n===buddy||n.panic>0||n.overtime>sim||r.yieldUntil>sim)return true;
    const dx=n.x-c.x,dz=n.z-c.z,s=sin(c.a),k=cos(c.a),f=c.sp<0?-1:1;
    const x=f*s,z=-f*k;
    const side=dx*k+dz*s,front=dx*x+dz*z,width=c.def.w*.5+.41,len=c.def.d*.5+.17;
    if(front< -len*.57||abs(side)>width+2.94)return true;
    const vx=n.speed*sin(n.a),vz=n.speed*cos(n.a),across=vx*k+vz*s;
    const eta=clamp((front-len)/max(2.5,abs(c.sp)-vx*x-vz*z),0,.85);
    const crossing=n.roadWalk?.walk,drift=side+across*eta;
    if(abs(side)>width+.24&&side*drift>0&&abs(drift)>width+.21||
       crossing&&abs(drift)>width+.4&&across*drift>0)return true;
    if(front<0&&abs(side)>width)return true;
    if(n.vendor&&liveStop(n.vendor)&&abs(side)>width)return true;
    // Once committed, let the normal walk cycle finish the sidestep, then let
    // the signal controller resume its own waypoint and crossing reservation.
    // If the far side is too far away, retreat to the nearer stripe. A person
    // already moving the other way needs a fraction longer to turn and brake.
    const moving=Math.sign(across),madeIt=crossing&&abs(across)>.76&&across*drift>0&&
       moving*side+eta*3.4>width+.26;
    const sign=madeIt?moving:abs(side)>.43?Math.sign(side):abs(across)>.69?moving:side<0?-1:1;
    const step=clamp(width+.68-side*sign,crossing&&sign*across<-.61?1.55:.89,2.29);
    const onRoad=ranStep(n.x,n.z)===2;
    r.yieldUntil=sim+.19;
    for(const tilt of [0,.36,-.36,.78]){
       const u=k*sign*cos(tilt)+x*sin(tilt),v=s*sign*cos(tilt)+z*sin(tilt);
       const distance=step+.28;
       let safe=true;
       for(let j=1;j<=3&&safe;j++){
          const X=n.x+u*distance*j/3,Z=n.z+v*distance*j/3;
          if(!onRoad&&ranStep(X,Z)===2||overWater(X,Z)&&bridgeTop(X,Z,n.y+.47)<n.y-.31||
             abs(floorAt(X,n.y,Z,.24)-n.y)>.36||obAt(X,n.y,Z,.318,1.68)){safe=false;break}
          for(const a of cars){
             if(a===c||a.dead||abs(a.y-n.y)>2.23||abs(a.x-X)>8||abs(a.z-Z)>8)continue;
             const I=X-a.x,J=Z-a.z,C=cos(a.a),S=sin(a.a);
             const L=I*S-J*C;
             if(abs(I*C+J*S)<a.def.w*.5+.34&&abs(L-clamp(L,min(0,a.sp*.42),max(0,a.sp*.42)))<a.def.d*.5+.34){safe=false;break}
          }
       }
       if(!safe)continue;
       n.heading=atan2(u,v);n.wait=n.look=n.wave=0;
       n.panic=step/4.63+.068;
       r.yieldUntil=sim+n.panic+.37;r.yieldAt=sim;
       return true
    }
    return true
 }
