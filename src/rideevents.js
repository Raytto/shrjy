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
  if(p.id==='coast')return p.x< -1150?'华府西路':p.x< -625?'白帆大桥':p.x< -178?'华府大道口':p.x<188?'飞行俱乐部南':'华府东路';
  if(p.id==='peak')return p.y>66?'雪松坪':p.y>33?'锦城弯':'西岭山脚';
  const marks=stationNames[p.id];
  if(!marks)return p.road.name.split(' · ')[0].replace('世纪城国际会展中心西路','新会展西路').replace('锦悦东路南接线','锦悦东路');
  const x=northSouth.has(p.id)?p.z:p.x;
  let l=marks[0];for(const k of marks)if(abs(k[0]-x)<abs(l[0]-x))l=k;
  return l[2]&&p.dir===-1?l[2]:l[1]
 }
 let trip=null,serial=0;
 const badges=new Set(),history=[],retired=[],roads=[],mark=M();
 const can=()=>guard&&!Online.active&&!guard.free&&guard.phase==='ready'&&!guard.ended&&!race&&!director&&!viewer&&vehicle&&!vehicle.rig&&!vehicle.dead&&vehicle.hull>0&&roles[vehicle.style];
 const speed=c=>hypot(c.sp,c.slip||0);
 const position=(o,r=0,f=0)=>({x:o.x+cos(o.a)*r+sin(o.a)*f,z:o.z+sin(o.a)*r-cos(o.a)*f});
 const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
 const grade=p=>terrainDeck(p.x,p.z,p.x<west?123:.87);
 const wrap=(p,r,f)=>{const q=position(p,r,f);q.y=grade(q);q.a=p.a;return q};
 /* @include vehicles/jobs/route-planning.js */
 /* @include vehicles/jobs/job-state.js */
 /* @include vehicles/jobs/progression.js */
 /* @include vehicles/jobs/passengers.js */
 /* @include vehicles/jobs/bus-stops.js */
 /* @include vehicles/jobs/street-props.js */
 /* @include vehicles/jobs/cabin.js */
 /* @include vehicles/jobs/guidance.js */
 const busy=c=>!!trip&&trip.c===c;
 return {tick,draw,hud,tags,map,key,sceneKeys,clear,busy};
})();
