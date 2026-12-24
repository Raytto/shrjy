const editor=(()=>{
 let active=null;
 const palette=[['白','White'],['黄','Yellow'],['粉','Pink'],['蓝','Blue'],['橙','Orange'],['绿','Green']];
 function markup(room){
   const title=room.school===83?tr('品学楼 · 阶梯教室黑板','Pinxue · Lecture hall board'):room.school===69?tr('四中 · 教室黑板','No. 4 · Blackboard'):tr('十四中 · 教室黑板','No. 14 · Blackboard');
   const type=tr('写一句话，最多 30 字','Write up to 30 characters');
   return '<section id="chalkPanel" translate="no" role="dialog" aria-modal="true" aria-labelledby="chalkTitle">'+
     '<header><div><h2 id="chalkTitle">'+title+'</h2><small>'+tr('每笔保留 15 分钟','Each mark lasts 15 minutes')+'</small></div>'+
     '<button type="button" id="chalkClose">'+tr('完成','Done')+'</button></header>'+
     '<div id="chalkSlate"><canvas id="chalkMarks" aria-hidden="true"></canvas>'+
     '<canvas id="chalkSurface" tabindex="0" aria-label="'+tr('在黑板上画画','Draw on the board')+'"></canvas></div>'+
     '<div id="chalkTextRow" hidden><input id="chalkText" type="text" autocomplete="off" maxlength="60" enterkeyhint="done" aria-label="'+type+'" placeholder="'+type+'">'+
     '<button id="chalkPlace" type="button">'+tr('写上去','Place')+'</button></div>'+
     '<div id="chalkTools"><div id="chalkPalette" role="group" aria-label="'+tr('粉笔颜色','Chalk colour')+'">'+
     ink.colors.map((color,i)=>'<button type="button" style="--piece:'+color+'" aria-label="'+tr(...palette[i])+'"><i></i></button>').join('')+
     '</div><div class="chalkActions">'+
     '<button id="chalkSize" type="button"><i></i><span></span></button>'+
     '<button id="chalkWrite" type="button"></button>'+
     '<button id="chalkUndo" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 3 11l6 6M4 11h10q7 0 7 8"/></svg>'+tr('撤销','Undo')+'</button>'+
     '</div></div><div id="chalkState" role="status"></div></section>'
 }
 function current(s){
   return active===s&&gate==='chalk'&&s.root.isConnected&&guard===s.guard&&player===s.player&&
     Online.active===s.online&&Online.me?.id===s.user&&campus()&&
     SchoolRooms.at(player)===s.room&&facing(s.room)&&!Online.me?.activity
 }
 function close(s){
   if(!s||s!==active)return;
   active=null;cancelAnimationFrame(s.frame);
   if(gate==='chalk'&&s.root.isConnected)closeSheet(true)
 }
 function status(s){
   const failure=Online.chalk.error(s.id)||s.error;
   const hint=failure||(s.typing?tr('输入文字，轻点黑板选择位置','Type, then tap the board to place your words'):
     padActive?tr('左摇杆移动 · A 画画 · X 撤销 · Y 换色 · B 离开','Move with left stick · A Draw · X Undo · Y Colour · B Leave'):
     touchUI?tr('拖动画画 · 只能撤销自己的笔迹','Drag to draw · Undo affects your marks only'):
     tr('拖动画画 · 1–6 换色 · Ctrl+Z 撤销自己的一笔 · Esc 离开','Drag to draw · 1–6 Colour · Ctrl+Z Undo yours · Esc Leave'));
   if(s.note.textContent!==hint)s.note.textContent=hint;
   s.note.classList.toggle('error',!!failure)
 }
 function sync(s){
   const revision=Online.chalk.revision(s.id);
   if(s.version!==revision){
     s.version=revision;
     ink.paint(s.marks,Online.chalk.read(s.id));
     walls.dirty()
   }
   s.undo.disabled=!Online.chalk.canUndo(s.id);
   status(s)
 }
 function path(s){
   const row={color:s.color,size:s.size,pts:[s.x,s.y]};
   if(s.typing)row.text=ink.words(s.input.value);
   return row
 }
 function preview(s){
   const g=s.g;
   g.clearRect(0,0,ink.width,ink.height);
   if(s.draft)ink.stroke(g,s.draft);
   else if(s.typing&&ink.words(s.input.value))ink.stroke(g,path(s));
   else if(s.cursor){
     g.beginPath();g.strokeStyle=ink.colors[s.color];g.lineWidth=3;
     g.arc(s.x*ink.width/ink.limit,s.y*ink.height/ink.limit,12+s.size,0,Math.PI*2);g.stroke()
   }
 }
 function tools(s){
   s.swatches.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s.color)));
   s.weight.style.setProperty('--diameter',(3+s.size*2)+'px');
   s.weight.lastChild.textContent=tr('粗细 ','Size ')+s.size;
   s.mode.setAttribute('aria-pressed',String(s.typing));
   s.mode.textContent=s.typing?tr('画笔','Draw'):tr('文字','Text');
   s.line.hidden=!s.typing;
   status(s);preview(s)
 }
 function change(s,key,value){
   if(s.draft)return;
   s[key]=value;s.error='';tools(s)
 }
 function cancel(s){
   if(!s)return;
   s.holder=s.draft=null;preview(s)
 }
 function record(s,undo=false){
   if(!current(s))return close(s);
   if(undo&&s.draft)return cancel(s);
   const mark=s.draft||path(s);
   s.draft=s.holder=null;s.error='';
   if(!undo&&s.typing&&!mark.text){
     s.error=tr('先写一句话','Type a message first');s.input.focus();status(s);return
   }
   if(!undo&&!mark.text)mark.pts=ink.simplify(mark.pts);
   const accepted=undo?Online.chalk.undo(s.id):Online.chalk.add(s.id,mark);
   if(!accepted)s.error=tr('这一笔没写上，请稍后重试','Could not update the board. Try again shortly.');
   if(!undo&&accepted&&s.typing){
     s.input.value='';s.typing=false;tools(s);s.surface.focus({preventScroll:true})
   }
   sync(s);preview(s)
 }
 function begin(s,holder){
   if(s.draft)return;
   s.error='';s.holder=holder;s.draft=path(s);preview(s)
 }
 function move(s,x,y){
   s.x=ink.clip(x);s.y=ink.clip(y);
   if(!s.draft)return;
   if(s.typing)s.draft.pts=[s.x,s.y];else ink.append(s.draft,s.x,s.y)
 }
 function pointer(s){
   const el=s.surface;
   function sample(e){
     const rect=el.getBoundingClientRect();
     if(!rect.width||!rect.height)return;
     const points=e.getCoalescedEvents?.();
     if(points)for(const p of points)move(s,...ink.point(rect,p.clientX,p.clientY));
     move(s,...ink.point(rect,e.clientX,e.clientY))
   }
   el.onpointerdown=e=>{
     if(e.button!==0||e.isPrimary===false||s.draft||!current(s))return;
     e.preventDefault();e.stopPropagation();s.cursor=false;
     if(s.typing&&!ink.words(s.input.value)){s.input.focus();return}
     if(e.isTrusted)try{el.setPointerCapture(e.pointerId)}catch{}
     sample(e);begin(s,e.pointerId)
   };
   el.onpointermove=e=>{
     if(s.holder!==e.pointerId)return;
     e.preventDefault();sample(e);preview(s)
   };
   el.onpointerup=e=>{
     if(s.holder!==e.pointerId)return;
     e.preventDefault();sample(e);record(s)
   };
   el.onlostpointercapture=el.onpointercancel=e=>{if(s.holder===e.pointerId)cancel(s)}
 }
 function open(room){
   openSheet('chalk',markup(room));
   const s=active={room,id:room.id,guard,player,online:Online.active,user:Online.me?.id,
     root:$('chalkPanel'),surface:$('chalkSurface'),input:$('chalkText'),line:$('chalkTextRow'),
     undo:$('chalkUndo'),mode:$('chalkWrite'),weight:$('chalkSize'),note:$('chalkState'),
     swatches:Array.from($('chalkPalette').children),
     color:0,size:2,typing:false,x:2048,y:2048,cursor:padActive,holder:null,draft:null,frame:0,error:''};
   for(const el of [s.surface,$('chalkMarks')]){el.width=ink.width;el.height=ink.height}
   s.g=s.surface.getContext('2d');s.marks=$('chalkMarks').getContext('2d');
   pointer(s);
   s.swatches.forEach((b,i)=>b.onclick=()=>change(s,'color',i));
   s.weight.onclick=()=>change(s,'size',s.size%5+1);
   s.mode.onclick=()=>{
     if(s.draft)return;
     s.x=s.y=2048;change(s,'typing',!s.typing);
     (s.typing?s.input:s.surface).focus({preventScroll:true})
   };
   s.input.oninput=()=>{s.error='';preview(s);status(s)};
   s.input.oncompositionend=()=>{s.input.value=ink.words(s.input.value);preview(s)};
   $('chalkPlace').onclick=()=>record(s);
   s.undo.onclick=()=>record(s,true);
   $('chalkClose').onclick=()=>close(s);
   s.surface.focus({preventScroll:true});tools(s);sync(s);
   let next=0;
   function watch(now){
     if(!current(s))return close(s);
     if(now>=next){next=now+100;sync(s)}
     s.frame=requestAnimationFrame(watch)
   }
   s.frame=requestAnimationFrame(watch)
 }
 function key(e){
   const s=active;if(!s||gate!=='chalk')return;
   e.stopImmediatePropagation();
   if(e.isComposing||e.keyCode===229)return;
   const k=e.code;
   if(k==='Escape'){
     e.preventDefault();
     if(!e.repeat&&(typeof repeatUnlockEscape!=='function'||!repeatUnlockEscape(e)))close(s);
     return
   }
   if(e.target===s.input){
     if(k==='Enter'||k==='NumpadEnter'){e.preventDefault();if(!e.repeat)record(s)}
     return
   }
   if(k==='Tab'||e.target?.tagName==='BUTTON'&&(k==='Enter'||k==='Space'))return;
   e.preventDefault();
   if(e.ctrlKey||e.metaKey){
     if(k==='KeyZ'&&!e.repeat&&!s.undo.disabled)record(s,true);
     return
   }
   if(k.startsWith('Arrow')){
     const dx=(k==='ArrowRight')-(k==='ArrowLeft'),dy=(k==='ArrowDown')-(k==='ArrowUp');
     s.cursor=true;move(s,s.x+dx*(e.shiftKey?96:24),s.y+dy*(e.shiftKey?288:72));preview(s);
     return
   }
   if(e.repeat)return;
   if(/^Digit[1-6]$/.test(k))change(s,'color',Number(k[5])-1);
   else if(k==='KeyT')s.mode.click();
   else if(k==='Space')begin(s,'key')
 }
 function pad(tap,h,l,dt){
   const s=active;if(!s||gate!=='chalk')return false;
   if(tap(1)||tap(9)){close(s);return true}
   if(tap(2)&&!s.undo.disabled)record(s,true);
   if(tap(3))change(s,'color',(s.color+1)%6);
   if(tap(4)||tap(5))change(s,'size',1+(s.size+(tap(4)?3:0))%5);
   if(tap(0))begin(s,'pad');
   if(l&&(l.x||l.y)){
     const speed=2250*Math.min(.05,dt);
     s.cursor=true;move(s,s.x+speed*l.x,s.y+speed*3*l.y);preview(s)
   }
   if(s.holder==='pad'&&!h(0))record(s);
   return true
 }
 if(typeof addEventListener==='function'){
   addEventListener('keydown',key,true);
   addEventListener('keyup',e=>{
     if(!active||gate!=='chalk')return;
     e.stopImmediatePropagation();
     if(e.code==='Space'&&active.holder==='key')record(active)
   },true);
   addEventListener('blur',()=>cancel(active));
   addEventListener('gamepaddisconnected',()=>{if(active?.holder==='pad')cancel(active)})
 }
 return {open,pad}
})();
