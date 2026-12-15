// City jobs are opt-in, short and untimed. All route data comes from the current street grid.
const RideEvents=(()=>{
 const roles=[
  ['cab','同事通勤','接同事',301],
  ['cab','海湾出租','打表接单',430],
  ['show','跑车街拍','街拍',465],
  ['cargo','驿站补给','运货',361],
  ['cargo','户外补给','送装备',427],
  ['show','新车巡展','巡展',526],
  ['show','城市封面','街拍',641],
  ['cab','行李专车','接站',383],
  ['bus','园区接驳','跑公交',416],
  ['works','路面清运','清障',170],
  ['rescue','道路救援','救援',135],
  ['cargo','重载运输','重载',241],
  ['beacon','故障疏导','疏导',122],
  ['medic','急救转运','转运',299],
  ['fire','火情支援','出勤',102],
  ['coffee','单车急送','送咖啡',151],
  ['coffee','沿街快送','送咖啡',232]
 ].map(([kind,title,call,d],id)=>({kind,title,call,d,id}));
 const mint=0x6cffe2,gold=0xffcf54,ivory=0xeafff7,deep=0x122d3c,ink=0x202a37,red=0xff7352;
 const stationNames={
    avenue:[[-4630,'金融城'],[-4175,'锦尚路'],[-3718,'锦悦西路'],[-3250,'环球中心','成都 SKP'],[-2990,'锦城广场'],[-2700,'桂溪公园'],[-2320,'世纪城'],[-2044,'国际会议中心'],[-1792,'皇庭广场','新会展'],[-1565,'地铁大厦','成达大厦'],[-1246,'天府二街'],[-1004,'希顿广场','软件园 A 区'],[-769,'天府三街'],[-515,'软件园 B 区'],[-253,'天府四街'],[43,'软件园 E 区','软件园 C 区'],[384,'天府五街','欧洲中心'],[717,'锦江大桥'],[974,'育才竹岛'],[1210,'远大购物中心'],[1465,'华府大道'],[1725,'南湾码头']],
    t3:[[-1237,'吉泰路'],[-1020,'腾讯大厦'],[-792,'希顿广场'],[-593,'天府三街'],[-443,'软件园 A 区'],[-294,'软件园 B 区'],[-103,'锦江绿道'],[437,'中和大道']],
    t4e:[[-486,'软件园 C 区'],[-355,'软件园北门'],[-199,'拓新东街'],[-87,'软件园 D 区']],
    t2:[[-1300,'吉泰路'],[-991,'世纪城南'],[-734,'地铁大厦'],[-513,'软件园 A 区'],[-341,'成达大厦'],[-145,'新会展'],[191,'滨河路']],
    t1:[[-1330,'天府一街'],[-897,'棕榈泉'],[-531,'世纪城'],[-254,'国际会议中心'],[157,'桂溪公园']],
    'bank-d':[[-463,'欧洲中心'],[-353,'软件园 C 区'],[-214,'拓新东街'],[-73,'软件园 D 区'],[6,'锦江绿道']],
    tuoxin:[[-721,'天华一路'],[-471,'软件园 B 区'],[-231,'天华二路'],[-68,'软件园 D 区'],[113,'软件园 C 区'],[245,'软件园南路']],
    yuanda:[[-471,'远大购物中心'],[-260,'都市风景'],[14,'竹岛公园'],[298,'海湾云锦'],[706,'梓州大道']],
    huafu:[[-1207,'大源社区'],[-922,'左岸花都'],[-688,'蓝润广场'],[-540,'华府大道']],
    expo:[[-2126,'会议中心'],[-1763,'新会展'],[-1323,'世纪城南']],
    jitai:[[-1190,'天府二街'],[-878,'腾讯大厦'],[-434,'天府四街'],[245,'天府五街']],
    'd-mid':[[-99,'D 区北路'],[4,'D 区中路'],[158,'D 区中庭'],[219,'D 区南门']]
 };
 const northSouth=new Set(['avenue','tuoxin','jitai','expo','d-mid']);
 function title(p){
  if(p.id==='xidun')return p.dir<0?'希尔顿酒店':'希顿 C 座';
  if(p.id==='coast')return p.x< -1300?'沙洲西岸':p.x< -580?'海风之门':p.x< -178?'潮汐之眼':p.x<188?'灯塔港':'南湾东岸';
  if(p.id==='peak')return p.y>66?'雪松坪':p.y>33?'锦城弯':'西岭山脚';
  const marks=stationNames[p.id];
  if(!marks)return p.road.name.split(' · ')[0].replace('世纪城国际会展中心西路','新会展西路').replace('锦悦东路南接线','锦悦东路');
  const x=northSouth.has(p.id)?p.z:p.x;
  let l=marks[0];for(const k of marks)if(abs(k[0]-x)<abs(l[0]-x))l=k;
  return l[2]&&p.dir===-1?l[2]:l[1]
 }
 let trip=null,serial=0;
 const badges=new Set(),history=[],retired=[],roads=[],mark=M();
 const can=()=>guard&&!guard.free&&guard.phase==='ready'&&!guard.ended&&!race&&!director&&!viewer&&vehicle&&!vehicle.rig&&!vehicle.dead&&vehicle.hull>0&&roles[vehicle.style];
 const speed=c=>hypot(c.sp,c.slip||0);
 const position=(o,r=0,f=0)=>({x:o.x+cos(o.a)*r+sin(o.a)*f,z:o.z+sin(o.a)*r-cos(o.a)*f});
 const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const grade=p=>terrainDeck(p.x,p.z,p.x<west?123:.87);
 const wrap=(p,r,f)=>{const q=position(p,r,f);q.y=grade(q);q.a=p.a;return q};
 const at=(r,s,d=1,lane=0)=>{
    s=clamp(s,0,r.len);
    let v=r.p[0];for(const h of r.p){v=h;if(s<=h.s+h.len)break}
    const dx=v.dx*d,dz=v.dz*d,k=s-v.s;
    return {x:v.x+v.dx*k-dz*lane,z:v.z+v.dz*k+dx*lane,a:atan2(dx,-dz),id:r.id,s,dir:d,road:r,lane}
 };
 function project(r,c){
    let gap=Infinity,s=0,v=null;
    for(const g of r.p){
       const dx=c.x-g.x,dz=c.z-g.z,u=clamp(dx*g.dx+dz*g.dz,0,g.len),k=(dx-u*g.dx)**2+(dz-u*g.dz)**2;
       if(k<gap){gap=k;s=g.s+u;v=g}
    }
    return {r,s,gap:sqrt(gap),v}
 }
 function buildNetwork(){
    if(roads.length)return;
    const seg=[];
    const extra=[
      // Taxi and sedan are parked in the hotel forecourt on opposite headings.
      {id:'xidun',name:'希顿门廊',drive:7.12,pts:byMap(35,[848.15,178],[848.27,228],[850.31,263],[854.83,281],[854.73,299],[853.61,313],[851.09,327],[849.06,371])},
      {id:'coast',name:'南湾海岸路',drive:13.6,pts:[[-2113,1790],[-1984,1789],[-1844,1774],[-1726,1778],[-1550,1817],[-1350,1819],[-1150,1819],[-625,1819],[-606,1812],[-589,1780],[-570,1766],[-473,1766],[-380,1776],[-184,1794],[50,1794],[172,1780],[305,1780],[435,1796],[540,1800],[639,1804],[793,1785],[923,1781],[1069,1806]]},
      {id:'dam',name:'七号大坝',drive:8.4,pts:[[-241,DZ-34],[194,DZ-34]]}
    ];
    if(typeof Peak!=='undefined'&&Peak.road.length)extra.push({id:'peak',name:'西岭',drive:8.1,pts:Peak.road.filter((v,i)=>i%3===0||i===Peak.road.length-1)});
    for(const q of [...RoadReal.roads,...extra]){
       if(q.drive<6||q.id==='eastwalk')continue;
       const r={id:q.id,name:q.name,w:q.drive,kind:q.kind,p:[],len:0,cross:[],stops:[]};
       for(let i=1;i<q.pts.length;i++){
          const [x,z]=q.pts[i-1],dx=q.pts[i][0]-x,dz=q.pts[i][1]-z,len=hypot(dx,dz);
          if(len<.06)continue;
          const g={r,x,z,dx:dx/len,dz:dz/len,s:r.len,len,x0:min(x,x+dx),x1:max(x,x+dx),z0:min(z,z+dz),z1:max(z,z+dz)};
          r.p.push(g);seg.push(g);r.len+=len
       }
       if(r.len>35)roads.push(r)
    }
    const connect=(a,b,u,w)=>{
       const s=clamp(a.s+u,0,a.r.len),t=clamp(b.s+w,0,b.r.len);
       if(a.r.cross.some(e=>abs(e.s-s)<9&&e.r===b.r))return;
       a.r.cross.push({s,r:b.r,t})
    };
    for(let j=1;j<seg.length;j++){
       const b=seg[j];for(let i=0;i<j;i++){
          const a=seg[i];if(a.r===b.r||a.r.id==='peak'||b.r.id==='peak'||b.x0>a.x1+9||b.z0>a.z1+9||a.x0>b.x1+9||a.z0>b.z1+9)continue;
          const d=a.dx*b.dz-a.dz*b.dx;if(abs(d)<.43)continue;
          const x=b.x-a.x,z=b.z-a.z,u=(x*b.dz-z*b.dx)/d,w=(x*a.dz-z*a.dx)/d;
          if(u< -6||w< -6||u>a.len+6||w>b.len+6)continue;
          connect(a,b,u,w);connect(b,a,w,u)
       }
    }
    for(const p of [...RoadReal.stations,...RoadReal.streetStops]){
       const r=roads.find(r=>r.id===(p.id||'avenue'));if(!r)continue;
       const [x,z]=p.actual||[p.x,p.z],s=project(r,{x,z}).s;
       r.stops.push({s,d:p.side?-p.side:p.dir,site:p})
    }
 }
 function nearest(c,role){
    buildNetwork();
    const out=[];
    for(const r of roads){
       const {v,s,gap}=project(r,c);if(gap>262||r.id==='xidun'&&(role.kind!=='cab'||gap>10.8))continue;
       const align=v.dx*sin(c.a)-v.dz*cos(c.a),d=align>=0?1:-1;
       const side=(c.z-v.z)*v.dx-(c.x-v.x)*v.dz;
       for(const sign of [d,-d]){
          const l=sign===1?r.len-s:s;if(l<18)continue;
          const fit=max(0,gap-r.w*.5)+gap*.109+(1-align*sign)*16;
          const bad=side*sign< -3&&r.w>=31?42:0;
          const bus=role.kind==='bus'?(r.stops.some(k=>k.d===sign&&(k.s-s)*sign>12&&(k.s-s)*sign<246)?-12:0)+max(0,10-r.w)*3.85:0;
          out.push({r,d:sign,s,len:l,rank:fit+bad+bus+(l<70?8:0),gap})
       }
    }
    return out.sort((a,b)=>a.rank-b.rank)
 }
 function lane(r,bus){
    return r.id==='avenue'?28.09:max(1.41,r.w*.5-(bus?1.93:1.84))
 }
 function pathFor(h,role,desired){
    const r=h.r,d=h.d,s=h.s,bus=role.kind==='bus',m=lane(r,bus),first={r,d,s,m,beg:0,len:h.len};
    const path={legs:[first],len:h.len,turn:''};
    if(h.len>desired+27||r.id==='avenue')return path;
    let best=null;
    for(const b of r.cross){
       const forward=(b.s-s)*d;
       if(forward<29||forward>h.len+.1||forward<min(h.len-15,desired*.49)&&h.len>86||b.r.id==='avenue'||b.r.id==='xidun')continue;
       const a=at(r,b.s,d).a;
       for(let dir of [-1,1]){
          const span=dir===1?b.r.len-b.t:b.t;
          if(span<94)continue;
          const next=at(b.r,b.t,dir),turn=ang(a,next.a);
          const score=abs(h.len-forward)*.59+(turn<0?37:0)+max(0,desired-forward-span+16)+(b.r.w<8&&bus?31:0);
          if(!best||score<best.score)best={score,forward,dir,b,span,turn}
       }
    }
    if(best&&best.forward+best.span>h.len+37){
       const {b,span,dir,forward,turn}=best;
       first.len=forward;
       path.legs.push({r:b.r,d:dir,s:b.t,m:lane(b.r,bus),beg:forward,len:span});
       path.len=forward+span;path.turn=turn>0?'右转':'左转';path.corner=forward
    }
    return path
 }
 function locate(path,u){
    const h=path.legs.length>1&&u>=path.corner?path.legs[1]:path.legs[0];
    const p=at(h.r,h.s+h.d*clamp(u-h.beg,0,h.len),h.d,h.m);
    p.u=u;p.y=grade(p);p.title=title(p);return p
 }
 function bay(c,p,role,site){
    if(p.x<worldLeft+4||p.x>east-4||p.z<north+7||p.z>coast-12||(p.x<west?!Peak.roadAt(p.x,p.z):abs(p.y)>.91)||overWater(p.x,p.z)||currentAt(p.x,p.z).h>.31)return false;
    if(p.road.cross.some(v=>abs(v.s-p.s)<min(44,v.r.w*.51+7.5)))return false;
    for(let i of [-.4,0,.4]){
       const q=position(p,0,c.def.d*i);
       const y=grade(q);if(abs(y-p.y)>.63||obAt(q.x,y+.02,q.z,max(.45,c.def.w*.46),c.def.h,.48))return false
    }
    if(cars.some(v=>!v.dead&&v!==c&&!v.bot&&abs(v.y-p.y)<3&&dist(p,v)<(c.def.d+v.def.d)*.52+1.57))return false;
    const wide=role.kind==='rescue'||role.kind==='beacon',space=role.kind==='bus'?.56:wide?.94:.43;
    const center=p.id==='avenue'?32.35-p.lane:p.road.w*.5-p.lane+.86;
    const f=role.kind==='bus'?2.89:role.kind==='works'?3.29:1.41;
    for(const dr of [0,-.57,.82,1.33,-1.22]){
       const r=max(c.def.w*.5+.76,center+dr);
       const n=wrap(p,r,f);
       if(overWater(n.x,n.z)||abs(n.y-p.y)>.37||currentAt(n.x,n.z).h>n.y+.31||obAt(n.x,n.y+.074,n.z,space,2.09,.24))continue;
       if(cars.some(v=>!v.dead&&!v.bot&&v!==c&&abs(v.y-n.y)<2.77&&dist(n,v)<v.def.d*.42+1.01))continue;
       if(role.kind==='bus'){
          const q=wrap(n,0,1.34);
          if(obAt(q.x,q.y+.05,q.z,.39,1.79,.22)||abs(n.y-q.y)>.33)continue
       }
       p.curb=n;p.radius=role.kind==='bus'?8.3:role.kind==='works'?5.8:role.kind==='medic'?12:role.kind==='rescue'?9.4:6.58;
       p.site=!!site;p.shelter=site;p.side=r;
       if(site?.title)p.title=site.title;
       return true
    }
    return false
 }
 function choose(path,c,role,want,low,high,preferred=false){
    high=min(path.len-9,high);if(high<low)return null;
    const options=[];
    if(preferred){
       for(const h of path.legs)for(const e of h.r.stops){
          if(e.d!==h.d||!e.site.anchor||e.site.anchor.dead)continue;
          const u=(e.s-h.s)*h.d;
          if(u>0&&u<h.len&&u+h.beg>=low&&u+h.beg<=high)options.push({u:u+h.beg,site:e.site})
       }
       options.sort((a,b)=>abs(a.u-want)-abs(b.u-want))
    }
    want=clamp(want,low,high);
    for(const e of [0,-5,6,-12,13,-22,24,-36,39,-51,63,-82,91,-129,147,-190,207]){
       const u=want+e;if(u<low||u>high)continue;
       options.push({u})
    }
    options.push({u:low},{u:high},{u:(low+high)/2});
    for(const {u,site} of options){
       const q=locate(path,u);
       if(bay(c,q,role,site))return q
    }
    return null
 }
 function familiar(c,kind){
    let who=null;
    if(kind==='fire'){
       for(const f of fires){
          if(!f.hot||f.out||f.truck||f.life<10||f.p.y>4.9||dist(c,f.p)>86)continue;
          if(!who||dist(c,f.p)<dist(c,who.p))who=f
       }
    }else if(kind==='medic'){
       for(const n of crowd){
          if(n.seated||n.follow||n===buddy||n.swim||n.courtSit||n.guest||n.roadWalk||!n.vital&&!n.rescuedDown||n.vital>=n.life&&!(n.rescuedDown>0))continue;
          if(abs(n.y-c.y)>1.65||dist(c,n)>49)continue;
          if(!who||dist(c,n)<dist(c,who))who=n
       }
    }else if(kind==='rescue'||kind==='beacon'){
       for(const v of cars){
          if(v===c||v.dead||v.rig||v.response||v.bot||v.passenger||speed(v)>.28||hullRatio(v)>.88||dist(c,v)>81||abs(c.y-v.y)>1.7)continue;
          if(!who||dist(c,v)<dist(c,who))who=v
       }
    }
    return who
 }
 function localIncident(h,c,role,ref){
    const fire=role.kind==='fire',medic=role.kind==='medic';
    const a=fire?ref.p:ref,d=atan2(a.x-c.x,c.z-a.z);
    const p={x:a.x,y:a.y,z:a.z,a:d,curb:a,actual:ref,u:0,id:h.r.id,road:h.r,site:false,dir:h.d};
    p.radius=fire?35:medic?11.6:8.6;
    p.title=title(p);return p
 }
 function plan(c,role=roles[c.style]){
    const k=role.kind,bus=k==='bus',one=k==='fire'||k==='works'||k==='rescue'||k==='beacon';
    const prior=familiar(c,k),start=clamp(33+speed(c)*2.66,34,142);
    const d=role.d*(1+((serial+role.id)%4-.87)*.061);
    let alt=null;
    for(const h of nearest(c,role).slice(0,9)){
       const path=pathFor(h,role,d+start+(bus?260:0));
       if(!prior&&path.len<(one?43:bus?195:110))continue;
       if(!prior&&(h.gap>242||h.r.id==='peak'&&c.x>west+13||h.r.id==='dam'&&abs(c.z-DZ+34)>58))continue;
       const top=one?path.len-9:bus?min(337,path.len-157):min(start+142,path.len-79);
       const porch=h.r.id==='xidun'&&h.len>=22&&speed(c)<8;
       const target=porch?min(24,h.len-13):one?max(start,d*.71):min(start+8,path.len*.227);
       const p=prior?localIncident(h,c,role,prior):choose(path,c,role,target,porch?9:min(one?24:21,max(start*.7,25)),top,bus);
       if(!p)continue;
       const route=[p];
       if(!one){
          const v=p.u;
          const q=choose(path,c,role,v+d,v+(bus?76:min(115,max(62,d*.35))),bus?min(v+d*1.82,path.len-83):v+d*1.53,bus);
          if(!q)continue;
          route.push(q);
          if(bus){
             const t=choose(path,c,role,q.u+d*.85,q.u+78,q.u+max(618,d*1.66),true);
             if(!t)continue;
             route.push(t)
          }
       }
       // A repeated name often denotes two platforms serving the same interchange.
       for(let a=1;a<route.length;a++){
          const p=route[a],q=route[a-1];if(p.title!==q.title)continue;
          const dz=p.z-q.z,dx=p.x-q.x;
          const shift=abs(dx)>abs(dz)?dx>0?'东':'西':dz>0?'南':'北';
          p.title+=bus?' · '+shift:p.title.length<7?shift+'口':' · '+shift
       }
       const res={path,route};
       if(!bus||route.some(p=>p.site)||h.rank>23&&alt)return alt&&h.rank>23?alt:res;
       if(!alt)alt=res
    }
    return alt
 }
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
 function key(shift=false){
    if(gate||paused||!can()||guard.front>=0&&!shift)return false;
    return action()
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
    if(c.x<west&&!Peak.roadAt(c.x,c.z)){toast('驶回西岭盘山路再接单');return true}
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
 // Waiting travellers have no combat or traffic slot. After a trip they can rejoin the budgeted pedestrian pool.
 const names=['林工','阿宁','小申','陈老师','糖糖','朱工','小余','程姐','阿杰','小青'];
 const coats=[0xf4bd50,0x51aeaa,0xf3825b,0xe4e7ed,0x5985ac,0x5c8a71,0xf2c058,0xe3a1b3];
 function actor(q,i,kind='',other=null){
    const id=37+serial*7+i,k=id%8,work=kind==='office',crew=kind==='crew',medical=kind==='aid',patient=kind==='patient';
    const hue=crew?0xf2a436:medical?0x1cb69a:coats[k],hair=k%3?0x1c2a37:0x8c5242;
    return {id,x:q.x,y:q.y,z:q.z,a:q.a,step:id*.748,role:crew?6:2,variant:crew?0:medical?3:work?2:k%6,palette:other?.palette??hue,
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
 // All prop shapes share the existing dynamic batch. Lights are atlas cell 7.
 const b=(x,y,z,w,h,d,c,id=0,a=0,p=0,r=0)=>model(mark,x,y,z,w,h,d,c,id,a,p,r);
 const basis=(p,s=1,a=p.a,h=0)=>trs(mark,p.x,p.y+h,p.z,s,s,s,-a);
 function cone(x,z){
    b(x,.064,z,.426,.106,.426,deep);b(x,.213,z,.277,.222,.277,0xf47428);b(x,.361,z,.199,.114,.199,ivory,7);
    b(x,.495,z,.135,.153,.135,0xed6521);b(x,.629,z,.086,.118,.086,gold,7)
 }
 function reliefSign(x,y,z,s=1){
    b(x,y,z,1.016*s,.249*s,.081*s,ivory,7);b(x,y,z,.252*s,1.014*s,.084*s,ivory,7)
 }
 function crate(x,y,z,s,shade=0xc79a69){
    b(x,y,z,.702*s,.515*s,.501*s,shade);
    for(let t of [-1,1])b(x+t*.184*s,y,z,.049*s,.535*s,.518*s,0x465d62);
    b(x,y+.019*s,z+.26*s,.192*s,.118*s,.018*s,ivory);
    b(x,y+.023*s,z-.26*s,.192*s,.118*s,.018*s,ivory)
 }
 function cup(x,y,z,s=1){
    b(x,y,z,.15*s,.232*s,.15*s,0xe4bd86);b(x,y+.131*s,z,.183*s,.049*s,.183*s,ivory);
    b(x,y+.028*s,z,.169*s,.083*s,.169*s,0x27a087)
 }
 function markerStop(q,medical,bus=false){
    basis(q);
    b(0,.08,0,.42,.152,.42,deep);b(0,1.204,0,.062,2.272,.062,0x83a2a3);
    b(0,2.321,0,.747,.729,.132,medical?0x168f87:bus?0x158f70:0x186a9d);
    b(0,2.686,0,.835,.068,.167,mint,7);
    for(let f of [-1,1]){
       if(medical){reliefSign(0,2.313,.084*f,.461);continue}
       b(-.11,2.298,.079*f,.088,.48,.041,ivory,7);b(.011,2.504,.079*f,.301,.083,.041,ivory,7);
       b(.011,2.306,.079*f,.301,.083,.041,ivory,7);b(.132,2.406,.079*f,.081,.21,.041,ivory,7)
    }
 }
 function roadWorks(j,s,near){
    const rail=j.barrier;
    basis(rail);
    for(let i of [-1,1]){
       cone(i*.94,.508);
       b(i*.638,.637,0,.099,1.269,.108,deep);
       b(i*.638,.063,0,.339,.12,.664,deep);
       b(i*.638,1.37,0,.178,.181,.136,i*sin(10.22*sim)>0?gold:0xcc5c25,7)
    }
    b(0,.612,0,1.761,.445,.128,0xf5a51c);b(0,.28,0,1.764,.088,.086,ivory,7);
    for(let i=-3;i<=3;i++)b(i*.233,.612,.076,.115,.446,.041,ink,0,0,0,.476);
    b(0,1.067,0,1.631,.394,.167,deep);
    for(let i=-1;i<=1;i++)for(let f of [-1,1]){
       b(i*.366-.028,1.061+f*.069,.093,.231,.071,.047,gold,7,0,0,f*.668)
    }
    const x=j.pile,y=s>.33?Motor.tip(j.c):null;
    const cx=y?cos(j.c.a):0,sz=y?sin(j.c.a):0;
    for(let i=0;i<(near?19:8);i++){
       const t=2.369*i,u=.213+i%5*.062,r=i<10?.762:i<16?.43:.166;
       const f=clamp((s-.337-(i%7)*.014)/.219),g=f*f*(3-2*f);
       const sx=cos(t)*r,sy=u*.436+(i<10?.034:i<16?.391:.683),sz0=sin(t)*r*.989;
       const h=(1-.593*g)*clamp((1-s)*9);
       if(!i)basis(x);
       if(y&&f>0){
          const rx=sx*.44,rz=-.212+sz0*.172;
          const ax=x.x+cos(x.a)*sx-sin(x.a)*sz0,az=x.z+sin(x.a)*sx+cos(x.a)*sz0;
          trs(mark,mix(ax,y.x+cx*rx-sz*rz,g),mix(x.y+sy,y.y+.172+sy*.376,g)+.357*sin(PI*g),mix(az,y.z+sz*rx+cx*rz,g),h,h,h,-x.a);
          b(0,0,0,u*1.47,u,u*1.291,i%2?0xbb9474:0x758594,48,t+g,.161,.242)
       }else{
          if(y)basis(x);
          b(sx,sy,sz0,u*1.47,u,u*1.291,i%2?0xbb9474:0x758594,48,t,.161,.242)
       }
    }
 }
 function sideStand(j){
    const {k,p,c}=j,s=j.loading?j.t/j.duration:0,near=j.d<38,q=p.curb;
    if(p.actual)return;
    basis(q);
    if(k==='works'){
       roadWorks(j,s,near)
    }else if(k==='rescue'||k==='beacon'){
       if(!j.bike)j.bike={style:16,x:q.x,y:q.y,z:q.z,a:p.a+.12,color:0xdc8444,turn:.29,roll:.26};
       j.bike.roll=(1-s)*.26;drawCycle(j.bike);basis(q);cone(-.87,1.23);cone(-.86,-1.23);
       const flash=sin(sim*16.8)>.04;
       b(.62,.544,.45,.368,.087,.248,ink);
       b(.62,.629,.45,.267,.107,.182,s>.4?mint:flash?gold:red,7);
       for(let d of [-1,1])b(.62+d*.131,.319,.45,.037,.464,.037,0xafbec6)
    }else if(k==='fire'){
       for(let i=-1;i<2;i++){
          const x=i===0?.04:.229,z=i*.709,h=i?.734:.916;
          b(x,h*.5,z,.613,h,.57,i===1?0x555756:0x397b78);
          b(x,h,z,.66,.132,.602,i===1?0x303436:0x215451);
          b(x-.323,h*.7,z,.07,.113,.472,0xb6d7bf)
       }
       if(near)for(let i=0;i<3;i++)crate(.11+i*.076,1.051+i*.216,.63-i*.57,.77,i===1?0xb3804a:0x675552)
    }else if(k==='medic'){
       if(!j.i){
          b(0,.423,0,.521,.11,.487,0x349a95);
          for(let d of [-1,1])b(.177*d,.209,0,.055,.363,.39,ink);
          b(0,.258,.727,.421,.416,.298,0xe66842);reliefSign(0,.252,.901,.241);
          cone(-.65,-1.32)
       }else{
          basis(j.table);
          for(let d of [-1,1]){
             b(.477,.964,d*.85,.074,1.94,.068,0x2e5860);
             b(.12,.313,d*.58,.21,.596,.067,deep)
          }
          b(.11,.639,0,.617,.156,1.526,ivory);b(.11,.517,0,.649,.122,1.557,0x209889);
          b(.34,2.19,0,1.767,.211,2.614,0x1e9c87);b(-.528,2.124,0,.181,.355,2.597,0x1d887d);
          b(.33,2.38,0,1.469,.23,2.446,ivory);b(.33,2.511,0,.923,.115,2.35,0x70e1c7);
          b(.066,.831,0,.408,.279,.488,red);b(-.159,.85,0,.059,.162,.057,ivory,7);b(-.159,.85,0,.059,.049,.177,ivory,7);
          if(near){
             for(let d of [-1,1]){
                b(-.636,2.131,d*.883,.034,.228,.068,ivory,7);b(-.636,2.131,d*.883,.034,.062,.228,ivory,7)
             }
          }
          markerStop(j.sign,true)
       }
    }else if(k==='coffee'&&!j.i||k==='cargo'){
       basis(j.table);
       for(let d of [-1,1]){
          b(0,.431,d*.636,.556,.761,.072,deep);
          b(0,.114,d*.636,.719,.142,.131,0x485a63)
       }
       b(0,.849,0,.792,.114,1.561,0xc38957);
       if(k==='coffee'){
          b(0,.519,0,.729,.497,1.292,0x219884);
          for(let d of [-1,1])b(.318,1.578,d*.65,.057,1.371,.064,0x465b55);
          for(let i=-3;i<=3;i++){
             const col=i%2?0x2a9689:0xfff2cb;
             b(0,2.22,i*.244,1.344,.134,.241,col);b(-.571,2.13,i*.244,.174,.21,.241,col)
          }
          if(s<.226){cup(-.138,1.036,.361);cup(-.13,1.036,.109)}
          b(.047,1.112,-.387,.395,.459,.421,deep);
          b(-.185,1.204,-.387,.114,.224,.317,0xd3e3da);b(-.245,1.209,-.387,.028,.045,.177,mint,7)
       }else{
          b(0,.528,0,.729,.519,1.293,0x21637d);
          for(let i=-1;i<=1;i++)b(-.374,.543,.322*i,.043,.168,.174,ivory,7,0,.31)
       }
    }else if(k==='show'){
       basis(j.table,1,p.a+HPI);
       for(let d of [-1,1])b(d*.192,.612,.031,.043,1.246,.053,deep,0,0,.07,-d*.271);
       b(0,.611,.133,.044,1.239,.054,deep,0,0,-.215);
       b(0,1.266,.013,.39,.231,.22,deep);b(0,1.267,.177,.168,.168,.219,ink);
       b(0,1.267,.293,.153,.152,.025,0x719dae,6);
       b(.09,1.437,.011,.151,.093,.126,j.flash>sim?ivory:0xb5cbd0,j.flash>sim?7:0);
       if(j.flash>sim)for(let i=0;i<4;i++)b(.09,1.444,.252,.048,.921,.056,ivory,7,0,0,i*.785)
    }else if(k==='bus'&&!p.site)markerStop(j.sign,false,true);
    else if(k==='cab'&&j.i)markerStop(j.sign,false)
 }
 function rider(n,s,y,z){
    const x=s*.422,col=n.palette;
    b(x,y,z,.378,.406,.265,col,0,0,.08);b(x,y+.314,z-.03,.313,.32,.286,n.skin);
    b(x,y+.458,z-.022,.351,.103,.307,n.hair);
    b(x,y+.359,z+.084,.343,.213,.092,n.hair);
    for(let d of [-1,1]){
       b(x+d*.071,y+.319,z-.179,.041,.039,.026,ink);
       b(x+d*.206,y+.011,z-.083,.106,.143,.193,col);
       b(x+d*.193,y-.043,z-.184,.094,.097,.173,n.skin,0,0,-.4)
    }
    b(x,y+.038,z-.146,.045,.353,.021,deep,0,0,0,-.397);b(x,y-.088,z-.152,.104,.098,.022,ivory)
 }
 function passengerDoor(j,c){
    const suv=c.style===7,q=clamp(min(j.t/.24,(j.duration-j.t)/.277)),s=sin(q*1.10),f=cos(q*1.10);
    const side=(j.p.curb.x-c.x)*cos(c.a)+(j.p.curb.z-c.z)*sin(c.a)>=0?1:-1;
    const x=(c.def.w*.462+s*.449)*side,z=.186+f*.449,y=suv?1.046:.747;
    const a=q*1.10*side,w=suv?.511:.392;
    b(x,y,z,.083,suv?.638:.511,.896,c.color,5,a);
    b(x,y+w,z,.056,suv?.349:.324,.865,0x6cb3c4,6,a);
    for(let d of [-1,1])b(x+d*.421*s*side,y+w,z+f*.421*d,.071,suv?.413:.36,.061,ink,0,a);
    b(x,y+w+(suv?.215:.184),z,.074,.046,.909,c.color,5,a);
    b(x+side*s*.273+.045*f*side,y+.153,z+.273*f-.045*s,.056,.038,.162,ivory,5,a);
    b(x+.044*f*side,y-.16,z-.044*s,.029,.062,.889,ink,0,a)
 }
 function cabin(j){
    const {c,k}=j;if(c===vehicle&&(modeCam===1||c.nearLens))return;
    trs(mark,c.x,c.y,c.z,1,1,1,-c.a,c.pitch||0,c.roll||0);
    if(k==='cab'&&j.loading)passengerDoor(j,c);
    let seats=0;
    function putPassenger(n){
       if(k==='bus'){
          const row=[-1.773,1.983,-.834,2.922][seats%4];
          rider(n,seats%4===2?-1.93:1.93,1.885,row)
       }else if(k==='medic')rider(n,.99,1.522,.892);
       else rider(n,1,c.style===7?1.198:.845,c.style===7?.504:.539);
       seats++
    }
    for(const n of j.people)if(!j.out.includes(n)||!j.loading||n.hide)putPassenger(n);
    if(j.loading)for(const n of j.queue)if(n.hide)putPassenger(n);
    if(k==='medic'&&j.i){
       b(0,2.307,2.918,.754,.108,.052,0x1c8c87);b(0,2.302,2.948,.358,.061,.037,mint,7)
    }
 }
 const beds={
    3:[[-.354,1.078,1.85,.91,0xbd8d5a],[.381,1.078,1.84,.94,0xdaaa68],[0,1.081,1.316,.937,0xf5b659]],
    4:[[-.356,1.426,1.564,.817,0xca965f],[.332,1.412,1.573,.815,0xe1b773]],
    11:[[-.743,1.654,1.935,.951,0x8da5a1],[.743,1.654,1.935,.951,0xa4ae83]]
 };
 function insulated(x,y,z){
    b(x,y,z,.39,.338,.34,0xf4b43e);b(x,y+.178,z,.422,.061,.374,deep);
    b(x,y+.016,z+.18,.25,.108,.026,0xfbf4de);b(x,y+.028,z+.198,.142,.027,.022,0x38aca2);
    for(let s of [-1,1])b(x+s*.163,y,z,.03,.428,.355,ink)
 }
 function parcels(j){
    const c=j.c,k=j.k,coffee=k==='coffee',a=c.style,src=coffee&&j.i?j.p.curb:j.table,t=j.loading?j.t/j.duration:0;
    if(coffee&&a===16&&c.passenger)return;
    const rack=beds[a],n=coffee?1:rack.length;
    for(let i=0;i<n;i++){
       const u=clamp((t-.078-i*.143)/.552),g=j.i?1-u:u;
       const x=coffee?0:rack[i][0],y=coffee?a===15?.821:1.015:rack[i][1],z=coffee?a===15?.586:.604:rack[i][2];
       if(g>=1){
          if(c.nearLens||modeCam===1)continue;
          trs(mark,c.x,c.y,c.z,1,1,1,-c.a,c.pitch||0,c.roll||0);
          if(coffee)insulated(x,y,z);else crate(...rack[i]);
          continue
       }
       if(g===0&&coffee||g===0&&j.d>=61)continue;
       const z0=coffee?0:i===2?0:i?-.358:.354,y0=coffee?1.11:i===2?1.636:1.16;
       const x0=coffee?-.307:0,u1=g*g*(3-2*g),high=.53+min(1.328,dist(src,c)*.212);
       const px=mix(src.x+x0*cos(src.a)-z0*sin(src.a),c.x+x*cos(c.a)-z*sin(c.a),u1);
       const pz=mix(src.z+x0*sin(src.a)+z0*cos(src.a),c.z+x*sin(c.a)+z*cos(c.a),u1);
       const py=mix(src.y+y0,c.y+y,u1)+sin(PI*u1)*high;
       trs(mark,px,py,pz,1,1,1,-src.a-u1*ang(src.a,c.a),.144*sin(PI*u1));
       if(coffee)insulated(0,0,0);
       else crate(0,0,0,rack[i][3],rack[i][4])
    }
 }
 function routePaint(j){
    const {p,c}=j,warn=j.watch>sim;
    if(!p.actual&&!j.loading&&j.d>14&&j.offset<29){
       const blink=sim*5.4;
       for(let i=1;i<j.line.length;i+=2){
          const a=j.line[i],r=a.u-j.arc;
          if(r<4||r>87||a.u>=p.u-7||dist(a,c)>83)continue;
          // Elevate the paint only as high as the deck it actually belongs to.
          const y=a.x<west?a.y:terrainDeck(a.x,a.z,max(1,c.y+1.1));
          if(abs(y-c.y)>8.22||y<-.29)continue;
          const t=sin(blink-r*.164),lite=t>.28;
          const scale=lite?1.1:.86;
          const pitch=a.x<west?atan2(a.y-j.line[i-1].y,6):0;
          trs(mark,a.x,y+.073,a.z,scale,1,scale,-a.a,pitch);
          for(let k of [-1,1]){
             b(.297*k,.014,0,.257,.049,.982,warn?(lite?0xffaf37:0xff7936):lite?mint:0x5dd5c9,7,k*.739);
             if(lite)b(.297*k,.019,.59,.174,.041,.821,ivory,7,k*.739)
          }
       }
    }
    if(j.d>118)return;
    const hot=j.k==='fire'||j.k==='medic'&&!j.i||j.k==='rescue',paint=j.loading?ivory:hot?0xff974f:gold;
    if(!p.actual){
       const dx=clamp(c.def.w*.5+.932,1.71,2.32),dz=clamp(c.def.d*.5+1.77,3.13,5.93);
       basis(p,1,p.a,.059);
       for(let sx of [-1,1])for(let sz of [-1,1]){
          b((dx-.51)*sx,0,dz*sz,1.189,.074,.168,paint,7);
          b(dx*sx,0,(dz-.571)*sz,.168,.076,1.271,paint,7)
       }
       for(let sx of [-1,1])for(let i of [-1,0,1]){
          b(dx*sx,.014,dz*.44*i,.11,.046,.594,j.loading?mint:gold,7)
       }
    }
    if(p.actual||j.k==='fire')return;
    const q=p.curb;
    const high=j.k==='bus'&&p.site?4.07:2.71;
    basis(q,1,driveCam,high+.147*sin(sim*3.7));
    for(let sx of [-1,1]){
       b(sx*.169,0,0,.519,.132,.124,paint,7,0,0,sx*.763);
       b(sx*.169,.335,0,.469,.085,.089,ivory,7,0,0,sx*.763)
    }
 }
 function draw(){
    if(!guard||viewer||director)return;
    if(shelters.length)transitDraw();
    if(dyn.mesh.count<dyn.cap-420)for(const n of retired)if(dist(n,vehicle||player)<51)personMesh(n);
    const j=trip;if(!j||j.c!==vehicle||!can()||dyn.mesh.count>=dyn.cap-417)return;
    routePaint(j);cabin(j);
    if(j.k==='coffee'||j.k==='cargo')parcels(j);
    if(j.d>76)return;
    if(j.d<61)sideStand(j);
    for(const list of [j.staff,j.queue,j.loading?j.out:[]])for(const n of list){
       if(!n.hide&&dyn.mesh.count<dyn.cap-89)personMesh(n)
    }
 }
 function hint(j){
    const {k,i,c,p,d}=j,call=touchUI?'点准星':'按 K',stop=touchUI?'点手刹':'空格手刹';
    if(j.loading)return k==='fire'?'已扑灭':k==='bus'?(i===2?'乘客下车':i?'下客 · 上客':'乘客上车'):
       k==='cab'?(i?'乘客下车':'乘客上车'):k==='coffee'?(i?'递上咖啡':'正在打包'):k==='cargo'?(i?'交接补给':'装车中'):
       k==='show'?'拍摄中':k==='medic'?(i?'移交医护':'转运上车'):k==='works'?'清理路面':'正在协助';
    if(j.watch>sim)return j.turnAt&&j.turnAt<14?'留意前车 · '+j.nextTurn:'前车较慢 · 注意减速';
    if(k==='fire'&&dist(c,p.curb)<38)return touchUI?'对准火点按住准星':'瞄准火点 · 按住左键';
    if(k==='medic'&&!i||k==='rescue'){
       const limit=k==='medic'?11.72:8.85,near=dist(c,p.curb)<limit;
       if(near&&!j.act){
          const cd=max(cool,(c.specialReady||0)-sim);
          if(cd>.14)return '恢复中 '+cd.toFixed(1)+'s';
          return call+(k==='medic'?' 急救':' 救援脉冲')
       }
       if(near||j.act&&d<p.radius)return stop+' · 停稳交接'
    }
    if(k==='beacon'&&d<12&&!c.siren)return cool>.14?'恢复中 '+cool.toFixed(1)+'s':call+' 开警示灯';
    if(d<=p.radius&&k!=='fire')return speed(c)>1.83?stop+' · 停稳':'正在停靠';
    if(d<20&&k!=='fire')return '驶入黄框 · 停稳';
    if(j.turnAt)return j.turnAt<8?'现在'+j.nextTurn:round(j.turnAt)+' m 后'+j.nextTurn;
    if(j.nextTurn)return j.nextTurn+'  '+round(j.rem)+' m';
    return jobLine(j)+'  '+round(j.rem)+' m'
 }
 function tags(){
    const j=trip;if(!j||j.c!==vehicle||!can()||mutedUI||gate)return;
    const {p,c}=j;
    const far=j.d>70&&j.offset<30,q=far?j.nav:j.d>15?p:p.curb;
    const u=projected(q.x,q.y+(far?3.51:p.actual?2.47:p.site?4.94:3.29),q.z);
    const a=ang(driveCam,atan2(q.x-c.x,c.z-q.z)),back=!u.in,offset=back?sin(a):0;
    const col=j.watch>sim?'#ffb456':j.k==='fire'||j.k==='medic'&&!j.i?'#ffd17b':'#85fbea';
    const txt=hint(j);
    const g=pen,size=W<760||H<520?11:13,h=size+14;
    g.save();g.font='800 '+size+'px "Microsoft YaHei UI",Arial,sans-serif';
    const w=ceil(g.measureText(txt).width)+44;
    const left=w*.5+11,right=W-w*.5-11;
    const y0=H<491?max(64,H*.185):min(H*.299,max(121,H*.212));
    const x=clamp(back?W*.5+offset*min(W*.313,H*.334):u.x,left,right);
    const y=back?y0+min(H*.104,65):clamp(u.y-h-3,y0,H*.3);
    g.translate(x,y);
    g.fillStyle='#0a2230ee';g.lineWidth=1.31;g.strokeStyle=col;
    g.beginPath();
    if(g.roundRect)g.roundRect(-w*.5,-h*.5,w,h,7);else g.rect(-w*.5,-h*.5,w,h);
    g.fill();g.stroke();
    g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,10,.45);
    const x0=-w*.5+14;
    g.save();g.translate(x0,.18);g.rotate(a);
    if(j.loading){
       g.fillStyle=col;g.fillRect(-3.2,-3.2,6.4,6.4)
    }else{
       g.beginPath();g.moveTo(0,-7.21);g.lineTo(-5.55,5.28);g.lineTo(0,2.29);g.lineTo(5.55,5.28);g.closePath();g.fill()
    }
    g.restore();
    const f=j.loading?j.t/j.duration:j.k==='fire'&&j.fire?1-clamp(j.fire.heat):j.wait/(j.k==='beacon'?.86:.287);
    if(f>.008){g.fillStyle='#194649';g.fillRect(-w*.5+5,h*.5-3,w-10,2.7);g.fillStyle=col;g.fillRect(-w*.5+5,h*.5-3,(w-10)*clamp(f),2.7)}
    if(j.k==='show'&&j.flash>sim){g.globalAlpha=clamp((j.flash-sim)/.161)*.168;g.fillStyle='white';g.fillRect(-W,-H,2*W,2*H)}
    g.restore()
 }
 function map(dot){
    const j=trip;if(!j||!can()||j.c!==vehicle)return;
    const g=mapC,p=j.p;
    g.save();g.lineJoin='round';g.lineCap='round';g.strokeStyle='#55efed';g.lineWidth=3.48;
    g.beginPath();g.moveTo(j.c.x,j.c.z);
    for(const v of j.line)if(v.u>=j.arc+.5)g.lineTo(v.x,v.z);
    g.lineTo(p.x,p.z);g.stroke();g.restore();
    dot(p.x,p.z,8,'#ffce4b')
 }
 const call=document.createElement('button'),skin=document.createElement('style');
 call.id='rideCall';call.type='button';call.hidden=true;
 $('rest').appendChild(call);
 skin.textContent='#battle #rideCall{font-size:13px;font-weight:800;color:#ffe898;background:#112631e8;border:1px solid #f5cb6180;border-radius:10px;padding:9px 12px;white-space:nowrap;pointer-events:auto}'+
    '#battle #rideCall:hover{background:#324a49}#battle #rideCall.routeOn{border-color:#8ffbdf94;color:#a5ffe0}#battle #rideCall.wantsEnd{border-color:#ffac86;color:#ffc099}'+
    '#battle:has(#rideCall.routeOn:not([hidden])) #waveProgress{background:#65f0d1}'+
    '@media(max-width:950px){#battle #rideCall{padding:7px 9px;font-size:12px}}@media(max-height:530px),(max-width:650px){#battle #rideCall{font-size:11px;padding:6px 10px}}';
 document.head.appendChild(skin);
 bind('rideCall',action);
 function hud(){
    const role=can(),j=trip;
    const show=!!role&&!gate&&!paused&&!mutedUI;
    call.hidden=!show;if(!show)return;
    const live=j&&vehicle===j.c,want=live&&j.confirm>sim;
    const v=touchUI?'':guard.front>=0?'Shift+V ':'V ';
    call.classList.toggle('routeOn',!!live);call.classList.toggle('wantsEnd',!!want);
    put('rideCall',v+(live?want?'确认收车':'收车':role.call));
    if(!live)return;
    const seats=j.people.length;
    const number=(j.i+1)+' / '+j.route.length;
    const party=j.k==='cab'?(j.people[0]||j.queue[0])?.name:'';
    const line=j.role.title+(j.k==='bus'&&seats?' · 在车 '+seats+' 人':party?' · '+party:' · '+jobLine(j));
    put('roundLabel',line);put('roundName',j.p.title);put('killcount',number);put('record',round(j.dist)+' m');
    fillID('waveProgress',(j.i+(j.loading?.86+.14*j.t/j.duration:.86*clamp(1-j.rem/max(1,j.length))))/j.route.length);
    if(!freeCursor&&!rescuePrompt())put('promptBar',j.loading?hint(j)+'　交接后出发':j.k==='fire'?'瞄准火点持续喷水　'+(touchUI?'':v+'收车'):touchUI?'到点手刹停稳':'空格停稳　'+v+'收车　F 下车')
 }
 const busy=c=>!!trip&&trip.c===c;
 return {tick,draw,hud,tags,map,key,clear,busy};
})();
