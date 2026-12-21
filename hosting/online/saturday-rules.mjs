// Pure scene and public rules shared by the local visit and authoritative
// street instance. No account, wallet, network or private vehicle references.
export function saturdayRules(){
 const {hypot,min,max,abs,sin,cos,atan2,floor}=Math;
 const point=(x,z,y=0,a=0)=>({x,z,y,a});
 const at=p=>point(p.x,p.z,p.y,p.a);
 const gap=(p,q)=>hypot(p.x-q.x,p.z-q.z);
 const near=(p,q,d)=>gap(p,q)<=d&&abs(p.y-q.y)<3;
 const clamp=(x,l=0,h=1)=>max(l,min(x,h));
 const offset=(p,h,f)=>point(p.x+cos(p.a)*h+sin(p.a)*f,p.z+sin(p.a)*h-cos(p.a)*f,p.y,p.a);
 const steps=point(-61,-73.5),station=point(-539.3,-744.6),lunch=point(-61.2,-83.5);
 const van=point(-73.8,-68.5,0,Math.PI),snack=point(-524,-743),tower=point(-1043.5,-4538);
 const dragon=point(-41,54.2),noodles=point(-555,-742);
 const ramps=[point(-165.1,163.75,0,Math.PI/2),point(-149.9,233.92,0,Math.PI/2)];
 // The fishing stand is on the south bank next to the public kayak jetty.
 const angler=point(-76,397.8),landing=point(-76,391.5,-.69);
 const frames=[point(-1050,-4556),point(-1037,-4556)],box=point(-1043.5,-4548);
 // Width across the outside of the tyres and axle separation from the road
 // profiles (metres). A motorcycle, boat, mount or flyer has no four pads.
 const padDims=[
  [1.846,2.768],[1.848,2.78],[1.92,2.681],[1.91,3.071],[1.968,2.96],[1.954,2.713],[1.961,2.757],
  [1.951,2.984],[2.476,4.56],[2.655,3.21],[2.705,4.43],null,[1.882,2.911],[2.294,3.42],[2.668,4.25],
  null,null,null,null,null,null,null,[1.97,3.54],[1.312,1.13],[1.91,3.19],[1.982,3.51],[2.101,3.05],
  [1.837,2.88],[1.786,3],[1.974,2.657],[1.832,3.302],[1.918,3.39],[1.286,1.089],[1.265,1.07],null,[1.608,2.72]
 ];
 const car=p=>!!padDims[p.style]&&!p.transit&&!p.passenger&&abs(p.roll||0)<.42;
 const sights=[
  {id:'pot',title:'D5 西门 · 莫捡那个锅',tip:'点一下放下，按住瞄准，松手甩给桌子或红车。',...steps},
  {id:'bike',title:'天府三街 · 莫跟到我',tip:'借车、按铃、等队尾。朋友可以领走后半队。',...station},
  {id:'truck',title:'何师傅 · 追调休车',tip:'甩锅、领骑合影，或借抓手车稳住并排一秒。',...point(-171.2,72)},
  {id:'twins',title:'天府双塔 · 年会开奖',tip:'停进蓝框和橙框。倒出只重抽一侧，有日历才开得出放假。',...tower}
 ];
 // Surveyed by RouteLine between driver stops, in world metres. Intermediate
 // turns stay on the street, bypassing the two taxi drop-off cul-de-sacs.
 const route=[
  [-171.2,72,'D3 西门',40],[-171.2,-100],[-176,-103.2],[-199,-103.2],[-201,-108],
  [-200.8,-265.6],[-195.2,-381.6],[-200.8,-546.4],[-208.5,-750],[-212,-755],[-218,-759.8],
  [-340.8,-757.6],[-445.6,-756.8],[-539.5,-754.4,'天府三街',35],[-591,-753],[-599,-755],[-602.5,-762],
  [-605.6,-914.2],[-608.7,-1068],[-611.2,-1194.4],[-616.6,-1247.3],[-619.2,-1357.9],[-627.8,-1738.5,'世纪城',13],
  [-643,-2236.1],[-657.4,-2812.9,'环球中心',12],[-659.9,-2889.6],[-665.4,-3056.9],[-673.2,-3499],
  [-677,-3504],[-683,-3507],[-703.4,-3506.6],[-1031,-3498.4],[-1038,-3500],[-1042,-3506],
  [-1043,-3532.9],[-1051.8,-3656.1],[-1055,-3758.5],[-1058.1,-3829.8,'孵化园',15],
  [-1060.8,-3893.7],[-1071,-4253.8],[-1073,-4549.8,'双塔卸货',90]
 ].map(([x,z,name,wait],i)=>({...point(x,z),name,wait,i}));
 const last=route.length-1;
 const stops=route.filter(q=>q.name);
 const member=(s,id)=>s.members.find(m=>m.id===id);
 const count=(s,id)=>s.bikes.filter(n=>n.id===id).length;
 const tail=t=>offset(t,0,-2.8);
 const matches=(p,t)=>near(p,t,7.8)&&abs((p.x-t.x)*sin(t.a)-(p.z-t.z)*cos(t.a))<4.4&&
  abs((p.x-t.x)*cos(t.a)+(p.z-t.z)*sin(t.a))>1.88&&cos(p.a-t.a)>.65;
 function say(s,text){s.line=text;s.lineAt=s.time;s.n++}
 function truck(i=0){
  const p=route[i],q=route[i+1]||p;
  return {...at(p),a:atan2(q.x-p.x,p.z-q.z)||0,i,wait:p.wait||0,speed:0,reason:i===last?'卸货':''}
 }
 function meetup(s){
  const t=s.truck;
  return stops.find(p=>p.i>t.i||p.i===t.i&&t.wait>0)||stops.at(-1)
 }
 function initial(){
  return {time:0,n:0,line:'',lineAt:-30,members:[],truck:truck(),shuttle:at(van),catering:null,driver:null,
   paper:{mode:'truck',holder:null,fold:false,stamp:false},
   pot:{...steps,mode:'floor',holder:null,since:0},bikes:[],chase:[],
   crew:[-1,0,1].map((v,i)=>({...offset(steps,v*1.73,2.57),a:atan2(-v*1.73,-2.57),i})),
   locks:['',''],result:'',resultAt:0,chauffeur:null,mouseUntil:0}
 }
 function join(s,p){
  if(member(s,p.id))return true;
  if(s.members.length>=8)return false;
  if(!s.members.length&&near(p,station,55)&&!near(s.truck,p,60))s.truck=truck(stops[1].i);
  const m={id:p.id,align:0,lastBell:-5,seat:-1,steady:0,speed:0,movedAt:s.time,prev:at(p)};
  s.members.push(m);
  say(s,near(p,steps,25)?'地上掉了个需求。莫捡，捡了算你的！':'来都来了，耍一盘？');
  return true
 }
 function drop(s,p,reason){
  const paper=s.paper;
  Object.assign(paper,offset(p,2.7,0),{mode:'loose',holder:null,fold:false});
  s.chase=[];say(s,reason)
 }
 function leave(s,id){
  const m=member(s,id);if(!m)return false;
  if(s.pot.holder===id)s.pot={...at(m.prev),mode:'floor',holder:null,since:s.time};
  if(s.paper.holder===id)drop(s,m.prev,'日历掉在路边，搭把手捡一下。');
  if(s.chauffeur===id)s.chauffeur=null;
  if(s.driver===id)s.driver=null;
  s.members=s.members.filter(q=>q!==m);
  s.bikes=s.bikes.filter(q=>q.id!==id);
  if(!s.members.length)Object.assign(s,initial());
  return true
 }
 function follow(o,d,dt,speed,space=0){
  const r=gap(o,d),n=min(max(0,r-space),dt*speed);
  if(r>.02)o.a=atan2(d.x-o.x,o.z-d.z);
  o.x+=n*sin(o.a);o.z-=n*cos(o.a);o.y+=(d.y-o.y)*min(1,dt*6);o.walk=n>.005;
  return r
 }
 function roll(s,dt){
  const t=s.truck;
  if(t.wait>0){
   t.speed=0;t.wait=max(0,t.wait-dt);
   if(t.wait>0)return;
   if(t.i===last){t.reason='卸货';return}
   t.reason='';
   if(s.pot.mode==='truck')Object.assign(s.pot,offset(t,2.6,0),{mode:'floor',since:s.time})
  }
  if(t.i===last||s.paper.mode!=='truck'){t.speed=0;return}
  const q=route[t.i+1],r=gap(t,q);
  t.speed=min(15,t.speed+dt*3.5,q.wait?max(2,r*.75):20,r<9?8:20);
  follow(t,q,dt,t.speed);
  if(gap(t,q)<.05){
   t.i++;t.wait=q.wait||0;
   if(t.i===last)t.reason='卸货'
  }
 }
 function stop(s,why){
  const t=s.truck;t.reason=why;t.wait=max(t.wait,24);t.speed=0;
  say(s,why==='复盘'?'复盘会截住红车了，去车尾揭下星期六！':'何师傅比了个耶。现在去车尾撕日历！')
 }
 function aim(p,duration){
  const distance=4+clamp((duration-.3)/1.12)*14;
  return offset(p,0,distance)
 }
 function toss(s,p,duration){
  const k=s.pot,from=at(p),to=aim(p,duration);
  if(duration<.3){
   Object.assign(k,offset(p,0,1.4),{mode:'floor',holder:null,since:s.time});
   say(s,'先放地上哈，谁手快谁负责。');return
  }
  Object.assign(k,{mode:'flying',holder:null,from,to,since:s.time,lift:0});
  say(s,'接到起！')
 }
 function flying(s,people){
  const k=s.pot,t=clamp((s.time-k.since)/.63);
  k.x=k.from.x+(k.to.x-k.from.x)*t;k.z=k.from.z+(k.to.z-k.from.z)*t;
  k.lift=1.25*(1-t)+3.8*sin(t*Math.PI);
  if(t<1)return;
  delete k.from;delete k.to;k.lift=0;k.since=s.time;
  if(near(k,s.truck,4.25)&&s.paper.mode==='truck'){
   Object.assign(k,at(s.truck),{mode:'truck'});stop(s,'复盘');return
  }
  if(k.x>=-100&&k.x<=-49&&k.z>=376&&k.z<=393&&abs(k.y)<3){
   Object.assign(k,{mode:'fish',y:-.69});k.splash=at(k);
   say(s,'钓到了！师傅，你还有个附件。');return
  }
  if(near(k,lunch,3.6)){
   Object.assign(k,lunch,{mode:'meal'});say(s,'先吃饭！嬢嬢，毛肚哪个下的？');return
  }
  if(near(k,dragon,3.1)){
   Object.assign(k,dragon,{mode:'dragon'});say(s,'项目负责人换成了天龙。');return
  }
  if(near(k,s.shuttle,3.1)){
   Object.assign(k,s.shuttle,{mode:'van'});say(s,'三台电脑上了车。司机师傅，开到议题二。');return
  }
  for(const m of s.members){
   const q=people.get(m.id);
   if(q&&q.style>=0&&near(k,q,3.2)){
    Object.assign(k,at(q),{mode:'hand',holder:m.id});
    say(s,'项目负责人换车了！');return
   }
  }
  k.mode='rolling';say(s,'锅还在滚，皮鞋先拐弯了。')
 }
 function pan(s,people,dt){
  const k=s.pot,t=s.time-k.since,owner=people.get(k.holder);
  if(s.driver&&(s.driver!==k.holder||owner?.style!==35))s.driver=null;
  if(k.mode!=='van'&&!s.driver){
   const v=s.shuttle;
   // Yield at both kerbs. The side lane never overlaps the red truck.
   if(s.time>3){
    v.z+=v.a?dt*3.6:-dt*3.6;
    if(v.z>=204)v.a=0;
    if(v.z<=178)v.a=Math.PI
   }
  }
  if(k.mode==='flying')flying(s,people);
  else if(k.mode==='dragon'){
   if(t>2.05&&!k.roar){k.roar=true;say(s,'会议纪要：未发现不同意见。')}
   if(t>6.7){Object.assign(k,offset(dragon,1.75,0),{mode:'floor',since:s.time});delete k.roar}
  }
  else if(k.mode==='fish'){
   const q=clamp(t/4.2);
   k.x=k.splash.x+(angler.x-k.splash.x)*q;k.z=k.splash.z+(angler.z-k.splash.z)*q;
   k.y=-.69*(1-q)+.18*abs(sin(4*t))+sin(q*Math.PI)*2.15;
   if(t>=4.2){
    Object.assign(k,{...offset(angler,1.3,0),mode:'floor',since:s.time});
    delete k.splash;s.mouseUntil=s.time+9;say(s,'锅在岸边，鼠标还浮着。')
   }
  }
  else if(k.mode==='rolling'){
   Object.assign(k,offset(k,0,dt*max(0,5-5*t)));k.lift=.18*abs(sin(t*10));
   if(t>=1){k.mode='floor';k.lift=0}
  }else if(k.mode==='hand'&&owner){
   Object.assign(k,at(owner),{onFoot:owner.style<0});
   const gate=owner.style>=0&&owner.y<-.26&&ramps.find(r=>abs(r.z-owner.z)<4.6&&owner.x>r.x-1&&owner.x<r.x+12);
   if(gate){
    Object.assign(k,offset(gate,2.42,-1.6),{holder:null,mode:'floor',since:s.time});
    s.driver=null;say(s,'限高帘把锅扫下来了，车先走！')
   }
  }else if(k.mode==='truck')Object.assign(k,at(s.truck));
  let caught=0;
  for(const n of s.crew){
   const retreat=s.time<1.3||k.mode==='meal'&&t>4||k.mode==='dragon'&&t>2;
   if(s.driver){Object.assign(n,offset(k,(n.i-1)*.55,-.59));n.walk=false;continue}
   const target=k.mode==='van'?offset(k,(n.i-1)*.52,-.55):offset(k,(n.i-1)*1.38,retreat?3.7:k.mode==='truck'?2.9:1.4);
   const d=follow(n,target,dt,retreat?3:t>15?8.8:4.5,.18);
   n.a=atan2(k.x-n.x,n.z-k.z);
   if(d<1.3)caught++;
  }
  if(k.mode==='hand'&&owner?.style<0&&caught>=2&&t>4.8){
   Object.assign(k,{mode:'meeting',holder:null,since:s.time});say(s,'被逮到了。盖上纪要结案，或者再捡起来跑。')
  }
  if(['floor','meal','meeting','van'].includes(k.mode)&&t>24&&!s.members.some(m=>near(m.prev,k,22))){
   s.pot={...steps,mode:'floor',holder:null,since:s.time}
  }
 }
 function ring(s,m,p){
  if(s.time-m.lastBell<.48)return false;
  m.lastBell=s.time;
  let n=count(s,p.id);
  if(!m.shift&&near(p,station,132)){
   const h=p.hour??9;
   m.shift=h>=15||h<5?'home':'work';
   s.catering??={bread:h>=5.5&&h<20,noodles:h>=6&&h<22}
  }
  if(n>=3&&near(p,s.truck,23)&&s.paper.mode==='truck'){
   stop(s,'合影');return true
  }
  const other=s.members.find(q=>q!==m&&count(s,q.id)>=3&&near(p,q.prev,14));
  if(other&&n<3){
   const pack=s.bikes.filter(q=>q.id===other.id);
   for(const q of pack.slice(-floor(pack.length/2)))q.id=p.id;
   say(s,'后半队跟朋友去了，两路人都晓得近道。');return true
  }
  if(near(p,station,132)&&n<8){
   const number=min(3,8-n,16-s.bikes.length);
   for(let i=0;i<number;i++)s.bikes.push({...offset(p,(i%2?1:-1)*1.6,-2-i*1.6),id:p.id});
   n+=number;say(s,'叮铃！后头 '+n+' 个人都以为你认得路。');return true
  }
  if(!n){say(s,'到天府三街站口摇铃，等队尾跟上。');return true}
  if(near(p,steps,55)){
   const last=s.bikes.find(q=>q.id===p.id);
   s.bikes=s.bikes.filter(q=>q.id!==p.id||q===last);
   say(s,'骑回公司嗦？我也忘拿充电器了。')
  }
  else if(near(p,snack,14)){m.queue=6;say(s,'导游，最后一个到，给你留个边边！')}
  else say(s,'叮铃！还跟着 '+n+' 个人。')
  return true
 }
 function convoy(s,m,p,dt){
  if(m.queue>0)m.queue-=dt;
  let before=p,i=0,tailGap=0;
  for(const b of s.bikes)if(b.id===m.id){
   const target=m.queue>0?offset(m.stall===1?noodles:snack,0,-1.8*i):before;
   tailGap=follow(b,target,dt,min(14,max(6,m.speed+2.3)),m.queue>0?.15:2.8);
   before=b;i++
  }
  if(i&&tailGap>28){s.bikes=s.bikes.filter(b=>b!==before);say(s,'队尾掉队了。慢一点，等一哈。')}
 }
 function collect(s,p){
  s.paper={...at(p),mode:'carried',holder:p.id,stamp:false,fold:false,grace:7};
  s.truck.speed=0;s.chase=[];
  if(s.pot.mode==='truck'||s.pot.holder===p.id){
   Object.assign(s.pot,offset(s.truck,2.6,1),{mode:'floor',holder:null,since:s.time});s.driver=null
  }
  say(s,'星期六到手！往交子大道双塔送，别让两半章合拢。')
 }
 function chase(s,people,dt){
  const f=s.paper,p=people.get(f.holder);
  if(!p||f.mode!=='carried')return;
  const m=member(s,p.id);
  if(p.transit)f.fold=true;
  if(!p.transit)Object.assign(f,at(p),{onFoot:p.style<0});
  if(abs(p.roll)>1.14&&!f.fold){drop(s,p,'翻车脱钩！先扶车，或者步行拾回星期六。');return}
  if(p.transit||f.fold||f.stamp||p.style<0||near(p,tower,38)){
   s.chase=[];return
  }
  f.grace=max(0,f.grace-dt);
  if(!s.chase.length){
   s.chase=[-1,1].map(sign=>({...offset(p,sign*3,-34),sign}));
   f.closing=0
  }
  for(const q of s.chase){
   const target=offset(p,q.sign*(f.grace>0?3:1.83),f.grace>0?-8:-.45);
   follow(q,target,dt,clamp(m.speed+4.8,9,19))
  }
  const inReach=s.chase.every(q=>gap(q,p)<3.6);
  if(inReach)f.closing+=dt;
  else if(f.closing>.1&&s.chase.every(q=>gap(q,p)>5)){
   f.grace=6;f.closing=0;s.chase=[];
   say(s,'这一拐漂亮，两只章盖到对方车上了！')
  }else f.closing=max(0,f.closing-dt*.22);
  if(f.closing>=1.4){
   f.stamp=true;s.chase=[];
   say(s,'挨了个「班」！三街锅盔摊或双塔灯箱能刮掉。')
  }
 }
 function options(s,i){
  return !i?['全员','老板','新人']:s.paper.mode==='installed'?['团建','值班','聚餐','放假']:['团建','值班','聚餐']
 }
 function word(s,i,time=s.time){
  const row=options(s,i);
  return s.locks[i]||row[floor(time/1.8)%row.length]
 }
 function inside(p,q){
  // Project both axles and both sides, not just the vehicle centre.
  if(!car(p))return false;
  const size=padDims[p.style],w=size[0]*.5,h=size[1]*.5;
  const x=abs(cos(p.a))*w+abs(sin(p.a))*h,z=abs(sin(p.a))*w+abs(cos(p.a))*h;
  return abs(p.y)<1.4&&abs(p.x-q.x)+x<=4.6&&abs(p.z-q.z)+z<=6.2
 }
 function drawPrize(s,m,p,dt){
  const i=p.style<0?-1:frames.findIndex(q=>inside(p,q)),old=m.seat;
  if(i!==old){
   m.steady=0;
   if(old>=0&&s.locks[old]&&car(p)){
    const q=frames[old],u=p.x-m.prev.x,v=p.z-m.prev.z;
    if(hypot(u,v)<6&&u*sin(p.a)-v*cos(p.a)<-.003&&abs(p.y)<1.5){
     s.locks[old]='';s.result='';s.chauffeur=null;
     for(const n of s.members)if(n.seat===old){n.steady=0;n.reenter=old}
     say(s,old?'倒出橙框，右边单独重抽。':'倒出蓝框，左边单独重抽。')
    }
   }
   m.seat=i;delete m.reenter
  }
  if(i<0||s.locks[i]||m.reenter===i)return;
  m.steady=m.speed<.27?m.steady+dt:0;
  if(m.steady<.5)return;
  s.locks[i]=word(s,i);
  say(s,(i?'右':'左')+'塔锁定「'+s.locks[i]+'」。正向开出保留，倒车退出重抽。');
  if(!s.locks[0]||!s.locks[1])return;
  s.result=s.locks.join('');s.resultAt=s.time;
  say(s,s.result==='全员放假'?'何师傅说，全员……包不包括我喃？来接我下班嘛！':
   s.result==='老板值班'?'老板，空调今晚要关哦。':s.result+'！站两排，摄影师从右往左数。')
 }
 function tick(s,dt,people){
  if(!(dt>0))return;
  s.time+=dt;
  if(s.members.length)roll(s,dt);
  for(const m of s.members){
   const p=people.get(m.id);if(!p)continue;
   const distance=gap(p,m.prev);m.driving=car(p);
   if(distance>.005){m.speed=min(110,distance/max(.01,s.time-m.movedAt));m.movedAt=s.time}
   else if(s.time-(m.movedAt||0)>.24)m.speed=0;
   if(p.style===35&&matches(p,s.truck)&&abs(m.speed-s.truck.speed)<5.8)m.align=min(1.5,m.align+dt);
   else m.align=max(0,m.align-2.6*dt);
   convoy(s,m,p,dt);
   drawPrize(s,m,p,dt);
   if(s.chauffeur===p.id&&car(p)){
    m.trip=(m.trip||0)+min(distance,dt*30);
    if(m.trip>58&&!m.home){m.home=true;say(s,'何师傅把钥匙放下了。今天不打表，明天不打卡。')}
   }
   m.prev=at(p)
  }
  pan(s,people,dt);chase(s,people,dt)
 }
 function localParty(s,p){
  return near(p,steps,19)||near(p,station,30)||near(p,tower,48)||near(p,s.truck,24)||
   near(p,s.pot,11)||s.paper.mode==='loose'&&near(p,s.paper,16)||
   s.members.some(m=>near(p,m.prev,23))
 }
 function choices(s,p){
  const m=member(s,p.id),list=[],push=(a,label)=>list.push({a,label});
  if(p.transit||p.passenger)return list;
  const k=s.pot,t=s.truck,paper=s.paper,foot=p.style<0;
  const mine=paper.holder===p.id&&paper.mode==='carried',panMine=k.holder===p.id;
  if(!m){
   if(!localParty(s,p))return list;
   if(near(p,k,6)&&k.mode==='floor')push('pick','捡锅');
   else if(foot&&near(p,station,36))push('bike','借单车领骑');
   else push('join',near(p,tower,65)?'参加双塔开奖':'加入抢星期六');
   return list
  }
  if(paper.mode==='loose'&&near(p,paper,7))push('pickup','拾回星期六');
  if(paper.mode==='truck'&&t.reason&&near(p,tail(t),7))push('take',t.i===last?'取卸下的日历':'揭下星期六');
  if(mine){
   if(paper.stamp&&[snack,lunch,box].some(q=>near(p,q,17)))push('scrape','刮掉「班」');
   if(!paper.stamp&&near(p,box,15))push('install','日历放进灯箱');
  }
  if(s.result==='全员放假'&&!s.chauffeur&&near(p,tower,33)&&car(p))push('he','接何师傅下班');
  if(panMine)push('throw','短按放下 · 按住甩锅');
  if(!mine&&!k.holder&&near(p,k,5.5)&&!['flying','rolling','fish','truck','van','dragon'].includes(k.mode)){
   if(k.mode==='meeting')push('minutes','盖上纪要结案');
   push('pick','捡锅')
  }
  if(p.style===15&&!mine){
   const n=count(s,p.id),food=near(p,snack,9)||near(p,noodles,9);
   push('bell',n>=3&&near(p,t,23)?'按铃拦车合影':'按铃领骑');
   if(n&&food)push('stall','带队排摊');
   else if(n&&near(p,station,17))push('return','等队尾还车');
   if(n&&list.length<3)push('dismiss','解散车队')
  }
  if(!t.reason&&paper.mode==='truck'&&p.style===35&&near(p,t,12))push('claw',m.align>=1?'松爪夹取':'并排稳住一秒');
  if(foot&&near(p,station,36)&&!mine)push('bike','借单车领骑');
  const service=near(p,steps,37)||near(p,van,25)||near(p,tower,57)||near(p,t,48)||stops.some(q=>near(p,q,55));
  if(foot&&(service||mine)&&abs(p.y)<1.2)push('van',near(p,tower,55)?'借开奖车':'借抓手车');
  if(mine){
   if(list.length<2)push('fold',paper.fold?'展开星期六':'折好日历');
   push('put','放下日历')
  }
  if(m.monday&&near(p,lunch,6))push('monday','星期一垫桌脚');
  return list
 }
 function action(s,p,a,duration=0){
  if(!choices(s,p).some(q=>q.a===a))return false;
  if(!join(s,p))return false;
  const m=member(s,p.id),k=s.pot,f=s.paper;
  if(a==='pick'){
   Object.assign(k,at(p),{holder:p.id,mode:'hand',since:s.time});
   say(s,'已认领。拿稳了，三个同事追的是锅！')
  }else if(a==='throw')toss(s,p,clamp(duration,0,2));
  else if(a==='minutes'){s.pot={...steps,mode:'floor',holder:null,since:s.time};say(s,'会后请负责人整理。盖上了，结案！')}
  else if(a==='monday'){m.monday=false;say(s,'桌子稳了。这个星期一总算派上用场。')}
  else if(a==='van'||a==='bike'){
   if(a==='van'&&k.mode==='van'&&near(p,s.shuttle,14)){
    s.driver=p.id;Object.assign(k,{holder:p.id,mode:'hand',since:s.time})
   }
   say(s,a==='van'?'活动车不打表。换车前先下车，离开就归还。':'按铃招人，等队尾。三个人就能拦车合影。')
  }else if(a==='bell')return ring(s,m,p);
  else if(a==='dismiss'){
   s.bikes=s.bikes.filter(b=>b.id!==p.id);say(s,'前头分流，各走各的近道。')
  }else if(a==='stall'){
   m.stall=near(p,noodles,9)?1:0;m.queue=11;
   const food=m.stall?s.catering?.noodles?'肥肠粉':'夜宵摊':s.catering?.bread?'军屯锅盔':'夜宵摊';
   say(s,food+'排起了！导游，给你留个边边。')
  }else if(a==='return'){
   if(s.bikes.some(b=>b.id===p.id&&gap(b,station)>29)){say(s,'等最后一辆进站哈。');return true}
   s.bikes=s.bikes.filter(b=>b.id!==p.id);say(s,'最后一个到了！这条路叫「我经常这样走」。')
  }else if(a==='claw'){
   if(m.align<1||!matches(p,s.truck)){m.monday=true;say(s,'夹到星期一了！再稳住一秒，等爪影变绿。')}
   else collect(s,p)
  }else if(a==='take'||a==='pickup'){
   const stamp=a==='pickup'&&f.stamp;
   collect(s,p);s.paper.stamp=stamp
  }else if(a==='fold'){
   f.fold=!f.fold;s.chase=[];say(s,f.fold?'收进公文包，步行和地铁都带得走。':'日历已展开，留神后面的印章。')
  }else if(a==='put')drop(s,p,'星期六落地了，队友可以接力。');
  else if(a==='scrape'){f.stamp=false;f.grace=9;say(s,'两铲子刮干净了。今天加班，卖完收摊。')}
  else if(a==='install'){
   f.mode='installed';f.holder=null;s.chase=[];s.locks[1]='';s.result='';
   say(s,'右塔多了「放假」！车停稳半秒锁字，倒出重抽。')
  }else if(a==='he'){s.chauffeur=p.id;m.trip=0;m.home=false;say(s,'这趟你开。慢慢走，何师傅也要放假。')}
  return true
 }
 return {initial,join,leave,tick,action,choices,word,options,meetup,localParty,member,count,inside,aim,offset,gap,near,at,
   steps,lunch,van,station,snack,tower,frames,box,sights,route,stops,last,angler,landing,car,ramps,dragon,noodles}
}
