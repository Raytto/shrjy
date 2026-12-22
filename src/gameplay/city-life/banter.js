// Short, local observations and call-and-response. The second line belongs
// to the listener, not a timer on the previous speaker. No real messages.
const script={
 joinsun:[
  ['来，凳子给你揩过了，靠到这边晒。','Sit here. I wiped the sunny seat for you.'],
  ['这块太阳你晒，上回我都晒过两面了。','That sun’s yours. I did both sides last time.'],
  ['你一坐下，这个坝坝就坐齐了。','Now you’re here, the whole gang’s in.'],
  ['坐稳哈，太阳走哪儿，我们凳子跟哪儿。','Keep your stool handy. We follow the sun.']
 ],
 joinriver:[
  ['坐嘛，鱼还没开口，先听我摆两句。','Have a seat. I’ll talk until the fish bite.'],
  ['你看那截白的，鱼漂。动了就喊我一声。','See that white float? Give me a shout if it dips.'],
  ['脚收拢点，鱼没钓到莫把你钓到了。','Mind your feet. I nearly caught you instead.'],
  ['来得正好，帮我看哪条鱼在偷我面面。','Just in time. Which fish is stealing my bait?']
 ],
 jointea:[
  ['来嘛，茶盖盖斜到放，等哈给你掺水。','Tilt your lid. That’s how we know you need a refill.'],
  ['喝慢点哈，头泡有点冲，二泡才回甜。','Sip slowly. The second brew is sweeter.'],
  ['坐，龙门阵才摆到一半，来得及。','Sit down. You’ve only missed half the story.']
 ],
 joinbench:[
  ['坐嘛，我把口袋往旁边挪一哈。','Have a seat. I’ll move my shopping.'],
  ['你歇到，我还要等个人一起慢慢走。','Rest a while. I’m waiting for my walking buddy.'],
  ['走累了嗦？我在这儿都歇了两回咯。','Tired? This is my second stop here.']
 ],
 taxiUncle:[
  ['上来坐稳哈，这条路我开了二十几年。','Settle in. I’ve driven this way for over twenty years.'],
  ['风大不大嘛？我把窗子给你摇上去。','Too breezy? I’ll wind up the window.'],
  ['你听戏不嘛？我这儿有盘老磁带。','Like opera? I’ve got an old tape here.'],
  ['坐好哈，等哈儿给你摆哈老成都。','Settle in. Let me tell you about old Chengdu.']
 ],
 taxiSis:[
  ['空调合不合适？冷就跟姐说哈。','How’s the air conditioning? Tell me if it’s cold.'],
  ['坐到起慢慢眯，到了我喊你。','Take a little nap. I’ll wake you when we get there.'],
  ['包包放里头哈，莫夹到门缝头了。','Mind your bag. Don’t get it caught in the door.']
 ],
 taxiBoard:[
  ['走，坐安逸点，安全带系好哈。','Get comfortable and buckle up. Here we go.'],
  ['窗子开个缝缝，吹点风巴适得很。','Let’s crack a window for a bit of breeze.'],
  ['手机拿稳哈，莫又滑到座位缝头。','Hold on to your phone. Mind that gap in the seat.']
 ],
 taxiLate:[
  ['这么晚才回去嗦？歇一哈嘛，到了喊你。','Late one? Rest a bit. I’ll tell you when we’re there.'],
  ['坐稳哈，夜头这些灯看起巴适得很。','Settle in. These lights look lovely at night.'],
  ['你闻到没得？这盘夜宵怕是不好躲。','Smell that? Supper’s going to be hard to resist.']
 ],
 taxiWet:[
  ['伞放脚底下嘛，坐垫湿了好久都干不了。','Umbrella by your feet, please. These seats take ages to dry.'],
  ['地头有点滑，我慢慢开哈。','It’s slick out. We’ll take it easy.'],
  ['窗子关起哈，莫让雨飘进来了。','Keep the windows up. Let’s stay dry.']
 ],
 cabStation:[
  ['他说南站见。哪个南站？进站出站？','Meet at South Station. Arrivals or departures?'],
  ['我来送人的，现在全车都想跟到走。','Just dropping him off. Now we all want to go.'],
  ['上头堵起的，下面那趟都拢了。','The train below us has already made it.'],
  ['娃儿问桥上那个圈圈，列车钻不钻。','My kid thinks trains go through that ring.']
 ],
 cabFinance:[
  ['我在金融城有个车位。计时的。','I have a space in the financial district. By the hour.'],
  ['右转要排队，左转要排号。','Queue to turn right. Take a number to turn left.'],
  ['我存款在楼下，他们利息在楼上。','My savings live downstairs. Their interest lives upstairs.']
 ],
 cabMall:[
  ['环球中心，哪个门？你先说哪一头。','Global Center. Which door? Start with which end.'],
  ['他喊我绕商场一圈。油表有点紧。','One lap of that mall? Better check the fuel.'],
  ['他去拿杯奶茶。导航说还剩一公里。','He popped in for tea. One kilometre left to walk.'],
  ['进商场前拍了车位。忘了存在哪个相册。','Photographed my parking spot. Forgot which album.']
 ],
 cabPark:[
  ['你到几街？五街。哦，那还开得到一场会。','Fifth Street? Still time for a meeting, then.'],
  ['下班就来接你。我把这句话续费三次了。','“I’ll pick you up after work.” Third extension.'],
  ['先送人，再送电脑。它还要加班。','Dropping you off first. The laptop is working late.'],
  ['软件园门口那个挥手的，喊的是他外卖。','That wave at the gate was for his food delivery.'],
  ['D5？师傅，你先问他吃饭还是开会。','D5? Ask if it’s for lunch or a meeting.']
 ],
 cabWater:[
  ['靠湖这面莫坐人，给我妈留到看风景。','Save the lake-side seat for Mum.'],
  ['导航说到湖边了。我的鱼竿还在屋头。','We made it to the lake. My fishing rod didn’t.'],
  ['他喊我来吹湖风，先把车窗摇开嘛。','Came for the lake breeze. Open the window, then.']
 ],
 cabBridge:[
  ['这盘我走上头。楼下那个我不认识。','Taking the top road. No idea where the other one goes.'],
  ['他说他就在我旁边。低头一看，桥底下。','“Right beside you.” Turns out he’s under the bridge.'],
  ['桥下导航叫我掉头。我咋个给它解释。','GPS wants a U-turn down below. How do I explain?']
 ],
 cabTunnel:[
  ['信号刚好断在“自愿加班”的自愿。','Lost the call right after “voluntary” in “voluntary overtime.”'],
  ['出去了喊我一声，我再接工作电话。','Tell me when we’re out. Then I’ll answer work.'],
  ['电话没得声了。今天最安静的一截路。','No phone signal. Best stretch of the day.']
 ],
 cabStop:[
  ['算了嘛，师傅，喇叭又吹不绿红灯。','Easy, driver. Honking won’t turn the light green.'],
  ['等这一哈，前头那个娃儿都背完一首诗了。','That kid up front has recited a whole poem.'],
  ['隔壁那辆都跟我等出感情了。','Getting attached to the car next door.'],
  ['刹车踩稳了，锅里的汤刚好平。','Hold it steady. The soup just settled.'],
  ['等一哈，我认个车牌。楼下老王嗦？','I know that plate. Is that my neighbour?']
 ],
 cabRain:[
  ['我洗车的时候还是大太阳。','It was sunny when I paid for the car wash.'],
  ['水坑绕开点嘛，旁边还有人等车。','Easy on the puddles. People wait here for the bus.'],
  ['后排那把伞，先关到再上车嘛。','Could you close that umbrella before getting in?']
 ],
 cabNight:[
  ['夜宵一样没点，导航先把路认完了。','I know the way to every midnight snack. Still deciding.'],
  ['刚说接我下班，现在换我接他。','He offered me a ride home. Now I’m picking him up.'],
  ['看路灯都亮了，老板还在说早。','Streetlights on. Boss says it’s still early.']
 ],
 cab:[
  ['我妈给我发了条语音导航。六十秒。','Mum sent me directions. A whole minute of voice notes.'],
  ['副驾那个塑料袋，安全带给它系起。','Buckle up that takeaway bag.'],
  ['司机群里喊我别绕。我也在找群主。','The drivers’ chat said no detours. Where’s the admin?'],
  ['问了三个师傅，收获四条近路。','Asked three drivers. Got four shortcuts.'],
  ['我就问了一句吃啥子，他们讨论到现在。','I asked what to eat. Still under discussion.'],
  ['这个车最贵的配置是后排那袋樱桃。','The priciest extra is that bag of cherries.'],
  ['师傅，空调开小点，后头冒菜要结油。','Less AC, please. My hotpot’s starting to set.'],
  ['你看那个位置像不像车位？哎，是个门。','Is that a parking spot? Ah. A doorway.'],
  ['每回堵到这首歌，正好开始副歌。','Every time I get stuck here, the chorus comes on.'],
  ['这个弯我有印象。上回也是这么说的。','I know this turn. Said that last time.'],
  ['你莫笑，我倒车的时候要关音乐。','Don’t laugh. I need silence to reverse.'],
  ['“马上到”是好多米？我女儿在问。','How far is “nearly there”? My daughter wants to know.']
 ],
 parcel:[
  ['尾号四个零的，拿一下你的加班餐！','Four zeros, come get your overtime dinner!'],
  ['我的快递到楼下了，楼下有七栋。','My parcel is downstairs. There are seven buildings.'],
  ['大家帮忙看一下，哪个门叫正门？','Which of these gates is the main gate?'],
  ['一份冒菜，跨了三个区来找我。','This bowl crossed three districts to find me.'],
  ['喊我到楼下，我和骑手交换了个位置。','The courier and I just swapped places on the map.']
 ],
 maps:[
  ['导航说在我右边。我转了三圈了。','The map says right. I’ve turned around three times.'],
  ['到路口给我打电话。哪个路口？','Call me at the corner. Which corner?'],
  ['你看这条近路嘛，昨天还在。','There was a shortcut here yesterday.'],
  ['前方直行五十米，重新做人。','Go straight fifty metres. Start a new life.'],
  ['写的步行两分钟，咋不算等红灯呢？','Two minutes on foot. They forgot the red lights.']
 ],
 stroll:[
  ['今天走了八千步，七千步在找厕所。','Eight thousand steps. Seven thousand looking for a loo.'],
  ['你看这草，天天剪，咋还比我长得好？','They mow it every day. Still doing better than me.'],
  ['妈，莫催了，我天天都在相亲角散步。','Mum, I walk past the matchmaking corner every day.'],
  ['一圈还没走完，散步群又建了个分群。','One lap and the walking group has split into two chats.'],
  ['我只跟树讲心事。它起码不会截屏。','I confide in trees. They can’t take screenshots.']
 ],
 lakeside:[
  ['我在等鱼上岸。人都下班了，鱼还在卷。','The fish are still working overtime.'],
  ['今天湖面一点动静都没得，跟我工资一样。','The lake hasn’t moved. Neither has my salary.'],
  ['我给老板发了张风景照。他回了个定位。','I sent the boss a lake photo. He sent his location.'],
  ['这边的鸭子有编制没得？天天准点下水。','Are the ducks on payroll? Always right on time.'],
  ['说好环湖一圈，你把车钥匙掏出来干啥？','One lap of the lake. Why get your car keys out?']
 ],
 southStation:[
  ['喊我在南站北边等，我刚把南北搞懂。','North exit of South Station? Give me a minute.'],
  ['再喊我快点，我就跟到高铁跑了。','Any faster and I’ll have to run beside the train.'],
  ['同事的高铁都到站了。','My colleague’s train is here.','车费平摊哈，我还没挪出停车场。','Split the fare. I haven’t escaped the car park.'],
  ['火车都可以改签，我这个会咋不行？','I can reschedule a train. Why not this meeting?']
 ],
 finance:[
  ['两栋楼今晚又要一起加班嗦？','Both towers on the late shift again?'],
  ['老板说站高点看问题。楼上喊我刷卡。','Boss said get a higher perspective. Lift needs a pass.'],
  ['我买的基金要有这楼一半高就好了。','If only my funds went up like these towers.'],
  ['这儿哪个东西回报最稳定？','Best return on this street?','电梯。你按一哈它就回来。','The lift. It comes back whenever you call.']
 ],
 alley:[
  ['闻到香味没得？沿到走，莫看评分。','Smell that? Follow your nose. Ignore the ratings.'],
  ['这条巷子以前没得这么窄。','This alley used to be wider.','你以前也没得这么宽。','You used to be narrower.'],
  ['导航教我从人家堂屋里头穿。','The shortcut cuts through someone’s living room.'],
  ['刚刚在隔壁排的队，排到这家吃了。','Queued next door. Ended up eating here.']
 ],
 yulin:[
  ['走了三条街了，到底在哪儿喝嘛？','Three streets later. Where are we having that drink?'],
  ['我只下来买把葱，又碰到四桌熟人。','I came for spring onions and met four tables of friends.'],
  ['这家串串数签签，我娃数学就是在这儿学的。','My kid learned to count by tallying up skewers here.'],
  ['太阳被哪棵树挡到了？','Which tree’s blocking the sun?','抬头，你家那床被子。','Look up. It’s your quilt.']
 ],
 dawn:[
  ['早啊！你也来赶头班车？','Morning! First bus too?','嗯，我赶回去睡觉。','Yes, to go home to bed.'],
  ['豆浆烫，群里那句“早”更烫。','Hot soy milk. Even hotter ping from work.'],
  ['早上六点半，楼下都有人把菜讲到半价了。','Barely dawn. They’ve already bargained the veg down by half.'],
  ['我妈喊我早睡早起。我先把早起做了。','Early to bed, early to rise. Halfway there.']
 ],
 bruises:[
  ['先歇一哈嘛，你那个血条比我年假还短。','Take a seat. That health bar’s shorter than my leave.'],
  ['你站我背后，我有工伤保险。','Get behind me. I’ve got workplace insurance.'],
  ['莫逞强，医院又不集点送奶茶。','Easy. The hospital won’t give you loyalty points.']
 ],
 shuffle:[
  ['往那边挪一筷子，莫把茶弄翻了。','One chopstick to the left. Mind the tea.'],
  ['太阳拐弯了！凳子跟到！','Sun’s moving. Stools, follow!'],
  ['会先莫散，挪个会场。','Stay seated. We’re moving the meeting.']
 ],
 pitch:[
  ['各位评委请看，今天路演的是回锅肉。','Today we’re pitching twice-cooked pork.','全票通过。多放点蒜苗。','Unanimous. Extra garlic shoots.'],
  ['给我的商业计划书咋个有油？','Why is there grease on the business plan?','这是我们唯一赚钱的产品。','It’s the one thing we sell at a profit.'],
  ['我叫你把菜单给隔壁 D5。','This goes to the other D5!','他们喊我们路演完就开饭。','They told us to serve lunch after the pitch.']
 ],
 order:[
  ['对头，看到大猫就到了！','Yes! The cat means you found it!','那边送的展板也到了。咋个能加辣？','The pitch deck is here. Why an extra-spicy option?'],
  ['终于拿到菜单了！我要个随便。','Found the menu! I’ll have “anything.”','随便卖完了，只有都行。','Sold out. How about “whatever”?'],
  ['门店收到了。你们午饭吃啥子？','Menu received. What’s for lunch?','莫问！这个问题我们还在融资。','We’re still raising funds to answer that.']
 ],
 plantSeat:[
   ['这把椅子有主了，它周一入职。','The chair’s taken. It starts on Monday.','那我给它开个邮箱。姓绿？','I’ll set up an email. Last name Green?'],
   ['绿萝坐这儿，起码不抢着发言。','The plant can sit here. It lets me finish.','它一上午吸了三场废话。','It absorbed three whole meetings this morning.'],
   ['你起来，那个才是正式员工。','Get up. That one’s on the payroll.','那它浇水算不算茶歇？','Does watering it count as a tea break?'],
   ['师傅，麻烦把椅子让给有根基的。','Let someone with roots take the seat.','懂了。我输在没带土。','Should’ve brought my own soil.']
 ],
 rumor:[
  ['你先走，椅子给我！我带了卷尺。','You go ahead. I brought a tape measure for the chair.','我只把绿萝搬出来晒一哈！','I’m taking the plant out for a minute!'],
  ['这个宽度刚好，桌子我也接到。','The chair fits. I’ll take the desk too.','把尺子收了，我下午还上班！','Put that away. I’m due back at two!'],
  ['群里在给你凑欢送会的钱。','We’re collecting money for your farewell.','先莫退，我这盆还差点肥料。','Keep it. The plant needs fertiliser.']
 ],
 mat:[
  ['帮我看哈，太阳走没走？','Is the sun still here?','你翻个面，它在背后。','Roll over. It’s behind you.'],
  ['你给我留点橘子。','Leave me a tangerine.','我给你留了块没晒热的垫子。','I saved the cool end of the mat.'],
  ['这个草坪睡起比工位踏实。','I sleep better on this lawn.','那当然，草不会喊你改稿。','Grass never asks for revisions.'],
  ['通知大家，下午的会平躺着开。','This afternoon’s meeting is horizontal.'],
  ['你在这儿数了好久的云。','Still counting clouds?','刚才那朵像个辞职申请，飘走了。','My resignation just floated away.']
 ],
 work:[
  ['这版要不要再改一哈？','One more revision?','算了嘛，电脑都合起了，你还想加班嗦？','Let it go. Laptops shut. You want overtime?'],
  ['跑到公园来，你还把电脑背起？','You brought your laptop to the park?','它也缺钙。','It needs the sunshine too.'],
  ['屏幕好黑，啥也看不到。','Can’t see a thing on this screen.','莫调亮度，这才叫带薪晒太阳。','Good. We’re sunbathing on company time.'],
  ['公司让大家出来团建。','Office outing today?','对，写各自的周报。','Yes. We write our reports together.'],
  ['我这儿网不好，我先退了哈。','Bad signal. I’ll drop off.','你麦克风没关，鸟叫听得清清楚楚。','Your mic is on. We hear every bird.'],
  ['需求改完了？','Did you finish those changes?','刚被风吹进河里了。','The wind put them in the river.']
 ],
 sugar:[
  ['转糖饼儿！想转条龙的往这边。','Spin for a sugar dragon!'],
  ['转盘卡住了？你莫急，先松手。','Stuck? Try letting go.'],
  ['转到哪个做哪个，转到加班我就收摊。','I’ll paint whatever it lands on. Unless it’s overtime.'],
  ['我这个圆盘只转糖，不转发工作消息。','This wheel spins sugar, not office gossip.'],
  ['小心拿哦，你刚才那条龙把我勺子叼走了。','Careful. Your dragon just stole my spoon.']
 ],
 sun:[
  ['快搬凳子！太阳在楼下，等不得电梯。','Bring a stool! The sun won’t wait for the lift.','你先帮我占两只脚的位置。','Save a patch for my feet.'],
  ['你脚往边边挪点，给我留块太阳嘛。','Move your feet a bit. Save me some sun.','挪了，左脚那块归你。','There. You get the patch by my left foot.'],
  ['借我张报纸，我眯一哈。','Lend me the paper for a nap.','看哪一版？','Which section?'],
  ['你坐的是我的凳子嗦？','Are you on my stool?','你的凳子在那儿晒背。','Yours is over there sunbathing.'],
  ['你莫催嘛，这边膀子还没晒热和。','No rush. This shoulder’s still cold.','那你转一转嘛。','Turn around, then.'],
  ['帮我把茶端过来，手晒酥了。','Pass the tea. My hands have gone all floppy.','我拿过来，你莫睡着了哈。','Coming. Don’t doze off.'],
  ['你又把闹钟调到三点嗦？','Set your alarm for three again?','接娃娃，哪敢睡过了。','School run. Can’t sleep through that.'],
  ['你听，楼上喊吃饭了。','Hear that? Lunch is ready upstairs.','听到了，喊的又不是我。','Heard it. They’re not calling me.'],
  ['今天请啥子假？','What kind of leave is this?','光合作用。','Photosynthesis.'],
  ['喊你下来晒背，你把电脑抱下来？','You brought your laptop to sunbathe?','它也有点潮。','It’s been feeling under the weather.'],
  ['开会可以。哪个把太阳投到墙上？','Fine, we’ll meet. Who can put the sun on the projector?'],
  ['把群名改成会议室，免得领导找。','Call this group “Meeting Room” in case the boss asks.','他就在你背后，端茶那个。','He’s right behind you with the tea.'],
  ['挪一哈，你挡到我充电了。','Scoot over. You’re blocking my charger.'],
  ['哪个把天窗打开的？莫关哈！','Whoever opened the skylight, leave it open!'],
  ['今天天气预报说局部有太阳。','They said isolated sunshine.','局部就是我这半边膀子。','Isolated to this shoulder.'],
  ['成都人一晒就熟。','A little sun, and we’re all friends.','我才坐两分钟，你就晓得我住几楼了。','Two minutes and you know which floor I live on.']
 ],
 tent:[
  ['领导问我在哪。我说在跑外勤。','I told the boss I’m in the field.','莫拍到他。他也在跑外勤。','Keep him out of the shot. So is he.'],
  ['帐篷莫搭得太稳当。','Don’t pitch the tent too well.','对头。上回搭稳了，领导喊我值夜班。','Last time the boss put me on night watch.'],
  ['Wi-Fi 有一格，太阳满格。','One bar of Wi-Fi. Full bars of sun.'],
  ['就眯十分钟。手机帮我看一哈。','Ten-minute nap. Watch my phone.','刚有个闹钟，我帮你按明天了。','I snoozed your alarm until tomorrow.'],
  ['你睡的那块草坪，下午两点有个会。','There’s a two o’clock meeting on your patch of grass.','麻烦预约下一块。','Book the next patch.'],
  ['第三把椅子莫坐，给测试留的。','That third chair is for QA.','他在隔壁帐篷提了个漏风。','They filed a draft in the tent next door.']
 ],
 river:[
  ['你看鱼漂，莫光看我拿的瓜子嘛。','Eyes on the float, not my sunflower seeds.','瓜子壳壳都剥好咯，鱼还没动。','Seeds all shelled. Still no fish.'],
  ['你带了几根竿竿来？','How many rods did you bring?','一根，另外两根是架衣服的。','One. The others are for the laundry.'],
  ['帮我接一哈电话，就说鱼在咬。','Take that call. Tell them the fish are biting.','接了。喊你去菜市买条回去。','Done. They said to buy a fish on the way home.'],
  ['你吃不吃鱼？先说好，今天吃素。','Like fish? It’s vegetables today, I’m afraid.','我就晓得，豆腐都提来了。','Thought so. I brought tofu.'],
  ['鱼不开口，喊老板来。','Fish won’t bite? Call the boss.','他一来，啥子都要上钩。','He can hook anyone into anything.'],
  ['你等哪条鱼？','Which fish are you waiting for?','上周五跑掉那条。它说周一给答复。','The one that promised a reply by Monday.'],
  ['你看，水上有个会漂的工牌。','Is that a company badge floating by?','别个都漂到华阳了，你还在原岗位。','It’s made it to Huayang. You’re still in the same job.'],
  ['茶冲淡了，龙门阵才摆到开头。','The tea’s gone weak. The gossip’s just getting good.'],
  ['先莫收竿，底下在洗牌。','Don’t reel in yet. They’re shuffling tiles down there.'],
  ['地图上离你零米。','The map says we’re zero metres apart.','抬头嘛！我在桥上。','Look up! I’m on the bridge.'],
  ['鱼漂动了！','Your float moved!','是我手抖。手机弹了个“在吗”。','My hand shook. The boss just texted “Free?”']
 ],
 bench:[
  ['帮我挪个位置嘛，这边是三点的太阳。','Move a little. This is the three o’clock patch.'],
  ['这把椅子没人？','Is this seat free?','有。那个人刚跳槽去对面了。','It is now. They just switched jobs across the street.'],
  ['当心，坐久了会想辞职。','Careful. Sit too long and you’ll start drafting your resignation.'],
  ['饭后走一走，走到了就坐。','Take a walk after lunch. Sit the moment you get here.'],
  ['这个座位面朝公园，背对需求。','Park in front, deadlines behind. Best seat here.']
 ],
 cake:[
  ['蛋烘糕！奶油肉松，还是麻辣大头菜？','Egg cakes! Cream and pork floss, or spicy turnip?'],
  ['气罐罐见底了。哪个帮我喊声龙？','Out of gas. Can somebody call the dragon?'],
  ['买一送一！送你一句莫加班。','Buy one, get a free reminder to go home.'],
  ['烤糊那张莫扔，桌脚还差一点。','Keep the burnt one. The table still wobbles.'],
  ['这个锅你来掌，背锅那个明天再说。','You take the pan. We’ll worry about the blame tomorrow.'],
  ['刚出锅的！吃完回去，电脑刚好重启。','Fresh off the pan. Your laptop should be back up by the last bite.']
 ],
 tea:[
  ['这碗算我的！','Tea’s on me!','算了嘛，我俩再抢到付钱，人家都收摊了。','Let it go. They’ll close before we settle who pays.'],
  ['盖碗茶，续水不要钱！续会就要收。','Free refills on tea. Extra meetings cost extra.'],
  ['耳朵伸过来，给你掏句“下班”。','Lean in. I’ll whisper “time to go home.”'],
  ['开水壶响了。我以为谁又发语音。','That was the kettle. Thought it was another voice note.'],
  ['这一碗端稳了哈，里面泡的是年假。','Steady with that cup. Your vacation days are steeping in it.'],
  ['你喊我少放点茶叶？','Less tea in the bowl?','他在隔壁公司上班，怕清醒。','He works next door. He’s scared of being fully awake.']
 ],
 plant:[
  ['抱起绿萝跑啥？辞职了？','Taking your plant? Did you quit?','我下来给它晒哈太阳。把我显示器放回去！','Just getting it some sun. Put my monitor back!'],
  ['绿萝一拿，三个人来量我桌子。','Three people measured my desk when I picked up my plant.'],
  ['办公室唯一长势好的东西，抱稳。','Careful. It’s the only thing growing at work.'],
  ['它坐窗边，我坐过道。','Window seat for the plant, aisle for me.','人家好歹转正了。','At least the plant passed probation.']
 ],
 lunch:[
  ['连吃三天冒菜了。今天换个碗。','Three days of hotpot. I’ll try a different bowl.'],
  ['这顿饭最大的开销是商量它吃啥。','We’ve spent more time debating than eating.'],
  ['中午吃啥？','What’s for lunch?','莫说随便。上次走了三站。','Don’t say anything. We walked three stops last time.'],
  ['随便嘛，啥子都吃。','Anything’s fine.','猪脚饭昨天吃了，面不行，今天白衣服。','Except yesterday’s pork rice. No noodles. White shirt.'],
  ['锅里头最后两份了！','Last two portions in the pot!','走快点，莫让他们发现这家。','Hurry! Don’t let the others find this place.'],
  ['把我名字排起，我回去开个会。','Put my name on the list. I’ll go to my meeting.','刚好，前头还排了两场。','Perfect. There are two meetings ahead of you.'],
  ['选饭的 AI 做出来了？','Is the lunch AI ready?','它说随便。','It said “anything.”']
 ],
 d5:[
  ['等哈，我在 D5。咋个两个 D5？','Hang on. How many D5s are there?'],
  ['我在 D5。你在哪个口子？','I’m at D5. Which entrance?','你旁边是只大猫，还是一群夹电脑的？','Big cat by the door, or people with laptops?'],
  ['跑错 D5 了！把菜单摆到路演台上了。','Wrong D5! I put the menu on the pitch stand.','评委全票通过。点了四份回锅肉。','Unanimous approval. Four plates of twice-cooked pork.'],
  ['接到外包了！甲方离这里两百米。','Got a contract! The client’s 200 metres away.','咋个收货人还是你？','Why are you the recipient too?']
 ],
 taxi:[
  ['师傅，我在环球中心门口。','Driver, I’m at the Global Center entrance.','哪一个？你莫再拍玻璃了！','Which one? No more photos of glass!'],
  ['我旁边有辆白车。','I’m by a white car.','你说个白车少的地方。','Name a place without a white car.'],
  ['打了个双闪，三个人同时举手。','Flashed my lights and three people waved.','恭喜你，拼车成功。','Congratulations. It’s a carpool.']
 ],
 metro:[
  ['你下不下？我包要下！','Getting off? My backpack is!'],
  ['电脑已到岗。本人还差一站。','Laptop clocked in. I’m one stop behind.'],
  ['包从三街下的，我从五街下的。','My bag got off at 3rd Street. I got off at 5th.','它有自己的职业规划。','It has career plans of its own.']
 ],
 home:[
  ['说好一个人独享湖景。','They promised a private lake view.','把广角打开，研发部到齐了。','Switch to wide angle. Engineering’s all here.'],
  ['物业问哪位是业主。','The manager asked who owns the place.','我们八个都举了手。','All eight of us put our hands up.'],
  ['把阳台留给我三秒，我拍张独居照。','Three seconds alone on the balcony. I need one solo shot.']
 ],
 old:[
  ['你还认得到我？','Do you remember me?','名字喊不出来。上回帮我收被子的嘛。','Forgot your name. You brought my quilts in.'],
  ['二楼那盏灯，又给加班的留起了。','The light upstairs is on for the late shift again.'],
  ['拐角那家开了二十年。','Twenty years at that corner.','老板问你老样子，你说你第一次来。','He asked if you wanted the usual on your first visit.'],
  ['收被子喽！','Quilts in!','等一下，还差一面。','Wait. One side still needs sun.']
 ],
 rain:[
  ['成都的太阳刚来打卡就请假了。','The sun clocked in, then took leave.'],
  ['伞往这边歪点嘛，我手机比我贵。','Tilt the umbrella this way. My phone costs more than me.'],
  ['雨停了喊我。','Let me know when the rain stops.','咋喊？你在群里免打扰。','How? You muted the group.'],
  ['等我把凳子收进去，它准出太阳。','The sun will be out the moment I put these stools away.'],
  ['刚刚洗完车。','Just washed the car.','原来是你求的雨。','So we’ve got you to thank.']
 ],
 late:[
  ['你看那栋楼，还剩一扇窗亮着。','One window still on over there.','我走的时候忘了关显示器。','I left my monitor on.'],
  ['这么晚了才下班？','Just getting off work?','下来拿外卖。','Just picking up dinner.'],
  ['莫出声，我听到下班的脚步了。','Shh. I can hear someone leaving work.','是保洁阿姨。','It’s the cleaner.'],
  ['夜跑都跑完两圈了，你咋还没走？','Two laps later and you’re still here?','我在等“马上就好”。','Waiting for “one last thing.”'],
  ['老板说顺路送我一截。','The boss offered me a ride.','开会开到哪个路口了？','Which junction did the meeting reach?']
 ],
 road:[
  ['前头两辆车都在找我，我该举哪只手？','Two drivers looking for me. Which hand do I wave?'],
  ['师傅，慢点嘛！饭是汤的！','Take it easy. My lunch is soup!'],
  ['你按喇叭没用，前头那个灯听不到。','The traffic light can’t hear your horn.'],
  ['莫往前挤了，后备箱里那俩都要认识了。','Back up. Your luggage is getting acquainted.'],
  ['刚上车就问我赶不赶时间。我下车了。','He asked if I was in a hurry. I got straight out.'],
  ['慢点，锅里头的油都给你吹干了。','Easy! You’re blowing the oil out of my pan.'],
  ['那辆车晓得我迟到，专门来演示的。','That car’s demonstrating how late I am.'],
  ['刹车轻点，豆花要变豆浆了。','Easy on the brakes or this tofu will turn back into soy milk.'],
  ['师傅顺路不？我追一下我的午休。','Going my way? I’m trying to catch my lunch break.'],
  ['跟到前头那辆。','Follow that car.','它也在找停车位。','It’s looking for parking too.'],
  ['我喊的是拼车，没喊你拼命。','It’s a rideshare, not a race.'],
  ['这条街堵起的时候，走路是快车。','On this street, walking is the express lane.']
 ],
 street:[
  ['工资到账了。等一哈……路过。','Payday! Hang on. It just passed through.'],
  ['我把闹钟设成了下班，今天还没响。','Set my alarm to “home time.” Still waiting.'],
  ['说好散步消食，走着走着又排队了。','Went to walk off lunch. Ended up in another queue.'],
  ['今天通勤三千步，另外两千步是让路。','Three thousand steps to work. Two thousand to get out of the way.'],
  ['刚下楼那个是我替身，我本人还在开会。','That’s my double. I’m still in a meeting.'],
  ['我想静一静。哪个把群名改成静一静了？','I need quiet. Who named the group chat Quiet?'],
  ['手机一震，我的周末往后退了两天。','One buzz and my weekend moved back two days.'],
  ['能下班的时候下班，这个叫错峰。','I go home when I can. It’s off-peak by then.'],
  ['我把工牌翻过去了。今天逮不到我。','Turned my badge over. You can’t catch me today.'],
  ['我在等一个没写“马上”的准信。','Waiting for an answer that isn’t “soon.”'],
  ['楼下风大，刚好把我的客套话刮完了。','The wind blew away my last bit of politeness.'],
  ['这单跑腿有点怪，帮人把闹钟往后拨。','Odd delivery job. Someone wants their alarm snoozed.'],
  ['你们慢慢逛哈，我回去假装刚到。','Enjoy your walk. I’ll pretend I just got here.'],
  ['你过桥说普通话。我还要摆两句。','You can switch to Mandarin at the bridge. I’m not done talking.'],
  ['他说就改一个字。','He said it’s one character.','“周五”改成“周六”。','Friday to Saturday.'],
  ['周会取消了。','The weekly meeting is off.','走，开个会庆祝一哈。','Let’s meet to celebrate.'],
  ['甲方乙方都是我，咋个还在扯皮？','I’m the client and the contractor. Why am I still arguing?'],
  ['跳槽成功了，步行过去。','New job. I can walk there.','转个身，我从窗子头看得到你。','Turn around. I can see you from my window.'],
  ['我先下班哈。','I’m heading home.','你说小声点，电梯有录音。','Lower your voice. The lift can hear you.'],
  ['听到没？地上掉了个需求。','Hear that? Somebody dropped a request.','莫捡。捡了算你的。','Leave it. Pick it up and it’s yours.'],
  ['老板问谁有空。','Boss asked who’s free.','咋个这条街突然没信号了？','How come the whole street lost signal?']
 ],
 dragon:[
  ['煤气不行了，火再旺点嘛，正好有点冷。','Gas is low. A bit more flame, please. It’s chilly.'],
  ['龙往我这边引一哈。蛋烘糕还有半边没熟。','Bring the dragon over. Half the cake is still raw.'],
  ['师傅，火小点！葱花还没得放！','Easy on the flame! The scallions aren’t on yet!'],
  ['你等一哈，我屋头被子还在外面。','Hang on. My quilts are still out.'],
  ['这个火锅我点的鸳鸯，莫两边都喷！','It’s a split hotpot! Leave the mild side alone!'],
  ['先莫飞，帮我把那双袜子烘干。','Before you go, dry these socks for me.']
 ],
 card:[
  ['一刷卡就听到狗叫，头两天老想摸口袋。','Every swipe barks. I keep checking my pockets.'],
  ['哪个把狗狗打卡机整到门口的？','Who put the barking clock by the entrance?','有个每天盼你来上班的，多好。','At least somebody’s excited to see you.'],
  ['那声汪喊得好亲热，我又回去刷了一遍。','Such a friendly bark. I went back for another.'],
  ['我都过闸了，魂还在斑马线上。','Through the gate. My soul is on the crosswalk.'],
  ['排在我前头那个人，也是我的头像。','Even the guy ahead of me has my profile picture.'],
  ['三楼靠窗那双拖鞋，今天也比我先到。','My slippers on the third floor beat me to work again.']
 ],
 stoplight:[
  ['师傅，你下去买杯茶嘛，我帮你看灯。','Get some tea. I’ll keep an eye on the lights.'],
  ['前头不走，我的步数都追上汽车了。','I’m keeping up with a car. On foot.'],
  ['这个速度适合在车头架个麻将桌。','At this speed we could play mahjong on the bonnet.'],
  ['让你来接我，咋个还要我走来接你喃？','I thought you were picking me up.'],
  ['后头在催啥？我也才到这个点。','What’s all that honking? I just got here.']
 ],
 web:[['这么多脚，咋个还要喊跑腿？','All those legs and you still need a courier?'],['师傅，把网扯到三楼，信号不好。','Can you run that web up to the third floor? Bad connection.'],['网都结好了。哪个把密码问一哈？','Web’s up. Who’s got the password?']],
 moth:[['这只蜂，能给充电宝续点不？','Can that bee top up my power bank?'],['别拍了，电费要算到我们楼上。','Leave it. They’ll bill our floor for the power.'],['飞低点，头发给我烫卷了。','Fly lower. You’ve curled my hair.']],
 glob:[['泡沫莫浪费，我车停旁边的。','Don’t waste the suds. My car’s right here.'],['你先滚慢点，我去拿床单。','Roll a bit slower. I’ll get my laundry.'],['哪个倒的洗洁精？冲了三条街！','Who used enough dish soap for three blocks?']],
 pup:[['这只要办狗证不？','Does that one need a dog licence?'],['喊它坐！不是喊你坐。','Tell it to sit! I didn’t mean you.'],['莫拿外卖逗它，里头是我的午饭。','Don’t lure it with my lunch!']],
 ram:[['往左边顶一哈，地下车库堵起了。','Nudge left. The garage is backed up.'],['这个车要上蓝牌还是黄牌？','What kind of licence plate does that thing take?'],['刹倒！外头是单行道！','Brake! It’s a one-way street!']],
 shell:[['这个钳子，剥小龙虾利索哦。','Those claws could peel some serious crawfish.'],['莫夹到，那个是我工牌。','Watch the claw. That’s my badge.'],['兄弟，搭把手，瓶盖拧不开。','Help me out. This lid is stuck.']],
 seer:[['灯开小点嘛，鱼都不咬钩了。','Dim that light. You’re scaring the fish.'],['这条街的路灯总算修亮了？','They finally fixed the streetlights?'],['这盏会飘，电费咋个算？','How do you meter a floating lamp?']],
 king:[['钟都敲了，老板还没散会嗦？','The bell’s rung. Is the meeting still going?'],['这个身高，楼上窗户顺便擦一哈。','While you’re up there, clean the windows.'],['它站门口，打卡算不可抗力嘛？','With that at the door, can I clock in late?']],
 monster:[['这位也没带工牌，前台咋个放进来的？','No badge. How did reception let that one in?'],['留活的哈，前端还差一个。','Save that one. We need a front-end developer.'],['跟你讲道理，你还长一条血条？','We’re talking this out and you grow a health bar?']],
 bottleWatch:[['嚯，甩瓶子嗦？','Oh, flipping bottles?'],['这个确实有点难哈。','That’s a tricky one.'],['我来看一哈。','Let me have a look.'],['慢慢来，莫慌哈。','Take your time. No rush.']],
 bottleMiss:[['哎呀，差一点点了！','Aw, so close!'],['再甩一盘嘛！','Give it another go!'],['这个确实有点难哈。','That’s a tricky one.'],['哎哟，又倒了。','Aw, it tipped over.']],
 bottle:[['卧槽，牛逼！','Whoa! Nailed it!'],['真厉害！','Impressive!'],['NB！','Wow!'],['牛逼！它站得比我还直！','Damn! Better posture than me!'],['安逸！这下稳当了。','Nice! Rock solid.'],['嚯！水都没晃出来。','Whoa! Didn’t spill a drop.'],['我看到了！不是蒙的！','I saw that! All skill!'],['你先莫动，我拍一张！','Freeze! I need a picture!'],['再整一个嘛！','Do it again!']],
 fish:[['卧槽，牛逼！','Damn, what a catch!'],['真厉害，锦江还有这么大的？','That big? In this river?'],['你这个钩，挂的是啥子简历？','What kind of résumé did you put on that hook?'],['NB！我光顾到看，自己漂都沉了。','Wow! Missed my own bite watching you.'],['拿稳了！它还在申请退款。','Hold on! It’s asking for a refund.'],['可以哦，今晚有菜了！','Dinner’s sorted!']],
 table:[['卧槽，麻将桌都钓得起！','You hooked a mahjong table?!'],['三缺一，水底下再钓一个。','One player short. Try the river again.'],['今天定缺，缺个前端！','We’re a suit short. Front-end, anyone?']],
 kill:[['卧槽，牛逼！','Damn, that was good!'],['NB！我都没敢眨眼。','Wow! Didn’t dare blink.'],['真厉害！这下可以下楼了！','Brilliant! Safe to come down!'],['牛逼！刚刚那下录到没？','Did you get that on video?'],['嚯！你真把它收拾了！','Whoa! You actually did it!'],['等我把刚才那句“快跑”撤回。','Let me take back that “Run!”'],['稳当！给你留了个靠窗的位置。','Nice! Saved you a seat by the window.'],['帅哦！我连锅都没来得及端。','Nice! I didn’t even get my pan ready.']],
 dragonDown:[['燃气费又要自己交了。牛逼！','Guess we’re paying for gas again. Brilliant!'],['卧槽！这口锅总算保住了。','Whoa! The pan survived!'],['NB！一条街都给你鼓掌！','Wow! The whole block’s applauding!']],
 good:[['火候将就够！给你留半边脆的。','Just right! The crispy half is yours.'],['外脆里嫩。你是不是在这摆过摊？','Crisp outside, soft inside. Have you done this before?'],['成了！师傅，把你微信收款码收好。','Perfect! Now put that payment code away.']],
 early:[['莫慌嘛，面糊还在晃。','Easy now. The batter’s still moving.'],['你这个得拿吸管吃。','You’ll need a straw for that one.']],
 burnt:[['正好，桌脚还差这么厚。','Perfect! Exactly what this wobbly table needs.'],['火候很有个性。炭烤。','Distinctive flavour. Charcoal.'],['嚯，锅底还以为找到亲戚了。','The pan thought it found a relative.']]
};
