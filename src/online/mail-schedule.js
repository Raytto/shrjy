// Event cards are always available in City Events. The inbox contains only
// delivered messages. Stable indices 0..7 preserve reads from earlier versions.
for(const [id,art,sender,preview,body] of [
 ["rush","playRace","乐狗卡丁车 · 园区车友会","卡丁车手说，园区穿梭只缺你一个。","小车手们今天换场地。D4 出发，穿过拓新东街跑到滨河路。开车到发光的起点，按提示就能参加五人赛。"],
 ["court","tennis","公园网球搭子","带拍子不用，带点反应速度来。","空场按提示，可以找路人练拍，也能等朋友。落点在左边时用右手打反手，记得真的挥拍哈。"],
 ["spin","ping","公园老将群","有个大爷说他不会打。你信不信？","球台旁等你。别光看着球，先横移迎上去。手腕一压，擦着网过，大爷就开始找眼镜了。"],
 ["hoop","basket","街坊野球场","捡起球，五个球看你能进几个。","篮筐底下留了个球。投远了不算丢脸，刚才有人投进了隔壁场。"],
 ["sand","beach","江滩排球局","鞋先放岸上，球快落地了！","沙滩上打双人排球。人没到齐也能开，跑到落点小圈里再碰球，手感最好。"],
 ["dragon","parkRides","人民公园 · 小龙滑车","刚才喊得最响的人又排了一次队。","站台在儿童乐园里。两圈螺旋拧在一起，坐稳再看谁喊得大声。"],
 ["bumper","parkRides","人民公园 · 碰碰车","五块钱，一分钟。拐角那台最会躲。","进场选台碰碰车，方向打满绕着边儿走，小心对面突然倒车。"],
 ["boat","rowing","少城码头","一条船能坐四个，今天也能一个人划。","岸边有木筏，也有木船。两只桨一起划就往前走，想转弯就留一边歇口气。"],
 ["garden","peers","人民公园 · 相亲角","树荫下挂满了小纸条，过来读两张？","沿林荫路慢慢逛，看看大家写的征友小卡片。闲聊就好，别找电话号码。"],
 ["cheer","dev","文庙中庭 · 校友群","中午来回廊，记得抬头看。","从红门绕过大石头，走进双塔后的中庭。每天 11:30 到 14:00，同学们在楼上喊着高考加油，碎纸从回廊飘下来。"],
 ["gym","basket","蜀华操场","跑道那头有一排单杠。","顺着蓝跑道走到东南角。单杠旁还有双杠和攀爬架，试试爬到最上面看看。"],
 ["screen","camera","春熙路街拍社","转角那块屏，得站斜一点看。","太古里街对面，抬头看盈嘉大厦的转角屏。把拐角留在取景框中央，再拍一张。"],
 ["sphere","camera","总府路老街坊","找路？认楼顶上那个球就行。","王府井楼顶的大圆球打老远都能看见。逛完商场，沿着街口往春熙路走。"],
 ["panda","camera","成都动物园","今天的两位主角，一个吃竹子，一个打盹。","去园里找找熊猫和狮子。带上手机，看看能不能拍到它们醒着的样子。"],
 ["uestc","map","成电校园漫步","今天适合去银杏树下走走。","沿着校园主轴走，记得回头看看主楼。门口一张，树荫底下一张，就有两种感觉。"],
 ["scu","map","川大散步图鉴","钟楼、红楼、长桥，你离哪个最近？","先从附近的校园逛起。望江看明德楼，华西找钟楼，江安可以慢慢走过长桥。"],
 ["sat","weekend","周末自救会","有人把星期六装上车了。","先加入抢星期六，追上调休车拿回日历。刮掉「班」字，把日历送到双塔灯箱。"],
 ["shift","dev","乐狗楼上同事","刚才那张废稿你还要不？","来三楼打印机旁拿张纸，试试从两排工位间飞过去。别折太高，第一版也有第一版的好处。"],
 ["subway","map","地铁出行小贴士","换个玩法，今天坐地铁去逛。","走到附近的地铁口，沿台阶下到站里。列车到站再上车，别光顾着看街景。"],
 ["service","rescue","车友改装局","换套颜色，让你在停车场先找到自己的车。","开到改装店，沿着标线进车位停好，再挑喜欢的样式。"],
 ["trip","map","街头竞速群","附近的起点亮了，有没有人来？","上车后沿标记开到起点。先试一把弯道，退赛也能继续逛。"],
 ["wash","cars","街坊洗车站","后窗这么多灰，够画一张脸了。","开自己的车去洗车站。洗之前先绕到车后，用手在后窗画个笑脸。"],
 ["shore","playFish","水边老友","别急着下竿，先挑一块扁石头。","到了岸边试试打水漂，压低一点出手。刚才那块我数到第六下就跟丢了。"]
])letters.push({id,art,sender,preview,body,topic:apps[art][0],action:'在地图上查看'});
// IDs 0..30 use the original read mask. Newer letters keep their read
// state with the delivery so 32-bit shifts cannot alias earlier messages.
letters.push({id:'hotpot',symbol:'锅',tone:'#da5431,#982319',sender:'街坊火锅局',topic:'毛肚还是肥牛？',
 preview:'涮火锅，毛肚肥牛随你夹，香菜放不放？',body:'街边摊、公园小锅和一楼店里都有座。挑毛肚或肥牛下锅，绿格提起，蘸油碟再吃。试试毛肚七上八下，老板有彩蛋！',
 action:'标记附近的火锅桌'});
for(const [id,art,job,sender,preview,body] of [
 ['deskJob','dev','dev','乐狗招募组','工位给你留着，今天来试一天？','先看看离办公室有多远。到软件园 D4 打卡，找张空工位坐下，把手上的活儿做完再领工资。'],
 ['cakeJob','cake','cake','蛋烘糕摊主','摊位我来找，掌勺的事交给你。','找块空地支起摊子，客人点什么馅就夹什么。递到手上，一个挣 5 元。'],
 ['rideJob','driver','driver','蓉城司机群','附近有乘客等车，顺路跑一单？','先看上车点和目的地。接上人再往终点开，送到了才有车费。'],
 ['mealJob','takeout','takeout','午饭搭子','一份外卖，两个地址，赶得上不？','挑一单顺路的，先去摊口取餐，再看备注送到客人手里。'],
 ['parcelJob','run','jobs','街坊跑腿站','谁能帮我把这件急件捎过去？','选好路线到起点取件，送到收件人手里就能拿钱。先挑个近的熟悉路。']
])letters.push({id,art,job,sender,preview,body,topic:apps[art][0],action:'看看这份工作',detail:'进入赚钱应用 · 自己决定是否接单'});
letters.push({id:'regatta',art:'rowing',sender:'锦江快艇俱乐部',topic:'快艇过门赛',
 preview:'锦江快艇赛等你来！点开地图，到岸边摊位报名。',
 body:'锦江有三段快艇赛。点开地图，去标记的岸边摊位报名。开赛时收报名费 20 元和租艇费 100 元。依次从亮起的两根门杆中间穿过，漏门就掉头重过。',
 action:'标记快艇报名摊'});
// Append only. Delivery receipts refer to these indices, including the Shiling invite at 0.
letters.push({id:'legou',art:'race',sender:'乐狗卡丁车场',topic:'卡丁车',
 preview:'乐狗卡丁车场，沿 D4 南边的坡道入场，来跑三圈。',
 body:'从软件园 D4 往南走，沿河边的坡道就能进场。七台卡丁车跑三圈，过第一个发夹弯前记得松油门！',
 action:'在地图上标记赛场'});
const cityMail=(()=>{
 // Coordinates stay on this device. Only the public catalogue index, in-game
 // minute and destination ID are saved. No user text or real SMS is sent.
 const stop={hotpot:'hotpot',deskJob:[1070,1071],cakeJob:[0,11],rideJob:'dealer',
   mealJob:[0,11],parcelJob:[0,4,2,8,10,15,1610,1615,1621,1622,1623,1626,1627,1628],fish:1000,pool:'pool',hunt:'monster',tea:'tea',hire:'parking',
   court:'tennis',spin:'ping',hoop:'basket',sand:'beach',dragon:1670,bumper:1672,boat:1673,
   garden:1671,cheer:1647,gym:1646,screen:1680,sphere:1675,panda:[1730,1731,1732],
   uestc:[1682,1683],scu:[1684,1685,1686],shift:'parking',subway:'metro',service:'shop',trip:'race',wash:'wash',shore:'fish'};
 let account=null,owner=null,last=null,until=null,popup=null;
 const group={id:'group'};
 let groupWait=3000,groupEnd=0;
 const waiting=[],receipts=new Set();
 const jobs=['hire','cakeJob','mealJob','parcelJob'].map(id=>letters.findIndex(m=>m.id===id));
 let quoted=0,quoteEnd=0,recruitIn=null,priorJob=-1;
 function taxiQuote(fee){
   quoted=fee;quoteEnd=performance.now()+90000
 }
 const low=now=>me.cash<(now<quoteEnd?quoted:10);
 function recruit(v,now,span){
   if(!low(now)){recruitIn=null;return false}
   // Don't suggest spending money on leisure while a fast ride is out of reach.
   if(vehicle||me.ride||v.call||v.work||waiting.length||popup)return true;
   if(recruitIn==null)recruitIn=12000+Math.random()*14000;
   recruitIn-=span;
   if(recruitIn>0)return true;
   const fresh=jobs.filter(i=>!seen(i,v)&&!v.post?.some(p=>p.i===i));
   const pool=fresh.length?fresh:jobs.filter(i=>i!==priorJob);
   // The company line can be used anywhere, even with an empty wallet.
   const i=fresh.includes(6)?6:pool[Math.floor(Math.random()*pool.length)];
   const minute=Math.floor(inGameTime()*60+1e-9)%1440;
   if(send({t:'life.inbox',key:life.key,ack:1,work:1,i,pin:null,minute})){
     priorJob=i;recruitIn=120000+Math.random()*90000
   }else recruitIn=10000;
   return true
 }
 // Give one short-lived rally alert priority without consuming the local
 // activity at the head of the queue. Reading or closing it is optional.
 function nextLetter(){
   if(siegeLetter?.alert&&connected&&!me?.activity&&!race)return siegeLetter;
   if(waiting.length&&!siegeLetter?.fighting)return waiting[0]
 }
 function dismiss(){
   if(popup?.m.id==='siege')popup.m.alert=false;
   else if(popup)waiting.shift();
   hide()
 }
 function hide(){
   if(!popup)return;
   popup.el.remove();popup=null;
   const style=$('onPhoneHint')?.style;
   style?.removeProperty('--mail-across');style?.removeProperty('--mail-up')
 }
 function reset(){
   hide();waiting.length=0;receipts.clear();account=owner=last=until=null;
   groupWait=3000;groupEnd=0;
   quoted=quoteEnd=0;recruitIn=null;priorJob=-1
 }
 const entries=()=>me?life:soloUser();
 function delivered(){
   const v=entries();
   if(!v)return [];
   const post=(v.post||[]).slice().reverse();
   for(let i=7;i>=0;i--)if(v.read&(1<<i)&&!post.some(d=>d.i===i))post.push({i});
   return post
 }
 function seen(i,v=entries()){
   if(i<31)return !!(v?.read&(1<<i));
   return !!v?.post?.find(d=>d.i===i)?.opened
 }
 function mark(i,v=entries()){
   if(!v)return;
   const m=letters[i],idx=waiting.indexOf(m);
   if(idx>=0){waiting.splice(idx,1);if(popup?.m===m)hide()}
   if(i<31)v.read|=1<<i;
   else {const entry=v.post?.find(d=>d.i===i);if(entry)entry.opened=true}
 }
 function count(){
   const v=entries();
   let total=me&&v.groupInvite&&v.groupInvite!=='read'?1:0;
   if(!v?.post)return total;
   for(const p of v.post)if(letters[p.i]&&visibleLetter(letters[p.i])&&!seen(p.i,v))total++;
   return total
 }
 function clearGroup(){
   const i=waiting.indexOf(group);
   if(i!==-1)waiting.splice(i,1);
   if(popup?.m===group)hide()
 }
 function readGroup(){
   clearGroup();
   if(life.groupInvite!=='read'&&send({t:'life.group',status:'read'})){
     life.groupInvite='read';updateLip(true)
   }
 }
 function source(m){
   if(m.id==='regatta')return typeof Regatta==='undefined'?[]:Regatta.courses.map(q=>q.pin).filter(Number.isInteger);
   if(m.id==='rush')return RouteCup.courses.find(c=>c.id==='park')?.pin;
   if(m.id==='kart'||m.id==='gp'||m.id==='legou')return Circuits[m.id]?.pin;
   return stop[m.id]
 }
 function fits(kind,p){
   return (Array.isArray(kind)?kind.includes(p.d.id):typeof kind==='string'?kind===p.kind:p.d.id===kind)
      &&AtlasPlaces.live(p)&&!p.d.blocked
 }
 function place(m,pin){
   const code=source(m);
   // Recheck a delivered pin against the same venue rules as a new one.
   // The street and water races share a map category and can be renumbered.
   function eligible(p){
     if(!fits(code,p))return false;
     if(m.id==='regatta')return !!p.d.regatta;
     if(m.id==='pool')return p.d.id>=1100&&p.d.id<1200;
     if(m.id==='trip')return !p.d.regatta&&p.d.id!==source({id:'rush'})&&p.d.id!==Circuits.kart.pin&&p.d.id!==Circuits.gp.pin&&p.d.id!==Circuits.legou?.pin;
     return true
   }
   const exact=pin==null?null:AtlasPlaces.get(pin);
   if(exact&&eligible(exact))return exact;
   let best=null,dist=Infinity;
   const o=vehicle||player;
   for(const p of AtlasPlaces.all){
     if(!eligible(p))continue;
     const d=(p.d.a-o.x)**2+(p.d.b-o.z)**2;
     if(d<dist){best=p;dist=d}
   }
   return best
 }
 // Preserve delivery IDs across updates. Different tracks, campus walks and
 // photo stops share a single introduction, but remain in the full directory.
 const family={rush:'race',kart:'race',gp:'race',legou:'race',trip:'race',regatta:'regatta',hotpot:'food',
   uestc:'campus',scu:'campus',screen:'photo',sphere:'photo',dragon:'rides',bumper:'rides'};
 const category=m=>family[m.id]||m.id;
 function choose(v){
   AtlasPlaces.sync();
   const o=vehicle||player;
   const offered=new Set();
   for(const d of v.post||[])if(letters[d.i])offered.add(category(letters[d.i]));
   for(let i=0;i<31;i++)if(seen(i,v))offered.add(category(letters[i]));
   const focus=['race','regatta','food'].find(k=>!offered.has(k));
   let score=Infinity,choice=null,nearby=false,featured=null,range=Infinity;
   for(let i=0;i<letters.length;i++){
     const m=letters[i];
     if(!visibleLetter(m)||offered.has(category(m)))continue;
     const p=place(m);
     let d=p?hypot(o.x-p.d.a,o.z-p.d.b):Infinity;
     if(m.id==='sat')d=hypot(o.x+171.2,o.z-72);
     if(m.id==='home'){
       for(const h of CDPlaces.homes.config){
         const dest=CDPlaces.homes.arrival(h.id);
         if(dest)d=Math.min(d,hypot(o.x-dest.x,o.z-dest.z))
       }
     }
     const candidate={i,pin:p?.d.id??null};
     // The river starts north of the initial district. Permit a map trip
     // to the pier when in town, even with no pier in walking distance.
     if(category(m)===focus&&d<range&&(d<=1550||focus==='regatta'||focus==='food')){
       range=d;featured=candidate
     }
     if(d>1550)continue;
     nearby=true;
     if(d<score){score=d;choice=candidate}
   }
   return nearby&&featured?featured:choice
 }
 // Reflow on an input or vehicle change, never read client rectangles on every frame.
 const cursorCard=()=>typeof cursorPanel!=='undefined'&&cursorPanel&&!touchUI&&!padActive;
 const layoutMode=()=>+!!touchUI+2*(!!padActive)+4*(!!vehicle)+8*(!!window.parkLanguage.en)+16*(cursorCard());
 function align(short=false){
   if(!popup)return;
   const el=popup.el,mobile=$('onMobile'),r=mobile.getBoundingClientRect(),hint=$('onPhoneHint');
   // Place against the real control edges. Both touch driving and a short
   // landscape window can put several rows above the bottom of the phone.
   popup.layout=layoutMode();
   // A message can stay on screen while the player changes input devices.
   // Update the reminder in place so neither action loses focus or a click.
   const menu=cursorCard()&&$('sheet')?.firstElementChild?.getBoundingClientRect();
   const leftEdge=menu?Math.min(innerWidth-106,Math.ceil(menu.right)+8):10;
   const room=innerWidth-leftEdge-10;
   el.style.maxWidth=menu?room+'px':'';
   el.classList?.toggle('sms-short',short===true);
   el.classList?.toggle('sms-narrow',!!menu&&room<196);
   el.classList?.toggle('sms-icons',!!menu&&room<161);
   el.querySelector('.sms-release').textContent=touchUI||padActive||menu&&room<278?'':popup.en?' (Esc for cursor)':'（Esc 释放鼠标）';
   const w=el.offsetWidth,h=el.offsetHeight||76,x=r.left+r.width*.5;
   const gap=4,head=(hint?.offsetHeight||0)+gap;
   const boxes=['belt','equipment','abilityRow','fireTouch','aimTouch','mobBoard',
     'mobTalk','roadGas','roadBrake','leap','wearOpen','streetChat','stick','swapBuild','streetTask','atlasQuick','onWalletHud']
     .map(id=>$(id)?.getBoundingClientRect()).filter(b=>b?.width&&b.height);
   const cx=innerWidth/2,cy=innerHeight/2;
   boxes.push({left:cx-20,right:cx+20,top:cy-20,bottom:cy+20});
   const clampX=l=>clamp(l,leftEdge,Math.max(leftEdge,innerWidth-w-10));
   const base=clampX(x-w*.5),bottom=Math.min(innerHeight-10,r.top-16);
   const xs=new Set([base,clampX(innerWidth-w-10),clampX(x-w+30),...boxes.map(b=>clampX(b.left-w-9))]);
   let cost=Infinity,left=base,edge=bottom;
   for(const a of xs){
     let y=bottom;
     for(let i=0;i<=boxes.length;i++){
       const hit=boxes.find(b=>a<b.right+6&&a+w>b.left-6&&y>b.top-11&&y-h-head<b.bottom+6);
       if(!hit)break;
       y=hit.top-12
     }
     const loss=Math.abs(a-base)+bottom-y+Math.max(0,h+head+8-y)*20;
     if(loss<cost){cost=loss;left=a;edge=y}
   }
   // In a shallow window the menu leaves only a narrow gap between the
   // minimap and the inventory. Keep both actions and restore the preview
   // as soon as sufficient room returns.
   if(edge<h+head+8&&short!==true)return align(true);
   edge=Math.min(innerHeight-8,Math.max(h+head+8,edge));
   el.style.left=left+'px';el.style.bottom=innerHeight-edge+'px';
   el.style.setProperty('--msg-tail',clamp(x-left,22,w-22)+'px');
   // The shortcut remains part of the real phone button. Keep its tap target
   // and keyboard badge while following the message's final, clamped bounds.
   if(hint){
     hint.style.setProperty('--mail-across',left+w*.5-x+'px');
     hint.style.setProperty('--mail-up',r.top+mobile.clientTop-edge+h+gap+'px')
   }
 }
 function summary(m){
   const copy=mailPreview(m);
   const chars=Array.from(copy),cap=window.parkLanguage.en?58:26;
   if(m===siegeLetter||m===group)return copy;
   const brief=chars.slice(0,cap).join('').replace(/[，。、,. !！?？；\s]+$/u,'');
   return brief+'…'
 }
 function chime(){
   for(const [hz,delay] of [[987.77,0],[739.99,.155]]){
     tone(hz,hz,.61,.062,'sine',delay);tone(hz*2,hz*2,.32,.012,'sine',delay)
   }
 }
 function refreshInbox(){
   const y=$('onContent').scrollTop;
   messages();$('onContent').scrollTop=y
 }
 function notify(m){
   if(!document.hidden&&!siegeLetter?.fighting)chime();
   waiting.push(m);
   if(gate==='phone'&&title==='信息')refreshInbox();
   showBubble()
 }
 function showBubble(){
   const m=nextLetter();
   if(!me||!connected||!m||popup||gate||document.hidden||$('onMobile').hidden)return;
   if(m===siegeLetter&&m.shownAt==null){m.shownAt=performance.now();chime()}
   const el=document.createElement('section');
   const en=window.parkLanguage.en;
   if(m===siegeLetter)el.setAttribute('data-siege','');
   el.id='streetMessage';el.setAttribute('role','status');
   el.innerHTML='<button type="button" class="sms-open"><span class="sms-title"><b>'+(en?'New message':'您有新短信')+'</b><small class="sms-release" translate="no"></small></span><span class="sms-text" translate="no">'+esc(summary(m))+'</span></button>'+
     '<span class="sms-controls"><button type="button" class="sms-read" aria-label="'+(en?'View message':'查看短信')+'">'+
     '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12Q6 5 12 5T22 12Q18 19 12 19T2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button>'+
     '<button type="button" class="sms-close" aria-label="'+(en?'Dismiss alert':'关闭提醒')+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18"/></svg></button></span>';
   const view=e=>{
     e.stopPropagation();if(gate||!entries()||popup?.el!==el)return;
     dismiss();thread(m.id,false)
   };
   el.querySelector('.sms-open').onclick=view;
   el.querySelector('.sms-read').onclick=view;
   el.querySelector('.sms-close').onclick=e=>{e.stopPropagation();if(popup?.el===el)dismiss()};
   $('onLayer').append(el);
   popup={el,m,en};
   align()
 }
 // A solo profile, remembered device or waiting room is not a live street
 // login. Bind to the actual welcome object, replaced on every reconnect.
 function playingMail(now){
   return me&&me===owner&&me.hp>0&&!me.activity&&connected&&life.key&&!inArena&&
     !document.hidden&&!window.parkViewport?.blocked&&player&&!gate&&!paused&&!hudPause&&
     !guard?.awaitStart&&!guard?.ended&&!mutedUI&&!viewer&&!director&&!$('onMobile').hidden&&now-lastFrame<2000
 }
 function restore(m){
   if(!me||inArena)return;
   if(account!==life){reset();account=life}
   // A resume restores the inbox, not a queue of alerts for old letters.
   if(owner&&owner!==me){
     hide();
     for(let i=waiting.length-1;i>=0;i--)if(!receipts.has(waiting[i].id))waiting.splice(i,1)
   }
   owner=me;
   until=Number.isSafeInteger(m.mailMs)&&m.mailMs>=0?m.mailMs:null;
   const now=performance.now();
   last=playingMail(now)?now:null
 }
 function receive(m){
   if(!me||owner!==me||!connected||m.key!==life.key||!Number.isSafeInteger(m.mailMs)||m.mailMs<0)return;
   until=m.mailMs;
   const d=m.letter;
   if(!d||!letters[d.i])return;
   const exists=life.post?.some(p=>p.i===d.i);
   if(exists&&!m.work)return;
   if(!exists){(life.post??=[]).push(d);updateLip(true)}
   const now=performance.now();
   if((m.work?low(now)&&!waiting.includes(letters[d.i]):!m.repeat)&&playingMail(now))notify(letters[d.i]);
   else if(gate==='phone'&&title==='信息')refreshInbox()
 }
 // One alert per durable feedback receipt, outside the invitation
 // catalogue, timer and read mask. History rows never call this function.
 function receipt(m){
   if(!me||inArena||!connected||typeof m?.id!=='string'||!m.id.startsWith('feedback:')||typeof m.preview!=='string')return false;
   if(account!==life){reset();account=life}
   if(receipts.has(m.id))return false;
   receipts.add(m.id);notify(m);return true
 }
 function clearReceipt(id){
   const i=waiting.findIndex(m=>m.id===id&&receipts.has(id));
   if(i===-1)return;
   waiting.splice(i,1);if(popup?.m.id===id)hide()
 }
 function tick(){
   const v=entries(),now=performance.now();
   if(v!==account){reset();account=v}
   const live=playingMail(now),span=last==null?0:now-last;
   last=live?now:null;
   if(groupEnd&&now>=groupEnd){clearGroup();groupEnd=0}
   if(siegeLetter?.alert&&now-siegeLetter.shownAt>=9500)siegeLetter.alert=false;
   if(popup){
     if(!connected||popup.m!==nextLetter()||gate||$('onMobile').hidden||document.hidden||popup.en!==window.parkLanguage.en)hide();
     // Pointer-down dismisses the Esc card. Hold the button in place
     // until the matching click can open or close the message.
     else if(popup.layout!==layoutMode()&&!popup.el.matches?.(':active'))align()
     else if(popup.m===siegeLetter&&now>=(popup.refresh||0)){
       popup.refresh=now+500;
       const node=popup.el.querySelector('.sms-text'),value=summary(siegeLetter);
       if(node.textContent!==value){node.textContent=value;align()}
     }
   }
   showBubble()
   if(!live||until==null||span<=0||span>2000)return;
   // Wait for foreground play. A short banner leaves the thread unread
   // and makes room for local activities and low-balance recruitment.
   if(v.groupInvite==='new'&&!popup&&!waiting.length&&!siegeLetter?.fighting&&(groupWait-=span)<=0){
     groupWait=3000;
     if(send({t:'life.group',status:'shown'})){
       v.groupInvite='shown';groupEnd=now+7000;notify(group)
     }
   }
   if(recruit(v,now,span))return;
   until-=span;
   if(until>0)return;
   // Do not catch up missed broadcasts in a burst after a hidden tab or a
   // loading transition. Recheck sparsely while travelling outside the city.
   until=4500;
   const d=choose(v);if(!d)return;
   d.minute=Math.floor(inGameTime()*60+1e-9)%1440;
   // A successful WebSocket send is not a delivery. Only an accepted
   // room reply adds the row, badge or chime.
   send({t:'life.inbox',key:life.key,ack:1,...d})
 }
 function pause(){last=null;hide()}
 function map(m,d){
   AtlasPlaces.sync();
   const p=place(m,d?.pin);
   if(p&&openMarkedSite(p,true))return;
   phoneToast(window.parkLanguage.en?'This venue is unavailable.':'这个地点暂时去不了。')
 }
 return {reset,tick,restore,taxiQuote,receive,receipt,clearReceipt,delivered,seen,mark,count,dismiss,hide,pause,align,map,
   get group(){return me&&life.groupInvite},readGroup}
})();
