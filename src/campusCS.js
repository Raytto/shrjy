// Street registration uses the normal phone. In a match the server owns
// every pawn, including its pose. Ordinary street HP, bags, weapons, camera,
// player position and save data never double as battle state.
const CampusCS=(()=>{
 const C=campusField(),site=C.site;
 let status={},registeredAt=0,round=null,result=null,waitAction=0;
 const street=()=>Online.active&&!Online.arena&&!!guard&&!guard.awaitStart&&!guard.ended;
 const ready=()=>street()&&!gate&&!paused&&!hudPause&&!director&&!viewer&&!race&&!Subway.active()&&
  !shootout&&Online.connected&&Online.me?.hp>0&&!Online.me?.activity;
 const nearby=()=>ready()&&!vehicle&&abs(player.y-site.y)<4&&C.gap(player,site)<13;
 const me=()=>round?.f.list[round.idx];
 const send=(t,extra={})=>{
  if(!Online.connected)return;
  if(t==='join'&&Online.nodeHits&&typeof campusRays==='function')extra.node=1;
  Online.userInput();
  Online.send({t:'campus.'+t,...extra})
 };
 function use(op){if(round&&!round.confirm&&round.f.time>=0)send('action',{id:round.id,op})}
 function tip(line){
  if(!round)return;
  round.line=line;round.until=performance.now()+1700
 }
 function receive(m){
  if(m.t==='campus.info'){
   status=m;registeredAt=performance.now();waitAction=0;refresh();return
  }
  if(m.t==='campus.begin'){
   if(round?.id===m.id)return;
   start(m);return
  }
  if(!round||m.id!==round.id)return;
  if(m.t==='campus.rays')return judge(round,m);
  if(m.t==='campus.frame'){
   cacheBoard(round,m);
   const prev=me();
   round.f=m;round.received=performance.now();
   const now=me();
   if(now[10]!==prev[10]){
    round.flash=.09;
    if(!document.hidden){
     const kind=now[5],low=kind===3||kind===4;
     hiss(kind?3560:840,156,low?.205:.116,kind?.31:.2);
     tone(low?151:211,54,.083,.145,'triangle')
    }
   }
   if(!document.hidden){
    if(now[11]===2&&prev[11]!==2){hiss(1920,430,.1,.12);hiss(3105,617,.09,.14,.36)}
    if(now[5]!==prev[5]||now[4]>prev[4]||now[8]>prev[8]||now[7]>prev[7]){
     tone(540,815,.135,.095);tone(866,1072,.112,.075,'triangle',.055)
    }
    if(now[13]>prev[13])tone(950,782,.067,.135,'triangle');
    if(now[3]<prev[3]&&m.time-(round.lastWarn??-9)>.86){
     round.lastWarn=m.time;tone(330,117,.138,.12,'triangle')
    }
   }
   if(now[5]!==prev[5])tip('已装备 '+C.guns[now[5]].name);
   else if(now[4]>prev[4])tip('已穿戴护甲');
   else if(now[8]>prev[8])tip('已拾取急救包');
   else if(now[7]>prev[7])tip('已补充弹药');
   if(now[3]<prev[3])round.hurt=.32;
   if(now[13]>prev[13])round.hit=.21;
   if(now[9]>prev[9])tip('已淘汰 '+now[9]+' 人');
   correct(now);return
  }
  if(m.t==='campus.tip')tip('靠近可用的专属装备后拾取');
  if(m.t==='campus.result')finish(m)
 }
 function start(m){
  if(round)stop();
  if(gate==='phone')Online.close();
  if(gate==='map')closeSheet(true);
  if(typeof StreetEvents!=='undefined')StreetEvents.reset?.();
  result=null;status.signed=false;hudPause=false;hideGate();
  const p=m.frame.list[m.idx];
  round={id:m.id,idx:m.idx,players:m.players,f:m.frame,x:p[0],z:p[1],a:p[2],pitch:0,
   seq:0,dt:0,flash:0,hurt:0,hit:0,line:'',until:0,phase:0,confirm:false,
   received:performance.now(),actors:m.frame.list.map(row=>({x:row[0],z:row[1],a:row[2],phase:0,
    shots:0,fire:0})),residualX:0,residualZ:0,history:[]};
  Online.me.activity='campus';
  beginNodes(round,m);
  document.body.classList.add('campusPlay');
  clearInput();mount();round.view=buildView()
 }
 function stop(){
  clearInput();round?.view?.dispose();round=null;
  if(Online.me?.activity==='campus')Online.me.activity=null;
  document.body.classList.remove('campusPlay')
 }
 function finish(m){
  stop();result=m;showResult(m)
 }
 function dismiss(){
  result=null;
  if(gate==='campus'||gate==='csResult')closeSheet(true);
  if(street())send('info')
 }
 function resume(p){
  if(!round||p?.activity==='campus')return;
  stop();dismiss();Online.notice('本轮已结束，已返回街区')
 }
 function reset(){
  if(round)stop();
  if(gate==='campus'||gate==='csResult')closeSheet(true);
  hideGate();status={};result=null;waitAction=registeredAt=0
 }
 function frame(dt){
  if(!round)return;
  if(!Online.active){reset();return}
  if(gate!=='campus')mount();
  const r=round;
  moveInput(dt);
  r.flash=max(0,r.flash-dt);r.hurt=max(0,r.hurt-dt);r.hit=max(0,r.hit-dt);
  const time=r.f.time+clamp((performance.now()-r.received)*.001,0,.18);
  const ring=C.circle(time,r.f.side);
  const base=r.f;
  r.f=visualFrame(r,performance.now());
  try{r.view.render(r,dt,time,ring);paintGame(r,time,ring)}finally{r.f=base}
 }
 /* @include gameplay/campus-cs/nodes.js */
 /* @include gameplay/campus-cs/ui.js */
 /* @include gameplay/campus-cs/controls.js */
 /* @include gameplay/campus-cs/scene.js */
 return {site,open,active:()=>!!round,signed:()=>!!status.signed,receive,peer,reset,resume,draw,paint,pad,key,sceneKeys,frame}
})();
