// The customer's left is +X in the chair's local (+Z forward) frame.
// Use the same stroke times for the feather, the stereo brush and the HUD.
const EarTalk=(()=>{
 const lines=[
   [
     ['来，头枕稳当。左边先哈。','Settle in. Left ear first.'],
     ['听见没？像不像竹叶子挨到风？','Hear that? Like wind through bamboo.'],
     ['慢慢来，师傅换个边。','Easy now. Switching sides.'],
     ['右边这个响，是鹅毛尖尖在跳舞。','That rustle is the tip of the feather dancing.'],
     ['安逸噻。起来慢点，茶还温起的。','Nice, eh? Take your time. Your tea’s still warm.']
   ],[
     ['手机揣好，先把左耳借给我。','Pocket your phone. Lend me your left ear.'],
     ['这边只听得到沙沙声，听不到催活。','Just a rustle. No deadlines in here.'],
     ['换右边。你们今天开了几个会喃？','Right ear next. How many meetings today?'],
     ['咋个睡着了？那就莫开会了嘛。','Asleep already? I guess we can skip that meeting.'],
     ['好咯，记得给自己也放个假。','All done. Remember to take some time off.']
   ],[
     ['头靠倒，我先给左边扫两下。','Lean back. A light brush on the left first.'],
     ['有人问这把鹅毛扇不扇得凉快。','Someone asked if this feather makes a good fan.'],
     ['这就换边。你猜我咋个说的？','Other side now. Guess what I told them?'],
     ['我说，耳朵凉快了，心头都清静。','Cool ears, quiet mind.'],
     ['收工！慢点逛，成都不赶时间。','There we go! No need to rush around Chengdu.']
   ]
 ];
 const bystanders=[
   [
     ['大爷，茶碗放边边，莫端起睡。','Set the tea down before you nod off, sir.'],
     ['我没睡，我听到隔壁喊碰了。','Still awake! Someone just called Pung.'],
     ['隔壁都换一桌人了，我换右边哈。','They’ve changed players. Now your right ear.'],
     ['那算了嘛，我再眯两分钟。','Ah, let it go. Two more minutes, then.'],
     ['茶给你续起了，下回早点来哈。','Your tea’s topped up. Come by earlier next time.']
   ],[
     ['今天又走那么多路，歇一哈。','Another long walk? Take a break.'],
     ['我就从茶馆走到你这儿。','I only walked over from the teahouse.'],
     ['那是嘴巴走累了嘛，右边来咯。','All that talking must be tiring! Right side now.'],
     ['你才是，这手没停过，嘴也没停过。','Look who’s talking. Never a pause between strokes!'],
     ['这才叫摆龙门阵噻。好了，慢走哈。','That’s how we chat in Chengdu. See you next time!']
   ]
 ];
 const marks=[.32,4.48,9.18,13,17.6];
 const strokes=[1.73,2.01,2.29,3.62,3.94,5.33,5.62,5.95,7.66,7.94,8.26];
 function latest(times,t){
   for(let i=times.length-1;i>=0;i--)if(t>=times[i])return i;
   return -1
 }
 const active=new Set();
 function stop(){
   for(const src of active)src.stop();
   active.clear()
 }
 function brush(side,i){
   if(!ac||!master||!noiseBuffer||!playSoundNow()||ac.state!=='running'||document.hidden)return;
   const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
   const pan=ac.createStereoPanner?.(),t=ac.currentTime,d=.174+(i%3)*.026;
   src.buffer=noiseBuffer;src.playbackRate.value=.89+.08*(i%4);
   filter.type='bandpass';filter.Q.value=.84;
   filter.frequency.setValueAtTime(1940+(i%4)*332,t);
   filter.frequency.exponentialRampToValueAtTime(930+(i%3)*212,t+d);
   gain.gain.setValueAtTime(0,t);
   gain.gain.linearRampToValueAtTime(.151-(i%3)*.017,t+.033);
   gain.gain.exponentialRampToValueAtTime(.0001,t+d);
   src.connect(filter);filter.connect(gain);
   if(pan){pan.pan.value=-side*.92;gain.connect(pan);pan.connect(master)}
   else gain.connect(master);
   active.add(src);
   src.onended=()=>{active.delete(src);src.disconnect();filter.disconnect();gain.disconnect();pan?.disconnect()};
   src.start(t,.113*(i%11));src.stop(t+d+.012)
 }
 function stroke(age){
   const side=age<10.1?1:-1,t=age-(side===1?0:10.64);
   const i=latest(strokes,t),dt=i<0?0:t-strokes[i];
   const touch=clamp(min(t-.67,9.51-t)*1.54);
   return {side,touch,i,brush:i>=0&&dt<.25?sin(dt*PI*4):0}
 }
 function clear(p){
   if(!p.chat)return;
   p.chat.host.dead=p.chat.customer.dead=true;
   if(p.chat.mine)stop();
   p.chat=null
 }
 function speak(p,seat){
   const t=seat.elapsed;
   if(p.chat?.start!==seat.start){
     clear(p);
     const list=seat.guest?bystanders:lines;
     // A friend arriving mid-conversation should hear the same punchline.
     // Room starts are milliseconds and may fall on a fixed tick boundary.
     if(Online.active)p.variant=floor(seat.start/1000);
     else if(p.lastStart!==seat.start){
       p.lastStart=seat.start;p.variant=p.count++
     }
     p.chat={start:seat.start,host:{},customer:{courtSit:true},mine:seat.mine,index:-1,
       script:list[(p.variant+p.id-1870)%list.length]}
   }
   const q=p.chat;
   Object.assign(q.host,{x:p.host.x,y:p.host.y,z:p.host.z});
   Object.assign(q.customer,{x:p.x,y:p.base-.235,z:p.z-.53*p.c});
   const i=latest(marks,t);
   if(i>=0&&i!==q.index){
     const guest=seat.guest&&i%2;
     if(CityLife.encounter(guest?q.customer:q.host,q.script[i]))q.index=i
   }
   if(!q.mine)return;
   const tip=stroke(t),mark=tip.side*100+tip.i;
   if(tip.i>=0&&q.last!==mark){
     q.last=mark;
     if(tip.brush>0)brush(tip.side,tip.i)
   }
 }
 return {stroke,speak,clear,stop}
})();
