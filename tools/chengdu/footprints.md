# 成都填充建筑数据

**逐栋轮廓 · 标签高度与估高分列 · 内院留空 · 实景碰撞 · 可导出 GeoJSON**

流式地图使用 [footprints-data.js](../../src/chengdu-map/footprints-data.js)。[footprints.js](../../src/chengdu-map/footprints.js) 按 448 米分块解码，墙、屋顶、射线、落脚、通行、大地图与拆毁复用同一套米制几何。既有 2 米旧格网和作者制作的单体另行维护。

## 数据、许可和范围

- 数据库含 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 的数据，衍生地图数据库按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 共享。采用 [OSM France 四川区域提取](https://download.openstreetmap.fr/extracts/asia/china/sichuan-latest.osm.pbf) 的 2026-12-09 00:40:20 UTC 快照。输入 SHA-256 为 `49e8b6bc8aa9e53a9d707fe0f6c13941562c4d18e648de1e4b92e01170c060c0`。latest 会随时间变化。
- 补充轮廓来自 [Overture Maps Foundation](https://docs.overturemaps.org/attribution/) 的 [Buildings](https://docs.overturemaps.org/guides/buildings/) 2026-12-16.0 发布包，仅读取成都相交的 [00464](https://stac.overturemaps.org/2026-12-16.0/buildings/building/00464/00464.json) 和 [00465](https://stac.overturemaps.org/2026-12-16.0/buildings/building/00465/00465.json) 数据片，且仅取唯一来源匹配下一项的建筑。避免重复取用 Overture 内的 OSM 条目。
- 原始补充数据为 Qian Shi、Jiajun Zhu、Zhengyu Liu、Haonan Guo、Mengxi Liu、Zihong Liu、Xiaoping Liu（2023）的 [A first high-quality vector data of buildings in East Asian countries based on a comprehensive large-scale mapping framework](https://doi.org/10.5281/zenodo.8174931)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。此处为机器识别的轮廓，可能存在低矮附属建筑漏判、连续屋面合并、影像偏移和变化滞后。
- 补充轮廓和估高使用 Yecheng Zhang、Huimin Zhao 与 Ying Long 的 [CMAB](https://doi.org/10.6084/m9.figshare.27992417.v2) 和 Wanben Wu 的 [CNBH-10 m](https://doi.org/10.5281/zenodo.7923866)，均为 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。本轮还从 CMAB 补入 1,471 个未被两项在先数据覆盖的真实位置屋面。CMAB 的屋面与高度均为模型数据，未作实地测绘。逐栋屋面关联与片区推断的匹配规则、适用范围和误差见[高度数据说明](height_sources.md)。
- 第四层使用 Yue Zheng 等（2026）的 [CBMF](https://doi.org/10.5281/zenodo.18595960)，高度来自 [3D-gloBFP](https://doi.org/10.5281/zenodo.11397014)，遵循 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。在原有三层之外追加 1,266 个补缺轮廓，另以相交面积和地物条件关联已有楼。用途与高度均为模型预测。和其他影像轮廓存在共同来源，几何吻合仅用于投影检查和防重。
- 数据经过裁剪、投影、几何简化、避让和高度推算。适用于游戏，不宜作为导航、测绘、房产或建设依据。街景只参照配色与表面特征，未将参考照片放进游戏。

绕城以内按游戏路网 G4202 最长闭合机动车道中心线框定。南部按 [south_layout.py](south_layout.py) 的既有南扩区域，取游戏道路沿线 163 米内和原南向连续填充带。地形、手工区、任务点与安全距离优先。道路及站口使用游戏运行时的实际位置、路宽和坡道。未收录道路不会凭建筑轮廓生成。屏蔽范围覆盖目标区及边界，未取得建筑轮廓的地块自然留空。边界外延续旧版随机地块的顺序和地址。

## 导出

当前工程、单独的数据库文件、含数据库的同版离线 HTML 都能用本工程的解码器导出。只读取输入中的 JSON 字段，执行本工程内的解码器。输出必须使用新路径，防止覆盖既有数据。示例使用 Node.js 24。

```powershell
$geo = Join-Path $env:CWW_JOB_RUNTIME 'geo'
node tools/chengdu/footprints_extract.mjs "$geo/footprints.geojson"
node tools/chengdu/footprints_extract.mjs src/chengdu-map/footprints-data.js "$geo/source.geojson"
node tools/chengdu/footprints_extract.mjs "守护软件园.html" "$geo/offline.geojson"
```

导出为 WGS84 闭合面。属性中的 `x,z` 表示游戏包围盒中心，`x=(lon-104.073)*95540`，`z=(30.5425-lat)*109600`。高度均相对游戏地面，单位为米。高度标签保留至厘米。图层按原始来源分列，OSM 的 `height` 标签未作独立实测，施工楼可能提供规划高度。已有标签优先，不将未知楼层计作实取。楼层换算按住宅、办公、商业和工业区分，每层约 3.04–5.25 米。缺高且缺层时按建筑用途、用地、面积、分区和附近同类建筑估算。高度与楼层可来自覆盖至少 85% 且面积接近的同一建筑部件，数量单列。

### 如何看高度

导出的 `height_game_m` 和 `storeys_game` 表示游戏采用值。需结合 `height_basis` 判断来源。原始标签和推算结果分别记录。后者会在模型高度量化到分米后按用途反推窗格层数，楼层数只用于立面。估高超过取景保护线时保留原来的较低类型估值。

| height_basis | 含义 |
| --- | --- |
| height tag | OSM 原有高度标签 |
| level tag | 只有层数标签，按实际用途换算 |
| estimated / peer | 周边同类楼的标高或层数对照 |
| estimated / CMAB | 与已有屋面相交匹配，或由新屋面自身提供的模型估值 |
| estimated / CBMF | CBMF 关联的 3D-gloBFP 模型估高，或新增屋面自带的估高 |
| estimated / CMAB+CBMF | 两个屋面模型符合融合条件时的联合估值 |
| estimated / district | 片区同类样本与影像背景推断 |
| estimated | 用地、规模、街区和类型等规则估值 |

高度标签不得被邻里或影像估计覆盖。没有来源高度的楼房不计入带标高栋数。地址 `l<ix>.<iz>.<两位后缀>` 最前面是小写字母 l。旧版 `l<ix>.<iz>` 只在未改造区域生效。两者不能相互继承拆毁状态。

## 追加轮廓

[footprints_supplement.py](footprints_supplement.py) 读取同一版 CMAB 成都矢量，要求输入具备投影定义。先由 EPSG:3857 转回 WGS84，再使用本工程的米制坐标。核对全部原始 OSM 建筑、部件和 Shi 面，要求原始几何间隔至少 2.5 米。排除绿地、水域、农地和铁路等用地，核对住宅、商务、办公、公共服务与工业的粗略用途。仅选择占地 80–6,800 平方米、高度 3.5–150 米、短边超过 6.6 米的单体。排除多部件和内院，初次三维化后相对面积偏差须小于 4.5%，Hausdorff 差小于 0.85 米。这些阈值只约束新增屋面。

- 先检查与原流式建筑、步行带、树位、南站铁路线和手工游戏区的距离。与原路网保护相比，补面在路口和车道外增加 0.7 米缓冲。已存在的 448 米分块、32 米地址、老街树位及步道继续按基础层生成。
- 对两边都写入的屋面按交并比和面积匹配。对照 OSM、Shi 和已有碎片，CMAB 找到 18,758 对几何控制点，CBMF 找到 114,407 对。这里按几何交集建控制组。高度模型另用孤立的 OSM 楼做独立的配准检查。每个新增楼取最近 6 对，要求前 3 对在 330 米内，全部在 510 米内。位移向量的中位值长度至多 4.5 米，围绕它的偏差中位数至多 5.9 米，交并比中位数至少 0.55。复核假定存在当地偏移时仍能避开同地块旧楼。实际打包坐标不平移。CMAB 最终保留组的位移中位长度为 2.28 米。
- 单车复测发现一处低层住宅的转角过近，补面脚本只将该角后退 0.375 米，保留原中心和边界极值。使用 `node tests/footprints-play.mjs bikes 1600 900` 获取当前车位二进制表，每行 3 个小端 int32，分别为毫米 x、毫米 z 和微弧度朝向。再次生成时可将该表作为 `--bike-slots` 参数传给补面脚本，按前轮、后轮和中点检查净距。
- 新补面之间留出 2.4 米，优先采用邻区配准更好的几何。新增来源 ID 使用 `zcmab` 前缀，排序在已有 OSM 和 Shi 编号之后。CBMF 的 `zzcbmf` 前缀排在三者之后，数字部分取自本版源文件的 ID。地址冲突时仅顺延新行。每次追加必须逐条比对旧地块、编号、坐标和几何。补层保留独立的 `origin` 位，与估高模型 `model` 分开。公开导出以 `shape_source`、`height_basis` 表示两种来源。
- 四川 FileGDB 使用 EPSG:4326，图层为 `sichuan_result`。仅将单个多边形的 MultiPolygon 解除一层封装，多部件和内院继续排除。先避让全部原始 OSM、Shi 面和既有三层建筑，再核对道路、步道、树位、轨道、入口、视线、站口、手工地标和全部单车位。对未标用途的城市空地，只允许有住宅、商用或工业分类的候选。要求与原始轮廓净距大于 3.5 米，第三和第六近配准点分别在 240、300 米内，局部偏移中位向量小于 3.4 米，偏差中位数小于 4.8 米，交并比中位数至少 0.62。
- 对已知公共设施和宽泛公共服务预测只在过程目录做独立核验。CBMF 的用途预测仅保留粗分类代号，最终交互与导出均不含机构信息。
- 原始名称不进入常规提取中间表。另有本地核对脚本 [footprints_neutral.py](footprints_neutral.py)，按公开分类、地点标签、中心点与场地包含关系取匿名核对样本。它只向独立过程目录写入编号、坐标范围、类别代号和空间关联。任何信息缺口均不影响游戏内统一采用无字、无机构标志的普通外墙。该核对池不进入模型、联机索引和公开导出。

## 复建和验证

过程文件放工程外。实测使用 Python 3.11、Shapely 2.1.2、NumPy 2.4.6、osmium 4.4.0、PyArrow 26.0.1。追加层另用 SciPy 1.17.1、PyProj 3.7.2、Pyogrio 0.13.0。下载同一快照后依次执行。重新生成保护区前先完成共享地标、站点和路网调整。

```powershell
python -B tools/chengdu/footprints_osm.py "$geo/sichuan.osm.pbf" "$geo"
python -B tools/chengdu/footprints_overture.py "$geo"
node tools/chengdu/footprints_survey.mjs "$geo/playable.json"
python -B tools/chengdu/footprints_collect.py "$geo"
python -B tools/chengdu/footprints_pack.py "$geo"
# 干净复建时先保留原始楼面。早期未追加 CBMF 的中间估高仅用于阶段对照
# 最终估高只需要按下方三层索引运行一次 height_sources.py
# 在新的工作目录保留基础快照，同名文件已存在时应先按来源复核
$sup = Join-Path $geo 'supplement'
$heightFiles = Join-Path $env:CWW_JOB_RUNTIME 'heights'
New-Item -ItemType Directory -Path $sup -Force | Out-Null
[IO.File]::Copy("$geo/indexed.parquet","$sup/indexed-baseline.parquet", $false)
[IO.File]::Copy((Resolve-Path 'src/chengdu-map/footprints-data.js').Path,"$sup/pre-footprints-data.js", $false)
python -B tools/chengdu/footprints_supplement.py "$geo" cmab "$heightFiles/chengdu.shp" "$sup/indexed-baseline.parquet" "$sup/adjusted"
python -B tools/chengdu/footprints_pack.py "$geo" --repack-only --baseline "$sup/indexed-baseline.parquet" --supplement "$sup/adjusted/parcels.parquet"
# 先保留三层基线。用该版运行下方测试，将本次生成的 bike-slots.bin 放在 adjusted 中
node tests/footprints-play.mjs bikes 1600 900
[IO.File]::Copy("$geo/indexed.parquet","$sup/adjusted/indexed.parquet", $false)
[IO.File]::Copy((Resolve-Path 'src/chengdu-map/footprints-data.js').Path,"$sup/adjusted/footprints-data.js", $false)
$plus = Join-Path $sup 'cbmf-verified'
python -B tools/chengdu/footprints_supplement.py "$geo" cbmf "$heightFiles/Sichuan.gdb" "$sup/adjusted/indexed.parquet" "$plus" --layer sichuan_result --bike-slots "$sup/adjusted/bike-slots.bin"
# 按高度数据说明基于三层索引生成最终估高表
$credit = 'CBMF: the building main function dataset of China by Yue Zheng et al. (2026), doi:10.5281/zenodo.18595960, heights from 3D-gloBFP, doi:10.5281/zenodo.11397014, CC BY 4.0. Matched and modified for game use.'
python -B tools/chengdu/footprints_pack.py "$geo" --repack-only --heights "$heightFiles/p2/heights.parquet" --baseline "$sup/adjusted/indexed.parquet" --supplement "$sup/adjusted/parcels.parquet" --supplement "$plus/parcels.parquet" --cbmf-credit "$credit"
node tools/chengdu/footprints_server.mjs
node tools/chengdu/footprints_extract.mjs "$geo/roundtrip.geojson"
python -B tools/chengdu/footprints_check.py "$geo" "$geo/roundtrip.geojson"
node tests/footprints-supplement.mjs "$sup/pre-footprints-data.js" --calibration
node tests/footprints-supplement.mjs "$sup/adjusted/footprints-data.js" --calibration
python -B tools/chengdu/footprints_neutral.py "$geo/sichuan.osm.pbf" "$geo/indexed.parquet" "$sup/neutral" --cmab "$sup/adjusted/roofs.parquet" --cbmf "$plus/roofs.parquet"
node tests/footprints-neutral.mjs "$sup/neutral/buildings.ndjson"
node tests/footprints-verify.mjs
node tests/footprints-pavement.mjs
node tests/footprints-street.mjs
```

- 若后续使用同名高度表校准更多模型，保留全部 `--supplement` 参数并使用新表和最新索引快照。更换高度模型时可向 `footprints-supplement.mjs` 追加 `--calibration`，继续核对旧有位置、轮廓、编号、锚点和原始标签，仅放开缺失组的估高差异。尚未证实来源、授权或投影的层不打包。
- `source-counts.json` 记录原始来源及首轮筛选。保留面的简化误差阈值为 OSM 0.16 米、补充轮廓 0.39 米，再取 0.125 米精度。近矩形四角与拟合角点误差须分别不超过 0.20 和 0.46 米，超出时保留多边形。该精度描述游戏编码，对源数据位置精度不作保证。
- `stats.json` 的 `excluded` 为基础层互斥首项排除计数，补层各步保留量另见 `selection.json`。`sources` 依次为 OSM 标高、OSM 仅楼层、OSM 缺高缺层、补充影像轮廓。冲突时先保留有标高或楼层的轮廓。相切的共墙可保留，除去面积超过 0.5 平方米或较小地块 0.8% 的重合。多环屋顶采用约束三角剖分。建筑地址含 32 米格号及来源标识的稳定后缀，遇冲突按来源编号排序探测空位。
- `indexed.parquet` 供离线检查几何和公开来源编号。`footprints_server.mjs` 仅从最终实际客户端数据派生联机中心与保守半径。每次更新轮廓后须重新生成并校验。颜色、窗格及阴影由运行时程序生成，无外部贴图请求。
- `heights.parquet` 由[高度数据说明](height_sources.md)所列流程生成，字段含 `key,id,x8,z8,height_m,source_text,confidence`。优先检查地址、来源 ID 和中心坐标一致，地址变化时须同时命中来源 ID 与 1/8 米格中心。地图取景、诊所、站口、手工区或道路变化后，重新导出保护区并省略 `--repack-only`。只重做估高时才复用上次的过滤结果。缺少补充估高文件时，第一遍的类型推算可独立测试。
- `footprints_shade.py` 将老城有名、平地小街的树位和两侧人行道与实际地块、门口、入口、站口和手工区套合。树干距路面、建筑、其他树和灯柱的间距在生成及运行时分别校验。该层用于街道美术，不是植被实测。路缘外 1.74 米的人行道复用路口裁剪，优先让出原有路面。近景树干使用既有可碰撞、可破坏、可回收的街景设施注册方式。补充人行道只影响地表表现，不改变道路宽度、车胎支撑或现有门槛。
