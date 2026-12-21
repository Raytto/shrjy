# 街头小吃与长凳

**12 种成都小吃 · 48 组中英吆喝与回应 · 走近购买 · 完食结账 · 路侧长凳。** 2026-12-20 凌晨用 Windows WebView2、项目离线构建和本机隔离 Online 服务实测。当时工作树版本为 2.8.1，属于新版本发布前的本地验收。以下所有证据路径都相对于本任务的 `CWW_JOB_RUNTIME/stalls/`。未访问生产用户数据。

## 玩家体验

面向摊位走近，按 E、手柄十字键右或点“来一份”。提示先列出单价、本次可恢复的生命和精力。吃完需 2.4 秒，付款前可以离开或取消。摊主会介绍食物，也会说几句成都话。实机画面按食物区分签签、锅盔、苕皮、茶杯、面碗和甜食，使用中英双语小牌，单独的牌面图集不占地铁标识位置。桌面侧拍能同时看到玩家、摊主和操作台。窄屏按摊主头顶定位购买按钮，按屏幕自下而上避开交互、开火、瞄准、起跳、摇杆等触控区。

|菜品|价格|最多回血|精力|游戏营业时间|
|---|---:|---:|---:|---|
|钵钵鸡|12|28|2|09:00–24:00|
|担担面|9|24|2|06:00–23:00|
|三大炮|6|14|1|08:00–22:00|
|军屯锅盔|7|17|2|05:30–20:00|
|甜水面|8|20|2|08:00–23:00|
|肥肠粉|11|28|3|06:00–22:00|
|红糖糍粑|6|15|1|09:00–24:00|
|醪糟汤圆|8|18|2|07:00–24:00|
|烤苕皮|9|22|2|10:00–24:00|
|黄凉粉|7|16|1|08:00–22:00|
|糖油果子|5|12|1|07:00–22:00|
|老荫茶|4|9|1|06:00–23:00|

单人用金币，Online 用账户余额。上表生命为单次最多可恢复的点数，实际以缺口为限，不提高生命上限。满血仍可为精力购买新品。精力记入已有的本局 `guard.energy`，与售货机饮水共用，收据括号显示新总数。该数值随本局结束重置，无跨局存档、战斗加成或额外奖励。旧锦江、D4、皇庭市场等 14 个既有摊位的 ID、收费和原有精力提示逻辑保持原样。长凳沿用可起身、可走开的既有长凳动作。

## 布点与联机

- [生成工具](../tools/chengdu-stalls.mjs) 读取现有 CDRoads 的道路和楼块及原版 RoadReal 手工街巷。流式路网优先采集小路，排除坡道、步行专用路和过宽路段。旧城区表之外另按手工道路几何补了 306 处候选，追加时逐项核对了此前 50,388 个编号对应的原位置、朝向、类型。
- [候选表](../hosting/online/chengdu-sites.mjs) 共 18,732 个非空分区和 50,694 个候选，其中新摊 32,649 处、长凳 18,045 处。46,754 处来自 4 至 6 级道路或同类手工支路，约 92.2%。`laneWalk` 标志的巷道共 5,474 处。这是游戏内程序化选址，上述数字不能当作真实商家数量、同时在场数或最终可用点数。
- [动态布点](../src/gameplay/stalls/placement.js) 在 108 米内筛选，126 米外回收。每次最多对 3 处做现场核验，场上最多 20 处。跨区后先等街景碰撞加载，再检查全底面、台前进路、通向街边的视线、树、门、闸机、电梯、地铁、既有交互点、任务保护区、比赛、地面起伏、水面、车辆和 CityLife 预留。与路侧停车共用 `ChengduStalls.blocked`、`CityLife.curbReserved`，从两边避让。摊车与长凳属于可回收场景道具，不生成拆建编号或道路阻挡体。
- [共享菜单](../hosting/online/chengdu-menu.mjs) 和 [价格与位置查询](../hosting/online/chengdu-checkout.mjs) 供前后端共用。客户端使用 192 米分区、五字节点位及差分目录，离线包的一次构建为 10,230,468 字节，距原有 10 MiB 约束尚余 255,292 字节。最终包体由发版时重新计算。
- [服务端结账](../hosting/online/field.mjs) 按房间时钟核验营业时间，核验玩家状态、附近位置、订单、余额和 12 秒补货限制。商家停业前已开始制作的一份有效。客户端无需提供价格或治疗数值。服务端等到两端都完成进食，再扣款和回复生命，支付成功回执才触发客户端精力增长，旧订单不会重复加精力。服务端核实固定摊位、位置和营业时间，具体街景挡物和路边停车的避让在客户端执行。没有新增账号字段或迁移。
- 历史回归保留锦江老摊的测试断言。原有游戏里低于半血者会自动恢复到一半，联机验收从 43/80 开始，以便直接把 24 点回血归因到购买。

## 同机证据

|目录或日志|操作和结果|
|---|---|
|`street-sEEuyB/`|1440×810，六片区域分别从附近站位用 W 走至摊前，按 E 买完 12 种食物。49 个阶段全部通过，金币 165 → 73，生命 31 → 100，精力 0 → 20。附近路停车辆峰值 16 台，抽样未穿插。每种食物都有 `walk-0.png` 至 `walk-11.png` 和 `tray-*.png`。|
|`street-wPVXfZ/`|22 个阶段通过。键盘和两种触屏分辨率的下单、取消、重试、补货、昼夜和座椅。推荐 `counter.png`、`bite.png`、844×390 的 `landscape.png`、360×780 英文 `portrait.png` 和 `portrait-eat.png`。逐一验证实际按钮中心的 DOM 命中。|
|`street-Z9pud4/`|12 个阶段通过。对 306 个手工道路候选在一帧实际世界条件下检测，162 处食摊和 84 处长凳通过。软件园一带的肥肠粉付款后生命 31 → 59、精力 0 → 3、金币 165 → 154。长凳坐 2.23 秒恢复至 65，再站起。推荐 `park-cart.png`、`park-rest.png`。|
|`street-KsyhVb/`|17 个阶段通过。12 类店招和摊面实拍 `dish-0.png` 至 `dish-11.png`，另含长凳。各场次 `report.json` 记录初始位置、实际地点、余额、精力、交互提示、WebGL 状态断言和构建哈希。|
|`gamecheck/qa-5SVu0n/`|Hosted `city-ff030fc154a115e9.js`，本机回环 HTTP、真实 WebSocket 和独立 SQLite。中柏路担担面，第一单 1.179 秒后取消，¥50 和 43/80 不变。第二单 2.411 秒发完成动作，¥50 → ¥41，生命 43 → 67，精力 0 → 2。冷却重按没有新增流水，退出后房间为 0 人。见 `offer.png`、`cancelled.png`、`eating.png`、`paid.png`、`cooldown.png` 和 `isolated-settlement.json`。|
|`combined1.log`、`handoff2.log`|78/78 项 Node 检查通过，覆盖全部候选编解码、时间、伪造价格和编号、距离、余额、乘车、提前完成、重复回执、超时、原交易、来源和构建。另在 WebView2 跑原 `jinjiang` 与 `leisure`，726/726 检查通过。|

实测采用同机 WebView2 切换视口，并通过游戏的按键事件、界面点击和正常结算完成。离线场景在不同街区之间预置起点、时刻和初始状态，不代表从城北到城南全程徒步，也不代表真机系统测试。联机只用测试账号，短信供应商为本机替身。未对公网进行写入。

## 重跑

```powershell
node --test tests/chengdu-stalls.test.mjs tests/build.test.mjs tests/sources.test.mjs tests/arena-wire.test.mjs tests/online-room.test.mjs tests/city-reactions.test.mjs tests/driver-jobs.test.mjs tests/world-boss.test.mjs
node tools/chengdu-stalls.mjs
$hostFile = Join-Path $env:CWW_JOB_RUNTIME 'host/sizerHost.exe'
foreach ($stage in @('full','menu','survey','sweep')) { node tests/chengdu-stalls.mjs $hostFile $stage }
node tests/run.mjs --host $hostFile jinjiang leisure
$env:SHRJY_QA_HOST = Join-Path $env:CWW_JOB_RUNTIME 'company-calls/callsHost.exe'
$env:SHRJY_FIXTURE = 'tests/chengdu-stalls-online.mjs'
node tests/online-game.mjs custom stalls
```

第一条生成工具命令只把预览写到运行目录。道路或菜单确实变更时，用 `--write` 重新生成表，先比对已有单元格编号，再一起更新服务端与网站。上述可执行文件是本次任务的测试宿主，换机器需要按项目说明准备支持 `:viewport` 和 Online QA 的宿主。联机脚本在当前 `CWW_JOB_RUNTIME/gamecheck` 下另建隔离目录，本次实测将该变量临时指向了 `stalls`。
