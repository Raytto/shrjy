// A pending invite owns no match. Only a server-issued key enables input.
// Cursor direction is screen-relative and reversed exactly once for side 2.
function request(m,kind,data={}){
  if(!Online.send({t:'racket.'+kind,c:m.c.id,key:m.key,...data})){
    leave(false);toast(tr('球场连接已中断','Court connection lost'));return false
  }
  return true
}
function lobby(m){
  releasePad();m.key=undefined;m.s=null;m.peer=null;m.final=false;m.mode=m.net?'watch':'open';
  m.n=m.n||1;m.next=0;m.selected=0;m.menuStamp='';m.guest=m.localGuest;
  menu(m);if(m.net)poll(m)
}
function poll(m){
  const now=performance.now();
  if(m.mode==='pending'){
    if(now-m.since>8000){leave();toast(tr('未收到球场回复','No reply from court'))}
    return
  }
  if(m.mode==='waiting'||now<m.next)return;
  m.next=now+1400;request(m,'watch')
}
function select(m,kind){
  if(m!==game)return;
  if(m.badminton)return badminton.start(m);
  if(kind==='again'){if(m.net)lobby(m);else begin(m,r.create(m.c.table,m.n));return}
  if(m.mode==='join'?kind!=='join':m.mode!=='open'||!['solo','wait'].includes(kind))return;
  if(!m.net)return begin(m,r.create(m.c.table,m.n));
  m.mode='pending';m.since=performance.now();menu(m);request(m,kind,{n:m.n})
}
function receive(e){
  const m=game;
  if(!m?.net||m.c.id!==e.c||m.final)return;
  if(e.t==='racket.exit'){
    if(e.key!=null&&e.key!==m.key)return;
    leave(false);
    toast(e.why==='near'?tr('请回到球场后再试','Return to the court first'):e.why==='lost'?
      tr('球友掉线，对局结束','Opponent disconnected'):tr('球友离开，对局结束','Opponent left'));return
  }
  if(e.t==='racket.sync'){
    if(m.mode!=='play'||m.key!==e.key)return;
    m.s=e.s;m.final=e.s.phase==='over';
    if(m.final){settle(m);ui(m)}
    return
  }
  if(m.mode==='play')return;
  if(e.t==='racket.play'){
    m.key=e.key;begin(m,e.s,e.i,e.roster[1-e.i]);return
  }
  if(e.t==='racket.waiting'){
    m.mode='waiting';m.key=e.key;m.n=e.n;menu(m);return
  }
  if(e.t==='racket.info'&&m.mode!=='waiting'){
    if(m.mode!==e.mode)m.selected=0;
    m.mode=e.mode;m.key=e.key;m.host=e.name;
    if(e.n)m.n=e.n;
    menu(m)
  }
}
function netReset(){if(game?.net||game?.badminton&&game.online)leave(false)}
function transmit(m,dir){
  const now=performance.now();
  if(now<m.next&&abs(dir-m.lastDir)<.13||now-m.sent<34)return;
  if(!dir&&!m.lastDir)return;
  request(m,'move',{x:dir});m.lastDir=dir;m.next=now+121;m.sent=now
}
function stroke(x=0,y=1){
  const m=game;if(!m?.s||m.final)return;
  if(m.badminton)return badminton.swing(m,x,y);
  const p=m.you,dir=direction(m)*p.side;
  r.input(p,dir);
  if(!r.swing(m.s,p,x,y))return;
  if(m.net){
    transmit(m,dir);request(m,'swing',{x,y})
  }
  ui(m)
}
function direction(m){
  if(padActive)return clamp(Controller.drive.x||0,-1,1);
  const h=Number(held.has('ArrowRight')||held.has('KeyD'))-Number(held.has('ArrowLeft')||held.has('KeyA'));
  if(h||mouse==null||!m.c.table)return h;
  const gap=mouse-m.you.side*m.you.x;
  return abs(gap)<.016?0:clamp(gap*5,-1,1)
}
function releasePad(){held.clear();mouse=null;swipe=null}
function key(e,k){
  e.preventDefault();e.stopPropagation();
  const m=game;if(!m||e.repeat)return true;
  if(k==='Escape'){leave();return true}
  const hit=k==='Space'||k==='Enter';
  if(m.mode!=='play'){
    const buttons=menuButtons();
    if(buttons.length&&(left.has(k)||right.has(k)||k==='ArrowUp'||k==='ArrowDown')){
      m.selected=(m.selected+buttons.length+(left.has(k)||k==='ArrowUp'?-1:1))%buttons.length;
      markButton(m)
    }else if(hit)buttons[m.selected]?.click();
    else if(m.mode==='open'&&(k==='KeyR'||/^Digit[1-3]$/.test(k))){
      m.n=k==='KeyR'?m.n%3+1:Number(k.at(-1));menu(m)
    }
    return true
  }
  if(k==='KeyR'&&(!m.net||m.final)||hit&&m.paid)select(m,'again');
  else if(hit)stroke();
  else if(left.has(k)||right.has(k)){held.add(k);mouse=null}
  return true
}
addEventListener('keyup',e=>held.delete(e.code));addEventListener('blur',releasePad);
function install(){
  const panel=$('tennisCourt'),m=game;
  $('tcExit').onclick=()=>leave();
  $('tcReset').onclick=()=>select(m,'again');
  for(const [id,code] of [['tcL','KeyA'],['tcR','KeyD']]){
    const node=$(id);
    node.onpointerdown=e=>{e.preventDefault();if(e.isTrusted)node.setPointerCapture(e.pointerId);mouse=null;held.add(code)};
    node.onpointerup=node.onpointercancel=node.onlostpointercapture=()=>held.delete(code)
  }
  $('tcHit').onpointerdown=e=>{e.preventDefault();stroke()};
  $('tcHit').onclick=e=>{if(!e.detail)stroke()};
  panel.onpointerdown=e=>{
    if(m.mode!=='play'||e.button!==0||e.target.closest('button')||swipe)return;
    e.preventDefault();
    if(m.s.phase==='ready'||m.paid){if(m.paid)select(m,'again');else stroke();return}
    if(m.s.phase!=='live')return;
    if(e.isTrusted)panel.setPointerCapture(e.pointerId);
    swipe={id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now(),from:m.you.side*m.you.x}
  };
  function drag(e,up=false){
    if(m.mode!=='play'||m.final)return;
    const w=innerWidth,h=innerHeight;
    if(!swipe){
      if(!up&&m.c.table&&e.pointerType==='mouse'&&!e.buttons&&!e.target.closest('button'))
        mouse=clamp((e.clientX/w-.5)*2.45,-1.07,1.07);
      return
    }
    if(swipe.id!==e.pointerId||swipe.hit)return;
    const dx=e.clientX-swipe.x,dy=swipe.y-e.clientY,dist=hypot(dx,dy),limit=clamp(min(w,h)*.055,18,48);
    if(!up&&abs(dy)<limit){
      if(m.c.table)mouse=clamp(swipe.from+dx*2.45/w,-1.07,1.07);
      if(abs(dx)>limit&&abs(dy)<limit*.52&&performance.now()-swipe.at>110){
        swipe.x=e.clientX;swipe.y=e.clientY;swipe.at=performance.now();swipe.from=m.you.side*m.you.x
      }
      return
    }
    swipe.hit=true;
    if(dist<8){stroke(0,m.c.table?.56:1);return}
    const force=clamp(dist/(max(25,performance.now()-swipe.at)*.26),.29,1);
    stroke(clamp(dx/dist*1.14,-1,1),clamp(dy/dist*force,-1,1))
  }
  panel.onpointermove=e=>drag(e);
  panel.onpointerup=e=>{if(swipe?.id===e.pointerId){drag(e,true);swipe=null}};
  panel.onpointercancel=panel.onlostpointercapture=e=>{if(swipe?.id===e.pointerId)swipe=null}
}
