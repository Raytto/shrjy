# 成都地图数据

**路网 · 河道 · 地形 · 离线导出**

`src/chengdu-map/data-v1.js` 包含打包后的衍生数据库。`src/cddata.js` 只在内存解压一次，`CDData.load()` 可并发调用。游戏的运行与解压均无需联网。

## 2.5.0 后的运行时接入

`CDRoads` 先载入原有道路、河流和上一版接线，再加入 `south-data.js` 的道路与河网。运行时扩展编号从 40000 开始，新增河渠从 60000 开始。附加的 50001 为大安桥路，50002、50003 为极地公园南侧便道和回转道。上述三处接线以及海风之门到普通入海口的末段见 `src/chengdu-map/connections.js`。公园南侧落客点、边界回转和西岭山脚路均为通行需要而调校，西岭山脚路只追加在旧 `RoadReal` 街图末尾。CDR1 压缩流不含这些运行时改造。扩展版 G318 向东接观景回转道，龙泉山入口改在江家立交东南。

## 郫都与清水河

`pidu-data.js` 另存一条 CDR1 数据流，运行时追加 2,942 条道路和步道、43 条水系。新增道路编号从 70000 开始，水系从 74000 开始。电子科大校内步行线由校园单独维护。地表分区由同一批 OSM 地块和[建筑轮廓](footprints.md)归纳而来，用于远景色调。格网从游戏坐标 (-24576, -32768) 起，16 米一格，横轴向东、纵轴向南。每格一个分类编号，按行排列。编号 0 保留原地表，其余含按建筑类型推定的院落，不作为实测用地边界。`qingshui-water.js` 保留东湖、西湖和三个岛的环、地面与水面三角形。模型按游戏的道路宽度、桥梁净空和通行要求调整。

```shell
node tools/chengdu/extract.mjs src/chengdu-map/pidu-data.js pidu.json
node tools/chengdu/extract.mjs src/chengdu-map/qingshui-water.js qingshui.json
node tools/chengdu/extract.mjs src/chengdu-map/pidu-ground.js pidu-ground.json
```

## 归属与授权

道路、步道与水系数据库 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，采用 [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/)，保留相同许可。原始地图经裁剪、拼接和投影，并按游戏场景调整高程和道路连接。

离线版内嵌这份完整衍生数据库。可用 Node.js 22 或更新版本从下列任一种输入提取可读的 UTF-8 JSON。命令只执行本仓库的解码器，输入的游戏脚本不会被运行。目标文件已存在时会拒绝覆盖。

```powershell
node tools/chengdu/extract.mjs src/chengdu-map/data-v1.js roads.json
node tools/chengdu/extract.mjs src/chengdu-map/south-data.js extension.json
node tools/chengdu/extract.mjs "dist/守护软件园.html" roads-from-game.json
```

从完整游戏提取时按先原图、再扩展的顺序拼接两个 CDR1 流。从单独数据文件提取时，路段和水系索引各自从零开始。扩展的桥面肩部修正见 `south-offsets.js`。提取结果保留来源和许可、地图坐标说明、道路数组 `roads` 与水系数组 `rivers`。衍生数据包含几何简化、裁剪、估算宽高、对齐、匝道及步桥接续调整。许可范围涉及这里的衍生地图数据库。数据适用于游戏场景，缺失的细节、实时通行限制和估算标高使其无法用作实际行车导航或工程测绘依据。

湖区、校区、医院与车辆服务点涉及的 OpenStreetMap 数据同样遵循 ODbL 1.0。部分入口按游戏中的道路宽度、坡度和建筑位置偏移。建筑数据的归属和导出见[建筑说明](footprints.md)与[高度说明](height_sources.md)。

## 地形

龙泉山地形使用 [Copernicus DEM GLO-30](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM)。道路在游戏坐标中重新采样，高度以本地地面为基准。

- produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA, all rights reserved.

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
