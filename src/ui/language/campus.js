// Field CS is a separate street match. Keep its UI terms out of the
// general place names and leave in-world Chinese building signage intact.
const campusWords=new Map(`真人 CS|Field CS
软件园 A 区 · 真人 CS|Software Park A · Field CS
软件园 A 区真人 CS|Software Park A · Field CS
软件园 A 区　/　真人 CS|Software Park A　/　Field CS
西门报名点 · 八人场 · 报名 ¥100|West gate · 8 players · ¥100
A 区 · 吃鸡比赛报名|Park A · Join Field CS
比赛中 · 查看赛况|Match in progress
管理报名|Manage entry
真人 CS　LB + X|Field CS　LB + X
真人 CS　轻点参加|Field CS　Tap to join
真人 CS　按 ~|Field CS　Press ~
软件园 A 区 · 八人场|Park A · 8 players
正在连接报名点…|Connecting…
报名费|Fee
余额|Balance
正在读取赛况|Joining room…
取消报名 · 全额退费|Cancel for a full refund
冠军|1st
亚军|2nd
季军|3rd
街区实时开赛，缺席由 NPC 补位。报名后留在街区，开赛自动入场。赛前取消可退费，开赛后主动退出或掉线无奖金、不退费。|Stay in the street to enter automatically. Bots fill open slots. Cancel before the start for a full refund. Quitting or disconnecting during play forfeits both the entry fee and any prize.
八处分散出生，拾取标有「吃鸡专属」的装备。蓝圈持续收缩，圈外扣血，生存到最后。生命和装备仅在本局生效。|Start at separate spawns. Pick up gear marked “CS only”. Stay inside the shrinking blue circle to avoid damage. The last player alive wins. Match health and gear stay here.
在地图上看 A 区西门　›|Show west gate on map　›
正在读取赛况…|Checking room…
等待报名 · 首人报名后倒计时 21 秒|First entry starts a 21s timer
正在提交…|Submitting…
读取赛况中…|Checking room…
本轮已开赛|Match in progress
本轮已满员|Match full
请先下车或结束当前活动|Exit vehicle or activity first
余额不足|Insufficient funds
支付报名费并参加|Pay fee and join
正在退费…|Refunding…
场地和安全区|Field and safe zone
/ 8 存活|/ 8 alive
推满疾跑|Push to sprint
退出这场比赛？|Leave this match?
对局仍在继续。退出后会回到街区，本局无奖金、报名费不退。|The match keeps running. Leaving returns you to the street without a prize or a refund.
继续比赛|Keep playing
放弃本局并退出|Forfeit and exit
A　继续比赛|A　Keep playing
B　放弃本局并退出|B　Forfeit and exit
A 区 · 真人 CS|Park A · Field CS
A 拾取　RT 开火　X 换弹　B 急救|A Pick up　RT Fire　X Reload　B Heal
左手移动　右手滑动瞄准　按住开火|Move on the left · Drag to aim · Hold Fire
WASD 移动　拖动瞄准　E 拾取　空格开火　R 换弹　Q 急救|WASD Move · Drag to aim · E Pick up · Space Fire · R Reload · Q Heal
A 区真人 CS · 报名|Field CS · Entry
A 区真人 CS · 赛前退费|Field CS · Entry refund
A 区真人 CS · 中断退费|Field CS · Interrupted match refund
A 区真人 CS · 维护退费|Field CS · Maintenance refund
软件园 A 区比赛中，请沿外围道路绕行。|Match in progress in Park A. Follow the perimeter road.
软件园 A 区比赛中，人和车已一起移到外围。|Park A is in use. Your vehicle and everyone on board moved to the perimeter.
请先结束订单、下车或离开其他活动。|Finish your job, exit your vehicle or leave the current activity first.
余额不足 ¥100，未报名。|Entry requires ¥100. No payment taken.
钱包已接近上限，暂时无法参加。|Make room in your wallet for the prize before entering.
已穿戴护甲|Armor equipped
已拾取急救包|Medkit collected
已补充弹药|Ammo collected
靠近可用的专属装备后拾取|Move closer to usable match gear
本轮已结束，已返回街区|Round over. Back in the street.
正在重新连接…|Reconnecting…
重新连接中…|Reconnecting…
成功吃鸡！|Victory!
已退出比赛|Match left
本轮中止|Match canceled
比赛结束，街区生命与背包保持原样。|Your street health and bag are unchanged.
返回街区|Back to street
菜单 退出|Menu Leave
Esc 退出|Esc Leave
X 换弹|X Reload
R 换弹|R Reload
开火 RT|RT Fire
出拳 RT|RT Punch
换弹|Reload
开火|Fire
出拳|Punch
拳套|Gloves
巡场冲锋枪|Patrol SMG
哨兵步枪|Sentry rifle
破门霰弹枪|Breach shotgun
长弓点射枪|Longbow rifle
护甲|Armor
急救包|Medkit
补给弹药|Ammo
吃鸡专属|CS only`.split('\n').map(row=>row.split('|')));
function campusPhrase(s){
 if(campusWords.has(s))return campusWords.get(s);
 if(!/(真人 CS|吃鸡专属|已装备|拾取|急救|换弹|生命|护甲|淘汰|缩圈|安全区|圈外扣血|秒后开赛|比赛进行中|°)/.test(s))return;
 let m;
 if((m=s.match(/^A 区真人 CS · 第 (\d+) 名(.*)$/)))return 'Field CS · #'+m[1]+m[2];
 if((m=s.match(/^A 区真人 CS · (报名|赛前退费|中断退费|维护退费)(\s*[+−-].*)$/)))return campusWords.get('A 区真人 CS · '+m[1])+' '+m[2].trim();
 if((m=s.match(/^真人 CS 已报名 · (\d+) 秒$/)))return 'Field CS · '+m[1]+'s to start';
 if((m=s.match(/^比赛进行中 · 剩余 (\d+) 人$/)))return 'In progress · '+m[1]+' alive';
 if((m=s.match(/^(已报名 · )?(\d+) \/ 8 人 · (\d+) 秒后开赛$/)))return (m[1]?'Joined · ':'')+m[2]+' / 8 · Starts in '+m[3]+'s';
 if((m=s.match(/^(?:([AE]) )?拾取 (.+)$/))&&campusWords.has(m[2]))return (m[1]?m[1]+' ':'')+'Pick up '+campusWords.get(m[2]);
 if((m=s.match(/^吃鸡专属 · (.+)$/)))return 'CS only · '+(campusWords.get(m[1])||m[1]);
 if((m=s.match(/^已装备 (.+)$/))&&campusWords.has(m[1]))return 'Equipped '+campusWords.get(m[1]);
 if((m=s.match(/^已淘汰 (\d+) 人$/)))return 'Eliminations '+m[1];
 if((m=s.match(/^(东北|东南|西北|西南|北|东|南|西)　(\d+)°$/)))return ({东北:'NE',东南:'SE',西北:'NW',西南:'SW',北:'N',东:'E',南:'S',西:'W'})[m[1]]+'　'+m[2]+'°';
 if((m=s.match(/^距缩圈 (\d+) 秒$/)))return 'Shrinks in '+m[1]+'s';
 if((m=s.match(/^安全区 (\d+) m　(.+) 圈心$/)))return 'Safe '+m[1]+' m　'+m[2]+' Center';
 if((m=s.match(/^圈外扣血 · (.+)$/)))return 'Outside · '+m[1];
 if((m=s.match(/^(急救中|换弹中) (.+s)$/)))return (m[1]==='急救中'?'Healing ':'Reloading ')+m[2];
 if((m=s.match(/^(?:([BQ]) )?急救 (\d+)$/)))return (m[1]?m[1]+' ':'')+'Heal '+m[2];
 if((m=s.match(/^(淘汰|生命|护甲) (\d+)$/)))return ({淘汰:'KOs',生命:'HP',护甲:'Armor'})[m[1]]+' '+m[2]
}
