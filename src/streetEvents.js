// Eight opt-in street scenes. The train uses its own moving reference frame
// in city/metro/seat-guess.js. Neither its extras nor these temporary props
// join the real orders, parked vehicles, possessions or combat lists.
const StreetEvents=(()=>{
 const tr=(zh,en)=>globalThis.parkLanguage?.en?en:zh;
 const sites=[];
 function site(id,x,z,r,limit,zh,en,tip,how){
   const s={id,x,z,r,limit,get title(){return tr(zh,en)},get tip(){return tr(tip,how)}};
   sites.push(s);return s
 }
 const dragon=site('visitorDragon',-41,54.2,8.9,16,'天龙打卡','Dragon on time',
   'D6 南门闸机。退两步，让龙角和门牌一起入镜。','D6 south turnstile. Frame both horns and the D6 sign.');
 const nine=site('nine',-74.6,99,8.2,38,'九点报销起步','The 9 AM fare',
   '开汽车到 D7 西侧路口，朝南停进接客框。','Drive south from the west side of D7.');
 site('seat',-682.682,-1666.534,0,0,'一号线猜空位','Guess the empty seat',
   '世纪城坐南行车，走到你猜要下车的乘客面前。','Ride south from Century City. Stand by the rider you think will leave.');
 const flat=site('flat',-20,1132,6.3,70,'步行三分钟看房','A three-minute walk',
   '远大北侧空地。跑到样板工位，让端豆浆的客户跟一遍。','North of Yuanda. Run to the desk. A buyer with soy milk follows.');
 const food=site('foodTrail',-2933,-14470,9,84,'跟空车寻饭','Follow the lunch cab',
   '抚琴北一巷。跟紧副驾有饭盒的车。','Fuqin alley. Look for a lunch box on the front seat.');
 const ink=site('ink',4675,-14194,29,46,'胎印调色','One shade darker',
   '东郊记忆东侧空场。开车拉手刹，回到自己的胎印上。','East of the old factory. Handbrake through your own tyre marks.');
 const wake=site('wake',-64.12,397.14,15,96,'锦江划水','Ride the wake',
   '锦江南岸登皮划艇。朝东穿三道浮标，松桨借浪。','South bank. Take a kayak east through three gates. Rest on the wake.');
 const hornSite=site('hornBand',-410,-172,9.4,22,'喇叭早会','The horn rehearsal',
   'C1 车场边。开车照道闸节拍鸣笛，倒车听回放。','C1 parking area. Honk with the barrier, then reverse to rewind.');
 const dist=(p,q)=>hypot(p.x-q.x,p.z-q.z);
 const point=(x,z)=>({x,z});
 const who=()=>vehicle||player;
 const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
 const auto=()=>!!vehicle&&!vehicle.rig&&!vehicle.wyrm&&!vehicle.dead&&!vehicle.def?.motorbike&&
   (vehicle.style==null||vehicle.style<15||vehicle.style>=22);
 const street=()=>!!guard&&!!player&&!guard.ended&&!(guard.hp<=0)&&!guard.awaitStart&&!Online.arena&&(!Online.active||Online.connected)&&
   !director&&!viewer&&!race&&!shootout&&!Subway.active()&&!player.fly&&(!player.stool||player.stool.p?.lunchSeat&&game?.result==='seat');
 const canPlay=()=>street()&&!paused&&!gate&&!mutedUI;
 let game=null,focus=null,cool=-1;
 const due=()=>game&&game.done!==undefined?game.age-game.done:0;
 const active=()=>game?.site.id||'';
 function reset(){
   incident.reset();
   const loan=game?.loan;
   if(game?.result==='seat'&&player?.stool?.p?.lunchSeat)standUp(true);
   game=focus=null;cool=-1;
   if(loan&&typeof Saturday!=='undefined')Saturday.releaseLocal?.()
 }
 function finish(key,zh,en,hold=6){
   if(!game||game.done!==undefined)return;
   game.result=key;game.done=game.age;game.hold=hold;game.text=tr(zh,en);
   tone(key==='miss'||key==='late'?264:740,523,.118,.032,'sine')
 }
 function note(zh,en,seconds=2.1){
   game.note=tr(zh,en);game.noteEnd=game.age+seconds
 }
 function find(){
   const p=who();
   if(abs(p.y)>3.65)return null;
   let closest=null,d=Infinity;
   for(const s of sites){
     if(!s.r)continue;
     const gap=dist(p,s);if(gap<=s.r&&gap<d){d=gap;closest=s}
   }
   return closest
 }
 function allowed(s){
   if(s===nine||s===ink||s===hornSite)return auto();
   if(s===wake)return vehicle?.jinjiang==='kayak'&&!vehicle.motorRemote&&!vehicle.motorId;
   return s===food?!vehicle||auto()||vehicle.style===15:!vehicle&&!player.swim
 }
 function scene(){
   if(game)return game.site;
   if(!street()||abs(who().y)>3.65)return null;
   const p=who();let near=null,d=Infinity;
   for(const s of sites){
     if(!s.r)continue;
     const q=dist(p,s);
     if(q<d&&q<(s===dragon?25:s===ink?45:s===wake?39:29)){d=q;near=s}
   }
   return near
 }
 function borrow(s){
   return [nine,ink,hornSite].includes(s)&&!vehicle&&!Online.active&&!player.swim&&
     typeof Saturday!=='undefined'&&!!Saturday.borrowLocal
 }
 function near(primaryOnly=false){
   if(!canPlay()||sim<cool)return '';
   if(!game){
     const s=find();
     if(!vehicle&&s&&typeof nearestStop==='function'&&nearestStop())return '';
     if(s&&borrow(s))return tr('借车 · ','Borrow · ')+s.title;
     if(!s||!allowed(s))return '';
     return s===dragon?tr('借手机拍天龙','Borrow camera'):s.title
   }
   if(game.done!==undefined)return '';
   return rules[game.site.id].offer?.(game,who())||(primaryOnly?'':tr('结束这场','Leave event'))
 }
 function use(){
   const label=near();if(!label)return false;
   const p=who();
   if(game){
     const handler=rules[active()];
     if(handler.offer?.(game,p)){handler.act(game,p);return true}
     reset();cool=sim+1;return true
   }
   const s=find();
   const loan=borrow(s);
   if(loan&&!Saturday.borrowLocal())return false;
   if(!s||!allowed(s)){if(loan)Saturday.releaseLocal();return false}
   game={site:s,age:0,ride:vehicle,loan,x:who().x,z:who().z,text:'',result:'',noteEnd:0};
   rules[s.id].start(game,who());
   return true
 }
 function tick(t){
   if(!street()){reset();return}
   if(!canPlay())return;
   incident.tick(t);
   focus=scene();
   if(!game)return;
   const p=who(),s=game.site;
   if(abs(p.y)>4.5||dist(p,s)>s.limit||dist(p,game)>18||!allowed(s)||s!==food&&game.ride!==vehicle){
     reset();return
   }
   game.x=p.x;game.z=p.z;game.age+=t;
   if(game.done!==undefined){
     if(due()>game.hold||game.result==='seat'&&game.seated&&!player.stool){reset();cool=sim+.28}
     return
   }
   rules[s.id].step(game,p,t)
 }
 function message(){
   if(!canPlay())return '';
   if(!game)return '';
   if(game.done!==undefined)return game.text;
   return game.noteEnd>game.age?game.note:game.text
 }
 function horn(){
   if(game?.site===hornSite&&game.done===undefined&&canPlay())honking(game)
 }
 function draw(){
   if(!street()||gate)return;
   incident.draw();
   if(!focus)return;
   rules[focus.id].draw(game)
 }
 function paint(){
   if(!canPlay()||!focus)return;
   pen.save();
   if(game)rules[focus.id].paint?.(game);
   else if(dist(who(),focus)<(focus===ink?43:26)){
     const s=focus;
     const title=s===wake&&!allowed(s)?tr('划水大赛 · 先上皮划艇','Race · Board the kayak'):
       !allowed(s)&&[nine,ink,hornSite].includes(s)?s.title+tr(' · 开车来',' · Bring a car'):s.title;
     badge(s.x,s===wake?1.25:2.53,s.z,title)
   }
   pen.restore()
 }
 function inspect(){
   if(!game)return {active:'',focus:focus?.id||'',message:message()};
   const {site,ride,path,first,second,...state}=game;
   return {...state,active:site.id,message:message(),points:path?.length||0,marks:[first?.length||0,second?.length||0]}
 }
 /* @include gameplay/street-events/props.js */
 /* @include gameplay/street-events/park.js */
 /* @include gameplay/street-events/alleys.js */
 /* @include gameplay/street-events/driving.js */
 /* @include gameplay/street-events/fourth-street.js */
 const rules={visitorDragon:photo,nine:fare,flat:viewing,foodTrail:meal,ink:skid,wake:river,hornBand:meeting};
 return {sites,tick,draw,paint,near,use,reset,active,message,horn,inspect,
   roadside:incident.remarks,incident:incident.inspect,shadows:incident.shadows}
})();
