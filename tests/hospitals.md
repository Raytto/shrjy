# 成都医院复活点核验

Online 共 15 处**游戏复活点**。原有 10 处如下，南段新增 5 处见[扩展记录](./expansion-services.md)。名称和大致方位取自公开资料，建筑、就医入口、招牌、相邻道路与落点为玩法重构。表内经纬度是 OSM 院区外接矩形中心，不能用于就医、导航或判断现实中的急诊服务。

| 号 | 游戏内名称 | 公开地址及核验链接 | OSM 院区中心（经度，纬度） | 落点偏移 |
|---:|---|---|---|---:|
| 1 | 成都高新好医生第一医院 | [公济桥路 65 号](https://rsc.sicnu.edu.cn/files/www/news/638417911954375643.pdf#page=46) | [104.0864469, 30.5640450](https://www.openstreetmap.org/way/1351590386) | 44.0 m |
| 2 | 成都市第一人民医院 | [万象北路 18 号](https://csp.ncmi.cn/WebManage/StrokeRecognition/CzdtUUDetailWeb?type=&uid=26983) | [104.0501660, 30.5923977](https://www.openstreetmap.org/way/472000013) | 26.4 m |
| 3 | 四川大学华西医院 | [国学巷 37 号](https://www.cd120.com/public/notice/recruit/99518.html?_wap=1) | [104.0581591, 30.6440559](https://www.openstreetmap.org/way/391145281) | 12.3 m |
| 4 | 四川省人民医院 | [一环路西二段 32 号](https://m.samsph.cn/location/) | [104.0363316, 30.6653408](https://www.openstreetmap.org/way/430229689) | 7.1 m |
| 5 | 成都市第二人民医院·庆云院区 | [庆云南街 10 号](https://www.cd2120.com/patient_scheduling/1/dp/189/ti/B3/) | [104.0848238, 30.6628945](https://www.openstreetmap.org/way/931936530) | 3.7 m |
| 6 | 四川现代医院·武侯院区 | [武兴一路 118 号](https://jy.cmc.edu.cn/index/index/corporationdetail.html?data=MDAwMDAwMDAwMJG6n3_Ed6imi4qQtLh5nt-KqLKvsoizpsp5u9GGrZ6ujs6WZMKGcdKLoJDStXqn1ZDPqaE) | [103.9919814, 30.6343812](https://www.openstreetmap.org/way/1107971105) | 72.0 m |
| 7 | 四川大学华西医院·锦江院区 | [锦江大道 1166 号](https://www.cd120.com/public/notice/noticeer/100810.html) | [104.1323442, 30.5939498](https://www.openstreetmap.org/way/1261571538) | 76.8 m |
| 8 | 成都市第二人民医院·龙潭院区 | [华泰路 2 号](https://www.cd2120.com/patient_scheduling/1/dp/189/ti/B3/) | [104.1629573, 30.7006079](https://www.openstreetmap.org/way/799303761) | 84.1 m |
| 9 | 成都市第六人民医院·金牛院区 | [泉水路 369 号](https://weixin.medilink-global.com.cn/web/provider/ProviderDetail?code=SC2014+++++++++&distince=&lat=30.73907500&lot=104.06485800) | [104.0549151, 30.7341773](https://www.openstreetmap.org/way/1374732828) | 80.5 m |
| 10 | 成都市龙泉驿区第一人民医院 | [董朗路 669 号](https://www.ccgp.gov.cn/cggg/dfgg/gkzb/202611/t20261105_27628442.htm) | [104.2635945, 30.5812224](https://www.openstreetmap.org/way/1010166146) | 103.3 m |

位置数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。2026-12-17 UTC 通过 Overpass 查询具名医院 `amenity=hospital`，南部补查医院、门诊、社区卫生名称。采用 `out center` 的结果，地图投影与 `tools/chengdu` 保持一致，`x = (lon - 104.073) × 95540`，`z = (30.5425 - lat) × 109600`。偏移为选址时按 0.1 m 取整的院区坐标至复活点的游戏平面距离，代表性点位覆盖游戏地图的一部分。

## 落点与复验

`hosting/online/hospitals.mjs` 记录每个落点的编号、名称、脚底坐标、面向街道的朝向以及门前步道长度参数。以院区中心为起点，分别测试地面道路两侧的开阔位置，排除车道、水面、立交、桥隧、地标、坡地和建筑占用。入口与周围能倒塌的街区住宅留出距离。门廊和楼体分开判碰，玩家能走近门前，楼体提供遮挡，保护区内的入口楼不会被炸成废墟。南段门诊楼、住院楼及连廊另有独立的破坏和碰撞。青色 H 和暖色标牌供夜间识别。

执行 `node tests/hospitals.mjs <previewHost.exe>`。本地 WebView2 客户端逐处加载街区，对门前和楼体做 2,700 次地面采样，分别从中、左、右以行人碰撞移动到路边。另验证门廊、屋顶、视线、医院分类按钮、叫车提示、退出后移除路线及日夜画面。保存截图与执行日志到任务运行目录内的 `rubble/hosp-*`。服务端死亡判定、费用与死亡后的跨端传送在联机服务测试中另验。
