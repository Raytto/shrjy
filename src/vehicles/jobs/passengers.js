 // Waiting travellers have no combat or traffic slot. After a trip they can rejoin the budgeted pedestrian pool.
 const names=['林工','阿宁','小申','陈老师','糖糖','朱工','小余','程姐','阿杰','小青'];
 const coats=[0xf4bd50,0x51aeaa,0xf3825b,0xe4e7ed,0x5985ac,0x5c8a71,0xf2c058,0xe3a1b3];
 function actor(q,i,kind='',other=null){
    const id=37+serial*7+i,k=id%8,work=kind==='office',crew=kind==='crew',medical=kind==='aid',patient=kind==='patient';
    const hue=crew?0xf2a436:medical?0x1cb69a:coats[k],hair=k%3?0x1c2a37:0x8c5242;
    return {id,jobStyle:crew?7:medical?9:work?0:6,x:q.x,y:q.y,z:q.z,a:q.a,step:id*.748,role:crew?6:2,variant:crew?0:medical?3:work?2:k%6,palette:other?.palette??hue,
       name:other?.name??names[id%names.length],skin:other?.skin??[0xffbe8c,0xffc58f,0xe5a675,0xffcd94][k%4],hair:other?.hair??hair,pants:other?.pants??0x26384a,
       card:work||medical?medical?0xe3f6f2:0x3888e9:0,carry:kind==='cup'?4:kind==='camera'?2:work?1:0,phoneAt:kind==='camera'?1:-1,work,tilt:0,speed:0,wave:0,wait:1,
       strike:0,look:0,down:0,panic:0,angry:0,follow:false,courtSit:patient,swim:false,pose:kind,hide:false}
 }
 function space(p,n,right=0){
    const origin=p.curb;
    for(const d of [n,-n,n*.77,-n*.77,n*1.27,-n*1.27]){
       const b=wrap(origin,right,d);
       if(abs(origin.y-b.y)>.56||overWater(b.x,b.z)||obAt(b.x,b.y+.07,b.z,.37,1.81,.21))continue;
       return b
    }
    return wrap(origin,0,n*.51)
 }
 function prepareActors(j){
    const {p,k,i}=j;
    j.queue=[];j.staff=[];j.out=[];j.mid=k==='bus'&&i===1;
    if(k==='works'){
       j.pile=wrap(p,.672,3.546);j.barrier=wrap(p,max(1.76,p.side-.927),4.947)
    }
    if(k==='coffee'||k==='cargo')j.table=space(p,1.73,.26);
    if(k==='show')j.table=space(p,1.27);
    if(k==='medic'&&i){j.table=space(p,-2.67,.581);j.sign=space(p,-3.97)}
    if(k==='bus'&&!p.site)j.sign=space(p,-2.08);
    if(k==='cab'&&i)j.sign=space(p,-1.57,.21);
    const start=(kind,idx=0)=>actor(idx?space(p,idx*1.27):p.curb,idx,kind);
    if(k==='cab'||k==='bus'||k==='medic'){
       if(i>0)j.out=j.mid?j.people.slice(0,1):j.people.slice();
       if(!i||j.mid){
          if(k==='medic'){
             if(!p.actual)j.queue.push(start('patient'))
          }else{
             j.queue.push(start(k==='cab'||!i?'office':'visitor'));
             if(k==='bus')j.queue.push(start(i?'office':'visitor',1))
          }
       }
       if(k==='medic'&&i)j.staff.push(actor(space(p,-2.06),3,'aid'))
    }else if(k!=='fire'){
       const kind=k==='coffee'?!i?'cup':'office':k==='show'?'camera':'crew';
       j.staff.push(actor(k==='works'?space(p,1.26,.657):k==='beacon'||k==='rescue'?space(p,-1.88):p.curb,4,kind))
    }
    j.people.forEach(n=>n.hide=false);
    idleWalk(j,0)
 }
 function idleWalk(j,dt){
    const c=j.c;
    for(const arr of [j.queue,j.staff])for(const n of arr){
       n.a=atan2(c.x-n.x,c.z-n.z);n.step+=dt*3;
       n.wave=n.pose!=='camera'&&!n.courtSit&&j.d<66&&sin(sim*2.38+n.id*.452)>-.33?1:0
    }
 }
 function door(j,enter){
    const c=j.c,k=j.k,r=c.def.w*.5+.28;
    const dir=(j.p.curb.x-c.x)*cos(c.a)+(j.p.curb.z-c.z)*sin(c.a);
    const f=k==='bus'?enter?3.32:-.39:k==='medic'?-.95:-.52;
    return wrap(c,dir<0?-r:r,f)
 }
 function startWalk(j){
    j.walk=[];
    if(j.held&&!j.i&&!j.queue.length)j.queue.push(actor(j.held,1,'patient',j.held));
    for(let enter of [false,true]){
       const list=enter?j.queue:j.out;
       const where=door(j,enter);
       for(let i=0;i<list.length;i++){
          const n=list[i];
          let a=enter?{x:n.x,y:n.y,z:n.z,a:n.a}:where;
          let b=enter?where:space(j.p,-1.21*(i+1)-(j.mid?1.84:0),.18);
          n.courtSit=false;n.wave=0;n.hide=!enter;
          const low=.076+(.18*i)+(enter&&j.mid?.21:0),hi=min(.96,low+(j.k==='bus'?.504:.714));
          j.walk.push({n,a,b,enter,low,hi})
       }
    }
    j.staff.forEach(n=>n.wave=0)
 }
 function animateWalk(j,f,dt){
    for(const {n,a,b,enter,low,hi} of j.walk){
       const q=clamp((f-low)/(hi-low));
       n.hide=enter?q>=1:q<=0;
       n.a=atan2(b.x-a.x,b.z-a.z);
       n.speed=(q>0&&q<1)?2.31:0;
       n.step+=dt*(n.speed?11.43:2);
       n.x=mix(a.x,b.x,q);n.z=mix(a.z,b.z,q);
       n.y=mix(a.y,b.y,q)+max(0,(enter?q:1-q)-.81)*(j.k==='bus'?1.57:.487);
       if(!enter&&q>=1){n.wave=1;n.a=atan2(j.c.x-n.x,j.c.z-n.z)}
    }
    for(const n of j.staff){
       const a=j.k==='coffee'?.537:j.k==='show'?0:.32;
       n.strike=sin(PI*f)*a;
       if(j.k==='coffee')n.carry=(j.i?f>.47:f<.47)?4:0;
       n.wave=j.k==='show'?0:f>.76?1:0
    }
 }
 function resetWalk(j){
    j.people.forEach(n=>n.hide=false);
    prepareActors(j);j.walk=[]
 }
 function retire(n){
    const ok=!overWater(n.x,n.z)&&!obAt(n.x,n.y+.06,n.z,.35,1.71,.23);
    const extra=ok&&typeof locals!=='undefined'&&locals.people?.find(p=>p.pooled&&p.seated);
    if(extra&&!cars.some(c=>!c.dead&&dist(c,n)<c.def.w*.5+.43)){
       const id=extra.id;
       Object.assign(extra,n,{id,courtSit:false,hide:false,seated:false,pooled:false,follow:false,life:64,vital:64,rescuedDown:0,
          wave:2.41,wait:2.35,look:2.25,strike:0,path:null,vy:0,vx:0,vz:0,sleep:0,heading:n.a+2.28,stay:sim+4.5,stuck:0,extraBorn:sim,courier:false});
       return
    }
    if(ok){n.end=sim+14.2;n.move=sim+1.74;n.wave=1;n.courtSit=false;retired.push(n);if(retired.length>8)retired.shift()}
 }
 function agePeople(dt){
    for(let i=retired.length-1;i>=0;i--){
       const n=retired[i];
       if(!guard||sim>n.end||dist(vehicle||player,n)>57){retired.splice(i,1);continue}
       if(sim<n.move)continue;
       n.wave=0;n.a+=ang(n.a,n.a0??(n.a0=n.a+PI*.68))*min(1,dt*5.72);
       const x=n.x+sin(n.a)*dt*1.12,z=n.z+cos(n.a)*dt*1.12;
       if(!obAt(x,n.y+.04,z,.38,1.69)&&abs(terrainDeck(x,z)-n.y)<.36){
          n.x=x;n.z=z;n.speed=1.12;n.step+=dt*8.71
       }else n.speed=0
    }
 }
 function leaveStop(j){
    for(const n of j.out){
       j.people.splice(j.people.indexOf(n),1);
       if(!j.held)retire(n)
    }
    for(const n of j.queue){n.hide=false;j.people.push(n)}
 }
