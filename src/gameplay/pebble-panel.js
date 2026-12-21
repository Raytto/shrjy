// The stage is the touch target. Only the help and action bars are DOM;
// rocks, fingers, cues, and contact all share the world camera.
function pebblePanel(s){
 const en=!!window.parkLanguage.en,lang=(cn,eng)=>en?eng:cn;
 const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
 const flip=svg('M4 4v6h6M4 10a8.4 8.4 0 1 1 .9 6'),close=svg('M6 6 18 18M6 18 18 6');
 const pile=svg('M3 15 6 12 10 12 13 16 11 20 5 20 3 18ZM13 16 16 13 20 13 22 17 20 20 11 20M8 7 10 4 14 4 16 7 15 10 9 10Z');
 openSheet('pebble','<section id="pbStage" translate="no" aria-label="'+lang('抓石子','Pebble catch')+'">'+
  '<header><div id="pbBadge">'+pile+'<strong>'+lang('抓石子','Pebble catch')+'</strong><span><b id="pbCount">0</b> / 8</span><div id="pbProgress">'+'<i></i>'.repeat(8)+'</div></div>'+
  '<div id="pbTools"><button id="pbReset" aria-label="'+lang('重玩','Restart')+'">'+flip+'<span>'+lang('重玩','Restart')+'</span><kbd>R</kbd></button>'+
  '<button id="pbExit" aria-label="'+lang('退出','Leave')+'">'+close+'<span>'+lang('退出','Leave')+'</span><kbd>Esc</kbd></button></div></header>'+
  '<aside id="pbVoice" hidden></aside><div id="pbMessage" role="status"><strong></strong><small></small></div>'+
  '<div id="pbFlick" hidden aria-hidden="true">'+svg('M4 12 12 4 20 12M4 20 12 12 20 20')+'<span></span></div>'+
  '<div id="pbTime" hidden><div><i></i></div><b></b></div>'+
  '<div id="pbPad" hidden><i></i><span>'+lang('滑动移手','Slide to steer')+'</span></div>'+
  '<footer><div id="pbCue"></div><button id="pbAction"><span></span><kbd></kbd></button></footer></section>');
 const el=$('pbStage'),badge=$('pbCount'),dots=Array.from($('pbProgress').children),
   message=$('pbMessage'),cue=$('pbCue'),button=$('pbAction'),clock=$('pbTime'),
   pad=$('pbPad'),voice=$('pbVoice'),reset=$('pbReset');
 const write=(e,t)=>{if(e.textContent!==t)e.textContent=t};
 const pressedNow=()=>Online.userInput();
 $('pbExit').onclick=leave;reset.onclick=restart;
 button.onclick=()=>{pressedNow();action()};
 let drag=null,stick=null,swipe=null;
 const flick=$('pbFlick');
 const canThrow=q=>q.held.length&&!q.drops.length&&(q.phase==='ready'||q.phase==='result'&&q.time>=.45);
 // Accept a short, deliberately upward stroke, with or without a mouse
 // button. Never reuse the movement that caught the previous stone.
 function flickUp(e,begin=false){
   const q=s.rules;
   if(!canThrow(q)||e.target.closest('button')||e.isPrimary===false||e.buttons>1){swipe=null;return false}
   const x=e.clientX,y=e.clientY,t=e.timeStamp,id=e.pointerId;
   if(begin||!swipe||swipe.id!==id||swipe.q!==q||swipe.phase!==q.phase||
      t-swipe.t>210||t<swipe.t||y>swipe.y){
     swipe={x,y,t,id,q,phase:q.phase};return false
   }
   const up=swipe.y-y,across=abs(swipe.x-x),span=clamp(H*.102,38,88);
   if(across>span&&across>up){swipe={x,y,t,id,q,phase:q.phase};return false}
   if(up<span||up<1.45*across||up*205<span*(t-swipe.t))return false;
   swipe=null;drag=null;pressedNow();action();return true
 }
 function select(e,move=false){
   const q=s.rules,at=s.view.point(e.clientX,e.clientY,q.phase==='catch'?.007:.018);
   if(!move&&(q.phase==='choose'||q.phase==='seek'||q.phase==='windup')&&q.target==null){
     let best=null,nearest=max(e.pointerType==='touch'?25:16,H*.044);
     for(const p of P.available(q)){
       const pt=s.view.pixel(p),d=hypot(pt.x-e.clientX,pt.y-e.clientY);
       if(d<nearest){nearest=d;best=p}
     }
     if(best){P.pick(q,best.id);return}
   }
   if(q.phase==='catch'||q.phase==='seek'||q.phase==='choose')P.aim(q,at.x,at.z)
 }
 el.oncontextmenu=e=>e.preventDefault();
 el.onpointerdown=e=>{
   if(e.button||e.target.closest('button'))return;
   e.preventDefault();pressedNow();
   const id=e.pointerId;
   if(e.target.closest('#pbPad')){
     const r=pad.getBoundingClientRect();stick={id,x:r.left+r.width/2,y:r.top+r.height/2,r:r.width*.35};
     steer(e)
   }else if(!drag){drag={id,x:e.clientX,y:e.clientY};flickUp(e,true);select(e)}
   try{el.setPointerCapture(id)}catch{}
 };
 function steer(e){
   const v=stick,dx=(e.clientX-v.x)/v.r,dz=(e.clientY-v.y)/v.r,n=max(1,hypot(dx,dz));
   s.stick={x:dx/n,z:dz/n};
   pad.firstElementChild.style.transform='translate('+(s.stick.x*v.r)+'px,'+(s.stick.z*v.r)+'px)'
 }
 el.onpointermove=e=>{
   if(stick?.id===e.pointerId){steer(e);return}
   if((drag?.id===e.pointerId||!drag&&e.pointerType==='mouse')&&flickUp(e))return;
   if(drag?.id===e.pointerId){
     if(hypot(drag.x-e.clientX,drag.y-e.clientY)>3)select(e,true);
     return
   }
   if(e.pointerType==='mouse'&&!e.target.closest('button')&&P.inFlight(s.rules))select(e,true)
 };
 el.onpointercancel=el.onlostpointercapture=el.onpointerup=e=>{
   if(drag?.id===e.pointerId){
     if(e.type==='pointerup')flickUp(e);
     drag=null
   }
   if(swipe?.id===e.pointerId)swipe=null;
   if(stick?.id===e.pointerId){stick=s.stick=null;pad.firstElementChild.style.transform=''}
 };
 el.onpointerleave=()=>{if(!drag)swipe=null};
 function releaseInput(){
   drag=stick=swipe=s.stick=null;
   pad.firstElementChild.style.transform=''
 }
 function say(text){
    if(!text)return;
    write(voice,'“'+text+'”');s.voiceUntil=s.clock+2.25
 }
 function paint(){
   const q=s.rules,phase=q.phase,flight=P.inFlight(q),n=q.held.length+(q.scooped!=null||phase==='windup'?1:0);
   write(reset.lastElementChild,padActive?'Y':'R');
   write($('pbExit').lastElementChild,padActive?'B':'Esc');
   reset.lastElementChild.hidden=$('pbExit').lastElementChild.hidden=!padActive&&(touchUI||W<780);
   if(el.dataset.phase!==phase)el.dataset.phase=phase;
   write(badge,''+n);
   const arm=!!canThrow(q);
   if(!arm)swipe=null;
   flick.hidden=!arm||padActive;
   if(!flick.hidden)write(flick.lastElementChild,touchUI?lang('上划抛出','Swipe up'):lang('鼠标上滑','Flick up'));
   dots.forEach((e,i)=>{
     const cls=i<n?'full':i===n&&q.air?'air':'';
     if(e.className!==cls)e.className=cls
   });
   let lead='',note='',help='',act='',key=padActive?'A':touchUI?'':'Space';
   const dragHint=padActive?lang('左摇杆移手','Steer with left stick'):touchUI?lang('滑动移手，或点落点','Slide or tap to move'):lang('移动鼠标或用 WASD','Move with mouse or WASD');
   const tapHint=padActive?lang('按 A 捡石子','A to scoop'):touchUI?lang('点任意石子','Tap any stone'):lang('点石子或按空格','Click a stone or press Space');
   switch(phase){
    case 'kneel':lead=lang('先蹲下来','Get low');break;
    case 'choose':
      lead=lang('先捡一颗','Pick one up');note=lang('跟着光圈试一次，也可以自选','Try the glowing one or choose another');
      help=tapHint;act=lang('捡一颗','Pick up');break;
    case 'ready':
      lead=lang('抛起来，再捡一颗','Toss it and grab another');
      note=lang('接住抛出的那颗，两颗都归你','Catch the tossed one to keep both');
      help=padActive?lang('按 A 抛出','Press A to toss'):touchUI?lang('上划或点按钮抛出','Swipe up or tap Toss'):lang('快速上滑鼠标或按空格','Flick mouse up or press Space');act=lang('抛石子','Toss');break;
    case 'windup':
    case 'seek':lead=lang('快捡一颗！','Grab one!');help=tapHint;act=lang('捡石子','Scoop');break;
    case 'catch':
      lead=lang('移手接住！','Move to catch!');help=dragHint;
      note=lang('用青圈套住金圈','Match the two rings');
      if(q.air.duration-q.air.elapsed<.36&&P.gap(q.hand,q.air)<=P.reach(q.heldAtThrow))lead=lang('稳住！','Hold it!');
      break;
    case 'result':
      lead=q.success?lang('Yes，接到了！再来！','Yes! Got it! Again!'):q.miss?lang('没接住，再来！','Missed it! Try again'):lang('接住了，下次记得先捡一颗','Caught it. Scoop one too!');
      note=q.slips?lang('滑掉 '+q.slips+' 颗，手里还有 '+n+' 颗',q.slips+' slipped out · '+n+' in hand'):
        lang('手里有 '+n+' 颗',n+' in hand');
      help=n>=5?lang('手里的石子越多，移手越慢','More stones make the hand slower'):n&&!padActive?lang('往上滑，再抛一颗','Flick up to toss again'):dragHint;
      act=n?lang('再抛一颗','Toss again'):lang('再来','Try again');break;
    case 'won':
      lead=lang('抓齐八颗，无敌了！','Eight in hand! Unstoppable!');
      note=lang('用了 '+q.tries+' 抛，一颗不少',q.tries+' throws · all eight in hand');
      act=lang('再玩一局','Play again');break
   }
   write(message.firstElementChild,lead);write(message.lastElementChild,note);
   message.lastElementChild.hidden=!note;
   write(cue,help);cue.hidden=!help;
   button.hidden=!act;button.disabled=q.target!=null||!!q.drops.length||phase==='result'&&q.time<.45;
   write(button.firstElementChild,act);write(button.lastElementChild,key);button.lastElementChild.hidden=!key;
   pad.hidden=!touchUI||!flight;
   clock.hidden=!flight;
   if(flight){
     const b=q.air,t=max(0,b.duration-b.elapsed);
     clock.firstElementChild.firstElementChild.style.transform='scaleX('+t/b.duration+')';
     write(clock.lastElementChild,t.toFixed(1)+' s')
   }
   voice.hidden=!(s.clock<s.voiceUntil)||flight||phase==='windup';
   reset.hidden=phase==='kneel'||phase==='won'
 }
 return {paint,say,releaseInput}
}
