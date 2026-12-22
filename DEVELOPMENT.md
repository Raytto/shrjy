# 客户端代码结构

## 入口与构建

[介绍页模板](hosting/home.html)与[中英文内容](hosting/home.mjs)独立于游戏加载器。调用 `homePages(version)` 得到两种语言的页面和按内容命名的静态图片。页面的「在线游玩」链接指向 `/?play=1`，与根地址的介绍页分开。主页与网页模式页共用[下载提示](hosting/pc-download.js)。

离线入口 [build.mjs](build.mjs) 读取 [VERSION](VERSION)、HTML、样式、Three.js 和游戏源码，输出可在本地打开的单文件。模块顺序见 [src/order.txt](src/order.txt)。[tools/sources.mjs](tools/sources.mjs) 在原位置展开 `@include` 标记，同一文件只能引入一次。单人游戏需要的物品、店铺与地点表由 [tools/client-inputs.mjs](tools/client-inputs.mjs) 提供，比赛和活动的共用客户端逻辑位于 [tools/solo-rules.js](tools/solo-rules.js)。

## 生成 Windows x64 版

在 Windows x64 上用 Node.js 22.13+ 执行 `node desktop/build.mjs`。需要 .NET Framework 4.8 的编译器、系统 curl 和 tar。脚本默认下载固定版本的 WebView2 SDK 并校验 SHA-256，也可用 `--sdk 本地文件.nupkg`。生成 `dist/PC`，再次构建用 `--out 新目录`。分发时保留可执行文件、两个 DLL、说明和 licenses。玩家无需 Node.js 或开发工具，详见[游玩说明](docs/windows.md)。

[网页构建器](tools/web-client.mjs)生成的游戏脚本同时用于 Windows。PC 包嵌入页面、游戏和载入图。[窗口](desktop/Game.cs)只在正式站加载联机服务，离线使用单独的本机来源。[版本检查](desktop/Packages.cs)按发布标识判断更新，校验主包长度和 SHA-256，正式替换前回读。本地包不包含账号凭据。[窗口交互](desktop/window.js)在 Online 和入场操作前核对版本，将系统内存情况交给共用画质管理器。两端共用[模式选择](src/ui/launch.js)、玩法与 WebGL 2 渲染代码。

## 从画面找到实现

| 内容 | 位置 |
| --- | --- |
| 场景初始化、逐帧更新与渲染 | [src/run.js](src/run.js) 和 [src/render](src/render/) |
| 城市道路、河岸、楼群与地图搜索 | [src/chengdu-map](src/chengdu-map/) 和 [src/city](src/city/) |
| 生活互动、比赛、小游戏 | [src/gameplay](src/gameplay/) |
| 键鼠、触屏与手柄 | [src/input](src/input/) 和 [src/controller.js](src/controller.js) |
| HUD、地图和手机操作 | [src/ui](src/ui/) 和 [src/online](src/online/) |

界面有在线模式共用的浏览器代码。单人模式可直接打开本地页面，在线街区的账号与联机服务由[网站](https://tfgta.com/)提供。
