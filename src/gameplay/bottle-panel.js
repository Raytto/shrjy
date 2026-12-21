const en=()=>!!window.parkLanguage.en;
const lang=(zh,english)=>en()?english:zh;
const FlipPanel=(()=>{
 let alternate=null;
 const icon=(d)=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
 const drop=icon('M12 2C10 6 5 10 5 14a7 7 0 1 0 14 0C19 10 14 6 12 2ZM8 14q0 3 3 3');
 const arc=icon('M18 5a9 9 0 1 0 2.6 10M18 1v5h-5M10 7v3l-1 2v5h6v-5l-1-2V7Z');
 const back=icon('M7 7 17 17M7 17 17 7');
 function markup(s){
   const name=FlipSites.labels[s.kind][en()?1:0];
   const title=lang('扔瓶子','Bottle flip');
   return '<section id="flipStage" role="dialog" aria-modal="true" aria-label="'+title+'">'+
     '<header><div class="bfName"><i>'+drop+'</i><div><strong>'+title+'<small>'+name+'</small></strong>'+
     '<div class="bfLevel"><div id="flipWater" aria-hidden="true"><b></b><b></b><b></b><b></b></div><span id="flipLeft"></span></div></div></div>'+
     '<button class="uiAlt" id="flipBack">'+back+lang('放回','Return')+'<kbd></kbd></button></header>'+
     '<output id="flipSay" aria-live="polite"></output><b id="flipCap" hidden></b>'+
     '<footer><div class="bfForce"><div class="bfGauge"><i id="flipCharge"></i></div>'+
     '<span>'+lang('力度','Power')+'</span><strong id="flipPower">0%</strong></div>'+
     '<div class="bfControls"><button id="flipSip" class="uiAlt">'+drop+'<span></span><kbd></kbd></button>'+
     '<button class="uiAction" id="flipThrow">'+arc+'<span></span><kbd></kbd></button></div></footer></section>'
 }
 function bind(s){
   const ui=s.ui={},stage=$('flipStage');
   for(const id of ['flipBack','flipSay','flipWater','flipLeft','flipCharge','flipPower','flipSip','flipThrow'])ui[id]=$(id);
   ui.flipBack.onclick=leave;
   ui.flipSip.onclick=sip;
   stage.oncontextmenu=e=>e.preventDefault();
   stage.onpointerdown=e=>{
     if(e.button!==0||e.target.closest('#flipSip,#flipBack'))return;
     e.preventDefault();
     if(!press('p'+e.pointerId))return;
     try{stage.setPointerCapture(e.pointerId)}catch{}
   };
   stage.onpointerup=e=>release('p'+e.pointerId);
   stage.onpointercancel=stage.onlostpointercapture=e=>cancel('p'+e.pointerId);
   ui.flipThrow.onclick=e=>{
     if(!e.detail&&game===s){
       if(s.holder==='click')release('click');
       else press('click')
     }
   };
   paint(s)
 }
 function write(el,value){if(el.textContent!==value)el.textContent=value}
 function paint(s){
   const q=s.ui;
   if(!q)return;
   const layout=padActive?'pad':touchUI?'touch':'keys';
   if(q.layout!==layout){
     q.layout=layout;
     for(const [btn,k,joy] of [[q.flipThrow,'Space','RT'],[q.flipSip,'Q','X'],[q.flipBack,'Esc','B']]){
       const el=btn.querySelector('kbd');
       el.hidden=layout==='touch';write(el,padActive?joy:k)
     }
   }
   if(q.fill!==s.fill){
     q.fill=s.fill;
     for(const [i,b] of [...q.flipWater.children].entries())b.classList.toggle('full',i<s.fill);
     write(q.flipLeft,s.fill?lang('剩余 ','')+s.fill+'/4':lang('已喝完','Empty'));
     write(q.flipSip.querySelector('span'),s.fill?lang('喝一口','Sip'):lang('喝完了','Empty'))
   }
   const ratio=round(s.power*100);
   if(q.power!==s.power){
     q.power=s.power;write(q.flipPower,ratio+'%');
     q.flipCharge.style.transform='scaleX('+s.power+')'
   }
   const maxed=ratio>=100;
   if(q.phase!==s.phase||q.say!==s.say||q.maxed!==maxed){
     q.phase=s.phase;q.say=s.say;q.maxed=maxed;
     const charge=s.phase==='charge',sip=s.phase==='sip',flying=s.phase==='flight'||s.phase==='launch';
     q.flipThrow.disabled=sip||flying;
     q.flipSip.disabled=!s.fill||sip||flying||charge;
     q.flipThrow.classList.toggle('bfHeld',charge);
     write(q.flipThrow.querySelector('span'),charge?lang('松手扔','Release'):sip?lang('喝水中','Sipping'):flying?lang('翻转中','In flight'):
       s.phase==='landed'?lang('按住再扔','Hold to retry'):lang('按住蓄力','Hold to charge'));
     const text=charge&&maxed?lang('蓄满了，松手！','Full power. Let go!'):
       charge?lang('按得越久，扔得越高','Hold longer to throw higher'):
       flying?'':sip?lang('一口正好四分之一','One sip takes a quarter'):s.say;
     const cap=$('flipCap');cap.hidden=s.phase!=='landed'||!s.body?.inverted;
     if(!cap.hidden)write(cap,lang('极限 · 瓶盖倒立','Extreme · Cap landing'));
     q.flipSay.hidden=!text;write(q.flipSay,text);
     q.flipSay.classList.toggle('bfSettled',s.phase==='landed');
     q.flipSay.classList.toggle('bfStood',!!s.body?.stood&&s.phase==='landed')
   }
 }
 function offer(p){
   if(!p||mutedUI||viewer||director||gate||paused||hudPause){
     if(alternate&&!alternate.hidden)alternate.hidden=true;
     return
   }
   if(!alternate){
     alternate=document.createElement('button');alternate.id='flipExtra';
     alternate.type='button';
     alternate.innerHTML='<kbd></kbd><span></span>';
     alternate.onclick=()=>extra();
     document.body.append(alternate)
   }
   alternate.hidden=false;
   const key=padActive?'L3 + →':touchUI?'':typeof SceneKeys==='undefined'?'F':SceneKeys.label('flip-extra','F');
   alternate.firstElementChild.hidden=!key;
   write(alternate.firstElementChild,key);
   write(alternate.lastElementChild,extraLabel(p))
 }
 return {markup,paint,bind,offer}
})();
