// Photo IDs and camera frames are independent of building detail and its map switch.
const AtlasSights=(()=>{
 const spots=[];
 function frame(x,z,a=0){
   const c=Math.cos(a),s=Math.sin(a);
   return (u,v)=>[x+c*u-s*v,z+s*u+c*v]
 }
 const world=frame(0,0),wen=frame(-1644,-12325,.603),qing=frame(-14130.8629,-22637.3328,.63162426511);
 const chunxi=frame(400,-12500,.505),square=frame(-925.247576,-12864.03696,-.025);
 const swufe=frame(-14760,-14910),huaxi=frame(-587.1,-10884.1),book=frame(281,15995,-.883);
 // Stable photo IDs are independent of the older sightseeing log,
 // errands and mutable shop indices. Frame each view at walking height.
 function spot(id,project,from,to,name,en,short,shortEn,hint,hintEn,aliases){
   const [x,z]=project(...from),[tx,tz]=project(...to),feet=from[2]??.046;
   const eye=feet+1.68,range=Math.hypot(tx-x,tz-z);
   const yaw=Math.atan2(tx-x,z-tz),pitch=Math.atan2(to[2]-eye,range);
   spots.push({id:90000000+id,name,en,short,shortEn,hint,hintEn,aliases,x,z,feet,yaw,pitch,
     shot:[x,z,eye,tx,tz,to[2],to[3]??54]})
 }
 spot(1,world,[-164,199.5],[-147.8,191.2,5.2],
   '天府软件园 D 区 · D4 西门','Software Park D · D4 west entrance','软件园 D 区','Software Park D',
   '顺着台阶向上拍，把 D4 门头留在画面中间。','Frame the stairway with the D4 sign in the centre.',
   ['软件园D区','天府软件园','D4','乐狗','Software Park']);
 spot(2,world,[146.4,390.4,5.024],[141,350.29,7.2,50],
   '锦江 · 马蹄莲人行桥','Jin River · Calla Lily Bridge','马蹄莲桥','Calla Lily Bridge',
   '沿弯桥看向北侧的白色花亭，傍晚等桥灯亮起。','Follow the curve to the white canopy. Stay for the bridge lights at dusk.',
   ['软件园弯桥','弯弯桥','马蹄莲大桥','锦江人行桥','Calla Lily']);
 spot(3,world,[-879,-4570],[-1024.63,-4644.83,94,73],
   '交子大道 · 天府双塔','Jiaozi Avenue · Tianfu Twin Towers','天府双塔','Twin Towers',
   '从塔前仰拍，把两座斜切的塔顶都留进画面。','Look up and fit both sloping rooftops into the frame.',
   ['双子塔','天府双子塔','金融城双塔','交子双塔','Towers']);
 spot(4,world,[-436.8,-4646.48],[-1024.63,-4644.83,62,34],
   '交子公园 · 隔湖望双塔','Jiaozi Park · Towers across the lake','双塔湖景','Lakeside towers',
   '面朝西，把湖水放在前景，双塔在天府大道另一侧。','Face west across the lake. The twin towers stand beyond Tianfu Avenue.',
   ['湖畔双塔','双子塔湖景','交子公园东岸','金融城湖边','湖对面','Twin Towers lake']);
 spot(5,square,[0,65,.175],[0,-110,9,66],
   '天府广场 · 双龙与长廊','Tianfu Square · Golden dragons','天府广场','Tianfu Square',
   '向北看红柱长廊，让两条金龙分列画面两边。','Look north and frame the red colonnade between the two golden dragons.',
   ['双龙喷泉','天府广场中轴','太阳神鸟','Sun Bird']);
 spot(6,wen,[41.3,108.55],[41.3,88.9,5.6,63],
   '石室中学 · 文庙前街校门','Shishi High School · Wenmiao gate','石室中学校门','Shishi gate',
   '隔街看两棵树之间的朱红校门，找找文翁石室的金字匾。','Look across the street for the red gate and its gold lettering between the trees.',
   ['成都四中','石室中学','文翁石室','文庙校区','成都石室中学大门','Shishi']);
 spot(7,qing,[3.7,362],[11.8,344,3.5,64],
   '电子科大 · 清水河南门','UESTC · Qingshuihe south gate','电子科大南门','UESTC gate',
   '把校名石和门楼一起收进画面，穿过南门就是主楼中轴。','Fit the university sign and gate in one shot. The main hall lies straight ahead.',
   ['电子科技大学大门','电子科大大门','成电南门','西源大道','清水河校区','UESTC']);
 spot(8,qing,[176,-222],[193,-222,.52,44],
   '电子科大 · 东湖黑天鹅','UESTC · East Lake swans','东湖黑天鹅','East Lake swans',
   '在东湖西岸稍微压低镜头，等黑天鹅游到跟前。','Tilt down from the west bank of East Lake and wait for a black swan to glide past.',
   ['天鹅湖','黑天鹅湖','成电东湖','清水河东湖','电子科大天鹅湖','Swan Lake']);
 spot(9,qing,[97,-142],[97,-230,11,53],
   '电子科大 · 银杏大道','UESTC · Ginkgo Avenue','银杏大道','Ginkgo Avenue',
   '站在路中央，沿两排金色树冠望向时间广场。','Centre the two rows of golden trees on the path towards Time Square.',
   ['银杏路','清水河银杏大道','成电银杏','金色大道','Ginkgo']);
 spot(10,world,[-723.4,-3159.3],[-1005,-3153,49,66],
   '环球中心 · 东广场','Global Center · East plaza','环球中心','Global Center',
   '在东广场向西看，把波浪屋顶和圆拱一起拍进去。','Look west from the plaza to frame the wave-shaped roof and the arch.',
   ['环球中心东广场','新世纪环球中心','Global Centre']);
 spot(11,huaxi,[17.7,56.4],[0,0,13.9,49],
   '川大华西 · 钟楼','Sichuan University · Huaxi clock tower','华西钟楼','Huaxi tower',
   '从荷花池对岸望向红檐钟楼。','Look across the lotus pond towards the red eaves of the clock tower.',
   ['华西坝','四川大学','川大华西校区','华西坝钟楼','Clock tower']);
 spot(12,chunxi,[237,47],[212,73,14,50],
   '春熙路 · 太古里转角大屏','Chunxi Road · Taikoo Li corner screen','太古里大屏','Taikoo Li screen',
   '把盈嘉大厦的转角放在画面中间，等行星探出屏幕。','Frame the corner of Yingjia Tower and wait for the planet to pop out.',
   ['裸眼3D','盈嘉大厦','春熙路大屏','太古里','3D screen']);
 spot(13,world,[-1664.6,-12779.2,.186],[-1650,-12772,1.24,58],
   '人民公园 · 少城码头','People’s Park · Shaocheng pier','少城码头','Shaocheng pier',
   '把停泊的小木船留在画面下方，顺着栈桥向湖心看。','Look down the pier towards the lake with the moored boats in the foreground.',
   ['人工湖','金鱼岛','少城公园','人民公园','People’s Park']);
 spot(14,swufe,[16,0],[0,-6.5,3.4,65],
   '西南财大 · 柳林东门','SWUFE · Liulin east gate','西财东门','SWUFE gate',
   '在柳林路尽头拍校门，旁边就能买到蛋烘糕。','Frame the gate at the end of Liulin Road and look for the egg cake stand nearby.',
   ['西财','西南财经大学','柳林路','温江校区','SWUFE']);
 spot(15,book,[44.7,14.9],[24,-2.7,5.6,61],
   '兴隆湖 · 浮响书店','Xinglong Lake · Fuxiang Bookstore','浮响书店','Fuxiang Books',
   '沿岸拍下临水的玻璃长廊和翘起的屋檐。','Frame the glass corridor and the upturned roof from the lakeshore.',
   ['湖畔书店','兴隆湖书店','水下书店','Bookstore']);
 spot(16,frame(-2064,-13540,.458),[154.8,-26.33],[89,-32.7,4.8,62],
   '宽窄巷子 · 宽巷子东口','Kuanzhai Alleys · East entrance','宽巷子东口','Wide Alley',
   '从巷口往西看，让两边的灰瓦院墙一直延伸到街尾。','Look west along the tiled courtyard walls towards the far end of the lane.',
   ['宽巷子','宽窄巷子','长顺上街','Kuanzhai Alley']);
 spot(17,frame(-4557.9,-13234.1,.461),[0,24],[0,0,2.5,52],
   '杜甫草堂 · 茅屋故居','Du Fu Cottage · Thatched home','草堂茅屋','Du Fu Cottage',
   '让竹篱留在画面下方，把茅屋和屋后的树一起拍进来。','Leave the bamboo fence below the cottage and frame the trees behind it.',
   ['杜甫故居','杜甫草堂','茅屋故居','Du Fu Thatched Cottage']);
 spot(18,frame(-2564,-11608),[68,160.35],[68.4,145.5,4.55,63],
   '武侯祠 · 汉昭烈庙南门','Wuhou Shrine · South gate','武侯祠南门','Wuhou gate',
   '正对南门，等两盏红灯笼和门匾都进了取景框再拍。','Face the south gate and frame the plaque between the red lanterns.',
   ['武侯祠','汉昭烈庙','武侯祠博物馆','Wuhou Shrine']);
 spot(19,world,[1382.65,-10910.27],[1295.24,-10957.35,5.6,41],
   '九眼桥 · 滨江东路看三跨','Jiuyan Bridge · Three spans from the quay','桥下灯影','Three arches',
   '沿石栏望向花灯，等三道桥拱的倒影连起来。','Look past the stone railing for the lamps and the three arches in the water.',
   ['九眼桥花灯','一环路桥影','三跨桥','Jiuyan river lights']);
 spot(20,world,[1083,-11166.3],[993,-11143,8,41],
   '安顺廊桥 · 飞檐入画','Anshun Bridge · Golden eaves','廊桥飞檐','Golden eaves',
   '沿滨江东路看重檐和圆窗，入夜再拍一张水里的金色灯影。','Frame the round windows below the eaves. Come back after dusk for the gold reflections.',
   ['安顺廊桥夜景','锦江夜色','Anshun at dusk']);
 spot(21,world,[1207,-10974.3],[1197.72,-10984.24,4.2,54],
   '丝管路 · 吉他灯牌','Siguan Road · Neon guitar','吉他灯牌','Neon guitar',
   '正对灯牌，等街灯亮起来，再顺着左边的灯笼走去酒吧街。','Frame the guitar against the skyline and follow the lanterns on the left to the bars.',
   ['九眼桥霓虹','酒吧街牌楼','Jiuyan neon']);
 spot(22,world,[1109.6,-11055.1],[1098.7,-11039,3.97,57],
   '江风酒馆 · 灯笼下的门面','Jiangfeng · Under the lanterns','酒馆门面','Pub lanterns',
   '把灯笼和门头拍全。进门靠窗就是吹牛骰桌。','Fit both lanterns and the sign in frame. The dice table is just inside by the window.',
   ['江风门头','酒馆灯笼','Jiangfeng facade']);
 spot(23,world,[1438,-9466.6],[1364.53,-9497.38,2.56,36],
   '新九眼桥 · 数九孔','New Jiuyan Bridge · Nine stone arches','九孔落日','Nine arches',
   '在下游石栏边望向落日，从左往右数九道石拱。','Face the setting sun from the downstream bank and count all nine arches.',
   ['九孔石桥','望江落日','Nine stone arches']);
 spot(24,world,[23524.57,96.515,304.946],[23529,88,307.51,61],
   '龙泉山 · 藤原豆腐店','Longquan · Fujiwara Tofu Shop','山顶豆腐店','Summit shop',
   '正对红门头和二楼露台。右边窗口买豆腐，左边进店上楼。','Frame the red storefront and terrace. Buy tofu at the right window or take the stairs on the left.',
   ['豆腐店门头','龙泉山打卡','山泉镇集市','Summit market']);
 spot(25,world,[23089.845,58.205,282.257],[23103.51,48.1,283.19,68],
   '龙泉山 · 林荫弯','Longquan · Canopy bend','林荫弯','Canopy bend',
   '站在白线外，沿着金黄的中线看进弯道。','Stand outside the white line and follow the yellow centre line into the bend.',
   ['盘山路','龙泉山林荫','龙泉山赛道','G318 bend']);
 spot(26,world,[20522.098,-1183.421,40.401],[20508.29,-1195.39,41.1,68],
   '龙泉山 · 山壁回头看','Longquan · Rock face','山壁弯道','Rock face',
   '向山脚望去，把左边的护栏和右侧公路切开的岩层一同拍下。','Look downhill. Frame the left guardrail with the exposed rock layers on the right.',
   ['山路切坡','龙泉山下坡','G318 山壁','G318 rock cutting']);
 const works=frame(4592.79888,-14173.57064,-.318);
 spot(27,works,[78,169],[71,174,2.15,56],
   '东郊记忆 · 东方红 1519','Eastern Suburb Memory · Locomotive 1519','东方红车头','Locomotive 1519',
   '从铁轨边斜拍车头，沿着连杆望向后面的绿皮车厢。','Look along the connecting rods from the red number plate to the green carriage.',
   ['东方红火车头','东郊火车','绿皮火车','Dongfanghong']);
 spot(28,works,[-117,191.8,.046],[-125,186.35,7.29,66],
   '东郊记忆 · 南门红砖拱廊','Eastern Suburb Memory · South arches','南门拱廊','South arches',
   '沿街拍连续的砖拱，穿过右侧门洞就是光影街。','Follow the line of brick arches. The gate on the right leads to Guangying Street.',
   ['东郊记忆南大门','红砖门','光影街','South gate arcade']);
 spot(29,works,[-68,119],[-112,119,7.06,60],
   '东郊记忆 · 工业横街管廊','Eastern Suburb Memory · Factory pipes','工业管廊','Factory pipes',
   '把管架和成排的厂窗排进一个画面，午后再看看地上的影子。','Line up the pipe racks and factory windows. Watch their shadows stretch in the afternoon.',
   ['工业横街','老厂房','高架管道','Pipe racks']);
 // Stand on the garden path. The over-shoulder camera clears the lamp
 // and the last plane tree beside the north gate boulevard here.
 spot(30,world,[276.75,-10162.41],[294.8,-10116.9,13.3,59],
   '川大望江 · 明德楼','SCU Wangjiang · Mingde Building','明德楼','Mingde Building',
   '沿北门中轴望去，让红柱和挑起的屋檐一起入画。','Look along the north gate axis. Keep the red pillars and upturned eaves in frame.',
   ['川大行政楼','望江北门','川大红楼','SCU Mingde']);
 spot(31,world,[1364.85,-10035.95],[1398.67,-10150.57,4.6,55],
   '川大望江 · 听荷池畔','SCU Wangjiang · Tinghe Pond','听荷池','Tinghe Pond',
   '沿池边走，隔着荷叶拍对岸的树影。','Walk to the water’s edge. Frame the far bank above the lotus leaves.',
   ['川大听荷池','望江荷花','东区池塘','Tinghe lotus']);
 spot(32,world,[714.97,-9734.01],[790.93,-9703.11,11,66],
   '川大望江 · 四瓣体育馆','SCU Wangjiang · Four-petal arena','四瓣屋顶','Petal roof',
   '站在场馆外，沿屋顶的弧线找到中间的交点。','From the forecourt, trace the roof curves towards the centre.',
   ['川大体育馆','望江体育馆','SCU arena']);
 spot(33,world,[718.98,-9800.23],[732.89,-9847.44,4.95,58],
   '川大望江 · 文华大道银杏','SCU Wangjiang · Wenhua Avenue','文华大道','Wenhua Avenue',
   '朝着树列尽头取景，把两边的银杏留在画面上方。','Look down the avenue and frame the walkway with both rows of ginkgo trees.',
   ['川大银杏','文华大道','银杏林','Wangjiang ginkgo']);
 const swun=frame(-10075,-2565,-.218);
 spot(34,swun,[278,224,0],[225.7,298.5,13,62],
   '西南民大 · 南大门银弧','SMU · South Gate silver arc','南门银弧','South Gate Arc',
   '站在大件路北侧门内安全广场仰拍银弧、校名立柱与门亭，避开车流。','From the safe plaza inside the gate, look up at the silver arc, name pillar and gate lodges away from traffic.',
   ['西南民族大学南门','民大南门','南大门','航空港校区','银弧','校名立柱','SMU','Southwest Minzu']);
 spot(35,swun,[246,159,0],[223.2,144,4.8,58],
   '西南民大 · 腾飞广场双翼与南馆钟塔','SMU · Tengfei wings and South Library clock tower','腾飞双翼','Tengfei Wings',
   '站在腾飞广场东南侧，正对太阳纹圆盘、双翼雕塑、南馆与钟塔轴线。','Stand on the southeast side of Tengfei Plaza and frame the sun disc, twin wings, South Library and clock tower.',
   ['腾飞广场','南馆','南馆钟塔','钟塔','太阳纹圆盘','双翼雕塑','Tengfei Plaza','South Library','Clock Tower']);
 spot(36,swun,[-50.5,138.7,.33],[-106,138.7,8.5,58],
   '西南民大 · 梦云湖民族团结碑','SMU · Mengyun Lake Unity Monument','团结碑景','Unity Monument',
   '从中心圆岛或东桥西望，直拍深黑花岗岩民族团结纪念碑。','From the central island or east bridge, look west at the deep-black granite Unity Monument.',
   ['梦云湖','梦云湖三桥','民族团结碑','民族团结纪念碑','中心圆岛','东桥','Mengyun Lake','Unity Monument']);
 spot(37,swun,[204,14,0],[174,13,8.5,58],
   '西南民大 · 北馆弧形玻璃与仿古观景门','SMU · North Library curved glass and antique gate','北馆弧幕','Library Rotunda',
   '从图书馆 B 前场直拍大弧形玻璃幕墙、圖書館景石与仿古观景门。','From the Library B forecourt, frame the curved glass hall, the Library stone and the antique viewing gate.',
   ['图书馆北馆','西南民大图书馆','北馆','圖書館','仿古观景门','石榴籽广场','弧形玻璃幕墙','SMU library']);
 spot(38,swun,[225.7,-220,0],[225.7,-168,5.5,60],
   '西南民大 · 春晖广场四博楼轴线','SMU · Chunhui Plaza and Four Bo buildings','春晖四博','Chunhui Axis',
   '从春晖广场黑石回字纹轴线直拍四博楼，也可转向映月潭倒影视角。','Stand on the key-pattern axis at Chunhui Plaza and frame the Four Bo buildings, with an alternate view toward Yingyue Pond.',
   ['春晖广场','博学楼','博闻楼','博才楼','博识楼','英华广场','黑石回字纹','映月潭','Chunhui Plaza','Four Bo buildings']); return {spots}
})();
