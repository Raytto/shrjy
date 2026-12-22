// Keep the regular street controls, wallet, map and order cards available.
const css=document.createElement('style');
css.textContent=`
#satHud{position:fixed;z-index:16;pointer-events:none;inset:auto auto max(104px,15.5vh) 50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;max-width:min(540px,66vw);gap:5px;font:600 14px/1.3 system-ui,sans-serif;color:#f4fbff;text-align:center}
body:has(#sheet:not([hidden])) #satHud,.underground #satHud,#satHud[hidden],#satHud [hidden]{display:none!important}
#satHud .satLine{border-radius:13px;padding:7px 12px;background:rgba(11,25,42,.9);border:1px solid #7292a856;box-shadow:0 3px 15px #020a1552;white-space:normal}
#satHud .satTrack{color:#b1efdf;font-size:12px;letter-spacing:.02em;padding:4px 10px}
#satHud .satActs{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px}
#satHud button{white-space:nowrap;line-height:1.2;min-height:37px;touch-action:none;pointer-events:auto;user-select:none;-webkit-user-select:none;border:1px solid #7999a9;border-radius:11px;padding:6px 11px;font-size:14px;font-weight:760;color:#edfbff;background:#1b3048f5;box-shadow:0 3px 8px #07111d50}
#satHud button[data-sat="0"]{color:#112035;background:#ffd171;border-color:#ffe5a1}
#satHud button[data-sat="leave"]{font-size:12px;color:#dce8f4;padding:6px 9px}
#satHud button:active{transform:translateY(2px);filter:brightness(.9)}
#satHud [data-aim="1"]{outline:2px solid #8ef2d6}
#satHud[data-small="1"]{font-size:12px}
@media(max-height:580px),(max-width:720px){#satHud{bottom:max(70px,18vh);gap:3px;max-width:64vw;width:max-content;font-size:12px}#satHud button{min-height:36px;padding:5px 8px;font-size:12px}#satHud .satLine{padding:4px 9px}#satHud .satTrack{font-size:11px}}
@media(max-width:540px){#satHud{bottom:auto;top:max(108px,17vh);max-width:94vw}#satHud .satActs{gap:3px}#satHud button{min-height:40px}}
@media(max-height:460px){
 #satHud{bottom:auto;top:52px;max-width:52vw}
 #satHud .satLine{padding:3px 8px}
 #satHud button{min-height:33px}
 body:has(#satHud:not([hidden])) #onToasts{top:max(34px,12vh);left:41%;max-width:34vw}
 body:has(#satHud:not([hidden])) #onToasts>div:not(:last-child){display:none}
 body:has(#satHud:not([hidden])) #onToasts>div:last-child{font-size:12px;padding:4px 9px}
}
.satPhone{display:grid;gap:8px;padding:5px 0 16px}.satPhone article{background:#20394a;border:1px solid #517380;border-radius:14px;padding:13px}
.satPhone h3,.satPhone p{margin:0 0 7px}.satPhone h3{font-size:18px;color:#ffda83}.satPhone p{line-height:1.55;font-size:13px;color:#d7ebf1}
.satPhone button{font:inherit;display:block;width:100%;border-radius:12px;min-height:44px;text-align:left;padding:11px;background:#13293c;border:1px solid #395369;color:#f1f8ff}
.satPhone button strong,.satPhone button small{display:block;white-space:normal;line-height:1.45}.satPhone button strong{font-size:14px;color:#bbf3e4}.satPhone button small{font-size:12px;color:#ccdae8;margin-top:4px}
.satPhone button[data-exit]{text-align:center;color:#ffc5a8}.satPhone h4{font-size:13px;color:#a2bacd;margin:6px 2px 0}
`;
document.head.append(css);
const hud=document.createElement('div');
hud.id='satHud';hud.hidden=true;hud.setAttribute('aria-label','同城活动');
hud.innerHTML='<div class="satLine satTrack"></div><div class="satLine" role="status"></div><div class="satActs">'+
 [0,1,2,'leave'].map(i=>'<button type="button" hidden data-sat="'+i+'"></button>').join('')+'</div>';
document.body.append(hud);
const [track,hint,acts]=hud.children;
let pointer=null;
function text(node,line){
 if(node.dataset.value!==line){node.dataset.value=line;node.textContent=line}
 node.hidden=!line
}
for(const b of acts.children){
 const i=b.dataset.sat;
 b.addEventListener('pointerdown',e=>{
  e.preventDefault();e.stopPropagation();if(pointer!==null)return;
  if(i==='leave'){leave();return}
  try{b.setPointerCapture?.(e.pointerId)}catch{}
  pointer=e.pointerId;
  down(+i,'touch')
 });
 b.addEventListener('pointerup',e=>{
  if(pointer!==e.pointerId)return;
  e.preventDefault();e.stopPropagation();pointer=null;release('touch')
 });
 b.addEventListener('pointercancel',e=>{if(pointer===e.pointerId){pointer=null;cancel()}});
 b.addEventListener('click',e=>{
  e.preventDefault();e.stopPropagation();
  if(e.detail!==0)return;
  if(i==='leave')leave();else if(down(+i,'touch'))release('touch')
 })
}
addEventListener('blur',()=>{pointer=null;cancel()});
addEventListener('keyup',e=>{
 if(e.code!==held?.code)return;
 if(e.code==='Space'&&(!controls()||!panSpace()))cancel();
 else release('keyboard')
});
function direction(p,q,label){
 const d=R.gap(p,q),angle=atan2(q.x-p.x,p.z-q.z)-p.a;
 return '↑↗→↘↓↙←↖'[(round(angle*4/PI)+8000)&7]+' '+translated(label)+' · '+(d>=1000?(d/1000).toFixed(1)+' km':ceil(d)+' m')
}
function trackLine(p,m){
 if(!m)return '';
 const f=s.paper;
 if(R.near(p,R.tower,53)){
  const t=s.time+(Online.active?clamp((performance.now()-lastState)/1000,0,.3):0);
  return (s.locks[0]?'✓ ':weekendEnglish()?'Blue ':'蓝 ')+translated(R.word(s,0,t))+'   ×   '+
   (s.locks[1]?'✓ ':weekendEnglish()?'Orange ':'橙 ')+translated(R.word(s,1,t))
 }
 if(f.mode==='installed')return direction(p,R.tower,'双塔开奖');
 if(f.mode==='loose')return direction(p,f,'拾回日历');
 if(f.mode==='carried')return direction(p,f.stamp&&R.gap(p,R.snack)<R.gap(p,R.box)?R.snack:R.box,f.stamp?'借刮板':'双塔灯箱');
 if(s.truck.reason)return direction(p,R.offset(s.truck,0,-2.8),'车尾有日历');
 const riders=R.count(s,p.id),parked=s.truck.wait>0&&s.truck.i!==R.last;
 return (riders?(weekendEnglish()?'Riders ':'跟骑 ')+riders+'　':'')+direction(p,s.truck,'调休车')+
  (parked?' · '+ceil(s.truck.wait)+(weekendEnglish()?' s':' 秒'):'')
}
function help(p,m){
 if(!m)return '';
 if(held?.a==='throw')return performance.now()-held.start<300?'短按放下，按住瞄准':'松手甩锅 · 金圈是落点';
 if(held?.a==='claw')return m.align>=1?'套住了，松手！':'车头平齐再等一秒';
 if(s.time-s.lineAt<3.7&&s.line&&lineNow())return lineNow();
 if(s.pot.holder===p.id)return '可以扔到红车、青色面包车或餐桌上';
 if(R.near(p,R.tower,53)){
  if(s.chauffeur===p.id)return m.home?'散会啦！何师傅也放假了。':'带何师傅开一小段，今天不打表。';
  if(s.paper.holder===p.id)return s.paper.stamp?'靠近灯箱刮掉「班」':'先把星期六装进中间的灯箱';
  if(s.result)return s.result==='全员放假'?'到两框后方接何师傅回家。':weekendEnglish()?'Reverse out of one pad to redraw its word.':s.result+' · 倒出当前框，重抽这一边';
  if(p.style>=0&&!R.car(p))return '这片只收四轮车，先换一辆。';
  return p.style<0?'借车滑进框里，两人也能分开刹停':'平稳停满半秒锁字，向前开出保留';
 }
 if(s.paper.holder===p.id)return s.paper.stamp?'盖了章，找锅盔摊或双塔刮板。':s.paper.fold?'地铁也能带，到孵化园再换车。':'被夹住前拐弯，甩开两半章。';
 if(s.paper.mode==='carried')return '队友拿到了，双塔见。';
 if(s.truck.reason)return '贴近红车尾，拿走星期六。';
 if(p.style===15)return '车铃招人，三人以上在红车旁按铃合影。';
 if(p.style===35&&R.near(p,s.truck,21))return m.align>=1?'爪影变绿了，夹取！':'与红车同向并排，保持一秒';
 return '甩锅拦车，或到三街领骑。错过就追下一站。'
}
function paint(){
 if(!controls()||mutedUI){hud.hidden=true;return}
 external()?.paint?.();
 const p=actor(),m=mine(),list=picks(),brief=external()?.message?.()||'';
 const line=brief&&(!m||list[0]?.a==='local')?brief:help(p,m);
 const joined=participating();
 if(!joined&&!list.length&&!line){hud.hidden=true;return}
 hud.hidden=false;
 if(hud.dataset.paper!==s.paper.mode)hud.dataset.paper=s.paper.mode;
 text(track,trackLine(p,m));text(hint,translated(line));
 const mapped=!padActive&&!touchUI&&typeof SceneKeys!=='undefined'&&SceneKeys.enabled();
 const letters=padActive||touchUI||mapped?[]:hotkeys(list);
 const keys=padActive?['LB+X ','LB+B ','LB+Y ']:touchUI?['','','']:['~','Shift+~','；'].map((text,i)=>{
  const old=letters[i]?letters[i].slice(3):text;
  const letter=mapped?SceneKeys.label('sat-'+i,old):old;
  if(list[i]?.a==='throw'&&panSpace())return (letter?letter+' / ':'')+(weekendEnglish()?'Space ':'空格 ');
  return letter?letter+' ':''
 });
 for(let i=0;i<3;i++){
  const b=acts.children[i];
  if(held?.source==='touch'&&pointer!==null&&b.hasPointerCapture?.(pointer))continue;
  text(b,list[i]?keys[i]+translated(list[i].label):'');
  const aim=held&&held.a===list[i]?.a?'1':'0',a=list[i]?.a||'';
  if(b.dataset.aim!==aim)b.dataset.aim=aim;
  if(b.dataset.action!==a)b.dataset.action=a
 }
 const exit=weekendEnglish()?'Leave':'退出';
 text(acts.lastElementChild,joined?(padActive?'LB + R3 '+exit:touchUI?exit:exit+' ⌫'):'');
 acts.hidden=!joined&&!list.length
}
function open(back){
 const meet=R.meetup(s),en=weekendEnglish(),stop=translated(meet.name);
 const spots=R.sights.map(p=>p.id==='truck'?{...p,x:meet.x,z:meet.z,tip:en?'Traffic radio · Next stop '+stop+'. Cruise alongside for 1s or stop him with the pan or a photo.':
  '成都路况 · 前方红车正运走本周六，请后方的周日保持车距。下一站 '+stop+'。'+p.tip}:p);
 const all=[...spots,...(external()?.sites||[])],esc=Online.esc;
 const intro=en?'<h3>Wait up, Mr He!</h3><p>Use a pan, bike bells or a claw to intercept Saturday. Take it to the towers. Enter any scene alone or with friends.</p><p>Free event loans return when you leave.</p>':
  '<h3>何师傅，等一哈！</h3><p>调休车正运走本周六。甩锅、摇铃、抓手截车任选一种，拿到日历再去双塔开奖。路过也能单独玩。</p>'+
  '<p>一个人就能玩。靠近后按提示参加，活动车免费借用，退出归还。</p>';
 const keys=en?padActive?'Hold LB and press X, B or Y. Leave with LB + R3.':touchUI?'Tap a prompt. Hold for the landing spot, release to throw.':'Pick up the pan, then hold the throw key or Space on foot. Release to throw. Backspace to leave.':
  padActive?'按住 LB 配合 X、B、Y 操作。按住 LB 再按下右摇杆退出。':
  touchUI?'点屏幕中间的提示按钮参加。长按甩锅看落点，松手扔出。':
  '按提示捡锅，步行时长按甩锅键或空格瞄准，松开扔出。退格键退出。';
 const content=Online.phone(en?'Take Saturday Back':'把星期六抢回来','<div class="satPhone"><article>'+intro+
  '<p>'+keys+'</p></article>'+
  (participating()?'<button type="button" data-exit>'+(en?'Leave event':'离开本轮活动')+'</button>':'')+
  all.map((item,i)=>(i===4?'<h4>'+(en?'Around the city':'街头偶遇')+'</h4>':'')+'<button type="button" data-weekend="'+i+'"><strong>'+
   esc(translated(item.title))+'　›</strong><small>'+esc(translated(item.tip))+'</small></button>').join('')+'</div>',back);
 content.onclick=e=>{
  if(e.target.closest('[data-exit]')){leave();open(back);return}
  const b=e.target.closest('[data-weekend]'),site=b&&all[+b.dataset.weekend];
  if(site)Online.locate(site,translated(site.title))
 }
}
