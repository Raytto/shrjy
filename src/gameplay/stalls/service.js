// Each hawker has two calls and two replies. A reply is shown on the
// existing meal card, leaving the edge captions free for the street.
const phrases=[
 [
  ['红油的，藤椒的，串串自己拈！','Chilli or green pepper? Pick your sticks!'],
  ['钵钵鸡，藕片吸饱了油才巴适。','Lotus root is best after a long soak.'],
  ['红的辣，绿的麻，白衬衣坐远点哈。','Red burns, green tingles. Mind the white shirt.'],
  ['先拈鸡，再拈笋子。竹签签不算菜。','Chicken first, then bamboo shoots. The sticks do not count.']
 ],
 [
  ['担担面，杂酱要脆，芽菜要香！','Dandan noodles with crispy mince and pickled greens!'],
  ['面起锅了，拌两哈再吃哦。','Noodles up! Give them a good stir.'],
  ['碗底下才是重点，开会也该倒过来。','The good stuff is at the bottom. Meetings should start there.'],
  ['整点面汤嘛，调料在碗底下躲起的。','Add some broth. The sauce is hiding at the bottom.']
 ],
 [
  ['咚、咚、咚！三大炮响了！','Boom, boom, boom! Three rice cakes!'],
  ['现打的糍粑，裹厚厚一层豆面。','Fresh rice cakes in toasted soy flour!'],
  ['响三声，收一份钱，规矩得很。','Three bangs, one bill. Fair enough.'],
  ['你听那个响动，隔壁都想放下鼠标。','Hear that? Even the next office put the mouse down.']
 ],
 [
  ['军屯锅盔，酥得要掉渣喔。','Juntun flatbread! Mind the crumbs.'],
  ['锅盔开酥咯，热乎的趁手！','Flaky flatbread, hot from the griddle!'],
  ['接一张纸，莫给键盘加餐。','Take a napkin. Your keyboard has eaten enough.'],
  ['轻点咬，酥皮比头发掉得快。','Easy on the crust. It sheds faster than my hair.']
 ],
 [
  ['甜水面，筷子粗，嚼起安逸！','Thick, chewy noodles in sweet chilli sauce!'],
  ['芝麻酱香得很，甜辣口的来！','Sesame paste and sweet chilli!'],
  ['叫甜水面，没说它不辣哈。','The name says sweet. Nobody said mild.'],
  ['脸红是海椒的事，我不得到处说。','I will blame the blush on the chilli.']
 ],
 [
  ['肥肠粉，加个冒节子不嘛？','Hot rice noodles! Fancy an extra pork knot?'],
  ['红薯粉现漏，汤还在打滚！','Fresh sweet potato noodles, broth still bubbling!'],
  ['汤要慢慢喝，眼镜先摘了。','Sip slowly. Better take those glasses off.'],
  ['节子多给你挑了一个，今天顺顺利利。','One extra knot. Hope the rest of your day goes smoothly.']
 ],
 [
  ['红糖糍粑，外头脆里头糯！','Brown sugar rice cakes, crispy outside and soft inside!'],
  ['趁热蘸红糖，凉了要扯丝。','Dip them in syrup while they are hot!'],
  ['糖黏手，今天的活儿莫黏你哈。','Sticky fingers. Hope work lets go of you today.'],
  ['吃甜的莫皱眉，眉头也蘸点糖嘛。','Try a little syrup on that frown too.']
 ],
 [
  ['醪糟汤圆，舀一勺桂花安？','Rice dumplings! A spoonful of osmanthus?'],
  ['汤圆浮起来了，黑芝麻心心的。','Sesame dumplings are floating. Ready to serve!'],
  ['里面是烫的，开个小口吹两哈。','Hot filling. Nip a corner and let it cool.'],
  ['汤圆一个都没破，今天开门红。','Every dumpling stayed whole. Good start to the day.']
 ],
 [
  ['苕皮烤起，泡萝卜粒粒管够！','Grilled wraps! Plenty of pickled radish!'],
  ['酸萝卜，折耳根，吃啥子给你卷。','Pickled radish or fish mint? I will roll it up!'],
  ['折耳根分开放，免得一桌人开辩论赛。','Fish mint on the side. No arguments at the table.'],
  ['卷得紧哈，走两步馅儿跑不脱。','Rolled tight. You can eat it on the move.']
 ],
 [
  ['黄凉粉，油辣子现拌哦！','Yellow pea jelly, tossed in fresh chilli oil!'],
  ['天热整碗凉粉，蒜水香得很！','Cool pea jelly with garlic dressing!'],
  ['吃完含颗薄荷糖，再去挤地铁。','Have a mint before you take the metro.'],
  ['红油少放了点，今天穿浅色嘛。','A little less red oil for that light shirt.']
 ],
 [
  ['糖油果子，芝麻裹起走！','Hot sugar puffs rolled in sesame!'],
  ['外面脆，里头空，现炸的果子。','Crispy sugar puffs, freshly fried!'],
  ['最后那个要慢点吃，吃快了又想排队。','Save the last one. Otherwise you will want to queue again.'],
  ['这串从大到小，我给你排好序了。','This skewer is sorted by size. Saved you the trouble.']
 ],
 [
  ['老荫茶，冰镇的，解渴！','Ice-cold Chengdu tea!'],
  ['走热了哇？来杯茶歇口气。','Hot walk? Take five with a cup of tea.'],
  ['买茶送树荫，位子自己找哈。','Free shade with your tea. Find your own tree.'],
  ['茶是冰的，走慢点，莫着急。','The tea is cold. No need to rush.']
 ]
];
const poses=[0,0,5,1,0,4,2,5,2,6,2,6];
function call(o,reply){
 const key=reply?'replies':'calls',i=o[key]??(o.id%2);
 o[key]=1-i;
 if(reply)o.showUntil=sim+1.6;
 const pair=phrases[o.dish][i+(reply?2:0)];
 return reply||!i?NeighTalk.addressed(pair,o.host):pair
}
function welcome(p){
 const o=sites.get(p.laneSite);
 if(!o)return '';
 // A retry starts a fresh portion. Retire only the previous cancel notice,
 // leaving all unrelated encounter, task and account messages intact.
 for(const row of Array.from($('onToasts')?.children||[]))
   if(row.raw==='已取消进食，未扣款')row.remove();
 chat=sim+6;o.hailed=sim+40;
 return call(o,true)[Number(en())]
}
function offer(p){
 const currency=Online.active?'¥'+p.price:p.price+(en()?' coins':' 金币');
 const hp=guard?ceil(max(0,min(p.hp,guard.maxHP-guard.hp))):p.hp;
 const gain=hp?(en()?'HP +':'生命 +')+hp+'  ':'';
 return p.title+' · '+currency+'  '+gain+(en()?'Energy +':'精力 +')+p.energy
}
function mark(g,p,order,energy){
 // The server's paid receipt is the only trigger for an online reward.
 if(order!=null){
   // Orders increase within the current guard's account. Identifying the
   // receipt by visitor also survives retiring and recreating a cart.
   if(!Number.isSafeInteger(order)||order<=(g.lastLaneOrder||0)||p.energy!==energy)return false;
   g.lastLaneOrder=order
 }
 g.energy=(g.energy||0)+p.energy;
 recent.set(p.laneSite,g.time+12);
 return true
}
function cooling(until){
 sharedCooldown=until;
 for(const o of sites.values())if(o.vendor)o.stop.cooldown=until
}
function find(id){return sites.get(id)?.stop}
function inspect(){return [...sites.values()]}
