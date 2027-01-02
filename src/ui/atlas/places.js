// The travel index also drives quests, item placement and the stamp book.
// Keep small, destructible points in their own namespace so those IDs never move.
const AtlasPlaces=(()=>{
 const all=[],byId=new Map(),portable=new WeakMap();
 let bountyList,session,language,chessSeed,buildRef,pinCount,tableCount,lastTable,hospitalSites,motorSites,nextId=2000,permanent=0;
 let clothesStart=0,clothesVersion,clothesEnglish;
 const clinics=()=>Online.active?HospitalNet.sites:HospitalNet.local;
 const services=()=>Online.active||Online.solo&&MotorNet.sites.length?MotorNet.sites:AvenueServices.bays;
 const fish=[
   ['马蹄莲桥 · 西望欧洲中心','马蹄莲桥',136.83,350.18,-2],
   ['软件园南岸 · 河湾','软件园南岸',-242,340,4],
   ['锦城湖 · 东岸步道','锦城湖东岸',-1766,-2791,5],
   ['世纪城 · 湖畔','世纪城湖畔',-403,-2130,5],
   ['江滩公园 · 北岸','江滩公园',567,-1494,0],
   ['远大 · 临江步道','远大江湾',-741,826,2],
   ['南湾 · 灯塔码头','南湾码头',22,seaStart-5,4],
   ['兴隆湖 · 西岸栈桥','兴隆湖',-17,15319,2]
 ];
 const types={
   checkin:['打卡点','Photo spots','#ffb77e',98],
   avenue:['天府大道','Avenue','#68dfcf',71],
   hospital:['医院','Hospitals','#64e7db',97],
   shop:['改装店','Tuning','#ffb672',92],
   wash:['洗车','Wash','#77d6ff',91],
   dealer:['车店','Dealers','#a7c6ff',92],
   fuel:['加油','Gas','#ffc857',90],
   charge:['充电','EV','#5ce9c6',90],
   parking:['车库','Parking','#72c0ff',83],
   monster:['怪物','Monsters','#ff8767',96],
   custom:['自选点','Map pin','#ffdf63',110],
   highway:['立交与隧道','Bridges','#ffbe64',79],
   race:['赛车','Races','#ff845c',99],
   fish:['推荐钓点','Fishing','#4edcf5',82],
   landmark:['地标','Landmarks','#adc4ff',64],
   tea:['茶楼','Tea','#63e0ac',91],
   food:['美食','Food','#ff704d',86],
   clothes:['衣摊','Clothes','#ffa5bf',88],
   hotpot:['火锅','Hotpot','#ff8559',87],
   gym:['健身房','Gym','#55e4bc',92],
   dance:['舞厅','Dance hall','#ff87ce',92],
   pool:['台球','Pool','#c5a1ff',94],
   tiles:['麻将','Mahjong','#ffd569',83],
   xiangqi:['中国象棋','Xiangqi','#ffb867',86],
   tennis:['网球','Tennis','#d7f569',86],
   beach:['沙滩排球','Beach volley','#ffd16d',78],
   basket:['篮球','Hoops','#ffad62',76],
   ping:['乒乓球','Ping-pong','#ff95bb',87],
   metro:['地铁','Metro','#7bbcff',51],
   other:['街区','Places','#a7c9d6',39]
 };
 const label=k=>types[k][window.parkLanguage.en?1:0];
 function add(d,kind,x=d.x,z=d.z,alive=null){
   const poi={d,kind,x,z,alive};
   all.push(poi);byId.set(d.id,poi);return poi
 }
 function extra(id,kind,name,short,x,z,a,b,hint,alive,y=0){
   const h=kind==='basket'?1.1:.86;
   const d={id,local:true,name,short,x,z,a,b,h:h+y,hint,
     shot:[x+13,z+16,y+18,x,z,y+h,53]};
   add(d,kind,x,z,alive);return d
 }
 function tables(){
   for(let i=all.length-1;i>=0&&all[i].kind==='tiles';i--){
     byId.delete(all[i].d.id);all.pop()
   }
   tableCount=Angling.tables.length;lastTable=Angling.tables.at(-1);
   let n=0;
   for(const o of Angling.tables){
     if(o.cards)continue;
     let id=portable.get(o);
     if(o.houseTable)id=1300+(++n);
     else if(!id){id=nextId++;portable.set(o,id)}
     const name=o.houseTable?'浣溪茶府 · 麻将 '+n+' 桌':'自摆麻将桌';
     // Fixed tables face the common aisle. Resolve portable ones on
     // their own floors when opening the map, not on every radar draw.
     const b=o.houseTable?o.b.z-.275:o.z;
     const d=extra(id,'tiles',name,o.houseTable?'麻将 '+n+' 桌':name,o.x,o.z,o.x,b,
       o.houseTable?'茶府一层左侧 · 面向牌桌入座':'已摆放的牌桌 · 靠近后入座或收回',
       ()=>!o.dead&&!o.falling,o.y-.42);
     d.placed=!o.houseTable;d.target=o
   }
 }
 // A stall's street address is also the position from which a shopper can
 // interact. Keep one permanent school destination and only the street
 // stalls currently in the scene. Never translate a raw road survey point
 // into a purported shop. Reuse the actual front of the clothes rack.
 function refreshClothes(){
   clothesStart=all.length;
   if(typeof ClothesMarket!=='undefined'){
     clothesVersion=ClothesMarket.revision;
     const en=clothesEnglish=window.parkLanguage.en;
     function stall(p){
       if(!p||!Number.isFinite(p.px+p.pz))return;
       const school=p.id===0;
       // Street survey numbers also identify food carts. Keep map IDs
       // disjoint and stable through close / reopen and streaming.
       const id=school?1967:100000000+p.id;
       const name=school?(en?'Shishi · School uniforms':'四中门口衣摊 · 校服'):(en?'Street clothes stall':'路边衣摊');
       const short=school?(en?'Shishi stall':'四中衣摊'):(en?'Clothes stall':'路边衣摊');
       const hint=school?(en?'Wenmiao gate · Uniform tops and pants sold separately. Equip from your bag.':'文庙校门外 · 校服上衣、裤子分开卖，买后从背包穿上'):
         (en?'Try on hats, tops, pants and shoes. Equip purchases from your bag.':'试穿帽子、上衣、裤子和鞋 · 买后从背包穿上');
       const live=()=>!Online.arena&&ClothesMarket.open(p.id);
       const y=p.py||0,d=extra(id,'clothes',name,short,p.x,p.z,p.px,p.pz,hint,live,y);
       d.clothesId=p.id;
       d.aliases=['路边衣摊','服装摊','衣服摊','服装店','买衣服','卖衣服','帽子','上衣','裤子','鞋子','试穿','换装',
         'clothes stall','buy clothes','clothing','hats','tops','shirts','pants','trousers','shoes'];
       if(school)d.aliases.push('四中校服衣服','四中校服裤子','四中校服上衣','四中衣摊','石室中学校服','石室校服','石室中学衣摊','Shishi school uniform','Shishi clothes');
       d.feet=y+.046;d.yaw=atan2(p.x-p.px,p.pz-p.z);d.pitch=-.04;
       const u=sin(p.a),v=cos(p.a);
       d.shot=[p.x+u*4.4+v*1.3,p.z+v*4.4-u*1.3,y+2.45,p.x,p.z,y+1.18,49]
     }
     stall(ClothesMarket.school());
     for(const p of ClothesMarket.inspect())if(p.id!==0)stall(p)
   }
   tables()
 }
 function rebuild(){
   // Reconnecting a service or loading a court can change the permanent
   // catalogue mid-trip. Keep the user's live food pin in this same run.
   const counters=session===guard?all.slice(permanent).filter(p=>p.d.counter&&live(p)):[];
   all.length=0;byId.clear();session=guard;language=window.parkLanguage.en;buildRef=courts[0];pinCount=districts.length;
   const raceIds=new Set([GrandPrix.pinId,...RouteCup.courses.map(q=>q.pin),...Circuits.venues.map(q=>q.pin)]);
   for(const d of districts){
     if(d.regatta||raceIds.has(d.id)||d.highland&&d.activity)add(d,'race',d.a,d.b);
     else if(d.short==='江滩排球')add(d,'beach',d.a,d.b,()=>RiverSport.sand.some(c=>!c.o.dead&&c.poles.every(p=>!p.dead)));
     else if(d.short==='浣溪茶府')add(d,'tea',d.a,d.b);
     else if(d.metro!=null)add(d,'metro');
     else if(d.id!==21&&!(d.sportsSpot&&d.short==='D7 篮球场')){
       const minor=[4,14,18,27,29,30,31,32,34,35].includes(d.id)||d.sportsSpot;
       add(d,minor?'other':'landmark')
     }
   }
   for(const d of CDRoads.marks)add(d,'highway');
   if(typeof parkDestinations!=='undefined')for(const d of parkDestinations)add(d,'landmark');
   if(typeof CDPlaces!=='undefined')for(const d of CDPlaces.marks)add(d,'landmark');
   bountyList=BossAtlas.sites;
   BossAtlas.mount(extra);
   D4Access.parkingPins(extra);
   if(typeof AtlasCheckins!=='undefined')AtlasCheckins.mount(extra);
   if(typeof AtlasQuays!=='undefined')AtlasQuays.mount(extra);
   for(let i=0;i<fish.length;i++){
     const [place,short,a,b,k]=fish[i],yaw=k*PI/4;
     const d=extra(1000+i,'fish',place+' · 推荐钓点',short+'钓点',a+sin(yaw)*12,b-cos(yaw)*12,a,b,
       i===4||i===7?'面向湖心抛竿，沿岸可找皮划艇和快艇':i?'到岸后面向水面抛竿':'桥上朝西抛竿 · 留意水面金圈',null,0);
     d.yaw=yaw;
     // The west pier is a solid mapped landmark over water rather than
     // a road bridge. Look along the cast, showing the actual landing.
     if(d.id===1007){d.pier=true;d.shot=[-49,15335,13,-16,15319,.48,47]}
     const p=byId.get(d.id);p.x=a;p.z=b
   }
   let station=0;
   for(const p of [...parkStops,...guiStops]){
     if(p.kind!=='billiard'&&p.kind!=='ping')continue;
     const pool=p.kind==='billiard';
     const d=extra(1100+station++,pool?'pool':'ping',p.title,p.title.replace('中庭','').replace(' · ',' '),
       p.x,p.z,p.px,p.pz,pool?'D4 西厅 · 面向球桌出杆':'走到球台旁 · 面向球网发球',()=>liveStop(p),p.py||0);
     if(pool){d.name='乐狗 · '+p.title;d.short=p.title.replace('D4 · ','乐狗西厅 · ').replace('台球桌','桌');d.hint='D4 一楼西厅 · 面向球桌出杆'}
     d.target=p.o
   }
   SportsHalls.mount(extra);
   if(typeof CityGym!=='undefined')CityGym.mount(extra);
   if(typeof DanceHall!=='undefined')DanceHall.mount(extra);
   if(typeof Hotpot!=='undefined')Hotpot.mount(extra);
   if(typeof MaltCandy!=='undefined')MaltCandy.mount(extra);
   if(typeof Christmas!=='undefined')Christmas.mount(extra);
   if(typeof Xiangqi!=='undefined'){chessSeed=Xiangqi.stallSeed();Xiangqi.mount(extra)}
   if(typeof EarCare!=='undefined')EarCare.mount(extra);
   if(typeof EnglandQuarter!=='undefined')EnglandQuarter.mount(extra);
   Tennis.courts.forEach((c,i)=>{
     const live=()=>c.net.every(o=>!o.dead&&!o.falling),a=c.x+c.S*9.1,b=c.z+c.C*9.1;
     const old=districts.find(d=>d.sportsSpot&&d.short==='桂溪球场'&&hypot(d.x-c.x,d.z-c.z)<2);
     if(old){const p=byId.get(old.id);p.kind='tennis';p.alive=live;return}
     const label=c.title+' · 网球 '+(c.floorY?c.id-40:i+1)+' 号场';
     extra(1250+i,'tennis',label,label,c.x,c.z,a,b,'进场按提示打网球',live).yaw=-c.a
   });
   let repeated=0,swunBasket=0;
   const en=window.parkLanguage.en;
   courts.forEach((c,i)=>{
     const alive=()=>c.hoops.some(h=>!h.pole.dead&&!h.pole.falling);
     const original=districts.find(d=>(d.id===21||d.sportsSpot)&&hypot(d.x-c.x,d.z-c.z)<.5);
     if(original){add(original,'basket',c.x,c.z,alive);return}
     if(c.swun){
       const n=++swunBasket,name=en?'SMU · Court '+n:'西南民大 · '+n+' 号全场';
       extra(81000540+n,'basket',en?name+' · Hoops':name+' · 篮球',name,c.x,c.z,c.x,c.z+2,en?'Step onto the court · Five-shot challenge':'场内开球 · 完成五球挑战',alive);
       return
     }
     const name=c.title+(c.title==='菁蓉运动场'?' '+(++repeated)+' 号场':'');
     extra(c.uestc>34?1980+c.uestc-35:c.uestc?1815+c.uestc:1200+i,'basket',name+' · 篮球',name,c.x,c.z,c.x,c.z+2,'场内开球 · 完成五球挑战',alive)
   });
   const waterStreet=extra(1890,'landmark','铁像寺水街','铁像寺水街',-2475.6,-1914.3,-2475.6,-1914.3,
     window.parkLanguage.en?'West bank shops · walk south to 盛邦街':'沿西岸逛水街，往南走到盛邦街');
   waterStreet.yaw=2.96;waterStreet.shot=[-2368,-1788,92,-2460,-1927,8,58];
   const dayuan=extra(1891,'landmark','大源中央公园','大源中央公园',-2510,-980,-2518,-981,
     window.parkLanguage.en?'Walk the lake loop between 天府二街 and 天府三街':'在天府二街和天府三街之间沿湖散步');
   dayuan.yaw=1.5;dayuan.shot=[-2586,-806,149,-2420,-992,0,61];
   // The pin is at the threshold. Arrive on the promenade facing the door.
   const restaurant=window.parkLanguage.en?'McDonald’s · Longfor':'麦当劳 · 龙湖时代天街';
   const shop=extra(1969,'other',restaurant,restaurant,-14622.5625,-23150.875,-14618.6,-23147.82,
     '电子科大西侧 · 从临街入口进入餐厅');
   shop.yaw=atan2(shop.x-shop.a,shop.b-shop.z);shop.pitch=-.13;
   for(const [id,zh,en,x,z,hint,note,yaw] of [
     [1962,'学生时代文具','Student Stationery',-1691.431648,-12227.019141,'文庙前街 92 号附 1 号 · 蓝白招牌下进店','92-1 Wenmiao Front St · Enter under the blue sign',-2.538593],
     [1963,'沙县全味小吃','Shaxian Snacks',-1696.521731,-12230.523917,'文庙前街 · 文具店旁','Next to the stationery shop',-2.538593],
     [1964,'石室中学对外交流中心','Shishi Exchange Centre',-1539.182246,-12308.441073,'从体育馆旁上两层，走天桥过街','Go up two flights beside the gym and cross the footbridge',2.028],
     [1965,'吉泰壹号大厦','Jitai No. 1',-1473.287,247.457,'天府五街 777 号 · 北侧办公楼','777 Tianfu 5th St · North office tower',3.141593],
     [1966,'太平洋保险金融大厦','Pacific Insurance Tower',-1258.56,-653.96,'天府三街 199 号 · 1 栋南侧入口','199 Tianfu 3rd St · South entrance to Tower 1',0]
   ]){
     const title=window.parkLanguage.en?en:zh;
     const d=extra(id,'other',title,title,x,z,x,z,window.parkLanguage.en?note:hint);
     d.yaw=yaw;d.pitch=-.13
   }
   hospitalSites=clinics();
   if(hospitalSites)for(const q of hospitalSites){
     const en=window.parkLanguage.en;
     const service=Online.active?(en?'Street respawn':'街区复活点'):(en?'Collapse rescue':'倒塌救援点');
     const d=extra(q.pin,'hospital',q.name,q.name.replace('成都市第','市第').replace('四川大学',''),q.x,q.z,q.x,q.z,
       service+(en?' · Within 250 m, use the next hospital · In-game only':' · 250 米内倒下会转送次近医院 · 仅限游戏内使用'));
     d.yaw=Online.active?q.a:q.a+PI;d.hospital=q.id;
     d.shot=[q.x+q.si*17+q.co*6,q.z-q.co*17+q.si*6,6,q.x-q.si*5,q.z+q.co*5,5,57]
   }
   motorSites=services();
   if(motorSites)for(const o of motorSites){
     // Keep the pump's service and persistent ID, but omit the mislocated
     // fuel label. Haichang Road station is a separate, valid destination.
     if(o.kind==='fuel'&&o.name==='海昌路')continue;
     const entry=o.front?{x:o.front.x0,z:o.front.z0}:o;
     const name=o.name+' · '+label(o.kind),en=window.parkLanguage.en;
     const d=extra(o.pin,o.kind,name,o.name,entry.x,entry.z,entry.x,entry.z,
       !Online.active&&!Online.solo?(en?'Vehicle services in Online':'进入 Online 后可停靠补能'):
       o.kind==='dealer'?(en?'Shop here or buy by phone':'到店选车，也可通过手机购买'):
       o.kind==='shop'?(en?'Drive into the open bay and stop to customize your car':'沿橙色箭头驶入卷帘门，停稳车辆即可改装'):
       o.kind==='wash'?(en?'Pull into the blue wash bay and stop':'沿蓝色标线驶进洗车站，停稳后选择清洗'):
       o.kind==='charge'?(en?'Pull over to charge':'在充电桩旁停稳，办理充电'):(en?'Pull over to refuel':'在加油站旁停稳，办理加油'));
     d.yaw=o.a;d.motor=o.id
   }
   permanent=all.length;
   for(const p of counters){all.push(p);byId.set(p.d.id,p)}
   refreshClothes()
 }
 // Food counters refresh on opening the directory. Clothing and portable
 // tables follow them so either list can be updated cheaply on the radar.
 function refreshFood(){
   while(all.length>permanent)byId.delete(all.pop().d.id);
   AtlasFood.mount(extra);
   refreshClothes()
 }
 function sync(){
   if(typeof Xiangqi!=='undefined'&&chessSeed!==Xiangqi.stallSeed()||bountyList!==BossAtlas.sites||session!==guard||language!==window.parkLanguage.en||buildRef!==courts[0]||pinCount!==districts.length||!all.length||motorSites!==services()||hospitalSites!==clinics())rebuild();
   else if(typeof ClothesMarket!=='undefined'&&(clothesVersion!==ClothesMarket.revision||clothesEnglish!==window.parkLanguage.en)){
     while(all.length>clothesStart)byId.delete(all.pop().d.id);
     refreshClothes()
   }else if(tableCount!==Angling.tables.length||lastTable!==Angling.tables.at(-1))tables()
 }
 function get(id){return byId.get(id)||MapLanding.get(id)||(id===902?MotorNet.driver.route:null)}
 function live(p){return !!p&&(!p.alive||p.alive())}
 function site(id){return districts[id]||get(id)?.d}
 function near(x,z){
   let best=Infinity,id=-1;
   for(const p of all){
     if(!p.d.local||p.d.checkin||!live(p))continue;
     const r=hypot(p.d.a-x,p.d.b-z);
     if(r<(p.kind==='basket'?5:2.6)&&r<best){best=r;id=p.d.id}
   }
   return id
 }
 return {types,label,get,site,sync,refreshFood,live,near,all,byId,fishingBanks:fish}
})();
