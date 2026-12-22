 // A vehicle may enter only after a conflicting movement has cleared. The
 // reservation ends on its measured exit, not at the next change of colour.
 const crossings=[];
 // When a crossing spans the full avenue the rear half can clear one
 // approach a few seconds before the opposite one. Compare the remaining
 // centre lines, retaining a conservative envelope at either end.
 function interferes(c,t,limit){
    const o=t.c,b=o.autoFlow;
    const remain=t.end-o.trip;
    if(o.trip<t.enter-2||!b||remain>43)return true;
    const n=ceil(limit/3.46),m=ceil(max(1,remain)/3.46);
    const width=2.05+(c.def.d+o.def.d)*.32;
    const bound=(remain+width)**2;
    for(let i=0;i<=n;i++){
       const p=future(c.autoFlow,i*limit/n,U);
       if(dist(o,p.x,p.z)>bound)continue;
       for(let j=0;j<=m;j++){
          const a=future(b,j*remain/m,W);
          if(dist(a,p.x,p.z)<width*width)return true
       }
    }
    return false
 }
 function crossing(c,light){
    const f=c.autoFlow;
    if(f.ticket||f.l.road.priority===6||f.l.road.q.kind==='ramp'||abs(c.y)>2.2)return;
    const h=c.def.d*.5;
    for(const j of f.l.road.controls){
       const q=j.n,x=c.x-q.x,z=c.z-q.z;
       if(abs(x)>94||abs(z)>88||q.service&&f.l.main)continue;
       const r=q.align?q.align(x,z,sin(c.a),-cos(c.a)):j;
       const si=sin(c.a)*r.co-cos(c.a)*r.si,co=cos(c.a)*r.co+sin(c.a)*r.si;
       const axis=q.open?f.l.road===q.open[1]:q.skew?abs(co)>.64:abs(co)>=.71,dir=axis?(co<0?1:-1):(si>0?1:-1);
       const X=q.skew?x+z*q.slope(z):q.lean?x*q.lean.u+z*q.lean.v:x*r.co+z*r.si;
       const Z=q.skew?z/q.skew:(z*r.co-x*r.si)*(q.lean?.w||1),s=axis?Z:X,v=axis?X:Z;
       const a=q.local?q.wide*.5:30.75,b=q.span*.5,t=axis?b:a,u=axis?a:b;
       const bar=axis||q.local?t+(q.local?6.31:9.47)+(r.pad||0):40.24,gap=-dir*s-bar-h;
       if(gap<-.53||gap>max(9.16,c.sp*c.sp/6.1+3.7)||abs(v)>u+3.11)continue;
       const path=f.link,turn=path&&path.s+path.len>f.s&&path.s-f.s<gap+bar+t+3.19&&
          (path.type==='left'||path.type==='right'||path.type==='slip');
       // A driver turning into an occupied stripe waits before the turn,
       // where the pedestrian remains visible and the corner stays clear.
       if(turn&&path.street&&crowd.some(n=>{
          const s=n.roadWalk;
          if(!s||n.streetDown?.alarmed||!(s.walk||s.ready)||s.j.id!==path.street||s.wide!==path.along||s.side!==path.exit)return false;
          // A long turn can start as the final walker leaves the far lane.
          // The bend still yields at its own crossing until the exit is clear.
          const dest=s.path[s.i];
          if(path.type==='left'&&s.walk&&n.speed>1.04&&!n.down&&!n.panic&&!n.wait&&!n.look){
             const remaining=hypot(dest.x-n.x,dest.z-n.z);
             if(remaining<min(2.21,n.speed)*2.02)return false
          }
          return true
       })){caution(c,gap,.77,'foot');return}
       const left=!!turn&&path.type==='left',slip=!!turn&&path.type==='slip',
          service=f.l.ax&&!f.l.main;
       const key=axis?'front':'cross';
       let prior=j[key];
       if(prior&&(!owns(prior.c)||prior.until<clock||prior.c.autoFlow.ticket||prior.c.sp>1.09))prior=j[key]=null;
       if(f.wait>16.21&&gap<3.44&&(!prior||prior.c===c||prior.c.autoFlow.wait+1.3<f.wait)){
          prior=j[key]={dir,left,slip,service,c,until:clock+.47}
       }
       if(light<gap+3.6)continue;
       // At uncontrolled intersections, a steady priority stream should not
       // keep the side road blocked indefinitely. Leave the next clear slot
       // to a waiting approach without cancelling vehicles already inside.
       if(q.open){
          let grant=j.grant;
          if(grant&&(!owns(grant.c)||grant.until<clock||grant.c.autoFlow.ticket))grant=j.grant=null;
          if(!grant&&f.wait>6.28&&gap<3.6)grant=j.grant={c,dir,axis,left,until:clock+4.65};
          if(grant&&grant.c!==c&&(grant.axis!==axis||grant.dir!==dir&&(grant.left||left))){
             if(gap>c.sp*c.sp/11.4-.23){caution(c,gap,.68,'yield');return}
          }else if(grant?.c===c)prior={c}
       }
       let wait=prior&&prior.c!==c&&(prior.dir===dir?(service&&prior.slip||slip&&prior.service):(left||prior.left));
       for(const t of j.slots){
          if(!owns(t.c))continue;
          if(t.axis===axis&&t.dir===dir&&(slip&&t.service||service&&t.slip)||
             (t.axis!==axis||t.dir!==dir&&(left||t.left))&&
             interferes(c,t,gap+bar+(axis?b:a)+2*h+2.11)){wait=true;break}
       }
       if(!prior&&j.claim&&j.claim.c!==c&&j.claim.until>clock&&owns(j.claim.c)&&
           (j.claim.axis!==axis||j.claim.dir!==dir))wait=true;
       if(wait){
          if(left&&!prior&&gap<4&&(!j.claim||j.claim.until<=clock||j.claim.c===c))j.claim={axis,dir,c,until:clock+.42};
          caution(c,gap,.661,'yield');return
       }
       if(c.sp<.15&&gap>2.68||gap>max(12.5,c.sp*1.21))return;
       const enter=c.trip+gap;
       let end=enter+bar+t+2*h+.89;
       if(turn){
          const p=at(path.to,path.e),dx=p.x-q.x,dz=p.z-q.z;
          const v=abs(axis?dx*j.co+dz*j.si:dz*j.co-dx*j.si);
          end=c.trip+path.s-f.s+path.len+max(0,u-v)+h+.67
       }
       f.ticket={c,axis,dir,left,slip,service,enter,end,at:clock};
       j.slots.push(f.ticket);
       if(j.claim?.c===c)j.claim=null;
       if(prior?.c===c)j[key]=null;
       return
    }
 }
 function clearTickets(){
    for(const j of crossings){
       for(let i=j.slots.length-1;i>=0;i--){
          const a=j.slots[i],c=a.c,f=c.autoFlow;
          if(!owns(c)||c.trip>=a.end||c.trip<a.enter+1.49&&
             (f.wait>2.8&&clock-a.at>2.82||f.kind==='signal'||f.kind==='queue'&&c.sp<1.3&&clock-a.at>2.08)||clock-a.at>11.67&&f.wait>4.3){
             if(f?.ticket===a)f.ticket=null;
             j.slots.splice(i,1)
          }
       }
    }
 }

 function plan(c,dt,near){
    const f=c.autoFlow,l=f.l,remain=(l.end??l.len)-f.s;
    f.alert=false;if(f.shoulder)f.shoulder=0;
    f.sense=(near?.065:.137)*(.81+dice()*.32);
    f.target=(c.style===8?10.27:l.speed)*f.pace;f.kind='';f.gap=f.stopAt=Infinity;f.block=null;
    if(f.returnTo)resumeBus(c);
    decide(c);
    let q=f.link;
    if(q?.type==='merge'&&q.s>f.s&&q.s<f.s+24.7){
       const eta=(q.s+q.len-f.s)/max(6.83,c.sp);
       for(const o of live){
          const g=o.autoFlow;
          if(!g||g.l!==q.to)continue;
          const t=(q.s+q.len*.65-f.s)/max(6.83,c.sp);
          if(abs(g.s+o.sp*eta-q.e)<15.6||abs(g.s+o.sp*t-q.e+q.len*.35)<12){
             f.link=null;q=null;stat.late=(stat.late||0)+1;break
          }
       }
    }
    if(q){
       const d=max(0,q.s-f.s);
       f.target=min(f.target,sqrt(q.speed*q.speed+d*5.24));
       if(q.type==='slip'&&q.s+q.len-f.s<34.12)f.target=min(f.target,6.15);
       f.flash=d<24
    }else{
       f.flash=false;
       const onward=l.main&&remain<97&&typeof CDRoads!=='undefined'&&CDRoads.traffic?.takeAvenue?.(c,l);
       if(!onward){
          if(l.road.id==='eastline'&&l.i===3&&l.dir<0&&remain<211){
             if(!change(c,true))caution(c,remain,56.83,'yield')
          }else if(remain<97&&remain>65&&!l.gates.some(u=>u.s>f.s+7.31&&l.len-u.s<50))change(c,true);
          if(remain<62)caution(c,remain,c.def.d*.5+1.72,'end')
       }
    }
    if(f.dwell>0){f.target=0;f.kind='dwell';return}
    const signal=ap.signal(c,dt);
    if(q&&(q.type==='ramp'&&q.to.road.priority===6||q.type==='change'&&q.service)){
       const remaining=q.s+q.len-f.s;
       if(remaining>20.8&&remaining<71){
          const time=remaining/max(5,c.sp);
          for(const other of live){
             const v=other.autoFlow;
             if(!v||v.l!==q.to)continue;
             const along=q.e-v.s;
             if(along<remaining-16.17||along>time*max(4,other.sp)+29.2)continue;
             if(abs(along-other.sp*time)<22.9||abs(along-remaining)<15.9||other.sp>c.sp+3&&along<remaining+27){
                caution(c,remaining-21.2,1.1,'yield',other)
             }
          }
       }
    }
    if(signal<Infinity)caution(c,signal,.653,'signal');
    crossing(c,signal);
    station(c);
    const si=sin(c.a),co=cos(c.a),sight=max(18,min(68,12+c.sp*2.97));
    traffic(c,si,co,sight);
    pedestrians(c,si,co,sight);
    ahead(c);
    if(c.stop>0){f.target=0;f.kind='request'}
    if(((f.kind==='road'||f.kind==='parked'&&f.block!==vehicle&&abs(f.block.sp)<.23)&&f.gap<34.2||f.kind==='queue'&&f.wait>9&&f.block?.autoFlow?.kind==='parked')&&
       f.gap>4.5&&!(signal<28)&&change(c))f.kind='reroute';
    if(f.target<.08&&c.sp<.12){
       if(!f.held){
          f.lag=.138+dice()*.311;f.held=true;
          if(f.kind==='signal'||f.kind==='queue'||f.kind==='foot'||f.kind==='yield')stat[f.kind]++
       }
    }else if(f.target>.17&&f.held){
       if(f.lag>0){f.lag=max(0,f.lag-f.sense);f.target=0}
       else{stat.released++;f.held=false}
    }
 }
