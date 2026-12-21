function potPanel(s){
 const q=s.rule,v=s.p.site.info,title=lang(v.name,v.en);
 const pauseLabel=lang('玩法','Help'),resumeLabel=lang('继续','Resume'),leaveLabel=lang('离席','Leave');
 const options=[
   ['potTripe','tripe','Q','←'],['potBeef','beef','R','→'],
   ['potOil',1,'1','LB'],['potHerb',2,'2','Y'],['potOyster',4,'3','RB']
 ];
 const option=([id,k])=>'<button id="'+id+'" type="button" aria-pressed="false"><span>'+potName(k)+'</span><kbd></kbd></button>';
 const group=(id,label,rows,extra='')=>'<div class="potSide" id="'+id+'" role="group" aria-label="'+label+'"><strong>'+label+'</strong>'+rows.map(option).join('')+extra+'</div>';
 const rhythm='<div id="potRhythm"><strong></strong><div>'+'<i></i>'.repeat(8)+'</div><span></span></div>';
 const actionBtn=(id,style)=>'<button id="'+id+'" type="button" class="'+style+'"><span></span><kbd></kbd></button>';
 openSheet('hotpot','<section id="potStage" translate="no" role="dialog" aria-label="'+title+'">'+
  '<header><div class="potCount"><strong>'+title+'</strong><div><span id="potFood"></span><b id="potN"></b><span id="potMarks"><i></i><i></i><i></i></span><em id="potPoints"></em></div></div>'+
  '<button class="uiAlt" id="potPause"></button><button class="uiAlt" id="potExit"></button></header>'+
  '<aside role="status"><strong id="potGrade"></strong><span id="potTalk"></span></aside>'+
  group('potTray',lang('夹菜','Choose'),options.slice(0,2),rhythm)+
  group('potDressing',lang('调油碟','Dipping sauce'),options.slice(2))+
  '<div id="potCard" hidden></div>'+
  '<footer><div id="potMeter"><div id="potScale"><span>'+lang('生','Raw')+'</span><b>'+lang('嫩','Tender')+'</b><span>'+lang('老','Tough')+'</span><i></i></div>'+
  '<div id="potClue"></div></div>'+actionBtn('potMore','uiAlt')+actionBtn('potAction','uiAction')+'</footer></section>');
 const panel=$('potStage'),action=$('potAction'),more=$('potMore'),clue=$('potClue'),pauseBtn=$('potPause'),exitBtn=$('potExit');
 const marks=[...$('potMarks').children],grade=$('potGrade'),talk=$('potTalk'),count=$('potN'),meter=$('potScale'),needle=meter.lastElementChild;
 const food=$('potFood'),score=$('potPoints'),tray=$('potTray'),dressing=$('potDressing'),card=$('potCard');
 const beat=$('potRhythm'),dots=[...beat.querySelectorAll('i')];
 meter.style.gridTemplateColumns=[Scald.sweet,Scald.late-Scald.sweet,Scald.limit-Scald.late].map(n=>n+'fr').join(' ');
 const write=(el,value)=>{if(el.textContent!==value)el.textContent=value};
 const hint=(btn,key,pad)=>{
   const text=padActive?pad:touchUI?'':key;
   write(btn.lastElementChild,text);btn.lastElementChild.hidden=!text
 };
 panel.oncontextmenu=e=>e.preventDefault();
 exitBtn.onclick=leave;
 pauseBtn.onclick=()=>{pause(!q.pause);pauseBtn.blur()};
 for(const [id,k] of options){
   const button=$(id);
   button.onclick=()=>{feed(typeof k==='number'?'flavor':'choose',k);button.blur()}
 }
 // Tapping toggles immersion. A sustained press can additionally steer
 // the chopsticks, even if the pointer leaves the button or the pot.
 let pointer=null,x0=0,z0=0;
 panel.onpointerdown=e=>{
   if(e.button||e.isPrimary===false||pointer!==null)return;
   const target=e.target.closest('button');
   if(target!==action&&target!==more){
     if(target||e.target.closest('.potSide,#potCard,header,footer,aside')||
        e.clientY<.22*H||e.clientY>.8*H||abs(e.clientX-.5*W)>min(W*.43,H*.39))return
   }
   if(target?.disabled)return;
   e.preventDefault();pointer=e.pointerId;x0=e.clientX;z0=e.clientY;
   if(panel.hasPointerCapture?.(pointer)===false)try{panel.setPointerCapture(pointer)}catch{}
   feed(target===more?'more':'start','pointer')
 };
 panel.onpointermove=e=>{
   if(e.pointerId!==pointer||q.held!=='pointer')return;
   const x=e.clientX-x0,z=e.clientY-z0;
   if(x*x+z*z>49||q.stir)Scald.point(q,x/(H*.144),z/(H*.12))
 };
 panel.onpointerup=e=>{
   if(e.pointerId!==pointer)return;
   pointer=null;feed('release','pointer')
 };
 panel.onlostpointercapture=panel.onpointercancel=e=>{
   if(e.pointerId===pointer){pointer=null;pause(true)}
 };
 // Keyboard navigation and assistive technology can click without a
 // preceding pointer sequence. Never process a pointer gesture twice.
 for(const button of [action,more])button.onclick=e=>{
   if(e.detail===0){feed(button===more?'more':'start','button');feed('release','button');button.blur()}
 };
 function help(){
   const dip=padActive?'A':touchUI?lang('锅面','The pot'):'E';
   return '<strong>'+lang('一盘三片，自己掌勺','Your plate, your pace')+'</strong>'+
     '<p>'+lang('按住 '+dip+'，进绿格松开。也可轻点下锅，再点提起。','Hold '+dip+' and release in green, or tap twice to dip and lift.')+'</p>'+
     '<p>'+lang('毛肚七上八下 · 下锅八次，中间提七次，最后在绿格捞出 +25。','Tripe trick · Eight dips with seven lifts between them. Finish in green for +25.')+'</p>'+
     '<p>'+lang('油碟合拍 · 香油打底，毛肚加香菜，肥牛加蚝油。火候正好多得 5 分。','Pair sesame oil with cilantro for tripe or oyster sauce for beef. A tender bite earns +5.')+'</p>'
 }
 function receipt(){
   return '<strong>'+lang(v.picnic?'街坊点评':'老板点评',v.picnic?'Neighbour’s verdict':'Chef’s verdict')+' · '+q.score+lang(' 分',' pts')+'</strong>'+
     q.plate.map((bite,i)=>'<div><b>'+(i+1)+' · '+potName(bite.food)+'</b><span>'+potName(bite.mark)+
       (bite.badge?' · '+potName('badge'):'')+(bite.paired?' · '+potName('paired'):'')+'</span><b>+'+bite.score+'</b></div>').join('')
 }
 let last='';
 function paint(){
   const state=q.pause?'pause':q.phase,final=state==='done',ready=state==='ready',dip=state==='dip';
   const mark=Scald.grade(q),key=[state,q.food,q.sauce,q.dips,q.counted,q.index,q.score,mark,!!q.held,touchUI,padActive].join();
   if(q.pause)pointer=null;
   if(dip||key!==last)needle.style.left=(100*q.heat/Scald.limit).toFixed(2)+'%';
   if(key===last)return;
   last=key;
   panel.dataset.state=state;panel.dataset.food=q.food;
   write(pauseBtn,(q.pause?resumeLabel:pauseLabel)+(padActive?' ≡':touchUI?'':' P'));
   write(exitBtn,leaveLabel+(padActive?' B':''));
   write(food,potName(q.food));write(count,(q.index+1)+' / 3');
   write(score,q.score+lang(' 分',' pts'));
   marks.forEach((el,i)=>{
     const k=q.marks[i]||'';
     el.dataset.mark=k;write(el,k==='tender'?'✓':k?'×':'');
     el.title=k?potName(k):''
   });
   const [title,voice,primary,secondary,instruction]=potCue(q,v.picnic,padActive,touchUI);
   grade.dataset.mark=q.pause||final?'':ready?q.marks.at(-1)||'':mark;
   write(grade,title);write(talk,voice);talk.hidden=!voice;write(clue,instruction);
   const summary=final||q.pause;
   tray.hidden=dressing.hidden=meter.hidden=summary;
   card.hidden=!summary;
   if(summary)card.innerHTML=q.pause?help():receipt();
   more.hidden=!secondary;more.disabled=!secondary;
   action.disabled=!['ready','dip','lift','taste','done','pause'].includes(state);
   write(action.firstElementChild,primary);hint(action,'E','A');
   write(more.firstElementChild,secondary);hint(more,'F','X');
   for(const [id,k,key,pad] of options){
     const btn=$(id),ingredient=typeof k==='string';
     btn.disabled=!(ready||!ingredient&&state==='lift');
     btn.setAttribute('aria-pressed',String(ingredient?q.food===k:!!(q.sauce&k)));
     hint(btn,key,pad)
   }
   const tripe=q.food==='tripe',ups=min(7,max(0,q.dips-Number(dip&&q.counted)));
   write(beat.firstElementChild,tripe?potName('badge'):lang('慢涮肥牛','Slow dip'));
   write(beat.lastElementChild,tripe?lang('上 '+ups+' · 下 '+q.dips,'Up '+ups+' · Down '+q.dips):lang('下锅 '+q.dips+' 次','Dips '+q.dips));
   beat.children[1].hidden=!tripe;
   dots.forEach((el,i)=>el.classList.toggle('counted',i<q.dips));
   beat.dataset.bonus=String(Scald.secret(q))
 }
 return {paint}
}
