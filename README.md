# 守护软件园

**成都开放街区 · 骑龙飞行 · 山路竞速 · 可破坏建筑 · 单人和联机**

[进入游戏](https://tfgta.com/) · [3.4 游玩指南](docs/play.md) · [驾驶与赛道](驾驶与赛道指南.md) · [数据说明](PRIVACY.md) · [版本沿革](HISTORY.md)

从天府软件园 D4 出发，开车驶上二环，沿锦江换快艇，或骑龙越过市中心。这里的成都由道路、水系、楼体和可互动的街景组成。地形比例、建筑内部与虚构载具均为玩法做了调整。

## 3.4 城市生活

- **走进四中。** 地图搜「四中」，穿过红门，从操场看主楼。中午上楼看吼楼和纸页雨，到转角楼前打羽毛球，再去后院找文翁讲堂。清水河校区有银杏大道和主楼，蜀华分校也有独立地点。
- **开车或开船。** 龙泉山双向山路、软件园乐狗卡丁车、十陵卡丁车、成都天府国际赛道、二环东南和西南两段街头赛，以及三段锦江快艇赛。报名点可等其他玩家，空位由电脑对手补足。
- **在街区生活。** 按 P 看手机，左右划页。「我的载具」可以预约改装，「饿了爸」能找附近美食。试试糖画、搅搅糖和涮火锅。
- **摸摸猫狗。** 在人民公园、桂溪公园等处走近猫狗，按头顶提示摸摸它，抱着的和背包里的也能摸。主人在旁边时，通常按 E 搭话、F 摸头。脚边正好有飞盘时，轻按摸头、长按捡盘。
- **边走边加载。** 远处住宅只保留外形，按需准备室内、近景和碰撞。网站支持旧版增量更新、可选的玩家互助下载和缺片回源。

## 运行

安装 Node.js 22.13 或更新版本，在仓库根目录运行下列命令。构建使用 Node.js 内置模块。

```powershell
node build.mjs
```

双击 `dist/守护软件园.html` 即可在支持 WebGL 2 和 DecompressionStream 的新版浏览器中游玩。离线版把脚本、字体、图片和音频资源一并打包，不连接服务器，也不跨页面保存进度。旁边的 `.pp-agent.json` 供阅读器核验文件。

## 控制与模式

键鼠使用 WASD 移动，按住 Shift 奔跑，M 打开地图，P 使用手机，Esc 返回或暂停。靠近目标后，按屏幕提示互动或上下车。第一项用 E，其他选项依次用 F、R、T、G。可切换中英文、第一和第三人称，也可使用触屏或手柄。单人模式可自由漫游、打卡和挑战。在手机的「设置」里滑动小时和分钟就能快进，选更早的时刻会到次日。网站提供联机街区与战场，离线模式无需注册。

## 开发与验证

协作开发时，先看[功能目录与协作指南](DEVELOPMENT.md)。用 `node tools/locate.mjs d4Window` 查函数声明和引用它的入口，也可粘贴网站主脚本报错行号。日常修改只动对应功能文件，构建时统一展开，网站仍加载一个游戏主脚本。

`src/order.txt` 定义脚本顺序。`VERSION` 驱动加载页和 HUD，`vendor` 保存打包依赖。发布前先运行构建测试与场景回归。完整回归推荐 Node.js 24。

```powershell
npm ci --ignore-scripts --prefix hosting/online
node --test tests/build.test.mjs tests/sources.test.mjs tests/cddata.test.mjs tests/cdplaces.test.mjs tests/update-notice.test.mjs tests/mahjong-rules.mjs tests/doudizhu-rules.mjs
python -B tests/site.py
node tests/run.mjs --build-only
```

实景测试用 Windows WebView2，含车辆、楼层、碰撞、镜头、掉落与背包的检查，详见 [回归测试](tests/README.md)。[离屏宿主](tools/film/README.md) 和 [音频制作工具](tools/music/README.md) 独立于游戏。

## 网站版

配置方法见[自建网站](docs/hosting.md)和[参与开发](CONTRIBUTING.md)。

`node build-hosted.mjs dist/site` 生成网站文件与服务脚本，不会自行发布。网站入口每次打开检查构建标识，脚本与背景按内容指纹命名。发布时先备齐新资源，再切换入口，保留旧指纹文件供已打开的页面使用。变更构建时加载页提示正在升级，未改动的资源可用浏览器缓存。加载图先显示小预览，再载入清晰版。下载进度显示至 0.001 MB。

Online 维护时，保留浏览器页即可看到预计恢复时间。每 5 分钟自动顺延，确认服务恢复后可点「刷新并重新进入」。

已经开局的玩家收到「游戏有更新」提示时，游戏会暂停。选择「继续玩」或按 Esc 可保留本局进度，同一页面不会再提醒同一个补丁。选择「立即更新」后，站点会先复查版本，再重新载入游戏，**本局进度会重置**。如果复查失败，仍可继续玩。正在填写反馈时，提示会等到退出反馈页再出现。

在线提示需要一并部署新版入口、网站脚本和 `hosting/visits.py`，并在反向代理上保留 `X-Park-Build` 响应头。前台页面通常通过约 15 秒一次的访问心跳发现更新。无心跳时，页面通过 `HEAD /` 检查，不下载游戏，不新增访问记录。版本号未变但游戏内容改动也会提示。只调整差量包组合不会提示。首次部署此功能前已打开的旧页面，需要重新进入一次才能接收以后的更新提示。离线文件不进行网站检查。

如需增量更新，在输出路径后追加前几版的未压缩脚本路径，例如 `node build-hosted.mjs dist/site ../previous/web/city-xxxx.js`。构建器生成差量文件，浏览器只用已缓存的旧版还原。缺少缓存、差量下载失败或整包摘要不符时会下载完整版本。

网站访问统计由 `hosting` 下的服务处理。站点运维时让记录数据库留在非公开目录，测试访问使用 `?qa=1`，避免将回归流量计入正常访问。

联机账号、相册、留言和分片互助的数据处理见[数据说明](PRIVACY.md)。

## 项目资料

[城市数据与许可](tools/chengdu/README.md) · [地图分区](MAP_AREAS.md) · [沿街商铺](STOREFRONTS.md) · [地标](CHENGDU_LANDMARKS.md) · [音频授权](AUDIO.md) · [界面规范](UI-GUIDE.md) · [许可](LICENSE)

路网、站点及水系 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，衍生数据库采用 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。其他数据的来源与使用边界见[建筑说明](tools/chengdu/footprints.md)。
