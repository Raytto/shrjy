# 《守护软件园》快捷栏、拾取与鱼获联调

2026-12-20 北京时间。独立开发副本，保留既有存档和物品模型。下列版本片段来自当时的本地测试构建。多人并行更新，不能将不同时间的图形结果视作同一个发布包。

## 实际操作

- 单人和 Online 街区都以 1 选中拳头，以 0 或 I 开关背包。2 至 9 可换位。背包首排与 HUD 共享同一排快捷格，鼠标、触屏、方向键和手柄无法拖走两个固定格。吃鸡、地铁、地图、牌局等专项控制沿用各模式自己的输入。
- 拳头白底、微光手枪绿底、连发枪蓝底、史诗装备紫底、引力工具橙底。背包和快捷栏共用品质，金色边框表示当前选择。空格无品质。初始 10 颗空精灵球叠放，占一个物品格。装有对象的球各有独立格。
- 新入包后选中已有快捷格中的同一物品，或先找最左空位。2 至 9 全满时，先换下当前零弹药枪，再找最左零弹药枪。其余情况换下 9 号位。只交换物品引用，保留弹量、件数和被换下的枪。仍有备用弹的换弹间隙不会当作空枪。新物品只作为手持反馈，拾取不会主动开枪、使用急救包或放置家具。第一只背包仍按原规则自动穿戴。临时菜单、乘车或活动禁止切换时延后处理，玩家主动换位优先。
- Online 由房间确认地面物品、消耗、余额和容量。旧布局会先整理两端的固定格，溢出另留一排防止误删，负重上限不随之增加。房间核对物品归属和唯一性后才保存快捷格顺序。重连时按真实物品清单补齐、清除已用完的引用。普通单机沿用当前游戏会话的进度。
- 18:57 图位于江滩公园沙排区，白底红边箱是街区 `med`。生命 40/80、护甲 0，9 号激光枪 11 发，3、4 号两枪 0 发。图中距离、物品归属及剩余容量无法直接确定。街区主动拾取距离从 2.35 米改为 3.45 米，高差小于 2.6 米，房间仍复核 3.5 米和 2.7 米高差。自己刚丢出的物品须先离开 4 米。手动使用恢复最多 32 生命，冷却 15 秒。背包满时提示并留下物品，受伤也不能绕过容量自动消耗。单人直接加血掉落和随身急救包沿用各自的用途。
- 联机钓鱼由房间定种类，用 90 Hz 按键记录核验咬钩、收线及完成时间。客户端按地形精确选水面，房间复核位置、距离、高差和 8 米水域格。满血可把鱼干存入背包，最后一个空位优先留给新钓起的水生伙伴，鱼干保留原有受伤后自动恢复行为。个人麻将桌在本账号摆放和收回，房间保存持有量及最多 20 张已摆桌位置，牌局沿用原有入口。本改动没有新增跨账号共享摆桌。潜水射鱼使用本地游动鱼群，房间复核已扣弹且未被护盾阻止的射击、水域、射线或爆炸范围、拾取距离、序号及容量。鱼群位置仍由客户端模拟。
- 物品交易、死亡、重复回执、先后输入和满包拒绝用规则测试复核。没有把注入按键、屏幕尺寸模拟或本机回环速度当作手柄硬件、手机真机或公网数据。

## 复测入口

```powershell
node --test tests/pickup.test.mjs tests/fishing-room.test.mjs tests/shore-audio.test.mjs tests/gear.test.mjs tests/item-grade.test.mjs tests/auto-equip.test.mjs tests/field-assets.test.mjs tests/asset-log.test.mjs tests/street-hits.test.mjs tests/street-events.test.mjs tests/online-room.test.mjs tests/campus-cs.test.mjs tests/arena-kit.test.mjs
node --test tests/sources.test.mjs
node tools/chengdu/fishing-water.mjs --check
node tests/run.mjs --build-only
node tests/run.mjs --host ($env:SHRJY_QA_HOST -replace 'qaHost','previewHost') pack drops challenge angling arc
node tests/run.mjs --host ($env:SHRJY_QA_HOST -replace 'qaHost','previewHost') gamepad
$env:SHRJY_FIXTURE='tests/pickup-online.mjs'
node tests/online-game.mjs custom loaded
node tests/online-game.mjs custom current
node tests/online-game.mjs custom nine
node tests/online-game.mjs custom touch
node tests/online-game.mjs custom pad
$env:SHRJY_FIXTURE='tests/fishing-room-ui.mjs'
node tests/online-game.mjs custom
node tests/online-game.mjs custom partner
$env:SHRJY_FIXTURE='tests/item-grade-ui.mjs'
node tests/online-game.mjs custom
node tests/item-grade-world.mjs ($env:SHRJY_QA_HOST -replace 'qaHost','previewHost')
$env:SHRJY_FIXTURE='tests/gear-ui.mjs'
$env:GEAR_MODE='compact'
node tests/online-game.mjs custom
```

每次用独立房间、一次性数据目录、测试短信和 WebView2 配置。图形用例仅访问 127.0.0.1。画面坐标、初始生命、金钱、弹药和视口由夹具设置。拾取判定、手持模型、拖放、使用、支付及重登走正常游戏。未使用生产玩家数据。`GEAR_MODE` 还支持 `kit`、`peer` 或留空。日志和截图留在本轮 runtime 的 `pickup/gamecheck`。

## 已核验记录

- 20:57 规则回归 105/105，源码组织 4/4。渔区重生成核对覆盖 268 条河流、19 段旧城河道和 2 处池塘。构建片段 `3a090d69a957e824` 仅验证编译。
- `qa-wNd1LU`，`city-bf814cb3d23d3267.js`，1180×700。江滩公园先在 5.5 米外，再靠近至 3.18 米，9 号位有弹。拾取后 3 号位变为白红急救箱并直接手持，原 3 号空枪进入 12 格，4 号仍为 0 发，9 号仍为 11 发。手动使用后生命 40→72，急救包 1→0，重新登录后血量、弹量和原空枪的位置均一致。可核对 `nearby.png`、`loaded.png`、`loaded-bag.png`、`reload-bag.png` 与 `pickup.json`。
- `qa-JtcjLT`，`city-aceb04b3130bb241.js`，852×393。模拟 iPhone 触屏，海洋公园隧道内空枪在 2，有弹枪在 3，主动拾取后优先使用 4 号空格。测试检查第一人称、第三人称、背包以及触摸使用后的重登。手柄注入 RT 的对应测试在 `qa-LzDiom`，`city-11e80bba923d0d9e.js`，两者均为 40→72。
- `qa-a13rIQ`，390×844 旋至 844×390 以及独立 740×360，固定格保护、拖放、换装、换位和背包开关通过。`qa-88k24G`，1280×720，单人及 Online 购买、穿戴、出售与丢弃均通过。`qa-1Wwc1d`，房间购入装备和换包，负重 16→28→40→16→28。`qa-fPOAzT`，两条本机 WebSocket 连接，观察者记录另一名玩家换装。以上所有已完成的房间用例退出后人数均为 0。
- `qa-re4tHd`，`city-05ea2e011aa07aed.js`，852×393，模拟 iPhone。马蹄莲桥北圆台朝西，角色落脚 136.83、4.159、350.18。自动化脚本依据可见抬竿条控制空格按下、释放，房间核验 208 个 90 Hz 输入后结算。麻将桌入包自动占用 3 号位，触摸准星摆下，按 E 打开茶馆后点击收回。再次进入时桌仍在 3 号，世界摆桌清零，版本 1→2→3，余额 50 未变。检查 `fishing.png`、`catch.png`、`table-held.png`、`placed.png`、`list.png`、`returned.png`、`rejoined-table.png` 和 `fishing.json`。桥圆台中心是花柱，钓点在花柱以西的可步行位置。
- 20:58 手柄脚本 `gamepad` 在构建 `44e60408d3589fe7` 通过 75 项。左肩键长按，右摇杆向上选拳头、右上选手枪，再以 RB 切 3 号重炮，LB 回 2 号手枪，RT 发射，跨行换位和取消操作正常。
- 20:59 `qa-bBwvCc`，`city-87e41ed731464ef6.js`。对比 8 个已用快捷格、12 个物品格，实际计算样式有 5 种品质底色，同品质跨两个界面相同。复核 11 把枪、购买预览、12 份装备、3 件护甲、22 种车及车库详情的图标与文字。另在 `item-grade/world-aFvTyV` 检查 38 个单人物品和 31 个地面掉落光柱。
- 21:02 本机 WebView2，1152×648，构建 `a5178c72b0957800`。单人背包 123 项、掉落 48 项、挑战 109 项、钓鱼 114 项、投篮 21 项，共 415 项通过。包括麻将桌收回后自动切到手中，E 可继续抛竿，左键仍摆放。复验了 108 张牌、两轮牌局，桌面和桌腿分别命中，破坏产生 26 块碎片。此前收回后手持桌会阻止再次垂钓，已修正。鼠标在操作界面后先点场景恢复控制，再按住投篮，避免第一次恢复输入被算作一次投篮。
- 21:02 `qa-sOgEmY`，`city-28e5cfe96223b685.js`。上移手机视口的缩微麻将桌后重复联机全流程通过，228 个输入帧。牌面和两边手套可见，手持模型与摆放预览同屏。
- 21:05 开发版 3.2.0 的伙伴鱼联机用例 `qa-CmLSth`，`city-9fe4f92fb47fafac.js`。为隔离第 14 种伙伴鱼，在一次性角色的图鉴预置前 13 种已见，未发放鱼或球。房间校验 249 个抬竿输入帧，钓到灯笼团子后自动选中 3 号紫色伙伴球，空球数仍为 10，鱼干数量为 1。重登保留 `fish2`、快捷位置与鱼干，余额仍为 50，退出人数为 0。核对 `catch.png`、`partner-held.png`、`partner-bag.png`、`rejoined-partner.png`、`fishing.json`。
- 21:06 `item-grade/world-byqXpY`，740×360。用单人测试存档模拟 38 件物品及新增的鱼干、麻将桌，将负重填至 40/40。快捷键 0 保留且不占负重，第 40 件放在新增的第 5 排。测试逐个命中全部 50 个排列位置，确认物品引用唯一，满包时卸帽未产生多余物品。额外排列位置只用来换位和兼容旧档，不能提高负重。详见 `capacity.png` 与 `report.json`。
- 21:07 3.2.0 合并回归 118/118，包括前面的 105 项、4 项源码检查、5 项旧址建筑验收、4 项翻车物理。渔区同源数据重新核对通过。构建 `54949bb78b7d1e61` 仅为编译核对。

- 21:11 开发版 3.2.0，江滩公园 1180×700 快捷栏全满复测。两组均在本机房间将角色与掉落物的距离由 5.5 米调至 3.18 米触发拾取，使用前生命 40，点击后 72，重登 72。装备版本经过 1、2、3、4、重登 4，退出均为 0 人。
  - `qa-ErIgia`，`city-56cd5974f5988f9f.js`。3 和 4 都为零弹，手持 4，急救包选中 4，3 原位不变。用完原枪回到 4，重登弹量仍为 0、0，9 号位 11 发。
  - `qa-JckX5R`，`city-b45403426073d193.js`。2 至 9 全有弹，急救包选中 9，原 11 发激光枪在背包第 2 行第 2 格。用完原枪回到 9，重登 3、4、9 号分别保留 6、7、11 发。
  - 已对照 `loaded.png`、`loaded-bag.png`、`reload-bag.png` 和 `pickup.json`。测试以自动化调整角色位置触发真实物品接触、按键和房间回执，未实测手机硬件。

## 3.2.0 发行后的单人购物追加验收

2026-12-20 22:02，北京时间。以下均为当时的开发构建。未修改线上房间或发布文件。

从手机的购物分组进入装备商店，也可从背包底部直达。枪械、防弹衣与随身物品使用同一份公开价格表。单人只读写本局钱包，付款后按入包优先级选中，确认购买前可取消。手枪等保留该模式原有的自动换弹，不另售重复弹药。单人基础负重仍为 40，两个背包给出的额外容量同街区，分别加 12 和 24。火力全开已有全武器和 999 护盾，禁购重复武器和较低护甲，仍能切换武器、购买衣服和背包。

- 1180×700，常规模式 `qa-Fd3zxJ`，`city-22c66f12624d68d2.js`。从手机打开商店，取消后余额仍为 200000，购入蜂鸣冲锋枪 680、重型防弹衣 320、轻行背包 40、急救包 18，余额 198942。手持急救包，背包上身，护盾 75。经背包再次打开商店，手动装备冲锋枪后快捷 9 号同步，27/27 发。查 `confirm.png`、`wallet.png`、`inventory.png`、`held.png`、`rapid.png`。
- 740×360，火力全开 `qa-bg2SKI`，`city-9c7c8f03e6e40fcf.js`。已拥有武器和护甲无法重复购买。购买轻行背包和竹叶青帽共 68，余额 199932，先手持帽，后装备 7 级武器，快捷栏同步。查 `boost-guns.png`、`boost-shop.png`、`wallet.png`、`rapid.png`。
- 两次测试使用本机 WebView2 与临时回环测试站点，均未登录、未发短信、未进入在线房间。商店交互期间监测到的 fetch、WebSocket 新建、XMLHttpRequest.open 均为零。脚本点击真实 UI，未验证手机硬件。首次验收中，背包内的枪切换手持后快捷栏未同步，已修复，上面两次为复验结果。
- 规则回归共 71/71。涵盖赠骑手衣、原外套回包、重复与绑定限制、买入前容量和余额检查、急救冷却、联机旧商店与联机房间。回归命令如下。

```powershell
node --test tests/sources.test.mjs tests/pickup.test.mjs tests/field-assets.test.mjs tests/gear.test.mjs tests/auto-equip.test.mjs tests/online-room.test.mjs tests/fishing-room.test.mjs tests/item-grade.test.mjs
$env:SHRJY_FIXTURE='tests/solo-shop-ui.mjs'
node tests/online-game.mjs custom
node tests/online-game.mjs custom boost
```

