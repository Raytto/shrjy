// Diegetic signs keep their Chengdu lettering. Labels and instructions
// use the current UI language, independently of the server's shared state.
const weekendEnglish=()=>!!globalThis.parkLanguage?.en;
const lexicon={
 '捡锅':'Pick up pan','短按放下 · 按住甩锅':'Tap to drop, hold to aim','借单车领骑':'Borrow bike',
 '加入抢星期六':'Join Saturday','参加双塔开奖':'Play at the towers','盖上纪要结案':'Close meeting',
 '等队尾还车':'Return bikes','按铃拦车合影':'Ring for a group photo','按铃领骑':'Ring bell',
 '带队排摊':'Queue for food','解散车队':'Disband','借开奖车':'Borrow van','借抓手车':'Borrow crane van',
 '拾回星期六':'Pick up Saturday','揭下星期六':'Peel off Saturday','取卸下的日历':'Take calendar',
 '刮掉「班」':'Remove work stamp','日历放进灯箱':'Insert calendar','接何师傅下班':'Drive Mr He home',
 '松爪夹取':'Release claw','并排稳住一秒':'Match speed for 1s','折好日历':'Fold calendar',
 '展开星期六':'Unfold calendar','放下日历':'Drop calendar','星期一垫桌脚':'Prop up the table',
 '全员':'Everyone','老板':'Boss','新人':'Rookies','团建':'Team event','值班':'On call','聚餐':'Dinner','放假':'Day off',
 '双塔开奖':'Twin towers','拾回日历':'Lost calendar','借刮板':'Scraper','双塔灯箱':'Lightbox',
 '车尾有日历':'Behind the truck','调休车':'Red truck','排队':'Queue','天府三街':'Tianfu 3rd St',
 '短按放下，按住瞄准':'Tap to drop. Hold to aim.','松手甩锅 · 金圈是落点':'Release to throw at the gold ring.',
 '套住了，松手！':'Lined up! Release.','车头平齐再等一秒':'Match the cab for one second.',
 '可以扔到红车、青色面包车或餐桌上':'Aim at the truck, green van or table.',
 '散会啦！何师傅也放假了。':'Meeting over. Mr He is off duty too.',
 '带何师傅开一小段，今天不打表。':'Drive Mr He a little farther. No meter today.',
 '靠近灯箱刮掉「班」':'Remove the work stamp at the lightbox.',
 '先把星期六装进中间的灯箱':'Take Saturday to the central lightbox.',
 '到两框后方接何师傅回家。':'Drive Mr He home. Pick him up behind the lanes.',
 '借车滑进框里，两人也能分开刹停':'Borrow a van and stop on each pad. Friends can help.',
 '平稳停满半秒锁字，向前开出保留':'Stop for 0.5s to lock a word. Drive forward to keep it.',
 '盖了章，找锅盔摊或双塔刮板。':'Stamped! Find the snack cart or the towers.',
 '地铁也能带，到孵化园再换车。':'Take Line 1 to Incubation Park. Find another van there.',
 '被夹住前拐弯，甩开两半章。':'Turn before the two stamps close in.',
 '队友拿到了，双塔见。':'Your teammate has Saturday. Meet at the towers.',
 '贴近红车尾，拿走星期六。':'Take Saturday off the rear of the truck.',
 '车铃招人，三人以上在红车旁按铃合影。':'Ring for riders. Ring again near the truck with at least three.',
 '爪影变绿了，夹取！':'Green! Grab Saturday.','与红车同向并排，保持一秒':'Drive alongside in the same direction for 1s.',
 '甩锅拦车，或到三街领骑。错过就追下一站。':'Throw the pan, lead riders, or chase the next stop.',
 '已认领。拿稳了，三个同事追的是锅！':'Claimed. The three office workers chase the pan!',
 '地上掉了个需求。莫捡，捡了算你的！':'Whoever picks up that pan owns the project.',
 '先放地上哈，谁手快谁负责。':'On the ground. Whoever grabs it is in charge.',
 '接到起！':'Catch!','复盘会截住红车了，去车尾揭下星期六！':'Meeting in progress! Grab Saturday from the rear.',
 '何师傅比了个耶。现在去车尾撕日历！':'Photo time! Grab the calendar from the rear.',
 '夹到星期一了！再稳住一秒，等爪影变绿。':'You grabbed Monday! Match his speed and wait for green.',
 '星期六到手！往交子大道双塔送，别让两半章合拢。':'You have Saturday! Head for the towers. Dodge the stamp cars.',
 '日历掉在路边，搭把手捡一下。':'The calendar fell. Pick it up from the roadside.',
 '右塔多了「放假」！车停稳半秒锁字，倒出重抽。':'Day off unlocked! Stop for 0.5s to lock. Reverse to retry.',
 '挨了个「班」！三街锅盔摊或双塔灯箱能刮掉。':'Stamped! Scrape it off at the snack cart or lightbox.',
 '倒出蓝框，左边单独重抽。':'Blue pad reopened. Try the left word again.',
 '倒出橙框，右边单独重抽。':'Orange pad reopened. Try the right word again.',
 '何师傅说，全员……包不包括我喃？来接我下班嘛！':'Does everyone include me? Come pick me up!',
 '这趟你开。慢慢走，何师傅也要放假。':'Your turn at the wheel. Take your time.',
 '活动车不打表。换车前先下车，离开就归还。':'Free event loan. Step out to switch. Leave to return it.',
 '按铃招人，等队尾。三个人就能拦车合影。':'Ring for followers. Three are enough to stop the truck.',
 '后半队跟朋友去了，两路人都晓得近道。':'Half the riders followed your friend.',
 '项目负责人换成了天龙。':'The visitor dragon is now in charge.',
 '会议纪要：未发现不同意见。':'Minutes taken. No objections.',
 '钓到了！师傅，你还有个附件。':'Got it! You left an attachment.',
 '锅在岸边，鼠标还浮着。':'The pan is on the bank. The mouse is still floating.',
 '限高帘把锅扫下来了，车先走！':'The height curtain caught the pan. Keep driving!',
 '翻车脱钩！先扶车，或者步行拾回星期六。':'Rolled over! Retrieve Saturday on foot or in another vehicle.',
 '这片只收四轮车，先换一辆。':'You need a four-wheel vehicle to lock a pad.',
 '天府双塔 · 年会开奖':'Twin Towers · Lucky draw','换车前先下车':'Step out first',
 'D5 西门 · 莫捡那个锅':'D5 west gate · Drop that pan','何师傅 · 追调休车':'Mr He · Chase the truck',
 '天府三街 · 莫跟到我':'Tianfu 3rd St · Lead a group ride',
 '点一下放下，按住瞄准，松手甩给桌子或红车。':'Tap to drop, hold to aim. Hit the table or the red truck.',
 '借车、按铃、等队尾。朋友可以领走后半队。':'Borrow a bike and ring. Friends can split the group.',
 '停进蓝框和橙框。倒出只重抽一侧，有日历才开得出放假。':'Stop on both pads. Reverse to retry one. Install Saturday for a day off.'
};
function translated(str){return weekendEnglish()?lexicon[str]||str:str}
function lineNow(){
 if(!weekendEnglish())return s.line;
 if(lexicon[s.line])return lexicon[s.line];
 if(s.line.includes('锁定'))return 'Word locked. Drive forward to keep it. Reverse to retry.';
 if(s.line.includes('叮铃'))return 'Look back! More riders are following you.';
 if(s.line.includes('排起'))return 'The whole team got to the cart first!';
 return ''
}
