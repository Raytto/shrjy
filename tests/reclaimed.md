# 旧龙泉山、远大坝、蓝润南侧补建

2026-12-20。按游戏平原坐标复原原先被占用地块。已保留 249,228 条测绘原记录及其原始地址表，合并 2,044 个新楼体，另在固定城市网格内建立一组政府办公建筑。原有店铺迁移由东扩模块维护。本文数字只统计增量地块。

| 地块 | 增补楼体 | 匹配模型高度 | 新开底商 | 150 米内有地面路口或路径入口 |
| --- | ---: | ---: | ---: | ---: |
| 蓝润南、四河片区 | 404 | 118 | 11 | 395 |
| 远大坝旧址与新川片区 | 268 | 69 | 3 | 241 |
| 旧假山与双简路周边 | 1,372 | 0 | 21 | 643 |

最后一列要求最近的非步行道路中心线在 140 米内，高差小于 0.5 米，且 150 米内能取得游戏寻路入口。乡村院落和大地块可距干路更远，未逐户实走。道路两侧另增 208 个绿化候选点，运行时继续排除路口、现有道具与树木。

## 核对依据

* [OSM 四川省快照](https://download.openstreetmap.fr/extracts/asia/china/sichuan-latest.osm.pbf)使用 2026-12-09 00:40:20 UTC 的数据。SHA-256 为 `49e8b6bc8aa9e53a9d707fe0f6c13941562c4d18e648de1e4b92e01170c060c0`。新楼以 [Overture 2026-12-16.0 分片 00464](https://stac.overturemaps.org/2026-12-16.0/buildings/building/00464/00464.json) 中 [Shi 等人](https://doi.org/10.5281/zenodo.8174931)的地物和 [CMAB v2](https://doi.org/10.6084/m9.figshare.27992417.v2) 补足稀疏区。数据与既有建筑表沿用 ODbL 1.0，来源署名与许可证见 `tools/chengdu/footprints.md` 和 `footprintCredits`。
* 采用既有世界投影 `x=(lon-104.073)*95540`、`z=(30.5425-lat)*109600`。CMAB 屋顶先从 Web Mercator 转回经纬度，匹配时要求交并比至少 0.38，共有面积至少为较小地块的 62%，面积比 0.47 至 2.12，优先选择重合度高的轮廓。楼体几何按游戏门窗、碰撞与道路尺度简化。与生效路段边缘至少留 4 米，另行避让既有楼体、水面、公园和中庭。
* 两个商办体量依据 [承建方](https://hxss.com.cn/newsshow/2969.html)、[幕墙项目](https://www.chimsen.com/cn/case/details/post-97.html)、[建筑设计资料](https://www.archiposition.com/items/20230621101543)的 OPPO 第二运营基地，按塔楼 206 米 42 层、商业体 57.2 米 11 层还原。5 个楼体采用 OSM 标注层数，187 个使用匹配模型楼高，其余 1,850 个依据用地、轮廓面积、地区与固定种子估算。双简路的农户以一至三层为主，仓房用低矮大跨度体量。楼高为相对平原的游戏高度，模型值不代表现场测量。
* [蓝润置地广场](https://www.amap.com/place/B0FFGFXX15)、[三利·云锦](https://www.amap.com/place/B001C8NQHP)、[会龙公园](https://www.amap.com/place/B0FFF00E2M)、[四川天府新区管委会](https://www.amap.com/place/B0FFH4SYCD)、[怡丰新城](https://www.amap.com/place/B001C802W2)、[中德英伦世邦 F 区](https://www.amap.com/place/B0FFH8EVOD)和[双简路田园项目](https://tianyuandongfang.com/index/title/index.html?id=89&type=9)用于交叉核对区位和风貌。怡丰在天府大道东侧，会龙公园在大道西侧并临锦江。天府大道西侧旧赛道接引坡道以外的原有城市建筑保留。
* [天府大道骑行 00:05–01:30](https://www.bilibili.com/video/BV1hK4y137Gs/)、[南延段 11:08](https://www.bilibili.com/video/BV16c411G7X3/?t=668) 和 [18:53 的路旁街景](https://www.bilibili.com/video/BV1hyjmz1E2U/?t=1133)由同组实看，参考草带、辅道与乔木的相对尺度。没有用视频猜测具体楼高、复刻商户，未拷贝地图、原片或第三方美术。
* 在 `z<1880` 的手工城市区，按 [OSM w656711482](https://www.openstreetmap.org/way/656711482) 的折线轮廓拼接主楼和两翼，取 CMAB 137970 约 22 米，五层为估算。参考公开照片创作浅色围墙、铜金立体字、环形车道、花坛、树干涂白和弧形林间步道。局部路径、树位和办公楼立面均为推定，办公楼未设访客室内。

## 复现和回归

1. 将上面的同批次原始数据放在工程外的临时目录。以 `tools/chengdu/footprints_osm.py` 提取 `features.ndjson.gz`。另准备 Overture 同区裁剪的 `east-464.parquet` 和 CMAB `processed_chengdu20230308.shp` 配套文件。Python 依赖与原测绘工具一致，另需 pyshp 和 pyarrow。
2. 用 `node tools/chengdu/footprints_survey.mjs <目录>/playable.json` 和 `node tools/chengdu/reclaimed-survey.mjs <目录>` 提取游玩区与实际生效路段。用 `python -B tools/chengdu/reclaimed.py <目录> <目录>/candidate.js` 生成候选增量表及外置的 `audit.jsonl`。每条审计记录含来源 ID、轮廓、层数与模型匹配 ID。更新来源前需对照已发布 key，核实地址兼容性后再生成房间索引。
3. 同批次、同版路网两次生成的 `src/chengdu-map/reclaimed-data.js` SHA-256 为 `4450da4c134e32c4fc2b8def81a5bd39aba7363e1007eaa10edb0225c80c44ac`。增量表合并至 85 块，不改原掩码或顺序。手工区使用独立的 `Yuanda.south`，由主城市静态破坏表维护。
4. `node --test tests/reclaimed.test.mjs` 通过 5 项。检查全部新楼的地面、屋顶、路水避让、碰撞单元、客户端和房间地址、无实体加载的大地图轮廓。每隔 31 栋抽检共 66 栋的射线、破坏面编码、倒塌碰撞和地图消隐。以天府大道旧城边界的一个连接点为起点，游戏 CDTrip 实际路网至 35 家新底商的驾车、步行和下车短途寻路全部通过。末段步行测试使用流式地块和路面碰撞，未加载动态车辆。两条真实本机 WebSocket 在三个区分别核对一栋可进入店铺的命中、累计破坏、后加入快照和修复。19:59 复核静态索引，管委会三段楼体在当时的编号为 `b1905`、`b1906`、`b1907`，两端收到一致的墙体破坏和倒塌回包，重建后均恢复 5 层。测试以实际中心坐标查找当前编号。服务器使用项目原模块，射击资格、玩家位置和时间推进由测试提供，不经过公网或真实账号。
5. `tests/reclaimed-play.mjs` 在本机构建副本中插入观察钩子，以 `SHRJY_ROAD_HOST` 指向独立 WebView2 预览宿主。测录包括三地区的大地图、空中与门前观察位，以及管委会正面和公园。每处门面沿入口依次探测 25 个点，验证门槛平顺且柜台仍有实体碰撞。

图形验收在 1280×720、质量档 3 的本机 WebView2 运行。19:49 测试构建 SHA-256 为 `70da533e176d75a05ccdff8a1c9dcf99cbed1e2690e772d99ae046e32c61c5d0`。5 个高空视角、3 组店门碰撞和 3 组地图视图均通过。管委会三段楼体、金字围墙碰撞和 160 棵范围内树木均被检出，两条车道共 72 个车宽探针没有阻挡。四组静态绘制缓冲溢出数和图形错误均为 0。
