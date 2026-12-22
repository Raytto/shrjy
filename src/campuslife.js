// Distinct commuters, colleagues and visitors. Only the budgeted extras use a reusable pool.
const professions=['程序员','策划','美术','测试','行政','产品','跑腿员','咖啡师','上班族'];
const bossAtWork=n=>n.work&&n.rn?.campus&&n.role===5&&(n.rn.key%3!==1);
const colleagues=['阿洛','小林','果子','阿简','刘工','小叶','小野','老唐','阿楠','小艾','阿光','豆豆','小满','小羽','小祝','小嘉','陈师傅','小鱼','阿鹿','一一','小田','阿乐','程川','小夏','小乔','何工','泡泡','肖姐','阿飞','老杜','小赵','松松','小冯','橘子','许工','白桃','小苏','戴维','小齐','马师傅','圆圆','小纪','阿颖','小孟','木子','王姐','万工','唐朝','小马','简姐','尤哥','小雨','小七'];
const streetChat={
 boss:['打扰你下班了，明早八点前要。','这个会就十分钟，先等人齐。','周末别加班哈，周一看成品。','今天不画饼。来，看张蓝图。','你大胆提意见，我都截了图。','大家早点回，路上把周报写了。','方向没变，往反方向走就对了。'],
 morning:['我是全勤。地铁不是。','打卡成功，灵魂还在华府大道。','九点打卡，九点半找工位。','咖啡是今天的第一个需求。','窗边的太阳比我先到。','再慢两分钟就全勤了。','早餐摊比闹钟管用。'],
 code:['我只改了行距。楼距咋也变了？','日志说正常。我先去查日志。','有个空格，身价三小时。','本地跑得好好的，要不寄电脑？','我把告警音改成了下班铃。','我写的屎山，比西岭还高。','在我电脑上，大楼是好的。','别问了，我只会关了重开。','注释写着千万别删。我刚删了。','这段代码的原作者已下班。','改个按钮，怎么要重新打包？','别动，我在找昨天的备份。','周五下午，只读不写。'],
 plan:['在车上想的玩法，晕车了。','这版砍掉了删减功能。','复活不掉装备，掉的是头发。','这是最后一个小需求。大概。','数值先翻倍，明天再平衡。','玩到凌晨，算调研工时吗？','改回第一版吧。第一版在哪？','我把周报做成三选一了。','先留个坑，周一再填。'],
 art:['要五彩斑斓，还得省显存。','能不能转一圈，看下背面？','树多放两棵，评审就过了。','甲方说，像素能不能再圆点？','这栋楼的面数比预算还高。'],
 bug:['问题无法复现，直到老板来了。','不是随机的。每次演示都出。','这次绝对是一行改动。','刚写完验收，怎么换版本了？','又有一个必现的偶发问题。'],
 evening:['三街那边的火锅，走不走？','落日很好看，今天就到这吧。','我就下楼拿个外卖。','再晚一分钟，地铁又没了。','软件园的夜景，全靠我们。','合上电脑，假装没看到消息。'],
 crowd:['三街到五街，走了五首歌。','你走得快，你先去排个队嘛。','咋个又下雨，刚洗的共享单车。','天府大道过街，算一次有氧。','一杯冰美式，喝出地铁站了。','去锦江边转两圈？','在这儿等我，马上到。','今天去桂溪看熊猫。','别挤呀，包里有冰粉。','这里能走到环球中心吗？','风这么好，该骑车了。','你也在等末班车吗？','桥那头的抄手卖完了。'],
 hazard:['倒的是楼，群消息倒是没停。','等下！我工位底下还有双拖鞋！','楼都散架了，群还不解散？','我拍到了！遭了，前置。','这下开会得发定位了。','你看，终于有窗景了！','我就点了一个同意部署。','完了，云端也下线了！','我刚洗的车！','请问这是哪个部门的团建？','这个震动，手机静音也没用。','能把停车费一起炸掉吗？','楼塌了，工位还在吗？','现场已复现，快跑！','请假理由这回够充分了吧！'],
 smoke:['烧的是主楼，烫的是群聊！','先救冰箱！有我昨天的蛋糕。','别拍了，给消防车让个路！','热更新也太热了。','又有人把服务器烧了？','喷这边！这边还冒烟！'],
 monster:['这只算新同事还是外包？','它是来找谁签字的？','你踩我工位可以，别踩饭卡！','这个需求怎么长腿了？','这虫子该报给哪个组？','谁把怪物放到正式服了？','这次真得叫测试来。','它看起来比我更想下班。','老板说今天会有大项目。'],
 flood:['公司有江景了，每个工位都有。','游过来的，能免停车费不？','救生圈算办公耗材吗？','下次坐船来上班。','地库里的车还好吗？','我的伞好像不太管用。'],
 ride:['顺路去一趟地铁口吗？','慢点儿，手里有咖啡。','这辆能开发票吗？','我能搭个顺风车吗？']
};
const locals={people:[],lanes:new Map(),key:0,serial:0,interval:0,near:0,added:0,removed:0,talk:0,news:0,heard:0,lead:0,quote:'',who:null};
function resetLocals(){
 const l=locals;
 l.people.length=0;
 Object.assign(l,{key:0,serial:0,interval:0,near:0,added:0,removed:0,talk:4.5,nextCart:0,news:0,heard:0,lead:0,quote:'',who:null});
 talkEnd=-1;sayWho=null;
 if(typeof resetMeetings==='function')resetMeetings()
}
function setLocals(g){
 const l=locals;
 // Split curved walkways into short paired destinations per city block.
 if(!l.lanes.size){
   const offer=(x,z,X,Z)=>{
     if(min(x,X)>=-169.4&&max(x,X)<=-165&&min(z,Z)<=228&&max(z,Z)>=152)return;
     if(x<west+2||x>east-2||z<north+3||z>coast-4||ranStep(x,z)||ranStep(X,Z))return;
     const key=cellID(floor(x/27),floor(z/27));
     if(!l.lanes.has(key))l.lanes.set(key,[]);
     l.lanes.get(key).push([x,z,X,Z])
   };
   for(let {road} of roadways)for(let i=1;i<road.pts.length;i++){
     const a=road.pts[i-1],b=road.pts[i],L=hypot(a[0]-b[0],a[1]-b[1]);if(L<1)continue;
     const w=max(road.id==='d-north'?4.24:road.kind==='park'?3.93:0,road.drive*.5+min((road.width-road.drive)*.315,3.19));
     const nx=(b[1]-a[1])*w/L,nz=(a[0]-b[0])*w/L,count=max(1,round(L/15));
     for(let k=0;k<count;k++)for(let side of [-1,1]){
       const point=t=>[mix(a[0],b[0],t)+side*nx,mix(a[1],b[1],t)+side*nz];
       const p=point(k/count),q=point((k+1)/count);
       if(side===1)offer(...p,...q);else offer(...q,...p)
     }
   }
 }
 for(let n of crowd)dress(n);
 reserveCommuters(28);
 if(typeof parkCourtyard!=='undefined')parkCourtyard.reset()
}
// A collected citizen permanently leaves this recycling pool. Only allocate
// an empty replacement if the street actually needs another ambient slot.
function reserveCommuters(count){
 while(locals.people.length<count){
    const n=civilian(-339,268,null,true);
    n.extra=true;n.pooled=true;n.life=n.vital=64;n.rescuedDown=0;
    locals.people.push(n)
 }
}
function dress(n,sidewalk=false){
 const D=n.x>-81&&n.x<20&&abs(n.z)<56;
 n.role=D?(n.id*7+1)%8:sidewalk?(n.id*5+floor(locals.serial/11))%9:n.id%3===0?6:n.id%3===1?8:n.id%7;
 n.work=D||n.role<6&&n.z<156&&n.z>-280;n.name=colleagues[(n.id*19+locals.serial)%colleagues.length];
 n.card=n.work?[0x2aabbe,0xd44938,0x6dac53,0x2f7bc8][n.id%4]:0;
 n.courier=n.role===6;n.carry=n.courier?0:n.work?1+n.id%4:n.id%3;
 n.phoneAt=n.id%11;
 if(n.courier){n.palette=n.id%2?0xfcb834:0x229dbd;n.variant=0}
 if(n.id===0){n.palette=0xe27b29;n.role=1;n.work=true;n.variant=3;n.carry=2}
 if(typeof StreetRelations!=='undefined')StreetRelations.dress(n)
 // Consecutive pool ids and birth serials otherwise produce the same
 // clothing variant for an entire group walking to the school gate.
 if(sidewalk&&!n.courier)n.variant=(n.id+floor(locals.serial/7))%6
}
function wantsPhone(n){
 return n.phoneAt>=0&&!n.panic&&!n.angry&&!n.down&&!n.wave&&!n.follow&&!n.swim&&n.carry===2&&n.strike<=0&&(n.look<=0||n.wait>0)&&((sim+n.phoneAt)%12<6.82||n.wait>0)
}
function workWear(n,m){
 const dark=0x263545;
 if(n.card){
    for(let j of [-1,1])model(m,j*.073,.284,.195,.034,.274,.027,n.card,0,0,0,-j*.387);
    model(m,0,.098,.21,.146,.182,.039,n.card);
    model(m,0,.092,.234,.106,.106,.012,0xf3efe6);
    model(m,0,.112,.243,.06,.034,.012,0x419ac0)
 }
 if(n.courier){
    model(m,0,.211,-.341,.593,.498,.416,n.palette);
    model(m,0,.37,-.343,.606,.049,.421,dark);
    model(m,0,.194,-.557,.293,.166,.026,0xfffff8);
    model(m,-.014,.197,-.574,.203,.036,.014,n.palette,0,0,0,.37);
    for(let j of [-1,1])model(m,j*.186,.229,.17,.066,.426,.043,dark)
 }else if(n.carry===3){
    model(m,.281,.145,.166,.057,.699,.063,0x443846,0,0,0,.524);
    model(m,.34,-.059,.134,.289,.32,.221,0xaa713a);
    model(m,.34,-.031,.209,.302,.142,.086,0xe6a348)
 }
}
function commuterHand(n,m,phone){
 if(phone){
    model(m,0,-.313,-.016,.161,.037,.273,0x1a293a,0,0,0,.09);
    model(m,0,-.299,-.013,.131,.022,.227,0x94eff6,7);
    for(let k=0;k<2;k++)model(m,.004,-.285,.021*k-.02,.08,.012,.016,0x247f9f);
 }else if(n.carry===1){
    model(m,0,-.357,0,.071,.196,.161,0x4f4037);
    model(m,0,-.463,0,.164,.322,.486,0x384656);
    model(m,.087,-.429,0,.023,.173,.445,0x526671);
    model(m,.101,-.47,0,.016,.056,.122,0xb18d59)
 }else if(n.carry===4){
    model(m,0,-.323,.012,.143,.211,.161,0xb0714b);
    model(m,0,-.411,.012,.168,.062,.181,0xffedd3)
 }
}
function nearView(x,z,margin=0){
 const p=vw.set(x,1.21,z).project(camera);
 return p.z>0&&p.z<1&&abs(p.x)<1.13+margin&&abs(p.y)<1.16+margin
}
function retireExtra(n,c){
 if(n.pooled||n.seated||n.follow||n===buddy||n===sayWho&&now<talkEnd||n.vital<n.life||n.rescuedDown>0||n.down>0||n.angry>0||n.panic>0||abs(n.vy)>.2||n.mate||n.guest||n.stay>sim)return false;
 if(blip(n,c)<33||((n.x-camera.position.x)**2+(n.z-camera.position.z)**2<(budget.walkRange+28)**2&&nearView(n.x,n.z,.23)))return false;
 n.pooled=n.seated=true;n.path=null;locals.removed++;
 return true
}
function popExtra(n,c){
 const l=locals;
 if(c.y>19||c.z<north+21||c.z>coast+6||c.x<west-14||!l.lanes.size)return false;
 const speed=vehicle?vehicle.sp||0:0;
 const X=c.x+sin(c.a)*speed*1.19,Z=c.z-cos(c.a)*speed*1.19;
 const limit=min(178,budget.walkRange*.85+8);
 for(let k=0;k<18;k++){
   const m=(++l.key*2654435761)>>>0,rad=13+(m%1067)/1067*(limit-13),a=l.key*2.39996;
   const bucket=l.lanes.get(cellID(floor((X+sin(a)*rad)/27),floor((Z+cos(a)*rad)/27)));
   if(!bucket?.length)continue;
   const [x,z,tx,tz]=bucket[(m>>>9)%bucket.length],d=hypot(x-c.x,z-c.z);
   if(Online.active&&(!ZoneNet.owns(x,z)||WalkNet.visibleToPeer(x,z,25)))continue;
   if(d<16||d>limit+abs(speed)||nearView(x,z,.22)&&d<budget.walkRange+19||overWater(x,z)||overWater(tx,tz))continue;
   const y=terrainDeck(x,z,.89);
   if(abs(y)>.49||currentAt(x,z).h>.66||abs(y-terrainDeck(tx,tz,.91))>.39||obAt(x,y,z,.55,1.91)||obAt(tx,y,tz,.41,1.91)||obAt((x+tx)/2,y,(z+tz)/2,.37,1.93))continue;
   if(cars.some(c=>!c.dead&&abs(c.x-x)<2.24&&abs(c.z-z)<2.91)||crowd.some(p=>!p.seated&&abs(p.x-x)<1.661&&abs(p.z-z)<1.661))continue;
   let h=atan2(tx-x,tz-z);
   Object.assign(n,{x,y,z,a:h,heading:h,vital:64,path:[[tx,tz],[x,z]],goal:0,wait:0,stuck:0,look:0,seated:false,pooled:false,sleep:0,speed:1.13,vy:0,vx:0,vz:0,tilt:0,swim:false,stay:sim+3.6,extraBorn:sim});
   l.serial++;l.added++;dress(n);
   return true
 }
 return false
}
function refreshCommuters(){
 if(Online.active)return WalkNet.supply();
 const l=locals,c=vehicle||player,target=budget.bonus;
 reserveCommuters(target);
 let active=0;for(let n of l.people)if(!n.pooled)active++;
 const reach=max(108,min(202,budget.walkRange*.79));
 let slots=3;
 for(let n of l.people)if(!n.pooled&&(active>target||blip(n,c)>reach)&&retireExtra(n,c)){
   active--;if(!--slots)break
 }
 if(active<target){
    let requests=min(2,target-active);
    for(let n of l.people)if(n.pooled&&requests>0){
      requests--;
      // The legacy lane grid ends south of the historic city. Reuse its
      // bounded commuter pool on the surveyed streets beyond that grid.
      if(popExtra(n,c)||CDTerrain.plain(c.x,c.z)&&WalkNet.sidewalk(n,c))active++
    }
 }
 l.near=active
}
function localLine(n,c,emergency=false){
 const g=guard,duty=!!n.work,part=skyPart();
 let k=emergency?'hazard':currentAt(n.x,n.z).h>.96?'flood':playing(g)?'monster':
    fires.some(f=>!f.out&&blip(f.p,n)<22)?'smoke':n.panic||n.rn?.cause==='break'&&n.rn.wary>sim?'hazard':vehicle&&!vehicle.rig&&abs(vehicle.sp)<2?'ride':part===0?'morning':part>1&&rnd()<.6?'evening':duty&&n.role<6?['code','plan','art','bug','crowd','plan'][n.role]:'crowd';
 if(!emergency&&n.vendor&&!n.panic&&!n.down&&!n.angry&&!playing(g)&&liveStop(n.vendor)){
    if(n.cc)return pick(['右边是观景直梯，今天天气不错。','楼顶能看到锦江，别坐过站。','您是来开会，还是来躲早会的？']);
    return Daylife.pitch(n.vendor)
 }
 if(typeof CityLife!=='undefined'){
   const special={hazard:'bump',flood:'flood',smoke:'smoke',monster:'monster'}[k];
   const line=CityLife.residentLine?.(n,special);
   if(line)return line
 }
 if(bossAtWork(n)&&['plan','evening','morning','crowd'].includes(k))k='boss';
 let q=streetChat[k],s=pick(q);if(s===locals.quote)s=q[(q.indexOf(s)+1)%q.length];
 return s
}
function hearPeople(t){
 const l=locals,g=guard,c=vehicle||player;
 if(stats.broken-l.heard>9){l.heard=stats.broken;l.news=2.48}
 l.news=max(0,l.news-t);l.talk-=t*budget.eventRate;
 if(typeof CityLife!=='undefined'&&CityLife.occupied?.())return;
 // Give the first cart approached on foot a chance to call out before
 // another pedestrian. Do not interrupt events or overlapping speech.
 if(!vehicle&&!player.stool&&!viewer&&!director&&!mutedUI&&!race&&!g.ended&&!g.alarmTime&&!g.free&&!playing(g)&&
    !l.news&&now>=talkEnd+1.2&&sim>=(l.nextCart||0)){
    l.nextCart=sim+.38;
    if(Daylife.hail()){l.nextCart=sim+9;l.talk=max(5,l.talk);return}
 }
 if(player.stool?.mode==='food'||l.talk>0&&!(l.news>0&&sim-l.lead>8)||now<talkEnd+1.2||viewer||director||mutedUI||race||g.ended||g.alarmTime>0||player.fly||player.swim||abs(c.sp||0)>8.8)return;
 let a=null,md=l.news>0?21:13;
 for(let n of crowd){
    if(n.seated||n.streetDown||n.down||n.angry||n.follow||n.guest||n.streetTask||n.stayQuiet>sim||abs(n.x-c.x)>md||abs(n.z-c.z)>md||abs(n.y-c.y)>2.78)continue;
    if(!l.news&&!n.panic&&typeof CityLife!=='undefined'&&CityLife.finishedChat?.(n))continue;
    const d=blip(c,n);if(d<1.82||d>md)continue;
    const p=projected(n.x,n.y+2.47,n.z);
    if(!p.in||abs(p.x-W*.5)>W*.34||p.y>H*.65||p.y<H*.25)continue;
    let v=V(n.x,n.y+1.47,n.z).sub(camera.position),m=v.length();
    if(scanRay(camera.position,v.normalize(),m,false).d<m-.53)continue;
    a=n;md=d
 }
 if(!a){l.talk=.91;return}
 let s=localLine(a,c,l.news>0);
 a.stayQuiet=sim+27;l.quote=s;l.who=a;l.lead=sim;
 l.talk=playing(g)?14.64:rr(7.64,12.88);l.news=0;
 if(!a.panic&&!playing(g)&&md<6.9&&(!a.walkId||ZoneNet.local(a.walkId))){a.look=1.82;a.wait=.92;a.wave=1.04}
 say(a,s,2.87)
}
function updateLocals(t){
 if(typeof parkCourtyard!=='undefined')parkCourtyard.tick(t);
 if(Online.arena)return;
 const l=locals;
 if((l.interval-=t)<=0){l.interval=.271;refreshCommuters()}
 hearPeople(t);
 if(typeof meetingsTick==='function')meetingsTick(t)
}

