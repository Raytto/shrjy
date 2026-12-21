 // Street traffic owns its doors, speed and timetable. Nearby stops only observe door motion.
 const shelters=[];
 let refresh=0;
 function sidewalk(site){
    const [x,z]=site.actual,a=site.side?(site.side>0?-.024:PI-.024):HPI-site.a+PI;
    const o={x,z,a};o.y=grade(o);
    for(let v of [-1.861,-1.36,-2.24])for(let u of [2.91,1.88,3.96,.38,-.91,-2.18,-3.48]){
       const wait=wrap(o,v,u);
       if(abs(wait.y-o.y)>.25||obAt(wait.x,wait.y+.07,wait.z,.39,1.76,.22)||overWater(wait.x,wait.z))continue;
       return wait
    }
    return null
 }
 function findQueue(site,wait,approach=false){
    const q=actor(wait,(abs(round(wait.x+wait.z))%17)+4,'office');
    q.a=-HPI-wait.a;q.carry=2;q.phoneAt=4;q.pose='wait';
    const w={k:'bus',site,c:null,mid:true,p:{curb:wait},queue:[q],staff:[],out:[],people:[],walk:[],loading:0,next:0,t:0,arrive:null};
    if(approach){
       for(let f of [4.96,-4.83,3.14,-3.2]){
          let a=null;
          for(let d=1;d<=6;d++){
             a=wrap(wait,0,d*f/6);
             if(abs(a.y-wait.y)>.21||overWater(a.x,a.z)||obAt(a.x,a.y+.07,a.z,.37,1.69,.21)){a=null;break}
          }
          if(!a)continue;
          w.arrive={a,t:0,d:abs(f)/1.612};Object.assign(q,a);q.a=atan2(wait.x-q.x,wait.z-q.z);break
       }
    }
    return w
 }
 function serviceBus(b){
    if(!b.autoFlow||b.style!==8||b===vehicle||b.dead||!b.bot||b.passenger)return null;
    const f=b.autoFlow,w=f.l?.stops?.[f.station];
    return w?.stop&&w.s-f.s<74?w.stop:null
 }
 function refreshStops(c,slots){
    for(let i=shelters.length-1;i>=0;i--){
       const w=shelters[i],s=w.site;
       if(!s.actual||s.anchor?.dead||dist(s,c)>64||abs(c.y-w.p.curb.y)>12||
          i>=slots||trip&&dist(s,trip.p)<22||currentAt(s.x,s.z).h>.26)shelters.splice(i,1)
    }
    if(shelters.length>=slots)return;
    for(const line of [RoadReal.stations,RoadReal.streetStops])for(const s of line){
       if(!s.actual||!s.anchor||s.anchor.dead||dist(s,c)>56||currentAt(s.x,s.z).h>.26||trip&&dist(s,trip.p)<22||shelters.some(a=>a.site===s))continue;
       const u=sidewalk(s);if(!u||abs(c.y-u.y)>12)continue;
       shelters.push(findQueue(s,u));
       if(shelters.length>=slots)return
    }
 }
 function cityBus(dt){
    if(!guard||guard.free||director||viewer||race||playing(guard)||vehicle?.rig){
       if(shelters.length)shelters.length=0;
       return
    }
    const c=vehicle||player;
    refresh-=dt;
    const fresh=refresh<=0;
    if(fresh){refresh=.24;refreshStops(c,budget.tier>1?2:1)}
    for(const w of shelters){
       const p=w.p.curb;
       if(w.next){
          if(sim<w.next&&w.c?.bot&&!w.c.dead&&dist(w.c,p)<34)continue;
          w.c=null;
          if(sim<w.next)continue;
          Object.assign(w,findQueue(w.site,p,dist(c,p)<27))
       }
       if(w.c&&serviceBus(w.c)!==w.site){Object.assign(w,findQueue(w.site,p))}
       if(!w.c&&fresh){
          const bus=cars.find(v=>serviceBus(v)===w.site);
          if(bus){
             w.c=bus;
             const n=actor(p,(5+bus.autoFlow.id)%17,'visitor');
             w.people=[n];w.out=[n]
          }
       }
       const b=w.c,n=w.queue[0];
       if(w.arrive){
          const a=w.arrive;a.t+=dt;
          const t=clamp(a.t/a.d);n.x=mix(a.a.x,p.x,t);n.y=mix(a.a.y,p.y,t);n.z=mix(a.a.z,p.z,t);
          n.speed=1.612;n.step+=dt*7.66;
          if(t<1&&(!b||!b.autoFlow.dwell))continue;
          n.speed=0;w.arrive=null
       }
       if(!b){n.wave=0;n.a=-HPI-p.a;continue}
       if(w.loading){
          w.t=min(w.duration,w.t+dt);
          const f=w.t/w.duration;
          animateWalk(w,f,dt);
          if(f>=1){
             const out=w.out[0];
             out.end=sim+12;out.move=sim+1.23;out.wave=1;retired.push(out);if(retired.length>8)retired.shift();
             w.people=w.queue.slice();w.queue=[];w.out=[];w.walk=[];w.loading=0;w.next=sim+14
          }
       }else{
          n.a=atan2(b.x-n.x,b.z-n.z);n.wave=dist(b,p)<23&&sin(sim*3)>.07?1:0;
          if(b.autoFlow.dwell>.91&&b.door>.377&&dist(b,p)<9&&abs(b.y-p.y)<.73){
             w.duration=min(2.224,b.autoFlow.dwell-.37);w.t=0;w.loading=1;
             n.carry=1;n.wave=0;startWalk(w);
             if(dist(c,p)<13.2){tone(646,646,.12,.013);tone(877,877,.13,.012,'sine',.12)}
          }
       }
    }
 }
 function transitDraw(){
    for(const j of shelters){
       if(j.site.anchor?.dead||dyn.mesh.count>dyn.cap-257||trip&&dist(j.site,trip.p)<22)continue;
       if(j.c&&j.c!==vehicle&&j.c.bot&&!j.c.dead&&dist(j.c,vehicle||player)<66)cabin(j);
       for(let n of j.queue)if(!n.hide)personMesh(n);
       if(j.loading)for(let n of j.out)if(!n.hide)personMesh(n)
    }
 }
