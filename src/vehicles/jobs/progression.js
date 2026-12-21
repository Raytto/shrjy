 function openDoors(j){
    const {p,c,k}=j;
    j.loading=1;j.wait=0;j.t=j.watch=0;j.ahead=null;
    if(k==='medic'&&!j.i&&p.actual&&!p.actual.seated){
       j.held=p.actual;p.actual.seated=true
    }
    const board=k==='cab'||k==='bus'||k==='medic';
    if(board){if(k==='bus')c.door=1.46;sfx('door',.61)}
    if(k==='beacon'||k==='rescue')sfx('click');
    j.duration=k==='bus'?2.34:k==='medic'?1.82:k==='cab'?1.47:k==='works'?1.76:k==='show'?1.43:k==='fire'?.51:1.35;
    startWalk(j)
 }
 function progressStage(j){
    const p=j.p,k=j.k;
    if(j.i===j.route.length-1){
       if(p.actual&&(k==='rescue'||k==='beacon'))repairCar(p.actual,k==='rescue'?max(21,p.actual.hullMax*.41):9);
       if(k==='works'&&!j.c.scoopT)j.c.boom=0;
       leaveStop(j);
       finish(j);return
    }
    leaveStop(j);
    const message=phrase(j);
    ding(k);j.i++;
    if(!prepare(j)){stop('接应点暂时无法使用');return}
    toast(message,2.62)
 }
 function cleanApproach(j,dt){
    const c=j.c;
    const moving=dist(c,j);
    if(moving>96){stop();return false}
    j.dist+=moving;j.x=c.x;j.z=c.z;
    const accel=abs(c.sp-j.prevSpeed)/max(.004,dt);j.prevSpeed=c.sp;
    if(c.hull<j.hp-.025&&sim>j.nextBump){
       j.penalty+=.51;j.nextBump=sim+.61
    }
    if(speed(c)>9&&accel>18)j.penalty+=dt*.56;
    if(c.sliding>.84&&abs(c.slip)>5)j.penalty+=dt*.36;
    j.hp=c.hull;
    return true
 }
 function updateIncident(j){
    const p=j.p,k=j.k,c=j.c,old=p.actual;
    if(k==='fire'){
       const f=j.fire;
       if(c.spray>.12&&f.wet>now-.19&&c.jet&&dist(c.jet.end,f.p)<4.16)j.sprayed=true;
       if(f.out||!fires.includes(f)){
          if(f.heat<=0&&f.wet>now-.84&&j.sprayed)openDoors(j);
          else stop('火情已解除 · 无需继续出勤');
          return false
       }
       if(f.hot||f.truck)j.own=false;
       if(j.own)f.life=max(3.5,f.life);
       return true
    }
    if(!old)return true;
    if(k==='medic'){
       if(old.seated||old.follow||old===buddy||!old.rescuedDown&&old.vital===old.life&&!j.act&&(c.specialReady||0)<=j.ready+.001){stop('伤员已有人照看');return false}
    }else if(old.dead||old.bot||speed(old)>5.3||!cars.includes(old)){
       stop('车辆已离开现场');return false
    }
    p.x=old.x;p.y=old.y;p.z=old.z;
    return true
 }
 // The curb lane can carry buses too. Warn only on a closing gap; never steer or brake for the driver.
 function leadCar(j){
    const c=j.c,v=c.sp;
    if(v<1.61||j.loading||j.d<9){j.watch=0;j.ahead=null;return}
    if(v<3.41||!c.grounded)return;
    const si=sin(c.a),co=cos(c.a),front=c.def.d*.5,side=c.def.w*.5-.046;
    const far=min(42,v*.77+v*v*.052+3.01),reach=far+front+6.11;
    for(const q of cars){
       if(q===c||q.dead||q.rig||!q.def||q===j.p.actual||abs(q.y-c.y)>1.73)continue;
       const x=q.x-c.x,z=q.z-c.z,d=x*si-z*co;
       if(d<1.32||d>reach)continue;
       const l=abs(x*co+z*si);if(l>5.38)continue;
       const ax=cos(q.a-c.a),az=abs(sin(q.a-c.a));
       if(l>side+(q.def.w*abs(ax)+q.def.d*az)*.5)continue;
       const diff=v-max(0,q.sp*ax);
       if(diff<1.31)continue;
       const near=d-front-(q.def.d*abs(ax)+q.def.w*az)*.5;
       if(near>=min(far,2.67+v*.66+diff*diff*.052))continue;
       // Confirm sustained approach over two observations; keep the same colour through a short speed fluctuation.
       if(j.ahead===q||near<max(2.17,.49*v)||j.watch>sim)j.watch=sim+.876;
       j.ahead=q;return
    }
    j.ahead=null
 }
 function tick(dt){
    agePeople(dt);cityBus(dt);
    const j=trip;if(!j)return;
    if(!can()||vehicle!==j.c){stop();return}
    if(!cleanApproach(j,dt))return;
    const {k,c,p}=j,s=speed(c);
    if(!j.loading&&!updateIncident(j))return;
    j.next-=dt;
    if(j.next<=0){
       j.next=.084;progress(j);leadCar(j);
       if(p.site&&p.shelter?.anchor?.dead){p.site=false;j.sign=space(p,-2.08)}
       if(!j.loading&&!p.actual){
          const y=grade(p);
          if(abs(y-p.y)>1.1||currentAt(p.x,p.z).h>p.y+.72||abs(grade(p.curb)-p.curb.y)>1.23){
             stop('停靠点已受损 · 可重新接单');return
          }
       }
    }
    j.d=dist(c,p);
    const special=(c.specialReady||0)>j.ready+.001;
    j.ready=c.specialReady||0;
    if(j.loading){
       if(k!=='fire'&&(s>3.2||j.d>p.radius+2.9)){
          j.loading=0;j.wait=0;j.t=0;
          if(j.held&&!j.i){j.held.seated=false;j.held=null}
          if(k==='works'&&!c.scoopT)c.boom=0;
          resetWalk(j);toast('先停稳，完成交接再出发',1.55);return
       }
       j.t=min(j.duration,j.t+dt);
       const t=j.t/j.duration;
       if(k==='bus'&&t<.82)c.door=max(c.door,1.37);
       if(k==='works'&&!c.scoopT)c.boom=.5-.5*cos(TAU*t);
       if(k==='show'&&((!j.captures&&t>.39)||(j.captures===1&&t>.81))){
          j.captures++;j.flash=sim+.161;ding(k)
       }
       animateWalk(j,t,dt);
       if(t>=1)progressStage(j);
       return
    }
    idleWalk(j,dt);
    const dy=abs(c.y-p.y),stopped=s<1.83,parked=j.d<=p.radius&&dy<2.14&&c.grounded;
    if(k==='fire')return;
    if((k==='medic'&&!j.i||k==='rescue')){
       const range=k==='medic'?11.83:8.92;
       if(special&&dist(c,p.curb)<range&&dy<2.17){
          j.act=true;
          if(k==='medic')toast('完成急救 · 停稳后转运',1.23);
          else toast('脉冲已生效 · 正在检查车辆',1.23)
       }
       if(!j.act)return;
       if(dist(c,p.curb)<range+(k==='rescue'?1.24:0)){
          if(stopped)openDoors(j)
       }
       return
    }
    if(k==='beacon'&&!c.siren){j.wait=0;return}
    j.wait=parked&&stopped?j.wait+dt:0;
    if(j.wait>(k==='beacon'?.86:.287))openDoors(j)
 }
