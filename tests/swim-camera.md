# 游泳、潜水与水面登艇

**双视角划水 · 松手悬停 · 扶岸上陆 · 水面登艇**

## 手动体验

在软件园南面的锦江走入水中，推摇杆或按 W 游向河心。按住下潜约半秒，再松手环顾鱼群。抬头能看到水面透光，换第三人称向河床俯视时，跟随镜头仍留在水下。潜深以角色双眼所在高度为准，切镜头不会改变读数。

| 动作 | 键鼠 | 触屏 | 标准手柄 |
| --- | --- | --- | --- |
| 游动和转向 | WASD 和鼠标，按住 Shift 加速 | 左摇杆控制速度，右侧拖动转头 | 左右摇杆，A 加速 |
| 下潜 | C | 按住下潜 | B |
| 上浮、近岸攀上低岸 | 朝岸边移动，按住空格 | 推向岸边，按住上浮 | 推向岸边，按住 X |
| 第一、第三人称切换 | X | 右上视角键 | 按下右摇杆 R3 |
| 上艇 | F | 点上艇 | Y |

松开垂直控制后会保持当前高度。水流仍可带动角色，遇浅滩时河床会限制下潜。潜得太深时先上浮，再从船侧登上停泊的船。上艇后可切换船上与跟船视角。游泳没有额外的氧气消耗、倒计时、扣血或奖励，沿用原来的战斗与鱼群规则。

动作和镜头参考同机《深海挑战》的划臂节奏和水线切换，沿用本作的模型、服装与地形碰撞。休息时以双手小幅拨水，向前游时交替划臂、转肩换气并打腿。水面有划水声和涟漪，水下能看到气泡、折射光与河床焦散。现有联机姿态位可传递游泳状态，远端按速度估计动作节奏。

## 复跑

在游戏目录使用当前 [离屏宿主](../tools/film/README.md) 编译出的 Windows WebView2 预览程序，须支持 `:viewport`。下面的 `sizerHost.exe` 是本机该程序的文件名。运行 `all` 和 `en` 时会分别在 `CWW_JOB_RUNTIME/swim/swim-*` 下生成暂存游戏、步骤、截图、宿主日志和 `report.json`。工作目录没有该环境变量时，脚本使用系统临时目录。构建散列取自注入用例前的本机单人包。

```powershell
$hostPath = Join-Path $env:CWW_JOB_RUNTIME 'host/sizerHost.exe'
node --test tests/swim-motion.test.mjs tests/build.test.mjs tests/driver-beacon.test.mjs tests/cake-art.test.mjs tests/shore-audio.test.mjs tests/motor-motion.test.mjs tests/jinjiang-controls.test.mjs
node tests/swim-camera.mjs $hostPath all
node tests/swim-camera.mjs $hostPath en
node tests/swim-camera.mjs $hostPath 4
node tests/run.mjs --host $hostPath water jinjiang slopes camera controls gait gamepad yuandadam comfort
node tests/expansion-map.mjs $hostPath atlasTravel swimBanks
```

- `swim-motion` 用 30、40、60、90 和 120 Hz 步长检查短按下潜、悬停、触底、浅水转深水、连续点按上浮防误飞和水面起伏。另测滑行、不同泳速与远近角色的肩臂轨迹。
- `all` 依次检查 1366×768 中文键鼠、844×390 和 360×780 中文触屏、740×360 英文触屏、320×524 中文触屏。可单独传 0 到 4 选择其中一档。`en` 单独跑 1280×720 英文键鼠。
- 每个尺寸从锦江 `(-89,349)` 起游，依次经过水面、下潜、悬停转向、仰视、第三人称游动、俯视、触底、上浮与水面跟随。最后一档额外从 `(-119,300)` 向北攀岸，然后从停泊船侧方 9.6 米处游到船边，检查登艇和视角切换。标准手柄用例独立进入街区。
- 脚本在本机 WebView2 内注入测试起点、时间和天气，向实际游戏控制器发送键盘事件、指针事件和模拟标准手柄输入。触控按钮会用页面命中测试确认可点，另测丢失触点后是否停止下潜。测试关闭声音，无法据此判断听感。屏幕尺寸和输入的模拟不能代替实体手机、手柄或公网联机测试。

## 本机记录

2026-12-19 至 20 日，开发构建仍显示 V2.8.1。各轮按当时工作树独立构建，下列目录均相对于本任务的 runtime。

| 记录 | 结果 |
| --- | --- |
| `swim/swim-locale.log` | 游泳、江船及相关构建、音频、驾驶与手柄切换语言等 38 个测试通过 |
| `swim/water-second.log` | 本机构建 `82e6dcd5c31f9738`，水域、镜头、输入、大坝等 9 个场景共 1921 项通过 |
| `swim/shore-second.log` | 地图落点与水岸检查共 155 项通过，涵盖南湖、麓湖、天府公园、兴隆湖湿地、兴隆湖和南湾三处岸线 |
| `swim/swim-JbYLqe/` | 本机构建 `dbfcc1a1c66355c4`，五档尺寸共 50 个观测点通过 |
| `swim/swim-oWujZO/`、`swim/swim-miOjOZ/` | 本机构建 `bfc2d3759cdecd02`，五档尺寸 50 项及英文键鼠 14 项通过，英文船名、潜深、触屏按钮和标准手柄深水登艇限制均已校验 |
| `swim/swim-KJO2RF/`、`swim/swim-ucbkvq/` | 本机构建 `f43d092c43b3be49`，1280×720 英文和 320×524 中文各 14 项通过，首次上船和持续驾驶提示均使用船艇专用的手柄按键 |

在 844×390 的 `844-bed-view.png`，镜头位于水下 0.46 米，玩家眼睛位于水下 2.43 米，界面只显示「潜深 2.4 m」。同目录可对照 `1366-hover.png`、`844-ceiling.png`、`844-crawl.png` 和 `320-dive.png`。这轮 320×524 上岸的水陆切换帧，眼高变动 0.131 米，触屏游近私人游艇的位移约 5.91 米，后续截图为 `approach.png`、`board.png` 和 `boat-follow.png`。

后续手柄专项中，深潜到船边按 Y 保持水中状态并提示「先浮到水面再登船」。按 X 到水面后提示「Y 上艇　锦江快艇」，按 Y 实际登上快艇。按住 RT 并偏转左摇杆后船速达 13.45 米/秒，航向变化约 6.3°。按住 A 约 0.75 秒后船速降至 0.115 米/秒，随后 LT 倒航至 −5.61 米/秒，再次减速后按 Y 下船。读数在两份 `report.json` 最后一条 `pad-control`，其中 `info` 为首条提示，`prompt.txt` 为常驻操作栏。
