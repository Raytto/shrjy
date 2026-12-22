function padOptions(){
 const {look,dead,invert,feedback}=Controller.settings;
 return '<button type="button" id="padConfig" aria-expanded="'+padActive+'" aria-controls="padOptions">手柄设置</button>'+
  '<div id="padOptions"'+(padActive?'':' hidden')+'>'+
  '<label class="sensitivity"><span>镜头灵敏度　<b id="padLookValue">'+look.toFixed(1)+' ×</b></span><input id="padLook" type="range" min=".4" max="2.1" step=".1" value="'+look+'"></label>'+
  '<label class="sensitivity"><span>摇杆死区　<b id="padDeadValue">'+round(dead*100)+'%</b></span><input id="padDead" type="range" min="6" max="36" step="2" value="'+round(dead*100)+'"></label>'+
  '<button type="button" id="padInvert" aria-pressed="'+invert+'">反转镜头上下方向　'+(invert?'开':'关')+'</button>'+
  '<button type="button" id="padFeedback" aria-pressed="'+feedback+'">驾驶振动　'+(feedback?'开':'关')+'</button>'+
  '<p>'+(window.parkDesktop?(window.parkLanguage.en?'Increase the dead zone if your character drifts.':'松开摇杆后角色仍会移动时，可调高死区。'):'松开摇杆后角色仍会移动时，可调高死区。本次设置在关闭或刷新页面前有效。')+'</p></div>'
}
function bindPadOptions(){
 const prefs=Controller.settings;
 $('padConfig').onclick=e=>{
    const panel=$('padOptions');
    panel.hidden=!panel.hidden;
    e.currentTarget.setAttribute('aria-expanded',!panel.hidden);
    if(!panel.hidden)panel.scrollIntoView({block:'nearest'})
 };
 $('padLook').oninput=e=>{
    prefs.look=Number(e.target.value);
    $('padLookValue').textContent=prefs.look.toFixed(1)+' ×'
 };
 $('padDead').oninput=e=>{
    prefs.dead=Number(e.target.value)/100;
    $('padDeadValue').textContent=e.target.value+'%'
 };
 $('padFeedback').onclick=e=>{
    prefs.feedback=!prefs.feedback;
    e.currentTarget.setAttribute('aria-pressed',prefs.feedback);
    e.currentTarget.textContent='驾驶振动　'+(prefs.feedback?'开':'关')
 };
 $('padInvert').onclick=e=>{
    prefs.invert=!prefs.invert;
    e.currentTarget.setAttribute('aria-pressed',prefs.invert);
    e.currentTarget.textContent='反转镜头上下方向　'+(prefs.invert?'开':'关')
 }
}
// This editor owns a draft only. A released scroll, a tab switch or a
// cancelled pointer must never move the game clock.
const PhoneClock=(()=>{
 const available=()=>!Online.active&&!Online.arena&&typeof SoloClock!=='undefined'&&SoloClock.available();
 const digits=v=>String(v).padStart(2,'0');
 const time=v=>digits(Math.floor(v/60))+':'+digits(v%60);
 const text=(zh,en)=>window.parkLanguage.en?en:zh;
 function markup(){
   if(!available())return '';
   const column=(name,limit)=>'<div id="soloClock'+name+'" role="spinbutton" tabindex="0" aria-valuemin="0" aria-valuemax="'+(limit-1)+'" aria-describedby="soloClockPreview"></div>';
   return '<div id="soloClock" translate="no">'+
     '<button type="button" id="soloClockOpen" aria-expanded="false" aria-controls="soloClockPanel"><span></span><b id="soloClockValue"></b></button>'+
     '<div id="soloClockPanel" hidden><div class="clockWheels">'+column('Hour',24)+'<b aria-hidden="true">:</b>'+column('Minute',60)+'</div>'+
     '<div id="soloClockPreview" role="status"></div><div class="clockActions">'+
     '<button type="button" id="soloClockCancel" class="onBtn"></button><button type="button" id="soloClockApply" class="onBtn primary" disabled></button></div></div></div>'
 }
 function wheel(el,count,change){
   // Keep copies on either side of the selection for continuous scrolling
   // past midnight. Only the spinbutton value is read by assistive tech.
   let index=count,step=0,drag=null;
   function set(n,scroll=true){
     const previous=index;
     if(drag)n=Math.max(0,Math.min(n,3*count-1));
     if(!drag&&(n<3||n>=3*count-3)){n=count+(n%count+count)%count;scroll=true}
     index=n;
     el.children[previous]?.classList.remove('selected');
     el.children[n].classList.add('selected');
     el.setAttribute('aria-valuenow',n%count);
     el.setAttribute('aria-valuetext',digits(n%count));
     if(scroll)el.scrollTop=n*step;
     if(previous%count!==n%count)change()
   }
   function align(){
     if(!el.firstElementChild)return;
     const height=el.firstElementChild.offsetHeight;
     if(height&&height!==step){step=height;set(index)}
   }
   function show(value){
     if(!el.children.length)el.innerHTML=Array.from({length:count*3},(_,i)=>
       '<span aria-hidden="true">'+digits(i%count)+'</span>').join('');
     drag=null;el.classList.remove('dragging');
     step=el.firstElementChild.offsetHeight;
     set(count+value)
   }
   el.onscroll=()=>{
     if(!step||!el.firstElementChild?.offsetHeight)return;
     align();
     const n=Math.round(el.scrollTop/step);
     if(n!==index)set(n,false)
   };
   el.addEventListener('wheel',e=>{
     if(drag||!e.deltaY||e.ctrlKey)return;
     e.preventDefault();e.stopPropagation();
     set(index+Math.sign(e.deltaY))
   },{passive:false});
   el.onpointerdown=e=>{
     if(drag||e.button!==0||e.isPrimary===false||!step)return;
     e.preventDefault();el.focus({preventScroll:true});
     drag={id:e.pointerId,y:e.clientY,top:el.scrollTop,moved:false};
     el.classList.add('dragging');
     if(el.hasPointerCapture?.(e.pointerId)===false){
       try{el.setPointerCapture(e.pointerId)}catch{}
     }
   };
   el.onpointermove=e=>{
     if(!drag||e.pointerId!==drag.id)return;
     const d=drag.y-e.clientY;
     if(!drag.moved&&Math.abs(d)<4)return;
     drag.moved=true;el.scrollTop=drag.top+d;
     el.onscroll()
   };
   el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
     if(!drag||e.pointerId!==drag.id)return;
     const rect=el.getBoundingClientRect();
     const tap=!drag.moved&&e.type==='pointerup'&&Math.abs(drag.y-e.clientY)<4,old=drag;
     drag=null;el.classList.remove('dragging');
     if(tap)set(index+Math.round((e.clientY-rect.top-rect.height/2)/step));
     else set(Math.round((e.type==='pointercancel'?old.top:el.scrollTop)/step))
   };
   el.onkeydown=e=>{
     if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
     const n={ArrowUp:index-1,ArrowDown:index+1,PageUp:index-5,PageDown:index+5,Home:count,End:2*count-1}[e.key||e.code];
     if(!Number.isInteger(n))return;
     e.preventDefault();e.stopPropagation();set(n)
   };
   return {show,align,value:()=>index%count}
 }
 function bind(){
   const box=$('soloClock');
   if(!box)return;
   const open=$('soloClockOpen'),value=$('soloClockValue'),panel=$('soloClockPanel');
   const hint=$('soloClockPreview'),apply=$('soloClockApply'),cancel=$('soloClockCancel');
   const hh=$('soloClockHour'),mm=$('soloClockMinute');
   let en,loading=false,edited=false,saved=null,failed=false,pressDay;
   const change=()=>{if(!loading&&!panel.hidden){edited=true;failed=false;refresh()}};
   const hours=wheel(hh,24,change),minutes=wheel(mm,60,change);
   const target=()=>hours.value()*60+minutes.value();
   function refresh(){
     if(!box.isConnected||gate!=='phone')return;
     const ok=available();
     if(!ok){
       box.hidden=panel.hidden=apply.disabled=true;
       open.setAttribute('aria-expanded',false);
       return
     }
     if(box.hidden)box.hidden=false;
     const now=SoloClock.minute();
     if(en!==window.parkLanguage.en){
       en=window.parkLanguage.en;
       open.firstElementChild.textContent=text('快进时间','Fast-forward');
       hh.setAttribute('aria-label',text('小时','Hour'));
       mm.setAttribute('aria-label',text('分钟','Minute'));
       apply.textContent=text('确认快进','Confirm');
       cancel.textContent=text('取消','Cancel')
     }
     const label=saved===null?time(now):text('已设 ','Set ')+time(saved);
     if(value.textContent!==label)value.textContent=label;
     if(panel.hidden)return;
     const t=target();
     // An unchanged draft stays inert even if the simulation continues.
     // Reaching the exact target also disarms it until the next edit.
     if(t===now)edited=false;
     const day=!edited?'now':t<now?'tomorrow':'today';
     const line=failed?text('暂时无法快进','Time unavailable'):
       !edited?text('滚动选择时间','Scroll to choose a time'):
       (day==='tomorrow'?text('次日 ','Tomorrow '):text('今天 ','Today '))+time(t);
     if(hint.textContent!==line)hint.textContent=line;
     const state=failed?'unavailable':day;
     if(hint.dataset.day!==state)hint.dataset.day=state;
     if(apply.disabled===edited)apply.disabled=!edited;
     return day
   }
   function close(){
     panel.hidden=true;open.setAttribute('aria-expanded',false);pressDay=null;
     refresh();open.focus({preventScroll:true});open.scrollIntoView({block:'nearest'})
   }
   open.onclick=()=>{
     if(!panel.hidden)return close();
     if(!available())return;
     const now=SoloClock.minute();
     saved=null;edited=failed=false;loading=true;
     open.setAttribute('aria-expanded',true);panel.hidden=false;
     hours.show(Math.floor(now/60));minutes.show(now%60);
     loading=false;refresh();
     panel.scrollIntoView({block:'nearest'});
     if(!touchUI&&!padActive)hh.focus({preventScroll:true})
   };
   cancel.onclick=close;
   apply.onpointerdown=()=>{pressDay=hint.dataset.day};
   apply.onpointercancel=()=>{pressDay=null};
   apply.onclick=()=>{
     if(panel.hidden||apply.disabled)return;
     const before=pressDay||hint.dataset.day;
     pressDay=null;
     const day=refresh();
     if(!day||day==='now'||day==='tomorrow'&&before!=='tomorrow'&&before!=='unavailable')return;
     const t=target();
     if(!SoloClock.advance(t)){failed=true;refresh();return}
     const part='sun'+skyPart(t/60);
     for(const b of $('phoneSettings')?.querySelectorAll('.sunChoices [aria-pressed]')||[])
       b.setAttribute('aria-pressed',b.dataset.go===part);
     saved=t;close()
   };
   panel.onkeydown=e=>{
     if(e.target!==hh&&e.target!==mm)return;
     const key=e.key||e.code;
     if(key==='ArrowLeft'||key==='ArrowRight'){
       e.preventDefault();(key==='ArrowLeft'?hh:mm).focus({preventScroll:true})
     }else if((key==='Enter'||key==='NumpadEnter')&&!e.repeat){e.preventDefault();apply.click()}
   };
   function tick(){
     if(!box.isConnected||gate!=='phone')return;
     if(!panel.hidden){hours.align();minutes.align()}
     refresh();setTimeout(tick,160)
   }
   tick()
 }
 return {markup,bind}
})();
function pauseSettings(inPhone=false){
 const grid=body=>'<div class="pauseGrid">'+body+'</div>';
 const displayOptions=pauseOption('quality','场景细节 · '+budgetTitle())+pauseOption('renderScale','分辨率 · '+renderMode())+
   pauseOption('antiAlias','抗锯齿 · '+antiAliasLabel()+(budget.aa<0?' · 目标 60 帧':''));
 const readout='<div id="pixelReadout" role="status" class="lockTip">'+renderReadout()+'</div>';
 const rain=pauseOption('rain',BasinRain.title()),sound=pauseOption('sound','声音 · '+(soundOn?'开':'关'),'O');
 const camera=pauseOption('cam','切换视角','X')+pauseOption('aids','驾驶辅助 · '+Tyres.label());
 const boost=Online.hosted&&!Online.active&&!Online.arena?
   '<button type="button" data-go="solo-boost" aria-pressed="'+(guard.awaitStart?soloBoostEnabled():!!guard.rushMode)+'">单人火力全开 · '+((guard.awaitStart?soloBoostEnabled():guard.rushMode)?'开':'关')+'</button>':'';
 const sun='<div class="lockTip">昼夜一轮 6 分钟 · 05:00 日出，21:00 日落</div>'+(Online.active?'':'<div class="sunChoices">'+
   hourNames.map((v,i)=>'<button data-go="sun'+i+'" aria-pressed="'+(i===skyPart())+'">'+v+'</button>').join('')+
   '<button data-go="sun4">'+(skyTime.frozen?'恢复昼夜':'固定时间')+'</button></div>');
 const sensitivityControl='<label class="sensitivity"><span>鼠标 / 触屏转向　<b id="sValue">'+sensitivity.toFixed(1)+' ×</b></span><input id="ssRange" type="range" min=".4" max="2.1" step=".1" value="'+sensitivity+'"></label>';
 const leave=window.parkDesktop?.row()||(Online.hosted&&guard.awaitStart||Online.active?'':'<div class="pauseGrid leaveRun">'+pauseOption('restart','重开本局')+pauseOption('quit','返回主菜单')+'</div>');
 if(!inPhone)return grid(displayOptions+sound+rain+camera+boost)+readout+sun+ParkRadio.panel()+sensitivityControl+padOptions()+leave;
 const group=(name,body)=>'<section><h3>'+name+'</h3>'+body+'</section>';
 return group('画面质量',grid(displayOptions)+readout)+group('音效',grid(sound)+ParkRadio.panel())+
   group('视角与操作',grid(camera)+sensitivityControl+padOptions())+group('天气',grid(rain)+PhoneClock.markup()+sun)+
   group('切换语言',document.querySelector('#splash [data-language]').outerHTML)+
   (boost||leave?group('本局游戏',boost+leave):'')
}
function bindSettings(){
 ParkRadio.connect();bindPadOptions();
 $('ssRange').oninput=e=>{sensitivity=Number(e.target.value);$('sense').value=sensitivity;$('sValue').textContent=sensitivity.toFixed(1)+' ×'}
}
function openPhoneSettings(fromMenu=false,focus=''){
 // A settings update is local to this app. Keep the caller's original Back
 // destination, current scroll, expanded controller section and focused row.
 const current=gate==='phone'&&$('phoneSettings');
 const scroll=current?$('onContent').scrollTop:0,padOpen=current&&!$('padOptions').hidden;
 if(current){
   current.innerHTML=pauseSettings(true);
   if(window.parkLanguage.en)UI.refresh(current);
   $('padOptions').hidden=!padOpen;
   $('padConfig').setAttribute('aria-expanded',String(padOpen))
 }else{
   const back=fromMenu?()=>openMenu('main','page-settings'):null;
   Online.phone('游戏设置','<div id="phoneSettings">'+pauseSettings(true)+'</div>',back)
 }
 bindSettings();PhoneClock.bind();
 const content=$('onContent');
 content.scrollTop=scroll;
 if(!touchUI&&!padActive){
   const row=focus?content.querySelector('[data-go="'+focus+'"]'):null;
   (row||content.querySelector('button')).focus({preventScroll:true})
 }
}
