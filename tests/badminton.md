# 四中羽毛球

**实景十四片场地 · 左右移动 · 绿圈挥拍 · 先得五分**

从石室中学文庙校区主楼向西北走，到转角楼旁的蓝色球场。三列两排共六片。跑道内另有两排共八片红场。走到任一侧底线附近即可看到场号和「打羽毛球」按钮。网柱和网体共用校区实景的破坏对象，损坏会中断对打，修复后可重进。

| 操作 | 键鼠 | 触屏 | 手柄 |
| --- | --- | --- | --- |
| 入场 | E | 点场边提示 | 方向键右 |
| 横向移动 | A、D 或左右方向键 | 按住左右按钮 | 左摇杆 |
| 发球与回球 | 空格、点击或向上划 | 挥拍键或上划 | A |
| 重开 | R | 重开 | X |
| 离场 | Esc | 退出 | B |

前后脚步自动跟进。接球圈缩小变绿时挥拍，距离太远会提示移动方向。斜上划或移动中出手可改变方向。球下网或出界时对方得分，场内首次落地时由击球方得分。得分方发下一球。个人探索和 Online 都是本机与球友练习，不发送网球匹配请求，不产生费用、奖励或背包变化。

## 工程接口

- [蓝场](../src/chengdu-map/places-schools-garden.js)和[红场](../src/chengdu-map/places-schools-sports.js)共用同一套球网碰撞体生成函数。`Tennis.badminton.wire` 通过[街头互动](../src/streetPlay.js)在每次街区开始时登记 `shuttle-1` 至 `shuttle-14`。以当前 `CDPlaces` 模型的角度和位置计算，不依赖旧存档的破坏编号。
- [球类入口](../src/tennis.js)复用现有 3D 街区和记分界面。`Tennis.state()?.badminton` 为真表示正在打羽毛球，`gate` 沿用 `tennis`。`Tennis.state().s` 中 `phase` 会出现 `ready`、`live`、`point` 或 `over`，`hits` 是本轮拍数，`score` 两项按玩家、球友排列。
- [规则](../src/gameplay/badminton-rules.js)按阻力和重力计算飞行，检查过网高度、落点与接球范围。[场地与动作](../src/gameplay/badminton.js)绘制球友、拍线、羽裙与球头。`Tennis.badminton.cue(s)` 返回当前来球的接球提示，`close && reachable` 对应绿圈，`delta` 的正负表示向右或向左。

## 回归与实机取景

从工程根目录运行，准备好 [Windows 离屏宿主](../tools/film/README.md)。先用 `node --test tests/badminton.test.mjs` 跑场地和动作单测，再用以下命令抓取游戏画面。传入绝对路径即可复验已构建的 HTML，省略末尾两个参数使用当前源码包。

~~~powershell
node tests/badminton-play.mjs $previewHost "--html=$html" "--sha256=$sha256"
~~~

[实机脚本](badminton-play.mjs)只向独立测试页加入控制函数，校验原文件摘要和游戏内版本。控制台打印输出目录。`entry.png` 记录场边提示，`serve.png`、`cue.png`、`return.png` 对应发球、绿圈与第三拍，`match.png` 是整局结果，`walk.png` 校验退出后恢复行走。另测 740 × 360 英文触屏和按钮命中。查看 `report.json` 的 `gl`、`size`、`rallies`、`returns`，并检查 `host.log` 没有错误。桌面帧为 1920 × 1080。

录制可以沿用脚本内的 `courtLab`。用 `prepare()` 初始化离屏环境，`approach(4,1)` 安排四号场的初始站位，镜头朝向球网和教学楼。若已从街区走到场边，跳过这两步，等待当前场的互动提示出现。

1. 录下场号与 E 键提示。向窗口派发 `KeyE` 按下与松开，确认出现 `#tcGames` 和发球提示。
2. 在手动驱动的离屏环境中，每帧调用 `courtLab.frame(1/60,true)`，再用宿主采集一帧。它只依据可见提示模拟方向键和空格，由 `Tennis.step` 推进正常球类逻辑。实时播放且游戏已自动更新时，避免额外推进一轮逻辑。
3. 保留接球圈转绿、拍面接触与球头反向飞行的连续画面。核对 `hits` 从 2 变为 3、`returns` 增加，保留比分和控制提示。漏球后正常等待下一次发球。不要改写比分、球的位置或玩家动作。
4. 按 `Escape` 退出，确认 `!Tennis.state()` 且 `!gate`，再按 W 沿场边继续走。`aim()`、`returnShot()`、`finish()` 是省略中间画面以便做截图检查的测试辅助函数，连续实录时用逐帧方法。

[Online 回环](badminton-online.mjs)使用临时存储、测试短信和正常托管客户端。若要验证发布包，可将 `SHRJY_PACKAGE` 指向含 `web` 的构建目录，旁边保留同名追加 `.json` 的构建元数据。

~~~powershell
$env:SHRJY_QA_HOST = $qaHost
$env:SHRJY_FIXTURE = 'tests/badminton-online.mjs'
node tests/online-game.mjs custom
~~~

检查第三拍、重开、退出和登出结果。服务端核对余额、账本条数和装备版本未变，房间人数回到零。
