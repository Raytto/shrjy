// STREET TROPHY BEGIN
// A local, per-run collection. The city and its challenges own all gameplay
// counters. The album reads those counters and listens to successful actions.
const StreetTrophy=(()=>{
 const groups=[
   ['全部','all'],['日常','sun'],['足迹','pin'],['改造','block'],
   ['街头','court'],['驾驶','wheel'],['守城','shield'],['隐藏','secret']
 ];
 // [key, title, description, target, unit, hint for a hidden medal]
 const rows=[
   [
    ['stamp','弹性上班','在软件园 D 区打卡一次'],
    ['rally5','球拍比键盘快','在 D4 中庭赢下一局乒乓球'],
    ['pot','漂亮的一杆','在 D4 休闲区打进一颗彩球'],
    ['clockout','打卡下班','在 D4 街机攒够车票，赶上末班地铁'],
    ['cookie','公费充电','在 D4 一楼的零食架取一份小吃'],
    ['bean','续一杯','在咖啡台喝一杯咖啡'],
    ['ship','周五的提交','在工位完成一次工作选择'],
    ['mate','一起走嘛','步行时邀请一位路人同行'],
    ['eat','成都胃','尝过两种不同的街头小吃',2,'味'],
    ['hotel','睡到自然醒','在希尔顿前台办理一次入住']
   ],[
    ['floor','楼上见','进入软件园 D4 的五楼'],
    ['parks','园区通票','到访软件园 A、B、C、D、E 五区地标',5,'区'],
    ['twin','一街之隔','到访环球中心和成都 SKP',2,'处'],
    ['lily','花开锦江','步行到马蹄莲桥中段'],
    ['cloud','云端赴约','登上中欧中心云端观景台'],
    ['peak','雪线之上','到达西岭雪峰观景台']
   ],[
    ['brick','从零搭起','放置 5 个木方块',5,'块'],
    ['home','平地起高楼','在空地上建造皇庭国际中心'],
    ['builtD4','办公楼落成','自己建造一栋带地库的 D4'],
    ['wind','打个旋儿','在街区引发一次漩涡'],
    ['fall','楼层重排','让街区出现一次楼层坍塌'],
    ['flow','水到渠成','大坝出现缺口，洪水涌出'],
    ['mend','还好我会补','用搭建功能修复一处坝面']
   ],[
    ['basket','空中弧线','在街头球场投进一球'],
    ['chain','手感来了','一组投篮连续命中 3 球',3,'球'],
    ['goal','球进了','在足球场打进一球'],
    ['serve','江滩发球手','在江滩沙排场让球落入目标区'],
    ['aid','搭把手','扶起一名伤者，或用救护车完成急救'],
    ['post','今日出勤','完成一次载具出勤任务'],
    ['angler','愿者上钩','在水边成功钓起一件东西'],
    ['species','锦江见闻录','收集 6 种不同渔获',6,'种'],
    ['tableFind','三缺一','从水里钓起一张麻将桌'],
    ['tableSet','开桌了','选一块平地摆好麻将桌']
   ],[
    ['pedal','最后一公里','从路边借一辆共享单车，累计骑行 50 米',50,'米'],
    ['ride','顺路捎你','完成一次顺风车或客运接送'],
    ['back','后视镜里见','开汽车连续倒车 12 米',12,'米'],
    ['speed','百公里时速','开车达到 100 公里每小时',100,'km/h'],
    ['air','短暂失重','驾驶地面载具腾空 0.4 秒后落地',40,'秒'],
    ['race','准点冲线','完成一场城市计时赛'],
    ['ports','水陆空换乘','汽车、快艇和飞机各驾驶 40 米',3,'种']
   ],[
    ['crown','首领的礼物','拾取一次首领武器箱并选好新装备'],
    ['combo','一气呵成','打出 5 连击',5,'连击'],
    ['mid','守住街口','击败第三级首领',3,'级'],
    ['win','蓉城晴空','击败第五级双首领沉钟和天龙',5,'级'],
    ['wave','再来一回','在单次无尽挑战中击退 20 只异兽',20,'只']
   ],[
    ['pair','川味拿铁','同一局里吃过蛋烘糕，也喝过咖啡',1,'','一份蛋烘糕还缺什么饮品？'],
    ['dusk','准点看日落','黄昏坐上 D 区高楼 17 层的落日长椅',1,'','傍晚到 D5、D6 或 D7 顶层找个座位。'],
    ['four','四轮前锋','用汽车把足球撞进球门',1,'','没有球鞋，四个轮子也行。'],
    ['own','顶楼是我的','抵达自己建造的皇庭国际中心 41 层',1,'','盖一座自己的高楼，再搭电梯去看顶层。']
   ]
 ];
 const cards=[],index=Object.create(null);
 rows.forEach((set,i)=>set.forEach(([id,title,desc,maxVal=1,unit='',clue=''])=>{
   const a={id,title,desc,maxVal,unit,clue,g:i+1,n:cards.length+1,value:0,ord:0,at:0,minute:0};
   cards.push(a);index[id]=a
 }));

 const nearSites=[0,1,3,5,8,15,16,28],seen=new Set(),pending=[],views=new Set();
 const total=cards.length;
 let settle=0,count=0,openedAt=0,fresh=0,tab=0,filter=0,fromPause=false,step=0,
     nextFlash=0,flashEnd=0,flashAt=0,flash=null,hold=null,
     lastCar=null,tx=0,tz=0,reverse=0,cycling=0;
 const meters=[0,0,0];
 function reset(){
   for(const a of cards)a.value=a.ord=a.at=a.minute=0;
   count=settle=openedAt=fresh=tab=filter=step=flashEnd=flashAt=reverse=cycling=0;
   nextFlash=now+2.95;fromPause=false;hold=lastCar=null;
   seen.clear();pending.length=0;views.clear();meters.fill(0);
   if(flash){flash.hidden=true;flash.textContent=''}
 }
 function record(id,n=1){
   const a=index[id];
   if(!a||a.ord||!(n>a.value)||!Number.isFinite(n))return;
   a.value=min(a.maxVal,n);
   if(a.value<a.maxVal)return;
   a.ord=++count;a.at=now;a.minute=floor(inGameTime()*60)%1440;
   if(!pending.length)flashAt=now+.39;
   pending.push(a)
 }
 function event(kind,n){
   if(!guard||director||viewer)return;
   if(kind==='air')record('air',floor(n*100+.0001));
   else if(kind==='rescue'&&n>0)record('aid');
   else if(['angler','species','tableFind','tableSet'].includes(kind))record(kind,n);
   else if(kind==='rally5'||kind==='pot'||kind==='clockout'||kind==='cookie')record(kind);
    else if(kind==='desk')record('ship');
   else if(kind==='service'){
      if(n==='medic')record('aid');
      record('post')
   }
 }
 function rolling(c,dt){
   if(c!==lastCar){
      lastCar=c;reverse=0;settle=now+.42;
      if(c){tx=c.x;tz=c.z}
      return
   }
   if(!c||c.dead)return;
   const x=c.x-tx,z=c.z-tz;
   tx=c.x;tz=c.z;
   if(x*x+z*z>(138*dt+.36)**2){reverse=0;return}
   if(c.rig){
      const leg=c.support===1?1:2;
      if(meters[leg]<40)meters[leg]+=hypot(x,z)
   }else{
      const car=c.style!==15&&c.style!==16;
      if(!car){
         if(c.style===15&&c.originRack&&cycling<50){
            cycling+=hypot(x,z);record('pedal',floor(cycling))
         }
         return
      }
      if(!c.grounded){reverse=0;return}
      if(meters[0]<40)meters[0]+=hypot(x,z);
      const shift=x*sin(c.a)-z*cos(c.a);
      if(c.sp<-.36&&shift<0){
         reverse-=shift;
         record('back',floor(reverse))
      }else reverse=0;
      if(shift>0)record('speed',floor(c.sp*3.6))
   }
   if(!index.ports.ord)record('ports',(meters[0]>=40?1:0)+(meters[1]>=40?1:0)+(meters[2]>=40?1:0))
 }
 // Do not borrow the guidebook's lifetime passport. A new game starts with
 // empty pages even when the map itself already remembers these landmarks.
 function roam(p){
   const {x,y,z}=p;
   if(!vehicle&&!p.fly&&!p.swim){
      if(p.stool?.p?.sunset){
         const h=inGameTime();
         if(h>=16.75&&h<19.5)record('dusk')
      }
      if(y>=.76&&x>117&&x<181&&z>336&&z<420&&p.ground&&bridgeTop(x,z,y+.61)>.65)record('lily');
      if(y>12&&(p.ground||p.stool)&&(!index.floor.ord||!index.cloud.ord||!index.own.ord)){
         const q=occupiedRoom(p);
         if(q){
            if(q.b.name==='软件园 D4'&&q.l===4)record('floor');
            if(q.b.hosts&&q.l>=q.b.levels)record('cloud');
            if(q.b.placed&&q.b.kind==='royal'&&q.l===40)record('own')
         }
      }
   }
   if(seen.size===nearSites.length||y< -2.4||p.fly||vehicle?.rig&&vehicle.support>1)return;
   for(const i of nearSites){
      if(seen.has(i))continue;
      const d=districts[i];
      if(!d||abs(z-d.b)>191||i===28&&(y<62||y>88)||i!==28&&y>20)continue;
      if((x-d.a)**2+(z-d.b)**2>16**2&&(x-d.x)**2+(z-d.z)**2>(i===15?48:22)**2)continue;
      seen.add(i);
      if(i===28)record('peak');
      else if(i>=15)record('twin',Number(seen.has(15))+Number(seen.has(16)));
      else record('parks',seen.size-Number(seen.has(15))-Number(seen.has(16))-Number(seen.has(28)))
   }
 }
 function sample(g){
   roam(vehicle||player);
   if(g.stamps)record('stamp');
   if(g.paidLeave>0)record('bean');
   if(g.tasted){
      const n=g.tasted;
      record('eat',(n&1)+(n>>1&1)+(n>>2&1));
      if(n&4&&index.bean.ord)record('pair')
   }
   if(g.hotelWake)record('hotel');
   if(stats.greet)record('mate');
   if(blocks.length)record('brick',blocks.length);
   if(playerSites.some(b=>b.kind==='royal'))record('home');
   if(playerSites.some(b=>b.parking))record('builtD4');
   if(stats.swirls)record('wind');
   if(stats.toppled)record('fall');
   if(stats.holes&&(out>.001||flowPeak>0))record('flow');
   if(stats.fixed)record('mend');
   if(g.baskets)record('basket');
   if(g.basketChain)record('chain',g.basketChain);
   if(g.goals)record('goal');
   if(g.carGoals)record('four');
   if(g.serves)record('serve');
   if(stats.rides)record('ride');
   if(stats.races)record('race');
   // Temporary equipment sets done=5 and crowns=5. Only count the real run.
   if(!g.rushMode&&!g.free){
      if(g.earned?.length)record('crown');
      record('combo',g.best);
      record('mid',g.done);
      record('win',g.done);
      record('wave',max(g.siegeRecord||0,g.phase==='infinite'?g.waveKills:0))
   }
 }
 function tick(dt){
    if(!guard||director||viewer)return;
    if(vehicle||lastCar)rolling(vehicle,dt);
    if((step-=dt)<=0||guard.ended){
       step=.126;
       sample(guard)
    }
    if(hold||pending.length)notifyHUD()
 }

 const lines={
   all:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
   sun:'M11 2h2v2h-2zM11 20h2v2h-2zM2 11h2v2H2zM20 11h2v2h-2zM5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1M7 10l3-3h4l3 3v4l-3 3h-4l-3-3z',
   pin:'M12 22l-6-7q-5-10 6-13 11 3 6 13zM9 10a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
   block:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4l9 5',
   court:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 2v20M2 12h20M5 5q7 7 0 14M19 5q-7 7 0 14',
   wheel:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M9 12h6M5 10q7-3 14 0M10 21V17l-4-4M14 21V17l4-4',
   shield:'M12 2L3 5v5q0 8 9 12 9-4 9-12V5zM8 12l3 3 5-6',
   secret:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4M12 15v2',
   stamp:'M5 6h14v16H5zM9 2h6v6H9zM8 14l3 3 5-6',
   bean:'M4 9h13v5q0 5-6 5h-1q-6 0-6-5zM17 10h2a3 3 0 0 1 0 6h-2M8 3l1 3M13 3l1 3M3 22h16',
   ship:'M3 4h18v13H3zM12 17v4M7 21h10M8 10l3 3 5-5',
   mate:'M3 20v-4q0-3 4-3t4 3v4M4 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M13 20v-4q0-3 4-3t4 3v4M14 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
   eat:'M2 12h20q-1 8-10 8T2 12M8 22h8M8 12l11-9M12 12l10-6M5 3v4',
   hotel:'M3 5v15M21 20v-9H8q-5 0-5 3h18M3 8h5v3M18 2q-2 4 3 5-3 3-6 0t3-5',
   floor:'M2 20h5v-5h5v-5h5V5h5M3 10V3h7M3 10l7-7',
   parks:'M2 6h5l2 10 3-6 3 6 2-10h5M3 20h18M6 3h12',
   twin:'M3 20V6l7-3v17M14 20V3l7 3v14M2 20h20M7 9v5M17 9v5',
   angler:'M3 12q6-10 14-2l5-4v12l-5-4q-8 8-14-2M8 11h1',
    species:'M3 7q4-7 11-2l4-2v9l-4-3q-7 5-11-2M6 17q5-7 11-2l4-2v9l-4-3q-6 5-11-2',
    tableFind:'M2 20Q5 17 8 20T14 20T21 20M3 12l9-6 9 6-9 5zM12 6V2',
    tableSet:'M3 8h18v5H3zM5 13v7M19 13v7M6 8V5h5v3M14 8V4h4v4',
    builtD4:'M4 20V5h16v15h-5V9H9v11zM2 21h20M3 16h18',
    lily:'M2 17h20M4 12q8-10 16 0M4 5v16M20 5v16M9 8v9M15 8v9',
   cloud:'M4 11Q0 8 6 6q3-8 10-1 6-1 6 4l-1 2M8 21V11l4-2 4 2v10M4 21h16M11 15h2M11 18h2',
   peak:'M2 19l9-16 5 8 2-3 4 11zM7 11l3 2 2-3 4 3',
   brick:'M2 11h20v8H2zM5 11V5h14v6M12 5v6M9 11v8M16 11v8',
   home:'M3 21h18M6 21V6l6-4 6 4v15M10 8h4M10 12h4M10 16h4',
   wind:'M2 9h16q7 0 3-5-3-3-4 2M2 13h12q8 0 5 6-3 3-5-1M3 17h6M3 5h9',
   fall:'M3 21V4h6l2 5-4 4 4 2-1 6zM14 22l2-5-3-4 3-2-2-4 5 1 3 13zM2 22h20',
   flow:'M2 9q4 4 7 1t6 0 7-1M2 14q4 4 7 1t6 0 7-1M2 19q4 4 7 1t6 0 7-1M5 3h14v3',
   pot:'M2 12a10 10 0 1 0 20 0 10 10 0 0 0-20 0M9 9a3 3 0 1 0 6 0 3 3 0 0 0-6 0M9 15a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
   clockout:'M2 10l3-4h14l3 4v9l-2 1-5-5H9l-5 5-2-1zM5 11h6M8 8v6M15 12h1M18 10h1',
   cookie:'M21 12a9 9 0 1 1-9-9c-1 5 2 6 4 6 0 2 2 4 5 3M8 10h1M12 15h1M7 15h1',
   mend:'M4 3h16v5H4zM12 9v11M7 20h10M9 12H4v5H2M15 12h5v5h2',
   basket:'M4 9v-6h16v6M2 12h20M5 12l3 9h8l3-9M9 12l5 9M15 12l-5 9M10 6h4v4h-4z',
   chain:'M3 4h15l2 2v4l-3 2 3 2v4l-2 2H3M8 12h9M2 8h5M2 16h5',
   goal:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 7l5 4-2 5H9l-2-5zM12 7V2M7 11L3 9M17 11l4-2M15 16l2 4M9 16l-2 4',
   serve:'M2 14h20M4 10v11M20 10v11M8 14v5M12 14v5M16 14v5M2 18h20M9 6a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0',
   aid:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
   post:'M2 7h20v13H2zM8 7V4h8v3M2 12h8v2h4v-2h8M11 12h2',
   pedal:'M1.5 16a4 4 0 1 0 8 0 4 4 0 1 0-8 0M14.5 16a4 4 0 1 0 8 0 4 4 0 1 0-8 0M6 16l4-7 3 7H6M8 6h4M10 9h6M19 16L15 4h4',
   ride:'M3 18v-7l3-5h12l3 5v7zM3 11h18M5 15h3M16 15h3M6 18v3M18 18v3',
   back:'M12 4l-9 8 9 8v-5h9V9h-9z',
   speed:'M3 18q-3-12 9-14 12 2 9 14zM12 15l5-6M5 12h2M10 7l1 2M17 14h2',
   air:'M2 21h20M2 18l11-5-1 5M5 8l3-4 10-2 2 3-14 6zM9 11l.5 1M18 8l.5 1',
   race:'M5 22V3h15v12H5M5 9h15M10 3v12M15 3v12',
   ports:'M3 16l9-4 9 4-4 5H7zM12 12V3l6 6H6l6-6M3 12h2M19 12h2',
   crown:'M3 6l5 4 4-7 4 7 5-4-2 12H5zM6 21h12M12 13v1',
   combo:'M14 2L4 14h7l-1 8 10-12h-7z',
   mid:'M3 4h5v4h3V4h3v4h3V4h4v16H3zM10 20v-6h4v6',
   win:'M6 3h12v7a6 6 0 0 1-12 0zM6 6H2q0 6 4 6M18 6h4q0 6-4 6M12 16v5M7 21h10',
   wave:'M12 12Q5 1 2 10q-1 5 3 6Q9 17 12 12 19 1 22 10q1 5-3 6Q15 17 12 12z',
   pair:'M3 4h11v8H3zM14 6h5v4h-5M2 20h20M4 18q7-10 16 0z',
   dusk:'M2 16h20M7 16v-2a5 5 0 1 1 10 0v2M12 2v3M4 6l2 2M20 6l-2 2M5 20h14',
   four:'M11 21V4L3 15h13M19 15h2M17 6h4v4h-4z',
   own:'M2 21h20M5 21V10h14v11M9 10V2l8 3-8 2M9 14v3M15 14v3',
   check:'M4 12l5 5 11-11',x:'M5 5l14 14M19 5L5 19',left:'M14 5l-7 7 7 7',hint:'M8 8q0-5 4-5t4 5q0 3-4 5v2M12 19v1',
   star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z'
 };
 const svg=k=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.82" aria-hidden="true"><path d="'+lines[k]+'"/></svg>';
 const medal='<svg viewBox="0 0 52 56" class="stMedal" aria-hidden="true"><path fill="#37d4c3" d="M7 2h13l7 11L35 2h11L33 23H20z"/><path fill="#219a9f" d="M18 2l12 15-5 7L10 2z"/><path fill="#e6911f" d="M14 14h24l8 10v17L35 52H17L6 41V24z"/><path fill="#ffd262" d="M15 13h22l9 9v16L35 49H17L6 38V22z"/><path fill="#563d18" d="M26 19l3.8 7.3L38 28l-6 5.6 1.2 8.4-7.2-3.9-7.2 3.9 1.2-8.4-6-5.6 8.2-1.7z"/><path stroke="#ffe9a9" stroke-width="2" fill="none" d="M7 28v-5l8-9h22"/></svg>';

 function style(){
   if($('streetTrophyStyle'))return;
   const el=document.createElement('style');el.id='streetTrophyStyle';
   el.textContent=`
#streetFlash{pointer-events:none;position:absolute;left:0;display:flex;align-items:center;gap:9px;z-index:1;border-radius:7px;border:1px solid #ffcb5b9c;border-left:3px solid #ffbd32;background:linear-gradient(102deg,#352d1df7,#101e2bf5 54%);box-shadow:0 4px 13px #00111d40;color:#fff3d2;line-height:1.19;padding:4px 8px;overflow:hidden;text-shadow:none;white-space:nowrap;animation:stIn .18s ease-out}
#streetFlash strong{font-size:13px;font-weight:850;overflow:hidden;text-overflow:ellipsis}
#streetFlash small{font-size:10.5px;color:#ffcb51;letter-spacing:.7px;font-weight:750}
#streetFlash>span{display:grid;gap:2px;flex:1;min-width:0}
#streetFlash>svg{height:30px;width:28px;flex:none}
#streetFlash>i{font:700 11px var(--num);color:#7ff6dc;letter-spacing:.2px}
#streetFlash.stSlim{gap:6px;padding:2px 7px}
#streetFlash.stSlim svg{height:22px;width:21px}
#streetFlash.stSlim small,#streetFlash.stSlim i{display:none}
#streetFlash.stSlim strong{font-size:12px}
@keyframes stIn{from{opacity:0;transform:translateY(-3px)}}
@media(prefers-reduced-motion:reduce){#streetFlash{animation:none}}
body:has(#sheet:not([hidden])) #streetFlash{display:none}
#sheet.trophy{--stGold:#ffcd5e;--stMint:#70ebd3;--stPaper:#eef5fc;--stRule:#a0c1dd2b;background:linear-gradient(115deg,#020f20ad,#06131aa8);padding:min(20px,1.5vw,1.75dvh);overflow:hidden;overscroll-behavior:contain}
#stAlbum{display:flex;flex-direction:column;overflow:hidden;width:min(952px,96vw);height:min(672px,94dvh);border:1px solid #bcd5ee38;background:linear-gradient(135deg,#14283b,#0b1929 70%);border-radius:16px;box-shadow:0 22px 80px #020b159e;color:var(--stPaper);--stPad:26px;outline:none}
#stAlbum svg{flex:none;display:block}
#stAlbum button{display:flex;white-space:nowrap;gap:6px;font-size:13px;color:#bed0e1;transition:background .17s,border-color .17s;outline-offset:-3px}
#stAlbum button:hover{background:#28445b;color:#fff}
#stAlbum button:focus-visible{outline:2px solid var(--stMint);outline-offset:-3px}
#stAlbum [data-cg],#stAlbum [data-st]{touch-action:manipulation}
#stHeader{position:relative;display:flex;align-items:center;gap:15px;isolation:isolate;padding:21px var(--stPad);border-bottom:1px solid #efc9683d;background:linear-gradient(96deg,#122638,#204259 63%,#122a40)}
#stHeader>.stMedal{width:51px;height:55px;filter:drop-shadow(0 4px 5px #00111d88)}
#stHeader h2{font-size:26px;font-weight:900;line-height:1.22;margin:0 0 4px;letter-spacing:2px;text-align:left}
#stHeader p{margin:0;font-size:12px;color:#bdcedf;font-weight:550;white-space:nowrap}
#stArt,.stMedal{stroke:none}
#stArt{position:absolute;z-index:-1;left:31%;bottom:0;opacity:.67;width:40%;height:100%}
#stHeadCount{margin-left:auto;display:grid;gap:6px;width:clamp(142px,22%,217px);position:relative}
#stHeadCount>div{display:flex;align-items:baseline;gap:7px;font-weight:bold;letter-spacing:.3px}
#stHeadCount small{color:#ccdee8;margin-right:auto;font-size:12px}
#stHeadCount b{color:var(--stGold);font:900 29px/1 var(--num)}
#stHeadCount span{font:600 15px var(--num);color:#cfdeed}
#stAlbum .stFill{display:block;background:#a8bcd229;overflow:hidden;border-radius:2px;height:4px}
#stAlbum .stFill i{display:block;height:100%;background:var(--stMint);border-radius:inherit}
#stAlbum #stHeadCount .stFill{height:6px}
#stAlbum #stHeadCount i{background:linear-gradient(90deg,#ffae2d,#ffe087)}
#stAlbum button.stExit{height:32px;width:32px;border-radius:8px;background:#0e213281;border:1px solid #d7edff30}
#stAlbum button.stExit:hover{border-color:#ffc752}
#stBody{display:flex;flex:1;min-height:0}
#stRail{display:flex;flex-direction:column;gap:5px;flex:none;width:185px;background:#08142077;padding:15px 11px;border-right:1px solid var(--stRule);overflow-y:auto;scrollbar-width:thin;scrollbar-color:#527283 #091929}
#stAlbum #stRail button{position:relative;justify-content:flex-start;gap:11px;color:#b8cddd;border:1px solid transparent;border-radius:7px;padding:9px 13px;min-height:38px;flex:1 0 38px;max-height:54px;font-size:14px;font-weight:750}
#stAlbum #stRail button svg{width:19px;height:19px}
#stRail small{margin-left:auto;font:650 12px var(--num);font-variant-numeric:tabular-nums;color:#93abbf}
#stRail button.stFull small{color:var(--stMint)}
#stAlbum #stRail [aria-pressed=true]{color:#ffe29d;background:linear-gradient(105deg,#ffbd3030,#ffbd300b);border-color:#ffd76966}
#stAlbum #stRail [aria-pressed=true] small{color:#ffd367}
#stShelf{display:flex;flex-direction:column;flex:1;min-width:0;min-height:0}
#stFilters{display:flex;align-items:center;justify-content:space-between;gap:13px;padding:16px 23px 13px}
#stCaption{display:flex;align-items:center;gap:9px;font-size:15px;font-weight:800;white-space:nowrap}
#stCaption b{font:650 13px var(--num);color:var(--stMint)}
#stFilters #stScope{display:flex;line-height:1;gap:2px;border:1px solid var(--stRule);border-radius:8px;padding:3px;background:#010b1663}
#stFilters button{padding:6px 12px;border-radius:5px;font-size:12px;font-weight:700}
#stFilters [aria-pressed=true]{background:#274258;color:#82f5de}
#stPages{flex:1;min-height:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:max-content;align-content:start;gap:10px;padding:1px 20px 17px 23px;overflow:auto;overscroll-behavior:contain;scrollbar-color:#496780 transparent;scrollbar-width:thin;scrollbar-gutter:stable}
#stPages::-webkit-scrollbar,#stRail::-webkit-scrollbar{width:7px}
#stPages::-webkit-scrollbar-thumb,#stRail::-webkit-scrollbar-thumb{background:#466379;border-radius:8px}
.stCard{min-width:0;display:flex;align-items:center;gap:13px;position:relative;padding:13px 15px 13px 13px;min-height:94px;border:1px solid #cbdfff1c;background:linear-gradient(102deg,#263c50a8,#1a2e4179);border-radius:10px;overflow:hidden}
.stCard.stWon{border-color:#e5b54955;background:linear-gradient(118deg,#ffbe3225,#f6e1990a 88%),#142636}
.stCoin{position:relative;display:grid;place-items:center;flex:0 0 43px;height:43px;color:#b4cfdd;background:linear-gradient(145deg,#254055,#162b40);box-shadow:0 1px 3px #030b1340,inset 0 0 0 1px #526c7e;border-radius:50%}
.stCoin>svg{width:24px;height:24px}
.stWon .stCoin{color:#ffcf61;box-shadow:inset 0 0 0 1px #ffcc65bb,0 2px 7px #101826;background:linear-gradient(135deg,#614516,#2e2d2a 78%)}
.stCoin i{position:absolute;right:-1px;bottom:-1px;border-radius:50%;width:16px;height:16px;background:var(--stMint);color:#153544;display:grid;place-items:center}
.stCoin i svg{width:13px;height:13px;stroke-width:3.2}
.stCopy{display:grid;gap:4px;flex:1;min-width:0}
.stCopy>div{display:flex;align-items:center;gap:6px;font-size:14px;font-weight:850;line-height:1.27}
.stCopy>p{margin:0;font-size:12px;color:#b6cada;line-height:1.5;text-align:left}
.stCopy>div span{margin-left:auto;font-size:10.5px;white-space:nowrap;color:#89a4b9}
.stWon .stCopy>div{color:#ffdd87}
.stCopy>div span.stRecent{color:var(--stMint)}
.stProgress{display:flex;align-items:center;gap:10px;min-height:14px}
.stProgress small{font:600 11px var(--num);font-variant-numeric:tabular-nums;color:#b5cedd;white-space:nowrap}
.stProgress .stFill{flex:1}
.stWon .stProgress small{color:var(--stMint);font-family:inherit}
#stAlbum .stTip{border:0;align-self:center;background:none;color:var(--stMint);font-size:11px;padding:2px 6px;margin:-3px 0 -2px auto;min-height:25px;border-radius:4px}
#stAlbum button.stTip:hover{background:#22374c}
.stEmpty{grid-column:1/-1;padding:40px 16px;text-align:center;align-self:center;margin:auto;color:#b2cede;font-size:13px}
.stEmpty svg{margin:0 auto 15px;width:38px;height:38px;color:#86a9be}
.stEmpty strong{display:block;margin-bottom:9px;color:#f7faff;font-size:16px}
#stFooter{display:flex;align-items:center;gap:9px;padding:14px var(--stPad);background:#0c1929b3;border-top:1px solid var(--stRule)}
#stFooter p{margin:0 auto 0 0;font-size:12px;color:#a3bed3;line-height:1.5}
#stAlbum #stFooter button{flex:0 0 auto}
#stFooter button{padding:10px 19px;border:1px solid #c8d9e534;border-radius:7px;color:#e2ebf3}
#stFooter button.stContinue{border-color:var(--stGold);color:#122132;background:linear-gradient(114deg,#ffdb73,#ffb42d)}
#stFooter button.stContinue:hover{color:#020a10;background:#ffdf84}
#stFooter kbd{font:700 11px var(--num);opacity:.7}
#stFooter .stContinue kbd{background:#081d3221;border-color:#081d322b;color:#081d32;opacity:1}
@media (max-width:880px),(max-height:585px){
 #stAlbum{--stPad:16px;border-radius:12px}
 #stHeader{padding:13px var(--stPad);gap:11px}
 #stHeader>.stMedal{width:39px;height:43px}
 #stHeader h2{font-size:22px}
 #stArt{left:34%;width:34%}
 #stRail{width:142px;gap:3px;padding:9px 7px}
 #stAlbum #stRail button{padding:6px 9px;gap:7px;font-size:13px}
 #stAlbum #stRail button svg{width:17px;height:17px}
 #stFilters{padding:10px 14px}
 #stPages{padding:0 10px 12px 14px;gap:7px}
 .stCard{gap:10px;min-height:85px;padding:9px 10px}
 .stCoin{flex-basis:36px;height:36px}
 .stCoin>svg{width:21px;height:21px}
 #stFooter{padding:9px var(--stPad)}
 #stFooter button{padding:8px 15px}
}
@media (max-width:680px){
 #stAlbum{width:97vw;height:96dvh;--stPad:12px}
 #stBody{flex-direction:column}
 #stRail{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;width:100%;padding:8px var(--stPad);border:0;border-bottom:1px solid var(--stRule);overflow:visible}
 #stAlbum #stRail button{gap:4px;justify-content:center;min-height:30px;padding:5px 4px;font-size:12px}
 #stRail small{margin-left:0;font-size:10.5px}
 #stAlbum #stRail button svg{display:none}
 #stHeader>.stMedal{width:30px;height:35px}
 #stAlbum #stArt,#stHeadCount small{display:none}
 #stHeadCount{width:86px;gap:2px}
 #stHeadCount>div{justify-content:flex-end}
 #stHeadCount b{font-size:22px}
 #stHeader h2{font-size:19px;letter-spacing:1px}
 #stHeader p{font-size:10.5px}
 #stHeader{gap:8px;padding-top:10px;padding-bottom:10px}
 #stCaption{font-size:13px;gap:5px}
 #stFilters{padding:8px var(--stPad);gap:6px}
 #stFilters button{padding:7px 8px}
 #stPages{padding:1px 9px 12px var(--stPad)}
 #stFooter p{font-size:11px}
 #stFooter kbd{display:none}
 #stFooter button{padding:9px 13px}
}
@media (max-width:580px){
 #stPages{grid-template-columns:minmax(0,1fr)}
 .stCard{min-height:78px}
 #stHeader p .stLong{display:none}
 #stFooter .stLong{display:none}
}
@media (max-width:364px){
 #stAlbum #stHeader>.stMedal,#stCaption b{display:none}
 #stHeadCount{width:66px}
 #stAlbum{--stPad:8px}
 #stRail small{font-size:10px}
 #stFilters button{font-size:11px;padding:6px}
 #stFooter button{padding:8px}
}
@media(max-height:475px){
 #stAlbum{height:96dvh}
 #stHeader{padding-block:7px}
 #stHeader h2{font-size:18px;margin-bottom:0}
 #stHeader>.stMedal{width:30px;height:32px}
 #stHeader p,#stAlbum #stArt{display:none}
 #stHeadCount b{font-size:20px}
 #stHeadCount .stFill{display:none}
 #stFilters{padding-block:5px}
 #stFilters button{padding-block:5px}
 #stFooter{padding-block:5px}
 #stFooter button{padding-block:7px}
 .stCard{min-height:73px}
 .stCopy{gap:3px}
}
@media(max-height:475px) and (min-width:470px){
 #stBody{flex-direction:row}
 #stRail{width:121px;display:flex;flex-direction:column;overflow:auto;border-right:1px solid var(--stRule);padding:5px}
 #stAlbum #stRail button{justify-content:space-between;min-height:30px;flex-basis:30px;padding:3px 8px}
 #stRail small{margin-left:auto}
 #stAlbum #stRail button svg{display:none}
 .stCoin{flex-basis:31px;height:31px}
 .stCopy>p{font-size:11px}
 .stCopy>div{font-size:13px}
}
`;
   document.head.append(el)
 }

 const skyline='<svg id="stArt" viewBox="0 0 370 102" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><circle cx="233" cy="55" r="31" fill="#ffca5c" opacity=".85"/><path fill="#0e2334" d="M0 102 36 70h16V41h16v24h9V28l20-8v45h10V42h22V22h10V8h20v40h13V25l17 4v34h14V47h10v18h46V37h14V15l8-5 7 5v47h7V30h10v30h17l48 42Z"/><path fill="#173343" d="M7 101v-14l30-24h34v14h26V64h34l30 15h31q38-4 54-21 21 21 68 23l41 21z"/><path fill="none" stroke="#77dec9" stroke-width="1.2" d="m8 87 30-24h33v14h25V64h36l29 15h32q38-4 53-21 21 21 68 23"/><path stroke="#8dcfcb" opacity=".69" stroke-dasharray="2 4" stroke-width="4" d="M84 33v26M89 33v26M143 20v36M151 20v36M180 35v20M280 23v47"/><path stroke="#ffc34c" stroke-width="3" stroke-dasharray="4 5" d="M32 82h42M115 83h29M207 87h110"/></svg>';
 const fmt=(a,n)=>a.id==='air'?(n/100).toFixed(2):n;
 const bar=(v,m)=>'<span class="stFill"><i style="width:'+100*v/m+'%"></i></span>';
 const two=n=>String(n).padStart(2,'0');
 const data=(a)=>{
   const won=!!a.ord,hidden=!won&&a.clue,show=views.has(a.id);
   const text=hidden?(show?a.clue:'找到这枚隐藏勋章的解锁方式。'):a.desc;
   const right=hidden?'<button class="stTip" data-st="hint-'+a.id+'" aria-expanded="'+show+'">'+(show?'收起提示':'看提示')+'</button>':
      won&&a.ord>fresh?'<span class="stRecent">新达成</span>':'<span>'+groups[a.g][0]+'</span>';
   const status=won?'<small>第 '+a.ord+' 枚　·　'+two(floor(a.minute/60))+':'+two(a.minute%60)+' 达成</small>':
      a.maxVal===1?'<small>尚未达成</small>':bar(a.value,a.maxVal)+'<small>'+fmt(a,a.value)+' / '+fmt(a,a.maxVal)+' '+a.unit+'</small>';
   return '<article class="stCard'+(won?' stWon':'')+'" data-medal="'+a.id+'"><span class="stCoin">'+svg(hidden?'secret':a.id)+(won?'<i>'+svg('check')+'</i>':'')+'</span><div class="stCopy"><div>'+(hidden?'隐藏成就 '+(a.n-total+4):a.title)+right+'</div><p>'+text+'</p><div class="stProgress">'+status+'</div></div></article>'
 };
 function select(k=tab,which=filter){
   tab=(k+groups.length)%groups.length;filter=which;
   const list=tab?cards.filter(c=>c.g===tab):cards.slice();
   const n=list.reduce((acc,c)=>acc+Number(!!c.ord),0);
   put('stSection',tab?groups[tab][0]:'全部成就');put('stTotal',n+' / '+list.length);
   for(const b of $('stRail').children)b.setAttribute('aria-pressed',String(Number(b.dataset.cg)===tab));
   for(const b of $('stScope').children)b.setAttribute('aria-pressed',String(b.dataset.st==='f'+filter));
   const chosen=list.filter(c=>!filter||(filter===1?!c.ord:c.ord));
   if(!tab)chosen.sort((a,b)=>b.ord-a.ord||b.value/b.maxVal-a.value/a.maxVal||a.n-b.n);
   const empty=filter===2?
      ['还没有勋章',tab===7?'在隐藏分类里点「看提示」试试。':tab?'试试「'+list[0].title+'」　'+list[0].desc:'去 D 区打卡，或到球场投进一球。']:
      ['这一页已集齐',count===total?'本局已集齐全部 '+total+' 枚勋章。':'看看其他街区还有什么新发现。'];
   $('stPages').innerHTML=chosen.length?chosen.map(data).join(''):'<div class="stEmpty">'+svg(filter===2?'pin':'star')+'<strong>'+empty[0]+'</strong>'+empty[1]+'</div>';
   $('stPages').scrollTop=0
 }
 function open(){
    if(!guard||director||viewer||gate&&gate!=='pause')return;
    sample(guard);
    fromPause=gate==='pause';fresh=openedAt;openedAt=count;views.clear();
    if(flash)flash.hidden=true;
    pending.length=0;hold=null;
    style();
    const nav=groups.map(([label,ic],i)=>{
       const n=i?cards.reduce((sum,a)=>sum+Number(a.g===i&&a.ord>0),0):count,size=i?rows[i-1].length:total;
       return '<button data-cg="'+i+'" class="'+(n===size?'stFull':'')+'">'+svg(ic)+label+'<small>'+n+'/'+size+'</small></button>'
    }).join('');
    const buttons=['全部','进行中','已达成'].map((label,i)=>'<button data-st="f'+i+'">'+label+'</button>').join('');
    const out=fromPause?'返回暂停':'返回游戏';
    openSheet('trophy','<section id="stAlbum" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="stTitle">'+
      '<header id="stHeader">'+skyline+medal+
      '<div><h2 id="stTitle">街区成就</h2><p><span class="stLong">本局收集 · </span>复活保留，重开清空</p></div>'+
      '<div id="stHeadCount"><div><small>'+(count===total?'全部集齐':'已收集')+'</small><b>'+count+'</b><span>/ '+total+'</span></div>'+bar(count,total)+'</div>'+
      '<button class="stExit" data-st="back" aria-label="'+out+'" title="'+out+'">'+svg('x')+'</button></header>'+
      '<div id="stBody"><nav id="stRail" aria-label="成就分类">'+nav+'</nav><div id="stShelf">'+
      '<div id="stFilters"><div id="stCaption" aria-live="polite"><span id="stSection"></span><b id="stTotal"></b></div><div id="stScope">'+buttons+'</div></div>'+
      '<div id="stPages" tabindex="0" aria-label="本局成就列表"></div></div></div>'+
      '<footer id="stFooter"><p>'+(touchUI||guard.rushMode?'火力全开期间不计守城进度':'<span class="stLong">← → 切换分类　·　</span>火力全开期间不计守城进度')+'</p>'+
      (fromPause?'<button data-st="back">返回暂停'+(touchUI?'':' <kbd>Esc</kbd>')+'</button>':'')+
      '<button class="stContinue" data-st="play">继续游玩'+(touchUI?'':' <kbd>'+(fromPause?'H':'F4')+'</kbd>')+'</button></footer></section>');
    select(0,0);
    const root=$('stAlbum');
    root.onclick=e=>{
       const b=e.target.closest('button');
       if(!b||!root.contains(b)||gate!=='trophy')return;
       e.preventDefault();e.stopPropagation();sfx('click');
       if(b.dataset.cg!==undefined){select(Number(b.dataset.cg),filter);return}
       const v=b.dataset.st;
       if(v==='play')resumeGame();
       else if(v==='back')leave();
       else if(v&&v.startsWith('hint-')){
          const id=v.slice(5),el=b.closest('.stCard');
          if(views.has(id))views.delete(id);else views.add(id);
          el.outerHTML=data(index[id]);
          root.querySelector('[data-st="'+v+'"]')?.focus({preventScroll:true})
       }
       else if(v&&/^f[012]$/.test(v))select(tab,Number(v[1]))
    };
    root.focus({preventScroll:true})
 }
 function leave(){
   if(fromPause)openMenu(pauseParent||'main','trophy');else closeSheet()
 }
 function key(e,k){
   if(gate==='trophy'){
      if(k==='Tab'){
         const focus=$('stAlbum').querySelectorAll('button,[tabindex="0"]');
         const first=focus[0],last=focus[focus.length-1],el=document.activeElement;
         if(e.shiftKey&&(el===first||el===$('stAlbum'))||!e.shiftKey&&el===last){
            e.preventDefault();(e.shiftKey?last:first).focus()
         }
         return true
      }
      if((k==='Enter'||k==='Space'||k==='NumpadEnter')&&e.target?.tagName==='BUTTON')return true;
      if(k==='ArrowUp'||k==='ArrowDown'||k==='PageUp'||k==='PageDown'||k==='Home'||k==='End'){
         e.preventDefault();
         const el=$('stPages');
         el.scrollTop+=k==='Home'?-el.scrollHeight:k==='End'?el.scrollHeight:
            (k==='PageUp'||k==='ArrowUp'?-1:1)*(k.startsWith('Page')?el.clientHeight*.91:79);
         return true
      }
      e.preventDefault();if(e.repeat)return true;
      if(k==='Escape'||k==='F4')leave();
      else if(k==='KeyH'||k==='KeyP')resumeGame();
      else if(k==='ArrowRight'||k==='ArrowLeft'){
         select(tab+(k==='ArrowRight'?1:-1),filter);$('stRail').children[tab].scrollIntoView({block:'nearest'})
      }
      return true
   }
   if(k!=='F4'||e.altKey||e.ctrlKey||e.metaKey||!guard||viewer||director||gate&&gate!=='pause')return false;
   e.preventDefault();
   if(!e.repeat)open();
   return true
 }

 // Stay above the life panel. The phone controls, map and task panels move
 // independently on small screens, so postpone the ribbon if its slot is busy.
 const stops='heroTray stick rest boss warning lapOps clock raidNav centerTip promptBar belt toolTag armory speedBox atlasQuick mapTarget waveBadge legendHint speech map healFloat tripStrip rideCall'.split(' ');
 let checkAt=0,lastLayout='';
 function fits(compact=false){
   const tray=$('heroTray').getBoundingClientRect();
   if(!tray.width||!tray.top||!W||!H)return false;
   const box=compact?{w:min(154,tray.width,W*.44),h:30}:{w:min(210,tray.width),h:44};
   if(box.w<(compact?111:156))return false;
   const x=round(tray.left);
   let y=floor(tray.top-box.h-8);
   const stick=$('stick').getBoundingClientRect();
   if(stick.width&&x<stick.right&&x+box.w>stick.left&&stick.bottom>y-6)y=min(y,floor(stick.top-box.h-6));
   if(y<6)return false;
   // Leave a protected band around the reticle and the car instruments.
   if(x+box.w>W*.5-38&&y<H*.5+49&&y+box.h>H*.5-49)return false;
   if(vehicle&&modeCam===1&&x+box.w>W*.338&&y+box.h>H*.56)return false;
   const overlaps=el=>{
      if(!el||el.hidden)return false;
      const rect=el.getBoundingClientRect();
      return rect.width>0&&rect.height>0&&rect.bottom>y-4&&rect.top<y+box.h+4&&rect.right>x-3&&rect.left<x+box.w+3
   };
   for(const id of stops)if(overlaps($(id)))return false;
   if(overlaps($('raidNews'))||overlaps($('learn')))return false;
   if(!flash){
      style();flash=document.createElement('div');flash.id='streetFlash';
      flash.setAttribute('role','status');flash.setAttribute('aria-live','polite');
      // Anchor to the tray so entering a car moves the ribbon alongside its
      // health bars, even if a render arrives between simulation updates.
      $('heroTray').append(flash)
   }
   flash.classList.toggle('stSlim',compact);
   flash.style.cssText='bottom:calc(100% + '+ceil(tray.top-y-box.h)+'px);width:'+box.w+'px;height:'+box.h+'px';
   return true
 }
 function notifyHUD(){
    const g=guard;
    // Still preserve the medal in the album when a timed race, a boss or a
    // cutscene kept the HUD occupied for the whole announcement window.
    if(pending.length&&now-pending[pending.length-1].at>14)pending.length=0;
    const wait=now<settle||paused||gate||director||viewer||mutedUI||freeCursor||g.ended||g.alarmTime>0||g.phase==='alarm'||
       g.boss&&!g.boss.dead||race||shootout||raceResult?.showUntil>sim||g.hurt>.22;
    if(hold&&(now>=flashEnd||wait)){
       hold=null;flash.hidden=true
    }
    if(wait||!hold&&(now<nextFlash||now<flashAt||!pending.length))return;
    const layout=W+'-'+H+'-'+modeCam+'-'+!!vehicle+'-'+touchUI;
    if(checkAt>now&&layout===lastLayout)return;
    checkAt=now+.37;lastLayout=layout;
    if(!(H>=480&&W>=640&&fits())&&!fits(true)){
       if(hold){hold=null;flash.hidden=true}
       return
    }
    if(hold)return;
    const recent=pending.filter(a=>now-a.at<=14);
    const n=recent.length;
    hold=recent.find(a=>a.id==='win')||recent.find(a=>a.clue)||recent[n-1];
    pending.length=0;
    const top=count===total?'全部集齐':hold.clue?'隐藏成就':'街区成就';
    flash.innerHTML=medal+'<span><small>'+top+(touchUI?'':'　F4')+'</small><strong>'+hold.title+'</strong></span>'+(n>1?'<i>+'+(n-1)+'</i>':'');
    flash.hidden=false;flashEnd=now+2.64;nextFlash=now+6.74
 }
 return {key,open,event,tick,reset}
})();
function cityFeat(kind,value=1){StreetTrophy.event(kind,value)}
// STREET TROPHY END

