// Escape and the touch pause sheet share this form. Only the hosted loader
// supplies a transport. Drafts survive closing the sheet, never a page reload.
const Ideas=(()=>{
 let text='',name='',source='',sending=false;
 function close(){
  if(gate!=='ideas'||sending)return;
  if(source==='pause')openMenu();else closeSheet()
 }
 function open(){
  if(!guard||guard.ended||gate!=='pause'&&!hudPause)return;
  source=gate;
  const hosted=typeof window.submitParkIdea==='function';
  const note=hosted?'同一设备、同一署名的相同建议只收一次。匿名按设备去重。每台设备 10 分钟最多 10 条。':'当前为离线版。请在游戏网页版提交，草稿仅保留在本页。';
  openSheet('ideas','<section id="ideaForm" class="window" role="dialog" aria-modal="true" aria-label="提出建议和脑洞">'+
   '<header><h2>提出建议和脑洞</h2><button type="button" id="ideaBack" aria-label="关闭反馈">×</button></header>'+
   '<label for="ideaText">想在这座城里玩什么？ <small>必填</small><span id="ideaMeter"></span></label>'+
   '<textarea id="ideaText" placeholder="可以写新玩法、想去的地方，或是遇到的不顺手之处……" rows="6" required></textarea>'+
   '<label for="ideaName">署名 <small>选填</small></label><input id="ideaName" type="text" autocomplete="off" placeholder="留空即为匿名" />'+
   '<p id="ideaNote"></p><div class="ideaControls"><output id="ideaReply" role="status" aria-live="polite"></output>'+
   '<button type="button" id="ideaSend" class="launch"'+(hosted?'':' disabled')+'>提交建议</button></div></section>');
  const box=$('ideaText'),who=$('ideaName'),noteEl=$('ideaNote'),reply=$('ideaReply'),btn=$('ideaSend'),back=$('ideaBack');
  box.value=text;who.value=name;noteEl.textContent=note;
  function changed(){
   text=box.value;name=who.value;
   $('ideaMeter').textContent=Array.from(text.trim()).length+' / 500';
   reply.textContent='';delete reply.dataset.ok;btn.textContent='提交建议'
  }
  changed();box.oninput=who.oninput=changed;back.onclick=close;
  function busy(value){
   sending=value;box.readOnly=who.readOnly=back.disabled=value;btn.disabled=value||!hosted;
   btn.textContent=value?'正在提交…':'提交建议'
  }
  btn.onclick=async e=>{
   e.preventDefault();
   if(sending||!hosted)return;
   const content=box.value.trim(),signature=who.value.trim();
   if(!content.replace(/[\s\u200B-\u200F\u2060\uFEFF]/g,'')){reply.textContent='先写一点建议吧。';box.focus();return}
   if(Array.from(content).length>500){reply.textContent='内容请控制在 500 字内。';box.focus();return}
   if(Array.from(signature).length>24){reply.textContent='署名最多 24 个字。';who.focus();return}
   busy(true);reply.textContent='';
   let res;
   try{res=await window.submitParkIdea(content,signature)}catch{res={status:'network'}}
   busy(false);
   if(res.status==='saved'||res.status==='duplicate'){
    text=box.value='';changed();reply.dataset.ok='1';
    reply.textContent=res.status==='saved'?'已收到，谢谢你的脑洞！':'你已经提交过这条建议了。';
    sfx('chime',.45);back.focus();return
   }
   const msgs={limited:'提交有点快，'+Math.max(1,Math.ceil((res.retry||600)/60))+' 分钟后再试。',size:'内容较长，请缩短后重试。',
    invalid:'内容或署名含有无效字符。',empty:'先写一点建议吧。',session:'请复制草稿，允许本站 Cookie 后刷新页面。',busy:'暂时无法保存，草稿还在。'};
   reply.textContent=msgs[res.status]||'还没收到提交结果，草稿已保留。重试会自动去重。'
  };
  if(!touchUI)box.focus()
 }
 for(const el of [$('releaseNote'),$('sheet')])el.addEventListener('click',e=>{
  if(e.target.closest('[data-idea]')){e.preventDefault();e.stopPropagation();open()}
 });
 function key(e,k){
  if(gate!=='ideas')return false;
  if(k==='Escape'&&!e.isComposing){e.preventDefault();if(!e.repeat)close()}
  return true
 }
 return {key}
})();
