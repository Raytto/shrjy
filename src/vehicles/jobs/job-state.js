 // Samples live only for the current stop. No world graph or pathfinding is updated on idle frames.
 function trace(j){
    const p=j.p,path=j.path;let lo=j.i?j.route[j.i-1].u:0;
    const line=j.line=[],steps=max(1,ceil((p.u-lo)/6));
    for(let i=0;i<=steps;i++){
       const r=p.actual?p:locate(path,mix(lo,p.u,i/steps));
       const prev=line[line.length-1];if(prev&&dist(prev,r)<.15)continue;
       line.push({x:r.x,y:r.y,z:r.z,a:r.a,u:r.u})
    }
    j.from=lo;j.rem=max(0,p.u-lo);j.length=max(j.rem,dist(j.c,p));j.nav=p;j.arc=lo;j.nextTurn='';
    progress(j)
 }
 function progress(j){
    const p=j.p,c=j.c,path=j.path;
    let best=Infinity,u=p.u,pt=p;
    for(const v of j.line){
       const q=(c.x-v.x)**2+(c.z-v.z)**2;
       if(q<best){best=q;u=v.u;pt=v}
    }
    const drift=sqrt(best),d=dist(c,p),ahead=clamp(16+speed(c)*1.6,17,48);
    j.arc=u;j.d=d;j.offset=drift;
    j.rem=drift>22?max(d,p.u-u+drift):max(d,p.u-u);
    j.nav=d<18||p.actual?p:drift>35?pt:locate(path,min(p.u,u+ahead));
    j.nextTurn='';j.turnAt=0;
    if(path.corner&&path.corner<p.u&&u<path.corner+1.5&&path.corner-u<85){j.nextTurn=path.turn;j.turnAt=max(1,path.corner-u)}
    if(j.rem<74&&!p.actual){
       const dx=(p.x-c.x)*cos(p.a)+(p.z-c.z)*sin(p.a);
       if(!j.nextTurn&&abs(dx)>5.7&&d>p.radius)j.nextTurn=dx>0?'靠右':'靠左'
    }
 }
 const jobLine=(j,p=j.p)=>{
    const i=j.i,last=i===j.route.length-1;
    switch(j.k){
      case 'cab':return i?'送乘客':'接乘客';
      case 'bus':return last?'终点下客':i?'换乘站':'首站上客';
      case 'coffee':return i?'送到手':'取咖啡';
      case 'cargo':return i?'卸货':'装货';
      case 'show':return i?'封面照':'街拍点';
      case 'works':return '清障点';
      case 'beacon':return '故障车';
      case 'rescue':return '事故车';
      case 'fire':return '扑灭火点';
      case 'medic':return i?'医疗站':'接伤员'
    }
 };
 function phrase(j){
    const i=j.i,k=j.k,p=j.route[i+1],n=j.people[0];
    if(k==='cab')return (n?n.name+'：':'')+'麻烦到'+p.title+'，谢谢！';
    if(k==='bus')return '叮咚，下一站  '+p.title+(i?' · 终点站':'');
    if(k==='medic')return '已接到伤员 · 送往'+p.title+'医疗点';
    if(k==='coffee')return '两杯热拿铁 · '+p.title+'门口交接';
    if(k==='cargo')return '装车完毕 · '+p.title+'卸货';
    return '取景完成 · 下一处 '+p.title
 }
 function ding(kind,end=false){
    if(kind==='bus'){tone(790,790,.24,.041,'sine');tone(554,554,.36,.044,'sine',.18)}
    else if(kind==='show'){sfx('click');tone(1433,1132,.041,.054,'triangle',.14)}
    else sfx(end?'chime':'door',.65)
 }
 function prepare(j){
    j.p=j.route[j.i];j.wait=j.loading=j.t=0;j.ready=j.c.specialReady||0;
    j.act=false;j.captures=j.watch=0;j.ahead=null;
    const {k,p}=j;
    if(k==='fire'){
       if(p.actual)j.fire=p.actual;
       else{
          const n=p.curb,o=drySurface(n.x,n.y,n.z);
          if(!o||fires.length>=22||fires.some(f=>!f.out&&dist(f.p,o)<2.55))return false;
          j.fire=makeFire(o,null,1.34,false);
          if(!j.fire)return false;
          j.own=true;j.fire.life=36
       }
    }
    j.walk=[];j.next=0;
    prepareActors(j);trace(j);return true
 }
 function release(j,completed=false){
    if(!j)return;
    if(j.own&&j.fire&&!j.fire.out&&!j.fire.hot&&!j.fire.truck){
       j.fire.out=true;j.fire.life=.01;
       const id=fires.indexOf(j.fire);if(id>=0)fires.splice(id,1)
    }
    if(j.k==='works'&&j.loading&&!j.c.scoopT)j.c.boom=0;
    if(j.held){
       const n=j.held;j.held=null;
       if(crowd.includes(n)){
          n.seated=false;
          if(completed){
             const a=j.p.curb;
             Object.assign(n,{x:a.x,y:a.y,z:a.z,path:null,vy:0,vx:0,vz:0,panic:0,down:0,swim:false,wait:2.12,wave:2.48,look:2.11,speed:0,stay:sim+4})
          }
       }
    }
 }
 function stop(note=''){
    release(trip);trip=null;
    if(note)toast(note,1.68)
 }
 function clear(){
    stop();retired.length=shelters.length=0;refresh=0;badges.clear();history.length=0;serial=0;
    call.hidden=true
 }
 function key(){
    return padActive&&action()
 }
 function jobLabel(role){
    return trip&&trip.c===vehicle?trip.confirm>sim?'确认收车':'收车':role.call
 }
 function sceneKeys(add){
    const role=can();if(!role)return;
    // Keep exit available while picking up work. A change of driver,
    // job or confirmation state invalidates an earlier keyboard prompt.
    add('ride-job',65,action,trip?.c===vehicle?trip:vehicle,null,jobLabel(role))
 }
 function action(){
    const r=can();
    if(!r||gate||paused)return false;
    if(freeCursor&&!touchUI)playMouse();
    if(trip&&trip.c!==vehicle)stop();
    if(trip){
       if(trip.confirm>sim){stop('已收车 · 随时可重新接单');sfx('click')}
       else{trip.confirm=sim+2.72;toast('再次点收车可取消本单，继续驾驶仍可完成',2.37)}
       return true
    }
    const c=vehicle;
    if(c.x<west&&!CDTerrain.plain(c.x,c.z)&&!Peak.roadAt(c.x,c.z)){toast('驶回西岭盘山路再接单');return true}
    if(!c.grounded||carWater(c)||c.soak>.23){toast('驶回干燥路面再接单');return true}
    const q=plan(c,r);if(!q){toast('前方没有合适停靠点 · 换个方向或靠近主路');return true}
    const j={...q,c,k:r.kind,role:r,i:0,people:[],confirm:0,hp:c.hull,dist:0,x:c.x,z:c.z,penalty:0,prevSpeed:c.sp,nextBump:0};
    if(!prepare(j)){release(j);toast('附近有其他出勤任务 · 换段街道再试');return true}
    trip=j;serial++;
    const place=j.p.title;
    const t=r.kind==='cab'?j.queue[0].name+'正在招手':r.kind==='bus'?'首站上客，全程三站':r.kind==='fire'?'前往火点，靠近后持续喷水':r.kind==='medic'?'靠近伤员，急救后再转运':r.kind==='show'?'在两处取景点停车拍照':r.kind==='works'?'靠近路障，停稳后清运':r.kind==='rescue'?'靠近后释放救援脉冲':r.kind==='beacon'?'停车打开警示灯引导通行':r.kind==='coffee'?'取两杯咖啡，送到指定街口':'停稳装货，再送到驿站';
    toast(place+' · '+t,2.96);sfx('click');hud();return true
 }
 function finish(j){
    const first=!badges.has(j.k),bonus=j.penalty<.42,c=j.c;
    const value=round(550+(j.route.length-1)*380+min(880,j.dist*1.29)+(bonus?220:0));
    const paid=typeof addSnacks==='function'?addSnacks(first?2:1):0;
    const fix=min(round(max(0,c.hullMax-c.hull)),bonus?13:8);
    if(fix>0)repairCar(c,fix);
    if(j.k==='cab'||j.k==='bus')stats.rides++;
    if(j.k==='medic'&&!j.route[0].actual)guard.aided++;
    badges.add(j.k);
    if(typeof cityFeat==='function')cityFeat('service',j.k);
    const label={cab:'送达 · 谢谢师傅',bus:'接驳到站',medic:'完成转运',fire:'明火已清除',rescue:'援助完成',beacon:'恢复通行',works:'路面清理完毕',coffee:'咖啡已签收',cargo:'补给已交接',show:'街拍完成'}[j.k];
    const before=score;award(value,j.role.title);
    const amount=score-before;
    history.unshift([j.k,round(j.dist),amount,bonus]);if(history.length>8)history.length=8;
    let line=label+' · '+(bonus?'平稳 ':'')+'+'+amount+' 分'+(paid?' · 零食 +'+paid:'')+(fix>0?' · 维修 +'+fix:'');
    if(touchUI&&line.length>26)line=label+'  +'+amount+(paid?' · 零食 +'+paid:'');
    toast(line,3.31);
    ding(j.k,true);ring(V(c.x,c.y+.24,c.z),4.27,0x69ffdc,.53);
    release(j,true);trip=null
 }
