// Only a real takeout receipt can introduce a diner. Store no gameplay
// changes, acknowledge nothing here and do not mistake other couriers for it.
const Diner=(()=>{
 const first=['你咋找到的喃？','How did you even find me?'];
 const lines={
   turn:[
     ['拐拐头还有个拐拐，你硬是找拢了！','A turn after a turn and you still found me!'],
     ['我在巷口接你，你从我背后喊的我！','I waited at the alley. You called from behind me!'],
     ['你记到这条路哈，下回我跟到你回来。','Remember this way. Next time, lead me home too.']],
   park:[
     ['你认得到这栋楼？我们新人还在绕。','You found our building? Our new hire is still circling.'],
     ['莫喊我名字，会议室就在隔壁。','Don’t call my name. The meeting is next door.'],
     ['你从南门来的？那你看到没得我的同事？','South gate? Did you spot my coworkers?'],
     ['说放前台，我本人就是前台。','It says leave it at reception. That’s me!']],
   lift:[
     ['我下楼接你，你咋个比电梯还快？','How did you beat the elevator down?'],
     ['我刚按了下，电梯给我回了个上。','I pressed down. The elevator voted up.'],
     ['两部电梯，一部检修，一部在想。','Two lifts. One’s in repair. One’s thinking.']],
   map:[
     ['你那个导航借我用哈，我下班也迷路。','Lend me your map. I get lost going home.'],
     ['地图说到了，我站这儿听它说了三回。','“You have arrived.” I’ve heard it three times.'],
     ['我发的定位在河对面，你咋猜到的？','I sent a pin across the river. How did you know?']],
   address:[
     ['我才打完“改个地址”，你就到了。','I just typed “new address” and here you are.'],
     ['电话里喊你莫动，我自己整错门了。','I told you to stay put. I was at the wrong door.'],
     ['备注是去年的哈。你找到人就算对了。','That note’s a year old. You got the right person!']],
   rain:[
     ['哎呀！我伞都撑反了，饭还是干的！','My umbrella’s inside out. The food’s still dry!'],
     ['你过来躲哈雨嘛，檐子底下刚好两个人。','Get under here. The awning fits two.'],
     ['汤没得遭哈？我鞋头倒是装满了。','Soup all right? My shoes are full.']],
   sunny:[
     ['我晒了半天背，就等这一口冰的。','I warmed my back in the sun for this cold bite.'],
     ['好大的太阳！我给你留了半边阴凉。','What a sun! I saved you half the shade.']],
   supper:[
     ['饿安逸了。你一来，我键盘都香了！','So hungry I can smell dinner on my keyboard.'],
     ['我说我下来跑步。你帮我把袋子藏一哈。','I said I was out jogging. Hide the bag for me.']],
   lunch:[...script.delivery,
     ['轻点喊哈，这层楼六个人都叫小王。','Keep it down. There are six Wangs on this floor.'],
     ['中午吃啥子？我等你送到才敢宣布。','What’s for lunch? Now I can finally tell them.'],
     ['来嘛来嘛，我都把筷子掰好了。','Come on over. My chopsticks are ready.']]
 };
 const seen=new Map(),used=new Map();
 let count,route,waiting,diner;
 function reset(){
   if(diner)diner.dead=true;
   seen.clear();used.clear();count=0;route=waiting=diner=null
 }
 reset();
 function delivered(r){
   if(!r?.[9])return;
   route={title:r[0],x:r[5],z:r[6],door:r[4],at:sim}
 }
 function choose(q){
   if(!count)return first;
   const h=inGameTime(),r=q.title===route?.title?route:null;
   const weather=uniforms.shower.value.x>.1||BasinRain.mode()===2?'rain':isBright()?'sunny':null;
   const time=h>=19||h<6?'supper':h>=11&&h<14?'lunch':null;
   const door=r?.door===0?'park':r?.door===1||r?.door===7?'lift':'turn';
   const keys=[weather,door,time,'map','address','turn'].filter(Boolean);
   let best=null,score=Infinity;
   for(const key of new Set(keys))for(const row of lines[key]){
     if(key==='sunny'&&row===lines.sunny[0]&&!/冰|凉/.test(q.title))continue;
     const weight=(used.get(row)||0)*32+(used.get(key)||0)+unit(++topicSeed)*.64;
     if(weight<score){best={row,key};score=weight}
   }
   used.set(best.row,count);used.set(best.key,count);
   return best.row
 }
 function line(q){
   if(!q?.id||q.kind!=='takeout')return '';
   if(!seen.has(q.id)){
     seen.set(q.id,choose(q));count++;
     if(seen.size>40)seen.delete(seen.keys().next().value)
   }
   return seen.get(q.id)[english()?1:0]
 }
 function arrive(q){
   if(q?.kind!=='takeout'||!seen.has(q.id)||!route||route.title!==q.title)return;
   const p=vehicle||player,where=route;route=null;
   // A restored historical receipt is still readable, but never spawns a
   // customer at a different address.
   if(!p||spotDistance(p,where)>35**2||abs(p.y)>5)return;
   waiting={where,pair:seen.get(q.id),until:sim+6}
 }
 function place(p){
   const a=vehicle?.a??player.a;
   for(const radius of [vehicle?4.1:2.58,5.7,8.8,12.8,16.4]){
     for(const turn of [0,.47,-.47,1.06,-1.06,1.54,-1.54,2.3,-2.3,PI]){
       const x=p.x+sin(a+turn)*radius,z=p.z-cos(a+turn)*radius;
       const y=baseAt(x,z,.4);if(y==null||abs(y-p.y)>3.2)continue;
       const pt={x,y,z};if(groups.some(o=>spotDistance(o,pt)<(o.r+.68)**2)||
         crowd.some(n=>!n.dead&&spotDistance(n,pt)<1.14)||!visibleFrom(p,pt))continue;
       const id=109303+count%81;
       return {...pt,type:'citizen',x0:x,z0:z,id,styleId:id,jobStyle:count%3,a:atan2(p.x-x,p.z-z),
         variant:id%6,palette:tints[id%tints.length],step:0,tilt:0,phase:TAU*unit(id),speed:0,
         down:0,wave:0,look:0,pose:'meal',gathering:{kind:'recipient',people:[],start:sim},end:sim+5.6}
     }
   }
   return null
 }
 function update(p){
   if(diner){
     const left=diner.end-sim;
     if(left<=0||diner.streetDown||spotDistance(diner,p)>33**2){diner.dead=true;diner=null}
     else diner.a=atan2(p.x-diner.x,p.z-diner.z)+(left<1.2?(1.2-left)*1.5:0)
   }
   if(!waiting)return;
   if(waiting.until<=sim||spotDistance(p,waiting.where)>35**2){waiting=null;return}
   if(StreetTalk.primary()||monsterTopic(p))return;
   const pair=waiting.pair;waiting=null;
   const n=place(p);if(!n)return;
   if(diner)diner.dead=true;
   diner=n;speak(n,pair,'recipient',2)
 }
 return {delivered,line,arrive,update,reset,person:()=>diner?.streetDown?null:diner,draw(){if(diner&&!diner.streetDown)personMesh(diner)}}
})();
