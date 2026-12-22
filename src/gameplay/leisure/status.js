 function verb(p){return p.verb||(p.recline?'躺下':useVerb[p.kind])}
 function hint(q){
   if(q.p.kind==='flatSeat')return WalkupLife.hint(q);
   if(q.p.kind==='classSeat')return ClassroomSeats.hint();
   if(q.p.kind==='ear')return EarCare.hint();
   if(q.p.gym)return CityGym.hint(q);
   const leave=touchUI?'点结束':padActive?'→ 离开':'E 离开';
   if(q.p.parkTrain)return window.parkLanguage.en?(touchUI?'Exit':padActive?'→':'E')+' · Return to platform':(touchUI?'点下车':leave)+'　返回站台';
   if(q.mode==='food')return q.finishing?'等待结算':(touchUI?'点结束取消':padActive?'→ 取消':'E 取消')+'　吃完扣款';
   if(q.p.lunchSeat)return window.parkLanguage.en?'Walk to leave':leave+'　走动也可起身';
   if(q.office)return leave+'　电脑工位';
   if(q.p.rollSeat)return window.parkLanguage.en?'Left / right foot brake · Move forward to stand':'左右脚刹车　'+leave;
   if(q.p.streetScene&&CityLife.canShuffle(q.p.streetScene)){
     const keys=touchUI||padActive?'↔':'A / D';
     return window.parkLanguage.en?keys+' Slide stool · '+(touchUI?'Stand':padActive?'→':'E')+' to leave':
       keys+' 挪凳子　'+(touchUI?'点起身':padActive?'→ 起身':'E 起身')
   }
   if(q.mode==='bench')return (touchUI?'走动或点起身':padActive?'→ 起身':'E 或移动起身')+'　每 2 秒恢复 6 生命';
   if(q.mode==='vending')return q.consumed?'捡起空瓶，回收换金币':'饮用水 · 2 金币　'+(touchUI?'点结束取消':padActive?'→ 取消':'E 取消');
   const key=touchUI?task(q):padActive?'RT':'空格';
   return (q.reps?'点按 ':'按住 ')+key+(touchUI?'':' '+task(q))+'　'+leave
 }
 function hideCard(){
   if(typeof WalkupLife!=='undefined')WalkupLife.hide();
   const card=$('leisureCard');
   if(card)card.hidden=true;
   $('hud').classList.remove('onBreak');$('battle').classList.remove('onBreak');
   const btn=$('fireTouch');delete btn.dataset.fit;btn.removeAttribute('aria-label')
 }
 function card(){
   const q=current(),card=$('leisureCard');
   if(!q||q.office){if(!card.hidden)hideCard();return}
   const k=q.mode,reward=q.age<q.noticeAt;
   if(card.hidden){
     card.hidden=false;$('hud').classList.add('onBreak');$('battle').classList.add('onBreak');
     if(touchUI)put('mobTalk',stationLabel());
     const btn=$('fireTouch');
     if(exercise(k)){btn.dataset.fit=task(q);btn.setAttribute('aria-label',task(q))}
     card.classList.toggle('meal',k==='food');
     card.classList.toggle('ear',q.p.kind==='ear');
     card.classList.toggle('parkTrain',!!q.p.parkTrain);
     put('leisureName',q.p.kind==='ear'?EarCare.title():q.p.kind==='classSeat'||q.p.gym||k==='food'||q.p.streetScene||q.p.lunchSeat||q.p.parkTrain||q.p.rollSeat?q.p.title:q.p.recline?'躺椅':q.p.sofa?'沙发':names[k])
   }
   let detail='',ratio=0;
   if(q.p.kind==='flatSeat'){
     ({ratio,detail}=WalkupLife.status(q))
   }else if(q.p.kind==='ear'){
     ({ratio,detail}=EarCare.status(q))
   }else if(q.p.kind==='classSeat'){
     ratio=1;detail=ClassroomSeats.location(q)
   }else if(q.p.gym){
     ({ratio,detail}=CityGym.status(q))
   }else if(q.p.parkTrain){
     ratio=q.progress||0;detail=q.line
   }else if(q.p.rollSeat){
     ratio=q.p.rollSeat.speed/6.8;detail=q.p.rollSeat.speed.toFixed(1)+' m/s'
   }else if(q.p.lunchSeat){
     ratio=clamp(q.age/8);detail=q.p.caption
   }else if(k==='bench'){
     ratio=clamp(q.age/2);detail='心情 '+guard.mood+'　'+floor(q.age)+' 秒'
   }else if(k==='food'){
     ratio=min(.995,q.age/q.duration);
     detail=q.finishing?'等待结算':q.cooking||'正在进食 · '+floor(ratio*100)+'%';
     let quote=$('mealQuote');
     if(!quote){
       quote=document.createElement('small');quote.id='mealQuote';card.append(quote)
     }
     put('mealQuote',q.line);
   }else if(k==='vending'){
     ratio=clamp(q.age/1.51);detail=q.consumed?'已喝完':q.age<.42?'取水中':'喝水中'
   }else if(q.reps){
     ratio=(q.effort+q.stroke)/3;detail=q.done+' 组　'+q.effort+' / 3 次'
   }else{
     ratio=q.effort/5;
     detail=q.done+' 组　'+(k==='spin'?round(q.speed)+' 转/分':q.speed.toFixed(1)+' km/h')
   }
   card.classList.toggle('earned',reward);
   put('leisureValue',reward?q.notice:detail);
   $('leisureFill').style.transform='scaleX('+(reward?1:ratio).toFixed(3)+')'
 }
