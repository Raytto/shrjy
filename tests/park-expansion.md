# 软件园与天府大道两侧 · 复核与实测

2026-12-19（成都时间） · [MAP-NEXT ①](../MAP-NEXT.md) · 本地开发版

这片区的坐标沿用游戏内以米计的平面，x 向东，z 向南。片区轮廓参考高德地图卫星图。将街廓朝向、相邻路口与原工程的地标对齐，另用 [OpenStreetMap 四川提取数据](https://download.openstreetmap.fr/extracts/asia/china/sichuan-latest.osm.pbf)（OSM France，2026-12-09 00:40:20Z）核对地块和体量。OSM 参与者数据遵循 [ODbL](https://www.openstreetmap.org/copyright)。没有把高德经纬度直接当 WGS84 使用。

以下是造型依据。照片用于辨认体量、颜色与立面节奏，几何、灯光、窗格、文字和材料由本项目生成。游戏运行时无需加载网上照片、地图瓦片或第三方模型。楼高、开间、地块边线及基坑深度均为游戏内近似值，局部为通行留出净空。

## 软件园

- [园区总图](https://www.tianfusoftwarepark.com/_20191223/1720181024.png)与[园区资产资料](https://pdf.dfcfw.com/pdf/H2_AN202410211640392345_1.pdf#page=27)核对 A、B、C、D、E、G 区。局部房产网站把别区照片挂在相同楼盘名下，采用画面中的楼号、道路和体量比对，没有因个别标注另造 F 区。
- A、B 区参考[园区外立面和楼下照片](https://www.ruanjianob.cn/)的 A1、B6，并对照[鸟瞰与楼群图](https://tianfuruanjianyuan.cn/)。A1 西门做挑空玻璃门廊，浅砂岩分缝，深色窗套配竖向翼墙。B 区保留空中步道，调整白色横梁、百叶和内凹入口。[实现](../src/city/boulevard/campus-stone.js)
- C 区对比[中庭街景](https://finance.sina.com.cn/tech/2021-03-24/doc-ikknscsk0715351.shtml)、[连廊与挑檐仰视图](https://ishare.ifeng.com/c/s/7vkXeWnQqu9)、[园区外景](https://m.fang.com/xiaoqu/cd/3210785458.html)及[柱廊照片](https://tech.sina.cn/2020-08-14/detail-iivhvpwy1013950.d.html)。在原折线楼体上为 C8、C5 中轴挖出真实透空顶棚，分段钢桁架、顶格栅、斜杆、橙红百叶和外退露台分别挂接楼层。C8 北口朝南看，右手边相连的一翼为 C2。[结构](../src/city/software-park/bridge-roofs.js)与[各段楼体](../src/city/software-park/c-blocks.js)
- D 区参照[D2 近景](https://www.zhaopin.com/companydetail/CC000408650.htm)的深石色和倾斜窗扇，调整 D2 至 D4 的水平檐、设备层通风屏和灯槽。D4 保留挑空庭院、车库、内装、原有电梯和可进入楼层。E 区以[园区侧面照](https://www.tianfuruanjian.cn/index.html)中红铜竖片和深蓝玻璃为色材参考，照片不能精确定位到 E 区某栋。
- 益州大道西侧的 G 区以天府五街为界，北组 G1 至 G4，南组 G5 至 G8。参照 OSM 地物 666800348 至 351、380、382、383、385 的相对形状，用方楼、带短翼的院落和花廊替换通用行列楼。[街景参考](https://www.cd.ztx0755.com/xiezilou/1-2507.html)提供浅色框架特征，不能据此确认 G1 每个窗洞。[实现](../src/city/urban/tianfu-west.js)

## 皇庭国际、广场和北侧施工区

[皇庭国际中心外立面和入口](https://www.huangtingob.cn/index.html)、[泰然环球时代中心正侧面](https://www.trhqsdzx.cn/)与[西面入口及镜拱](https://www.halogc.cn/)互相比对。地址与楼层另见[吉瑞三路 99 号披露资料](https://static.cninfo.com.cn/finalpage/2021-06-16/1210238681.PDF#page=42)及[楼层信息](https://reportdocs.static.szse.cn/UpFiles/fxklwxhj/LSD000056177270103517HF.pdf#page=8)。

- [A 座](../src/city/royal/tower-and-crown.js)保留原 41 层可步行内部、钟楼、楼层破坏及电梯。对照正门和斜侧照片二次修正立面，石材占比加大。标准层东、西面两侧粗柱约 3.45–3.54 米，南、北面约 3.76–3.86 米，[正门](../src/city/royal/portico-and-fountain.js)门柱宽 4.42 米。东面中间六处窄窗洞约 1.8 × 2.52 米，补出深窗眉、厚窗台、古铜色人字嵌条、分段腰线、退台檐口和钟面上方弧饰。正门留三处通道、壁灯与三级金色跌水。
- [西侧组团](../src/city/royal/ensemble.js)按北排 B 座和北翼公寓、南排 C 与 D 座布置，西侧入口两道银亮的拱对应水庭。B、C 增设粗竖框、凸柱头、窗间石带和分段冠檐。南跨吉瑞四路到[蜀都赢品广场](../src/city/royal/square-and-pools.js)，环形树阵与弧形铺地沿卫星图的方向展开。
- [世豪中心双基坑](../src/city/downtown/excavations.js)南边 z = −1762。西坑横跨 x = −1014 至 −864，西浅东深，平面纵深 84 至 154 米。原图判读南宽约 156 米，游戏收至 150 米留出原道路。东坑横跨 −822 至 −690，纵深 170 至 240 米，东边保留一段内凹。北边均斜向东北，两坑间保留南北向路面。独立围挡、两层围檩、三角钢支撑和施工梯与实际下切地面共用同一范围。西坑下切 10.4 米、东坑 12.4 米，属于游戏设计值。入口分别在 x = −988、−798。

## 天府大道西侧商办和银泰城

2026-12-19 本人确认两处地标。输入“香奈广场”直接选中花样年香年广场（1803），输入“OGC”直接选中易上·OCG国际中心（1804）。别名和正式楼名使用相同的地标类别、优先级、导航目标与到达提示。中英文界面保留地名。

| 别名或地标 | 位置核实 | 模型取舍及照片 |
| --- | --- | --- |
| 香奈广场 | 高德搜索“成都 香奈广场”纠错到[花样年香年广场](https://ditu.amap.com/place/B001C8NOLP)，吉泰五路 88 号，天府三街站 B 口附近。T3 在北，T2 在南。 | [正侧面](https://www.hynxngc.cn/)与[临街入口](https://www.qiloue.com/wap/XiaoQu/Details/1266)对照，保留双塔比例、深色门廊、竖向收边和高出屋面的板式冠部。 |
| OGC | 高德按 OCG 和街道定位，[易上·OCG 国际中心](https://cd.esf.fang.com/loupan/office/3211061752/housedetail.htm)，吉泰路与天府四街交口东北角，A 座为天府四街 158 号。B 北 A 南，东侧裙房折线围院。 | [远景与门廊](https://www.cd.ztx0755.com/xiezilou/1-1462.html)与[入口近照](https://www.ocgob.cn/)对比，蓝灰双板楼、断续的成对竖缝、上弯雨篷和庭院水景。北邻[天合凯旋广场](https://www.thkxgc.cn/)用红色砖面和深色首层区分。 |
| 中石油 | [高德 CPECC 大厦](https://www.amap.com/place/B0FFGAKWNB)，升华路 6 号，天府大道西、香年广场东，北隔街为新希望国际，南隔街为航兴国际。没有把其他街区同名的川庆大厦移到此处。 | 参考[大厦资料与照片](https://v2.rabbitpre.com/m2/vEB7zac)、[地物资料](https://mapcarta.com/W666608932)及高德卫星形状。32 层主楼以南北为长边，西侧有中庭，北边的 2 号楼东西向。白色竖片、暗色基座、南端圆角。立面照片角度有限，设备顶为近似。 |

以上商办见[吉泰路组团](../src/city/boulevard/jitai-landmarks.js)。[成都银泰城](../src/city/urban/intime-block.js)位于益州大道中段 1999 号东侧。高德从 2 号门近景核定主楼在街区西北，约 195 × 143 米，与 OSM 666541230、958215042 地物比对。[办公楼和裙房](https://www.ytcob.cn/index.html)、[商场实景](https://you.ctrip.com/shopping/chengdu104/1453714.html)、[玻璃入口](https://dimg04.c-ctrip.com/images/01056120009vis5i8CAC5.jpg)、[弧形入口](https://youimg1.c-ctrip.com/target/100g180000014u5gm369C.jpg)分别核对。用 7 段百货、6 栋办公楼和 6 段商业街形成圆角体量、东北斜向天井、南侧外弧和两片白边三角采光顶。塔楼沿弧线延伸，卫星标注有重复，未擅自逐栋定号。东侧服务路绕开新轮廓，保留原商场地图条目。

## 世纪城与会展后圈

- 会展九瓣扇形的开口朝西。外圈紧贴世纪城路**内侧**，东边让给江滩公园。依据[设计奖实景及鸟瞰](https://www.credaward.com/project/longfor-peak-view-chengdu/)、[建筑介绍](https://archina.com/index.php?a=show&g=works&id=2334&m=index)及 OSM 845754908，在路内侧顺弧排列十栋龙湖·世纪峰景，6、7、10 号从北向南。每层用六段近似曲面阳台，不同楼对调波峰位置，东侧布三层商街。
- 南侧按[成达佳园楼栋资料](https://m.fang.com/xiaoqu/strategy/cd/3210616350.html)及 OSM 845754905 布七栋高层和低层花园联排。两组楼见[会展外环](../src/city/expo/riverside-crescent.js)。
- 9 号馆西北隔路为[烟草兴业大厦](../src/city/downtown/swan-south.js)。主入口朝东，南面为裙房屋顶花园，向东北切角，银白框和蓝灰玻璃。高德卫星图北部被阴影遮挡，塔楼平面未能精确复原，楼体按[兴业银行公开资料所及楼层](https://branch.cib.com.cn/ChengDu/dynamics/20110627.html)先取 19 层。

## 回归入口与结果

按[测试入口](README.md)编译离屏宿主，将其绝对路径赋给 `$hostExe`，在项目根目录运行下面两项。专项会在任务运行目录创建唯一 park-expansion 子目录，保留 WebView2 实拍、打包页和逐条读数，结束时清除本次独立浏览器配置。构建通过内存打包，未写入发布目录。

```powershell
node tests/park-expansion.mjs --host "$hostExe"
node tests/run.mjs --host "$hostExe" citymap entrance courtyard metro placement structure clock campus streetMeal planters retailwest sourcecut
```

本机 WebView2 在 1088 × 612 下运行[专项](park-expansion.mjs)，记录编号 `park-expansion-NilXpA`。结果如下。

| 范围 | 实测结果 |
| --- | --- |
| 地表与高差 | 地面四叉树 46,592 个 2 米样点，11,076 个坑内、35,516 个坑外，与碰撞查询不符为 0。两入口分别向下 250 步、向上 250 步，海拔依次为 −10.4、0、−12.4、0 米。另在每坑三处对照射线、地面高度和脚下支撑。保留中间街道和东侧内凹的平地。 |
| 入口与占地 | A 座四面、B/C/D 三处、银泰 19 处、世纪峰景 10 处、成达 7 处共 43 条实走路径，各 55 步 8.69 米。专项筛查 79 个楼体的树木穿插，银泰与会展外环另查建筑重叠和临街门前道路侵入，未发现冲突。两座采光顶共 36 个边段。 |
| 地图与导航 | [12 个地点](../src/city/royal/park-directory.js)使用 1800 至 1811，保留旧图鉴编号。分别点击「地标」「成都新景」，2.6.0 实测 18 组[搜索](../src/ui/atlas/road-search.js)及标题、雷达选中、12 次传送，C8 经由航拍预览落地。由 D4 西门出发生成 12 条 833–2,719 米路线，均返回 10 到 28 个路径点。同侧下车至落点再实走 1,894 步，12 处最终水平误差均低于 1 厘米。首次查出 B6 和中石油 2 号楼可能挡住步行尾段，调整 B 区与 CPECC 落点后复测通过。此项检查算路及最后步行段，长途实车另测。 |
| 破坏 | A 座东面相同高度分别射击窗和凸柱，命中距离 3.754 米及 2.301 米，差 1.453 米。各生成四块相应材质碎片，玻璃为 669，石材为 48。 |
| 渲染 | 20 个机位，包括门前、广场、对街、钟楼、夜景及 12 个新地标。六组分区批次实例丢失数均为 0，静态实例 604,862 / 633,000，三角棱镜 7,239 / 26,400。相机帧分别记录 65–186 次绘制、约 105–359 万个三角形、8,526–63,875 个可见静态实例。WebGL 错误 0。读数取样于该次整合，帧率应以整图运行性能专项为准。 |
| 包体 | 以修改前 2.5.0 工作树及仅合入本分区和相应地图入口的副本比较。离线打包 4,617,072 → 4,652,628 字节，增量 35,556 字节。对解包 HTML 做 gzip 级别 9，3,325,065 → 3,351,859 字节，增量 26,794 字节。此为分区估算，整图包体另计。 |

皇庭立面按相同机位前后对照。正门相机为 (−846, −1656, 2.4)，目标 (−864, −1657, 6.6)，视场 74°。广场相机为 (−886, −1492, 7)，目标 (−887, −1658, 78)，视场 67°。坐标顺序是 x、z、高度。复核入口上方连续金条改为独立石框窄窗，广场仍能看清侧面粗柱、退台和钟楼。重跑专项可从 gate、square、middle、clock、arch、night 等截图复查。

同日整合回归的本地构建摘要前 16 位为 `3515bb326285e7cc`，1152 × 648 下通过 12 个场景、1,317 项检查。D4 入口 50、庭院 31、地铁 305、建筑摆放 23、结构 10、时钟 28、园区 48、路边餐车 11、花池 12、银泰城 92、材质破坏 536、地图 171。覆盖 6 次 D4 正反向走门、零食架取用、D4 地下车库 16 辆车和 29 个电梯停靠点、地铁 64 处出口和 128 条通道、城市地图及路标。此前仅叠加本分区几何的 2.5.0 隔离副本也通过原有 11 个场景、930 项检查。

### 图集和共用接口

- [建筑图集](../src/architecture.js)采用 22 列、23 行，扩展分区的最大贴图编号为 677。[着色器](../src/render/windows-and-materials.js)按相同行列取样。656 至 670 用于工地、商办、软件园和皇庭等纹理，669 是带古铜嵌花的窗格，670 是蓝灰玻璃，665 和 666 分别为浅色石框与百叶。城市新景的独立图集不受影响。
- 合并地铁时发现海昌路原分配的 536 与 D4 零食架保留的空编号冲突。海昌路改用 652，保留原入口断言。实机复查站牌和 D4 零食架，原问题已消除。
- [施工区](../src/city/downtown/excavations.js)地表由 `CenturyWorks.at` 和 `overlap` 定义。修改边界时需联查 [Arcades](../src/arcades.js)、[地形](../src/city/mountain/terrain.js)、[坍塌](../src/destruction/collapse.js)与[摆放逻辑](../src/gameplay/items/placement.js)。调整新楼体位置时，另核对[园林过滤](../src/greenway.js)和[街边种树](../src/sketch.js)。
