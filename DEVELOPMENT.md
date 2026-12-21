# 守护软件园 · 双人协作开发指南

**按功能改文件 · 按场景做回归 · 网站一个主脚本 · 离线一个 HTML**

## 场景交互与人物移动

PC 场景动作只在可操作时注册，按 **E、F、R、T、G** 连续分配。少一项就前移，不用 Shift 组合切换次选。键盘、点击、悬浮牌和价格用同一个目标。接入见 [SceneKeys](src/sceneKeys.js)、[按住与释放](src/input/scene-list.js) 和 [界面规范](UI-GUIDE.md)。测试覆盖物体变化、失焦、聊天、重复事件及手柄切换。

基础步行每秒 1.8 米，跑步每秒 8.52 米。这个值已含相对旧版的 50% 提速。改动时按相同的平地时间复验距离，另核楼梯碰撞、手柄、触屏和联机远端步态，见[运动回归](tests/running-pace.test.mjs)。

## 3.4.0 城市生活与校区

[本版玩法](docs/play.md) · [协作与测试](CONTRIBUTING.md) · [自建网站](docs/hosting.md) · [校园机位](tests/school-shots.md) · [羽毛球](tests/badminton.md) · [手机应用](src/online/phone-apps.js) · [互助下载](tests/peer-distribution.md)

默认入口是 tfgta.com，页面与服务同源。登录、战场和分包必须严格核对 Host 和 Origin，两站的本地浏览器数据独立。首次载入与更新要分别验证。版本规则仍为 3.x，历史主版本限制继续生效。

## 3.1.0 驾驶、入场和同步

3.x 分支保持主版本兼容。变更次版本或修订号后，重新验证升级和存档。

- 由 [街区版本记录](tests/release-3.0.0.md) 查测试入口和网络实测。主程、离线包及托管包按同一 VERSION 生成，受控区分静态网页与仅服务端文件。服务器敏感词库不可打包到网页。
- 改动门店位置同时检查 hosting/online/workshop-bays.mjs 和对应街景模型、工位、门前导航与代驾末段，保留车位冲突检测。改动车型同步复核轮毂、座舱坐姿、车顶、车辆轮胎和改装预览。
- 桌面用户失去捕获且没有其他界面时显示返回面板。主动选择兼容控制后打开背包再回来仍应正常。测试脚本模拟浏览器允许或拒绝捕获，WebView2 无真实手势时不会自动获权。上线后另做真实输入抽查。
- 联机地形和新室内按世界坐标和固定种子生成。传送、碰撞、破坏恢复、远近切换和玩家状态要以同一位置为准。进入街区的异步优化见[实测记录](tests/world-stream.md)。

## 2.9.0 成都街景和互动

- 沿用现有世界原点、投影、房产和交通标识。先核对[建筑来源和避让](tools/chengdu/footprints.md)及[天府大道](tests/tianfu.md)的手工范围，再调整填充楼和街边布点。保留软件园 D4、皇庭国际、环球中心、in99 及楼层和出入口。建筑高度按[来源和误差](tools/chengdu/height_sources.md)查阅。
- [街头事件](tests/city-life.md)、[摊贩](tests/chengdu-stalls.md)、[临停](tests/side-parking.md)和[河岸](tests/jinjiang-boats.md)按近区刷新。调整街边可用地后复查重叠、远离回收、回程和存档。驾驶与[步行瞄准](tests/mobile-sight.md)的触点须在上下车、开手机与切换输入设备时释放。
- [工位和驾驶](tests/touch-and-workday.md)、[电话](tests/company-calls.md)、[蛋烘糕](tests/cake-stall.md)、外卖和购车用本机回环做真实收据与重连检查。新载具保留原编号。地铁跨街面和站内局部场景时看[地铁步行路径](tests/metro-passage.md)。[完整记录](tests/release-2.9.0.md)。

## 2.8.1 乐狗工位与通勤

**按座位直达 · 每次过闸提示 · 屏内操作 · 三步交付**

1. [通勤界面](src/online/life.js)在确认按钮上显示服务端报价，D4 楼内为 ¥0。确认前按[办公室布局](src/city/software-park/d4-offices.js)排除客户端已损坏的家具。[房间服务](hosting/online/life.mjs)重新核验位置、楼层、订单、占用和余额，按稳定的角色 ID 分配三楼工位，一次扣款和一次传送。旧的路边下客和等待上楼流程已移除。网约车业务保持独立。
2. 三楼有 41 组工位，每组 6 把椅子。维护 D4 时联查 `officeStops`、`layout`、`officeRoster`、`officeChair`、[椅子](src/scenery.js)和 [Workday.eye](src/gameplay/workday.js)。组序号、朝向、椅子种子、层高或家具数量变化后，需重测全部座椅和离座点。门禁见 [StudioGate](src/gameplay/studio-gate.js)，以实体中柱和实际过线为准。
3. [班次内容](src/gameplay/workday-content.js)和服务端的时长、阶段要对应。班次时钟只用于剧情。AI 可在离座时继续计时，回复 GD 后才能修复并验证。版本 2 的工作记录会合并旧版进度，保留本班开始时间和已完成的人工操作。已发放工资的记录保持结清。见[验收](tests/release-2.8.1.md)。

## 2.8.0 街区、建城与城市交互

**模式先行 · 实时房间 · 服务器结算 · 照片留本机**

1. [入口](src/ui/launch.js)先展示封面和选项。选择模式后才开始准备世界。[登录](src/online/entrance.js)和[定制](src/online/character.js)可以提前交互。登录完成和世界可用是两项条件。检查 `#splash` 的 `data-stage="street"` 判断可玩，避免用首页按钮出现、隐藏菜单或固定延时判断。共用世界的分段任务在 [run.js](src/run.js)、[city.js](src/city.js) 和 [chengdu.js](src/chengdu.js)。分段时保留种子、几何生成次序、材质共享和碰撞编号。对照输入响应、地形与道路后再调整调度。单次 GPU 操作可能超过时间预算。
2. [手机](src/online/phone.js)负责桌面、目录、返回与收起，图标及分组见 [phone-icons.js](src/online/phone-icons.js)。[短信](src/online/inbox.js)转到地图或目标应用，未读数用稳定序号保存。相机由 [lens.js](src/online/lens.js) 读取游戏画面，网页端 [album.js](hosting/album.js) 用本机 IndexedDB 保存，按玩家隔离。校对 [中英文本](src/ui/language/life.js) 时同时测竖屏、窄横屏和手柄。
3. [街区生活服务](hosting/online/life.mjs)处理通勤报价、工位校验、上班、销售电话、房产与已读状态。[客户端](src/online/life.js)只显示报价和确认结果。通话时长、阶段顺序、同次交易、钱包上限和破坏状态在服务端校验，沿用账号数据与余额流水。销售通话只在收到 `paid` 后显示 +5。工位见 [workday.js](src/gameplay/workday.js)，分支和输出见 [workday-content.js](src/gameplay/workday-content.js)。模拟门禁、AI、Jira、电话均在游戏内部。
4. [住宅](src/chengdu-map/places-homes.js)与服务端 `residences` 通过固定 ID 对齐。楼层、朝向、建筑落点、楼梯、电梯上下口、阳台边界、购入传送点和地图标记需要一起核对。保留 D4 的工位、门禁与办公楼出入口。新增地图建筑时排除已制作的建筑轮廓，避免重复碰撞和遮挡。
5. [世界 Boss](hosting/online/world-boss.mjs)、[场地](hosting/online/field.mjs)和[巡逻](hosting/online/patrol.mjs)负责遭遇、追击、掉落与奖励。街区 AK 的内部名为 `storm`，战场枪表单独维护。[难度基准](tests/world-boss.md)区分固定种子模拟和真实计时三端回环。[载具市场](hosting/online/motor-market.mjs)和[载具服务](hosting/online/motor.mjs)维护价格、送车、所有权和在线移动，见[车型与驾驶](tests/motor-design.md)。
6. [发布记录](tests/release-2.8.0.md)与[测试说明](tests/README.md)给出验收范围。公开站点仅做匿名探测，交易、验证码、经济及库存用本机隔离房间。实际发布用独立游戏站点，保留上版清单、缓存基础包和数据库快照。

## 2.7.0 人物、动作与 Online 形象

**共用部件 · 稳定编号 · 身份与装备分层 · 单独保存外观**

1. [外观字段](hosting/online/character.mjs)是客户端和服务端共用的定义，由 [sources.mjs](tools/sources.mjs) 在打包时注入。版本 1 的首项固定为 1，后面按顺序保存性别、脸、肤色、眼镜、发型、发色、帽型、帽色、上衣、衣色、裤型、裤色、鞋色的整数下标。已有字段内只向末尾加选项。重排、删除或增加字段需要新版本读取和迁移逻辑。新增选项同时核对英文、缩略图、帽发组合、远近模型、参数范围及 [测试](tests/character.test.mjs)。
2. [catalog.js](src/people/catalog.js) 定义六套预设和路人职业组合。路人外形由稳定标识、职业、既有变体和配色生成，避免每帧抽样。角色从步行切到乘车或交给另一台客户端模拟时，应保留身份。用 [world.js](src/people/world.js) 区分基础搭配、穿戴、战场造型和临时效果。卸装不修改基础搭配。
3. [model.js](src/people/model.js) 使用局部毫米坐标，正面朝 +Z。[actors.js](src/actors.js) 提供人体姿势、表情和手部道具，骨盆和躯干分别变换。[footwork.js](src/footwork.js) 在碰撞结算后按实际位移推进步幅，支撑脚锁在世界坐标。坐骑、载具应先检查模型朝向和座位基准。界面复用 [view.js](src/people/view.js)，街区通过四组实例化几何体批量提交，远处降低细节。
4. [studio.js](src/people/studio.js) 管理选择与试穿，[online/character.js](src/online/character.js) 负责登录后编辑、保存、取消和恢复。外观只随登录、名单或确认更新发送。新玩家和旧档无记录的玩家使用同一入口。客户端在保存回执或重新连接后读到一致结果才进街区，超时不重复写入。
5. [room.mjs](hosting/online/room.mjs) 按登录身份、会话阶段、字段范围、保存频率和记录版本校验。SQLite 表 `character_styles` 按用户单独保存，形象不并入货币、背包、昵称和战场装备。相同内容可重试，过期版本返回最新记录，不覆盖其他客户端已保存的选择。新增表可由旧版忽略，回滚时保留线上现有玩家库。

复测步骤见[离屏回归入口](tests/README.md)，验收记录见[2.7.0 验收](tests/release-2.7.0.md)。

## 2.6.0 成都地图扩展

**软件园精修 · 东南路网 · 兴隆湖 · 赛时保护 · 操作反馈**

本轮基于 2.5.0 上线时的实际工作树继续。首轮离线测试保留原版号，地标确认和场景破坏统一后将 VERSION 调至 2.6.0。正式版信息见 [游玩指南](docs/play.md)。分区索引见 [地图扩展](MAP-NEXT.md)，新增入口及实测总表见[地图扩展记录](tests/expansion-map.md)。

- 地图以米为单位，X 朝东，Z 朝南。固定街区比例和末行 `coast=1880` 仍供格网索引、锦江南岸和老街区使用。海岸改用 `seaStart=18880`，船与水面高度共用 `seaDatum=-1.2`。新增对象请先区分固定格网、实际海岸和世界最南端 `south=20500`。五组湖区用 [lakes.js](src/chengdu-map/lakes.js) 的岸线索引和三角面，生成方法见[数据说明](tools/chengdu/README.md)。
- [园区与沿街建筑](tests/park-expansion.md) 包括软件园、皇庭国际、基坑和会展片区。[新增地标](src/chengdu-map/places-south.js) 按片区生成。局部坐标在 `place` 指定的地块中旋转，`pinSite` 同时设步行入口与航拍。用 `section` 划分可独立破坏和修复的单元，`fine` 放近处装饰，支撑和碰撞写入基底。地标主入口要保留 `approach` 路径，并通过道路落脚检查。调整后校验 [195 个独立单元](tests/avenue-damage.mjs) 及 [服务端碰撞表](tests/avenue-map.mjs)。
- [道路和车流](tests/expansion-roads.md) 从第二个 CDR1 数据流追加。道路编号用于多人移交。改名以 `displayName` 和 [road-search.js](src/ui/atlas/road-search.js) 的别名为先。医院、加油站、充电站、1 号线和入口的对应文件见[南段服务](tests/expansion-services.md)。改地铁口、路面或建筑时一起检查站口进出、步行至设施、司机接送、联机交通索引和高速接缝。
- [存档坐标](hosting/online/accounts.mjs) 的 `mapEpoch` 和[破坏目录](hosting/online/rubble-shared.mjs) 是两套独立迁移。旧海岸用冻结的 [legacy-catchment.mjs](hosting/online/legacy-catchment.mjs) 判断旧堤、滩涂和水下落点，旧房屋以几何匹配重排，避免把某栋的伤痕转给新建筑。后续重排索引需要单独准备旧表，使用隔离数据库验证二次读取。
- [RaceWard](src/raceward.js) 提供赛道盒、射线、爆炸和退出位置计算。[客户端](src/raceProtection.js) 管禁火、护罩、清场和显示，[服务端](hosting/online/track-protection.mjs) 以活动状态为准。调整路线或高度后重新导出赛道及[离场点](tests/ward-exits.mjs)，复查同一路线多局并行、上下层和退出。真实双端过程见[赛道保护](tests/ward-online.md)。
- 短操作反馈用 `tip(message)`。命中数值从实际扣减量生成，展示规则见 [UI-GUIDE.md](UI-GUIDE.md)。[轮胎印](src/roadkit.js) 按游戏内时间保留 60 秒，暂停时停止计时。路面修复后按帧分批复核接触面。

**首帧与高速加载。** 主画面经过抗锯齿处理时和反射相机共用线性颜色。新增大材质先核对实际输出目标，再在 [run.js](src/run.js) 里复用 `warmWorld`。只有浏览器支持并行编译时才提前准备。地形在 `channelMask` 初始化之后，近海和边界植被在接近对应区域时准备。离屏性能脚本单独记录首次绘制和稳定后的帧间隔。

路灯光斑和道路开孔共用一张 1280 × 1280 的局部遮罩。仅在 32 × 32 的光斑画布上使用 `willReadFrequently` 提示，避免首次叠加光斑时出现长帧。局部遮罩继续使用原来的加速绘制和红、绿、蓝通道，分别表示开孔、地面灯和高架灯。小地图调用 `Longquan.radar(g,x,z,半宽,半高)`，半宽与半高按可见范围换算为游戏米。远大坝和龙泉山独立生成缩略图，地图转动时按对角线的一半留出余量。

更新生成表前先运行[回归命令](tests/README.md)，确认差异归属后仅对需要更新的表加 `--write`。交叉核对站点和离线包，开发测试包使用独立输出路径。

## 从一个小改动开始

两个人同时改一辆车时，甲改雨刷摆角，打开 `src/vehicles/body/windows-and-lights.js` 里的 `wipeGlass`。乙改轮毂配色，打开同目录 `wheels-and-beacons.js` 里的 `discKit`。原来这两处都在 `garageplus.js`，现在两人各改一个文件，入口、脚本顺序和版本号都可以保持原样。

建议从同一份完整源码拉各自的分支。先合入一次目录整理，再分别开始功能开发。已有分支若还在修改旧的大文件，先找同名函数，按函数把修改迁到新位置，保留另一人的改动和入口引用。交接时确认新增目录、`tools/sources.mjs` 和测试文件一起纳入版本管理。

## 成都街区与联机破坏

[地标选址与建模](tests/avenue.md) 对应 `src/chengdu-map/places-avenue*.js`，[医院落点](tests/hospitals.md) 对应 `src/hospitalNet.js` 与 `hosting/online/hospitals.mjs`。[破坏、堆积与施工](tests/rubble.md) 汇总 `src/rubbleNet.js`、`src/online/rubble-*.js` 和 `hosting/online/rubble*.mjs` 的分工、地址表更新方式及双端专项测试。

## D4 与联机活动

- 门廊与内部健身房在 `src/city/d4/`。西侧、南楼共用 B1，南口的地面开洞、坡度、车库标签与地图入口见 `south-garage.js`。变动室内陈设后复核 `hosting/online/arena-spots.mjs` 的一楼、二楼落点。
- 摊位共用 `hosting/online/river-menu.mjs`。构建时注入同一份菜单。外观、对话与交易分开处理。单车簇在 `src/vehicles/shared-bikes.js`，骑离和停回沿用 `src/fleetNet.js` 与 `hosting/online/motor.mjs` 的载具身份。
- 车友会报名面板在 `src/online/activity-signup.js` 和 `src/ui/styles/races.css`。匹配队列用每条赛道现有的房间，在第一名报名时确定结束时刻。加入和离开只更新名单，最后一人离开释放赛道。服务端 `activity.mjs` 在到时检查余额、在线情况和车辆。客户端根据剩余时长播放秒数。列队与成绩在 `activity-race.mjs`，电脑车按 `activity-pace.mjs` 的路线和时钟求位置。
- 直连失效先恢复服务器转发，再探测单跳中继。连接切换只换传输路径。`src/zoneNet.js` 和 `hosting/online/zone.mjs` 管理分区写权限，驾驶者保留驾驶模拟。复测切换要同时观察授权版本、事件序号与钱包。

## 街区同步与维护

街区采用状态同步。客户端先在本机响应移动，定期上传位置和动作，其他玩家按收到的快照插值。附近可走 WebRTC，WebSocket 下发增量和周期性完整状态。区域接管用于交通和环境，人物生命、物品、扣费和结算由房间确认。客户端无须等待所有人同一帧的输入。街区上限 60 人，吃鸡单局 30 人。请同时检查两个 30 位可见性掩码和入场排队。

- [头顶名与血量](src/online/nametags.js)、[即时操作与任务](src/ui/hud/street.js)、[鼠标释放](src/input/pointer-lock.js)、[结算卡](src/online/receipts.js)与[界面指南](UI-GUIDE.md)共用同一套优先级。任务的可交互对象与按键检测共用距离与优先级。
- [装备](hosting/online/gear.mjs)和[倒下掉落](hosting/online/street-drops.mjs)以服务端物品和账本为准。每件非枪械装备独立抽取。掉包导致暂时超重时仍能整理和换包。倒地和救护车只在其他人的视角播放。
- [轮胎动力学](src/vehicles/dynamics.js)的手刹轴、重心和胎面摩擦按虚构车型表调校。S 点刹后过渡到制动调节，空格直接锁定配置轴。模型参考 [Bosch ABS](https://www.bosch-mobility.com/en/solutions/braking-systems/antilock-braking-system/)、[ADAC 制动测试](https://www.adac.de/rund-ums-fahrzeug/ausstattung-technik-zubehoer/reifen/reifentest/sommerreifen/225-40-r18/michelin-pilot-sport-5-id-4970/) 和 [NHTSA 车辆侧翻研究](https://crashstats.nhtsa.dot.gov/Api/Public/Publication/812444#page=12)。[画质](src/performance.js)优先沿用玩家手动设置。自动档有升降门槛，目标 60 帧。
- [维护开关](hosting/online/maintenance.mjs)跨服务进程保存在状态目录。维护时关闭新准入，通知当前连接并以正常路径保存玩家进度。[旧页面](hosting/update-notice.js)保留预计完成时间，每次顺延五分钟，确认状态服务重新开放才给刷新按钮。网络中断不可当作维护完成。

## 网约车司机

[订单](hosting/online/driver-jobs.mjs)与[站点](hosting/online/driver-stops.mjs)由街区服务管理。客户端只提交 list、accept、cancel 和报价 ID。服务端校验上车点、主驾、空位、低速停靠、连续移动以及终点，消费预约再记账。乘客使用空闲乘客座，清理时核对乘客标识，不能误清真人。新增或调整站点后重跑 [实景路肩检查](tests/driver-stops-map.mjs)，确认乘客侧、人行道、路面层高和出发路线。

[手机接单](src/online/driver.js)和[乘客](src/online/driver-beacon.js)由 motorNet 装配。任务使用临时地图点 902，与个人自选点隔离。查看地图不会触发出租车预订，任务结束只在自己仍占用导航时还原原标记。接人与送达共用 HUD 和地图图形，跑腿保留包裹图标。[端到端回归](tests/driver-online.mjs)须验证取消、驾驶、乘客、账单和退出。

## 找文件

在工程根目录用 Node.js 22 或更高版本执行。脚本只读本地源码，无需安装 npm 依赖。

```powershell
node tools/locate.mjs d4Window
node tools/locate.mjs d4-delivery-lockers.js
node tools/locate.mjs "投篮"
node tools/locate.mjs "#teaTiles"
node tools/locate.mjs city-77bc0b94baebacc9.js:28345:13
```

例如第一条会把 `src/city/software-park/d4-windows.js:9` 排在调用者之前，右侧箭头指出它由 `src/parkreal.js` 引入。文件名、函数名、中文、CSS 选择器都可查。最后一条是 1.5.0 的例子，可以换成报错里的完整脚本地址。文件指纹不符时先切到对应源码。手上只有行号时，可查 `web:28345` 或 `offline:28345`，这两种写法按当前构建计算，不校验版本。

下表路径相对 `src/`。最后一列可以接在 `node tests/run.mjs` 后，作为相邻功能的回归起点。

| 要改什么 | 先看哪里 | 建议回归 |
| --- | --- | --- |
| 绕城路网和多层通行 | `cddata.js`、`cdroads.js`、`chengdu-map/network.js`、`contacts.js`、`survey.js`、`itinerary.js` | chengdu citydrive cityclear solidroad |
| 地形、分块和地标 | `cdterrain.js`、`cdplaces.js`、`chengdu-map/stream.js`、`blocks.js`、`structures.js`、`stations.js` | chengdu slopes landscape touch |
| 搜路和漫游 | `ui/atlas/road-search.js`、`ui/atlas/directory.js`、`chengdu-map/traffic.js`、`challenge.js` | chengdu citymap challenge touch |
| 软件园 C、D 区外立面、门窗 | `city/software-park/`，重点看 `c-blocks.js`、`d4-windows.js`、`d4-entrances.js` | `campus entrance` |
| D4 大堂、健身房、办公区、取件柜 | `city/d4/club/`、`city/d4/`、`city/park-details/d4-delivery-lockers.js` | `courtyard campus bodies` |
| 楼层、楼梯、电梯、家具 | `buildings/interior/`、`city/park-interior/` | `entrance structure` |
| 店招、底商、茶府桌椅 | `storefronts.js`、`retailwest.js`、`teahouse.js` | `retailwest teahouse` |
| 远大 A/B 馆、住宅、山湖和水流 | `city/yuanda/`、`yuandadam.js`、`render/water/` | `yuandadam water` |
| 倒影、水幕与喷雾 | `render/reflections.js`、`hydro.js`、`city/north-gates/water.js`、`destruction/particles.js` | `reflections water trafficShadows` |
| 西岭坡面、龙泉折返坡、东岭远山 | `city/mountain/continuous-slope.js`、`grade-pass.js`、`eastern-range.js`、`horizon.js` | `slopes landscape routecup` |
| 地图、周边兴趣点与传送 | `atlas.js`、`ui/atlas/`、`ui/styles/city-map.css`、`gameplay/exploration-hud.js` | `citymap startup touch gamepad languages` |
| 车身接触、墙板与护栏承载 | `traffic.js`、`vehicles/damage/obstacle-impact.js`、`destruction/street/impacts.js` | `roadload solidroad crashimpact racedrive motorsport planters` |
| 步速、跑步镜头、烬羽升力与镜头 | `motion.js`、`input/walking-camera.js`、`vehicles/dispatch/dragon-flight.js`、`firefriend.js` | `comfort gait padride racedrive` |
| 城区、山地、地铁站台和列车 | `city/downtown/`、`city/mountain/`、`city/metro/`、`subway.js` | `landscape metro` |
| 路面、交通灯、车流与行人反应 | `city/roads/`、`vehicles/traffic/`、`gameplay/pedestrians/` | `trafficShadows street` |
| 车身、驾驶舱、车损 | `vehicles/body/`、`vehicles/cockpit/`、`vehicles/damage/`、`vehiclepieces.js` | `cockpit vehiclepieces crashimpact` |
| 环球竞速、龙泉山、赛道名次与计时 | `grandprix.js`、`longquan.js`、`routecup.js`、`cupview.js` | `racedrive routecup` |
| 支撑、断裂、坍塌、街道设施 | `destruction/`、`destruction/street/`、`members.js`、`sourcecut.js` | `fracture sourcecut fallimpact` |
| 光影、材质、天气 | `render/`、`weather.js`、`ceilinglight.js` | `startup trafficShadows` |
| 生物造型、骑龙、伙伴 | `creatures/`、`creatures/dragon/`、`firewing.js`、`orbteam.js` | `companions wingfall padride` |
| 键鼠、触控和手柄 | `input/`、`controller.js`、`padmenus.js`、`padhud.js` | `controls touch gamepad padride padactivities` |
| 加载和暂停署名 | `layout.html`、`panels.js`、`ui/styles/pause.css` | `startup routecup touch` |
| 暂停菜单、设置、操作提示 | `ui/pause-menu.js`、`ui/settings.js`、`ui/hud/`、`ui/styles/` | `controls gamepad touch` |
| 道具、放置、挑战、成就 | `gameplay/items/`、`gameplay/challenge/`、`gameplay/achievements/` | `pack placement challenge` |
| 钓鱼、篮球、网球 | `angling.js`、`court.js`、`tennis.js` | `angling padactivities` |
| 四川麻将、斗地主规则与桌面交互 | `bloodbattle.js`、`mahjong.js`、`doudizhu.js`、`landlord.js` | `teahouse padactivities` |

## 怎样新增功能

- **只调已有行为**　先改对应功能文件。只改外观时优先在 `ui/styles/` 找同名样式，再检查桌面和触屏。
- **给已有功能增加独立实现**　把一组完整函数或 CSS 规则放进对应子目录，在原入口需要这些定义的位置单独写一行引用。下例已经存在，无需重复添加。

```js
/* @include vehicles/body/windows-and-lights.js */
```

- **两人需要改同一个入口时**　先约好共享状态、函数参数和结果，由一人接入口，另一人写实现与测试。只有新增顶层脚本才需要改 `src/order.txt`。只有发布新版本时才统一改 `VERSION`。
- **新增测试**　在 `tests/scenarios/` 找相邻场景。共用工具和场景分派在 `tests/scenarios.js`，单独的专项测试在 `tests/`。新增场景时在 `tests/run.mjs` 登记名称和需要加载的新脚本。测试只注入临时回归页。

`tools/sources.mjs` 在构建时按原位置展开引用。入口负责闭包、初始化、调用顺序和对外接口。子文件沿用插入点的局部变量，依然可能受其他文件中的同名变量、初始化顺序或共享状态影响。新功能可用独立闭包封装私有状态，跨功能调用尽量只依赖其公开方法。避免整批格式化旧入口。

游戏路径相对 `src/`，测试路径相对 `tests/`。用正斜杠和同类型后缀，每个子文件只引用一次，避免嵌套、绝对路径和跨目录回退。新文件建议 UTF-8、LF。打包时子文件沿用入口引用行的换行方式，保留历史脚本原有字节。

## 三种模式的场景破坏

[配置](hosting/online/scene-damage.mjs)定义每种枪的楼体损伤、普通楼上限、爆炸系数和拳击参数。服务端直接导入，[构建器](tools/sources.mjs)按原行嵌入离线和网页客户端。调整这些数值时只改这一处。战场只在正式开战后响应武器破坏。赛道保护先于场景损伤判定，角色与护甲伤害走各自的战斗链路。

- [开火时的场景参数](src/gameplay/combat/street-impact.js)从每把枪的街区初始等级取值。枪弹直击、双陨星、引力场和冰弹沿用发射时的参数。个人探索的裂隙重炮、车载重炮按街区迫击炮处理，保留原本打怪的数值。近战、建筑支撑、原件切分和地表挖掘在相应的命中路径处理。
- [街区与战场](hosting/online/rubble.mjs)按开火凭据去重。两种房间在立面编号的高位写入相同的整数累计损伤。低位仍是命中位置。已开始的旧战场不跨维护恢复。个人探索用[本地楼体记录](src/online/rubble-lots.js)对同次开火去重，不启动在线修复计时或联网请求。
- [三模式实测](tests/scene-damage.mjs)覆盖开火、立即换枪、战场准备期、墙体损伤、路坑深度和服务端回放。地名或英文按钮改动后运行[地标场测](tests/public-landmarks.mjs)，核对正式名称、别名、导航、标记和抵达。详见[验证步骤](tests/README.md)和[结果](tests/release-2.6.0.md)。

## 合并前怎么验

```powershell
node --test tests/build.test.mjs tests/sources.test.mjs tests/cddata.test.mjs tests/cdplaces.test.mjs tests/mahjong-rules.mjs tests/doudizhu-rules.mjs
node tests/run.mjs --build-only
node tests/run.mjs cockpit vehiclepieces
node tests/run.mjs
```

前两条可在没有图形宿主的电脑上执行，检查漏引、重复引用、语法、定位、构建和规则。后两条用 Windows x64 的 WebView2 离屏宿主运行游戏，第三条是车辆示例，第四条跑全套。宿主准备与场景说明见 `tests/README.md`。涉及加载器或访问服务时，加跑 `python -B tests/site.py`。

## 玩家实际拿到什么

从 1.7.0 起，单文件版用浏览器原生 gzip 解压内联主脚本。离屏测试用 `unpack(build())` 取得原始源码，插入仅供测试的脚本后再用 `pack` 封装。调试行号仍对应展开后的脚本。网站版构建器自动解包，保留独立的主脚本和差量更新流程。地图数据与工具见 [路网说明](tools/chengdu/README.md)。

| 方式 | 构建命令 | 结果 |
| --- | --- | --- |
| 双击离线游玩 | `node build.mjs` | `dist/守护软件园.html` 自带游戏内容。旁边的声明文件仅用于阅读器校验。 |
| 网站首次打开 | `node build-hosted.mjs dist/site` | 网页入口、背景、图标和一个按内容命名的游戏主脚本。样式已内联。 |
| 网站老玩家更新 | 在网站构建命令后追加旧版未压缩的主脚本路径 | 有对应缓存时尝试一份差量，校验失败回退到完整主脚本。 |

两条构建命令只生成本地文件。源码目录、测试和定位工具都不会随网页分发。导航工具覆盖游戏逻辑和样式，加载页、页面模板、第三方库及网站服务分别看 `src/boot.js`、`src/base.html`、`src/layout.html`、`vendor/` 和 `hosting/`。
