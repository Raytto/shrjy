// Announcements have a short life of their own. The ordinary ambient
// dialogue drops a voice as soon as its owner starts to leave.
const MarketTalk=(()=>{
 const lines={
   tiles:[
    ['摆起摆起！只练手艺，不收钱哈。','Come play! Just for practice, no charge.'],
    ['三缺一哈！嘴巴严的坐，楼上还以为我在加班。','One seat left. Upstairs thinks I am at work!'],
    ['板凳擦巴适了，就差个手气撇的。','Seats are clean. Who brought the bad luck?']],
   full:[
    ['人齐咯，摸牌摸牌！','Everyone’s here. Draw a tile!'],
    ['四个人都想坐上风口，咋个整嘛？','All four want the breezy side!']],
   tea:[
    ['盖碗儿摆起！茶钱管一天，吹牛不收钱。','Tea lasts all day. Tall tales are free.'],
    ['花茶才泡起，来坐嘛，太阳又不收房租。','Fresh jasmine! The sun charges no rent.']],
   sugar:[
    ['糖熬好了哈，龙在盘盘头，转不转得到看你。','Sugar is hot! Try your luck at a dragon.'],
    ['来转糖饼儿！今天画龙，明天再减肥。','Spin for a sugar dragon. Diet tomorrow!']],
   cake:[
    ['锅儿热了！先吃个蛋烘糕，再去跟老板讲道理。','Hot egg cakes! Fuel up before you face the boss.'],
    ['肉松奶油都齐了，你负责饿就对了。','Pork floss or cream? Just bring an appetite.']],
   laneCart:[
    ['开张咯！闻到香的往这边拐，莫跟着导航走远了。','Open now! Follow your nose, not the GPS.'],
    ['灶头一开，今天的房租又有点希望了。','Stove is on. There is hope for the rent yet!'],
    ['来嘛来嘛，肚皮都喊饿了，嘴巴还在客气。','Your stomach said yes. What about you?']],
   wet:[
    ['哎哟喂，雨都来掺水了，赶紧收摊！','Rain is watering down the goods. Pack up!'],
    ['走走走，今天挣的还不够洗衣裳。','Quick! We barely made enough for laundry.']],
   wetTiles:[
    ['这把怕是要自摸一身水，收牌收牌！','About to draw a shower. Pack up the tiles!'],
    ['莫等海底捞月了，雨水都涨到脚背了！','Forget the last tile. My shoes are flooding!']],
   closeTiles:[
    ['收牌！再打下去，回家只有跪这个搓衣板了。','Pack it up! One more hand and I am in trouble.'],
    ['哎，回家吃饭！今天的学费算是交够了。','Dinner time! I have paid enough tuition today.'],
    ['走，太阳都下班了，就我的手气还没上班。','Sun has clocked out. My luck never clocked in.']],
   closeTea:[
    ['茶都泡白了，牛也吹完了，走，回切吃饭！','Tea is weak and tales are spent. Off to dinner!'],
    ['盖碗儿一扣，今天的闲事管完咯。','Lids down. That is all the gossip for today.']],
   closeCake:[
    ['锅铲一搁，回切吃饭！今天闻饱了没吃饱。','Pan down! Smelling food all day is no dinner.'],
    ['收摊咯！再烘两盘，娃儿都要喊我嬢嬢了。','Packing up! My kid will forget my face.']],
   closeSugar:[
    ['最后一勺糖，给自己画个下班。收摊咯！','One last spoon to draw the end of my shift!'],
    ['画了一天的龙，回切还得给娃儿当马骑。','Dragons all day. Pony rides for the kids at home.']],
   close:[
    ['哎呀，太阳都下班了，我还在卷啥子嘛！','Sun has clocked out. Why am I still working?'],
    ['收摊收摊，回切吃饭。再迟点就只剩锅巴了！','Home for dinner before only the crust is left!'],
    ['走，回切！卖了一天的饭，自己的还没吃。','Sold meals all day. Time to eat one myself!'],
    ['今天就挣了个热闹。还是回家吃饭安逸！','All I made was noise. Home for a real meal!']]
 };
 const pending=new Map();
 let current=null,el=null;
 function announce(o,n,closing,wet=false){
   if(!n)return;
   const key=closing?wet?(o.tiles?'wetTiles':'wet'):o.tiles?'closeTiles':
    ({tea:'closeTea',sugar:'closeSugar',cake:'closeCake'})[o.kind]||'close':o.full?'full':o.tiles?'tiles':o.kind;
   const options=lines[key];
   if(!options)return;
   const pick=unit((o.key??o.id)+floor(sim/23)*577+(closing?411:713));
   const pair=options[floor(pick*options.length)];
   const q={n,o,pair,closing,at:sim,end:sim+(closing?5.8:6.5),edge:'',x:null,y:null,
     previous:current?.o===o?previousLine(current,n,sim):null};
   if(current?.o===o)current=null;
   pending.set(o,q);o.callout=q;
   
 }
 function forget(o){
   pending.delete(o);if(current?.o===o){current=null;if(el)el.hidden=true}
   o.callout=null
 }
 function paint(){
   if(el)el.hidden=true;
   const p=vehicle||player;
   if(!p||!pending.size)return;
   let winner=null,score=-Infinity;
   const visible=alive()&&!gate&&!paused&&!director&&!viewer&&!mutedUI&&!Online.writingChat;
   for(const [o,q] of pending){
     const n=q.n;
     if(n.dead||q.end<=sim){forget(o);continue}
     if(!visible||n.captured||n.down||n.outOfWorld||n.hidden||n.onTrike)continue;
     const d=spotDistance(p,n);
     if(d>28**2||abs(p.y-n.y)>4.6)continue;
     const head=V(n.x,n.y+faceHeight(n),n.z).project(camera);
     if(head.z>1||abs(head.x)>1.13||abs(head.y)>1.13)continue;
     const rank=(current===q?2000:0)+(q.closing?1000:0)-d;
     if(rank<=score)continue;
     if(!q.check||sim>q.check){q.seen=visibleFrom(p,n);q.check=sim+.29}
     if(q.seen){winner=q;score=rank}
   }
   if(!winner||$('speech')?.hidden===false||!voices.hidden&&(voice?.priority>=3||voice?.k==='recipient'||voice?.k==='trikeCall'||voice?.k==='saying'))return;
   if(!el){
     el=document.createElement('div');el.id='marketVoice';el.dataset.tone='hawker';
     el.setAttribute('role','status');el.setAttribute('translate','no');
     el.append(document.createElement('span'));document.body.append(el)
   }
   if(!winner.shown){
     winner.shown=sim||.001;
     const visible=min(winner.end-sim+1.1,winner.closing?4.09:3.64);
     winner.end=sim+visible*1.5;
     heard.set(winner.n,sim+6.7)
   }
   const line=winner.pair[english()?1:0];
   if(current!==winner||el.firstChild.textContent!==line){
     el.firstChild.textContent=winner.text=line;winner.tone='hawker';winner.vw=0;current=winner
   }
   voices.hidden=true;el.hidden=false;pin(el,winner.n,winner);
   el.style.opacity=String(clamp(min((sim-winner.shown+.05)*7,(winner.end-sim)*4)))
 }
 function clear(){pending.clear();current=null;if(el)el.hidden=true}
 return {announce,forget,paint,clear}
})();
