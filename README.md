# 守护软件园 · Wreck Chengdu

**成都开放街区 · 自由探索 · 城市竞速 · 物理破坏 · 多人联机**

[进入游戏](https://tfgta.com/) · [游玩指南](docs/play.md) · [驾驶与赛道](驾驶与赛道指南.md) · [版本沿革](HISTORY.md)

从天府软件园 D4 出发，沿天府大道开车进城，换乘地铁去公园逛逛，或者骑龙从空中俯瞰街区。成都的道路、水系和地标构成了这座城市。建筑内部、地形比例和车辆按游戏需要做了调整。

## 可以去哪里

- **文庙前街。** 地图搜「四中」，沿红石坡道进门。中午去主楼听吼楼，看中庭的纸页雨。转角楼前能打羽毛球，穿过架空层就能去后院找文翁讲堂。
- **赛道和江面。** 在乐狗、十陵开卡丁车，跑龙泉山、天府国际赛道和二环街头赛，或到锦江开快艇。比赛支持电脑对手。
- **街头巷尾。** 在人民公园和桂溪公园摸猫狗、扔飞盘，沿街找糖画、搅搅糖和火锅。拿出手机叫车、接单、预约改装或查看附近美食。

## 从源码运行

使用 Node.js 22.13 或更高版本。构建单人版只需 Node.js 内置模块。

```sh
node build.mjs
```

双击生成的 `dist/守护软件园.html` 即可开始。浏览器需要支持 WebGL 2 和 DecompressionStream。离线版包含所需的脚本、美术和音效，关闭页面后本局进度结束。联机街区和战场可在[网站](https://tfgta.com/)体验。

| 操作 | 键鼠 |
| --- | --- |
| 移动和奔跑 | WASD，按住 Shift 奔跑 |
| 附近互动 | 按现场提示使用 E、F、R、T、G |
| 地图和手机 | M 打开地图，P 拿出手机 |
| 暂停或返回 | Esc |

支持中英文、触屏和手柄。单人模式可以在手机设置里快进时间。网站提示更新时，选「继续玩」保留这局，选「立即更新」重新载入。

## 开发与资料

- [代码结构](DEVELOPMENT.md) · [参与开发](CONTRIBUTING.md) · [自动化测试](tests/README.md) · [自建网站](docs/hosting.md)
- [地图分区](MAP_AREAS.md) · [城市地标](CHENGDU_LANDMARKS.md) · [沿街商铺](STOREFRONTS.md) · [界面规范](UI-GUIDE.md)
- [数据说明](PRIVACY.md) · [代码许可](LICENSE) · [Three.js](vendor/three.LICENSE) · [音效授权](AUDIO.md)

地图数据包含 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 的作品，衍生数据库按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。有关地图的其他许可和可读数据导出，见[路网与地形](tools/chengdu/README.md)和[建筑轮廓与高度](tools/chengdu/footprints.md)。
