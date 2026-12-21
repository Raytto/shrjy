# 春熙路、总府路与大慈寺片区

**可搜地标　步行街巷　商场楼层　街角曲屏　独立破坏**

本机开发记录。通过工程的 WebView2 预览宿主加载真实打包脚本，使用模拟按键和地图按钮验收。角色位置、碰撞、射线、着地和渲染结果均来自客户端。此记录不代表公网发布。

## 12 月 21 日沿街细化

- [四川在线的商场正面照片](https://sichuan.scol.com.cn/amsc/202109/58283854.html)可辨认出王府井银球表面的密集三角折面、两端成对的窗洞、三道水平深窗、东角的弧面灯箱和偏西的电影城字牌。远景保留原有球形轮廓和夜间动态光色，近景用程序材质表现压纹。正面使用简化字牌。
- [香槟广场日景](https://www.sohu.com/a/405689961_100236087)和[凤凰网的夜景图集](https://ishare.ifeng.com/c/s/v002ZR8N--P--49sEtiGbYx3qZ2eqT9XHYw-_xLzOdJjMQLL8k__)能看到玻璃窗间的深色格框、通透的屋架、起伏的雨棚和竖招轮廓灯。上行外阶分成两列，接到有护栏的二楼平台。游戏里的台阶固定，未模拟电梯驱动。雨棚射线、站立高度与玻璃板使用相同的三角面。
- [春熙路夜景照片](https://you.ctrip.com/sight/chengdu104/138472.html)用来核对多头路灯和步行街立面层次。步行街两侧十间店均可进到货架和柜台旁，由各自的原地块管理。三头灯保留原来的路灯地址，灯臂和灯头随灯柱一起破坏和复原。
- [太古里街巷](https://igreen.org/index.php?a=show&c=index&catid=15&id=7456&m=content)和[设计方案图集](https://architizer.com/projects/sino-ocean-taikoo-li-chengdu/)用于参考大慈寺附近的临街桌椅、遮阳伞、栏杆和窄巷关系。四处外摆各随店面修复。依据[盈嘉大厦街角照片](https://www.youmeiti.com/media/22439)补了大屏下方的斜玻璃、钢肋、支撑和临街橱窗。广告、陈设、陈列尺寸和店铺位置为游戏内近似表达，没有导入照片或广告素材。

额外的固定视角可运行 `node tests/chunxi-views.mjs <previewHost.exe> streets` 取得。测试图片在本次运行目录的 `chunxi/streets-*` 下，`report.json` 存机位、游戏时间和 WebGL 错误码。

## 如何核对

- [高德总府路王府井](https://www.amap.com/place/B001C8N4NW)定位在总府路 15 号。[《一筑一事》关于屋顶圆球的文字记录](https://mt.sohu.com/20170413/n488164720.shtml)与[商场正面照片](https://touch.travel.qunar.com/comment/10162562126)相互印证。球体放在南立面偏西侧的弧形基座上，做出浅色墙体、三道窄窗、竖窗与红字。门口对齐现有天桥的北落点。游戏中球顶相对街面为 71.55 米，此为对照照片估的比例。
- 参考[茂业百货街角](https://m.winshang.com/news706998.html)、[春熙路北口](https://www.sohu.com/a/803329631_267106)、[春熙路步行街照片](https://www.tripadvisor.co.nz/Attraction_Review-g297463-d5115902-Reviews-Chunxi_Road_Pedestrian_Street-Chengdu_Sichuan.html)、[中山广场](https://you.ctrip.com/sight/chengdu104/1835548.html)和[城际酒店地址](https://hotels.ctrip.com/hotels/131825206.html)。做出弧形玻璃转角、亨得利双面街钟、沿街店招、广场纪念座、花池和临街店铺。钟面按游戏内时间转动。店铺品牌和经营内容没有逐户调查。
- [九龙仓的 IFS 项目说明](https://www.wharfholdings.com/storage/fm/HorizonPlus/PDF/2013-fall.pdf#page=12)及[裙楼和屋顶花园照片](https://www.sohu.com/a/451319361_120205623)用于核对天际线。从红星路一侧看，两座 248 米主塔夹着商场。东面两塔按 188 与 198 米建模，位置为服务路让出净宽。熊猫、竹子、灯箱和花园使用原创几何。
- [太古地产](https://www.swireproperties.com/zh-cn/portfolio/current-developments/taikoo-li-chengdu/taikoo-li-chengdu/)、[太古里项目概述](https://www.taikooli-chengdu.com/zh-CN/AboutUs/ProjectSummary)与[商业街鸟瞰](https://www.sohu.com/a/229418194_348899)用于核对低层坡屋面、柱廊、木格栅、巷道与街区关系。40 个店铺单元一层留门。高位连廊做了几何和碰撞，店铺二层没有逐店开放。寺院参考[高德大慈寺](https://ditu.amap.com/place/B001C00869)和[山门照片](https://you.ctrip.com/travels/chengdu104/4132653.html)，红墙中留三道券门，沿中轴能走到各院。大雄宝殿和藏经楼是外观与屋面。
- [成都本地媒体](https://news.chengdu.cn/2023/1018/2380819.shtml?phone=yes)、[人民网](https://sc.people.com.cn/n2/2021/1003/c379471-34942596.html)及[广告屏实拍](https://www.youmeiti.com/media/22439)用于核准太古里对面大屏所在楼和路口。盈嘉大厦街角用两段直面和十段短弧组成连续画面。以传送点眼高约 1.72 米计算投影，在推荐视点看见圆形行星，离开该视点会自然产生透视变形。动画是原创内容，未复用商业广告。
- [高德香槟广场](https://ditu.amap.com/place/B001C7WM1D)、[香槟广场照片](https://www.sohu.com/a/405689961_100236087)、[高德银石广场](https://www.amap.com/place/B001C8X4RV)、[银石商管](https://silversquare.com.cn/about.html)、[银石商铺资料](https://house.leju.com/sc/32103/xinxi/)、[群光君悦](https://www.prnasia.com/story/154280-1.shtml)、[群光广场外观](https://www.tripadvisor.ie/Hotel_Review-g297463-d8848077-Reviews-Grand_Hyatt_Chengdu-Chengdu_Sichuan.html)及[晶融汇设计方图集](https://mooool.com/the-travertine-plaza-by-lukstudio.html)用于辅助判断楼高、朝向和外立面分段。香槟广场表现深褐楼翼、竖招牌、雨棚和可走的二楼平台。银石广场有跨层门洞造型，群光广场有折角和水平灯带，晶融汇保留连桥净空。
- 以工程已有四川 [OpenStreetMap](https://www.openstreetmap.org/#map=17/30.65594/104.07806) 快照作 WGS84 平面核对，遵守[署名及数据许可](https://www.openstreetmap.org/copyright)。重点核对 576634338、576634336、113812098、430060724、430133363、288055435、444491953、262113462、576634307 及沿街各分栋轮廓。以投影坐标 (400, −12500) 为局部原点，将街廓主轴旋转 0.505 弧度。入口、台阶和檐口按工程里可通行道路和天桥微调。未把高德的 GCJ-02 经纬度当成 WGS84，也没有将实拍或地图瓦片入包。
- 除明确高度和地物关系外，楼层分配、幕墙分段、灯光、廊桥、装饰和老街天际线属于推定。商场采用公用的 mallInteriors.space 生成楼板、中庭、商户、楼梯与玻璃护栏。没有实测店内施工图，各商场室内为可玩的近似布局。

## 接入边界

- src/chengdu-map/places-chunxi.js 负责坐标、地址、分区、地图轮廓、街角投影与球面。四个同名后缀文件按 west、ifs、east、lanes 分工。src/cdplaces.js 加载各段。src/chengdu-map/places-avenue-centre.js 只移除旧 IFS 和太古里模型。src/chengdu-map/places-shading.js 复用现有材质管线。src/ui/atlas/road-search.js 区分“太古里”“太古里大屏”和“春熙路”。
- 原 1627、1628 和 a2701 至 a2704、a2801 至 a2806 地址保留。商业街新分区用 135、76 至 82，避开 74 的电信大楼和 75 的旧住宅。92 个可单独修复的单元共享真实碰撞、武器射线和地图落图。商场室内墙体、楼梯参加碰撞，外立面切割只计外壳，遵守服务器每单元小于 512 面的限制。
- 只移除平面实际相交的 43 个通用地块。通过原始地块逐个多边形和新建筑碰撞轮廓交集计算，未采用包围矩形整体清区。CDPlaces 的 infill 与 detailReserve 将绿化避让和地块保留分开，防止树长穿橱窗和二层平台。

## 细化前的基准记录

运行 node tests/chunxi.mjs，服务器表生成后再加 --server。地图数据为真实工程，页面与 WebGL 仅作 CPU 测试替身。桌面和移动窗口运行 node tests/chunxi-views.mjs <previewHost.exe> views，末项分别可改为 map、walk、phone。原始截图和 JSON 报告存本次运行目录的 chunxi 子目录。

| 任务 | 检查点 | 结果 |
|---|---|---|
| CPU | 地图搜索、道路、店铺 | 23 个检索词。通行采样 4375 个指定步点，15555 个路中心含半宽的碰撞点。单独开关本区后，一楼可进店铺 ID 集合仍相同，当前快照 7630 个 |
| CPU | 分级和代价 | 14 个场地，92 个独立地块。日间、远近网格和地图轮廓独立检查。5 个分区源文件拼接后 gzip 约 21 KB |
| WebView2 map | 13 处搜索和导航 | 真实打开大地图、搜索、点击、设标、读取导航、传送。自软件园生成路线，按实际地图显示的最后虚线段检验步行通行，约每 0.427 米检查一次 |
| WebView2 walk | 7 段角色实走 | 北口步行街、寺院中轴、太古里店门、王府井正门和东门楼梯、IFS 正门、香槟广场外阶。王府井上到 5.20 米，沿原路下楼离店。香槟广场到达 5.44 米外平台 |
| WebView2 walk | 5 处屋面 | 王府井球面 71.55 米、IFS 北塔 248 米、太古里瓦屋面 13.333 米、大慈寺山门 10.02 米、盈嘉大厦 109.16 米。逐个射线命中、角色从上方落脚、重复命中破坏、检查相邻单元、重置后复测 |
| CPU --server | 服务端地址 | 逐个比较 92 个单元的锚点、耐久阈值、表面个数及碰撞件数量均一致。共 8454 件碰撞体 |
| WebView2 views | 17 个昼夜视点 | 1366×768，复核店内中庭、街钟、球面、街角大屏、屋面光影和道路关系。画面均为游戏内渲染 |
| WebView2 phone | 移动尺寸模拟 | 桌面 WebView2，844×390，触控模式、低画质。依次在 1675、1627、1680、1628 处静置，预热 7 帧后各取 90 帧。帧间隔 p95 分别为 16.9、16.9、16.9、16.8 毫秒，共 360 帧，最长 17.9 毫秒，超过 50 毫秒的帧数 0 |

移动尺寸测试没有覆盖 Android、iOS 实机，也未在公网测本片区多人同时破坏。具体的网格切割、稀疏加载与破坏同步仍以同版本综合回归为准。地图传送与楼梯步行使用模拟操作，室内外图像采用固定机位。静置帧间隔不能直接用于评价高速穿城。

## 12 月 21 日实测

| 路径 | 核对结果 |
| --- | --- |
| `node tests/chunxi.mjs --server` | 14 个场地、92 个地块、8,657 个碰撞体，覆盖 23 组查询、10 间新店、194 处楼梯采样、5,169 处步行采样和 15,555 处车道采样。复核了 31 个街具。所有地块的服务端锚点、破坏阈值、表面数和碰撞体数与客户端一致。 |
| 太古里外摆 | 将西里两处外摆向店面收回 2.2 米，避开车道。独立对照四组桌面和上下层伞篷的 12 条服务端记录，防止只刷新客户端位置。 |
| WebView2 `streets` | 1366×768，14 个昼夜视角，检查总府路天桥与王府井银球、三头路灯、步行街柜台、香槟广场雨棚和平台、外摆、街角大屏。所有视角 WebGL 错误码均为零。 |
| WebView2 `map` | 13 处从地图搜索到设标、步行段检查和传送落地。均验过落地偏移、碰撞和界面退出。 |
| WebView2 `walk` | 12 段角色实走，包括王府井楼梯、香槟广场两列外阶、春熙路东西两侧店内和太古里西里两处外摆旁的通道。 |
| WebView2 `walk` 破坏和恢复 | 三头灯单独验过破坏与修复。11 处建筑和伞面逐一着陆，累计 353 次有效命中，检查首个局部破口、整栋倒塌、邻栋完好，重置后第一处命中深度恢复。四处伞面均在 3.04 米，首击穿孔后转到同一地块屋面继续射击，每栋 20 次。实走与破坏合计 35 项均通过。 |

## 地图英译对照

| 地图 ID | 地标 | 英文 | 短名 | 引导 |
|---|---|---|---|---|
| 1627 | 成都 IFS · 国际金融中心 | Chengdu IFS · International Finance Square | Chengdu IFS | The mall sits between two glass towers on Hongxing Road. Look for the panda and bamboo above the entrance, then cross Shamao Street to Taikoo Li. |
| 1628 | 成都太古里 · 春熙路商圈 | Taikoo Li Chengdu · Chunxi District | Taikoo Li | Follow Zhanghuali past warm shop windows and tiled roofs. Walk north along North Kangshi Street to see the red walls of Daci Temple across the pools. |
| 1674 | 春熙路 · 中山广场 | Chunxi Road · Zhongshan Square | Chunxi Road | Pass the clock shop, display windows and flower beds to reach Zhongshan Square. Liansheng Lane leads east to Chicony Plaza. Zongfu Road lies to the north. |
| 1675 | 总府路 · 王府井百货 | Zongfu Road · Wangfujing Department Store | Wangfujing | Look above the north side of the footbridge for a silver rooftop globe. The south doors face the north end of Chunxi Road. |
| 1676 | 春熙路北口 · 茂业百货 | North Chunxi Road · Maoye Department Store | Maoye | The curved glass corner faces the north end of Chunxi Road. Walk south past the clock shop to Zhongshan Square. |
| 1677 | 群光广场 · 成都群光君悦酒店 | Chicony Plaza · Grand Hyatt Chengdu | Chicony Plaza | Look south of Liansheng Lane for the silver corner and horizontal lights. The Grand Hyatt rises above Chicony Plaza. |
| 1678 | 蓝光 · 香槟广场 | Languang · Champagne Plaza | Champagne Plaza | Two dark wings frame the glass canopy on Hongxing Road. Take the steps to the upper terrace for a view of Silver Square. |
| 1679 | 银石广场 | Silver Square | Silver Square | Walk south from Chunxi Road Station to the glass facade and tall portal east of Hongxing Road. Champagne Plaza is farther south. |
| 1680 | 盈嘉大厦 · 裸眼 3D 大屏 | Yingjia Tower · 3D Screen | Taikoo Li Screen | Look toward Yingjia Tower from the corner of Middle Shamao Street and East Jinjiang Street to see a planet float out of the screen. |
| 1681 | 成都大慈寺 | Chengdu Daci Temple | Daci Temple | Enter the red gate and cross the courtyards between the Maitreya and Guanyin halls. The main hall and the sutra library are farther north. |
| 1716 | 时代广场 | Times Square | Times Square | Walk east along Zongfu Road. Times Square is the glass tower south of the Hongxing Road junction. |
| 1717 | 商业场 | Commercial Arcade | Commercial Arcade | The south entrance of this arcade on Zongfu Road is by the footbridge. Continue east to Wangfujing. |
| 1718 | 晶融汇 | The Atrium | The Atrium | Look for the layered gold bands on South Shamao Street. The footbridge north of East Avenue connects the two wings. |
