# 联机入场与移动端提示

联机街区的首次画面直接打开游戏手机首页。新角色完成形象设置、老角色确认欢迎页、主动退出再进入均触发一次。收起手机沿用原有按钮、手柄和键盘操作。断线恢复、切回前台沿用当前界面。等待结算、抢救、载具、比赛和其他活动时优先保留原界面，结束后也不会补弹手机。单人和竞技场模式不自动打开街区手机。

手机和平板在加载完成、登录及选角结束后显示一次「在 PC 上体验更好」。左侧「你管我」和右侧「好的」都继续入场。若进入联机街区，任一按钮都先关提示再打开游戏手机。明确退出重新进街区会再次打开游戏手机，PC 建议只在整页重新加载后再显示。Windows 触屏、缩窄桌面窗口、普通 Mac 不靠触摸或窗口大小触发。iPad 使用桌面标识时同时检查 Mac 标识和多点触控。

## 本地复验

使用项目 README 中以 `ONLINE_QA` 编译的 WebView2 宿主。先将 `SHRJY_QA_HOST` 指向该程序。每轮运行以独立浏览器目录、SQLite 与短信测试提供方启动本机 127.0.0.1 服务。设备信号仅在测试页启动前注入。未连接公网账号或使用真实短信。

```powershell
node --test tests/online-entry.test.mjs
$env:SHRJY_FIXTURE = 'tests/online-entry.mjs'
node tests/online-game.mjs custom desktop
node tests/online-game.mjs custom receipt
$env:SHRJY_FIXTURE = 'tests/mobile-advice.mjs'
foreach ($case in 'online','online-left','arena','iphone','android','ipad','windows','mac','english') {
  node tests/online-game.mjs custom $case
  if ($LASTEXITCODE) { break }
}
```

- `desktop` 对实机首页记录应用、视口、收起按钮命中、鼠标锁定和首页出现次数。分别在钱包、街道关闭本机测试连接，等服务端再次欢迎后检查界面，最后退回首页再进入，转单人模式。
- `receipt` 由本机服务端在首次入场发送一张零金额回执。实测先看到回执、确定后留在街上、下次主动进入仍可打开手机。
- `online` 使用 iPhone 横屏与「好的」，`online-left` 使用 Android 竖屏与「你管我」。记录加载进度、按钮可见范围和中心命中，核验提示先于手机、重连、前后台切换及再次进入。
- `arena` 检查竞技场等候区。其余用例为单人模式手机、平板、桌面和英文本地化检查。信号模拟无法替代物理 iOS 或 Android 设备。
- 在其他联机测试中，`...auth(i)` 已负责核实并收起首页，`...auth(i,true,{keepPhone:true})` 保留首页。自定义流程在点击进入后可使用 `...streetPhone()` 或 `...streetPhone({keepPhone:true})`。

单元测试对真实入口函数用替身模拟活动、乘车、抢救、后台等互斥状态。以上两项 WebView2 专项负责验证本地联机实际路径，二者的覆盖范围分开记录。

## 单人爽打与模式选择

首屏从上到下依次是 Online、单人爽打、吃鸡战场 Beta。键盘与手柄默认聚焦 Online。进入单人后沿用火力全开原有的顶级武器、无限弹药与全载具，同时先进入漫游，暂停原来入场 30 秒后自动打开无尽挑战的倒计时。按 J 或点「漫游中 · 开启挑战」仍可主动开战。手动开关火力全开的战斗逻辑保持原样。

可以在模式页或单人暂停菜单的游戏设置里改「单人火力全开」，也能用背包、街区与装备或 F2 切换。关闭后还原常规装备和挑战。选择只影响本浏览器的单人玩法。首次默认值只读，手动变更后网页版单独记录一个开关。若浏览器禁止保存，本页重进仍沿用刚才的选择。离线包不读写浏览器存储。切到 Online 和竞技场都重新走原有登录，不带入单人装备或开关。

```powershell
node --test tests/solo-entry.test.mjs
$env:SHRJY_FIXTURE = 'tests/solo-entry.mjs'
node tests/online-game.mjs custom
$env:SHRJY_FIXTURE = 'tests/street-controls.mjs'
node tests/online-game.mjs custom
$env:SHRJY_FIXTURE = 'tests/mode-entrance.mjs'
node tests/online-game.mjs custom
```

## 2026-12-19 本地复验记录

测试版本号 2.8.1，基于当天工作树构建，未对公网使用真实账号。WebView2 截图和日志在本次运行目录的 `mobile-advice/gamecheck/` 下。不同用例的资源指纹随开发中其他改动变化。

- `qa-SVwpDS` 与 `qa-AUOMd1` （`city-dfc2761620ecb2b7.js`）通过 1366×768 登录、钱包内断线、收起后断线、主动退出重进和真实入场回执。首页实测 12 个应用格，收起条可点击，鼠标未锁定。
- `qa-TQjWl2` （`city-9e26c979fe966e0c.js`）和 `qa-LnPlDu` （`city-bb0cf9e5d96ad8fe.js`）分别通过 844×390 iPhone 横屏和 393×852 Android 竖屏模拟。两按钮高度均为 46 像素，点击中心命中。单次页面加载内先后收到三次欢迎，实际提示一次、主动进入的手机首页两次，重连和切前后台不重开。
- 入口与单人偏好共 10 项 Node 测试通过。单人偏好使用存储替身另测关闭后重开、禁止存储与无关数据隔离。漫游计时器单测跨过 90 秒仍保留原倒计时。
- `qa-6NemhG` （`city-2abffddb4f791248.js`）通过双端街坊手柄场景。焦点从 Online 下移到单人爽打再上移，登录、收起、进街坊、邻居加入和离开、传送更新及主动退出均完成，12 次有效输入，结束时玩家为零。
- `qa-lNhX3T` （`city-47c3eb0516216e2a.js`）通过 15 个单人断言。初始背包 37/40 格，显示无限武器弹药和载具，单人进入漫游。背包关闭、重进、设置开启、切 Online 账号核对独立装备、再次转单人、J 开战、F2 关闭、重进均通过。开战核对「危机」阶段，防止短暂的「无尽来袭」被天龙出现提示盖过。
- `qa-JUERzO` （`city-48c23e16007860e2.js`）Android 横屏 844×390 通过加载提示、模式重入、漫游、挑战按键中心命中和点击进入无尽。移除了自动开启时多余的居中火力提示，立即点开挑战也能看清天龙警告。截图为 `android-picker.png`、`android-continue.png`、`touch-challenge.png`。
