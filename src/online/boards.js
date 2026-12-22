// Shared street notice boards. Poses travel in a nearby slice. Notes are
// only fetched while the player is actually standing in front of a board.
const BoardNet=(()=>{
 const signs=new Map(),matrix=M(),lang=(zh,en)=>window.parkLanguage.en?en:zh;
 let count=0,rev=-1,serial=0,pending=null,view=null,ghost=null,confirmBuy=false;
 const errors={
   rate:['稍等一下再试','Try again in a moment'],
   away:['请步行靠近木牌，先结束其他活动','Walk up to the board after leaving your activity'],
   ground:['请找一块平坦空地','Find flat, open ground'],
   moved:['位置变了，站稳后再试','Stand still and try again'],
   course:['请离开比赛区域','Leave the race course first'],
   road:['请离开道路','Move off the road'],
   distance:['与其他木牌至少相距 100 米','Keep 100 m from the next board'],
   funds:['余额不足，木牌价格 ¥500','A board costs ¥500'],
   emptyStock:['请先购买木牌','Buy a board first'],
   empty:['先写下你的留言','Write a note first'],
   long:['每条留言最多 100 字','Up to 100 characters per note'],
   blocked:['请换个说法再试','Please rephrase the note'],
   changed:['内容有变化，请刷新后再试','The board has changed. Refresh and try again.'],
   damaged:['木牌暂时损坏，修好后再来','Board under repair. Check back soon.'],
   storage:['木牌存档暂不可用','Board storage unavailable'],
   sync:['正在同步木牌…','Syncing boards…'],
   wait:['等待服务器确认…','Waiting for the street…'],
   offline:['连接中断，请重连后再试','Offline. Reconnect to continue.'],
   timeout:['尚未收到确认，请重新查看','No confirmation yet. Check again.']
 };
 const phrase=k=>lang(...(errors[k]||errors.changed));
 const title=()=>lang('留言木牌','Message board');
 const editable=()=>gate==='phone'&&$('boardText')&&view;
 function reset(){
   signs.clear();pending=view=ghost=null;count=0;rev=-1;confirmBuy=false
 }
 function request(kind,data={}){
   if(pending)return false;
   // Refresh the server's sparse movement report before it checks reach.
   if(kind!=='buy')position(true);
   const req=++serial;
   if(!send({t:'boards.'+kind,req,...data})){notice(phrase('offline'));return false}
   pending={kind,req,deadline:performance.now()+7500};
   controls();return true
 }
 const art='<svg aria-hidden="true" viewBox="0 0 112 88"><path fill="#713f29" d="M49 31h13v51H49z"/>'+
   '<path fill="#bb7243" d="M53 34h6v48h-6z"/><path fill="#5d3528" d="M9 11h94v48H9z"/>'+
   '<path fill="#eda45e" d="M9 8h94v14H9zm0 16h89v14H9zm5 16h89v14H14z"/>'+
   '<path fill="#ffdb94" d="M9 8h94v3H9zm0 16h89v2H9zm5 16h89v2H14z"/>'+
   '<g transform="rotate(-6 39 30)"><path fill="#fff2cf" d="M21 17h32v30H21z"/>'+
   '<circle cx="37" cy="20" r="3.3" fill="#bc5631"/><path stroke="#866143" stroke-width="2" d="M27 29h19m-19 6h14"/></g>'+
   '<g transform="rotate(7 71 34)"><path fill="#a4efdd" d="M60 20h30v25H60z"/>'+
   '<circle cx="74" cy="22" r="3" fill="#11737c"/><path stroke="#2c6359" stroke-width="2" d="M65 30h19m-19 6h13"/></g>'+
   '<path stroke="#9ade92" stroke-width="4" d="M38 83h36m-34 0-6-10m37 10 7-6"/></svg>';
 function shop(){
   if(!me||inArena)return;
   confirmBuy=false;
   const root=phone(title(),'<section class="boards shop" translate="no">'+
     '<div class="boardHero">'+art+'<div><strong>'+lang('街角留言','Street notes')+'</strong><p>'+
     lang('给路过的人留一句话。','Leave a note for the next visitor.')+'</p></div></div>'+
     '<div class="boardRow"><span>'+lang('未摆放','In hand')+'</span><b id="boardStock"></b></div>'+
     '<p>'+lang('在道路外找块空地，离其他木牌至少 100 米。插好后所有人都能留言、点赞。','Place off-road, at least 100 m from other boards. Everyone nearby can post and like notes.')+'</p>'+
     '<p>'+lang('插下后位置固定。损坏后 90 秒自动修好，留言保留。','Placement is permanent. Damaged boards return in 90 seconds with all their notes.')+'</p>'+
     '<button type="button" id="boardPlace" class="onBtn primary">'+lang('找位置插牌','Choose a spot')+'</button>'+
     '<button type="button" id="boardBuy" class="onBtn"></button>'+
     '<button type="button" id="boardCancel" class="onBtn">'+lang('取消购买','Cancel')+'</button>'+
     '<p class="boardStatus" id="boardStatus" role="status"></p></section>');
   const buy=$('boardBuy');
   buy.onclick=()=>{
     if(!confirmBuy){confirmBuy=true;controls();buy.focus({preventScroll:true});return}
     request('buy',{rev})
   };
   $('boardCancel').onclick=()=>{confirmBuy=false;controls()};
   $('boardPlace').onclick=()=>{
     if(!count||pending)return;
     if(!walking())return phoneToast(phrase('ground'));
     close();ghost=probe();
   };
   root.scrollTop=0;
   controls();if(rev<0)sync()
 }
 function sync(){if(connected)send({t:'boards.sync',req:++serial})}
 function controls(){
   if(gate!=='phone')return;
   const buy=$('boardBuy');
   if(buy&&me){
     const shortage=500-me.cash,placing=$('boardPlace');
     $('boardStock').textContent=rev<0?'…':lang(count+' 块',String(count));
     placing.hidden=count<1||confirmBuy;placing.disabled=!!pending||!connected;
     buy.textContent=confirmBuy?lang('确认付款 · ¥500','Pay ¥500'):lang('购买木牌 · ¥500','Buy board · ¥500');
     buy.classList.toggle('primary',placing.hidden);
     buy.disabled=rev<0||!!pending||shortage>0||!connected;
     $('boardCancel').hidden=!confirmBuy;$('boardCancel').disabled=!!pending;
     $('boardStatus').textContent=!connected?phrase('offline'):pending?phrase('wait'):rev<0?phrase('sync'):
       shortage>0?lang('还差 ','Short ')+money(shortage):confirmBuy?lang('购买后余额 ','After purchase ')+money(me.cash-500):
       lang('余额 ','Balance ')+money(me.cash);
     buy.wallet=me.cash
   }
   if(!editable())return;
   const form=$('boardText'),n=Array.from(form.value).length;
   $('boardLimit').textContent=n+'/100';$('boardLimit').classList.toggle('excess',n>100);
   $('boardSend').disabled=!connected||!!pending||!view.nonce||n>100||!form.value.trim();
   form.readOnly=pending?.kind==='post';
   const controls=$('boardRead').querySelectorAll('button[data-note],button[data-page]');
   for(const b of controls)b.disabled=!!pending||b.getAttribute('aria-pressed')==='true'
 }
 function key(e){
   if(!editable()||e.target!==$('boardText'))return false;
   e.stopImmediatePropagation();
   if(e.isComposing||e.keyCode===229||view.composing)return true;
   if(e.code==='Enter'||e.code==='NumpadEnter'){
     e.preventDefault();if(!e.repeat)$('boardSend').click()
   }else if(e.code==='Escape'){e.preventDefault();e.target.blur()}
   return true
 }
 function read(b){
   if(b?.preview)return place();
   if(!me||inArena||!b||pending)return;
   if(b.until>netNow())return notice(phrase('damaged'));
   const root=phone(title(),'<section class="boards" id="boardRead" translate="no">'+
     '<div class="boardRow"><strong id="boardTotal"></strong><button type="button" id="boardWrite">'+
     lang('写留言','Write')+'</button><button type="button" id="boardRefresh" data-page="0">'+
     lang('刷新','Refresh')+'</button></div>'+
     '<div id="boardCompose"><label for="boardText">'+lang('写给路过的人','Leave a public note')+'</label>'+
     '<textarea id="boardText" rows="2" maxlength="200" autocomplete="off" placeholder="'+
     lang('留句好话，不写个人信息','Keep personal details private')+'"></textarea>'+
     '<div class="boardRow"><span id="boardLimit" aria-live="polite"></span>'+
     '<button type="button" id="boardSend" class="onBtn primary">'+lang('留言','Post')+'</button></div>'+
     '</div><div id="boardList" aria-live="polite"></div><div id="boardPager" class="boardRow"></div></section>',close);
   view={id:b.id,page:0,nonce:'',composing:false};
   disposePages=()=>{
     if(view&&connected)send({t:'boards.close'});
     view=null
   };
   const field=$('boardText');
   $('boardWrite').onclick=()=>{field.focus();$('boardCompose').scrollIntoView({block:'nearest'})};
   field.oncompositionstart=()=>{if(view)view.composing=true};
   field.oncompositionend=()=>{if(view)view.composing=false;controls()};
   field.oninput=controls;
   $('boardSend').onclick=()=>{
     const n=Array.from(field.value).length;
     if(!view||view.composing||!field.value.trim()||n>100)return;
     request('post',{id:view.id,nonce:view.nonce,text:field.value})
   };
   root.onclick=e=>{
     const button=e.target.closest('button');if(!view||!button||button.disabled||pending)return;
     if(button.dataset.page!==undefined)request('read',{id:view.id,page:+button.dataset.page});
     if(button.dataset.note)request('like',{id:view.id,nonce:view.nonce,note:+button.dataset.note})
   };
   $('boardTotal').textContent=phrase('sync');controls();
   request('read',{id:b.id})
 }
 function render(m,ack){
   if(!editable()||view.id!==m.id)return;
   const content=$('onContent'),list=$('boardList'),pager=$('boardPager');
   const top=content.scrollTop,focus=document.activeElement?.dataset?.note;
   view.nonce=m.nonce;view.page=m.page===m.latest?0:m.page;
   $('boardTotal').textContent=lang(m.total+' 条留言',m.total===1?'1 note':m.total+' notes');
   $('boardRead').classList.toggle('hasNotes',!!m.total);
   if(ack==='post')$('boardText').value='';
   list.replaceChildren();pager.replaceChildren();
   if(!m.rows.length)list.textContent=lang('木牌还是空的，来写下第一条吧。','Start the conversation.');
   for(const row of [...m.rows].reverse()){
     const card=document.createElement('article'),message=document.createElement('p'),who=document.createElement('strong');
     // Never reparse a message or a nickname as markup.
     who.textContent=row.name+'：';message.append(who,document.createTextNode(row.text));
     const like=document.createElement('button');
     like.type='button';like.dataset.note=String(row.id);
     like.setAttribute('aria-pressed',String(row.liked));
     like.setAttribute('aria-label',lang(row.liked?'已赞':'点赞',row.liked?'Liked':'Like')+' · '+row.likes);
     like.textContent=(row.liked?'♥ ':'♡ ')+row.likes;
     card.append(message,like);list.append(card)
   }
   if(m.latest>1){
     const nav=(page,label)=>{
       const button=document.createElement('button');button.type='button';
       button.dataset.page=page;button.textContent=label;pager.append(button)
     };
     if(m.page<m.latest)nav(m.page+1,lang('更新','Newer'));
     const span=document.createElement('span');span.textContent=(m.latest-m.page+1)+' / '+m.latest;pager.append(span);
     if(m.page>1)nav(m.page-1,lang('更早','Older'))
   }
   controls();
   if(focus)list.querySelector('[data-note="'+Number(focus)+'"]')?.focus({preventScroll:true});
   content.scrollTop=ack==='read'||ack==='post'?0:top
 }
 function walking(){
   return me&&connected&&me.hp&&!me.activity&&!me.ride&&!vehicle&&!player.stool&&!player.fly&&!player.swim&&
     !race&&!Subway.active()&&!viewer&&!director
 }
 function occupied(x,y,z){
   if(occupiedRoom({x,y,z})||obAt(x,y+.015,z,.83,1.8,.22)||MetroMap.reserved(x,z,1.8,true)||
      ChengduStalls.blocked(x,z,1.1)||typeof ClothesMarket!=='undefined'&&ClothesMarket.near(x,z,1.1)||
      CityLife.playGroups().some(q=>(q.x-x)**2+(q.z-z)**2<(q.r+1.3)**2)||
      typeof MaltCandy!=='undefined'&&MaltCandy.sites().some(q=>(q.x-x)**2+(q.z-z)**2<20)||
      typeof ear!=='undefined'&&ear.reserved(x,z)||
      typeof Hotpot!=='undefined'&&Hotpot.sites().some(q=>(q.x-x)**2+(q.z-z)**2<20))return true;
   // A walkable lobby or a doorway cut into a parcel is not a public lawn.
   let interior=false;
   CDRoads.nearLots(x,z,1,b=>{
     if(b.survey?b.distance(x,z)<.85:
        abs((x-b.x)*b.co+(z-b.z)*b.si)<b.w+.85&&abs((z-b.z)*b.co-(x-b.x)*b.si)<b.d+.85)interior=true
   });
   if(interior||scanRay(V(x,y+.25,z),V(0,1,0),19,false).o)return true;
   for(const s of [-.76,.76]){
     const X=x+s*cos(player.a),Z=z+s*sin(player.a);
     if(overWater(X,Z)||ranStep(X,Z)===2||abs(floorAt(X,.5,Z,.14)-y)>.145)return true
   }
   return false
 }
 function probe(){
   const x=player.x+1.85*sin(player.a),z=player.z-1.85*cos(player.a);
   const y=floorAt(x,.52,z,.22);
   let error='';
   if(!walking()||!player.ground||!Number.isFinite(y)||abs(y)>.35||abs(player.y-y)>.45||
       CDTerrain.mountain(x,z)||CDTerrain.xiling(x,z)||overWater(x,z)||SouthLakes.near(x,z,1.4))error='ground';
   else if(markedCrossing(x,z)||ranStep(x,z)===2||!CDRoads.streetSpace(x,z,.78)||bridgeTop(x,z)>.32||!RoadReal.clearLane(x,z,.84))error='road';
   else if(RaceProtection.inside({x,y,z}))error='course';
   else if(occupied(x,y,z)||!stationClear({x,y:y+1.2,z}))error='ground';
   else for(const b of signs.values())if(hypot(x-b.x,z-b.z)<100){error='distance';break}
   return {x,z,y:Number.isFinite(y)?y:player.y,a:-player.a,error,preview:true,at:performance.now()}
 }
 function place(){
   if(!ghost||pending||!count)return;
   ghost=probe();
   if(ghost.error)return notice(phrase(ghost.error));
   const {x,y,z}=ghost;request('place',{rev,x,y,z})
 }
 function near(extend=0){
   if(!me||inArena||!ghost&&!signs.size||!walking())return;
   if(ghost)return {kind:'board',x:ghost.x,y:ghost.y+.96,z:ghost.z,preview:true,
     title:pending?phrase('wait'):ghost.error?phrase(ghost.error):title()+lang(' · 打开手机取消',' · Phone cancels'),
     verb:ghost.error?lang('换位置','Move'):lang('插牌','Place')};
   const t=netNow();
   for(const b of signs.values()){
     const dx=b.x-player.x,dz=b.z-player.z;
     if(abs(dx)>3.6+extend||abs(dz)>3.6+extend||abs(b.y-player.y)>1.22||b.until>t)continue;
     const d=hypot(dx,dz);
     if(d>=3.6+extend||d>1.27&&dx*sin(player.a)-dz*cos(player.a)<.34*d)continue;
     const point={kind:'board',title:title(),verb:lang('查看','Read'),id:b.id,x:b.x,y:b.y+1.08,z:b.z,reach:3.6};
     if(stationClear(point))return point
   }
 }
 function tick(){
   if(pending&&performance.now()>=pending.deadline){
     pending=null;rev=-1;confirmBuy=false;controls();notice(phrase('timeout'));sync()
   }
   if(gate==='phone'){
     ghost=null;
     const b=$('boardBuy');if(b&&b.wallet!==me.cash)controls()
   }
   if(ghost&&performance.now()-ghost.at>64)ghost=walking()&&count?probe():null
 }
 function receive(m){
   if(!me||inArena)return;
   if(Number.isSafeInteger(m.rev)&&m.rev>=rev){rev=m.rev;count=m.count}
   const ack=pending?.req===m.req&&pending?.kind;
   if(ack)pending=null;
   if(m.t==='boards.local'){
     signs.clear();for(const b of m.rows)signs.set(b.id,b);
     if(m.fresh){
       pending=null;confirmBuy=false;
       if(editable())request('read',{id:view.id,page:view.page})
     }
   }else if(m.t==='boards.done'){
     if(m.kind==='buy'){
       me.cash=m.cash;confirmBuy=false;
       notice(lang('已购买 1 块木牌 · 可随时选址','Board purchased. Choose a spot anytime.'))
     }
     if(m.kind==='place'){
       ghost=null;const b=signs.get(m.id);
       if(b&&ack&&!gate&&walking()&&blip(b,player)<3.65)read(b);
       else notice(lang('木牌已插好','Board placed'))
     }
   }else if(m.t==='boards.view')render(m,ack);
   else if(m.t==='boards.break'){
     const b=signs.get(m.id);if(!b)return;
     b.until=m.until;
     const d=blip(vehicle||player,b);
     if(d<38){
       for(let i=0;i<8;i++)chip(b.x,b.y+1.2,b.z,rr(-2,2),rr(1,3),rr(-2,2),.127,i%2?0xc47b42:0x99532c,0,2,1.7,.46,.68,1.7);
       if(d<12){sfx('bonk');tip(lang('木牌损坏 · 90 秒后修复','Board damaged · returns in 90 s'))}
     }
   }else if(m.t==='boards.closed'){
     pending=null;if(editable())close();notice(phrase(m.reason))
   }else if(m.t==='boards.error'){
     if(m.reason==='emptyStock')ghost=null;
     if(ack==='buy')confirmBuy=false;
     if(ack==='read'&&m.reason==='away'&&editable())close();
     notice(phrase(m.reason))
   }
   controls()
 }
 // Slab intersection for the two visible wood parts. Preserve the earlier
 // wall hit if the board is behind a vehicle, cover or another target.
 function clip(o,v,wall,size=0){
   if(!signs.size)return wall;
   const t=netNow(),pad=min(.38,size);
   for(const b of signs.values()){
     if(b.until>t||abs(b.x-o.x)>wall.d+2||abs(b.z-o.z)>wall.d+2)continue;
     const c=cos(b.a),s=sin(b.a),x=o.x-b.x,z=o.z-b.z;
     const ux=x*c-z*s,uz=x*s+z*c,dx=v.x*c-v.z*s,dz=v.x*s+v.z*c;
     for(const [w,h,d,cy] of [[.72,.39,.105,1.29],[.092,.66,.092,.66]]){
       let lo=.02,hi=wall.d;
       for(const [origin,direction,r] of [[ux,dx,w+pad],[uz,dz,d+pad],[o.y-b.y-cy,v.y,h+pad]]){
         if(abs(direction)<.000001){if(abs(origin)>r){hi=-1;break}continue}
         const left=(-r-origin)/direction,right=(r-origin)/direction;
         lo=max(lo,min(left,right));hi=min(hi,max(left,right));
         if(lo>hi)break
       }
       if(lo<=hi&&lo<wall.d)wall={o:{type:'board',id:b.id},d:lo,p:o.clone().addScaledVector(v,lo),n:V(s,0,c)}
     }
   }
   return wall
 }
 function punch(o,v,limit){
   const hit=clip(o,v,{d:limit},.22);
   if(!hit.o||blip(player,signs.get(hit.o.id))>3.6)return false;
   if(SchoolGuard.intercept(player,hit.p,signs.get(hit.o.id)))return true;
   if(send({t:'field.punch',board:hit.o.id}))ring(hit.p,.9,0xffdfac,.19);
   return true
 }
 function paint(b,t){
   const distance=blip(player,b);
   if(distance>230)return;
   const marker=b.preview?(b.error?0xef7051:0x65e7b6):0xffc869;
   trs(matrix,b.x,b.y,b.z,1,1,1,b.a);
   const box=(...args)=>model(matrix,...args);
   if(b.until>t){
     box(0,.14,0,.18,.28,.17,0x694025);
     box(.12,.055,.19,1.25,.094,.25,0xb77841,0,.18);
     box(-.19,.11,-.12,.85,.09,.206,0x995127,0,-.28);
     if(distance<16)box(0,.265,0,.194,.07,.194,0xefaf46,7);
     return
   }
   box(0,.69,0,.17,1.38,.165,0x744226);
   box(0,1.29,0,1.43,.76,.124,0x834927);
   if(distance>74)return;
   for(let i=0;i<3;i++)box(i===1?-.028:.012,1.04+i*.25,0,1.415,.228,.147,i===1?0xc48042:0xdb9653);
   box(0,1.702,0,1.54,.071,.238,0x744226);
   box(0,.16,0,.197,.285,.19,0x465459);
   box(0,.305,0,.21,.062,.202,marker);
   const side=(player.x-b.x)*sin(b.a)+(player.z-b.z)*cos(b.a)>0?1:-1;
   for(let i of [-1,1]){
     const x=i*.283;
     box(x,1.29,side*.085,.437,.443,.023,i<0?0xfff0c5:0x9ce5cd,0,0,0,.084*i);
     if(distance>21)continue;
     box(x,1.455,side*.112,.048,.046,.033,i<0?0xc14429:0x156c67);
     for(let line=0;line<3;line++)box(x-(line===2?.04:0),1.326-line*.071,side*.099,line===2?.18:.277,.02,.014,0x78523a,0,0,0,.084*i)
   }
   if(b.preview){
     for(let side of [-1,1]){
       box(0,.033,side*.313,1.59,.032,.038,marker,7);
       box(side*.78,.033,0,.038,.032,.64,marker,7)
     }
     box(0,1.4,.18,.075,.16,.075,marker,7);
     box(0,1.835+.05*sin(t*.007),0,.16,.16,.16,marker,7,0,0,PI/4)
   }
 }
 function draw(){
   if(!me||inArena||Subway.active()||!signs.size&&!ghost)return;
   const t=netNow();for(const b of signs.values())paint(b,t);if(ghost)paint(ghost,t)
 }
 return {key,shop,receive,tick,draw,near,read,clip,punch,reset,join:reset,place,
   cancelPreview(){if(!pending)ghost=null},get canCancel(){return !!ghost&&!pending},get placing(){return !!ghost}}
})();
