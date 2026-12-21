# 我的房子 · 户型、带看、旧档与倒塌

2026-12-20，本地开发树验证。证据路径相对本轮 `CWW_JOB_RUNTIME/homes`，不包含线上用户数据。坐标、价格、楼层与装修均指游戏设定。

## 房源

在手机打开“我的房子”，从“已拥有”和“可购买”选择。地图指向一层门口，步行进大堂后可乘电梯。中介带看直接到顶层室内，可在原街区 HUD 下步行、与家具互动或结束带看。带看不扣款。购买增加一键回家能力，其他玩家仍可参观。单人使用本局钱包与本局产权，Online 使用账号归档。

| 房源 | 中心 x, z | 楼层 | 游戏币 |
|---|---|---:|---:|
| 抚琴北一巷 | −2905, −14481 | 8 | 400,000 |
| 香年广场 | −900, −522 | 35 | 614,304 |
| 远大海湾云锦 | 184, 619 | 39 | 5,841,000 |
| 银泰中心 · 华悦府 | −474, −4950 | 46 | 10,890,000 |
| 麓湖 · 鸿鹄岸 | 425, 8659 | 27 | 11,970,000 |
| 园区公寓 · C 区 | −422, 78 | 8 | 58,800 |
| 希顿公馆 · 城景套间 | −690, −1025 | 20 | 168,000 |
| 皇庭国际 · 观景公寓 | −901, −1690 | 25 | 498,000 |

原工程五套可参观样板间继续沿用原有楼号。旧公寓三处补建可达室内的副楼，避开原钟楼、道路与酒店大堂。旧休息点、补给冷却和索引仍有效，登录时合并 `field.home` 与 `life.homes` 并去重。旧编号购买与新房源购买共用权益，避免重复结算。房源沿用原有地图比例，未按真实房价、楼层、房号或产权边界测绘。

## 户型与公开资料

- 按图北向和约每米 86 像素重建银泰的大平层，保留带折线的南侧落地窗、约 87 平方米客餐厅、两卧、双书房、三卫、储物间、北侧厨房与生活阳台，套内入口经公共廊道接原电梯。比例和门宽有适配。项目名称参考[银泰集团](https://www.china-yintai.com/zh-CN/business/commercial-group/chengdu-yintai-center)对华悦府、华悦居的区分，[高德的华悦居标注](https://ditu.amap.com/place/B0HU1ODSRU)只作相邻位置参考。
- 香年西侧入户，外框约 8693 × 5089 毫米，东面局部外扩 510 毫米。按图设置北面沙发、东侧床、西南卫生间和厨房。图中开间约 32.1 平方米，卫生间 3.3 平方米，厨房 3.6 平方米。项目位置参考[花样年香年广场](https://www.hynxngc.cn/)。
- 其他楼盘选址依据已有点位和公开资料，参考[麓湖鸿鹄岸项目介绍](https://www.credaward.com/project/324908/)、[抚琴片区更新与北一巷](https://topvote.chengdu.cn/acts/2021_jnbxj/)、[皇庭国际](https://www.cdhtgjzx.cn/index.html)、[成都希尔顿](https://www.hilton.com/zh-hans/hotels/ctukmhi-hilton-chengdu/hotel-info/)和[天府软件园 C 区](https://static.cninfo.com.cn/finalpage/2026-07-01/1225399615.PDF#page=171)。六套没有用户平面图的室内为原创设计。以上来源用来核对项目与区域，不用于证明户型、可售性或楼层。

## 复测

1. `node --test tests/cdplaces.test.mjs tests/life.test.mjs tests/field-assets.test.mjs` 通过 36 项。检查八个入口、上下楼梯与电梯、两套图纸共 18 个室内目标的角色胶囊寻路、阻挡、旧档权益、拒付与重放、两位玩家独立买入八套、SQLite 重启后恢复以及倒塌。移动探针和服务器时钟为模拟，日志见 `realty5.log`。
2. `tests/avenue-map.mjs` 从游戏实际碰撞体生成 `hosting/online/rubble-avenue.mjs`。八栋编号 `a7501` 至 `a7508`，校对前 276 个地块编号与几何未变，合计 284 个地块。倒塌时按服务端最后接受的位置和楼板朝向匹配楼内角色，根据实际落差结算伤害。楼栋抢修期间停用目的地，结束相应带看。复原后产权仍在。
3. `tests/estate-views.mjs --solo` 通过 32 个场景读数。在本机 WebView2 逐栋设置起步点，发送 W 键穿过一层门口，操作电梯菜单上下楼。八栋落地都位于地板且未嵌墙。原有街区 HUD 下带看，切换 844 × 390 再看两张图对应样板间。香年从客厅步行至卧室再转入厨房，中介随行，解说两次切换到对应房间，最后距玩家约 1.83 米。打开单人手机购买园区 C 区并回家，余额 200,000 → 141,200。点击“地图看房”读到园区公寓入口，八栋地图落点均无偏移。伤害测试调用本机游戏破坏函数，抚琴八层跌落到残骸，生命 100 → 63.93。皇庭二十五层跌落，生命 62 → 0，救援后到四川天府新区人民医院，恢复到 100。截图与结构化数据在 `estate-live-duOeTY` 的 `entry-*.png`、`tour-*.png`、`loft-phone.png`、`loft-kitchen.png`、`large-phone.png`、`local-purchase.png`、`local-map.png`、`hurt.png`、`lost.png`、`rescue.png` 和 `result.json`。
4. `tests/life-online.mjs` 的 `homes` 场景用真实 WebView2、隔离房间、回环 WebSocket 和 SQLite。测试登录、余额和验证码由夹具提供。点击免费带看两次，购买八次、回家八次，余额 35,000,050 → 4,559,946。退出重登仍有八套，离开后房间清零。调整香年窗外遮挡和两处副楼位置后再次跑通，见 `gamecheck/qa-wdDec2/transactions.json`、`allagain.png`、`home-royal.png`。香年中介的出场角度随后微调，交易与楼体坐标未变。
5. `tests/estate-online.mjs` 使用真实回环客户端，测试补给炮弹，程序瞄准皇庭室内的实际碰撞体，调用现有射击与地块命中入口。服务端接受 4 发，倒塌和落地各结算 1 次，实测落差 74.971 米。角色从 84.16 米高层跌落，带看结束，楼栋不可达，医院落点 (1322.13, 0.08, −2338.19)，生命恢复至 80，房间清零。见 `gamecheck/qa-TGbjRK/estate-fall.json` 与同目录 `royal-intact.png`、`royal-falling.png`、`royal-recovery.png`。

上述网络测试仅覆盖本机回环。窄屏是 WebView2 模拟，未测实体手机、真实公网时延或逐户真人操作。

3.2.0 联调复核使用 `node --test --test-concurrency=2` 联跑 `audio-input`、`cdplaces`、`life`、`wild`、`sources`、`build`、`auto-equip`、`world-boss`、`field-assets` 和 `pickup` 十个 `.test.mjs` 文件，99 项均通过。另用 `node tests/avenue-map.mjs` 只读比对 284 个地块、5,745 个立面和游戏实际碰撞。见 `housingSuite1.log` 和 `avenue-320.log`。
