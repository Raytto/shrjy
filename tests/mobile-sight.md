# 手机瞄准与双指开火

**轻点锁定 · 长按拖动 · 双指开火 · 松手退出 · 保留三秒准星**

2026-12-20，成都时间。以下证据来自本机 Windows WebView2、离线游戏和隔离的回环 Online。手机平台信号由测试脚本设置。移动设备和控制器没有连接实物，未访问生产服务或玩家账号。

## 操作

- 步行时，瞄准键在左摇杆右边。轻点进入肩瞄，再点退出。锁定后可把左手移回摇杆跑动，右手负责开火。
- 按住瞄准键并拖动，手指离开按钮仍能转动镜头。右手可以同时开火。放开左手结束临时瞄准，若右手还在按开火键则保持原有开火状态。先松右手也不会打断左手。
- 只瞄准不耗弹。手机成功开火后，准星从最近一次有效射击起保留 3 秒。松开双手后这段提示不会锁住镜头缩放和射击散布。
- 打开手机、暂停、坐下、登车、切到建造或控制器等场景会清除左手状态。驾驶时沿用方向盘和踏板。鼠标右键和手柄扳机沿用原逻辑。

## 实现与边界

- `src/input/thumb-sight.js` 分开管理点按锁定和当前触点。默认阈值为位移小于 6 CSS 像素且时长小于 310 毫秒。越过阈值时按原有触屏灵敏度和 0.61 倍瞄准系数转向。最后一次位移可随抬手事件送达。取消触摸和丢失捕获均不会产生迟到的点按。
- `src/input/mobile-controls.js` 与 `src/input/pointer-lock.js` 保留开火和瞄准各自的释放顺序。转向和发射落在同一帧时先更新相机。未改变弹药消耗、伤害或联机射击协议。
- `src/layout.html`、`src/ui/styles/thumb-sight.css`、`src/orbview.js` 与 HUD 避让逻辑负责手指落点。在线步行的库存栏按可见的 10 格和手机实际边界排布，单人保留原 10 格加 3 个携带格。小横屏的手机入口与跳跃键分开，竖屏摇杆避开装备键。中文和英文显示按下状态、按钮说明与暂停页操作指南。
- `src/gameplay/city-life/caption-layout.js` 和 `src/ui/styles/citylife.css` 在准星出现时为中心留白。街头气泡和旧路人气泡共用这块避让区域。如果气泡本来会划过准星，就直接移到新位置。离开视野时仍沿用说话人所在的屏幕边缘。

## 复跑

请在工程根目录运行。下例复用本机测试目录下的临时宿主。普通离线及联机宿主须由含 `:viewport` 命令的 `tools/film/previewHost.cs` 构建，`tests/motor-wheel.mjs native build` 另行生成支持 `:touch` 的本地宿主。三个入口均只用测试副本。

```powershell
node --test tests/sight.test.mjs tests/thumb-sight.test.mjs tests/city-reactions.test.mjs tests/jinjiang-controls.test.mjs
$base = Join-Path $env:CWW_JOB_RUNTIME 'mobile-sight/host'
node tests/mobile-sight-layout.mjs (Join-Path $base 'previewHost.exe')
$env:SHRJY_QA_HOST = Join-Path $base 'qaHost.exe'
$env:SHRJY_FIXTURE = 'tests/mobile-sight.mjs'
node tests/online-game.mjs custom
node tests/online-game.mjs custom rotate
node tests/motor-wheel.mjs native build
```

将下一段的 `$native` 指向上一条命令输出的 Host 目录。每种尺寸单独启动一个临时站和房间。

```powershell
$env:SHRJY_QA_HOST = Join-Path $native 'qaHost.exe'
$env:SHRJY_FIXTURE = 'tests/mobile-sight-native.mjs'
$env:SHRJY_REAL_WAIT = '1'
foreach ($size in 'tiny','narrow','wide','small','portrait') {
    node tests/online-game.mjs custom $size
    if ($LASTEXITCODE -ne 0) { throw "Failed $size" }
}
```

## 结果

下列相对路径以此次任务的 `CWW_JOB_RUNTIME` 为根。截图、日志和隔离数据库留在该目录，未打入游戏。

### 手势与旧操作

- `sight-city.log` 记录 28 项 Node 用例通过，涵盖计时、双指松手顺序、跑跳和载具切换、场景气泡、锦江控制。手势边界覆盖 309 / 310 毫秒、5.999 / 6 像素及 2999 / 3000 毫秒。
- 首轮 `sight-controls.log` 记录 `controls occlusion gamepad padride wheelpad racedrive touch languages` 共 8 组、2,812 个检查通过。包含鼠标右键、手柄扳机、骑乘、车轮、竞速、语言和四种触屏尺寸。额外用道路驾驶脚本扩到 46 种布局、8 辆试车，见 `wheel/controls-2w3wsR/layout.json`。这些是左手手势接入时的首轮回归。后续另测了 Online 的手机、背包、装备键避让与短屏实触。

### 原生触点

`tests/mobile-sight-native.mjs` 通过 WebView2 CompositionController 的 SendPointerInput 向隐藏的临时测试窗口发送触点，未使用系统鼠标。每种尺寸均记录 40 个浏览器标为可信的触控事件，包含 3 次移动到瞄准键外。手指经过摇杆中心仍归瞄准键，不会误触冲刺。每程 5 次瞄准键按下均获得和释放捕获，两个方向的双指松手顺序分别验证。每程实际 2 发，弹匣从 8 到 6，回环房间读到两次射击及方向变化。全部退出后玩家数归零。

| 横竖屏尺寸，DPR 3 | 第二次相对第一次射击朝向变化 | 证据目录 |
|---|---|---|
| 480 × 320 | −0.148 rad | `gamecheck/qa-1cZwkx/native-tiny.json` |
| 740 × 360 | −0.148 rad | `gamecheck/qa-Lsypzd/native-small.json` |
| 867 × 585 | −0.184 rad | `gamecheck/qa-DM3jZz/native-wide.json` |
| 320 × 520 | −0.151 rad | `gamecheck/qa-HvSn4Y/native-narrow.json` |
| 393 × 852 | −0.172 rad | `gamecheck/qa-6vKssg/native-portrait.json` |

同目录 `native-尺寸代号-on.png`、`-drag.png`、`-aid.png` 对应点按锁定、越界拖动和松手后的准星。各用例按按钮尺寸的比例拖动，角度因屏幕尺寸而异。

### 离线与联机

- `mobile-sight/layout-qaB9z9/checks.json` 记录 31 个尺寸 × 2 种语言的 62 张界面。逐个检查按钮矩形、标签是否溢出、中心和四周命中、跑跳和开火点、WebGL 状态。再以 5 个视口和两套真实气泡 DOM，分别放置测试说话人，检查画外左右、回到头顶和射后提示阶段的投影，10 组均未覆盖准星或瞄准键。
- 单人脚本实测点按时 FOV 从约 64° 收至 45°，稳定在约 42°。水平和竖直拖动 103、−32 像素后，方向角增加 0.292 弧度，俯仰由 −0.056 变成 0.035 弧度，消耗 0 发。跑动、跳跃和右手发射可同时响应。上 35 号面包车后左键隐藏、方向盘与油门生效，下车无残留。切换建造和方块工具也清除了瞄准状态。
- `gamecheck/qa-nYR5xR/rotate.json` 记录 27 个尺寸 × 2 种语言的 54 次 Online 真实视口切换。针对 740 × 360 旧布局首格背包挡住瞄准键、480 × 320 手机挡住跳跃键以及竖屏装备键遮住摇杆下缘的问题，复验了瞄准键、摇杆、跳跃、开火、手机与全部 10 个背包格命中。推荐 `street-zh-740x360.png`、`street-en-480x320.png`、`street-en-320x520.png`。
- `gamecheck/qa-2zTiCO/left-sight.json`、`shots.json` 和同目录的两份 WebView2 日志保留联机实测。原有连续两次点射的准星显隐序列为「关、开、开、关」，第二次点射后 3,021 毫秒关闭。另一次左手转向时右手点射，回环服务收到方向变化 +0.431 弧度，全程仅 3 发。另验锁定保持超过 3.27 秒、长按 455 毫秒松手、打开手机和两种语言的帮助页。
- 本轮五个原生视口和两组在线脚本读取同一资源标识 `city-6c5e0da44468e794.js`。单独复看 `gamecheck/qa-2zTiCO/thumb-pair.png`、`thumb-portrait.png`、`thumb-en.png`、`thumb-help-en.png` 可检查联机状态、视野和文案。

另复跑 `tests/arena-kit-input.mjs`，修正旧测试脚本替换了启动页同名常量的问题，现只修改临时副本中 Online 的声明。119 个输入检查通过，见 `match-input-RqWFKS/output.log`。`tests/city-reactions.mjs` 的 867 × 585 击杀场景通过，留有 201 帧记录，见 `bottle/react-iEyUWx/summary.json`。

本轮证据汇总在 `mobile-sight/audit.json`。最小在线触点为 44 × 44 CSS 像素，离线为 45 × 45。截图按各自本机开发构建保留，未用于验证公网发布。
