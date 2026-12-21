# 四川大学三校区

三个校区均按各自位置加入地图。可搜「川大望江」「川大华西」「川大江安」，另保留「华西坝 · 钟楼」旧入口。三个校园取代表建筑群、绿地和步行轴线，周边道路、原有店面和未占用的街坊照旧。

| 地标 | 现场参照与原址 | 游戏中保留的特征 |
|---|---|---|
| 1684 望江 | [川大校方](https://www.scu.edu.cn/info/1354/2431.htm)、[明德楼](https://www.scu.edu.cn/info/2064/39956.htm)、[高德望江校区](https://ditu.amap.com/place/B001C05RRS)、[北门](https://ditu.amap.com/place/B001C7VI0C)、[北门坐标](https://www.openstreetmap.org/node/2709174914)、[明德楼轮廓](https://www.openstreetmap.org/way/515873227) | 北门牌坊到明德楼的校园轴线。主楼中部抬高、红柱、两翼低楼、灰色起翘屋面，门前 32 级可走台阶。 |
| 1685 华西，原 1622 钟楼 | [川大校方](https://www.scu.edu.cn/info/1355/2433.htm)、[钟楼](https://www.scu.edu.cn/info/2064/39957.htm)、[合德堂](https://www.scu.edu.cn/info/1207/41393.htm)、[高德校门](https://ditu.amap.com/place/B001C7VI0A)、[钟楼位置](https://www.openstreetmap.org/way/1158115324) | 一座四面带动态钟盘的钟楼，红墙、穿行拱门、灰瓦屋顶、荷花池与华西坝历史建筑群。旧钟楼图钉与校区定位共用楼体，地标文字错开。 |
| 1686 江安 | [川大校方](https://www.scu.edu.cn/info/1356/2435.htm)、[长桥](https://gxjd.scu.edu.cn/wap/content/view/id/3941.html)、[高德地图](https://ditu.amap.com/place/B0FFF4NFLF)、[高德公开照片](https://aos-comment.amap.com/B0FFF4NFLF/comment/ce4b01f582221b226afdbe741dba1738_2048_2048_80.jpg)、[图书馆](https://www.openstreetmap.org/way/599647565)、[广场](https://www.openstreetmap.org/way/920925179)、[第一教学楼](https://www.openstreetmap.org/way/604436540) | 玻璃图书馆、入口花台与踏步、知识广场、第一教学楼四翼、长桥双向步道。桥中间是绿化带，两侧有栏杆，河面上保持通行高度。 |

地图参考 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，[四川省提取来源](https://download.geofabrik.de/asia/china/sichuan.html)。建筑中心与朝向使用工程中的 CDData WGS84 平面投影。以明德楼、钟楼、图书馆为原点的平面坐标分别取 (294.8, -10116.9)、(-587.1, -10884.1)、(-7206.3, -1859.7)。长桥所在河段另设局部原点，导引通过人行专用边连接。图书馆外弧形道路按校园环路实测线形衔接旧路，保留机动车独立绕行。

## 还原范围

- 以馆舍轮廓、照片里的构件比例和视觉特征重新建模。屋面曲线、钟楼高度、台阶、细部开间、长桥坡度和树丛为游戏推定。高度按本地图地面标高取值。荷花池是校园装饰水面。
- 地面路径、外阶和长桥可走。教学楼和图书馆为有屋面与外墙碰撞的外观模型，未开放完整室内或校内所有楼宇。
- 只移除四个被建筑或台阶覆盖的旧通用楼位。生成式街坊先沿用旧种子，再按旋转后的相交范围避让。远近模型按片加载，建筑与细节零件跟随相应破坏单元。
- 新增文件 `src/chengdu-map/places-campus-scu*.js`，道路衔接见 `campus-roads.js` 和 `itinerary.js`。地标 1684 至 1686，破坏地块 a8501–02、a8601–08、a8701–06。

## 本机验收

- `node tests/campus-scu.mjs --registered` 使用实际解析出的场景和道路。16 块楼体的阻挡、倒塌、恢复均通过。21612 次地面采样，999 个屋面垂直射线样本，2604 个新增道路通行样本，附近旧店 59 家无替换。检测三校步行和车辆路径、江安长桥行人边、清水河西源大道接线与近远景。四个川大模型文件合计 gzip 12818 字节。
- `node tests/campus-scu-views.mjs <previewHost.exe>` 使用本地打包页与 WebView2，1280×740，另用 `--touch` 模拟 852×393 触屏。D4 到望江、旧钟楼、华西、江安路线约为 11681、11856、11902、10160 米。两种尺寸全部精确落在预定点，均无阻挡、无落水。
- 桌面场景沿北门和明德楼台阶、钟楼拱门、图书馆和长桥双侧取样。桥两侧各取 2803 段，分别跨越 258 与 259 个水面样本，无掉落。此项按实际场景碰撞逐点验证。程序控制镜头留存 `mingde`、`gate`、`clock`、`west`、`hede`、`library`、`river`、`bridge`。到达截图 `arrival-1684` 等使用游戏相机。未实测手机硬件和公网。
- `--touch --keys --atlas` 从地图搜索川大望江、华西坝钟楼、川大华西、川大江安，经首条结果和旅行按钮到达。按键事件从三个校区落点往返明德楼平台、钟楼拱门和图书馆前台阶。分别运行 1810、1031、821 游戏步，最高到 5.44、0.04、1.08 米。望江直线穿行校内道路的静态探针 116 段畅通，返程时客运电三轮停在当地约 (275.79, -10155.60)，由西侧步道绕回原点。未关闭车流。
