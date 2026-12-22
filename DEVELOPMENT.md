# 客户端代码结构

## 入口与构建

离线入口 [build.mjs](build.mjs) 读取 [VERSION](VERSION)、HTML、样式、Three.js 和游戏源码，输出可在本地打开的单文件。模块顺序见 [src/order.txt](src/order.txt)。[tools/sources.mjs](tools/sources.mjs) 在原位置展开 `@include` 标记，同一文件只能引入一次。单人游戏需要的物品、店铺与地点表由 [tools/client-inputs.mjs](tools/client-inputs.mjs) 提供，比赛和活动的共用客户端逻辑位于 [tools/solo-rules.js](tools/solo-rules.js)。

## 生成 Windows x64 版

在 Windows x64 项目根目录，用 Node.js 22.13 或更高版本依次执行以下命令。

```sh
npm ci --ignore-scripts --prefix desktop
node desktop/build.mjs
```

[构建脚本](desktop/build.mjs)先验证离线单文件，再接入桌面菜单、窗口和存档。默认下载并校验指定版本的 Electron。如已有同一版本的 Windows x64 运行包，可用 `--runtime 文件路径`。默认输出为 `dist/Windows`，再次构建用 `--out 新目录`。保留整个目录，运行其中的「守护软件园.exe」，玩家端无需安装 Node.js。操作与存档位置见[游玩说明](docs/windows.md)。

## 从画面找到实现

| 内容 | 位置 |
| --- | --- |
| 场景初始化、逐帧更新与渲染 | [src/run.js](src/run.js) 和 [src/render](src/render/) |
| 城市道路、河岸、楼群与地图搜索 | [src/chengdu-map](src/chengdu-map/) 和 [src/city](src/city/) |
| 生活互动、比赛、小游戏 | [src/gameplay](src/gameplay/) |
| 键鼠、触屏与手柄 | [src/input](src/input/) 和 [src/controller.js](src/controller.js) |
| HUD、地图和手机操作 | [src/ui](src/ui/) 和 [src/online](src/online/) |

界面有在线模式共用的浏览器代码。单人模式可直接打开本地页面，在线街区的账号与联机服务由[网站](https://tfgta.com/)提供。
