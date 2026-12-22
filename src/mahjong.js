/* @include gameplay/table-seats.js */
// An in-world placed table owns the session. Wallet and score are per run,
// separate from challenge points. Leaving early completes the same round once.
const Mahjong=(()=>{
 const B=BloodBattle,localNames=['我','阿程','老唐','小苏'];
 let autoDiscard='';
 let names=localNames,network=null,deadline=0,dealAt=0,shownCash;
 const money=g=>g?.teaChips??200000,fmt=n=>n.toLocaleString('zh-CN');
 const sign=n=>(n>0?'+':'')+fmt(n);
 const button=(k,label,cl='',attr='')=>'<button type="button" data-ma="'+k+'" class="'+cl+'" '+attr+'>'+label+'</button>';
 const pane=(title,body)=>'<section class="teaPanel" role="dialog" aria-label="'+title+'"><h2>'+title+'</h2>'+body+'</section>';
 let table,view,game,chosen=[],unit=1,elapsed=0,delay=0,dialog='',fast=false,bank,room,dirty=false;
 const serializable=()=>game&&({stage:game.phase,turn:game.turn,wall:game.wall.length,paid:game.paid,delta:game.ps[0].delta});
 const practice=()=>!!table?.streetPractice;
 const practiceText=()=>window.parkLanguage?.en?'Practice · No cost or rewards':'街头练习 · 无消费无奖励';
 function hint(msg){
   const b=$('teaHint');if(b)b.textContent=msg
 }
 function balance(){
   if(practice())return '<span class="teaBank" translate="no">'+practiceText()+'</span>';
   if(network)return '<span class="teaBank">¥ '+fmt(Online.me.cash)+'</span>';
   return '<span class="teaBank"><i>金</i> '+fmt(money(guard))+'</span>'
 }
 function settle(){
   if(game.phase!=='end'||game.paid)return;
   if(practice()){game.paid=true;game.events.push({name:'牌局结束'});return}
   guard.teaChips=bank+game.ps[0].delta;
   game.paid=true;game.events.push({name:'结算'});
   if(guard.teaChips>bank)for(let n=0;n<3;n++)tone(430+126*n,500+133*n,.18,.047,'sine',n*.083)
 }
 const teammates=()=>!!network&&game.ps.some((p,i)=>i&&!p.bot);
 function result(){
   const gain=game.ps[0].delta;
   const line=(p,i)=>'<li><b>'+names[i]+'</b><span>'+(p.win?
        (p.win.id===null?'':names[p.win.from]+'点炮　')+p.win.pattern:
        p.hand.some(id=>B.suit(id)===p.missing)?'花猪':B.readyValue(p)?'听牌':'未胡')+'</span><strong class="'+(p.delta>=0?'plus':'minus')+'">'+sign(p.delta)+(network||practice()?' 分':'')+'</strong></li>';
   const checks=[...new Set(game.ledger.map(q=>q.why).filter(q=>['退税','查大叫','查花猪'].includes(q)))];
   return pane(game.wins.length===3?'三家已胡':'牌墙摸完',
     (network?receipt():practice()?'<p>'+balance()+'</p>':'<p>底分 '+unit+'　　本局 '+sign(gain)+'　　'+balance()+'</p>')+
     '<ul>'+game.ps.map(line).join('')+'</ul>'+
     (checks.length?'<p>流局清算　'+checks.join(' · ')+'</p>':'')+
     (practice()?'<p>同桌继续 · <span id="teaNext">10</span> s</p>':teammates()?'<p>再约同桌，沿用规则。大家重新准备后才开局。</p>':'')+
     '<footer>'+button('leave','离桌')+button('again',teammates()?'再来一局 · 同桌':'再来一局','teaHot')+'</footer>')
 }
 function popup(){
   if(dialog==='rules')return pane('四川麻将 · 血战到底',
     (network?'<div class="teaReturn"><strong id="teaUrgent" role="timer"></strong>'+button('back','回牌桌','teaHot')+'</div>':'')+
     '<p>四人用万、筒、条共 108 张。先换三张同花色的牌，各自定缺，手里还有缺门牌时必须先打。可以碰、杠、胡，不吃牌。</p>'+
     '<p>四组顺子或刻子加一对将，或者七对。自摸、碰碰胡、每根、杠上花、杠上炮、抢杠胡各加一番，清一色、七对、金钩钓各加两番。每番翻倍，最高 16 倍。</p>'+
     '<p>明杠点杠者付两份，暗杠各付两份，补杠各付一份。自摸由仍在打的各家付，点炮由一家付，可一炮多响。胡了离场，其余人接着打。</p>'+
     '<p>三家胡或牌墙摸完结算。流局查花猪、查大叫，未听者退杠分。'+
      (network?'联网牌局不会暂停，超时由电脑出牌。'+(network.fee?'只用游戏币，每人本局输赢上限 '+network.fee+' 元。':'本局不计收支。'):practice()?practiceText():'金币仅在本局游戏有效。')+
      '</p><footer>'+button('back','知道了','teaHot')+'</footer>');
   if(network&&dialog==='leave')return pane('要先离桌吗？','<p>电脑将接手你的牌。'+(network.fee?'离桌后预留的 '+network.fee+' 元不再返还。':'')+'</p><footer>'+button('back','继续打','teaHot')+button('settle','确认离桌')+'</footer>');
   if(practice()&&dialog==='leave')return pane('要先离桌吗？','<p>'+practiceText()+'</p><footer>'+button('back','继续打','teaHot')+button('endPractice','确认离桌')+'</footer>');
   if(dialog==='leave')return pane('要先离桌吗？','<p>余下的牌由电脑代打，本局输赢正常结算。</p><footer>'+button('back','接着打','teaHot')+button('settle','代打结算')+'</footer>');
   if(!game)return pane('血战到底',
     '<p>四川麻将　·　四人局　　'+balance()+'</p><div class="teaUnit" role="group" aria-label="选择底分">'+
     B.base.map(v=>button('unit'+v,ItemPrice.tag(v,money(guard),String,'coins'),unit===v?'teaHot':'','aria-pressed="'+(unit===v)+'"')).join('')+
     '</div><p>每份 '+ItemPrice.tag(unit,money(guard),String,'coins')+' 金币　·　四番封顶</p><footer>'+(table.o.houseTable?button('leave','离桌'):button('retrieve','收回麻将桌'))+
     button('go','开打','teaHot',unit>money(guard)?'disabled':'')+'</footer>');
   if(game.phase==='end')return result();
   return ''
 }
 function ui(){
   if(network)shownCash=Online.me.cash;
   const s=game,modal=popup();
   let msg='',controls='',ribbon='',notice='';
   if(s&&s.phase!=='end'){
     const p=s.ps[0],last=s.last;
     ribbon=s.ps.map((q,i)=>'<div class="teaSeat tS'+i+(s.turn===i?' turn':'')+(q.win?' won':'')+'">'+
       (network&&!q.bot&&q.avatar>=0?Online.icons(q.avatar):'')+'<b>'+names[i]+'</b>'+
       '<span>'+(q.win?'胡 '+q.win.order:q.missing>=0?'缺'+B.suits[q.missing]:'')+'</span>'+
       (q.delta?'<strong>'+sign(q.delta)+'</strong>':'')+'</div>').join('');
     if(elapsed<1.65)msg='牌友入座';
     else if(network&&!network.waiting&&(s.phase==='swap'||s.phase==='missing'||s.phase==='turn'&&s.turn===0)){
       msg=network.pending?'已提交，等 '+network.pending+' 位牌友':'已提交，等待发牌'
     }else if(s.phase==='swap'){
       msg='选三张同花色的牌　'+chosen.length+' / 3';
       controls=button('suggest','推荐')+button('swap','换三张','teaHot',chosen.length===3?'':'disabled')
     }else if(s.phase==='missing'){
       msg='定缺一门，先打完这个花色';
       controls=B.suits.map((v,i)=>button('lack'+i,'缺'+v+' · '+p.hand.filter(id=>B.suit(id)===i).length)).join('')
     }else if(s.phase==='reply'&&s.options){
       msg=names[last.from]+(last.rob?' 补杠 ':' 打出 ')+B.label(last.id);
       controls=button('pass','过')+(s.options.pong?button('pong','碰'):'')+(s.options.kong?button('kong','杠'):'')+
         (s.options.hu?button('hu','胡　×'+s.options.hu.mult,'teaHot'):'')
     }else if(s.phase==='turn'&&s.turn===0){
       const c=B.ability(s);
       msg=c.out.length!==p.hand.length?'先打完'+['万字牌','筒子','条子'][p.missing]:'选一张牌打出';
       if(chosen.length)msg=B.label(chosen[0])+'　再点一次出牌';
       if(c.hu)controls+=button('hu','自摸 ×'+c.hu.mult,'teaHot');
       for(const k of c.kong)controls+=button('kong'+k,'杠 '+B.label(k*4));
       controls+=button('suggest','提示')+button('out','出牌','teaHot',chosen.length?'':'disabled')
     }else{
       msg=p.win?'已胡牌，观战中':names[s.turn]+'　'+(s.phase==='draw'?'摸牌':s.phase==='reply'?'打出 '+B.label(last.id):'正在出牌');
       if(network&&s.phase==='reply'&&!p.win)msg='等牌友回应';
       if(p.win&&!network)controls=button('skip','直接看结算','teaHot')
     }
     if(s.events.length){
       const event=s.events[0];
       if(event.name==='换三张')notice=['','逆时针换牌','对家换牌','顺时针换牌'][s.dir];
       else if(event.who!==undefined&&event.name!=='摸牌')notice=s.events.map(e=>{
         if(e.who===undefined)return '';
         const q=s.ps[e.who],name=network&&e.who?q.name+(q.bot?' · AI':''):names[e.who];
         return name+'　'+e.name+(e.id!=null?' '+B.label(e.id):'')
       }).join('　')
     }
     if(!network&&!B.decision(s)&&!p.win)controls+=button('speed',fast?'常速':'加速');
     if(network?.waiting||network?.left>0&&elapsed>=1.65)msg+='　<b id="teaClock"></b>'
   }
   $('teaTop').innerHTML='<div>'+(practice()?balance():'<b>血战到底</b>')+(s?(practice()?'　余 '+s.wall.length+' 张':'　底 '+s.unit+'　余 '+s.wall.length+' 张　'+balance()):'')+'</div><div>'+button('rules','玩法')+button('exit','离桌')+'</div>';
   $('teaSeats').innerHTML=ribbon;
   // On narrow portrait screens the full hand is less than a fingertip wide
   // per tile. Mirror the current hand only during the player's selection.
   let tiles='';
   if(s&&!modal&&elapsed>=1.65&&(!network||network.waiting)&&(s.phase==='swap'||s.phase==='turn'&&s.turn===0)){
     const hand=s.ps[0].hand,legal=s.phase==='turn'?B.ability(s).out:hand;
     tiles='<div id="teaTiles" role="group" aria-label="手牌">'+hand.map(id=>{
       const sel=chosen.includes(id),off=!legal.includes(id)||s.phase==='swap'&&!sel&&
         (chosen.length===3||chosen.length>0&&B.suit(chosen[0])!==B.suit(id));
       return '<button type="button" data-tile="'+id+'" data-suit="'+B.suit(id)+'" aria-pressed="'+sel+'"'+(off?' disabled':'')+'>'+B.label(id)+'</button>'
     }).join('')+'</div>'
   }
   $('teaBottom').innerHTML=s&&!modal?tiles+'<span id="teaHint">'+msg+'</span>'+controls:'';
   $('teaNotice').textContent=notice;
   // Do not reset the scroll position of the rules, or interrupt a
   // confirmation tap, just because another player discarded a tile.
   const overlay=$('teaModal');
   if(overlay.lastView!==modal){
     overlay.lastView=modal;overlay.innerHTML=modal;overlay.hidden=!modal
   }
   room.classList.toggle('inDeal',!!s&&!modal);
   room.classList.toggle('onIntro',!!s&&elapsed<1.65);
   dirty=true
 }
 function move(op,x){
   if(network){
     if(!network.waiting||!Online.send({t:'activity.play',room:network.room,hand:network.hand,serial:game.serial,op,x}))return false;
     network.waiting=false;chosen=[];view.hover(-1);ui();return true
   }
   if(!B.act(game,op,x))return false;
   chosen=game.phase==='missing'?game.received.slice():[];
   view.hover(-1);
   const kind=game.events[0]?.name;
   if(kind&&kind!=='定缺')tileSound(kind);
   delay=kind==='摸牌'?.419:kind==='打出'?.475:kind==='胡'||kind==='自摸'?.92:kind?.includes('杠')||kind==='碰'?.57:.33;
   settle();ui();return true
 }
 function tileSound(k){
   const pitch=k==='打出'?895:k==='摸牌'?557:770;
   if(!TownSound.tile?.(k)){
     tone(pitch,pitch*.42,.051,.084,'triangle');
     tone(pitch*1.71,pitch*.97,.034,.044,'sine',.008)
   }
   if(k==='胡'||k==='自摸')tone(689,987,.29,.107)
 }
 function start(){
   if(!practice()&&unit>money(guard)||game&&game.phase!=='end')return;
   bank=practice()?0:money(guard);game=B.newRound(unit);elapsed=0;chosen=[];fast=false;
   if(!view)view=TeaRoom.create(table.o);else view.reset();
   delay=1.65;dialog='';tileSound('开打');ui();step(.001)
 }
 function wrap(){
   if(network){
     if(game.phase!=='end'&&Online.send({t:'activity.leave',room:network.room}))unseat();
     return
   }
   if(!game||game.phase==='end'||game.paid)return;
   let cap=400;
   while(game.phase!=='end'&&--cap)if(!B.bot(game))throw Error('invalid play');
   settle();dialog='';chosen=[];ui()
 }
 function finish(retrieve=false){
   const p=table;
   if(game&&game.phase!=='end'){dialog='leave';ui();return}
   if(view)view.dispose();
   view=game=table=null;chosen=[];dialog='';room=null;network=null;names=localNames;
   document.body.classList.remove('playingTiles');closeSheet(true);cool=.24;
   if(p?.streetPractice){
     const seat=player.stool;
     p.seat.streetScene.tableInUse=false;
     if(seat?.p===p.seat){
       standUp(true);[player.a,player.p]=seat.look;viewCamera(.065)
     }
   }else if(retrieve)Angling.retrieve(p);
   display(.001)
 }
 function quit(){
   if(dialog){
     const line=dialog==='rules'&&autoDiscard;
     dialog='';autoDiscard='';ui();
     if(line)Online.notice(line);
     return
   }
   finish()
 }
 function pick(id){
   if(network&&!network.waiting)return;
   const p=game.ps[0];
   if(!p.hand.includes(id)||dialog||elapsed<1.65)return;
   if(game.phase==='swap'){
     if(chosen.includes(id))chosen=chosen.filter(x=>x!==id);
     else if(chosen.length>=3||chosen.length&&B.suit(chosen[0])!==B.suit(id))return hint('请选择三张同花色的牌');
     else chosen.push(id)
   }else if(game.phase==='turn'&&game.turn===0){
     if(!B.ability(game).out.includes(id))return hint('必须先打完缺门的牌');
     if(chosen[0]===id)return void move('out',id);
     chosen=[id]
   }else return;
   tileSound('选中');ui()
 }
 function command(k){
   if(k==='exit'||k==='back')return quit();
   if(k==='endPractice'&&practice()&&dialog==='leave'){game=null;return finish()}
   if(k==='rules'){autoDiscard='';dialog='rules';ui();ruleTime();return}
   if(k==='settle'||k==='skip')return wrap();
   if(dialog)return;
   if(k==='retrieve'&&!game&&!table.o.houseTable)return finish(true);
   if(k==='leave')return finish();
   if(k==='again'&&network&&game?.phase==='end'){
     const previous=network,group=teammates();
     if(!Online.connected)return Online.notice('正在重连，请稍后再约。');
     finish();ActivityNet.rematch(previous,group);return
   }
   if(k==='again'){if(game?.phase==='end'){if(practice())return start();game=null;view.dispose();view=null;display(.001);ui()}return}
   if(!game){
     if(k==='go')start();
     else if(k.startsWith('unit')&&B.base.includes(+k.slice(4))){unit=+k.slice(4);ui()}
     return
   }
   if(k==='speed'){fast=!fast;ui();return}
   if(elapsed<1.65||!B.decision(game)||network&&!network.waiting)return;
   if(k==='suggest'){
      const [op,x]=B.advice(game,network?0:null);
      if(op==='swap'||op==='out'){chosen=op==='swap'?x:[x];ui()}
      else hint(op==='hu'?'可以胡牌了':'可以开杠');
      return
   }
   if(k==='swap')move(k,chosen.slice());
   else if(k==='out'&&chosen.length===1)move('out',chosen[0]);
   else if(k.startsWith('lack'))move('missing',+k.slice(4));
   else if(k.startsWith('kong')&&game.turn===0)move('kong',+k.slice(4));
   else if(['pass','pong','kong','hu'].includes(k))move(k)
 }
 function street(p,ready=false){
   const o=p?.streetScene;
   if(!o?.tiles||o.full||o.gone||o.entry||o.tableInUse||p.o.dead||o.people.length!==3||
      !guard||gate||vehicle||player.stool||Online.active&&(Online.arena||Online.me?.activity))return;
   if(!ready){
     if(Online.active)ActivityNet.table(p);
     else TableSeats.local('mahjong',p,()=>street(p,true));
     return true
   }
   sitDown(p);o.tableInUse=true;
   open({streetPractice:true,seat:p,o:{x:o.x,z:o.z,y:o.y+.42,mahjong:true,houseTable:true,streetScene:o}});
   return true
 }
 function interrupted(o){
   if(!practice()||table.seat.streetScene!==o)return;
   game=null;finish()
 }
 function open(p,online=false,stake=0){
   if(!online&&!p?.streetPractice&&typeof Online!=='undefined'&&Online.active)return ActivityNet.table(p);
   if(!guard||gate||vehicle||!p?.o?.mahjong||p.o.dead)return;
   if(!online&&!p.streetPractice&&!stake)return TableSeats.local('mahjong',p,v=>open(p,false,v));
   table=p;dialog='';chosen=[];game=null;view=null;elapsed=0;unit=stake||1;bootSound();
   document.body.classList.add('playingTiles');
   openSheet('mahjong','<div id="teaRoom"><div id="teaTop"></div><div id="teaSeats"></div><div id="teaNotice"></div><div id="teaBottom"></div><div id="teaModal"></div></div>');
   room=$('teaRoom');
   room.addEventListener('click',e=>{
     const tile=e.target.closest('[data-tile]');
     if(tile){if(!tile.disabled&&game)pick(+tile.dataset.tile);return}
     const btn=e.target.closest('[data-ma]');
     if(btn){if(!btn.disabled)command(btn.dataset.ma);return}
     if(!view||e.target.closest('#teaModal,#teaTop,#teaBottom'))return;
     const id=view.hit(e.clientX,e.clientY);if(id!==null)pick(id)
   });
   room.addEventListener('pointermove',e=>{
     if(!view||dialog)return;
     const id=view.hit(e.clientX,e.clientY);view.hover(id);room.style.cursor=id===null?'':'pointer'
   });
   if(practice()||stake)start()
 }
 function ruleTime(){
   const status=$('teaUrgent');if(!status||!network)return;
   const sec=max(0,ceil((deadline-performance.now())/1000));
   const line=network.waiting?'轮到你了 · '+sec+' s':autoDiscard||'牌局进行中';
   if(status.textContent!==line)UI.write(status,line)
 }
 function step(t){
   if(TableSeats.tick())return;
   if(!game||!view||gate!=='mahjong')return;
   if(network&&Online.me&&shownCash!==Online.me.cash){
     shownCash=Online.me.cash;
     for(const el of room.querySelectorAll('.teaBank'))el.textContent='¥ '+fmt(shownCash)
   }
   // Resolve two simultaneous presses deterministically after the peer
   // pose arrives, without creating a second paid room or a seat lease.
   if(practice()&&Online.active&&CityLife.occupiedTiles(table.seat.streetScene,true)){
     interrupted(table.seat.streetScene);
     return Online.notice(window.parkLanguage?.en?'Another player got there first.':'这把有人先坐下了，等下轮嘛。')
   }
   if(practice()&&(player.stool?.p!==table.seat||table.seat.o.dead||
        table.seat.streetScene.people.some(n=>n.streetDown||n.captured)))return interrupted(table.seat.streetScene);
   if(dialog){if(dialog==='rules')ruleTime();return}
   const prev=elapsed;elapsed+=t;
   if(network&&elapsed<1.65)elapsed=max(elapsed,(performance.now()-dealAt)/1000);
   if(prev<1.65&&elapsed>=1.65)ui();
   const dt=t*(fast?1.86:1);
   delay-=dt;
   if(practice()&&game.phase==='end'){
     if(delay<=-10)return start();
     const left=$('teaNext');if(left)left.textContent=ceil(10+min(0,delay))
   }
   if(network){
     const clock=$('teaClock');
     if(clock){
       const n=Math.max(0,Math.ceil((deadline-performance.now())/1000));
       if(clock.textContent!==n+'s'){clock.textContent=n+'s';clock.style.color=n<5?'#ffac87':'#ffda81'}
     }
   }else if(delay<=0&&game.phase!=='end'&&!B.decision(game))move(...B.advice(game));
   if(dirty||game.phase!=='end'||delay>-.45){
     view.paintView(dt,game,chosen,elapsed);dirty=false
   }
 }
 function key(e,k){
   if(TableSeats.key(e,k))return true;
   if(k==='Tab')return true;
   if((k==='Enter'||k==='Space')&&e.target.closest?.('[data-ma],[data-tile]'))return true;
   e.preventDefault();if(e.repeat)return true;
   if(k==='Escape')quit();
   else if(k==='KeyR'&&!game&&!dialog)command('retrieve');
   else if(!game&&!dialog&&(k==='Enter'||k==='KeyE'))start();
   else if(!dialog&&game){
     if(k==='Space'||k==='Enter'){
        if(game.phase==='end')finish();
        else if(game.phase==='reply'&&game.options)command('pass');
        else if(chosen.length)command(game.phase==='swap'?'swap':'out')
     }
     if(k==='KeyH')command('suggest')
   }
   return true
 }
 /* @include online/activity-table.js */
 return {open,street,interrupted,step,key,money,balance,remote,unseat,eye(){view?.gameCamera()},playing:o=>!!game&&(table?.o===o||!!o.visitTable&&network?.table===o.visitTable),
    state:()=>serializable(),locations:()=>view?.points,info:()=>view?.info()}
})();
