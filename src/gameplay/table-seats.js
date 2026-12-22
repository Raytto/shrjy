// The same clockwise seat numbers stay with a table through the whole
// visit. Only rotate them for display. A request always uses the server's
// seat number and hand number, even when a seat was just vacated.
const TableSeats=(()=>{
 let q=null,previous=null,running=null;
 const L=(cn,en)=>window.parkLanguage?.en?en:cn;
 const safe=s=>Online.esc(String(s));
 const button=(k,label,hot=false,disabled=false,attrs='')=>'<button type="button" data-chair="'+k+'"'+
   (hot?' class="seatGold"':'')+(disabled?' disabled':'')+attrs+'>'+label+'</button>';
 const post=(op,v)=>Online.connected&&Online.send({t:'activity.'+op,...v});
 const own=r=>r?.members.find(m=>m.id===Online.me?.id);
 const count=r=>r.seats.filter(Boolean).length;
 const index=p=>{
   const o=p.streetScene||p.o;
   if(p.streetScene)return 's:'+Math.round(o.x*10)+':'+Math.round(o.z*10);
   if(o.visitTable)return o.visitTable;
   if(o.tableId!=null)return 'p:'+Online.me.id+':'+o.tableId;
   return (Math.abs(o.x+700)>4?1:0)+(o.z>-708?2:0)
 };
 function bare(kind,table,name){
   return {kind,table,name,cap:kind==='mahjong'?4:3,fee:0,hand:1,members:[],
     seats:Array(kind==='mahjong'?4:3).fill(null)}
 }
 function fresh(kind,table){
   const name=kind==='mahjong'?L('四川麻将','Sichuan Mahjong'):L('斗地主','Dou Dizhu');
   return bare(kind,table,name+(Number.isInteger(table)?' · '+(table+1)+L(' 号桌',''):''))
 }
 function clear(repaint=false){
   const old=q;q=null;
   if(!old)return;
   if($('tableSeats')&&gate===old.r.kind){
     document.body.classList.remove('playingTiles');closeSheet(true);cool=.24;
     if(repaint)display(.001)
   }
 }
 function wrap(r,options={}){
   if(gate==='phone')Online.close();
   if(gate&&gate!==r.kind)return false;
   const b=q={r,pending:new Map(),unit:1,stamp:performance.now(),...options};
   bootSound();document.body.classList.add('playingTiles');
   openSheet(r.kind,'<div id="tableSeats" translate="no"></div>');
   b.el=$('tableSeats');
   b.el.addEventListener('click',e=>{
     const node=e.target.closest('button');
     if(!node||b!==q||node.disabled)return;
     if(node.dataset.act?.startsWith('invite')){
       const id=node.dataset.act.slice(6);
       if(q.r.sent)post('invite',{room:q.r.id,id,allow:!q.r.sent.includes(id)});
       return
     }
     if(node.dataset.chair)action(node.dataset.chair)
   });
   render();return true
 }
 function local(kind,p,begin){
   const r=fresh(kind,p.o.houseTable&&!p.streetScene?index(p):null);
   r.seats[0]={name:L('我','You'),ready:true};
   wrap(r,{local:true,p,begin})
 }
 function request(){
   const {r,p}=q,o=p?.streetScene||p?.o;
   if(!r.id&&!r.seats[0])r.seats[0]={name:L('我','You'),id:Online.me.id,ready:true};
   const props={seats:true,free:!r.fee};
   if(p){props.walkIn=true;Online.position(true)}
   if(r.site&&!r.id)props.site=r.site;
   if(o?.dead||o?.falling||o?.gone)return clear(true);
   if(post(r.id?'join':'create',r.id?{...props,room:r.id}:{...props,kind:r.kind,table:r.table})){
     q.joining=performance.now()+4000;q.consent=false
   }else q.fail=true;
   render()
 }
 function visit(kind,p,rooms){
   if(!guard||gate||vehicle||q||Online.arena||!Online.connected||Online.me?.activity)return;
   const table=index(p);
   const r=rooms.find(r=>r.kind===kind&&r.table===table);
   if(r&&!r.seats)return ActivityNet.open(kind,table);
   if(r?.playing||r&&count(r)===r.cap)return Online.notice(L('这桌已满，请稍后再来。','This table is full.'));
   if(r?.locked&&!r.invited)return Online.notice(L('这是好友桌，需要房主邀请。','This is an invite-only table.'));
   const row=r?{...r,seats:r.seats.slice()}:fresh(kind,table);
   if(r&&!r.fee)row.seats[r.seats.indexOf(null)]={name:L('我','You'),id:Online.me.id,ready:true};
   if(!r&&typeof table==='string'){
     const o=p.streetScene||p.o;
     row.site={x:o.x,y:p.streetScene?o.y:o.y-.42,z:o.z,a:o.face??o.a??0,placed:!p.streetScene}
   }
   if(!wrap(row,{p,consent:!!r?.fee}))return;
   if(!r?.fee)request()
 }
 function seat(i,j){
   const {r,pending,local}=q,h=r.seats[i],isSelf=local?i===0:h&&h.id===Online.me.id;
   const busy=pending.has(i);
   const name=h?isSelf?L('我','You'):safe(h.name):busy?L('正在入座','Joining…'):L('空位','Open');
   const label=h?(h.bot?L('路人','Local'):h.away?L('重连中','Rejoining'):h.ready?L('已就座','Seated'):L('待确认','Pending')):
     busy?'…':L('＋ 叫路人','+ Invite local');
   const tag=h?'div':'button';
   return '<'+tag+' class="seatSpot seat'+j+(isSelf?' self':h?' filled':'')+'"'+(h?'':' type="button" data-chair="at'+i+'"'+
     (busy||q.consent||q.fail||q.leaving?' disabled':''))+'><b>'+name+'</b><small>'+label+'</small></'+tag+'>'
 }
 function summary(){
   const {r}=q,s=previous;
   if(!s||s.room!==r.id||s.hand!==r.hand-1)return '';
   return '<details class="seatResult"><summary id="chairReceipt" tabindex="0">'+s.title+'</summary>'+s.rows+'</details>'
 }
 function price(r){
   return r.fee?L('每局开局预留 ¥','Per hand · ¥')+r.fee+L('，输赢各封顶 ¥',' reserved · Win or lose up to ¥')+r.fee+
     L('，中途退出不退。',' · No refund for leaving mid-hand.')+' '+L('余额 ¥','Balance ¥')+Online.me.cash:
     L('免费 · 不计收支','Free · No cash changes')
 }
 function render(){
   if(!q?.el)return;
   const {r,el,local,p,unit}=q,me=own(r),first=me?.seat??0,tiles=r.kind==='mahjong',paid=r.fee>0;
   const blank=r.cap-count(r)-q.pending.size;
   const stake=local&&tiles&&!p?.streetScene,amount=stake?Mahjong.money(guard):0;
   const pick=stake?'<div class="seatUnits"><span>'+L('底分','Stake')+'</span>'+BloodBattle.base.map(v=>
     button('unit'+v,v,unit===v,v>amount,' data-ma="unit'+v+'" aria-pressed="'+(unit===v)+'"')).join('')+
     '<strong class="teaBank">'+L('金币 ','Coins ')+amount.toLocaleString()+'</strong></div>':'';
   const retrieving=p&&!p.streetScene&&!p.o.houseTable&&!p.o.visitTable&&(local||p.o.tableId!=null&&r.members.length<2);
   const invitations=me&&r.kind==='mahjong'&&!r.site&&r.sent&&blank>0&&ActivityNet.seatInvites(r);
   const focus=el.contains(document.activeElement)?document.activeElement.dataset.chair:null;
   const opened=el.querySelector('.seatInvites')?.open,detail=el.querySelector('.seatResult')?.open;
   const text=q.leaving?L('正在离桌…','Leaving…'):q.fail?L('尚未入座，请重试。','Still connecting. Try again.'):
     q.joining?L('正在入座…','Joining…'):q.consent?L('确认费用后入座','Confirm the cost to join'):
     blank>0?(local?L('点空位或按 F，每次叫一位路人','Choose an open seat or press F for one local'):
       L('可等玩家入座，也可点空位或按 F 叫一位路人','Wait for players, tap a seat or press F for one local')):
     r.seats.some(h=>h?.away)?L('等待牌友重新连接','Waiting for a player to reconnect'):
     paid&&r.members.some(m=>!m.ready)?L('等大家确认费用后开局','Waiting for everyone to confirm the fee'):
     r.between?L('同桌续局','Staying at this table'):L('即将发牌','Dealing soon');
   const title=tiles?L('四川麻将','Sichuan Mahjong'):L('斗地主','Dou Dizhu');
   let buttons=button('out',L('离桌','Leave'));
   if(q.consent||q.fail)buttons+=button('join',paid?L('入座 · 开局扣 ¥','Join · ¥')+r.fee:L('重新入座','Retry'),true,paid&&Online.me.cash<r.fee);
   else{
     if(retrieving)buttons+=button('collect',L('收回麻将桌','Pack up'),false,!!q.joining,' data-ma="retrieve"');
     if(blank>0)buttons+=button('call',L('F　叫一位路人','F　Invite a local'),true,stake&&unit>amount||!!q.leaving);
     if(me&&!me.ready)buttons+=button('ready',paid?L('同意本局预留 ¥','Reserve ¥')+r.fee:L('准备好了','Ready'),true,paid&&Online.me.cash<r.fee);
   }
   const model='<header><h2>'+title+'</h2><span>'+L('第 ','Hand ')+r.hand+L(' 局','')+'　'+count(r)+' / '+r.cap+'</span></header>'+
     summary()+'<div class="seatMat count'+r.cap+'">'+r.seats.map((_,j)=>seat((first+j)%r.cap,j)).join('')+
     '<div class="seatCentre" aria-hidden="true">'+(tiles?'<i>筒</i><i>萬</i><i>条</i>':'<i>♣</i><i>♥</i><i>♠</i>')+'</div></div>'+
     '<p role="status">'+text+' <b data-seat-clock></b></p>'+pick+
     (stake?'':'<small class="seatFee">'+price(r)+'</small>')+
     '<footer>'+buttons+'</footer>'+(invitations?'<details class="seatInvites clubNet"><summary id="chairInvite" tabindex="0">'+L('邀请街坊','Invite friends')+'</summary>'+invitations+'</details>':'');
   el.innerHTML='<section class="seatPanel" role="dialog" aria-modal="true" aria-label="'+title+'">'+
     (q.confirm?'<h2>'+L('确认离桌？','Leave this table?')+'</h2><p>'+L('空位将留给其他玩家，未开局不扣款。','Your seat will be released. No charge before the deal.')+
       '</p><footer>'+button('back',L('继续等候','Stay'),true)+button('leave',L('确认离桌','Leave'))+'</footer>':model)+'</section>';
   if(opened&&el.querySelector('.seatInvites'))el.querySelector('.seatInvites').open=true;
   if(detail&&el.querySelector('.seatResult'))el.querySelector('.seatResult').open=true;
   if(focus)[...el.querySelectorAll('button')].find(b=>b.dataset.chair===focus&&!b.disabled)?.focus({preventScroll:true});
   q.clock=el.querySelector('[data-seat-clock]');q.lastTime=-1;
   if(paid)q.balance=Online.me.cash;
   if(r.sent)q.peers=Online.peers?.size
 }
 function call(i){
   const {r,pending,local}=q;
   if(q.leaving||q.confirm||q.fail||q.consent||q.cancel||local&&r.kind==='mahjong'&&!q.p.streetScene&&q.unit>Mahjong.money(guard))return;
   if(i==null)i=r.seats.findIndex((s,k)=>!s&&!pending.has(k));
   if(!Number.isInteger(i)||i<0||i>=r.cap||r.seats[i]||pending.has(i))return;
   if(local){
     r.seats[i]={name:(r.cap===4?['','阿程','老唐','小苏']:['','蓉姐','川哥'])[i],bot:true};
     if(count(r)===r.cap){
       const {begin,unit}=q;clear();begin(unit);return
     }
   }else if(q.joining){
     pending.set(i,0)
   }else if(post('seat',{room:r.id,seat:i,hand:r.hand})){
     pending.set(i,performance.now()+3500)
   }else return Online.notice(L('连接恢复后再试。','Try again after reconnecting.'));
   render()
 }
 function action(key){
   if(!q||q.leaving)return;
   const {r,p,local}=q;
   if(key==='back'||key==='out'){q.confirm=!q.confirm;render();return}
   if(q.confirm&&key!=='leave')return;
   if(key==='leave'||key==='collect'){
     if(!local&&r.id&&own(r)){
       if(!post('leave',{room:r.id}))return Online.notice(L('连接恢复后再试。','Try again after reconnecting.'));
       q.leaving=performance.now()+3500;q.collect=key==='collect';render();return
     }
     if(q.joining){q.cancel=true;q.confirm=false;q.pending.clear();render();return}
     clear(true);if(key==='collect')Angling.retrieve(p);return
   }
   if(key==='join'&&(q.consent||q.fail)){q.fail=false;return request()}
   if(key==='ready'&&own(r)&&!own(r).ready&&!q.ack){
     if(post('ready',{room:r.id,hand:r.hand,ready:true,fee:r.fee}))q.ack=performance.now()+3000;
     return
   }
   if(key==='call')return call();
   if(key.startsWith('at'))return call(+key.slice(2));
   if(local&&key.startsWith('unit')&&BloodBattle.base.includes(+key.slice(4))){
     q.unit=+key.slice(4);render()
   }
 }
 function sync(r){
   if(!r?.seats){
     if(q&&!q.local&&own(q.r)&&!q.joining)exit(q.r.id);
     return
   }
   if(r.playing)return;
   if(!q||q.local||q.r.kind!==r.kind||q.r.table!==r.table||q.r.id&&q.r.id!==r.id){
     if(q)clear();
     if(!wrap(r))return
   }
   const old=q.r,enter=q.joining;
   q.r=r;q.stamp=performance.now();q.joining=0;q.consent=q.fail=false;
   if(old.hand!==r.hand){q.pending.clear();q.ack=0}
   if(q.cancel)return action('leave');
   for(const [i,time] of q.pending){
     if(r.seats[i])q.pending.delete(i);
     else if(enter&&!time){
       if(post('seat',{room:r.id,seat:i,hand:r.hand}))q.pending.set(i,performance.now()+3500);
       else q.pending.delete(i)
     }
   }
   render()
 }
 function start(m){
   if(!m.seats)return true;
   if(running?.id===m.room&&m.hand<running.hand||previous?.room===m.room&&m.hand<=previous.hand)return false;
   if(q?.leaving||q?.cancel){post('leave',{room:m.room});return false}
   if(q)clear();
   running={id:m.room,hand:m.hand};
   return true
 }
 function end(m,title,rows){
   previous={room:m.room,hand:m.hand,title,rows};running=null
 }
 function exit(id){
   if(previous?.room===id)previous=null;
   if(running?.id===id)running=null;
   if(q?.r.id!==id)return;
   const {p,collect}=q;
   clear(true);
   if(collect&&p)Angling.retrieve(p)
 }
 function reset(){
   previous=running=null;
   if(q&&!q.local)clear()
 }
 function tick(){
   if(!q)return false;
   if(gate!==q.r.kind||!q.el?.isConnected){q=null;return false}
   const now=performance.now(),r=q.r;
   // Wallet and seat updates use separate messages. A refund may also
   // newly enable consent, even if no other player changes seats.
   let dirty=r.fee>0&&q.balance!==Online.me?.cash||r.sent&&q.peers!==Online.peers?.size;
   if(q.joining&&now>q.joining){
     if(q.cancel){clear(true);return true}
     q.joining=0;q.pending.clear();q.fail=true;dirty=true
   }
   if(q.ack&&now>q.ack){q.ack=0;dirty=true}
   if(q.leaving&&now>q.leaving){q.leaving=0;dirty=true}
   for(const [k,t] of q.pending)if(t&&now>t){q.pending.delete(k);dirty=true}
   if(dirty)render();
   if(q.clock&&r.between&&!r.fee&&r.left>0&&count(r)===r.cap){
     const t=max(0,ceil((r.left+q.stamp-now)/1000));
     if(q.lastTime!==t){q.lastTime=t;q.clock.textContent=t+'s'}
   }
   return true
 }
 function key(e,k){
   if(!q)return false;
   if(k==='Tab'||(k==='Space'||k==='Enter')&&e.target?.closest?.('#tableSeats button, #tableSeats summary'))return true;
   e.preventDefault();
   if(!e.repeat){
     if(k==='KeyF')action('call');
     if(k==='Escape')action('out');
     if(k==='Enter'&&q.confirm)action('leave')
   }
   return true
 }
 return {visit,index,count,local,sync,start,end,exit,reset,key,tick,get active(){return !!q},get next(){return previous?.room}}
})();
