// Read-only local search. The road-name index is built lazily and kept
// separate from the stamp IDs. No geocoder, data fetch or stored history.
const StreetFinder=(()=>{
 let index=null;
 const alternate=new Map([[1601,['红柱长廊','北侧展厅','North Gallery']],[1602,['铜幕展厅','West Gallery']],[1603,['成都绿地中心','绿地中心','蜀峰大厦','468大厦','468塔']],[1604,['339','339电视塔','成都电视塔','猛追湾电视塔']],[1701,['人民南路立交','人南立交桥']],[1702,['双桥子立交桥']],[1700,['天府立交桥']]]);
 const clean=t=>String(t).toLowerCase().replace(/[\s·（）()，/]/g,'');
 // Exact spoken aliases share the destination, category and rank of the official name.
 const aliases=new Map([['香奈',1803],['香奈广场',1803],['ogc',1804],['ogc国际',1804],['ogc国际中心',1804]]);
 for(const key of ['四中','4中','第四中学','石室中学','文翁校区','四中石室校区','shishi'])aliases.set(key,1647);
 for(const key of ['十四中','14中','14中学','第十四中学','蜀华校区','蜀华小区'])aliases.set(key,1646);
 for(const key of ['七中','7中','第七中学','七中林荫','林荫校区','linyin'])aliases.set(key,81000240);
 for(const key of ['天府七中','天府7中','天府第七中学'])aliases.set(key,81000245);
 for(const key of ['玉林中学','成都玉林中学','玉林中学芳草','芳草校区','yulinhighschool','yulinfangcao'])aliases.set(key,81000300);
 for(const key of ['玉林校区','玉林中学玉林','玉林东路11号','yulinhighschoolyulin'])aliases.set(key,81000301);
 for(const key of ['紫荆校区','玉林中学紫荆','yulinzijing'])aliases.set(key,81000302);
 for(const key of ['玉林东路','yulineastroad'])aliases.set(key,81000303);
 for(const key of ['实业街','中同仁路','同仁居','shiyestreet','middletongrenroad'])aliases.set(key,81000251);
 // Distinguish the mall, the opposite corner screen and the street itself.
 for(const [id,words] of [
   [1610,['in99','银泰in99','成都银泰中心in99','银泰中心','Chengdu Yintai Centre']],
   [1612,['银杏廊园','Ginkgo Courtyard']],
   [1614,['凯德天府','CapitaMall Tianfu']],
   [1621,['来福士','成都来福士','Raffles City Chengdu','Raffles City']],
   [1654,['苏宁广场','Chengdu Suning Plaza']],
   [1661,['湾悦城','Chengdu Wanyue City']],
   [1615,['火车南站','成都火车南站','成都南站','Chengdu South Railway Station']],
   [1694,['火车北站','成都火车北站','成都站','Chengdu Railway Station']],
   [1961,['贺记','贺记蛋烘糕','贺记蛋烘糕理想大厦店','文庙西街1号','heji']],
   [1962,['时代学生','文具店','学生时代文具','文庙前街92号附1号','studentstationery']],
   [1963,['沙县全味小吃','沙县小吃','shaxian']],
   [1965,['吉泰一号','吉泰壹号','吉泰一号大厦','天府五街777号','jitai']],
   [1966,['太平洋保险','太平洋保险大厦','天府三街太平洋保险大厦','天府三街199号','太保大厦','cpic']],
   [1964,['石室中学对外交流中心','文翁天桥','石室天桥','四中天桥','shishiexchange']],
   [1627,['ifs','国际金融中心','熊猫墙']],[1628,['太古里','成都太古里','taikooli']],
   [1674,['春熙路','春熙路步行街','锦花广场','锦花灯','Jinhua Plaza']],[1675,['王府井','总府路','王府井百货','王府井大圆球']],
   [1676,['茂业','茂业百货']],[1677,['群光','群光广场']],[1678,['香槟广场']],[1679,['银石广场']],
   [1680,['盈嘉大厦','太古里大屏','裸眼3d','裸眼3d大屏']],[1681,['大慈寺']]
 ])for(const key of words)aliases.set(clean(key).replace(/^成都市?/,''),id);
 // Scope aliases to the campus. Other atlas categories reuse some of these IDs.
 const swunAliases=new Map();
 for(const [id,words] of [
   [81000500,['西南民族大学','西南民大','民大航空港','航空港校区','西南民族大学南门','民大南门','南大门','银弧','校名立柱','SMU','Southwest Minzu University','SMU Aviation Port Campus','SMU South Gate','SMU','Southwest Minzu University']],
   [81000501,['腾飞广场','南馆','南馆钟塔','钟塔','太阳纹圆盘','双翼雕塑','群言堂','同辉堂','民大银杏道','银杏步道','Tengfei Plaza','South Library','South Library Clock Tower','Clock Tower','Qunyan Hall','Tonghui Hall','SMU Ginkgo Walk','SMU','Southwest Minzu University']],
   [81000502,['梦云湖','梦云湖三桥','民族团结碑','民族团结纪念碑','中心圆岛','东桥','Mengyun Lake','Unity Monument','Minzu Unity Monument','SMU','Southwest Minzu University']],
   [81000503,['图书馆北馆','民大北馆','西南民大图书馆','北馆','一站式学生社区综合服务中心','一站式学生社区','综合服务中心','仿古观景门','石榴籽广场','圖書館','弧形玻璃幕墙','弧形玻璃墙','North Library','SMU North Library','SMU Library','One-Stop Student Service Centre','Antique Viewing Gate','Pomegranate Seed Plaza','SMU','Southwest Minzu University']],
   [81000504,['博知堂','博知堂礼堂','民大博知堂','北区行政楼','北行政楼','Bozhi Hall','Bozhi auditorium','North Administrative Building','North Admin','SMU','Southwest Minzu University']],
   [81000505,['映月潭','映月潭步道','映月广场','和立方','智远楼','民大锦鲤','朱红栏杆','曲折桥','Yingyue Pond','Yingyue Pond Walk','Yingyue Plaza','He Lifang','Zhiyuan Building','SMU Yingyue Pond','SMU','Southwest Minzu University']],
   [81000506,['春晖广场','博学楼','博闻楼','博才楼','博识楼','英华广场','红继木花台','黑石回字纹','Chunhui Plaza','Boxue Building','Bowen Building','Bocai Building','Boshi Building','Yinghua Plaza','SMU','Southwest Minzu University']],
   [81000507,['民大体育馆','西南民大体育场','航空港西区体育场','西区体育场','体育馆','南区运动场','北区运动场','新星剧场','田径场','拼搏雕塑','SMU Gymnasium','SMU Sports Fields','West Sports Field','South Sports Field','North Sports Field','Xinxing Theatre','Running Track','SMU','Southwest Minzu University']]
 ])for(const word of words)swunAliases.set(clean(word),id);
 // Native names, short campus names and English map searches share one pin.
 for(const [id,words] of [
   [1682,['电子科技大学','电子科大','成电','成电清水河','成电新校区','电子科大新校区','电子科大清水河','电子科技大学清水河校区','清水河校区','UESTC Qingshuihe','Xiyuan Avenue']],
   [1764,['郫县','郫都','郫都区','郫筒','郫县城区','望丛中路','Pidu','Pixian','Pitong']],
   [1765,['郫县西站','成灌西路','Pixian West']],
   [1766,['龙湖时代天街','时代天街','天润路','Longfor Times Paradise Walk']],
   [80000000,['SA2西段','二绕西段','第二绕城高速西段','SA2 West','6th Ring West']],
   [80000001,['SA2北段','二绕北段','第二绕城高速北段','SA2 North','6th Ring North']],
   [80000002,['SA2东段','二绕东段','第二绕城高速东段','SA2 East','6th Ring East']],
   [80000003,['SA2南段','二绕南段','第二绕城高速南段','SA2 South','6th Ring South']],
   [80000004,['Shangshi Road']],[80000005,['Beihua Road']],[80000006,['Xinchangren Road']],[80000007,['Tianfu Avenue South Section 3']],
   [1969,['麦当劳','龙湖时代天街麦当劳','McDonalds','McDonald’s']],
   [1780,['银杏大道','电子科大银杏','成电银杏大道','UESTC Ginkgo Avenue']],
   [1781,['品学楼','品学楼B区','电子科大教学楼','阶梯教室','Pinxue','Pinxue Hall']],
   [1782,['学知苑','电子科大宿舍','成电宿舍','学生宿舍','宿舍楼','Xuezhiyuan','UESTC Dorms']],
   [1783,['成电图书馆','电子科技大学图书馆','清水河图书馆','UESTC Library']],
   [1784,['黑天鹅','清水河东湖','成电东湖','黑天鹅湖','Black Swans','UESTC East Lake']],
   [1785,['学生活动中心','成电会堂','活动中心','Student Centre']],
   [1786,['家园餐厅','思源餐厅','学子餐厅','电子科大食堂','学生食堂','UESTC Canteen']],
   [1787,['银桦餐厅','紫荆餐厅','芙蓉餐厅','清水河食堂']],
   [1260,['清水河网球','电子科大网球','成电网球','UESTC Tennis']],
   [1816,['清水河篮球','电子科大篮球','成电篮球','UESTC Basketball']],
   [1788,['清水河羽毛球','电子科大羽毛球','成电羽毛球','UESTC Badminton']],
   [1789,['清水河西湖','成电西湖','UESTC West Lake']],
   [1790,['校医院','电子科大医院','电子科技大学医院','清水河校区医院','UESTC Hospital']],
   [1791,['成电足球','电子科大足球场','清水河体育场','电子科大体育场','清水河田径场','UESTC Football']],
   [1792,['电子科大西门','电子科技大学西门','清水河西门','UESTC West Gate']],
   [1609,['东郊记忆','成都舞台','东区音乐公园','红光电子管厂','Dongjiao Memory','Eastern Suburb Memory','Chengdu Stage']],
   [1746,['东郊西门','东郊记忆西门','建设南支路4号','Dongjiao West Gate']],
   [1747,['东郊成都墙','成都大字墙','大字墙','东郊记忆成都墙','北二门','Chengdu Wall']],
   [1748,['三号仓','3号仓库','记忆长廊','Warehouse 3']],
   [1749,['东郊南门','东郊记忆南门','红砖拱门','工业烟囱','Dongjiao South Gate']],
   [1750,['东方红1519','东方红1519号','1519','绿皮车厢','东郊火车头','Locomotive Square']],
   [1793,['九眼桥','一环路九眼桥','九眼桥北','九眼桥南','Jiuyan Bridge']],
   [1794,['九眼桥酒吧街','丝管路','酒吧街','江风酒馆','吹牛骰','吹牛','摇骰子','大话骰','骰盅','Liar’s Dice',"Liar's Dice",'Jiuyan Bar Street','Siguan Road']],
   [1795,['香格里拉','香格里拉大酒店','香格里拉中心','Shangri-La Chengdu']],
   [1796,['新九眼桥','九孔桥','九孔石拱桥','New Jiuyan Bridge']],
   [1797,['阳光新业','阳光新业中心','青和里','Sunshine Plaza']],
   [1798,['兰桂坊','成都兰桂坊','兰桂坊成都','水津街','Lan Kwai Fong']],
   [1799,['中海广场','九眼桥南中海广场','望江路中海广场','Zhonghai Plaza']],
   [1715,['藤原豆腐店','藤原','豆腐店','龙泉山豆腐店','龙泉山藤原豆腐店','龙泉山顶','山泉镇','Fujiwara','Fujiwara Tofu Shop','Tofu Shop','Shanquan','Longquan Summit']],
   [1987,['卖豆腐','收豆腐','山脚臭豆腐摊','碎豆腐','Sell tofu','Tofu buyer']],
   [1986,['买豆腐','整块豆腐','藤原豆腐店柜台','Buy tofu','Fresh tofu']],
   [1683,['成电沙河','成电老校区','电子科大老校区','电子科大沙河','电子科技大学沙河校区','沙河校区','UESTC Shahe']],
   [1684,['四川大学','川大','川大望江','四川大学望江校区','望江校区','SCU Wangjiang']],
   [1740,['川大双荷池','双荷池','川大学府广场','Twin Lotus Ponds']],
   [1741,['川大基础教学楼','基础教学楼','基础楼','SCU Lecture Hall']],
   [1742,['四川大学体育馆','川大体育馆','川大望江体育馆','SCU Arena','Wangjiang Stadium']],
   [1743,['文华大道','川大银杏大道','川大南门','Wenhua Avenue','Ginkgo Walk']],
   [1744,['听荷池','川大化学馆','川大钟亭','川大校史展览馆','SCU Lotus Pond']],
   [1745,['四川大学博物馆','川大博物馆','川大东门','自然博物馆','SCU Museum']],
   [1685,['川大华西','华西校区','四川大学华西校区','华西坝','SCU West China']],
   [1686,['川大江安','四川大学江安校区','江安校区','SCU Jiangan',"SCU Jiang'an"]],
   [1770,['西财','西南财大','西南财经大学','西财东门','西南财大东门','财大东门','西南财经大学东门',
     '柳林校区','柳林校区东门','西财柳林','温江','温江西财','柳浪湾','西南财经大学柳林校区','西南财经大学柳林校区东门',
     'SWUFE','SWUFE Liulin','SWUFE Liulin Campus','SWUFE East Gate']],
   [1720,['凯德金牛','凯德广场金牛','金牛凯德','CapitaMall Jinniu']],
   [1721,['凯德新南','凯德广场新南','新南凯德','CapitaMall Xinnan']],
   [1722,['万象城','万象城一期','万象城二期','MixC']],
   [1723,['金牛万达','万达金牛','万达广场金牛店']],[1724,['锦华万达','万达锦华','万达广场锦华店']],
   [1725,['上城天街','龙湖上城']],[1726,['SM广场','成华SM','SM城市广场']],
   [1727,['富力广场','富力天汇']],[1728,['印象城']],[1729,['三千集','龙湖三千集']],
   [1730,['动物园','动物园北门','动物园正门','Chengdu Zoo']],
   [1731,['动物园熊猫馆','熊猫馆','Panda House']],[1732,['狮虎苑','狮子馆','Lion House']],[1733,['动物园水禽湖','水禽湖','Waterfowl Lake']],
   [1736,['仁和春天','仁和春天百货']],[1737,['双楠伊藤','伊藤洋华堂双楠店']]
 ]){
   const list=words.map(clean);
   alternate.set(id,[...(alternate.get(id)||[]),...list]);
   for(const word of list)aliases.set(word.replace(/^成都市?/,''),id)
 }
 alternate.set(11,['皇庭国际a座','皇庭国际中心a座','环球时代中心a座']);
 alternate.set(1802,['皇庭国际c座','皇庭国际中心c座']);
 alternate.set(1803,['吉泰五路88号','香年广场t2','香年广场t3']);
 alternate.set(1804,['天府四街158号','ocg国际中心a座','ocg国际中心b座']);
 alternate.set(1805,['升华路6号','中国石油','中国石油工程建设']);
 alternate.set(1630,['海昌海洋公园','海昌极地海洋公园','成都海昌极地海洋公园','海合安成都极地海洋公园','海洋路68号']);
 alternate.set(1631,['三利爱琴海','成都爱琴海购物中心']);
 alternate.set(1632,['麓山大道二段199号']);
 alternate.set(1633,['麓湖云树','汉州路566号']);
 alternate.set(1634,['麓湖黑珍珠','雅州路78号']);
 alternate.set(1635,['麓湖白玉台']);
 alternate.set(1638,['大悦城天府','天府大悦城','兴康三街505号']);
 alternate.set(1639,['蜀州路3333号','秦皇湖']);
 alternate.set(1640,['西部博览城','福州路东段88号']);
 alternate.set(1642,['中信书店','湖畔书店','兴隆湖书店','中信湖畔书店','兴隆湖中信书店']);
 alternate.set(1645,['柏影公园','柏影小筑','柏树林荫道']);
 alternate.set(1646,['成都十四中','成都14中','14中学','成都市第十四中学','成都市蜀华学校','石室联中蜀华分校','蜀华小区','蜀华校区','蜀华街43号','蜀华路','石室蜀华','shuhua']);
 alternate.set(1647,['成都四中','成都4中','成都市第四中学','文庙校区','石室校区','文庙前街93号','文翁校区','文翁路','文翁石室','文翁','石室文庙','shishi']);
 alternate.set(1004,['江滩公园皮划艇','江滩公园快艇','江滩划船','江滩游船']);
 alternate.set(1007,['兴隆湖皮划艇','兴隆湖快艇','兴隆湖划船','兴隆湖游船']);
 alternate.set(1649,['高柱书屋','街角书屋','City Reading Room']);
 alternate.set(1668,['彩虹桥','文翁路彩虹桥','锦江彩虹桥','通祠路彩虹桥','南河桥']);
 alternate.set(1669,['文翁路天桥','文翁路人行天桥','图书馆天桥','金盾路天桥']);
 const roadsByName=new Map([
   ['beixingavenue','北星大道'],['beixingdadao','北星大道'],['chengdeavenue','成德大道'],
   ['g4215','蓉遵高速'],['成自泸','蓉遵高速'],['成自泸高速','蓉遵高速'],['成仁高速','蓉遵高速'],
   ['g76','厦蓉高速'],['成渝高速','厦蓉高速'],['g319','成简快速通道'],['成龙简快速路','成简快速通道'],
   ['g5','京昆高速'],['g318','沪聂线'],['天府国际机场高速','天府机场高速'],['筑蓉高速','天府机场高速'],['s3','天府机场高速'],
   ['南薰大道','南熏大道'],['南薰大道三段','南熏大道三段'],['nanxunavenue','南熏大道'],['nanxunavenuesection3','南熏大道三段'],
   ['guanghuaavenue','光华大道'],['guanghuaavenuesection3','光华大道三段'],['liulangwannorth1ststreet','柳浪湾北一街'],['liulinroad','柳林路'],
   ['天府大道南延线','天府大道南'],['大安园路','大安桥路'],['汉洲路','汉州路'],['汉洲路566号','汉州路566号']
 ]);
 function names(){
   if(index)return index;
   index=new Map();
   const add=(name,kind,s)=>{
     if(!name)return;
     const swun=s.r.id>=65000&&s.r.id<=65017||s.local&&typeof SwunMobility!=='undefined'&&SwunMobility.near(s,30);
     const key=(swun?'swun:':'')+name+'\0'+kind;
     let a=index.get(key);
     if(!a)index.set(key,a={name,kind,key:clean(name),segments:[],swun});
     a.segments.push(s)
   };
   for(const s of CDRoads.segments){
     if(s.k<0||!s.r.name)continue;
     const level=s.y+s.dy*.5;
     const kind=s.r.kind==='pedestrian'?'步行':s.r.link?'匝道':level< -4.4?'下穿':level>4.6?'桥上':'街面';
     add(CDRoads.displayName(s.r.name),kind,s)
   }
   function addLine(r,kind){
     if(!r.name||!r.pts?.length)return;
     for(let j=1;j<r.pts.length;j++){
       const a=r.pts[j-1],b=r.pts[j],len=hypot(b[0]-a[0],b[1]-a[1]);if(len<1)continue;
       add(r.name,kind,{r,x:(a[0]+b[0])*.5,z:(a[1]+b[1])*.5,len,co:(b[0]-a[0])/len,si:(b[1]-a[1])/len,local:true})
     }
   }
   for(const r of RoadReal.roads)addLine(r,'园区');
   // Campus paths can include a street crossing to join the route graph.
   // Only their signed, walkable section is a search destination.
   if(typeof CDPlaces!=='undefined')for(const area of CDPlaces.extras||[]){
     for(const line of area.walkLinks?.()||[])if(line.searchable)addLine({name:line.name,pts:line.searchable,kind:'pedestrian'},'步行')
   }
   return index
 }
 function matches(raw,c,pois){
   const key=roadsByName.get(clean(raw))||clean(raw).replace(/^(g4202|成都绕城高速|绕城(高速)?公路|绕城高速|绕城)$/,'四环路');
   if(!key)return [];
   const spot=key.replace(/打卡点?|取景点?|拍照点?|photo[- ]?spots?|check-?ins?/g,'');
   const query=key.replace(/^成都市?/,''),alias=aliases.get(query),swunAlias=swunAliases.get(query),genericSwun=query==='smu'||query==='southwestminzuuniversity',found=[];
   for(const p of pois){
     if(spot!==key){
       if(p.d.checkin&&p.d.aliases.some(s=>clean(s).includes(spot))){
          const rank=clean(p.d.short)===spot||clean(p.d.name)===spot?-1:p.d.aliases.some(s=>clean(s)===spot)?0:1;
          found.push({name:p.d.name,kind:AtlasPlaces.label(p.kind),p,gap:hypot(p.x-c.x,p.z-c.z),rank})
       }
       continue
     }
     // 四中 and 4中 also occur inside 十四中 and 14中. A nearby campus
     // must not displace or masquerade as the requested school.
     if(alias===1647&&p.d.id===1646||alias===1646&&p.d.id===1647)continue;
     const k=clean(p.d.name),short=clean(p.d.short);
     const match=p.d.swun?swunAlias:alias;
     const exact=k===key||short===key||(match!=null&&p.d.id===match)||(genericSwun&&p.d.swun);
     if(exact||k.includes(key)||short.includes(key)||p.d.aliases?.some(s=>clean(s).includes(key))||!p.d.swun&&alternate.get(p.d.id)?.some(s=>s.includes(key)))found.push({name:p.d.name,kind:AtlasPlaces.label(p.kind),p,
        gap:hypot(p.x-c.x,p.z-c.z),rank:exact?(p.d.checkin?-.8:-1):k.startsWith(key)?.3:1.5})
   }
   if((query==='smu'||query==='southwestminzuuniversity')&&spot===key){
     for(const p of pois)if(p.d.swun&&!found.some(v=>v.p===p))found.push({name:p.d.name,kind:AtlasPlaces.label(p.kind),p,gap:hypot(p.x-c.x,p.z-c.z),rank:-1});
   }
   if(spot===key)for(const v of names().values()){
     const name=v.swun?(typeof UI!=='undefined'&&UI.swunRoad?UI.swunRoad(v.name):v.name):v.name,translated=name===v.name?v.key:clean(name);
     if(!v.key.includes(key)&&!translated.includes(key))continue;
     let gap=Infinity;
     for(const s of v.segments)gap=min(gap,(s.x-c.x)**2+(s.z-c.z)**2);
     const rank=v.key===key||translated===key?0:v.key.startsWith(key)||translated.startsWith(key)?1:2;
     found.push({...v,name,rank,gap:sqrt(gap)})
   }
   found.sort((a,b)=>a.rank-b.rank||a.gap-b.gap||a.name.length-b.name.length);
   // A photo search lists the entire collection, including unvisited
   // distant spots. Keep the short list for ordinary road matches.
   return spot===key?found.slice(0,22):found
 }
 function connect(c,pois,select){
   const trigger=$('mapSearch'),box=$('roadSearch'),field=$('roadName'),results=$('roadMatches'),en=window.parkLanguage.en;
   const levels={'街面':'Street level','桥上':'Bridge','下穿':'Underpass','匝道':'Ramp','步行':'Footpath','园区':'Campus'};
   const level=hit=>en&&hit.segments?levels[hit.kind]||hit.kind:hit.kind;
   const samples=['天府广场',en?'Photo spots':'打卡点','科华南路','二环高架路','蜀峰 468','春熙路','绕城高速'];
   let hits=[];
   function open(on){
     box.hidden=!on;trigger.setAttribute('aria-expanded',String(on));
     if(on){populate();field.focus();field.select()}else field.blur()
   }
   function pick(i){
     const hit=hits[i];if(!hit)return;
     let p=hit.p;
     if(!p){
       const score=s=>(s.x-c.x)**2+(s.z-c.z)**2+(s.len<14?4096:0);
       const options=[...hit.segments].sort((a,b)=>score(a)-score(b));
       for(const s of options){
         p=MapLanding.road(s,level(hit));if(p)break
       }
       // Selected survey roads are created after the static city directory.
       // Keep the same proper name on the sign, map and arrival toast.
       if(p&&hit.swun){
         p.d.short=hit.name;p.d.name=hit.name+' · '+level(hit)
       }else if(p)UI.locations([p.d],[],[])
     }
     if(!p){results.textContent=en?'No safe landing found':'该处没有安全落点，请选其他路段';return}
     open(false);select(p.d.id,true)
   }
   function populate(){
     results.replaceChildren();
     if(!field.value.trim()){
       hits=[];
       for(const name of samples){
         const b=document.createElement('button');b.type='button';b.textContent=name;
         b.onclick=()=>{field.value=name;populate();field.focus()};results.appendChild(b)
       }
       return
     }
     hits=matches(field.value,c,pois);
     if(!hits.length){results.textContent=en?'No match. Try a shorter name.':'没搜到，试试更短的名称';return}
     hits.forEach((p,i)=>{
       const b=document.createElement('button'),name=document.createElement('span'),hint=document.createElement('small');
       name.textContent=p.name;hint.textContent=level(p)+' · '+StreetNav.metres(p.gap);
       b.append(name,hint);b.type='button';b.onclick=()=>pick(i);results.appendChild(b)
     })
   }
   trigger.onclick=()=>open(box.hidden);$('roadClose').onclick=()=>open(false);
   field.oninput=e=>{if(!e.isComposing)populate()};
   field.oncompositionend=populate;
   box.onkeydown=e=>{
     e.stopPropagation();if(e.isComposing)return;
     if(e.key==='Escape'){e.preventDefault();open(false);trigger.focus()}
     else if(e.key==='Enter'&&e.target===field){e.preventDefault();pick(0)}
   };
   box.onkeyup=e=>e.stopPropagation();
   $('sheet').querySelector('.citySheet').addEventListener('pointerdown',e=>{
     if(!box.hidden&&!box.contains(e.target)&&!trigger.contains(e.target))open(false)
   },true)
 }
 return {connect,matches}
})();
