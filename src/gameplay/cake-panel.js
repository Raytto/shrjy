// The paper ticket stays on the left. Customer chatter is allowed only
// between timed steps. The griddle remains visible for the entire bake.
function frameHTML(){
 return '<section id="cakeStage" role="dialog" aria-label="'+say('蛋烘糕摊','Egg cake stall')+'">'+
   '<aside id="cakeTicket"><div><strong>'+say('蛋烘糕','Egg cakes')+'</strong><b id="cakeCount"></b></div><p id="cakeOrder"></p>'+
   '<div id="cakeSteps" aria-hidden="true"></div></aside>'+
   '<button type="button" data-cake="close" id="cakeClose">'+say('收摊','Pack up')+'<span> ×</span></button>'+
   '<div id="cakeStory" aria-live="polite" hidden><b></b><p></p></div>'+
   '<div id="cakeDock"><div id="cakeGauge" hidden><div><i></i><b></b></div><span></span></div>'+
   '<p id="cakeHint" role="status" hidden></p><div id="cakeBar"></div></div></section>'
}
function bind(s){
 $('cakeStage').onclick=e=>{
   const btn=e.target.closest('[data-cake]');if(!btn||btn.disabled)return;
   e.preventDefault();e.stopPropagation();bootSound();Online.userInput();act(s,btn.dataset.cake,Number(btn.dataset.index||0))
 }
}
function mark(s){
 const all=$('cakeBar').querySelectorAll('button');
 all.forEach((b,i)=>{
   b.classList.toggle('selected',(!touchUI||padActive)&&s.choice===i);
   if(padActive&&all.length>1&&b.querySelector('kbd'))b.querySelector('kbd').textContent=s.choice===i?'A':''
 })
}
function note(s){
 const el=$('cakeHint');
 el.hidden=!s.tip;
 if(el.textContent!==s.tip)el.textContent=s.tip
}
function meter(s){
 const q=$('cakeGauge'),index=s.t<2?0:s.t<=3.45?1:2;
 q.firstElementChild.lastElementChild.style.left=(s.heat*100).toFixed(2)+'%';
 const hot=String(index);
 if(q.dataset.zone===hot)return;
 q.dataset.zone=hot;
 q.lastElementChild.textContent=[say('等到绿色区','Wait for green'),say('就是现在！','Add now!'),say('过火了','Too late')][index];
 $('cakeBar').classList.toggle('peak',index===1);note(s)
}
function paint(s){
 const root=$('cakeStage'),bar=$('cakeBar'),q=$('cakeGauge'),chat=$('cakeStory'),stars=$('cakeSteps');
 if(!root)return;
 const st=s.phase;
 root.dataset.phase=st;
 const paid=st==='paid',talk=paid||st==='greet'||st==='order',zh=!window.parkLanguage.en;
 const step=['pack','setup','wait','walk','greet'].includes(st)?-1:st==='order'?0:['ready','pour'].includes(st)?1:
   ['bake','fill','burn'].includes(st)?2:st==='turn'||st==='fold'?3:st==='serve'||st==='give'?4:5;
 $('cakeCount').textContent='¥'+s.count*5;
 const order=$('cakeOrder');
 order.textContent=step>=0&&step<=4?taste(s.order):paid?say('已收款　+¥5','Paid  +¥5'):
   st==='fault'?say('暂停营业','Stall closed'):s.count?(zh?'已卖 '+s.count+' 个':s.count+' sold'):say('五块钱一个','¥5 per cake');
 order.style.setProperty('--dot',step>=0&&step<=4?flavours[s.order][2]:'#f1b340');
 stars.hidden=step<0||step>4;
 stars.innerHTML=(zh?['选馅','倒蛋液','加馅','对折','递出']:['Pick','Pour','Fill','Fold','Give']).map((u,i)=>
   '<span class="'+(i<step?'done':i===step?'on':'')+'">'+u+'</span>').join('');
 chat.hidden=!talk;
 if(talk){
   chat.firstElementChild.textContent=guestLine(s,0);
   chat.lastElementChild.textContent=st==='order'?menuLine(s):guestLine(s,paid?4:2)
 }
 const key=padActive?'A':'E';
 const button=(cmd,text,i=0,flavour=-1)=>{
   const k=flavour>=0?(padActive?(s.choice===i?'A':''):(i+1)):key;
   return '<button type="button" data-cake="'+cmd+'" data-index="'+i+'"'+
    (flavour>=0?' data-flavour="'+flavour+'" style="--dot:'+flavours[flavour][2]+'"':'')+'>'+
    (touchUI&&!padActive?'':'<kbd>'+k+'</kbd>')+(flavour>=0?'<i></i>':'')+text+'</button>'
 };
 const verbs={pack:['start','支起摊子','Unfold cart'],greet:['order','吃啥子嘛？','What would you like?'],
   ready:['pour','倒入蛋液','Pour batter'],bake:['fill','加'+taste(s.order),'Add '+taste(s.order)],
   burn:['redo','重新做一个','Start over'],turn:['fold','用夹子对折','Fold with tongs'],
   serve:['give','递给客人','Hand it over'],paid:['next','下一位','Next guest'],fault:['close','回到街上','Back to street']};
 const text={setup:['铺开摊子…','Setting up…'],wait:['等客上门','Open for business'],walk:['来客了','Here comes a customer'],
   pour:['摊匀蛋液','Spreading the batter'],fill:['铺上馅料','Adding filling'],fold:['对折，轻轻压一下','Fold and press'],
   give:['趁热递过去','Serving while hot'],leave:['慢走哈！','Enjoy!'],close:['收好摊子','Packing up']};
 q.hidden=st!=='bake'||!!s.waitFor||!!s.retry;
 bar.classList.remove('peak');
 if(s.waitFor)bar.textContent=s.waitFor==='give'?say('收款中…','Collecting payment…'):say('稍等一下…','One moment…');
 else if(s.retry)bar.innerHTML=button('retry',say('再试一次','Try again'));
 else if(st==='order')bar.innerHTML=s.choices.map((f,i)=>button('pick',taste(f),i,f)).join('');
 else if(verbs[st]){const [cmd,a,b]=verbs[st];bar.innerHTML=button(cmd,say(a,b))}
 else bar.textContent=say(...text[st]);
 if(st==='burn')s.tip=say('这个有点焦。莫慌，我又没赶高铁。','That one’s burnt. Take your time. I’m not catching a train.');
 if(st==='fault'&&!s.tip)s.tip=say('摊位暂时断线，请重新出摊。','Connection lost. Please set up again.');
 if(!q.hidden){q.dataset.zone='';meter(s)}
 mark(s);note(s)
}
