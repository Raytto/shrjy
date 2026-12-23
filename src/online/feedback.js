// The hosted bridge owns HTTP. A draft (including File objects and its
// retry ID) stays in this tab, scoped to one street visit or solo run.
const phoneFeedback=(()=>{
 const available=()=>typeof window.parkOnline?.feedback==='function';
 const offline='离线版可以填写草稿，请在网页版登录街区后提交。';
 const login='请先登录街区，再提交或查看反馈。';
 const failed='暂时联系不到反馈服务，请稍后重试。';
 const interrupted='正在重连，草稿已保留。';
 const invalidBody='请填写 1 到 1500 字的反馈正文。';
 const freshDraft=()=>({type:'Bug',body:'',files:[],requestId:'',sending:false,hint:'',ok:false});
 const page=()=>({rows:[],more:false,loading:false,error:'',sequence:0});
 const tickets=page(),mail=page(),pending=new Set(),reading=new Set();
 let draft=freshDraft(),key='',visit=0,lastAlert=0,needsLogin=false;
 function clearMail(){
   for(const m of mail.rows)if(!m.read)cityMail.clearReceipt?.('feedback:'+m.id);
   feedbackUnread=0;lastAlert=0;reading.clear();
   for(const list of [mail,tickets])Object.assign(list,page(),{sequence:list.sequence+1})
 }
 function disconnect(){
   key='';visit++;
   for(const job of pending)job.abort();
   pending.clear();reading.clear();
   for(const list of [mail,tickets])list.loading=false;
   if(draft.sending){draft.sending=false;draft.hint=interrupted;paintDraft()}
 }
 function reset(){
   disconnect();clearMail();draft=freshDraft();needsLogin=false
 }
 function welcome(next,fresh){
   if(fresh)reset();else disconnect();
   key=typeof next==='string'?next:'';
   if(available())load(mail,{notify:true});
   if(!fresh){
     if(draft.hint===interrupted)draft.hint='连接已恢复，可以重新提交。';
     paintDraft();
     if($('feedbackList')&&!$('feedbackList').hidden)load(tickets);
     const id=Number($('feedbackThread')?.dataset.id);
     if(id)markRead(id)
   }
 }
 async function request(data){
   if(!available())return {error:offline};
   // During reconnect the street identity has no valid bearer. Never let
   // the browser's remembered account take over a live player's draft.
   if(me&&!connected)return {error:interrupted};
   const job=new AbortController(),at=visit;
   pending.add(job);
   try{
     const result=await window.parkOnline.feedback(data,key,job.signal);
     if(visit!==at)return null;
     needsLogin=!!result?.unauthorized;
     if(needsLogin){
       clearMail();updateLip(true);note();
       tickets.error=login;render(tickets);render(mail);
       return {error:login,unauthorized:true}
     }
     return result||{error:failed}
   }catch{return visit===at?{error:failed}:null}
   finally{pending.delete(job)}
 }
 const extensions=['jpg','jpeg','png','webp','gif','heic','heif','mp4','mov','webm'];
 const accept=extensions.map(x=>'.'+x).join(',')+',image/jpeg,image/png,image/webp,image/gif,image/heic,image/heif,video/mp4,video/quicktime,video/webm';
 function validate(files){
   if(files.length>4)return '最多添加 4 个附件。';
   let total=0;
   for(const f of files){
     const ext=f.name.split('.').at(-1).toLowerCase();
     if(!extensions.includes(ext))return '支持 JPG、PNG、WebP、GIF、HEIC、HEIF、MP4、MOV 和 WebM。';
     if(!f.size)return '附件为空，请重新选择。';
     const video=['mp4','mov','webm'].includes(ext);
     if(f.size>(video?24:8)*1048576)return video?'单个视频不能超过 24 MiB。':'单张图片不能超过 8 MiB。';
     total+=f.size
   }
   if(total>32*1048576)return '附件合计不能超过 32 MiB。';
   return ''
 }
 function edited(){
   draft.requestId='';draft.hint='';draft.ok=false
 }
 function note(){
   const meter=$('feedbackMeter'),hint=$('feedbackHint');
   if(!meter)return;
   const n=Array.from(draft.body.trim()).length;
   const invalid=n>1500||draft.hint===invalidBody;
   meter.textContent=n+' / 1500';meter.classList.toggle('over',invalid);
   $('feedbackBody').setAttribute('aria-invalid',String(invalid));
   hint.textContent=draft.hint||(!available()?offline:needsLogin?login:'');
   hint.classList.toggle('saved',draft.ok)
 }
 function paintDraft(){
   const box=$('feedbackBody');
   if(!box)return;
   const busy=draft.sending;
   if(box.value!==draft.body)box.value=draft.body;
   box.readOnly=busy;
   box.placeholder=draft.type==='Bug'?'在哪里遇到了什么问题？怎样能再遇到一次？':'希望在街区里玩到什么？';
   for(const el of $('feedbackTypes').querySelectorAll('input')){
     el.checked=el.value===draft.type;el.disabled=busy
   }
   $('feedbackFiles').innerHTML=draft.files.map((file,i)=>
     '<div><b translate="no">'+esc(file.name)+'</b><small>'+Math.ceil(file.size/1024).toLocaleString()+' KiB</small>'+
     '<button type="button" data-remove="'+i+'" aria-label="移除附件"'+(busy?' disabled':'')+'>×</button></div>').join('');
   $('feedbackAdd').disabled=busy||draft.files.length>=4;
   $('feedbackPicker').disabled=busy;
   $('feedbackSend').disabled=busy||!available();
   $('feedbackSend').textContent=busy?'正在提交…':'提交反馈';
   note()
 }
 async function submit(){
   if(draft.sending||!available())return;
   const body=draft.body.trim();
   draft.ok=false;
   if(!body.replace(/[\s\u200B-\u200F\u2060\uFEFF]/g,'')||Array.from(body).length>1500){
     draft.hint=invalidBody;note();
     $('feedbackBody').focus();phoneToast(draft.hint);return
   }
   if(!globalThis.crypto?.randomUUID){draft.hint='请在安全连接中提交反馈。';note();return}
   draft.requestId||=crypto.randomUUID();
   const data=new FormData();
   data.append('requestId',draft.requestId);
   data.append('type',draft.type);data.append('body',body);
   for(const file of draft.files)data.append('files',file);
   draft.sending=true;draft.hint='';paintDraft();
   const response=await request(data);
   if(!response)return;
   draft.sending=false;
   if(response.ticket?.id){
     draft=freshDraft();draft.ok=true;
     draft.hint='收到反馈了，进展可在「已提反馈」查看。';
     if($('feedbackList')&&!$('feedbackList').hidden)load(tickets,{refresh:true})
   }else draft.hint=response.error||'未收到提交结果，草稿已保留。请重试。';
   paintDraft();
   if($('feedbackWrite')&&!$('feedbackWrite').hidden)$('feedbackHint').scrollIntoView({block:'nearest'})
 }
 function open(back=null,tab='group'){
   if(draft.ok)draft=freshDraft();
   const el=phone('建议与反馈','<div id="feedbackApp">'+
    '<div role="tablist" aria-label="建议与反馈">'+
    '<button type="button" id="feedbackJoin" role="tab" aria-controls="feedbackGroup">加玩家群</button>'+
    '<button type="button" id="feedbackNew" role="tab" aria-controls="feedbackWrite">提出反馈</button>'+
    '<button type="button" id="feedbackPast" role="tab" aria-controls="feedbackList">已提反馈</button></div>'+
    '<div role="tabpanel" id="feedbackGroup" aria-labelledby="feedbackJoin">'+
    '<img class="playerGroupQr" alt="微信玩家群二维码">'+
    '<strong>加入我们新建的玩家群</strong></div>'+
    '<div role="tabpanel" id="feedbackWrite" aria-labelledby="feedbackNew" hidden>'+
    '<div id="feedbackTypes" role="radiogroup" aria-label="反馈类型">'+
    '<label><input type="radio" name="feedbackType" tabindex="0" id="feedbackBug" value="Bug">Bug</label>'+
    '<label><input type="radio" name="feedbackType" tabindex="0" id="feedbackIdea" value="Idea">Idea</label></div>'+
    '<label for="feedbackBody">反馈正文<span id="feedbackMeter"></span></label>'+
    '<textarea id="feedbackBody" tabindex="0" rows="5" autocomplete="off" required aria-describedby="feedbackMeter feedbackHint"></textarea>'+
    '<input type="file" hidden id="feedbackPicker" accept="'+accept+'" multiple>'+
    '<div id="feedbackFiles"></div>'+
    '<button type="button" class="onBtn" id="feedbackAdd"><span aria-hidden="true">＋</span>添加图片或视频（可选）</button>'+
    '<small>最多 4 个，图片每张 8 MiB，视频每个 24 MiB，合计 32 MiB。</small>'+
    '<div id="feedbackHint" role="status"></div><button type="button" id="feedbackSend" class="onBtn primary">提交反馈</button>'+
    '</div><div id="feedbackList" role="tabpanel" aria-labelledby="feedbackPast" hidden></div></div>',back);
   if(!el)return;
   $('feedbackGroup').querySelector('img').src=playerGroupQr;
   const tabs=[...el.querySelectorAll('[role=tab]')],picker=$('feedbackPicker');
   function select(active){
     for(const b of tabs){
       b.setAttribute('aria-selected',String(b===active));
       $(b.getAttribute('aria-controls')).hidden=b!==active
     }
     el.scrollTop=0;
     if(active===$('feedbackPast'))load(tickets);
     if(active===$('feedbackNew'))paintDraft()
   }
   tabs.forEach((b,i)=>{
     b.onclick=()=>select(b);
     b.onkeydown=e=>{
       if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
       e.preventDefault();
       const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:i+(e.key==='ArrowRight'?1:-1);
       const target=tabs[(next+tabs.length)%tabs.length];target.focus();target.click()
     }
   });
   $('feedbackBody').oninput=e=>{
     if(draft.sending)return;
     draft.body=e.target.value;edited();note()
   };
   $('feedbackTypes').onchange=e=>{
     if(draft.sending)return;
     draft.type=e.target.value;edited();paintDraft()
   };
   $('feedbackAdd').onclick=()=>{
     try{if(picker.showPicker)picker.showPicker();else picker.click()}
     catch{
       draft.hint='请用鼠标、触屏或键盘选择附件。';draft.ok=false;note();
       $('feedbackHint').scrollIntoView({block:'nearest'})
     }
   };
   picker.onchange=()=>{
     if(!picker.isConnected||draft.sending||!picker.files.length)return;
     const next=draft.files.concat(...picker.files);picker.value='';
     const error=validate(next);
     if(error){draft.hint=error;draft.ok=false;note();$('feedbackHint').scrollIntoView({block:'nearest'});return}
     draft.files=next;edited();paintDraft()
   };
   $('feedbackFiles').onclick=e=>{
     const b=e.target.closest('[data-remove]');if(!b||draft.sending)return;
     draft.files.splice(+b.dataset.remove,1);edited();paintDraft();
     $('feedbackAdd').focus()
   };
   $('feedbackSend').onclick=submit;
   $('feedbackList').onclick=e=>{if(e.target.closest('#feedbackMore'))load(tickets,{older:true})};
   select($(tab==='history'?'feedbackPast':tab==='write'?'feedbackNew':'feedbackJoin'))
 }
 function stamp(ms){
   return new Date(ms).toLocaleString(window.parkLanguage.en?'en-GB':'zh-CN',
    {month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})
 }
 function ticketRow(v){
   const flag=(on,yes,no)=>'<span class="'+(on?'yes':'no')+'">'+(on?yes:no)+'</span>';
   return '<article><p translate="no">'+esc(v.body)+'</p><div class="feedbackFlags">'+
    flag(v.accepted,'已采纳','未采纳')+flag(v.done,'已搞定','未搞定')+
    '<small>附件 <b>'+Number(v.attachments)+'</b></small></div></article>'
 }
 function mailRow(m){
   return '<button type="button" class="ios-thread" data-thread="feedback:'+Number(m.id)+'">'+
    '<i class="ios-new"'+(m.read?' hidden':'')+'></i>'+face('feedback')+
    '<span><strong>建议与反馈</strong><time>'+stamp(m.at)+'</time>'+
    '<small translate="no">'+esc(m.preview)+'</small></span></button>'
 }
 function render(list){
   const sms=list===mail,box=$(sms?'feedbackMail':'feedbackList');
   if(!box)return;
   const {rows,more,loading,error}=list;
   let body=rows.map(sms?mailRow:ticketRow).join('');
   if(sms){
     const inbox=box.closest('.ios-inbox'),empty=inbox.querySelector('.sms-empty');
     if(empty)empty.hidden=!!rows.length;
     change(inbox.querySelector('.ios-inboxhead span'),unreadCount()+' 条未读')
   }
   if(error)body+='<p class="feedbackStatus" role="status">'+esc(error)+'</p>';
   else if(loading&&!rows.length)body+='<p class="feedbackStatus" role="status">正在读取…</p>';
   else if(!rows.length&&!sms)body+='<p class="feedbackStatus">还没有提交过反馈。</p>';
   if((more||error)&&available())body+='<button type="button" class="onBtn" id="'+(sms?'feedbackOlder':'feedbackMore')+'"'+
    (loading?' disabled':'')+'>'+(loading?'正在读取…':error?'重试':'加载更多')+'</button>';
   const active=box.contains(document.activeElement)?document.activeElement:null;
   box.innerHTML=body;
   if(active){
     const next=active.id?$(active.id):[...box.querySelectorAll('[data-thread]')].find(b=>b.dataset.thread===active.dataset.thread);
     next?.focus({preventScroll:true})
   }
 }
 async function load(list,{older=false,refresh=false,notify=false,id=0}={}){
   const sms=list===mail;
   if(sms&&!available())return;
   if(list.loading&&!refresh&&!notify)return render(list);
   // A push can refer to a ticket on a previously expanded page. Start
   // the refresh at that row, preserving the user's scroll position.
   const index=id?list.rows.findIndex(row=>row.id===id):-1;
   const start=older&&list.more?list.rows.length:Math.max(0,index);
   const sequence=++list.sequence,before=list.rows[start-1]?.id;
   // In a solo run the remembered account can change in another tab.
   // Only show cached rows while a street bearer pins their owner.
   if(!key&&!before){list.rows=[];list.more=false}
   list.loading=true;list.error='';
   if(!list.rows.length||older||!sms&&!$('feedbackList')?.childElementCount)render(list);
   const result=await request({action:sms?'messages':'list',...(before?{before}:{})});
   if(!result||sequence!==list.sequence&&!result.unauthorized)return;
   list.loading=false;
   const rows=sms?result.messages:result.tickets;
   if(!Array.isArray(rows)){
     list.error=sms&&result.unauthorized?'':result.error||failed;
     render(list);return
   }
   const more=!!result.more&&rows.length>0;
   // Retain earlier pages only if they overlap. A burst of new messages
   // can displace the entire first page, leaving an unseen gap.
   const anchor=more&&key&&!older?list.rows.findIndex(r=>r.id===rows.at(-1).id):-1;
   const tail=anchor<0?[]:list.rows.slice(anchor+1);
   if(!tail.length)list.more=more;
   list.rows=[...list.rows.slice(0,start),...rows,...tail];
   if(sms){
     feedbackUnread=result.unread;
     for(const m of rows)if(m.read)cityMail.clearReceipt?.('feedback:'+m.id);
     if(!before&&notify){
       const newest=rows.find(m=>!m.read);
       if(newest&&newest.id>lastAlert&&!reading.has(newest.id)){
         lastAlert=newest.id;
         cityMail.receipt?.({id:'feedback:'+newest.id,preview:newest.preview})
       }
     }
     updateLip(true)
   }
   render(list)
 }
 function inbox(older=false){
   if(!older&&key)render(mail);
   load(mail,{older})
 }
 function thread(ref){
   const id=Number(ref.slice('feedback:'.length)),m=mail.rows.find(v=>v.id===id);
   if(!m)return messages();
   const back=()=>messages();
   phone('建议与反馈','<div id="feedbackThread" class="ios-letter" data-id="'+m.id+'">'+
    face('feedback')+'<small>'+stamp(m.at)+'</small><div class="ios-bubble" translate="no">'+esc(m.body)+'</div>'+
    '<button type="button" id="feedbackRead" class="onBtn" hidden>标为已读</button>'+
    '<button type="button" class="onBtn" id="feedbackView">查看已提反馈</button></div>',back);
   $('feedbackView').onclick=()=>open(()=>thread(ref),'history');
   $('feedbackRead').onclick=()=>markRead(id);
   if(!m.read)markRead(id)
 }
 async function markRead(id){
   if(reading.has(id))return;
   const row=mail.rows.find(m=>m.id===id);
   if(!row||row.read)return;
   reading.add(id);
   const retry=$('feedbackRead');
   if(retry&&!retry.hidden){retry.hidden=true;phoneToast('')}
   const result=await request({action:'read',id});
   if(!result)return;
   reading.delete(id);
   if(!result.ok){
     if(result.unauthorized&&retry?.isConnected)return messages();
     if(retry?.isConnected){retry.hidden=false;phoneToast(result.error||failed)}
     return
   }
   cityMail.clearReceipt?.('feedback:'+id);
   const current=mail.rows.find(m=>m.id===id);
   if(!current?.read&&feedbackUnread>0)feedbackUnread--;
   if(current)current.read=true;
   updateLip(true);
   // A list requested before the read acknowledgement may still say unread.
   if(mail.loading)load(mail,{notify:true});
   else render(mail)
 }
 function changed(m){
   if(m.done)load(mail,{notify:true});
   if($('feedbackList')&&!$('feedbackList').hidden)load(tickets,{refresh:true,id:m.id})
 }
 return {open,inbox,thread,welcome,disconnect,reset,changed}
})();
