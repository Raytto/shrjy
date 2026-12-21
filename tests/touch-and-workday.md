# 触屏驾驶与乐狗上班

**单轴方向盘 · 踏板分离 · 双指驾驶 · 单屏切换 · 下班结算**

## 开车

上车后，左侧方向盘只取从起按点算起的横向位移。滑到盘宽的 42% 时打满，超过边界也能往回拉。中间留出最多 2.5 个 CSS 像素的容差，盘面最大转角为左右各 92°。竖直移动不产生加速、倒车或冲刺。右手按油门行驶，持续按住刹车会先停车、短暂停顿再倒车。两块踏板同时按下时刹车优先。手刹独立。进入乘客位会收起驾驶控件。

主要实现是 `src/input/road-touch.js`。卡丁车和 F1 还修正了驾驶者看到的方向盘转角，实际车头转向与座舱标记的对照见[驾驶方向](cockpit-direction.md)。其中 34 种载具在 832 组状态下通过，含远端乘客姿态回放。驾驶时隐藏[步行瞄准键](mobile-sight.md)，下车后恢复，开火与瞄准的状态分开保管。

复测先按[宿主说明](../tools/film/README.md)准备支持 `:viewport` 的本机 WebView2 宿主和单独的 ONLINE_QA 宿主。将前者路径赋给 `$previewHost`，后者设为 `SHRJY_QA_HOST`。下列测试仅用隔离的临时角色和测试短信，须保留独立运行目录。

```powershell
node tests/road-wheel.mjs $previewHost
$env:SHRJY_FIXTURE = 'tests/motor-wheel.mjs'
node tests/online-game.mjs custom after wide
node tests/online-game.mjs custom after portrait
node tests/online-game.mjs custom passenger wide
```

发布候选复测 8 辆实际行驶的车、16 种窗口各两种语言共 32 份界面，均无控件遮挡、出界及释放残留。另见 `tests/motor-wheel.mjs` 的 native 入口，可用 WebView2 组合控制器注入两路触点。窗口与输入模拟无法评估实物设备的握持感或 Safari 系统手势。

## 在 D4 上班

`src/gameplay/workday.js` 内，Agent 忙碌时会突出「去飞书看消息」。点击后，整个显示器切到当前策划的对话，任务继续运行。「回到 Agent」恢复原工作区。新消息、可回复的内容和三项工作进度都跟随同一个班次。结算只保留工资单和下一班入口，文案为「下班按钮测试通过。测试同学点完就走了，报告你来写。」正常一班加 100 元。英文在 `src/ui/language/life.js`。

```powershell
$env:SHRJY_FIXTURE = 'tests/studio-screen.mjs'
foreach ($case in 'desktop','tablet','wide','small','narrow','portrait','short','english','free','poor') {
  node tests/online-game.mjs custom $case
  if ($LASTEXITCODE) { throw $case }
}
```

十组工位回归覆盖了 867 × 585 的参考画面等效视口、568 × 320 小横屏、360 × 640 竖屏、英文、免费与余额不足场景。2.9.0 托管包再次跑过 tablet 和完整工作流程。到岗、发起、查看消息、返回、完成、结算与退出需保留次序，检查班次中重复点击和结算不会多次扣款或发钱。
