// A visit distinguishes two quick entries on the same court before the
// room's first reply. Once assigned, the match key also guards all inputs.
function request(m,kind,data={}){
  if(!Online.send({t:'racket.'+kind,c:m.c.id,key:m.key,visit:m.visit,...data})){
    leave(false);toast(tr('球场连接已中断','Court connection lost'));return false
  }
  return true
}
function callLocal(m){
  if(m!==game||m.mode!=='waiting'||m.calling)return;
  if(!m.net)return begin(m,fresh(m,true));
  m.calling=true;m.since=performance.now();waiting(m);
  if(m.key)request(m,'call')
}
function receive(e){
  const m=game;
  if(!m?.net||m.c.id!==e.c)return;
  if(e.t==='racket.sync'){
    if(m.mode!=='play'||m.key!==e.key)return;
    m.s=e.s;settle(m);return
  }
  if(e.visit!==m.visit||m.key!=null&&e.key!==m.key)return;
  if(e.t==='racket.exit'){
    leave(false);
    toast(e.why==='full'?tr('球场使用中，请换个空场','Court in use. Try another court.'):
      e.why==='near'?tr('请回到球场后再试','Return to the court first'):e.why==='lost'?
      tr('球友掉线，对局结束','Opponent disconnected'):tr('球友离开，对局结束','Opponent left'));return
  }
  if(m.mode!=='waiting'||!e.key)return;
  if(e.t==='racket.play'){
    m.key=e.key;m.c=facing(m.origin,e.flip);
    begin(m,e.s,e.i,e.roster[1-e.i]);return
  }
  if(e.t==='racket.waiting'&&!m.key){
    m.key=e.key;m.c=facing(m.origin,e.flip);
    if(m.calling)request(m,'call')
  }
}
function netReset(){if(game?.net)leave(false)}
function transmit(m,dir){
  const now=performance.now();
  if(now<m.next&&abs(dir-m.lastDir)<.13||now-m.sent<34)return;
  if(!dir&&!m.lastDir)return;
  request(m,'move',{x:dir});m.lastDir=dir;m.next=now+121;m.sent=now
}
function stroke(x=0,y=1){
  const m=game;if(m?.mode!=='play')return;
  const p=m.you,input=direction(m),dir=input*p.side,rules=m.badminton?shuttle:r;
  if(m.badminton&&!x)x=input;
  rules.input(p,dir);
  if(!rules.swing(m.s,p,x,y))return;
  if(m.net){
    transmit(m,dir);if(game!==m||!request(m,'swing',{x,y}))return
  }
  if(m.badminton)badminton.ui(m);else ui(m)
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
  if(e.isComposing||e.keyCode===229||e.ctrlKey||e.metaKey||e.altKey)return true;
  e.preventDefault();e.stopPropagation();
  const m=game;if(!m||e.repeat)return true;
  if(k==='Escape'){leave();return true}
  const hit=k==='Space'||k==='Enter';
  if(m.mode==='waiting'){
    if(k==='KeyF'||padActive&&k==='KeyR')callLocal(m);
    return true
  }
  if(k==='KeyR'&&!m.net)begin(m,fresh(m,true));
  else if(hit)stroke();
  else if(left.has(k)||right.has(k)){held.add(k);mouse=null}
  return true
}
addEventListener('keyup',e=>held.delete(e.code));addEventListener('blur',releasePad);
function install(){
  const panel=$('tennisCourt'),m=game;
  $('tcExit').onclick=()=>leave();
  $('tcSolo').onclick=()=>callLocal(m);
  $('tcReset').onclick=()=>{if(game===m&&!m.net&&m.mode==='play')begin(m,fresh(m,true))};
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
    if(m.s.phase==='ready'){stroke();return}
    if(m.s.phase!=='live')return;
    if(e.isTrusted)panel.setPointerCapture(e.pointerId);
    swipe={id:e.pointerId,x:e.clientX,y:e.clientY,at:performance.now(),from:m.you.side*m.you.x}
  };
  function drag(e,up=false){
    if(m.mode!=='play')return;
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
