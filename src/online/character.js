 // Character choices travel only on login, a confirmed edit or a roster
 // change. Movement frames and the signed-in user's avatar stay independent.
 let fitting=null;
 const localName=(cn,en)=>window.parkLanguage?.en?en:cn;
 function endFitting(){
   if(!fitting)return;
   clearTimeout(fitting.timer);fitting.editor.stop();fitting=null
 }
 function applyCharacter(){
   Object.assign(player,People.profile(me.look,me.avatar));
   if(inArena&&me.shirt)player.palette=parseInt(me.shirt.slice(1),16)
 }
 function editCharacter(preview=null){
   const hero=me||preview;if(!hero)return;
   const returning=WardrobeB.valid(hero.look),tr=localName;
   const original=returning?People.shape(hero.look):People.initial(hero.avatar);
   endFitting();
   authPage('<span translate="no">'+tr('定制形象','Your look')+'</span>',
     '<div id="bMount"></div><button type="button" id="onGo" translate="no" class="onBtn primary">'+tr('保存并进入街区','Save and enter')+'</button>');
   $('bMount').parentElement.classList.add('bRoom');
   const editor=mountCharacter($('bMount'),original,!!window.parkLanguage?.en);
   $('bMount').querySelector('.bStage').insertAdjacentHTML('beforeend','<aside class="bIdentity" translate="no">'+avatar(hero.avatar)+'<span>'+tr('街坊头像','Friends icon')+'</span><span>'+tr('手机列表','Phone & list')+'</span></aside><b class="bIdentityTitle" translate="no">'+tr('街区形象<br>场景内','In town · 3D')+'</b>');
   const go=$('onGo'),back=$('onBack');
   window.parkStep?.('fitting');
   const state=fitting={editor,pending:null,timer:0};
   if(returning)back.onclick=()=>{if(!state.pending){endFitting();ready()}};
   go.onclick=()=>{
     if(fitting!==state||state.pending)return;
     window.parkStep?.('enterTry');
     if(!me){
       if(state.waiting||StreetStart.ready)return;
       CharacterView.prefetch(People.of(People.profile(editor.parts(),hero.avatar),true,{}));
       state.waiting=true;editor.lock(true);go.disabled=true;
       $('onStatus').innerHTML=StreetStart.entryProgress();StreetStart.report();
       StreetStart.built.then(()=>{
         if(fitting!==state||!me)return;
         editor.lock(false);go.disabled=false;state.waiting=false;go.click()
       });
       return
     }
     const parts=editor.parts();
     if(!send({t:'character.set',revision:me.lookRev||0,parts})){
       status(tr('未发送，请在重连后重试','Not sent. Try again after reconnecting.'),true);return
     }
     CharacterView.prefetch(People.of(People.profile(parts,hero.avatar),true,{}));
     state.pending=parts;editor.lock(true);back.disabled=go.disabled=true;
     status(tr('正在保存形象…','Saving…'));
     // A missing receipt is ambiguous. Reconcile the authoritative row at
     // resume, never submit a second write on a timeout.
     state.timer=setTimeout(()=>{
       if(fitting===state&&state.pending&&connected&&socket)abandon(socket)
     },7500)
   };
   go.focus({preventScroll:true})
 }
 function concludeFitting(reason=''){
   const f=fitting;if(!f?.pending)return;
   clearTimeout(f.timer);
   if(WardrobeB.valid(me.look)&&me.look.join('.')===f.pending.join('.')){
     window.parkStep?.('lookSaved');
     endFitting();goStreet();return
   }
   window.parkStep?.('lookFail');
   f.pending=null;f.editor.lock(false);$('onGo').disabled=$('onBack').disabled=false;
   if(reason==='closed')return finish(localName('请重新进入街区设置形象','Rejoin to edit your look.'));
   status(reason==='conflict'?localName('形象已在别处更新，请核对后再保存','Look changed elsewhere. Review before saving again.'):
     reason==='busy'?localName('操作太快，请稍后再试','Please wait a moment.'):
     localName('形象未保存，已保留本次搭配，请重试','Could not save. Your draft is here. Try again.'),true)
 }
 function characterMessage(m){
   const error=m.t==='character.error';
   const p=error||m.id===me.id?me:peers.get(m.id);
   if(!p)return;
   if(WardrobeB.valid(m.look)&&m.lookRev>=(p.lookRev||0)){
     Object.assign(p,{look:m.look,lookRev:m.lookRev});
     if(p===me)applyCharacter()
   }
   if(p===me)concludeFitting(error?m.why:'')
 }
 function goStreet(){
   // This is the explicit entry from the welcome or finished wardrobe.
   // Socket resumes, foregrounding and closing the phone do not pass here.
   if(!me||inArena||gate!=='auth'||fitting||StreetArrival.active)return;
   window.parkStep?.('enterTry');
   const id=me.id;
   StreetArrival.begin(()=>{
     authPage(localName('正在进入街区','Entering the neighbourhood'),
       '<section id="onArrival" translate="no"><span role="status"></span><progress max="5" value="0"></progress></section>');
     return {card:$('onArrival'),preview:previewPhone()}
   },()=>{
     if(me?.id===id&&connected&&!inArena&&gate==='auth'&&!fitting)enterStreet(id)
   })
 }
 function enterStreet(id){
   StreetStart.game(()=>{
     // A mandatory panel or an activity owns the first screen. If it
     // takes precedence, never reopen the phone later as a delayed action.
     if(!connected||me?.id!==id||!me.hp||inArena||gate||paused||me.activity||me.ride||
        race||vehicle||Subway.active()||director||viewer||document.hidden||
        document.querySelector('dialog[open]'))return;
     receipts.tick();
     if(!gate)home()
   });
   guard.awaitStart=false;pauseParent='';hudPause=false;recoverLanding();
   // The first view is interactive. Acquire pointer lock only when the
   // player dismisses it via the ordinary phone controls.
   closeSheet();syncUI();presence()
 }
