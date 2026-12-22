// Keep addresses, bridges and street guidance in the same metre grid as the rendered city.
// The small lookup cells avoid testing every road and building per HUD tick.
const CityAddress=(()=>{
 const cells=new Map(),key=(a,b)=>a*8192+b;
 let housesN=-1;
 const at=(x,z)=>cells.get(key(floor(x/72),floor(z/72)))||[];
 function index(x,z,X,Z,r,entry){
   for(let i=floor((min(x,X)-r)/72);i<=floor((max(x,X)+r)/72);i++)
     for(let j=floor((min(z,Z)-r)/72);j<=floor((max(z,Z)+r)/72);j++){
        const k=key(i,j);let a=cells.get(k);if(!a)cells.set(k,a=[]);a.push(entry)
     }
 }
 function reset(){
   cells.clear();housesN=parcels.length;
   for(let road of [...RoadReal.roads,...viaRoutes.map(r=>r.route)]){
     const elevated=road.pts[0].length>=3;
     for(let i=1;i<road.pts.length;i++){
        let [x,z,y=0]=road.pts[i-1],[X,Z,Y=0]=road.pts[i];
        const w=road.width*.5,dx=X-x,dz=Z-z,l=dx*dx+dz*dz;if(l<.003)continue;
        index(x,z,X,Z,w+1.3,{road,x,z,w,dx,dz,l,y,dy:Y-y,elevated})
     }
   }
   for(let b of parcels){
      if(b.H<5&&b.kind!=='shopfront'||!b.name||b.kind==='outer'||b.kind==='canopy'||b.kind==='portal'||b.kind==='sign'||b.kind==='span'||b.kind==='prop')continue;
      const name=b.name.replace(/^天府软件园 /,'软件园 ').split(' · ')[0].split('（')[0].replace(/(地铁大厦|国际广场|里) [A-D] 座$/,'$1');
      if(!name||name.length>14)continue;
      index(b.x,b.z,b.x,b.z,hypot(b.w,b.d)*.5+13,{b,name})
   }
 }
 function local(p){
   if(housesN!==parcels.length)reset();
   const {x,z,y=0}=p;let nearest=null,best=1.02,label='',low=141;
   for(const a of at(x,z)){
     if(a.road){
        const X=x-a.x,Z=z-a.z,u=clamp((X*a.dx+Z*a.dz)/a.l);
        const d=(X-a.dx*u)**2+(Z-a.dz*u)**2;
        if(d>a.w*a.w+.08)continue;
        const dy=abs(y-a.y-u*a.dy);
        if(a.elevated&&dy>3.6&&y<7.2||!a.elevated&&y<-2.6)continue;
        const k=d/(a.w*a.w)+(a.elevated?-1.35:a.road.id==='avenue'?-.84:0);
        if(k<best){best=k;nearest=a.road}
        continue
     }
     const b=a.b;if(!b.active)continue;
     const dx=x-b.x,dz=z-b.z,w=max(0,abs(dx*b.co-dz*b.si)-b.w*.5),t=max(0,abs(dx*b.si+dz*b.co)-b.d*.5);
     const r=w*w+t*t;
     if(r<low){low=r;label=a.name}
   }
   if(nearest){
     const {id,name}=nearest;
     if(id==='magnolia')return '马蹄莲桥';
     if(id==='avenue'){
       if(p===vehicle&&!p.rig&&abs(cos(p.a))>.68)return (cos(p.a)>0?'北':'南')+' · 天府大道';
       for(let n of RoadReal.nodes)if(abs(n.z-z)<23)return '天府大道 · '+n.road;
       return '天府大道'
     }
     if(id==='ring')return '成都绕城高速';
     if(id==='expo'&&nearest.kind==='tunnel')return '新会展下穿隧道';
     if(id==='ocean')return '海洋公园隧道';
     if(['t1','t2','t3','jinyue'].includes(id))return name.split(' · ')[x>avenueX(z)?1:0];
     return name.split(' · ')[0]
   }
   return label
 }
 function address(p){
   const garage=D4Access.garageLabel(p);if(garage)return garage;
   if(p.y<.36&&EastCourt.inside(p.x,p.z))return p.y< -3.73?'下沉庭院 · B1':'D4 · 下沉庭院';
   const room=p.y!=null&&occupiedRoom(p);if(room)return room.tag;
   const {x,z,y=0}=p,last=districts[lastArrival];
   if(typeof EnglandQuarter!=='undefined'&&y<12){const entry=EnglandQuarter.address(x,z);if(entry)return entry}
   if(typeof Circuits!=='undefined'&&Circuits.onLegou(x,y,z))return Circuits.legou.name;
   if(last&&last.venue!=='legou'&&hypot(last.a-x,last.b-z)<7.3)return last.short;
   if(y>=-.36&&y<=3.48&&x>-168&&x<-147&&z>155&&z<226){
      const door=parkEstate.spinners.find(q=>q.o.b?.name==='软件园 D4');
      if(door&&!door.o.dead&&!door.o.falling&&hypot(x-door.x,z-door.z)<10.35)return 'D4 · 西门大厅';
      return '软件园 D4'
   }
   if(CDTerrain.mountain(x,z))return y>276?"龙泉山 · 云顶":"龙泉山盘山公路";
   if(z>=seaStart-120&&typeof CoastLife!=='undefined'){
      const n=CoastLife.name(p);if(n)return n
   }
   if(CDTerrain.metro(x,y,z))return CDRoads.where(x,z,y,p===vehicle&&!p.rig?p.a:null);
   if(z>=1680&&typeof CoastLife!=='undefined'){const n=CoastLife.name(p);if(n)return n}
   if(z>=seaStart)return '南湾外海';
   if(CDTerrain.xiling(x,z))return hypot(x-Peak.summit.x,z-Peak.summit.z)<12?'雪峰观景台':z>73?'西岭 · 南麓':y>64?'西岭 · 望城台':'西岭盘山路';
   if(z>335&&z<449&&x>130&&x<165&&y>=.9&&(hypot(x-144.416,z-350.285)<9.7||hypot(x-151.21,z-436.18)<8.34))return "马蹄莲桥";
   if(abs(z+724.8)<14&&abs(x+552)<15)return "天府三街";
   const pit=CenturyWorks.at(x,z);if(pit)return '世豪中心 · '+pit.tag+'基坑';
   if(Arcades.inside(x,z)&&y<-.36)return '成都 SKP · '+(y< -4.35?'B2 K 大道':'B1 下沉花园');
   if(x> -783&&x< -653&&z> -1446&&z< -1378&&y<20)return '东方希望天祥广场 · D5';
   if(x> -1344&&x< -1223&&z> -1894&&z< -1750&&y<29)return '保利时光里';
   const mark=local(p);if(mark)return mark;
   const survey=parkAddress(x,z);if(survey)return survey;
   const ex=expoRealName(p);if(ex)return ex;
   if(z< -2700&&z>-3450&&x< -1620)return '锦城湖公园';
   if(z< -3300&&x> -305)return x>70?'金融岛':'锦江 · 金融城';
   if(isRiver(x,z))return z< -2200&&x< -379?'桂溪 · 水岸':z< -1480&&x> -504&&x<150?'天鹅湖':'锦江';
   if(z< -3910)return x< -700?'交子大道':'交子金融城';
   if(z< -3455)return x< -692?'高新孵化园':'金融城演艺中心';
   if(z< -2804)return x< -960?'环球中心':x< -668?'锦城广场':x< -361?'成都 SKP':'锦江绿道';
   if(z< -2225)return x< -668?'桂溪公园 · 西园':x<330?'桂溪公园 · 东园':'世纪城北';
   if(x>352&&z< -1165)return '江滩公园';
   if(x> -110&&z< -1399)return '世纪城 · 新会展';
   if(x> -453&&z< -1410)return '世纪城';
   if(z< -1220){
      if(x> -598)return z< -1764?'四川广播电视台':z< -1418?'棕榈泉国际中心':'成达综合楼';
      if(x> -1026&&z> -1757&&z< -1563)return x> -821?'地铁大厦':x< -935?'环球时代中心':'皇庭国际';
      if(x> -845&&z>= -1563)return '东方希望天祥广场';
      return x> -1250?'世纪城商圈':'大源北';
   }
   if(x< -1535&&z<470)return '大源片区';
   if(x< -980){
     if(z<-737&&z>-904&&abs(x+1168)<106)return '腾讯成都 A 楼';
     if(z< -521&&z> -756&&abs(x+1322)<110)return '腾讯成都 B 楼';
     if(z<415)return '大源 · 吉泰路'
   }
   if(z<-749)return x< -638?z<-906&&x> -816?'希顿国际广场':'大源国际中心':x< -288?'软件园 A 区':'天华路';
   if(x>-576&&x<-293&&z< -254)return '软件园 B 区';
   if(x>= -293&&z< -254)return x<63?'桂龙公园':'锦江北岸';
   if(x> -1580&&x< -620&&z<382)return x< -803?'吉泰路':'软件园 E 区';
   if(x>-213&&x<54&&z<246)return '软件园 D 区';
   if(x>-579&&x<=-211&&z<280)return '软件园 C 区';
   if(x> -552&&x< -373&&z>280&&z<531)return '中国—欧洲中心';
   if(x> -336&&z>409&&z<610)return x<75?'竹岛公园':'远大海湾云锦';
   if(z<465)return '锦江绿道';
   if(x>45&&x<420&&z<777)return '远大海湾云锦';
   if(x< -580)return z>1432&&x> -971?'蓝润置地广场':z>1050?'左岸花都':'锦江 · 蜀郡';
   if(x< -338&&z>887&&z<1537)return z<1192?'远大 A 馆':'远大 B 馆';
   if(x> -153&&x<42&&z>984&&z<1208)return '滨河空地';
   return x>442?'中和街区':z>1525?'华府大道':'远大 · 南岸'
 }
 return {address,reset}
})();

// Schematic route guidance for the in-game road network. Grade-separated decks
// are deliberately not intersected with surface streets. Dots denote the last walk.
/* @include chengdu-map/itinerary.js */
const RouteLine=(()=>{
 const nodes=[],edges=[],ways=[];
 let motoring=false,destination,goal,state=null,computed=-1,currentPin=-1,grandNorth=0,grandSouth=0;
 const d=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 function join(a,b,r){
    const len=d(a,b);if(len<.01)return;
    const k=r?.kind,weight=(k==='park'?1.036:k==='avenue'?.971:k==='major'?.954:1),cost=len*weight+.01;
    const sx=RoadReal.nodes.find(n=>n.id==='plaza').z,exit=!r&&abs(a.z-sx)<5&&abs(b.z-sx)<5&&a.x<b.x&&abs(b.x-RoadReal.avenueX(b.z))<3;
    a.out.push({to:b,cost,r,exit});b.out.push({to:a,cost,r});
    if(r)edges.push({a,b,r,len,weight,dx:b.x-a.x,dz:b.z-a.z})
 }
 function graph(){
   const ix=new Map(),spans=[];
   const vertex=(x,z)=>{
     let key=round(x*8)*100000+round(z*8),a=ix.get(key);
     if(!a){a={x,z,out:[],main:false};ix.set(key,a);nodes.push(a)}
     return a
   };
   function way(road){
     const list=[];
     for(let i=1;i<road.pts.length;i++){
        const [x,z]=road.pts[i-1],[X,Z]=road.pts[i],dx=X-x,dz=Z-z;
        if(dx*dx+dz*dz<.04)continue;
        let a=vertex(x,z),b=vertex(X,Z);
        const s={a,b,r:road,dx,dz,den:dx*dx+dz*dz,marks:[a,b],x0:min(x,X),x1:max(x,X),z0:min(z,Z),z1:max(z,Z)};
        list.push(s);spans.push(s)
     }
     if(list.length)ways.push(list)
   }
   for(const road of RoadReal.roads){
      if(road.id!=='grandentry'){way(road);continue}
      // 引导车辆在锦悦西路的信号口折回西辅道，从北口进入环球中心。
      const n=RoadReal.nodes.find(s=>s.id==='jinyue'),p=road.pts[0];
      grandNorth=n.z;grandSouth=p[1];
       way({...road,pts:[[n.x-30,n.z+.87],[RoadReal.avenueX(n.z+20)-24.7,n.z+20],[RoadReal.avenueX(p[1]-20)-27.9,p[1]-20],...road.pts]})
   }
   if(CoastLife.coastRd)way({pts:CoastLife.coastRd,name:'华府南路',id:'seaside',width:13.6,kind:'street'});
   // Append the park spur after the existing street axes. Keep cars on
   // the apron beside the pit awning, clear of the timing straight.
   const club=Circuits.legou;
   way({pts:[[-202.4,269.6],club.entry.slice(0,2),[club.entry[0],club.arrival[1]]],
     name:club.name,id:'legou-entry',width:club.accessWidth,kind:'street',lanes:2});
   const split=(s,t)=>{const a=t<.0001?s.a:t>.9999?s.b:vertex(s.a.x+s.dx*t,s.a.z+s.dz*t);if(a!==s.a&&a!==s.b)s.marks.push(a);return a};
   // The financial district service street meets the long eastern
   // section of Jinshang in its middle. Split only the routing edge.
   for(const s of spans)if(s.r.id==='jinshang'&&s.x0<896.07&&s.x1>896.07){
     split(s,(896.07-s.a.x)/s.dx)
   }
   for(let i=0;i<spans.length;i++){
     const a=spans[i];
     for(let j=0;j<i;j++){
        const b=spans[j];if(a.r===b.r||a.x1<b.x0||a.x0>b.x1||a.z1<b.z0||a.z0>b.z1)continue;
        const p=a.dx*b.dz-a.dz*b.dx;if(abs(p)<.00001)continue;
        const x=b.a.x-a.a.x,z=b.a.z-a.a.z,u=(x*b.dz-z*b.dx)/p,v=(x*a.dz-z*a.dx)/p;
        if(u>=0&&u<=1&&v>=0&&v<=1){const na=split(a,u),nb=split(b,v);if(na!==nb)join(na,nb)}
     }
   }
   for(const w of ways){
     for(let a of [w[0].a,w[w.length-1].b]){
        let gap=41,near=null;
        for(let b of spans){
          if(w[0].r.id==='grandentry'&&a===w[0].a&&b.r.id!=='jinyue')continue;
          if(b.r===w[0].r||a.x<b.x0-gap||a.x>b.x1+gap||a.z<b.z0-gap||a.z>b.z1+gap)continue;
          const dx=a.x-b.a.x,dz=a.z-b.a.z,t=clamp((dx*b.dx+dz*b.dz)/b.den),h=hypot(dx-b.dx*t,dz-b.dz*t);
          if(h<gap&&h<b.r.width*.54+2.2){near={b,t};gap=h}
        }
        if(near)join(a,split(near.b,near.t))
     }
   }
   for(let s of spans){
      s.marks.sort((a,b)=>(a.x-b.x)*s.dx+(a.z-b.z)*s.dz);
      for(let i=1;i<s.marks.length;i++)join(s.marks[i-1],s.marks[i],s.r)
   }
   const bag=[nodes[0]];nodes[0].main=true;
   for(let i=0;i<bag.length;i++)for(const b of bag[i].out)if(!b.to.main){b.to.main=true;bag.push(b.to)}
 }
 function nearest(p){
    let score=199,hit=null;
    const driving=p===vehicle&&!p.rig,si=driving?sin(p.a):0,co=driving?cos(p.a):1;
    const grandSlip=driving&&co<-.35&&destination?.id===15&&p.z>=grandNorth-5&&p.z<grandSouth+8&&p.x<RoadReal.avenueX(p.z)-16.5;
    for(let edge of edges){
      let {a,b,dx,dz,len,r}=edge;if(!a.main||grandSlip&&r.id==='avenue')continue;
      const t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(len*len)),x=a.x+dx*t,z=a.z+dz*t;
      const gap=Math.sqrt((p.x-x)**2+(p.z-z)**2);
      // At an intersection the cross street can be 28 m closer than the
       // centre line of the avenue. Prefer the road parallel to travel.
       const axis=driving?abs(dx*si-dz*co)/len:1;
       const q=max(0,gap-r.width*.401)+gap*.15+(1-axis)*12.35;
      if(q<score){score=q;hit={x,z,gap,edge,t}}
    }
    return hit
 }
 function target(dst){
   if(!nodes.length)graph();
   destination=dst;goal=nearest({x:dst.a,z:dst.b});if(!goal)return;
   for(let a of nodes){a.next=a.road=null;a.cost=Infinity;a.met=false}
   const {a,b,len,weight,r}=goal.edge;
   const queue=[];
   function offer(v,cost,via,road){
      if(cost>=v.cost-.00001||v.met)return;
      v.cost=cost;v.next=via;v.road=road;
      let l=0,h=queue.length;
      while(l<h){let m=(l+h)>>1;if(queue[m].cost>cost)l=m+1;else h=m}
      queue.splice(l,0,{v,cost})
   }
   offer(a,goal.t*len*weight,goal,r);offer(b,(1-goal.t)*len*weight,goal,r);
   while(queue.length){
      const {v}=queue.pop();if(v.met)continue;v.met=true;
      for(let k of v.out)if(!motoring||!k.exit)offer(k.to,v.cost+k.cost,v,k.r)
   }
 }
 function path(p,dst){
    const end={x:dst.a,z:dst.b},direct=d(p,end),simple={pts:[],dx:end.x-p.x,dz:end.z-p.z,dist:direct,turn:''};
    const pass=CDTerrain.mountain(p.x,p.z)||CDTerrain.mountain(end.x,end.z)||
      CDTerrain.xiling(p.x,p.z)||CDTerrain.xiling(end.x,end.z);
    const metro=pass||CDTerrain.metro(p.x,p.y,p.z)||CDTerrain.metro(end.x,dst.feet??0,end.z);
    const layer=metro&&Number.isFinite(dst.feet)&&abs(dst.feet-p.y)>2.4;
    // Keep the bend through the tea court until the visitor is past
    // the pavilion columns. Other destinations retain their usual arrow.
    const tea=metro&&direct<80&&typeof CDPlaces!=='undefined'&&CDPlaces.park?.teaAccess?.(dst.a,dst.b);
    const near=!layer&&direct<(metro&&p===vehicle?18:tea?8:80);
    if(near&&!(metro&&p===vehicle&&!p.rig&&CDTrip.acrossMedian(p,dst))||p.fly||p.rig||p.z>=seaStart||dst.b>seaStart||dst.id===17)return simple;
    if(pass||CDRoads.embeddedStreet(p.x,p.z,p.y)||CDRoads.embeddedStreet(end.x,end.z,dst.feet)||
       CDTerrain.plain(p.x,p.z)||CDTerrain.plain(end.x,end.z)||CDRoads.inTube(p.x,p.y,p.z)||CDRoads.inTube(end.x,dst.feet,end.z)||
       CDRoads.surveyedRoad(p.x,p.z,p.y)||CDRoads.surveyedRoad(end.x,end.z,dst.feet)){
      if(!nodes.length)graph();
      return CDTrip.path(p,dst,nodes,edges,nearest)||simple
    }
    if(p.x<west)return simple;
    if(dst!==destination||motoring!==(p===vehicle)){motoring=p===vehicle;target(dst)}
    if(!goal)return simple;
    const head=nearest(p);if(!head)return simple;
    const {a,b,len,weight}=head.edge;
    const cost=n=>p===vehicle&&abs(ang(p.a,atan2(n.x-head.x,head.z-n.z)))>2.39?88:0;
    let n=head.edge===goal.edge?goal:a.cost+head.t*len*weight+cost(a)<b.cost+(1-head.t)*len*weight+cost(b)?a:b;
    if(n!==goal&&!n.next)return simple;
    const pts=[head];let dist=0,last=head,turn='',corner=null,dx=0,dz=0,desired=p===vehicle?clamp(abs(p.sp)*1.28,17,57):10;
    if(head.gap>max(10,head.edge.r.width*.65)){
       dx=head.x-p.x;dz=head.z-p.z;turn=(p===vehicle?'驶入 ':'前往 ')+head.edge.r.name.split(' · ')[0]
    }
    for(let i=0;n&&i<96;i++){
       const step=d(last,n);if(step<.55){n=n.next;continue}
       dist+=step;
       if(!dx&&!dz&&dist>=desired){
          const u=clamp((desired-dist+step)/step);
          dx=mix(last.x,n.x,u)-p.x;dz=mix(last.z,n.z,u)-p.z
       }
       pts.push(n);
       if(n!==goal&&!turn&&n.next&&dist>2.2){
          let m=n.next;while(m?.next&&d(n,m)<5)m=m.next;
          const x=n.x-last.x,z=n.z-last.z,X=m.x-n.x,Z=m.z-n.z,ang=atan2(x*Z-z*X,x*X+z*Z);
          if(abs(ang)>.71&&abs(ang)<2.84){
             turn=round(dist)+' m '+(ang>0?'右转':'左转');
             corner=n
          }
       }
       last=n;n=n.next
    }
    dist+=head.gap+goal.gap;
    if(!pts.length||dist<48||dist>2.87*direct+(dst.id===15&&motoring?878:80)||direct<goal.gap*1.4)return simple;
    if(!dx&&!dz){dx=end.x-p.x;dz=end.z-p.z}
    if(p===vehicle&&abs(ang(p.a,atan2(dx,-dz)))>2.33)turn='前方掉头'
    return {pts,dist,dx,dz,turn,corner}
 }
 function update(){
    if(!state||currentPin!==pin||sim<computed||sim-computed>.142){
       currentPin=pin;computed=sim;
       state=getMapPin()?path(vehicle||player,getMapPin()):null
    }
    return state
 }
 function stroke(g,s,res,base,dst=getMapPin()){
    if(!res?.pts.length)return;
    g.save();g.lineJoin='round';g.lineCap='round';g.beginPath();let i=0;
    for(let p of res.pts){if(!i++)g.moveTo(p.x,p.z);else g.lineTo(p.x,p.z)}
    g.lineWidth=(base?6.1:9.15)/s;g.strokeStyle='#0e3449';g.stroke();
    g.lineWidth=(base?3.3:5.7)/s;g.strokeStyle='#4debd5';g.stroke();
    if(res.corner&&!base){g.beginPath();g.arc(res.corner.x,res.corner.z,5.8/s,0,TAU);g.fillStyle='#f5ffb9';g.fill()}
    const a=res.pts[res.pts.length-1];
    g.setLineDash([5/s,5/s]);g.beginPath();g.moveTo(a.x,a.z);g.lineTo(dst.a,dst.b);g.lineWidth=3.4/s;g.strokeStyle='#ffe477';g.stroke();g.restore()
 }
 function reset(){computed=-1;currentPin=-1;state=null}
 function cab(p,dst){
    if(!nodes.length)graph();
    return CDTrip.path({...p,sp:0},dst,nodes,edges,nearest,true)
 }
 return {stroke,update,path,reset,cab}
})();

