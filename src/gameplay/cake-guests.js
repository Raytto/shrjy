// Lines come in pairs. A customer's last line answers their first.
// Fillings are drawn separately, without replacement for six visitors.
const flavours=[
 ['奶油肉松','Cream & floss','#f6c277'],
 ['草莓酱','Strawberry','#f06a72'],
 ['巧克力','Chocolate','#aa7060'],
 ['麻辣大头菜','Spicy turnip','#fe8150'],
 ['芝麻花生','Sesame & nuts','#c3b4a2'],
 ['海苔肉松','Seaweed & floss','#8ac17f']
];
const guests=[
 ['跑腿小哥','Courier','我就歇两分钟。你慢点做，莫让平台晓得。','I have two minutes off. Cook slowly. The app might find out.','刚接了个单，送到你这儿。我原地出发哈。','My next delivery is right here. Off I go.'],
 ['楼上策划','Designer','上次说就改一行，结果从早坐到天黑。','I changed “just one line” and missed the sunset.','这回真就一口。算了，还是分三期吃。','Just one bite. Actually, let’s split it into three releases.'],
 ['背包嬢嬢','Auntie','太阳出来了。我把阳台上的被子也背下来排队。','The sun is out! Even my quilt is queuing for it.','莫用袋子装，被子要吸味。上回香了三天。','No bag. My quilt smelled delicious for three days last time.'],
 ['隔壁摊主','Next-door vendor','我来暗访一下。你假装不认识我。','I’m undercover. Pretend you don’t know me.','味道一般。明天你几点出摊嘛？','It’s all right. What time will you open tomorrow?'],
 ['遛狗大哥','Dog walker','今天是狗带我出来的。它认得你这口锅。','My dog walked me here. It knows this griddle.','你看，它在记回来的路线。','Look, it’s memorising the route back.'],
 ['软件园同事','Developer','群里问谁有空，我把手机反扣在工位上了。','They asked who was free. I left my phone face down at my desk.','嗯，手机在加班，我在加餐。','My phone’s on overtime. I’m on snack time.'],
 ['晨跑选手','Runner','软件显示我跑了五公里。最后两公里是闻到香的。','My app says five kilometres. The smell carried me the last two.','回去再跑一圈。起点就定你这儿。','Another lap. Your stall is the starting line.'],
 ['刚下班的测试','QA tester','听说你这里每一锅都是正式服？','So every cake here goes straight to production?','验收通过。复现步骤，明天再买一个。','Passed. Steps to reproduce: buy one tomorrow.'],
 ['钓鱼师傅','Angler','河边坐了一下午，鱼问我吃了没。','I sat there all day. A fish asked if I’d had lunch.','我先吃。它愿意等就等。','I’ll eat first. The fish can wait.'],
 ['交子大道白领','Office worker','午休只剩五分钟，走回公司要六分钟。','Five minutes left for lunch. It’s a six-minute walk back.','都迟到了，就站这儿趁热吃。','Already late. Might as well eat it hot.'],
 ['等车的姐姐','Commuter','公交一等就不来。我刚一买吃的，它准来。','I’ve waited ages. I bet the bus arrives as soon as I order.','看嘛！两辆一起来的。','See? Two at once!'],
 ['茶馆常客','Tea regular','我打牌有原则，饿到起绝不接着输。','I have standards. I won’t keep losing on an empty stomach.','现在可以接着输了。','Now I’m ready to keep losing.'],
 ['发型师','Hairdresser','今天不推卡。剪了十个头，我想看人家干活。','No membership pitch today. I did ten cuts. I want to watch someone else work.','你这个对折，左右还挺对称。','Nice fold. Good symmetry.'],
 ['搬家师傅','Mover','我新搬的屋头啥都有，就差开伙。','My new flat has everything but a home-cooked meal.','你这儿离我家近，就当我家厨房了。','Close enough. This is my kitchen now.'],
 ['拍照的妹妹','Photographer','老板，出锅前喊我一声，我拍个热气。','Give me a heads-up. I want a photo of the steam.','拍到了！前置摄像头，全是我的脸。','Got it! Front camera. All face.'],
 ['背电脑的小哥','Laptop guy','AI 说建议我先休息。我准备听它这一回。','The AI told me to take a break. For once I’ll listen.','它在算剩余时间，我在舔剩下的馅。','It’s checking what time is left. I’m checking what filling is left.'],
 ['赶早八的同学','Student','闹钟响了七遍，我都以为是伴奏。','My alarm rang seven times. I thought it was background music.','现在醒透了。早八也下课了。','Wide awake. Class is over too.'],
 ['夜跑搭子','Running buddy','说好两个人分一半。我朋友还在出门。','We’re supposed to share. My friend is still “on the way”.','我先替他尝尝他那一半。','I’ll taste their half for them.'],
 ['窗边的美术','Artist','甲方说要一个暖一点的黄色。我出来取个色。','The client asked for a warmer yellow. I came for a colour sample.','色号记下了。样品我销毁哈。','Colour noted. I’ll dispose of the sample.'],
 ['街坊大爷','Uncle','你这个摊子以后固定不？我好给人指路。','Will you be here regularly? I need a landmark for giving directions.','就说闻到香味左转。','I’ll tell them to turn left at the smell.'],
 ['上楼送餐的','Delivery rider','客人写门口自取。他门口有四道门。','They said leave it by the door. There are four doors.','这个好，交到手上。哪个门都不用找。','A handoff. Lovely. No doors.'],
 ['路过的鼓手','Drummer','隔壁打麻将那个节奏，我听到起有点饿。','The clatter of mahjong tiles next door made me hungry.','你夹子那一下，正好卡在反拍上。','The tongs clicked right on the offbeat.'],
 ['排队的游客','Visitor','攻略说排队多的才好吃。我先来帮你站一个。','The guide says follow the queue. I’ll start one for you.','我再站一盘，刚好凑个回头客。','I’ll queue again. Now you have a regular.'],
 ['何师傅','Mr He','今天没人打电话问我买车位。我专门停下来买个糕。','No parking sales calls today. I stopped for a cake instead.','莫给我办会员哈，我怕你们留电话。','No membership, please. You might keep my number.']
];
const orders=[
 ['师傅，来一个「','」，趁热吃。','One ',' while it’s hot, please.'],
 ['今天就想吃「','」，多谢哈。','I fancy ',' today. Thanks!'],
 ['要得，给我整份「','」。','Make mine ','.'],
 ['我点「','」。这个味道我记得到。','I’ll have ','. My favourite.']
];
const say=(zh,en)=>window.parkLanguage.en?en:zh;
function guestLine(s,i){
 const row=guests[s.look];return row[i+(window.parkLanguage.en?1:0)]
}
function taste(i){return flavours[i][window.parkLanguage.en?1:0]}
function menuLine(s){
 const i=window.parkLanguage.en?2:0,p=orders[s.look%orders.length];
 return p[i]+taste(s.order)+p[i+1]
}
