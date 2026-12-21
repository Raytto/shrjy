# 成都道路、立交与河网数据

**道路拓扑 · 南向长直路 · 东部高速 · 高架与下穿 · 步行桥 · 河岸宽度 · 离线提取**

2.5.0 后的成都扩展使用第二个 CDR1 流。下面关于第一批地图范围与数量的记录保留作版本对照。扩展的采集步骤、特殊接线和测试入口见[东南扩展实测](../../tests/expansion-roads.md)。

`src/chengdu-map/data-v1.js` 包含打包后的衍生数据库。`src/cddata.js` 只在内存解压一次，`CDData.load()` 可并发调用。游戏的运行与解压均无需联网。

## 2.5.0 后的运行时接入

`CDRoads` 先载入原有道路、河流和上一版接线，再加入 `south-data.js` 的道路与河网。运行时扩展编号从 40000 开始，新增河渠从 60000 开始。附加的 50001 为大安桥路，50002、50003 为极地公园南侧便道和回转道。上述三处接线以及海风之门到普通入海口的末段见 `src/chengdu-map/connections.js`。公园南侧落客点、边界回转和西岭山脚路均为通行需要而调校，西岭山脚路只追加在旧 `RoadReal` 街图末尾。CDR1 压缩流不含这些运行时改造。扩展版 G318 向东接观景回转道，龙泉山入口改在江家立交东南。

## 南段湖区与河岸

南湖、麓湖、天府公园及秦皇湖、兴隆湖湿地、兴隆湖共五组水面。运行时由 [lakes.js](../../src/chengdu-map/lakes.js) 读取 [lake-data.js](../../src/chengdu-map/lake-data.js)。文件保留来源署名。沿用下方相同数据库许可。数据取自 [OSM France 四川区提取](https://download.openstreetmap.fr/extracts/asia/china/sichuan-latest.osm.pbf) 2026-12-09 快照，后续可变。区域对象编号见 [lakes.py](lakes.py) 中的 `REGIONS`。

生成步骤以已下载的区域数据为输入，脚本依赖 Python、pyosmium 及 Shapely 2.1 以上版本。中间数据保存在工程外。若已有同一快照的 `lakes.json` 可直接进行第二步。

```powershell
python -B tools/chengdu/south_extract.py "$work/sichuan.osm.pbf" "$work"
python -B tools/chengdu/lakes.py "$work/lakes.json" "$work/lake-rebuilt.js"
Get-FileHash "$work/lake-rebuilt.js", "src/chengdu-map/lake-data.js"
node tools/chengdu/extract.mjs src/chengdu-map/lake-data.js "$work/shoreline.json"
node --test tests/expansion-data.test.mjs
```

湖区先合并重叠水面，按 1.1 米阈值保拓扑简化，再按 0.5 米精度处理水线，最后对水面及其补面使用约束三角剖分。陆地包括湖心岛。矩形分区沿 Z 不重叠，外缘长边按 240 米分段。网格上的水面、岸壁、物理查询、小地图和大地图复用同一组水线，桥面由道路系统单独支撑。游戏内水面标高和水底深度按玩法确定。

从 `lake-data.js` 或整个离线 HTML 提取时，JSON 的 `lakes` 为分区数组。每项的 `bounds` 依次是最小 X、最小 Z、最大 X、最大 Z。`vertices` 按 X、Z 交替存储，`rings` 是各闭环顶点索引列表，首点不在末尾重复。`water` 与 `land` 每三个索引定义一个三角面。只导出原 CDR1 时该数组为空。

## 归属与授权

道路、步道与水系数据库 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，采用 [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/)，保留相同许可。数据来自 [Overpass API](https://overpass-api.de/)，原始查询见 `fetch.py`。本批 9 个查询的 OSM 快照时间分布在 2026-12-17 09:57 至 10:20 UTC 之间。

离线版内嵌这份完整衍生数据库。可用 Node.js 22 或更新版本从下列任一种输入提取可读的 UTF-8 JSON。命令只执行本仓库的解码器，输入的游戏脚本不会被运行。目标文件已存在时会拒绝覆盖。

```powershell
node tools/chengdu/extract.mjs src/chengdu-map/data-v1.js roads.json
node tools/chengdu/extract.mjs src/chengdu-map/south-data.js extension.json
node tools/chengdu/extract.mjs "守护软件园.html" roads-from-game.json
```

从完整游戏提取时按先原图、再扩展的顺序拼接两个 CDR1 流。从单独数据文件提取时，路段和水系索引各自从零开始。扩展的桥面肩部修正见 `south-offsets.js`。提取结果保留来源和许可、地图坐标说明、道路数组 `roads` 与水系数组 `rivers`。衍生数据包含几何简化、裁剪、估算宽高、对齐、匝道及步桥接续调整。许可范围涉及这里的衍生地图数据库。数据适用于游戏场景，缺失的细节、实时通行限制和估算标高使其无法用作实际行车导航或工程测绘依据。

## 收录范围与计数

1. 取 G4202 最长的闭合机动车道中心线作为外环边界。主干道额外保留 900 米，次级支路保留 450 米，街巷保留 210 米，以容纳绕城匝道。旧库向东另留龙泉驿通道，保留 G318 在 `[21600,-1198.2,0]` 的数据锚点。扩展后此处为平地，比赛山口改至 `[4336,928,0]`。
2. 收录公开标注的高速、快速路、主次干道、匝道、住宅街道、服务路、生活街区路、部分硬化小路。按标注排除私用道路、机动车禁行支路、停车场通道、车库与车道入口。未标注的道路无法从这批数据还原。
3. 另取具名步行街、绿道、骑行道、过街桥及其邻接台阶。台阶用短坡表达。安顺廊桥、交子之环和天府广场的单独模型区由游戏处理。南侧旧场景的保留、遮盖和拼接也在游戏中完成。
4. 道路按有向中心线分段计数。双幅路的两个方向分别累计，匝道独立累计。分段数与里程包含原南区覆盖范围、外延接线和龙泉驿通道，不能直接解读为成都市政道路条数或净新增里程。

本批数据包含 20,449 个机动车路段（7,515.63 公里）、2,927 个步行及骑行路段（564.39 公里），另有 241 条水系折线（331.22 公里）。其中机动车路段带桥梁标记 2,748 段、隧道标记 335 段、连接匝道标记 2,725 段。标记可以同时出现，同一座立交可以包含多条曲线。

### 1.7.0 在游戏里的实际范围

保留软件园老街区并处理接缝后，`CDRoads.segments` 有 131,919 段有效机动车线段，来自 20,124 条折线。沿 X / Z 平面累计约 7,397 公里。另有约 526 公里步行骑行路线。原街区中独立手工建模的道路不计入这两项。

| 机动车中心线 | 绕城内含绕城主线 | 外围互通及东部延伸 | 合计 |
| --- | ---: | ---: | ---: |
| 全部 | 6,100 公里 | 1,297 公里 | 7,397 公里 |
| 其中高速、快速、主干、次干及三级道路 | 3,536 公里 | 854 公里 | 4,390 公里 |
| 其中标记为连接线和匝道 | 394 公里 | 186 公里 | 580 公里 |

统计时只取 `s.k >= 0` 且 `s.r.kind !== 'pedestrian'` 的运行时线段，用 `roads.py` 的 `ring_bounds` 切开跨界段。绕城主线两幅完整计入圈内，以免简化或对齐造成微小越界。后两行可以重叠。所有机动车端点均在可玩边界内。表内数据仅针对这次快照，保留区、主路等级或 OSM 数据变化后需要重新测量。

### 1.7.0 离线体积

整包 4,088,960 字节。按同一份解压后源码分别测量完整包和内存中去掉 `data-v1.js`、`brt-data.js` 内容后的压缩长度，差值约 0.96 MiB（1,006,660 字节）。这个值包括道路、步道、水系和快速公交站点数据，不含地标、渲染和物理代码。压缩会受相邻内容影响，差值适合估算，不能作为独立文件大小。解压后再打包的完整成品与原文件逐字节相同。

## 坐标与高程

`CDData.xy(lon,lat)` 接收 WGS84 经度和纬度，返回游戏米制坐标 `[x,z]`。x 向东，z 向南，y 向上，地面基准为 0。通过天府大道、绕城及软件园已有路口拟合近似换算。

```text
x = (lon - 104.073) × 95540
z = (30.5425 - lat) × 109600
```

- `roads.py` 在裁剪、去重和简化时保留共享节点，反转 `oneway=-1` 的折线。保留适用的车道数与路宽标注，缺失时按道路等级估算。老区接口按原模型约束。
- `junctions.py` 调整并行路幅，独立保留真正分层的快速公交专用桥，合并与二环主桥共面的重复线。
- `grade.py` 将桥、隧道和相对层级转换成一组纵断面约束，沿共享节点图传播坡度限制，并在错层交叉附近加密和顺坡。桥面高度是游戏相对标高。地面跨河桥、城市高架、匝道与地下道路使用不同约束。
- `lateral.py` 检查坡道接近相邻车道的区段，适度调整横向位置，保留共同接点和既有接口。
- `walk.py` 在独立步道图上匹配路口高度，处理过街桥、下穿、台阶和缺失落地点。步行入口的短陡坡不作为机动车道路。
- `shorelines.py` 沿河流中心线与岸线多边形横切取样，使用邻近样本中位数平滑，缺测段按河流估宽。河道全宽上限为 146 米，锦江在旧图北界对齐 `[226.6,-4880,146]`，安顺廊桥下按 72 米处理。当前样本有 35 处宽河面受上限约束。

### 立交结构参考

- [二环高架桥标准断面及施工研究](https://www.fx361.com/page/2018/0502/19400235.shtml) 用于双向六车道、总宽 28.5 米的标准断面。分幅各取 14.25 米，局部按并行桥线间距收窄。
- [央广网二环高架通行介绍](https://sc.cnr.cn/2012scfw/touban/2012jiaodiantu/201305/t20130513_512570692.shtml) 用于人南转向、成温跨线桥及公交桥的层次关系。
- [二环主要立交的结构介绍](https://admin.jcgcw.com/index/news/detail?id=3296) 和 [成温立交高度报道](https://news.sina.com.cn/o/2014-05-29/035030252608.shtml) 用于营门口约 28 米、成温最高约 32 米的标高参考。
- [四川在线锦尚大桥通行报道](https://sichuan.scol.com.cn/ggxw/202402/82461572.html) 用于双向四车道的配置。模型分别考虑机动车路面和步行空间，桥梁总宽不作为路面宽度直接套用。

### 快速公交站点与双桥子立交

- 参照[二环站台设计](https://news.cntv.cn/20120423/101713.shtml)和[站台资料](https://zh.wikipedia.org/wiki/成都市二环路快速公交)，按约 43.5 米站棚处理，宽度随模型中分带收窄，遇上方过街桥时留缺口。两处双桥子公交站沿单独的公交桥布置。另参考[双桥子立交改造说明](https://news.cntv.cn/20120429/102917.shtml)，保留地面、原有两层跨线桥和二环高架的立体关系。站棚和标志用于辨认路线，不提供上下车功能。
- 站点数据同样来自 © OpenStreetMap contributors，沿用 ODbL 1.0。K1 和 K2 的 OSM 关系编号为 6651692、11890815。采用 2026-12-17 11:17 和 11:18 UTC 的线路、站名快照，跳过进出枢纽的起终点，按节点编号去重。保留火车北站东、西两个分开的站位。总计 29 处站区，不能解读为每条线路各有 29 对站。
- 站点表在 [brt-data.js](../../src/chengdu-map/brt-data.js) 的 `brtNodes`，每行依次为 OSM 节点编号、X、Z、名称。游戏 HTML 的内联脚本用 `unpack` 解压即可读取。路网提取工具单独导出 CDR1 主表。
- 重建时，先从 Overpass 查询 `[out:json];relation["route"="bus"]["ref"~"^K[12]$"](30.601,104.005,30.714,104.137);out geom;`，再把返回的所有停靠节点编号用逗号连接，查询 `[out:json];node(id:编号列表);out body;`。两个结果分别保存为 gzip JSON。执行 `py -3 -B tools/chengdu/brt.py routes.json.gz stops.json.gz candidate-brt.js` 并检查差异。

## 重新生成与验证

在仓库根目录运行。实测环境为 Python 3.11.5、Shapely 2.1.2、NumPy 2.4.6、Node.js 24.18.0。有原始缓存时可跳过下载命令。重新下载将使用服务端当时的数据，可能改变道路标识、节点和关键立交，需要重新对齐后再替换正式数据。

```powershell
$r = Join-Path ([IO.Path]::GetTempPath()) 'chengdu-road-data'
py -3 -B tools/chengdu/fetch.py $r main local east water walk approaches suburb hubs banks
py -3 -B tools/chengdu/make.py $r --out "$r/candidate.js"
node tools/chengdu/extract.mjs "$r/candidate.js" "$r/candidate.json"
py -3 -B tools/chengdu/audit.py "$r/candidate.json"
node --test tests/cddata.test.mjs
```

`make.py` 省略 `--out` 时会更新 `src/chengdu-map/data-v1.js`。`audit.py` 检查指定 JSON，而 Node 测试读取已接入项目的数据。缓存目录还会得到 `ways.json` 中的 OSM way 标识映射、`stats.json` 的分组统计、错层诊断、步行桥候选落地点与超宽河道清单。不要将原始下载、导出 JSON 或诊断文件提交到仓库。

本次复核将每条中心线拆成相邻顶点间的线段，检查相交、同一折线自交以及共线重叠段的端点和中点。交会点的路面高度差不超过 0.12 米时视为同层。异层交会的下层为机动车道时要求高度差至少 5.5 米，下层为步道时至少 3.3 米。每对折线在同一平面位置仅计一次。检查的是模型路面中心线的高度差，未扣除桥板、护栏和其他几何体厚度，实际行车碰撞由游戏另测。

本批实测 5,630 处机动车异层、1,435 处人车异层、180 处步行异层交会满足上述阈值。机动车相邻采样点最大坡度约 9.43%。Node 测试还验证绕城和二环高架各有双向闭环、沿单行方向从绕城可达进山接口、若干立交合流段满足路面标高约束。

使用本批相同缓存重生 `data-v1.js` 得到相同的 999,016 字节，SHA-256 为 `4f2cc8f00e45582aff71b4c54859ff30c7b1e90f41b93f2dd8666fd60ced631f`。对项目源码和离线 HTML 分别运行 `extract.mjs`，两者导出 JSON 的 SHA-256 均为 `7ed3b8f1b2746f0f9c04a1ebeb502526966bd5dd3a08b4a899ca53dca9f3da84`。

## 2026-12-18 的补充连接与游戏化调整

`src/chengdu-map/connections.js` 在上面这份 CDR1 基础数据库之后追加路段。已有道路和河道的索引保持原序。提取器只读取 CDR1，以下补线、回转、局部桥面修正另见该文件、`network.js`、`deck-offsets.js` 和 `walk-offsets.js`。其中的衍生地图数据同属 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 许可。补线用 [OpenStreetMap 官方 API](https://wiki.openstreetmap.org/wiki/API_v0.6#Retrieving_map_data_by_bounding_box:_GET_/api/0.6/map) 于北京时间 12 月 18 日 06:09 至 06:14 查询石羊、锦城湖、盛兴街和天府一街的小范围路段，依原地图换算到游戏米，再人工简化、校正间距和估算高程。近似换算为 `x=(经度−104.073)×95540` 与 `z=(30.5425−纬度)×109600`。

- 石羊立交的[原高架末段](https://www.openstreetmap.org/way/816141214)通向[标有限制通行的短段](https://www.openstreetmap.org/way/816141215)，基础数据排除了该短段，留下高处断头。游戏另设计了一条下降匝道，接回[原有南向分支](https://www.openstreetmap.org/way/475894632)。[成都交警的历史说明](https://www.thepaper.cn/newsDetail_forward_2159755)用于核对三环与剑南大道的大方向。
- 锦城湖 D 出口参考[四川在线 2026 年对交管调整的报道](https://sichuan.scol.com.cn/ggxw/202605/83253841.html)，沿[出口匝道](https://www.openstreetmap.org/way/475894634)进入[辅道](https://www.openstreetmap.org/way/896958201)，向右走[盛兴街](https://www.openstreetmap.org/way/1429511251)及[南段](https://www.openstreetmap.org/way/896958204)，通过[富华北路](https://www.openstreetmap.org/way/483995247)连接天府一街[西向](https://www.openstreetmap.org/way/300224562)和[东向](https://www.openstreetmap.org/way/304014153)道路。
- 剑南大道分别延续地面辅道（[337846675](https://www.openstreetmap.org/way/337846675)、[337846680](https://www.openstreetmap.org/way/337846680)、[885562617](https://www.openstreetmap.org/way/885562617)）与天府一街下穿（[337846641](https://www.openstreetmap.org/way/337846641)、[337846702](https://www.openstreetmap.org/way/337846702)、[337846644](https://www.openstreetmap.org/way/337846644)、[573146710](https://www.openstreetmap.org/way/573146710)）。
- 受地图边界和手绘旧城区限制，隧道以外的回转、部分街巷接线、匝道高度和多层路口的开口按游戏车辆的转弯与净空需要设计。回转车道及其提示是虚构的。未导入高德地图的车道、贴图或导航数据。仅在公开页面人工核实[天府立交](https://ditu.amap.com/place/B0FFFAAIXZ)、[二环高架人南方向入口](https://ditu.amap.com/place/BZA9N502A0)、[二环高架东二段出口](https://www.amap.com/place/B0FFGGH596)及[成渝立交](https://ditu.amap.com/place/B0FFFAA891)等地名与大致方位。游戏不提供现实通行指示。

## CDR1 数据布局

`data-v1.js` 中的 `payload` 经 Base64 解码和 gzip 解压后得到下列格式。

| 字段 | 存储方式 |
| --- | --- |
| 标识 | 4 个 ASCII 字节 `CDR1` |
| 名称表 | 无符号变长整数表示 UTF-8 字节长度，后接以 NUL 隔开的名称，0 号名称为空 |
| 数量 | 道路及步道段数、水系段数，各为无符号变长整数 |
| 道路段 | 类别和标记字节、车道及高度标记字节、宽度 ×20、名称索引、顶点数、顶点序列 |
| 道路顶点 | x ×10 和 z ×10 的有符号差值。有高度标记时再写 y ×200 的有符号差值 |
| 水系段 | 类别字节、代表宽度 ×20、名称索引、顶点数、顶点序列 |
| 水系顶点 | x、z 差值同道路，另附当前全宽 ×2 的无符号整数 |

除明确为字节的字段外，整数使用无符号 LEB128，有符号差值先作 ZigZag 映射。x 与 z 各自从 0 起算，跨段和跨类别连续累加。y 在每个新路段重置为 0。道路类别占低四位，高四位从低到高依次为单行、桥、隧道、连接匝道。车道字段最高位为高度标记。类别的枚举顺序见 `src/cddata.js`。解码后道路顶点为 `[x,z,y]`，河流顶点为 `[x,z,全宽]`，单位均为游戏米。
