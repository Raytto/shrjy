// The spinner remains a free, local interaction. No bag, currency, health,
// persistence or network messages are involved, even when on a shared street.
const sweets=[
 ['龙','Dragon','这条龙莫拿去点火，糖做的！','Keep it away from fire. This dragon melts!'],
 ['蝴蝶','Butterfly','蝴蝶飞走之前吃。翅膀不包修。','Eat it before it flies. No repairs on wings.'],
 ['兔子','Rabbit','给你捏长点耳朵，听听楼上散会没。','Long ears, so you can hear when the meeting ends.'],
 ['鱼','Fish','好大条鱼！这回不用等它上钩。','A fine catch. No fishing rod needed.'],
 ['花','Flower','开花了！这朵不用浇水，千万莫浇。','In bloom! No water. Really, don’t water it.'],
 ['熊猫','Panda','这只熊猫和你一样，黑眼圈都是熬的。','You two have matching circles under your eyes.']
];

const Sugar=(()=>{
 const panel=document.createElement('div'),label=document.createElement('span'),bite=document.createElement('button');
 panel.id='streetSugar';panel.hidden=true;panel.setAttribute('translate','no');
 bite.type='button';panel.append(label,bite);document.body.append(panel);
 let order=null,hand=null,mark='';
 const owns=r=>r&&r.player===player&&r.guard===guard&&r.owner===(Online.me?.id??null);
 const valid=()=>!!guard&&!guard.ended&&!!player&&guard.hp>0&&!Online.arena&&
   (!Online.active||Online.connected&&Online.me?.hp>0);
 const standing=()=>valid()&&alive()&&!vehicle&&!player.stool&&!player.fly&&!player.swim&&
   !gate&&!paused&&!hudPause&&!cursorPanel&&!Online.writingChat&&!race&&!shootout&&
   !playing(guard)&&!Leisure.current()&&!Takeover.active()&&!OrbTeam.held()&&!CampusCS.active();
 const free=()=>!aiming&&!handFire&&!fireKey&&!(player.strike>0||player.wave>0||guard?.reload>0||punchTime>0);
 const visible=()=>!!hand&&owns(hand)&&standing()&&free()&&!mutedUI;
 const focused=()=>!!order&&standing()&&free();
 function clear(){
   panel.hidden=true;
   document.body.classList.remove('sugarFocus');
   mark=''
 }
 function cancel(site){
   if(!order||site&&site!==order.site)return;
   order.spin.canceled=true;order.spin.ready=true;order=null;clear()
 }
 function reset(){cancel();hand=null;clear()}
 function spin(o){
   if(order||hand||busyScene||!standing()||!free()||o.gone||o.stop.o.dead||!able(o.people[0]))return;
   const k=unit(o.key+967*++topicSeed+floor(sim*41));
   let index=floor(k*sweets.length);
   if(index===o.spin?.index)index=(index+1+floor(unit(topicSeed)*(sweets.length-1)))%sweets.length;
   const start=(o.spin?.target??0)%TAU,target=TAU*(index/sweets.length+3+floor(k*2));
   const end=sim+1.52,pour=end+.43,set=pour+(index===0?2.14:1.68);
   const lift=set+.38,give=lift+.53,take=give+.34,done=take+.36;
   const spin=o.spin={index,start,target,at:sim,end,pour,set,lift,give,take,done,ready:false,delivered:false};
   order={site:o,spin,player,guard,owner:Online.me?.id??null,x:player.x,z:player.z,a:player.a,p:player.p};
   tone(592,435,.086,.042,'triangle');paint()
 }
 function announce(o,s){
   s.ready=true;
   const [zh,en,ex,quip]=sweets[s.index],name=NeighTalk.title(player);
   const line=s.index===0?['哦哟，转到龙了，'+(name||'你')+'可以啊！巴适得很！',
     'Oh-ho, a dragon! Nicely spun, '+(name==='美女'?'miss':name==='帅哥'?'sir':'friend')+'!']:
     NeighTalk.addressed([zh+'！'+ex,en+'! '+quip],o.people[0]);
   speak(o.people[0],line,'sugar',s.index===0?4:2);
   tone(835,900,.123,.039,'sine');tone(1034,1300,.119,.033,'sine',.123)
 }
 function tick(){
   if(hand&&(!owns(hand)||!valid()||hand.bitten!=null&&sim-hand.bitten>=.68)){hand=null;clear()}
   if(!order)return;
   const {site:o,spin:s,x,z,a,p}=order;
   if(!owns(order)||!focused()||o.spin!==s||o.gone||o.stop.o.dead||!able(o.people[0])||
      abs(player.y-o.y)>.8||spotDistance(player,o.stop)>(o.stop.reach+.22)**2||
      (player.x-x)**2+(player.z-z)**2>.82**2||abs(ang(player.a,a))>1.13||abs(player.p-p)>.92){
     cancel();return
   }
   if(!s.ready&&sim>=s.end)announce(o,s);
   if(!s.pouring&&sim>=s.pour){s.pouring=true;hiss(411,1508,.22,.038)}
   if(!s.raised&&sim>=s.lift){s.raised=true;tone(1223,1595,.107,.028,'sine')}
   if(!s.delivered&&sim>=s.done){
      // Consume the order before exposing the hand. The hand survives
      // unloading this block, but never a change of character or account.
      s.delivered=true;hand={player,guard,owner:order.owner,index:s.index,at:sim};
      order=null;clear();tone(721,871,.115,.041,'triangle')
   }
 }
 function eat(){
   if(!visible()||hand.bitten!=null)return false;
   hand.bitten=sim;bite.disabled=true;paint();
   if(playSoundNow()){
     hiss(3620,762,.092,.125,.198,true);hiss(6212,1743,.084,.096,.268,true);
     tone(1376,249,.056,.071,'triangle',.22)
   }
   return true
 }
 function key(e){
   if(e.code!=='KeyC'||e.altKey||e.metaKey||e.ctrlKey||e.isComposing||!visible()||
      e.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName))return false;
   e.preventDefault();if(!e.repeat)eat();return true
 }
 bite.addEventListener('pointerdown',e=>e.stopPropagation());
 bite.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();bootSound();eat()});
 function paint(){
   const focus=focused();
   if(!focus&&!visible()||mutedUI){if(mark)clear();return}
   const s=order?.spin,i=focus?s.index:hand.index;
   const en=english(),name=sweets[i][en?1:0];
   const phase=focus?sim<s.end?'spin':sim<s.lift?'pour':'pass':hand.bitten!=null?'bite':'hold';
   const hint=padActive?'L3 + →':touchUI?'':'C';
   const stamp=[i,en,phase,hint,modeCam].join('|');if(stamp===mark)return;
   mark=stamp;panel.hidden=false;panel.dataset.mode=phase;
   panel.classList.toggle('sugarSide',!!modeCam&&!focus);
   document.body.classList.toggle('sugarFocus',focus);
   bite.hidden=phase!=='hold';bite.disabled=bite.hidden;
   label.textContent=phase==='spin'?(en?'Give it a spin!':'转起走！'):
      phase==='pour'?(en?'Pouring · '+name:'浇糖画 · '+name):
      phase==='pass'?(en?'Here you go!':'拿稳了哈！'):
      phase==='bite'?(en?'Crunch!':'嘎嘣脆！'):(en?'Sugar '+name.toLowerCase():name+'糖画');
   if(!bite.hidden){
      const text=en?'Eat':'吃掉';
      bite.textContent=hint?hint+'　'+text:text;bite.setAttribute('aria-label',text)
   }
 }
 return {tick,spin,paint,eat,key,cancel,reset,focused,visible,
    busy:o=>order?.site===o,watch:o=>order?.site===o||!!hand,
    get site(){return order?.site},get held(){return hand},
    info:()=>({pending:!!order,held:hand?.index??null,eating:hand?.bitten!=null})}
})();
