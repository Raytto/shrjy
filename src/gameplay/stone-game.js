// Fishing and skipping stones share the bank chosen by Angling.near.
// Only the desktop hints follow the current scene's key assignments.
const Skipping=(()=>{
 const lang=(zh,en)=>window.parkLanguage.en?en:zh;
 const mark='<svg viewBox="0 0 32 24" aria-hidden="true"><ellipse cx="15" cy="18" rx="13" ry="4"/><path d="M9 17q6 3 12 0M4 13Q13-6 19 12Q25 4 30 12"/><ellipse cx="18.5" cy="12" rx="3" ry="1.7" fill="currentColor"/></svg>';
 const pole='<svg viewBox="0 0 32 24" aria-hidden="true"><path d="M3 22 18 3 25 3 25 15q0 7-6 4l-1-4 3 1M18 3 12 5 4 13"/><circle cx="10" cy="16" r="3"/></svg>';
 let choices=null,view='',best=0,owner=null;
 function sceneKeys(add,ctx){
   if(ctx.stop?.kind!=='fish'||!ctx.guard||ctx.guard.ended||ctx.guard.awaitStart||ctx.vehicle||
      gate||paused||hudPause||Online.arena)return;
   // The aim point is re-created as the tide or view changes.
   add('skip-stone',26,e=>!e.repeat&&ctx.guard===guard&&enter(),'skip-stone',null,lang('打水漂','Skip stones'))
 }
 function shortcut(id,fallback,pad){
   if(padActive)return pad;
   if(touchUI)return '';
   return typeof SceneKeys==='undefined'?fallback:SceneKeys.label(id,fallback)
 }
 function offer(p){
   if(!p||p.kind!=='fish'||gate||paused||Online.arena||!guard||guard.ended||guard.awaitStart){
     if(choices&&!choices.hidden)choices.hidden=true;
     return false
   }
   if(!choices){
     choices=document.createElement('div');choices.id='shoreChoices';choices.setAttribute('translate','no');
     $('battle').append(choices);
     choices.addEventListener('click',e=>{
       const b=e.target.closest('button');if(!b||gate||nearestStop()?.kind!=='fish')return;
       if(typeof SceneKeys!=='undefined'&&SceneKeys.enabled?.()){
         const id=b.id==='shoreBoat'?'ride':b.id==='shoreFish'?'main':'skip-stone';
         return SceneKeys.invoke(id)
       }
       bootSound();
       if(b.id==='shoreBoat'){
         const c=boardingTarget();
         if(!vehicle&&c?.parkId&&!c.dead)board(c);
         return
       }
       if(b.id==='shoreFish')start();else enter()
     })
   }
   const c=nearCar?.parkId&&boardingTarget(),raft=c?.parkId&&!c.dead?c.jinjiang:'';
   const fish=shortcut('main','E','→'),skip=shortcut('skip-stone','F','L3 + →');
   const ride=raft?shortcut('ride','R','Y'):'';
   const mode=[window.parkLanguage.en,raft,fish,skip,ride].join('|');
   if(view!==mode){
     view=mode;
     const hot=key=>key?'<kbd>'+key+'</kbd>':'';
     choices.innerHTML='<button type="button" id="shoreFish">'+pole+lang('钓鱼','Fish')+hot(fish)+'</button>'+
       '<button type="button" id="shoreSkip">'+mark+lang('打水漂','Skip stones')+hot(skip)+'</button>'+
       (raft?'<button type="button" id="shoreBoat">'+(raft==='raft'?lang('上木筏','Raft'):lang('上船','Rowboat'))+hot(ride)+'</button>':'')
   }
   choices.hidden=false;
   return true
 }
 function hud(){
   return '<div id="stoneHud" translate="no"><div class="stoneTop">'+
     '<div class="stoneBadge">'+mark+'<b>'+lang('打水漂','Stone skipping')+'</b></div>'+
     '<div class="stoneScore" aria-live="off"><b id="stoneCount"></b><span>'+lang('跳','skips')+'</span><i></i><b id="stoneDistance"></b><span>m</span></div>'+
     '<button id="stoneBack" type="button"></button></div>'+
     '<div class="stonePanel"><div id="stoneSummary" role="status" hidden></div>'+
     '<div id="stoneMeter"><div class="stonePebble"><i></i></div><div class="stoneScale">'+
     '<div class="stoneAxis"><b></b></div><div class="stoneTicks"><span>2°</span><span>27°</span><span>52°</span></div></div>'+
     '<strong id="stoneAngle"></strong></div>'+
     '<div id="stoneHow"></div><div class="stoneButtons"><button type="button" id="stoneLook" hidden></button>'+
     '<button type="button" id="stoneHold"></button></div></div></div>'
 }
 function holdLabel(){
   return padActive?lang('按住 A 或 RT','Hold A or RT'):touchUI?lang('按住调角度','Hold to tilt'):lang('按住鼠标或空格','Hold mouse or Space')
 }
 function label(el,value){if(el.textContent!==value)el.textContent=value}
 function refresh(s){
   const b=s.ball,done=s.phase==='done',ready=s.phase==='ready';
   const held=s.holder!==null,fan=done&&!s.farewell&&spectator();
   const turn=s.look,score=b?.count||0;
   label($('stoneBack'),(s.farewell?lang('跳过','Skip'):lang('退出','Exit'))+(padActive?'  B':touchUI?'  ×':'  Esc'));
   label($('stoneCount'),''+score);
   label($('stoneDistance'),(b?.distance||0).toFixed(1));
   const meter=$('stoneMeter');
   meter.hidden=!ready;
   if(ready){
     meter.style.setProperty('--angle',s.angle.toFixed(1)+'deg');
     meter.style.setProperty('--position',((s.angle-2)*2).toFixed(2)+'%');
     label($('stoneAngle'),round(s.angle)+'°')
   }
   const look=$('stoneLook'),btn=$('stoneHold');
   look.hidden=!fan;
   if(fan)label(look,(turn?lang('看水面','Water'):lang('看岸边','Crowd'))+(padActive?'  X':touchUI?'':'  V'));
   btn.hidden=!!s.farewell||!ready&&!done;
   if(!btn.hidden){
     label(btn,done?lang('再来一颗','Try again')+(padActive?'  A':touchUI?'':'  ↵'):
       held?lang('松手扔出','Release to throw'):holdLabel());
     btn.classList.toggle('held',held)
   }
   $('stoneSummary').hidden=!done;
   if(done){
     const title=b.stop==='blocked'?lang('碰到护栏了','Clipped the railing'):
       score>=3?lang('漂亮，连跳 '+score+' 次！',score+' skips!'):
       b.stop==='bank'?lang('到岸了！','Reached the bank!'):
       score?lang('再贴水一点','Try a flatter angle'):lang('扑通！','Plop!');
     label($('stoneSummary'),title)
   }
   const h=$('stoneHow');
   h.hidden=!ready&&!done;
   if(ready)label(h,held?lang('石片来回倾斜，松开就扔','Release when the stone is nearly flat'):
     lang('让石片斜贴水面，连跳 3 次听喝彩','Skim the surface. Three skips earn a cheer.'));
   if(done)label(h,lang('出手 ','Tilt ')+round(s.angle)+'°　·　'+lang('本次最佳 ','Best here ')+best+lang(' 跳',' skips'))
 }
 function enter(){
   if(gate||paused||hudPause||Online.arena||guard?.awaitStart||!guard||nearestStop()?.kind!=='fish')return false;
   memo=null;
   const target=shore();if(!target)return false;
   const {X,Z}=target,{x,z,y}=player;
   const water=d=>open(x+X*d,z+Z*d);
   const solid=(d,h)=>!!obAt(x+X*d,h-.026,z+Z*d,.08,.093,.028);
   const track=StoneFlight.lane(target.d,y,water,solid);
   if(!track)return false;
   bootSound();offer(null);
   document.body.classList.add('casting');
   openSheet('angling',hud());
   const s={target,track,clock:0,turn:0,look:false,throws:0};
   game={stone:s};owner=guard;best=0;
   CityLife.stoneFans.ready(target,surface);
   bind(s);ready(s);display(.016);
   return true
 }
 function ready(s){
   if(s.farewell)return;
   CityLife.stoneFans.quiet();
   Object.assign(s,{phase:'ready',holder:null,since:0,angle:StoneFlight.dial(0),ball:null,cheered:false,
      splashes:[],look:false,manual:false,turn:0});
   refresh(s)
 }
 function press(s,who){
   if(s.holder!==null)return;
   if(s.phase==='done')ready(s);
   if(s.phase!=='ready')return;
   bootSound();s.holder=who;s.heldAt=s.clock;refresh(s)
 }
 function cancel(s){
   if(s.holder===null)return;
   s.holder=null;s.angle=StoneFlight.dial(0);
   if($('stoneHud'))refresh(s)
 }
 function release(s,who){
   if(who!==s.holder||s.phase!=='ready')return;
   s.holder=null;s.releaseAt=s.clock;
   s.phase='flick';s.since=0;s.throws++;
   if(playSoundNow())hiss(512,2568,.19,.224);
   refresh(s)
 }
 function turn(s){
   if(s.phase!=='done'||s.farewell||!spectator())return;
   s.manual=true;s.look=!s.look;refresh(s)
 }
 function spectator(){
   const n=CityLife.stoneFans.person();
   return n&&!n.dead&&!n.pooled&&!n.down&&!n.panic&&!n.captured&&abs(n.y-player.y)<1.5&&
     (n.x-player.x)**2+(n.z-player.z)**2<7.3**2?n:null
 }
 // Never interrupt a series. A voluntary exit after a throw may show the
 // neighbour once. A second Back skips it, and forced exits remain immediate.
 function finishRound(s){
   if(s.phase!=='done'||s.manual||s.farewell||!spectator()||document.hidden||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return exit();
   s.look=true;s.farewell=s.clock;refresh(s)
 }
 function bind(s){
   $('stoneBack').onclick=()=>finishRound(s);
   $('stoneLook').onclick=()=>turn(s);
   const hud=$('stoneHud');
   hud.onpointerdown=e=>{
     if(s.farewell||e.button!==0||s.holder!==null||e.target.closest('#stoneBack,#stoneLook'))return;
     if(s.phase==='done'&&!e.target.closest('#stoneHold'))return;
     if(!['ready','done'].includes(s.phase))return;
     e.preventDefault();
     if(e.isTrusted)try{hud.setPointerCapture(e.pointerId)}catch{}
     if(s.phase==='done'){ready(s);return}
     press(s,e.pointerId)
   };
   hud.onpointerup=e=>release(s,e.pointerId);
   hud.onpointercancel=hud.onlostpointercapture=e=>{if(s.holder===e.pointerId)cancel(s)};
   $('stoneHold').onclick=e=>{if(!e.detail&&s.phase==='done')ready(s)}
 }
 function key(s,e,k){
   if(k==='Tab')return true;
   if(k==='Enter'&&['stoneBack','stoneLook'].includes(e.target?.id))return true;
   e.preventDefault();if(e.repeat)return true;
   if(k==='Escape')finishRound(s);
   else if(k==='KeyV'||k==='ArrowLeft'||k==='ArrowRight')turn(s);
   else if(k==='KeyO')audioToggle();
   else if(k==='Enter'&&s.phase==='done')ready(s);
   else if(k==='Space'||k==='Enter')press(s,k);
   return true
 }
 function pad({h,tap}){
   const s=game?.stone;if(!s)return false;
   if(tap(1)||tap(9)){finishRound(s);return true}
   if(tap(2)||tap(14)||tap(15))turn(s);
   if(tap(0)&&s.phase==='done')ready(s);
   else if(tap(0)||tap(7))press(s,'pad');
   if(!h(0)&&!h(7))release(s,'pad');
   return true
 }
 function impact(s,m){
   StoneView.impact(s,m);
   if(playSoundNow()){
     const f=375+54*m.count;
     tone(f,f*1.91,.114,.119,'sine');
     hiss(m.skim?2680:1260,455,m.skim?.212:.38,m.skim?.258:.398)
   }
   if(m.skim&&m.count===3&&!s.cheered){
     s.cheered=true;CityLife.stoneFans.cheer();
     if(playSoundNow())BottleFlip.applaud(s.throws)
   }
 }
 function step(s,t){
   if(guard!==owner||guard?.ended||Online.active&&Online.me&&!Online.me.hp){exit();return}
   s.since+=t;s.clock+=t;
   if(s.phase==='ready'&&s.holder!==null)s.angle=StoneFlight.dial(s.clock-s.heldAt);
   if(s.phase==='flick'&&s.since>=.124){
     s.ball=StoneFlight.toss(s.track,s.angle);
     s.since-=.124;s.phase='air'
   }
   if(s.phase==='air'){
     const b=s.ball,n=b.hits.length;
     // Mild slow motion for legible contact. Never alter the simulated arcs.
     StoneFlight.tick(b,t*.73);
     for(let j=n;j<b.hits.length;j++)impact(s,b.hits[j]);
     if(b.stop){
       s.phase='done';s.since=0;best=max(best,b.count);
       if(b.stop!=='sink'&&playSoundNow())tone(268,121,.129,.096,'triangle')
     }
   }
   if(s.phase==='done'){
     if(s.farewell&&(!spectator()||s.clock-s.farewell>=.98)){exit();return}
     if(s.look&&!spectator())s.look=false;
     s.turn=clamp(s.turn+(s.look?1:-1)*t/.59)
   }
   refresh(s)
 }
 function clear(){
   CityLife.stoneFans.clear();owner=null;best=0
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&game?.stone)cancel(game.stone)});
 return {enter,step,offer,pad,key,cancel,release,clear,finishRound,sceneKeys,offered:()=>!!choices&&!choices.hidden}
})();
