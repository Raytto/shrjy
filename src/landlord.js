// 浣溪茶府 · 经典三人局。出牌、过牌与两位牌友的计时都属于当前桌，
// 不挂常驻定时器，也不动背包、麻将金币或挑战积分。
const Landlord=(()=>{
 const D=DouDizhu,locals=['我','蓉姐','川哥'],suits=['♣','♦','♠','♥'],full=['梅花','方块','黑桃','红桃'];
 let room,s,quick=false,delay=0,round=0,selection=[],dialog='',tip='',names=locals,network=null,deadline=0;
 const L=(cn,en)=>window.parkLanguage?.en?en:cn;
 const button=(id,text,primary=false,disabled=false)=>'<button type="button" data-dd="'+id+'"'+
   (primary?' class="ddHot"':'')+(disabled?' disabled':'')+'>'+text+'</button>';
 const role=i=>s.owner<0||s.phase==='bid'?'':i===s.owner?'地主':'农民';
 function card(id,pick=false){
   if(id===null)return '<span class="ddBack"></span>';
   const r=D.rank(id),joker=r>12,suit=joker?'王':suits[id%4],red=!!(id%2),face=D.ranks[r];
   const label=joker?face+'王':full[id%4]+face,tag=pick?'button':'span';
   return '<'+tag+' class="ddCard'+(red?' ddRed':'')+(joker?' ddWild':'')+'"'+
      (pick?' type="button" data-card="'+id+'" aria-pressed="'+selection.includes(id)+'"':'')+
      ' aria-label="'+label+'"><b>'+face+'</b><i>'+suit+'</i><strong aria-hidden="true">'+
      (joker?'♛':suit)+'</strong></'+tag+'>'
 }
 function avatar(i){
   const left=i===1;
   return '<svg aria-hidden="true" viewBox="0 0 48 48"><circle cx="24" cy="24" r="23" fill="'+
    (left?'#d9ac77':'#8abfb6')+'"/><path fill="#292732" d="'+(left?
     'M7 39V23C5 2 40 -1 41 20V37L32 41H13Z':'M9 25V11L19 9L18 6L33 7L40 14V25Z')+
    '"/><path d="M8 40Q22 27 40 40Q24 54 8 40" fill="'+(left?'#b03c37':'#275a65')+
    '"/><path fill="#ffdbad" d="M12 23Q23 21 26 13Q29 20 36 20V25Q36 35 24 36Q12 35 12 25Z"/>'+
    '<g fill="#322530"><circle cx="18" cy="24" r="1.6"/><circle cx="30" cy="24" r="1.6"/></g>'+
    '<path d="M21 30Q24 33 27 30" stroke="#9d5334" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>'
 }
 function playerBox(i){
   const h=s.history[i],bid=s.marks[i];
   const act=s.phase==='bid'||s.phase==='redeal'?bid==null?'':bid?bid+' 分':'不叫':
     h?.pass?'不要':h?.name||'';
   const p=s.players?.[i];
   return '<div class="ddPlayer'+(s.turn===i&&s.phase!=='end'?' ddActive':'')+'">'+(p&&!p.bot?Online.icons(p.avatar):avatar(i))+
      '<div><b>'+names[i]+'</b><span>'+role(i)+'</span></div><div class="ddCount">'+s.hands[i].length+' 张</div>'+
      '<em>'+act+'</em></div>'
 }
 function modal(){
   if(!dialog&&s.phase!=='end')return '';
   let title,body,actions;
   if(dialog==='rules'){
     title='斗地主玩法';
     body='<p>每人 17 张。轮到你时可以叫更高分或不叫。叫 3 分直接当地主，全都不叫则重新发牌。地主拿 3 张底牌先出，两位农民合作对抗地主。谁先出完，所在一方就赢。</p>'+
       '<p>从小到大为 3 到 A、2、小王、大王。跟牌须牌型和张数相同，点数更大。两家都不要，上家重新领出。炸弹可压普通牌，王炸最大。</p>'+
       '<p>可出单张、对子、三张、三带一、三带一对、四带二或两对。顺子至少五张，连对至少三对，飞机至少两组三张。连续牌型不可含 2 或王。飞机可按组数带单张或对子，翅膀的点数须各不相同。</p>'+
       '<p>点牌选中，再点取消。提示会代选可出的牌。仅在本桌分胜负。</p>';
     actions=button('back','知道了',true)
   }else if(dialog==='leave'){
     title='要离桌吗？';body='<p>'+(network?L('路人会接手本局。','A local will finish the hand for you.'):'这局将结束，重新入座时会再发牌。')+'</p>';
     actions=button('leave','离桌')+button('back','接着打',true)
   }else{
     const won=(s.winner===s.owner)===(s.owner===0);
     title=(won?'你赢了':'惜败')+' · '+role(s.winner)+'胜';
     body='<p>'+names[s.winner]+'先出完手牌</p><ul>'+s.hands.map((h,i)=>
       '<li><b>'+names[i]+'</b><span>'+role(i)+'</span><strong>'+(h.length?'剩 '+h.length+' 张':'出完')+'</strong></li>').join('')+'</ul>';
     if(!network)body+='<p>'+L('同桌继续','Next hand')+' · <span id="ddNext">10</span> s</p>';
     actions=button('leave','离桌')+button('again','再来一局',true)
   }
   return '<div class="ddShade"><section class="ddPanel" role="dialog" aria-modal="true" aria-label="'+title+'">'+
     '<h2>'+title+'</h2>'+body+'<footer>'+actions+'</footer></section></div>'
 }
 function status(){
   if(tip)return tip;
   if(s.phase==='end')return role(s.winner)+'胜';
   if(s.phase==='redeal')return '都不叫，重新发牌';
   if(s.turn)return (s.players?.[s.turn]?.name||names[s.turn])+(s.phase==='bid'?'在叫分':'在想怎么出');
   if(network&&!network.waiting)return L('等候牌桌回应','Waiting for the table');
   if(s.phase==='bid')return s.bid?'轮到你，至少叫 '+(s.bid+1)+' 分':'轮到你叫分';
   if(selection.length){
     const v=D.read(selection);
     return !v?'请重新组合牌型':D.beats(v,s.last)?'已选 '+v.name:'要压过上一手牌'
   }
   return s.last?'轮到你跟牌':'轮到你先出'
 }
 function controls(){
   if(s.phase==='bid')return button('bid0','不叫',false,!!s.turn)+[1,2,3].map(n=>
     button('bid'+n,n+' 分',n===3,!!s.turn||n<=s.bid)).join('');
   if(s.phase!=='play')return '';
   const play=!s.turn&&D.beats(D.read(selection),s.last);
   return button('pass','不要',false,!!s.turn||!s.last)+button('hint','提示',false,!!s.turn)+
      button('clear','重选',false,!selection.length)+button('play','出牌',true,!play)
 }
 function update(){
   const msg=room.querySelector('.ddMessage');
   msg.textContent=status();room.querySelector('.ddActions').innerHTML=controls()
 }
 function paint(){
   const v=s.last||s.previous,kitty=(s.phase==='bid'||s.owner===-1?[null,null,null]:s.kitty).map(id=>card(id)).join('');
   const middle=v?'<div class="ddLead">'+(s.last?names[v.i]+'　'+v.name:'上轮牌面　·　'+names[v.i]+'先出')+'</div>'+
     '<div class="ddPlayed" style="--n:'+v.n+';opacity:'+(s.last?1:.55)+'">'+v.ids.map(id=>card(id)).join('')+'</div>':
     '<div class="ddMark">'+(s.owner===-1?'叫地主':names[s.turn]+'先出')+'</div>';
   const hand=s.hands[0],small=hand.length>10;
   room.innerHTML='<div class="ddGame"'+(dialog||s.phase==='end'?' inert':'')+'>'+
     '<header><b>斗地主</b><span>'+(quick?'手机练习':'浣溪茶府')+'　·　第 '+round+' 局 '+(network?'<b id="ddClock"></b>':'')+'</span><nav>'+button('rules','玩法')+button('exit','离桌')+'</nav></header>'+
     '<div class="ddFelt"><div class="ddSeats">'+playerBox(1)+'<div class="ddKitty">'+kitty+'</div>'+playerBox(2)+'</div>'+
     '<div class="ddMiddle">'+middle+'</div>'+
     '<div class="ddStatus"><strong>我'+(role(0)?' · '+role(0):'')+'　'+hand.length+' 张</strong>'+
     '<span class="ddMessage" role="status"></span><div class="ddActions"></div></div></div>'+
     '<div class="ddHand'+(small?' ddLarge':'')+'" style="--n:'+max(1,hand.length)+';--half:'+ceil(hand.length/2)+'">'+
       hand.map(id=>card(id,true)).join('')+'</div></div>'+modal();
   update()
 }
 function chirp(loud=false){
   const f=loud?716:488;tone(f,f*.69,.047,.061,'triangle')
 }
 function deal(repeat=false){
   if(!repeat)round++;
   s=D.deal(Math.random,repeat?s.turn:(round-1)%3);
   if(repeat)s.turn=(s.turn+1)%3;
   selection=[];tip=dialog='';delay=.91;paint();chirp()
 }
 function submit(action){
   const call=s.phase==='bid',actor=s.turn;
   if(network){
     if(actor||!network.waiting||!Online.send({t:'activity.play',room:network.room,hand:network.hand,
        serial:s.serial,op:call?'bid':'play',x:action}))return;
     network.waiting=false;update();return
   }
   if(!(call?D.call(s,action):D.play(s,action)))return;
   if(!actor||call)selection=[];
   tip='';delay=s.phase==='redeal'?1.61:call?1.12:.98;
   chirp(!call&&!!action.length);
   if(s.phase==='end'){delay=10;tone(718,1060,.21,.06,'triangle',.07)}
   paint()
 }
 function step(dt){
   if(TableSeats.tick()||!room||gate!=='landlord'||dialog||document.hidden)return;
   if(network){
     const clock=$('ddClock');
     if(clock)UI.write(clock,max(0,ceil((deadline-performance.now())/1000))+'s');
     return
   }
   if(s.phase==='end'){
     if((delay-=dt)<=0)return deal();
     const clock=$('ddNext');if(clock)UI.write(clock,String(ceil(delay)));
     return
   }
   if(s.turn===0&&s.phase!=='redeal'||(delay-=dt)>0)return;
   if(s.phase==='redeal')return deal(true);
   submit(s.phase==='bid'?D.bidAdvice(s):D.hint(s,true))
 }
 function leave(force=false){
   if(network&&!force&&!Online.send({t:'activity.leave',room:network.room}))return Online.notice(L('正在重连，请稍后再试。','Reconnecting. Try again shortly.'));
   room=s=network=null;dialog='';selection=[];names=locals;
   document.body.classList.remove('playingTiles');closeSheet(true);cool=.24;display(.001)
 }
 function command(k){
   if(k==='back'||k==='exit'&&dialog){dialog='';paint();return}
   if(k==='leave'&&(dialog==='leave'||s.phase==='end'))return leave();
   if(dialog)return;
   if(k==='exit'){
     if(s.phase==='end')return leave();
     dialog='leave';paint();return
   }
   if(k==='rules'){dialog='rules';paint();return}
   if(k==='again'&&s.phase==='end'&&!network)return deal();
   if(s.turn)return;
   if(s.phase==='bid'&&k.startsWith('bid'))return submit(+k.slice(3));
   if(s.phase!=='play')return;
   if(k==='pass')return submit([]);
   if(k==='play'&&selection.length)return submit(selection);
   if(k==='hint'||k==='clear'){
      selection=k==='hint'?D.hint(s):[];
      tip=k==='hint'&&!selection.length?'没有更大的牌，可以点不要':'';
      for(const el of room.querySelectorAll('[data-card]'))el.setAttribute('aria-pressed',String(selection.includes(+el.dataset.card)));
      update();chirp()
   }
 }
 function open(p,practice=false,settled=false){
   if(!guard||gate||vehicle)return;
   if(practice){
     if(!Online.active||!Online.me?.hp||Online.me.activity||race||shootout||Subway.active())return
   }else if(!settled){
     if(!p?.o?.cards||p.o.dead||p.o.falling)return;
     if(Online.active&&!Online.arena)return ActivityNet.table(p);
     return TableSeats.local('landlord',p,()=>open(p,false,true))
   }
   quick=practice;
   bootSound();openSheet('landlord','<div id="ddRoom"></div>');
   room=$('ddRoom');document.body.classList.add('playingTiles');round=0;if(!network)deal();
   room.addEventListener('click',e=>{
     const btn=e.target.closest('button');
     if(!btn||btn.disabled||!room||gate!=='landlord')return;
     if(btn.dataset.dd)return command(btn.dataset.dd);
     if(dialog||s.phase!=='play'||btn.dataset.card==null)return;
     const id=+btn.dataset.card,j=selection.indexOf(id);
     if(j===-1)selection.push(id);else selection.splice(j,1);
     btn.setAttribute('aria-pressed',String(j===-1));tip='';update();chirp()
   })
 }
 function unseat(id){
   if(network&&(!id||network.room===id))leave(true)
 }
 function remote(m){
   const next=m.s;
   if(!network||network.room!==m.room||network.hand!==m.hand||gate!=='landlord'){
     unseat();Online.close();if(gate)closeSheet(true);
     network=m;open(null,false,true);
     if(!room){network=null;return false}
   }
   if(s&&next.serial<s.serial)return true;
   const changed=!s||next.serial!==s.serial;
   // Peers only disclose counts. Advice can consider their hand lengths.
   next.hands=next.hands.map((a,i)=>i?Array(a).fill(null):a);
   round=m.hand;network=m;s=next;deadline=performance.now()+m.left;
   names=next.players.map((p,i)=>i?Online.esc(p.name)+(p.bot?L(' · 路人',' · Local'):p.away?L(' · 重连',' · Away'):''):L('我','You'));
   if(changed){selection=[];tip='';chirp(!!s.last)}
   if(s.phase==='end'){
     dialog='';
     const win=(s.winner===s.owner)===(s.owner===0);
     TableSeats.end(m,win?L('上局 · 你赢了','Last hand · You won'):L('上局 · 惜败','Last hand · You lost'),
       names.map((n,i)=>'<div><b>'+n+'</b><span>'+role(i)+' · '+s.hands[i].length+L(' 张',' cards')+'</span></div>').join(''))
   }
   paint();return true
 }
 function key(e,k){
   if(TableSeats.key(e,k))return true;
   if(k==='Tab'||(k==='Space'||k==='Enter')&&e.target.closest?.('#ddRoom button'))return true;
   e.preventDefault();if(e.repeat)return true;
   if(k==='Escape')command('exit');
   else if(k==='KeyH')command('hint');
   else if(k==='KeyR')command('clear');
   else if(k==='Space')command('pass');
   else if(k==='Enter')command(s.phase==='end'?'again':'play');
   else if(/^Digit[0-3]$/.test(k))command('bid'+k.at(-1));
   return true
 }
 return {open,step,key,remote,unseat,state:()=>s&&({phase:s.phase,turn:s.turn,owner:s.owner,winner:s.winner,round,
   held:s.hands.map(h=>h.length),played:s.played.length,selected:selection.length})}
})();
