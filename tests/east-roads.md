# 成都东扩、旧地块复路与湖岸船艇

## 玩家可以从哪里出发

在大地图搜索“车城东七路”“洛带古镇”“龙泉山西麓”“沿山街”“十陵卡丁车入场路”或“天府赛车场入场路”。从龙泉驿往山泉镇沿沪聂线上山。去天府国际赛道可走成简快速通道，也可经厦蓉高速、龙泉湖立交和黄楝坪路。卡丁车、场地赛和山路赛的内部赛道分别由赛事及龙泉山模块生成。

沿山街北侧和南侧保留山脚老店。地图可搜“江滩公园皮划艇”“兴隆湖快艇”定位岸边公共地标。放大靠水区域查看船的具体停放位置，橙色带桨图标代表皮划艇，白色船身代表快艇。到船边按 F、点触屏上艇键或用原手柄交互键。下艇遇到行人、摊贩或停放车辆会检查附近安全岸线。

## 核对资料和坐标

- 高德地图用于核对公开地名、门牌和周边关系。[成都大运汽车](https://ditu.amap.com/place/B0FFFP25CW) 位于车城东七路，[洛带古镇](https://ditu.amap.com/place/B001C8P5T0) 从三峨街一带抵达，[天府国际赛道](https://www.amap.com/place/B0JDYU0590) 在简阳黄楝坪路一侧。[新通大道站](https://ditu.amap.com/place/BV10879937) 用于核对旧赛车场一带的路名。没有把高德的 GCJ-02 坐标直接套用在游戏里，也未在游戏内嵌入高德地图切片。
- [龙泉驿区公开交通资料，第 36 页](https://www.longquanyi.gov.cn/lqyqzfmhwz_gb/c131549/2024-10/23/0d4be8bdf9164687a52d02393e52226e/files/8224a0e12dda4f8eaf80fc5b2ec1d043.pdf#page=36) 与 [成渝高速公路运营方资料](https://www.sccygs.com/aboutus.aspx?cid=2&pid=8) 用于校核跨山通道。北线采用既有 G76，南线采用 G319，排除尚标记为规划的蜀都大道延伸隧道。中段的工业用地处理参考 [成都市政府公开资料，第 26 页](https://www.chengdu.gov.cn/cdsrmzf/c146507/2023-12/19/e8dd3e9fd431494bbe3baed5cd11f192/files/eb466f26c96249909b88c14a41003008.pdf#page=26) 及地图中实际厂房轮廓。
- 道路节点来自 [四川 OSM 区域提取数据](https://download.openstreetmap.fr/extracts/asia/china/sichuan-latest.osm.pbf)。© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，道路数据依 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。所用快照为 2026-12-09，119388289 字节，SHA-256 为 `49e8b6bc8aa9e53a9d707fe0f6c13941562c4d18e648de1e4b92e01170c060c0`。链接中的 latest 会变化。
- 可直接核对 [双简路一侧](https://www.openstreetmap.org/way/832933521)、[另一侧](https://www.openstreetmap.org/way/832933516)、[成洛路](https://www.openstreetmap.org/way/838390253)、[三峨街](https://www.openstreetmap.org/way/298902697)、[黄楝坪路](https://www.openstreetmap.org/way/982256629)、[龙泉湖匝道](https://www.openstreetmap.org/way/515609101)、[十陵卡丁车场](https://www.openstreetmap.org/way/1288845471)、[天府国际赛道](https://www.openstreetmap.org/way/1265793625)。[雅和北五路](https://www.openstreetmap.org/way/1243645285) 在新裕路收口，未将其向北穿过 [商业楼](https://www.openstreetmap.org/way/1212154635)。
- 沿用工程在成都范围内的局部投影。WGS84 经度换算为 `X=(lon-104.073)*95540`，纬度换算为 `Z=(30.5425-lat)*109600`。单位为米，向东为 X 正方向，向南为 Z 正方向。Y 以平原为零。欧鹏大道末端经 2.4 米衔接到山脚 `(19744,-1395,0)`，这里及以下三元组均为 `[X,Z,Y]`。山段导航直接取 Longquan.route(true)，从山脚到山泉镇末端长约 7613 米，末端高出平原约 305 米。

## 实际实施与推定

- 扩展沿用原来主城至龙泉驿之间的街道。向东延伸成洛路、G76 和 G319，接通十陵卡丁车场及天府国际赛道的维修区。清除原假山矩形造成的绕行，恢复双简路、新三路和中柏路等。原远大坝、旧赛车场一带按梓州大道、会龙大道、新通大道、新川路、雅和北片区恢复支路。梓州大道在 Z=1880 与手工场景的双向道路衔接。
- 141 条源 way 与用于游戏接驳的补线生成 87 组道路。未分段数据含 1729 条边，运行时按原工程规则切为 1872 段，路网总线长增加 139.219 千米。该长度按双向分离车道、联络道和支路累加。
- 桥隧纵断面、匝道半径、双简路跨线桥、G319 跨 G76 的 9.5 米高差、龙泉湖立交至成简快速通道的连接、地图边缘的回转、场内入口以及沿山街属于游戏适配。山区的起伏由龙泉山地形模块处理。外围道路以游戏内可行驶为目标，没有逐米复原全域高程。沿山街和新兴联络路是游戏连接线名称。
- 按已有测绘图层，在经开区识别 2259 栋工业用途建筑，沿用轮廓和分块破坏，加装卸门、彩带、雨棚及部分屋顶采光带。洛带周边采用白墙、灰坡顶、木构门面等低层补景。中间和南面以道路为主，降低无测绘覆盖区域的随机楼密度。村舍、厂房立面和道路外绿化为原创程序化补景，没有逐户复原。
- 前 202129 条联机道路编号按冻结的 3.1.0 核对。停用的 943 段保留编号，移出渲染、通行、碰撞、交通、地图及搜索。旧快照引用已停用的道路时拒绝恢复，不会被分配至其他路段。
- 山体实际占用的 16 家既有开业门店平移到北麓沿山街，保留门店 ID、墙序、户型种子及破坏键。客户端和服务端读取同一份地址变更表。原位置的破坏请求会被拒绝。旧地块复建楼宇经 reclaimed 图层与服务端坐标表一起生成，住宅组另有原 7594 家 ID 全集对照。

## 再现方法

在项目根目录运行。前两项只用于重建数据，需与上述 PBF 同一快照及 Python 的 osmium、Shapely 依赖。正常游玩无需联网取地图。

```powershell
python -B tools/chengdu/east_roads.py sichuan.osm.pbf --out src/chengdu-map/east-data.js
node tools/chengdu/footprints_server.mjs
node tests/east-roads.mjs
node tests/footprints-verify.mjs
node tests/rubble-service.mjs
node tests/chengdu-continuity.mjs
node tests/chengdu-links.mjs
node tests/chengdu-width.mjs
node tests/chengdu-guardrails.mjs
node tests/chengdu-drivers.mjs --trace
node --test tests/road-contact.test.mjs tests/expansion-data.test.mjs tests/east-boats.test.mjs tests/jinjiang-controls.test.mjs tests/boarding-target.test.mjs
```

使用项目 WebView2 图形宿主时，按项目约定串行运行。联机例使用本机回环房间和两名合成玩家，引用前面湖岸测试生成的 evidence.json。

```powershell
node tests/chengdu-drive.mjs eastGuide eastDrive,restored eastDrive,local eastDrive,long eastRoutes
node tests/chengdu-drive.mjs returns handoff southRoutes seams
node tests/run.mjs --host $env:SHRJY_ROAD_HOST chengdu
node tests/chengdu-props.mjs $env:SHRJY_ROAD_HOST
node tests/jinjiang-boats.mjs lakes 1600 900
node tests/jinjiang-boats.mjs touch-lakes 852 393
node tests/jinjiang-boats.mjs pad-lakes 1366 768
node tests/jinjiang-boats.mjs touch 852 393
$env:SHRJY_FIXTURE=(Resolve-Path tests/jinjiang-boats.mjs).Path
$env:SHRJY_JINJIANG_SITES="本机湖岸测试目录/evidence.json"
$env:SHRJY_LAKE="兴隆湖"
node tests/online-game.mjs custom kayak peer
$env:SHRJY_LAKE="江滩公园"
node tests/online-game.mjs custom speed peer
```

## 验收边界和实测

|类别|证据|
|---|---|
|数据复现|从 PBF 重建的 east-data.js 与游戏内文件 SHA-256 相同，均为 `1c78b4de5ed20bb8631321954af08c634565cfbf53efcd6fe259896a2b5220c2`。旧道路前缀未改序。|
|车道模拟|5968736 个车道采样零阻挡、零进水、零高差偏离。道路索引有 60 处落在园区手工地面接缝，另以 WebView2 完整场景逐处复核，60 处均有可靠支撑且无通行阻挡。G319 与 G76 四个交叉点上下层分别检查。|
|车流模拟|261286 个起步和接续试验，另跑 26523 条轨迹、8383510 步，零堵死、落空、漂移和停止异常。|
|地图索引|25 个道路地点的编号逐项对照。全段穷举与空间索引选出的地点、朝向及高度一致。另验证 24 项道路、学校、地标和水上项目搜索词。在十四中门口查“四中”“4中”都只命中石室中学。|
|地图和传送|完整 WebView2 成都道路场景 296 项检查通过，涵盖 25 个落点、127 处交叉和 37 条路线。|
|城市道具|本机 WebView2 检查树木、绿篱、路灯、桥柱、方向牌、信号灯和车站，通过。|
|天桥联通|文翁路六组梯口补入步行边。道路寻路模块逐点复测均能步行至彩虹桥，车行线路全部避开人行天桥。南梯旁玩家实测坐标作为输入，步行路线 767 米，车行绕路 1051 米。|
|本机 WebView2 自动驾驶|39 条路线按游戏车辆动力学及碰撞自动步进，恢复街道 30.889 千米、东部接驳 17.277 千米、G76 与 G319 双向合计 73.272 千米，零异常。另跑 75 段回转共 40.356 千米、6 处车流交接。|
|本机游戏导航|单独检查 11 条接驳路线，终点水平误差最多 0.01 米。园区去十陵 18.347 千米、去天府赛道 44.234 千米、去洛带 35.321 千米。另验 38 条东南线路和 10 条南向线路，路线生成通过。|
|旧门店模拟|16 家逐一核验进门、地址一致、旧位置拒收、破坏受理、迟加入回放和修复。服务端模块在内存运行，本项未使用公网。另验原 249228 栋测绘建筑及 19 组几何和破坏探针。东侧新增村舍最远检查到 [34704,5936]，服务端可正常记录其破坏。|

### 湖岸船艇

江滩公园和兴隆湖各有一艘皮划艇、一艘快艇。南湖、麓湖、天府公园按水岸曲线寻找稀疏候选点，实际靠近才检查水体、船体净空、可步行岸线、前方可用水道及邻船。无合适条件就跳过，未向湿地或人民公园窄湖面批量投放快艇。码头属于游戏玩法，不表示现实水域许可通航。

|地点|船型|可步行岸点 [X,Z]|初始岸船距离|
|---|---|---|---:|
|江滩公园|皮划艇|[663.1,-1552]|4.175 米|
|江滩公园|快艇|[520.775,-1605]|5.055 米|
|兴隆湖|皮划艇|[-41.6625,15261]|3.941 米|
|兴隆湖|快艇|[-35.1,15381]|4.821 米|

- 1600×900 键盘事件、852×393 横屏触摸事件和 1366×768 标准 Gamepad 模拟输入均在 Windows WebView2 游戏里验证，含登艇、返回岸边、再登、划行或驾驶、转向、刹停、退出、船体耐久和装备不变。三处其他湖区均能找到实际可用的船。岸点处船体判定均拒绝驶上陆地。390×844 竖屏出现游戏预设的横屏提示，此方向无法按上艇键。
- 原河道另以 852×393 横屏触摸事件检查皮划艇、快艇和私人游艇，均能从岸边和水中登乘、切换船上与跟随视角、前进、转弯、制动、倒航、下船及重新登船。
- 回环双端完成登艇、回岸、再登、下水及重登。兴隆湖皮划艇行进 6.73 米，房间采样 840 次。江滩公园快艇行进 48.44 米，采样 867 次。观察端能辨认乘坐及回岸。沿用直接同步和房间每五秒保存位置的原机制，不新增汽车产权或钱包交易。两组退出后房间玩家数均归零。
- 人群、摊贩、远端玩家及车辆占用岸点的情形由真实选点函数配合构造对象模拟。船只用角色姿态同步展示，场景中可用的公共艇由各客户端按需生成。未将桌面触摸和手柄输入仿真等同于手机真机、实体手柄测试或公网联机延迟测量。
