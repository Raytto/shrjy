# 操作提示与命中飘字

2026-12-19 本机开发版。复用既有 WebView2 离屏宿主，联机只连本地回环测试房间。未变更发布版本。

## 调用及结算

- 普通操作反馈调用 `tip(message)`，也可用 `window.tip(message)`。单机 `toast` 和在线 `Online.notice` 共享 `#onToasts`。最新一条位于屏幕高度 40% 处，旧条即时上移。每条独立停留 3 秒，随后向上渐隐 550 毫秒。操作产生的连续同文提示在 280 毫秒内合并，避免长按刷屏。不同内容立即显示。窄屏按实际换行高度裁去最旧条目，最多 6 条。系统开启减少动态效果时仅淡出。
- 长时提示保留原时长。楼梯等需要位置联动、离开立即撤销的指引继续使用场景提示。电话、背包、赛事计时和结果页保留自身显示空间。命中数字与提示发生重叠时，临时将提示上移。
- `field.hit` 新增 `impactId`、`hpLoss`、`armorLoss`。竞技头盔实际吸收伤害时另有 `helmet`。仅向攻击者发送，以每名攻击者的递增编号去重。旧服没有拆分字段时显示无分类总数。命中人后在头顶同一行分别标出生命、护甲或头盔，仅显示正损失。击倒后保留最后一击数字，避开立即转送医院和复活后的坐标。
- 伤害、免伤、命中、弹药及护具规则沿用原游戏。个人模式的异兽按减伤后实际生命扣减飘字，免伤及已死亡目标无数字。街上普通行人原本只有击倒动作，没有生命或护甲数值。竞技模式按命中时的位置显示，不跟踪后续动向。以上均不向攻击者额外发送目标坐标。

## 实测

| 场景 | 结果 |
|---|---|
| WebView2 单机桌面 1100×650、触屏 375×812 与 740×360 | 三条即时堆叠，3 秒后上移并消失。检查鼠标穿透、中英文、同帧双项、连续射击、重复回执、空目标、撤离、旧版总数、长提示和楼梯。生命剩 7 的异兽受 500 点攻击显示 7。三组均无脚本或 WebGL 错误。 |
| 两个本地在线客户端 | 一方带 30 护甲，另一方按 K 实际开三枪。服务器三次生命与护甲扣减依次为 0/16、2/14、16/0。攻击方画布记录四个字段，第二枪生命与护甲同一高度，画面位于对手名字及血条上方。两端均退出，房间玩家数为零。 |
| 竞技模式双端决赛 | 复用竞技决赛脚本。真实登录、2 人匹配补 28 位 AI，落地后在隔离房间设置最后两人和防具。拾取激光枪及能量电池、换弹开火。服务器前 7 发各扣生命 13 和护甲 6，末发仅扣剩余生命 9 和护甲 6，8 份回执无重复。第一发画布两项分别位于 (562,260) 与 (652,260)。赢家 1 次真人淘汰，排名 1 / 2，战绩落库后两人回到街区再离线。 |
| Node 服务端 41 项 | 街区免伤、重放、命中、救护，竞技头盔和护甲。剩余护甲 3、生命 7 的真人及 AI 分别遭致命射击，各仅收到一份实际损失 10 的回执。 |
| 旧场景 122 条断言 | 锦江、语言切换、行人和捕捉逻辑回归通过。 |

复测命令在工程根目录执行，`$viewer` 和 `$qaHost` 指向各自的本地离屏宿主。

```powershell
node tests/combat-feedback.mjs "$viewer"
node tests/run.mjs --host "$viewer" jinjiang languages orbcitizen
node --test tests/online-room.test.mjs tests/arena-round.test.mjs tests/arena-kit.test.mjs tests/online-names.test.mjs
$env:SHRJY_QA_HOST = $qaHost
$env:SHRJY_FIXTURE = 'tests/feedback-online.mjs'
node tests/online-game.mjs custom
$env:SHRJY_FIXTURE = 'tests/feedback/arena-duel.mjs'
node tests/online-game.mjs custom
```

本轮运行目录 `services/feedback-ipZQix` 留有三组界面与日志。赛车保护接入后再次运行真实双端联机，画面见 `services/gamecheck/qa-Ujul5V/both.png`，服务器回执见 `services/feedback-latest.log`，回归见 `services/feedback-latest-node.log` 与 `services/feedback-other-scenarios.log`。竞技回执与截图见 `services/arena-feedback.log`、`services/gamecheck/qa-cYen6s/actual-hit.png`。临时测试账户和数据库不用于发布。
