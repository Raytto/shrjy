# 代码结构

## 从入口找到实现

[脚本顺序](src/order.txt) 决定了游戏中各段代码的执行顺序。[构建器](build.mjs) 组装界面、脚本与资源。[源码装配](tools/sources.mjs) 在原位置展开 `@include`，子文件能访问插入点的局部变量。修改声明顺序、作用域或换行格式后，重新跑构建测试。

```sh
node tools/locate.mjs d4Window
node tools/locate.mjs "投篮"
node tools/locate.mjs "#teaTiles"
```

定位器支持函数名、文件名和脚本报错位置。要查某次报错，先确认手里的文件与浏览器载入的版本相同。

| 功能 | 入口 | 修改后检查 |
| --- | --- | --- |
| 地图与碰撞 | [城区](src/city/)、[地点](src/chengdu-map/)、[地标一致性](tests/avenue-map.mjs) | 门口、桥头、楼梯和站台能到达，传送落点有地面 |
| 城市生活 | [街头活动](src/gameplay/street-play/)、[宠物](src/gameplay/city-life/pets.js) | 目标变动时，画面提示、操作键和触屏选项一致 |
| 驾驶 | [车辆](src/vehicles/)、[行驶物理](src/vehicles/dynamics.js) | 干湿路面、制动、接地点与上下车 |
| 操作与显示 | [输入](src/input/)、[界面](src/ui/)、[操作规范](UI-GUIDE.md) | 触屏横竖屏、手柄、焦点和双语文本 |
| 街区与战场 | [联机入口](src/online.js)、[服务端](hosting/online/) | 断线恢复、并发结算和重复操作 |
| 场景破坏 | [伤害参数](hosting/online/scene-damage.mjs)、[破坏同步](hosting/online/rubble.mjs) | 命中、倒塌、保护区和修复后碰撞 |

## 运行时

- [离线构建](build.mjs) 把游戏打成可独立运行的 HTML。[网站构建](build-hosted.mjs) 生成入口、带指纹的静态文件和服务端文件。构建会检查版本与资源完整性。
- 离线版和网站共用游戏源文件。部分物品、载具和场景表在构建时从服务模块提取。服务端初始化逻辑不应进入浏览器。
- 地图中正 X 指向东，正 Z 指向南。游戏坐标见[地图分区](MAP_AREAS.md)，经纬度换算见[路网与地形](tools/chengdu/README.md)。游戏沿用既有地点、物品和道路编号，以便读取历史状态。
- 服务端决定资格、交易与结算。验证在线动作时同时看两个客户端和重连后的状态，尤其注意同一次交互的确认、取消与重试。

具体命令见[测试说明](tests/README.md)，联机依赖与配置见[自建网站](docs/hosting.md)。
