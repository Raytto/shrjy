# 守护软件园离屏回归测试

在工程根目录运行。基础离屏测试使用 Node.js 自带模块，无需 npm 安装。实机运行需要 Windows x64 和 WebView2。按 [离屏宿主说明](../tools/film/README.md) 构建一次 `tools/film/previewHost.exe`，也可用 `--host` 指定已编译的同款宿主。

[破坏、堆积与施工](rubble.md) 另列原件切分、双端同步、区域接管、断线恢复和局部施工的专项命令。双端脚本使用 Node.js 24 和联机服务目录已有的 `ws` 依赖。地图落点、行车辨识度与复活点见[天府大道沿线地标](avenue.md)和[成都医院](hospitals.md)。

## 3.4.0 输入、街区和四中

先选一个新的可写测试目录，设置 `CWW_JOB_RUNTIME` 保存截图、日志、临时浏览器配置和测试数据库。`SHRJY_HOST` 指向离线文件宿主 `previewHost.exe`，`SHRJY_QA_HOST` 指向网址宿主 `qaHost.exe`。两种入口分别检查本机文件和受支持的网站。联机专项先在 `hosting/online` 运行 `npm ci`。循环测试用隔离账号和模拟短信，同一时间只跑一组图形用例。

以下示例在独立的 PowerShell 会话运行，`$html` 为已构建的离线文件路径。`SHRJY_PACKAGE` 为网站构建目录，需要同级的同名追加 `.json` 的版本清单。循环内三项使用本机回环服务。

```powershell
$hash=(Get-FileHash -Algorithm SHA256 -LiteralPath $html).Hash.ToLowerInvariant()
node tests/legou-laps.mjs $env:SHRJY_HOST "--html=$html" "--sha256=$hash"
node tests/solo-clock-play.mjs $env:SHRJY_HOST "--html=$html" "--sha256=$hash"
node tests/school-hoops-live.mjs $env:SHRJY_HOST "--html=$html"
foreach ($fixture in 'entry-to-school','online-login-view','online-cap') {
    $env:SHRJY_FIXTURE="tests/$fixture.mjs"
    node tests/online-game.mjs custom
    if ($LASTEXITCODE) { throw $fixture }
}
Remove-Item Env:\SHRJY_FIXTURE
```

- [从入口走到四中](entry-to-school.mjs) 只通过玩家可见的控件操作。检查作者顺序、入口文案、正常登录不展示人数、手机调时和地图传送。登录专项另测中英文、已有账号和满员排队。
- [单人滚轮](solo-clock-play.mjs) 可加 `--en` 和 `--touch`。验证跨日、取消、固定昼夜、未完成订单和校园保护。两个相同的时分按同一分钟处理。
- [投篮](school-hoops-live.mjs) 在八个篮筐投球。键盘操作读取当前字母，抬起其他键应保留蓄力。联机用 `node tests/school-hoops-online.mjs "--html=$html"`。
- [摸摸猫狗](pet-neighbours.md) 用键盘和触屏分别检查五类随行动物、两种散养动物、主人对话、标签点击、飞盘和重进。联机测试使用独立回环账号。
- [自动阵雨](rain-frequency.test.mjs) 在单人和联机分别比较 100 个原雨次，校验手动覆盖、跨日和重连。
- [乐狗卡丁](legou-laps.mjs) 从场地报名跑完三圈。恢复或变更附近场地时，一并检查码头、摊位、锦江快艇、行人和街车的入口。

## 2.9.0 街景、地铁、工作和手机

[实机证据与版本校验](release-2.9.0.md) · [反馈图摘要与专项脚本索引](first-round.md) · [双层站厅](metro-passage.md) · [驾驶与上班](touch-and-workday.md) · [双指瞄准](mobile-sight.md)

联机回归使用项目自己的回环房间、临时数据库和测试短信。准备好 `SHRJY_QA_HOST` 后，在 PowerShell 设置 `$env:SHRJY_FIXTURE = 'tests/rider-order.mjs'`，运行 `node tests/online-game.mjs custom` 验证领车、穿衣、驾驶和送达。切为 `tests/transit-client.mjs`，运行 `node tests/online-game.mjs custom metro` 验证乘车断线重连。公网只用匿名入口、资源摘要、握手和单人模式检查。

## 2.8.1 乐狗工位、门禁与报价

**车费可见 · 直达空位 · 独立班次时钟 · 结算仅一次**

按[本次发布记录](release-2.8.1.md)复核。下列用例沿用已编译的 WebView2 宿主和回环账号。发布包测试先把 `SHRJY_PACKAGE` 指向含 web 的目录，旁边保留同名追加 .json 的构建元数据。移除该变量时测试本地构建。公网回访测试在旧版先进入街区，确保建城完成后再切换版本。

```powershell
node --test tests/life.test.mjs tests/studio-gate.test.mjs
if ($LASTEXITCODE) { throw 'Desk and gate tests' }
$oldFixture = $env:SHRJY_FIXTURE
$oldWait = $env:SHRJY_REAL_WAIT
try {
    $env:SHRJY_REAL_WAIT = '1'
    $env:SHRJY_FIXTURE = 'tests/life-online.mjs'
    node tests/online-game.mjs custom work
    if ($LASTEXITCODE) { throw 'Full shift' }
    $env:SHRJY_FIXTURE = 'tests/studio-screen.mjs'
    foreach ($screen in 'desktop','english','portrait','short','wide','small','free','poor') {
        node tests/online-game.mjs custom $screen
        if ($LASTEXITCODE) { throw $screen }
    }
} finally {
    $env:SHRJY_FIXTURE = $oldFixture
    $env:SHRJY_REAL_WAIT = $oldWait
}
```

## 2.8.0 街区生活、地图、联机与操作

[发布验收](release-2.8.0.md) · [世界 Boss 样本](world-boss.md) · [驾驶与售价](motor-design.md)。先按下文准备宿主和隔离运行目录。整包测试设置 `SHRJY_PACKAGE` 为版本目录，目录旁保留同名追加 `.json` 的构建元数据。下列命令只面向本机测试服务，Windows PowerShell 从游戏工程目录运行。

```powershell
$files = (Get-ChildItem -LiteralPath tests -Filter '*.test.mjs' -File).FullName
node --test @files
if ($LASTEXITCODE) { throw 'Node tests' }
python -B tests/site.py
if ($LASTEXITCODE) { throw 'Site tests' }
node tests/run.mjs --host tools/film/previewHost.exe
if ($LASTEXITCODE) { throw 'Game scenarios' }
node tests/world-boss-balance.mjs 24
if ($LASTEXITCODE) { throw 'Boss samples' }
$priorFixture = $env:SHRJY_FIXTURE
$priorWait = $env:SHRJY_REAL_WAIT
try {
    $env:SHRJY_REAL_WAIT = '1'
    foreach ($test in 'character-online desktop','mode-entrance','street-maintenance','street-controls','life-online phone','life-online links','life-online homes','life-online work','motor-touch','motor-flight','world-boss-online desktop','world-boss-online elite6','world-boss-trio trio') {
        $name, $arg = $test -split ' ', 2
        $env:SHRJY_FIXTURE = "tests/$name.mjs"
        node tests/online-game.mjs custom $arg
        if ($LASTEXITCODE) { throw $test }
    }
    $env:SHRJY_FIXTURE = $null
    node tests/online-game.mjs both
    if ($LASTEXITCODE) { throw 'Street pair' }
} finally {
    $env:SHRJY_FIXTURE = $priorFixture
    $env:SHRJY_REAL_WAIT = $priorWait
}
```

[生活流程](life-online.mjs)依次验手机和本机相册、短信入口、五处房产、通勤和上班。`work` 现按 2.8.1 验证三段派活、移开镜头、离座续做、回复 GD 和工资入账。回环注册用测试验证码。开场页按钮可操作时世界尚未就绪，进入个人探索后应等 `document.querySelector('#splash')?.dataset.stage === 'street'`。公网脚本只走匿名路径，旧缓存验证必须在切换前用 [public-smoke.mjs](public-smoke.mjs) 的 `prime` 模式准备。

## 2.7.0 角色定制与动作

[完整验收](release-2.7.0.md)。从工程根目录运行，按本页后文准备两个离屏宿主和联机依赖。使用版本目录时设置 `SHRJY_PACKAGE`，同名追加 `.json` 的构建元数据需放在目录旁边。省略时测试当前源码构建。

```powershell
node --test tests/character.test.mjs tests/sources.test.mjs
node tests/run.mjs --host tools/film/previewHost.exe characters gait
node tests/character-plates.mjs tools/film/previewHost.exe hero-0 rear-0 looks-0 crew-1 act-0
$env:SHRJY_FIXTURE = 'tests/character-online.mjs'
foreach ($size in 'desktop','portrait','short','narrow','english') {
    node tests/online-game.mjs custom $size
    if ($LASTEXITCODE) { throw "角色定制 $size" }
}
$env:SHRJY_FIXTURE = 'tests/character-link.mjs'
node tests/online-game.mjs custom
Remove-Item Env:SHRJY_FIXTURE
```

[角色场景](characters.js)检查各选项、动作、近远层级和多人同屏。截图脚本在游戏内安排人物与机位，仅用于验收，写入本次运行目录。[单端](character-online.mjs)验证首登、横竖屏、预览、换装、回读、取消及重新保存。[双端](character-link.mjs)在服务写入后截断回执，检查恢复、对端同步及换号隔离。使用临时数据库和本机短信桩。变更装备或入场逻辑后继续跑 `gear-ui`、`street-auth`、`street-profile`、`street-maintenance` 和 `arena-ui`。

## 2.6.0 正式地名与三种模式的场景破坏

[验证结果](release-2.6.0.md)。从工程根目录运行。前两项用 Node.js，第三项使用离屏游戏。最后一项通过本地网站模式进入个人探索，用中英文界面完成两处地标的搜索、标记、传送与到达提示核对。

```powershell
node --test tests/scene-damage.test.mjs tests/sources.test.mjs
node tests/rubble-service.mjs
node tests/scene-damage.mjs "$env:CWW_JOB_RUNTIME/host/previewHost.exe"
$env:SHRJY_QA_HOST="$env:CWW_JOB_RUNTIME/host/qaHost.exe"
$env:SHRJY_FIXTURE='tests/public-landmarks.mjs'
node tests/online-game.mjs custom
```

发布后可用 `node tests/public-landmarks.mjs <构建元数据.json>` 核验实际站点。元数据是 `node build-hosted.mjs` 输出的 UTF-8 JSON。检查带 qa 标记的个人探索，使用全新的浏览器数据目录，不需要正式账号。

## 成都扩展、赛车保护与操作反馈

[实测总表和资料](expansion-map.md) 汇总本轮地图、边界、旧存档和本机性能。分别见[园区](park-expansion.md)、[长距离驾驶与交通](expansion-roads.md)、[医院、补能和地铁](expansion-services.md)、[赛道与山路](race-ward.md)、[清场与射击](ward-online.md)及[提示和命中反馈](combat-feedback.md)。

使用隔离的回环服务和临时目录。以下为只读验证命令，不重新生成联机表。Node.js 24 的本地房间使用联机工程既有的 ws 依赖。真实两端测试需另编译 qaHost。并行运行多个有画面的实例会干扰帧率，性能和连续驾驶单独测。

```powershell
$previewHost="$env:CWW_JOB_RUNTIME/host/previewHost.exe"
$env:SHRJY_ROAD_HOST=$previewHost
node --test --test-concurrency=2 'tests/*.test.mjs'
python -B tests/site.py
node tests/run.mjs --host $previewHost
node tests/activity-assets.mjs
node tests/avenue-map.mjs
node tests/rubble-bounds.mjs
node tests/rubble-migration.mjs
foreach($probe in 'rubble-map','transit-map','driver-stops-map','park-expansion','expansion-map','expansion-services','metro-connections','avenue-damage','race-ward-web','ward-exits','ward-damage','combat-feedback'){
    node "tests/$probe.mjs" $previewHost
    if($LASTEXITCODE){throw $probe}
}
node tests/rubble-online.mjs $previewHost
node tests/rubble-online.mjs $previewHost --avenue
node tests/chengdu-drive.mjs southRoutes eastRoutes expansion,all,80,street expansion,access,32,street
node tests/touch-map.mjs $previewHost
node tests/tyre-lifetime.mjs $previewHost
node tests/expansion-driving-frames.mjs $previewHost
node tests/expansion-performance.mjs $previewHost
```

性能脚本接受额外的两份离线 HTML，依次为旧包和待测包，旧包参数可用 `-` 跳过。每个场景分开记下冷加载、近景分块、稳定帧时间、主线程用时、几何缓存和 WebGL 错误。使用同尺寸、同画质和独立浏览器数据目录，两包共用四个视角。

```powershell
$env:SHRJY_QA_HOST="$env:CWW_JOB_RUNTIME/host/qaHost.exe"
$env:SHRJY_REAL_WAIT='1'
foreach($probe in 'expansion-online','feedback-online','driver-online','online-pvp','motor-shared','street-hud'){
    $env:SHRJY_FIXTURE="tests/$probe.mjs"
    node tests/online-game.mjs custom
    if($LASTEXITCODE){throw $probe}
}
$env:SHRJY_FIXTURE='tests/driver-stick.mjs'
node tests/online-game.mjs custom
node tests/online-game.mjs custom compact
$env:SHRJY_FIXTURE='tests/ward-online.mjs'
node tests/online-game.mjs custom finish
node tests/online-game.mjs custom quit
$env:SHRJY_FIXTURE='tests/activity-timed.mjs'
node tests/online-game.mjs custom pair
```


## 2.4.0 与 2.5.0 · 街区、驾驶、网约车

下列命令从工程根目录运行。使用 Node.js 24、隔离 WebView2 宿主和本地模拟短信，宿主路径可按本机实际情况修改。正式地址只做匿名页面和连接检查。

```powershell
node --test --test-concurrency=2 'tests/*.test.mjs'
node tests/driver-stops-map.mjs "$env:CWW_JOB_RUNTIME/host/previewHost.exe"
$env:SHRJY_QA_HOST="$env:CWW_JOB_RUNTIME/host/qaHost.exe"
$env:SHRJY_FIXTURE=(Resolve-Path -LiteralPath tests/driver-online.mjs).Path.Replace("\","/")
node tests/online-game.mjs custom
node tests/online-game.mjs custom mobile
```

- 网约车在本地注入购车预算和交付车位，后续由用户界面接单、按现场提示键上车、J 查看订单，用 W、S 实驾，核对乘客座位、钱包与 1 份回执。实景站点脚本检查所有道路支撑和人行侧。另有订单、乘客标记的单元测试。
- 可把 SHRJY_FIXTURE 换成同目录里的 street-maintenance、street-economy、street-profile、street-hud、street-controls、online-pvp、gear-ui、motor-shared、motor-walk、online-login-view 或 online-cap 对应的 .mjs 文件，逐个运行 custom。维护测试模拟跨过预计时刻，核对顺延、刷新和重新登录后的余额。
- `node tests/online-capacity.mjs --sixty` 只压测本地隔离服务。60 个模拟连接不能代表 60 名异地玩家的设备与网络。使用在线容量脚本时记录房间、交通、区域通信和第 61 人排队情况。

## 2.3.0 · 界面、赛车、摊位和过江

[界面规范](../UI-GUIDE.md)中的案例可用以下测试复现。使用下节相同的隔离宿主和依赖。运行网站包时将 `SHRJY_PACKAGE` 指向含 web 子目录的发布目录。测试数据仅在本地房间内生成。

```powershell
node tests/run.mjs --host tools/film/previewHost.exe challenge touch leisure streetMeal jinjiang
node tests/d4-river.mjs tools/film/previewHost.exe
foreach ($case in 'mode-entrance','activity-garage','river-online','club-english') {
  $env:SHRJY_FIXTURE = (Resolve-Path "tests/$case.mjs").Path.Replace('\','/')
  node tests/online-game.mjs custom
  if ($LASTEXITCODE) { throw $case }
}
$env:SHRJY_FIXTURE = (Resolve-Path 'tests/activity-timed.mjs').Path.Replace('\','/')
node tests/online-game.mjs custom pair
Remove-Item Env:SHRJY_FIXTURE
```

- 模式选择检查中英文及四种窗口下的入口顺序、等高、点选与快捷入口。挑战说明不拦截点击，按钮仍可在触屏上启动挑战。
- 车库测试验证可用自带车优先、损毁或没油的车辆过滤、租车总价和余额不足。双端跑完 10 秒准备与一次 60 秒延时，按人核对发车时扣款。`custom pair portrait` 交换双方的横竖屏，用首位玩家检验竖屏延时按钮和确认后的只读状态。补充的测试经费只在隔离房间生效。
- 个人探索检查叫卖、取消不收费、进食后回血、精力字段保持不变。用 `SHRJY_CART=1` 选肉蛋堡，`SHRJY_WIDTH=414` 复测竖屏。位置按 `hosting/online/river-menu.mjs` 的摊位顺序索引。
- 飞跃测试从 D 区东路静止加速，保留实际车流、水面与落地物理。轿跑和摩托须飞越锦江并通过彩门，助跑过短则应落水。

## 2.2.0 专项

使用 Node.js 24、工程本机依赖和已编译的 WebView2 回归宿主。联机测试使用隔离目录的本地房间与模拟短信，避免向真实号码发验证码。`SHRJY_PACKAGE` 可指向网站版目录，旁边保留同名加 `.json` 的构建元数据。默认从当前源码构建。

```powershell
node --test --test-concurrency=2 'tests/*.test.mjs'
node tests/chengdu-drive.mjs garage
node tests/d4-river.mjs tools/film/previewHost.exe
node tests/arena-loot-map.mjs tools/film/previewHost.exe
$env:SHRJY_FIXTURE = (Resolve-Path 'tests/activity-timed.mjs').Path.Replace('\','/')
node tests/online-game.mjs custom
node tests/online-game.mjs custom pair
Remove-Item Env:SHRJY_FIXTURE
```

单端计时赛先退出再重报，两端依次加入同一场。检查 10 秒倒计时、一次延长 60 秒、同屏标题避让、空位补车、扣款、3 秒发车、禁火、离场。换为 `activity-walkup.mjs` 验证现场走入、延时、走出、再进与单次扣款。换为 `transit-walk.mjs` 用 `custom` 和 `custom south` 实走地铁天府三街与世纪城往返。`transit-client.mjs` 的 `custom metro` 检查断线恢复和掉线出站。`online-combat.mjs` 检查击杀现金和掉落。相同入口还可换用 `activity-solo.mjs`、`activity-mixed.mjs`、`river-online.mjs`、`shared-bikes-online.mjs`、`street-economy.mjs`、`online-names.mjs`、`online-patrol.mjs` 和 `online-silence.mjs`。弱网吃鸡用 `arena-duel.mjs` 配 `custom --weak --aircut`，设置 `SHRJY_REAL_WAIT=1` 等待完整匹配。

触屏房主和手柄客人从赛车切换到麻将时，`activity-mixed.mjs` 默认随机发牌。用 `custom kong` 复现可开杠时手选合法牌，用 `custom forced` 复现必须先打缺门牌。两端都退出后对照实际出牌次数和赛车扣款。固定牌只在隔离测试中生效。

发布前用 `node tests/public-smoke.mjs prime <唯一标记> <原版16位指纹>` 预热隔离的浏览器缓存。网站切换后执行 `node tests/public-assets.mjs <构建目录>`，对比公网首页、压缩脚本和补丁、旧缓存资源、加载图与分享图，验证两个 WebSocket 握手和关闭。随后依次执行 `node tests/public-smoke.mjs warm <同标记> <构建目录>.json` 和 `node tests/public-smoke.mjs cold <同标记> <构建目录>.json`，验证回访增量、首次下载、语言、设置、两种登录页和自由模式。这三步只针对守护软件园独立站，登录页使用无效短号做本地校验，避免发送短信。

用 `node tests/public-metro.mjs <构建目录>.json` 从正式站自由模式打开地图，选地铁、传送至天府三街站 C2 口，步行上车，到世纪城走下车并出站。末尾追加 `south` 测反向。用 `lake` 实走兴隆湖到科学城，用 `lake-back` 实走科学城到兴隆湖。四条路线均使用正式站匿名的个人探索。先检查行驶中的下一站，再检查到站与开门，避免让一次等待跨过整段行程。

## 通用回归

[功能目录与协作指南](../DEVELOPMENT.md) 列出了常用源码与回归场景。原先集中在 `scenarios.js` 的场景实现按功能放在 `scenarios/`，入口保留共享辅助函数和分派。测试运行器和正式构建共用 `tools/sources.mjs`。

```powershell
node --test tests/build.test.mjs tests/sources.test.mjs tests/cddata.test.mjs tests/cdplaces.test.mjs tests/update-notice.test.mjs
python -B tests/site.py
node tests/run.mjs
node tests/run.mjs metro challenge
node tests/run.mjs gamepad padride padactivities
node tests/run.mjs pack drops touch
node tests/run.mjs controls occlusion touch
node tests/run.mjs cockpit courtyard
node tests/run.mjs crashimpact fallimpact roadload
node tests/run.mjs citymap startup touch
node tests/run.mjs chengdu citydrive cityclear
node tests/run.mjs routecup teahouse angling touch
node tests/run.mjs pitgarage venueaccess motorsport tyreforces wheelpad planters touch
node tests/audio.mjs ./tools/film/previewHost.exe
node tests/doudizhu-rules.mjs
node tests/mahjong-rules.mjs
node tests/run.mjs --host ./tools/film/previewHost.exe placement
node tests/run.mjs --build-only
```

`update-notice.test.mjs` 用可控时钟和网络响应运行网站实际提示逻辑，检查重复提醒、保留本局、取消、回滚、断网、输入焦点和手柄确认。`site.py` 验证站点发布标识、心跳和不计访问的 HEAD 请求。换版验收还需在测试站保持旧页面开局，切换站点后先选「继续玩」，再次变更构建后选「立即更新」，核对原局保留和新版重新开局。

`run.mjs` 默认运行全部场景。给出场景名时，按固定顺序只运行选中项。`--build-only` 在其他平台也能构建并检查临时测试页的语法，不运行实机场景。

| 场景 | 主要检查 |
| --- | --- |
| venueaccess | 从 D4 西路步行至报名区，驾车双向经过两处入口，上下坡、难度切换和挑战中途试驾恢复 |
| pitgarage | 城市自然车流、蓝润 19 款车的实际渲染、视角、涂装、换车回收和声线 |
| motorsport | 卡丁车、F1、跑车、摩托车用控制输入完成全程，检查对手、轮胎上限、后轴、越界、重开、计圈、最快圈和个人纪录 |
| tyreforces | 31 种配置干地全油门，记录百公里分段和挡位。另测分离附着路面、雨天、烧胎、推头、抱死、漂移、自动降挡及不同帧率 |
| wheelpad | 标准手柄输入包与振动模拟器，验证双扳机、驾驶辅助和起步。实际触感由硬件、浏览器支持决定 |
| planters | 从城市选取有实体基座的低花坛，验证低速正向与斜向爬升、单轮行程和高速冲撞 |
| gamepad | 焦点与漂移、A 开始、焦点在菜单按钮间转移、镜头与死区设置、轮盘、背包、地图、混合输入与断连 |
| padride | 真实路面驾驶、扳机半程、刹车倒车、车内镜头、山路与城区竞速、骑龙 |
| padactivities | 运动场、钓鱼、摆桌、两种牌局、地铁和街机 |
| campus | Esc 八处传送、蓝图预览、旋转重建、地库与车辆回收、坡道和 29 个电梯停靠点 |
| cup | 上车报名、换骑赛摩、九车发车、两圈计时与名次、退赛清理 |
| companions | 初始球与携带格、捕获和复原同一辆摩托、背包、十枚补给 |
| orbcitizen | 美术阿楠与蓝车并排，近距离捕获、三格携带、异地还原及防止重复生成 |
| angling | 河岸和桥上朝向、水面检测、按浮漂位置操作空格、摆下麻将桌、两局血战到底、回收、回血和重试，旋转重摆后检查桌腿、绒面、空隙及二次撞击 |
| teahouse | 地图传送，步行进入浣溪茶府，一楼门头和左右桌定位，3D 四川麻将，三人斗地主完整一局、叫分、选牌、提示、离桌和重开，牌桌受击关闭入口与防止挪入背包。四种触屏尺寸也会跑斗地主全局。 |
| arc | 挑战中瞄准、蓄力往返、触摸与键鼠释放、弧线与飞行一致、落空和进球、切工具与离场中断 |
| takeover | 六类有司机车辆、空车和行驶车辆，接管过程的车门、视角、司机、暂停和中断 |
| gait | 走跑步幅、60 / 120 Hz 落脚点、墙前停步和 NPC 步频 |
| racedrive | 31 个驾驶配置和四类支援载具的 W / ↑，骑龙加速滑翔，公交自由转向、逆行、偏离、回场和双层赛道计圈 |
| routecup | 园区、双塔、龙泉上山和下山的五人竞速，传送和报名、计时与转向、漏门与逆向判定、碰撞和复位、排名、全程冲线和退出。测试驾驶员只控制摇杆，错层与跳门的反例单独设置位置。 |
| water | 锦江 D4 破岸灌水、隔断坑、升水游泳、潜水与浮车、清场复位 |
| clock | 首轮 30 秒、第二轮 60 秒、后续 180 秒，暂停、抢先开战及无尽退出 |
| startup | D4 首屏显示背景、框外点击启动、子菜单防误触、鼠标锁定成功与失败分支、首击不误触、初始 20 发、版本与挑战按钮 |
| trafficShadows | 天府大道 180 km/h 同路段最低与最高画质，缓存静态场景、逐帧跟随投影、像素对齐与深度图大小 |
| entrance | 西侧坡道、旋转门和两扇侧门双向通行，沿 D4 南北两翼楼梯步行至二楼工位并乘电梯返回 |
| camera | 步行和驾驶切换视角，按钮、X 键与上下车偏好 |
| occlusion | 背对 D4 停车区时准星指向前方，低头或飞行时镜头避让横梁和楼板 |
| controls | Esc 暂停、点击继续、L 释放、背包和地图返回后点击恢复不误触 |
| cockpit | 出租车、皮卡、跑车、公交的车头朝向、仪表和雨刷，转头、俯仰、转弯、X 和 F |
| courtyard | 地图第 43 站，D4 东侧 B1 庭院步行往返，按 E 使用两处长椅、定时回血和起身 |
| metro | 站序及出入口、地图前往、双向上下车、站台程序员投球、失败重试与跨站防重复 |
| chengdu | 24 条路线、12 个驾驶入口、地标和分层搜路、桥上及隧道落点、车辆复用、漫游暂停及恢复、站棚、分块和车流 |
| citydrive | 实际转向与油门逐帧跑二环、三环、绕城各两个方向，另跑 14 段桥隧和接线、2,551 条匝道及连接路（含 49 条不足 16 米的短接线）。两个三岔路口按进出方向分别走，核对离地、偏移、锁死、涉水和车损。使用固定数据版本的道路编号 |
| cityclear | 对拼接后的新增机动车道路按间隔不超过 3 米抽检，分别验证车身阻挡、轮胎和步行支撑层。没有测全车道扫掠面积 |
| citymap | 小地图、M、Esc 统一入口，分类、图标聚合与缩放，点击查看名称、航拍、确认传送、导航和取消，45 处固定玩法落点、高处自摆牌桌和战斗期间航拍传送冷却 |
| roadload | 碰撞方向、不同车重与速度、墙板局部破坏、玻璃穿透、F1 和卡丁车赛道正撞及擦碰、倒车脱离、快艇和飞行器低速受阻 |
| crashimpact | 两车相对速度、车壳形变、碎片、损伤上限及修复 |
| fallimpact | 高楼压车、擦边和近旁对照、矮楼及已受损邻楼、楼体停止旋转后继续下落 |
| placement | 准星与预览、旋转、无效放置不耗库存、直升机与越野车、地块占用、41 层建筑及清障 |
| street | 斜停车辆分区受损、修复、解体、移动车损保留，路人倒地和恢复 |
| structure | 高速下降落顶、破洞下落、局部楼板失稳、连续承重损失引发整段坍塌 |
| pack | 四排十格、鼠标拖拽及取消、交换与保留顺序、键盘和滚轮按首排切换 |
| drops | 普通怪掉落实物、新装备与新载具优先、自动拾取与升级、重复物品升阶和叠加 |
| challenge | 常驻挑战提示、20 发耗尽后手动切换、五波首领金箱、自动结算、首领头颈与躯干判定、从背包召龙、爬升与缓降滑翔、无尽模式 |
| touch | 四种尺寸打开小地图、点击兴趣点和自选落点、触屏换位与独立背包按钮、起降、按钮实际命中位置、20 发前后提示、挑战中换枪并继续操作 |

`cockpit` 在四类车上比较驾驶舱相机和主相机的朝向。出租车、皮卡和跑车使用实际渲染的车头前缘，公交用自身车身姿态。停车转头时检查速度表和挡风柱的屏幕投影，雨刷则用原着色器独立渲染一片刷片并读取像素中心。驾驶转弯、车身倾斜和切换视角分别验证。

`touch` 分别在 320×520、480×800、540×720 和 740×360 的独立 WebView2 窗口运行。最小竖屏先用完试用次数再点引导开启挑战，其余尺寸在挑战中用完。触屏测试按可见按钮中心检查遮挡，在页面内分发 PointerEvent。键鼠测试使用页面事件，不接管系统鼠标。首次锁定由测试页模拟浏览器返回，实际用户手势与授权还需在浏览器验证。这里验证输入处理和界面布局，无法替代真机触感或浏览器权限测试。

运行器先调用 `build()`，把场景注入临时 HTML，使用独立的临时 WebView2 配置，结束后清理。它会打印原始构建的版本及 SHA-256。断言失败、场景结果缺失、异常请求、页面错误或宿主失败会产生非零退出码。可单独重跑失败场景。

测试固定部分机位和对象位置，在游戏中步进时间。试用次数测试跳过冷却，在落点结算前移除测试弹道。掉落测试让同类型怪物连续掉落，再用游戏的掉落函数生成重复物品和经验，验证吸附、背包和升级。挑战测试调用游戏伤害函数加速击败敌人，保留刷怪、掉落、拾取和结算流程。无尽模式会提前触发首领登场。结果用于功能回归，无法衡量通关难度、视觉质量或真实设备帧率。

## 1.5.1 水面、山地和相机

```powershell
node tests/run.mjs startup reflections slopes comfort water landscape camera cockpit routecup racedrive padride
```

- `reflections` 在实际河道内转镜，检查固定水面点的投影、上下裁切、反射贴图在 WebGL 中实际使用的三线性过滤、画质开关、入水和重新出水、转场到海湾。夜景另用 `node tests/night-windows.mjs` 检查窗灯。
- `slopes` 核对绕城各向边界、G318 与山赛起点、锦江南北接点、城区与高架接缝。远郊测试平地射线、步行、飞行、召车和下水，优先用河下隧道核对镜头、复活和车辆放置的高度。龙泉山检查相邻折返坡面和路肩，西岭检查坡面与碰撞连续性，转身检查远山、林带和视野剔除。
- `comfort` 在每秒 30、60、120 个模拟步长下对照脚步、距离和镜头高度。连续骑乘 15 秒后转入主动滑翔和爬升，量取升力、节拍、姿态和镜头偏移。
- `startup` 核对加载页、开始及 Esc 暂停页的两行署名，`routecup` 核对比赛暂停。人工回看可用 568×320 横屏和 320×520 竖屏。

## 1.5.0 手柄补验

`gamepad`、`padride` 和 `padactivities` 只在临时回归页中提供标准手柄输入帧，运行游戏自身的输入逻辑、画面和模拟。自动化检查替代不了实体设备的无线连接、手感与具体按键标识验收。

另用已构建的原版页面实测窗口焦点。在游戏外按住 A，切入、松开再重新按下，确认只有新输入开始游戏。Menu 暂停，用方向键切到「手柄操作」再按 A，焦点在按钮间移动时不得退回键鼠。用 B 返回两次，打开轮盘和地图。切出窗口、回来时仍长按的按键应保持释放，松开重新按下才能继续。在驾驶时断开设备，检查车速不再累积且菜单能用键鼠接管。
