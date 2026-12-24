# 成都填充建筑数据

**逐栋轮廓 · 标签高度与估高分列 · 内院留空 · 实景碰撞 · 可导出 GeoJSON**

流式地图使用 [footprints-data.js](../../src/chengdu-map/footprints-data.js) 及下文列出的增量层。[footprints.js](../../src/chengdu-map/footprints.js) 按 448 米分块解码，墙、屋顶、射线、落脚、通行、大地图与拆毁复用同一套米制几何。既有 2 米旧格网和作者制作的单体另行维护。

## 数据、许可和范围

- 数据库含 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 的数据，衍生地图数据库按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 共享。采用 [OSM France 四川区域提取](https://download.openstreetmap.fr/extracts/asia/china/sichuan-latest.osm.pbf) 的 2026-12-09 00:40:20 UTC 快照。输入 SHA-256 为 `49e8b6bc8aa9e53a9d707fe0f6c13941562c4d18e648de1e4b92e01170c060c0`。latest 会随时间变化。
- 补充轮廓来自 [Overture Maps Foundation](https://docs.overturemaps.org/attribution/) 的 [Buildings](https://docs.overturemaps.org/guides/buildings/) 2026-12-16.0 成都区域数据，且仅取唯一来源匹配下一项的建筑。避免重复取用 Overture 内的 OSM 条目。
- 原始补充数据为 Qian Shi、Jiajun Zhu、Zhengyu Liu、Haonan Guo、Mengxi Liu、Zihong Liu、Xiaoping Liu（2023）的 [A first high-quality vector data of buildings in East Asian countries based on a comprehensive large-scale mapping framework](https://doi.org/10.5281/zenodo.8174931)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。此处为机器识别的轮廓，可能存在低矮附属建筑漏判、连续屋面合并、影像偏移和变化滞后。
- 补充轮廓和估高使用 Yecheng Zhang、Huimin Zhao 与 Ying Long 的 [CMAB](https://doi.org/10.6084/m9.figshare.27992417.v2) 和 Wanben Wu 的 [CNBH-10 m](https://doi.org/10.5281/zenodo.7923866)，均为 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。另从 CMAB 补入 1,471 个未被两项在先数据覆盖的真实位置屋面。CMAB 的屋面与高度均为模型数据，未作实地测绘。逐栋屋面关联与片区推断的匹配规则、适用范围和误差见[高度数据说明](height_sources.md)。
- 第四层使用 Yue Zheng 等（2026）的 [CBMF](https://doi.org/10.5281/zenodo.18595960)，高度来自 [3D-gloBFP](https://doi.org/10.5281/zenodo.11397014)，遵循 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。在原有三层之外追加 1,266 个补缺轮廓，另以相交面积和地物条件关联已有楼。用途与高度均为模型预测。和其他影像轮廓存在共同来源，几何吻合仅用于投影检查和防重。
- 数据经过裁剪、投影、几何简化、避让和高度推算。适用于游戏，不宜作为导航、测绘、房产或建设依据。街景只参照配色与表面特征，未将参考照片放进游戏。

绕城以内按游戏路网 G4202 最长闭合机动车道中心线框定。南部按既有南扩区域，取游戏道路沿线 163 米内和原南向连续填充带。地形、手工区、任务点与安全距离优先。道路及站口使用游戏运行时的实际位置、路宽和坡道。未收录道路不会凭建筑轮廓生成。屏蔽范围覆盖目标区及边界，未取得建筑轮廓的地块自然留空。边界外延续旧版随机地块的顺序和地址。

## 郫都补充层

`pidu-buildings-data.js` 按上述投影补充 35,066 个轮廓。与原始库、回填层、西部补充层合并后，`--all` 导出 287,359 个档案地址。实际场景将其中部分轮廓替换为专门的地标。校内手工院落、按需生成的房间与装饰不在屋顶导出范围内。

郫都层中，24,936 栋使用 CBMF、1,116 栋使用 CMAB、1,847 栋合用两者。20 栋在裙房高度掩盖高层时按小区的楼层区间估算，标作 `estimated / district`。其余采用高度标签、层数或建筑类型估高。外墙颜色可按街区推断，不作为测量属性。数据的许可、来源与导出方式和主库相同。

## 导出

当前工程、单独的数据库文件、含数据库的同版离线 HTML 都能用本工程的解码器导出。只读取输入中的 JSON 字段，执行本工程内的解码器。输出必须使用新路径，防止覆盖既有数据。示例使用 Node.js 24。

```powershell
$geo = Join-Path ([System.IO.Path]::GetTempPath()) ([guid]::NewGuid().ToString())
New-Item -ItemType Directory -Path $geo
node tools/chengdu/footprints_extract.mjs --all "$geo/all-buildings.geojson"
node tools/chengdu/footprints_extract.mjs "$geo/footprints.geojson"
node tools/chengdu/footprints_extract.mjs src/chengdu-map/footprints-data.js "$geo/source.geojson"
node tools/chengdu/footprints_extract.mjs "dist/守护软件园.html" "$geo/offline.geojson"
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

字段定义和估高方法见[建筑高度](height_sources.md)。
