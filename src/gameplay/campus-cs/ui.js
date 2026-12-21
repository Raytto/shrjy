const styles=document.createElement('style');
styles.textContent=`
.csCard{display:grid;gap:10px;padding:3px 0 16px;font-variant-numeric:tabular-nums}
.csCard article{position:relative;background:radial-gradient(ellipse at 95% 90%,#22677066,transparent 74%),linear-gradient(115deg,#193142,#132739);border:1px solid #385467;border-radius:16px;overflow:hidden;padding:14px;color:#f1faff}
.csCard article:after{content:"";pointer-events:none;position:absolute;right:-65px;top:-42px;width:158px;height:158px;border:1px solid #82ffdd24;border-radius:100%;box-shadow:0 0 0 17px #82ffdd0b,0 0 0 36px #82ffdd0b}
.csCard article small{display:block;font:700 10px/1.4 system-ui;letter-spacing:.14em;color:#8ee6d4}
.csCard h3{font-size:20px;margin:5px 0;color:#fff;line-height:1.25}
.csCard p{font-size:13px;margin:0;color:#c0d2de;line-height:1.55}
.csCard article p{color:#d3e6e8}
.csCard .csSeats{display:flex;gap:4px;margin:12px 0 5px}
.csCard .csSeats i{flex:1;display:block;background:#41596b;border-radius:2px;height:7px}
.csCard .csSeats .in{background:#87ecd2}
.csCard .csLine{display:flex;justify-content:space-between;align-items:center;font-size:13px;color:#c4d5e0;line-height:1.45;gap:4px}
.csCard .csLine b{font-size:16px;color:#fff}
.csCard [data-cost-state=ok]{color:#89edbd!important}.csCard [data-cost-state=low]{color:#ff8e89!important}
.csCard button{min-height:43px;border:1px solid #38546a;color:#d8ebf6;background:#203a4e;border-radius:12px;font-size:14px;padding:8px;width:100%}
.csCard #csSignup{background:#f6cd78;color:#12283a;font-weight:850}
.csCard #csSignup:disabled{background:#273f50;color:#c9d8e4;opacity:1}
.csCard #csCancel{background:#452f37;color:#ffd5c9;border-color:#775859}
.csCard .csPayout{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.csCard .csPayout span{padding:8px 4px;text-align:center;border-radius:9px;color:#bccddd;background:#23384b;font-size:12px}
.csCard .csPayout b{display:block;color:#ffdf99;font-size:15px;line-height:1.5}
#csEnter{position:fixed;z-index:27;left:50%;top:max(env(safe-area-inset-top),12%);transform:translateX(-50%);border:1px solid #f5c66f88;box-shadow:0 5px 15px #09121e4d;border-radius:13px;background:#0c1c2cf2;color:#ffe0a0;padding:10px 16px;font:800 clamp(12px,1.7vmin,17px)/1.35 system-ui;white-space:nowrap;pointer-events:auto}
#csEnter span{color:#b4dace;font-size:.86em;display:block}
body:has(#sheet:is(.campus,.csResult):not([hidden])) :is(#hud,#onMobile,#onToasts,#streetTask,#onNames,#onWalletHud,#satHud,#csEnter,#hand,#battle,#marks,#padHud,#onLink,#touch,#onQuick,#padToast,#streetVoice,#streetPan,#speech,#grain,#padWheel,#padGuide,#flipExtra){display:none!important}
body:has(#sheet:not([hidden]),#onLink:not([hidden])) #csEnter{display:none!important}
body:has(#csEnter:not([hidden])) #streetVoice{visibility:hidden}
:root:lang(en) #csPlay #csGo{width:max-content;max-width:min(92vw,580px);white-space:normal}
:root:lang(en) #csPlay #csGo small{display:block}
:root:lang(en) #csPlay #csHeal{right:calc(var(--pad) + 7.3em)}
:root:lang(en) #csPlay #csMarks i{font-size:.88em}
:root:lang(en) .csCard .csLine{font-size:12px}
:root:lang(en) .csCard .csLine b{font-size:14px}
@media(max-height:470px){
 .csCard{gap:7px}
 .csCard article{padding:9px 10px;border-radius:11px}
 .csCard article small{display:none}
 .csCard article h3{font-size:14px;line-height:1.25;margin:0 0 3px}
 .csCard article p{font-size:12px;line-height:1.4}
 .csCard .csLine{font-size:12px}
 .csCard .csLine b{font-size:14px}
 .csCard .csSeats{margin:7px 0 1px}
 .csCard .csSeats i{height:5px}
 .csCard button{min-height:38px;padding:6px 4px;font-size:13px}
 .csCard .csPayout span{font-size:11px;padding:5px 2px}
 .csCard .csPayout b{font-size:13px}
}
@media(max-height:344px){
 .csCard article h3{font-size:13px}
 .csCard article{padding:6px}
 .csCard .csSeats{margin-top:4px}
 .csCard{gap:5px}
}
#sheet.campus,#sheet.csResult{display:block!important;position:fixed!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;inset:0!important;transform:none!important;overflow:hidden!important;z-index:110!important;background:transparent!important;border:none!important;box-shadow:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;touch-action:none;user-select:none}
#sheet.campus[hidden],#sheet.csResult[hidden],.csCard [hidden],#csPlay [hidden],#csEnter[hidden]{display:none!important}
#sheet.campus:before,#sheet.campus:after,#sheet.csResult:before,#sheet.csResult:after{display:none!important}
#csPlay,#csResult{position:absolute;inset:0;color:#f1f7ff;--pad:max(10px,1.8vmin,env(safe-area-inset-left),env(safe-area-inset-right));--top:max(9px,env(safe-area-inset-top),1.9vmin);--base:max(10px,env(safe-area-inset-bottom),1.9vmin);--size:clamp(12px,1.95vmin,18px);--map:clamp(92px,23vmin,173px);font:700 var(--size)/1.34 system-ui,"Microsoft YaHei",sans-serif;letter-spacing:0;font-variant-numeric:tabular-nums;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;overflow:hidden;text-align:left}
#csPlay *{touch-action:none;box-sizing:border-box}
#csPlay>:not(button):not(#csStick):not(.csDialog){pointer-events:none}
#csPlay button,#csResult button{position:absolute;appearance:none;min-height:0;min-width:0;margin:0;box-shadow:none;outline-offset:2px;border:1px solid #d4ecff88;background:#0b1c2ddc;cursor:pointer;letter-spacing:0;white-space:nowrap;padding:.7em .9em;color:#effaff;border-radius:12px;font:inherit;display:block;touch-action:none;pointer-events:auto;line-height:1.3}
#csPlay button:active,#csPlay .pressed{filter:brightness(1.35);border-color:#fff}
#csPlay #csCompass,#csPlay #csMap,#csPlay #csSummary,#csPlay #csStats,#csPlay #csWarning,#csPlay #csHint,#csPlay #csFeed{position:absolute;border:1px solid #cfeeff47;border-radius:12px;background:#08192bec;box-shadow:0 3px 14px #061a3138}
#csMap{top:var(--top);left:var(--pad);height:var(--map);width:var(--map);border-radius:16px!important}
#csSummary{top:var(--top);left:calc(var(--pad) + var(--map) + 7px);padding:.45em .7em}
#csSummary strong{font-size:1.3em;color:#9cf2d0}
#csSummary small{display:block;color:#d5e4ed;font-size:.88em}
#csCompass,#csHint,#csWarning,#csPickup,#csStats,#csGo{left:50%;transform:translateX(-50%)}
#csCompass{top:var(--top);padding:.5em 1em;color:#e2f2fe;text-align:center}
#csWarning{top:calc(var(--top) + 3.1em);padding:.45em .8em;color:#86efd7;white-space:nowrap}
#csWarning.danger{background:#8c262bf2!important;color:#fff4e8}
#csHint{top:calc(var(--top) + 6em);padding:.45em .8em;color:#ffe3a2}
#csFeed{top:calc(var(--top) + 3.4em);right:var(--pad);padding:.38em .68em;font-size:.92em;line-height:1.6;text-align:right;color:#dce7ef;white-space:pre;max-width:30%;overflow:hidden}
#csQuit{top:var(--top);right:var(--pad)}
#csStats{bottom:var(--base);padding:.52em .75em;width:min(39%,22em);display:grid;gap:.3em}
#csStats>div{display:flex;align-items:center;justify-content:space-between;gap:4px}
#csStats b{font-size:1.12em;color:#ffdc8a}
#csStats #csHP{color:#93f4bb}
#csStats #csVest{color:#a6daf8}
#csHealth{background:#304c60;height:5px;border-radius:9px;overflow:hidden}
#csHealth i{width:100%;height:100%;display:block;background:#6be2a7;border-radius:6px}
#csPlay #csPickup{bottom:calc(var(--base) + 6.7em);padding:.72em 1em;border:1px solid #ffe6a6;background:#f3c668;color:#112538;box-shadow:0 4px 16px #201e2740}
#csPlay #csReload,#csPlay #csHeal{right:var(--pad);bottom:var(--base);height:3.3em;padding:0 .7em}
#csPlay #csHeal{right:calc(var(--pad) + 6em);color:#b6ffe1}
#csPlay #csFire{bottom:calc(var(--base) + 3.65em);right:calc(var(--pad) + 1.1em);width:clamp(62px,15.2vmin,110px);aspect-ratio:1;padding:0;border-radius:100%;background:#ffcc65e6;color:#132337;font-size:1.22em;box-shadow:0 0 0 4px #1221385e,inset 0 0 0 4px #fff6;border:1px solid #fff9}
#csStick{position:absolute;bottom:calc(var(--base) + .85em);left:calc(var(--pad) + .8em);width:clamp(85px,22vmin,150px);aspect-ratio:1;border-radius:100%;border:2px solid #e1f3ff88;background:#08152680;display:grid;place-items:center;pointer-events:auto}
#csStick i{width:43%;aspect-ratio:1;border-radius:100%;background:#e2f6ffb0;border:2px solid #f3ffffbb}
#csStick span{position:absolute;bottom:104%;text-shadow:0 2px 5px #000,0 0 3px #000;white-space:nowrap}
#csMarks,#csVignette{position:absolute;inset:0}
#csMarks i{position:absolute;white-space:nowrap;font-style:normal;font-size:.94em;font-weight:800;border:1px solid currentColor;transform:translate(-50%,-100%);line-height:1.25;padding:.3em .62em;background:#081827e6;border-radius:.55em}
#csMarks i:after{content:"";position:absolute;bottom:-5px;left:50%;width:1px;height:4px;background:currentColor}
#csCross,#csGo{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)}
#csCross{width:22px;height:22px;filter:drop-shadow(0 1px 1.5px #061423);color:#fff;background:radial-gradient(circle,currentColor 1.5px,transparent 2px)}
#csCross:before,#csCross:after{content:"";position:absolute;inset:0;background:linear-gradient(to right,currentColor 28%,transparent 28%,transparent 72%,currentColor 72%) center center / 100% 2px no-repeat}
#csCross:after{transform:rotate(90deg)}
#csCross.hit{color:#ffda71;transform:translate(-50%,-50%) rotate(45deg) scale(1.38)}
#csVignette{box-shadow:inset 0 0 14vmin #bc213d;opacity:0}
#csGo{font-size:1.12em;text-shadow:0 2px 6px #031424;font-weight:900;text-align:center;white-space:nowrap;background:#071b30de;padding:.65em 1em;border:1px solid #b0cde9aa;border-radius:15px}
#csGo b{font-size:2em;display:block;color:#ffdb8a}
#csGo small{font-size:.89em;color:#d5edff}
#csPlay .csDialog,#csResult{position:absolute;inset:0;background:#061427bd;display:grid;place-items:center}
#csPlay .csDialog section,#csResult section{background:linear-gradient(135deg,#183649,#102339);border:1px solid #436278;width:min(90vw,410px);padding:1.45em;border-radius:19px;box-shadow:0 15px 70px #0005;max-height:95%;overflow:auto}
#csPlay .csDialog h3,#csResult h3{font-size:1.6em;margin:.28em 0 .5em;color:#ffe199}
#csPlay .csDialog p,#csResult p{font:inherit;line-height:1.6;color:#cee0ed;margin:0 0 .9em}
#csResult small{letter-spacing:.14em;color:#86edda}
#csPlay .csDialog button,#csResult button{position:static!important;display:block;width:100%;padding:.72em;margin-top:.6em;background:#ffcf75;color:#132236}
#csPlay #csLeave{background:#412934;color:#ffc6b5}
#csPlay .csDialog button:focus-visible{outline:2px solid #a2f5de}
@media(max-width:710px),(max-height:365px){
 #csPlay{--size:11px;--map:clamp(72px,21vmin,92px)}
 #csPlay #csSummary{padding:.36em .5em}
 #csPlay #csFeed{top:calc(var(--top) + 4em);max-width:25%;font-size:.9em}
 #csPlay #csStats{width:min(39%,19em)}
 #csPlay #csHeal{right:calc(var(--pad) + 5.35em)}
 #csPlay #csGo{font-size:1em}
}
@media(max-width:470px){
 #csPlay #csSummary{left:var(--pad);top:calc(var(--top) + var(--map) + 5px)}
 #csPlay #csFeed{top:calc(var(--top) + 8em);max-width:38%}
 #csPlay #csStats{bottom:calc(var(--base) + 9.6em);width:51%}
 #csPlay #csPickup{bottom:calc(var(--base) + 16.4em)}
 #csPlay #csGo small{white-space:normal;display:block;width:19em;max-width:86vw}
}
`;
document.head.append(styles);
const enter=document.createElement('button');
enter.id='csEnter';enter.type='button';enter.hidden=true;enter.onclick=()=>{if(nearby()||ready()&&status.signed)open()};
document.body.append(enter);
const write=(id,v)=>{
 const el=$(id);
 if(!el)return;
 if(id==='csFeed'){if(el.textContent!==v)el.textContent=v;return}
 UI.write(el,String(v))
};
function hideGate(){enter.hidden=true;if(board)board.visible=false}
function gateVerb(){
 const en=window.parkLanguage?.en;
 return status.open===false?(en?'View match':'查看赛况'):status.signed?(en?'Manage entry':'管理报名'):(en?'Join Field CS':'报名真人 CS')
}
function gateHint(near){
 if(near&&!padActive&&!touchUI){
  const k=typeof SceneKeys==='undefined'?'~':SceneKeys.label('cs-signup','~');
  const en=window.parkLanguage?.en;
  const name=status.open===false||status.signed?gateVerb():en?'Field CS':'真人 CS';
  return name+(k?(en?'　Press ':'　按 ')+k:'')
 }
 return status.open===false?'比赛中 · 查看赛况':status.signed?'管理报名':'真人 CS　'+(padActive?'LB + X':'轻点参加')
}
function paint(){
 const offer=gate==='phone'&&$('csSignup');
 if(offer&&(offer.dataset.cash!==String(Online.me?.cash)||waitAction&&performance.now()>=waitAction)){
  if(waitAction&&performance.now()>=waitAction)waitAction=0;
  refresh()
 }
 const near=nearby(),show=near||ready()&&status.signed;
 if(mutedUI||!show){enter.hidden=true;return}
 enter.hidden=false;
 const label=status.signed?'真人 CS 已报名 · '+remaining()+' 秒':'A 区 · 吃鸡比赛报名';
 const hint=gateHint(near);
 if(enter.dataset.label!==label+hint){
  enter.dataset.label=label+hint;
  enter.innerHTML=label+'<span>'+hint+'</span>'
 }
}
const remaining=()=>max(0,ceil(((status.wait||0)-(performance.now()-registeredAt))/1000));
function open(back=null){
 if(!street()||round)return;
 const body=Online.phone('真人 CS',`<div class="csCard">
 <article><small>SOFTWARE PARK　/　A</small><h3>软件园 A 区 · 八人场</h3>
 <p id="csState" tabindex="0" aria-live="polite">正在连接报名点…</p><div class="csSeats">`+'<i></i>'.repeat(8)+`</div></article>
 <div class="csLine">报名费 <b id="csFee" data-cost="100">¥100</b><span>余额 <strong id="csBalance" data-wallet></strong></span></div>
 <button type="button" id="csSignup" disabled>正在读取赛况</button>
 <button type="button" id="csCancel" hidden>取消报名 · 全额退费</button>
 <div class="csPayout"><span>冠军<b>¥1,000</b></span><span>亚军<b>¥500</b></span><span>季军<b>¥300</b></span></div>
 <p>街区实时开赛，缺席由 NPC 补位。报名后留在街区，开赛自动入场。赛前取消可退费，开赛后主动退出或掉线无奖金、不退费。</p>
 <p>八处分散出生，拾取标有「吃鸡专属」的装备。蓝圈持续收缩，圈外扣血，生存到最后。生命和装备仅在本局生效。</p>
 <button type="button" id="csLocate">在地图上看 A 区西门　›</button></div>`,back);
 if(!body)return;
 $('csLocate').onclick=()=>Online.locate(site,site.title);
 $('csSignup').onclick=()=>{
  if(!status.ticket||status.signed||status.busy||!status.open||performance.now()<waitAction)return;
  waitAction=performance.now()+1300;refresh();send('join',{ticket:status.ticket})
 };
 $('csCancel').onclick=()=>{
  if(!status.registered||performance.now()<waitAction)return;
  waitAction=performance.now()+1300;refresh();send('cancel',{id:status.registered})
 };
 refresh();send('info')
}
function refresh(){
 const sign=$('csSignup'),cancel=$('csCancel');
 if(!sign||!cancel)return;
 const cash=Online.me?.cash||0,s=status,pending=performance.now()<waitAction;
 sign.dataset.cash=String(cash);
 write('csBalance',Online.money(cash));
 $('csFee').dataset.costState=ItemPrice.state(C.fee,cash);
 for(const [i,el] of [...document.querySelectorAll('.csSeats i')].entries())el.classList.toggle('in',i<(s.n||0));
 write('csState',!s.ticket?'正在读取赛况…':!s.open?'比赛进行中 · 剩余 '+s.left+' 人':s.n?
   (s.signed?'已报名 · ':'')+s.n+' / 8 人 · '+remaining()+' 秒后开赛':'等待报名 · 首人报名后倒计时 21 秒');
 sign.hidden=!!s.signed;cancel.hidden=!s.signed;
 cancel.disabled=pending;sign.disabled=pending||!s.ticket||!s.open||s.full||s.busy||cash<C.fee;
 write('csSignup',pending?'正在提交…':!s.ticket?'读取赛况中…':!s.open?'本轮已开赛':s.full?'本轮已满员':s.busy?'请先下车或结束当前活动':cash<C.fee?'余额不足':'支付报名费并参加');
 write('csCancel',pending?'正在退费…':'取消报名 · 全额退费');
 if(padActive&&!pending&&(s.signed||!sign.disabled)&&s.ticket&&sign.dataset.ready!==(s.signed?'cancel':'join')){
  sign.dataset.ready=s.signed?'cancel':'join';
  PadMenu.reset();$('onContent').scrollTop=0
 }
}
function mount(){
 openSheet('campus',`<section id="csPlay" role="application" aria-label="软件园 A 区真人 CS">
  <div id="csVignette"></div><div id="csMarks"></div>
  <canvas id="csMap" width="310" height="310" aria-label="场地和安全区"></canvas>
  <div id="csSummary"><strong id="csCount">8</strong> / 8 存活<small id="csFrags">淘汰 0</small></div>
  <div id="csCompass"></div><div id="csWarning"></div>
  <div id="csHint" hidden></div><div id="csFeed" translate="no" hidden></div>
  <div id="csCross"></div>
  <div id="csStats"><div><span id="csGun">拳套</span><b id="csAmmo">∞</b></div>
   <div id="csHealth"><i></i></div><div><span id="csHP">生命 100</span><span id="csVest">护甲 0</span></div>
  </div>
  <div id="csStick"><span>推满疾跑</span><i></i></div>
  <button type="button" id="csQuit">退出</button>
  <button type="button" id="csFire">出拳</button><button type="button" id="csHeal">急救</button>
  <button type="button" id="csReload">换弹</button><button type="button" id="csPickup" hidden></button>
  <div id="csGo">A 区 · 真人 CS<b></b><small></small></div>
  <div class="csDialog" id="csConfirm" hidden><section>
    <h3>退出这场比赛？</h3><p>对局仍在继续。退出后会回到街区，本局无奖金、报名费不退。</p>
    <button id="csContinue" type="button">继续比赛</button>
    <button id="csLeave" type="button">放弃本局并退出</button>
  </section></div>
 </section>`);
 const stage=$('csPlay');
 bindControls(stage);
 $('csConfirm').hidden=!round.confirm;
 $('csGo').lastElementChild.textContent=padActive?'A 拾取　RT 开火　X 换弹　B 急救':touchUI?
  '左手移动　右手滑动瞄准　按住开火':'WASD 移动　拖动瞄准　E 拾取　空格开火　R 换弹　Q 急救';
 round.marks=C.items.map(item=>{
  const el=document.createElement('i'),gun=C.guns[item.k];
  el.textContent='吃鸡专属 · '+gun.name;el.style.color=gun.ink;el.hidden=true;
  $('csMarks').append(el);return el
 });
 round.map=$('csMap').getContext('2d');
 round.mapAt=0
}
function showResult(m){
 const en=window.parkLanguage.en;
 const rank=en?'Rank #'+m.rank:m.rank?'第 '+m.rank+' 名':'本局结束';
 const title=m.cause==='won'?'成功吃鸡！':m.cause==='quit'?'已退出比赛':m.cause==='shutdown'?'本轮中止':rank;
 const cause=en?(m.cause==='quit'?'Entry forfeited.':m.cause==='shutdown'?'¥100 refunded for maintenance.':
   (m.cause==='zone'?'Outside the safe zone. ':m.cause==='hit'?'Tagged out. ':'Last player standing. ')+
   m.kills+' KOs · '+Online.money(m.award)+' prize.'):
   m.cause==='quit'?'主动退出，报名费不退。':m.cause==='shutdown'?'维护退费 ¥100。':
   (m.cause==='zone'?'圈外淘汰。':m.cause==='hit'?'被对手淘汰。':'坚守到最后。')+
   '淘汰 '+m.kills+' 人，奖金 '+Online.money(m.award)+'。';
 openSheet('csResult','<div id="csResult"><section><small>软件园 A 区　/　真人 CS</small><h3>'+title+
  '</h3><p>'+cause+'</p><p>比赛结束，街区生命与背包保持原样。</p><button type="button" id="csReturn">返回街区</button></section></div>');
 $('csReturn').onclick=dismiss
}
function map(r,c){
 const g=r.map;
 g.setTransform(1,0,0,1,155,155);
 g.fillStyle='#0d2234';g.fillRect(-155,-155,310,310);
 g.fillStyle='#243f4f';g.fillRect(-C.w,-C.d,C.w*2,C.d*2);
 g.save();g.beginPath();g.rect(-C.w,-C.d,C.w*2,C.d*2);g.clip();
 g.fillStyle='#576d7b';
 for(const b of C.blocks)g.fillRect(b.x-b.w,b.z-b.d,b.w*2,b.d*2);
 g.fillStyle='#74f3cf';for(const id of r.f.items){const p=C.items[id];g.fillRect(p.x-2,p.z-2,4,4)}
 g.beginPath();g.rect(-C.w,-C.d,C.w*2,C.d*2);g.moveTo(c.r,c.z);g.arc(0,c.z,c.r,0,TAU);
 g.fillStyle='#e0405c88';g.fill('evenodd');g.restore();
 g.lineWidth=3;g.strokeStyle='#70eade';g.beginPath();g.arc(0,c.z,c.r,0,TAU);g.stroke();
 g.fillStyle='#e4f4ff';g.font='bold 28px system-ui';g.textAlign='center';g.fillText('N',-117,-101);
 g.fillStyle='#8df1df';g.font='bold 21px system-ui';g.fillText('A',117,126);
 g.translate(r.x,r.z);g.rotate(r.a);
 g.beginPath();g.moveTo(0,-18);g.lineTo(10,9);g.lineTo(0,5);g.lineTo(-10,9);g.closePath();
 g.fillStyle='#ffe082';g.fill();g.strokeStyle='#081e2f';g.stroke()
}

function paintGame(r,time,c){
 const p=me(),f=r.f,names=r.players;
 const axis=['北','东北','东','东南','南','西南','西','西北'];
 const heading=(r.a+TAU)%TAU;
 write('csCompass',axis[roundInt(heading/(PI/4))%8]+'　'+(roundInt(heading*180/PI)%360)+'°');
 const outside=c.r<=0||C.gap(r,c)>c.r,warning=$('csWarning');
 warning.classList.toggle('danger',outside);
 const to=ang(r.a,atan2(-r.x,r.z-c.z));
 const arrow=['↑','↗','→','↘','↓','↙','←','↖'][roundInt((to+TAU)/(PI/4))%8];
 write('csWarning',!Online.connected?'重新连接中…':outside?'圈外扣血 · '+arrow+' '+ceil(max(0,C.gap(r,c)-c.r))+' m':
  time<9?'距缩圈 '+ceil(9-max(time,0))+' 秒':'安全区 '+ceil(c.r)+' m　'+arrow+' 圈心');
 $('csVignette').style.opacity=String(min(1,(outside?.52:0)+r.hurt*2.6));
 $('csCross').classList.toggle('hit',r.hit>0);
 const now=performance.now(),hint=$('csHint'),go=$('csGo');
 go.hidden=time>=0;
 if(!go.hidden)go.querySelector('b').textContent=ceil(-time);
 const line=p[11]?(p[11]===1?'急救中 ':'换弹中 ')+p[12].toFixed(1)+'s':r.until>now?r.line:'';
 write('csHint',line);hint.hidden=!line;
 const feed=f.feed.filter(row=>row[4]>time*10-48).slice(-2).map(([,idx,k,cause])=>{
  const en=window.parkLanguage.en,who=i=>i===r.idx?(en?'You':'你'):en&&names[i][1]?'Bot '+(i+1):names[i][0].slice(0,8);
  if(en)return k>=0?who(k)+' → '+who(idx):who(idx)+(cause==='zone'?' · Zone':' · Left');
  return k>=0?who(k)+' 淘汰 '+who(idx):who(idx)+(cause==='zone'?'　圈外淘汰':'　已退出')
 }).join('\n');
 write('csFeed',feed);$('csFeed').hidden=!feed;
 write('csCount',f.left);write('csFrags','淘汰 '+p[9]);
 const fists=!p[5]||!p[6]&&!p[7];
 write('csGun',C.guns[fists?0:p[5]].name);write('csAmmo',fists?'∞':p[6]+' / '+p[7]);
 write('csHP','生命 '+p[3]);write('csVest','护甲 '+p[4]);$('csHealth').firstElementChild.style.width=p[3]+'%';
 write('csHeal',(padActive?'B ':touchUI?'':'Q ')+'急救 '+p[8]);
 write('csReload',(padActive?'X ':touchUI?'':'R ')+'换弹');
 write('csFire',(fists?'出拳':'开火')+(padActive?' RT':''));
 write('csQuit',padActive?'菜单 退出':touchUI?'退出':'Esc 退出');
 const pick=$('csPickup');
 pick.hidden=!r.closest||f.time<0;
 if(!pick.hidden)write('csPickup',(padActive?'A ':touchUI?'':'E ')+'拾取 '+C.guns[r.closest.k].name);
 if(now>=r.mapAt){map(r,c);r.mapAt=now+65}
}
const roundInt=Math.round;
