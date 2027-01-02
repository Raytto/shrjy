// Pets are local decorations with no entry in the vehicle or object id
// spaces. Their owners are regular street actors, including impact handling.
// Keep the room-clock loop and the stop for a whole group together.
// Everyone uses the same checked patch, including the widest leash arc.
const PetCircle=(()=>{
 const yards=[];
 const outings=[
   ['dog','dog','dog'],['dog','cat'],['dog','catPack','dog'],
   ['dog','hug','dog'],['dog','dogPack','cat'],['dog','cat','dog']
 ];
 // Breed codes are separate from movement rigs. Keep 8–11 in the
 // animation system reserved for zoo animals, even on a long camera cut.
 const rigs=[0,1,2,3,4,5,6,7,3,1,1,5,4,7];
 const coats=[[0,1,2,3,8,9,10],[4,5,6,7,11,12,13]];
 const walks=[[0,8,2],[9,7],[10,6,0],[8,11,1],[1,2,12],[10,5,3]];
 function pick(cat,roll){
   return coats[cat?1:0][floor(7*roll)]
 }
 function yard(key){return pick(unit(key+72)>.324,unit(key+118))}
 function members(o,add){
   const modes=outings[o.outing];
   if(!modes)return;
   o.petGroup=true;
   for(let i=0;i<modes.length;i++){
     const n=i?add(0,0,0,'',i%2?5:1):o.people[0];
     n.petType=modes[i];
   }
 }
 function walk(o){
   const now=MarketMoves.clock(),t=(now+unit(o.key+227)*16)%16;
   const r=o.r-2.29,d=13.22,e=.63;
   // Ease both ends of a lap. The owners slow down, turn toward one
   // another for a sniff and a chat, then the whole group sets off.
   const u=t<e?t*t/(2*e):t<d-e?t-e*.5:t<d?d-e-(d-t)**2/(2*e):d-e;
   const meet=clamp((t-d+.49)/.98)*clamp((16-t)/.94);
   o.petMeet=meet*meet*(3-2*meet);
   for(const n of o.people){
     const theta=TAU*(u/(d-e)+n.index/o.people.length),a=o.a+theta;
     n.x=o.x+r*sin(a);n.z=o.z+r*cos(a);
     n.a=a+HPI*(1+o.petMeet);
     n.speed=TAU*r/(d-e)*clamp(min(t,d-t)/e);
     n.step=u*TAU*13/(d-e)+n.phase
   }
 }
 function speaker(o,p){
   let best=null,score=Infinity;
   for(const n of o.people){
     if(!n.hound)continue;
     const dx=n.x-p.x,dz=n.z-p.z;
     const d=dx*dx+dz*dz-(dx*sin(p.a)-dz*cos(p.a))*.87;
     if(d<score){best=n;score=d}
   }
   o.petSpeaker=best;
   if(!best||!o.stop)return;
   const stop=o.stop;
   stop.a=best.a;stop.x=stop.o.x=best.x;stop.z=stop.o.z=best.z;
   stop.px=best.x+sin(best.a);stop.pz=best.z+cos(best.a)
 }
 function each(fn){
   for(const o of groups)if(o.walk&&!o.gone&&!o.entry&&!o.pack)for(const n of o.people){
     const h=n.hound;
     if(h&&!n.streetDown&&!n.captured&&!n.dead&&!n.down&&!n.pooled)fn(h,n,o)
   }
   for(const h of yards)fn(h,null,h)
 }
 return {members,walk,speaker,yards,rigs,walks,pick,yard,play:{each}}
})();
const StreetPets=(()=>{
 const running=new Set(),away=new Map();
 const spotKey=(n,o)=>o.campusKey||o.orbKey||(n?'lead:'+o.key+':'+(n.index||0):'yard:'+o.key);
 // Keep the original yard/owner reserved even when it streams out.
 // A released animal uses the same identity until it goes home.
 const reserved=new Set(),visits=new Map();
 function remove(h,n,o){
   PetCircle.play.onAlarm?.(h,o);
   if(n){
     n.hound=null;
     if(o.petSpeaker===n)o.petSpeaker=null
   }else yards.splice(yards.indexOf(h),1);
   h.fetch=null;h.patUntil=0
 }
 function detach(keys){
   const take=[];
   PetCircle.play.each((h,n,o)=>{if(keys.has(spotKey(n,o)))take.push([h,n,o])});
   for(const row of take)remove(...row);
   for(const s of running)if(keys.has(s.petKey)){
     s.claimed=true;running.delete(s);away.delete(s.petKey)
   }
 }
 function sync(list,reset=false){
   const changed=new Set(list.map(v=>v.key));
   if(reset){
     for(const key of visits.keys())changed.add(key);
     reserved.clear();visits.clear()
   }
   detach(changed);
   for(const {key,breed,dst,ms} of list){
     reserved.add(key);visits.delete(key);away.delete(key);
     if(dst&&ms>0)visits.set(key,{breed,dst,until:Date.now()+ms})
   }
   revisit=0
 }
 function visitors(p){
   const now=Date.now();
   for(const [key,{breed,dst,until}] of visits){
     if(now>=until){
       visits.delete(key);reserved.delete(key);
       const h=yards.find(q=>q.orbKey===key);
       if(h)remove(h,null,h);
       continue
     }
     const {x,y,z,a}=dst;
     if(abs(p.y-y)>5||spotDistance(p,dst)>40**2||away.has(key)||yards.some(q=>q.orbKey===key)||
        currentAt(x,z).h>y+.13||abs(floorAt(x,y+.37,z,.15)-y)>.19||obAt(x,y+.08,z,.43,.96,.11))continue;
     const seed=Number(key.split(':')[1]),id=PetCircle.rigs[breed];
     yards.push({key:seed,id,breed,orbKey:key,x,y,z,a:a+PI,t:TAU*unit(seed),X:x,Z:z,A:a+PI,speed:0,
       sit:0,cat:id>=4,callAt:sim+.6,meow:-1,greet:-9})
   }
 }
 function petPoint(h){
   return V(h.headX??h.X??h.x,(h.up??h.y)+(h.carried?1.16:h.cat?(h.sit===2?.17:.315):h.id===0?.299:.47),h.headZ??h.Z??h.z)
 }
 function targets(fn){
   PetCircle.play.each((h,n,o)=>{
     if(!h.fetch&&!h.alarm&&h.breed!=null)fn(h,n,spotKey(n,o))
   })
 }
 function present(actor,key){
   let found=false;
   targets((h,n,k)=>{if(actor===h&&key===k)found=true});
   return found
 }
 PetCircle.play.orbs={targets,present,point:petPoint,sync};

 function alarmEach(fn){
   PetCircle.play.each((h,n,o)=>{
     if(h.alarm||h.id<0||h.id>=8)return;
     const x=h.headX??h.X??h.x,z=h.headZ??h.Z??h.z,y=h.up??h.y;
     const r=h.cat?.17:h.id===2?.26:.21;
     fn(h,{x,y:y+(h.carried?.79:0),z,a:h.A??h.a,r,h:h.carried?.5:h.cat?.52:h.id===0?.58:.79,
       depth:h.carried?.19:h.cat?.365:.52,ground:y,owner:n,group:o})
   })
 }
 function alarmStart(h,s,point){
   const {owner:n,group:o}=point;
   if(n?n.hound!==h:!yards.includes(h))return false;
   // A runner is drawn separately so its normal patch stays empty.
   remove(h,n,o);h.speed=0;h.callAt=Infinity;
   s.petKey=spotKey(n,o);s.alarmFall=0;s.lift=point.y-point.ground;
   away.set(s.petKey,Infinity);running.add(s)
 }
 function alarmFinish(s,reset){
   running.delete(s);
   if(s.claimed)return;
   if(reset)away.delete(s.petKey);
   else away.set(s.petKey,sim+19)
 }
 function alarmReset(){running.clear();away.clear()}
 const yards=PetCircle.yards,guides=[
   [2793,-18808,-2.02,0],[2827,-18727,1.12,1],
   [3044,-18582,-1.97,2],[2705,-18529,.715,3]
 ];
 const walkers=[
   [-1624,-12869,.01],[-1812,-12901,-.29],[-1482,-12718,.59],
   [...GuixiGarden.P(1146,852),.68],[...GuixiGarden.P(995,816),-.27],
   [...GuixiGarden.P(1607,900),1.16]
 ];
 const anchors=guides.concat(walkers).map(([x,z,a,petGuide],i)=>({
   x,z,a,petGuide,solo:petGuide!=null,lawn:petGuide==null,petWalk:petGuide==null,
   breed:i%4,outing:i-guides.length,key:sector(floor(x/span),floor(z/span)),r:petGuide!=null?.81:4.57
 }));
 const names=[['北门 · 志愿者','North gate volunteer'],['熊猫馆 · 讲解员','Panda guide'],
   ['狮虎苑 · 讲解员','Big cat guide'],['水禽湖 · 观鸟人','Bird watcher'],['散步 · 遛狗','Dog walker'],
   ['遛猫 · 慢慢走','Walking a cat'],['猫猫的观景舱','Cat in a carrier'],['小狗的观光包','Pup in a carrier'],
   ['怀里的小猫','Cat cuddles'],['遛狗碰头会','Dog walkers’ meetup']];
 const lines=[
  [['看石头顶顶上，那对角伸得好远的是岩羊。','That animal with long horns up on the stone is a blue sheep.'],
   ['前头左拐去看熊猫，直走沿着湖边逛也巴适。','Turn left up ahead for pandas, or keep going for a lakeside walk.']],
  [['那坨黑白汤圆睡着了，隔壁那只还在啃竹子。','That black-and-white dumpling is asleep. Its neighbor is still having bamboo.'],
   ['你听，咔嚓咔嚓。它剥竹子比我剥甘蔗麻利多了。','Hear that crunch? It peels bamboo faster than I peel sugarcane.']],
  [['看鬃毛就晓得哪个是雄狮，旁边那只雌狮还在歇凉。','The mane gives the male away. The lioness is taking it easy.'],
   ['站这儿莫敲栏杆哈。它转一圈就看得到脸了。','No need to rattle the fence. Wait for it to turn around.']],
  [['喏，那排粉红的火烈鸟，弯下去脑壳都要沾到水了。','Look at those flamingos. Their heads almost touch the water when they bend.'],
   ['我来数鸟，数到第三遍它们还在换队形。','Every time I try to count the birds, they change formation.']],
  [['说好只走一圈，这都第四圈了，哪个遛哪个喔？','One lap, we agreed. This is lap four. Who’s walking whom?'],
   ['慢点儿，绳子在我手上，路线在它鼻子上。','Easy there! I hold the leash, but that nose picks the route.'],
   ['它天天来闻这棵树，估计街坊都在这儿给它留了言。','It checks this tree every day. The neighbors must leave messages here.'],
   ['一听到摸钥匙就蹲到门口，喊它洗澡就装睡。','Keys jingling? Ready at the door. Bath time? Fast asleep.']],
  [['煤球，慢点哈。它遛一趟，要把每片落叶闻个遍。','Slow down, Sooty. He sniffs every leaf on our walks.'],
   ['它一趴下，绳子这一头的人也只好歇到起。','If she flops down, my end of the leash has to stop too.'],
   ['喵一声就是想拐弯。你听，它又要带路了。','One meow means turn. Hear that? She’s leading again.']],
  [['你看我背后。橘子坐的观光车，我蹬的腿。','See Ginger in the window? She gets the tour. I do the walking.'],
   ['它看见麻雀，就拿小爪子轻轻拍窗窗。','She taps the window with one paw when she sees a sparrow.'],
   ['出门自己钻进包，回家请都请不出来。','She climbs in all by herself. Try getting her out at home.']],
  [['小短腿走累了，换我驮它看风景。','Little legs need a break. Now he gets a ride with a view.'],
   ['刚才是它遛我，这一段我背它。','He walked me all the way here. My turn to carry him.'],
   ['瞧它趴在窗窗上。看见别个狗，尾巴又忙了。','See him at the window? He spotted a dog and that tail took off.']],
  [['它说自己走。你看嘛，走了三步就喊抱。','Three whole steps on her own, then she asked to be carried.'],
   ['你轻点喊它名字，它耳朵会转过来。','Call her softly. See how those ears turn?'],
   ['这个小暖炉一打呼噜，我就舍不得放下了。','Once this little heater starts purring, I can’t put her down.']],
  [['三个群友约到遛狗，到这儿只认得狗，认不到人。','We met in a walking group. I know all the dogs and none of the people.'],
   ['豆包，回来！跑那么快，等哈又要蹭到我脚边。','Bun, come back! One quick dash and he’s back at my heels.'],
   ['狗狗耍熟了，我们三个才开始问贵姓。','The dogs made friends before any of us exchanged names.']]
 ];
 const goodbyes={
   dog:['牵不住咯，我跟它再跑一圈。回见哈！','Off we go for another lap. See you!'],
   cat:['它盯到那片叶子了，我陪它过去看看。','She spotted a leaf. We’d better go investigate!'],
   catPack:['橘子拍窗窗催我走了，下回摆哈。','Ginger’s tapping the window. Time to go!'],
   dogPack:['包里这位想下地跑两圈了，回见！','My passenger wants a run. Catch you later!'],
   hug:['嘘，小家伙刚睡着。下回再聊。','Shh, she just fell asleep. See you next time.']
 };
 const farewell=n=>goodbyes[n.hound?.mode];
 const topics={dog:4,cat:5,catPack:6,dogPack:7,hug:8};
 function topic(o,n){
   if(o.petGuide!=null)return o.petGuide;
   const type=n?.hound?.mode;
   return type==='dog'&&o.petGroup&&o.people.length>2?9:topics[type]??4
 }
 function label(o){
   const n=o.petSpeaker||o.people.at(-1);
   o.stop.title=names[topic(o,n)][english()?1:0]
 }
 function chat(n,priority){
   const o=n.gathering;
   if(!o||o.petGuide==null&&!(o.walk&&o.people.some(p=>p.hound))||priority>=3)return false;
   if(!n.hound&&o.petGuide==null){
     n=o.people.find(p=>p.hound&&!DistrictTalk.finished(p));
     if(!n)return false
   }
   // Carrier owners also keep their regular neighbourhood exchanges.
   // After a direct pet question, the next tap uses the original pool.
   if(priority===2&&n.hound?.mode.endsWith('Pack')&&n.smallTalk===english()){
     n.smallTalk=null;return false
   }
   const id=topic(o,n),book=lines[id];
   const index=n.petLine??floor(book.length*unit(o.key+74+n.index*23));
   if(!speak(n,book[index],id>=4?'pet':'zoo',priority))return false;
   n.petLine=(index+1)%book.length;
   if(n.hound&&priority===2){
     n.hound.greet=sim;
     if(n.hound.mode.endsWith('Pack'))n.smallTalk=english();
     if(n.hound.cat)n.hound.callAt=sim+.33
   }
   return true
 }
 function place(p,stage){
   if(stage==='night'||stage==='rain'||abs(p.y)>.93)return;
   for(const q of anchors){
     const d=spotDistance(p,q);
     if(d>54**2||d<(q.r+.57)**2||cells.has(q.key)&&cells.get(q.key).until>sim||
       groups.some(g=>g.key===q.key||spotDistance(g,q)<(g.r+q.r+1.11)**2))continue;
     if(typeof StreetImpacts!=='undefined'&&StreetImpacts.waits(2,q.key))continue;
     if(occupiedPatch(q.x,q.z,q.r))continue;
     const y=floorAt(q.x,.34,q.z,.16);
     if(!Number.isFinite(y)||abs(y)>.16||currentAt(q.x,q.z).h>y+.128||obAt(q.x,y+.034,q.z,q.r,2.09,.095))continue;
     if(q.petWalk&&polar.some(([u,v])=>{
       const x=q.x+u*q.r,z=q.z+v*q.r;
       return abs(floorAt(x,.35,z,.14)-y)>.09||currentAt(x,z).h>y+.129
     }))continue;
     const o=sceneAt({...q,y},stage);
     label(o);o.expiry=Infinity;o.marketUntil=null;
     groups.push(o);cells.set(q.key,{x:q.x,z:q.z,until:Infinity});
     if(typeof StreetImpacts!=='undefined')StreetImpacts.mount(o,2,furnishings,disperse);
     return true
   }
 }
 // One small, checked patch at a time. No shared random calls, no new
 // collision ids. The local arc stays inside the sampled dry ground.
 const campusHomes=typeof campusCats==='function'?campusCats():typeof wangjiangCats==='function'?wangjiangCats():[];
 // The tabby and its neighbour share one intact seat on some daytime visits.
 // Avoid a visible change of cast in the middle of a greeting.
 function campusOpen(home){
   const hour=inGameTime();
   if(hour<6||hour>=21.75)return false;
   if(!home.bench)return true;
   return WangjiangLife.seat('e',36,502.06)&&!obAt(home.x,.65,home.z,.24,.77,.04)
 }
 function campusYards(p){
   if(!campusHomes.length||abs(p.y)>3)return;
   for(const [i,home] of campusHomes.entries()){
     const {x,z,key,breed,bench,resting}=home;
     if(spotDistance(p,home)>38**2)continue;
     if(!(home.campus==='swun'?typeof SwunLife!=='undefined'&&SwunLife.near(p):WangjiangLife.near(p)))continue;
     if(reserved.has(key)||away.has(key)||
        yards.some(q=>q.campusKey===key||spotDistance(q,home)<3**2)||!campusOpen(home))continue;
     if(bench&&MarketMoves.clock()%150>=62)continue;
     // Beside the trunk and library stone, seated cats only need their own footprint.
     const y=bench?home.y:floorAt(x,.36,z,.17);
     // Huabi lives on the raised viewing platform by Yingyue Pond.
     if(!bench&&(!Number.isFinite(y)||abs(y-(home.floorY??0))>.16||obAt(x,y+.074,z,resting?.43:1.36,1,.11)||
        currentAt(x,z).h>y+.13||groups.some(o=>spotDistance(o,home)<(o.r+1.46)**2)))continue;
     const a=bench?-.139:i*2.37;
     yards.push({key:-42000001-i,campusKey:key,coat:home.coat,resting,bench,arrival:sim,id:PetCircle.rigs[breed],breed,x,y,z,a,t:i*1.7,
       X:x,Z:z,A:a,speed:0,sit:bench||resting?1:0,cat:true,callAt:sim+1.9,meow:-1,greet:-9})
   }
 }
 let revisit=0;
 function settle(p){
   for(const [k,until] of away)if(sim>=until)away.delete(k);
   for(let i=yards.length-1;i>=0;i--){
     const q=yards[i];
     if(q.campusKey){
       const home=campusHomes.find(h=>h.key===q.campusKey);
       if(spotDistance(p,q)>51**2||abs(p.y-q.y)>5||!campusOpen(home)||
          (q.bench?MarketMoves.clock()%150>=62&&spotDistance(p,q)>13**2:
            abs(floorAt(q.x,.37,q.z,.15)-q.y)>.13||obAt(q.x,q.y+.06,q.z,q.resting?.43:1.39,.983,.11)||currentAt(q.x,q.z).h>q.y+.13))remove(q,null,q);
       continue
     }
     if(q.orbKey){
       if(spotDistance(p,q)>51**2||abs(p.y-q.y)>5||currentAt(q.x,q.z).h>q.y+.13||
          abs(floorAt(q.x,q.y+.37,q.z,.15)-q.y)>.19||obAt(q.x,q.y+.08,q.z,.43,.96,.11))remove(q,null,q);
       continue
     }
     if(spotDistance(p,q)>51**2||abs(p.y-q.y)>5||currentAt(q.x,q.z).h>q.y+.13||
       abs(floorAt(q.x,.37,q.z,.15)-q.y)>.13||obAt(q.x,q.y+.06,q.z,1.39,.983,.11)||
       groups.some(o=>spotDistance(q,o)<(o.r+1.46)**2))yards.splice(i,1)
   }
   if(visits.size)visitors(p);
   campusYards(p);
   if(yards.length>=(budget.tier<=1?2:4)||abs(p.y)>3||!groups.length||
     (p.x+165)**2+(p.z-191)**2<48**2)return;
   // A dog or cat will choose a free patch off the lawn or the pavement,
   // never the west-gate spawn, animal enclosures or a shop threshold.
   for(const o of groups){
     const {key}=o,d=spotDistance(p,o);
     if(o.petGuide!=null||o.gone||o.entry||o.pack||d>38**2||unit(key+802)>.81||away.has(spotKey(null,o))||reserved.has(spotKey(null,o))||
       yards.some(q=>q.key===key||spotDistance(q,o)<12**2))continue;
     for(let j=0;j<3;j++){
       const a=unit(key+j*37+521)*TAU;
       const x=o.x+sin(a)*(o.r+2.364),z=o.z+cos(a)*(o.r+2.364);
       if((x-p.x)**2+(z-p.z)**2<5.5**2||groups.some(g=>g!==o&&spotDistance(g,{x,z})<(g.r+2)**2))continue;
       const y=baseAt(x,z,1.64);
       if(y==null)continue;
       const breed=PetCircle.yard(key),id=PetCircle.rigs[breed];
       yards.push({key,id,breed,x,y,z,a,t:TAU*unit(key),X:x,Z:z,A:a,speed:0,sit:0,
         cat:id>=4,callAt:sim+2.43,meow:-1,greet:-9});
       return
     }
   }
 }
 // A quiet, rising then falling voiced call. The actual audio clock
 // limits the whole street even after a camera jump or a simulated skip.
 let audibleAfter=-1,audioClock=null;
 function call(h,x,y,z){
   if(!h.cat||vehicle||sim<h.callAt||abs(player.y-y)>2.15)return;
   const d=hypot(player.x-x,player.z-z);
   if(d>6.7)return;
   h.callAt=sim+13.8+unit(h.key+floor(sim))*8.4;
   if(typeof ac==='undefined'||!ac||!playSoundNow()||gate||ac.state!=='running')return;
   if(audioClock!==ac){audioClock=ac;audibleAfter=-1}
   if(ac.currentTime<audibleAfter)return;
   const t=ac.currentTime,k=.905+.184*unit(h.key+17);
   audibleAfter=t+4.6;h.meow=sim+.61;
   meow(ac,master,t,k,1-d/7.4)
 }
 function meow(context,out,t,k,level){
   const g=context.createGain(),filter=context.createBiquadFilter();
   filter.type='lowpass';filter.Q.value=1.83;
   filter.frequency.setValueAtTime(1190,t);
   filter.frequency.exponentialRampToValueAtTime(2120,t+.19);
   filter.frequency.exponentialRampToValueAtTime(886,t+.57);
   g.gain.setValueAtTime(.0001,t);
   g.gain.exponentialRampToValueAtTime(.104*level,t+.064);
   g.gain.exponentialRampToValueAtTime(.061*level,t+.387);
   g.gain.exponentialRampToValueAtTime(.0001,t+.61);
   const voice=context.createOscillator();
   // A soft, voiced vowel with an audible second harmonic. The moving
   // low-pass opens with the call and closes before the falling tail.
   const vowel=Float32Array.of(0,1,.295,.112,.081,.052,.044,.026,.017,.009,.005);
   voice.setPeriodicWave(context.createPeriodicWave(new Float32Array(vowel.length),vowel));
   voice.frequency.setValueAtTime(477*k,t);
   const curve=[[.067,643],[.184,834],[.225,817],[.26,829],[.365,708],[.51,462],[.612,397]];
   for(const [delay,pitch] of curve)voice.frequency.exponentialRampToValueAtTime(pitch*k,t+delay);
   voice.connect(filter);filter.connect(g);g.connect(out);voice.start(t);voice.stop(t+.63)
 }
 function companion(n,o){
   const key=o.key+(n.index||0)*313;
   const pick=unit(key+47);
   const mode=n.petType||(o.petWalk?'dog':pick<.41?'dog':pick<.58?'cat':pick<.735?'catPack':pick<.87?'dogPack':'hug');
   // The ordinary commuter backpack must not cover a live carrier.
   if(mode.endsWith('Pack')&&n.variant===2)n.variant=0;
   const cat=mode==='cat'||mode==='catPack'||mode==='hug';
   const walk=o.petGroup&&PetCircle.walks[o.outing];
   const breed=walk?.[n.index||0]??(o.breed==null?PetCircle.pick(cat,unit(key+91)):(o.breed+(n.index||0))%4+(cat?4:0));
   return {key,mode,cat,carried:mode!=='cat'&&mode!=='dog',breed,id:PetCircle.rigs[breed],
     callAt:sim+1.08+unit(key+512)*2.2,meow:-1,greet:-9,up:n.y,a:n.a,speed:0,sit:0}
 }
 function leash(n,o,h,now,dt){
   if(h.fetch)return;
   if(h.patUntil>sim&&hypot(n.x-h.x,n.z-h.z)<1.46){
     h.speed=h.sniff=h.shake=0;h.sit=1;h.call=1;h.paw=h.cat?0:.68;
     h.a+=ang(h.a,atan2(player.x-h.x,player.z-h.z))*min(1,dt*8);return
   }
   const a=n.a,t=(now+n.phase)%7.6,meet=o.petMeet||0;
   // Sprint in a shallow arc and come back to heel. The leash remains
   // attached to the same wrist. A held lead never circles the owner.
   const reply=sim-h.greet,surge=sin(PI*clamp((t-.657)/1.738))**2;
   const rush=o.petGroup?(1-meet)*surge:0;
   const side=.753+.063*sin(now*1.809)-rush*1.308-.325*meet;
   const along=.816+.142*cos(now*2.37+n.phase)+rush*.38+.213*meet;
   const x=n.x+cos(a)*side+sin(a)*along,z=n.z-sin(a)*side+cos(a)*along;
   const k=1-exp(-(o.petGroup?13.2:8.2)*dt),X=h.x??x,Z=h.z??z;
   h.x=mix(X,x,k);h.z=mix(Z,z,k);
   h.speed=min(3.7,hypot(X-h.x,Z-h.z)/max(.001,dt));h.up=n.y;
   const facing=o.petGroup&&h.speed>.71?atan2(h.x-X,h.z-Z):a;
   h.a+=ang(h.a,facing)*k;
   h.sit=meet>.97&&h.speed<.38?1:0;
   h.sniff=h.sit?0:sin(PI*clamp((t-4.06)/1.36))**2;
   h.paw=h.sit?max(0,sin(now*6+n.phase)):0;
   h.call=clamp(1-reply/1.39);h.returning=rush>.09&&t>1.526;
   h.shake=sin(PI*clamp((t-3.13)/.727))*sin(36*t)
 }
 function tick(dt,p){
   if(sim>=revisit){settle(p);revisit=sim+.417}
   else{
     const bench=yards.find(q=>q.bench);
     if(bench&&!WangjiangLife.seat('e',36,502.06))remove(bench,null,bench)
   }
   const now=MarketMoves.clock();
   for(const o of groups)if(o.walk){
     const allowed=o.petWalk||unit(o.key+401)<=.666;
     for(const n of o.people){
       if(!allowed||!o.petGroup&&n!==o.people.at(-1)||o.entry||o.pack||o.gone||n.dead||n.captured||n.streetDown||n.down||n.pooled||
          away.size&&away.has(spotKey(n,o))||reserved.size&&reserved.has(spotKey(n,o))){
         n.hound=null;continue
       }
       const h=n.hound??=companion(n,o);
       if(h.carried){
         h.x=n.x;h.z=n.z;h.up=n.y;h.a=n.a;
         // Save the reach point before drawing. Interaction must also
         // work at low render rates and on the first frame after arrival.
         const arm=h.mode==='hug',side=arm?.163:0,along=arm?.371:-.434;
         h.headX=n.x+cos(n.a)*side+sin(n.a)*along;
         h.headZ=n.z-sin(n.a)*side+cos(n.a)*along
       }
       else leash(n,o,h,now,dt);
       call(h,h.x,h.up,h.z)
     }
     if(o.petGroup||o.petSpeaker||o.people.at(-1)?.hound)PetCircle.speaker(o,player)
   }
   for(const q of yards){
     if(q.fetch)continue;
     call(q,q.X,q.y,q.Z);
     if(q.bench||q.resting){
       const d=spotDistance(player,q);
       const wave=clamp(1-abs((now%5.2)-.53)/.53);
       q.paw=d<16&&!(q.patUntil>sim)?sin(wave*HPI):0;
       q.A+=ang(q.A,d<4?atan2(player.x-q.X,player.z-q.Z):q.a)*min(1,dt*5);
       continue
     }
     if(q.patUntil>sim){
       q.speed=0;q.sit=1;q.A+=ang(q.A,atan2(player.x-q.X,player.z-q.Z))*min(1,dt*8);continue
     }
     const t=now+q.t,dx=q.x-p.x,dz=q.z-p.z;
     const shy=clamp(1-hypot(dx,dz)/(vehicle?6.2:2.12)),a=atan2(dx,dz);
     const safe=q.orbKey?.28:1;
     const r=max(0,sin(.427*t))*1.03*safe,X=q.X,Z=q.Z;
     const k=1-exp(-(shy?5.7:2.86)*dt);
     q.X=mix(X,q.x+mix(r*cos(t),sin(a)*1.15*safe,shy),k);
     q.Z=mix(Z,q.z+mix(.673*r*sin(t),cos(a)*1.15*safe,shy),k);
     q.speed=min(2,hypot(q.X-X,q.Z-Z)/max(dt,.001));
     const target=q.speed>.13?atan2(q.X-X,q.Z-Z):shy>.07?a+PI:q.a;
     q.A+=ang(q.A,target)*k;
     q.sit=q.speed<.067&&r<.005&&shy<.05?1:0
   }
 }
 const collar=V();
 function lead(n,f,chat=false){
   const dog=n.hound;
   const dist=spotDistance(camera.position,n);
   if(!dog||dist>40**2)return 0;
   const style=People.of(n),lod=People.detail(n),wrist=V(.39,-.008,.397);
   const t=MarketMoves.clock()+n.phase;
   const v=sin(n.step)*n.speed*.15;
   if(dog.fetch){
     People.art.arm(style,f,1,V(.354,.358,0),V(.435,.173,.172),V(.384,.249,.477),lod);
     People.art.arm(style,f,-1,V(-.354,.358,0),V(-.392,.07,v),V(-.387,-.204,.088+v),lod);
     return 2
   }
   if(dog.carried){
     AnimalArt.carry(dog,f,t,dist);
     if(dog.mode==='hug'){
       for(const s of [-1,1]){
         const pat=s===1?.06*sin(t*3.19):0;
         People.art.arm(style,f,s,V(.354*s,.358,0),V(.391*s,.034,.193),
           V(s*.115,s>0?.157+pat:-.011,s>0?.418:.385),lod)
       }
       return 2
     }
     People.art.arm(style,f,1,V(.354,.358,0),V(.431,.09,.17),V(.266,.328,.179),lod)
   }else People.art.arm(style,f,1,V(.354,.358,0),V(.395,.112,.105),wrist,lod);
   if(chat)People.art.arm(style,f,-1,V(-.354,.358,0),V(-.48,.224,.207),
     V(-.508+.067*sin(sim*6),.443,.428),lod);
   else People.art.arm(style,f,-1,V(-.354,.358,0),V(-.375,.012,v),V(-.393,-.218,.088+v*1.6),lod);
   if(dog.carried)return 2;
   AnimalArt.one(dog.id,dog.x,dog.up,dog.z,dog.a,t,dog.speed,dog.sit,collar,dog);
   AnimalArt.line(wrist.applyMatrix4(f),collar);return 2
 }
 function draw(){
   const t=MarketMoves.clock();
   for(const s of running){
     const y=s.y+s.lift*(1-clamp(s.elapsed/.27)**2);
     AnimalArt.one(s.actor.id,s.x,y,s.z,s.a,t,s.speed,0,false,s)
   }
   for(const q of yards)AnimalArt.one(q.id,q.X,q.y,q.Z,q.A,t+q.t,q.speed,q.sit,false,q);
   for(const o of groups)if(o.walk)for(const n of o.people){
     const h=n.hound;
     if(h?.fetch&&!n.streetDown&&!n.captured&&!o.gone)
       AnimalArt.one(h.id,h.x,h.up,h.z,h.a,t+n.phase,h.speed,h.sit,false,h)
   }
 }
 function shadows(blob){
   for(const s of running)blob(s.x,s.y,s.z,s.actor.cat?.49:.74,s.actor.cat?.27:.43,-s.a);
   for(const o of groups)if(o.walk)for(const n of o.people){
     const d=n.hound;if(d&&!d.carried)blob(d.x,d.up,d.z,d.cat?.49:.74,d.cat?.27:.43,-d.a)
   }
   for(const q of yards)blob(q.X,q.y,q.Z,.71,.37,-q.A)
 }
 function reset(){
   for(const o of groups)if(o.walk){o.petSpeaker=null;for(const n of o.people)n.hound=null}
   revisit=0;yards.length=0;reserved.clear();visits.clear();alarmReset()
 }
 return {reset,draw,lead,shadows,place,label,chat,farewell,tick,alarmEach,alarmStart,alarmFinish,alarmReset}
})();
