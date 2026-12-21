# 山雀越野与侧翻空转

## 识别和改动

画面中后挂备胎下方的蓝牌为 TF05，和车体双防滚架、侧踏板、行李包相符。[车牌生成](../src/vehicles/body/fascia.js) 以编号加一，[后杠模型](../src/vehicles/body/side-panels.js) 使用编号 4，对应 [山雀越野](../src/garage.js)。截图记录的是雨中草地上的静止侧躺姿态，无法反推事故前车速、转向和碰撞。

[轮胎求解器](../src/vehicles/dynamics.js) 只把这辆车的重心高度由 0.849 米调为 0.680 米，保持 1.661 米轮距、轮胎抓地力、整车质量、悬挂行程和转向参数。参考 [NHTSA 收录的惯性参数研究表 3](https://static.nhtsa.gov/nhtsa/downloads/NRD/Research/pre-2026/sae1999-01-1336.pdf#page=5)，半轮距除以重心高度的静态稳定系数从 0.978 变为 1.221。这是虚构车的游戏调校。实车还受装载、路面、转向过程与侧向绊撞等影响，参见 [NHTSA 翻车测试](https://www.nhtsa.gov/ratings)。

车身侧面或车顶着地后，轮胎地面载荷归零，车身仍按摩擦减速。驱动轴根据现有动力分配和一挡限速空转，发动机声音和转速表取实际轴速。松开油门靠传动阻力减速，脚刹直接制动各轮，手刹沿用车型指定轴。空转不会让车身移动、制造烟迹或增加驾驶里程。联机仅在倾倒且有转速时发送可选的整数弧度每秒，沿用原来的座位、油耗、赛道计时和账本。接收方只更新驱动轮相位，交接和扶正清除临时状态。

## 验收记录

- 冻结的 3.1.0 原始轮胎模型在平坦干路、60 Hz、全向右转 2 秒且不加油时，60 和 90 km/h 都会翻车。90 km/h 约 0.42 秒抬轮、1.62 秒倒在侧面。雨天地面同条件没复现，无法断言用户当时在草地翻车的诱因。
- [轮胎测试](driving-brakes.test.mjs) 在 30、60、120 Hz 检查山雀 60、90、120、155 km/h 双向全舵无翻车。用 4、9、18 m/s 的横向速度损失调用真实绊撞入口，分别验证回落、侧躺、倒扣。属于求解器仿真，未以实车碰撞数据标定。
- [专项脚本](rollover.test.mjs) 的 96 组全油门、干湿、草地与铺装、正反急转和驾驶辅助组合无侧翻。13 款车、两侧与倒扣、三档刷新率共 156 组空转均无轮胎牵引力，另测模拟手柄、按键、脚刹、手刹、断油、扶正与双方同步。加上原有驾驶、接触和网络测试共 103 项通过。
- WebView2 在冻结版叠加车辆改动的隔离候选运行 tyreforces，197 项通过。绊撞后的山雀加油 0.75 秒，转速表数据 6061 rpm，驱动轮约 22 rad/s，车速 0 km/h。未做实体手柄或扬声器听感测试。
- [两端回环](rollover-online.mjs) 在海洋公园隧道预置侧躺或倒扣山雀。两套独立 WebView2 登录真实测试房间，模拟短信、无 RTC，驾驶端键盘输入、观察端收取房间推送。两次均验证轰油、脚刹、再轰油、原地离车、再次上车、点扶正、退出，车况和里程油量保持不变，峰值 22 rad/s，结束房间 0 人。直连转速由单元测试覆盖，未测跨公网驾驶。
- 19:48 合并新赛道和路网后的工程复核，车辆与街区相关 103 项、活动节点与赛事房间 45 项均通过。

## 复现

从工程根目录运行，WebView2 宿主见[测试说明](README.md)。

```powershell
node --test tests/rollover.test.mjs tests/driving-brakes.test.mjs tests/motor-motion.test.mjs tests/street-interest.test.mjs tests/motor-online.test.mjs tests/motor-room.test.mjs tests/street-trikes.test.mjs tests/road-contact.test.mjs tests/online-room.test.mjs
node --test tests/activity-node.test.mjs tests/activity-online.test.mjs
node tests/run.mjs --host tools/film/previewHost.exe tyreforces
$env:SHRJY_FIXTURE='tests/rollover-online.mjs'
node tests/online-game.mjs custom
node tests/online-game.mjs custom roof
```
