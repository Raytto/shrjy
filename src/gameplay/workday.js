// One physical workstation can be entered from its chair or monitor.
// Re-opening any intact workstation resumes this character's shift.
const Workday=(()=>{
 const {tasks,side,duration,minutes}=StudioDay;
 const blank={step:0,side:0,start:0,until:0,choice:0};
 let seat=null,nextPaint=0,lastPage='',logLine='',provider='codex',summary=null,corner=false;
 let zoomAt=0,opening='',messaged=false,sending=false;
 let chat=false,paidReply=0,readFinal=false;
 const time=()=>Online.active?Online.serverNow:sim*1000;
 const state=()=>Online.active?Online.life.work||blank:guard.shift||blank;
 const shortTime=n=>String(floor(n/60)).padStart(2,'0')+':'+String(floor(n%60)).padStart(2,'0');
 const okay=o=>o&&!o.dead&&!o.falling&&!o.b?.fall;
 function arrive(o,m){
   const w=o?.workSeat;
   if(!w||!okay(o)||!okay(w.desk)||hypot(player.x-o.x,player.z-o.z)>.1||abs(player.y-w.py)>1.1)return false;
   const title='D4 · 3F　'+String(m.seat+1).padStart(3,'0');
   return sit({o,x:o.x,y:o.y+.36,z:o.z,a:w.a,py:w.py,b:o.b,desk:w.desk,px:o.x,pz:o.z,kind:'desk',title},m)
 }
 function nearby(p,extend){
   if(Online.arena||!Online.active&&!civilianStreet()||p&&!['desk','bench'].includes(p.kind))return p;
   let win=null,score=-1000;
   const lookX=sin(player.a),lookZ=-cos(player.a),r=1.83+min(extend,2);
   region(player.x,player.z,r,o=>{
     const w=o.workSeat;if(!w||!okay(w.desk)||abs(player.y-w.py)>1.04||p?.kind==='desk'&&p.o!==w.desk)return;
     const dx=o.x-player.x,dz=o.z-player.z,d=hypot(dx,dz);
     if(d>r)return;
     const dot=(dx*lookX+dz*lookZ)/max(.1,d);
     if(d>.91&&dot<.03&&!p)return;
     // A shared desk can be approached from either side. Never pull the
     // player across the monitor partition to the opposite seat.
     const toward=dx*sin(w.a)+dz*cos(w.a);
     if(toward>.61)return;
     const value=dot*.53-d+(p?.kind==='desk'?.6:0);
     if(value<=score)return;
     win={o,x:o.x,y:o.y+.36,z:o.z,a:w.a,py:w.py,b:o.b,desk:w.desk,px:o.x,pz:o.z,reach:r,kind:'desk',title:p?.kind==='desk'?p.title:(o.b.name||'园区')+' · 电脑工位'};
     score=value
   });
   return win&&stationClear(win)?win:p
 }
 function clockIn(){
   if(!guard||Online.arena)return;
   const hour=inGameTime(),time=shortTime(hour*60);
   const quip=hour<6?'系统分不清你是来上班，还是还没走。':hour<9?'你到了，咖啡还在路上。':hour<12?'弹性工时，今天从现在开始。':hour<18?'已为你跳过午休。':'今日出勤已自动续期。';
   const dog=document.createElement('div');
   $('studioScan')?.remove();dog.id='studioScan';dog.setAttribute('role','status');
   dog.innerHTML='<div><svg viewBox="0 0 60 56" aria-hidden="true"><path fill="#facb59" d="M10 10L4 1L21 5Q30 1 40 5L56 1L50 14L51 34Q33 60 10 36Z"/><path fill="#96512e" d="M7 6L21 6L10 26L1 20ZM53 6L39 6L50 26L59 20Z"/><path fill="#fff1cd" d="M14 34Q30 15 46 34Q43 48 30 48Q16 48 14 34Z"/><g fill="#122338"><circle cx="20" cy="21" r="3.5"/><circle cx="40" cy="21" r="3.5"/><path d="M25 30Q30 26 35 30L30 36Z"/></g><path stroke="#122338" stroke-width="2.2" fill="none" d="M24 37Q30 40 30 34Q30 40 36 37"/></svg></div>'+
     '<div><small>乐狗门禁　·　模拟扫脸　'+time+'</small><b>汪！打卡成功</b><span>'+quip+'</span></div>';
   if(window.parkLanguage.en)UI.refresh(dog);
   document.body.append(dog);dog.addEventListener('animationend',e=>{if(e.target===dog)dog.remove()});
   tone(728,831,.09,.044);tone(963,1048,.17,.038)
 }
 function sit(p,trip=null){
   if(gate&&!(trip&&gate==='phone')||player.stool||vehicle||!okay(p.o)||!okay(p.desk||p.o))return false;
   const a=p.a,chair=p.desk?p.o:null,base=(p.py??player.y)+.043;
   const x=chair?.x??p.px,z=chair?.z??p.pz;
   if(!Number.isFinite(x+z+a+base))return;
   sitDown({...p,kind:'bench',seatOffset:0,seatY:base,a:a+PI});
   Object.assign(player,{x,z,y:base,a:-a,p:-.156});
   Object.assign(player.stool,{x,z,base,yaw:-a,office:true,next:Infinity});
   if(trip)player.stool.back=[x+.7*sin(a),z+.7*cos(a),base];
   seat=p;summary=null;provider='codex';corner=chat=false;paidReply=0;logLine='';nextPaint=0;
   opening=trip?(trip.reassigned?UI.text('已调到附近空位'):UI.text('已到你的工位'))+'　·　'+UI.text('车费')+' ¥'+trip.fee:'';
   sending=false;messaged=hasGD(state());zoomAt=performance.now();
   openSheet('deskPC','<section id="pcMonitor" role="dialog" aria-label="乐狗研发工作台"></section>');
   $('pcMonitor').onclick=e=>{
     const button=e.target.closest('button[data-pc]');if(!button||button.disabled)return;
     act(button.dataset.pc,+button.dataset.i)
   };
   render();eye();return true
 }
 function focused(){return !!seat&&!corner}
 // The chair's outward normal and actual monitor depth define the camera rail.
 // Project the interactive surface over the frame from the first live frame.
 function eye(){
   if(!focused())return false;
   const w=seat.o.workSeat,base=seat.py??player.y,primary=w?.primary??true;
   const a=seat.a,s=sin(a),c=cos(a),u=primary?-.167:0,depth=w?.depth??1.186;
   const x=player.x-s*depth+c*u,z=player.z-c*depth-s*u,y=base+(primary?1.249:1.205);
   const f=clamp((performance.now()-zoomAt)/650),e=f*f*(3-2*f);
   const gap=(depth-.07)*(1-e)+.493*e,offset=-u*(1-e);
   camera.position.set(x+s*gap+c*offset,y+.126*(1-e),z+c*gap-s*offset);
   camera.lookAt(x,y,z);
   const h=primary?.426:.392,width=primary?.795:.707;
   const final=2*atan2(h*.5/.86,.493)*180/PI;
   camera.fov=64+(final-64)*e;
   camera.updateProjectionMatrix();camera.updateMatrixWorld();viewChanged=false;
   const root=$('pcMonitor');
   if(root){
     if(f>=1){if(root.style.transform)root.style.transform=''}
     else{
       const scale=innerHeight/(2*gap*Math.tan(camera.fov*PI/360));
       const sx=clamp(width*scale/root.offsetWidth),sy=clamp(h*scale/root.offsetHeight);
       root.style.transform='scale('+(sx+(1-sx)*e)+','+(sy+(1-sy)*e)+')'
     }
   }
   return true
 }
 function leave(){
   if(gate!=='deskPC')return;
   seat=null;
   if(player?.stool?.office)standUp(true);
   closeSheet()
 }
 function stillHere(){
   return seat&&guard&&!guard.ended&&player?.stool?.office&&okay(seat.o)&&okay(seat.desk||seat.o)&&(!Online.active||Online.me?.hp)
 }
 function local(op,i,w){
   const n=time();
   if(op==='order'){
     if(w.step===0)w=guard.shift={...blank,start:n};
     w.choice=i;w.at=n;w.until=n+duration[w.step++]
   }else if(op==='side')w.side|=1<<i;
   else if(op==='wage'){
     if(Online.solo){
       if(!Online.spendSolo(-100,'游戏开发 · 班次工资'))return refresh('钱包已满')
     }else guard.teaChips=Mahjong.money(guard)+100;
     guard.shift=null;
     return refresh('',{action:'wage',elapsed:n-w.start})
   }
   refresh('',{action:op,i})
 }
 function act(op,i){
   if(op==='leave'||!stillHere())return leave();
   if(op==='compact'){corner=!corner;zoomAt=performance.now();render();viewCamera(.016);return}
   if(sending)return;
   if(op==='inbox'||op==='agent'){
     chat=op==='inbox';if(chat&&summary)readFinal=true;
     logLine='';render();return
   }
   if(chat!==(op==='side')||chat&&summary)return;
   if(op==='again'){summary=null;messaged=false;paidReply=0;logLine=opening='';render();return}
   if(op==='claude'||op==='codex'){provider=op;logLine='';render();return}
   const w=state();
   if(op==='side'){
     if(!w.step||w.side&(1<<i)||i<2&&(!hasGD(w)||w.side&3))return;
   }else{
     if(time()<w.until||w.step>=2&&!(w.side&3)||op==='order'&&(provider!=='codex'||w.step>=tasks.length)||op==='wage'&&w.step!==tasks.length)return
   }
   if(!['side','wage','order'].includes(op))return;
   if(op==='wage')paidReply=w.side&3;
   if(Online.active){
     if(Online.lifeSend(op,{i,step:w.step,building:houses.indexOf(seat.b||seat.o.b)})){
       sending=true;logLine='正在等待服务器确认…';lockActions()
     }
     else logLine='尚未送出，请检查网络连接。';
     paint()
   }else local(op,i,w)
 }
 function lockActions(){
   for(const btn of $('pcMonitor').querySelectorAll('button:not([data-pc=leave],[data-pc=compact])'))btn.disabled=true
 }
 function refresh(err='',m){
   sending=false;
   if(m?.action==='wage'){
     sfx('chime');summary=m;readFinal=false;
     if(typeof CityLife!=='undefined')CityLife.signal?.('wage');
     if(typeof cityFeat==='function')cityFeat('desk',1);
     if(gate!=='deskPC'){if(Online.active)Online.notice(m.text);return}
   }
   if(gate!=='deskPC'||!seat)return;
   logLine=err||(m?.action==='side'?side[m.i]?.[1]||'已记录。':'');
   render()
 }
 function tick(){
   if(!guard||!player||Online.arena||director||guard.awaitStart)return;
   if(StudioGate.update())clockIn();
   if(gate!=='deskPC'){
     if(seat){if(player.stool?.office)standUp(true);seat=null}
     return
   }
   if(!stillHere()){leave();return}
   if(sim<nextPaint)return;nextPaint=sim+.09;
   if(!messaged&&hasGD(state())){
     messaged=true;logLine='';tone(641,811,.157,.036)
   }
   if(lastPage!==pageID())render();else paint()
 }
 function pageID(){
   const w=state();return [w.step,w.until>time(),w.side,provider,corner,chat,!!summary].join('.')
 }
 function reset(){
   seat=null;sending=chat=false;paidReply=0;StudioGate.reset();summary=null;nextPaint=0;$('studioScan')?.remove()
 }
 function btn(key,label,i=0,disabled=false,cls=''){
   return '<button type="button" data-pc="'+key+'" data-i="'+i+'" class="'+cls+'"'+(disabled?' disabled':'')+'>'+label+'</button>'
 }
 function hasGD(w){return w.step>1||w.step===1&&time()>=w.until}
 function messages(w){
   const after=hasGD(w)||summary,said=summary?paidReply:w.side&3,reply=side[said===1?0:1][0];
   return '<section class="pc-chat"><div class="pc-channel"><i>GD</i><div><b>GD · 游戏策划</b><small>项目私信</small></div>'+
    '<strong>飞书</strong></div>'+
    '<div class="pc-thread"><div class="pc-note"><time>17:56</time><p>点一下就能下班，今天做完就早点走。</p></div>'+
    (after?'<div class="pc-note pc-new"><time>18:07</time><strong>新需求</strong><p>加个判断，同组还有人在线就先别走。就一行，今晚能上吧？</p></div>'+
     (said?'<p class="pc-sent">'+UI.text(reply)+'</p>':'')+
     (summary?'<div class="pc-note"><time>18:21</time><p>辛苦了。明早开个会，复盘一下为什么没准点走。</p></div>':''):
     '<div class="pc-quiet"><i></i> 消息已读</div>')+'</div>'+
    (after&&!said&&!summary?'<div class="pc-reply"><small>回复 GD</small>'+
     side.slice(0,2).map(([v],i)=>btn('side',v,i,false,'pc-needed')).join('')+'</div>':'')+
    '<div class="pc-side">'+(summary?'':side.slice(2).map(([v],j)=>btn('side',(w.side&(4<<j)?'✓ ':'')+UI.text(v),j+2,!w.step||!!(w.side&(4<<j)))).join(''))+
     btn('agent','回到 Agent',0,false,'pc-back')+'</div></section>'
 }
 function render(){
   const root=$('pcMonitor');if(!root)return;
   const w=state(),busy=w.until>time(),n=summary?tasks.length:w.step-(busy?1:0),task=tasks[n];
   lastPage=pageID();
   const mustReply=w.step>=2&&!(w.side&3),pay=Online.active?'¥100':UI.text('100 金币');
   const action=summary?'<div class="pc-wage"><small>乐狗电子工资单　/　本班结清</small><strong>+'+pay+'</strong>'+
    '<b>18:21　·　DOG-996　✓</b><p>下班按钮测试通过。测试同学点完就走了，报告你来写。</p>'+btn('again','下一班')+'</div>':
    busy?'<div class="pc-wait"><i></i><span>'+UI.text('Codex 正在运行')+'</span><small>离座后继续工作</small></div>':
    mustReply?'<div class="pc-denied"><b>先回复 GD 的新需求，再安排修复</b></div>':
    !task?btn('wage',UI.text('签收工资')+'　'+pay,0,false,'pc-next'):
    provider==='claude'?'<div class="pc-denied">'+btn('codex','改用 Codex')+'</div>':
    '<div class="pc-choices">'+task[2].map((v,i)=>btn('order','<em>0'+(i+1)+'</em><span>'+v+'</span>',i)).join('')+'</div>';
   const focus=document.activeElement?.dataset;
   const unread=summary?!readFinal:hasGD(w)&&!(w.side&3);
   const inbox=btn('inbox','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4H20A1 1 0 0 1 21 5V16A1 1 0 0 1 20 17H11L5 21V17H4A1 1 0 0 1 3 16V5A1 1 0 0 1 4 4Z"/><path d="M8 9H16M8 13H13"/></svg>'+
     '<span>去飞书看消息</span>'+(unread?'<i>1</i>':''),0,false,'pc-inbox'+(unread||busy?' pc-alert':''));
   root.className=corner?'pc-mini':'';
   root.dataset.app=corner?'desk':chat?'feishu':'agent';
   root.innerHTML='<div class="pc-top"><b><i></i>　乐狗  /  研发部</b><span>'+Online.esc(seat.title)+'</span><div class="pc-clock"><small>班次时间</small><time id="pcDay"></time></div>'+
    btn('compact',corner?'展开':'看工位')+btn('leave',touchUI?'离座':'离座　E',0,false,'pc-exit')+'</div>'+
    (corner?'<div class="pc-mini-task"><b>'+(busy?'Codex 正在运行':summary?'本班已结清':'等你继续')+'</b><span id="pcTimer"></span><div class="pc-track"><i id="pcProgress"></i></div></div>':
    '<div class="pc-layout">'+(chat?messages(w):
    '<div class="pc-editor"><div class="pc-project"><div><small>Agent　/　DOG-996　/　'+pay+'</small><h3>准点下班</h3></div>'+
    '<div class="pc-steps">'+tasks.map(([v],i)=>'<div class="pc-step '+(i<n?'finish':i===n?'current':'')+'"><i>'+(i<n?'✓':i+1)+'</i><span>'+v+'</span></div>').join('')+'</div>'+inbox+'</div>'+
    (summary?action:'<div class="pc-edit"><div class="pc-engines">'+btn('codex','Codex',0,busy||!task,provider==='codex'?'pc-hot':'')+btn('claude','Claude Code',0,busy||!task,provider==='claude'?'pc-hot':'')+
    '<span id="pcTimer"></span></div>'+
    '<div class="pc-content"><strong>'+(task?task[1]:'验证通过，今天可以下班了。')+'</strong><div class="pc-shell"><small translate="no">dev@legou　~/go-home　❯　'+(provider==='claude'?'claude':w.step?'codex · '+UI.text(tasks[w.step-1][0]):'codex --ready')+'</small>'+
    '<pre id="pcOutput" translate="no"></pre></div><div class="pc-track"><i id="pcProgress"></i></div>'+action+'</div></div>')+
    '</div>')+'</div>'+
    '<div class="pc-foot"><span id="pcMsg" role="status"></span><span>'+UI.text('本班耗时')+'　<b id="pcElapsed"></b></span></div>')+
    '<div class="pc-brand" translate="no">L E G O U　·　W O R K S T A T I O N</div>';
   if(sending)lockActions();
   paint();
   if(window.parkLanguage.en)UI.refresh(root);
   const thread=root.querySelector('.pc-thread');
   if(thread)thread.scrollTop=thread.scrollHeight;
   if(focus?.pc){
     const picked=Array.from(root.querySelectorAll('button:not(:disabled)')).find(b=>b.dataset.pc===focus.pc&&b.dataset.i===focus.i);
     if(picked)picked.focus({preventScroll:true})
   }
 }
 function paint(){
   if(!$('pcDay'))return;
   const w=state(),n=time(),running=w.until>n,k=w.step-1;
   const progress=running?clamp((n-w.at)/max(1,w.until-w.at)):w.step||summary?1:0;
   const write=(id,v)=>{
     const node=$(id);if(!node)return;
     if(id==='pcOutput'){
       if(node.textContent!==v){node.textContent=v;node.scrollTop=node.scrollHeight}
     }else UI.write(node,v)
   };
   const clock=summary?minutes[3]:w.step?minutes[k]+(minutes[k+1]-minutes[k])*progress:minutes[0];
   write('pcDay',shortTime(clock));
   write('pcElapsed',shortTime(max(0,summary?summary.elapsed:w.step?n-w.start:0)/1000));
   write('pcTimer',running?ceil((w.until-n)/1000)+' s　·　'+floor(100*progress)+'%':summary?'已到账':w.step+' / '+tasks.length);
   if($('pcProgress'))$('pcProgress').style.width=(progress*100)+'%';
   write('pcMsg',summary?'本班已结清':sending?logLine:
     !running&&w.step===tasks.length?'请签收工资':hasGD(w)&&!(w.side&3)?(chat?'回复 GD':'去飞书看消息，回复 GD'):
     running?'已交给 Codex。你可以离座，过会儿回来。':chat?logLine||'项目私信':
     logLine||opening||'人类负责开会，顺便把一个 AI 的回复粘给另一个。');
   if(!$('pcOutput'))return;
   let output=['打开需求文件。','验收条件：点击下班可以走。','','选择执行方式，派给 Codex。'].map(UI.text).join('\n');
   if(provider==='claude')output='› claude\n× '+UI.text('工位里的 Claude Code 暂不可用。')+UI.text('它先下班了。');
   else if(w.step){
     const row=tasks[k];
     const lines=[row[3][w.choice],...row[4]].map((l,i)=>(i===0?'› ':i===4?'✓ ':'· ')+UI.text(l)).join('\n');
     output=lines.slice(0,ceil(lines.length*progress))+(running?' ▋':'')
   }
   write('pcOutput',output)
 }
 return {nearby,arrive,sit,leave,tick,refresh,clockIn,reset,eye,focused}
})();
