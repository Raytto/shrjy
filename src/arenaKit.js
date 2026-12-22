// Arena inventory is a projection of authoritative match state. The only
// optimistic work is highlighting a cell and animating a timed reload.
const ArenaKit=(()=>{
 const color=ItemGrade.hud;
 const rank=item=>ItemGrade.arena(item?.id,item?.tier);
 const itemColor=item=>item?color(rank(item)):'#8ca6bd';
 const names={helmet:'头盔',vest:'防弹衣',bag:'背包'};
 const paths={
   katana:'M5 40 21 30l3 3L9 45Zm12-14 2-2 11 14-2 2ZM24 27C37 21 58 12 68 2 63 15 43 24 27 31Z',
   plank:'M4 30 50 8l11 2-3 6 10 1L18 42l-1-5-10 2Zm12 1 29-14-2 3-25 13Z',
   branch:'M7 38 22 24l-1-11 5-3 2 12 10-2L58 5l5 3-17 16 14-1 1 5-23 1L24 32 11 45Z',
   trunk:'M7 29 50 5 60 9 66 19 65 26 24 46 13 43ZM45 15 19 30 20 33 47 18ZM51 20 25 35 26 38 53 23Z',
   laptop:'M10 6H62V33H10ZM15 11V29H57V11ZM9 35H63L70 42V44H2V42ZM28 38V41H44V38Z',
   chair:'M15 5H57V20H15ZM19 19H25V27H19ZM47 19H53V27H47ZM11 26H61V32H11ZM15 32H22V45H15ZM50 32H57V45H50ZM24 9V16H28V9ZM35 9V16H39V9ZM46 9V16H50V9Z',
   bench:'M7 8H65V20H7ZM11 19H16V25H11ZM56 19H61V25H56ZM3 25H69V32H3ZM9 33H16V43H9ZM56 33H63V43H56Z',
   pingpong:'M3 19 33 9v10L5 27Zm36-10 30 11-2 8-28-10Zm-4 0h2v25h-2ZM10 27h5v13h-5ZM57 27h5v13h-5Zm7 10 7-6 1 4-6 5ZM3 34a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
   arcade:'M16 4H55L53 27 60 30V36H56V45H16V36H12V30L19 27ZM23 10V24H48V10ZM20 31V33H30V31ZM42 31V33H52V31Z',
   mahjong:'M3 12 36 3 69 12V27L36 36 3 27ZM12 13 36 20 60 13 36 7ZM8 29 15 31V43H8ZM57 31 64 29V43H57ZM32 37H40V45H32Z',
   treadmill:'M5 33H46L54 12H45V6H68V12H61L54 33 66 36V42H5ZM26 15 29 11 50 19 49 23Z',
   pulse:'M6 10H57L66 14V22H49L46 30H33L29 41H15L21 23H6ZM34 22 33 27H43L45 22ZM14 14V16H36V14Z',
   rapid:'M3 18 18 20l8-5H42L46 18H60V20H69V24H51L43 26Q45 35 53 38L45 43Q37 38 35 26H30L26 37H19L22 27H16L6 35H3ZM21 21V23H35V21ZM31 11H40V15H31Z',
   fan:'M4 22 17 19 26 13H69V18H42V21H68V25H44L31 30 29 37H22L20 30 6 39ZM26 19V22H37V19Z',
   bolt:'M2 25 16 21H23L28 18H48V20H70V23H53L43 27H37V35H29L26 28H22L19 34H14L15 28 3 36ZM24 9H29V11H40V8H47V16H40V14H29V16H24Z',
   rail:'M5 19 18 11H44L53 19H64V24H49L40 31H32L27 40H17L21 28H5ZM15 19V23H39V19ZM49 9H70L62 15H54ZM54 28H62L69 34H48Z',
   arc:'M2 19 9 13H26L16 22H27L16 36H10L13 25H2ZM39 3H53L38 19H49L21 46 32 25H22ZM49 29 55 22H64V17H70V29ZM47 33H67V38H42Z',
   shell:'M4 18 18 12 53 9V29L18 32 4 27ZM58 6H66V33H58ZM17 32H28L26 41H12ZM33 33H49L55 40H38ZM24 17V27H28V17Z',
   rift:'M23 24A13 13 0 1 0 49 24A13 13 0 1 0 23 24M30 24A6 6 0 1 0 42 24A6 6 0 1 0 30 24M3 34Q2 22 28 10 14 19 10 28 16 38 54 19L53 14Q78 8 67 21 54 35 23 39 9 41 3 34Z',
   light:'M18 19 22 9H28L32 19V35H18ZM18 37H32V41H18ZM39 19 43 9H49L53 19V35H39ZM39 37H53V41H39Z',
   heavy:'M18 18 24 3 30 18 32 20V37H16V20ZM16 39H32V43H16ZM41 18 47 3 53 18 55 20V37H39V20ZM39 39H55V43H39Z',
   shells:'M15 10H32V35H15ZM12 37H35V42H12ZM40 10H57V35H40ZM37 37H60V42H37ZM19 15V18H28V15ZM44 15V18H53V15Z',
   cell:'M28 3H44V8H28ZM20 10H52V44H20ZM37 14 27 29H34L31 41 45 24H37L41 14Z',
   rocket:'M15 24Q15 13 36 3 57 13 57 24V30H15ZM21 32H51V37H21ZM18 39H54V43H18ZM26 18V21H46V18Z',
   med:'M25 5H47V12H59V42H13V12H25ZM30 9V12H42V9ZM32 16V23H24V30H32V38H40V30H48V23H40V16Z',
   fish:'M4 26Q17 5 42 13L53 20 66 10V38L53 30 42 36Q17 43 4 26ZM16 22A3 3 0 1 0 22 22 3 3 0 1 0 16 22ZM24 8 39 4 39 10ZM23 40 38 44 38 38Z',
   bait:'M11 21Q23 8 39 17L52 24 62 12V31L49 28Q21 38 11 21ZM19 20A2 2 0 1 0 23 20 2 2 0 1 0 19 20ZM33 29H37V39H42V33L47 38Q44 46 36 43L33 41ZM26 8H36V13H26Z',
   helmet:'M11 29V23Q11 5 35 5T60 23V28H65V33H47L40 43H15V33H8V29ZM27 21 26 29H54V21ZM19 28V37H23V28Z',
   vest:'M20 5H29L33 12H39L43 5H52L54 17 60 22V42H12V22L18 17ZM22 26V34H32V26ZM40 26V34H50V26ZM29 17V20H43V17Z',
   bag:'M25 8V4H47V8H53L57 15V44H15V15L19 8ZM30 7V10H42V7ZM22 16V19H50V16ZM21 26V39H51V26ZM25 30H47V35H25ZM5 23H12V42H5ZM60 23H67V42H60Z'
 };
 const icon=id=>ItemArt.svg(ItemGrade.arenaArt(id),'akIcon')||'<svg aria-hidden="true" viewBox="0 0 72 48" fill="currentColor" class="akIcon"><path fill-rule="evenodd" d="'+(paths[id]||'M10 12H62V36H10Z')+'"/></svg>';
 let kit=null,catalog={},openIndex=0,drag=null,dropMute=0,nextList=0,prevList='',progress=-1,snapshot='',viewMode='';
 const opened=()=>gate==='arenaKit';
 const controller=()=>typeof padActive!=='undefined'&&padActive;
 const boardHint=()=>controller()?'A 查看　·　X 使用　·　Y 丢弃　·　B 返回':touchUI?'轻点查看，拖动换位':'右键使用，拖动换位　·　G 丢弃　·　R 换弹';
 const now=()=>Online.serverNow;
 const current=()=>kit?.slots[kit.selected]||null;
 const live=()=>!!kit&&Arena.active&&Arena.live&&Online.me?.hp>0;
 const offline=()=>Online.connected===false;
 const seated=()=>typeof player!=='undefined'&&!!player?.stool;
 const reloadHint=()=>controller()?'按 B 换弹':touchUI?'点弹药数换弹':'按 R 换弹';
 function dryMessage(id){
   const ammo=catalog[id]?.ammo;
   if(!kit||!ammo)return '请先选择武器';
   return nOf(ammo)?'弹匣已空，'+reloadHint():'缺少'+label({id:ammo})+'，拾取后再换弹'
 }
 const nOf=id=>kit.slots.reduce((n,o)=>o?.id===id?n+o.qty:n,0);
 const eligible=o=>o&&['melee','gun'].includes(catalog[o.id]?.kind);
 const label=o=>catalog[o?.id]?.name||'空手';
 const badge=o=>!o?'':o.loaded!=null?String(o.loaded):o.hp!=null?String(o.hp):o.id==='bag'?'+'+o.tier*5:catalog[o.id]?.stack?'×'+o.qty:'';
 const hint=o=>o?label(o)+' · '+ItemGrade.name(rank(o))+(badge(o)?'　'+badge(o):''):'空位';
 const at=i=>typeof i==='number'?kit.slots[i]:kit.gear[i];
 const numberOrKey=v=>/^\d+$/.test(v)?Number(v):v;
 const slotCaption=i=>typeof i==='number'?(i<9?'快捷键 '+(i+1):'背包 '+(i-8)):names[i];
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const send=(action,data={})=>{
   if(!live())return false;
   if(offline()){announce('连接恢复后才能操作物品');return false}
   if(Online.send({t:'arena.kit',action,...data}))return true;
   announce('物品操作未发送，请稍后重试');return false
 };
 function announce(t){
   if(opened()&&$('akHint')){delete $('akHint').dataset.pickup;$('akHint').textContent=t}
   else Online.notice(t)
 }
 function select(i){
   if(!live()||!Number.isInteger(i)||i<0||i>=kit.slots.length)return false;
   const item=kit.slots[i];
   if(!item){announce('空位，拾取新物品后可用');return true}
   const info=catalog[item.id];
   if(info.kind==='ammo'){
     if(catalog[current()?.id]?.ammo===item.id)reload();
     else announce('适用武器　'+compatible(item.id));
   }else if(item.id==='bait')announce('前往水边，钓鱼时使用鱼饵');
   else send(info.heal?'use':info.kind==='gear'?'equip':'select',{index:i});
   return true
 }
 function wheel(dir){
   if(!live()||gate||typeof ArenaFlight!=='undefined'&&ArenaFlight.choosing)return false;
   const a=kit.selected<0?(dir>0?-1:0):kit.selected;
   for(let step=1;step<=9;step++){
      const i=(a+(dir>0?step:-step)+9)%9;
      if(i!==kit.selected&&eligible(kit.slots[i])){select(i);break}
   }
   return true
 }
 function drop(i){
   if(!at(i))return announce('这里没有物品');
   send('drop',typeof i==='number'?{index:i}:{gear:i})
 }
 function reload(){
   const o=current(),info=catalog[o?.id];
   if(!info?.mag)return announce('请先选中一把枪');
   if(kit.reload)return;
   if(o.loaded>=info.mag)return announce('已装满');
   if(!nOf(info.ammo))return announce(dryMessage(o.id));
   send('reload')
 }
 function key(e){
   if(!live()||gate&&!opened()||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return false;
   const k=e.code;
   if(k==='Digit0'||k==='Numpad0'||k==='KeyI'||k==='Tab'||opened()&&k==='Escape'){
     if(!e.repeat)toggle();return true
   }
   const digit=/^(?:Digit|Numpad)([1-9])$/.exec(k);
   if(offline()&&(digit||k==='KeyR'||k==='KeyG'||k==='Delete')){
     if(!e.repeat)announce('连接恢复后才能操作物品');return true
   }
   if(digit){if(!e.repeat){const i=+digit[1]-1;if(opened())inspect(i);select(i)}return true}
   if(k==='KeyR'){if(!e.repeat)reload();return true}
   if(k==='KeyG'||opened()&&k==='Delete'){
     if(!e.repeat)drop(opened()?openIndex:kit.selected);return true
   }
   return false
 }
 function cell(o,i,hot=false){
   const extra=o?.id==='bag'||o?.hp!=null;
   return '<button type="button" data-ak-slot="'+i+'" class="akCell'+(o?'':' akVacant')+(kit.selected===i?' akCurrent':'')+
    '" style="--q:'+itemColor(o)+'" aria-label="'+esc(slotCaption(i)+'　'+hint(o))+'" aria-pressed="'+(kit.selected===i)+'" title="'+esc(hint(o))+'">'+
    (hot&&!touchUI?'<b>'+(i+1)+'</b>':'')+(o?icon(o.id)+'<em>'+(extra?'Lv.'+o.tier:badge(o))+'</em>':'')+'</button>'
 }
 function bagKey(){
   return '<button type="button" id="akBagKey" class="akCell akBagKey" data-ak-do="toggle" title="展开背包" aria-label="展开背包" style="--q:'+color(kit.gear.bag?.tier)+'">'+(touchUI?'':'<b>0</b>')+icon('bag')+'</button>'
 }
 function hotbar(opened){
   return kit.slots.slice(0,opened||!touchUI?9:5).map((o,i)=>cell(o,i,true)).join('')+(opened?'':bagKey())
 }
 function paint(){
   if(!kit||!$('akBelt'))return;
   $('akBelt').innerHTML=hotbar(false);
   const gun=current(),def=catalog[gun?.id],reserve=def?.mag?nOf(def.ammo):0;
   const line=def?.mag?(kit.reload?'换弹中':gun.loaded>=def.mag?'已装满':!reserve?'缺少'+catalog[def.ammo].name:
     (controller()?'B 换弹':touchUI?'点此换弹':'R 换弹')):def?.heal?'使用':'近战';
   const n=def?.mag?'<strong>'+UI.text('弹匣')+' '+gun.loaded+'</strong>'+UI.text('备弹')+' '+reserve:'';
   const el=$('akAmmo');
   el.style.setProperty('--q',gun?itemColor(gun):color(0));
   const sit=seated(),note=controller()?'→ 起身':touchUI?'点击起身':'E 起身';
   el.innerHTML=sit?'<span><b>'+note+'</b><small>起身后可攻击</small></span>':(gun?icon(gun.id):'')+'<span><b>'+label(gun)+'</b><small>'+line+'</small></span>'+(n?'<div>'+n+'</div>':'');
   el.title=sit?note:def?.mag?'弹匣 / 储备　'+catalog[def.ammo].name:'展开背包';
   el.classList.toggle('akDry',!!def?.mag&&!gun.loaded);
   progress=-1;
   if(opened()&&!offline())paintBoard()
 }
 function init(){
   if($('akBelt'))return;
   const belt=document.createElement('nav');belt.id='akBelt';
   belt.setAttribute('aria-label','吃鸡战场快捷栏');belt.hidden=true;$('battle').appendChild(belt);
   const ammo=document.createElement('button');ammo.id='akAmmo';ammo.type='button';ammo.hidden=true;$('armory').appendChild(ammo);
   const bar=document.createElement('div');bar.id='akLoading';bar.hidden=true;bar.innerHTML='<b>正在换弹</b><span></span><i></i>';$('battle').appendChild(bar);
   belt.onclick=e=>{
     if(!live()||ArenaFlight.choosing||gate)return;
     const b=e.target.closest('button');if(!b)return;
     if(b.dataset.akDo==='toggle')toggle();else select(+b.dataset.akSlot);
     b.blur()
   };
   ammo.onclick=()=>{
     if(!live()||ArenaFlight.choosing||gate)return;
     if(seated()){standUp();ammo.blur();return}
     const def=catalog[current()?.id];
     if(def?.mag)reload();else if(def?.heal)select(kit.selected);else toggle();
     ammo.blur()
   }
 }
 function update(state,defs){
   if(defs)catalog=defs;
   if(!state)return;
   // HP, movement and dropped packets can all cause a redundant inventory
   // snapshot. Keep pointer capture, drag and focus through such updates.
   const next=JSON.stringify(state);
   kit=state;init();
   if(defs||next!==snapshot){snapshot=next;paint()}
   tick(0)
 }
 function clear(){
    if(opened())closeSheet(false);
    endDrag();kit=null;catalog={};openIndex=0;progress=-1;snapshot=viewMode='';
    document.body.classList.remove('akLive','akSeated');
    for(const el of [$('akBelt'),$('akAmmo'),$('akLoading')])if(el)el.hidden=true
 }
 function tick(){
    const belt=$('akBelt');if(!belt)return;
    const ready=live();
    if(!ready&&opened())closeSheet(false);
    document.body.classList.toggle('akLive',ready);
    const sit=ready&&seated(),mode=(controller()?'pad':touchUI?'touch':'kb')+(sit?'seat':'');
    if(ready&&mode!==viewMode){
      viewMode=mode;document.body.classList.toggle('akSeated',sit);paint();
      const hint=$('akControls');if(hint)hint.textContent=boardHint()
    }
    const hide=!ready||!!gate;
    if(belt.hidden!==hide)$('akAmmo').hidden=belt.hidden=hide;
    if(opened()){
      const body=$('akWindow'),down=offline();
      if(body&&body.classList.contains('akOffline')!==down){
        body.classList.toggle('akOffline',down);
        body.querySelector('.akInner').inert=down;
        endDrag();nextList=0;progress=-1;
        if(controller()&&typeof PadMenu!=='undefined')PadMenu.reset();
        if(down){
          $('akClose').focus({preventScroll:true});
          $('akState').textContent='重连中';
          $('akHint').textContent='连接恢复后再操作物品，仍可收起背包'
        }else{
          paintBoard();$('akHint').textContent='已重新连接';
          if(controller())$('akWindow').querySelector('.akFocus')?.focus({preventScroll:true})
        }
      }
      if(!down&&performance.now()>nextList)nearby()
    }
    const r=kit?.reload,bar=$('akLoading'),skip=hide||!r||offline();
    if(bar.hidden!==skip)bar.hidden=skip;
    if(!r||offline())return;
    const t=now(),n=Math.min(100,Math.max(0,Math.floor((t-r.start)*100/Math.max(1,r.end-r.start))));
    if(n===progress)return;
    progress=n;
    bar.style.setProperty('--pct',n+'%');bar.querySelector('span').textContent=(Math.max(0,r.end-t)/1000).toFixed(1)+' s';
    if(opened())$('akWindow')?.style.setProperty('--pct',n+'%')
 }
 // The body uses the same B renderer as the world. Keep the small
 // starter silhouettes as vector overlays in the inventory diagram.
 function portrait({avatar=0,look,shirt,hat='none',weapon,helmet,vest,bag}={}){
   const index=Number.isInteger(avatar)&&avatar>=0&&avatar<8?avatar:0;
   if(typeof shirt!=='string'||!/^#[a-fA-F0-9]{6}$/.test(shirt))shirt=['#1fb59c','#5197fb','#ed755c','#9369ec','#e3a23a','#4aa66f','#ee86ab','#4e718b'][index];
   const raw=WardrobeB.valid(look)?WardrobeB.decode(look):WardrobeB.identity(WardrobeB.looks[index%6][1]);
   const grade=item=>item?parseInt(color(item.tier).slice(1),16):0;
   raw.hat=hat==='cap'?1:hat==='bucket'?2:0;raw.cap=0;
   const style=BModel.style(raw,{glove:true,coat:parseInt(shirt.slice(1),16),bag:grade(bag)});
   Object.assign(style,{band:hat==='sport',helmet:grade(helmet),vest:grade(vest),weapon:!!weapon});
   const s=(d,f)=>'<path fill="'+f+'" d="'+d+'"/>';
   const box=(x,y,w,h,f,n=5)=>'<g transform="translate('+x+' '+y+')">'+s('M0 0H'+w+'V'+h+'H0Z M0 0l'+n+' -'+n+'h'+w+'l-'+n+' '+n+'ZM'+w+' 0l'+n+' -'+n+'v'+h+'l-'+n+' '+n+'Z',f)+s('M0 0l'+n+' -'+n+'h'+w+'l-'+n+' '+n+'Z','#fff3')+s('M'+w+' 0l'+n+' -'+n+'v'+h+'l-'+n+' '+n+'Z','#0716294f')+'</g>';
   let model='<ellipse cx="86" cy="190" rx="55" ry="9" fill="#03091777"/>'+
     '<image x="24" width="121" height="208" href="'+CharacterView.portrait(style,false)+'"/>';
   if(weapon==='katana')model+=s('M129 116 164 33 162 57 134 119Z','#e6faff')+s('M134 105 164 33 135 112Z','#80b5cc')+s('M121 108 145 117 143 122 119 113Z','#ffd369')+s('M125 124 130 116 136 119 126 144 120 142Z','#263444');
   else if(weapon==='branch')model+=s('M122 141 138 88 132 66 138 64 143 80 152 49 160 51 148 89 163 81 165 87 145 100 130 144Z','#955a32')+s('M137 110 153 52 156 53 138 114Z','#da9e5b');
   else if(weapon==='plank')model+='<g transform="rotate(17 136 114)">'+s('M124 137V48L131 57 141 44 148 54V140H124Z','#b97040')+s('M127 62H131V115H127ZM138 73H141V128H138Z','#8b4826')+'</g>';
   else if(weapon==='trunk')model+='<g transform="rotate(14 134 119)">'+box(121,46,28,97,'#975125',8)+s('M124 51h4v59h-4ZM134 59h5v77h-5Z','#653c27')+s('M121 46l8-8h28l-8 8Z','#e7ab64')+'</g>';
   else if(weapon==='chair')model+='<g transform="rotate(-10 137 117)">'+box(120,52,33,25,'#b4713c',4)+box(122,75,4,40,'#9e522a',2)+box(148,75,4,40,'#9e522a',2)+box(115,88,43,7,'#d48f4a',7)+box(116,95,5,21,'#8e4820',3)+box(153,95,5,21,'#8e4820',3)+'</g>';
   else if(weapon==='laptop')model+=box(113,78,52,34,'#1a3047',4)+box(116,81,45,27,'#71d5ec',0)+s('M121 89l5 5-5 5 2 2 7-7-7-7Zm11 10h12v3h-12Z','#163f5c')+box(110,112,50,5,'#bbd3df',8);
   else if(Object.hasOwn(paths,weapon))model+='<g transform="translate(103 83) scale(.94)">'+s(paths[weapon],'#f4ca76')+'</g>';
   if(weapon)model+=box(119,116,16,12,'#1b3044',3);
   return '<svg class="akPortrait" viewBox="0 0 180 208" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">'+model+'</svg>'
 }
 function compatible(id){
   return Object.values(catalog).filter(g=>g.ammo===id).map(g=>g.name).join('、')
 }
 function desc(o){
   if(!o)return '拾取新物品，或拖到这里换位';
   const d=catalog[o.id];
   if(d.mag)return label({id:d.ammo})+'　'+o.loaded+' / '+d.mag+'　储备 '+nOf(d.ammo)+'　换弹 '+(d.reload/1000).toFixed(2).replace(/0$/,'')+' 秒';
   if(d.kind==='ammo')return '适用 '+compatible(o.id)+'　每格最多 '+d.stack;
   if(d.kind==='melee')return '近战武器，挥击可破坏周围物件';
   if(o.id==='bag')return '装备后增加 '+o.tier*5+' 格收纳空间';
   if(d.durability)return '耐久 '+o.hp+' / '+d.durability[o.tier-1]+'　减免 '+[24,35,46,58][o.tier-1]+'% '+(o.id==='helmet'?'头部':'身体')+'伤害';
   if(d.heal)return '使用可恢复 '+d.heal+' 点生命　剩余 '+o.qty;
   return '钓鱼时使用，增加钓到好东西的机会'
 }
 function inspect(i){
   if(!opened()||!$('akDetail'))return;
   const o=at(i),info=catalog[o?.id],equipped=typeof i==='string';
   openIndex=i;
   const active=$('akWindow').querySelector('.akFocus');
   active?.classList.remove('akFocus');
   $('akWindow').querySelector('[data-ak-slot="'+i+'"]')?.classList.add('akFocus');
   const primary=!o?'':equipped?'卸下':info.kind==='gear'?'装备':info.heal?'使用':info.kind==='ammo'?
     (catalog[current()?.id]?.ammo===o.id?'装填':''):o.id==='bait'?'':i===kit.selected?(info.mag?'换弹':''):'拿在手上';
   $('akDetail').style.setProperty('--q',itemColor(o));
   $('akDetail').innerHTML='<div class="akGlyph">'+(o?icon(o.id):'＋')+'</div><div class="akDetailText"><strong>'+
     esc(o?label(o):slotCaption(i))+'</strong><b>'+(o?ItemGrade.name(rank(o)):'空位')+'</b><small>'+esc(desc(o))+'</small></div>'+
     '<div class="akActions">'+(primary?'<button type="button" data-ak-do="primary">'+primary+'</button>':'')+
     (o?'<button type="button" data-ak-do="drop">丢弃 <kbd>G</kbd></button>':'')+'</div>';
   if(!$('akHint').dataset.pickup)$('akHint').textContent=''
 }
 function paintBoard(){
   const body=$('akWindow');if(!body)return;
   endDrag();
   const where=document.activeElement?.dataset?.akSlot;
   $('akAvatar').innerHTML=portrait({...Online.me,...kit.gear,weapon:current()?.id});
   $('akWorn').innerHTML=Object.keys(names).map(id=>{
     const o=kit.gear[id],maxHp=catalog[id].durability?.[o?.tier-1];
     const ratio=o?(id==='bag'?100:Math.ceil(o.hp*100/maxHp)):0;
     return '<button type="button" class="akWornBtn" data-ak-slot="'+id+'" style="--q:'+itemColor(o)+'" title="'+(o?hint(o):'未装备'+names[id])+'">'+icon(id)+
     '<span><b>'+names[id]+'</b><small>'+(o?'Lv.'+o.tier+'　'+(id==='bag'?'+'+o.tier*5+' 格':o.hp+' / '+maxHp):'未装备')+'</small></span>'+
     (o?'<i style="width:'+ratio+'%"></i>':'')+'</button>'
   }).join('');
   $('akHot').innerHTML=hotbar(true);
   const extra=kit.slots.length-9;
   $('akSpace').textContent=extra?kit.slots.slice(9).filter(Boolean).length+' / '+extra:'未装备';
   $('akStow').innerHTML=extra?kit.slots.slice(9).map((o,i)=>cell(o,9+i)).join(''):
     '<div class="akEmptyBag">'+icon('bag')+'<span>拾取背包解锁更多格子<small>'+[1,2,3,4].map(t=>'<b style="color:'+color(t)+'">+'+(5*t)+'</b>').join('')+'</small></span></div>';
   $('akState').textContent=kit.reload?'正在换弹':'';
   body.classList.toggle('akBusy',!!kit.reload);
   if(where)body.querySelector('[data-ak-slot="'+where+'"]')?.focus({preventScroll:true});
   if(typeof openIndex==='number'&&(!kit.slots[openIndex]||openIndex>=kit.slots.length))openIndex=Math.max(0,kit.selected);
   inspect(openIndex)
 }
 function nearby(){
   nextList=performance.now()+250;
   if(!$('akNear'))return;
   const near=typeof ArenaLoot==='undefined'?[]:ArenaLoot.nearby?.()||[];
   const hash=JSON.stringify(near.map(p=>[p.key,p.item?.id,p.item?.qty,p.item?.tier,Math.round(p.d*10)]));
   if(hash===prevList)return;
   prevList=hash;
   const node=$('akNear'),top=node.scrollTop,left=node.scrollLeft;
   $('akFound').textContent=String(near.length);
   node.innerHTML=near.length?near.map(({key,item,d,object})=>'<button type="button" data-ak-take="'+esc(key)+'" style="--q:'+itemColor(item)+'">'+
     icon(item?.id)+'<span><b>'+esc(label(item))+'</b><small>'+Number(d).toFixed(1)+' 米　'+(object?'搬走':item?.qty>1?'×'+item.qty:'拾取')+'</small></span></button>').join(''):
     '<p>附近没有可拾取的物品</p>';
   node.scrollTop=top;node.scrollLeft=left
 }
 function primary(){
   if(typeof openIndex==='string')return send('unequip',{gear:openIndex});
   const o=at(openIndex);
   if(!o)return;
   if(openIndex===kit.selected&&catalog[o.id]?.mag)return reload();
   select(openIndex)
 }
 function pad(action){
   if(!opened()||!live()||offline())return;
   const b=document.activeElement?.dataset;
   if(b?.akTake!==undefined){if(action==='primary')ArenaLoot.take(Number(b.akTake));return}
   if(b?.akSlot!==undefined)inspect(numberOrKey(b.akSlot));
   else if(b?.akDo!=='primary'&&b?.akDo!=='drop')return;
   if(action==='drop')drop(openIndex);
   else if(action==='primary'&&at(openIndex))primary()
 }
 function endDrag(){
   const d=drag;if(!d)return;drag=null;
   d.ghost?.remove();d.source.classList.remove('akDragging');d.to?.classList.remove('akTarget');
   if(d.source.hasPointerCapture?.(d.pid))d.source.releasePointerCapture(d.pid)
 }
 function move(e){
   if(!drag||drag.pid!==e.pointerId)return;
   const d=drag,x=e.clientX,y=e.clientY;
   if(!d.ghost){
     if(Math.hypot(x-d.x,y-d.y)<7)return;
     d.ghost=document.createElement('div');d.ghost.id='akGhost';
     d.ghost.innerHTML=icon(d.item.id);d.ghost.style.color=itemColor(d.item);$('sheet').append(d.ghost);
     d.source.classList.add('akDragging')
   }
   e.preventDefault();
   d.ghost.style.transform='translate3d('+(x-28)+'px,'+(y-23)+'px,0)';
   const hit=document.elementFromPoint(x,y)?.closest('[data-ak-slot],[data-ak-do="drop"],#akFloor');
   if(hit!==d.to){
     d.to?.classList.remove('akTarget');d.to=hit;d.to?.classList.add('akTarget')
   }
 }
 function bind(){
   const body=$('akWindow');
   body.addEventListener('pointerdown',e=>{
     if(offline()||e.button!==0||e.isPrimary===false||drag)return;
     const source=e.target.closest('[data-ak-slot]');if(!source)return;
     const i=numberOrKey(source.dataset.akSlot);
     inspect(i);const item=at(i);if(!item)return;
     drag={source,pid:e.pointerId,i,x:e.clientX,y:e.clientY,item};
     try{source.setPointerCapture(e.pointerId)}catch{}
   });
   body.addEventListener('pointermove',move);
   body.addEventListener('pointerup',e=>{
     if(!drag||drag.pid!==e.pointerId)return;
     const d=drag;move(e);endDrag();
     if(!d.ghost)return;
     e.preventDefault();dropMute=performance.now()+275;
     if(!d.to)return;
     if(d.to.dataset.akDo==='drop'||d.to.id==='akFloor')return drop(d.i);
     const to=numberOrKey(d.to.dataset.akSlot);if(to===d.i)return;
     if(typeof d.i==='string')return send('unequip',{gear:d.i});
     if(typeof to==='string')return to===d.item.id?send('equip',{index:d.i}):announce('装备类型不匹配');
     send('swap',{index:d.i,to});openIndex=to
   });
   body.addEventListener('pointercancel',endDrag);body.addEventListener('lostpointercapture',endDrag);
   body.addEventListener('contextmenu',e=>{
     const source=e.target.closest('[data-ak-slot]');if(!source)return;
     e.preventDefault();inspect(numberOrKey(source.dataset.akSlot));primary()
   });
   body.addEventListener('click',e=>{
     const button=e.target.closest('button');if(!button||e.detail&&performance.now()<dropMute)return;
     const data=button.dataset;
     if(data.akSlot!==undefined){inspect(numberOrKey(data.akSlot));if(e.detail>=2)primary();return}
     if(data.akTake!==undefined){if(!offline())ArenaLoot.take(Number(data.akTake));nextList=0;return}
     if(data.akDo==='toggle')toggle();
     if(data.akDo==='primary')primary();
     if(data.akDo==='drop')drop(openIndex)
   })
 }
 function toggle(){
   if(opened()){endDrag();closeSheet(true);tick(0);return true}
   if(!live()||gate)return false;
   openIndex=Math.max(0,kit.selected);prevList='';dropMute=0;progress=-1;
   openSheet('arenaKit','<section id="akWindow" role="dialog" aria-label="随身装备">'+
    '<header class="akHeader"><span class="akSign">'+icon('bag')+'</span><h2>随身装备</h2><small>本局物资</small><b id="akState"></b>'+
    '<button type="button" id="akClose" data-ak-do="toggle">收起'+(touchUI?'':' <kbd>0</kbd>')+'　×</button></header>'+
    '<div class="akInner"><aside class="akPilot"><div id="akAvatar"></div><div id="akWorn"></div></aside>'+
    '<main class="akMain"><div class="akTitle">快捷栏 <small>优先收纳</small></div><div id="akHot" class="akGrid"></div>'+
    '<div class="akTitle">背包 <small id="akSpace"></small></div><div id="akStow" class="akGrid"></div>'+
    '<div id="akDetail"></div></main><aside class="akVicinity"><div class="akTitle">附近 <small id="akFound"></small></div>'+
    '<div id="akNear"></div><button type="button" id="akFloor" data-ak-do="drop">↓　拖到这里丢弃</button></aside></div>'+
     '<footer class="akFooter"><span id="akControls">'+boardHint()+'</span><strong id="akHint" role="status"></strong><b>战局仍在进行</b></footer></section>');
   bind();paintBoard();nearby();tick(0);
   if(controller())$('akWindow').querySelector('.akFocus')?.focus({preventScroll:true});
   return true
 }
 return {init,update,tick,clear,select,wheel,toggle,key,pad,current,portrait,icon,color,itemColor,dryMessage,
   get opened(){return opened()},get catalog(){return catalog},get kit(){return kit}}
})();
