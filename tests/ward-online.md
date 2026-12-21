# 赛道保护双客户端实测

旧场地复现记录保留原坐标。迁移至十陵后的赛道、计时和联机结果见[东向赛场](circuits-east.md)。

2026-12-19。本机两个 WebView2 客户端分别登录同一个回环测试房间。车手通过手机选择卡丁车单人赛，与 6 名电脑车手同场。另一人站在起跑直道。测试只在开赛前设置报名余额和旁观者出生点。全程通过游戏键盘输入和界面按钮操作，记录真实 WebSocket 消息、客户端 HUD、服务器实际扣弹、位置和画面。短信发送使用本机替身。

## 临水清场和射击

初次复现时，直道中点 `(-188.039, 0.72, 353)` 的人被移至南侧，脚下没有甲板，随后落入锦江。增加经过地形与碰撞检查的落脚点后，用相同出生点重新开赛。服务器只触发一次清场，位置序号从 1 增至 2。实际站稳在北侧甲板 `(-188.04, 0.706, 343.69)`。看到“比赛即将开始，已移到赛道外”，未下水。

| 输入和时机 | 客户端与服务器 |
|---|---|
| 赛前及自动移出后 | 弹夹 8，总弹药 20，手中为微光手枪。 |
| 区外按 K 向赛道射击 | 弹夹 7，总弹药 19。服务器拦截点 `(-188.038, 2.220, 346.275)`，朝北。车手和旁观者各收到一次冲击消息。实际画面可见半透明矩形、边框、网格、光环和止于护罩的弹道。 |
| 按住 W 步行进入 | 在 `(-188.038, 0.706, 346.812)` 仍然持枪，未强制传送或换装。 |
| 旁观者区内按 K | 显示“这里不能使用武器”，不发送射击消息。弹夹仍为 7，总弹药 19。 |
| 参赛司机按 K | 驾驶 HUD 保持显示，同样弹出禁用提示，无武器发包。 |
| 场地解除后原位按 K | 弹夹 6，总弹药 18。恢复射击，无新增护罩冲击。 |

## 真实完赛

使用 `tests/activity-inputs.mjs` 观察小地图，通过 W、A、D 调节油门与方向，未改赛车位置、进度或时间。服务器计时 42.648 秒，334.61 米，依次通过 28 个计时门。车手还在结算页时，原本在保护区内的旁观者已能正常开枪。两端均无脚本异常，退出后玩家数为零，场地保护已解除。

本轮临时目录 `services/gamecheck/qa-kXXhY6`。可查看 `ward-relocated.png`、`ward-wall.png`、`ward-denied.png`、`ward-driver-denied.png`、`ward-standings.png`、`ward-restored.png` 和 `ward.json`。首轮入河问题保留在 `services/gamecheck/qa-VLNLys/ward-relocated.png` 供对照。

## 主动退赛

用相同出生点另开一局。车手在比赛中按 U 打开排名页并点击“确认退赛”。旁观者仍停在赛道内 `(-188.038, 0.706, 346.994)`。退赛前按 K 提示禁用，退赛后按 K 发出本场第二次真实射击。服务器确认此时车手已退出比赛，保护已撤除，弹药 19 降至 18。两端正常返回主界面并离线，房间玩家为零。记录在 `services/gamecheck/qa-03yBb0/ward.json` 和 `services/ward-retire-final.log`。

## 复测

在工程根目录设置本机的 WebView2 测试宿主路径。第一条命令验证中途退出，第二条验证真实完赛。测试脚本只操作临时目录内的本地房间。

```powershell
$env:SHRJY_QA_HOST = $qaHost
$env:SHRJY_REAL_WAIT = '1'
$env:SHRJY_FIXTURE = 'tests/ward-online.mjs'
node tests/online-game.mjs custom
node tests/online-game.mjs custom finish
```

## 判定与回归范围

本地 [RaceProtection](../src/raceProtection.js) 和房间 [track-protection.mjs](../hosting/online/track-protection.mjs) 共用 [RaceWard](../src/raceward.js) 的贴边分段体积，按实际高度查射线和爆炸半径。桥下可独立通行。冲击点生成朝向来袭物的半透明矩形，常态不绘制护罩。多人房间按线路统计尚在比赛中的场次，最后一场结束或全员退赛才解除。服务器另按地图地块编号复核路面破坏，避免改写爆心绕开保护。

- [线路试跑](race-ward.md) 覆盖 7 条场地和 6 条计时线路。跑完或主动退出、步行进入、持枪禁射和护甲分账分别见主场景与[战斗反馈](combat-feedback.md)。
- [现场落点](ward-exits.mjs) 用地形、上下层、步行和车辆轮廓验证 2,964 个候选点。更改路线后先对照共享几何，再重生成 [track-exits.mjs](../hosting/online/track-exits.mjs)。另测同车乘客保持座位、共享赛道多场次、开赛前的旁观者、后加入的人和从区外打入的爆炸。
- [保护与解除](ward-damage.mjs) 共 158 项。瞄准同一块路面，保护时未破坏，解除后打落 8 件。沿射线距 5.07 m 处先触罩，实际地面距 10.47 m。服务器 [测试](track-protection.test.mjs) 另核 11 种枪械、爆炸、退赛、结算与伪造破坏地址。

```powershell
node --test tests/track-protection.test.mjs
node tests/activity-assets.mjs
node tests/ward-exits.mjs $previewHost
node tests/race-ward-web.mjs $previewHost
node tests/ward-damage.mjs $previewHost
```

## 集成后复测

最终主脚本 `city-1113f9134f3749ba.js` 再跑两个客户端。跑完卡丁车 28 道门共 334.61 m，用时 41.649 秒。服务器计时与排名页读数相符。在结算画面尚未关闭时，旁观者原地射击已正常扣弹。另跑主动退赛，清场和退出都落在北侧能站稳的甲板。两轮均验证区外第一枪到达 Z=346.275 时被护罩拦截，区内禁射，到保护解除后第二枪正常出膛。两轮结束后房间均为空。留存于本机任务目录的 `gamecheck/qa-VeVaKE/ward.json` 与 `gamecheck/qa-X08Iwp/ward.json`。
