function padOptions(){
 const {look,dead,invert,feedback}=Controller.settings;
 return '<button type="button" id="padConfig" aria-expanded="'+padActive+'" aria-controls="padOptions">手柄设置</button>'+
  '<div id="padOptions"'+(padActive?'':' hidden')+'>'+
  '<label class="sensitivity"><span>镜头灵敏度　<b id="padLookValue">'+look.toFixed(1)+' ×</b></span><input id="padLook" type="range" min=".4" max="2.1" step=".1" value="'+look+'"></label>'+
  '<label class="sensitivity"><span>摇杆死区　<b id="padDeadValue">'+round(dead*100)+'%</b></span><input id="padDead" type="range" min="6" max="36" step="2" value="'+round(dead*100)+'"></label>'+
  '<button type="button" id="padInvert" aria-pressed="'+invert+'">反转镜头上下方向　'+(invert?'开':'关')+'</button>'+
  '<button type="button" id="padFeedback" aria-pressed="'+feedback+'">驾驶振动　'+(feedback?'开':'关')+'</button>'+
  '<p>松开摇杆后角色仍会移动时，可调高死区。本次设置在关闭或刷新页面前有效。</p></div>'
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
 const packages=window.parkPackages?.control()||'';
 const leave=Online.hosted&&guard.awaitStart||Online.active?'':'<div class="pauseGrid leaveRun">'+pauseOption('restart','重开本局')+pauseOption('quit','返回主菜单')+'</div>';
 if(!inPhone)return grid(displayOptions+sound+rain+camera+boost)+readout+sun+ParkRadio.panel()+sensitivityControl+padOptions()+packages+leave;
 const group=(name,body)=>'<section><h3>'+name+'</h3>'+body+'</section>';
 return group('画面质量',grid(displayOptions)+readout)+group('音效',grid(sound)+ParkRadio.panel())+
   group('视角与操作',grid(camera)+sensitivityControl+padOptions())+group('天气',grid(rain)+sun)+
   group('切换语言',document.querySelector('#splash [data-language]').outerHTML)+packages+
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
 bindSettings();
 const content=$('onContent');
 content.scrollTop=scroll;
 if(!touchUI&&!padActive){
   const row=focus?content.querySelector('[data-go="'+focus+'"]'):null;
   (row||content.querySelector('button')).focus({preventScroll:true})
 }
}
