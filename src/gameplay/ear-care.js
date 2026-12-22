// Free street service. Only a room grant can move an Online visitor to
// the chair. Local visitors and spectators share the same animation clock.
const EarCare=(()=>{
 const sites=earSites(),chairs=new Map();
 const text=(cn,en)=>window.parkLanguage.en?en:cn;
 const alive=p=>!!p?.o&&!p.o.dead&&!p.o.falling;
 const name=p=>p.id===1870?text('鹤鸣茶社','Heming Teahouse'):text('浣溪茶府','Huanxi Teahouse');
 const title=()=>text('川式采耳','Ear spa');
 const health=()=>Online.active?Online.me?.hp:guard?.hp;
 const ready=()=>guard&&!guard.awaitStart&&!guard.ended&&!Online.arena&&!vehicle&&!viewer&&!director&&
   !race&&!shootout&&!Subway.active()&&!Takeover.active()&&!CampusCS.active()&&
   (!Online.active||Online.connected&&Online.me?.hp>0&&!Online.me.activity&&!Online.me.ride);
 let request=null,origin=0;
 function mount(extra){
   for(const s of sites){
     const label=()=>title()+' · '+name(s),hint=()=>text(
       (s.id===1870?'人民公园 · 坝坝茶旁':'天府三街 · 茶府门外')+'。空位可免费躺下，戴耳机听左右两边。师傅在忙就先看一哈。',
       (s.id===1870?'By the tea tables in People’s Park.':'Outside the teahouse on Tianfu 3rd St.')+
       ' Lie back for free. Try headphones for stereo sound. Watch while the chair is taken.');
     const c=cos(s.a),d=extra(s.id,'tea',label(),label(),s.x,s.z,s.x,s.z+c*1.9,hint(),
       ()=>!Online.arena&&alive(chairs.get(s.id)));
     d.aliases=['掏耳朵','采耳','掏耳','耳朵','Ear spa','Ear cleaning',s.id===1870?'鹤鸣茶社':'浣溪茶府'];
     d.yaw=-s.a;d.pitch=-.24;
     d.shot=[s.x-2.34*c,s.z+2.78*c,2.16,s.x,s.z,1,49];
     Object.defineProperties(d,{name:{get:label},short:{get:title},hint:{get:hint}})
   }
 }
 function seat(p){
   if(Online.arena||!alive(p))return null;
   if(Online.active)return Online.ear.seat(p.id);
   const q=player?.stool;
   if(q?.p===p)return {id:p.id,mine:true,start:q.arrived,elapsed:q.age};
   // If a customer arrives during a session, they pass by. No instant
   // replacement when a player stands up, even at a cycle boundary.
   const start=origin+floor((sim-origin+p.offset)/p.cycle)*p.cycle-p.offset;
   if(start<p.next||sim-start>=p.duration)return null;
   return {id:p.id,guest:true,start,elapsed:sim-start}
 }
 function access(p){
   if(request?.p===p)return text('正在等师傅招呼','Waiting for the host');
   const v=seat(p);
   if(v&&!v.mine)return text('还要等 ','Busy · ')+ceil(p.duration-v.elapsed)+text(' 秒','s');
   return text('免费 · ','Free · ')+p.duration+text(' 秒','s')
 }
 function build(){
   for(const p of chairs.values())if(p.sign)scene.remove(p.sign);
   chairs.clear();origin=sim;
   for(const [i,s] of sites.entries()){
     const p={...s,c:cos(s.a),base:s.y,y:s.y+.897,kind:'ear',reach:2.25,
       offset:3+s.cycle*(sites.length-i-1)/sites.length,next:-Infinity,count:0,
       get title(){return (player&&blip(player,p)<p.reach?'':title()+' · ')+access(p)},
       get verb(){
         if(request?.p===p)return text('取消','Cancel');
         return seat(p)?text('问师傅','Ask'):text('躺下采耳','Ear spa')
       }};
     EarArt.make(p);chairs.set(p.id,p)
   }
 }
 function canSit(p,extend=0){
   if(!alive(p)||!ready()||!player?.ground||player.stool||player.fly||player.swim||
      abs(player.y-p.base)>1.12||gate||paused||hudPause)return false;
   const dx=p.x-player.x,dz=p.z-player.z,d=hypot(dx,dz);
   return d<p.reach+extend&&dx*sin(player.a)-dz*cos(player.a)>.29*d&&stationClear(p)
 }
 function near(extend=0){
   for(const p of chairs.values()){
     if(abs(p.x-player.x)<p.reach+extend&&abs(p.z-player.z)<p.reach+extend&&canSit(p,extend))return p
   }
   return null
 }
 function down(p,v){
   const {x,z,a:face,base}=p;
   const q=player.stool={x,z,p,yaw:PI-face,back:[player.x,player.z,player.y],
     look:[player.a,player.p],online:Online.active,arrived:v?.start??sim,hp:health(),hits:guard.received};
   Leisure.settle(q,'bench',base,face);q.age=v?.elapsed||0;
   Object.assign(player,{x,z,y:base,a:q.yaw,p:-.09,vy:0,vx:0,vz:0,speed:0,
     fly:false,ground:true,swim:false,step:0});
   // A recent arrival banner can cover the brush in the new close-up.
   // Clear only our own location notices. Keep combat and room messages.
   for(const row of [...($('onToasts')?.children||[])])
     if(sites.some(s=>row.raw===title()+' · '+name(s)))row.remove();
   if(q.online)Online.position(true);
   viewCamera(.025)
 }
 function cancel(){
   if(!request)return;
   Online.ear.stop(request.p.id);request=null
 }
 function start(p){
   if(request?.p===p)return cancel();
   if(request||!canSit(p))return;
   const v=seat(p);
   if(v){
     const seconds=ceil(p.duration-v.elapsed);
     CityLife.encounter(p.host,['还有 '+seconds+' 秒哈，站边边看嘛。','Just '+seconds+' seconds left. Come take a look.']);
     return
   }
   if(!Online.active)return down(p);
   if(Online.ear.start(p.id))request={p,guard,me:Online.me,time:performance.now()};
   else toast(text('等师傅招呼了再坐哈。','Wait for the host before sitting.'))
 }
 function pending(){
   const {p,guard:g,me,time}=request;
   if(g!==guard||!Online.active||me!==Online.me||!canSit(p)||document.hidden)return cancel();
   if(performance.now()-time>4000){
     cancel();toast(text('还没等到回音，再试一哈。','No reply yet. Please try again.'));return
   }
   const v=seat(p);
   if(v?.mine){request=null;down(p,v)}
   else if(!Online.ear.pending(p.id))request=null
 }
 function step(q){
   if(!ready()||q.online!==Online.active||health()<q.hp||stun>0)return false;
   // A solo hit can be absorbed entirely by the shield. The room already
   // revokes an Online seat when it accepts damage to that visitor.
   if(!q.online&&guard.received>q.hits)return false;
   q.hp=health();
   if(q.online){
     const v=seat(q.p);
     if(!v?.mine||v.start!==q.arrived){
       if(q.age<q.p.duration-.3)return false;
       q.age=q.p.duration
     }else q.age=v.elapsed
   }
   if(q.age<q.p.duration)return true;
   toast(text('两边都好了，慢慢起身哈。','Both ears done. Take your time getting up.'),1.8);
   return false
 }
 function leave(q){
   EarTalk.clear(q.p);
   if(q.online)Online.ear.stop(q.p.id);
   else q.p.next=sim+q.p.cycle-q.p.duration
 }
 function pose(o,v){
   const p=chairs.get(v.id);
   if(!alive(p)||Online.arena)return false;
   const {x,z,base,a:face}=p;
   o.x=x;o.z=z;o.y=base;o.a=face;o.courtSit=true;
   o.stool={x,z,p,base,face,mode:'bench',age:v.elapsed,phase:0,speed:0,stroke:0};
   return true
 }
 function tick(){
   if(request)pending();
   for(const p of chairs.values()){
     const listening=player?.stool?.p===p;
     const v=player&&abs(p.x-player.x)<6&&abs(p.z-player.z)<6&&seat(p);
     if(v&&(listening||!vehicle&&!player.stool&&!player.fly&&!player.swim&&!gate&&!paused&&
         blip(player,p)<5.8&&abs(player.y-p.base)<1.6&&stationClear(p)))EarTalk.speak(p,v);
     else EarTalk.clear(p)
   }
 }
 function status(q){
   const side=q.age<9.52?text('左耳','Left ear'):q.age<11.31?text('换边','Switching'):
     q.age<20.15?text('右耳','Right ear'):text('收尾','Finishing');
   return {ratio:clamp(q.age/q.p.duration),detail:side+' · '+ceil(q.p.duration-q.age)+text(' 秒','s')}
 }
 function hint(){
   const key=touchUI?text('点起身','Stand'):padActive?'→':'E';
   return text(key+' 或走动离开 · 建议戴耳机',key+' or move to leave · Try headphones')
 }
 function reset(){
   cancel();EarTalk.stop();origin=sim;
   for(const p of chairs.values()){
     EarTalk.clear(p);p.next=-Infinity;
     if(p.sign)p.sign.visible=false
   }
   if(player?.stool?.p?.kind==='ear'&&player.stool.online)Online.ear.stop(player.stool.p.id)
 }
 function draw(){
   for(const p of chairs.values())EarArt.draw(p,seat(p))
 }
 return {build,mount,sites:()=>sites,near,start,tick,step,leave,pose,title,status,hint,draw,reset}
})();
