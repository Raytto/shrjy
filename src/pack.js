// Keep physical hotkeys separate from gameplay actions. Inventory entries are
// stable item IDs. Moving a key never changes its quantity, rank or cooldown.
// Dedicated silhouettes keep similar vehicle keys distinguishable at 32 px.
Object.assign(badges,{
 d4:'<path d="M6 44V11l35-9 36 9v13L42 16l-10 3v12l10-3 35 7v10l-35-7-20 7Zm7-30v5l13-3v-5Zm0 10v5l13-3v-5Zm0 10v5l13-3v-5Z" fill-rule="evenodd"/><path d="M44 20l32 7v4l-32-7Z"/>',
 mahjong:'<path d="M2 19 40 3l39 16v7L42 42 2 26ZM9 30l6 2v11H9Zm57 2 6-2v13h-6ZM37 41h8v7h-8Z"/><path class="cut" d="M14 20 40 9l27 11-26 11Z M28 20h4m6-4h5m-5 8h5m6-4h4"/>',
 pact:'<path d="M51 17 39 4l3 13L29 8l2 9C19 16 13 12 6 5l5 18-7 1 13 8L6 42l20-2 13-9-2 11 8 6 27-4 6-9-6-10-12-3-3-11Z"/><path class="cut" d="m48 24 7 3m14 6h2m-23 5 20 1"/>',
 coupe:'<path d="M3 31 16 26 30 14h20l13 10 14 4 2 10H7Zm20-6h31l-7-8H33Z" fill-rule="evenodd"/><circle cx="21" cy="39" r="8"/><circle cx="63" cy="39" r="8"/>',
 coach:'<path d="M4 8h74v31H4Z"/><path class="cut" d="M10 14h11v10H10Zm17 0h11v10H27Zm17 0h11v10H44Zm18 0h10v20H62Z"/><circle cx="18" cy="40" r="7"/><circle cx="51" cy="40" r="7"/>',
 shovel:'<path d="M6 37h42l4 5-4 5H6L2 42ZM6 33V22h10V11h19l3 22ZM36 14 49 3l6 1 16 23 8-1-3 11-14 3-8-13 9 2L50 11 39 23Z"/><path class="cut" d="M21 16h9v8h-9Z"/>',
 aidvan:'<path d="M4 9h47v8h14l13 12v12H4Z"/><path class="cut" d="M17 24h22M28 14v20m30-11 11 6"/><circle cx="18" cy="41" r="7"/><circle cx="63" cy="41" r="7"/>',
 rescue:'<path d="M5 18h43v11h4V12h13l13 14v14H5Zm2-9h40v5H7Z"/><path class="cut" d="M11 23h30m-30 7h30m17-11h6l5 6H58Z"/><circle cx="21" cy="41" r="8"/><circle cx="63" cy="41" r="8"/>',
 cruiser:'<path d="M7 29 19 25 30 13h21l11 12 15 4v11H7ZM34 5h15v6H34Z"/><path class="cut" d="M31 19h18l5 7H26Zm6 15h6"/><circle cx="22" cy="41" r="7"/><circle cx="62" cy="41" r="7"/>'
});
const OutfitData=/*@gear-catalog*/{};
const OutfitTone=Object.fromEntries(Object.entries(OutfitData.catalog).map(([k,v])=>[k,parseInt(v.color.slice(1),16)]));
const Pack=(()=>{
 const baseKeys=Object.keys(arsenal);
 const prev=new WeakMap();
 const vehicleInfo=['越野 · 水面漂浮','低趴 · 后驱','极速 · 跑山','旅行 · 全地形','大型 · 城市客运','工程 · 开挖地形','重型 · 冲撞','重型 · 履带','警灯 · 城市巡游','应急 · 补血','消防 · 水柱灭火','江面 · 漂移','旋翼 · 悬停','飞行 · 高速'];
 const slotTips=['','在地面搭建，可叠放或拆除','拾取蛛后掉落的金箱，解锁无限子弹','聚拢周围碎片，再按一次抛出','瞄准路人、小怪和载具投出，收服后可随时放出','41 层地标，瞄准地面放置','使用后恢复 32 生命和 12 护盾'];
 let drag=null,recentDrag=false,swap=-1,over=-1;
 /* @include ui/gear.js */
 /* @include ui/wardrobe.js */
 /* @include ui/pack-items.js */
 function refresh(g,force=true){
    if(!g?.packCells||Online.arena)return;
    if(force)delete g.specialStamp;
    normalise(g);updateSpecial(g);
    if(Online.active){AutoEquip.reconcile(g);return}
    // A depleted finite item frees its cell. Keep the rank for the next
    // pickup, but don't let owned blueprints recreate spent vehicle keys.
    const rows=g.packCells;
    const clear=id=>{
       if(!g.packNoticed.delete(id))return;
       const index=rows.indexOf(id);
       if(index>=0){rows[index]=null;g.packOrder++}
    };
    const add=id=>{
       if(g.packNoticed.has(id))return;
       const k=vacancy(rows,!!clothing(id));
       g.packNoticed.add(id);rows[k]=id;g.packOrder++;
       if(!g.rushMode)g.packNews=true
    };
    const heavy=g.trial>0||hasNova(g),aid=g.firstAid>0||g.rushMode;
    if(!heavy)clear('slot-2');
    if(!aid)clear('slot-6');
    if(!g.rushMode)for(let i=5;i<18;i++)if(g.stock[i]<1)clear('car-'+i);
    if(heavy)add('slot-2');
    if(aid)add('slot-6');
    for(const path of baseKeys)if(g.unlocked[path])add('path-'+path);
    for(let i=5;i<18;i++)if(g.rushMode||g.stock[i]>0)add('car-'+i);
    for(const id of g.packNoticed)if(id.startsWith('wear-')&&!g.kit.items[id.slice(5)])clear(id);
    for(const k of Object.keys(g.kit.items))add('wear-'+k)
    AutoEquip.reconcile(g)
 }
 const selected=g=>AutoEquip.held(g)||(g.slot===4?activeOrb(g):g.slot===5&&g.planPick?'plan-'+g.planPick:g.slot===0?'path-'+g.path:g.slot===8?'car-'+g.stockPick:g.slot===7?'car-4':'slot-'+g.slot);
 function heldStatus(g,id){
    const item=details(g,id);
    const action=id.startsWith('reserve-')?txt('查看','Inspect'):id==='slot-6'||id==='wear-med'||id==='meal-0'?txt('使用','Use'):txt('穿戴','Wear');
    return [item[0],item[1],item[2],item[3],action]
 }
 function useCarried(g,id){
    if(!g.packCells.includes(id))return;
    if(id.startsWith('reserve-')){
       openBag();showInfo(g,g.packCells.indexOf(id));return
    }
    choose(g,id)
 }
 function shortcut(g,id,verb){
    refresh(g);
    const i=g.packCells.indexOf(id);
    if(AutoEquip.held(g)===id){
       const action=heldStatus(g,id)[4];
       if(touchUI)return txt('轻点'+action,'Tap · '+action);
       if(padActive)return 'RT '+action;
       if(i<0||i>=10)return txt((touchUI?'轻点':'左键')+action,(touchUI?'Tap':'Click')+' · '+action);
       const key=(i+1)%10;
       return txt('按 '+key+' '+action,'Press '+key+' · '+action)
    }
    if(padActive)return i>=0&&i<10?'长按 LB '+verb:'↓ 打开背包';
    if(touchUI)return i>=0&&i<5?'点快捷格'+verb:'背包中'+verb;
    return i>=0&&i<10?'按 '+((i+1)%10)+' '+verb:'按 I 打开背包'
 }
 function details(g,key){
    const item=describeItem(g,key);
    if(item){
       item[7]=ItemGrade.pack(key,item[0]);
       item[3]=ItemGrade.hud(item[7])
    }
    return item
 }
 function describeItem(g,key){
    if(!key)return null;
    if(key===skateKey)return ['skate',txt('滑板','Skateboard'),Number(hasSkate(g)),'#d4dbe4',
       txt('在前方空地放下，走近滑板即可互动','Place on clear ground ahead. Walk up to interact.'),
       txt('代步','Ride'),hasSkate(g)];
    const [kind,id]=key.split('-'),i=Number(id);
    if(kind==='wear'||kind==='reserve')return kitDetail(g,kind,id);
    if(key==='pact'){
       const can=Firefriend.ready(g);
       return ['pact','烬羽 · 龙盘',can?'∞':'锁','#ffc453',
          can?(touchUI?'轻点召唤，走近后点骑乘':'点击召唤，走近后按提示骑乘'):'爽打模式开启作弊后可召唤',
          can?'坐骑':'未解锁',can]
    }
    if(kind==='path'){
       const gun=gearStats(id,g.level);
       return [id,gun.name,Online.active?FieldNet.ammo(id):g.rushMode?'∞':id===g.path?g.clip:'Lv.'+gun.rank,hexColor(gun.color),
        gun.tag+'　·　'+gun.tip,'Lv.'+gun.rank,!!g.unlocked[id]]
    }
    if(kind==='car'){
       const rank=g.rideRanks?.[i]||1,qty=g.rushMode||i===4?'∞':g.stock[i];
       const detail=qty?vehicleInfo[i-4]+(rank>1?'　·　耐久 +'+((rank-1)*15)+'%':''):'钥匙已用完，探索街区或击退怪物可补充';
       return [rideGlyph(i),rideName(i),qty,i===4?'#c8f38f':i<10?'#91ecd4':i>=15?'#87d4ff':'#ffc676',detail,'Lv.'+rank,!!qty]
    }
    if(key==='slot-4')return ['fist','拳头','∞','#d4dbe4',touchUI?txt('近身攻击','Melee'):'近身攻击 · 固定快捷键 1','近战',true];
    if(kind==='orb')return orbDetail(id);
    if(key==='slot-5')return ['crown',plans[0][0],'∞','#ffdc8a',slotTips[5],'建造',true];
   if(key==='plan-1')return ['d4',plans[1][0],'∞','#ffc263','五层双翼与 B1 车库 · 放下时清理范围内的物件','建造',true];
   if(key==='plan-2')return ['mahjong','麻将桌',g.mahjong||0,'#67ecc7',g.mahjong?'找平面放下 · 靠近可开打或收回':'已摆好 · 靠近可开打或收回','家具',!!g.mahjong];
    if(kind==='meal')return ['food','随身鱼干',g.fishMeals||0,'#88ffcb','恢复 9 生命，受伤时也会自动使用','补给',g.fishMeals>0];
    const a=slotStatus(g,i);
    return [a[0],a[1],a[2],a[3],i===2&&hasNova(g)?'已解锁无限子弹':slotTips[i],i===2&&hasNova(g)?'Lv.'+novaRank(g):'',a[2]!==0]
 }
 // Rounds load automatically. They cannot be used directly, but they
 // are still in stock and should retain their full quality color.
 const spent=(id,a)=>a?.[6]===false&&!(id?.startsWith('reserve-')&&a[2]>0);
 function paint(g){
    refresh(g,false);flushGain(g);
    const belt=$('belt'),keys=g.packCells;if(!keys)return;
    if(!belt.childElementCount){
       belt.innerHTML=Array.from({length:9},(_,i)=>'<button type="button" data-slot="'+i+'"><b>'+(i+1)+'</b><i></i><em></em></button>').join('')+
          '<button type="button" id="packToggle" aria-controls="packSurface"><b>0</b><i>'+glyph('bag')+'</i></button>';
       $('packToggle').onclick=e=>{e.preventDefault();bootSound();pick(9);e.currentTarget.blur()}
    }
    const key=[padActive,touchUI,gate==='pack',window.parkLanguage?.en,g.slot,g.orbMode,g.orbVersion,g.path,g.gear.name,g.gear.rank,g.trial,g.rushMode,g.crowns,g.firstAid,blockID,g.clip,!!vehicle,
       g.kit?.rev,player.character,g.packOrder,g.planPick,g.mahjong,g.stockPick,g.emberPact,g.fishMeals,g.packNews,...g.stock,...g.rideRanks,...baseKeys.map(k=>g.unlocked[k])].join('-');
    if(prev.get(g)===key&&belt.dataset.sig===key)return;
    prev.set(g,key);belt.dataset.sig=key;
    const active=selected(g);
    CharacterView.badge($('wearOpen').firstElementChild,People.of(player,true,g.kit?.wear));
    const bagKey=$('packToggle'),opened=gate==='pack';
    bagKey.title=(opened?txt('收起背包','Close bag'):txt('展开背包','Open bag'))+(touchUI||padActive?'':' (0 / I)');
    bagKey.setAttribute('aria-label',bagKey.title);
    bagKey.setAttribute('aria-expanded',String(opened));
    for(let i=0;i<9;i++){
       const btn=belt.children[i],id=keys[i],a=details(g,id);
       const icon=a?.[0]||'',tag=icon==='orb'?id+'-'+g.orbVersion:clothing(id)?id:icon;
       if(btn.dataset.icon!==tag){btn.children[1].innerHTML=icon?itemArt(id,icon):'';btn.dataset.icon=tag}
       btn.style.setProperty('--item',a?.[3]||'#7798ad');
       btn.children[2].textContent=a?.[2]??'';
       btn.dataset.item=id||'';
       if(id&&a)btn.dataset.grade=a[7];else delete btn.dataset.grade;
       btn.className=(id===active?'active ':'')+(spent(id,a)?'empty ':'');
       btn.title=(touchUI?'':(i+1)+'　')+(a?a[1]+' · '+ItemGrade.name(a[7])+(a[6]?'':' · '+a[4]):'空位 · 从背包拖入');
       btn.setAttribute('aria-label',btn.title);btn.setAttribute('aria-pressed',String(id===active))
    }
    bagKey.classList.toggle('fresh',!!g.packNews);
    const a=slotStatus(g,g.slot);
    if($('gunIcon').dataset.art!==a[0]){
       $('gunIcon').innerHTML=glyph(a[0]);$('gunIcon').dataset.art=a[0]
    }
    $('equipment').style.setProperty('--w',a[3]);
    const k=keys.indexOf('slot-1'),label=$('swapBuild').querySelector('kbd');
    if(label)label.textContent=padActive?'LB':k>=0&&k<10?String((k+1)%10):'I'
 }
 function choose(g,id,fromBag=false,keepOpen=false){
    if(id===skateKey){
       if(!hasSkate(g)||!g.packCells.includes(id)||typeof SkateStreet==='undefined'||!SkateStreet.place())return false;
       if(fromBag&&gate==='pack')closeSheet(true);
       return true
    }
    if(id&&AutoEquip.held(g)!==id)AutoEquip.cancel();
    if(id==='slot-4'||id?.startsWith('orb-')||id==='plan-2'){
       if(vehicle)return toast(touchUI?'请先下车，再使用工具':'请先下车，再使用工具');
       if(fromBag&&!keepOpen)closeSheet(true);
       if(id==='slot-4')return beltPick(4,false,keepOpen,'fist');
       if(id==='orb-empty'){g.orbFound=true;return beltPick(4,false,keepOpen,'orb')}
       if(id==='plan-2'&&g.mahjong){g.planPick=2;return beltPick(5,false,keepOpen)}
       if(keepOpen)closeSheet(true);
       return OrbTeam.select(+id.slice(4))
    }
    if(id==='meal-0'){
       if(!g.fishMeals||g.hp>=g.maxHP)return toast('生命已满，已保留鱼干');
       if(Online.active)return Online.send({t:'field.snack',rev:g.fishRev});
       g.fishMeals--;plusLife(g,9,'鱼干');refresh(g);
       if(gate==='pack')redraw(g);else syncUI();
       return
    }
    if(id?.startsWith('wear-'))return actOnItem(g,id,slotFor(id)==='aid'?'use':'wear',false);
    if(id?.startsWith('reserve-')){
       if(fromBag)showInfo(g,g.packCells.indexOf(id));
       else if(AutoEquip.held(g)===id)useCarried(g,id);
       return
    }
    if(Online.active){
      if(fromBag&&!keepOpen)closeSheet(true);
      if(id?.startsWith('path-'))return FieldNet.select(id.slice(5));
      return openBag()
    }
    if(!id){if(!fromBag)openBag();return}
    const [kind,tail]=id.split('-'),n=Number(tail);
    if(kind==='site'){if(!vehicle&&!playing(g)){if(g.planPick===2)g.planPick=0;closeSheet(true);beltPick(5,true);openAtlas(32)}return}
    const info=details(g,id);
    if(!info?.[6]){
       if(kind==='slot'&&n===2&&!fromBag){beltPick(2);return}
       if(kind==='slot'&&n===6&&!fromBag){beltPick(6);return}
       if(fromBag){showInfo(g,g.packCells.indexOf(id));return}
       if(kind==='car'){openBag(2);return}
       toast(info[4]);return
    }
    if(id==='pact'){
       if(vehicle){toast(vehicle.wyrm?'已经在骑龙了':'请先离开载具，再召唤巨龙');return}
       Firefriend.summon();return
    }
    if(vehicle&&kind!=='path'&&!(kind==='slot'&&(n===2||n===6))){
       toast(touchUI?'请先离开载具':'请先离开载具');return
    }
    if(fromBag&&!keepOpen)closeSheet(true);
    const select=k=>beltPick(k,false,keepOpen);
    if(kind==='plan'||id==='slot-5'){g.planPick=kind==='plan'?n:0;select(5)}
   else if(kind==='path'){
       if(g.path!==tail){
          const ammo=g.clip,cap=g.gear.cap,cd=g.reload;
          equip(tail);g.clip=min(g.gear.cap,ceil(g.gear.cap*ammo/cap));g.reload=cd
       }
       select(0)
    }else if(kind==='car'){
       if(n!==4)g.stockPick=n;
       select(n===4?7:8)
    }else select(n);
    if(fromBag)g.newTool=1.5
 }
 function pick(i){
    const g=guard;
    if(!g||director)return;
    // The bag button toggles the panel independently of the nine saved shortcuts.
    if(i===9&&gate==='pack'){if(!drag)closeSheet();return}
    if(gate==='pack'&&liveOverlay()){
       if(drag||swap>=0||i<0||i>9)return;
       const id=g.packCells[i];
       hideMenu();over=i;
       if(id)choose(g,id,true,true);
       if(gate==='pack')redraw(g);
       return
    }
    if(gate||paused)return;
    if(Online.arena)return i===9?ArenaKit.toggle():ArenaKit.select(i);
    if(i===9)return openBag();
    const id=g.packCells?.[i];
    if(!id){openBag();return}
    choose(g,id)
 }
 function wheel(dir){
    const g=guard;if(!g||gate)return;
    if(Online.arena)return ArenaKit.wheel(dir);
    const keys=g.packCells,cur=keys.indexOf(selected(g)),start=cur>=0&&cur<10?cur:dir>0?-1:0;
    for(let i=1;i<=10;i++){
       const k=(start+dir*i+20)%10,id=keys[k];
       if(!id||id.startsWith('wear-')||id==='meal-0'||id===skateKey||id==='slot-6'||id==='pact'||id===selected(g)||vehicle&&id!=='slot-2'&&!id.startsWith('path-'))continue;
       if(!details(g,id)[6])continue;
       choose(g,id);return
    }
 }
 function showInfo(g,i){
    const target=$('packDetail');if(!target)return;
    const bought=$('packGrid').querySelector('[data-purchase]');
    if(bought&&+bought.dataset.cell!==i)delete bought.dataset.purchase;
    const id=g.packCells[i],a=details(g,id);over=i;
    const label=!id?'空位':a[1],info=!id?'可将任意道具拖到这里':a[4];
    target.style.setProperty('--tone',a?.[3]||'#94a8b8');
    target.innerHTML='<i>'+(a?itemArt(id,a[0]):'＋')+'</i><div><strong>'+label+'</strong>'+(a?'<small>'+ItemGrade.name(a[7])+(a[5]?' · '+a[5]:'')+'</small>':'')+'<p>'+info+'</p></div>'
 }
 function resetDrag(){
    if(drag){
       drag.source.classList.remove('inTransit');drag.to?.classList.remove('arrive');drag.ghost?.remove();
       const d=drag;drag=null;clearTimeout(d.hold);
       if(d.source.hasPointerCapture?.(d.pid))d.source.releasePointerCapture(d.pid)
    }
 }
 const gridCell=i=>$('packGrid').querySelector('[data-cell="'+i+'"]');
 function cells(g){
    return g.packCells.map((id,i)=>{
       // Index 9 stays reserved in saves and on the wire. It has no inventory cell.
       if(i===9)return '';
       const a=details(g,id),hot=i<(touchUI?5:9),active=id===selected(g);
       const pin=hot&&!touchUI?'<b>'+((i+1)%10)+'</b>':'';
       const title=(touchUI?(hot?txt('快捷格','Quick slot'):txt('道具','Item')):hot?'快捷键 '+(i+1):'背包 '+i)+'　'+(a?a[1]+' · '+ItemGrade.name(a[7])+(a[5]?' '+a[5]:''):'空位');
       return '<button type="button" data-cell="'+i+'" aria-label="'+title+'" aria-pressed="'+active+'"'+
        (id?' data-grade="'+a[7]+'" data-go="bag-'+id+'"':'')+' style="--tone:'+(a?.[3]||'#647b8f')+'" class="pkCell'+(hot?' quick':'')+
        (locked(i)?' fixed':'')+(active?' current':'')+(!id?' vacant':spent(id,a)?' spent':'')+'">'+pin+
        (a?'<i>'+itemArt(id,a[0])+'</i><em>'+a[2]+'</em>':'')+'</button>'
    }).join('')
 }
 function exchange(g,i,j){
    if(locked(i)||locked(j))return put('packStatus',txt('拳头的位置固定','Fists stay in place'));
    if(i===j||!g.packCells[i]||j<0||j>=g.packCells.length)return;
    const box=g.packCells;
    [box[i],box[j]]=[box[j],box[i]];g.packOrder++;
    AutoEquip.reconcile(g);saveBelt(g);
    $('packGrid').innerHTML=cells(g);
    showInfo(g,j);syncBelt(g);
    const a=gridCell(j);
    a.classList.add('landed');a.focus({preventScroll:true});
    put('packStatus',touchUI?(j<5?txt('已放入快捷栏','Added to hotbar'):txt('已收进背包','Moved to bag')):'已移动到'+(j<9?'快捷键 '+(j+1):'第 '+j+' 格'))
 }
 function bindGrid(g){
    const grid=$('packGrid'),surface=$('packSurface'),target=e=>e.target.closest('[data-cell],[data-wear]');
    function begin(e){
       if(drag||gate!=='pack'||e.button!==0||e.isPrimary===false)return;
       const source=target(e);recentDrag=false;
       if(!source||source.disabled)return;
       const i=+source.dataset.cell,slot=source.dataset.wear;
       const id=slot?equipped(g,slot):g.packCells[i];
       if(slot)highlight(g,slot);else showInfo(g,i);
       if(!id||!slot&&locked(i)||id==='slot-4')return;
       const d=drag={pid:e.pointerId,source,i,slot,id,x:e.clientX,y:e.clientY,to:null,ghost:null};
       if(e.pointerType==='touch')d.hold=setTimeout(()=>{
          if(d===drag&&!d.ghost){recentDrag=true;itemMenu(g,source,d.x,d.y)}
       },480);
       try{source.setPointerCapture(e.pointerId)}catch{}
    }
    function move(e){
       if(!drag||drag.pid!==e.pointerId)return;
       const d=drag,x=e.clientX,y=e.clientY;
       if(!d.ghost){
          if(hypot(x-d.x,y-d.y)<6)return;
          d.source.classList.add('inTransit');
          const ghost=d.ghost=document.createElement('div');
          ghost.className='packGhost';ghost.innerHTML=d.source.querySelector('i').innerHTML;
          ghost.style.color=d.source.style.getPropertyValue('--tone');
          ghost.setAttribute('aria-hidden','true');$('sheet').append(ghost)
       }
       e.preventDefault();
       d.ghost.style.transform='translate3d('+(x-29)+'px,'+(y-37)+'px,0) rotate(-7deg)';
       const hit=document.elementFromPoint(x,y)?.closest('[data-cell],[data-wear]');
       if(hit!==d.to){
          d.to?.classList.remove('arrive');
          if(hit?.disabled&&hit.dataset.wear)highlight(g,hit.dataset.wear);
          d.to=hit&&!hit.disabled&&surface.contains(hit)&&!locked(+hit.dataset.cell)?hit:null;
          d.to?.classList.add('arrive')
       }
    }
    surface.addEventListener('pointerdown',begin);
    surface.addEventListener('pointermove',move);
    surface.addEventListener('pointerup',e=>{
       if(!drag||drag.pid!==e.pointerId)return;
       move(e);
       const d=drag;
       resetDrag();
       if(d.ghost){
          e.preventDefault();recentDrag=true;swap=-1;
          if(!d.to||d.to===d.source)return;
          const slot=d.to.dataset.wear;
          if(!slot&&!d.slot)return exchange(g,d.i,+d.to.dataset.cell);
          if(slot){
             if(d.slot||slotFor(d.id)!==slot){put('packStatus',txt('只能放入对应部位','Choose the matching slot'));return}
             actOnItem(g,d.id,slot==='gun'?'gun':'wear',false)
          }else if(d.slot!=='gun'){
             actOnItem(g,d.id,'remove',true,+d.to.dataset.cell)
          }else exchange(g,g.packCells.indexOf(d.id),+d.to.dataset.cell)
       }
    });
    surface.addEventListener('pointercancel',resetDrag);
    surface.addEventListener('lostpointercapture',resetDrag);
    surface.addEventListener('click',e=>{
       const el=target(e);
       if(!el)return;
       if(recentDrag&&e.detail!==0){recentDrag=false;e.preventDefault();e.stopPropagation();return}
       if(el.dataset.wear){
          e.stopPropagation();itemMenu(g,el,e.clientX,e.clientY);return
       }
       if(swap>=0){
          e.stopPropagation();const i=swap;swap=-1;
          gridCell(i).classList.remove('arrive');exchange(g,i,+el.dataset.cell)
       }
    },true);
    surface.addEventListener('pointerover',e=>{
       const el=target(e);if(el&&!drag){
         if(el.dataset.wear)highlight(g,el.dataset.wear);else showInfo(g,+el.dataset.cell)
       }
    });
    grid.addEventListener('focusin',e=>{const el=target(e);if(el)showInfo(g,+el.dataset.cell)});
    grid.addEventListener('keydown',e=>{
       const el=target(e);if(!el)return;
       const i=+el.dataset.cell,shift={ArrowRight:1,ArrowLeft:-1,ArrowUp:-10,ArrowDown:10}[e.code];
       if(shift){
          e.preventDefault();e.stopPropagation();
          let next=i;
          do{next=(next+shift+g.packCells.length)%g.packCells.length}while(next===9);
          gridCell(next).focus()
       }else if(e.code==='Space'||e.code==='Escape'&&swap>=0){
          e.preventDefault();e.stopPropagation();if(e.repeat)return;
          if(swap<0){
             if(!locked(i)&&g.packCells[i]){swap=i;el.classList.add('arrive');put('packStatus','按方向键选择位置，再按空格交换')}
          }else{
             const a=swap;swap=-1;gridCell(a).classList.remove('arrive');
             if(e.code!=='Escape')exchange(g,a,i)
          }
       }
    });
    surface.addEventListener('contextmenu',e=>{
       e.preventDefault();e.stopPropagation();
       const el=target(e);if(el)itemMenu(g,el,e.clientX,e.clientY)
    });
    if($('wearShop'))$('wearShop').onclick=()=>FieldNet.open('kit',false,'wear')
 }
 $('sheet').addEventListener('pointerdown',e=>{
   if(gate==='pack'&&!e.target.closest('#gearMenu'))hideMenu()
 },true);
 function open(tab=0){
    const g=guard;if(!g||g.ended||gate&&!['pack','pause','fleet','clothes'].includes(gate))return;
    resetDrag();recentDrag=false;swap=-1;
    if(!Online.active&&!g.kit.stocked){
      g.kit.stocked=true;
      for(const k of ['cap','aqua','lemon','trail']){
        if(shortCount(g)>=capacity(g))break;
        g.kit.items[k]=(g.kit.items[k]||0)+1
      }
    }
    refresh(g);g.packNews=false;
    const bag=g.packCells;
    const note=padActive?txt('A 使用　X 交换　Y 操作　B 返回','A Use　X Swap　Y More　B Back'):touchUI?txt('拖动装备 · 长按操作','Drag to equip · Hold for more'):txt('拖动换装 · 右键操作','Drag to equip · Right-click for options');
    const account=Online.me||Online.solo;
    const shop=account?'<span id="packMoney">'+Online.money(account.cash)+'</span><button type="button" id="wearShop">'+txt('装备商店','Gear shop')+' ↗</button>':'';
    const footer=Online.active?shop:shop+
      '<button data-go="bag-site-32"'+(vehicle||playing(g)?' disabled':'')+'>'+txt('滨河空地','Riverbank')+' ↗</button><button data-go="boost">'+(g.rushMode?'恢复常规进度':touchUI||padActive?'火力全开':'火力全开　F2')+'</button>';
    openSheet('pack','<section class="packWindow" aria-label="随身背包">'+
      '<header><div class="packMark">'+glyph('bag')+'</div><h2>'+txt('装备与背包','Inventory')+'</h2><span class="packCount" id="packCount" data-label="'+txt(Online.active?'负重':'已用',Online.active?'Load':'Used')+'">'+gauge(g)+'</span><button id="packClose" data-go="resume" aria-label="收起背包">收起'+(touchUI?'':' <kbd>I</kbd>')+' <span>⌄</span></button></header>'+
      '<div id="packSurface"><div class="wearItems"><div class="packCaption"><b>快捷栏</b><span id="packStatus" aria-live="polite">'+note+'</span></div>'+
      '<div id="packGrid" aria-label="'+(bag.length/10)+' 行 10 列">'+cells(g)+'</div>'+
      '<div id="packDetail" aria-live="polite"></div></div><div id="wearBench">'+paper(g)+'</div></div>'+
      '<footer>'+footer+'</footer></section>');
    bindGrid(g);
    const target=typeof tab==='string'&&tab.startsWith('wear-')?bag.indexOf(tab):-1;
    const idx=target>=0?target:tab===1?bag.indexOf(g.planPick===1?'plan-1':'slot-5'):tab===2?bag.indexOf('car-'+g.stockPick):bag.indexOf(selected(g));
    showInfo(g,idx<0?0:idx);paint(g);
    if(target>=0){
      const cell=gridCell(target);
      cell.dataset.purchase='';
      cell.focus({preventScroll:true});cell.scrollIntoView({block:'nearest',behavior:'instant'});
      if(equipped(g,slotFor(tab))!==tab)put('packStatus',padActive?txt('A 穿上　Y 操作','A Wear　Y More'):
        touchUI?txt('轻点穿上 · 长按操作','Tap to wear · Hold for more'):txt('点击穿上 · 右键操作','Click to wear · Right-click for options'))
    }
 }
 function action(key){
    if(!guard||gate!=='pack')return;
    if(key.startsWith('bag-tab-')){open(+key.split('-')[2]);return}
    const id=key.slice(4),i=guard.packCells.indexOf(id);
    if(i>=0&&i<10&&liveOverlay())return pick(i);
    if(id==='site-32'||i>=0)choose(guard,id,true)
 }
 $('wearOpen').onclick=document.querySelector('.packExtra').onclick=()=>gate==='pack'?closeSheet():openBag();
 function actionPrimary(){if(guard)choose(guard,'path-pulse')}
 function itemOptions(el){
    if(gate==='pack'&&guard&&swap<0&&!$('gearMenu')&&el?.matches('[data-cell],[data-wear]'))itemMenu(guard,el)
 }
 function swapCell(el,cancel=false){
    if(gate!=='pack'||!guard)return false;
    if($('gearMenu')){
       if(cancel)hideMenu(true);
       return true
    }
    const i=el?.dataset.cell;
    if(swap>=0){
       const a=swap;swap=-1;
       gridCell(a).classList.remove('arrive');
       if(!cancel&&i!=null)exchange(guard,a,+i);
       put('packStatus',txt('A 使用　X 交换　Y 操作　B 返回','A Use　X Swap　Y More　B Back'));return true
    }
    if(cancel||i==null||locked(+i)||!guard.packCells[i])return false;
    swap=+i;el.classList.add('arrive');put('packStatus','移动到目标格，X 交换　B 取消');return true
 }
 return {shopSolo,shopSelect,giftRider,canGain,roomFor,gained,placeGain,saveBelt,flushGain,syncKit,itemName,txt,description,open,action,paint,pick,wheel,shortcut,resetDrag,selected,actionPrimary,swapCell,itemOptions,refresh,heldStatus,useCarried}
})();
function openBag(tab){if(Online.arena)return ArenaKit.toggle();Pack.open(tab)}
function bagAction(action){Pack.action(action)}
