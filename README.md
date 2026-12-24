# 天府 GTA · Tianfu GTA

**成都开放街区 · 自由探索 · 城市竞速 · 物理破坏 · 单人与联机**

[进入游戏](https://tfgta.com/) · [Windows 版](docs/windows.md) · [游玩指南](docs/play.md) · [驾驶与赛道](驾驶与赛道指南.md) · [版本沿革](HISTORY.md)

[![天府 GTA 实机宣传片](docs/media/trailer-poster.jpg)](docs/media/trailer.mp4)

点封面查看文件，或[下载 63 秒实机宣传片](https://github.com/Raytto/shrjy/raw/refs/heads/main/docs/media/trailer.mp4)（MP4，约 12 MB）。片中有骑龙、赛车、搓麻将、打怪和全城破坏。[素材来源与授权](docs/media/README.md)

从天府软件园 D4 出发，沿天府大道开车进城，换乘地铁去公园逛逛，或者骑龙从空中俯瞰街区。成都的道路、水系和地标构成了这座城市。建筑内部、地形比例和车辆按游戏需要做了调整。

[天府 GTA 主页](https://tfgta.com/)可以先看实景截图。点「在线游玩」后才加载游戏，在浏览器里可以选 Online 或单人爽打。在 Windows 电脑上点「PC版下载」可取得 Windows x64 安装包。

Windows 版沿用网页的 Online 与单人爽打，支持离线进入单人模式。联网前会检查版本并更新游戏内容，需要 Microsoft Edge WebView2 运行时。已有整包的玩家解压后打开「天府GTA.exe」。从源码生成整包请看[客户端构建说明](DEVELOPMENT.md)。

## 可以去哪里

- **人民公园。** 约朋友按顺序坐上同一趟过山车。下车到草坪找蓝猫和金毛，试试用精灵球带走一只，或捡起亮着光圈的飞盘和小狗玩。
- **软件园西门。** 从 D4 到天府大道，换一辆车，沿着河道探索附近几条街。打开地图，搜索一个地点即可查看路线。
- **城南街区。** 往西逛大源，向南过华龙大桥去华阳。中德英伦联邦 A 区有石拱门和钟楼。到人民公园鹤鸣茶社或天府三街浣溪茶府，按 E 躺下采耳，戴耳机听师傅换到另一侧。
- **文庙前街。** 地图搜「四中」，沿红石坡道进门。校门外能买四中校服。中午去主楼听吼楼，看中庭的纸页雨。转角楼前能打羽毛球，穿过架空层就能去后院找文翁讲堂。
- **赛道和江面。** 在乐狗、十陵开卡丁车，跑龙泉山、天府国际赛道和二环街头赛，或到锦江开快艇。比赛支持电脑对手。
- **街头巷尾。** 在人民公园和桂溪公园摸猫狗、扔飞盘，沿街找糖画、搅搅糖和火锅。拿出手机叫车、接单、预约改装或查看附近美食。

## 从源码运行

使用 Node.js 22.13 或更高版本。构建单人版只需 Node.js 内置模块。

```sh
node build.mjs
```

双击生成的 `dist/守护软件园.html` 即可开始。浏览器需要支持 WebGL 2 和 DecompressionStream。离线版包含所需的脚本、美术和音效，关闭页面后本局进度结束。在线街区可从[游戏网站](https://tfgta.com/)或 Windows 版进入。

| 操作 | 键鼠 |
| --- | --- |
| 移动和慢走 | WASD 默认跑步，按住 Shift 慢走 |
| 附近互动 | 按现场提示使用 E、F、R、T、G |
| 地图和手机 | M 打开地图，P 拿出手机 |
| 暂停或返回 | Esc |

支持中英文、触屏和手柄。单人模式可以在手机设置里快进时间。网站提示更新时，选「继续玩」保留这局，选「立即更新」重新载入。

## 开发与资料

- [代码结构](DEVELOPMENT.md) · [参与开发](CONTRIBUTING.md)
- [地图分区](MAP_AREAS.md) · [城市地标](CHENGDU_LANDMARKS.md) · [沿街商铺](STOREFRONTS.md) · [界面规范](UI-GUIDE.md)
- [数据说明](PRIVACY.md) · [代码许可](LICENSE) · [Three.js](vendor/three.LICENSE) · [音效授权](AUDIO.md)

地图数据包含 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) 的作品，衍生数据库按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。有关地图的其他许可和可读数据导出，见[路网与地形](tools/chengdu/README.md)和[建筑轮廓与高度](tools/chengdu/footprints.md)。
