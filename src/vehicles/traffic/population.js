 function shown(p,margin=.21,R=budget.carRange+61){
    const q=camera.position,dx=p.x-q.x,dz=p.z-q.z;
    if(dx*dx+dz*dz>R*R)return false;
    if(typeof vw==='undefined'||!camera?.projectionMatrix)return dx*sin(focus.a)-dz*cos(focus.a)>-4;
    const a=vw.set(p.x,(p.y??0)+1.31,p.z).project(camera);
    return a.z>0&&a.z<1&&abs(a.x)<1.14+margin&&abs(a.y)<1.16+margin
 }
 function birthSafe(p,l,profile){
    const x=p.x,z=p.z,r=profile.w*.484,h=profile.h,s=profile.d*.5-r*.81;
    if(x<west+8||x>=east-8||z<=north+8||z>coast-8)return false;
    const y=p.y=surface(p,l);
    // Keep the southbound run-up and the end of the junction clear of
    // new traffic. Existing drivers can still enter or turn normally.
    if(l.road.id==='d-east'&&p.dz>.9&&z>-109||l.road.id==='east-school'&&FlightPark.clearway(x,z,1))return false;
    if(protectedLane(p)||typeof RaceProtection!=='undefined'&&RaceProtection.inside(p,.68))return false;
    const deck=contactY(x,z,y);
    if(abs(y-deck)>.36||deck<-.65&&!l.main||currentAt(x,z).h>max(y+.68,1.1))return false;
    for(const d of [-s,0,s]){
       if(obAt(x+d*p.dx,y+.083,z+d*p.dz,r,h,.66))return false
    }
    // Match the queue already present, especially when the back of a
    // red-light queue has grown well beyond the normal junction setback.
    p.paceCap=Infinity;p.rear=0;
    for(const c of cars){
       if(c.dead||abs(c.y-y)>2.52||abs(c.x-x)>62||abs(c.z-z)>62)continue;
       const dx=c.x-x,dz=c.z-z,u=p.dx*dx+p.dz*dz,v=p.dz*dx-p.dx*dz;
       const g=c.autoFlow,link=g?.link;
       if(link&&link.to===l&&(link.type==='merge'||link.type==='change'||link.type==='ramp')&&
          g.s>link.s-5.4&&abs(u)<max(16.12,c.sp*1.64)&&abs(v)<13.4)return false;
       if(abs(v)<(profile.w+c.def.w)*.54+.61){
          const gap=abs(u)-(profile.d+c.def.d)*.5;
          if(gap<max(6.25,c.sp*.79))return false;
          const speed=max(0,c.sp*(p.dx*sin(c.a)-p.dz*cos(c.a)));
          if(u>0)p.paceCap=min(p.paceCap,sqrt(speed*speed+5.64*(gap-2.14)),speed+max(0,gap-2-speed*.86)*.84);
          else p.rear=max(p.rear,speed*speed-8.03*max(0,gap-1.78-speed*.31))
       }
       if(dx*dx+dz*dz<((profile.d+c.def.d)*.5+.56)**2)return false
    }
    for(const n of crowd)if(!n.seated&&abs(n.y-y)<2.12&&dist(n,x,z)<(profile.d*.5+2.3)**2)return false;
    return Number.isFinite(y)
 }
 function spawn(l,s,style,first=false){
    if(style===48&&Online.active)style=1;
    const m=at(l,s),profile=drivingProfiles[style];
    if(!TrafficLead.safe(m.x,m.z,m.y??focus.y)||!birthSafe(m,l,profile))return null;
    const a=atan2(m.dx,-m.dz),d=ap.signal({x:m.x,y:m.y,z:m.z,a,def:profile,sp:0},0);
    const pace=min(m.paceCap,sqrt(max(0,d-.98)*5.14)),free=style===8?8:l.speed*(first?.69:.87);
    if(m.rear>min(pace,style===8?8:free*.86)**2)return null;
    const c0=style===1?0xf6c13d:style>=4?profile.color:palette[floor(dice()*palette.length)];
    const unmanned=style===48;
    const n=unmanned?null:seats.pop(),c=addCar(m.x,m.z,a,c0,style,true,!unmanned&&!n);
    if(!unmanned){
      if(n)c.driver=n;
      Object.assign(c.driver,{life:64,vital:64,rescuedDown:0,x:m.x,y:m.y,z:m.z,a,seated:true,pooled:false})
    }else c.driver=null;
    const f={id:++serial,l,s,link:null,pace:.86+dice()*.225,sense:0,lag:0,wait:0,dwell:0,shift:0,stopAt:Infinity,slow:0,kind:'',acc:0,age:0,close:[],driftX:0,driftZ:0,last:-15,hold:0};
    Object.defineProperty(c,'autoFlow',{value:f,writable:true,configurable:true});
    segue(c);decide(c);c.y=m.y;
    c.sp=min(style===8?8:free*f.pace,pace);
    c.brake=d<14?.31:0;
    place(c,0);carBottom(c,.04,true);
    live.push(c);stat.added++;if(Online.active)FleetNet.spawn(c);
    return c
 }
 function retire(c){
    if(!owns(c)||c.style!==48&&!c.driver?.seated||c.driver===buddy||c.dmg>0||c.hull<c.hullMax||c.tagged)return false;
    const i=cars.indexOf(c);
    if(i<0)return false;
    if(nearCar===c)nearCar=null;
    if(Online.active)FleetNet.retire(c);
    if(c.driver)seats.push(c.driver);c.driver=null;c.bot=false;c.autoFlow=null;
    cars.splice(i,1);stat.retired++;
    return true
 }
 function bump(c,speed){
    if(!owns(c))return;
    c.bot=false;c.autoFlow=null;stat.bump++;
    const n=c.driver;
    if(n&&abs(speed)>6.86){
       c.driver=null;eject(c,n,-1);
       n.panic=2.37;n.look=.78;n.wave=1.23;n.wait=.31;n.down=.42;n.heading=c.a-PI*.5;
       n.vx=-cos(c.a)*2.6;n.vz=-sin(c.a)*2.6;
       if(typeof say==='function'&&clock-(stat.lastVoice??-5)>3.27){
          stat.lastVoice=clock;say(n,dice()<.5?'慢一点，前面有人！':'吓我一跳！',1.71)
       }
    }
 }

 function clearView(p,first){
   if(first)return true;
   const r=budget.carRange+70;
   return dist(focus,p.x,p.z)>46**2&&dist(camera.position,p.x,p.z)>42**2&&
      (dist(camera.position,p.x,p.z)>r*r||!shown(p,.21,r))
 }
 function junctionFree(p,l){
    if(l.road.priority===6||l.road.q.kind==='ramp')return true;
    for(const k of blocks){
       if(l.main&&k.service)continue;
       if(abs(p.x-k.x)<(k.local?k.wide*.5+8:42)&&abs(p.z-k.z)<k.span*.5+11)return false
    }
    return true
 }
 const styles=[0,0,0,0,0,0,0,0,1,1,1,1,1,2,2,2,3,3,4,5,6,7,7,7,7,24,24,25,26,27,27,27,28,28,29,30,31,22,23,48,48,48];
 const buds=[],shuttle=[],runIn=[],meetIn=[];
 let travelZ=0,advance=0;
 const south=[],northbound=[],inlets=[northbound,south];
 // Supply the two approaches separately. Without this, the unseen half of
 // the avenue wins the random spawn lottery while we face the other half.
 // Never bypass the camera/occupancy checks or change the overall car cap.
 let center=null;
 function corridor(x,z){
    if(lineCells||focus.y>26||z<north+145||z>coast-151||abs(x-ap.avenueX(z))>113)return null;
    for(const j of ap.nodes)if(abs(j.z-z)<111)return j;
    return {z,service:false}
 }
 const intake=(l,z)=>l.ax&&(center.z-z)*l.dir>23&&(!center.service||!l.main);
 function biased(count,tries){
    const side=count[0]<count[1]?0:1,u=count[side],v=count[1-side];
    if(u>=limit*.203||!inlets[side].length||tries<9)return buds;
    return (u<limit*.113||v-u>1.73)&&dice()<.72?inlets[side]:buds
 }
 // Use the actual lane geometry in both directions, including elevated
 // ramps and curved connectors. Resolve speed before picking a birth cell.
 function replenish(p,k,room){
    const r=p.spawn+24;
    const goal=2+floor(min(4,p.speed/26))+floor(k*.42);
    const plan=TrafficLead.demand(p,live,goal,p.range*.57,r);
    if(!plan)return;
    const choices=[],incoming=[];
    for(let i=floor((p.x-r)/80);i<=floor((p.x+r)/80);i++)for(let j=floor((p.z-r)/80);j<=floor((p.z+r)/80);j++){
       const list=birthCells.get(i*8192+j);if(!list)continue;
       for(const b of list){
         const u=TrafficLead.sector(p,b.x,b.z);
         if(u<0)continue;
         const d=dist(p,b.x,b.z);
         if(d<(p.display+20)**2||d>r*r)continue;
         const pt=at(b.lane,b.s),align=pt.dx*p.dx+pt.dz*p.dz;
         if(abs(align)<.52)continue;
         const side=abs((pt.x-p.x)*p.dz-(pt.z-p.z)*p.dx);
         const w=abs(align)*4-side*.028+u/r+dice()*.72;
         (align<0?incoming:choices).push({b,w})
       }
    }
    TrafficLead.fill(plan,choices,incoming,room,({b:{lane:l,s}})=>
       s<=l.end-24&&junctionFree(at(l,s),l)&&spawn(l,s,styles[floor(dice()*styles.length)],false),32)
 }
 function refresh(first){
    const k=sat(budget.tier|0,0,6),r=budget.carRange+55,R=r+79;
    const x=focus.x,z=focus.z;
    let out=0,weight=0,dist0=Infinity,buses=0;
    center=corridor(x,z);const countIn=[0,0];
    // Keep the visible carriageway supplied when driving between districts.
    // Recycle only beyond the old render horizon. A look back or a stop
    // still retains local traffic, and an active time trial opts out.
    const dz=z-travelZ;travelZ=z;
    advance=first||!center||abs(dz)>25?0:advance*.45+dz*2.23;
    const dir=advance>7?1:advance< -7?-1:0;
    const express=dir&&abs(x-ap.avenueX(z))<17.24;
    let inFront=0,frontBias=0;
    buds.length=shuttle.length=northbound.length=south.length=runIn.length=meetIn.length=0;
    for(let i=floor((x-R)/80);i<=floor((x+R)/80);i++)for(let j=floor((z-R)/80);j<=floor((z+R)/80);j++){
       const row=birthCells.get(i*8192+j);if(!row)continue;
       for(const p of row){
          const l=p.lane,d=dist(focus,p.x,p.z);
          if(d>R*R)continue;
          weight+=l.road.freq;dist0=min(dist0,d);
          if(d<(first?13:37)**2)continue;
          if(center&&intake(l,p.z))inlets[+(l.dir>0)].push(p);
          if(dir&&!TrafficLead.local&&l.ax&&(p.z-z)*dir>r+23&&!!l.main===!!express)
            (l.dir===dir?runIn:meetIn).push(p);
          buds.push(p);if(l.bus&&l.stops.some(o=>o.s>p.s+17&&o.s-p.s<481&&o.stop.actual&&!o.stop.anchor?.dead))shuttle.push(p)
       }
    }
    const cap=[13,18,25,34,45,57,70][k];
    limit=weight<.1||focus.z>=coast+140||focus.y>260?0:min(cap,ceil(2.61+weight*(.237+.014*k)));
    for(let i=live.length-1;i>=0;i--){
       const c=live[i],f=c.autoFlow;
       if(!owns(c))continue;
       const d=dist(focus,c.x,c.z),excess=live.length>limit;
       const gone=dir&&(c.z-z)*dir< -r*.78&&d>(r+17)**2&&f.dwell<=0;
       if(!TrafficLead.keep(c)&&!TrafficLead.nearOther(c)&&(gone||d>(R+43)**2||excess&&d>(r*.76)**2||f.curb>4.6||f.wait>16&&f.kind==='road')&&
          (d>57**2||f.curb>8.31&&d>32**2)&&!visible(c)&&!shown(c,.27)&&retire(c)){
          live.splice(i,1);continue
       }
       if(center&&intake(f.l,c.z))countIn[+(f.l.dir>0)]++;
       if(dir&&f.l.ax&&(c.z-z)*dir>8&&!!f.l.main===!!express&&d<(r+47)**2){
          inFront++;frontBias+=f.l.dir===dir?1:-1
       }
       if(c.style===8)buses++;
       if(d<r*r)out++
    }
    if(first&&dist(focus,-75.2,177)<110**2){
       const q=get('d-mid',-1,0);
       // Leave a useful acceleration and merging zone beyond the D4 parking bays.
       if(q)for(const z0 of [55.8,38.21,13.6,212.6]){
          if(dist(focus,-73,z0)<25**2)continue;
          const cab=spawn(q,nearest(q,-73,z0).s,1,true);if(cab)break
       }
    }
    seen=out;
    for(const p of TrafficLead.requests)if(live.length<cap+12)replenish(p,k,cap+12-live.length);
    const count=buds.length;
    if(!count||!limit)return;
    let n=min(first?limit:k>2?3:2,limit-live.length),tries=first?limit*8:34;
    while(n>0&&tries-->0){
       const need=shuttle.length>2&&buses<(k>=4&&shuttle.length>18?3:k>=2?2:1),
          supply=dir&&(runIn.length||meetIn.length)&&inFront<(k<2?2:k<5?3:4)&&tries>19&&(!need||inFront===0),
          list=supply?(meetIn.length&&(!runIn.length||frontBias>=0)?meetIn:runIn):
            need&&tries>12?shuttle:center?biased(countIn,tries):buds;
       const p=list[floor(dice()*list.length)],l=p.lane,d=dist(focus,p.x,p.z);
       if(l.road.q.kind==='park'&&live.some(c=>c.autoFlow.l.road===l.road))continue;
       if(first&&tries>limit*4&&d>r*r||!first&&d<58**2&&dice()<.84||dice()>l.road.freq+.12)continue;
       const s=sat(p.s+(dice()-.5)*24,3.9,l.len-.23),atS=at(l,s);
       if(!clearView(atS,first)||!junctionFree(atS,l))continue;
       if(s>(l.clip??l.end)-6||s<(l.inlet||0)+2.4||s>l.end-10||l.end-s<114&&!l.gates.some(g=>g.s>=s+4&&g.s<l.len-1.45))continue;
       const bus=l.bus&&need&&!live.some(c=>c.style===8&&c.autoFlow?.l===l&&abs(c.autoFlow.s-s)<349);
       if(need&&!supply&&!bus&&tries>12)continue;
       let style=bus?8:styles[floor(dice()*styles.length)];
       if(!bus){
          // One of each on city streets, without increasing the traffic cap.
          if(l.road.priority>1&&live.length>=3&&!live.some(c=>c.style===22))style=22;
          else if(l.road.priority<=4&&live.length>=5&&!live.some(c=>c.def.kart))style=23;
          else if(style===23&&l.road.priority>4||l.road.priority===1&&style>=3&&style!==23)style=0
       }
       if(!spawn(l,s,style,first))continue;
       if(center&&intake(l,atS.z))countIn[+(l.dir>0)]++;
       if(bus)buses++;
       if(supply){inFront++;frontBias+=l.dir===dir?1:-1}
       n--
    }
 }
